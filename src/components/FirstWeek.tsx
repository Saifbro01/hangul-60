import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Flame, PartyPopper } from 'lucide-react';
import { Card, ProgressBar } from './ui';
import { HorangiCharacter } from './OnboardingTour';
import { useProgress } from '../contexts/ProgressContext';
import { petNameOf } from '../lib/pet';
import { useSettings } from '../contexts/SettingsContext';
import { milestoneForDay } from '../lib/firstWeek';

/** Horangi's encouragement at the start of a week-1 lesson. */
export function HorangiTip({ day }: { day: number }) {
  const { t } = useSettings();
  const { state } = useProgress();
  const petName = petNameOf(state);
  const message =
    day === 1
      ? t('{name} says: one lesson today, step by step. I will explain as we go.', { name: petName })
      : day <= 3
        ? t('{name} says: hints are free this week and retries cost nothing. Use them!', { name: petName })
        : t('{name} says: you are almost through week 1. Keep showing up — that is the hard part.', { name: petName });
  return (
    <Card className="flex items-center gap-3">
      <div className="w-14 shrink-0 [&_svg]:h-14 [&_svg]:w-14">
        <HorangiCharacter />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-ivory">{t('Easy first week')}</p>
        <p className="mt-0.5 text-sm leading-relaxed text-slate-400">{message}</p>
        <p className="mt-1 text-xs text-slate-500">
          {t('Same course, clearer guidance: hints are free this week and you can retry as often as you like.')}
        </p>
        <ol className="mt-2 list-decimal space-y-0.5 pl-4 text-xs text-slate-400">
          <li>{t('Read the explanation and listen to each word.')}</li>
          <li>{t('Then open Practice — use the free hint whenever you are stuck.')}</li>
          <li>{t('Wrong answers are fine: they show you exactly what to review.')}</li>
        </ol>
      </div>
    </Card>
  );
}

/** Celebration card shown when a Day 1 / 3 / 7 practice is passed. */
export function MilestoneCard({ day }: { day: number }) {
  const { t } = useSettings();
  const milestone = milestoneForDay(day);
  if (!milestone) return null;
  const message =
    milestone === 1
      ? t('Day 1 done! You started — most people never do.')
      : milestone === 3
        ? t('Three days in! Hangul is already getting easier, right?')
        : t('Week 1 complete! You built the habit. From here it only gets smoother.');
  return (
    <div className="rounded-2xl border border-jade/30 bg-jade/10 p-4">
      <p className="flex items-center gap-2 font-semibold text-green-100">
        <PartyPopper size={18} className="text-jade" /> {t('Milestone: Day {day}', { day: milestone })}
      </p>
      <p className="mt-1 text-sm text-slate-300">{message}</p>
    </div>
  );
}

/** Dashboard card for learners still inside Days 1-7. */
export function EasyStartCard({
  currentDay,
  completedCount,
  streak,
}: {
  currentDay: number;
  completedCount: number;
  streak: number;
}) {
  const { t } = useSettings();
  return (
    <Card className="space-y-3">
      <div className="flex items-center gap-3">
        <div className="w-14 shrink-0 [&_svg]:h-14 [&_svg]:w-14">
          <HorangiCharacter />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold text-ivory">{t('Easy first week')}</h2>
          <p className="mt-0.5 text-sm leading-relaxed text-slate-400">
            {t('One lesson a day, explained step by step. Hints are free and retries cost nothing this week.')}
          </p>
        </div>
      </div>
      <ProgressBar
        value={(completedCount / 7) * 100}
        label={t('Week 1 · {done} of 7 days done', { done: Math.min(completedCount, 7) })}
      />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400">
        {[1, 3, 7].map((day) => (
          <span key={day} className="inline-flex items-center gap-1">
            <CheckCircle2 size={14} className={completedCount >= day ? 'text-jade' : 'text-slate-600'} />
            {t('Day {day}', { day })}
          </span>
        ))}
        <span className="inline-flex items-center gap-1">
          <Flame size={14} className="text-orange-300" />
          {streak > 0
            ? t('Miss a day? Your streak waits for you this week — just come back tomorrow.')
            : t('Come back tomorrow and your streak starts.')}
        </span>
      </div>
      <Link
        to={`/learn/${currentDay}`}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[linear-gradient(135deg,#f6e6bd,#d9b878_55%,#c19a5c)] px-4 py-2 text-sm font-bold text-[#191307] transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        {t('Continue Day {day}', { day: currentDay })} <ArrowRight size={16} />
      </Link>
    </Card>
  );
}
