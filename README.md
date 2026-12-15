# HANGUL 60 - Zero to Korean Conversation

A 60-day Korean learning web app for absolute beginners (Bangla + English + Korean).
Production: https://hangul60.pages.dev

Each lesson: reading, listening, speaking, then a daily test (pass at 70%+).
All 60 lessons are written (8 modules), each with vocabulary, dialogue, examples,
listening questions, a speaking challenge and homework - in English and Bangla.

Built with React, TypeScript, Vite, Tailwind CSS and Supabase (Auth + PostgreSQL + RLS).

## What's inside

| Area | Status |
|---|---|
| 60 lessons, 8 modules (Hangul → TOPIK I foundations) | Written, English + Bangla text |
| Daily test per lesson (10 MCQ + 5 listening), module checkpoints | Implemented |
| Final exam (30 questions) + printable certificate | Implemented |
| Today's plan, streaks, XP, badges/achievements | Implemented |
| Smart revision (SM-2 style scheduling), mistake notebook, daily challenge | Implemented |
| Practice labs: survival phrases, reading sprint/passages, typing trainer, listening (minimal pairs) | Implemented |
| Saved words with practice sessions, CSV + Anki export (also mistake exports) | Implemented |
| Quick search (Ctrl/Cmd+K) over lessons, vocabulary and pages | Implemented |
| Profile weekly recap: 12-week heatmap, review forecast, last-7-days totals | Implemented |
| Korean TTS (device voice → signed-in Edge Function → browser fallback), speed/voice settings | Implemented |
| Speech-recognition speaking check with manual fallback | Implemented |
| Themes (6 presets + custom colours), avatars, Bangla/English UI, reminders | Implemented |
| PWA: installable, offline cache, update prompt | Implemented |
| Sign up / log in / verify email / forgot & reset password | Implemented (needs Supabase setup below) |
| Progress sync: local-first, merged with cloud on login, changed rows only | Implemented |
| Export / import (validated) / reset with confirmation | Implemented |
| Optional AdSense slots (off unless configured and consented) | Implemented |

Known limits, honestly:

- Full auth-user deletion cannot be done from the browser (needs a service-role
  key or a dedicated Edge Function). The in-app data wipe deletes every
  student-owned row it is allowed to touch and clears the profile fields.
- Some lab/lesson pages still show English UI strings in Bangla mode; lesson
  content itself is fully in Bangla.
- Every lesson entry point (dashboard, lessons list, learning path, search,
  start guide) opens the guided flow at `/learn/:day`; the full tabbed lesson
  at `/lesson/:day` is stage two, linked from inside that flow.

## Run it locally

```bash
npm ci
cp .env.example .env.local     # then fill in your Supabase URL and anon key
npm run dev
```

Without Supabase keys the app runs as a **guest** and progress is saved in the browser.

Checks:

```bash
npm run typecheck   # tsc --noEmit
npm test            # unit tests (Vitest)
npm run test:e2e    # Playwright end-to-end (guest-mode dev server on :4173)
npm run build       # typecheck + production build
```

61 unit tests and 19 Playwright tests cover progress/plan math, revision
scheduling, search, listening drills, exports, i18n, contrast, accessibility
and the main user flows. CI runs typecheck + build on pull requests; run the
full suites locally before merging.

## Supabase setup (free tier)

1. Create a project at https://supabase.com.
2. **SQL Editor**: run `supabase/migrations/0001_init.sql`, then `0002` … `0010` in order.
   These create the tables with Row Level Security (students can only read/write
   their own rows), seed the lesson catalogue rows that progress foreign keys
   point at, and add the smart-revision tables.
3. **Edge Functions**: deploy `supabase/functions/tts`
   (`supabase functions deploy tts`). It serves Korean audio to signed-in
   students and rate-limits per user. Optionally set the
   `GOOGLE_TRANSLATE_API_KEY` secret for official Google Cloud TTS;
   without it the function falls back to Google's public endpoint.
4. **Project Settings → API**: copy the Project URL and the **anon public** key.
   Never put the `service_role` key in this repo or in any frontend build.

### Authentication settings

- **Providers → Email**: enabled, with email confirmation on.
- **URL Configuration**: Site URL `https://hangul60.pages.dev/` and redirect
  URLs for production (`https://hangul60.pages.dev/`) plus
  `http://localhost:5173/` for local dev. They must match exactly, or
  verification and password-reset links will fail.

### Security note

Anything in a frontend build is public - including the Supabase URL and anon
key. That is safe **only** because RLS restricts every student table to its
owner (`auth.uid()` policies in the migrations) and the lesson catalogue is
read-only for signed-in students.

## Deploy

Production (`hangul60.pages.dev`) is deployed by **Cloudflare Pages** from
`main`. The GitHub Actions workflow `.github/workflows/deploy.yml` can also
publish the same build to GitHub Pages; keep one of them as the canonical
deploy and disable the other to avoid split-brain deploys.

Environment variables (build-time, public by design): `VITE_SUPABASE_URL`,
`VITE_SUPABASE_ANON_KEY`. See `.env.example`.

## Changing lesson content

Course content lives in `src/data/lessons/module1.ts` … `module8.ts`
(Bangla text in `src/data/lessonBn/`). Daily tests are generated from each
lesson\'s vocabulary by `buildQuiz()` in `src/data/lessons/index.ts`.
Module titles/ranges and the pass mark live in `src/data/courseMeta.ts`.
New lessons must keep the `LessonData` shape in `src/types/index.ts` and have
a matching catalogue row (see the seed migrations) so progress saves keep
their foreign keys.

## Project structure

```
src/
  App.tsx                 routes (HashRouter; pages lazy-load except landing/auth)
  main.tsx                providers + error boundary
  contexts/               Auth, Progress (local-first + sync), Settings, Theme
  services/               progress sync, Korean TTS, speech recognition, achievements
  engine/                 curriculum, revision deck + SM-2 scheduling
  hooks/                  useKoreanAudio, useAvatar
  components/             ui primitives, audio controls, speaking panel, command palette
  layouts/                sidebar + mobile bottom navigation
  pages/                  landing, auth, dashboard, lessons, labs, profile, certificate…
  data/lessons/           course content (kept separate from UI)
  data/courseMeta.ts      module list + pass mark (lightweight, eager)
  utils/                  progress rules/merging, speech comparison
  lib/                    Supabase client, i18n, search index, weekly insights, dates
  styles/                 Tailwind v4 theme + custom CSS
supabase/migrations/      schema + RLS + catalogue seeds (0001…0010)
supabase/functions/tts/   Korean audio for signed-in students
public/                   manifest, service worker, icons, screenshots, _headers
docs/ARCHITECTURE.md      architecture notes + known gaps
```

Manual checks worth doing per release: sign-up → verify → log in on a second
browser (progress merges), complete Day 1 to completion, export/import/reset
progress, audio on desktop Chrome + an Android phone, speech check in Chrome,
and layout at 390px / 768px / desktop with no horizontal scroll.
