import { describe, expect, it } from 'vitest';
import type { ProgressState } from '../types';
import { emptyState } from '../utils/progressState';
import {
  MISSIONS,
  applyMissionActivity,
  applyMissionClaim,
  canClaimMission,
  missionForDate,
  missionProgress,
  missionStreak,
  nextMission,
} from './dailyMission';

function dateFor(type: string): string {
  // Find a date whose rotating mission is the requested type.
  for (let day = 1; day <= 28; day++) {
    const key = `2026-12-${String(day).padStart(2, '0')}`;
    if (missionForDate(key).type === type) return key;
  }
  throw new Error(`no date for ${type}`);
}

describe('missionForDate', () => {
  it('is deterministic and rotates through all seven types', () => {
    const types = new Set<string>();
    for (let day = 1; day <= 14; day++) {
      const key = `2026-12-${String(day).padStart(2, '0')}`;
      expect(missionForDate(key)).toEqual(missionForDate(key));
      types.add(missionForDate(key).type);
      expect(nextMission(key).type).not.toBe(missionForDate(key).type);
    }
    expect(types.size).toBe(MISSIONS.length);
  });

  it('every mission has a target, bonus and a route', () => {
    for (const mission of MISSIONS) {
      expect(mission.target).toBeGreaterThan(0);
      expect(mission.bonusXp).toBe(20);
      expect(mission.to.startsWith('/')).toBe(true);
    }
  });
});

describe('missionProgress detection', () => {
  it('counts words reviewed today', () => {
    const date = dateFor('words');
    const state = emptyState();
    state.reviews = Object.fromEntries(
      ['가', '나', '다', '라', '마'].map((k) => [
        k,
        { korean: k, due: date, interval: 1, ease: 2.5, reps: 1, lapses: 0, lastReviewed: `${date}T10:00:00` },
      ]),
    );
    expect(missionProgress(state, date)).toBe(5);
    expect(canClaimMission(state, date)).toBe(true);
  });

  it('counts a lesson attempt today and challenge completion', () => {
    const lessonDate = dateFor('lesson');
    const state: ProgressState = emptyState();
    state.attempts = [{ id: '1', day: 3, score: 8, total: 10, date: `${lessonDate}T09:00:00`, wrong: [] }];
    expect(missionProgress(state, lessonDate)).toBe(1);

    const challengeDate = dateFor('challenge');
    state.challenges = { [challengeDate]: { date: challengeDate, score: 6, total: 8, completedAt: `${challengeDate}T09:00:00` } };
    expect(missionProgress(state, challengeDate)).toBe(1);
  });

  it('counts stamped game/dictation/speaking activity', () => {
    let state = emptyState();
    const gameDate = dateFor('game');
    state = applyMissionActivity(state, 'game', gameDate);
    expect(missionProgress(state, gameDate)).toBe(1);

    const speakingDate = dateFor('speaking');
    for (let i = 0; i < 5; i++) state = applyMissionActivity(state, 'speaking', speakingDate);
    expect(missionProgress(state, speakingDate)).toBe(5);
    expect(canClaimMission(state, speakingDate)).toBe(true);
  });

  it('xp mission reads the daily ledger, excluding the claimed bonus', () => {
    const date = dateFor('xp');
    const state = emptyState();
    state.daily = { [date]: { minutes: 5, xp: 29 } };
    expect(missionProgress(state, date)).toBe(29);
    expect(canClaimMission(state, date)).toBe(false);
    state.daily[date].xp = 30;
    const claimed = applyMissionClaim(state, date);
    expect(claimed.daily[date].xp).toBe(50);
    expect(missionProgress(claimed, date)).toBe(30);
  });
});

describe('applyMissionClaim', () => {
  it('claims exactly once and adds bonus XP to the daily ledger', () => {
    const date = dateFor('game');
    let state = applyMissionActivity(emptyState(), 'game', date);
    state = applyMissionClaim(state, date);
    expect(state.missions?.[date]?.type).toBe('game');
    expect(state.daily[date]?.xp).toBe(20);
    const again = applyMissionClaim(state, date);
    expect(again).toBe(state); // no-op, same object
    expect(again.daily[date]?.xp).toBe(20);
  });

  it('does not claim an unfinished mission', () => {
    const date = dateFor('words');
    const state = emptyState();
    expect(applyMissionClaim(state, date)).toBe(state);
  });
});

describe('missionStreak', () => {
  it('counts consecutive claimed days, alive from yesterday', () => {
    const state = emptyState();
    const claim = (date: string) => ({
      date,
      type: missionForDate(date).type,
      xp: 20,
      claimedAt: `${date}T10:00:00.000Z`,
    });
    state.missions = {
      '2026-12-13': claim('2026-12-13'),
      '2026-12-14': claim('2026-12-14'),
      '2026-12-15': claim('2026-12-15'),
    };
    expect(missionStreak(state, '2026-12-15')).toBe(3);
    expect(missionStreak(state, '2026-12-16')).toBe(3); // not yet claimed today
    expect(missionStreak(state, '2026-12-17')).toBe(0); // broken
  });
});
