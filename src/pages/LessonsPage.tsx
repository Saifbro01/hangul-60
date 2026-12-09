import { Link } from 'react-router-dom';
import { CheckCircle2, Lock, Search } from 'lucide-react';
import { useState } from 'react';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import { LESSONS, MODULES } from '../data/lessons';
import { lessonDescription, lessonTitle } from '../lib/lessonText';
import { Card, Tag } from '../components/ui';

export default function LessonsPage() {
  const { state } = useProgress();
  const { settings } = useSettings();
  const language = settings.language;
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">The full course</p>
        <h1 className="mt-2 text-[2.4rem] font-semibold leading-tight text-ivory">All sixty <span className="italic gold-text">lessons</span></h1>
        <p className="mt-2 text-sm text-slate-400">Work through the days in order. Each lesson takes about 60 minutes.</p>
      </div>

      <Link
        to="/path"
        className="group flex items-center justify-between gap-3 rounded-2xl border border-accent/20 bg-accent/[.08] p-4 transition hover:bg-accent/[.14] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <span>
          <span className="block text-sm font-semibold text-ivory">Try the guided learning path</span>
          <span className="mt-0.5 block text-xs text-slate-400">Four stages, eight units and mixed practice with checkpoints.</span>
        </span>
        <span className="shrink-0 text-sm font-semibold text-accent">Open path →</span>
      </Link>

      <label className="flex items-center gap-2 rounded-xl border border-white/10 bg-charcoal px-4 py-2.5">
        <Search size={16} className="text-slate-500" />
        <input
          className="w-full bg-transparent text-sm outline-none placeholder:text-slate-500"
          placeholder="Search lessons by title or Korean word…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>

      {MODULES.map((m) => {
        const items = LESSONS.filter((l) => l.module === m.number).filter(
          (l) =>
            !q ||
            l.title.toLowerCase().includes(q) ||
            lessonTitle(l, language).toLowerCase().includes(q) ||
            l.vocabulary.some((v) => v.korean.includes(query.trim()) || v.english.toLowerCase().includes(q)),
        );
        return (
          <section key={m.number}>
            <h2 className="mb-3 text-lg font-bold">
              Module {m.number}: {m.title}{' '}
              <span className="text-sm font-normal text-slate-500">· Days {m.days[0]}–{m.days[1]}</span>
            </h2>

            {items.length === 0 ? (
              <Card>
                <p className="text-sm text-slate-400">
                  {LESSONS.some((l) => l.module === m.number)
                    ? 'No lessons match your search.'
                    : 'Coming in a later update. The content for this module has not been published yet.'}
                </p>
              </Card>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {items.map((l) => {
                  const lp = state.lessons[String(l.day)];
                  const completed = lp?.completed ?? false;
                  return (
                    <Link key={l.day} to={`/lesson/${l.day}`} className="group">
                      <Card className="h-full transition group-hover:-translate-y-0.5 group-hover:border-accent/40">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-xs text-slate-500">Day {l.day}</p>
                            <p className="mt-1 font-semibold">{lessonTitle(l, language)}</p>
                            <p className="mt-1 text-sm text-slate-400">{lessonDescription(l, language)}</p>
                          </div>
                          {completed ? (
                            <CheckCircle2 className="shrink-0 text-success" size={22} />
                          ) : (
                            <Lock className="shrink-0 text-slate-600" size={18} aria-hidden="true" />
                          )}
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2">
                          <Tag tone={lp?.reading ? 'success' : 'muted'}>Reading</Tag>
                          <Tag tone={lp?.listening ? 'success' : 'muted'}>Listening</Tag>
                          <Tag tone={lp?.speaking ? 'success' : 'muted'}>Speaking</Tag>
                          <Tag tone={lp?.quizBest != null && lp.quizBest >= 70 ? 'success' : 'muted'}>
                            Test {lp?.quizBest != null ? `${lp.quizBest}%` : '—'}
                          </Tag>
                        </div>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
