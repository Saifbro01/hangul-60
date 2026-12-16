import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Lock, RotateCcw, Trophy } from 'lucide-react';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import { Button, Card, EmptyState, ProgressBar, Tag } from '../components/ui';
import { ExercisePlayer } from '../components/ExercisePlayer';
import {
  PASS_PERCENT,
  buildCheckpoint,
  getUnit,
  readCheckpointScore,
  saveCheckpointScore,
  unitProgress,
} from '../engine/curriculum';
import type { SessionResult } from '../engine/types';

export default function CheckpointPage() {
  const { module: moduleParam } = useParams();
  const moduleNum = Number(moduleParam);
  const unit = getUnit(moduleNum);
  const { state, recordSkills } = useProgress();
  const { t } = useSettings();
  const [result, setResult] = useState<SessionResult | null>(null);
  const [sessionKey, setSessionKey] = useState(0);
  const [best, setBest] = useState(() => (unit ? readCheckpointScore(unit.module) : null));

  const exercises = useMemo(() => (unit ? buildCheckpoint(unit.module) : []), [unit]);

  if (!unit) {
    return (
      <div className="space-y-4">
        <EmptyState title={t('Checkpoint not found')} text={t('This module does not have a checkpoint.')} />
        <Link to="/path" className="text-sm font-semibold text-accent">
          {t('Back to the learning path')}
        </Link>
      </div>
    );
  }

  const progress = unitProgress(state, unit);
  const percent = result && result.total > 0 ? Math.round((result.score / result.total) * 100) : 0;
  const passed = percent >= PASS_PERCENT;

  const finish = (session: SessionResult) => {
    setResult(session);
    recordSkills(session.results);
    setBest(saveCheckpointScore(unit.module, session.score, session.total));
  };

  const retry = () => {
    setResult(null);
    setSessionKey((value) => value + 1);
  };

  if (!progress.unlocked) {
    return (
      <div className="space-y-5">
        <Link
          to="/path"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 transition hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <ArrowLeft size={16} /> {t('Learning path')}
        </Link>
        <Card className="space-y-4 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-white/5 text-slate-400">
            <Lock size={26} />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-ivory">{unit.checkpoint.title}</h1>
            <p className="mt-1 text-sm text-slate-400">
              {t('Finish all {total} lessons in {title} to unlock this checkpoint. You have completed {done}.', { total: progress.total, title: unit.title, done: progress.done })}
            </p>
          </div>
          <ProgressBar value={progress.percent} />
          <Link
            to={`/learn/${unit.lessons[0]?.day ?? 1}`}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[linear-gradient(135deg,#f6e6bd,#d9b878_55%,#c19a5c)] px-4 py-2 text-sm font-bold text-[#191307] shadow-[0_12px_28px_-14px_rgba(217,184,120,.8)] transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {t('Continue lessons')} <ArrowRight size={16} />
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Link
        to="/path"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 transition hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <ArrowLeft size={16} /> Learning path
      </Link>

      <header className="glass-strong relative overflow-hidden rounded-3xl p-6 md:p-7">
        <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full bg-accent/15 blur-3xl" aria-hidden="true" />
        <div className="relative">
          <p className="eyebrow">
            {t('Module {n} checkpoint · Days {from}–{to}', { n: unit.module, from: unit.days[0], to: unit.days[1] })}
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-ivory md:text-3xl">{unit.checkpoint.title}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">{unit.checkpoint.description}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Tag tone="accent">{t('Pass mark {pass}%', { pass: PASS_PERCENT })}</Tag>
            {best && <Tag tone="muted">{best.attempts === 1 ? t('Best {best}/{total} · {n} attempt', { best: best.best, total: best.total, n: best.attempts }) : t('Best {best}/{total} · {n} attempts', { best: best.best, total: best.total, n: best.attempts })}</Tag>}
          </div>
        </div>
      </header>

      {result ? (
        <Card className="space-y-4 text-center">
          <div className={`mx-auto grid h-16 w-16 place-items-center rounded-2xl ${passed ? 'bg-jade/15 text-jade' : 'bg-amber-400/10 text-amber-300'}`}>
            <Trophy size={30} />
          </div>
          <div>
            <h2 className="text-2xl font-semibold text-ivory">{passed ? t('Checkpoint passed') : t('Almost there')}</h2>
            <p className="mt-1 text-sm text-slate-400">
              {t('You scored {score} of {total} ({percent}%).', { score: result.score, total: result.total, percent })}
            </p>
          </div>
          <ProgressBar value={percent} />
          {best && (
            <p className="text-sm text-slate-400">
              {t('Best score: {best}/{total}', { best: best.best, total: best.total })}
            </p>
          )}
          <div className="flex flex-wrap justify-center gap-2">
            <Button variant="secondary" onClick={retry}>
              <RotateCcw size={16} /> {t('Try again')}
            </Button>
            <Link
              to="/path"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[linear-gradient(135deg,#f6e6bd,#d9b878_55%,#c19a5c)] px-4 py-2 text-sm font-bold text-[#191307] shadow-[0_12px_28px_-14px_rgba(217,184,120,.8)] transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {t('Back to path')} <ArrowRight size={16} />
            </Link>
          </div>
        </Card>
      ) : exercises.length > 0 ? (
        <ExercisePlayer
          key={`cp-${unit.module}-${sessionKey}`}
          exercises={exercises}
          onComplete={finish}
          completeLabel={t('Finish checkpoint')}
          gentleHints={unit.module === 1}
        />
      ) : (
        <EmptyState title={t('Checkpoint coming soon')} text={t('This module does not have enough practice content for a checkpoint yet.')} />
      )}
    </div>
  );
}
