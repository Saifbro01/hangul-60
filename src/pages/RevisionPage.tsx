import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Brain, CalendarClock, Check, Flame, RotateCcw, Sparkles, Target, Trophy } from 'lucide-react';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import { Button, Card, EmptyState, ProgressBar, Tag } from '../components/ui';
import { KoreanPlayer } from '../components/AudioControls';
import type { ReviewRating } from '../types';
import { localDateKey } from '../lib/localDate';
import {
  buildRevisionDeck,
  challengeRecord,
  dueCards,
  dueTomorrow,
  emptyReviewCard,
  intervalLabel,
  mistakeCount,
  nextDueDate,
  weakSkills,
  type RevisionWord,
} from '../engine/revision';

const RATINGS: { rating: ReviewRating; label: string; tone: string }[] = [
  { rating: 'again', label: 'Again', tone: 'border-red-400/30 bg-red-500/10 text-red-100 hover:bg-red-500/20' },
  { rating: 'hard', label: 'Hard', tone: 'border-amber-300/30 bg-amber-400/10 text-amber-100 hover:bg-amber-400/20' },
  { rating: 'good', label: 'Good', tone: 'border-accent/30 bg-accent/10 text-[#f1e1bd] hover:bg-accent/20' },
  { rating: 'easy', label: 'Easy', tone: 'border-emerald-300/30 bg-emerald-400/10 text-emerald-100 hover:bg-emerald-400/20' },
];

const SKILL_LABELS: Record<string, string> = {
  mcq: 'Multiple choice',
  matching: 'Vocabulary matching',
  translation: 'Translation',
  rearrange: 'Sentence order',
  'fill-blank': 'Fill in the blanks',
  listening: 'Listening',
  typing: 'Typing',
};

