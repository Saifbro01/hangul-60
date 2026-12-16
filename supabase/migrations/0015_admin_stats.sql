-- HANGUL 60 — owner-only admin dashboard stats.
-- Apply after 0014 (Supabase Dashboard -> SQL Editor -> paste -> Run).
-- The app handles this migration not being applied yet: /admin then shows
-- "not switched on yet" and nothing else changes.
--
-- Access control is server-side, not just a hidden page: admin_stats() is a
-- security-definer function that refuses every caller whose JWT email is not
-- on the owner allowlist below. Anon cannot execute it at all.
--
-- To change the owner: edit the allowlist in is_site_owner() and re-run this
-- whole file (it is idempotent). Keep the client list in src/lib/adminStats.ts
-- in sync so the Settings link shows for the right account — the SQL list is
-- the one that actually protects the data.
--
-- Everything returned is aggregate counts only: no learner emails, names,
-- user ids, or visit rows ever leave the database through this function.

create or replace function public.is_site_owner()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) in (
    'saifullahalsaif113@gmail.com',
    'saifullahalsaif@icloud.com'
  );
$$;

revoke all on function public.is_site_owner() from public;
revoke all on function public.is_site_owner() from anon;
grant execute on function public.is_site_owner() to authenticated;

create or replace function public.admin_stats()
returns jsonb
language plpgsql
stable
security definer
set search_path = public, auth
as $$
declare
  today date := (now() at time zone 'Asia/Dhaka')::date;
  result jsonb;
  visits jsonb := null;
begin
  if auth.uid() is null or not public.is_site_owner() then
    raise exception 'Not authorized' using errcode = '42501';
  end if;

  -- Visit stats only when the analytics table (0014) exists; until then the
  -- dashboard shows an "analytics collecting" placeholder. Dynamic SQL so
  -- this function still creates cleanly before 0014 is applied.
  if to_regclass('public.site_visits') is not null then
    execute $q$
      select jsonb_build_object(
        'views_today', count(*) filter (
          where (created_at at time zone 'Asia/Dhaka')::date = $1),
        'views_7d', count(*) filter (
          where (created_at at time zone 'Asia/Dhaka')::date > $1 - 7),
        'views_30d', count(*) filter (
          where (created_at at time zone 'Asia/Dhaka')::date > $1 - 30),
        'unique_sessions_30d', count(distinct session_id) filter (
          where (created_at at time zone 'Asia/Dhaka')::date > $1 - 30),
        'signed_in_views_30d', count(*) filter (
          where is_signed_in
            and (created_at at time zone 'Asia/Dhaka')::date > $1 - 30),
        'guest_views_30d', count(*) filter (
          where not is_signed_in
            and (created_at at time zone 'Asia/Dhaka')::date > $1 - 30),
        'top_countries', coalesce((
          select jsonb_agg(jsonb_build_object('label', label, 'count', n)
                           order by n desc)
          from (
            select coalesce(country, '??') as label, count(*) as n
            from public.site_visits
            where (created_at at time zone 'Asia/Dhaka')::date > $1 - 30
            group by 1 order by n desc limit 8
          ) c), '[]'::jsonb),
        'top_pages', coalesce((
          select jsonb_agg(jsonb_build_object('label', label, 'count', n)
                           order by n desc)
          from (
            select path as label, count(*) as n
            from public.site_visits
            where (created_at at time zone 'Asia/Dhaka')::date > $1 - 30
            group by 1 order by n desc limit 8
          ) p), '[]'::jsonb),
        'top_referrers', coalesce((
          select jsonb_agg(jsonb_build_object('label', label, 'count', n)
                           order by n desc)
          from (
            select coalesce(referrer_host, 'direct') as label, count(*) as n
            from public.site_visits
            where (created_at at time zone 'Asia/Dhaka')::date > $1 - 30
            group by 1 order by n desc limit 8
          ) r), '[]'::jsonb),
        'devices', coalesce((
          select jsonb_agg(jsonb_build_object('label', label, 'count', n)
                           order by n desc)
          from (
            select device as label, count(*) as n
            from public.site_visits
            where (created_at at time zone 'Asia/Dhaka')::date > $1 - 30
            group by 1 order by n desc
          ) d), '[]'::jsonb)
      )
      from public.site_visits
    $q$ into visits using today;
  end if;

  select jsonb_build_object(
    'generated_at', now(),
    'users', jsonb_build_object(
      'total', (select count(*) from auth.users),
      'new_7d', (select count(*) from auth.users
                 where (created_at at time zone 'Asia/Dhaka')::date > today - 7),
      'new_30d', (select count(*) from auth.users
                  where (created_at at time zone 'Asia/Dhaka')::date > today - 30),
      'signups_by_day', coalesce((
        select jsonb_agg(jsonb_build_object('date', d, 'count', n) order by d)
        from (
          select (created_at at time zone 'Asia/Dhaka')::date as d, count(*) as n
          from auth.users
          where (created_at at time zone 'Asia/Dhaka')::date > today - 30
          group by 1
        ) s), '[]'::jsonb)
    ),
    'activity', jsonb_build_object(
      'active_today', (select count(distinct user_id) from public.daily_activity
                       where activity_date = today),
      'active_7d', (select count(distinct user_id) from public.daily_activity
                    where activity_date > today - 7),
      'active_30d', (select count(distinct user_id) from public.daily_activity
                     where activity_date > today - 30),
      'xp_total', (select coalesce(sum(xp_earned), 0) from public.daily_activity),
      'minutes_total', (select coalesce(sum(minutes_studied), 0)
                        from public.daily_activity)
    ),
    'learning', jsonb_build_object(
      'lessons_completed', (select count(*) from public.user_progress
                            where lesson_completed),
      'users_with_progress', (select count(distinct user_id)
                              from public.user_progress),
      'avg_lessons_per_user', coalesce((
        select round(count(*) filter (where lesson_completed)::numeric
                     / nullif(count(distinct user_id), 0), 1)
        from public.user_progress), 0),
      'max_lessons_per_user', coalesce((
        select max(n) from (
          select count(*) as n from public.user_progress
          where lesson_completed group by user_id
        ) m), 0),
      'quiz_attempts', (select count(*) from public.quiz_attempts),
      'speaking_attempts', (select count(*) from public.speaking_attempts),
      'bookmarks', (select count(*) from public.vocabulary_bookmarks),
      'day61_sessions', (select count(*) from public.day61_sessions),
      'push_subscriptions', (select count(*) from public.push_subscriptions),
      'achievements', (select count(*) from public.achievements)
    ),
    'visits', visits
  ) into result;

  return result;
end;
$$;

revoke all on function public.admin_stats() from public;
revoke all on function public.admin_stats() from anon;
grant execute on function public.admin_stats() to authenticated;
