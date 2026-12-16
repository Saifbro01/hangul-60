import { describe, expect, it } from 'vitest';
import type { LessonData } from '../types';
import { epochDay, wordOfDay, wordOfDayPool } from './wordOfDay';
import { addDays } from './localDate';
import { LESSONS } from '../data/lessons';

function lesson(day: number, words: string[]): LessonData {
  return {
    day,
    module: 1,
    title: `Lesson ${day}`,
    description: '',
    objectives: [],
    explainEn: '',
    explainBn: '',
    vocabulary: words.map((korean) => ({
      korean,
      romanization: korean,
      bangla: `বাংলা ${korean}`,
      english: `english ${korean}`,
    })),
    examples: words.map((korean) => ({
      korean: `저는 ${korean} 좋아요.`,
      bangla: 'আমি পছন্দ করি।',
      english: `I like ${korean}.`,
    })),
    dialogue: [],
    roleplay: { scenario: '', prompt: '' },
    challenge: { prompt: '', target: '' },
    homework: { vocabulary: '', reading: '', listening: '', speaking: '' },
  };
}

const LESSONS_FIXTURE = [lesson(1, ['사과', '물', '책']), lesson(2, ['학교', '물', '친구'])];

describe('wordOfDay', () => {
  it('builds a unique pool from course vocabulary, first occurrence wins', () => {
    const pool = wordOfDayPool(LESSONS_FIXTURE);
    expect(pool).toHaveLength(5);
    expect(pool.find((e) => e.vocab.korean === '물')?.lessonDay).toBe(1);
  });

  it('is deterministic: same date, same word', () => {
    const a = wordOfDay(LESSONS_FIXTURE, '2026-12-16');
    const b = wordOfDay(LESSONS_FIXTURE, '2026-12-16');
    expect(a).toEqual(b);
    expect(a?.example?.korean).toContain(a?.vocab.korean);
  });

  it('changes day to day and does not repeat until the pool wraps', () => {
    const words = Array.from({ length: 5 }, (_, i) =>
      wordOfDay(LESSONS_FIXTURE, addDays('2026-12-16', i))?.vocab.korean,
    );
    expect(new Set(words).size).toBe(5);
    // Day 6 wraps back to day 1's word.
    expect(wordOfDay(LESSONS_FIXTURE, addDays('2026-12-16', 5))?.vocab.korean).toBe(words[0]);
  });

  it('wraps safely for dates before the epoch', () => {
    expect(epochDay('1970-01-01')).toBe(0);
    const result = wordOfDay(LESSONS_FIXTURE, '1960-01-01');
    expect(result).not.toBeNull();
    expect(result!.index).toBeGreaterThanOrEqual(0);
    expect(result!.index).toBeLessThan(result!.poolSize);
  });

  it('returns null for an empty pool', () => {
    expect(wordOfDay([], '2026-12-16')).toBeNull();
  });

  it('real course pool rotates for a full year without repeating', () => {
    const pool = wordOfDayPool(LESSONS);
    expect(pool.length).toBeGreaterThanOrEqual(365);
    const today = wordOfDay(LESSONS, '2026-12-16');
    expect(today?.vocab.korean).toBeTruthy();
    expect(today?.vocab.bangla).toBeTruthy();
    expect(today?.vocab.english).toBeTruthy();
  });
});
