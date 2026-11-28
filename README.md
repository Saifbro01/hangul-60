# HANGUL 60 — Zero to Korean Conversation

A 60-day Korean learning web app for absolute beginners (Bangla + English + Korean).
Each lesson: Reading 20 min · Listening 20 min · Speaking 20 min, then a daily test.

Built with React, TypeScript, Vite, Tailwind CSS, Supabase (Auth + PostgreSQL + RLS) and GitHub Pages.

## Current status

| Area | Status |
|---|---|
| Module 1 — Days 1–10 (Hangul Fundamentals) | ✅ Written: reading, listening, speaking, 10 MCQ + 5 listening test, homework |
| Module 2 (Days 8–14) and Module 3 (Days 15–20) | ✅ Written. Days 8–10 kept as before; Days 11–20 new. Days 21 onward are "Coming soon". |
| Days 21–60 | ⏳ Not written yet. Shown as "Coming soon". Nothing is faked. |
| Sign up / log in / log out / verify email / forgot & reset password | ✅ Implemented (needs Supabase setup below) |
| Google sign-in | ⛔ Not added. It needs an OAuth setup that is not in the free-only scope yet. |
| Protected dashboard, profile editing | ✅ Implemented |
| Lesson progress, quiz attempts, bookmarks, daily study time sync to Supabase | ✅ Implemented (local-first, synced when signed in) |
| Cross-device progress load | ✅ On login, local and cloud progress are merged |
| Export / import (validated) / reset with confirmation | ✅ Implemented |
| Korean text-to-speech (speed, pause, resume, replay, voice choice) | ✅ Implemented, falls back with a message if no Korean voice |
| Speech recognition check (text match only) | ✅ Implemented, with unsupported-browser fallback |
| Spaced revision (missed words + bookmarks, flashcards) | ✅ Implemented |
| Final examination and course completion certificate | ⛔ Not built yet |
| Automated tests | ⛔ Not written yet |

> **Honesty note:** This version has been written but **not compiled or run in the environment where it was built**
> (package installation was blocked there). Run `npm install && npm run build` first and fix any errors that appear.
> Then follow the test checklist at the bottom of this file.

## 1. Run it locally

```bash
npm install
cp .env.example .env.local     # then fill in your Supabase URL and anon key
npm run dev
```

Without Supabase keys the app still runs as a **guest**, and progress is saved in the browser.

## 2. Create the Supabase project (free tier)

1. Go to <https://supabase.com>, create a project named `hangul-60`.
2. **SQL Editor → New query**: paste the contents of `supabase/migrations/0001_init.sql` and press **Run**.
3. Then paste `supabase/migrations/0002_seed_module1.sql` and press **Run**.
4. Then paste `supabase/migrations/0003_curriculum_modules_11_20.sql` and press **Run** (adds Days 11–20 and the 8-module structure).
5. **Project Settings → API**: copy the **Project URL** and the **anon public** key.
   Do **not** copy or use the `service_role` key anywhere in this project.

### Authentication settings

**Authentication → Providers → Email:** keep *Email* enabled. Keep *Confirm email* turned on so students verify their address.

**Authentication → URL Configuration:**

- **Site URL:** `https://<your-github-username>.github.io/hangul-60/`
- **Redirect URLs** (add both):
  - `https://<your-github-username>.github.io/hangul-60/`
  - `http://localhost:5173/`

These must match exactly, or verification and password-reset links will fail.

### Google sign-in (optional, free)

1. Go to <https://console.cloud.google.com>, create a project, then **APIs & Services → OAuth consent screen**. Choose *External*, fill in the app name and your email, and add yourself as a test user.
2. **APIs & Services → Credentials → Create credentials → OAuth client ID → Web application.**
3. Under **Authorized redirect URIs**, add exactly:
   `https://<your-project-ref>.supabase.co/auth/v1/callback`
4. Copy the **Client ID** and **Client secret**.
5. In Supabase: **Authentication → Providers → Google**, turn it on, paste both values, and save.
6. The site URL and redirect URLs from section 2 must already be set, because Google returns the student there.

Until the Google keys are added to Supabase, the Google button will show an error. Email login keeps working.

## 3. Deploy to GitHub Pages

1. Create a GitHub repository named **`hangul-60`** and push this code to the `main` branch.
2. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
3. **Settings → Secrets and variables → Actions → New repository secret:**
   - `VITE_SUPABASE_URL` = your Project URL
   - `VITE_SUPABASE_ANON_KEY` = your anon public key
4. Push to `main` (or run the *Deploy HANGUL 60 to GitHub Pages* workflow manually).
5. Open `https://<your-github-username>.github.io/hangul-60/`.

### Important security note

Anything in a frontend build is **public**. Anyone who opens the site can read `VITE_SUPABASE_URL` and
`VITE_SUPABASE_ANON_KEY`. That is expected and safe **only** because:

- the anon key is designed to be public, and
- every student table is protected by Row Level Security (see `0001_init.sql`), so a student can only read and write their own rows, and ordinary users cannot change course content.

Never add a `service_role` key, a database password or any other privileged credential to this project, to `.env` files
committed to git, or to GitHub secrets that are used in the build.

## 4. Changing lesson content

Module 1 lives in `src/data/lessons/module1.ts`. The daily test is generated from each lesson's vocabulary by
`buildQuiz()` in `src/data/lessons/index.ts`. To add a module, write its lessons in the same shape (see `LessonData`
in `src/types/index.ts`), add them to `LESSONS`, and add a matching `INSERT` in a new migration.

## 5. Test checklist (run before you call a release done)

- [ ] `npm run build` completes with no TypeScript errors.
- [ ] Sign up → verification email arrives → link opens the app → log in works.
- [ ] Forgot password → reset email → new password works.
- [ ] Log in on a second browser: lesson progress from the first browser appears.
- [ ] Complete Day 1: reading, listening, speaking and the test (≥ 70%) → lesson shows *complete*.
- [ ] Bookmarks, export JSON, import the same file, reset progress (confirm dialog appears first).
- [ ] Audio plays on desktop Chrome and on an Android phone. Pause, resume, replay and slow mode work.
- [ ] Speech check works in Chrome. In an unsupported browser, the fallback message appears.
- [ ] Layout is checked at 390 px, 768 px and desktop width. Bottom navigation shows on mobile.
- [ ] Deep links such as `…/hangul-60/#/lesson/3` work after a refresh.
- [ ] In the browser devtools network tab, confirm there is no `service_role` key anywhere.
- [ ] Try to read another user's rows through the API (should return nothing).

## Project structure

```
src/
  App.tsx                 routes (HashRouter for GitHub Pages)
  main.tsx                providers
  contexts/               AuthContext, ProgressContext (local-first + Supabase sync)
  services/               koreanAudio (TTS), speechRecognition, progressService (Supabase)
  hooks/                  useKoreanAudio
  components/             ui primitives, audio controls, speaking panel
  layouts/                sidebar + mobile bottom navigation
  pages/                  landing, auth, dashboard, lessons, lesson, revision, profile
  data/lessons/           course content (kept separate from UI)
  utils/                  progress rules, speech comparison
  lib/                    Supabase client, local calendar dates
supabase/migrations/      schema + RLS, Module 1 catalogue
.github/workflows/        GitHub Pages deployment
```
