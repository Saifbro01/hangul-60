// Pure scheduling logic for daily push reminders.
//
// The Supabase Edge Function (supabase/functions/send-push-reminders) carries
// an identical copy of this algorithm because Deno functions are deployed
// standalone; keep the two in sync. Tests here pin the behaviour.

export interface PushDueInput {
  /** "HH:MM" local reminder time chosen by the learner. */
  reminderTime: string;
  /** IANA timezone, e.g. "Asia/Dhaka". */
  timezone: string;
  /** Local date (YYYY-MM-DD in `timezone`) of the last push sent, or null. */
  lastSentOn: string | null;
  enabled: boolean;
}

/** How long after the chosen time a reminder may still be delivered. */
export const PUSH_WINDOW_MINUTES = 180;

const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?$/;

export function parseReminderMinutes(time: string): number | null {
  const match = TIME_RE.exec(time.trim());
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

/** Local date + minutes-of-day for `now` in `timezone`; null for a bad zone. */
export function localParts(now: Date, timezone: string): { date: string; minutes: number } | null {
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
    const minutes = Number(get('hour')) % 24 * 60 + Number(get('minute'));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(minutes)) return null;
    return { date, minutes };
  } catch {
    return null;
  }
}

/**
 * Due when enabled, not already sent on the learner's local day, and the
 * local clock is inside [reminderTime, reminderTime + window). The window
 * stops a late cron run from buzzing someone at midnight for a 19:00 reminder.
 */
export function isPushDue(input: PushDueInput, now: Date = new Date()): boolean {
  if (!input.enabled) return false;
  const target = parseReminderMinutes(input.reminderTime);
  if (target === null) return false;
  const local = localParts(now, input.timezone || 'UTC');
  if (!local) return false;
  if (input.lastSentOn === local.date) return false;
  return local.minutes >= target && local.minutes < target + PUSH_WINDOW_MINUTES;
}

/** Local YYYY-MM-DD for `now` in `timezone` (for stamping last_sent_on). */
export function localDateIn(now: Date, timezone: string): string | null {
  return localParts(now, timezone || 'UTC')?.date ?? null;
}
