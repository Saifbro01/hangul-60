-- HANGUL 60 — privacy-friendly first-party visit stats.
-- Apply after 0013 (Supabase Dashboard -> SQL Editor -> paste -> Run).
-- The app works without this migration: the tracker inserts fire-and-forget
-- and stays silent until the table exists. Owner queries: docs/ANALYTICS.md.
--
-- Deliberately NOT stored: IP address, cookies, user id, full referrer URL.
-- One row per page view: route path (no query string), referrer hostname,
-- interface language, coarse device class, random per-tab session id,
-- two-letter country code, and whether the visitor was signed in.
-- Visitors can only INSERT; nobody can read rows through the API — the
-- owner reads aggregates in the Supabase dashboard / SQL editor.

create table if not exists public.site_visits (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  path text not null
    check (char_length(path) between 1 and 200 and path like '/%' and path !~ '[?#]'),
  referrer_host text
    check (referrer_host is null or (
      char_length(referrer_host) between 3 and 253
      and referrer_host ~ '^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$'
    )),
  language text not null default 'en' check (language in ('en', 'bn')),
  device text not null default 'desktop' check (device in ('mobile', 'tablet', 'desktop')),
  session_id text not null
    check (char_length(session_id) between 8 and 64 and session_id ~ '^[A-Za-z0-9-]+$'),
  country text check (country is null or country ~ '^[A-Z]{2}$'),
  is_signed_in boolean not null default false
);

create index if not exists site_visits_created_at_idx
  on public.site_visits (created_at desc);
create index if not exists site_visits_country_idx
  on public.site_visits (country);
create index if not exists site_visits_path_idx
  on public.site_visits (path);

alter table public.site_visits enable row level security;

-- Insert-only for the public API roles; no select/update/delete at all.
revoke all on public.site_visits from anon, authenticated;
grant insert on public.site_visits to anon, authenticated;

drop policy if exists "site_visits_insert_anon" on public.site_visits;
create policy "site_visits_insert_anon" on public.site_visits
  for insert to anon with check (true);

drop policy if exists "site_visits_insert_authenticated" on public.site_visits;
create policy "site_visits_insert_authenticated" on public.site_visits
  for insert to authenticated with check (true);
