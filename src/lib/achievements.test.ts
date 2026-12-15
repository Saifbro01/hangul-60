import { describe, expect, it } from 'vitest';
import { emptyState } from '../utils/progressState';
import { achievementsFor, unlockedAchievementIds, ACHIEVEMENTS } from './achievements';
import type { ProgressState } from '../types';

function withCompletedLessons(count: number): ProgressState {
  const state = emptyState();
  for (let day = 1; day <= count; day++) {
    state.lessons[String(day)] = {
      reading: true,
      listening: true,
      speaking: true,
      quizBest: 100,
      completed: true,
      completedAt: '2026-01-01T10:00:00.000Z',
    };
  }
  return state;
}

describe('achievements', () => {
  it('has unique ids', () => {
    const ids = ACHIEVEMENTS.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('starts with everything locked', () => {
    const items = achievementsFor(emptyState());
    expect(items).toHaveLength(ACHIEVEMENTS.length);
    expect(items.every((item) => !item.unlocked)).toBe(true);
    expect(unlockedAchievementIds(emptyState())).toEqual([]);
  });

  it('unlocks the first-step achievement after one lesson', () => {
    const items = achievementsFor(withCompletedLessons(1));
    const first = items.find((item) => item.id === 'first-lesson');
    expect(first?.unlocked).toBe(true);
    expect(first?.percent).toBe(100);
    expect(unlockedAchievementIds(withCompletedLessons(1))).toContain('first-lesson');
  });

  it('reports partial progress towards the 60-lesson milestone', () => {
    const item = achievementsFor(withCompletedLessons(30)).find((entry) => entry.id === 'course-complete');
    expect(item?.current).toBe(30);
    expect(item?.target).toBe(60);
    expect(item?.percent).toBe(50);
    expect(item?.unlocked).toBe(false);
  });

  it('unlocks course-complete only at 60 lessons', () => {
    const ids = unlockedAchievementIds(withCompletedLessons(60));
    expect(ids).toContain('module-1');
    expect(ids).toContain('half-way');
    expect(ids).toContain('course-complete');
  });

  it('unlocks XP and bookmark achievements from progress', () => {
    const state = emptyState();
    state.daily['2026-01-01'] = { minutes: 60, xp: 1000 };
    state.bookmarks = Array.from({ length: 25 }, (_, index) => ({
      korean: `단어${index}`,
      romanization: `word${index}`,
      english: `word ${index}`,
      bangla: `শব্দ ${index}`,
    }));
    const ids = unlockedAchievementIds(state);
    expect(ids).toContain('xp-100');
    expect(ids).toContain('xp-1000');
    expect(ids).toContain('minutes-60');
    expect(ids).toContain('words-5');
    expect(ids).toContain('words-25');
  });

  it('unlocks the final exam badge after a passing attempt', () => {
    const state = emptyState();
    state.attempts = [
      {
        id: 'final-1',
        day: 60,
        score: 18,
        total: 20,
        date: '2026-01-01T10:00:00.000Z',
        wrong: [],
      },
    ];
    expect(unlockedAchievementIds(state)).toContain('final-pass');
  });

  it('module-1 needs the 7 lessons of Module 1, not any 7 lessons', () => {
    const item = achievementsFor(withCompletedLessons(7)).find((entry) => entry.id === 'module-1');
    expect(item?.target).toBe(7);
    expect(item?.description).toContain('7 lessons');
    expect(item?.unlocked).toBe(true);

    const laterOnly = emptyState();
    for (let day = 8; day <= 14; day++) {
      laterOnly.lessons[String(day)] = {
        reading: true, listening: true, speaking: true,
        quizBest: 100, completed: true, completedAt: '2026-01-01T10:00:00.000Z',
      };
    }
    const later = achievementsFor(laterOnly).find((entry) => entry.id === 'module-1');
    expect(later?.current).toBe(0);
    expect(later?.unlocked).toBe(false);
  });

  it('streak achievements stay unlocked after the streak ends', () => {
    const state = emptyState();
    for (let i = 1; i <= 7; i++) {
      state.daily[`2026-01-0${i}`] = { minutes: 30, xp: 50 };
    }
    const ids = unlockedAchievementIds(state);
    expect(ids).toContain('streak-3');
    expect(ids).toContain('streak-7');
    expect(ids).not.toContain('streak-30');
  });

  it('one-hour milestone cannot stay locked after completed lessons', () => {
    // No recorded minutes at all, but 3 completed lessons imply study time.
    const item = achievementsFor(withCompletedLessons(3)).find((entry) => entry.id === 'minutes-60');
    expect(item?.unlocked).toBe(true);
  });
});
