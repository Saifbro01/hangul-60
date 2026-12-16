import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Compass, Languages, Sparkles } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import { Button, Card } from '../components/ui';
import { StudyPlanSuggestions } from '../components/StudyPlanSuggestions';
import { markOnboarded } from '../lib/onboarding';
import {
  buildSuggestions,
  isStudyPlanAnswers,
  loadStudyPlan,
  saveStudyPlan,
  STUDY_GOALS,
  STUDY_LEVELS,
  STUDY_MINUTES,
  type StudyPlanAnswers,
} from '../lib/studyPlan';
import { completedDays, TOTAL_LESSONS } from '../utils/progressState';

/**
 * First-run guide shown after sign-up (and to signed-in students who have never
 * opened it). Three quick questions — goal, level, daily time — produce a
 * personal suggested plan; answers can be retaken here or from Settings.
 * Purely navigational — it never writes learning progress.
 */
export default function StartPage() {
  const { user, fullName } = useAuth();
  const { state } = useProgress();
  const { t, settings, setLanguage } = useSettings();
  const navigate = useNavigate();
  const scope = user?.id ?? 'guest';
  const firstName = (fullName || user?.email?.split('@')[0] || '').trim();
  const bangla = settings.language === 'bn';
  const [answers, setAnswers] = useState<Partial<StudyPlanAnswers>>(() => loadStudyPlan(scope) ?? {});

  const done = new Set(completedDays(state));
  const nextDay = Array.from({ length: TOTAL_LESSONS }, (_, i) => i + 1).find((d) => !done.has(d)) ?? null;
  const complete = isStudyPlanAnswers(answers) ? answers : null;
  const suggestions = complete ? buildSuggestions(complete, nextDay, done.size) : null;
  const firstStep = suggestions?.[0];

  const choose = (patch: Partial<StudyPlanAnswers>) => {
    const next = { ...answers, ...patch };
    setAnswers(next);
    if (isStudyPlanAnswers(next)) saveStudyPlan(scope, next);
  };

  const go = (to: string) => {
    markOnboarded(scope);
    navigate(to, { replace: true });
  };

  const chip = (selected: boolean) =>
    `min-h-10 rounded-xl px-3.5 text-sm font-semibold transition ${
      selected ? 'bg-accent text-[#191307]' : 'border border-white/10 text-slate-300 hover:bg-white/[.06]'
    }`;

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
            {t('Answer three quick questions and we will suggest exactly what to study next.')}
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

        <Card className="mt-5 border-white/[.08] p-4 md:p-5">
          <div className="space-y-5">
            <fieldset>
              <legend className="text-sm font-semibold text-ivory">{t('What is your goal?')}</legend>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {STUDY_GOALS.map((goal) => (
                  <button key={goal.id} type="button" aria-pressed={answers.goal === goal.id}
                    onClick={() => choose({ goal: goal.id })} className={chip(answers.goal === goal.id)}>
                    {t(goal.labelKey)}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="text-sm font-semibold text-ivory">{t('Where are you starting from?')}</legend>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {STUDY_LEVELS.map((level) => (
                  <button key={level.id} type="button" aria-pressed={answers.level === level.id}
                    onClick={() => choose({ level: level.id })} className={chip(answers.level === level.id)}>
                    {t(level.labelKey)}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="text-sm font-semibold text-ivory">{t('How much time each day?')}</legend>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {STUDY_MINUTES.map((minutes) => (
                  <button key={minutes} type="button" aria-pressed={answers.minutes === minutes}
                    onClick={() => choose({ minutes })} className={chip(answers.minutes === minutes)}>
                    {minutes} {t('min')}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>

          {suggestions ? (
            <div className="mt-6 border-t border-white/[.07] pt-5">
              <p className="eyebrow">{t('Your suggested plan')}</p>
              <p className="mb-3 mt-1.5 text-xs leading-relaxed text-[#8f897d]">
                {t('Suggested next topics for your goal and time. The dashboard keeps showing this plan.')}
              </p>
              <StudyPlanSuggestions suggestions={suggestions} onNavigate={() => markOnboarded(scope)} />
            </div>
          ) : (
            <p className="mt-5 text-xs leading-relaxed text-[#8f897d]">
              {t('Pick one answer in each row — your plan appears here automatically.')}
            </p>
          )}
        </Card>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button onClick={() => go(firstStep?.to ?? '/learn/1')} className="px-7 py-3 text-base">
            {firstStep?.day ? t('Start Day {day}', { day: firstStep.day }) : t('Start Day 1')}{' '}
            <ArrowRight size={17} />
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
          {t('You can change these answers anytime in Settings. Nothing here changes your learning progress.')}
        </p>
      </main>
    </div>
  );
}
