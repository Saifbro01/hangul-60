import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  GraduationCap,
  RotateCcw,
  Timer,
  Trophy,
  Volume2,
  X,
} from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';
import { useProgress } from '../contexts/ProgressContext';
import { useKoreanAudio } from '../hooks/useKoreanAudio';
import { Button, Card, ProgressBar } from '../components/ui';
import { LESSONS } from '../data/lessons';
import { SURVIVAL_SCENARIOS } from '../data/survival';
import { randomSeed } from '../lib/games';
import {
  TOPIK_PRESETS,
  buildTopikPaper,
  formatClock,
  isExpired,
  remainingSeconds,
  scoreTopik,
  topikPreset,
  type TopikPreset,
  type TopikQuestion,
  type TopikQuestionType,
  type TopikResult,
} from '../lib/topik';

const BEST_KEY = 'hangul60:topik-best';

type Phase = 'ready' | 'playing' | 'done';

const TYPE_LABEL: Record<TopikQuestionType, string> = {
  listening: 'Listening',
  vocabulary: 'Vocabulary',
  grammar: 'Grammar',
  reading: 'Reading',
};

const PRESET_LABEL: Record<TopikPreset['id'], string> = {
  mini: 'Mini mock',
  standard: 'Standard mock',
  full: 'Full mock',
};

function loadBest(presetId: string): number {
  try {
    const raw = JSON.parse(localStorage.getItem(BEST_KEY) || '{}') as Record<string, number>;
    return Number(raw[presetId]) || 0;
  } catch {
    return 0;
  }
}

function saveBest(presetId: string, percent: number): void {
  try {
    const raw = JSON.parse(localStorage.getItem(BEST_KEY) || '{}') as Record<string, number>;
    if (percent > (Number(raw[presetId]) || 0)) {
      raw[presetId] = percent;
      localStorage.setItem(BEST_KEY, JSON.stringify(raw));
    }
  } catch {
    // Storage blocked: best score just will not persist.
  }
}

