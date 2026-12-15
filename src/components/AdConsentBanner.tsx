import { useState } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import { adsConfigured, readAdsConsent, saveAdsConsent } from '../lib/ads';

/** First-time ads choice; only appears when AdSense is configured. */
export function AdConsentBanner() {
  const { t } = useSettings();
  const [open, setOpen] = useState(() => adsConfigured() && readAdsConsent() === null);
  if (!open) return null;

  const choose = (value: 'accepted' | 'rejected') => {
    saveAdsConsent(value);
    setOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-label={t('Advertising preferences')}
      className="fixed inset-x-4 bottom-[calc(env(safe-area-inset-bottom)+6rem)] z-50 mx-auto max-w-xl rounded-2xl border border-[rgba(233,206,160,.2)] bg-[rgba(14,14,19,.96)] p-4 shadow-2xl backdrop-blur md:bottom-6"
    >
      <p className="text-sm leading-relaxed text-slate-300">
        <span className="font-semibold text-ivory">{t('Advertisements')}</span> - {t('This site may show third-party ads to support it. Ads never touch your lessons or progress. You can decline; learning stays the same.')}
      </p>
      <div className="mt-3 flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={() => choose('rejected')}
          className="rounded-xl border border-white/10 px-4 py-2 text-sm font-semibold text-slate-300 transition hover:bg-white/5"
        >
          {t('Reject')}
        </button>
        <button
          type="button"
          onClick={() => choose('accepted')}
          className="rounded-xl bg-accent px-4 py-2 text-sm font-bold text-[#191307] transition hover:brightness-110"
        >
          {t('Accept')}
        </button>
      </div>
    </div>
  );
}
