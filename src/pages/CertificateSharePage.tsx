import { Link, useSearchParams } from 'react-router-dom';
import { BadgeCheck, ShieldAlert } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';
import { Card } from '../components/ui';
import { CertificateCard, certificateDateLabel } from '../components/CertificateCard';
import { decodeShareParams } from '../lib/certificate';

/**
 * Public, read-only certificate view for share links. No sign-in: the link
 * carries name, date, score and reference ID, and the ID is verified here by
 * recomputing it from the other three values.
 */
export default function CertificateSharePage() {
  const { t, settings } = useSettings();
  const [params] = useSearchParams();
  const check = decodeShareParams(params);

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10">
      <p className="text-center">
        <Link to="/" className="text-sm font-bold uppercase tracking-[0.35em] text-accent hover:underline">
          HANGUL 60
        </Link>
      </p>

      {check.status === 'valid' ? (
        <>
          <p className="flex justify-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-jade/40 bg-jade/10 px-4 py-1.5 text-sm font-bold text-jade">
              <BadgeCheck size={18} aria-hidden="true" />
              {t('Certificate verified')}
            </span>
          </p>
          <CertificateCard
            name={check.facts.name}
            score={check.facts.score}
            dateLabel={certificateDateLabel(check.facts.date, settings.language)}
            id={check.id}
            shareUrl={window.location.href}
          />
          <p className="mx-auto flex max-w-3xl items-start justify-center gap-2 text-center text-xs leading-relaxed text-[#8f897d]">
            <BadgeCheck size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-jade" />
            <span>
              {t('Reference ID {id} matches the name, date and score on this certificate. The ID is recomputed in your browser from those values, so edits to the link are flagged — it is a tamper-evident reference, not a server-verified credential.', { id: check.id })}
            </span>
          </p>
        </>
      ) : (
        <Card className="mx-auto max-w-xl space-y-3 text-center">
          <ShieldAlert size={28} aria-hidden="true" className="mx-auto text-amber-300" />
          <h1 className="text-xl font-bold text-ivory">{t('This certificate link is not valid.')}</h1>
          <p className="text-sm leading-relaxed text-[#a9a295]">
            {t('The reference ID does not match the name, date and score in the link, or the link is incomplete. Ask the learner to copy a fresh share link from their certificate page.')}
          </p>
          <Link to="/" className="inline-block text-sm font-semibold text-accent hover:underline">
            {t('Visit Hangul 60')}
          </Link>
        </Card>
      )}
    </div>
  );
}
