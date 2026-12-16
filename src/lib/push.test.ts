import { describe, expect, it } from 'vitest';
import {
  arrayBufferToBase64Url,
  FALLBACK_VAPID_PUBLIC_KEY,
  pushConfigured,
  resolveVapidPublicKey,
  urlBase64ToUint8Array,
} from './push';
import { isPushDue, localDateIn, localParts, parseReminderMinutes } from './pushSchedule';

describe('vapid key encoding', () => {
  it('decodes base64url to bytes', () => {
    // "hello?" in base64url is aGVsbG8_
    expect([...urlBase64ToUint8Array('aGVsbG8_')]).toEqual([104, 101, 108, 108, 111, 63]);
  });

  it('round-trips subscription keys', () => {
    const bytes = new Uint8Array([0, 1, 250, 251, 252, 253, 254, 255]);
    const encoded = arrayBufferToBase64Url(bytes.buffer as ArrayBuffer);
    expect(encoded).not.toMatch(/[+/=]/);
    expect([...urlBase64ToUint8Array(encoded)]).toEqual([...bytes]);
  });

  it('handles a missing key', () => {
    expect(arrayBufferToBase64Url(null)).toBe('');
  });

  it('falls back to the baked-in public key when env is missing', () => {
    expect(resolveVapidPublicKey(undefined)).toBe(FALLBACK_VAPID_PUBLIC_KEY);
    expect(resolveVapidPublicKey('')).toBe(FALLBACK_VAPID_PUBLIC_KEY);
    expect(resolveVapidPublicKey('   ')).toBe(FALLBACK_VAPID_PUBLIC_KEY);
    expect(pushConfigured()).toBe(true);
    // 65-byte uncompressed P-256 point.
    expect(urlBase64ToUint8Array(FALLBACK_VAPID_PUBLIC_KEY)).toHaveLength(65);
  });

  it('prefers the env key over the fallback', () => {
    expect(resolveVapidPublicKey(' env-key ')).toBe('env-key');
  });
});

describe('push scheduling', () => {
  // 2026-12-16T13:30:00Z is 19:30 in Asia/Dhaka (UTC+6).
  const eveningDhaka = new Date('2026-12-16T13:30:00Z');
  const base = { reminderTime: '19:00', timezone: 'Asia/Dhaka', lastSentOn: null, enabled: true };

  it('is due inside the window after the chosen local time', () => {
    expect(isPushDue(base, eveningDhaka)).toBe(true);
  });

  it('is not due before the chosen local time', () => {
    expect(isPushDue(base, new Date('2026-12-16T12:59:00Z'))).toBe(false); // 18:59 Dhaka
  });

  it('is not due long after the window (no midnight buzz)', () => {
    expect(isPushDue(base, new Date('2026-12-16T16:00:00Z'))).toBe(false); // 22:00 Dhaka
  });

  it('is not due twice on the same local day', () => {
    expect(isPushDue({ ...base, lastSentOn: '2026-12-16' }, eveningDhaka)).toBe(false);
    expect(isPushDue({ ...base, lastSentOn: '2026-12-15' }, eveningDhaka)).toBe(true);
  });

  it('respects enabled=false and bad input', () => {
    expect(isPushDue({ ...base, enabled: false }, eveningDhaka)).toBe(false);
    expect(isPushDue({ ...base, reminderTime: '25:00' }, eveningDhaka)).toBe(false);
    expect(isPushDue({ ...base, timezone: 'Not/AZone' }, eveningDhaka)).toBe(false);
  });

  it('accepts Postgres time values with seconds', () => {
    expect(parseReminderMinutes('19:00:00')).toBe(19 * 60);
    expect(parseReminderMinutes('nope')).toBeNull();
  });

  it('computes local date and minutes per timezone', () => {
    expect(localParts(eveningDhaka, 'Asia/Dhaka')).toEqual({ date: '2026-12-16', minutes: 19 * 60 + 30 });
    expect(localDateIn(eveningDhaka, 'America/New_York')).toBe('2026-12-16');
    expect(localDateIn(new Date('2026-12-16T02:00:00Z'), 'America/New_York')).toBe('2026-12-15');
  });
});
