import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Flame, Gift, Plus, Target } from 'lucide-react';
import { Button, Card, ProgressBar, Tag } from './ui';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import { localDateKey } from '../lib/localDate';
import {
  canClaimMission,
  missionClaim,
  missionForDate,
  missionProgress,
  missionStreak,
  nextMission,
} from '../lib/dailyMission';

/**
 * Today's rotating daily mission: progress detected from today's activity,
 * bonus XP claimable once, plus the mission streak. Used on the dashboard
 * and at the top of /challenge.
 */
export function DailyMissionCard() {
  const { state, claimDailyMission, recordMissionActivity } = useProgress();
  const { t } = useSettings();
  const today = localDateKey();
  const mission = missionForDate(today);
  const progress = Math.min(missionProgress(state, today), mission.target);
  const claimed = missionClaim(state, today);
  const claimable = canClaimMission(state, today);
  const streak = missionStreak(state, today);
  const tomorrow = nextMission(today);

  return (
    <Card className="overflow-hidden border-orange-300/20 bg-orange-400/[.04]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="eyebrow inline-flex items-center gap-1.5 text-orange-200/90">
            <Target size={13} /> {t("Today's mission")}
          </p>
          <h2 className="mt-2 text-xl font-semibold text-ivory">{t(mission.title)}</h2>
          <p className="mt-1 max-w-xl text-sm leading-relaxed text-[#a9a295]">{t(mission.desc)}</p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <Tag tone={claimed ? 'success' : 'accent'}>
            {claimed ? t('Claimed +{n} XP', { n: claimed.xp }) : t('Bonus +{n} XP', { n: mission.bonusXp })}
          </Tag>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-orange-200">
            <Flame size={12} /> {t('{n} day mission streak', { n: streak })}
          </span>
        </div>
      </div>

      <div className="mt-4">
        <ProgressBar value={(progress / mission.target) * 100} />
        <p className="mt-1.5 text-xs text-[#8f897d]">
          {t('{done} of {target} done', { done: progress, target: mission.target })}
          {claimed
            ? ` · ${t('Tomorrow: {title}', { title: t(tomorrow.title) })}`
            : progress >= mission.target
              ? ` · ${t('Mission complete — claim your bonus!')}`
              : ''}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {claimed ? (
          <span className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-jade">
            <CheckCircle2 size={16} /> {t('Done for today. See you tomorrow!')}
          </span>
        ) : claimable ? (
          <Button onClick={claimDailyMission}>
            <Gift size={16} /> {t('Claim +{n} XP', { n: mission.bonusXp })}
          </Button>
        ) : (
          <>
            <Link
              to={mission.to}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[linear-gradient(135deg,#f6e6bd,#d9b878_55%,#c19a5c)] px-4 py-2 text-sm font-bold text-[#191307] shadow-[0_12px_28px_-14px_rgba(217,184,120,.8)] transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {t(mission.cta)} <ArrowRight size={15} />
            </Link>
            {mission.selfReport && (
              <Button variant="secondary" onClick={() => recordMissionActivity(mission.type)}>
                <Plus size={15} /> {t('I shadowed one (+1)')}
              </Button>
            )}
          </>
        )}
      </div>
    </Card>
  );
}
