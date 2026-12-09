import { useEffect, useState } from 'react';
import { Download, Smartphone } from 'lucide-react';
import { useSettings } from '../../contexts/SettingsContext';

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function isStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
}

function isIos(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

/**
 * "Install app" control in Settings. Chrome/Edge/Android show a native prompt;
 * iOS gets the Add to Home Screen hint because Safari has no install event.
 */
export function InstallSection() {
  const { t } = useSettings();
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(isStandalone);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setPromptEvent(null);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const install = async () => {
    if (!promptEvent) return;
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice.outcome === 'accepted') setInstalled(true);
    setPromptEvent(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-accent/25 bg-accent/10 text-accent">
          <Smartphone size={18} />
        </span>
        <div>
          <h2 className="text-lg font-semibold text-ivory">{t('Install app')}</h2>
          <p className="text-sm text-slate-400">
            {t('Add HANGUL 60 to your home screen and lessons keep working offline after the first visit.')}
          </p>
        </div>
      </div>

      {installed ? (
        <p className="rounded-xl border border-jade/25 bg-jade/10 px-4 py-3 text-sm text-[#b3d7c9]">
          {t('Installed — open HANGUL 60 from your home screen.')}
        </p>
      ) : (
        <div className="space-y-2">
          {promptEvent && (
            <button
              type="button"
              onClick={install}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-bold text-[#191307] transition hover:brightness-110"
            >
              <Download size={16} /> {t('Install app')}
            </button>
          )}
          <p className="text-xs leading-relaxed text-slate-500">
            {isIos()
              ? t('On iPhone or iPad: open the Share menu in Safari, then choose "Add to Home Screen".')
              : t('In Chrome or Edge, use the install icon in the address bar — or the browser menu → Install app.')}
          </p>
        </div>
      )}
    </div>
  );
}
