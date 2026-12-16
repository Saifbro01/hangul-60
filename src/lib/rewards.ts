// XP Rewards Shop — lifetime-XP threshold unlocks + spendable XP.
//
// Total XP is a lifetime achievement metric (achievements, levels, shop
// unlocks and the share card all read it), so it is never reduced.
// Reaching a threshold permanently unlocks the reward; equipping is free.
// Separately, learners have a SPENDABLE balance = lifetime XP earned minus
// XP spent (pet changes and future purchases deduct from spendable only).
// Equips, freezes and spentXp live in ProgressState.rewards, so they
// travel with export/import and merge (per-user progress, no migration).

import type { ProgressState, RewardsState } from '../types';
import { addDays } from './localDate';
import type { ThemeId } from './theme';

export type RewardKind = 'theme' | 'outfit' | 'title' | 'freeze' | 'frame';

export interface RewardItem {
  id: string;
  kind: RewardKind;
  /** English name; doubles as the i18n translation key. */
  name: string;
  /** English description; doubles as the i18n translation key. */
  description: string;
  /** Lifetime XP needed to unlock. */
  xp: number;
  /** For kind 'theme': the preset this unlocks. */
  themeId?: ThemeId;
}

export const REWARD_ITEMS: RewardItem[] = [
  { id: 'title-hangul-hero', kind: 'title', name: 'Hangul Hero', description: 'A proud title under your name on your profile.', xp: 100 },
  { id: 'outfit-cap', kind: 'outfit', name: 'Horangi’s Seoul cap', description: 'Your pet Horangi wears a Seoul cap on your dashboard and profile.', xp: 200 },
  { id: 'freeze-1', kind: 'freeze', name: 'Streak freeze', description: 'Protects your streak for one missed day, automatically.', xp: 300 },
  { id: 'theme-seoul-sunset', kind: 'theme', name: 'Seoul Sunset theme', description: 'Warm sunset colours across the whole app.', xp: 500, themeId: 'seoul-sunset' },
  { id: 'title-seoul-explorer', kind: 'title', name: 'Seoul Explorer', description: 'Show everyone you are exploring Seoul, one lesson at a time.', xp: 750 },
  { id: 'outfit-hanbok', kind: 'outfit', name: 'Horangi’s hanbok', description: 'Your pet Horangi dresses up in a traditional hanbok.', xp: 1000 },
  { id: 'freeze-2', kind: 'freeze', name: 'Second streak freeze', description: 'One more automatic shield for a missed day.', xp: 1200 },
  { id: 'theme-royal-hanbok', kind: 'theme', name: 'Royal Hanbok theme', description: 'Deep royal red and gold, like a palace ceremony.', xp: 1500, themeId: 'royal-hanbok' },
  { id: 'title-korean-star', kind: 'title', name: 'Korean Star', description: 'The star title for serious Korean learners.', xp: 2000 },
  { id: 'outfit-crown', kind: 'outfit', name: 'Horangi’s golden crown', description: 'A golden crown for your pet Horangi, earned the hard way.', xp: 2500 },
  { id: 'theme-galaxy-seoul', kind: 'theme', name: 'Galaxy Seoul theme', description: 'Seoul at night under a galaxy of stars.', xp: 3000, themeId: 'galaxy-seoul' },
  { id: 'frame-golden', kind: 'frame', name: 'Golden profile frame', description: 'A shining golden frame around your pet Horangi on your profile.', xp: 3500 },
];

export function rewardById(id: string): RewardItem | undefined {
  return REWARD_ITEMS.find((item) => item.id === id);
}

export function isUnlocked(item: RewardItem, lifetimeXp: number): boolean {
  return lifetimeXp >= item.xp;
}

export function unlockedRewards(lifetimeXp: number): RewardItem[] {
  return REWARD_ITEMS.filter((item) => isUnlocked(item, lifetimeXp));
}

/** The cheapest reward not yet unlocked — the next goal to chase. */
export function nextReward(lifetimeXp: number): RewardItem | null {
  return REWARD_ITEMS.find((item) => !isUnlocked(item, lifetimeXp)) ?? null;
}

export function rewardProgress(item: RewardItem, lifetimeXp: number): number {
  if (item.xp <= 0) return 100;
  return Math.min(100, Math.round((lifetimeXp / item.xp) * 100));
}

/** XP-gated theme presets: preset id -> lifetime XP needed (Settings locks these too). */
export const XP_THEME_LOCKS: Partial<Record<ThemeId, number>> = Object.fromEntries(
  REWARD_ITEMS.filter((item) => item.kind === 'theme' && item.themeId).map((item) => [item.themeId, item.xp]),
);

export function emptyRewards(): RewardsState {
  return { title: null, outfit: null, frame: null, spentXp: 0, freezesUsed: [], updatedAt: null };
}

/** XP already spent from the spendable balance. */
export function spentXpOf(state: ProgressState): number {
  const spent = state.rewards?.spentXp;
  return typeof spent === 'number' && Number.isFinite(spent) ? Math.max(0, Math.floor(spent)) : 0;
}

/** Spendable balance: lifetime XP earned minus XP spent. Never negative. */
export function spendableXp(state: ProgressState, lifetimeXp: number): number {
  return Math.max(0, lifetimeXp - spentXpOf(state));
}

