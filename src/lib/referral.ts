// Referral invites: invite a friend, both earn XP when the friend finishes
// their first lesson.
//
// Trust model: the client NEVER grants XP. It only (1) captures a ?ref=CODE
// from the invite link before sign-up and keeps it in localStorage,
// (2) registers the claim after sign-up (claim_referral RPC), and
// (3) asks the server to grant once a lesson is complete
// (grant_referral_reward RPC). The server (migration 0016) enforces:
// one reward per invited user (unique referred_id), no self-referral,
// a completed first lesson in user_progress, and credits +200 XP to BOTH
// learners' daily_activity ledger in one transaction.
//
// Until migration 0016 is applied every RPC call fails with a
// "function does not exist" error; the helpers below detect that so the UI
// degrades quietly (invite card shows a "coming soon" note, the captured
// code stays stored and is retried on later visits).

import type { ProgressState } from '../types';
import { localDateKey } from './localDate';
import { SITE_URL } from './shareCard';

/** XP each side earns when an invited friend completes their first lesson. */
export const REFERRAL_XP = 200;

/** localStorage key holding a captured invite code until it is claimed. */
export const REFERRAL_STORAGE_KEY = 'hangul60:referral-code';

/**
 * Invite codes are 8 characters from an unambiguous alphabet (no 0/O/1/I/L),
 * generated server-side. The client accepts 6–12 alphanumerics so a future
 * code-length change does not break old links, and normalises case.
 */
const CODE_PATTERN = /^[A-Z0-9]{6,12}$/;

/** Normalises a raw code (trim + upper-case); returns null when invalid. */
export function normalizeReferralCode(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const code = raw.trim().toUpperCase();
  return CODE_PATTERN.test(code) ? code : null;
}

/**
 * Extracts the invite code from a URL's query string. The app uses hash
 * routing, so the code may arrive either before the hash
 * (https://hangul60.pages.dev/?ref=CODE) or inside it
 * (https://hangul60.pages.dev/#/?ref=CODE) — both are checked.
 */
export function parseReferralCode(search: string, hash = ''): string | null {
  const fromSearch = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search).get('ref');
  const code = normalizeReferralCode(fromSearch);
  if (code) return code;
  const hashQuery = hash.includes('?') ? hash.slice(hash.indexOf('?') + 1) : '';
  return normalizeReferralCode(new URLSearchParams(hashQuery).get('ref'));
}

/** The shareable invite link for a code, on the public site root. */
export function buildInviteLink(code: string, base: string = SITE_URL): string {
  const normalized = normalizeReferralCode(code);
  const root = base.endsWith('/') ? base : `${base}/`;
  return normalized ? `${root}?ref=${normalized}` : root;
}

/** Invite message shared to WhatsApp / the device share sheet. */
export function inviteShareText(link: string, language: 'en' | 'bn'): string {
  return language === 'bn'
    ? `আমার লিংক দিয়ে Hangul 60-তে কোরিয়ান শেখা শুরু করুন! প্রথম লেসন শেষ করলেই আমরা দুজনেই ${REFERRAL_XP} XP বোনাস পাবো: ${link}`
    : `Start learning Korean with me on Hangul 60! Finish your first lesson and we both get a ${REFERRAL_XP} XP bonus: ${link}`;
}

export function whatsappShareUrl(link: string, language: 'en' | 'bn'): string {
  return `https://wa.me/?text=${encodeURIComponent(inviteShareText(link, language))}`;
}

export function facebookShareUrlFor(link: string): string {
  return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`;
}

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function defaultStorage(): StorageLike | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

/**
 * Captures ?ref=CODE from the current URL into localStorage. Called before
 * the app (and auth) renders, so the code survives landing → sign-up →
 * email confirmation → first lesson. A newer valid code replaces an older
 * unclaimed one. Returns the captured code, or null when there is none.
 */
export function captureReferralFromUrl(
  location: { search: string; hash: string } = typeof window !== 'undefined'
    ? window.location
    : { search: '', hash: '' },
  storage: StorageLike | null = defaultStorage(),
): string | null {
  const code = parseReferralCode(location.search, location.hash);
  if (!code || !storage) return code;
  try {
    storage.setItem(REFERRAL_STORAGE_KEY, code);
  } catch {
    // Storage blocked: the code still lives in the URL for this visit.
  }
  return code;
}

/** The captured, not-yet-claimed invite code, if any. */
export function storedReferralCode(storage: StorageLike | null = defaultStorage()): string | null {
  if (!storage) return null;
  try {
    return normalizeReferralCode(storage.getItem(REFERRAL_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function clearStoredReferralCode(storage: StorageLike | null = defaultStorage()): void {
  try {
    storage?.removeItem(REFERRAL_STORAGE_KEY);
  } catch {
    // Nothing to clear if storage is blocked.
  }
}

/** Statuses the claim/grant RPCs can return (see migration 0016). */
export type ReferralClaimStatus =
  | 'pending' // registered; waiting for the friend's first lesson
  | 'already_claimed' // this account already has a referral registered
  | 'invalid_code'
  | 'self_referral'
  | 'account_too_old'; // referrals only register for new accounts

export type ReferralGrantStatus =
  | 'rewarded' // +200 XP credited to both learners just now
  | 'already_rewarded'
  | 'waiting_first_lesson'
  | 'no_referral';

export interface ReferralInfo {
  code: string;
  invited: number; // friends who registered with this code
  pending: number; // registered, first lesson not finished yet
  rewarded: number; // friends who finished lesson one (XP paid)
  xpEarned: number; // rewarded * REFERRAL_XP
}

/** Parses a get_referral_info RPC payload; null when malformed. */
export function parseReferralInfo(raw: unknown): ReferralInfo | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const code = normalizeReferralCode(r.code);
  if (!code) return null;
  const count = (v: unknown) => Math.max(0, Math.floor(Number(v) || 0));
  const rewarded = count(r.rewarded);
  return {
    code,
    invited: count(r.invited),
    pending: count(r.pending),
    rewarded,
    xpEarned: count(r.xp_earned) || rewarded * REFERRAL_XP,
  };
}

/** Extracts the `status` field of a claim/grant RPC payload. */
export function referralStatus(raw: unknown): string | null {
  if (!raw || typeof raw !== 'object') return null;
  const status = (raw as Record<string, unknown>).status;
  return typeof status === 'string' ? status : null;
}

/**
 * True when an RPC error means migration 0016 has not been applied yet
 * (function missing from the schema cache), as opposed to a real failure.
 */
export function isMissingReferralFunction(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const candidate = error as { code?: string; message?: string };
  return (
    candidate.code === 'PGRST202' ||
    candidate.code === '42883' ||
    /could not find the function|function .* does not exist|schema cache/i.test(candidate.message ?? '')
  );
}

/**
 * Mirrors the server's +200 XP credit into local progress after a grant, so
 * the invited learner sees the bonus immediately and their next daily sync
 * push agrees with the server instead of overwriting it. Idempotent via
 * state.referralBonusApplied: a second call returns the state unchanged.
 * (The inviter's credit arrives on their next progress pull, where the
 * daily-ledger merge keeps the higher XP.)
 */
export function applyReferralBonusXp(
  state: ProgressState,
  dateKey: string = localDateKey(),
): ProgressState {
  if (state.referralBonusApplied) return state;
  const cur = state.daily[dateKey] ?? { minutes: 0, xp: 0 };
  return {
    ...state,
    referralBonusApplied: true,
    daily: {
      ...state.daily,
      [dateKey]: { minutes: cur.minutes, xp: cur.xp + REFERRAL_XP },
    },
  };
}
