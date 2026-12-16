# Site analytics (first-party, privacy-friendly)

HANGUL 60 records anonymous visit stats in its own Supabase table
`public.site_visits` (migration `0014_site_visits.sql`). There is no
Google/third-party tracker, no cookie and no IP address stored.

Each page view stores only:

| Column          | Meaning                                                        |
| --------------- | -------------------------------------------------------------- |
| `created_at`    | When the page was viewed                                       |
| `path`          | Route path only, e.g. `/dashboard` (never the query string)    |
| `referrer_host` | Hostname the visitor came from, e.g. `www.facebook.com`, or null for direct visits |
| `language`      | Interface language: `en` or `bn`                               |
| `device`        | Coarse class: `mobile`, `tablet` or `desktop`                  |
| `session_id`    | Random id for one browser-tab session (gone when the tab closes) |
| `country`       | Two-letter country code from Cloudflare's trace endpoint, or null |
| `is_signed_in`  | Whether the visitor was signed in (no user id is stored)       |

Visitors can only insert rows; the public API cannot read them. The owner
reads aggregates in **Supabase Dashboard → SQL Editor** with the queries
below. Dates use Asia/Dhaka. Do Not Track browsers are not recorded.

## Setup

Run `supabase/migrations/0014_site_visits.sql` once in the SQL Editor.
Until then the tracker stays silent and nothing breaks.

## Views and unique sessions: today / 7 days / 30 days

```sql
select
  count(*) filter (where created_at >= date_trunc('day', now() at time zone 'Asia/Dhaka') at time zone 'Asia/Dhaka') as views_today,
  count(distinct session_id) filter (where created_at >= date_trunc('day', now() at time zone 'Asia/Dhaka') at time zone 'Asia/Dhaka') as sessions_today,
  count(*) filter (where created_at >= now() - interval '7 days') as views_7d,
  count(distinct session_id) filter (where created_at >= now() - interval '7 days') as sessions_7d,
  count(*) filter (where created_at >= now() - interval '30 days') as views_30d,
  count(distinct session_id) filter (where created_at >= now() - interval '30 days') as sessions_30d
from public.site_visits;
```

## Views per day (last 30 days)

```sql
select
  (created_at at time zone 'Asia/Dhaka')::date as day,
  count(*) as views,
  count(distinct session_id) as sessions
from public.site_visits
where created_at >= now() - interval '30 days'
group by day
order by day desc;
```

## Top countries (last 30 days)

```sql
select
  coalesce(country, 'unknown') as country,
  count(*) as views,
  count(distinct session_id) as sessions
from public.site_visits
where created_at >= now() - interval '30 days'
group by country
order by views desc
limit 20;
```

## Top pages (last 30 days)

```sql
select path, count(*) as views, count(distinct session_id) as sessions
from public.site_visits
where created_at >= now() - interval '30 days'
group by path
order by views desc
limit 20;
```

## Top referrers — where visitors come from (last 30 days)

```sql
select
  coalesce(referrer_host, '(direct)') as referrer,
  count(*) as views,
  count(distinct session_id) as sessions
from public.site_visits
where created_at >= now() - interval '30 days'
group by referrer_host
order by views desc
limit 20;
```

## Signed-in vs guest (last 30 days)

```sql
select
  case when is_signed_in then 'signed-in' else 'guest' end as visitor,
  count(*) as views,
  count(distinct session_id) as sessions
from public.site_visits
where created_at >= now() - interval '30 days'
group by is_signed_in
order by views desc;
```

## Device and language split (last 30 days)

```sql
select device, language, count(*) as views, count(distinct session_id) as sessions
from public.site_visits
where created_at >= now() - interval '30 days'
group by device, language
order by views desc;
```

## Housekeeping

Old rows can be pruned any time, e.g. keep one year:

```sql
delete from public.site_visits where created_at < now() - interval '1 year';
```
