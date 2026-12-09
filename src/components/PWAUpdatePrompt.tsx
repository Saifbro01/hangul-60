import { useEffect, useRef, useState } from 'react';
import { Download, RotateCcw, X } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';

/**
 * Lets an installed copy choose when to move to a newly deployed version.
 * The matching service worker waits instead of silently reloading the learner.
 */
export function PWAUpdatePrompt() {
  const { t } = useSettings();
  const [visible, setVisible] = useState(false);
  const registrationRef = useRef<ServiceWorkerRegistration | null>(null);
  const reloadOnControllerChange = useRef(false);

  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;

    let disposed = false;
    let registration: ServiceWorkerRegistration | null = null;
    let installing: ServiceWorker | null = null;

    reloadOnControllerChange.current = Boolean(navigator.serviceWorker.controller);

    const announceWaiting = () => {
      if (!disposed && registration?.waiting) setVisible(true);
    };

    const onStateChange = () => {
      if (installing?.state === 'installed' && navigator.serviceWorker.controller) announceWaiting();
    };

    const onUpdateFound = () => {
      installing?.removeEventListener('statechange', onStateChange);
      installing = registration?.installing ?? null;
      installing?.addEventListener('statechange', onStateChange);
    };

    const onControllerChange = () => {
      if (!reloadOnControllerChange.current) return;
      reloadOnControllerChange.current = false;
      window.location.reload();
    };

    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);

    const register = async () => {
      try {
        registration = await navigator.serviceWorker.register('/sw.js');
        if (disposed) return;
        registrationRef.current = registration;
        registration.addEventListener('updatefound', onUpdateFound);
        announceWaiting();
        await registration.update();
        announceWaiting();
      } catch {
        // Registration/update checks are optional; the current version still works.
      }
    };

    if (document.readyState === 'complete') {
      void register();
    } else {
      window.addEventListener('load', register, { once: true });
    }

    return () => {
      disposed = true;
      registrationRef.current = null;
      registration?.removeEventListener('updatefound', onUpdateFound);
      installing?.removeEventListener('statechange', onStateChange);
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
      window.removeEventListener('load', register);
    };
  }, []);

  const applyUpdate = () => {
    const waiting = registrationRef.current?.waiting;
    if (waiting) {
      reloadOnControllerChange.current = true;
      waiting.postMessage({ type: 'SKIP_WAITING' });
    } else {
      window.location.reload();
    }
  };

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-x-4 bottom-[calc(env(safe-area-inset-bottom)+6.5rem)] z-[80] mx-auto max-w-md rounded-2xl border border-accent/30 bg-[rgba(14,14,19,.97)] p-4 shadow-2xl backdrop-blur md:bottom-5 md:left-auto md:right-5 md:mx-0"
    >
      <div className="flex items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
          <Download size={17} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-ivory">{t('A new version is ready')}</p>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">
            {t('Reload to get the latest lessons, practice and fixes. Your progress is not reset.')}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={applyUpdate}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-accent px-3.5 text-sm font-bold text-[#191307] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <RotateCcw size={15} /> {t('Reload')}
            </button>
            <button
              type="button"
              onClick={() => setVisible(false)}
              className="inline-flex min-h-11 items-center rounded-xl border border-white/10 px-3.5 text-sm font-semibold text-slate-300 transition hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {t('Dismiss')}
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setVisible(false)}
          aria-label={t('Dismiss update notice')}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-500 transition hover:bg-white/5 hover:text-ivory focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <X size={15} />
        </button>
      </div>
    </div>
  );
}
