import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Brain,
  CalendarDays,
  Compass,
  GraduationCap,
  Mic,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
} from 'lucide-react';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import { useKoreanAudio } from '../hooks/useKoreanAudio';
import { Button, Card, EmptyState, ProgressBar, Tag } from '../components/ui';
import { ExercisePlayer } from '../components/ExercisePlayer';
import { LESSONS } from '../data/lessons';
import { SURVIVAL_SCENARIOS } from '../data/survival';
import { lessonTitle } from '../lib/lessonText';
import { localDateKey } from '../lib/localDate';
import { buildDay61Session, day61CompletedCount, day61Percent, day61Record } from '../lib/day61';
import { completedDays, TOTAL_LESSONS } from '../utils/progressState';
import { dueCards } from '../engine/revision';
import type { SessionResult } from '../engine/types';

/**
 * Day 61+ — the daily forward routine after the 60-day course.
 * A date-seeded mixed session from existing course content, a conversation
 * scenario to shadow, and a grammar focus to revisit. Open to everyone;
 * finishers get it as their main next step.
 */
export default function Day61Page() {
  const { state, recordDay61, recordSkills } = useProgress();
  const { t, settings } = useSettings();
  const { speak, speaking } = useKoreanAudio();
  const today = localDateKey();
  const record = day61Record(state, today);
  const sessionsDone = day61CompletedCount(state);
  const doneCount = completedDays(state).length;
  const finished = doneCount >= TOTAL_LESSONS;
  const revisionDue = dueCards(state, today).length;

  const session = useMemo(() => buildDay61Session(LESSONS, SURVIVAL_SCENARIOS, today), [today]);
  const [started, setStarted] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<SessionResult | null>(null);

  const finish = (sessionResult: SessionResult) => {
    setResult(sessionResult);
    recordDay61(sessionResult.score, sessionResult.total);
    recordSkills(sessionResult.results);
  };

  const restart = () => {
    setAttempt((value) => value + 1);
    setStarted(true);
    setResult(null);
  };

  const percent = result ? day61Percent(result.score, result.total) : 0;
  const scenario = session.scenario;
  const grammar = session.grammarLesson;

  return (
    <div className="space-y-5">
      <header className="glass-strong panel-sheen relative overflow-hidden rounded-[2rem] p-6 md:p-9">
        <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-accent/10 blur-3xl" aria-hidden="true" />
        <div className="relative">
          <p className="eyebrow flex items-center gap-2">
            <Sparkles size={12} /> {t('Day 61+')}
          </p>
          <h1 className="mt-3 text-[2.5rem] font-semibold leading-[1.02] text-ivory md:text-[3rem]">
            {settings.language === 'bn' ? t('After day sixty') : <>After day <span className="italic gold-text">sixty</span></>}
          </h1>
          <p className="mt-1 text-xs font-semibold uppercase tracking-[.22em] text-[#8b7f66]">{today}</p>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#a9a295]">
            {t('A daily TOPIK I session from everything you have learned: mixed questions, a real-life scenario and one grammar pattern to revisit.')}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Tag tone={record ? 'success' : 'accent'}>
              {record ? t('Best {score}/{total}', { score: record.score, total: record.total }) : t('Not completed yet')}
            </Tag>
            <Tag tone="muted">{t('{n} questions', { n: session.exercises.length })}</Tag>
            <Tag tone="muted">{t('{n} sessions done', { n: sessionsDone })}</Tag>
          </div>
        </div>
      </header>

      {!finished && (
        <Card className="flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-xl text-sm leading-relaxed text-[#a9a295]">
            {t('Day 61+ is built for finishers, but you can preview it now. You have completed {done} of {total} lessons.', {
              done: doneCount,
              total: TOTAL_LESSONS,
            })}
          </p>
          <Link
            to="/lessons"
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[.04] px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/[.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {t('Continue the course')} <ArrowRight size={15} />
          </Link>
        </Card>
      )}

      {started ? (
        result ? (
          <Card className="space-y-4 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-jade/15 text-jade">
              <Trophy size={30} />
            </div>
            <div>
              <h2 className="text-2xl font-semibold text-ivory">{t('Day 61+ session complete')}</h2>
              <p className="mt-1 text-sm text-slate-400">
                {t('You scored {score} of {total} ({percent}%).', { score: result.score, total: result.total, percent })}
                {record && record.score > result.score
                  ? t(' Your best today is {score}/{total}.', { score: record.score, total: record.total })
                  : ''}
              </p>
              <p className="mt-1 text-sm text-slate-400">{t('Come back tomorrow for a new session.')}</p>
            </div>
            <ProgressBar value={percent} />
            <div className="flex flex-wrap justify-center gap-2">
              <Button variant="secondary" onClick={restart}>
                <RotateCcw size={16} /> {t('Practice again')}
              </Button>
              <Link
                to="/speaking"
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[linear-gradient(135deg,#f6e6bd,#d9b878_55%,#c19a5c)] px-4 py-2 text-sm font-bold text-[#191307] shadow-[0_12px_28px_-14px_rgba(217,184,120,.8)] transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Mic size={16} /> {t('Speaking lab')}
              </Link>
              <Link
                to="/revision"
                className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[.04] px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/[.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                {t('Smart revision')} <ArrowRight size={15} />
              </Link>
            </div>
          </Card>
        ) : (
          <ExercisePlayer
            key={`day61-${today}-${attempt}`}
            exercises={session.exercises}
            onComplete={finish}
            completeLabel={t('Finish session')}
          />
        )
      ) : (
        <>
          {record && (
            <Card className="flex flex-wrap items-center justify-between gap-3 border-emerald-300/20 bg-emerald-400/[.06]">
              <div className="flex items-center gap-3">
                <CalendarDays size={20} className="text-emerald-300" />
                <div>
                  <p className="text-sm font-semibold text-ivory">{t("Today's Day 61+ session is complete")}</p>
                  <p className="text-xs text-slate-400">
                    {t('Best score {score}/{total}. You can practise again for a higher best.', {
                      score: record.score,
                      total: record.total,
                    })}
                  </p>
                </div>
              </div>
              <Button onClick={restart}>
                <RotateCcw size={16} /> {t('Practice again')}
              </Button>
            </Card>
          )}

          <Card className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-lg font-semibold text-ivory">
                  <Sparkles size={18} className="text-accent" /> {t("Today's session")}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  {t('Twelve mixed questions: meanings, listening, cloze, sentence order, typing and real life. The set is fixed for {date}.', { date: today })}
                </p>
              </div>
              <Button onClick={restart} disabled={session.exercises.length === 0}>
                {t('Start session')} <ArrowRight size={16} />
              </Button>
            </div>
            {session.focusWords.length === 0 ? (
              <EmptyState title={t('Session unavailable')} text={t('The course vocabulary could not be loaded.')} />
            ) : (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {session.focusWords.slice(0, 8).map((word) => (
                  <div key={word.korean} className="rounded-xl border border-white/10 bg-white/[.025] p-3">
                    <p className="korean text-base font-semibold text-ivory">{word.korean}</p>
                    <p className="text-xs text-accent/80">{word.romanization}</p>
                    <p className="mt-0.5 text-sm text-slate-300">{settings.language === 'bn' ? word.bangla : word.english}</p>
                    <p className="text-xs text-slate-500">{settings.language === 'bn' ? word.english : word.bangla}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            {grammar && (
              <Card className="space-y-3">
                <p className="eyebrow flex items-center gap-2">
                  <BookOpen size={12} /> {t('Grammar focus')}
                </p>
                <h2 className="text-lg font-semibold text-ivory">
                  {t('Day {day}', { day: grammar.day })} · {lessonTitle(grammar, settings.language)}
                </h2>
                <p className="text-sm leading-relaxed text-[#a9a295]">
                  {settings.language === 'bn' ? grammar.explainBn : grammar.explainEn}
                </p>
                <Link
                  to={`/learn/${grammar.day}`}
                  className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
                >
                  {t('Revisit the lesson')} <ArrowRight size={14} />
                </Link>
              </Card>
            )}

            {scenario && (
              <Card className="space-y-3">
                <p className="eyebrow flex items-center gap-2">
                  <Compass size={12} /> {t('Conversation scenario')}
                </p>
                <h2 className="text-lg font-semibold text-ivory">
                  <span className="korean">{scenario.titleKo}</span>
                  <span className="ml-2 text-sm font-medium text-slate-400">{t(scenario.titleEn)}</span>
                </h2>
                <p className="text-sm leading-relaxed text-[#a9a295]">{scenario.summary}</p>
                <ul className="space-y-2">
                  {scenario.dialogue.slice(0, 4).map((line, index) => (
                    <li
                      key={`${line.korean}-${index}`}
                      className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-white/[.025] p-3"
                    >
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#8f897d]">{line.speaker}</p>
                        <p className="korean mt-0.5 text-[15px] font-semibold text-ivory">{line.korean}</p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {settings.language === 'bn' ? line.bangla : line.english}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speak(line.korean)}
                        disabled={speaking}
                        aria-label={t('Play sound')}
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-accent/25 bg-accent/[.07] text-accent transition hover:bg-accent/[.14] disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        <Volume2 size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-3">
                  <Link to="/speaking" className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-accent hover:underline">
                    <Mic size={14} /> {t('Shadow it in the Speaking lab')}
                  </Link>
                  <Link to="/survival" className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-accent hover:underline">
                    {t('Open Survival Korean')} <ArrowRight size={14} />
                  </Link>
                </div>
              </Card>
            )}
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            <Link to="/revision" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[.04] px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/[.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent">
              <Brain size={15} /> {t('Smart revision')}
              {revisionDue > 0 ? <span className="text-jade">{revisionDue} {t('due')}</span> : null}
            </Link>
            <Link to="/speaking" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[.04] px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/[.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent">
              <Mic size={15} /> {t('Speaking lab')}
            </Link>
            <Link to="/final" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[.04] px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/[.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent">
              <GraduationCap size={15} /> {t('Retake the final exam')}
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
