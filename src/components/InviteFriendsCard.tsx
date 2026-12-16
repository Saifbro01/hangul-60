import { useEffect, useState } from 'react';
import { Check, Copy, Facebook, Gift, Share2, UserPlus } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useSettings } from '../contexts/SettingsContext';
import { Button, Card, useToast } from './ui';
import {
  REFERRAL_XP,
  buildInviteLink,
  facebookShareUrlFor,
  inviteShareText,
  whatsappShareUrl,
  type ReferralInfo,
} from '../lib/referral';
import { fetchReferralInfo } from '../services/referralService';

/**
 * "Invite friends" card: the learner's personal invite link (?ref=CODE).
 * When a friend signs up with it and finishes their first lesson, both
 * learners earn +200 XP (granted server-side, migration 0016).
 *
 * Before that migration is applied the RPC is missing, fetchReferralInfo
 * resolves to null, and the card shows a quiet "switching on soon" note
 * instead of a link that would not work.
 */
export function InviteFriendsCard({ compact = false }: { compact?: boolean } = {}) {
  const { user, configured } = useAuth();
  const { t, settings } = useSettings();
  const { show } = useToast();
  const [info, setInfo] = useState<ReferralInfo | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState(false);
  const language = settings.language === 'bn' ? 'bn' : 'en';

  useEffect(() => {
    if (!user) {
      setLoaded(true);
      return;
    }
    let cancelled = false;
    fetchReferralInfo()
      .then((result) => {
        if (!cancelled) setInfo(result);
      })
      .catch(() => {
        if (!cancelled) setInfo(null);
      })
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const link = info ? buildInviteLink(info.code) : '';
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      show(t('Invite link copied.'), 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      show(t('Could not copy the link.'), 'error');
    }
  };

  const nativeShare = async () => {
    try {
      await navigator.share({
        title: 'Hangul 60',
        text: inviteShareText(link, language),
        url: link,
      });
    } catch {
      // The learner closed the share sheet; nothing to report.
    }
  };

  const shareLinkClass =
    'inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full border border-[rgba(233,206,160,.22)] bg-white/[.035] px-4 py-2.5 text-sm font-bold text-ivory transition hover:border-[rgba(233,206,160,.42)] hover:bg-white/[.07] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:flex-none';

  return (
    <Card className={compact ? 'space-y-3 p-4' : 'space-y-4'}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow">{t('Invite friends')}</p>
          <h2 className="mt-1.5 flex items-center gap-2 text-lg font-semibold text-ivory">
            <Gift size={18} className="text-accent" aria-hidden="true" />
            {t('You both get +{n} XP', { n: REFERRAL_XP })}
          </h2>
          <p className="mt-0.5 max-w-md text-xs leading-relaxed text-[#8f897d]">
            {t(
              'Share your invite link. When a friend signs up with it and finishes their first lesson, you both earn {n} XP.',
              { n: REFERRAL_XP },
            )}
          </p>
        </div>
        {info && info.rewarded > 0 && (
          <span className="rounded-full border border-accent/30 bg-accent/[.09] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[.14em] text-[#e8cfa2]">
            {t('+{n} XP earned', { n: info.xpEarned })}
          </span>
        )}
      </div>

      {!configured || !user ? (
        <p className="text-sm text-slate-400">
          {t('Sign in to get your personal invite link.')}
        </p>
      ) : !loaded ? (
        <p className="text-sm text-slate-400" role="status">
          {t('Loading your invite link…')}
        </p>
      ) : !info ? (
        <p className="text-sm text-slate-400">
          {t('Invite links are switching on soon — check back shortly.')}
        </p>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor={compact ? 'invite-link-compact' : 'invite-link'}>
              {t('Your invite link')}
            </label>
            <input
              id={compact ? 'invite-link-compact' : 'invite-link'}
              readOnly
              value={link}
              onFocus={(e) => e.target.select()}
              className="min-h-11 min-w-0 flex-1 rounded-xl border border-white/10 bg-white/[.04] px-3 py-2 text-sm text-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />
            <Button onClick={copy}>
              {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              {copied ? t('Copied') : t('Copy link')}
            </Button>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {canShare && (
              <Button variant="secondary" onClick={nativeShare} className="flex-1 sm:flex-none">
                <Share2 size={16} aria-hidden="true" /> {t('Share')}
              </Button>
            )}
            <a
              href={whatsappShareUrl(link, language)}
              target="_blank"
              rel="noopener noreferrer"
              className={shareLinkClass}
            >
              WhatsApp
            </a>
            <a
              href={facebookShareUrlFor(link)}
              target="_blank"
              rel="noopener noreferrer"
              className={shareLinkClass}
            >
              <Facebook size={16} aria-hidden="true" /> Facebook
            </a>
          </div>

          <p className="flex items-center gap-1.5 text-xs leading-relaxed text-[#8f897d]">
            <UserPlus size={14} aria-hidden="true" />
            {info.invited === 0
              ? t('No friends have joined with your link yet.')
              : t('{joined} friend(s) joined · {rewarded} finished lesson one · {pending} on the way', {
                  joined: info.invited,
                  rewarded: info.rewarded,
                  pending: info.pending,
                })}
          </p>
        </>
      )}
    </Card>
  );
}
