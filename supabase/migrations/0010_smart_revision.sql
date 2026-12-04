-- HANGUL 60 — smart revision tables (Priority 2).
-- Apply after 0009. The app works without this migration, but review schedules,
-- skill accuracy and daily challenges only sync across devices once it is applied.

-- ============ SPACED REPETITION CARDS ============
create table if not exists public.review_cards (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  korean_word text not null,
  due_date date not null,
  interval_days integer not null default 0 check (interval_days >= 0),
  ease numeric(4, 2) not null default 2.5 check (ease between 1.3 and 3.0),
  reps integer not null default 0 check (reps >= 0),
  lapses integer not null default 0 check (lapses >= 0),
  last_reviewed timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, korean_word)
);

create index if not exists review_cards_due_idx on public.review_cards (user_id, due_date);

-- ============ SKILL ACCURACY ============
create table if not exists public.skill_stats (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  skill text not null,
  correct integer not null default 0 check (correct >= 0),
  total integer not null default 0 check (total >= 0 and correct <= total),
  updated_at timestamptz not null default now(),
  primary key (user_id, skill)
);

-- ============ DAILY CHALLENGES ============
create table if not exists public.daily_challenges (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  challenge_date date not null,
  score integer not null default 0 check (score >= 0),
  total integer not null default 0 check (total >= 0 and score <= total),
  completed_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, challenge_date)
);

-- ============ ROW LEVEL SECURITY ============
alter table public.review_cards enable row level security;
alter table public.skill_stats enable row level security;
alter table public.daily_challenges enable row level security;

drop policy if exists "review_cards_own" on public.review_cards;
create policy "review_cards_own" on public.review_cards
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "skill_stats_own" on public.skill_stats;
create policy "skill_stats_own" on public.skill_stats
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "daily_challenges_own" on public.daily_challenges;
create policy "daily_challenges_own" on public.daily_challenges
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
