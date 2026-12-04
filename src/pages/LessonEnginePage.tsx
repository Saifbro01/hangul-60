import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  MessageCircle,
  RotateCcw,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import { useProgress } from '../contexts/ProgressContext';
import { useToast } from '../components/ui';
import { Button, Card, EmptyState, ProgressBar, Tag } from '../components/ui';
import { KoreanPlayer } from '../components/AudioControls';
import { ExercisePlayer } from '../components/ExercisePlayer';
import {
  PASS_PERCENT,
  buildLessonExercises,
  getEngineLesson,
  getNextLesson,
  getPreviousLesson,
  unitProgress,
  getUnit,
} from '../engine/curriculum';
import type { SessionResult } from '../engine/types';

type Tab = 'learn' | 'practice';

export default function LessonEnginePage() {
  const { day } = useParams();
  const dayNum = Number(day);
  const lesson = getEngineLesson(dayNum);
  const { state, setFlag, recordQuiz, recordSkills } = useProgress();
  const { show } = useToast();
  const [tab, setTab] = useState<Tab>('learn');
  const [result, setResult] = useState<SessionResult | null>(null);
  const [sessionKey, setSessionKey] = useState(0);

  const exercises = useMemo(() => (lesson ? buildLessonExercises(lesson) : []), [lesson]);

  if (!lesson) {
    return (
      <div className="space-y-4">
        <EmptyState title="Lesson not found" text="This day does not exist in the course yet." />
        <Link to="/lessons" className="text-sm font-semibold text-violet-300">
          Back to all lessons
        </Link>
      </div>
    );
  }

  const unit = getUnit(lesson.module);
  const progress = unit ? unitProgress(state, unit) : null;
  const lp = state.lessons[String(lesson.day)];
  const done = lp?.completed ?? false;
  const best = lp?.quizBest ?? null;
  const prev = getPreviousLesson(lesson.day);
  const next = getNextLesson(lesson.day);
  const percent = result && result.total > 0 ? Math.round((result.score / result.total) * 100) : 0;
  const passed = percent >= PASS_PERCENT;

  const finish = (session: SessionResult) => {
    setResult(session);
    recordQuiz(lesson.day, session.score, session.total, session.wrong);
    recordSkills(session.results);
    const pct = session.total > 0 ? Math.round((session.score / session.total) * 100) : 0;
    show(pct >= PASS_PERCENT ? `Practice passed: ${pct}%` : `Score ${pct}%. Review and try again.`, pct >= PASS_PERCENT ? 'success' : 'info');
  };

  const retry = () => {
    setResult(null);
    setSessionKey((value) => value + 1);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          to="/path"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 transition hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <ArrowLeft size={16} /> Learning path
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <Tag tone={done ? 'success' : 'muted'}>{done ? 'Lesson complete' : `Day ${lesson.day}`}</Tag>
          {best !== null && <Tag tone="accent">Best {best}%</Tag>}
        </div>
      </div>

      <header className="glass-strong relative overflow-hidden rounded-3xl p-6 md:p-7">
        <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full bg-accent/15 blur-3xl" aria-hidden="true" />
        <div className="relative">
          <p className="text-xs font-semibold uppercase tracking-[.16em] text-violet-300/80">
            Module {lesson.module} · Day {lesson.day}
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-white md:text-3xl">{lesson.title}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">{lesson.description}</p>
          {progress && (
            <div className="mt-4 max-w-md">
              <ProgressBar value={progress.percent} label={`Module progress · ${progress.done}/${progress.total} lessons`} />
            </div>
          )}
        </div>
      </header>

      <div className="flex gap-2" role="tablist" aria-label="Lesson mode">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'learn'}
          onClick={() => setTab('learn')}
          className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
            tab === 'learn' ? 'border-accent/50 bg-accent/15 text-white' : 'border-white/10 bg-white/[.03] text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookOpen size={16} /> Learn
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'practice'}
          onClick={() => setTab('practice')}
          className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
            tab === 'practice' ? 'border-accent/50 bg-accent/15 text-white' : 'border-white/10 bg-white/[.03] text-slate-400 hover:text-slate-200'
          }`}
        >
          <Target size={16} /> Practice
        </button>
      </div>

      {tab === 'learn' && (
        <div className="space-y-4">
          <Card className="space-y-4">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                <Sparkles size={18} className="text-violet-300" /> What you will learn
              </h2>
              <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                {lesson.objectives.map((objective) => (
                  <li key={objective} className="flex items-start gap-2 text-sm text-slate-300">
                    <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-violet-300" />
                    <span>{objective}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-white/[.03] p-4">
                <p className="text-xs font-semibold uppercase tracking-[.14em] text-violet-300/80">English explanation</p>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{lesson.explainEn}</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[.03] p-4">
                <p className="text-xs font-semibold uppercase tracking-[.14em] text-violet-300/80">বাংলা ব্যাখ্যা</p>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{lesson.explainBn}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant={lp?.reading ? 'secondary' : 'primary'}
                onClick={() => {
                  if (lp?.reading) return;
                  setFlag(lesson.day, 'reading');
                  show('Reading marked complete.', 'success');
                }}
                disabled={Boolean(lp?.reading)}
              >
                {lp?.reading ? <CheckCircle2 size={16} /> : <BookOpen size={16} />}
                {lp?.reading ? 'Reading complete' : 'Mark reading complete'}
              </Button>
              <Link
                to={`/lesson/${lesson.day}`}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[.04] px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/[.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <MessageCircle size={16} /> Full lesson: listening & speaking
              </Link>
            </div>
          </Card>

          <Card className="space-y-3">
            <h2 className="text-lg font-bold text-white">Vocabulary</h2>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {lesson.vocabulary.map((word) => (
                <div key={word.korean} className="rounded-xl border border-white/10 bg-white/[.025] p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="korean text-lg font-bold text-white">{word.korean}</p>
                      <p className="text-xs text-violet-300/80">{word.romanization}</p>
                      <p className="mt-1 text-sm text-slate-300">{word.english}</p>
                      <p className="text-xs text-slate-500">{word.bangla}</p>
                    </div>
                    <KoreanPlayer text={word.korean} compact />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {lesson.examples && lesson.examples.length > 0 && (
            <Card className="space-y-3">
              <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                <Lightbulb size={18} className="text-amber-300" /> Examples
              </h2>
              <div className="space-y-2">
                {lesson.examples.map((example) => (
                  <div key={example.korean} className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-white/[.025] p-3">
                    <div className="min-w-0">
                      <p className="korean text-base font-semibold text-white">{example.korean}</p>
                      <p className="mt-1 text-sm text-slate-300">{example.english}</p>
                      <p className="text-xs text-slate-500">{example.bangla}</p>
                    </div>
                    <KoreanPlayer text={example.korean} compact />
                  </div>
                ))}
              </div>
            </Card>
          )}

          <Card className="space-y-3">
            <h2 className="flex items-center gap-2 text-lg font-bold text-white">
              <MessageCircle size={18} className="text-electric" /> Dialogue
            </h2>
            <div className="space-y-2">
              {lesson.dialogue.map((line, index) => (
                <div key={`${line.speaker}-${index}`} className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-white/[.025] p-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-violet-300/80">{line.speaker}</p>
                    <p className="korean mt-0.5 text-base font-semibold text-white">{line.korean}</p>
                    <p className="text-sm text-slate-300">{line.english}</p>
                    {line.bangla && <p className="text-xs text-slate-500">{line.bangla}</p>}
                  </div>
                  <KoreanPlayer text={line.korean} compact />
                </div>
              ))}
            </div>
          </Card>

          <div className="flex justify-center">
            <Button onClick={() => setTab('practice')}>
              Start practice <ArrowRight size={16} />
            </Button>
          </div>
        </div>
      )}

      {tab === 'practice' && (
        <div className="space-y-4">
          {result ? (
            <Card className="space-y-4 text-center">
              <div className={`mx-auto grid h-16 w-16 place-items-center rounded-2xl ${passed ? 'bg-success/15 text-green-300' : 'bg-amber-400/10 text-amber-300'}`}>
                {passed ? <Trophy size={30} /> : <Target size={30} />}
              </div>
              <div>
                <h2 className="text-2xl font-extrabold text-white">{passed ? 'Session passed' : 'Keep practising'}</h2>
                <p className="mt-1 text-sm text-slate-400">
                  You scored {result.score} of {result.total} ({percent}%). Pass mark is {PASS_PERCENT}%.
                </p>
              </div>
              <ProgressBar value={percent} />
              {result.wrong.length > 0 && (
                <p className="text-sm text-slate-400">
                  Words to review: <span className="korean font-semibold text-violet-200">{result.wrong.join(' · ')}</span>
                </p>
              )}
              <div className="flex flex-wrap justify-center gap-2">
                <Button variant="secondary" onClick={retry}>
                  <RotateCcw size={16} /> Try again
                </Button>
                {next && (
                  <Link
                    to={`/learn/${next.day}`}
                    className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-accent to-electric px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-accent/20 transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    Next lesson <ArrowRight size={16} />
                  </Link>
                )}
              </div>
            </Card>
          ) : (
            <ExercisePlayer
              key={`${lesson.day}-${sessionKey}`}
              exercises={exercises}
              onComplete={finish}
              completeLabel="Finish practice"
            />
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        {prev ? (
          <Link
            to={`/learn/${prev.day}`}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[.03] px-3 py-2 text-sm font-semibold text-slate-300 transition hover:bg-white/[.07] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <ChevronLeft size={16} /> Day {prev.day}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            to={`/learn/${next.day}`}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[.03] px-3 py-2 text-sm font-semibold text-slate-300 transition hover:bg-white/[.07] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Day {next.day} <ChevronRight size={16} />
          </Link>
        ) : (
          <Link
            to="/final"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-violet-300/25 bg-violet-400/[.08] px-3 py-2 text-sm font-semibold text-violet-100 transition hover:bg-violet-400/[.14] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Final exam <ArrowRight size={16} />
          </Link>
        )}
      </div>
    </div>
  );
}
