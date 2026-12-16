import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, Flame, RotateCcw, Timer, Trophy, Volume2, X, Zap } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';
import { useProgress } from '../contexts/ProgressContext';
import { useKoreanAudio } from '../hooks/useKoreanAudio';
import { Button, Card, ProgressBar } from '../components/ui';
import { LESSONS } from '../data/lessons';
import {
  SPEED_ROUND_SECONDS,
  answerSpeed,
  emptySpeedState,
  randomSeed,
  speedAccuracy,
  speedQuestions,
  speedXp,
  type SpeedState,
} from '../lib/games';

const BEST_KEY = 'hangul60:speed-best';

function loadBest(): number {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

type Phase = 'ready' | 'playing' | 'done';

export default function SpeedRoundPage() {
  const { t, settings } = useSettings();
  const { recordPracticeXp, recordSkills } = useProgress();
  const { speak } = useKoreanAudio();
  const bn = settings.language === 'bn';

  const [phase, setPhase] = useState<Phase>('ready');
  const [seed, setSeed] = useState(randomSeed);
  const questions = useMemo(() => speedQuestions(LESSONS, seed), [seed]);
  const [index, setIndex] = useState(0);
  const [state, setState] = useState<SpeedState>(emptySpeedState);
  const [picked, setPicked] = useState<number | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(SPEED_ROUND_SECONDS);
  const [best, setBest] = useState(loadBest);
  const [newBest, setNewBest] = useState(false);
  const awarded = useRef(false);
  const advanceTimer = useRef<number | null>(null);

  const question = questions[index % Math.max(1, questions.length)];

  const finish = useCallback(
    (final: SpeedState) => {
      setPhase('done');
      if (final.score > loadBest()) {
        setBest(final.score);
        setNewBest(true);
        try {
          localStorage.setItem(BEST_KEY, String(final.score));
        } catch {
          // Storage blocked: best score just will not persist.
        }
      }
      if (!awarded.current) {
        awarded.current = true;
        recordPracticeXp(speedXp(final));
        recordSkills(
          Array.from({ length: final.answered }, (_, i) => ({
            type: 'vocabulary',
            correct: i < final.correct,
          })),
        );
      }
    },
    [recordPracticeXp, recordSkills],
  );

  // Countdown. The round ends the moment the clock hits zero, even
  // mid-feedback, exactly like a Duolingo timed challenge.
  useEffect(() => {
    if (phase !== 'playing') return;
    const startedAt = Date.now();
    const id = window.setInterval(() => {
      const left = SPEED_ROUND_SECONDS - Math.floor((Date.now() - startedAt) / 1000);
      setSecondsLeft(Math.max(0, left));
      if (left <= 0) {
        window.clearInterval(id);
        setState((current) => {
          finish(current);
          return current;
        });
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [phase, seed, finish]);

  useEffect(
    () => () => {
      if (advanceTimer.current) window.clearTimeout(advanceTimer.current);
    },
    [],
  );

  const start = () => {
    setSeed(randomSeed());
    setIndex(0);
    setState(emptySpeedState);
    setPicked(null);
    setSecondsLeft(SPEED_ROUND_SECONDS);
    setNewBest(false);
    awarded.current = false;
    setPhase('playing');
  };

  const choose = (choiceIndex: number) => {
    if (phase !== 'playing' || picked !== null || !question) return;
    const correct = choiceIndex === question.correctIndex;
    setPicked(choiceIndex);
    setState((current) => answerSpeed(current, correct));
    advanceTimer.current = window.setTimeout(() => {
      setPicked(null);
      setIndex((i) => i + 1);
    }, correct ? 350 : 900);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <Link to="/practice" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8f897d] transition hover:text-accent">
          <ArrowLeft size={13} /> {t('Practice Lab')}
        </Link>
        <p className="eyebrow mt-3 flex items-center gap-2">
          <Zap size={12} /> {t('60-second game')}
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-ivory">{t('Flashcard Speed Round')}</h1>
        <p className="mt-1 text-sm text-[#a9a295]">
          {t('How many Korean words can you match in 60 seconds? Combos earn bonus points.')}
        </p>
      </div>

      {phase === 'ready' && (
        <Card className="space-y-4 text-center">
          <Trophy className="mx-auto text-accent" size={36} aria-hidden="true" />
          <p className="text-sm text-[#a9a295]">
            {best > 0
              ? t('Your best score is {score}. Beat it!', { score: best })
              : t('Pick the right meaning as fast as you can. Wrong answers break your combo.')}
          </p>
          <Button onClick={start} className="w-full sm:w-auto">
            <Zap size={16} /> {t('Start round')}
          </Button>
        </Card>
      )}

      {phase === 'playing' && question && (
        <>
          <div className="flex items-center justify-between gap-3 text-sm font-bold">
            <span className={`inline-flex items-center gap-1.5 ${secondsLeft <= 10 ? 'text-red-300' : 'text-ivory'}`}>
              <Timer size={16} /> {secondsLeft}s
            </span>
            <span className="inline-flex items-center gap-1.5 text-orange-200">
              <Flame size={16} /> {t('Combo')} ×{state.combo}
            </span>
            <span className="text-accent">{t('Score')}: {state.score}</span>
          </div>
          <ProgressBar value={(secondsLeft / SPEED_ROUND_SECONDS) * 100} />

          <Card className="space-y-5 text-center">
            <div>
              <p className="text-5xl font-bold tracking-tight text-ivory" lang="ko">
                {question.vocab.korean}
              </p>
              <p className="mt-2 text-sm text-[#8f897d]">{question.vocab.romanization}</p>
              <button
                type="button"
                onClick={() => speak(question.vocab.korean)}
                className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[.04] px-4 py-2 text-xs font-bold text-ivory transition hover:border-accent/40"
                aria-label={t('Listen')}
              >
                <Volume2 size={14} /> {t('Listen')}
              </button>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {question.choices.map((choice, i) => {
                const isCorrect = i === question.correctIndex;
                const isPicked = i === picked;
                const tone =
                  picked === null
                    ? 'border-white/[.08] bg-white/[.02] hover:border-accent/40 hover:bg-accent/[.06]'
                    : isCorrect
                      ? 'border-jade/60 bg-jade/[.14] text-[#b3d7c9]'
                      : isPicked
                        ? 'border-red-400/60 bg-red-400/[.12] text-red-200'
                        : 'border-white/[.06] bg-white/[.01] opacity-50';
                return (
                  <button
                    key={choice.korean}
                    type="button"
                    onClick={() => choose(i)}
                    disabled={picked !== null}
                    className={`flex min-h-14 items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-left text-[15px] font-semibold text-ivory transition active:scale-[0.98] ${tone}`}
                  >
                    <span>{bn ? choice.bangla : choice.english}</span>
                    {picked !== null && isCorrect && <Check size={17} aria-hidden="true" />}
                    {picked !== null && isPicked && !isCorrect && <X size={17} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
            {picked !== null && picked !== question.correctIndex && (
              <p className="text-sm font-semibold text-red-200" role="status">
                {t('It means “{meaning}”.', {
                  meaning: bn ? question.vocab.bangla : question.vocab.english,
                })}
              </p>
            )}
          </Card>
        </>
      )}

      {phase === 'done' && (
        <Card className="space-y-5 text-center">
          <Trophy className="mx-auto text-accent" size={40} aria-hidden="true" />
          <div>
            <p className="text-4xl font-bold text-ivory">{state.score}</p>
            <p className="mt-1 text-sm text-[#a9a295]">
              {newBest ? t('New best score!') : t('Best score: {score}', { score: best })}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-2xl border border-white/[.07] bg-white/[.02] p-3">
              <p className="text-xl font-bold text-ivory">{state.correct}/{state.answered}</p>
              <p className="mt-0.5 text-[11px] uppercase tracking-wide text-[#8f897d]">{t('Correct')}</p>
            </div>
            <div className="rounded-2xl border border-white/[.07] bg-white/[.02] p-3">
              <p className="text-xl font-bold text-ivory">{speedAccuracy(state)}%</p>
              <p className="mt-0.5 text-[11px] uppercase tracking-wide text-[#8f897d]">{t('Accuracy')}</p>
            </div>
            <div className="rounded-2xl border border-white/[.07] bg-white/[.02] p-3">
              <p className="text-xl font-bold text-ivory">×{state.bestCombo}</p>
              <p className="mt-0.5 text-[11px] uppercase tracking-wide text-[#8f897d]">{t('Best combo')}</p>
            </div>
          </div>
          <p className="text-sm font-semibold text-jade">+{speedXp(state)} XP</p>
          <Button onClick={start} className="w-full sm:w-auto">
            <RotateCcw size={16} /> {t('Play again')}
          </Button>
        </Card>
      )}
    </div>
  );
}
