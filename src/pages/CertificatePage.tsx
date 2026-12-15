import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import { Button, Card } from '../components/ui';
import { courseComplete, passedFinal } from '../utils/progressState';

export default function CertificatePage() {
  const { user, fullName } = useAuth();
  const { state } = useProgress();
  const { t, settings } = useSettings();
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

  const name = fullName || user?.email?.split('@')[0] || t('Learner');
  const score = Math.round((passed.score / passed.total) * 100);
  const date = new Date(passed.date).toLocaleDateString(settings.language === 'bn' ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="space-y-6">
      <div className="flex justify-end print:hidden">
        <Button onClick={() => window.print()}>{t('Print or save as PDF')}</Button>
      </div>

      {/* Light card on purpose: it reads the same on screen and when printed. */}
      <div className="mx-auto max-w-3xl rounded-3xl border-[6px] border-double border-[#b45309] bg-white p-10 text-center text-[#1c1917] shadow-xl print:shadow-none">
        <p className="text-xs font-bold uppercase tracking-[0.35em] text-[#57534e]">HANGUL 60</p>
        <h1 className="mt-4 text-3xl font-extrabold">{t('Certificate of Completion')}</h1>
        <p className="mt-8 text-[#44403c]">{t('This certifies that')}</p>
        <p className="mt-2 text-3xl font-bold">{name}</p>
        <p className="mx-auto mt-6 max-w-xl text-[#292524]">
          {t('has completed the 60-day Korean course: Hangul, vocabulary, grammar, listening, speaking and TOPIK I foundations, and passed the final exam with {score}%.', { score })}
        </p>
        <p className="mt-10 text-sm text-[#57534e]">{date}</p>
      </div>
    </div>
  );
}
