-- HANGUL 60 — Web Push subscriptions for daily study reminders.
-- Apply after 0010 (Supabase Dashboard -> SQL Editor -> paste -> Run).
-- The app works without this migration: reminders then stay in-tab only and
-- Settings says background push is not configured. Full setup (VAPID keys,
-- Edge Function, cron): docs/PUSH_NOTIFICATIONS.md.

create table if not exists public.push_subscriptions (
  endpoint text primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  p256dh text not null,
  auth text not null,
  reminder_time time not null default '19:00',
  timezone text not null default 'Asia/Dhaka',
  language text not null default 'en' check (language in ('en', 'bn')),
  enabled boolean not null default true,
  last_sent_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists push_subscriptions_user_idx
  on public.push_subscriptions (user_id);
create index if not exists push_subscriptions_enabled_idx
  on public.push_subscriptions (enabled) where enabled;

alter table public.push_subscriptions enable row level security;

drop policy if exists "push_subscriptions_own" on public.push_subscriptions;
create policy "push_subscriptions_own" on public.push_subscriptions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
