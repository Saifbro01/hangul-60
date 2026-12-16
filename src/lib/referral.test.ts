import { describe, expect, it } from 'vitest';
import {
  REFERRAL_STORAGE_KEY,
  REFERRAL_XP,
  applyReferralBonusXp,
  buildInviteLink,
  captureReferralFromUrl,
  clearStoredReferralCode,
  facebookShareUrlFor,
  inviteShareText,
  isMissingReferralFunction,
  normalizeReferralCode,
  parseReferralCode,
  parseReferralInfo,
  referralStatus,
  storedReferralCode,
  whatsappShareUrl,
} from './referral';
import { emptyState, mergeStates, totalXp, validateImport } from '../utils/progressState';

function fakeStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
    map,
  };
}

describe('normalizeReferralCode', () => {
  it('upper-cases and trims valid codes', () => {
    expect(normalizeReferralCode(' ab3k9xzq ')).toBe('AB3K9XZQ');
    expect(normalizeReferralCode('ABC123')).toBe('ABC123');
  });

  it('rejects invalid codes', () => {
    for (const bad of ['', 'AB1', 'AB3K9XZQTOOLONG1', 'AB3K-9XZ', 'AB3K 9XZ', null, 42, undefined]) {
      expect(normalizeReferralCode(bad)).toBeNull();
    }
  });
});

describe('parseReferralCode', () => {
  it('reads ?ref= before the hash (the shared invite link shape)', () => {
    expect(parseReferralCode('?ref=AB3K9XZQ', '#/')).toBe('AB3K9XZQ');
    expect(parseReferralCode('?utm=x&ref=ab3k9xzq')).toBe('AB3K9XZQ');
  });

  it('reads ?ref= inside the hash route too', () => {
    expect(parseReferralCode('', '#/?ref=AB3K9XZQ')).toBe('AB3K9XZQ');
    expect(parseReferralCode('', '#/signup?ref=AB3K9XZQ')).toBe('AB3K9XZQ');
  });

  it('returns null without a valid code', () => {
    expect(parseReferralCode('', '#/dashboard')).toBeNull();
    expect(parseReferralCode('?ref=nope!')).toBeNull();
    expect(parseReferralCode('?other=AB3K9XZQ')).toBeNull();
  });
});

