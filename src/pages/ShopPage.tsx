import { Link } from 'react-router-dom';
import { ArrowRight, Check, Crown, Flame, Frame, Lock, Palette, Shield, ShoppingBag, Sparkles, Star } from 'lucide-react';
import { useProgress } from '../contexts/ProgressContext';
import { useSettings } from '../contexts/SettingsContext';
import { useTheme } from '../contexts/ThemeContext';
import { Card, ProgressBar } from '../components/ui';
import { HorangiAvatar } from '../components/SaifAvatar';
import { PetCard } from '../components/PetCard';
import { petNameOf, petSpeciesOf } from '../lib/pet';
import { getPreset } from '../lib/theme';
import {
  REWARD_ITEMS,
  equippedReward,
  freezesAvailable,
  isUnlocked,
  nextReward,
  rewardProgress,
  rewardsOf,
  spendableXp,
  type RewardItem,
  type RewardKind,
} from '../lib/rewards';
import { totalXp } from '../utils/progressState';

const KIND_ICONS: Record<RewardKind, typeof Star> = {
  theme: Palette,
  outfit: Crown,
  title: Star,
  freeze: Shield,
  frame: Frame,
};

const KIND_LABELS: Record<RewardKind, string> = {
  theme: 'Theme',
  outfit: 'Pet outfit',
  title: 'Title',
  freeze: 'Streak freeze',
  frame: 'Frame',
};

export default function ShopPage() {
  const { state, equipRewardItem } = useProgress();
  const { t } = useSettings();
  const { preset, setPreset } = useTheme();
  const xp = totalXp(state);
  const rewards = rewardsOf(state);
  const next = nextReward(xp);
  const outfit = equippedReward(state, 'outfit', xp);
  const title = equippedReward(state, 'title', xp);
  const frame = equippedReward(state, 'frame', xp);

  const isEquipped = (item: RewardItem): boolean => {
    if (item.kind === 'theme') return preset === item.themeId;
    if (item.kind === 'freeze') return false;
    return rewards[item.kind] === item.id;
  };

  const equip = (item: RewardItem) => {
    if (item.kind === 'theme' && item.themeId) setPreset(item.themeId);
    else equipRewardItem(item.id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow flex items-center gap-2"><ShoppingBag size={12} /> {t('XP Rewards Shop')}</p>
          <h1 className="mt-2 text-[2.2rem] font-semibold leading-tight text-ivory md:text-[2.4rem]">{t('Rewards Shop')}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
            {t('Reach XP to unlock rewards forever. Spendable XP can also change your pet — your total XP and unlocks never go down.')}
          </p>
        </div>
        <Link to="/achievements" className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline">
          {t('Achievements')} <ArrowRight size={14} />
        </Link>
      </div>

      <Card className="flex flex-wrap items-center gap-5">
        <HorangiAvatar outfitId={outfit?.id} framed={!!frame} name={petNameOf(state)} species={petSpeciesOf(state)} />
        <div className="min-w-0 flex-1">
          <p className="text-sm text-slate-400">{t('Your total XP')}</p>
          <p className="text-3xl font-bold text-ivory">{xp} <span className="text-base text-accent">XP</span></p>
          <p className="mt-1 text-sm font-semibold text-ivory">
            {t('Spendable XP')}: <span className="text-accent">{spendableXp(state, xp)}</span>
            <span className="ml-2 text-xs font-normal text-slate-400">{t('for pet changes and purchases')}</span>
          </p>
          {title && <p className="mt-1 text-sm font-semibold text-accent">⭐ {t(title.name)}</p>}
          <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-400">
            <Shield size={13} className="text-jade" />
            {t('Streak freezes ready: {n}', { n: freezesAvailable(state, xp) })}
            {rewards.freezesUsed.length > 0 && <> · {t('used {n}', { n: rewards.freezesUsed.length })}</>}
          </p>
        </div>
        {next ? (
          <div className="w-full min-w-52 flex-1 sm:w-auto">
            <p className="text-xs font-semibold uppercase tracking-[.14em] text-slate-500">{t('Next reward')}</p>
            <p className="mt-1 text-sm font-semibold text-ivory">
              {t(next.name)} · {next.xp} XP
            </p>
            <div className="mt-2"><ProgressBar value={rewardProgress(next, xp)} label={`${xp} / ${next.xp} XP`} /></div>
            <p className="mt-1.5 text-xs text-slate-400">{t('{n} XP to go', { n: next.xp - xp })}</p>
          </div>
        ) : (
          <p className="inline-flex items-center gap-2 text-sm font-semibold text-accent">
            <Sparkles size={16} /> {t('Every reward unlocked. Amazing!')}
          </p>
        )}
      </Card>

      <PetCard compact />

      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {REWARD_ITEMS.map((item) => {
          const unlocked = isUnlocked(item, xp);
          const equipped = isEquipped(item);
          const Icon = KIND_ICONS[item.kind];
          return (
            <li key={item.id}>
              <div className={`relative h-full overflow-hidden rounded-2xl border p-4 ${unlocked ? 'border-accent/35 bg-white/[.035]' : 'border-white/[.06] bg-white/[.015]'}`}>
                <div className="flex items-start gap-3">
                  {item.kind === 'outfit' || item.kind === 'frame' ? (
                    <HorangiAvatar
                      outfitId={item.kind === 'outfit' ? item.id : outfit?.id}
                      framed={item.kind === 'frame'}
                      name={petNameOf(state)}
                      species={petSpeciesOf(state)}
                      className="h-14 w-14"
                    />
                  ) : item.kind === 'theme' && item.themeId ? (
                    <span className="flex shrink-0 gap-1" aria-hidden="true">
                      {getPreset(item.themeId).swatches.map((c) => (
                        <span key={c} className="h-8 w-4 rounded-md border border-white/10" style={{ background: c }} />
                      ))}
                    </span>
                  ) : (
                    <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border ${unlocked ? 'border-accent/35 text-accent' : 'border-white/[.06] text-slate-600'}`}>
                      <Icon size={20} />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-[.16em] text-slate-500">{t(KIND_LABELS[item.kind])}</p>
                    <h2 className={`text-sm font-semibold ${unlocked ? 'text-ivory' : 'text-slate-400'}`}>{t(item.name)}</h2>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">{t(item.description)}</p>
                  </div>
                </div>

                <div className="mt-4">
                  {unlocked ? (
                    item.kind === 'freeze' ? (
                      <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-jade">
                        <Flame size={13} /> {t('Unlocked — protects you automatically')}
                      </p>
                    ) : equipped ? (
                      <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-jade">
                        <Check size={14} /> {t('Equipped')}
                      </p>
                    ) : (
                      <button
                        type="button"
                        onClick={() => equip(item)}
                        className="min-h-10 rounded-xl border border-accent/40 bg-accent/10 px-4 py-2 text-sm font-semibold text-accent transition hover:bg-accent/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        {t('Equip')}
                      </button>
                    )
                  ) : (
                    <>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-400">
                          <Lock size={13} /> {item.xp} XP
                        </span>
                        <span className="text-slate-500">{xp} / {item.xp}</span>
                      </div>
                      <div className="mt-2"><ProgressBar value={rewardProgress(item, xp)} /></div>
                    </>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
