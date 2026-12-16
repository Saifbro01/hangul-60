import { useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import { useToast } from './ui';
import {
  REFERRAL_XP,
  captureReferralFromUrl,
  clearStoredReferralCode,
  storedReferralCode,
} from '../lib/referral';
import { claimReferral, grantReferralReward } from '../services/referralService';
import { completedDays } from '../utils/progressState';

/**
 * Referral plumbing with no UI of its own:
 *  1. Captures ?ref=CODE from the invite link (main.tsx also does this
 *     before first render, so it is stored before auth even settles).
 *  2. Once signed in, registers the captured code with the server
 *     (claim_referral). Definitive answers (invalid / self / too old /
 *     already claimed) clear the stored code; "unavailable" (migration
 *     0016 not applied yet) keeps it for a later visit.
 *  3. Once the first lesson is complete, asks the server to grant the
 *     +200/+200 XP reward. The server verifies the lesson itself, so
 *     retries are safe; a short retry covers the progress push still
 *     being in flight when the lesson was just finished.
 */
export function ReferralWatcher() {
  const { user } = useAuth();
  const { state, progressReady, applyReferralBonus } = useProgress();
  const { t } = useSettings();
  const { show } = useToast();
  const doneCount = completedDays(state).length;
  const attemptKey = useRef<string | null>(null);

  useEffect(() => {
    captureReferralFromUrl();
  }, []);

  useEffect(() => {
    if (!user || !progressReady) return;
    const key = `${user.id}:${doneCount}`;
    if (attemptKey.current === key) return;
    attemptKey.current = key;

    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];

    const tryGrant = async (hadStoredCode: boolean, retriesLeft: number): Promise<void> => {
      const grant = await grantReferralReward().catch(() => 'unavailable' as const);
      if (cancelled) return;
      if (grant === 'rewarded') {
        applyReferralBonus();
        clearStoredReferralCode();
        show(
          t('+{n} XP referral bonus! You and your friend both earned it.', { n: REFERRAL_XP }),
          'success',
        );
      } else if (grant === 'already_rewarded') {
        // Mirror locally only on the device that captured the invite, so a
        // second device (where the XP already arrived via sync) never
        // double-counts. applyReferralBonus itself is idempotent.
        if (hadStoredCode) applyReferralBonus();
        clearStoredReferralCode();
      } else if (grant === 'waiting_first_lesson' && retriesLeft > 0) {
        // The finished lesson may not have synced yet; ask again shortly.
        timers.push(setTimeout(() => void tryGrant(hadStoredCode, retriesLeft - 1), 4000));
      } else if (grant === 'no_referral') {
        clearStoredReferralCode();
      }
      // 'unavailable' (pre-migration): keep the stored code, retry next visit.
    };

    void (async () => {
      const stored = storedReferralCode();
      if (stored) {
        const claim = await claimReferral(stored).catch(() => 'unavailable' as const);
        if (cancelled) return;
        if (claim === 'pending' && doneCount === 0) {
          show(
            t('Friend invite saved — finish your first lesson and you both get {n} XP.', {
              n: REFERRAL_XP,
            }),
            'success',
          );
        } else if (claim !== 'unavailable') {
          // already_claimed / invalid_code / self_referral / account_too_old:
          // the server has given a final answer for this code.
          if (claim !== 'already_claimed' || doneCount === 0) clearStoredReferralCode();
        } else {
          return; // Pre-migration: nothing more to do this visit.
        }
      }
      if (doneCount >= 1) await tryGrant(Boolean(stored), 2);
    })();

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
    // applyReferralBonus/show/t are stable enough; keying on user + lesson
    // count is what should re-run the claim/grant attempt.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, progressReady, doneCount]);

  return null;
}
