import { Link } from 'react-router-dom';
import { ArrowUpRight, Blocks, BookOpen, BookmarkCheck, BookOpenCheck, Brain, Compass, Ear, Flame, GraduationCap, Headphones, Keyboard, Layers, Mic, PenLine, ScrollText, Sparkles, Target, Zap, type LucideIcon } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';

type PracticeItem = {
  to: string;
  title: string;
  desc: string;
  meta: string;
  icon: LucideIcon;
  tone: string;
};

const REVIEW: PracticeItem[] = [
  {
    to: '/day61',
    title: 'Day 61+',
    desc: 'The daily TOPIK I session for course finishers.',
    meta: '12 questions · scenario · grammar',
    icon: Sparkles,
    tone: 'border-accent/20 bg-accent/[.04] hover:border-accent/40 hover:bg-accent/[.08] text-accent',
  },
  {
    to: '/revision',
    title: 'Smart revision',
    desc: 'Cards that return exactly when you are about to forget.',
    meta: 'Due cards · schedule',
    icon: Brain,
    tone: 'border-jade/20 bg-jade/[.04] hover:border-jade/40 hover:bg-jade/[.08] text-jade',
  },
  {
    to: '/deck',
    title: 'Vocabulary deck',
    desc: 'Anki-style flip cards from saved and course words.',
    meta: 'Due cards · Again/Hard/Good/Easy',
    icon: Layers,
    tone: 'border-jade/20 bg-jade/[.04] hover:border-jade/40 hover:bg-jade/[.08] text-jade',
  },
  {
    to: '/mistakes',
    title: 'Mistake Notebook',
    desc: 'Wrong answers and weak skills collected in one place.',
    meta: 'Weak words · insights',
    icon: Target,
    tone: 'border-amber-300/20 bg-amber-400/[.04] hover:border-amber-300/40 hover:bg-amber-400/[.08] text-amber-200',
  },
  {
    to: '/challenge',
    title: 'Daily challenge',
    desc: "Today's rotating mission plus eight mixed questions.",
    meta: 'Mission · 8 questions · bonus XP',
    icon: Flame,
    tone: 'border-orange-300/20 bg-orange-400/[.04] hover:border-orange-300/40 hover:bg-orange-400/[.08] text-orange-200',
  },
];

const LABS: PracticeItem[] = [
  {
    to: '/topik',
    title: 'TOPIK Mock Timer',
    desc: 'Timed TOPIK I-style mock exam: listening, vocabulary, grammar and reading.',
    meta: '20 questions · 25 minutes · auto-submit',
    icon: GraduationCap,
    tone: 'border-accent/20 bg-accent/[.04] hover:border-accent/40 hover:bg-accent/[.08] text-accent',
  },
  {
    to: '/eps',
    title: 'EPS-TOPIK Special',
    desc: 'Factory, safety and sign Korean for working in Korea, with a mini mock.',
    meta: '48 words · listening + reading · XP',
    icon: GraduationCap,
    tone: 'border-jade/20 bg-jade/[.04] hover:border-jade/40 hover:bg-jade/[.08] text-jade',
  },
  {
    to: '/speed',
    title: 'Flashcard Speed Round',
    desc: 'Match Korean words to their meanings against the clock.',
    meta: '60 seconds · combos · best score',
    icon: Zap,
    tone: 'border-orange-300/20 bg-orange-400/[.04] hover:border-orange-300/40 hover:bg-orange-400/[.08] text-orange-200',
  },
  {
    to: '/dictation',
    title: 'Listening Dictation',
    desc: 'Hear a Korean sentence, then build or type what you heard.',
    meta: '10 sentences · tiles or typing',
    icon: Ear,
    tone: 'border-accent/20 bg-accent/[.04] hover:border-accent/40 hover:bg-accent/[.08] text-accent',
  },
  {
    to: '/builder',
    title: 'Sentence Builder',
    desc: 'Read the meaning and tap the Korean words in order.',
    meta: '10 sentences · word tiles · combos',
    icon: Blocks,
    tone: 'border-jade/20 bg-jade/[.04] hover:border-jade/40 hover:bg-jade/[.08] text-jade',
  },
  {
    to: '/survival',
    title: 'Survival Korean',
    desc: 'Real-life Seoul and Busan phrases with quick quizzes.',
    meta: '10 scenarios · 80 phrases',
    icon: Compass,
    tone: 'border-orange-300/20 bg-orange-400/[.04] hover:border-orange-300/40 hover:bg-orange-400/[.08] text-orange-200',
  },
  {
    to: '/stories',
    title: 'Story mode',
    desc: 'Short original Korean stories with audio, translations and questions.',
    meta: '8 stories · 3 levels · XP',
    icon: BookOpen,
    tone: 'border-accent/20 bg-accent/[.04] hover:border-accent/40 hover:bg-accent/[.08] text-accent',
  },
  {
    to: '/drama',
    title: 'K-drama Dialogue',
    desc: 'Drama-style scenes: tap lines to listen, then quiz.',
    meta: '6 scenes · audio · XP',
    icon: BookOpen,
    tone: 'border-accent/20 bg-accent/[.04] hover:border-accent/40 hover:bg-accent/[.08] text-accent',
  },
  {
    to: '/writing',
    title: 'Handwriting practice',
    desc: 'Trace Hangul letters, syllables and words with your finger.',
    meta: '3 levels · score · XP',
    icon: PenLine,
    tone: 'border-accent/20 bg-accent/[.04] hover:border-accent/40 hover:bg-accent/[.08] text-accent',
  },
  {
    to: '/reading',
    title: 'Reading lab',
    desc: 'Build reading speed with sprints and short passages.',
    meta: 'Sprint · words · passages',
    icon: BookOpenCheck,
    tone: 'border-jade/20 bg-jade/[.04] hover:border-jade/40 hover:bg-jade/[.08] text-jade',
  },
  {
    to: '/typing',
    title: 'Typing trainer',
    desc: 'Korean 2-set keyboard and key sequences.',
    meta: '2-set keyboard drills',
    icon: Keyboard,
    tone: 'border-accent/20 bg-accent/[.04] hover:border-accent/40 hover:bg-accent/[.08] text-accent',
  },
  {
    to: '/keyboard',
    title: 'Korean keyboard practice',
    desc: 'Type words and sentences on the on-screen 2-set keyboard.',
    meta: '3 levels · timer · accuracy · XP',
    icon: Keyboard,
    tone: 'border-jade/20 bg-jade/[.04] hover:border-jade/40 hover:bg-jade/[.08] text-jade',
  },
  {
    to: '/listening',
    title: 'Listening lab',
    desc: 'Train your ear on sounds that are easy to mix up.',
    meta: '10 rounds · minimal pairs',
    icon: Headphones,
    tone: 'border-jade/20 bg-jade/[.04] hover:border-jade/40 hover:bg-jade/[.08] text-jade',
  },
  {
    to: '/speaking',
    title: 'Speaking lab',
    desc: 'Shadow lesson and survival sentences, then check yourself.',
    meta: 'Listen · shadow · speak',
    icon: Mic,
    tone: 'border-accent/20 bg-accent/[.04] hover:border-accent/40 hover:bg-accent/[.08] text-accent',
  },
  {
    to: '/grammar',
    title: 'Grammar reference',
    desc: 'Search every pattern from the 60 lessons.',
    meta: 'Patterns · examples · audio',
    icon: ScrollText,
    tone: 'border-jade/20 bg-jade/[.04] hover:border-jade/40 hover:bg-jade/[.08] text-jade',
  },
  {
    to: '/saved',
    title: 'Saved words',
    desc: 'Bookmarked words with search, CSV and Anki export.',
    meta: 'Bookmarks · CSV · Anki',
    icon: BookmarkCheck,
    tone: 'border-accent/20 bg-accent/[.04] hover:border-accent/40 hover:bg-accent/[.08] text-accent',
  },
];

