import { describe, expect, it } from 'vitest';
import { classifyRecognitionError, recognitionSupport } from './speechRecognition';

const IPHONE_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const CHROME_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';

describe('recognitionSupport', () => {
  it('supports Chrome with the API on a secure page', () => {
    expect(
      recognitionSupport({ hasCtor: true, isSecureContext: true, userAgent: CHROME_UA }),
    ).toEqual({ supported: true, isIOS: false, reason: 'ok' });
  });

  it('flags iPhone so the UI can show Dictation guidance', () => {
    const r = recognitionSupport({ hasCtor: true, isSecureContext: true, userAgent: IPHONE_UA });
    expect(r.supported).toBe(true);
    expect(r.isIOS).toBe(true);
  });

  it('detects iPadOS desktop-style UA via touch points', () => {
    const r = recognitionSupport({
      hasCtor: false,
      isSecureContext: true,
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15',
      maxTouchPoints: 5,
    });
    expect(r).toEqual({ supported: false, isIOS: true, reason: 'no-api' });
  });

  it('reports missing API and insecure context', () => {
    expect(
      recognitionSupport({ hasCtor: false, isSecureContext: true, userAgent: CHROME_UA }).reason,
    ).toBe('no-api');
    expect(
      recognitionSupport({ hasCtor: true, isSecureContext: false, userAgent: CHROME_UA }).reason,
    ).toBe('insecure');
  });
});

describe('classifyRecognitionError', () => {
  it('maps browser error codes', () => {
    expect(classifyRecognitionError('no-speech')).toBe('no-speech');
    expect(classifyRecognitionError('not-allowed')).toBe('not-allowed');
    expect(classifyRecognitionError('service-not-allowed')).toBe('not-allowed');
    expect(classifyRecognitionError('network')).toBe('network');
    expect(classifyRecognitionError('audio-capture')).toBe('audio-capture');
    expect(classifyRecognitionError('language-not-supported')).toBe('other');
  });
});
