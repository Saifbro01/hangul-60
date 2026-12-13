import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Ear, RotateCcw, Volume2, X } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';
import { useKoreanAudio } from '../hooks/useKoreanAudio';
import { Button, Card, ProgressBar, Tag } from '../components/ui';
import { LISTENING_SETS } from '../data/minimalPairs';
import { buildDrill } from '../lib/listeningDrill';

const ROUNDS = 10;

export default function ListeningLabPage() {
  const { t, settings } = useSettings();
  const { speak, speaking, error, mode, setMode } = useKoreanAudio();

  const [rounds, setRounds] = useState(() => buildDrill(LISTENING_SETS, ROUNDS));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const round = rounds[index];
  const answer = round?.target.korean;
  const isCorrect = picked !== null && picked === answer;
  const hint = settings.language === 'bn' ? round?.set.hintBn : round?.set.hint;

  const choose = (korean: string) => {
    if (picked !== null) return;
    setPicked(korean);
    if (korean === answer) setScore((value) => value + 1);
  };

  const next = () => {
    if (index + 1 >= rounds.length) {
      setDone(true);
      return;
    }
    setIndex((value) => value + 1);
    setPicked(null);
  };

  const restart = () => {
    setRounds(buildDrill(LISTENING_SETS, ROUNDS));
    setIndex(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  };

  return (
    <div className="space-y-5">
      <div>
        <Link to="/practice" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8f897d] transition hover:text-accent">
          <ArrowLeft size={13} /> {t('Practice Lab')}
        </Link>
        <p className="eyebrow mt-3 flex items-center gap-2">
          <Ear size={12} /> {t('Ear training')}
        </p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-[2.2rem] font-semibold leading-tight text-ivory md:text-[2.6rem]">{t('Listening lab')}</h1>
            <p className="mt-1.5 max-w-2xl text-sm text-[#a9a295]">{t('Train your ear on sounds that are easy to mix up.')}</p>
          </div>
          <Tag tone="muted">{t('10 rounds · minimal pairs')}</Tag>
        </div>
      </div>

      {done ? (
        <Card className="glass-strong space-y-5 text-center">
          <p className="eyebrow">{t('Drill complete')}</p>
          <p className="korean-display text-5xl text-accent">{score} / {rounds.length}</p>
          <p className="text-sm text-[#a9a295]">{t('You scored {score} out of {total}.', { score, total: rounds.length })}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button onClick={restart}>
              <RotateCcw size={16} /> {t('Start again')}
            </Button>
            <Link
              to="/practice"
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-white/10 bg-white/[.04] px-5 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/[.08]"
            >
              {t('Back to Practice Lab')} <ArrowRight size={15} />
            </Link>
          </div>
          <p className="text-xs text-[#7c766a]">{t('This drill does not change your progress.')}</p>
        </Card>
      ) : round ? (
        <Card className="glass-strong space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-[#d9d2c3]">
              {t('Round {n} of {total}', { n: index + 1, total: rounds.length })}
            </p>
            <span className="rounded-full border border-accent/25 bg-accent/[.08] px-3 py-1 text-[11px] font-bold text-accent">
              {t('Score {score}', { score })}
            </span>
          </div>
          <ProgressBar value={((index + (picked ? 1 : 0)) / rounds.length) * 100} />

          <div className="rounded-2xl border border-accent/15 bg-[radial-gradient(circle_at_50%_0%,rgba(217,184,120,.12),transparent_65%)] p-5 text-center">
            <p className="text-xs text-[#a9a295]">{t('Which one did you hear?')}</p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              <Button onClick={() => speak(round.target.korean)}>
                <Volume2 size={17} /> {speaking ? t('Playing…') : picked ? t('Play again') : t('Play sound')}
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
            </div>
            {error && <p role="alert" className="mt-3 text-xs text-red-300">{error}</p>}
          </div>

          <div role="group" aria-label={t('Choose what you heard')} className="grid gap-2 sm:grid-cols-2">
            {round.options.map((option) => {
              const chosen = picked === option.korean;
              const correct = picked !== null && option.korean === answer;
              const wrong = chosen && option.korean !== answer;
              return (
                <button
                  key={option.korean}
                  type="button"
                  onClick={() => choose(option.korean)}
                  disabled={picked !== null}
                  aria-pressed={chosen}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-default ${
                    correct
                      ? 'border-jade/50 bg-jade/[.12]'
                      : wrong
                        ? 'border-red-400/40 bg-red-500/10'
                        : 'border-white/10 bg-white/[.03] hover:border-accent/35 hover:bg-white/[.06]'
                  }`}
                >
                  <span className="min-w-0">
                    <span className="korean block text-2xl font-bold text-ivory">{option.korean}</span>
                    {picked !== null && (
                      <span className="mt-0.5 block text-[11px] text-[#a9a295]">
                        {option.romanization} · {option.bangla}
                      </span>
                    )}
                  </span>
                  {correct ? (
                    <Check size={18} className="shrink-0 text-jade" aria-hidden="true" />
                  ) : wrong ? (
                    <X size={18} className="shrink-0 text-red-300" aria-hidden="true" />
                  ) : null}
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div className="space-y-3">
              <p role="status" className={`text-sm font-semibold ${isCorrect ? 'text-jade' : 'text-amber-200'}`}>
                {isCorrect ? t('Correct!') : t('Not quite — the answer is {answer}.', { answer })}
              </p>
              <p className="text-xs text-[#a9a295]">
                <span className="font-semibold text-[#d9d2c3]">{settings.language === 'bn' ? round.set.labelBn : round.set.label}</span>
                {' · '}
                {hint}
              </p>
              <Button onClick={next}>
                {index + 1 >= rounds.length ? t('See result') : t('Next')} <ArrowRight size={16} />
              </Button>
            </div>
          )}
          <p className="text-xs text-[#7c766a]">{t('This drill does not change your progress.')}</p>
        </Card>
      ) : null}
    </div>
  );
}
