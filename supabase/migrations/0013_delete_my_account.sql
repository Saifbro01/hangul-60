-- HANGUL 60 — self-serve account deletion.
-- Apply after 0012 (Supabase Dashboard -> SQL Editor -> paste -> Run).
-- The app handles this migration not being applied yet: account deletion
-- then shows an error and nothing is deleted.
--
-- Deleting the auth.users row cascades to every student-owned table
-- (profiles, user_progress, quiz_attempts, vocabulary_bookmarks,
-- speaking_attempts, daily_activity, achievements, review_cards,
-- skill_stats, daily_challenges, push_subscriptions, day61_sessions),
-- because they all reference auth.users(id) on delete cascade.
-- The function can only ever delete the caller's own account:
-- auth.uid() comes from the caller's JWT, never from an argument.

create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Not signed in';
  end if;
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_my_account() from public;
revoke all on function public.delete_my_account() from anon;
grant execute on function public.delete_my_account() to authenticated;
