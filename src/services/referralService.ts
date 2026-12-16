// Referral RPC calls (migration 0016). Every function degrades gracefully
// before the migration is applied: a missing function resolves to null /
// 'unavailable' instead of throwing, so the invite card can show a quiet
// "coming soon" state and captured codes stay stored for a later retry.
import { supabase } from '../lib/supabase';
import {
  isMissingReferralFunction,
  normalizeReferralCode,
  parseReferralInfo,
  referralStatus,
  type ReferralClaimStatus,
  type ReferralGrantStatus,
  type ReferralInfo,
} from '../lib/referral';

export type ClaimResult = ReferralClaimStatus | 'unavailable';
export type GrantResult = ReferralGrantStatus | 'unavailable';

/** The signed-in learner's own invite code + counts, or null pre-migration. */
export async function fetchReferralInfo(): Promise<ReferralInfo | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('get_referral_info');
  if (error) {
    if (isMissingReferralFunction(error)) return null;
    throw error;
  }
  return parseReferralInfo(data);
}

/**
 * Registers "I signed up with this code" for the signed-in learner.
 * The server rejects self-referral, unknown codes, second claims and
 * accounts that are no longer new. Safe to call repeatedly.
 */
export async function claimReferral(code: string): Promise<ClaimResult> {
  const normalized = normalizeReferralCode(code);
  if (!supabase || !normalized) return 'unavailable';
  const { data, error } = await supabase.rpc('claim_referral', { p_code: normalized });
  if (error) {
    if (isMissingReferralFunction(error)) return 'unavailable';
    throw error;
  }
  return (referralStatus(data) as ReferralClaimStatus | null) ?? 'unavailable';
}

/**
 * Asks the server to pay the +200/+200 XP reward. The server checks the
 * completed first lesson itself, so calling this early is harmless
 * ('waiting_first_lesson') and calling it again never double-pays
 * ('already_rewarded').
 */
export async function grantReferralReward(): Promise<GrantResult> {
  if (!supabase) return 'unavailable';
  const { data, error } = await supabase.rpc('grant_referral_reward');
  if (error) {
    if (isMissingReferralFunction(error)) return 'unavailable';
    throw error;
  }
  return (referralStatus(data) as ReferralGrantStatus | null) ?? 'unavailable';
}
