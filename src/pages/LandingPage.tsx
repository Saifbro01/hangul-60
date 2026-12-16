import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, BookOpen, Headphones, Mic, Sparkles } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useProgress } from '../contexts/ProgressContext';
import { completedDays, TOTAL_LESSONS } from '../utils/progressState';
import { useSettings } from '../contexts/SettingsContext';
import { isSupabaseConfigured } from '../lib/supabase';
import { Button, Tag } from '../components/ui';
import { ShareButtons } from '../components/ShareButtons';
import { MODULES, hasWrittenLesson } from '../data/courseMeta';

const METHOD = [
  {
    icon: BookOpen,
    number: '01',
    title: 'Read the shape',
    text: 'Hangul first, then romanisation, Bangla pronunciation and English meaning — one clean layer at a time.',
  },
  {
    icon: Headphones,
    number: '02',
    title: 'Hear the rhythm',
    text: 'Native Korean audio at normal and slow speed, with listening questions that train your ear.',
  },
  {
    icon: Mic,
    number: '03',
    title: 'Speak it back',
    text: 'Repeat, practise dialogues and take speaking challenges with instant text feedback.',
  },
];

export default function LandingPage() {
  const { user } = useAuth();
  const { state } = useProgress();
  const doneCount = completedDays(state).length;
  const { t, settings } = useSettings();
  // Signed-out visitors on a cloud-enabled build must create an account first;
  // the label says so explicitly instead of the vague "Start learning".
  const signedOut = !user && isSupabaseConfigured;
  const startHref = signedOut ? '/login' : '/dashboard';
  const primaryLabel = signedOut ? 'Login or Signup' : user ? 'Continue learning' : 'Start learning';
  // A signed-in learner who finished the course should not be sent back to
  // Day 1: their forward path is the Day 61+ daily session.
  const finished = !signedOut && doneCount >= TOTAL_LESSONS;
  const heroHref = finished ? '/day61' : startHref;
  const heroLabel = signedOut
    ? 'Login or Signup'
    : finished
      ? 'Start Day 61+'
      : doneCount > 0
        ? 'Continue learning'
        : 'Begin Day 1';

  return (
    <div className="relative min-h-dvh overflow-hidden bg-ink">
      <div className="aurora-bg" aria-hidden="true" />
      <div className="rule-grid" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[620px] bg-[radial-gradient(ellipse_at_50%_-10%,rgba(217,184,120,.07),transparent_62%)]" aria-hidden="true" />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-6 sm:px-5 md:px-8">
        <Link to="/" className="flex shrink-0 items-center gap-2 sm:gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-2xl border border-accent/35 bg-[radial-gradient(circle_at_30%_20%,rgba(217,184,120,.22),rgba(255,255,255,.02))] shadow-[inset_0_1px_0_rgba(255,255,255,.18)] sm:h-11 sm:w-11">
            <span className="korean-display text-xl leading-none text-[#efd9a9]">ㅎ</span>
          </span>
          <span>
            <span className="block whitespace-nowrap font-display text-[16px] font-semibold tracking-[-.02em] text-ivory sm:text-lg">
              Hangul <span className="text-accent">60</span>
            </span>
            <span className="mt-0.5 hidden text-[8px] font-bold uppercase tracking-[.42em] text-[#a89a7c] sm:block">Seoul · Atelier</span>
          </span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2">
          <a href="#method" className="hidden px-3 py-2 text-[13px] font-semibold text-[#a9a295] transition hover:text-ivory sm:block">
            {t('Method')}
          </a>
          <a href="#curriculum" className="hidden px-3 py-2 text-[13px] font-semibold text-[#a9a295] transition hover:text-ivory sm:block">
            {t('Curriculum')}
          </a>
          <Link to={startHref}>
            <Button className="whitespace-nowrap px-3 py-2 text-[12px] sm:px-4 sm:text-[13px]">
              {t(primaryLabel)}
              <ArrowUpRight size={15} />
            </Button>
          </Link>
        </nav>
      </header>

      <main id="main-content" tabIndex={-1} className="relative z-10">
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-10 md:px-8 md:pb-24 md:pt-16 lg:grid-cols-[1.08fr_.92fr]">
          <div>
            <div className="fade-up inline-flex items-center gap-2 rounded-full border border-[rgba(233,206,160,.2)] bg-white/[.03] px-3 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_10px_rgba(217,184,120,.8)]" />
              <span className="eyebrow text-[9px] text-[#d9c8a5]">{t('60 days · 60 minutes · Three languages')}</span>
            </div>

            <h1 className="fade-up delay-1 mt-6 text-[clamp(2.6rem,7vw,4.9rem)] font-semibold leading-[.98] text-ivory">
              {settings.language === 'bn' ? t('From Hangul to conversation.') : <>From <span className="korean-display text-accent">한글</span><br />to <span className="italic text-gradient gradient-text">conversation.</span></>}
            </h1>

            <p className="fade-up delay-2 korean-display mt-5 text-lg text-[#cdbfa4]">한글부터 대화까지, 60일 완성</p>
            <p className="fade-up delay-2 mt-4 max-w-xl text-[15px] leading-relaxed text-[#a9a295]">
              {t('A quiet, structured Korean atelier. Sixty minutes a day — twenty each for reading, listening and speaking — then a short test. No Korean knowledge needed, only sixty days of showing up.')}
            </p>

            <div className="fade-up delay-3 mt-8 flex flex-wrap items-center gap-3">
              <Link to={heroHref}>
                <Button className="glow px-7 py-3.5 text-[15px]">
                  {t(heroLabel)} <ArrowRight size={17} />
                </Button>
              </Link>
              <Link to="/lessons">
                <Button variant="secondary" className="px-7 py-3.5 text-[15px]">
                  {t('See the lessons')}
                </Button>
              </Link>
            </div>

            {signedOut && (
              <p className="fade-up delay-3 mt-3 text-[12px] text-[#8f897d]">
                {t('Free account · email and password · your progress is saved on every device.')}
              </p>
            )}

            <div className="fade-up delay-4 mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 text-[12px] text-[#8f897d]">
              <span className="inline-flex items-center gap-2"><span className="h-px w-5 bg-accent/50" /> {t('60 guided days')}</span>
              <span className="inline-flex items-center gap-2"><span className="h-px w-5 bg-accent/50" /> {t('8 modules')}</span>
              <span className="inline-flex items-center gap-2"><span className="h-px w-5 bg-accent/50" /> {t('365 words')}</span>
              <span className="inline-flex items-center gap-2"><span className="h-px w-5 bg-accent/50" /> {t('Bangla + English')}</span>
            </div>
          </div>

          {/* Editorial hero object */}
          <div className="fade-up delay-3 relative mx-auto w-full max-w-[430px]">
            <div className="pointer-events-none absolute -inset-6 rounded-[2.5rem] bg-[radial-gradient(circle_at_50%_30%,rgba(217,184,120,.18),transparent_65%)] blur-2xl" aria-hidden="true" />
            <div className="glass-strong panel-sheen relative overflow-hidden rounded-[2rem] p-6 sm:p-7">
              <div className="flex items-start justify-between">
                <div>
                  <p className="eyebrow text-[9px] text-[#a89a7c]">{t('The sixty-day arc')}</p>
                  <p className="mt-2 font-display text-2xl font-semibold text-ivory">{t('Zero to speaking')}</p>
                </div>
                <span className="rounded-full border border-accent/25 bg-accent/[.08] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[.18em] text-[#e8cfa2]">
                  {t('Atelier')}
                </span>
              </div>

              <div className="relative mt-8 grid place-items-center">
                <svg viewBox="0 0 200 200" className="h-52 w-52 -rotate-90" aria-hidden="true">
                  <circle cx="100" cy="100" r="86" fill="none" stroke="rgba(255,255,255,.06)" strokeWidth="1.5" />
                  <circle cx="100" cy="100" r="70" fill="none" stroke="rgba(233,206,160,.12)" strokeWidth="1" />
                  <circle
                    cx="100"
                    cy="100"
                    r="86"
                    fill="none"
                    stroke="url(#hero-ring)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeDasharray="540"
                    strokeDashoffset="168"
                  />
                  <defs>
                    <linearGradient id="hero-ring" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#f6e8c8" />
                      <stop offset="55%" stopColor="#d9b878" />
                      <stop offset="100%" stopColor="#9c7842" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 grid place-items-center text-center">
                  <div>
                    <p className="stat-number text-[3.6rem] leading-none text-ivory">60</p>
                    <p className="mt-1 text-[9px] font-bold uppercase tracking-[.32em] text-[#a89a7c]">{t('Days')}</p>
                  </div>
                </div>
                <span className="absolute right-1 top-2 h-2 w-2 rounded-full bg-accent shadow-[0_0_12px_rgba(217,184,120,.9)]" />
              </div>

              <div className="mt-7 space-y-2.5">
                {[
                  ['Reading', 'Hangul, vocabulary, short passages'],
                  ['Listening', 'Native audio, normal and slow'],
                  ['Speaking', 'Repeat, dialogues, feedback'],
                ].map(([label, detail], i) => (
                  <div key={label} className="flex items-center justify-between gap-3 rounded-xl border border-white/[.06] bg-white/[.025] px-3.5 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="text-[9px] font-bold tabular-nums text-accent/70">0{i + 1}</span>
                      <span className="text-[12px] font-semibold text-[#e3dccd]">{t(label)}</span>
                    </div>
                    <span className="hidden text-[10px] text-[#8f897d] sm:block">{t(detail)}</span>
                  </div>
                ))}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/[.07] pt-4">
                <span className="text-[10px] uppercase tracking-[.22em] text-[#8f897d]">{t('Day 01 · Vowels')}</span>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#b3d7c9]">
                  <span className="h-1 w-1 rounded-full bg-jade" /> {t('Ready')}
                </span>
              </div>
            </div>

            <div className="float absolute -bottom-16 -left-4 hidden rounded-2xl border border-[rgba(233,206,160,.2)] bg-[rgba(10,10,14,.92)] px-4 py-3 shadow-2xl backdrop-blur sm:block">
              <p className="text-[9px] uppercase tracking-[.2em] text-[#8f897d]">{t('Today')}</p>
              <p className="korean-display mt-0.5 text-lg text-ivory">안녕하세요</p>
            </div>
          </div>
        </section>

        {/* Stat strip */}
        <section className="relative border-y border-[rgba(233,206,160,.1)] bg-white/[.012]">
          <div className="mx-auto grid max-w-6xl grid-cols-2 divide-x divide-white/[.06] px-5 md:grid-cols-4 md:px-8">
            {[
              ['60', 'guided days'],
              ['08', 'curated modules'],
              ['365', 'core words'],
              ['03', 'languages'],
            ].map(([value, label]) => (
              <div key={label} className="px-5 py-7 text-center first:pl-0 last:pr-0 md:py-9">
                <p className="stat-number text-3xl text-ivory md:text-4xl">{value}</p>
                <p className="mt-1 text-[10px] font-semibold uppercase tracking-[.22em] text-[#8f897d]">{t(label)}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Method */}
        <section id="method" className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">{t('The method')}</p>
              <h2 className="mt-3 max-w-xl text-3xl font-semibold text-ivory md:text-4xl">
                {t('Three senses, one small daily ritual.')}
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-[#a9a295]">
              {t('No noise, no endless feed. Each day asks for the same quiet hour — and gives back a language.')}
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {METHOD.map(({ icon: Icon, number, title, text }, i) => (
              <div
                key={title}
                className={`fade-up delay-${i + 1} glass panel-sheen group relative overflow-hidden rounded-3xl p-6 transition duration-300 hover:-translate-y-1 hover:border-accent/30`}
              >
                <div className="flex items-center justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl border border-accent/20 bg-accent/[.07] text-accent">
                    <Icon size={20} strokeWidth={1.7} />
                  </span>
                  <span className="font-display text-2xl text-[#4d4638]">{number}</span>
                </div>
                <h3 className="mt-6 text-xl font-semibold text-ivory">{t(title)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#a9a295]">{t(text)}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Curriculum */}
        <section id="curriculum" className="mx-auto max-w-6xl px-5 pb-16 md:px-8 md:pb-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">{t('The curriculum')}</p>
              <h2 className="mt-3 text-3xl font-semibold text-ivory md:text-4xl">{t('Eight modules, sixty days.')}</h2>
            </div>
            <Link to="/path" className="inline-flex items-center gap-2 text-sm font-semibold text-accent transition hover:text-[#f3e3bd]">
              {t('View the full path')} <ArrowUpRight size={15} />
            </Link>
          </div>

          <div className="mt-9 overflow-hidden rounded-3xl border border-[rgba(233,206,160,.12)]">
            {MODULES.map((m, i) => {
              const live = hasWrittenLesson(m.days[0]);
              return (
                <div
                  key={m.number}
                  className={`group flex items-center gap-4 px-5 py-5 transition-colors hover:bg-white/[.035] md:gap-6 md:px-7 ${
                    i > 0 ? 'border-t border-white/[.06]' : ''
                  }`}
                >
                  <span className="font-display text-lg text-[#6f6551] transition group-hover:text-accent md:text-xl">
                    {String(m.number).padStart(2, '0')}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-[#8f897d]">
                      {t('Days {from}–{to}', { from: m.days[0], to: m.days[1] })}
                    </p>
                    <p className="mt-0.5 truncate font-display text-lg font-semibold text-[#e9e2d5]">{t(m.title)}</p>
                  </div>
                  {live ? <Tag tone="success">{t('Available')}</Tag> : <Tag tone="muted">{t('Coming soon')}</Tag>}
                  <ArrowUpRight size={16} className="hidden text-[#8f897d] transition group-hover:text-accent sm:block" />
                </div>
              );
            })}
          </div>
        </section>

        {/* Closing invitation */}
        <section className="mx-auto max-w-6xl px-5 pb-16 md:px-8 md:pb-24">
          <div className="relative overflow-hidden rounded-[2rem] border border-[rgba(233,206,160,.2)] bg-[linear-gradient(120deg,rgba(217,184,120,.14),rgba(255,255,255,.02)_45%,rgba(131,183,163,.08))] p-8 md:p-12">
            <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-accent/15 blur-3xl" aria-hidden="true" />
            <div className="relative flex flex-col items-start justify-between gap-7 md:flex-row md:items-end">
              <div>
                <p className="eyebrow">{t('Your first letter')}</p>
                <h2 className="mt-3 max-w-xl text-3xl font-semibold text-ivory md:text-5xl">
                  {settings.language === 'bn' ? t('Begin with ㅏ. Finish in conversation.') : <>Begin with <span className="korean-display text-accent">ㅏ</span>. Finish in conversation.</>}
                </h2>
                <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#b6ae9e]">
                  {t('Sixty days from now, you will read a menu, greet a stranger and introduce yourself in Korean.')}
                </p>
              </div>
              <Link to={heroHref} className="shrink-0">
                <Button className="px-7 py-3.5 text-[15px]">
                  {t(heroLabel)} <ArrowRight size={17} />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-16 md:px-8">
          <div className="flex flex-col items-center justify-between gap-5 rounded-3xl border border-white/[.07] bg-white/[.02] p-6 text-center md:flex-row md:text-left">
            <div>
              <h2 className="text-lg font-semibold text-ivory">{t('Learn Korean with a friend')}</h2>
              <p className="mt-1 text-sm text-[#a9a295]">{t('Share the course with someone who wants to start from zero.')}</p>
            </div>
            <ShareButtons text={t('I am learning Korean with HANGUL 60: 60 days, from Hangul to conversation. Join me!')} />
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-[rgba(233,206,160,.09)] px-5 py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 text-center text-[11px] text-[#7e796e]">
          <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#a9a295]">
            <Sparkles size={13} className="text-accent/70" /> HANGUL 60
          </span>
          <span>{t('Made with love for every absolute beginner.')}</span>
          <span className="flex items-center gap-3">
            <Link to="/privacy" className="transition hover:text-ivory">{t('Privacy')}</Link>
            <span aria-hidden="true" className="text-[#4a463e]">·</span>
            <Link to="/terms" className="transition hover:text-ivory">{t('Terms')}</Link>
          </span>
        </div>
      </footer>
    </div>
  );
}