function Tile({ item }: { item: PracticeItem }) {
  const { t } = useSettings();
  const Icon = item.icon;
  return (
    <Link
      to={item.to}
      className={`group flex flex-col rounded-2xl border p-4 transition duration-300 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${item.tone}`}
    >
      <div className="flex items-center justify-between">
        <span className="grid h-9 w-9 place-items-center rounded-xl border border-current/20 bg-white/[.04]">
          <Icon size={18} aria-hidden="true" />
        </span>
        <ArrowUpRight size={15} className="opacity-70 transition group-hover:translate-x-0.5 group-hover:opacity-100" aria-hidden="true" />
      </div>
      <h3 className="mt-3 text-[15px] font-semibold text-ivory">{t(item.title)}</h3>
      <p className="mt-1 text-[11px] leading-relaxed text-[#a9a295]">{t(item.desc)}</p>
      <span className="mt-3 text-[9px] font-bold uppercase tracking-[.14em] opacity-70">{t(item.meta)}</span>
    </Link>
  );
}

export default function PracticePage() {
  const { t } = useSettings();
  return (
    <div className="space-y-6">
      <header className="relative overflow-hidden rounded-[2rem] border border-[rgba(233,206,160,.14)] bg-[linear-gradient(125deg,rgba(217,184,120,.1),rgba(255,255,255,.015)_45%,rgba(131,183,163,.07))] p-6 md:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-accent/[.14] blur-3xl" aria-hidden="true" />
        <div className="relative">
          <p className="eyebrow flex items-center gap-2">
            <Target size={12} /> {t('Practise what you learn')}
          </p>
          <h1 className="mt-3 text-3xl font-semibold text-ivory md:text-4xl">{t('Practice Lab')}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#a9a295]">
            {t('Fix what you miss, then build reading, typing and real-life Korean.')}
          </p>
        </div>
      </header>

      <section>
        <h2 className="mb-3 text-xs font-bold uppercase tracking-[.2em] text-[#8f897d]">{t('Fix & review')}</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {REVIEW.map((item) => (
            <Tile key={item.to} item={item} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xs font-bold uppercase tracking-[.2em] text-[#8f897d]">{t('Labs')}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {LABS.map((item) => (
            <Tile key={item.to} item={item} />
          ))}
        </div>
      </section>

      <Link
        to="/lessons"
        className="flex items-center justify-between gap-3 rounded-2xl border border-white/[.07] bg-white/[.02] px-5 py-4 transition hover:border-accent/25 hover:bg-white/[.045] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <div>
          <p className="text-sm font-semibold text-ivory">{t('Want the full 60-day course?')}</p>
          <p className="mt-0.5 text-xs text-[#8f897d]">{t('Go back to Lessons and continue where you left off.')}</p>
        </div>
        <ArrowUpRight size={18} className="shrink-0 text-accent" aria-hidden="true" />
      </Link>
    </div>
  );
}
