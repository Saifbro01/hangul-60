import { useMemo, useState } from 'react';
import { RotateCcw, Check, Repeat } from 'lucide-react';
import { useProgress } from '../contexts/ProgressContext';
import { findVocab } from '../data/lessons';
import { incorrectCounts } from '../utils/progressState';
import { Button, Card, EmptyState } from '../components/ui';
import { KoreanPlayer } from '../components/AudioControls';
import type { Vocab } from '../types';

/**
 * Spaced revision deck: bookmarked words first, then words missed in daily tests (most missed first).
 * "Review again" sends a card to the back of the deck, so it returns later in the same session.
 */
export default function RevisionPage() {
  const { state } = useProgress();

  const deck: Vocab[] = useMemo(() => {
    const seen = new Set<string>();
    const out: Vocab[] = [];
    for (const b of state.bookmarks) {
      if (!seen.has(b.korean)) {
        seen.add(b.korean);
        out.push(b);
      }
    }
    const missed = Object.entries(incorrectCounts(state)).sort((a, b) => b[1] - a[1]);
    for (const [word] of missed) {
      if (seen.has(word)) continue;
      const v = findVocab(word);
      if (v) {
        seen.add(word);
        out.push(v);
      }
    }
    return out;
  }, [state]);

  const [queue, setQueue] = useState<Vocab[] | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [knownCount, setKnownCount] = useState(0);
  const cards = queue ?? deck;
  const current = cards[0];

  const start = () => {
    setQueue([...deck]);
    setFlipped(false);
    setKnownCount(0);
  };

  const next = (known: boolean) => {
    if (!current) return;
    setFlipped(false);
    setQueue((prev) => {
      const base = prev ?? deck;
      const rest = base.slice(1);
      return known ? rest : [...rest, current];
    });
    if (known) setKnownCount((n) => n + 1);
  };

  if (deck.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-extrabold">Revision</h1>
        <EmptyState
          title="No cards yet"
          text="Bookmark words in a lesson, or miss a few answers in a daily test. They will appear here."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold">Revision</h1>
          <p className="mt-1 text-sm text-slate-400">{deck.length} words in your deck</p>
        </div>
        {queue && (
          <Button variant="ghost" onClick={start} aria-label="Restart deck">
            <RotateCcw size={16} /> Restart
          </Button>
        )}
      </div>

      {!queue ? (
        <Card className="space-y-4 text-center">
          <p className="text-slate-300">Flip each card, say the word aloud, then mark it known or review it again.</p>
          <Button onClick={start}>Start revision</Button>
        </Card>
      ) : current ? (
        <div className="mx-auto max-w-md space-y-4">
          <button
            onClick={() => setFlipped((f) => !f)}
            className="min-h-64 w-full rounded-3xl border border-white/10 bg-gradient-to-br from-charcoal to-navy p-8 text-center shadow-2xl transition hover:border-accent/40"
            aria-label="Flip card"
          >
            {!flipped ? (
              <>
                <p className="korean text-6xl font-black">{current.korean}</p>
                <p className="mt-4 text-xs text-slate-500">Tap to reveal</p>
              </>
            ) : (
              <div className="space-y-2">
                <p className="text-xl text-electric">{current.romanization}</p>
                <p className="text-slate-300">Bangla: {current.bangla}</p>
                <p className="text-slate-300">English: {current.english}</p>
              </div>
            )}
          </button>

          <div className="flex justify-center">
            <KoreanPlayer text={current.korean} compact />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Button variant="secondary" onClick={() => next(false)}>
              <Repeat size={16} /> Review again
            </Button>
            <Button onClick={() => next(true)}>
              <Check size={16} /> Known
            </Button>
          </div>
          <p className="text-center text-xs text-slate-500">
            {cards.length} left · {knownCount} known this round
          </p>
        </div>
      ) : (
        <Card className="space-y-3 text-center">
          <p className="text-2xl font-bold">Round complete</p>
          <p className="text-slate-400">You knew {knownCount} of {deck.length} words this round.</p>
          <Button onClick={start}>Go again</Button>
        </Card>
      )}
    </div>
  );
}
