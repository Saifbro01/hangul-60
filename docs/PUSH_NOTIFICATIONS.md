# Push notifications — owner setup

The code is shipped: service-worker `push`/`notificationclick` handlers,
Settings subscribe/unsubscribe, a `push_subscriptions` table migration, and a
`send-push-reminders` Supabase Edge Function. **Pushes will not send until you
do the four steps below** (about 15 minutes). Until then, learners still get
the in-tab reminder and Settings says background push is not configured.

## 1. Generate VAPID keys (once)

```sh
npx web-push generate-vapid-keys
```

This prints a public and a private key. The public key is safe to publish;
the private key is a secret — never commit it.

## 2. Give the public key to the site (Cloudflare Pages)

Cloudflare Dashboard → Workers & Pages → `hangul60` → Settings →
Environment variables → add for Production:

```
VITE_VAPID_PUBLIC_KEY=<public key>
```

Then redeploy (Deployments → Retry deployment, or push any commit).

## 3. Create the subscriptions table (Supabase)

Supabase Dashboard → SQL Editor → paste the contents of
`supabase/migrations/0011_push_subscriptions.sql` → Run.

## 4. Deploy the sender + schedule it hourly

Install the Supabase CLI, then from the repo root:

```sh
supabase link --project-ref <your-project-ref>
supabase secrets set \
  VAPID_PUBLIC_KEY=<public key> \
  VAPID_PRIVATE_KEY=<private key> \
  VAPID_SUBJECT=mailto:you@example.com \
  CRON_SECRET=<a long random string you invent>
supabase functions deploy send-push-reminders --no-verify-jwt
```

Schedule an hourly call. Easiest: Supabase Dashboard → SQL Editor, enable
`pg_cron` + `pg_net` (Database → Extensions), then:

```sql
select cron.schedule(
  'hangul60-push-reminders',
  '5 * * * *',  -- every hour at :05
  $$
  select net.http_post(
    url := 'https://<your-project-ref>.supabase.co/functions/v1/send-push-reminders',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', '<the same CRON_SECRET>'
    ),
    body := '{}'::jsonb
  );
  $$
);
```

(Any external cron that POSTs that URL hourly with the `x-cron-secret`
header works just as well.)

## How it behaves

- A learner enables the reminder in Settings (must be signed in) → the
  browser subscription is stored with their chosen time, timezone and
  language. Changing the time/language syncs the row; turning it off
  deletes the row and unsubscribes the device.
- The hourly sender pushes at most once per learner-local day, only within
  3 hours after their chosen time (no midnight buzz if cron was down),
  in Bangla or English, deep-linking to the dashboard.
- Dead subscriptions (push service replies 404/410) are deleted.
- iPhone/iPad: Web Push only works after adding the site to the Home
  Screen (installed PWA). Settings explains this on iOS.
- Test it: enable the reminder, set the time to the next hour, then call
  the function manually with the header and check the JSON reply
  (`sent` should be 1) — or simply wait for the hourly run.
