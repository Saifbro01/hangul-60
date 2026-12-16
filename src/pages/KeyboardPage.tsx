import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowBigUp,
  Delete,
  Keyboard,
  Lightbulb,
  RotateCcw,
  SkipForward,
  Timer,
  Trophy,
  Volume2,
} from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';
import { useProgress } from '../contexts/ProgressContext';
import { useKoreanAudio } from '../hooks/useKoreanAudio';
import { Button, Card, ProgressBar } from '../components/ui';
import { KEYBOARD_ROWS } from '../data/typing';
import { randomSeed } from '../lib/games';
import {
  KEYBOARD_LEVELS,
  SHIFT_JAMO,
  backspace,
  canonicalStrokes,
  composerText,
  emptyComposer,
  inputChar,
  isJamo,
  itemPoints,
  jamoForLatinKey,
  keyForJamo,
  keyboardAccuracy,
  keyboardDeck,
  keyboardXp,
  type ComposerState,
  type KeyboardItem,
  type KeyboardLevel,
} from '../lib/keyboard';

const BEST_KEY = 'hangul60:keyboard:best';

function loadBest(level: KeyboardLevel): number {
  try {
    const parsed = JSON.parse(localStorage.getItem(BEST_KEY) ?? '{}') as Record<string, number>;
    return Number(parsed[level]) || 0;
  } catch {
    return 0;
  }
}

function saveBest(level: KeyboardLevel, score: number) {
  try {
    const parsed = JSON.parse(localStorage.getItem(BEST_KEY) ?? '{}') as Record<string, number>;
    parsed[level] = score;
    localStorage.setItem(BEST_KEY, JSON.stringify(parsed));
  } catch {
    // Storage blocked: best score just will not persist.
  }
}

type Phase = 'ready' | 'playing' | 'done';

interface Snapshot {
  index: number;
  composer: ComposerState;
  /** Position in the target's canonical keystroke sequence. */
  strokeIndex: number;
  mistakes: number;
  score: number;
  completed: number;
  skipped: number;
  correctStrokes: number;
  totalStrokes: number;
}

const emptySnapshot: Snapshot = {
  index: 0,
  composer: emptyComposer,
  strokeIndex: 0,
  mistakes: 0,
  score: 0,
  completed: 0,
  skipped: 0,
  correctStrokes: 0,
  totalStrokes: 0,
};

/** Apply one keystroke (jamo, space or punctuation) to the round. */
function applyStroke(snap: Snapshot, char: string, item: KeyboardItem, level: KeyboardLevel): Snapshot {
  const expected = canonicalStrokes(item.korean)[snap.strokeIndex];
  const correct = char === expected;
  const composer = inputChar(snap.composer, char);
  const next: Snapshot = {
    ...snap,
    composer,
    strokeIndex: snap.strokeIndex + 1,
    mistakes: snap.mistakes + (correct ? 0 : 1),
    correctStrokes: snap.correctStrokes + (correct ? 1 : 0),
    totalStrokes: snap.totalStrokes + 1,
  };
  if (composerText(composer) === item.korean) {
    return {
      ...next,
      index: snap.index + 1,
      composer: emptyComposer,
      strokeIndex: 0,
      mistakes: 0,
      score: snap.score + itemPoints(item.korean, next.mistakes, level),
      completed: snap.completed + 1,
    };
  }
  return next;
}

