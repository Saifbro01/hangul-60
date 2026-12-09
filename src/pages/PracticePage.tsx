import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, BookmarkCheck, BookOpenCheck, Brain, Compass, Flame, Keyboard, Target, type LucideIcon } from 'lucide-react';

type PracticeItem = {
  to: string;
  title: string;
  desc: string;
  meta: string;
  icon: LucideIcon;
  tone: string;
};

const ITEMS: PracticeItem[] = [
  {
    to: '/survival',
    title: 'Survival Korean',
    desc: 'Real-life Seoul and Busan scenarios with useful phrases and quick quizzes.',
    meta: '10 scenarios · 80 phrases',
    icon: Compass,
    tone: 'border-orange-300/20 bg-orange-400/[.04] hover:border-orange-300/40 hover:bg-orange-400/[.08] text-orange-200',
  },
  {
    to: '/reading',
    title: 'Reading Lab',
    desc: 'Build Hangul reading speed with syllable sprints and short passages.',
    meta: 'Sprint · words · passages',
    icon: BookOpenCheck,
    tone: 'border-jade/20 bg-jade/[.04] hover:border-jade/40 hover:bg-jade/[.08] text-jade',
  },
  {
    to: '/typing',
    title: 'Typing Trainer',
    desc: 'Learn the Korean 2-set keyboard and practise key sequences.',
    meta: '2-set keyboard drills',
    icon: Keyboard,
    tone: 'border-accent/20 bg-accent/[.04] hover:border-accent/40 hover:bg-accent/[.08] text-accent',
  },
  {
    to: '/revision',
    title: 'Smart Revision',
    desc: 'Spaced-repetition flashcards that return exactly when you are about to forget.',
    meta: 'Due cards · schedule',
    icon: Brain,
    tone: 'border-jade/20 bg-jade/[.04] hover:border-jade/40 hover:bg-jade/[.08] text-jade',
  },
  {
    to: '/mistakes',
    title: 'Mistake Notebook',
    desc: 'Every wrong answer collected in one place, with skill and module weakness reports.',
    meta: 'Weak words · insights',
    icon: Target,
    tone: 'border-amber-300/20 bg-amber-400/[.04] hover:border-amber-300/40 hover:bg-amber-400/[.08] text-amber-200',
  },
  {
    to: '/saved',
    title: 'Saved Words',
    desc: 'Your bookmarked words in one list, with search, CSV export and Anki import.',
    meta: 'Bookmarks · CSV · Anki',
    icon: BookmarkCheck,
    tone: 'border-accent/20 bg-accent/[.04] hover:border-accent/40 hover:bg-accent/[.08] text-accent',
  },
  {
    to: '/challenge',
    title: 'Daily Challenge',
    desc: "Eight mixed questions seeded from today's date. Retry for a higher best score.",
    meta: '8 questions · daily',
    icon: Flame,
    tone: 'border-orange-300/20 bg-orange-400/[.04] hover:border-orange-300/40 hover:bg-orange-400/[.08] text-orange-200',
  },
];

export default function PracticePage() {
  return (
    <div className="space-y-6">
      <header className="relative overflow-hidden rounded-[2rem] border border-[rgba(233,206,160,.14)] bg-[linear-gradient(125deg,rgba(217,184,120,.1),rgba(255,255,255,.015)_45%,rgba(131,183,163,.07))] p-6 md:p-9">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-accent/[.14] blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-jade/[.1] blur-3xl" aria-hidden="true" />
        <div className="relative">
          <p className="eyebrow flex items-center gap-2">
            <Target size={12} /> Practise what you learn
          </p>
          <h1 className="mt-3 text-4xl font-semibold text-ivory md:text-5xl">Practice Lab</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#a9a295]">
            Real-life Korean, reading, typing and revision — everything you need to turn lessons into skill.
          </p>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-2">
        {ITEMS.map(({ to, title, desc, meta, icon: Icon, tone }, i) => (
          <Link
            key={to}
            to={to}
            className={`group relative flex flex-col overflow-hidden rounded-3xl border p-5 transition duration-300 hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${tone}`}
          >
            <div className="flex items-start justify-between gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-2xl border border-current/20 bg-white/[.04]">
                <Icon size={21} aria-hidden="true" />
              </span>
              <span className="font-display text-lg text-white/20">{String(i + 1).padStart(2, '0')}</span>
            </div>
            <h2 className="mt-5 text-xl font-semibold text-ivory">{title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#a9a295]">{desc}</p>
            <div className="mt-auto flex items-center justify-between gap-3 pt-5">
              <span className="inline-flex items-center rounded-full border border-current/20 bg-white/[.04] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[.16em]">
                {meta}
              </span>
              <ArrowUpRight size={16} className="transition group-hover:translate-x-0.5" />
            </div>
          </Link>
        ))}
      </div>

      <Link
        to="/lessons"
        className="flex items-center justify-between gap-3 rounded-2xl border border-white/[.07] bg-white/[.02] px-5 py-4 transition hover:border-accent/25 hover:bg-white/[.045] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <div>
          <p className="text-sm font-semibold text-ivory">Want the full 60-day course?</p>
          <p className="mt-0.5 text-xs text-[#8f897d]">Go back to Lessons and continue where you left off.</p>
        </div>
        <ArrowRight size={18} className="shrink-0 text-accent" aria-hidden="true" />
      </Link>
    </div>
  );
}
