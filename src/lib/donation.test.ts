import { describe, expect, it } from 'vitest';
import { isValidClaim, loadDonationClaims, saveDonationClaim } from './donation';

function mem() {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); } };
}

describe('donation claims', () => {
  it('validates transaction id', () => {
    expect(isValidClaim('  ')).toBe(false);
    expect(isValidClaim('abc')).toBe(false);
    expect(isValidClaim('TXN12345')).toBe(true);
  });
  it('saves and loads claims locally', () => {
    const s = mem();
    saveDonationClaim({ transactionId: ' TXN12345 ', amount: '100' }, s);
    const claims = loadDonationClaims(s);
    expect(claims).toHaveLength(1);
    expect(claims[0].transactionId).toBe('TXN12345');
  });
});
