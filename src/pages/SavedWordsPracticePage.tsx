import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookmarkCheck, RotateCcw, Trophy } from 'lucide-react';
import { Button, Card, EmptyState, ProgressBar } from '../components/ui';
import { ExercisePlayer } from '../components/ExercisePlayer';
import { useProgress } from '../contexts/ProgressContext';
import { buildWordSession } from '../engine/curriculum';
import { challengeSeed } from '../engine/revision';
import { localDateKey } from '../lib/localDate';
import type { SessionResult } from '../engine/types';
import type { Vocab } from '../types';

/**
 * Practice only words the learner bookmarked. A session takes a snapshot when
 * it starts, so removing a bookmark in another screen does not scramble it.
 */
export default function SavedWordsPracticePage() {
  const { state, recordSkills } = useProgress();
  const [session, setSession] = useState<Vocab[] | null>(null);
  const [result, setResult] = useState<SessionResult | null>(null);
  const [sessionKey, setSessionKey] = useState(0);

  const exercises = useMemo(
    () => (session ? buildWordSession(session, challengeSeed(localDateKey()) + sessionKey) : []),
    [session, sessionKey],
  );

  const savedWords = state.bookmarks;

  const startPractice = (words: Vocab[] = savedWords) => {
    if (words.length === 0) return;
    setSession(words.slice(0, 8));
    setResult(null);
    setSessionKey((value) => value + 1);
  };

  const finish = (sessionResult: SessionResult) => {
    setResult(sessionResult);
    recordSkills(sessionResult.results);
  };

  const percent = result && result.total > 0 ? Math.round((result.score / result.total) * 100) : 0;

  return (
    <div className="space-y-5">
      <header className="glass-strong panel-sheen relative overflow-hidden rounded-[2rem] p-6 md:p-9">
        <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-accent/15 blur-3xl" aria-hidden="true" />
        <div className="relative">
          <p className="eyebrow flex items-center gap-2">
            <BookmarkCheck size={12} /> Saved-word practice
          </p>
          <h1 className="mt-3 text-[2.5rem] font-semibold leading-[1.02] text-ivory md:text-[3rem]">
            Turn saved words into <span className="italic gold-text">memory</span>
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#a9a295]">
            Practice words you bookmarked in lessons. Review, listen, translate and type — a short mixed session, one word at a time.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Link
              to="/saved"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-white/10 px-3.5 py-2 text-sm font-semibold text-slate-300 transition hover:bg-white/5"
            >
              <ArrowLeft size={15} /> Saved words
            </Link>
            {savedWords.length > 0 && !session && (
              <span className="text-xs text-slate-500">{savedWords.length} saved · up to 8 per session</span>
            )}
          </div>
        </div>
      </header>

      {savedWords.length === 0 ? (
        <EmptyState
          title="No saved words yet"
          text="Tap the bookmark icon on any word in a lesson, then return here to practice it."
        />
      ) : session ? (
        <div className="space-y-4">
          {result ? (
            <Card className="space-y-4 text-center">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-jade/15 text-jade">
                <Trophy size={26} />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-ivory">Saved-word practice complete</h2>
                <p className="mt-1 text-sm text-slate-400">You scored {result.score} of {result.total} ({percent}%).</p>
              </div>
              <ProgressBar value={percent} />
              <div className="flex flex-wrap justify-center gap-2">
                <Button variant="secondary" onClick={() => startPractice(session)}>
                  <RotateCcw size={16} /> Practice again
                </Button>
                <Button onClick={() => { setSession(null); setResult(null); }}>Back to saved words practice</Button>
              </div>
            </Card>
          ) : (
            <ExercisePlayer
              key={`saved-practice-${sessionKey}`}
              exercises={exercises}
              onComplete={finish}
              completeLabel="Finish saved-word practice"
            />
          )}
        </div>
      ) : (
        <Card className="space-y-4 text-center">
          <p className="text-sm leading-relaxed text-slate-400">
            We’ll build a mixed session from your first {Math.min(savedWords.length, 8)} saved word{savedWords.length === 1 ? '' : 's'}.
          </p>
          <div>
            <Button onClick={() => startPractice()} disabled={savedWords.length === 0}>
              Start saved-word practice <ArrowRight size={16} />
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
