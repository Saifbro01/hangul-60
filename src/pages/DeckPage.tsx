import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookmarkCheck, Brain, CalendarClock, Layers, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import { Button, Card, EmptyState, ProgressBar, Tag } from '../components/ui';
import { KoreanPlayer } from '../components/AudioControls';
import type { ReviewRating } from '../types';
import { localDateKey } from '../lib/localDate';
import {
  buildDeckQueue,
  deckExample,
  deckStats,
  deckSummary,
  emptyReviewCard,
  intervalLabel,
  nextDeckQueue,
  type DeckCard,
} from '../lib/deck';

const RATINGS: { rating: ReviewRating; label: string; tone: string }[] = [
  { rating: 'again', label: 'Again', tone: 'border-red-400/30 bg-red-500/10 text-red-100 hover:bg-red-500/20' },
  { rating: 'hard', label: 'Hard', tone: 'border-amber-300/30 bg-amber-400/10 text-amber-100 hover:bg-amber-400/20' },
  { rating: 'good', label: 'Good', tone: 'border-accent/30 bg-accent/10 text-[#f1e1bd] hover:bg-accent/20' },
  { rating: 'easy', label: 'Easy', tone: 'border-emerald-300/30 bg-emerald-400/10 text-emerald-100 hover:bg-emerald-400/20' },
];

/**
 * Vocabulary Anki/SRS deck (/deck): flip cards from due review_cards, saved
 * words (added automatically) and fresh course words. Grading reuses the
 * Smart revision SM-2 schedule via recordReview, so /revision and /deck
 * always share one schedule.
 */
