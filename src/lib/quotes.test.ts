import { describe, expect, it } from 'vitest';
import { QUOTES, nextQuoteIndex, quoteText } from './quotes';

describe('motivational quotes', () => {
  it('ships a useful pool with both languages filled in', () => {
    expect(QUOTES.length).toBeGreaterThanOrEqual(50);
    for (const quote of QUOTES) {
      expect(quote.en.trim().length).toBeGreaterThan(10);
      expect(quote.bn.trim().length).toBeGreaterThan(10);
    }
  });

  it('returns the requested language', () => {
    expect(quoteText(QUOTES[0], 'en')).toBe(QUOTES[0].en);
    expect(quoteText(QUOTES[0], 'bn')).toBe(QUOTES[0].bn);
  });

  it('never repeats the current quote', () => {
    for (const value of [0, 0.01, 0.25, 0.5, 0.99]) {
      const next = nextQuoteIndex(QUOTES.length, 3, () => value);
      expect(next).not.toBe(3);
      expect(next).toBeGreaterThanOrEqual(0);
      expect(next).toBeLessThan(QUOTES.length);
    }
  });

  it('handles tiny pools safely', () => {
    expect(nextQuoteIndex(0, 0)).toBe(0);
    expect(nextQuoteIndex(1, 0)).toBe(0);
  });
});
