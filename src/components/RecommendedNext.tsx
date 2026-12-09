import { Link } from 'react-router-dom';
import { ArrowRight, Brain, Compass, Flame, GraduationCap } from 'lucide-react';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import { Button, Card } from '../components/ui';
import { LESSONS, getLesson } from '../data/lessons';
import { lessonDescription, lessonTitle } from '../lib/lessonText';
import { localDateKey } from '../lib/localDate';
import { completedDays, TOTAL_LESSONS } from '../utils/progressState';
import { challengeRecord, dueCards } from '../engine/revision';

/**
 * One glanceable plan for today: the next unfinished lesson plus the two
 * short practice loops (revision and the daily challenge). Reads progress only;
 * it never writes to it.
 */
export function RecommendedNext() {
  const { state } = useProgress();
  const { t, settings } = useSettings();
  const language = settings.language;
  const done = new Set(completedDays(state));
  const next = LESSONS.find((lesson) => !done.has(lesson.day));
  const lesson = next ? getLesson(next.day) : null;
  const todayKey = localDateKey();
  const due = dueCards(state, todayKey).length;
  const challenge = challengeRecord(state, todayKey);

  return (
    <Card className="relative overflow-hidden">
      <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-accent/[.08] blur-3xl" aria-hidden="true" />
      <div className="relative grid gap-5 md:grid-cols-[1.6fr_1fr] md:items-center">
        <div>
          <p className="eyebrow flex items-center gap-2">
            <Compass size={12} /> {t('Recommended next')}
          </p>

          {lesson ? (
            <>
              <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="stat-number text-2xl text-accent">Day {lesson.day}</span>
                <h2 className="text-xl font-semibold text-ivory">{lessonTitle(lesson, language)}</h2>
              </div>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#a9a295]">
                {lessonDescription(lesson, language)}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Link to={`/lesson/${lesson.day}`}>
                  <Button className="px-5 py-2.5">
                    {t('Start lesson')} <ArrowRight size={15} />
                  </Button>
                </Link>
                <Link to="/path" className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline">
                  {t('View the path')}
                </Link>
              </div>
            </>
          ) : (
            <>
              <h2 className="mt-2 flex items-center gap-2 text-xl font-semibold text-ivory">
                <GraduationCap size={20} className="text-accent" /> {t('Course complete')}
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#a9a295]">
                {t('All 60 days are finished. Take the final exam, then open your certificate.')}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Link to="/final">
                  <Button className="px-5 py-2.5">
                    {t('Final exam')} <ArrowRight size={15} />
                  </Button>
                </Link>
                <Link to="/certificate" className="text-sm font-semibold text-accent hover:underline">
                  {t('Certificate')}
                </Link>
              </div>
            </>
          )}

          <p className="mt-4 text-[11px] uppercase tracking-[.16em] text-[#8f897d]">
            {done.size} / {TOTAL_LESSONS} {t('days')}
          </p>
        </div>

        <div className="space-y-2">
          <Link
            to="/revision"
            className="flex items-center justify-between gap-3 rounded-xl border border-white/[.07] bg-white/[.025] px-3.5 py-3 transition hover:border-accent/30 hover:bg-white/[.05]"
          >
            <span className="flex items-center gap-2.5 text-sm font-semibold text-[#e3dccd]">
              <Brain size={16} className="text-accent" /> {t('Smart revision')}
            </span>
            <span className="text-[11px] font-semibold text-[#8f897d]">
              {due} {t('cards due')}
            </span>
          </Link>
          <Link
            to="/challenge"
            className="flex items-center justify-between gap-3 rounded-xl border border-white/[.07] bg-white/[.025] px-3.5 py-3 transition hover:border-accent/30 hover:bg-white/[.05]"
          >
            <span className="flex items-center gap-2.5 text-sm font-semibold text-[#e3dccd]">
              <Flame size={16} className="text-orange-300" /> {t('Daily challenge')}
            </span>
            <span className={`text-[11px] font-semibold ${challenge ? 'text-jade' : 'text-[#8f897d]'}`}>
              {challenge ? `${challenge.score}/${challenge.total}` : t('Open')}
            </span>
          </Link>
        </div>
      </div>
    </Card>
  );
}