export default function KeyboardPage() {
  const { t, settings } = useSettings();
  const { recordPracticeXp, recordSkills } = useProgress();
  const { speak } = useKoreanAudio();
  const bn = settings.language === 'bn';

  const [phase, setPhase] = useState<Phase>('ready');
  const [level, setLevel] = useState<KeyboardLevel>(1);
  const [seed, setSeed] = useState(randomSeed);
  const deck = useMemo(() => keyboardDeck(level, seed), [level, seed]);
  const [snap, setSnap] = useState<Snapshot>(emptySnapshot);
  const [secondsLeft, setSecondsLeft] = useState(KEYBOARD_LEVELS[0].seconds);
  const [shiftOn, setShiftOn] = useState(false);
  const [hintOn, setHintOn] = useState(true);
  const [best, setBest] = useState(() => loadBest(1));
  const [newBest, setNewBest] = useState(false);
  const awarded = useRef(false);
  const snapRef = useRef(snap);
  snapRef.current = snap;
  const levelRef = useRef(level);
  levelRef.current = level;

  const levelInfo = KEYBOARD_LEVELS.find((info) => info.level === level) ?? KEYBOARD_LEVELS[0];
  const item = deck[snap.index % Math.max(1, deck.length)];
  const accuracy = keyboardAccuracy(snap.correctStrokes, snap.totalStrokes);
  const typed = composerText(snap.composer);
  const composingText = typed.slice(snap.composer.committed.length);
  const nextStroke = item ? canonicalStrokes(item.korean)[snap.strokeIndex] : undefined;
  const nextKey = nextStroke && isJamo(nextStroke) ? keyForJamo(nextStroke) : undefined;

  const finish = useCallback(() => {
    const final = snapRef.current;
    const finalLevel = levelRef.current;
    setPhase('done');
    if (final.score > loadBest(finalLevel)) {
      setBest(final.score);
      setNewBest(true);
      saveBest(finalLevel, final.score);
    }
    if (!awarded.current) {
      awarded.current = true;
      recordPracticeXp(
        keyboardXp(finalLevel, final.completed, keyboardAccuracy(final.correctStrokes, final.totalStrokes)),
      );
      const answered = final.completed + final.skipped;
      if (answered > 0) {
        recordSkills(
          Array.from({ length: answered }, (_, i) => ({ type: 'typing', correct: i < final.completed })),
        );
      }
    }
  }, [recordPracticeXp, recordSkills]);

  // Countdown from the moment the round starts.
  useEffect(() => {
    if (phase !== 'playing') return;
    const total = (KEYBOARD_LEVELS.find((info) => info.level === levelRef.current) ?? KEYBOARD_LEVELS[0]).seconds;
    const startedAt = Date.now();
    const id = window.setInterval(() => {
      const left = total - Math.floor((Date.now() - startedAt) / 1000);
      setSecondsLeft(Math.max(0, left));
      if (left <= 0) {
        window.clearInterval(id);
        finish();
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [phase, seed, finish]);

  const start = (chosen: KeyboardLevel) => {
    setLevel(chosen);
    setSeed(randomSeed());
    setSnap(emptySnapshot);
    setSecondsLeft(KEYBOARD_LEVELS.find((info) => info.level === chosen)?.seconds ?? 60);
    setShiftOn(false);
    setBest(loadBest(chosen));
    setNewBest(false);
    awarded.current = false;
    setPhase('playing');
  };

  const stroke = useCallback(
    (char: string) => {
      setSnap((current) => {
        const currentItem = deck[current.index % Math.max(1, deck.length)];
        if (!currentItem) return current;
        // A physical Korean IME may deliver a whole syllable at once:
        // feed its canonical strokes one by one.
        const strokes = char.length === 1 && !isJamo(char) && char >= '가' && char <= '힣'
          ? canonicalStrokes(char)
          : [char];
        return strokes.reduce((acc, one) => {
          const accItem = deck[acc.index % Math.max(1, deck.length)] ?? currentItem;
          return applyStroke(acc, one, accItem, levelRef.current);
        }, current);
      });
    },
    [deck],
  );

  const doBackspace = useCallback(() => {
    setSnap((current) => ({
      ...current,
      composer: backspace(current.composer),
      strokeIndex: Math.max(0, current.strokeIndex - 1),
    }));
  }, []);

  const skip = useCallback(() => {
    setSnap((current) => ({
      ...current,
      index: current.index + 1,
      composer: emptyComposer,
      strokeIndex: 0,
      mistakes: 0,
      skipped: current.skipped + 1,
    }));
  }, []);

  // Physical keyboard: Latin keys map through the 2-set layout, jamo from a
  // Korean IME pass straight through. Ctrl/Cmd combos (Ctrl+K palette)
  // are left alone.
  useEffect(() => {
    if (phase !== 'playing') return;
    const onDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === 'Backspace') {
        event.preventDefault();
        doBackspace();
      } else if (event.key === 'Enter') {
        event.preventDefault();
        skip();
      } else if (event.key === ' ' || event.key === '.' || event.key === '?' || event.key === '!') {
        event.preventDefault();
        stroke(event.key);
      } else if (event.key.length === 1) {
        const jamo = jamoForLatinKey(event.key) ?? (isJamo(event.key) || (event.key >= '가' && event.key <= '힣') ? event.key : undefined);
        if (jamo) {
          event.preventDefault();
          stroke(jamo);
        }
      }
    };
    window.addEventListener('keydown', onDown);
    return () => window.removeEventListener('keydown', onDown);
  }, [phase, stroke, doBackspace, skip]);

  const tapKey = (latin: string, baseJamo: string) => {
    const shifted = SHIFT_JAMO[latin];
    stroke(shiftOn && shifted ? shifted : baseJamo);
    if (shiftOn) setShiftOn(false);
  };

  const blur = (event: React.MouseEvent<HTMLButtonElement>) => event.currentTarget.blur();

  const hintLabel = !nextStroke
    ? ''
    : nextStroke === ' '
      ? t('Space')
      : nextStroke === '.'
        ? '.'
        : `${nextStroke}${nextKey ? ` (${nextKey.shift ? 'Shift+' : ''}${nextKey.key})` : ''}`;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <Link to="/practice" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8f897d] transition hover:text-accent">
          <ArrowLeft size={13} /> {t('Practice Lab')}
        </Link>
        <p className="eyebrow mt-3 flex items-center gap-2">
          <Keyboard size={12} /> {t('두벌식 · 2-set keyboard game')}
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-ivory">{t('Korean keyboard practice')}</h1>
        <p className="mt-1 text-sm text-[#a9a295]">
          {t('Tap the on-screen keys — or use your real keyboard — and watch jamo compose into syllables, just like a Korean keyboard.')}
        </p>
      </div>

      {phase === 'ready' && (
        <div className="space-y-3">
          {KEYBOARD_LEVELS.map((info) => (
            <button
              key={info.level}
              type="button"
              onClick={() => setLevel(info.level)}
              aria-pressed={level === info.level}
              className={`w-full rounded-2xl border p-4 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                level === info.level
                  ? 'border-accent/50 bg-accent/[.08]'
                  : 'border-white/[.07] bg-white/[.02] hover:border-accent/25'
              }`}
            >
              <span className="flex items-center justify-between gap-3">
                <span className="text-[15px] font-semibold text-ivory">{t(info.title)}</span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#8f897d]">
                  <Timer size={13} /> {info.seconds}s
                  {loadBest(info.level) > 0 && <> · {t('Best score: {score}', { score: loadBest(info.level) })}</>}
                </span>
              </span>
              <span className="mt-1 block text-sm text-[#a9a295]">{t(info.desc)}</span>
            </button>
          ))}
          <Card className="space-y-4 text-center">
            <p className="text-sm text-[#a9a295]">
              {t('Finish as many as you can before the timer ends. Shift gives ㅃ ㅉ ㄸ ㄲ ㅆ and ㅒ ㅖ. Correct keystrokes build your accuracy — and your XP.')}
            </p>
            <Button onClick={() => start(level)} className="w-full sm:w-auto">
              <Keyboard size={16} /> {t('Start round')}
            </Button>
          </Card>
        </div>
      )}

      {phase === 'playing' && item && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm font-bold">
            <span className={`inline-flex items-center gap-1.5 tabular-nums ${secondsLeft <= 10 ? 'text-red-300' : 'text-ivory'}`}>
              <Timer size={16} /> {secondsLeft}s
            </span>
            <span className="text-[#a9a295]">
              {t('Completed')}: {snap.completed}
            </span>
            <span className="text-[#a9a295]">
              {t('Accuracy')}: {accuracy}%
            </span>
            <span className="text-accent">
              {t('Score')}: {snap.score}
            </span>
          </div>
          <ProgressBar value={(secondsLeft / levelInfo.seconds) * 100} />

          <Card className="space-y-4 text-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.18em] text-[#8f897d]">{t('Type this')}</p>
              <p className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl" lang="ko" aria-label={item.korean}>
                {[...item.korean].map((char, i) => (
                  <span
                    key={i}
                    className={
                      i < typed.length
                        ? typed[i] === char
                          ? 'text-jade'
                          : 'text-red-300'
                        : i === typed.length
                          ? 'text-ivory underline decoration-accent decoration-2 underline-offset-8'
                          : 'text-ivory/60'
                    }
                  >
                    {char === ' ' ? ' ' : char}
                  </span>
                ))}
              </p>
              <p className="mt-3 text-sm text-[#a9a295]">
                {item.bangla}
                {item.romanization && !bn ? <span className="text-[#8f897d]"> · {item.romanization}</span> : null}
              </p>
              <button
                type="button"
                onClick={(event) => {
                  blur(event);
                  speak(item.korean);
                }}
                className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[.04] px-4 py-2 text-xs font-bold text-ivory transition hover:border-accent/40"
                aria-label={t('Listen')}
              >
                <Volume2 size={14} /> {t('Listen')}
              </button>
            </div>

            <div
              className="flex min-h-16 items-center justify-center rounded-2xl border border-white/[.08] bg-black/25 px-4 py-3"
              aria-live="polite"
              aria-label={t('Your typing')}
            >
              {typed ? (
                <p className="text-3xl font-bold text-ivory" lang="ko">
                  {snap.composer.committed}
                  <span className="text-accent underline decoration-accent/60 decoration-2 underline-offset-6">{composingText}</span>
                </p>
              ) : (
                <p className="text-sm text-[#8f897d]">{t('Tap the keys below…')}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={(event) => {
                  blur(event);
                  setHintOn((value) => !value);
                }}
                aria-pressed={hintOn}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition ${
                  hintOn ? 'border-accent/50 bg-accent/[.12] text-accent' : 'border-white/10 bg-white/[.03] text-[#a9a295]'
                }`}
              >
                <Lightbulb size={14} /> {t('Next-key hint')}
                {hintOn && hintLabel ? <span lang="ko">· {hintLabel}</span> : null}
              </button>
              <button
                type="button"
                onClick={(event) => {
                  blur(event);
                  skip();
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[.03] px-3.5 py-2 text-xs font-bold text-[#a9a295] transition hover:border-accent/40 hover:text-ivory"
              >
                <SkipForward size={14} /> {t('Skip')}
              </button>
              <button
                type="button"
                onClick={(event) => {
                  blur(event);
                  finish();
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[.03] px-3.5 py-2 text-xs font-bold text-[#a9a295] transition hover:border-red-300/40 hover:text-red-200"
              >
                {t('End round')}
              </button>
            </div>
          </Card>

          <div className="space-y-1.5" aria-label={t('Korean two-set virtual keyboard')}>
            {KEYBOARD_ROWS.map((row, rowIndex) => (
              <div
                key={rowIndex}
                className={`flex gap-1.5 ${rowIndex === 1 ? 'px-[4%]' : rowIndex === 2 ? 'px-[12%]' : ''}`}
              >
                {row.map((key) => {
                  const shifted = SHIFT_JAMO[key.key];
                  const shown = shiftOn && shifted ? shifted : key.jamo;
                  const hinted = hintOn && nextKey?.key === key.key;
                  return (
                    <button
                      key={key.key}
                      type="button"
                      onClick={(event) => {
                        blur(event);
                        tapKey(key.key, key.jamo);
                      }}
                      aria-label={`${key.key} ${key.jamo}${shifted ? `, Shift ${shifted}` : ''}`}
                      className={`relative flex h-12 min-w-0 flex-1 touch-manipulation flex-col items-center justify-center rounded-xl border transition active:scale-95 sm:h-14 ${
                        hinted
                          ? 'border-accent bg-accent/[.18] text-ivory ring-2 ring-accent/70'
                          : 'border-white/[.09] bg-white/[.035] text-ivory hover:border-accent/35 hover:bg-accent/[.07]'
                      }`}
                    >
                      <span className="absolute left-1 top-0.5 text-[9px] font-bold uppercase text-[#8f897d]">{key.key}</span>
                      {shifted && !shiftOn && (
                        <span className="korean absolute right-1 top-0.5 text-[9px] text-[#8f897d]" lang="ko">{shifted}</span>
                      )}
                      <span className="korean text-lg font-bold leading-none sm:text-xl" lang="ko">{shown}</span>
                    </button>
                  );
                })}
              </div>
            ))}
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={(event) => {
                  blur(event);
                  setShiftOn((value) => !value);
                }}
                aria-pressed={shiftOn}
                aria-label={t('Shift')}
                className={`flex h-12 touch-manipulation items-center justify-center gap-1 rounded-xl border px-3 text-xs font-bold transition active:scale-95 sm:h-14 ${
                  shiftOn || (hintOn && nextKey?.shift)
                    ? 'border-accent bg-accent/[.18] text-accent ring-2 ring-accent/70'
                    : 'border-white/[.09] bg-white/[.035] text-[#a9a295] hover:border-accent/35'
                }`}
              >
                <ArrowBigUp size={16} /> {t('Shift')}
              </button>
              <button
                type="button"
                onClick={(event) => {
                  blur(event);
                  stroke(' ');
                }}
                aria-label={t('Space')}
                className={`h-12 min-w-0 flex-1 touch-manipulation rounded-xl border text-xs font-bold transition active:scale-[.98] sm:h-14 ${
                  hintOn && nextStroke === ' '
                    ? 'border-accent bg-accent/[.18] text-accent ring-2 ring-accent/70'
                    : 'border-white/[.09] bg-white/[.035] text-[#a9a295] hover:border-accent/35'
                }`}
              >
                {t('Space')}
              </button>
              <button
                type="button"
                onClick={(event) => {
                  blur(event);
                  stroke('.');
                }}
                aria-label="."
                className={`flex h-12 w-12 touch-manipulation items-center justify-center rounded-xl border text-lg font-bold transition active:scale-95 sm:h-14 ${
                  hintOn && nextStroke === '.'
                    ? 'border-accent bg-accent/[.18] text-accent ring-2 ring-accent/70'
                    : 'border-white/[.09] bg-white/[.035] text-ivory hover:border-accent/35'
                }`}
              >
                .
              </button>
              <button
                type="button"
                onClick={(event) => {
                  blur(event);
                  doBackspace();
                }}
                aria-label={t('Backspace')}
                className="flex h-12 touch-manipulation items-center justify-center rounded-xl border border-white/[.09] bg-white/[.035] px-3.5 text-[#a9a295] transition hover:border-red-300/40 hover:text-red-200 active:scale-95 sm:h-14"
              >
                <Delete size={18} />
              </button>
            </div>
            <p className="pt-1 text-center text-xs text-[#8f897d]">
              {t('Real keyboard works too: q = ㅂ, k = ㅏ, Shift+q = ㅃ. Enter skips.')}
            </p>
          </div>
        </>
      )}

      {phase === 'done' && (
        <Card className="space-y-5 text-center">
          <Trophy className="mx-auto text-accent" size={40} aria-hidden="true" />
          <div>
            <p className="text-4xl font-bold text-ivory">{snap.score}</p>
            <p className="mt-1 text-sm text-[#a9a295]">
              {newBest ? t('New best score!') : t('Best score: {score}', { score: best })}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-2xl border border-white/[.07] bg-white/[.02] p-3">
              <p className="text-xl font-bold text-ivory">{snap.completed}</p>
              <p className="mt-0.5 text-[11px] uppercase tracking-wide text-[#8f897d]">{t('Completed')}</p>
            </div>
            <div className="rounded-2xl border border-white/[.07] bg-white/[.02] p-3">
              <p className="text-xl font-bold text-ivory">{accuracy}%</p>
              <p className="mt-0.5 text-[11px] uppercase tracking-wide text-[#8f897d]">{t('Accuracy')}</p>
            </div>
            <div className="rounded-2xl border border-white/[.07] bg-white/[.02] p-3">
              <p className="text-xl font-bold text-ivory">{snap.correctStrokes}/{snap.totalStrokes}</p>
              <p className="mt-0.5 text-[11px] uppercase tracking-wide text-[#8f897d]">{t('Keystrokes')}</p>
            </div>
          </div>
          <p className="text-sm font-semibold text-jade">+{keyboardXp(level, snap.completed, accuracy)} XP</p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button onClick={() => start(level)}>
              <RotateCcw size={16} /> {t('Play another round')}
            </Button>
            <Button variant="secondary" onClick={() => setPhase('ready')}>
              {t('Change level')}
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