export default function DeckPage() {
  const { state, recordReview } = useProgress();
  const { t, settings } = useSettings();
  const today = localDateKey();
  const stats = deckStats(state, today);
  const planned = useMemo(() => buildDeckQueue(state, today), [state, today]);

  const [queue, setQueue] = useState<DeckCard[] | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [ratings, setRatings] = useState<ReviewRating[]>([]);

  const current = queue?.[0];
  const card = current ? state.reviews?.[current.korean] ?? emptyReviewCard(current.korean, today) : null;
  const example = current ? deckExample(current.korean) : null;
  const summary = deckSummary(ratings);
  const banglaFirst = settings.language === 'bn';

  const start = () => {
    setQueue(buildDeckQueue(state, today));
    setFlipped(false);
    setRatings([]);
  };

  const rate = (rating: ReviewRating) => {
    if (!current || !queue) return;
    recordReview(current.korean, rating);
    setRatings((prev) => [...prev, rating]);
    setFlipped(false);
    setQueue(nextDeckQueue(queue, rating));
  };

  const intervalText = (rating: ReviewRating) => {
    if (!card) return '';
    const label = intervalLabel(card, rating, today);
    return label === 'today' ? t('today') : label === '1 day' ? t('1 day') : t('{n} days', { n: Number(label.split(' ')[0]) });
  };

  return (
    <div className="space-y-5">
      <header className="glass-strong panel-sheen relative overflow-hidden rounded-[2rem] p-6 md:p-9">
        <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-jade/15 blur-3xl" aria-hidden="true" />
        <div className="relative">
          <p className="eyebrow flex items-center gap-2">
            <Layers size={12} /> {t('Vocabulary deck')}
          </p>
          <h1 className="mt-3 text-[2.5rem] font-semibold leading-[1.02] text-ivory md:text-[3rem]">
            {banglaFirst ? t('Your Anki-style deck') : <>Your <span className="italic gold-text">Anki-style</span> deck</>}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#a9a295]">
            {t('Saved words join automatically. Flip each card, grade honestly — Again, Hard, Good or Easy — and the spacing does the rest.')}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Tag tone={stats.due > 0 ? 'accent' : 'muted'}>{t('{n} due today', { n: stats.due })}</Tag>
            <Tag tone="muted">{t('{n} saved words', { n: stats.saved })}</Tag>
            <Tag tone="muted">{t('{n} cards in deck', { n: stats.totalCards })}</Tag>
          </div>
        </div>
      </header>

      {queue === null && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Card className="p-4">
            <CalendarClock size={18} className="text-electric" />
            <p className="mt-2 text-2xl font-semibold text-ivory">{stats.due}</p>
            <p className="text-xs text-slate-400">{t('Due today')}</p>
          </Card>
          <Card className="p-4">
            <BookmarkCheck size={18} className="text-accent" />
            <p className="mt-2 text-2xl font-semibold text-ivory">{stats.newSaved}</p>
            <p className="text-xs text-slate-400">{t('New saved words')}</p>
          </Card>
          <Card className="p-4">
            <Layers size={18} className="text-jade" />
            <p className="mt-2 text-2xl font-semibold text-ivory">{stats.totalCards}</p>
            <p className="text-xs text-slate-400">{t('Cards in deck')}</p>
          </Card>
          <Card className="p-4">
            <Brain size={18} className="text-amber-300" />
            <p className="mt-2 text-2xl font-semibold text-ivory">{stats.learned}</p>
            <p className="text-xs text-slate-400">{t('Words learned')}</p>
          </Card>
        </div>
      )}

      {queue === null ? (
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-ivory">{t("Today's session")}</h2>
              <p className="mt-1 text-sm text-slate-400">
                {planned.length > 0
                  ? t('{n} cards ready: due first, then saved, then new course words.', { n: planned.length })
                  : t('No cards ready yet. Save words in a lesson and they appear here.')}
              </p>
            </div>
            <Button onClick={start} disabled={planned.length === 0}>
              {t('Start deck session')} <ArrowRight size={16} />
            </Button>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            <Link to="/saved" className="rounded-xl border border-white/10 bg-white/[.03] p-3 transition hover:bg-white/[.07] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent">
              <p className="text-sm font-semibold text-white">{t('Saved words')}</p>
              <p className="mt-0.5 text-xs text-slate-400">{t('Search, CSV and Anki export')}</p>
            </Link>
            <Link to="/revision" className="rounded-xl border border-white/10 bg-white/[.03] p-3 transition hover:bg-white/[.07] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent">
              <p className="text-sm font-semibold text-white">{t('Smart revision')}</p>
              <p className="mt-0.5 text-xs text-slate-400">{t('Weak skills and mistake words')}</p>
            </Link>
            <Link to="/challenge" className="rounded-xl border border-white/10 bg-white/[.03] p-3 transition hover:bg-white/[.07] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent">
              <p className="text-sm font-semibold text-white">{t('Daily challenge')}</p>
              <p className="mt-0.5 text-xs text-slate-400">{t("Today's mission and quiz")}</p>
            </Link>
          </div>
          {planned.length === 0 && (
            <EmptyState title={t('Deck is empty')} text={t('Bookmark words in a lesson or finish a quiz — your deck builds itself.')} />
          )}
        </Card>
      ) : current ? (
        <div className="mx-auto max-w-md space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Tag tone="accent">
              {current.source === 'due' ? t('Due review') : current.source === 'saved' ? t('Saved word') : t('New course word')}
            </Tag>
            <span className="text-xs text-slate-500">{t('{left} left · {done} reviewed', { left: queue.length, done: ratings.length })}</span>
          </div>
          <ProgressBar value={ratings.length + queue.length ? (ratings.length / (ratings.length + queue.length)) * 100 : 0} />

          <button
            onClick={() => setFlipped((v) => !v)}
            className="min-h-72 w-full rounded-3xl border border-white/10 bg-gradient-to-br from-charcoal to-navy p-8 text-center shadow-2xl transition hover:border-accent/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            aria-label={t('Flip card')}
          >
            {!flipped ? (
              <>
                <p className="korean text-6xl font-black">{current.korean}</p>
                <p className="mt-4 text-xs text-slate-500">{t('Tap to reveal')}</p>
              </>
            ) : (
              <div className="space-y-2">
                <p className="korean text-3xl font-bold text-ivory">{current.korean}</p>
                <p className="text-lg text-electric">{current.romanization}</p>
                <p className="text-base font-medium text-[#e9e2d5]">{banglaFirst ? current.bangla : current.english}</p>
                <p className="text-sm text-slate-400">{banglaFirst ? current.english : current.bangla}</p>
                {example && (
                  <div className="mx-auto mt-3 max-w-sm rounded-2xl border border-white/[.06] bg-white/[.025] px-4 py-3">
                    <p className="korean text-[15px] leading-relaxed text-[#e9e2d5]">{example.korean}</p>
                    <p className="mt-0.5 text-xs text-[#8f897d]">{banglaFirst ? example.bangla : example.english}</p>
                  </div>
                )}
              </div>
            )}
          </button>

          <div className="flex justify-center">
            <KoreanPlayer text={example ? `${current.korean}. ${example.korean}` : current.korean} compact autoPlay />
          </div>

          {flipped ? (
            <div className="grid grid-cols-4 gap-2">
              {RATINGS.map(({ rating, label, tone }) => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => rate(rating)}
                  className={`min-h-14 rounded-xl border px-2 py-2 text-center transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${tone}`}
                >
                  <span className="block text-sm font-bold">{t(label)}</span>
                  <span className="block text-[11px] opacity-80">{t('next: {label}', { label: intervalText(rating) })}</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-center text-xs text-slate-500">{t('Reveal the answer, then grade how it felt.')}</p>
          )}
        </div>
      ) : (
        <Card className="space-y-4 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-jade/15 text-jade">
            <Trophy size={26} />
          </div>
          <div>
            <p className="text-2xl font-semibold text-ivory">{t('Deck session complete')}</p>
            <p className="mt-1 text-sm text-slate-400">
              {t('You reviewed {n} cards with {p}% retention.', { n: summary.reviewed, p: summary.retention })}
            </p>
          </div>
          <div className="mx-auto grid max-w-md grid-cols-4 gap-2 text-center">
            {RATINGS.map(({ rating, label }) => (
              <div key={rating} className="rounded-xl border border-white/[.07] bg-white/[.025] px-2 py-3">
                <p className="text-lg font-semibold text-ivory">{summary[rating]}</p>
                <p className="text-[11px] text-slate-400">{t(label)}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <Button variant="secondary" onClick={start}>
              <RotateCcw size={16} /> {t('Another round')}
            </Button>
            <Link
              to="/challenge"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[linear-gradient(135deg,#f6e6bd,#d9b878_55%,#c19a5c)] px-4 py-2 text-sm font-bold text-[#191307] shadow-[0_12px_28px_-14px_rgba(217,184,120,.8)] transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Sparkles size={15} /> {t('Daily challenge')} <ArrowRight size={16} />
            </Link>
          </div>
        </Card>
      )}
    </div>
  );
}
