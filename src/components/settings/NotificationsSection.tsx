import { useEffect, useState } from 'react';
import { BellRing, Clock, Send } from 'lucide-react';
import { useSettings } from '../../contexts/SettingsContext';
import {
  notificationPermission,
  notificationsSupported,
  reminderCopy,
  requestNotificationPermission,
  showReminder,
} from '../../lib/notifications';
import { Button, useToast } from '../ui';

type PermissionState = NotificationPermission | 'unsupported';

/** Daily reminder toggle, time picker and a test notification. */
export function NotificationsSection() {
  const { settings, setNotifications, t } = useSettings();
  const { show } = useToast();
  const [permission, setPermission] = useState<PermissionState>(() => notificationPermission());

  useEffect(() => {
    setPermission(notificationPermission());
  }, []);

  const supported = notificationsSupported();
  const granted = permission === 'granted';
  const denied = permission === 'denied';
  const enabled = settings.notifications.enabled && granted;

  const enable = async () => {
    let next: PermissionState = permission;
    if (next !== 'granted') next = await requestNotificationPermission();
    setPermission(next);
    if (next === 'granted') {
      setNotifications({ enabled: true });
      show(t('Reminder enabled.'), 'success');
    } else {
      show(t('Notification permission was not granted.'), 'error');
    }
  };

  const toggle = () => {
    if (enabled) {
      setNotifications({ enabled: false });
      show(t('Reminder turned off.'), 'info');
      return;
    }
    void enable();
  };

  const sendTest = async () => {
    let next: PermissionState = permission;
    if (next !== 'granted') next = await requestNotificationPermission();
    setPermission(next);
    if (next !== 'granted') {
      show(t('Notification permission was not granted.'), 'error');
      return;
    }
    const ok = showReminder(reminderCopy(settings.language));
    show(ok ? t('Test notification sent.') : t('Could not send the test notification.'), ok ? 'success' : 'error');
  };

  return (
    <section aria-labelledby="notification-settings-title" className="space-y-4">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
          <BellRing size={18} />
        </span>
        <div>
          <h2 id="notification-settings-title" className="text-lg font-semibold text-ivory">{t('Notifications')}</h2>
          <p className="text-sm text-slate-400">{t('A gentle daily study reminder')}</p>
        </div>
      </div>

      <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-white/[.07] bg-white/[.025] px-3.5 py-3">
        <span className="text-sm font-medium text-slate-200">{t('Enable reminder')}</span>
        <input
          type="checkbox"
          role="switch"
          checked={enabled}
          disabled={!supported || denied}
          onChange={toggle}
          className="h-5 w-5 rounded border-white/20 accent-[var(--th-accent,#d9b878)] disabled:opacity-40"
        />
      </label>

      <div className="flex flex-wrap items-end gap-3">
        <label className="block space-y-1.5 text-sm">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-300"><Clock size={14} /> {t('Remind me at')}</span>
          <input
            type="time"
            value={settings.notifications.time}
            onChange={(event) => setNotifications({ time: event.target.value })}
            className="rounded-xl border border-white/10 bg-ink px-3 py-2 text-sm text-slate-100 outline-none focus:border-accent"
          />
        </label>
        <Button type="button" variant="secondary" onClick={() => void sendTest()} disabled={!supported}>
          <Send size={15} /> {t('Send a test notification')}
        </Button>
      </div>

      {!supported && (
        <p className="rounded-xl border border-amber-400/25 bg-amber-400/10 px-3 py-2.5 text-xs text-amber-100">
          {t('This browser does not support notifications.')}
        </p>
      )}
      {supported && denied && (
        <p className="rounded-xl border border-red-400/25 bg-red-400/10 px-3 py-2.5 text-xs text-red-200">
          {t('Notifications are blocked in this browser. Allow them in the site settings, then reload.')}
        </p>
      )}

      <p className="text-xs leading-relaxed text-slate-500">
        {t('Reminders work while HANGUL 60 is open in a browser tab. A true background push reminder needs a server, which is not configured yet.')}
      </p>
    </section>
  );
}
