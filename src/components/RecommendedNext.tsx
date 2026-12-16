import { Link } from 'react-router-dom';
import { ArrowRight, BookmarkCheck, Brain, Clock3, Compass, Flame, GraduationCap } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import { Button, Card, ProgressBar } from '../components/ui';
import { LESSONS, MODULES, getLesson } from '../data/lessons';
import { lessonDescription, lessonTitle } from '../lib/lessonText';
import { localDateKey } from '../lib/localDate';
import { completedDays, TOTAL_LESSONS } from '../utils/progressState';
import { challengeRecord, dueCards } from '../engine/revision';
import { buildTodayPlan } from '../lib/todayPlan';
import { buildSuggestions, loadStudyPlan, STUDY_GOALS } from '../lib/studyPlan';
import { StudyPlanSuggestions } from './StudyPlanSuggestions';

/**
 * The single "today" card: the next lesson, the three short actions and a
 * read-only progress/time preview. It never changes lesson progress, reviews,
 * challenge scores or saved words.
 */
export function RecommendedNext() {
  const { user } = useAuth();
  const { state } = useProgress();
  const { t, settings } = useSettings();
  const language = settings.language;
  const done = new Set(completedDays(state));
  const next = LESSONS.find((lesson) => !done.has(lesson.day));
  const lesson = next ? getLesson(next.day) : null;
  const todayKey = localDateKey();
  const due = dueCards(state, todayKey).length;
  const challenge = challengeRecord(state, todayKey);
  const savedCount = state.bookmarks.length;
  const percent = (done.size / TOTAL_LESSONS) * 100;
  const currentModule = next ? MODULES.find((m) => next.day >= m.days[0] && next.day <= m.days[1]) : null;
  const studyPlan = loadStudyPlan(user?.id ?? 'guest');
  const suggestions = studyPlan ? buildSuggestions(studyPlan, next?.day ?? null, done.size) : null;
  const goalLabel = studyPlan ? STUDY_GOALS.find((g) => g.id === studyPlan.goal)?.labelKey : null;

  const plan = buildTodayPlan({
    completedLessons: done.size,
    totalLessons: TOTAL_LESSONS,
    hasRecommendedLesson: Boolean(lesson),
    revisionDue: due,
    challengeCompleted: Boolean(challenge),
    savedWords: savedCount,
  });

  return (
    <Card className="relative overflow-hidden p-0">
      <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-accent/[.12] blur-3xl" aria-hidden="true" />
      <div className="relative grid gap-8 p-6 md:grid-cols-[1.4fr_auto] md:items-center md:p-9">
        <div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="eyebrow flex items-center gap-2">
              <Compass size={12} />
              {t('Today’s plan')}
            </p>
            {currentModule ? (
              <span className="text-[9px] font-bold uppercase tracking-[.2em] text-[#7e796e]">
                · Module {String(currentModule.number).padStart(2, '0')}
              </span>
            ) : null}
          </div>

          <section aria-labelledby="recommended-next-title" className="mt-3">
            <p className="eyebrow text-[9px] tracking-[.18em] text-[#8f897d]">{t('Recommended next')}</p>
            {lesson ? (
              <>
                <h2
                  id="recommended-next-title"
                  className="mt-2 text-3xl font-semibold leading-tight text-ivory md:text-[2.4rem]"
                >
                  <span className="stat-number text-accent">{t('Day {day}', { day: lesson.day })}</span>
                  <span className="mt-1 block text-[#cdbfa4]">{lessonTitle(lesson, language)}</span>
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#a9a295]">
                  {lessonDescription(lesson, language)}
                </p>
                <p className="mt-2 text-xs text-[#8f897d]">
                  {t('Reading 20 min · Listening 20 min · Speaking 20 min. A short test closes the day.')}
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <Link to={`/learn/${lesson.day}`}>
                    <Button className="px-6 py-3">
                      {done.size === 0 ? t('Start Day 1') : t('Continue learning')} <ArrowRight size={16} />
                    </Button>
                  </Link>
                  <Link to="/path" className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-accent hover:underline">
                    {t('View the path')}
                  </Link>
                </div>
              </>
            ) : (
              <>
                <h2 id="recommended-next-title" className="mt-2 flex items-center gap-2 text-2xl font-semibold text-ivory">
                  <GraduationCap size={20} className="text-accent" /> {t('Course complete')}
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#a9a295]">
                  {t('All 60 days are finished. Keep going with a daily Day 61+ TOPIK I session, then take the final exam and open your certificate.')}
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <Link to="/day61">
                    <Button className="px-5 py-2.5">
                      {t('Start Day 61+')} <ArrowRight size={15} />
                    </Button>
                  </Link>
                  <Link to="/final" className="text-sm font-semibold text-accent hover:underline">
                    {t('Final exam')}
                  </Link>
                  <Link to="/certificate" className="text-sm font-semibold text-accent hover:underline">
                    {t('Certificate')}
                  </Link>
                </div>
              </>
            )}
          </section>

          <div className="mt-6 grid gap-2 sm:grid-cols-3">
            <Link
              to="/revision"
              className="flex items-center justify-between gap-2 rounded-xl border border-white/[.07] bg-white/[.025] px-3.5 py-2.5 transition hover:border-accent/30 hover:bg-white/[.05]"
            >
              <span className="flex min-w-0 items-center gap-2 text-[13px] font-semibold text-[#e3dccd]">
                <Brain size={15} className="shrink-0 text-accent" />
                <span className="truncate">{t('Smart revision')}</span>
              </span>
              <span className="shrink-0 text-[11px] font-semibold text-[#8f897d]">{due} {t('due')}</span>
            </Link>
            <Link
              to="/challenge"
              className="flex items-center justify-between gap-2 rounded-xl border border-white/[.07] bg-white/[.025] px-3.5 py-2.5 transition hover:border-accent/30 hover:bg-white/[.05]"
            >
              <span className="flex min-w-0 items-center gap-2 text-[13px] font-semibold text-[#e3dccd]">
                <Flame size={15} className="shrink-0 text-orange-300" />
                <span className="truncate">{t('Daily challenge')}</span>
              </span>
              <span className={`shrink-0 text-[11px] font-semibold ${challenge ? 'text-jade' : 'text-[#8f897d]'}`}>
                {challenge ? `${challenge.score}/${challenge.total}` : t('Open')}
              </span>
            </Link>
            <Link
              to={savedCount > 0 ? '/saved-practice' : '/saved'}
              aria-label={t('Saved-word practice')}
              className="flex items-center justify-between gap-2 rounded-xl border border-white/[.07] bg-white/[.025] px-3.5 py-2.5 transition hover:border-accent/30 hover:bg-white/[.05]"
            >
              <span className="flex min-w-0 items-center gap-2 text-[13px] font-semibold text-[#e3dccd]">
                <BookmarkCheck size={15} className="shrink-0 text-accent" />
                <span className="truncate">{t('Saved words')}</span>
              </span>
              <span className="shrink-0 text-[11px] font-semibold text-[#8f897d]">{savedCount} {t('saved')}</span>
            </Link>
          </div>
        </div>

        <ProgressRing percent={percent} done={done.size} />
      </div>

      <div className="relative border-t border-white/[.07] px-6 py-5 md:px-9">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="eyebrow">{t('Your suggested plan')}</p>
          <Link to="/start" className="text-xs font-semibold text-accent hover:underline">
            {studyPlan ? t('Change answers') : t('Answer 3 questions')}
          </Link>
        </div>
        {suggestions && studyPlan ? (
          <>
            <p className="mb-3 text-xs text-[#8f897d]">
              {goalLabel ? t(goalLabel) : ''} · {studyPlan.minutes} {t('min')} {t('a day')}
            </p>
            <StudyPlanSuggestions suggestions={suggestions} />
          </>
        ) : (
          <p className="text-sm leading-relaxed text-[#a9a295]">
            {t('Tell us your goal, level and daily time, and we will suggest your next topics automatically.')}
          </p>
        )}
      </div>

      <div className="relative flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-white/[.07] px-6 py-4 md:px-9">
        <div className="min-w-[min(100%,240px)] flex-1">
          <p className="eyebrow mb-2 text-[9px] tracking-[.16em]">{t('Progress preview')}</p>
          <ProgressBar value={plan.currentPercent} label={t('Current progress')} />
          <p className="mt-2 text-[11px] leading-relaxed text-[#8f897d]">
            <span className="font-semibold text-[#a9a295]">
              {lesson ? t("After today's lesson") : t('Course complete')}:
            </span>{' '}
            {plan.projectedCompletedLessons} / {TOTAL_LESSONS} {t('lessons')}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Clock3 size={16} className="text-accent" aria-hidden="true" />
          <p className="text-[11px] font-semibold uppercase tracking-[.14em] text-[#a9a295]">{t('Estimated time')}</p>
          <p className="text-lg font-semibold text-ivory">
            {plan.estimatedMinutes > 0 ? `~${plan.estimatedMinutes}` : '0'}{' '}
            <span className="text-xs font-medium text-[#8f897d]">{t('min')}</span>
          </p>
          <span className="text-[11px] text-[#8f897d]">
            · {plan.activeTasks} {t('open tasks today')}
          </span>
        </div>
      </div>
    </Card>
  );
}

function ProgressRing({ percent, done }: { percent: number; done: number }) {
  const radius = 62;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div className="relative mx-auto hidden h-40 w-40 place-items-center md:grid md:h-44 md:w-44">
      <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="80" cy="80" r={radius} fill="none" stroke="rgba(255,255,255,.06)" strokeWidth="2" />
        <circle cx="80" cy="80" r={radius - 10} fill="none" stroke="rgba(233,206,160,.08)" strokeWidth="1" />
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          stroke="url(#dash-ring)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clamped / 100)}
        />
        <defs>
          <linearGradient id="dash-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f6e8c8" />
            <stop offset="55%" stopColor="#d9b878" />
            <stop offset="100%" stopColor="#9c7842" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute text-center">
        <p className="stat-number text-4xl leading-none text-ivory">{Math.round(clamped)}%</p>
        <p className="mt-1.5 text-[9px] font-bold uppercase tracking-[.24em] text-[#8f897d]">{done} of {TOTAL_LESSONS} days</p>
      </div>
    </div>
  );
}