describe('invite link and share urls', () => {
  it('builds the public invite link', () => {
    expect(buildInviteLink('ab3k9xzq')).toBe('https://hangul60.pages.dev/?ref=AB3K9XZQ');
    expect(buildInviteLink('bad!')).toBe('https://hangul60.pages.dev/');
  });

  it('mentions the XP bonus in both languages', () => {
    const link = buildInviteLink('AB3K9XZQ');
    expect(inviteShareText(link, 'en')).toContain(`${REFERRAL_XP} XP`);
    expect(inviteShareText(link, 'en')).toContain(link);
    expect(inviteShareText(link, 'bn')).toContain(`${REFERRAL_XP} XP`);
    expect(inviteShareText(link, 'bn')).toContain(link);
  });

  it('encodes WhatsApp and Facebook share urls', () => {
    const link = buildInviteLink('AB3K9XZQ');
    expect(whatsappShareUrl(link, 'en')).toContain('https://wa.me/?text=');
    expect(decodeURIComponent(whatsappShareUrl(link, 'en'))).toContain(link);
    expect(facebookShareUrlFor(link)).toBe(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`,
    );
  });
});

describe('capture / store / clear', () => {
  it('persists a captured code through sign-up until cleared', () => {
    const storage = fakeStorage();
    expect(captureReferralFromUrl({ search: '?ref=AB3K9XZQ', hash: '#/' }, storage)).toBe('AB3K9XZQ');
    expect(storage.map.get(REFERRAL_STORAGE_KEY)).toBe('AB3K9XZQ');
    expect(storedReferralCode(storage)).toBe('AB3K9XZQ');
    clearStoredReferralCode(storage);
    expect(storedReferralCode(storage)).toBeNull();
  });

  it('a newer valid code replaces an older unclaimed one', () => {
    const storage = fakeStorage();
    captureReferralFromUrl({ search: '?ref=AAAAAAAA', hash: '' }, storage);
    captureReferralFromUrl({ search: '?ref=BBBBBBBB', hash: '' }, storage);
    expect(storedReferralCode(storage)).toBe('BBBBBBBB');
  });

  it('ignores visits without a code and survives blocked storage', () => {
    const storage = fakeStorage();
    expect(captureReferralFromUrl({ search: '', hash: '#/dashboard' }, storage)).toBeNull();
    expect(storedReferralCode(storage)).toBeNull();
    const blocked = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
      removeItem: () => {
        throw new Error('blocked');
      },
    };
    expect(captureReferralFromUrl({ search: '?ref=AB3K9XZQ', hash: '' }, blocked)).toBe('AB3K9XZQ');
    expect(storedReferralCode(blocked)).toBeNull();
    expect(() => clearStoredReferralCode(blocked)).not.toThrow();
  });
});

describe('parseReferralInfo / referralStatus', () => {
  it('parses the RPC payload', () => {
    expect(
      parseReferralInfo({ code: 'AB3K9XZQ', invited: 3, pending: 1, rewarded: 2, xp_earned: 400 }),
    ).toEqual({ code: 'AB3K9XZQ', invited: 3, pending: 1, rewarded: 2, xpEarned: 400 });
  });

  it('derives XP from rewarded count and clamps junk', () => {
    expect(parseReferralInfo({ code: 'AB3K9XZQ', rewarded: 1 })).toMatchObject({ xpEarned: 200 });
    expect(parseReferralInfo({ code: 'AB3K9XZQ', invited: -5 })).toMatchObject({ invited: 0 });
    expect(parseReferralInfo({ code: 'bad!' })).toBeNull();
    expect(parseReferralInfo(null)).toBeNull();
  });

  it('extracts claim/grant statuses', () => {
    expect(referralStatus({ status: 'pending' })).toBe('pending');
    expect(referralStatus({ status: 'rewarded', xp_each: 200 })).toBe('rewarded');
    expect(referralStatus({})).toBeNull();
    expect(referralStatus(null)).toBeNull();
  });
});

describe('isMissingReferralFunction', () => {
  it('detects the pre-migration errors only', () => {
    expect(isMissingReferralFunction({ code: 'PGRST202', message: 'x' })).toBe(true);
    expect(isMissingReferralFunction({ code: '42883', message: 'x' })).toBe(true);
    expect(
      isMissingReferralFunction({ message: 'Could not find the function public.claim_referral' }),
    ).toBe(true);
    expect(isMissingReferralFunction({ code: '42501', message: 'permission denied' })).toBe(false);
    expect(isMissingReferralFunction(new Error('offline'))).toBe(false);
    expect(isMissingReferralFunction(null)).toBe(false);
  });
});

describe('applyReferralBonusXp', () => {
  it('credits +200 XP to today exactly once', () => {
    const start = { ...emptyState(), daily: { '2026-12-16': { minutes: 5, xp: 30 } } };
    const once = applyReferralBonusXp(start, '2026-12-16');
    expect(totalXp(once)).toBe(230);
    expect(once.daily['2026-12-16']).toEqual({ minutes: 5, xp: 230 });
    expect(once.referralBonusApplied).toBe(true);
    const twice = applyReferralBonusXp(once, '2026-12-16');
    expect(twice).toBe(once);
    expect(totalXp(twice)).toBe(230);
  });

  it('creates today\'s ledger row when needed', () => {
    const next = applyReferralBonusXp(emptyState(), '2026-12-16');
    expect(next.daily['2026-12-16']).toEqual({ minutes: 0, xp: REFERRAL_XP });
  });

  it('survives merge and export/import validation', () => {
    const applied = applyReferralBonusXp(emptyState(), '2026-12-16');
    const merged = mergeStates(emptyState(), applied);
    expect(merged.referralBonusApplied).toBe(true);
    expect(totalXp(merged)).toBe(REFERRAL_XP);
    const imported = validateImport(JSON.parse(JSON.stringify(applied)));
    expect(typeof imported).not.toBe('string');
    if (typeof imported !== 'string') expect(imported.referralBonusApplied).toBe(true);
  });
});
