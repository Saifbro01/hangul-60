import { Bookmark, BookmarkCheck, Sparkles, Volume2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card } from './ui';
import { LESSONS } from '../data/lessons';
import { wordOfDay } from '../lib/wordOfDay';
import { localDateKey } from '../lib/localDate';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import { useKoreanAudio } from '../hooks/useKoreanAudio';

/**
 * Word of the day — the same course word for every learner today.
 * Deterministic from the local date (see lib/wordOfDay), with audio and
 * one-tap save into the existing saved-words (bookmarks) system.
 */
export function WordOfDayCard() {
  const { t, settings } = useSettings();
  const { state, toggleBookmark } = useProgress();
  const { speak, supported } = useKoreanAudio();

  const today = wordOfDay(LESSONS, localDateKey());
  if (!today) return null;

  const { vocab, lessonDay, example } = today;
  const saved = state.bookmarks.some((b) => b.korean === vocab.korean);
  const banglaFirst = settings.language === 'bn';

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="eyebrow inline-flex items-center gap-1.5 text-accent/90">
            <Sparkles size={13} /> {t('Word of the day')}
          </p>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="korean-display text-4xl font-semibold leading-none text-ivory md:text-5xl">
              {vocab.korean}
            </span>
            {vocab.romanization && (
              <span className="text-sm italic text-[#a9a295]">{vocab.romanization}</span>
            )}
          </div>
          <p className="mt-2 text-base font-medium text-[#e9e2d5]">
            {banglaFirst ? vocab.bangla : vocab.english}
          </p>
          <p className="text-sm text-[#a9a295]">{banglaFirst ? vocab.english : vocab.bangla}</p>
          {example && (
            <div className="mt-3 rounded-2xl border border-white/[.06] bg-white/[.025] px-4 py-3">
              <p className="korean text-[15px] leading-relaxed text-[#e9e2d5]">{example.korean}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#8f897d]">
                {banglaFirst ? example.bangla : example.english}
              </p>
            </div>
          )}
          <Link
            to={`/lesson/${lessonDay}`}
            className="mt-3 inline-flex min-h-11 items-center text-xs font-semibold text-accent hover:underline"
          >
            {t('From Day {day}', { day: lessonDay })}
          </Link>
        </div>

        <div className="flex shrink-0 flex-col gap-2">
          {supported && (
            <button
              type="button"
              onClick={() => speak(example ? `${vocab.korean}. ${example.korean}` : vocab.korean)}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-accent/30 bg-accent/[.08] px-4 text-xs font-semibold text-accent transition hover:bg-accent/[.15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Volume2 size={15} /> {t('Listen')}
            </button>
          )}
          <button
            type="button"
            onClick={() => toggleBookmark(vocab)}
            aria-pressed={saved}
            className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              saved
                ? 'border-jade/40 bg-jade/[.1] text-jade'
                : 'border-white/10 bg-white/[.03] text-[#ddd6c8] hover:bg-white/[.07]'
            }`}
          >
            {saved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
            {saved ? t('Saved') : t('Save word')}
          </button>
        </div>
      </div>
    </Card>
  );
}
