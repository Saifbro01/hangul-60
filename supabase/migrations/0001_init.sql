-- HANGUL 60 — core schema with Row Level Security.
-- Run once in: Supabase Dashboard → SQL Editor → New query → paste → Run.

-- ============ PROFILES ============
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text,
  avatar_url text,
  preferred_language text not null default 'bn' check (preferred_language in ('bn', 'en')),
  created_at timestamptz not null default now()
);

-- Create a profile automatically for every new auth user.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============ LESSONS (course catalogue, managed by the owner only) ============
-- id is equal to day_number, so the frontend can map Day N -> lessons.id = N.
create table public.lessons (
  id integer primary key check (id = day_number),
  day_number integer not null unique check (day_number between 1 and 60),
  module_number integer not null check (module_number between 1 and 6),
  title text not null,
  description text not null default '',
  learning_objectives jsonb not null default '[]'::jsonb,
  reading_content jsonb not null default '{}'::jsonb,
  listening_content jsonb not null default '{}'::jsonb,
  speaking_content jsonb not null default '{}'::jsonb,
  homework jsonb not null default '{}'::jsonb,
  quiz_content jsonb not null default '{}'::jsonb,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index lessons_module_idx on public.lessons (module_number, day_number);

-- ============ USER PROGRESS ============
create table public.user_progress (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  lesson_id integer not null references public.lessons(id) on delete cascade,
  reading_completed boolean not null default false,
  listening_completed boolean not null default false,
  speaking_completed boolean not null default false,
  lesson_completed boolean not null default false,
  quiz_score integer check (quiz_score between 0 and 100),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  constraint user_progress_user_lesson_unique unique (user_id, lesson_id)
);

create index user_progress_user_idx on public.user_progress (user_id);

-- ============ QUIZ ATTEMPTS ============
create table public.quiz_attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  lesson_id integer not null references public.lessons(id) on delete cascade,
  score integer not null check (score >= 0),
  total_questions integer not null check (total_questions > 0),
  answers jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index quiz_attempts_user_lesson_idx on public.quiz_attempts (user_id, lesson_id, created_at desc);

-- ============ VOCABULARY BOOKMARKS ============
create table public.vocabulary_bookmarks (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  korean_word text not null check (length(korean_word) between 1 and 200),
  romanization text not null default '',
  bangla_meaning text not null default '',
  english_meaning text not null default '',
  created_at timestamptz not null default now(),
  constraint vocabulary_bookmarks_user_word_unique unique (user_id, korean_word)
);

-- ============ SPEAKING ATTEMPTS ============
create table public.speaking_attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  lesson_id integer not null references public.lessons(id) on delete cascade,
  recognized_text text not null default '',
  target_text text not null default '',
  recording_path text,  -- only set when the student explicitly consented to save a recording
  created_at timestamptz not null default now()
);

create index speaking_attempts_user_idx on public.speaking_attempts (user_id, created_at desc);

-- ============ DAILY ACTIVITY ============
create table public.daily_activity (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  activity_date date not null,  -- the student's local calendar date
  minutes_studied integer not null default 0 check (minutes_studied >= 0),
  xp_earned integer not null default 0 check (xp_earned >= 0),
  constraint daily_activity_user_date_unique unique (user_id, activity_date)
);

-- ============ ACHIEVEMENTS ============
create table public.achievements (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  achievement_type text not null,
  unlocked_at timestamptz not null default now(),
  constraint achievements_user_type_unique unique (user_id, achievement_type)
);

-- ============ ROW LEVEL SECURITY ============
alter table public.profiles enable row level security;
alter table public.lessons enable row level security;
alter table public.user_progress enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.vocabulary_bookmarks enable row level security;
alter table public.speaking_attempts enable row level security;
alter table public.daily_activity enable row level security;
alter table public.achievements enable row level security;

-- Profiles: a user can read and edit only their own profile.
create policy "profiles_select_own" on public.profiles
  for select to authenticated using (id = auth.uid());
create policy "profiles_update_own" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- Lessons: anyone can read published lessons. No insert/update/delete policy exists,
-- so ordinary users cannot change course content. The owner edits lessons in the
-- Supabase Dashboard (which bypasses RLS).
revoke all on public.lessons from anon, authenticated;
grant select on public.lessons to anon, authenticated;
create policy "lessons_read_published" on public.lessons
  for select to anon, authenticated using (is_published = true);

-- Student-owned tables: every operation is restricted to the caller's own rows.
create policy "progress_own" on public.user_progress
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "quiz_attempts_own" on public.quiz_attempts
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "bookmarks_own" on public.vocabulary_bookmarks
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "speaking_own" on public.speaking_attempts
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "activity_own" on public.daily_activity
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "achievements_own" on public.achievements
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Anonymous visitors get no access to student data at all.
revoke all on public.profiles, public.user_progress, public.quiz_attempts,
  public.vocabulary_bookmarks, public.speaking_attempts, public.daily_activity,
  public.achievements from anon;
