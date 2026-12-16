import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronDown, ScrollText, Search, Volume2 } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';
import { useKoreanAudio } from '../hooks/useKoreanAudio';
import { Card } from '../components/ui';
import { MODULES } from '../data/lessons';
import { GRAMMAR_ENTRIES, searchGrammar, type GrammarEntry } from '../lib/grammar';

function Entry({
  entry,
  open,
  onToggle,
  onPlay,
}: {
  entry: GrammarEntry;
  open: boolean;
  onToggle: () => void;
  onPlay: (korean: string) => void;
}) {
  const { t, settings } = useSettings();
  const bn = settings.language === 'bn';
  const title = bn && entry.titleBn ? entry.titleBn : entry.title;
  const panelId = `grammar-day-${entry.day}`;

  return (
    <Card className="!p-0 overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex w-full items-center gap-3 px-5 py-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-semibold text-ivory">{title}</span>
          <span className="mt-0.5 block text-[11px] uppercase tracking-[.14em] text-[#8f897d]">
            {t('Day {day} · {module}', { day: entry.day, module: t(entry.moduleTitle) })}
          </span>
        </span>
        <ChevronDown
          size={18}
          aria-hidden="true"
          className={`shrink-0 text-accent transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div id={panelId} className="space-y-4 border-t border-white/[.06] px-5 py-4">
          <p className="text-sm leading-relaxed text-[#cfc9ba]">{bn ? entry.explainBn : entry.explainEn}</p>

          <ul className="space-y-2">
            {entry.examples.map((example) => (
              <li
                key={example.korean}
                className="flex items-start gap-3 rounded-2xl border border-white/[.06] bg-white/[.02] px-4 py-3"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-semibold text-ivory">{example.korean}</span>
                  <span className="mt-0.5 block text-xs text-[#a9a295]">
                    {bn ? example.bangla : example.english}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => onPlay(example.korean)}
                  aria-label={t('Play sound')}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-accent/25 text-accent transition hover:bg-accent/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <Volume2 size={16} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>

          <Link
            to={`/learn/${entry.day}`}
            className="inline-block text-sm font-semibold text-accent hover:underline"
          >
            {t('Open Day {day} lesson', { day: entry.day })}
          </Link>
        </div>
      )}
    </Card>
  );
}

export default function GrammarPage() {
  const { t } = useSettings();
  const { speak } = useKoreanAudio();
  const [params] = useSearchParams();

  const [query, setQuery] = useState(() => params.get('q') ?? '');
  const [module, setModule] = useState(0);
  const [openDay, setOpenDay] = useState<number | null>(() => {
    const day = Number(params.get('day'));
    return Number.isInteger(day) && day > 0 ? day : null;
  });
  const listRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => searchGrammar(GRAMMAR_ENTRIES, query, module), [query, module]);

  // Arriving from Ctrl+K with ?day= opens that entry; bring it into view once.
  useEffect(() => {
    if (openDay === null) return;
    document.getElementById(`grammar-day-${openDay}`)?.scrollIntoView({ block: 'center' });
    // Only on first mount, not on every toggle.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-6">
      <header className="relative overflow-hidden rounded-[2rem] border border-[rgba(233,206,160,.14)] bg-[linear-gradient(125deg,rgba(217,184,120,.1),rgba(255,255,255,.015)_45%,rgba(131,183,163,.07))] p-6 md:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-accent/[.14] blur-3xl" aria-hidden="true" />
        <div className="relative">
          <p className="eyebrow flex items-center gap-2">
            <ScrollText size={12} /> {t('Every pattern, one place')}
          </p>
          <h1 className="mt-3 text-3xl font-semibold text-ivory md:text-4xl">{t('Grammar reference')}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#a9a295]">
            {t('Search every grammar pattern from the 60 lessons by Korean, English or Bangla, then open the lesson it came from.')}
          </p>
        </div>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8f897d]" />
          <span className="sr-only">{t('Search grammar')}</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('Search grammar — try 은/는, topic, টপিক…')}
            className="w-full rounded-full border border-white/10 bg-white/[.03] py-3 pl-11 pr-4 text-sm text-ivory placeholder:text-[#8f897d] focus:border-accent/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
        </label>
        <label className="sm:w-56">
          <span className="sr-only">{t('Module')}</span>
          <select
            value={module}
            onChange={(event) => setModule(Number(event.target.value))}
            className="w-full rounded-full border border-white/10 bg-white/[.03] px-4 py-3 text-sm text-ivory focus:border-accent/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent [&>option]:bg-[#171512]"
          >
            <option value={0}>{t('All modules')}</option>
            {MODULES.map((item) => (
              <option key={item.number} value={item.number}>
                {t('Module {n} · {title}', { n: item.number, title: t(item.title) })}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="text-xs uppercase tracking-[.14em] text-[#8f897d]" role="status">
        {t('{n} grammar patterns', { n: results.length })}
      </p>

      {results.length === 0 ? (
        <Card className="space-y-2">
          <p className="font-bold text-ivory">{t('No grammar pattern matches.')}</p>
          <p className="text-sm text-[#a9a295]">
            {t('Try the Korean pattern itself, a word from the explanation, or clear the module filter.')}
          </p>
        </Card>
      ) : (
        <div ref={listRef} className="space-y-3">
          {results.map((entry) => (
            <Entry
              key={entry.day}
              entry={entry}
              open={openDay === entry.day}
              onToggle={() => setOpenDay(openDay === entry.day ? null : entry.day)}
              onPlay={speak}
            />
          ))}
        </div>
      )}
    </div>
  );
}
