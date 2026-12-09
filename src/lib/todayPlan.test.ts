import { describe, expect, it } from 'vitest';
import { buildTodayPlan } from './todayPlan';

describe('buildTodayPlan', () => {
  it('combines lesson, revision, challenge and saved-word work with rough time', () => {
    const plan = buildTodayPlan({
      completedLessons: 3,
      totalLessons: 60,
      hasRecommendedLesson: true,
      revisionDue: 4,
      challengeCompleted: false,
      savedWords: 9,
    });

    expect(plan.estimatedMinutes).toBe(75);
    expect(plan.activeTasks).toBe(4);
    expect(plan.currentPercent).toBe(5);
    expect(plan.projectedCompletedLessons).toBe(4);
    expect(plan.projectedPercent).toBe(7);
    expect(plan.savedWordPracticeAvailable).toBe(true);
  });

  it('shows completed revision/challenge and no saved practice without saved words', () => {
    const plan = buildTodayPlan({
      completedLessons: 59,
      totalLessons: 60,
      hasRecommendedLesson: true,
      revisionDue: 0,
      challengeCompleted: true,
      savedWords: 0,
    });

    expect(plan.estimatedMinutes).toBe(60);
    expect(plan.activeTasks).toBe(1);
    expect(plan.projectedCompletedLessons).toBe(60);
    expect(plan.projectedPercent).toBe(100);
    expect(plan.remainingLessons).toBe(1);
  });

  it('has no scheduled work when the course, today and saved-word practice are clear', () => {
    const plan = buildTodayPlan({
      completedLessons: 60,
      totalLessons: 60,
      hasRecommendedLesson: false,
      revisionDue: 0,
      challengeCompleted: true,
      savedWords: 0,
    });

    expect(plan.activeTasks).toBe(0);
    expect(plan.estimatedMinutes).toBe(0);
  });
});
