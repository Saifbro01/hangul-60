import { beforeEach, describe, expect, it } from 'vitest';
import { adsConsentGranted, adsConfigured, readAdsConsent, saveAdsConsent, slotIdFor } from './ads';

describe('ads', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('is off by default in unconfigured builds', () => {
    expect(adsConfigured()).toBe(false);
    expect(slotIdFor('dashboard')).toBe('');
    expect(slotIdFor('lesson')).toBe('');
    expect(slotIdFor('profile')).toBe('');
  });

  it('consent starts unset and remembers accepted/rejected', () => {
    expect(readAdsConsent()).toBeNull();
    expect(adsConsentGranted()).toBe(false);
    saveAdsConsent('accepted');
    expect(readAdsConsent()).toBe('accepted');
    expect(adsConsentGranted()).toBe(true);
    saveAdsConsent('rejected');
    expect(readAdsConsent()).toBe('rejected');
    expect(adsConsentGranted()).toBe(false);
  });
});
