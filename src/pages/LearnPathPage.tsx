import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, ChevronRight, Lock, Sparkles, Trophy } from 'lucide-react';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import { STAGES, UNITS, readCheckpointScore, stageProgress, unitProgress } from '../engine/curriculum';
import type { EngineStage, EngineUnit } from '../engine/types';
import { Card, ProgressBar, Tag } from '../components/ui';
import { lessonDescription, lessonTitle, stageDescription, stageTitle } from '../lib/lessonText';
import type { Language } from '../lib/i18n';

function StageTab({ stage, active, onClick, language }: { stage: EngineStage; active: boolean; onClick: () => void; language: Language }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 rounded-xl border px-3.5 py-2 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
        active
          ? 'border-accent/50 bg-accent/15 text-white'
          : 'border-white/10 bg-white/[.03] text-slate-400 hover:bg-white/[.06] hover:text-slate-200'
      }`}
    >
      <span className="block text-sm font-bold">{stageTitle(stage, language)}</span>
      <span className="korean block text-[11px] text-violet-300/80">{stage.korean}</span>
    </button>
  );
}

function UnitCard({ unit, language }: { unit: EngineUnit; language: Language }) {
  const { state } = useProgress();
  const { t } = useSettings();
  const progress = unitProgress(state, unit);
  const checkpoint = readCheckpointScore(unit.module);

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.16em] text-violet-300/80">
            {t('Module {n} · Days {from}–{to}', { n: unit.module, from: unit.days[0], to: unit.days[1] })}
          </p>
          <h3 className="mt-1 text-lg font-bold text-white">{unit.title}</h3>
        </div>
        {progress.unlocked ? (
          <Tag tone="success">{t('Unit complete')}</Tag>
        ) : (
          <Tag tone="muted">{t('{done}/{total} lessons', { done: progress.done, total: progress.total })}</Tag>
        )}
      </div>

      <ProgressBar value={progress.percent} label={t('{done} of {total} lessons complete', { done: progress.done, total: progress.total })} />

      <div className="grid grid-cols-1 gap-2">
        {unit.lessons.map((lesson) => {
          const lp = state.lessons[String(lesson.day)];
          const done = lp?.completed ?? false;
          return (
            <Link
              key={lesson.day}
              to={`/learn/${lesson.day}`}
              className="group flex items-center gap-3 rounded-xl border border-white/10 bg-white/[.025] px-3 py-2.5 transition hover:border-accent/40 hover:bg-white/[.06] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-xs font-bold ${done ? 'bg-success/15 text-green-300' : 'bg-white/5 text-slate-400'}`}>
                {done ? <CheckCircle2 size={16} /> : lesson.day}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-slate-100">{lessonTitle(lesson, language)}</span>
                <span className="block truncate text-xs text-slate-500">{lessonDescription(lesson, language)}</span>
              </span>
              <ChevronRight size={16} className="shrink-0 text-slate-600 transition group-hover:translate-x-0.5 group-hover:text-violet-300" />
            </Link>
          );
        })}
      </div>

      <div className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 ${progress.unlocked ? 'border-violet-300/25 bg-violet-400/[.07]' : 'border-white/10 bg-white/[.02]'}`}>
        <div className="flex items-center gap-2">
          {progress.unlocked ? <Trophy size={18} className="text-violet-200" /> : <Lock size={16} className="text-slate-500" />}
          <div>
            <p className="text-sm font-semibold text-slate-100">{unit.checkpoint.title}</p>
            <p className="text-xs text-slate-400">
              {progress.unlocked
                ? checkpoint
                  ? checkpoint.attempts === 1
                    ? t('Best {best}/{total} · {n} attempt', { best: checkpoint.best, total: checkpoint.total, n: checkpoint.attempts })
                    : t('Best {best}/{total} · {n} attempts', { best: checkpoint.best, total: checkpoint.total, n: checkpoint.attempts })
                  : t('Unlocked · not attempted yet')
                : t('Finish all {total} lessons to unlock', { total: progress.total })}
            </p>
          </div>
        </div>
        {progress.unlocked && (
          <Link
            to={`/checkpoint/${unit.module}`}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-gradient-to-r from-accent to-electric px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-accent/20 transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {t('Start checkpoint')} <ArrowRight size={15} />
          </Link>
        )}
      </div>
    </Card>
  );
}

export default function LearnPathPage() {
  const { state } = useProgress();
  const { settings, t } = useSettings();
  const language = settings.language;
  const [activeStage, setActiveStage] = useState(STAGES[0].id);
  const stage = STAGES.find((item) => item.id === activeStage) ?? STAGES[0];
  const stageStats = stageProgress(state, stage);
  const units = UNITS.filter((unit) => unit.stageId === stage.id);
  const allLessons = UNITS.flatMap((unit) => unit.lessons);
  const done = allLessons.filter((lesson) => state.lessons[String(lesson.day)]?.completed).length;
  const percent = allLessons.length > 0 ? Math.round((done / allLessons.length) * 100) : 0;

  return (
    <div className="space-y-5">
      <header className="glass-strong relative overflow-hidden rounded-3xl p-6 md:p-8">
        <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-accent/15 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-20 left-1/4 h-44 w-44 rounded-full bg-electric/10 blur-3xl" aria-hidden="true" />
        <div className="relative">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[.18em] text-violet-200/80">
            <Sparkles size={14} /> {t('Universal learning engine')}
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-gradient">{t('Learning Path')}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
            {t('Four stages, eight units and 60 days. Every lesson mixes listening, matching, translation, sentence order and typing.')}
          </p>
          <div className="mt-4 max-w-md">
            <ProgressBar value={percent} label={t('{done} of {total} lessons complete', { done, total: allLessons.length })} />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              to="/lessons"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[.04] px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/[.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <BookOpen size={16} /> {t('Classic lesson view')}
            </Link>
            <Link
              to="/practice"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[.04] px-4 py-2 text-sm font-semibold text-slate-200 transition hover:bg-white/[.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Trophy size={16} /> {t('Practice hub')}
            </Link>
          </div>
        </div>
      </header>

      <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label={t('Learning stages')}>
        {STAGES.map((item) => (
          <StageTab key={item.id} stage={item} active={item.id === stage.id} onClick={() => setActiveStage(item.id)} language={language} />
        ))}
      </div>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">
            {stageTitle(stage, language)} <span className="korean text-base font-medium text-violet-300/80">{stage.korean}</span>
          </h2>
          <p className="mt-1 text-sm text-slate-400">{stageDescription(stage, language)}</p>
        </div>
        <span className="text-xs font-semibold text-slate-400">
          {t('{done}/{total} lessons · {percent}%', { done: stageStats.done, total: stageStats.total, percent: stageStats.percent })}
        </span>
      </div>

      <div className="space-y-4">
        {units.map((unit) => (
          <UnitCard key={unit.id} unit={unit} language={language} />
        ))}
      </div>
    </div>
  );
}
