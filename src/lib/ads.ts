/* Ad revenue (optional, off by default).
 *
 * Nothing renders unless VITE_ADSENSE_CLIENT and the per-placement slot id are
 * configured. No paid APIs are used; ads come from Google AdSense when enabled.
 */

export type AdPlacement = 'dashboard' | 'lesson' | 'profile';

export const ADSENSE_CLIENT = (import.meta.env.VITE_ADSENSE_CLIENT ?? '').trim();

const SLOTS: Record<AdPlacement, string | undefined> = {
  dashboard: import.meta.env.VITE_ADSENSE_SLOT_DASHBOARD,
  lesson: import.meta.env.VITE_ADSENSE_SLOT_LESSON,
  profile: import.meta.env.VITE_ADSENSE_SLOT_PROFILE,
};

export function slotIdFor(placement: AdPlacement): string {
  return (SLOTS[placement] ?? '').trim();
}

export function adsConfigured(): boolean {
  return Boolean(ADSENSE_CLIENT);
}

/* ---------------- Consent (device-local) ---------------- */

const CONSENT_KEY = 'hangul60:adsConsent';
export const ADS_CONSENT_EVENT = 'hangul60:ads-consent';

export type AdsConsent = 'accepted' | 'rejected';

export function readAdsConsent(): AdsConsent | null {
  try {
    const value = localStorage.getItem(CONSENT_KEY);
    return value === 'accepted' || value === 'rejected' ? value : null;
  } catch {
    return null;
  }
}

export function saveAdsConsent(value: AdsConsent): void {
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    // Storage blocked: consent lasts for this page view only.
  }
  try {
    window.dispatchEvent(new Event(ADS_CONSENT_EVENT));
  } catch {
    // No window (SSR/test): nothing to notify.
  }
}

export function adsConsentGranted(): boolean {
  return readAdsConsent() === 'accepted';
}
