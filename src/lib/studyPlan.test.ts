import { beforeEach, describe, expect, it } from 'vitest';
import {
  buildSuggestions,
  isStudyPlanAnswers,
  loadStudyPlan,
  saveStudyPlan,
  suggestedStartDay,
  type StudyPlanAnswers,
} from './studyPlan';

const base: StudyPlanAnswers = { goal: 'conversation', level: 'beginner', minutes: 60 };

describe('studyPlan suggestions', () => {
  it('starts absolute beginners at Day 1, then speaking practice', () => {
    const steps = buildSuggestions(base, 1, 0);
    expect(steps[0]).toMatchObject({ to: '/learn/1', day: 1 });
    expect(steps[1].to).toBe('/speaking');
    expect(steps[2].to).toBe('/revision');
  });

  it('suggests a later start for learners who already read Hangul', () => {
    expect(suggestedStartDay('beginner')).toBe(1);
    expect(suggestedStartDay('hangul')).toBe(8);
    expect(suggestedStartDay('some')).toBe(15);
    const steps = buildSuggestions({ ...base, level: 'some' }, 1, 0);
    expect(steps[0].day).toBe(15);
  });

  it('existing progress always wins over the level suggestion', () => {
    const steps = buildSuggestions({ ...base, level: 'some' }, 4, 3);
    expect(steps[0]).toMatchObject({ to: '/learn/4', day: 4 });
  });

  it('adapts the second topic to the goal', () => {
    expect(buildSuggestions({ ...base, goal: 'travel' }, 1, 0)[1].to).toBe('/survival');
    expect(buildSuggestions({ ...base, goal: 'topik' }, 1, 0)[1].to).toBe('/grammar');
    expect(buildSuggestions({ ...base, goal: 'work-study' }, 1, 0)[1].to).toBe('/reading');
  });

  it('step minutes always sum to the daily budget', () => {
    for (const minutes of [20, 40, 60] as const) {
      const steps = buildSuggestions({ ...base, minutes }, 1, 0);
      expect(steps.reduce((sum, s) => sum + s.minutes, 0)).toBe(minutes);
    }
    // A 20-minute day stays to two focused steps.
    expect(buildSuggestions({ ...base, minutes: 20 }, 1, 0)).toHaveLength(2);
  });

  it('suggests Day 61+ once the course is finished', () => {
    const steps = buildSuggestions(base, null, 60);
    expect(steps[0].to).toBe('/day61');
  });
});

describe('studyPlan persistence', () => {
  beforeEach(() => localStorage.clear());

  it('round-trips answers per user', () => {
    saveStudyPlan('user-a', base);
    expect(loadStudyPlan('user-a')).toEqual(base);
    expect(loadStudyPlan('user-b')).toBeNull();
  });

  it('rejects malformed stored answers', () => {
    localStorage.setItem('hangul60:study-plan:user-a', '{"goal":"moon"}');
    expect(loadStudyPlan('user-a')).toBeNull();
    expect(isStudyPlanAnswers(null)).toBe(false);
    expect(isStudyPlanAnswers({ goal: 'travel', level: 'hangul', minutes: 25 })).toBe(false);
    expect(isStudyPlanAnswers(base)).toBe(true);
  });
});
