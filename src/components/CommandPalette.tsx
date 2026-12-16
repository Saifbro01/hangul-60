import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Bookmark, Compass, ScrollText, Search } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';
import { QUICK_LINKS, SEARCH_INDEX, searchEntries, type SearchEntry, type SearchKind } from '../lib/searchIndex';

const KIND_ICON: Record<SearchKind, typeof BookOpen> = {
  lesson: BookOpen,
  word: Bookmark,
  page: Compass,
  grammar: ScrollText,
};

const KIND_LABEL: Record<SearchKind, string> = {
  lesson: 'Lesson',
  word: 'Word',
  page: 'Page',
  grammar: 'Grammar',
};

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Quick search over lessons, vocabulary and pages. Opens with Ctrl/Cmd + K or
 * the header button. Selecting a result only navigates; no data is changed.
 */
export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const { t, settings } = useSettings();
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  const results = useMemo<SearchEntry[]>(
    () => (query.trim() ? searchEntries(SEARCH_INDEX, query) : QUICK_LINKS),
    [query],
  );

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActive(0);
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  if (!open) return null;

  const selected = results[Math.min(active, Math.max(0, results.length - 1))];

  const go = (entry: SearchEntry | undefined) => {
    if (!entry) return;
    navigate(entry.to);
    onClose();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((value) => Math.min(results.length - 1, value + 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((value) => Math.max(0, value - 1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      go(selected);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center bg-black/70 p-3 pt-[10vh] backdrop-blur-sm sm:p-6 sm:pt-[12vh]"
      onMouseDown={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t('Search lessons, words and pages')}
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-accent/25 bg-[#0c0c11] shadow-[0_30px_80px_-20px_rgba(0,0,0,.9)]"
        onMouseDown={(event) => event.stopPropagation()}
        onKeyDown={onKeyDown}
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
          <Search size={18} className="shrink-0 text-accent" aria-hidden="true" />
          <input
            ref={inputRef}
            role="combobox"
            aria-expanded="true"
            aria-controls="command-results"
            aria-autocomplete="list"
            aria-activedescendant={selected ? `command-option-${selected.id}` : undefined}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('Search lessons, words and pages')}
            autoComplete="off"
            spellCheck={false}
            className="min-w-0 flex-1 bg-transparent text-sm text-ivory outline-none placeholder:text-[#6f6a60]"
          />
          <kbd className="hidden shrink-0 rounded border border-white/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#8f897d] sm:block">
            esc
          </kbd>
        </div>

        <ul id="command-results" role="listbox" aria-label={t('Results')} className="max-h-[52vh] overflow-y-auto p-2">
          {results.length === 0 && (
            <li className="px-3 py-8 text-center text-sm text-[#8f897d]">
              {t('No matches. Try a lesson title, a Korean word or a page.')}
            </li>
          )}
          {results.map((entry, index) => {
            const Icon = KIND_ICON[entry.kind];
            const subtitle = entry.kind === 'page' ? t(entry.subtitle) : settings.language === 'bn' ? entry.subtitleBn ?? entry.subtitle : entry.subtitle;
            return (
              <li key={entry.id} id={`command-option-${entry.id}`} role="option" aria-selected={index === active}>
                <button
                  type="button"
                  onClick={() => go(entry)}
                  onMouseEnter={() => setActive(index)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                    index === active ? 'bg-accent/[.12] text-ivory' : 'text-[#cfc8ba] hover:bg-white/[.04]'
                  }`}
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[.04] text-accent">
                    <Icon size={15} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{entry.kind === 'page' ? t(entry.title) : entry.title}</span>
                    <span className="block truncate text-[11px] text-[#8f897d]">{subtitle}</span>
                  </span>
                  <span className="shrink-0 text-[9px] font-bold uppercase tracking-[.14em] text-[#7c766a]">
                    {t(KIND_LABEL[entry.kind])}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center justify-between gap-3 border-t border-white/10 px-4 py-2 text-[10px] text-[#7c766a]">
          <span>{t('↑↓ to navigate · ↵ to open')}</span>
          <span>{query.trim() ? t('{n} results', { n: results.length }) : t('Quick links')}</span>
        </div>
      </div>
    </div>
  );
}
