import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, CheckCircle2, Lightbulb, XCircle } from 'lucide-react';
import { Button, Card, ProgressBar, Tag } from './ui';
import { KoreanPlayer } from './AudioControls';
import { useSettings } from '../contexts/SettingsContext';
import type { Language } from '../lib/i18n';
import type { Exercise, SessionResult } from '../engine/types';
import { normalizeKorean } from '../utils/speechFeedback';
import { hintForAnswer } from '../lib/firstWeek';

const TYPE_LABEL: Record<Exercise['type'], string> = {
  mcq: 'Multiple choice',
  matching: 'Vocabulary matching',
  translation: 'Translation',
  rearrange: 'Sentence order',
  'fill-blank': 'Fill in the blank',
  listening: 'Listening',
  typing: 'Typing',
};

function answerText(exercise: Exercise): string {
  switch (exercise.type) {
    case 'mcq':
    case 'translation':
    case 'fill-blank':
    case 'listening':
      return exercise.options[exercise.answer] ?? '';
    case 'typing':
      return exercise.answer;
    case 'rearrange':
      return exercise.answer;
    case 'matching':
      return exercise.pairs.map((pair) => `${pair.left} = ${pair.right}`).join(' · ');
    default:
      return '';
  }
}

export function ExercisePlayer({
  exercises,
  onComplete,
  completeLabel,
  gentleHints = false,
}: {
  exercises: Exercise[];
  onComplete: (result: SessionResult) => void;
  completeLabel?: string;
  /** Week 1: free first-letter hint on every question, no penalty. */
  gentleHints?: boolean;
}) {
  const [index, setIndex] = useState(0);
  const current = exercises[index];

  const [selected, setSelected] = useState<number | null>(null);
  const [input, setInput] = useState('');
  const [picked, setPicked] = useState<number[]>([]);
  const [pool, setPool] = useState<number[]>([]);
  const [matchingLeft, setMatchingLeft] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [matchingMistakes, setMatchingMistakes] = useState(0);
  const [matchingMessage, setMatchingMessage] = useState('');
  const [checked, setChecked] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [hintShown, setHintShown] = useState(false);

  const [results, setResults] = useState<SessionResult['results']>([]);
  const [score, setScore] = useState(0);
  const [wrong, setWrong] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const { settings, t } = useSettings();
  const language = settings.language as Language;

  const rightPairs = useMemo(
    () => (current?.type === 'matching' ? [...current.pairs].reverse() : []),
    [current],
  );

  useEffect(() => {
    setSelected(null);
    setInput('');
    setPicked([]);
    setPool(current?.type === 'rearrange' ? current.tokens.map((_, tokenIndex) => tokenIndex) : []);
    setMatchingLeft(null);
    setMatched([]);
    setMatchingMistakes(0);
    setMatchingMessage('');
    setChecked(false);
    setCorrect(false);
    setHintShown(false);
  }, [index, current?.id]);

  useEffect(() => {
    if (current?.type === 'typing' && !checked) inputRef.current?.focus();
  }, [current?.id, current?.type, checked]);

  if (!current) {
    return (
      <Card>
        <p className="text-sm text-slate-400">{t('No exercises are available for this lesson yet.')}</p>
      </Card>
    );
  }

  const total = exercises.length;
  const progress = ((index + (checked ? 1 : 0)) / total) * 100;

  const finish = (isCorrect: boolean) => {
    setChecked(true);
    setCorrect(isCorrect);
    setResults((previous) => [
      ...previous,
      { exerciseId: current.id, type: current.type, correct: isCorrect, wordKorean: current.wordKorean },
    ]);
    if (isCorrect) {
      setScore((value) => value + 1);
    } else if (current.wordKorean) {
      setWrong((previous) => (previous.includes(current.wordKorean as string) ? previous : [...previous, current.wordKorean as string]));
    }
  };

  const check = () => {
    if (checked) return;
    let isCorrect = false;

    if (current.type === 'mcq' || current.type === 'translation' || current.type === 'fill-blank' || current.type === 'listening') {
      if (selected === null) return;
      isCorrect = selected === current.answer;
    } else if (current.type === 'typing') {
      const value = normalizeKorean(input);
      if (!value) return;
      isCorrect = current.accepted.some((answer) => normalizeKorean(answer) === value);
      if (!isCorrect) setHintShown(true);
    } else if (current.type === 'rearrange') {
      if (picked.length !== current.tokens.length) return;
      const sentence = picked.map((tokenIndex) => current.tokens[tokenIndex]).join(' ');
      isCorrect = normalizeKorean(sentence) === normalizeKorean(current.answer);
    }

    finish(isCorrect);
  };

  const next = () => {
    if (!checked) return;
    if (index + 1 < total) {
      setIndex(index + 1);
      return;
    }
    onComplete({ score, total, wrong, results });
  };

  const pickToken = (tokenIndex: number) => {
    if (checked) return;
    setPool((previous) => previous.filter((item) => item !== tokenIndex));
    setPicked((previous) => [...previous, tokenIndex]);
  };

  const unpickToken = (tokenIndex: number) => {
    if (checked) return;
    setPicked((previous) => previous.filter((item) => item !== tokenIndex));
    setPool((previous) => [...previous, tokenIndex]);
  };

  const pickRight = (pairId: string) => {
    if (current.type !== 'matching' || checked || !matchingLeft) return;
    const leftPair = current.pairs.find((pair) => pair.id === matchingLeft);
    const rightPair = current.pairs.find((pair) => pair.id === pairId);
    if (!leftPair || !rightPair) return;

    if (leftPair.id === rightPair.id) {
      const nextMatched = [...matched, pairId];
      setMatched(nextMatched);
      setMatchingLeft(null);
      setMatchingMessage('');
      if (nextMatched.length === current.pairs.length) {
        const noMistakes = matchingMistakes === 0;
        setChecked(true);
        setCorrect(noMistakes);
        setResults((previous) => [
          ...previous,
          { exerciseId: current.id, type: current.type, correct: noMistakes, wordKorean: current.wordKorean },
        ]);
        if (noMistakes) setScore((value) => value + 1);
      }
    } else {
      setMatchingMistakes((value) => value + 1);
      setMatchingLeft(null);
      setMatchingMessage(t('Not a match. Try again.'));
    }
  };

  const hasAnswer =
    current.type === 'matching'
      ? false
      : current.type === 'typing'
        ? input.trim().length > 0
        : current.type === 'rearrange'
          ? picked.length === current.tokens.length
          : selected !== null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Tag tone="accent">{t(TYPE_LABEL[current.type])}</Tag>
        <span className="text-xs text-slate-400">
          {t('Question {n} of {total}', { n: index + 1, total })}
        </span>
      </div>
      <ProgressBar value={progress} />

      <Card className="space-y-5">
        <div>
          <h2 className="text-xl font-semibold leading-snug text-ivory md:text-2xl">{language === 'bn' && current.promptBn ? current.promptBn : current.prompt}</h2>
          {((language === 'bn' && current.instructionBn) || current.instruction) && (
            <p className="mt-1 text-sm text-slate-400">{language === 'bn' && current.instructionBn ? current.instructionBn : current.instruction}</p>
          )}
        </div>

        {current.type === 'listening' && (
          <div className="rounded-xl border border-electric/20 bg-electric/5 p-3">
            <KoreanPlayer text={current.speak} compact autoPlay />
          </div>
        )}

        {(current.type === 'mcq' || current.type === 'translation' || current.type === 'listening') && (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {current.options.map((option, optionIndex) => {
              const isSelected = selected === optionIndex;
              const isAnswer = checked && optionIndex === current.answer;
              const isWrong = checked && isSelected && optionIndex !== current.answer;
              return (
                <button
                  key={`${current.id}-${optionIndex}`}
                  type="button"
                  onClick={() => !checked && setSelected(optionIndex)}
                  disabled={checked}
                  aria-pressed={isSelected}
                  className={`flex min-h-12 items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    isAnswer
                      ? 'border-success/60 bg-jade/15 text-green-100'
                      : isWrong
                        ? 'border-red-400/60 bg-red-500/10 text-red-100'
                        : isSelected
                          ? 'border-accent/60 bg-accent/15 text-[#f3e3bd]'
                          : 'border-white/10 bg-white/[.03] text-slate-200 hover:bg-white/[.07]'
                  }`}
                >
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md border border-white/10 text-[11px] text-slate-400">
                    {String.fromCharCode(65 + optionIndex)}
                  </span>
                  <span className="min-w-0 break-words">{option}</span>
                </button>
              );
            })}
          </div>
        )}

        {current.type === 'fill-blank' && (
          <>
            <p className="korean rounded-xl border border-white/10 bg-white/[.03] px-4 py-4 text-lg leading-relaxed text-ivory">
              {current.sentence.split('___').map((part, partIndex) => (
                <span key={`${current.id}-part-${partIndex}`}>
                  {part}
                  {partIndex === 0 && (
                    <span className="mx-1 inline-block min-w-10 rounded bg-accent/25 px-2 text-center text-accent">___</span>
                  )}
                </span>
              ))}
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {current.options.map((option, optionIndex) => {
                const isSelected = selected === optionIndex;
                const isAnswer = checked && optionIndex === current.answer;
                const isWrong = checked && isSelected && optionIndex !== current.answer;
                return (
                  <button
                    key={`${current.id}-${optionIndex}`}
                    type="button"
                    onClick={() => !checked && setSelected(optionIndex)}
                    disabled={checked}
                    aria-pressed={isSelected}
                    className={`min-h-12 rounded-xl border px-4 py-3 text-left text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      isAnswer
                        ? 'border-success/60 bg-jade/15 text-green-100'
                        : isWrong
                          ? 'border-red-400/60 bg-red-500/10 text-red-100'
                          : isSelected
                            ? 'border-accent/60 bg-accent/15 text-[#f3e3bd]'
                            : 'border-white/10 bg-white/[.03] text-slate-200 hover:bg-white/[.07]'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {current.type === 'matching' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                {current.pairs.map((pair) => {
                  const isMatched = matched.includes(pair.id);
                  const isSelected = matchingLeft === pair.id;
                  return (
                    <button
                      key={`left-${pair.id}`}
                      type="button"
                      disabled={checked || isMatched}
                      onClick={() => setMatchingLeft(pair.id)}
                      className={`korean min-h-12 w-full rounded-xl border px-3 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                        isMatched
                          ? 'border-success/60 bg-jade/15 text-green-100'
                          : isSelected
                            ? 'border-accent/60 bg-accent/20 text-[#f3e3bd]'
                            : 'border-white/10 bg-white/[.03] text-slate-200 hover:bg-white/[.07]'
                      }`}
                    >
                      {pair.left}
                    </button>
                  );
                })}
              </div>
              <div className="space-y-2">
                {rightPairs.map((pair) => {
                  const isMatched = matched.includes(pair.id);
                  return (
                    <button
                      key={`right-${pair.id}`}
                      type="button"
                      disabled={checked || isMatched || !matchingLeft}
                      onClick={() => pickRight(pair.id)}
                      className={`min-h-12 w-full rounded-xl border px-3 py-2 text-left text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                        isMatched
                          ? 'border-success/60 bg-jade/15 text-green-100'
                          : 'border-white/10 bg-white/[.03] text-slate-200 hover:bg-white/[.07] disabled:opacity-60'
                      }`}
                    >
                      {pair.right}
                    </button>
                  );
                })}
              </div>
            </div>
            <p className="text-xs text-slate-400">
              {matchingLeft
                ? t('{done} of {total} pairs matched · now choose its meaning', { done: matched.length, total: current.pairs.length })
                : t('{done} of {total} pairs matched', { done: matched.length, total: current.pairs.length })}
            </p>
            {matchingMessage && <p className="text-xs text-red-300" role="status">{matchingMessage}</p>}
          </div>
        )}

        {current.type === 'rearrange' && (
          <div className="space-y-3">
            <div className="min-h-14 rounded-xl border border-dashed border-white/15 bg-white/[.02] p-3">
              {picked.length === 0 ? (
                <p className="text-sm text-slate-500">{t('Tap the words below in the correct order.')}</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {picked.map((tokenIndex) => (
                    <button
                      key={`picked-${tokenIndex}`}
                      type="button"
                      onClick={() => unpickToken(tokenIndex)}
                      disabled={checked}
                      className="korean rounded-lg border border-accent/40 bg-accent/15 px-3 py-2 text-sm font-semibold text-white"
                    >
                      {current.tokens[tokenIndex]}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {pool.map((tokenIndex) => (
                <button
                  key={`pool-${tokenIndex}`}
                  type="button"
                  onClick={() => pickToken(tokenIndex)}
                  disabled={checked}
                  className="korean rounded-lg border border-white/10 bg-white/[.04] px-3 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/[.09] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {current.tokens[tokenIndex]}
                </button>
              ))}
            </div>
          </div>
        )}

        {current.type === 'typing' && (
          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-300">
              {t('Your answer')}
              <input
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    if (checked) next();
                    else check();
                  }
                }}
                disabled={checked}
                lang="ko"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                placeholder="한국어로 입력하세요"
                className="korean mt-2 min-h-12 w-full rounded-xl border border-white/10 bg-white/[.04] px-4 py-3 text-lg text-ivory placeholder:text-slate-600 focus:border-accent/60 focus:outline-none focus:ring-2 focus:ring-accent/40"
              />
            </label>
            {current.hint && (
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                {hintShown ? (
                  <span>
                    {t('Hint:')} <span className="text-accent">{current.hint}</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setHintShown(true)}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1.5 font-medium text-slate-300 hover:bg-white/5"
                  >
                    <Lightbulb size={14} /> {t('Show hint')}
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {gentleHints && !checked && current.type !== 'matching' && !(current.type === 'typing' && current.hint) && (
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            {hintShown ? (
              <span>
                {t('Hint:')} <span className="korean text-base tracking-widest text-accent">{hintForAnswer(answerText(current))}</span>
                <span className="ml-2">{t('Free hint — no points lost.')}</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setHintShown(true)}
                className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-white/10 px-3 py-1.5 font-medium text-slate-300 hover:bg-white/5"
              >
                <Lightbulb size={14} /> {t('Show hint')}
              </button>
            )}
          </div>
        )}

        {checked && (
          <div
            role="status"
            aria-live="polite"
            className={`rounded-xl border p-4 text-sm ${
              correct ? 'border-success/40 bg-success/10 text-green-100' : 'border-red-400/40 bg-red-500/10 text-red-100'
            }`}
          >
            <p className="flex items-center gap-2 font-bold">
              {correct ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
              {correct ? t('Correct') : t('Not quite')}
            </p>
            {!correct && (
              <p className="mt-1 text-slate-200">
                {t('Correct answer:')} <span className="korean font-semibold">{answerText(current)}</span>
              </p>
            )}
            {current.explanation && (
              <div className="mt-2 space-y-1 text-slate-300">
                <p>{language === 'bn' ? current.explanation.bn : current.explanation.en}</p>
                <p className="text-slate-400">{language === 'bn' ? current.explanation.en : current.explanation.bn}</p>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-xs text-slate-500">
            {t('Score {score} / {total}', { score, total })}
          </p>
          {checked ? (
            <Button onClick={next}>
              {index + 1 === total ? completeLabel ?? t('Finish session') : t('Next question')} <ArrowRight size={16} />
            </Button>
          ) : current.type === 'matching' ? (
            <p className="text-xs font-medium text-slate-400">{t('Match all pairs to continue')}</p>
          ) : (
            <Button onClick={check} disabled={!hasAnswer}>
              <Check size={16} /> {t('Check answer')}
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
