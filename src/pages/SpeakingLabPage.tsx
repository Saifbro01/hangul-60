import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Mic,
  Repeat,
  Shuffle,
  Volume2,
  X,
} from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';
import { useProgress } from '../contexts/ProgressContext';
import { useKoreanAudio } from '../hooks/useKoreanAudio';
import { Button, Card, ProgressBar, Tag } from '../components/ui';
import { SpeechChallenge } from '../components/SpeakingPanel';
import { LESSONS, MODULES } from '../data/lessons';
import { SURVIVAL_SCENARIOS } from '../data/survival';
import { recognitionSupported } from '../services/speechRecognition';
import { compareSpeech } from '../utils/speechFeedback';
import {
  buildSpeakingPool,
  emptySpeakingSession,
  isPassingFeedback,
  recordSpeakingAttempt,
  shuffle,
  speakingSessionSummary,
  type SpeakingFilter,
  type SpeakingItem,
  type SpeakingSession,
  type SpeakingSource,
} from '../lib/speakingLab';

const SOURCES: { id: SpeakingSource; label: string }[] = [
  { id: 'all', label: 'All sentences' },
  { id: 'lessons', label: 'Lesson sentences' },
  { id: 'survival', label: 'Survival phrases' },
];

const LOOP_PLAYS = 3;

