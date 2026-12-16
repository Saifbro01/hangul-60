import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag } from 'lucide-react';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import { Card, ProgressBar } from './ui';
import { HorangiAvatar } from './SaifAvatar';
import { petNameOf, petSpeciesOf } from '../lib/pet';
import { equippedReward, nextReward, rewardProgress } from '../lib/rewards';
import { totalXp } from '../utils/progressState';

/** Dashboard teaser: XP now unlocks rewards — show the next one to chase. */
export function RewardShopCard() {
  const { state } = useProgress();
  const { t } = useSettings();
  const xp = totalXp(state);
  const next = nextReward(xp);
  const outfit = equippedReward(state, 'outfit', xp);
  const frame = equippedReward(state, 'frame', xp);

  return (
    <Card className="flex flex-wrap items-center gap-4">
      <HorangiAvatar outfitId={outfit?.id} framed={!!frame} name={petNameOf(state)} species={petSpeciesOf(state)} className="h-16 w-16" />
      <div className="min-w-0 flex-1">
        <p className="eyebrow flex items-center gap-2"><ShoppingBag size={12} /> {t('XP Rewards Shop')}</p>
        {next ? (
          <>
            <p className="mt-1.5 text-sm font-semibold text-ivory">
              {t('Next reward: {name}', { name: t(next.name) })} · {next.xp} XP
            </p>
            <div className="mt-2 max-w-sm"><ProgressBar value={rewardProgress(next, xp)} label={`${xp} / ${next.xp} XP`} /></div>
            <p className="mt-1.5 text-xs text-slate-400">{t('{n} XP to go — total XP unlocks rewards and never goes down.', { n: next.xp - xp })}</p>
          </>
        ) : (
          <p className="mt-1.5 text-sm font-semibold text-ivory">{t('Every reward unlocked. Amazing!')}</p>
        )}
      </div>
      <Link
        to="/shop"
        className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-accent/40 bg-accent/10 px-4 py-2 text-sm font-semibold text-accent transition hover:bg-accent/20"
      >
        {t('Open shop')} <ArrowRight size={14} />
      </Link>
    </Card>
  );
}