export default function TopikMockPage() {
  const { t, settings } = useSettings();
  const { recordPracticeXp, recordSkills } = useProgress();
  const { speak } = useKoreanAudio();
  const bn = settings.language === 'bn';

  const [phase, setPhase] = useState<Phase>('ready');
  const [presetId, setPresetId] = useState<TopikPreset['id']>('standard');
  const preset = topikPreset(presetId);
  const [seed, setSeed] = useState(randomSeed);
  const [paper, setPaper] = useState<TopikQuestion[]>([]);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [index, setIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(preset.minutes * 60);
  const [result, setResult] = useState<TopikResult | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [best, setBest] = useState(() => loadBest('standard'));

  const startedAtRef = useRef(0);
  const durationRef = useRef(preset.minutes * 60);
  const finishedRef = useRef(false);
  const answersRef = useRef<(number | null)[]>([]);
  answersRef.current = answers;
  const paperRef = useRef<TopikQuestion[]>([]);
  paperRef.current = paper;

  const answeredCount = useMemo(() => answers.filter((a) => a !== null).length, [answers]);
  const question = paper[index];

  const finish = useCallback(
    (byTimeout: boolean) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      const final = scoreTopik(paperRef.current, answersRef.current);
      setResult(final);
      setTimedOut(byTimeout);
      setConfirmSubmit(false);
      setPhase('done');
      saveBest(presetId, final.percent);
      setBest(loadBest(presetId));
      // XP via the shared practice ledger (capped in topikXp + context).
      recordPracticeXp(final.xp);
      recordSkills(
        paperRef.current.map((q, i) => ({
          type: q.type,
          correct: answersRef.current[i] === q.answer,
        })),
      );
    },
    [presetId, recordPracticeXp, recordSkills],
  );

  // Countdown from a fixed start timestamp, so tab throttling cannot
  // stretch the exam. At zero the paper auto-submits, answered or not.
  useEffect(() => {
    if (phase !== 'playing') return;
    const id = window.setInterval(() => {
      const left = remainingSeconds(durationRef.current, startedAtRef.current, Date.now());
      setSecondsLeft(left);
      if (isExpired(durationRef.current, startedAtRef.current, Date.now())) {
        window.clearInterval(id);
        finish(true);
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [phase, seed, finish]);

  const start = () => {
    const nextSeed = randomSeed();
    const nextPaper = buildTopikPaper(LESSONS, SURVIVAL_SCENARIOS, nextSeed, preset.questions);
    setSeed(nextSeed);
    setPaper(nextPaper);
    setAnswers(nextPaper.map(() => null));
    setIndex(0);
    setResult(null);
    setTimedOut(false);
    setConfirmSubmit(false);
    durationRef.current = preset.minutes * 60;
    startedAtRef.current = Date.now();
    setSecondsLeft(preset.minutes * 60);
    finishedRef.current = false;
    setPhase('playing');
  };

  const choosePreset = (id: TopikPreset['id']) => {
    setPresetId(id);
    setBest(loadBest(id));
    setSecondsLeft(topikPreset(id).minutes * 60);
  };

  const pick = (optionIndex: number) => {
    setAnswers((prev) => prev.map((a, i) => (i === index ? optionIndex : a)));
  };

  const requestSubmit = () => {
    if (answeredCount < paper.length && !confirmSubmit) {
      setConfirmSubmit(true);
      return;
    }
    finish(false);
  };

  const timeUsed = durationRef.current - secondsLeft;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <Link
          to="/practice"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8f897d] transition hover:text-accent"
        >
          <ArrowLeft size={13} /> {t('Practice Lab')}
        </Link>
        <p className="eyebrow mt-3 flex items-center gap-2">
          <GraduationCap size={12} /> {t('TOPIK I style · timed mock exam')}
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-ivory">{t('TOPIK Mock Timer')}</h1>
        <p className="mt-1 text-sm leading-relaxed text-[#a9a295]">
          {t(
            'A timed TOPIK I-style paper from your course: listening, vocabulary, grammar and reading. The clock auto-submits when it reaches zero.',
          )}
        </p>
      </div>

      {phase === 'ready' && (
        <Card className="space-y-5">
          <div>
            <h2 className="text-sm font-bold text-ivory">{t('Choose your paper')}</h2>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-3" role="radiogroup" aria-label={t('Choose your paper')}>
              {TOPIK_PRESETS.map((p) => {
                const selected = p.id === presetId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => choosePreset(p.id)}
                    className={`rounded-2xl border p-4 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      selected
                        ? 'border-accent/60 bg-accent/[.1]'
                        : 'border-white/[.08] bg-white/[.02] hover:border-accent/35'
                    }`}
                  >
                    <span className="block text-sm font-bold text-ivory">{t(PRESET_LABEL[p.id])}</span>
                    <span className="mt-1 block text-xs text-[#a9a295]">
                      {t('{n} questions · {m} minutes', { n: p.questions, m: p.minutes })}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <ul className="space-y-1.5 text-sm leading-relaxed text-[#a9a295]">
            <li>{t('Listening first — tap play, then choose what you heard.')}</li>
            <li>{t('Then vocabulary, grammar cloze and reading from your 60 lessons.')}</li>
            <li>{t('You can move between questions and change answers until time runs out.')}</li>
          </ul>

          {best > 0 && (
            <p className="text-sm font-semibold text-accent">
              {t('Your best on this paper: {n}%', { n: best })}
            </p>
          )}

          <Button onClick={start} className="w-full sm:w-auto">
            <Timer size={16} /> {t('Start mock exam')}
          </Button>
        </Card>
      )}

      {phase === 'playing' && question && (
        <>
          {/* Sticky exam bar: clock, progress, submit */}
          <div className="sticky top-3 z-20 rounded-2xl border border-white/[.09] bg-[#12121a]/95 p-3 shadow-xl backdrop-blur">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 text-lg font-extrabold tabular-nums ${
                  secondsLeft <= 60 ? 'text-red-300' : 'text-ivory'
                }`}
                role="timer"
                aria-label={t('Time left {time}', { time: formatClock(secondsLeft) })}
              >
                <Clock3 size={18} aria-hidden="true" /> {formatClock(secondsLeft)}
              </span>
              <span className="text-xs font-bold uppercase tracking-[.14em] text-[#8f897d]">
                {t('Answered {done} / {total}', { done: answeredCount, total: paper.length })}
              </span>
              <Button onClick={requestSubmit} className="min-h-10 px-4 py-2">
                {t('Submit paper')}
              </Button>
            </div>
            <div className="mt-2.5">
              <ProgressBar value={(secondsLeft / durationRef.current) * 100} />
            </div>
            {confirmSubmit && (
              <p className="mt-2.5 flex flex-wrap items-center gap-2 text-sm font-semibold text-amber-200" role="alert">
                {t('{n} questions are still unanswered. Submit anyway?', {
                  n: paper.length - answeredCount,
                })}
                <button
                  type="button"
                  onClick={() => finish(false)}
                  className="rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-100 transition hover:bg-amber-400/30"
                >
                  {t('Yes, submit')}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmSubmit(false)}
                  className="rounded-full border border-white/15 px-3 py-1 text-xs font-bold text-ivory transition hover:bg-white/[.06]"
                >
                  {t('Keep answering')}
                </button>
              </p>
            )}
          </div>

          {/* Question navigator */}
          <nav aria-label={t('Questions')} className="flex flex-wrap gap-1.5">
            {paper.map((q, i) => (
              <button
                key={q.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-current={i === index ? 'true' : undefined}
                aria-label={t('Question {n}', { n: i + 1 })}
                className={`grid h-9 w-9 place-items-center rounded-lg border text-xs font-bold tabular-nums transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  i === index
                    ? 'border-accent bg-accent/20 text-[#f3e3bd]'
                    : answers[i] !== null
                      ? 'border-jade/40 bg-jade/[.12] text-[#b3d7c9]'
                      : 'border-white/[.09] bg-white/[.02] text-[#8f897d] hover:border-accent/35'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </nav>

          <Card className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full border border-accent/30 bg-accent/[.09] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[.14em] text-[#e8cfa2]">
                {t(TYPE_LABEL[question.type])}
              </span>
              <span className="text-xs font-semibold text-[#8f897d]">
                {t('Question {n} of {total}', { n: index + 1, total: paper.length })}
              </span>
            </div>

            <h2 className="text-lg font-semibold leading-relaxed text-ivory">
              {bn ? question.promptBn : question.promptEn}
            </h2>

            {question.speak && (
              <button
                type="button"
                onClick={() => speak(question.speak!)}
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-accent/35 bg-accent/[.08] px-5 py-2.5 text-sm font-bold text-ivory transition hover:bg-accent/[.14] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <Volume2 size={17} aria-hidden="true" /> {t('Play audio')}
              </button>
            )}

            {question.passage && (
              <p
                lang="ko"
                className="rounded-2xl border border-white/[.07] bg-white/[.025] px-4 py-3.5 text-xl font-semibold leading-relaxed text-ivory"
              >
                {question.passage}
              </p>
            )}

            <div className="grid gap-2.5" role="radiogroup" aria-label={t('Answer choices')}>
              {(bn ? question.optionsBn : question.optionsEn).map((option, i) => {
                const selected = answers[index] === i;
                return (
                  <button
                    key={`${question.id}-${i}`}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => pick(i)}
                    className={`flex min-h-14 items-center gap-3 rounded-2xl border px-4 py-3 text-left text-[15px] font-semibold transition active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                      selected
                        ? 'border-accent/70 bg-accent/[.13] text-ivory'
                        : 'border-white/[.08] bg-white/[.02] text-[#ddd6c8] hover:border-accent/40 hover:bg-accent/[.05]'
                    }`}
                  >
                    <span
                      className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border text-xs font-extrabold ${
                        selected ? 'border-accent bg-accent text-[#191307]' : 'border-white/20 text-[#8f897d]'
                      }`}
                      aria-hidden="true"
                    >
                      {i + 1}
                    </span>
                    <span lang={/[\u3130-\u318f\uac00-\ud7a3]/.test(option) ? 'ko' : undefined}>{option}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2.5">
              <Button
                variant="secondary"
                onClick={() => setIndex((i) => Math.max(0, i - 1))}
                disabled={index === 0}
              >
                <ChevronLeft size={16} aria-hidden="true" /> {t('Previous')}
              </Button>
              {index < paper.length - 1 ? (
                <Button onClick={() => setIndex((i) => Math.min(paper.length - 1, i + 1))}>
                  {t('Next')} <ChevronRight size={16} aria-hidden="true" />
                </Button>
              ) : (
                <Button onClick={requestSubmit}>
                  {t('Submit paper')} <ArrowRight size={16} aria-hidden="true" />
                </Button>
              )}
            </div>
          </Card>
        </>
      )}

      {phase === 'done' && result && (
        <>
          <Card className="space-y-5 text-center">
            <Trophy className="mx-auto text-accent" size={40} aria-hidden="true" />
            <div>
              <p className="text-5xl font-extrabold tabular-nums text-ivory">{result.percent}%</p>
              <p className="mt-1.5 text-sm text-[#a9a295]">
                {t('{correct} of {total} correct', { correct: result.correct, total: result.total })}
                {' · '}
                {t('Time used {time}', { time: formatClock(timeUsed) })}
                {timedOut ? ` · ${t('Time ran out — auto-submitted')}` : ''}
              </p>
              <p className="mt-2 text-base font-bold text-ivory">
                {result.band === 'excellent'
                  ? t('Excellent — TOPIK I level work!')
                  : result.band === 'good'
                    ? t('Good work — keep building!')
                    : t('Keep practising — review below and try again.')}
              </p>
              <p className="mt-1 text-sm font-semibold text-jade">+{result.xp} XP</p>
              {best > 0 && (
                <p className="mt-1 text-xs text-[#8f897d]">{t('Your best on this paper: {n}%', { n: best })}</p>
              )}
            </div>

            {/* Breakdown by type */}
            <div className="space-y-3 text-left">
              <h2 className="text-sm font-bold text-ivory">{t('Score by section')}</h2>
              {result.byType.map((row) => (
                <div key={row.type}>
                  <div className="mb-1 flex items-center justify-between text-xs font-semibold">
                    <span className="text-[#ddd6c8]">{t(TYPE_LABEL[row.type])}</span>
                    <span className="tabular-nums text-[#8f897d]">
                      {row.correct}/{row.total} · {row.percent}%
                    </span>
                  </div>
                  <ProgressBar value={row.percent} />
                </div>
              ))}
            </div>

            <div className="flex flex-wrap justify-center gap-2.5">
              <Button onClick={() => setPhase('ready')}>
                <RotateCcw size={16} aria-hidden="true" /> {t('New mock exam')}
              </Button>
              <Link
                to="/practice"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[rgba(233,206,160,.22)] bg-white/[.035] px-5 py-2.5 text-sm font-bold text-ivory transition hover:bg-white/[.07]"
              >
                {t('Back to Practice Lab')}
              </Link>
            </div>
          </Card>

          {/* Answer review */}
          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-ivory">{t('Answer review')}</h2>
            {paper.map((q, i) => {
              const picked = answers[i];
              const correct = picked === q.answer;
              const options = bn ? q.optionsBn : q.optionsEn;
              return (
                <Card key={q.id} className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-[.14em] text-[#8f897d]">
                      {i + 1}. {t(TYPE_LABEL[q.type])}
                      {q.lessonDay > 0 ? ` · ${t('Day {day}', { day: q.lessonDay })}` : ''}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-bold ${
                        correct ? 'text-jade' : 'text-red-300'
                      }`}
                    >
                      {correct ? <Check size={14} aria-hidden="true" /> : <X size={14} aria-hidden="true" />}
                      {correct ? t('Correct') : picked === null ? t('Not answered') : t('Wrong')}
                    </span>
                  </div>
                  <p className="text-[15px] font-semibold leading-relaxed text-ivory">
                    {bn ? q.promptBn : q.promptEn}
                  </p>
                  {q.passage && (
                    <p lang="ko" className="text-base font-semibold text-[#ddd6c8]">
                      {q.passage}
                    </p>
                  )}
                  {q.speak && (
                    <button
                      type="button"
                      onClick={() => speak(q.speak!)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[.04] px-3.5 py-1.5 text-xs font-bold text-ivory transition hover:border-accent/40"
                    >
                      <Volume2 size={13} aria-hidden="true" /> {t('Play audio')} ·{' '}
                      <span lang="ko">{q.speak}</span>
                    </button>
                  )}
                  <p className="text-sm leading-relaxed text-[#a9a295]">
                    {t('Your answer')}:{' '}
                    <span className={correct ? 'font-semibold text-jade' : 'font-semibold text-red-200'}>
                      {picked === null ? t('Not answered') : options[picked]}
                    </span>
                    {!correct && (
                      <>
                        {' · '}
                        {t('Correct answer')}:{' '}
                        <span className="font-semibold text-jade">{options[q.answer]}</span>
                      </>
                    )}
                  </p>
                  <p className="text-sm leading-relaxed text-[#8f897d]">
                    {bn ? q.explanationBn : q.explanationEn}
                  </p>
                  {q.lessonDay > 0 && (
                    <Link
                      to={`/learn/${q.lessonDay}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                    >
                      {t('Open Day {day} lesson', { day: q.lessonDay })} <ArrowRight size={12} aria-hidden="true" />
                    </Link>
                  )}
                </Card>
              );
            })}
          </section>
        </>
      )}
    </div>
  );
}