export default function SpeakingLabPage() {
  const { t, settings } = useSettings();
  const { recordPracticeXp, recordSkills } = useProgress();
  const { speak, speaking, error, mode, setMode, cancel } = useKoreanAudio();
  const supported = recognitionSupported();

  const [filter, setFilter] = useState<SpeakingFilter>({ source: 'all', module: null });
  const pool = useMemo(
    () => buildSpeakingPool(LESSONS, SURVIVAL_SCENARIOS, filter),
    [filter],
  );
  const [deck, setDeck] = useState<SpeakingItem[]>(() => shuffle(pool));
  const [index, setIndex] = useState(0);
  const [showHelp, setShowHelp] = useState(true);
  const [session, setSession] = useState<SpeakingSession>(emptySpeakingSession);
  const [loopLeft, setLoopLeft] = useState(0);
  const loopTimer = useRef<number | null>(null);

  const item = deck[index];
  const summary = speakingSessionSummary(session);
  const itemResult = item ? session.results[item.id] : undefined;

  // A new filter means a new shuffled deck from the start.
  useEffect(() => {
    setDeck(shuffle(pool));
    setIndex(0);
    // pool identity changes only when the filter changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const stopLoop = () => {
    setLoopLeft(0);
    if (loopTimer.current !== null) {
      window.clearTimeout(loopTimer.current);
      loopTimer.current = null;
    }
  };

  // Shadowing loop: after each play ends, pause so the learner can repeat
  // aloud, then play the model again until the loop runs out.
  useEffect(() => {
    if (speaking || loopLeft <= 0 || !item) return;
    loopTimer.current = window.setTimeout(() => {
      setLoopLeft((value) => value - 1);
      speak(item.korean);
    }, 1600);
    return () => {
      if (loopTimer.current !== null) window.clearTimeout(loopTimer.current);
    };
    // speak/item are read for the current sentence only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speaking, loopLeft]);

  useEffect(() => stopLoop, []);

  const goTo = (nextIndex: number) => {
    stopLoop();
    cancel();
    setIndex(Math.min(Math.max(nextIndex, 0), deck.length - 1));
  };

  const reshuffle = () => {
    stopLoop();
    cancel();
    setDeck(shuffle(pool));
    setIndex(0);
  };

  const startLoop = () => {
    if (!item) return;
    setLoopLeft(LOOP_PLAYS - 1);
    speak(item.korean);
  };

  const record = (passed: boolean) => {
    if (!item) return;
    const alreadyPassed = session.results[item.id]?.passed ?? false;
    setSession((value) => recordSpeakingAttempt(value, item.id, passed));
    recordSkills([{ type: 'speaking', correct: passed }]);
    // Small XP the first time a sentence passes in this session (no farming
    // the same sentence); recordPracticeXp caps and syncs via the daily ledger.
    if (passed && !alreadyPassed) recordPracticeXp(5);
  };

  const sourceLabel = item
    ? item.kind === 'lesson'
      ? t('Day {day} · {module}', {
          day: item.day ?? '',
          module: t(MODULES.find((m) => m.number === item.module)?.title ?? ''),
        })
      : t(item.scenarioTitle ?? 'Survival Korean')
    : '';

  const translation = item
    ? settings.language === 'bn'
      ? (item.bangla ?? item.english)
      : item.english
    : '';

  return (
    <div className="space-y-5">
      <div>
        <Link to="/practice" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8f897d] transition hover:text-accent">
          <ArrowLeft size={13} /> {t('Practice Lab')}
        </Link>
        <p className="eyebrow mt-3 flex items-center gap-2">
          <Mic size={12} /> {t('Listen · shadow · speak')}
        </p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-[2.2rem] font-semibold leading-tight text-ivory md:text-[2.6rem]">{t('Speaking lab')}</h1>
            <p className="mt-1.5 max-w-2xl text-sm text-[#a9a295]">
              {t('Shadow real sentences from your lessons and survival phrases: listen, repeat aloud, then check yourself.')}
            </p>
          </div>
          <Tag tone="muted">{t('{n} sentences', { n: pool.length })}</Tag>
        </div>
      </div>

      <Card className="glass-strong space-y-4">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t('Sentence source')}>
          {SOURCES.map((source) => (
            <button
              key={source.id}
              type="button"
              aria-pressed={filter.source === source.id}
              onClick={() => setFilter((value) => ({ ...value, source: source.id }))}
              className={`inline-flex min-h-10 items-center rounded-full border px-4 py-2 text-xs font-semibold transition ${
                filter.source === source.id
                  ? 'border-accent/50 bg-accent/[.12] text-accent'
                  : 'border-white/10 bg-white/[.03] text-[#a9a295] hover:bg-white/[.07]'
              }`}
            >
              {t(source.label)}
            </button>
          ))}
          {filter.source !== 'survival' && (
            <label className="ml-auto flex w-full min-w-0 items-center gap-2 text-xs text-[#a9a295] sm:w-auto">
              {t('Module')}
              <select
                value={filter.module ?? ''}
                onChange={(event) =>
                  setFilter((value) => ({
                    ...value,
                    module: event.target.value === '' ? null : Number(event.target.value),
                  }))
                }
                className="min-h-10 min-w-0 flex-1 rounded-full border border-white/10 bg-white/[.04] px-3 py-2 text-xs font-semibold text-slate-200 sm:flex-none focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <option value="">{t('All modules')}</option>
                {MODULES.map((m) => (
                  <option key={m.number} value={m.number}>
                    {m.number}. {t(m.title)}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <p className="font-semibold text-[#d9d2c3]">
            {deck.length > 0
              ? t('Sentence {n} of {total}', { n: index + 1, total: deck.length })
              : t('No sentences match this filter.')}
          </p>
          <span className="rounded-full border border-accent/25 bg-accent/[.08] px-3 py-1 text-[11px] font-bold text-accent">
            {t('Attempted {attempted} · Passed {passed}', summary)}
          </span>
        </div>
        {deck.length > 0 && <ProgressBar value={((index + 1) / deck.length) * 100} />}
      </Card>

      {item ? (
        <>
          <Card className="glass-strong space-y-5">
            <div className="rounded-2xl border border-accent/15 bg-[radial-gradient(circle_at_50%_0%,rgba(217,184,120,.12),transparent_65%)] p-5 text-center">
              <p className="text-xs text-[#a9a295]">{sourceLabel}</p>
              <p className="korean mt-3 text-3xl font-semibold leading-snug text-ivory md:text-4xl">{item.korean}</p>
              {showHelp ? (
                <div className="mt-3 space-y-1">
                  {item.romanization && <p className="text-sm text-[#a9a295]">{item.romanization}</p>}
                  <p className="text-sm text-[#d9d2c3]">{translation}</p>
                </div>
              ) : (
                <p className="mt-3 text-xs text-[#7c766a]">{t('Translation hidden — try from the Korean alone.')}</p>
              )}
              {itemResult && (
                <p className={`mt-3 text-xs font-semibold ${itemResult.passed ? 'text-jade' : 'text-amber-200'}`}>
                  {itemResult.passed ? t('Passed in this session') : t('Attempted — not passed yet')}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button onClick={() => { stopLoop(); speak(item.korean); }}>
                <Volume2 size={17} /> {speaking ? t('Playing…') : t('Play sound')}
              </Button>
              <button
                type="button"
                onClick={() => setMode(mode === 'slow' ? 'normal' : 'slow')}
                aria-pressed={mode === 'slow'}
                className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                  mode === 'slow'
                    ? 'border-jade/40 bg-jade/[.12] text-jade'
                    : 'border-white/10 bg-white/[.03] text-[#a9a295] hover:bg-white/[.07]'
                }`}
              >
                {t('Slow')} · 0.6×
              </button>
              {loopLeft > 0 || speaking ? (
                <Button variant="secondary" onClick={() => { stopLoop(); cancel(); }}>
                  <X size={15} /> {t('Stop loop')}
                </Button>
              ) : (
                <Button variant="secondary" onClick={startLoop}>
                  <Repeat size={15} /> {t('Shadow loop ×{n}', { n: LOOP_PLAYS })}
                </Button>
              )}
              <button
                type="button"
                onClick={() => setShowHelp((value) => !value)}
                aria-pressed={!showHelp}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/10 bg-white/[.03] px-4 py-2 text-xs font-semibold text-[#a9a295] transition hover:bg-white/[.07]"
              >
                {showHelp ? <EyeOff size={14} /> : <Eye size={14} />}
                {showHelp ? t('Hide help') : t('Show help')}
              </button>
            </div>
            {loopLeft > 0 && (
              <p role="status" className="text-center text-xs text-[#a9a295]">
                {t('Shadowing loop: repeat aloud in the pause. {n} plays left.', { n: loopLeft })}
              </p>
            )}
            {error && <p role="alert" className="text-center text-xs text-red-300">{error}</p>}
          </Card>

          <SpeechChallenge
            compact
            target={item.korean}
            prompt={t('Say the sentence aloud.')}
            onAttempt={(recognized) => record(isPassingFeedback(compareSpeech(recognized, item.korean)))}
            onNext={index + 1 < deck.length ? () => goTo(index + 1) : undefined}
          />

          {!supported && (
            <Card className="space-y-3">
              <p className="text-sm text-[#a9a295]">
                {t('No automatic check here — rate yourself honestly after saying it aloud.')}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => record(true)}>
                  <Check size={16} /> {t('I said it well')}
                </Button>
                <Button variant="secondary" onClick={() => record(false)}>
                  <X size={15} /> {t('Not yet')}
                </Button>
              </div>
            </Card>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button variant="secondary" onClick={() => goTo(index - 1)} disabled={index === 0}>
              <ArrowLeft size={15} /> {t('Previous')}
            </Button>
            <button
              type="button"
              onClick={reshuffle}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/10 bg-white/[.03] px-4 py-2 text-xs font-semibold text-[#a9a295] transition hover:bg-white/[.07]"
            >
              <Shuffle size={14} /> {t('Shuffle')}
            </button>
            <Button onClick={() => goTo(index + 1)} disabled={index + 1 >= deck.length}>
              {t('Next')} <ArrowRight size={15} />
            </Button>
          </div>
          <p className="text-xs text-[#7c766a]">{t('Pass a sentence to earn XP. Green words are correct, red words need another try.')}</p>
        </>
      ) : null}
    </div>
  );
}
