import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Link2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import { Button, Card, useToast } from '../components/ui';
import { CertificateCard, certificateDateLabel } from '../components/CertificateCard';
import { buildShareUrl, certificateId, type CertificateFacts } from '../lib/certificate';
import { courseComplete, passedFinal } from '../utils/progressState';

export default function CertificatePage() {
  const { user, fullName } = useAuth();
  const { state } = useProgress();
  const { t, settings } = useSettings();
  const { show } = useToast();
  const [copied, setCopied] = useState(false);
  const passed = passedFinal(state);
  const ready = courseComplete(state) && passed !== null;

  if (!ready || !passed) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-extrabold">{t('Certificate')}</h1>
        <Card className="space-y-2">
          <p className="font-bold">{t('Your certificate is not ready yet.')}</p>
          <p className="text-slate-300">
            {t('Complete all 60 lessons and pass the final exam (70% or more) to earn it.')}
          </p>
          <Link to="/final" className="text-sm font-semibold text-accent hover:underline">{t('Go to the final exam')}</Link>
        </Card>
      </div>
    );
  }

  const facts: CertificateFacts = {
    name: fullName || user?.email?.split('@')[0] || t('Learner'),
    date: passed.date.slice(0, 10),
    score: Math.round((passed.score / passed.total) * 100),
  };
  const id = certificateId(facts);
  const dateLabel = certificateDateLabel(facts.date, settings.language);

  const copyShareLink = async () => {
    const url = buildShareUrl(window.location.origin, window.location.pathname, facts);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      show(t('Share link copied.'), 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      show(t('Could not copy the link.'), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-end gap-2 print:hidden">
        <Button variant="secondary" onClick={copyShareLink}>
          {copied ? <Check size={16} aria-hidden="true" /> : <Link2 size={16} aria-hidden="true" />}
          {copied ? t('Copied') : t('Copy share link')}
        </Button>
        <Button onClick={() => window.print()}>{t('Print or save as PDF')}</Button>
      </div>

      <CertificateCard
        name={facts.name}
        score={facts.score}
        dateLabel={dateLabel}
        id={id}
        shareUrl={buildShareUrl(window.location.origin, window.location.pathname, facts)}
      />

      <p className="mx-auto max-w-3xl text-center text-xs leading-relaxed text-[#8f897d] print:hidden">
        {t('The share link shows this certificate to anyone who opens it. Its reference ID is worked out from the name, date and score above, so if any of those are edited in the link, the shared page flags it as invalid. It is a tamper-evident reference, not a server-verified credential.')}
      </p>
    </div>
  );
}
