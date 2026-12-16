-- HANGUL 60 — referral invites: invite a friend, both earn +200 XP.
-- Apply after 0015 (Supabase Dashboard -> SQL Editor -> paste -> Run).
-- The app works without this migration: the invite card shows a quiet
-- "switching on soon" note and captured ?ref= codes stay stored on the
-- device until the RPCs below exist.
--
-- How it works:
--   1. Every learner gets a personal invite code (profiles.referral_code),
--      shared as https://hangul60.pages.dev/?ref=CODE.
--   2. A friend who signs up with that link registers the claim with
--      claim_referral() right after sign-up (status 'pending').
--   3. When the friend completes their first lesson, the app calls
--      grant_referral_reward(); the server verifies the completed lesson
--      in user_progress itself, then credits +200 XP to BOTH learners'
--      daily_activity ledger in the same transaction.
--
-- Anti-abuse, all enforced server-side (the client can never grant XP):
--   * one reward per invited user — referrals.referred_id is UNIQUE;
--   * self-referral is rejected (referrer <> referred, checked in the RPC
--     and by a table constraint);
--   * no reward before a real completed first lesson exists;
--   * claims only register for accounts created in the last 30 days, so
--     established learners cannot retro-claim each other in a circle;
--   * invite codes cannot be edited through the profiles API (trigger
--     below), so nobody can squat or rotate codes;
--   * referrals rows are read-only through the API — only the
--     security-definer RPCs write them.
--
-- This file is idempotent: re-running it is safe.

-- ============ INVITE CODE ON PROFILES ============
alter table public.profiles add column if not exists referral_code text;

create unique index if not exists profiles_referral_code_unique
  on public.profiles (referral_code)
  where referral_code is not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'profiles_referral_code_format'
  ) then
    alter table public.profiles
      add constraint profiles_referral_code_format
      check (referral_code is null or referral_code ~ '^[A-Z0-9]{6,12}$');
  end if;
end $$;

-- 8 characters from an unambiguous alphabet (no 0/O/1/I/L to misread).
create or replace function public.generate_referral_code()
returns text
language plpgsql
volatile
set search_path = public
as $$
declare
  alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  code text := '';
  i integer;
begin
  for i in 1..8 loop
    code := code || substr(alphabet, 1 + floor(random() * length(alphabet))::integer, 1);
  end loop;
  return code;
end;
$$;

revoke all on function public.generate_referral_code() from public;
revoke all on function public.generate_referral_code() from anon;
revoke all on function public.generate_referral_code() from authenticated;

-- Learners may edit their own profile row, but never their invite code.
-- Only the RPCs below (which set a transaction-local flag) and this
-- migration's backfill may write it.
create or replace function public.protect_referral_code()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.referral_code is distinct from old.referral_code
     and coalesce(current_setting('hangul60.referral_code_write', true), '') <> 'on' then
    raise exception 'referral_code is managed by the invite system'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_protect_referral_code on public.profiles;
create trigger profiles_protect_referral_code
  before update of referral_code on public.profiles
  for each row execute function public.protect_referral_code();

-- Backfill codes for learners who signed up before this migration.
do $$
declare
  profile_row record;
  candidate text;
begin
  perform set_config('hangul60.referral_code_write', 'on', true);
  for profile_row in
    select id from public.profiles where referral_code is null
  loop
    loop
      candidate := public.generate_referral_code();
      begin
        update public.profiles
           set referral_code = candidate
         where id = profile_row.id and referral_code is null;
        exit;
      exception when unique_violation then
        -- Astronomically unlikely collision: try another code.
      end;
    end loop;
  end loop;
end $$;

-- ============ REFERRALS ============
create table if not exists public.referrals (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid not null references auth.users(id) on delete cascade,
  referred_id uuid not null unique references auth.users(id) on delete cascade,
  code text not null check (code ~ '^[A-Z0-9]{6,12}$'),
  status text not null default 'pending' check (status in ('pending', 'rewarded')),
  xp_each integer not null default 200 check (xp_each = 200),
  created_at timestamptz not null default now(),
  rewarded_at timestamptz,
  constraint referrals_no_self check (referrer_id <> referred_id)
);

create index if not exists referrals_referrer_idx
  on public.referrals (referrer_id, status);

alter table public.referrals enable row level security;

-- Read-only through the API, and only your own rows (as inviter or invitee).
-- No insert/update/delete policy exists: only the RPCs below write here.
revoke all on public.referrals from anon, authenticated;
grant select on public.referrals to authenticated;

drop policy if exists "referrals_select_own" on public.referrals;
create policy "referrals_select_own" on public.referrals
  for select to authenticated
  using (referrer_id = auth.uid() or referred_id = auth.uid());

-- ============ RPC: my invite code + counts ============
create or replace function public.get_referral_info()
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  me uuid := auth.uid();
  my_code text;
  candidate text;
  invited_count integer;
  pending_count integer;
  rewarded_count integer;
