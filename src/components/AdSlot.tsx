import { useEffect, useState } from 'react';
import { useSettings } from '../contexts/SettingsContext';
import {
  ADS_CONSENT_EVENT,
  ADSENSE_CLIENT,
  adsConsentGranted,
  slotIdFor,
  type AdPlacement,
} from '../lib/ads';

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[];
  }
}

let scriptInjected = false;

function injectAdSenseScript(client: string): void {
  if (scriptInjected) return;
  if (document.querySelector('script[data-adsense="1"]')) {
    scriptInjected = true;
    return;
  }
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`;
  script.crossOrigin = 'anonymous';
  script.dataset.adsense = '1';
  document.head.appendChild(script);
  scriptInjected = true;
}

/**
 * One responsive ad slot. Renders nothing unless AdSense is configured, the
 * slot id is set, and the user has accepted ads. Never rendered inside
 * practice/exercise/quiz areas.
 */
export function AdSlot({ placement, className = '' }: { placement: AdPlacement; className?: string }) {
  const { t } = useSettings();
  const slot = slotIdFor(placement);
  const [granted, setGranted] = useState(adsConsentGranted);

  useEffect(() => {
    const onConsent = () => setGranted(adsConsentGranted());
    window.addEventListener(ADS_CONSENT_EVENT, onConsent);
    return () => window.removeEventListener(ADS_CONSENT_EVENT, onConsent);
  }, []);

  useEffect(() => {
    if (!ADSENSE_CLIENT || !slot || !granted) return;
    injectAdSenseScript(ADSENSE_CLIENT);
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // AdSense not ready or blocked: slot simply stays empty.
    }
  }, [granted, slot]);

  if (!ADSENSE_CLIENT || !slot || !granted) return null;

  return (
    <div className={`ad-slot my-4 rounded-xl border border-white/[.06] bg-white/[.02] p-3 ${className}`}>
      <p className="mb-2 text-[10px] font-semibold uppercase tracking-[.18em] text-[#7e796e]">{t('Advertisement')}</p>
      <ins
        className="adsbygoogle"
        style={{ display: 'block', minHeight: '90px' }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
