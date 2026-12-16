import { describe, expect, it } from 'vitest';
import {
  REWARD_ITEMS,
  XP_THEME_LOCKS,
  consumeStreakFreeze,
  equipReward,
  equippedReward,
  freezesAvailable,
  freezesEarned,
  isUnlocked,
  mergeRewards,
  nextReward,
  parseRewards,
  rewardById,
  rewardProgress,
} from './rewards';
import { emptyState, mergeStates, studyStreak, validateImport } from '../utils/progressState';

describe('rewards shop thresholds', () => {
  it('unlocks exactly at the XP threshold, never spends XP', () => {
    const cap = rewardById('outfit-cap')!;
    expect(isUnlocked(cap, 199)).toBe(false);
    expect(isUnlocked(cap, 200)).toBe(true);
    expect(rewardProgress(cap, 100)).toBe(50);
    expect(rewardProgress(cap, 9999)).toBe(100);
  });

  it('next reward is the cheapest locked one', () => {
    expect(nextReward(0)?.id).toBe('title-hangul-hero');
    expect(nextReward(250)?.id).toBe('freeze-1');
    expect(nextReward(99999)).toBeNull();
  });

  it('items are sorted by XP and theme locks match shop prices', () => {
    const xps = REWARD_ITEMS.map((i) => i.xp);
    expect(xps).toEqual([...xps].sort((a, b) => a - b));
    expect(XP_THEME_LOCKS['seoul-sunset']).toBe(500);
    expect(XP_THEME_LOCKS['galaxy-seoul']).toBe(3000);
  });
});

describe('equip persistence', () => {
  it('equips unlocked items and refuses locked or passive ones', () => {
    const state = emptyState();
    expect(equipReward(state, 'outfit-crown', 100)).toBe(state);
    expect(equipReward(state, 'freeze-1', 5000)).toBe(state);
    expect(equipReward(state, 'nope', 5000)).toBe(state);
    const equipped = equipReward(state, 'outfit-cap', 200, '2026-12-16T00:00:00Z');
    expect(equipped.rewards?.outfit).toBe('outfit-cap');
    expect(equippedReward(equipped, 'outfit', 200)?.id).toBe('outfit-cap');
    // Re-equipping the same item is a no-op.
    expect(equipReward(equipped, 'outfit-cap', 200)).toBe(equipped);
  });

  it('merge keeps newest equips and unions freeze use', () => {
    const a = { title: 'title-hangul-hero', outfit: null, frame: null, freezesUsed: ['2026-12-10'], updatedAt: '2026-12-10T00:00:00Z' };
    const b = { title: null, outfit: 'outfit-cap', frame: null, freezesUsed: ['2026-12-12'], updatedAt: '2026-12-12T00:00:00Z' };
    const merged = mergeRewards(a, b);
    expect(merged.outfit).toBe('outfit-cap');
    expect(merged.freezesUsed).toEqual(['2026-12-10', '2026-12-12']);
    expect(mergeStates({ ...emptyState(), rewards: a }, { ...emptyState(), rewards: b }).rewards).toEqual(merged);
  });

  it('import validation drops unknown reward ids', () => {
    const parsed = parseRewards({ title: 'title-korean-star', outfit: 'hack', freezesUsed: ['2026-12-01', 'junk'] });
    expect(parsed.title).toBe('title-korean-star');
    expect(parsed.outfit).toBeNull();
    expect(parsed.freezesUsed).toEqual(['2026-12-01']);
    const imported = validateImport({ ...emptyState(), rewards: { title: 'title-hangul-hero', outfit: null, frame: null, freezesUsed: [], updatedAt: null } });
    expect(typeof imported).not.toBe('string');
    if (typeof imported !== 'string') expect(imported.rewards?.title).toBe('title-hangul-hero');
  });
});

describe('streak freeze', () => {
  const active = (...days: string[]) => new Set(days);

  it('earns one freeze at 300 XP and a second at 1200', () => {
    expect(freezesEarned(299)).toBe(0);
    expect(freezesEarned(300)).toBe(1);
    expect(freezesEarned(1200)).toBe(2);
  });

  it('protects exactly one missed day and records consumption once', () => {
    const state = emptyState();
    const days = active('2026-12-13', '2026-12-14', '2026-12-16'); // missed 15th, back 16th
    const next = consumeStreakFreeze(state, days, 300, '2026-12-16');
    expect(next.rewards?.freezesUsed).toEqual(['2026-12-15']);
    expect(freezesAvailable(next, 300)).toBe(0);
    // Idempotent: same call again changes nothing.
    expect(consumeStreakFreeze(next, days, 300, '2026-12-16')).toBe(next);
    // Streak bridges the protected day.
    const withDaily = { ...next, daily: { '2026-12-13': { minutes: 5, xp: 20 }, '2026-12-14': { minutes: 5, xp: 20 }, '2026-12-16': { minutes: 5, xp: 20 } } };
    expect(studyStreak(withDaily, '2026-12-16')).toBe(4);
  });

  it('does not save two missed days or spend without a freeze', () => {
    const state = emptyState();
    expect(consumeStreakFreeze(state, active('2026-12-13'), 300, '2026-12-16')).toBe(state);
    expect(consumeStreakFreeze(state, active('2026-12-14'), 100, '2026-12-16')).toBe(state);
    expect(consumeStreakFreeze(state, active('2026-12-15'), 300, '2026-12-16')).toBe(state);
  });
});