begin
  if me is null then
    raise exception 'Not signed in' using errcode = '42501';
  end if;

  -- The signup trigger normally creates the profile; be safe if it did not.
  insert into public.profiles (id, email, full_name)
  select me, u.email, coalesce(u.raw_user_meta_data ->> 'full_name', '')
    from auth.users u where u.id = me
  on conflict (id) do nothing;

  select referral_code into my_code from public.profiles where id = me;

  if my_code is null then
    perform set_config('hangul60.referral_code_write', 'on', true);
    loop
      candidate := public.generate_referral_code();
      begin
        update public.profiles
           set referral_code = candidate
         where id = me and referral_code is null
        returning referral_code into my_code;
        exit;
      exception when unique_violation then
        -- Collision: try another code.
      end;
    end loop;
    -- A concurrent call may have set the code first.
    if my_code is null then
      select referral_code into my_code from public.profiles where id = me;
    end if;
  end if;

  select count(*),
         count(*) filter (where status = 'pending'),
         count(*) filter (where status = 'rewarded')
    into invited_count, pending_count, rewarded_count
    from public.referrals
   where referrer_id = me;

  return jsonb_build_object(
    'code', my_code,
    'invited', invited_count,
    'pending', pending_count,
    'rewarded', rewarded_count,
    'xp_earned', rewarded_count * 200,
    'xp_each', 200
  );
end;
$$;

revoke all on function public.get_referral_info() from public;
revoke all on function public.get_referral_info() from anon;
grant execute on function public.get_referral_info() to authenticated;

-- ============ RPC: register "I signed up with this code" ============
create or replace function public.claim_referral(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  me uuid := auth.uid();
  normalized text := upper(btrim(coalesce(p_code, '')));
  referrer uuid;
  account_created timestamptz;
  inserted_id uuid;
begin
  if me is null then
    raise exception 'Not signed in' using errcode = '42501';
  end if;

  if normalized !~ '^[A-Z0-9]{6,12}$' then
    return jsonb_build_object('status', 'invalid_code');
  end if;

  -- One referral per invited user, ever.
  if exists (select 1 from public.referrals where referred_id = me) then
    return jsonb_build_object('status', 'already_claimed');
  end if;

  select id into referrer from public.profiles where referral_code = normalized;
  if referrer is null then
    return jsonb_build_object('status', 'invalid_code');
  end if;

  if referrer = me then
    return jsonb_build_object('status', 'self_referral');
  end if;

  -- Only genuinely new accounts can be "invited": established learners
  -- cannot retro-claim each other. 30 days leaves plenty of room for
  -- email confirmation and a slow first week.
  select created_at into account_created from auth.users where id = me;
  if account_created is null or account_created < now() - interval '30 days' then
    return jsonb_build_object('status', 'account_too_old');
  end if;

  insert into public.referrals (referrer_id, referred_id, code)
  values (referrer, me, normalized)
  on conflict (referred_id) do nothing
  returning id into inserted_id;

  if inserted_id is null then
    return jsonb_build_object('status', 'already_claimed');
  end if;

  return jsonb_build_object('status', 'pending', 'xp_each', 200);
end;
$$;

revoke all on function public.claim_referral(text) from public;
revoke all on function public.claim_referral(text) from anon;
grant execute on function public.claim_referral(text) to authenticated;

-- ============ RPC: pay +200 XP to both after lesson one ============
create or replace function public.grant_referral_reward()
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  me uuid := auth.uid();
  referral public.referrals%rowtype;
  credit_date date := (now() at time zone 'Asia/Dhaka')::date;
begin
  if me is null then
    raise exception 'Not signed in' using errcode = '42501';
  end if;

  -- Row lock: concurrent grant calls serialise, so XP can never pay twice.
  select * into referral
    from public.referrals
   where referred_id = me
   for update;

  if not found then
    return jsonb_build_object('status', 'no_referral');
  end if;

  if referral.status = 'rewarded' then
    return jsonb_build_object('status', 'already_rewarded', 'xp_each', 200);
  end if;

  -- The reward unlocks only after a real completed first lesson,
  -- verified here in the database — not by anything the client claims.
  if not exists (
    select 1 from public.user_progress
     where user_id = me and lesson_completed
  ) then
    return jsonb_build_object('status', 'waiting_first_lesson', 'xp_each', 200);
  end if;

  update public.referrals
     set status = 'rewarded', rewarded_at = now()
   where id = referral.id and status = 'pending';

  -- Credit both learners' daily XP ledger (the same ledger every other
  -- XP source uses, so totals, levels and the Rewards Shop all see it).
  insert into public.daily_activity (user_id, activity_date, minutes_studied, xp_earned)
  values (referral.referrer_id, credit_date, 0, 200),
         (referral.referred_id, credit_date, 0, 200)
  on conflict (user_id, activity_date)
  do update set xp_earned = public.daily_activity.xp_earned + 200;

  return jsonb_build_object('status', 'rewarded', 'xp_each', 200);
end;
$$;

revoke all on function public.grant_referral_reward() from public;
revoke all on function public.grant_referral_reward() from anon;
grant execute on function public.grant_referral_reward() to authenticated;
