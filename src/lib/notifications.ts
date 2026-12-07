// Daily study reminders.
//
// The web Notification API is enough while HANGUL 60 is open in a tab.
// True background delivery needs a push server (or a service worker with
// Periodic Background Sync, which is not available on every browser), so this
// module deliberately stays honest: it schedules in-tab reminders only.

export const REMINDER_LAST_KEY = 'hangul60:reminder:last';

export function notificationsSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function notificationPermission(): NotificationPermission | 'unsupported' {
  if (!notificationsSupported()) return 'unsupported';
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (!notificationsSupported()) return 'unsupported';
  if (Notification.permission === 'granted' || Notification.permission === 'denied') return Notification.permission;
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export interface ReminderCopy {
  title: string;
  body: string;
}

export function reminderCopy(language: 'en' | 'bn'): ReminderCopy {
  if (language === 'bn') {
    return {
      title: 'HANGUL 60 · পড়ার সময়',
      body: 'আজকের কোরিয়ান লেসন এখনো অপেক্ষা করছে। ২০ মিনিট সময় রাখুন।',
    };
  }
  return {
    title: 'HANGUL 60 · Study time',
    body: "Today's Korean lesson is still waiting. Set aside 20 minutes.",
  };
}

export function showReminder(copy: ReminderCopy): boolean {
  if (notificationPermission() !== 'granted') return false;
  try {
    const note = new Notification(copy.title, { body: copy.body, tag: 'hangul60-daily' });
    note.onclick = () => {
      window.focus();
      note.close();
    };
    return true;
  } catch {
    return false;
  }
}

/** True once the local clock has reached the HH:MM reminder time. */
export function reminderTimeReached(time: string, now: Date = new Date()): boolean {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);
  if (!match) return false;
  const minutes = Number(match[1]) * 60 + Number(match[2]);
  return now.getHours() * 60 + now.getMinutes() >= minutes;
}

/** A student counts as having studied when they logged minutes or finished a test today. */
export function studiedToday(
  state: { daily: Record<string, { minutes: number }>; attempts: { date: string }[]; lessons: Record<string, { completedAt: string | null }> },
  today: string,
): boolean {
  if ((state.daily[today]?.minutes ?? 0) > 0) return true;
  if (state.attempts.some((attempt) => attempt.date.slice(0, 10) === today)) return true;
  return Object.values(state.lessons).some((lesson) => (lesson.completedAt ?? '').slice(0, 10) === today);
}

/** True when a reminder was already delivered for this local day. */
export function reminderSentToday(today: string): boolean {
  try {
    return localStorage.getItem(REMINDER_LAST_KEY) === today;
  } catch {
    return false;
  }
}

export function markReminderSent(today: string): void {
  try {
    localStorage.setItem(REMINDER_LAST_KEY, today);
  } catch {
    // Storage blocked: a reminder may repeat this session, which is acceptable.
  }
}
