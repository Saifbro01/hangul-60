import { describe, expect, it } from 'vitest';
import type { ProgressState } from '../types';
import { emptyState } from '../utils/progressState';
import { activityLevel, buildHeatmap, reviewForecast, weekSummary } from './weekly';

const TODAY = '2026-12-13';

function stateWith(patch: Partial<ProgressState>): ProgressState {
  return { ...emptyState(), ...patch };
}

describe('activityLevel', () => {
  it('maps minutes to five quiet levels', () => {
    expect(activityLevel(0)).toBe(0);
    expect(activityLevel(-5)).toBe(0);
    expect(activityLevel(5)).toBe(1);
    expect(activityLevel(10)).toBe(2);
    expect(activityLevel(30)).toBe(3);
    expect(activityLevel(90)).toBe(4);
  });
});

describe('buildHeatmap', () => {
  it('returns 12 weeks ending today, oldest first', () => {
    const cells = buildHeatmap(stateWith({}), TODAY, 12);
    expect(cells).toHaveLength(84);
    expect(cells[0].key).toBe('2026-09-21');
    expect(cells[cells.length - 1].key).toBe(TODAY);
  });

  it('uses minutes for intensity and a light cell for a login-only day', () => {
    const cells = buildHeatmap(
      stateWith({
        daily: { [TODAY]: { minutes: 30, xp: 10 }, '2026-12-12': { minutes: 0, xp: 2 } },
        loginDays: ['2026-12-12', '2026-12-11'],
      }),
      TODAY,
      1,
    );
    const byKey = new Map(cells.map((cell) => [cell.key, cell]));
    expect(byKey.get(TODAY)?.level).toBe(3);
    expect(byKey.get('2026-12-12')?.level).toBe(1);
    expect(byKey.get('2026-12-11')?.level).toBe(1);
    expect(byKey.get('2026-12-10')?.level).toBe(0);
  });
});

describe('reviewForecast', () => {
  it('puts overdue cards on today and counts the coming days', () => {
    const card = (korean: string, due: string) => ({
      korean,
      due,
      interval: 1,
      ease: 2.5,
      reps: 1,
      lapses: 0,
      lastReviewed: '2026-12-10T00:00:00.000Z',
    });
    const forecast = reviewForecast(
      stateWith({
        reviews: {
          a: card('물', '2026-12-10'),
          b: card('밥', '2026-12-13'),
          c: card('집', '2026-12-14'),
          d: card('책', '2026-12-19'),
          e: card('차', '2026-12-20'),
        },
      }),
      TODAY,
      7,
    );

    expect(forecast).toHaveLength(7);
    expect(forecast[0]).toMatchObject({ key: TODAY, count: 2, overdue: 1 });
    expect(forecast[1]).toMatchObject({ key: '2026-12-14', count: 1 });
    expect(forecast[6]).toMatchObject({ key: '2026-12-19', count: 1 });
  });
});

describe('weekSummary', () => {
  it('counts only the last seven days of lessons, answers, reviews and minutes', () => {
    const summary = weekSummary(
      stateWith({
        lessons: {
          '1': { reading: true, listening: true, speaking: true, quizBest: 90, completed: true, completedAt: '2026-12-12T08:00:00.000Z' },
          '2': { reading: true, listening: true, speaking: true, quizBest: 80, completed: true, completedAt: '2026-12-01T08:00:00.000Z' },
        },
        attempts: [
          { id: 'a', day: 1, score: 8, total: 10, date: '2026-12-12T08:00:00.000Z', wrong: [] },
          { id: 'b', day: 2, score: 5, total: 10, date: '2026-12-09T08:00:00.000Z', wrong: [] },
          { id: 'c', day: 3, score: 0, total: 10, date: '2026-11-01T08:00:00.000Z', wrong: [] },
        ],
        reviews: {
          a: { korean: '물', due: '2026-12-20', interval: 3, ease: 2.5, reps: 2, lapses: 0, lastReviewed: '2026-12-11T09:00:00.000Z' },
          b: { korean: '밥', due: '2026-12-20', interval: 3, ease: 2.5, reps: 2, lapses: 0, lastReviewed: '2026-11-20T09:00:00.000Z' },
        },
        daily: {
          '2026-12-13': { minutes: 12, xp: 20 },
          '2026-12-12': { minutes: 30, xp: 40 },
          '2026-12-06': { minutes: 0, xp: 2 },
          '2026-11-30': { minutes: 50, xp: 60 },
        },
      }),
      TODAY,
    );

    expect(summary.lessons).toBe(1);
    expect(summary.answered).toBe(20);
    expect(summary.correct).toBe(13);
    expect(summary.accuracy).toBe(65);
    expect(summary.reviews).toBe(1);
    expect(summary.minutes).toBe(42);
    expect(summary.activeDays).toBe(2);
  });

  it('reports null accuracy when nothing was answered', () => {
    expect(weekSummary(stateWith({}), TODAY).accuracy).toBeNull();
  });
});
