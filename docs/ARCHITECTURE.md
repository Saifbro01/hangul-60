# HANGUL 60 — Architecture and upgrade notes

## 1. Current architecture (before this change)

| Layer | What it does | Key files |
|---|---|---|
| Routing | `HashRouter` (works on GitHub Pages without a 404 fallback). Public routes: `/`, `/login`, `/signup`, `/forgot`, `/reset`. Protected routes sit under `AppLayout`. | `src/App.tsx` |
| Auth | Supabase email/password, email verification, password recovery. Profile row is created by a database trigger. | `src/contexts/AuthContext.tsx`, `supabase/migrations/0001_init.sql` |
| Progress | Local-first. Progress is kept in `localStorage` under `hangul60:progress:<userId or guest>`. When a student is signed in, it is merged with the cloud copy and only changed rows are pushed. | `src/contexts/ProgressContext.tsx`, `src/services/progressService.ts`, `src/utils/progressState.ts` |
| Course content | Typed lesson objects in code. The database `lessons` table only holds the catalogue (id, day, module, title, published flag), because `user_progress.lesson_id` needs a foreign key to it. | `src/data/lessons/*`, `src/types/index.ts` |
| Daily test | Generated from each lesson's vocabulary (10 multiple-choice + 5 listening). Not stored as questions. | `buildQuiz()` in `src/data/lessons/index.ts` |
| Audio | `speechSynthesis` for Korean TTS with normal/slow rate and voice choice. Speech recognition is text-match only. | `src/services/koreanAudio.ts`, `src/services/speechRecognition.ts`, `src/utils/speechFeedback.ts` |
| Revision | Bookmarks plus words missed in tests, shown as flashcards. | `src/pages/RevisionPage.tsx` |
| Deploy | GitHub Actions builds with `VITE_SUPABASE_*` secrets and publishes `dist/` to GitHub Pages. `vite.config` uses `base: './'`. | `.github/workflows/deploy.yml` |

### Database (before)
- `lessons.module_number` had `check (module_number between 1 and 6)`.
- Seed rows: lessons 1–10, all module 1.
- Student tables are protected by RLS (`auth.uid()` checks).

## 2. Potential breaking changes and how this change avoids them

| Risk | Mitigation in this change |
|---|---|
| Renumbering lessons would detach existing progress. | Lesson ids are equal to day numbers and are **not changed**. Days 1–10 keep their ids and content. |
| Old module 1–6 constraint would reject module 7–8 rows. | Migration `0003` drops and re-adds the constraint with `1..8`. |
| Days 11–20 rows missing in `lessons` would break progress saves (foreign key). | Migration `0003` inserts rows 11–20 with `ON CONFLICT DO NOTHING`. |
| Changing Days 8–10 module number could affect old saved data. | Progress is stored per lesson id, not per module, so it is unaffected. Only the grouping changes. |
| New lesson fields could break existing lesson objects. | New `LessonData` fields (`examples`, `realLife`, `listeningQuestions`, `writing`) are **optional**. Days 1–10 still type-check. |
| Hard-coded `/10` lesson counts would show wrong module progress. | Dashboard now uses each module's real day range. |
| Local storage state from older versions. | `ProgressState` version stays `1`. No new keys were added, so existing local data loads unchanged. |

## 3. Scope of this change

- Syllabus: 8 modules, 60 days. Module ranges follow the agreed plan (1–7, 8–14, 15–21, 22–28, 29–35, 36–42, 43–49, 50–60).
- Days 1–10: kept as they were. Days 8–10 are moved into Module 2. Days 1–7 stay in Module 1.
- Days 11–20 are written in this change (Module 2 Days 11–14, Module 3 Days 15–20).
- Days 21–60 are not written yet and are shown as "coming soon".

## 4. Known gaps (to fix in later batches)

- Days 1–10 do not yet have `examples`, `realLife`, `listeningQuestions` or `writing`. Their sections are hidden until they are added.
- The current Day 10 lesson (introductions) does not match the agreed syllabus title (Sino-Korean numbers). Content was kept because of the preservation rule.
- Vocabulary has one Bangla field used as the pronunciation guide. A separate Bangla meaning field has not been added yet.
- Daily routine is shown on the dashboard, but per-activity tracking is not stored yet.
- Final examination, TOPIK mock test and the graduation certificate are not built yet.

## 5. Verification

- CI workflow `.github/workflows/ci.yml` runs `npm run typecheck` and `npm run build` on each pull request.
- Local npm installs are blocked in the authoring environment, so the first real check is the CI run on this branch.
