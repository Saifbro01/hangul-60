import { describe, expect, it } from 'vitest';
import {
  DEDUPE_WINDOW_MS,
  detectDevice,
  doNotTrackEnabled,
  parseTraceCountry,
  referrerHost,
  sanitizePath,
  shouldTrackView,
} from './analytics';

describe('parseTraceCountry', () => {
  it('reads loc= from a Cloudflare trace body', () => {
    const trace = 'fl=123\nh=www.cloudflare.com\nip=203.0.113.7\nloc=BD\ntls=TLSv1.3\n';
    expect(parseTraceCountry(trace)).toBe('BD');
  });

  it('returns null for unknown, missing or malformed codes', () => {
    expect(parseTraceCountry('loc=XX\n')).toBeNull();
    expect(parseTraceCountry('fl=123\n')).toBeNull();
    expect(parseTraceCountry('loc=Bangladesh\n')).toBeNull();
    expect(parseTraceCountry('')).toBeNull();
  });
});

describe('detectDevice', () => {
  it('classifies phones, tablets and desktops coarsely', () => {
    expect(
      detectDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148'),
    ).toBe('mobile');
    expect(detectDevice('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Mobile Safari/537.36')).toBe(
      'mobile',
    );
    expect(detectDevice('Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15')).toBe('tablet');
    expect(detectDevice('Mozilla/5.0 (Linux; Android 13; SM-X710) AppleWebKit/537.36 Safari/537.36')).toBe('tablet');
    expect(detectDevice('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36')).toBe(
      'desktop',
    );
  });

  it('treats a touch Macintosh UA as an iPad, a plain one as desktop', () => {
    const mac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15';
    expect(detectDevice(mac, 5)).toBe('tablet');
    expect(detectDevice(mac, 0)).toBe('desktop');
  });
});

describe('referrerHost', () => {
  it('keeps only the hostname of an external referrer', () => {
    expect(referrerHost('https://www.facebook.com/groups/123?ref=share', 'hangul60.pages.dev')).toBe(
      'www.facebook.com',
    );
    expect(referrerHost('https://l.facebook.com/l.php?u=https%3A%2F%2Fhangul60.pages.dev', 'hangul60.pages.dev')).toBe(
      'l.facebook.com',
    );
  });

  it('returns null for direct, same-site or broken referrers', () => {
    expect(referrerHost('', 'hangul60.pages.dev')).toBeNull();
    expect(referrerHost('https://hangul60.pages.dev/#/dashboard', 'hangul60.pages.dev')).toBeNull();
    expect(referrerHost('not a url', 'hangul60.pages.dev')).toBeNull();
  });
});

describe('shouldTrackView', () => {
  it('dedupes rapid repeats of the same path only', () => {
    const last = { path: '/dashboard', at: 10_000 };
    expect(shouldTrackView('/dashboard', 10_000 + DEDUPE_WINDOW_MS - 1, last)).toBe(false);
    expect(shouldTrackView('/dashboard', 10_000 + DEDUPE_WINDOW_MS, last)).toBe(true);
    expect(shouldTrackView('/lessons', 10_001, last)).toBe(true);
    expect(shouldTrackView('/dashboard', 10_001, null)).toBe(true);
  });

  it('rejects paths that are not routes', () => {
    expect(shouldTrackView('dashboard', 0, null)).toBe(false);
    expect(shouldTrackView('', 0, null)).toBe(false);
  });
});

describe('sanitizePath', () => {
  it('strips query and hash so shared links cannot leak personal data', () => {
    expect(sanitizePath('/certificate/share?name=Someone&score=95')).toBe('/certificate/share');
    expect(sanitizePath('/dashboard#top')).toBe('/dashboard');
    expect(sanitizePath('')).toBe('/');
  });
});

describe('doNotTrackEnabled', () => {
  it('honours the standard and legacy flags', () => {
    expect(doNotTrackEnabled({ doNotTrack: '1' })).toBe(true);
    expect(doNotTrackEnabled({ doNotTrack: 'yes' })).toBe(true);
    expect(doNotTrackEnabled({ msDoNotTrack: '1' })).toBe(true);
    expect(doNotTrackEnabled({ doNotTrack: '0' })).toBe(false);
    expect(doNotTrackEnabled({ doNotTrack: null })).toBe(false);
    expect(doNotTrackEnabled({})).toBe(false);
  });
});
