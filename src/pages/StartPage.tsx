import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpenCheck, CalendarCheck, Compass, Languages, Sparkles, Volume2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useSettings } from '../contexts/SettingsContext';
import { Button, Card } from '../components/ui';
import { markOnboarded } from '../lib/onboarding';

/**
 * First-run guide shown after sign-up (and to signed-in students who have never
 * opened it). It answers the only question a new learner has: where do I start?
 * Purely navigational — it never writes learning progress.
 */
export default function StartPage() {
  const { user, fullName } = useAuth();
  const { t, settings, setLanguage } = useSettings();
  const navigate = useNavigate();
  const scope = user?.id ?? 'guest';
  const firstName = (fullName || user?.email?.split('@')[0] || '').trim();
  const bangla = settings.language === 'bn';

  const go = (to: string) => {
    markOnboarded(scope);
    navigate(to, { replace: true });
  };

  const steps = [
    {
      icon: BookOpenCheck,
      title: t('Begin with Hangul'),
      text: t('Day 1 teaches the first vowels. No previous Korean needed.'),
    },
    {
      icon: Volume2,
      title: t('Twenty minutes each'),
      text: t('Read, listen and speak for about 20 minutes each, then a short test.'),
    },
    {
      icon: CalendarCheck,
      title: t('One day at a time'),
      text: t('The dashboard always shows your next day. All lessons stay open if you want to look ahead.'),
    },
  ];

  return (
    <div className="grain relative min-h-dvh bg-ink">
      <div className="aurora-bg" aria-hidden="true" />
      <div className="rule-grid" aria-hidden="true" />
      <main id="main-content" tabIndex={-1} className="relative z-10 mx-auto max-w-3xl px-4 py-10 md:px-8 md:py-16">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2.5 font-extrabold tracking-tight">
            <span className="grid h-9 w-9 place-items-center rounded-xl border border-accent/30 bg-accent/10 font-display text-lg text-accent">
              ㅎ
            </span>
            <span className="text-sm uppercase tracking-[.2em] text-[#cdbfa4]">Hangul 60</span>
          </span>
          <button
            type="button"
            onClick={() => go('/dashboard')}
            className="text-xs font-semibold uppercase tracking-[.14em] text-slate-400 transition hover:text-ivory"
          >
            {t('Skip to dashboard')}
          </button>
        </div>

        <div className="mt-10 md:mt-14">
          <p className="eyebrow flex items-center gap-2">
            <Sparkles size={12} /> {t('Start here')}
          </p>
          <h1 className="mt-3 text-[2.3rem] font-semibold leading-[1.12] text-ivory md:text-[3rem]">
            {firstName
              ? t('Welcome, {name}', { name: firstName })
              : t('Welcome to HANGUL 60')}
          </h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-[#a9a295]">
            {t('Three small steps and you are learning Korean today.')}
          </p>
        </div>

        <Card className="mt-7 flex flex-col gap-3 border-white/[.08] p-4 sm:flex-row sm:items-center sm:justify-between">
          <span className="flex items-center gap-2 text-sm font-semibold text-ivory">
            <Languages size={16} className="text-accent" /> {t('Choose your language')}
          </span>
          <div className="flex gap-2" role="group" aria-label={t('Choose your language')}>
            <button
              type="button"
              onClick={() => setLanguage('bn')}
              aria-pressed={bangla}
              className={`min-h-10 rounded-xl px-4 text-sm font-semibold transition ${
                bangla
                  ? 'bg-accent text-[#191307]'
                  : 'border border-white/10 text-slate-300 hover:bg-white/[.06]'
              }`}
            >
              বাংলা
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              aria-pressed={!bangla}
              className={`min-h-10 rounded-xl px-4 text-sm font-semibold transition ${
                !bangla
                  ? 'bg-accent text-[#191307]'
                  : 'border border-white/10 text-slate-300 hover:bg-white/[.06]'
              }`}
            >
              English
            </button>
          </div>
        </Card>

        <ol className="mt-5 space-y-3">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <li
                key={step.title}
                className="flex items-start gap-4 rounded-2xl border border-white/[.07] bg-white/[.025] px-4 py-4"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-accent/20 bg-accent/[.08] text-accent">
                  <Icon size={18} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ivory">
                    <span className="mr-2 text-[11px] font-bold text-[#8f897d]">0{index + 1}</span>
                    {step.title}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#a9a295]">{step.text}</p>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button onClick={() => go('/lesson/1')} className="px-7 py-3 text-base">
            {t('Start Day 1')} <ArrowRight size={17} />
          </Button>
          <Link
            to="/path"
            onClick={() => markOnboarded(scope)}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/10 px-5 text-sm font-semibold text-slate-200 transition hover:bg-white/[.06]"
          >
            <Compass size={16} className="text-accent" /> {t('Open the course map')}
          </Link>
        </div>

        <p className="mt-5 text-xs leading-relaxed text-slate-500">
          {t('You can change the language later in Settings. Nothing here changes your learning progress.')}
        </p>
      </main>
    </div>
  );
}
