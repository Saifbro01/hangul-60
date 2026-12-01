import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Headphones, Mic, Sparkles } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { isSupabaseConfigured } from '../lib/supabase';
import { Button, Tag } from '../components/ui';
import { ShareButtons } from '../components/ShareButtons';
import { LESSONS, MODULES } from '../data/lessons';

export default function LandingPage() {
  const { user } = useAuth();
  const startHref = user || !isSupabaseConfigured ? '/dashboard' : '/login';

  return (
    <div className="min-h-dvh overflow-hidden bg-ink">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[480px] bg-[radial-gradient(ellipse_at_top,rgba(139,92,246,0.35),transparent_60%)]" />

      <header className="relative mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Link to="/" className="flex items-center gap-2 font-extrabold tracking-tight">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-accent to-electric">
            <Sparkles size={18} />
          </span>
          HANGUL 60
        </Link>
        <nav className="flex items-center gap-2">
          {!user && isSupabaseConfigured && (
            <Link to="/login" className="px-3 py-2 text-sm text-slate-300 hover:text-white">
              Log in
            </Link>
          )}
          <Link to={startHref}>
            <Button className="px-4 py-2">Start learning</Button>
          </Link>
        </nav>
      </header>

      <section className="relative mx-auto max-w-4xl px-5 pb-16 pt-12 text-center md:pt-20">
        <div className="fade-up">
          <Tag>60 days · 60 minutes a day · Bangla + English + Korean</Tag>
        </div>
        <h1 className="fade-up delay-1 mt-6 text-4xl font-black leading-tight md:text-6xl">
          Zero to Korean{' '}
          <span className="gradient-text bg-gradient-to-r from-accent via-electric to-accent bg-clip-text text-transparent">
            Conversation.
          </span>
        </h1>
        <p className="korean fade-up delay-2 mt-5 text-lg text-slate-300">한글부터 대화까지, 60일 완성</p>
        <p className="fade-up delay-2 mx-auto mt-4 max-w-2xl text-slate-400">
          Start with Hangul, the Korean alphabet. Every day you read, listen and speak for 20 minutes each, then take a
          short test. No Korean knowledge is needed.
        </p>
        <div className="fade-up delay-3 mt-8 flex justify-center gap-3">
          <Link to={startHref}>
            <Button className="glow px-6 py-3">
              Begin Day 1 <ArrowRight size={16} />
            </Button>
          </Link>
          <Link to="/lessons">
            <Button variant="secondary" className="px-6 py-3">
              See lessons
            </Button>
          </Link>
        </div>
      </section>

      <section className="relative mx-auto grid max-w-5xl gap-4 px-5 md:grid-cols-3">
        {[
          { icon: BookOpen, title: 'Reading', text: 'Hangul first, then romanization, Bangla pronunciation and English meaning.' },
          { icon: Headphones, title: 'Listening', text: 'Korean audio with normal and slow speed, plus listening questions.' },
          { icon: Mic, title: 'Speaking', text: 'Repeat, practise dialogues and try speaking challenges with instant text feedback.' },
        ].map(({ icon: Icon, title, text }, i) => (
          <div
            key={title}
            className={`fade-up delay-${i + 2} rounded-2xl border border-white/10 bg-charcoal/70 p-6 transition hover:-translate-y-1 hover:border-accent/40 hover:shadow-[0_10px_40px_-10px_rgba(139,92,246,0.5)]`}
          >
            <Icon className="text-electric" size={24} />
            <h3 className="mt-4 text-lg font-bold">{title}</h3>
            <p className="mt-2 text-sm text-slate-400">{text}</p>
          </div>
        ))}
      </section>

      <section className="relative mx-auto max-w-5xl px-5 py-16">
        <h2 className="text-2xl font-bold">Eight modules, 60 days</h2>
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {MODULES.map((m) => {
            const live = LESSONS.some((l) => l.module === m.number);
            return (
              <div key={m.number} className="flex items-center justify-between rounded-xl border border-white/10 bg-charcoal/60 px-5 py-4">
                <div>
                  <p className="text-xs text-slate-500">Module {m.number} · Days {m.days[0]}–{m.days[1]}</p>
                  <p className="font-semibold">{m.title}</p>
                </div>
                {live ? <Tag tone="success">Available</Tag> : <Tag tone="muted">Coming soon</Tag>}
              </div>
            );
          })}
        </div>
      </section>

      <section className="relative mx-auto max-w-5xl px-5 pb-16">
        <div className="rounded-2xl border border-white/10 bg-charcoal/60 p-6 text-center md:p-8">
          <h2 className="text-xl font-bold">Learn Korean with a friend</h2>
          <p className="mt-2 text-sm text-slate-400">Share the course with someone who wants to start from zero.</p>
          <div className="mt-5 flex justify-center">
            <ShareButtons text="I am learning Korean with HANGUL 60: 60 days, from Hangul to conversation. Join me!" />
          </div>
        </div>
      </section>

      <footer className="relative border-t border-white/10 px-5 py-8 text-center text-xs text-slate-500">
        HANGUL 60 · Made for Saif and every absolute beginner.
      </footer>
    </div>
  );
}
