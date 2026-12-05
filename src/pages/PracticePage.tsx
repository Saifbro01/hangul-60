import { Link } from 'react-router-dom';
import { ArrowRight, BookOpenCheck, Brain, Compass, Flame, Keyboard, Target, type LucideIcon } from 'lucide-react';

type PracticeItem = {
  to: string;
  title: string;
  desc: string;
  meta: string;
  icon: LucideIcon;
  card: string;
  iconColor: string;
  chip: string;
};

const ITEMS: PracticeItem[] = [
  {
    to: '/survival',
    title: 'Survival Korean',
    desc: 'Real-life Seoul and Busan scenarios with useful phrases and quick quizzes.',
    meta: '10 scenarios · 80 phrases',
    icon: Compass,
    card: 'border-orange-300/20 bg-orange-400/[.06] hover:bg-orange-400/[.12]',
    iconColor: 'text-orange-200',
    chip: 'bg-orange-400/20 text-orange-100',
  },
  {
    to: '/reading',
    title: 'Reading Lab',
    desc: 'Build Hangul reading speed with syllable sprints and short passages.',
    meta: 'Sprint · words · passages',
    icon: BookOpenCheck,
    card: 'border-violet-300/20 bg-violet-400/[.06] hover:bg-violet-400/[.12]',
    iconColor: 'text-violet-200',
    chip: 'bg-violet-400/20 text-violet-100',
  },
  {
    to: '/typing',
    title: 'Typing Trainer',
    desc: 'Learn the Korean 2-set keyboard and practise key sequences.',
    meta: '2-set keyboard drills',
    icon: Keyboard,
    card: 'border-blue-300/20 bg-blue-400/[.06] hover:bg-blue-400/[.12]',
    iconColor: 'text-blue-200',
    chip: 'bg-blue-400/20 text-blue-100',
  },
  {
    to: '/revision',
    title: 'Smart Revision',
    desc: 'Spaced-repetition flashcards that return exactly when you are about to forget.',
    meta: 'Due cards · schedule',
    icon: Brain,
    card: 'border-emerald-300/20 bg-emerald-400/[.06] hover:bg-emerald-400/[.12]',
    iconColor: 'text-emerald-200',
    chip: 'bg-emerald-400/20 text-emerald-100',
  },
  {
    to: '/mistakes',
    title: 'Mistake Notebook',
    desc: 'Every wrong answer collected in one place, with skill and module weakness reports.',
    meta: 'Weak words · insights',
    icon: Target,
    card: 'border-amber-300/20 bg-amber-400/[.06] hover:bg-amber-400/[.12]',
    iconColor: 'text-amber-200',
    chip: 'bg-amber-400/20 text-amber-100',
  },
  {
    to: '/challenge',
    title: 'Daily Challenge',
    desc: 'Eight mixed questions seeded from today\'s date. Retry for a higher best score.',
    meta: '8 questions · daily',
    icon: Flame,
    card: 'border-orange-300/20 bg-orange-400/[.06] hover:bg-orange-400/[.12]',
    iconColor: 'text-orange-200',
    chip: 'bg-orange-400/20 text-orange-100',
  },
];

export default function PracticePage() {
  return (
    <div className="space-y-5">
      <header className="glass-strong relative overflow-hidden rounded-3xl p-6 md:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-electric/10 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-40 w-40 rounded-full bg-accent/10 blur-3xl" aria-hidden="true" />
        <div className="relative">
          <p className="text-xs font-semibold uppercase tracking-[.18em] text-violet-200/80">Practise what you learn</p>
          <h1 className="mt-1 flex items-center gap-2 text-3xl font-extrabold text-gradient">
            <Target size={26} className="text-violet-300" aria-hidden="true" /> Practice Lab
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
            Real-life Korean, reading, typing and revision — everything you need to turn lessons into skill.
          </p>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-2">
        {ITEMS.map(({ to, title, desc, meta, icon: Icon, card, iconColor, chip }) => (
          <Link
            key={to}
            to={to}
            className={'group relative flex flex-col rounded-2xl border p-5 transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ' + card}
          >
            <div className="flex items-start justify-between gap-3">
              <span className={'grid h-11 w-11 place-items-center rounded-xl bg-white/5 ' + iconColor}>
                <Icon size={22} aria-hidden="true" />
              </span>
              <ArrowRight size={18} className={'mt-1 shrink-0 text-slate-400 transition group-hover:translate-x-1 ' + iconColor} aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-white">{title}</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-400">{desc}</p>
            <span className={'mt-4 inline-flex w-fit items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ' + chip}>{meta}</span>
          </Link>
        ))}
      </div>

      <Link
        to="/lessons"
        className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[.03] px-5 py-4 transition hover:bg-white/[.06] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <div>
          <p className="text-sm font-semibold text-white">Want the full 60-day course?</p>
          <p className="mt-0.5 text-xs text-slate-400">Go back to Lessons and continue where you left off.</p>
        </div>
        <ArrowRight size={18} className="shrink-0 text-violet-300" aria-hidden="true" />
      </Link>
    </div>
  );
}
