import { useEffect } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { useProgress } from '../contexts/ProgressContext';
import { localDateKey } from '../lib/localDate';
import {
  markReminderSent,
  notificationPermission,
  reminderCopy,
  reminderSentToday,
  reminderTimeReached,
  showReminder,
  studiedToday,
} from '../lib/notifications';

/**
 * Fires the daily reminder once the configured time is reached, while the app
 * is open in a tab. It skips days that already have study activity.
 */
export function ReminderWatcher() {
  const { settings } = useSettings();
  const { state } = useProgress();
  const { enabled, time } = settings.notifications;

  useEffect(() => {
    if (!enabled) return;

    const tick = () => {
      if (notificationPermission() !== 'granted') return;
      if (!reminderTimeReached(time)) return;
      const today = localDateKey();
      if (reminderSentToday(today)) return;
      if (studiedToday(state, today)) return;
      if (!showReminder(reminderCopy(settings.language))) return;
      markReminderSent(today);
    };

    tick();
    const timer = window.setInterval(tick, 60_000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [enabled, time, state, settings.language]);

  return null;
}
