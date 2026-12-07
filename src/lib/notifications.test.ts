import { describe, expect, it } from 'vitest';
import {
  reminderCopy,
  reminderTimeReached,
  studiedToday,
} from './notifications';
import { emptyState } from '../utils/progressState';

describe('reminder helpers', () => {
  it('fires at or after the chosen time', () => {
    expect(reminderTimeReached('19:00', new Date(2026, 0, 1, 18, 59))).toBe(false);
    expect(reminderTimeReached('19:00', new Date(2026, 0, 1, 19, 0))).toBe(true);
    expect(reminderTimeReached('19:00', new Date(2026, 0, 1, 23, 30))).toBe(true);
  });

  it('ignores an invalid time', () => {
    expect(reminderTimeReached('nope')).toBe(false);
    expect(reminderTimeReached('24:00')).toBe(false);
  });

  it('detects study minutes, quiz attempts and completed lessons', () => {
    const state = emptyState();
    expect(studiedToday(state, '2026-01-01')).toBe(false);

    const withMinutes = emptyState();
    withMinutes.daily['2026-01-01'] = { minutes: 1, xp: 2 };
    expect(studiedToday(withMinutes, '2026-01-01')).toBe(true);

    const withAttempt = emptyState();
    withAttempt.attempts = [
      { id: 'a', day: 1, score: 5, total: 8, date: '2026-01-01T12:00:00.000Z', wrong: [] },
    ];
    expect(studiedToday(withAttempt, '2026-01-01')).toBe(true);

    const withLesson = emptyState();
    withLesson.lessons['1'] = {
      reading: true,
      listening: true,
      speaking: true,
      quizBest: 100,
      completed: true,
      completedAt: '2026-01-01T12:00:00.000Z',
    };
    expect(studiedToday(withLesson, '2026-01-01')).toBe(true);
  });

  it('provides reminder copy in both languages', () => {
    expect(reminderCopy('en').title).toContain('HANGUL 60');
    expect(reminderCopy('bn').body).toContain('কোরিয়ান');
  });
});
