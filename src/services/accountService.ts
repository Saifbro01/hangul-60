// Self-serve account deletion.
//
// The browser can never delete an auth user directly, so migration 0013
// adds a security-definer RPC, public.delete_my_account(), which deletes
// the caller's own auth.users row (auth.uid() from their JWT — no argument,
// so nobody can delete anyone else). Every student-owned table references
// auth.users(id) on delete cascade, so that one delete atomically removes
// the profile, progress, push subscriptions, Day 61+ sessions and the rest.
//
// Ordering matters: the RPC runs FIRST and is all-or-nothing. If it fails
// (e.g. migration 0013 not applied yet), nothing has been deleted anywhere
// and the caller must not wipe local data or pretend the account is gone.

import { supabase } from '../lib/supabase';

/** The exact word the student must type to confirm account deletion. */
export const DELETE_CONFIRMATION = 'DELETE';

export function isDeleteConfirmation(value: string): boolean {
  return value.trim() === DELETE_CONFIRMATION;
}

/** True when the RPC does not exist yet (migration 0013 not applied). */
export function isMissingDeleteFunction(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const candidate = error as { code?: string; message?: string; details?: string };
  return (
    candidate.code === 'PGRST202' ||
    candidate.code === '42883' ||
    /delete_my_account.*(does not exist|not found|schema cache)|could not find the function/i.test(
      `${candidate.message ?? ''} ${candidate.details ?? ''}`,
    )
  );
}

/**
 * Permanently deletes the signed-in student's account and, by cascade, all
 * of their remote data. Throws on any failure; on throw, nothing was
 * deleted and local data must be left alone.
 */
export async function deleteMyAccount(): Promise<void> {
  if (!supabase) throw new Error('Cloud accounts are not configured.');
  const { error } = await supabase.rpc('delete_my_account');
  if (error) throw error;
}

/** Local keys holding this student's progress/plan, cleared after deletion. */
export function localAccountKeys(userId: string): string[] {
  return [
    `hangul60:progress:${userId}`,
    'hangul60:progress:guest',
    `hangul60:study-plan:${userId}`,
    `hangul60:onboarded:${userId}`,
  ];
}

export function clearLocalAccountData(userId: string): void {
  try {
    for (const key of localAccountKeys(userId)) localStorage.removeItem(key);
  } catch {
    // Storage blocked: the account is already deleted server-side; the
    // in-memory reset in the caller still clears this visit.
  }
}
