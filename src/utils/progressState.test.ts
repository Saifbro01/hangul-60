import { describe, expect, it } from 'vitest';
import type { ProgressState } from '../types';
import {
  activeDaySet,
  earnedXpFloor,
  emptyState,
  mergeChallenges,
  mergeStates,
  reconcileXp,
  studyStreak,
  totalXp,
  weeklyMinutes,
} from './progressState';
import { longestStreak } from '../lib/localDate';

function withCompletedLessons(count: number, completedAt = '2026-01-05T10:00:00.000Z'): ProgressState {
  const state = emptyState();
  for (let day = 1; day <= count; day++) {
    state.lessons[String(day)] = {
      reading: true,
      listening: true,
      speaking: true,
      quizBest: 100,
      completed: true,
      completedAt,
    };
  }
  return state;
}

describe('earnedXpFloor', () => {
  it('counts steps, lesson bonus and best quiz score per day', () => {
    const state = withCompletedLessons(2);
    state.attempts = [
      { id: 'a', day: 1, score: 8, total: 10, date: '2026-01-05T10:00:00.000Z', wrong: [] },
      { id: 'b', day: 1, score: 10, total: 10, date: '2026-01-06T10:00:00.000Z', wrong: [] },
      { id: 'c', day: 2, score: 7, total: 10, date: '2026-01-06T10:00:00.000Z', wrong: [] },
      { id: 'final-1', day: 60, score: 21, total: 30, date: '2026-01-07T10:00:00.000Z', wrong: [] },
    ];
    // 2 lessons × (10+10+10+20) + best quizzes (10+7)×2 + final 21×2
    expect(earnedXpFloor(state)).toBe(100 + 34 + 42);
  });

  it('is zero for a new learner', () => {
    expect(earnedXpFloor(emptyState())).toBe(0);
  });
});

describe('reconcileXp', () => {
  it('backfills a finisher whose daily ledger is nearly empty', () => {
    const state = withCompletedLessons(60);
    state.daily['2026-12-16'] = { minutes: 0, xp: 24 };
    const next = reconcileXp(state, '2026-12-16');
    expect(totalXp(next)).toBe(60 * 50);
    // Credited to the first completion day, not today.
    expect(next.daily['2026-01-05'].xp).toBe(60 * 50 - 24);
    expect(next.daily['2026-12-16'].xp).toBe(24);
  });

  it('is idempotent and never removes XP', () => {
    const state = withCompletedLessons(10);
    const once = reconcileXp(state, '2026-12-16');
    const twice = reconcileXp(once, '2026-12-16');
    expect(twice).toBe(once);
    expect(totalXp(once)).toBe(500);

    const rich = withCompletedLessons(1);
    rich.daily['2026-01-05'] = { minutes: 60, xp: 999 };
    expect(reconcileXp(rich, '2026-12-16')).toBe(rich);
  });

  it('falls back to first login day, then today, for the credit date', () => {
    const state = withCompletedLessons(1, 'not-a-date');
    state.loginDays = ['2026-02-01'];
    expect(reconcileXp(state, '2026-12-16').daily['2026-02-01'].xp).toBe(50);

    const noLogin = withCompletedLessons(1, 'not-a-date');
    expect(reconcileXp(noLogin, '2026-12-16').daily['2026-12-16'].xp).toBe(50);
  });
});

describe('study streak', () => {
  it('counts days with XP beyond the login bonus, not login-only days', () => {
    const state = emptyState();
    state.daily = {
      '2026-12-14': { minutes: 0, xp: 2 }, // login only
      '2026-12-15': { minutes: 0, xp: 42 }, // studied, no minutes ticked
      '2026-12-16': { minutes: 5, xp: 2 },
    };
    expect([...activeDaySet(state)].sort()).toEqual(['2026-12-15', '2026-12-16']);
    expect(studyStreak(state, '2026-12-16')).toBe(2);
  });

  it('longestStreak finds the best historical run', () => {
    const days = new Set(['2026-01-01', '2026-01-02', '2026-01-03', '2026-02-10', '2026-02-11']);
    expect(longestStreak(days)).toBe(3);
    expect(longestStreak(new Set())).toBe(0);
  });
});

describe('weeklyMinutes', () => {
  it('labels weekdays in the requested locale', () => {
    const state = emptyState();
    const en = weeklyMinutes(state, '2026-12-16', 'en-GB');
    const bn = weeklyMinutes(state, '2026-12-16', 'bn-BD');
    expect(en).toHaveLength(7);
    expect(en[6].label).toBe('Wed');
    expect(bn[6].label).not.toBe('Wed');
  });
});

describe('Day 61+ cloud sync merge', () => {
  const rec = (date: string, score: number, total = 12, completedAt = `${date}T10:00:00.000Z`) => ({
    date,
    score,
    total,
    completedAt,
  });

  it('keeps records from both sides, best score per date', () => {
    const local = { '2026-12-14': rec('2026-12-14', 9), '2026-12-15': rec('2026-12-15', 7) };
    const remote = { '2026-12-15': rec('2026-12-15', 11), '2026-12-16': rec('2026-12-16', 12) };
    const merged = mergeChallenges(local, remote);
    expect(Object.keys(merged).sort()).toEqual(['2026-12-14', '2026-12-15', '2026-12-16']);
    expect(merged['2026-12-15'].score).toBe(11);
    expect(merged['2026-12-14'].score).toBe(9);
  });

  it('is deterministic: merge order does not matter, ties break stably', () => {
    const a = { '2026-12-15': rec('2026-12-15', 10, 12, '2026-12-15T12:00:00.000Z') };
    const b = { '2026-12-15': rec('2026-12-15', 10, 12, '2026-12-15T09:00:00.000Z') };
    expect(mergeChallenges(a, b)).toEqual(mergeChallenges(b, a));
    expect(mergeChallenges(a, b)['2026-12-15'].completedAt).toBe('2026-12-15T09:00:00.000Z');
  });

  it('handles missing records on either side without loss', () => {
    const only = { '2026-12-16': rec('2026-12-16', 8) };
    expect(mergeChallenges(only, undefined)).toEqual(only);
    expect(mergeChallenges(undefined, only)).toEqual(only);
    expect(mergeChallenges(undefined, undefined)).toEqual({});
  });

  it('mergeStates carries Day 61+ records from local and remote', () => {
    const local = emptyState();
    local.day61 = { '2026-12-15': rec('2026-12-15', 6) };
    const remote = emptyState();
    remote.day61 = { '2026-12-16': rec('2026-12-16', 12) };
    const merged = mergeStates(local, remote);
    expect(Object.keys(merged.day61 ?? {}).sort()).toEqual(['2026-12-15', '2026-12-16']);
  });
});