export default function RevisionPage() {
  const { state, recordReview } = useProgress();
  const { t, settings } = useSettings();
  const today = localDateKey();
  const deck = useMemo(() => buildRevisionDeck(state, today), [state, today]);
  const due = dueCards(state, today).length;
  const mistakes = mistakeCount(state);
  const challenge = challengeRecord(state, today);
  const skills = weakSkills(state, 3).slice(0, 3);
  const next = nextDueDate(state, today);

  const [queue, setQueue] = useState<RevisionWord[] | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [reviewed, setReviewed] = useState(0);
  const [againCount, setAgainCount] = useState(0);

  const current = queue?.[0];
  const card = current ? state.reviews?.[current.korean] ?? emptyReviewCard(current.korean, today) : null;

  const start = () => {
    setQueue([...deck]);
    setFlipped(false);
    setReviewed(0);
    setAgainCount(0);
  };

  const rate = (rating: ReviewRating) => {
    if (!current) return;
    recordReview(current.korean, rating);
    setReviewed((value) => value + 1);
    if (rating === 'again') setAgainCount((value) => value + 1);
    setFlipped(false);
    setQueue((previous) => {
      const base = previous ?? [];
      const rest = base.slice(1);
      return rating === 'again' ? [...rest, current] : rest;
    });
  };

  return (
    <div className="space-y-5">
      <header className="glass-strong panel-sheen relative overflow-hidden rounded-[2rem] p-6 md:p-9">
        <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-accent/15 blur-3xl" aria-hidden="true" />
        <div className="relative">
          <p className="eyebrow flex items-center gap-2">
            <Brain size={12} /> {t('Smart revision')}
          </p>
          <h1 className="mt-3 text-[2.5rem] font-semibold leading-[1.02] text-ivory md:text-[3rem]">
            {settings.language === 'bn' ? t('Remember longer') : <>Remember <span className="italic gold-text">longer</span></>}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#a9a295]">
            {t('Cards come back exactly when you are about to forget them. Rate each answer honestly and the schedule adjusts.')}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Tag tone={due > 0 ? 'accent' : 'muted'}>{t('{n} due today', { n: due })}</Tag>
            <Tag tone="muted">{t('{n} in today’s deck', { n: deck.length })}</Tag>
            {next && <Tag tone="muted">{t('Next scheduled {date}', { date: next })}</Tag>}
          </div>
        </div>
      </header>

      {queue === null && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Card className="p-4">
            <CalendarClock size={18} className="text-electric" />
            <p className="mt-2 text-2xl font-semibold text-ivory">{due}</p>
            <p className="text-xs text-slate-400">{t('Cards due today')}</p>
          </Card>
          <Card className="p-4">
            <Target size={18} className="text-amber-300" />
            <p className="mt-2 text-2xl font-semibold text-ivory">{mistakes}</p>
            <p className="text-xs text-slate-400">{t('Words in mistake notebook')}</p>
          </Card>
          <Card className="p-4">
            <Flame size={18} className="text-orange-300" />
            <p className="mt-2 text-2xl font-semibold text-ivory">{challenge ? `${challenge.score}/${challenge.total}` : t('Open')}</p>
            <p className="text-xs text-slate-400">{t("Today's challenge")}</p>
          </Card>
          <Card className="p-4">
            <Sparkles size={18} className="text-accent" />
            <p className="mt-2 truncate text-sm font-semibold text-ivory">
              {skills[0] ? t(SKILL_LABELS[skills[0].type] ?? skills[0].type) : t('Not enough data')}
            </p>
            <p className="text-xs text-slate-400">{skills[0] ? t('{n}% accuracy · weakest skill', { n: skills[0].accuracy }) : t('Practise to unlock insights')}</p>
          </Card>
        </div>
      )}

      {queue === null ? (
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-ivory">{t("Today's plan")}</h2>
              <p className="mt-1 text-sm text-slate-400">
                {due > 0
                  ? due === 1
                    ? t('{n} card is due. A short session keeps the schedule on track.', { n: due })
                    : t('{n} cards are due. A short session keeps the schedule on track.', { n: due })
                  : t('Nothing is overdue. A quick mixed session still strengthens memory.')}
              </p>
            </div>
            <Button onClick={start} disabled={deck.length === 0}>
              {t('Start smart revision')} <ArrowRight size={16} />
            </Button>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            <Link to="/mistakes" className="rounded-xl border border-white/10 bg-white/[.03] p-3 transition hover:bg-white/[.07] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent">
              <p className="text-sm font-semibold text-white">{t('Mistake Notebook')}</p>
              <p className="mt-0.5 text-xs text-slate-400">{mistakes === 1 ? t('{n} word to fix', { n: mistakes }) : t('{n} words to fix', { n: mistakes })}</p>
            </Link>
            <Link to="/challenge" className="rounded-xl border border-white/10 bg-white/[.03] p-3 transition hover:bg-white/[.07] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent">
              <p className="text-sm font-semibold text-white">{t('Daily challenge')}</p>
              <p className="mt-0.5 text-xs text-slate-400">{challenge ? t('Completed today') : t('8 mixed questions')}</p>
            </Link>
            <Link to="/mistakes#skills" className="rounded-xl border border-white/10 bg-white/[.03] p-3 transition hover:bg-white/[.07] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent">
              <p className="text-sm font-semibold text-white">{t('Weakness report')}</p>
              <p className="mt-0.5 text-xs text-slate-400">{t('Skills and modules to improve')}</p>
            </Link>
          </div>
          {skills.length > 0 && (
            <div className="space-y-2 pt-1">
              {skills.map((skill) => (
                <div key={skill.type}>
                  <div className="mb-1 flex justify-between text-xs text-slate-400">
                    <span>{t(SKILL_LABELS[skill.type] ?? skill.type)}</span>
                    <span>{skill.accuracy}% · {skill.correct}/{skill.total}</span>
                  </div>
                  <ProgressBar value={skill.accuracy} />
                </div>
              ))}
            </div>
          )}
        </Card>
      ) : current ? (
        <div className="mx-auto max-w-md space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Tag tone="accent">{current.source === 'due' ? t('Due review') : current.source === 'mistake' ? t('Missed before') : current.source === 'bookmark' ? t('Bookmarked') : t('Course word')}</Tag>
            <Button variant="ghost" onClick={start} aria-label={t('Restart deck')}>
              <RotateCcw size={16} /> {t('Restart')}
            </Button>
          </div>

          <button
            onClick={() => setFlipped((value) => !value)}
            className="min-h-64 w-full rounded-3xl border border-white/10 bg-gradient-to-br from-charcoal to-navy p-8 text-center shadow-2xl transition hover:border-accent/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            aria-label={t('Flip card')}
          >
            {!flipped ? (
              <>
                <p className="korean text-6xl font-black">{current.korean}</p>
                <p className="mt-4 text-xs text-slate-500">{t('Tap to reveal')}</p>
              </>
            ) : (
              <div className="space-y-2">
                <p className="text-xl text-electric">{current.romanization}</p>
                <p className="text-slate-300">{t('Bangla: {meaning}', { meaning: current.bangla })}</p>
                <p className="text-slate-300">{t('English: {meaning}', { meaning: current.english })}</p>
                {current.wrongCount > 0 && <p className="text-xs text-amber-300">{t('Missed {n}× before', { n: current.wrongCount })}</p>}
              </div>
            )}
          </button>

          <div className="flex justify-center">
            <KoreanPlayer text={current.korean} compact autoPlay />
          </div>

          {flipped && card ? (
            <div className="grid grid-cols-2 gap-2">
              {RATINGS.map(({ rating, label, tone }) => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => rate(rating)}
                  className={`min-h-14 rounded-xl border px-3 py-2 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${tone}`}
                >
                  <span className="block text-sm font-bold">{t(label)}</span>
                  <span className="block text-[11px] opacity-80">{t('next: {label}', { label: intervalLabel(card, rating, today) === 'today' ? t('today') : intervalLabel(card, rating, today) === '1 day' ? t('1 day') : t('{n} days', { n: Number(intervalLabel(card, rating, today).split(' ')[0]) }) })}</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-center text-xs text-slate-500">{t('Reveal the answer, then rate how it felt.')}</p>
          )}

          <p className="text-center text-xs text-slate-500">
            {t('{left} left · {done} reviewed', { left: queue.length, done: reviewed })}{againCount > 0 ? t(' · {n} again', { n: againCount }) : ''}
          </p>
        </div>
      ) : (
        <Card className="space-y-3 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-jade/15 text-jade">
            <Trophy size={26} />
          </div>
          <p className="text-2xl font-semibold text-ivory">{t('Session complete')}</p>
          <p className="text-slate-400">{reviewed === 1 ? t('You reviewed {n} card. {due} due tomorrow.', { n: reviewed, due: dueTomorrow(state, today) }) : t('You reviewed {n} cards. {due} due tomorrow.', { n: reviewed, due: dueTomorrow(state, today) })}</p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button variant="secondary" onClick={start}>
              <RotateCcw size={16} /> {t('Another round')}
            </Button>
            <Link
              to="/challenge"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[linear-gradient(135deg,#f6e6bd,#d9b878_55%,#c19a5c)] px-4 py-2 text-sm font-bold text-[#191307] shadow-[0_12px_28px_-14px_rgba(217,184,120,.8)] transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {t('Daily challenge')} <ArrowRight size={16} />
            </Link>
          </div>
        </Card>
      )}

      {deck.length === 0 && queue === null && (
        <EmptyState title={t('No cards available')} text={t('Bookmark words in a lesson or miss a few answers in a quiz to build your deck.')} />
      )}

      {queue === null && (
        <p className="flex items-center justify-center gap-1.5 text-center text-xs text-slate-500">
          <Check size={13} /> {t('Reviews are saved on this device and sync to your account when you are signed in.')}
        </p>
      )}
    </div>
  );
}
