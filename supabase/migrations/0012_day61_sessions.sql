-- HANGUL 60 — Day 61+ session records, synced across devices.
-- Apply after 0011 (Supabase Dashboard -> SQL Editor -> paste -> Run).
-- The app works without this migration: Day 61+ records then stay
-- device-local (export/import still carries them) and sync starts
-- automatically once this table exists.

create table if not exists public.day61_sessions (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  session_date date not null,
  score integer not null default 0 check (score >= 0),
  total integer not null default 0 check (total >= 0 and score <= total),
  completed_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, session_date)
);

create index if not exists day61_sessions_user_idx
  on public.day61_sessions (user_id, session_date);

alter table public.day61_sessions enable row level security;

drop policy if exists "day61_sessions_own" on public.day61_sessions;
create policy "day61_sessions_own" on public.day61_sessions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
