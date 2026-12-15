import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BookmarkCheck, Download, Search, Trash2 } from 'lucide-react';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import { Card, EmptyState, useToast } from '../components/ui';
import { localDateKey } from '../lib/localDate';
import {
  bookmarksToAnkiTsv,
  bookmarksToCsv,
  downloadTextFile,
  savedWordsFilename,
} from '../lib/vocabExport';

/**
 * Every word the learner bookmarked, searchable and exportable to CSV
 * (Excel/Sheets) or Anki. Removing a word only toggles the bookmark.
 */
export default function SavedWordsPage() {
  const { state, toggleBookmark } = useProgress();
  const { t } = useSettings();
  const { show } = useToast();
  const [query, setQuery] = useState('');

  const words = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return state.bookmarks;
    return state.bookmarks.filter((word) =>
      [word.korean, word.romanization, word.bangla, word.english].some((value) =>
        value.toLowerCase().includes(needle),
      ),
    );
  }, [state.bookmarks, query]);

  const today = localDateKey();

  const exportCsv = () => {
    downloadTextFile(
      savedWordsFilename('saved-words', today),
      `\uFEFF${bookmarksToCsv(state.bookmarks)}`,
      'text/csv',
    );
    show(`${state.bookmarks.length} words exported as CSV.`, 'success');
  };

  const exportAnki = () => {
    downloadTextFile(
      savedWordsFilename('anki', today),
      bookmarksToAnkiTsv(state.bookmarks),
      'text/plain',
    );
    show(`${state.bookmarks.length} words exported for Anki.`, 'success');
  };

  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <Link to="/profile" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 transition hover:text-white">
          <ArrowLeft size={16} /> {t('Back')}
        </Link>
        <p className="eyebrow flex items-center gap-2">
          <BookmarkCheck size={12} /> {t('Saved words')}
        </p>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[2.1rem] font-semibold leading-tight text-ivory md:text-[2.5rem]">
              {t('Saved words')}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
              {t('Every word you bookmark lands here. Export the list to Excel, Google Sheets or Anki.')}
            </p>
          </div>
          <span className="rounded-full border border-accent/25 bg-accent/[.08] px-3 py-1 text-[11px] font-bold uppercase tracking-[.14em] text-[#e8cfa2]">
            {state.bookmarks.length} {t('words')}
          </span>
        </div>
      </header>

      <Card className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative flex-1">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('Search Korean, Bangla or English')}
              className="w-full rounded-xl border border-white/10 bg-black/20 py-2.5 pl-9 pr-3 text-sm text-ivory placeholder:text-slate-600 focus:border-accent/50 focus:outline-none"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={exportCsv}
              disabled={state.bookmarks.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[.03] px-3.5 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/[.07] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Download size={15} /> CSV
            </button>
            <button
              type="button"
              onClick={exportAnki}
              disabled={state.bookmarks.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[.03] px-3.5 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/[.07] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Download size={15} /> Anki
            </button>
          </div>
        </div>

        {state.bookmarks.length === 0 ? (
          <EmptyState
            title={t('No saved words yet')}
            text={t('Tap the bookmark icon on any word in a lesson, and it will appear here.')}
          />
        ) : words.length === 0 ? (
          <EmptyState title={t('Nothing matches that search')} text={t('Try a different word or clear the search.')} />
        ) : (
          <ul className="divide-y divide-white/[.06]">
            {words.map((word) => (
              <li key={word.korean} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                    <span className="korean text-lg text-ivory">{word.korean}</span>
                    {word.romanization && (
                      <span className="text-[11px] uppercase tracking-[.12em] text-[#8f897d]">{word.romanization}</span>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-sm text-[#a9a295]">
                    {word.bangla} · {word.english}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    toggleBookmark(word);
                    show(t('Removed from saved words.'), 'info');
                  }}
                  aria-label={`${t('Remove')} ${word.korean}`}
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-white/10 text-slate-500 transition hover:border-red-400/30 hover:bg-red-500/10 hover:text-red-300"
                >
                  <Trash2 size={15} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <div className="flex flex-wrap gap-4 text-sm">
        {state.bookmarks.length > 0 && (
          <Link to="/saved-practice" className="font-semibold text-accent hover:underline">
            {t('Practice saved words')}
          </Link>
        )}
        <Link to="/revision" className="text-slate-400 hover:text-white">
          {t('Smart revision')}
        </Link>
        <Link to="/lessons" className="text-slate-400 hover:text-white">
          {t('Browse lessons')}
        </Link>
      </div>
    </div>
  );
}
