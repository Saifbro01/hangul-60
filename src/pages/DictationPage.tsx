import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Ear, Keyboard, LayoutGrid, RotateCcw, Trophy, Turtle, Volume2, X } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';
import { useProgress } from '../contexts/ProgressContext';
import { useKoreanAudio } from '../hooks/useKoreanAudio';
import { Button, Card, ProgressBar } from '../components/ui';
import { LESSONS } from '../data/lessons';
import { SURVIVAL_SCENARIOS } from '../data/survival';
import { completedDays } from '../utils/progressState';
import {
  DICTATION_ROUNDS,
  checkDictation,
  dictationPool,
  dictationQuestions,
  dictationXp,
  randomSeed,
} from '../lib/games';

type Mode = 'tiles' | 'typing';
type Phase = 'playing' | 'checked' | 'done';

export default function DictationPage() {
  const { t, settings } = useSettings();
  const { state, recordPracticeXp, recordSkills } = useProgress();
  const { speak, mode: audioMode, setMode: setAudioMode } = useKoreanAudio();
  const bn = settings.language === 'bn';

  const maxDay = useMemo(() => Math.max(0, ...completedDays(state)), [state]);
  const pool = useMemo(() => dictationPool(LESSONS, SURVIVAL_SCENARIOS), []);
  const [seed, setSeed] = useState(randomSeed);
  const questions = useMemo(
    () => dictationQuestions(pool, seed, DICTATION_ROUNDS, maxDay),
    [pool, seed, maxDay],
  );

  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('playing');
  const [mode, setMode] = useState<Mode>('tiles');
  const [pickedTiles, setPickedTiles] = useState<number[]>([]);
  const [typed, setTyped] = useState('');
  const [score, setScore] = useState(0);
  const [lastCorrect, setLastCorrect] = useState(false);
  const awarded = useRef(false);
  const playedFor = useRef(-1);

  const question = questions[index];
  const answer = mode === 'tiles'
    ? pickedTiles.map((i) => question?.tiles[i] ?? '').join(' ')
    : typed;

  // Play each new sentence once automatically, Duolingo-style.
  useEffect(() => {
    if (phase === 'playing' && question && playedFor.current !== index) {
      playedFor.current = index;
      const id = window.setTimeout(() => speak(question.sentence.korean), 350);
      return () => window.clearTimeout(id);
    }
  }, [index, phase, question, speak]);

  const play = (slow: boolean) => {
    if (!question) return;
    setAudioMode(slow ? 'slow' : 'normal');
    // speak() reads the mode from the hook, so give it a tick to apply.
    window.setTimeout(() => speak(question.sentence.korean), 30);
  };

  const restart = () => {
    setSeed(randomSeed());
    setIndex(0);
    setPhase('playing');
    setPickedTiles([]);
    setTyped('');
    setScore(0);
    awarded.current = false;
    playedFor.current = -1;
  };

  const check = () => {
    if (!question || phase !== 'playing' || !answer.trim()) return;
    const result = checkDictation(answer, question.sentence.korean);
    setLastCorrect(result.correct);
    if (result.correct) setScore((s) => s + 1);
    setPhase('checked');
  };

  const next = () => {
    if (index + 1 >= questions.length) {
      setPhase('done');
      if (!awarded.current) {
        awarded.current = true;
        recordPracticeXp(dictationXp(score), 'dictation');
        recordSkills(
          Array.from({ length: questions.length }, (_, i) => ({
            type: 'listening',
            correct: i < score,
          })),
        );
      }
      return;
    }
    setIndex((i) => i + 1);
    setPickedTiles([]);
    setTyped('');
    setPhase('playing');
  };

  if (!question && phase !== 'done') {
    return (
      <div className="mx-auto max-w-2xl">
        <Card className="text-center text-sm text-[#a9a295]">{t('No sentences available yet.')}</Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div>
        <Link to="/practice" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8f897d] transition hover:text-accent">
          <ArrowLeft size={13} /> {t('Practice Lab')}
        </Link>
        <p className="eyebrow mt-3 flex items-center gap-2">
          <Ear size={12} /> {t('Listen and write')}
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-ivory">{t('Listening Dictation')}</h1>
        <p className="mt-1 text-sm text-[#a9a295]">
          {t('Listen to the Korean sentence and build or type what you hear.')}
        </p>
      </div>

      {phase !== 'done' && question && (
        <>
          <div className="flex items-center justify-between text-sm font-bold text-ivory">
            <span>{t('Sentence {current} of {total}', { current: index + 1, total: questions.length })}</span>
            <span className="text-accent">{t('Score')}: {score}</span>
          </div>
          <ProgressBar value={(index / questions.length) * 100} />

          <Card className="space-y-5">
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <Button onClick={() => play(false)}>
                <Volume2 size={17} /> {t('Play')}
              </Button>
              <Button variant="secondary" onClick={() => play(true)}>
                <Turtle size={17} /> {t('Slow')}
              </Button>
              <span className="text-[11px] uppercase tracking-wide text-[#8f897d]">
                {audioMode === 'slow' ? t('Slow speed') : t('Normal speed')}
              </span>
            </div>

            <div className="flex justify-center gap-2" role="group" aria-label={t('Answer mode')}>
              <button
                type="button"
                onClick={() => setMode('tiles')}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold transition ${mode === 'tiles' ? 'border-accent/50 bg-accent/[.12] text-accent' : 'border-white/10 bg-white/[.03] text-[#a9a295]'}`}
              >
                <LayoutGrid size={14} /> {t('Word tiles')}
              </button>
              <button
                type="button"
                onClick={() => setMode('typing')}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold transition ${mode === 'typing' ? 'border-accent/50 bg-accent/[.12] text-accent' : 'border-white/10 bg-white/[.03] text-[#a9a295]'}`}
              >
                <Keyboard size={14} /> {t('Type it')}
              </button>
            </div>

            {mode === 'tiles' ? (
              <>
                <div
                  className="flex min-h-16 flex-wrap items-center justify-center gap-2 rounded-2xl border border-dashed border-white/[.14] bg-white/[.02] p-3"
                  aria-live="polite"
                >
                  {pickedTiles.length === 0 && (
                    <span className="text-sm text-[#8f897d]">{t('Tap the words in order')}</span>
                  )}
                  {pickedTiles.map((tileIndex, position) => (
                    <button
                      key={`${tileIndex}-${position}`}
                      type="button"
                      disabled={phase !== 'playing'}
                      onClick={() => setPickedTiles((p) => p.filter((_, i) => i !== position))}
                      className="rounded-xl border border-accent/40 bg-accent/[.12] px-3.5 py-2.5 text-base font-semibold text-ivory transition active:scale-95"
                      lang="ko"
                    >
                      {question.tiles[tileIndex]}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  {question.tiles.map((tile, i) =>
                    pickedTiles.includes(i) ? null : (
                      <button
                        key={`${tile}-${i}`}
                        type="button"
                        disabled={phase !== 'playing'}
                        onClick={() => setPickedTiles((p) => [...p, i])}
                        className="rounded-xl border border-white/[.1] bg-white/[.03] px-3.5 py-2.5 text-base font-semibold text-ivory transition hover:border-accent/40 active:scale-95 disabled:opacity-40"
                        lang="ko"
                      >
                        {tile}
                      </button>
                    ),
                  )}
                </div>
              </>
            ) : (
              <input
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && phase === 'playing') check();
                }}
                disabled={phase !== 'playing'}
                placeholder={t('Type the Korean you hear…')}
                lang="ko"
                autoCapitalize="off"
                autoCorrect="off"
                className="w-full rounded-2xl border border-white/[.12] bg-white/[.03] px-4 py-3.5 text-center text-lg font-semibold text-ivory outline-none transition placeholder:text-sm placeholder:font-normal placeholder:text-[#8f897d] focus:border-accent/50"
              />
            )}

            {phase === 'playing' ? (
              <Button onClick={check} disabled={!answer.trim()} className="w-full">
                <Check size={16} /> {t('Check')}
              </Button>
            ) : (
              <div
                className={`space-y-3 rounded-2xl border p-4 ${lastCorrect ? 'border-jade/40 bg-jade/[.08]' : 'border-red-400/40 bg-red-400/[.07]'}`}
                role="status"
              >
                <p className={`flex items-center gap-2 font-bold ${lastCorrect ? 'text-[#b3d7c9]' : 'text-red-200'}`}>
                  {lastCorrect ? <Check size={18} /> : <X size={18} />}
                  {lastCorrect ? t('Correct! Well heard.') : t('Not quite — listen again.')}
                </p>
                <p className="text-xl font-semibold text-ivory" lang="ko">{question.sentence.korean}</p>
                <p className="text-sm text-[#a9a295]">
                  {bn && question.sentence.bangla ? question.sentence.bangla : question.sentence.english}
                </p>
                <Button onClick={next} className="w-full">
                  {index + 1 >= questions.length ? t('See result') : t('Next sentence')}
                  <ArrowRight size={16} />
                </Button>
              </div>
            )}
          </Card>
        </>
      )}

      {phase === 'done' && (
        <Card className="space-y-5 text-center">
          <Trophy className="mx-auto text-accent" size={40} aria-hidden="true" />
          <div>
            <p className="text-4xl font-bold text-ivory">
              {score}/{questions.length}
            </p>
            <p className="mt-1 text-sm text-[#a9a295]">
              {score === questions.length
                ? t('Perfect ears!')
                : score >= questions.length / 2
                  ? t('Great listening!')
                  : t('Keep practising — your ear gets sharper every round.')}
            </p>
          </div>
          <p className="text-sm font-semibold text-jade">+{dictationXp(score)} XP</p>
          <Button onClick={restart} className="w-full sm:w-auto">
            <RotateCcw size={16} /> {t('Play again')}
          </Button>
        </Card>
      )}
    </div>
  );
}
