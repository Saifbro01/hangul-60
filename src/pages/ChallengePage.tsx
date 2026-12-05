import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, Flame, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { useProgress } from '../contexts/ProgressContext';
import { Button, Card, EmptyState, ProgressBar, Tag } from '../components/ui';
import { ExercisePlayer } from '../components/ExercisePlayer';
import { buildWordSession } from '../engine/curriculum';
import { challengeRecord, challengeSeed, challengeWords } from '../engine/revision';
import { localDateKey } from '../lib/localDate';
import type { SessionResult } from '../engine/types';

export default function ChallengePage() {
  const { state, recordChallenge, recordSkills } = useProgress();
  const today = localDateKey();
  const record = challengeRecord(state, today);
  const words = useMemo(() => challengeWords(state, today), [state, today]);
  const exercises = useMemo(() => buildWordSession(words, challengeSeed(today)), [words, today]);

  const [started, setStarted] = useState(false);
  const [result, setResult] = useState<SessionResult | null>(null);

  const finish = (session: SessionResult) => {
    setResult(session);
    recordChallenge(session.score, session.total);
    recordSkills(session.results);
  };

  const restart = () => {
    setStarted(true);
    setResult(null);
  };

  const percent = result && result.total > 0 ? Math.round((result.score / result.total) * 100) : 0;

  return (
    <div className="space-y-5">
      <header className="glass-strong panel-sheen relative overflow-hidden rounded-[2rem] p-6 md:p-9">
        <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-orange-400/10 blur-3xl" aria-hidden="true" />
        <div className="relative">
          <p className="eyebrow flex items-center gap-2">
            <Flame size={12} /> Daily challenge
          </p>
          <h1 className="mt-3 text-[2.5rem] font-semibold leading-[1.02] text-ivory md:text-[3rem]">
            Eight questions, <span className="italic gold-text">one day</span>
          </h1>
          <p className="mt-1 text-xs font-semibold uppercase tracking-[.22em] text-[#8b7f66]">{today}</p>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#a9a295]">
            Eight mixed questions, seeded from today&apos;s date. Due reviews and past mistakes come first.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Tag tone={record ? 'success' : 'accent'}>{record ? `Best ${record.score}/${record.total}` : 'Not completed yet'}</Tag>
            <Tag tone="muted">{words.length} words</Tag>
          </div>
        </div>
      </header>

      {started ? (
        result ? (
          <Card className="space-y-4 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-jade/15 text-jade">
              <Trophy size={30} />
            </div>
            <div>
              <h2 className="text-2xl font-semibold text-ivory">Challenge complete</h2>
              <p className="mt-1 text-sm text-slate-400">
                You scored {result.score} of {result.total} ({percent}%).
                {record && record.score > result.score ? ` Your best today is ${record.score}/${record.total}.` : ''}
              </p>
            </div>
            <ProgressBar value={percent} />
            <div className="flex flex-wrap justify-center gap-2">
              <Button variant="secondary" onClick={restart}>
                <RotateCcw size={16} /> Practice again
              </Button>
              <Link
                to="/revision"
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[linear-gradient(135deg,#f6e6bd,#d9b878_55%,#c19a5c)] px-4 py-2 text-sm font-bold text-[#191307] shadow-[0_12px_28px_-14px_rgba(217,184,120,.8)] transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                Smart revision <ArrowRight size={16} />
              </Link>
            </div>
          </Card>
        ) : (
          <ExercisePlayer
            key={`challenge-${today}`}
            exercises={exercises}
            onComplete={finish}
            completeLabel="Finish challenge"
          />
        )
      ) : (
        <>
          {record && (
            <Card className="flex flex-wrap items-center justify-between gap-3 border-emerald-300/20 bg-emerald-400/[.06]">
              <div className="flex items-center gap-3">
                <CalendarDays size={20} className="text-emerald-300" />
                <div>
                  <p className="text-sm font-semibold text-ivory">Today&apos;s challenge is complete</p>
                  <p className="text-xs text-slate-400">Best score {record.score}/{record.total}. You can practise again for a higher best.</p>
                </div>
              </div>
              <Button onClick={restart}>
                <RotateCcw size={16} /> Practice again
              </Button>
            </Card>
          )}

          <Card className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-lg font-semibold text-ivory">
                  <Sparkles size={18} className="text-accent" /> Today&apos;s words
                </h2>
                <p className="mt-1 text-sm text-slate-400">A fixed set for {today}, so every retry is comparable.</p>
              </div>
              <Button onClick={restart} disabled={exercises.length === 0}>
                Start challenge <ArrowRight size={16} />
              </Button>
            </div>
            {words.length === 0 ? (
              <EmptyState title="Challenge unavailable" text="The course vocabulary could not be loaded." />
            ) : (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {words.map((word) => (
                  <div key={word.korean} className="rounded-xl border border-white/10 bg-white/[.025] p-3">
                    <p className="korean text-base font-semibold text-ivory">{word.korean}</p>
                    <p className="text-xs text-accent/80">{word.romanization}</p>
                    <p className="mt-0.5 text-sm text-slate-300">{word.english}</p>
                    <p className="text-xs text-slate-500">{word.bangla}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <div className="flex flex-wrap justify-center gap-2">
            <Link to="/revision" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[.04] px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/[.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent">
              Smart revision
            </Link>
            <Link to="/mistakes" className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[.04] px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/[.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent">
              Mistake notebook
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
