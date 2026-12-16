import { describe, expect, it } from 'vitest';
import {
  buildShareUrl,
  certificateId,
  decodeShareParams,
  encodeShareParams,
  isCertificateId,
  shareQrPath,
  type CertificateFacts,
} from './certificate';

const FACTS: CertificateFacts = { name: 'Saf Example', date: '2026-12-16', score: 93 };

describe('certificate ID', () => {
  it('is deterministic and well-formed', () => {
    expect(certificateId(FACTS)).toBe(certificateId({ ...FACTS }));
    expect(isCertificateId(certificateId(FACTS))).toBe(true);
    expect(certificateId(FACTS)).toMatch(/^H60-[0-9A-Z]{6}$/);
  });

  it('ignores name casing and extra whitespace', () => {
    expect(certificateId({ ...FACTS, name: '  saf   example ' })).toBe(certificateId(FACTS));
  });

  it('changes when any fact changes', () => {
    const base = certificateId(FACTS);
    expect(certificateId({ ...FACTS, name: 'Other Learner' })).not.toBe(base);
    expect(certificateId({ ...FACTS, date: '2026-12-17' })).not.toBe(base);
    expect(certificateId({ ...FACTS, score: 94 })).not.toBe(base);
  });
});

describe('certificate share link', () => {
  it('round-trips through encode/decode', () => {
    const check = decodeShareParams(new URLSearchParams(encodeShareParams(FACTS)));
    expect(check).toEqual({ status: 'valid', facts: FACTS, id: certificateId(FACTS) });
  });

  it('builds a hash-route URL', () => {
    const url = buildShareUrl('https://hangul60.pages.dev', '/', FACTS);
    expect(url.startsWith('https://hangul60.pages.dev/#/certificate/share?')).toBe(true);
    const check = decodeShareParams(new URLSearchParams(url.split('?')[1]));
    expect(check.status).toBe('valid');
  });

  it('rejects tampered name, date or score', () => {
    for (const key of ['name', 'date', 'score'] as const) {
      const params = new URLSearchParams(encodeShareParams(FACTS));
      params.set(key, key === 'score' ? '100' : key === 'date' ? '2026-01-01' : 'Forged Name');
      expect(decodeShareParams(params).status).toBe('invalid');
    }
  });

  it('rejects missing or malformed fields', () => {
    expect(decodeShareParams(new URLSearchParams()).status).toBe('invalid');
    const params = new URLSearchParams(encodeShareParams(FACTS));
    params.set('id', 'H60-!!!!!!');
    expect(decodeShareParams(params).status).toBe('invalid');
    const badDate = new URLSearchParams(encodeShareParams(FACTS));
    badDate.set('date', '16-12-2026');
    expect(decodeShareParams(badDate).status).toBe('invalid');
    const badScore = new URLSearchParams(encodeShareParams(FACTS));
    badScore.set('score', '101');
    expect(decodeShareParams(badScore).status).toBe('invalid');
  });
});

describe('certificate QR code', () => {
  it('encodes the share URL as a non-empty SVG module path', () => {
    const url = buildShareUrl('https://hangul60.pages.dev', '/', FACTS);
    const qr = shareQrPath(url);
    expect(qr.size).toBeGreaterThan(21);
    expect(qr.path.length).toBeGreaterThan(100);
    expect(qr.path).toMatch(/^M\d+ \d+h1v1h-1z/);
    // Deterministic: same learner, same QR.
    expect(shareQrPath(url)).toEqual(qr);
  });

  it('is unique per learner: name, date or score changes the QR', () => {
    const base = shareQrPath(buildShareUrl('https://hangul60.pages.dev', '/', FACTS)).path;
    const otherName = shareQrPath(
      buildShareUrl('https://hangul60.pages.dev', '/', { ...FACTS, name: 'Other Learner' }),
    ).path;
    const otherScore = shareQrPath(
      buildShareUrl('https://hangul60.pages.dev', '/', { ...FACTS, score: 94 }),
    ).path;
    const otherDate = shareQrPath(
      buildShareUrl('https://hangul60.pages.dev', '/', { ...FACTS, date: '2026-12-17' }),
    ).path;
    expect(otherName).not.toBe(base);
    expect(otherScore).not.toBe(base);
    expect(otherDate).not.toBe(base);
  });
});
