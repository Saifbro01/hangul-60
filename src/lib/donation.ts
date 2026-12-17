export interface DonationClaim {
  transactionId: string;
  amount?: string;
  note?: string;
  claimedAt: string;
}

const KEY = 'hangul60-donation-claims';

export function loadDonationClaims(storage: Pick<Storage, 'getItem'> | null = typeof localStorage !== 'undefined' ? localStorage : null): DonationClaim[] {
  if (!storage) return [];
  try {
    const raw = storage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((c) => c && typeof c.transactionId === 'string') : [];
  } catch { return []; }
}

export function saveDonationClaim(claim: Omit<DonationClaim, 'claimedAt'>, storage: Pick<Storage, 'getItem' | 'setItem'> | null = typeof localStorage !== 'undefined' ? localStorage : null): DonationClaim[] {
  const entry: DonationClaim = { ...claim, transactionId: claim.transactionId.trim(), claimedAt: new Date().toISOString() };
  const next = [entry, ...loadDonationClaims(storage)].slice(0, 20);
  try { storage?.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
  return next;
}

export function isValidClaim(transactionId: string): boolean {
  return transactionId.trim().length >= 4;
}