/**
 * Spend from the spendable balance. Returns the new state, or null when
 * the balance is insufficient (nothing is deducted). Lifetime XP and
 * threshold unlocks are untouched.
 */
export function spendXp(
  state: ProgressState,
  amount: number,
  lifetimeXp: number,
): ProgressState | null {
  const cost = Math.max(0, Math.floor(amount));
  if (cost === 0) return state;
  if (spendableXp(state, lifetimeXp) < cost) return null;
  const rewards = rewardsOf(state);
  return { ...state, rewards: { ...rewards, spentXp: spentXpOf(state) + cost } };
}

export function rewardsOf(state: ProgressState): RewardsState {
  return { ...emptyRewards(), ...(state.rewards ?? {}) };
}

/**
 * Equip an unlocked reward. Locked or unknown items are a no-op, so a stale
 * UI can never equip something the learner has not earned. Freeze items are
 * passive (nothing to equip) and also no-op here.
 */
export function equipReward(
  state: ProgressState,
  itemId: string,
  lifetimeXp: number,
  now = new Date().toISOString(),
): ProgressState {
  const item = rewardById(itemId);
  if (!item || !isUnlocked(item, lifetimeXp)) return state;
  if (item.kind === 'freeze' || item.kind === 'theme') return state;
  const rewards = rewardsOf(state);
  if (rewards[item.kind] === item.id) return state;
  return { ...state, rewards: { ...rewards, [item.kind]: item.id, updatedAt: now } };
}

/** Equipped item for a kind, only while it is still unlocked at this XP. */
export function equippedReward(
  state: ProgressState,
  kind: 'title' | 'outfit' | 'frame',
  lifetimeXp: number,
): RewardItem | null {
  const id = rewardsOf(state)[kind];
  if (!id) return null;
  const item = rewardById(id);
  return item && item.kind === kind && isUnlocked(item, lifetimeXp) ? item : null;
}

/** Streak freezes earned so far (one per freeze reward unlocked). */
export function freezesEarned(lifetimeXp: number): number {
  return REWARD_ITEMS.filter((item) => item.kind === 'freeze' && isUnlocked(item, lifetimeXp)).length;
}

export function freezesAvailable(state: ProgressState, lifetimeXp: number): number {
  return Math.max(0, freezesEarned(lifetimeXp) - rewardsOf(state).freezesUsed.length);
}

/**
 * If exactly yesterday was missed but the day before was active (or already
 * freeze-protected) and a freeze is available, protect yesterday: record it
 * in freezesUsed so the streak bridges the gap. Idempotent — a protected
 * day is never charged twice, and two missed days in a row cannot be saved
 * by one freeze. Returns the same state when nothing changes.
 */
export function consumeStreakFreeze(
  state: ProgressState,
  activeDays: Set<string>,
  lifetimeXp: number,
  today: string,
): ProgressState {
  const rewards = rewardsOf(state);
  const yesterday = addDays(today, -1);
  const dayBefore = addDays(today, -2);
  const covered = (day: string) => activeDays.has(day) || rewards.freezesUsed.includes(day);
  if (covered(yesterday)) return state;
  if (!covered(dayBefore)) return state;
  if (freezesAvailable(state, lifetimeXp) <= 0) return state;
  return {
    ...state,
    rewards: { ...rewards, freezesUsed: [...rewards.freezesUsed, yesterday].sort() },
  };
}

/** Merge two rewards states: freeze use unions, newest equip choices win. */
export function mergeRewards(a?: RewardsState, b?: RewardsState): RewardsState {
  const ra = { ...emptyRewards(), ...(a ?? {}) };
  const rb = { ...emptyRewards(), ...(b ?? {}) };
  const newer = (rb.updatedAt ?? '') > (ra.updatedAt ?? '') ? rb : ra;
  return {
    title: newer.title,
    outfit: newer.outfit,
    frame: newer.frame,
    // Spending only ever grows; max stops a stale copy refunding a purchase.
    spentXp: Math.max(ra.spentXp ?? 0, rb.spentXp ?? 0),
    freezesUsed: [...new Set([...ra.freezesUsed, ...rb.freezesUsed])].sort(),
    updatedAt: newer.updatedAt,
  };
}

/** Validate an imported rewards blob; unknown item ids are dropped. */
export function parseRewards(raw: unknown): RewardsState {
  const out = emptyRewards();
  if (!raw || typeof raw !== 'object') return out;
  const r = raw as Record<string, unknown>;
  for (const kind of ['title', 'outfit', 'frame'] as const) {
    const id = r[kind];
    if (typeof id === 'string' && rewardById(id)?.kind === kind) out[kind] = id;
  }
  if (Array.isArray(r.freezesUsed)) {
    out.freezesUsed = [
      ...new Set(r.freezesUsed.filter((d): d is string => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d))),
    ].sort();
  }
  out.spentXp =
    typeof r.spentXp === 'number' && Number.isFinite(r.spentXp)
      ? Math.max(0, Math.min(10000000, Math.floor(r.spentXp)))
      : 0;
  out.updatedAt = typeof r.updatedAt === 'string' ? r.updatedAt : null;
  return out;
}
