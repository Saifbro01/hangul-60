# HANGUL 60 - Architecture and known gaps

_Last updated: December 2026 (60 lessons complete; see README for the feature list)._

## Current architecture

| Layer | What it does | Key files |
|---|---|---|
| Routing | `HashRouter` (works on Cloudflare Pages without a 404 fallback). Landing and auth load eagerly; every other page is a lazy chunk behind a skeleton fallback. Public routes: `/`, `/login`, `/signup`, `/forgot`, `/reset`, `/settings`, `/privacy`, `/terms`, `/certificate/share`. The rest sit under `AppLayout` inside a `Protected` wrapper. | `src/App.tsx` |
| Error handling | A top-level `ErrorBoundary` turns render crashes into a recovery panel instead of a blank screen. | `src/components/ErrorBoundary.tsx`, `src/main.tsx` |
| Auth | Supabase email/password, email verification, password recovery. A profile row is created by a database trigger. | `src/contexts/AuthContext.tsx`, `supabase/migrations/0001_init.sql` |
| Progress | Local-first in `localStorage` (`hangul60:progress:<userId\|guest>`). Signed-in state merges with the cloud copy (flags OR-ed, best quiz wins, attempts/bookmarks deduped, daily minutes/XP max-ed, review cards by latest review) and only changed rows are pushed. Daily login streaks ride on `daily_activity` rows. | `src/contexts/ProgressContext.tsx`, `src/services/progressService.ts`, `src/utils/progressState.ts` |
| Course content | Typed lesson objects in code (`src/data/lessons/*`, Bangla in `src/data/lessonBn/*`). The database `lessons` table is only the catalogue (id = day number) that progress foreign keys point at. Module list + pass mark live in the lightweight `src/data/courseMeta.ts` so landing/progress code doesn't download every lesson body. | `src/data/lessons/index.ts`, `src/data/courseMeta.ts`, `src/lib/lessonText.ts` |
| Tests | Daily test is generated from lesson vocabulary (10 MCQ + 5 listening); checkpoints and the 30-question final sample across modules. Nothing is stored as fixed questions. | `buildQuiz()`, `buildFinalExam()` in `src/data/lessons/index.ts` |
| Revision | SM-2 style scheduling (`src/engine/reviewSchedule.ts`); decks combine due cards, mistakes, bookmarks and course vocabulary (`src/engine/revision.ts`, `curriculum.ts`). | `src/pages/RevisionPage.tsx` |
| Audio | Device Korean voice (`speechSynthesis`) → signed-in Supabase Edge Function `tts` → browser-direct public endpoint. The Edge Function verifies the caller\'s Supabase session (anon key alone is rejected), rate-limits per user, and only allows production/localhost CORS origins. Slow mode scales the chosen rate down. | `src/services/koreanAudio.ts`, `supabase/functions/tts/index.ts` |
| Speech check | `SpeechRecognition` (ko-KR) with text-match feedback; unsupported browsers fall back to self-marking. Nothing is recorded or uploaded. | `src/services/speechRecognition.ts`, `src/components/SpeakingPanel.tsx` |
| Search | Ctrl/Cmd+K palette over pages, all 60 lessons and unique vocabulary (English + Bangla), lazy-loaded with its index. | `src/components/CommandPalette.tsx`, `src/lib/searchIndex.ts` |
| Weekly insights | Profile recap (12-week heatmap, 7-day review forecast, last-7-days totals) computed read-only from saved progress. | `src/lib/weekly.ts`, `src/components/WeekRecap.tsx` |
| PWA | Manifest with screenshots/shortcuts; service worker runtime-caches the shell and hashed assets (navigations network-first), with an update prompt. Hashed `/assets/*` also get one-year immutable caching via `public/_headers` on Cloudflare. | `public/sw.js`, `public/manifest.webmanifest` |
| Deploy | **Cloudflare Pages** from `main` (`hangul60.pages.dev`) is the sole canonical deploy; the former GitHub Pages workflow was removed to avoid split-brain deploys. `vite.config` uses `base: './'`. CI (`.github/workflows/ci.yml`) runs typecheck, unit tests and build on PRs/feature branches. | `public/_headers`, `.github/workflows/ci.yml` |

### Invariants that breaking changes must preserve

- Lesson **ids equal day numbers** (1–60) and day ranges follow the `module`
  field on each lesson, which is the source of truth. Renumbering would detach
  existing progress rows (`user_progress.lesson_id` FK).
- `lessons.module_number` check constraint is `1..8` (migration `0003`).
- Progress JSON in storage/cloud merges field-wise as described above;
  `ProgressState.version` stays `1` unless a migration of the shape is done
  deliberately (old saved states omit newer optional keys).
- The `service_role` key must never appear in the frontend bundle or repo;
  RLS (`auth.uid()` policies) is the security boundary.
- The in-app data wipe can only delete rows RLS lets the browser touch.
  Deleting the Auth user itself still needs a service-role/Edge Function step
  by the project owner.

## Known gaps (tracked, not hidden)

- **Bangla UI completion:** lesson content is fully Bangla, and Profile /
  Certificate / audio chrome are translated, but several lab and lesson pages
  (Typing, Reading, Survival, Revision, Mistakes, the legacy `LessonPage`,
  Auth, Appearance settings) still contain hardcoded English strings.
- **Two lesson views, one entry:** every lesson link (dashboard, lessons list,
  learning path, checkpoints, search, start guide) now enters the guided
  `/learn/:day` flow; the full tabbed lesson at `/lesson/:day` is stage two,
  linked from inside the guided flow. The two page implementations still
  coexist (sharing progress flags); merging them into one component is a
  larger cleanup that is not done yet.
- **Auth account deletion:** browser-side wipe clears all student-owned rows
  (including achievements) and profile fields, but the Auth user and its email
  remain until the owner deletes it in Supabase.
- **CSP is Report-Only** in `public/_headers`. Review violations in the
  Cloudflare dashboard, then promote to an enforcing `Content-Security-Policy`.
- **Workers Builds check:** Cloudflare Pages is the only deploy, but a
  secondary Cloudflare "Workers Builds" check still reports a pre-existing
  failure on PRs. That check is configured Cloudflare-side (not in this
  repo), so only the project owner can disable it in the Cloudflare
  dashboard. It does not affect the Pages production deploy.
- **CI gate:** CI runs typecheck + unit tests + build. The Playwright e2e
  suite is still run locally only.

## Verification

- `npm run typecheck` — TypeScript, no emit.
- `npm test` — Vitest unit suites (progress/plan math, revision scheduling,
  search, weekly insights, exports, i18n, contrast).
- `npm run test:e2e` — Playwright against a guest-mode dev server
  (accessibility, responsive widths, reduced motion, main flows).
- `npm run build` — production build; entry chunk is landing/auth only,
  lesson pages and data load as separate chunks.
