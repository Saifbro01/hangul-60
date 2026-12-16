import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Blocks, Check, Flame, RotateCcw, Trophy, Volume2, X } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';
import { useProgress } from '../contexts/ProgressContext';
import { useKoreanAudio } from '../hooks/useKoreanAudio';
import { Button, Card, ProgressBar } from '../components/ui';
import { LESSONS } from '../data/lessons';
import { SURVIVAL_SCENARIOS } from '../data/survival';
import { completedDays } from '../utils/progressState';
import {
  BUILDER_ROUNDS,
  answerBuilder,
  builderAccuracy,
  builderQuestions,
  builderXp,
  checkDictation,
  dictationPool,
  emptyBuilderState,
  randomSeed,
  type BuilderState,
} from '../lib/games';

type Phase = 'playing' | 'checked' | 'done';

export default function SentenceBuilderPage() {
  const { t, settings } = useSettings();
  const { state, recordPracticeXp, recordSkills } = useProgress();
  const { speak } = useKoreanAudio();
  const bn = settings.language === 'bn';

  const maxDay = useMemo(() => Math.max(0, ...completedDays(state)), [state]);
  const pool = useMemo(() => dictationPool(LESSONS, SURVIVAL_SCENARIOS), []);
  const [seed, setSeed] = useState(randomSeed);
  const questions = useMemo(
    () => builderQuestions(pool, seed, BUILDER_ROUNDS, maxDay),
    [pool, seed, maxDay],
  );

  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('playing');
  const [pickedTiles, setPickedTiles] = useState<number[]>([]);
  const [round, setRound] = useState<BuilderState>(emptyBuilderState);
  const [lastCorrect, setLastCorrect] = useState(false);
  const awarded = useRef(false);

  const question = questions[index];
  const answer = pickedTiles.map((i) => question?.tiles[i] ?? '').join(' ');
  const prompt = question
    ? bn && question.sentence.bangla
      ? question.sentence.bangla
      : question.sentence.english
    : '';
  const grammarNote = question
    ? bn && question.sentence.grammarBn
      ? question.sentence.grammarBn
      : question.sentence.grammarEn
    : undefined;

  const restart = () => {
    setSeed(randomSeed());
    setIndex(0);
    setPhase('playing');
    setPickedTiles([]);
    setRound(emptyBuilderState);
    awarded.current = false;
  };

  const check = () => {
    if (!question || phase !== 'playing' || !answer.trim()) return;
    const result = checkDictation(answer, question.sentence.korean);
    setLastCorrect(result.correct);
    setRound((r) => answerBuilder(r, result.correct));
    setPhase('checked');
    if (result.correct) speak(question.sentence.korean);
  };

  const next = () => {
    if (index + 1 >= questions.length) {
      setPhase('done');
      if (!awarded.current) {
        awarded.current = true;
        recordPracticeXp(builderXp(round.correct));
        recordSkills(
          Array.from({ length: questions.length }, (_, i) => ({
            type: 'grammar',
            correct: i < round.correct,
          })),
        );
      }
      return;
    }
    setIndex((i) => i + 1);
    setPickedTiles([]);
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
          <Blocks size={12} /> {t('Build the sentence')}
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-ivory">{t('Sentence Builder')}</h1>
        <p className="mt-1 text-sm text-[#a9a295]">
          {t('Read the meaning and tap the Korean words in order.')}
        </p>
      </div>

      {phase !== 'done' && question && (
        <>
          <div className="flex items-center justify-between text-sm font-bold text-ivory">
            <span>{t('Sentence {current} of {total}', { current: index + 1, total: questions.length })}</span>
            <span className="flex items-center gap-3">
              {round.combo > 1 && (
                <span className="inline-flex items-center gap-1 text-orange-300">
                  <Flame size={15} /> {round.combo}
                </span>
              )}
              <span className="text-accent">{t('Score')}: {round.score}</span>
            </span>
          </div>
          <ProgressBar value={(index / questions.length) * 100} />

          <Card className="space-y-5">
            <p className="text-center text-xl font-semibold leading-relaxed text-ivory">{prompt}</p>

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
                  className="rounded-xl border border-accent/40 bg-accent/[.12] px-4 py-3 text-lg font-semibold text-ivory transition active:scale-95"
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
                    className="rounded-xl border border-white/[.1] bg-white/[.03] px-4 py-3 text-lg font-semibold text-ivory transition hover:border-accent/40 active:scale-95 disabled:opacity-40"
                    lang="ko"
                  >
                    {tile}
                  </button>
                ),
              )}
            </div>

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
                  {lastCorrect ? t('Correct! Great building.') : t('Not quite — here is the sentence.')}
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <p className="text-xl font-semibold text-ivory" lang="ko">{question.sentence.korean}</p>
                  <button
                    type="button"
                    onClick={() => speak(question.sentence.korean)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[.03] px-3 py-1.5 text-xs font-bold text-[#a9a295] transition hover:border-accent/40 hover:text-accent"
                  >
                    <Volume2 size={14} /> {t('Listen')}
                  </button>
                </div>
                {(grammarNote || question.sentence.lessonDay > 0) && (
                  <p className="text-sm text-[#a9a295]">
                    {grammarNote}
                    {grammarNote && question.sentence.lessonDay > 0 ? ' · ' : ''}
                    {question.sentence.lessonDay > 0
                      ? t('From Day {day}', { day: question.sentence.lessonDay })
                      : ''}
                  </p>
                )}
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
            <p className="text-4xl font-bold text-ivory">{round.score}</p>
            <p className="mt-1 text-sm text-[#a9a295]">
              {round.correct}/{questions.length} · {builderAccuracy(round)}% · {t('Best combo')}: {round.bestCombo}
            </p>
            <p className="mt-1 text-sm text-[#a9a295]">
              {round.correct === questions.length
                ? t('Perfect builder!')
                : round.correct >= questions.length / 2
                  ? t('Great building!')
                  : t('Keep practising — word order gets easier every round.')}
            </p>
          </div>
          <p className="text-sm font-semibold text-jade">+{builderXp(round.correct)} XP</p>
          <Button onClick={restart} className="w-full sm:w-auto">
            <RotateCcw size={16} /> {t('Play again')}
          </Button>
        </Card>
      )}
    </div>
  );
}
