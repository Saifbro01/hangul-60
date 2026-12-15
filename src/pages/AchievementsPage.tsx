import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpenCheck,
  Bookmark,
  Check,
  Flame,
  Star,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import { Card, ProgressBar } from '../components/ui';
import { achievementsFor, type AchievementIcon, type AchievementTier } from '../lib/achievements';
import { studyStreak, TOTAL_LESSONS, completedDays, totalXp } from '../utils/progressState';
import { fetchAchievementDates, syncAchievements } from '../services/achievementsService';

const ICONS: Record<AchievementIcon, typeof Star> = {
  star: Star,
  flame: Flame,
  book: BookOpenCheck,
  award: Award,
  target: Target,
  zap: Zap,
  trophy: Trophy,
  bookmark: Bookmark,
};

const TIER_STYLES: Record<AchievementTier, { ring: string; glow: string; icon: string; label: string }> = {
  bronze: {
    ring: 'border-[#c98f5f]/35',
    glow: 'from-[#c98f5f]/[.16]',
    icon: 'text-[#e2b08a]',
    label: 'Bronze',
  },
  silver: {
    ring: 'border-[#b9c0c8]/30',
    glow: 'from-[#b9c0c8]/[.14]',
    icon: 'text-[#d6dbe1]',
    label: 'Silver',
  },
  gold: {
    ring: 'border-accent/45',
    glow: 'from-accent/[.20]',
    icon: 'text-accent',
    label: 'Gold',
  },
};

export default function AchievementsPage() {
  const { user, configured } = useAuth();
  const { state } = useProgress();
  const { t, settings } = useSettings();
  const [dates, setDates] = useState<Record<string, string>>({});
  const [syncNote, setSyncNote] = useState<'idle' | 'saved' | 'error'>('idle');

  const items = useMemo(() => achievementsFor(state), [state]);
  const unlocked = items.filter((item) => item.unlocked);
  const unlockedIds = unlocked.map((item) => item.id);
  const idsKey = unlockedIds.join(',');
  const signedIn = configured && !!user;

  useEffect(() => {
    const userId = signedIn ? user?.id : null;
    if (!userId) {
      setDates({});
      return;
    }
    let cancelled = false;
    fetchAchievementDates(userId)
      .then((stored) => {
        if (!cancelled) setDates(stored);
      })
      .catch(() => {
        if (!cancelled) setSyncNote('error');
      });
    return () => {
      cancelled = true;
    };
  }, [signedIn, user?.id]);

  useEffect(() => {
    const userId = signedIn ? user?.id : null;
    if (!userId) {
      setSyncNote('idle');
      return;
    }
    let cancelled = false;
    syncAchievements(userId, unlockedIds)
      .then(() => fetchAchievementDates(userId))
      .then((stored) => {
        // Refresh dates after syncing so long-earned achievements show their
        // real unlock date instead of "just now".
        if (!cancelled) {
          setDates(stored);
          setSyncNote('saved');
        }
      })
      .catch(() => {
        if (!cancelled) setSyncNote('error');
      });
    return () => {
      cancelled = true;
    };
    // idsKey captures the unlocked set without re-running on every progress tick.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signedIn, user?.id, idsKey]);

  const done = completedDays(state).length;
  const streak = studyStreak(state);
  const sorted = [...items].sort((a, b) => Number(b.unlocked) - Number(a.unlocked));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow flex items-center gap-2"><Trophy size={12} /> {t('Milestones')}</p>
          <h1 className="mt-2 text-[2.2rem] font-semibold leading-tight text-ivory md:text-[2.4rem]">{t('Achievements')}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">{t('Milestones on your Korean journey')}</p>
        </div>
        <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline">
          {t('Dashboard')} <ArrowRight size={14} />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label={t('Unlocked')} value={`${unlocked.length} / ${items.length}`} />
        <Stat label={t('Total XP')} value={String(totalXp(state))} />
        <Stat label={t('Lessons done')} value={`${done} / ${TOTAL_LESSONS}`} />
        <Stat label={t('Day streak')} value={String(streak)} />
      </div>

      <Card className="flex flex-wrap items-center justify-between gap-2 py-3.5">
        <p className="text-xs text-slate-400">
          {t('Every lesson, streak and saved word unlocks something here. Achievements are saved to your account when you are signed in.')}
        </p>
        <span
          className={`text-[11px] font-semibold ${
            syncNote === 'error' ? 'text-red-300' : 'text-jade'
          }`}
          aria-live="polite"
        >
          {signedIn
            ? syncNote === 'error'
              ? t('Could not sync achievements. They are still saved on this device.')
              : t('Saved to your account')
            : t('Saved on this device')}
        </span>
      </Card>

      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {sorted.map((item) => {
          const Icon = ICONS[item.icon];
          const tier = TIER_STYLES[item.tier];
          return (
            <li key={item.id}>
              <div
                className={`relative overflow-hidden rounded-2xl border p-4 transition ${
                  item.unlocked
                    ? `${tier.ring} bg-white/[.035]`
                    : 'border-white/[.06] bg-white/[.015]'
                }`}
              >
                {item.unlocked && (
                  <span className={`pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-gradient-to-br ${tier.glow} to-transparent blur-xl`} aria-hidden="true" />
                )}
                <div className="relative flex items-start gap-3">
                  <span
                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border ${
                      item.unlocked ? `${tier.ring} bg-white/[.04] ${tier.icon}` : 'border-white/[.06] text-slate-600'
                    }`}
                  >
                    <Icon size={20} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className={`text-sm font-semibold ${item.unlocked ? 'text-ivory' : 'text-slate-400'}`}>
                        {t(item.title)}
                      </h2>
                      {item.unlocked && <Check size={15} className="mt-0.5 shrink-0 text-jade" aria-label={t('Unlocked')} />}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">{t(item.description)}</p>
                    <div className="mt-3">
                      <ProgressBar value={item.percent} label={`${item.current} / ${item.target}`} />
                    </div>
                    <p className="mt-2 text-[10px] uppercase tracking-[.16em] text-slate-600">
                      {item.unlocked
                        ? dates[item.id]
                          ? new Date(dates[item.id]).toLocaleDateString(settings.language === 'bn' ? 'bn-BD' : 'en-GB')
                          : t('Unlocked')
                        : tier.label}
                    </p>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {!signedIn && (
        <Card className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-400">{t('Sign in to save your achievements to your account.')}</p>
          <Link to="/login" className="text-sm font-semibold text-accent hover:underline">{t('Sign in')}</Link>
        </Card>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[.03] p-3">
      <p className="text-[10px] font-bold uppercase tracking-[.16em] text-slate-500">{label}</p>
      <p className="mt-1 text-xl font-semibold text-ivory">{value}</p>
    </div>
  );
}
