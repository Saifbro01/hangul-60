# Admin dashboard

Owner-only stats page at `/#/admin` (Settings → Admin dashboard, shown only
when signed in with the owner account).

## What it shows

Aggregate counts only — never learner emails, names, or visit rows:

- Learners: total users, new users (7/30 days), active today/7/30 days,
  total XP, minutes studied, sign-ups by day.
- Learning: lessons completed (total / average / max per learner), quiz and
  speaking attempts, saved words, Day 61+ sessions, push subscribers,
  achievements.
- Visits (once migration `0014_site_visits.sql` is applied and data collects):
  views today/7/30 days, unique visitors, guest vs signed-in views, top
  countries, top pages, top referrers, device split.

## Setup

Run in Supabase Dashboard → SQL Editor, in order:

1. `supabase/migrations/0014_site_visits.sql` (analytics table)
2. `supabase/migrations/0015_admin_stats.sql` (owner-only stats RPC)

Until 0015 is applied, `/admin` shows "not switched on yet". Until 0014 is
applied, the Visits section shows an "analytics collecting" placeholder.

## Access control

Server-side, not just a hidden page: `admin_stats()` is a security-definer
RPC that raises `Not authorized` unless the caller's JWT email is on the
allowlist in `is_site_owner()` (currently `saifullahalsaif113@gmail.com`
— the owner's actual site account — and `saifullahalsaif@icloud.com`).
Anon cannot execute it. To change the owner, edit that allowlist, re-run
`0015_admin_stats.sql`, and update `OWNER_EMAILS` in `src/lib/adminStats.ts`
so the Settings link matches.
