import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ChevronDown, Circle, Compass, Search } from 'lucide-react';
import { useState } from 'react';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import { LESSONS, MODULES } from '../data/lessons';
import { lessonTitle } from '../lib/lessonText';
import { completedDays } from '../utils/progressState';
import { Button, Card, Tag } from '../components/ui';

export default function LessonsPage() {
  const { state } = useProgress();
  const { settings, t } = useSettings();
  const language = settings.language;
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  const completedSet = new Set(completedDays(state));
  const nextDay = LESSONS.find((lesson) => !completedSet.has(lesson.day))?.day ?? null;
  const activeModule = MODULES.find((m) => nextDay != null && nextDay >= m.days[0] && nextDay <= m.days[1])?.number ?? 1;

  const [openModules, setOpenModules] = useState<number[]>([activeModule]);
  const searching = q.length > 0;
  const isOpen = (number: number) => searching || openModules.includes(number);
  const toggle = (number: number) =>
    setOpenModules((prev) => (prev.includes(number) ? prev.filter((n) => n !== number) : [...prev, number]));

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow">{t('The full course')}</p>
        <h1 className="mt-2 text-[2.1rem] font-semibold leading-tight text-ivory md:text-[2.4rem]">
          {language === 'bn' ? t('All sixty lessons') : <>All sixty <span className="italic gold-text">lessons</span></>}
        </h1>
        <p className="mt-2 max-w-xl text-sm text-[#a9a295]">
          {t('Work through the days in order. Each lesson takes about 60 minutes.')}
        </p>
      </div>

      {completedSet.size === 0 && (
        <Card className="flex flex-wrap items-center justify-between gap-3 border-accent/25 bg-accent/[.06] p-4">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ivory">{t('New here? Start with Day 1')}</p>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-[#a9a295]">
              {t('No lesson is locked - you can open anything. Begin with Day 1; the next day is marked "Start here".')}
            </p>
          </div>
          <Link to="/learn/1">
            <Button className="px-5 py-2.5">
              {t('Start Day 1')} <ArrowRight size={15} />
            </Button>
          </Link>
        </Card>
      )}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Link
          to="/path"
          className="flex min-w-0 flex-1 items-center justify-between gap-3 rounded-2xl border border-accent/20 bg-accent/[.07] px-4 py-3 transition hover:bg-accent/[.12] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-ivory">{t('Try the guided learning path')}</span>
            <span className="mt-0.5 block truncate text-[11px] text-[#a9a295]">
              {t('Four stages, eight units and mixed practice.')}
            </span>
          </span>
          <ArrowRight size={16} className="shrink-0 text-accent" aria-hidden="true" />
        </Link>
      </div>

      <label className="flex min-h-11 items-center gap-2 rounded-xl border border-white/10 bg-charcoal px-4 py-2.5">
        <Search size={16} className="shrink-0 text-slate-500" aria-hidden="true" />
        <input
          className="w-full bg-transparent text-sm outline-none placeholder:text-slate-500"
          placeholder={t('Search lessons by title or Korean word…')}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label={t('Search lessons')}
        />
      </label>

      <Card className="p-0">
        <div className="divide-y divide-white/[.06]">
          {MODULES.map((m) => {
            const total = m.days[1] - m.days[0] + 1;
            const items = LESSONS.filter((l) => l.module === m.number).filter(
              (l) =>
                !q ||
                l.title.toLowerCase().includes(q) ||
                lessonTitle(l, language).toLowerCase().includes(q) ||
                l.vocabulary.some((v) => v.korean.includes(query.trim()) || v.english.toLowerCase().includes(q)),
            );
            const doneInModule = LESSONS.filter((l) => l.module === m.number && completedSet.has(l.day)).length;
            const open = isOpen(m.number);

            if (searching && items.length === 0) return null;

            return (
              <section key={m.number}>
                <button
                  type="button"
                  onClick={() => toggle(m.number)}
                  aria-expanded={open}
                  aria-controls={`module-${m.number}`}
                  className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-white/[.03] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                >
                  <span
                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl border text-[11px] font-semibold tabular-nums ${
                      m.number === activeModule
                        ? 'border-accent/35 bg-accent/[.12] text-[#efd9a9]'
                        : 'border-white/[.07] bg-white/[.03] text-[#8f897d]'
                    }`}
                  >
                    {String(m.number).padStart(2, '0')}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-[#e9e2d5]">{m.title}</span>
                    <span className="mt-0.5 block text-[11px] text-[#8f897d]">
                      Days {m.days[0]}–{m.days[1]} · {doneInModule}/{total} {t('done')}
                    </span>
                  </span>
                  {m.number === activeModule && !searching && <Tag tone="success">{t('Now')}</Tag>}
                  <ChevronDown
                    size={17}
                    className={`shrink-0 text-[#8f897d] transition-transform ${open ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>

                {open && (
                  <div id={`module-${m.number}`} className="grid gap-1.5 px-4 pb-4 md:grid-cols-2">
                    {items.length === 0 ? (
                      <p className="rounded-xl border border-dashed border-white/10 p-4 text-sm text-[#8f897d] md:col-span-2">
                        {t('No lessons match your search.')}
                      </p>
                    ) : (
                      items.map((l) => {
                        const lp = state.lessons[String(l.day)];
                        const completed = lp?.completed ?? false;
                        const isNext = l.day === nextDay;
                        return (
                          <Link
                            key={l.day}
                            to={`/learn/${l.day}`}
                            className={`group flex min-h-14 items-center gap-3 rounded-xl border px-3.5 py-2.5 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                              isNext
                                ? 'border-accent/35 bg-accent/[.06] hover:bg-accent/[.1]'
                                : 'border-white/[.05] bg-white/[.02] hover:border-accent/25 hover:bg-white/[.045]'
                            }`}
                          >
                            <span className="min-w-0 flex-1">
                              <p className="text-[10px] font-semibold uppercase tracking-[.14em] text-[#7e796e]">Day {l.day}</p>
                              <p className="mt-0.5 truncate text-sm font-semibold text-[#e9e2d5]">{lessonTitle(l, language)}</p>
                              {isNext && !completed && (
                                <span className="mt-1.5 inline-flex">
                                  <Tag tone="success">{t('Start here')}</Tag>
                                </span>
                              )}
                            </span>
                            {completed ? (
                              <CheckCircle2 className="shrink-0 text-jade" size={18} aria-label={t('Completed')} />
                            ) : isNext ? (
                              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-accent text-[#191307]" aria-hidden="true">
                                <ArrowRight size={14} />
                              </span>
                            ) : (
                              <Circle className="shrink-0 text-white/15" size={14} aria-hidden="true" />
                            )}
                          </Link>
                        );
                      })
                    )}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </Card>

      <p className="flex items-center gap-2 text-xs text-[#8f897d]">
        <Compass size={14} className="text-accent" aria-hidden="true" />
        {t('Every lesson stays open. The next day is always marked.')}
      </p>
    </div>
  );
}
