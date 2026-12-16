// Supabase Edge Function: send the daily study-reminder Web Push.
//
// Trigger it hourly from cron (see docs/PUSH_NOTIFICATIONS.md). Each run sends
// at most one push per subscription per learner-local day, only inside a
// 3-hour window after the learner's chosen reminder time, and prunes
// subscriptions the push service reports as gone (404/410).
//
// Secrets (supabase secrets set ...):
//   VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT (mailto:you@example.com)
//   CRON_SECRET  (caller must send it as the x-cron-secret header)
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase.
// Deploy with: supabase functions deploy send-push-reminders --no-verify-jwt

// @ts-ignore Deno npm specifier, resolved by the Supabase Edge runtime.
import webpush from 'npm:web-push@3.6.7';

interface SubscriptionRow {
  endpoint: string;
  p256dh: string;
  auth: string;
  reminder_time: string;
  timezone: string;
  language: string;
  enabled: boolean;
  last_sent_on: string | null;
}

// --- Scheduling logic: identical copy of src/lib/pushSchedule.ts (tested
// there). Edge Functions deploy standalone, so keep the two in sync. ---
const PUSH_WINDOW_MINUTES = 180;

function parseReminderMinutes(time: string): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?$/.exec(time.trim());
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

function localParts(now: Date, timezone: string): { date: string; minutes: number } | null {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(now);
    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
    const date = `${get('year')}-${get('month')}-${get('day')}`;
    const minutes = (Number(get('hour')) % 24) * 60 + Number(get('minute'));
    return /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(minutes) ? { date, minutes } : null;
  } catch {
    return null;
  }
}

function isPushDue(row: SubscriptionRow, now: Date): boolean {
  if (!row.enabled) return false;
  const target = parseReminderMinutes(row.reminder_time);
  if (target === null) return false;
  const local = localParts(now, row.timezone || 'UTC');
  if (!local || row.last_sent_on === local.date) return false;
  return local.minutes >= target && local.minutes < target + PUSH_WINDOW_MINUTES;
}
// --- end scheduling logic ---

function payload(language: string): string {
  const copy =
    language === 'bn'
      ? {
          title: 'HANGUL 60 · পড়ার সময়',
          body: 'আজকের কোরিয়ান লেসন এখনো অপেক্ষা করছে। একটু সময় রাখুন।',
        }
      : {
          title: 'HANGUL 60 · Study time',
          body: "Today's Korean lesson is still waiting. Set aside an hour.",
        };
  return JSON.stringify({ ...copy, url: '/#/dashboard' });
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

// @ts-ignore Deno global, provided by the Edge runtime.
Deno.serve(async (req: Request) => {
  const cronSecret = Deno.env.get('CRON_SECRET') ?? '';
  if (!cronSecret || req.headers.get('x-cron-secret') !== cronSecret) {
    return json({ error: 'unauthorized' }, 401);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const vapidPublic = Deno.env.get('VAPID_PUBLIC_KEY') ?? '';
  const vapidPrivate = Deno.env.get('VAPID_PRIVATE_KEY') ?? '';
  const vapidSubject = Deno.env.get('VAPID_SUBJECT') ?? 'mailto:admin@hangul60.pages.dev';
  if (!supabaseUrl || !serviceKey || !vapidPublic || !vapidPrivate) {
    return json({ error: 'push not configured: set VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY secrets' }, 503);
  }
  webpush.setVapidDetails(vapidSubject, vapidPublic, vapidPrivate);

  const rest = (path: string, init: RequestInit = {}) =>
    fetch(`${supabaseUrl}/rest/v1/${path}`, {
      ...init,
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        'Content-Type': 'application/json',
        ...(init.headers ?? {}),
      },
    });

  const listRes = await rest(
    'push_subscriptions?enabled=eq.true&select=endpoint,p256dh,auth,reminder_time,timezone,language,enabled,last_sent_on',
  );
  if (!listRes.ok) {
    return json({ error: `could not read subscriptions (${listRes.status})` }, 502);
  }
  const rows = (await listRes.json()) as SubscriptionRow[];
  const now = new Date();
  const due = rows.filter((row) => isPushDue(row, now));

  let sent = 0;
  let pruned = 0;
  let failed = 0;
  for (const row of due) {
    try {
      await webpush.sendNotification(
        { endpoint: row.endpoint, keys: { p256dh: row.p256dh, auth: row.auth } },
        payload(row.language),
        { TTL: 60 * 60 * 3, urgency: 'normal' },
      );
      sent += 1;
      const local = localParts(now, row.timezone || 'UTC');
      await rest(`push_subscriptions?endpoint=eq.${encodeURIComponent(row.endpoint)}`, {
        method: 'PATCH',
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({ last_sent_on: local?.date ?? null, updated_at: now.toISOString() }),
      });
    } catch (error) {
      const status = (error as { statusCode?: number })?.statusCode;
      if (status === 404 || status === 410) {
        await rest(`push_subscriptions?endpoint=eq.${encodeURIComponent(row.endpoint)}`, {
          method: 'DELETE',
          headers: { Prefer: 'return=minimal' },
        });
        pruned += 1;
      } else {
        failed += 1;
      }
    }
  }

  return json({ checked: rows.length, due: due.length, sent, pruned, failed });
});
