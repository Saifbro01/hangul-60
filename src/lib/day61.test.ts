import { describe, expect, it } from 'vitest';
import type { LessonData, ProgressState } from '../types';
import type { SurvivalScenario } from '../data/survival';
import { buildDay61Session, day61CompletedCount, day61Percent, day61Record, day61Seed, DAY61_QUESTION_COUNT } from './day61';
import { emptyState } from '../utils/progressState';

function lesson(day: number, module: number): LessonData {
  const vocabulary = Array.from({ length: 10 }, (_, i) => ({
    korean: `단어${day}-${i}`,
    romanization: `daneo${day}-${i}`,
    bangla: `শব্দ ${day}-${i}`,
    english: `word ${day}-${i}`,
  }));
  return {
    day,
    module,
    title: `Lesson ${day}`,
    description: '',
    objectives: [],
    explainEn: `Grammar explanation for day ${day}.`,
    explainBn: `দিন ${day}-এর ব্যাকরণ ব্যাখ্যা।`,
    vocabulary,
    examples: [
      { korean: `저는 단어${day}-0 먹어요.`, bangla: 'আমি খাই।', english: `I eat word ${day}-0.` },
      { korean: `오늘 단어${day}-1 봐요.`, bangla: 'আজ দেখি।', english: `I see word ${day}-1 today.` },
    ],
    dialogue: [{ speaker: 'A', korean: `단어${day}-2 어디에 있어요?`, english: `Where is word ${day}-2?` }],
    roleplay: { scenario: '', prompt: '' },
    challenge: { prompt: '', target: '' },
    homework: { vocabulary: '', reading: '', listening: '', speaking: '' },
  };
}

const LESSONS: LessonData[] = [
  lesson(3, 1),
  lesson(18, 3),
  lesson(25, 4),
  lesson(40, 6),
  lesson(55, 8),
  lesson(60, 8),
];

const SCENARIOS: SurvivalScenario[] = [
  {
    id: 'cafe',
    emoji: '☕',
    titleKo: '카페',
    titleEn: 'Cafe',
    summary: 'ক্যাফে',
    phrases: [{ korean: '커피 주세요.', romanization: 'keopi juseyo', bangla: 'কফি দিন।', english: 'Coffee, please.' }],
    dialogue: [{ speaker: 'Staff', korean: '뭐 드릴까요?', romanization: 'mwo deurilkkayo', bangla: 'কী দেব?', english: 'What can I get you?' }],
    tips: [],
    quiz: [
      {
        question: '“커피 주세요.” — এর সঠিক অর্থ কোনটি?',
        options: ['কফি দিন।', 'পানি দিন।', 'বিল দিন।', 'মেনু দিন।'],
        answer: 0,
        explanation: '“커피 주세요.” means “Coffee, please.”',
      },
    ],
  },
];

describe('day61Seed', () => {
  it('is stable for a date and differs across dates', () => {
    expect(day61Seed('2026-12-16')).toBe(day61Seed('2026-12-16'));
    expect(day61Seed('2026-12-16')).not.toBe(day61Seed('2026-12-17'));
  });
});

describe('buildDay61Session', () => {
  it('builds a full mixed session from existing content', () => {
    const session = buildDay61Session(LESSONS, SCENARIOS, '2026-12-16');
    expect(session.exercises).toHaveLength(DAY61_QUESTION_COUNT);
    const types = new Set(session.exercises.map((exercise) => exercise.type));
    expect(types.has('mcq')).toBe(true);
    expect(types.has('listening')).toBe(true);
    expect(types.has('fill-blank')).toBe(true);
    expect(types.has('rearrange')).toBe(true);
    expect(types.has('typing')).toBe(true);
    expect(session.scenario?.id).toBe('cafe');
    expect(session.grammarLesson).not.toBeNull();
    expect(session.grammarLesson!.module).toBeGreaterThanOrEqual(3);
    expect(session.focusWords.length).toBeGreaterThan(0);
  });

  it('is deterministic within a day and changes the next day', () => {
    const a = buildDay61Session(LESSONS, SCENARIOS, '2026-12-16');
    const b = buildDay61Session(LESSONS, SCENARIOS, '2026-12-16');
    expect(b).toEqual(a);
    const next = buildDay61Session(LESSONS, SCENARIOS, '2026-12-17');
    expect(next.exercises.map((exercise) => exercise.prompt)).not.toEqual(
      a.exercises.map((exercise) => exercise.prompt),
    );
  });

  it('every choice question has unique options and a valid answer', () => {
    for (const date of ['2026-12-16', '2026-12-17', '2027-01-01', '2027-06-30']) {
      const session = buildDay61Session(LESSONS, SCENARIOS, date);
      const ids = new Set(session.exercises.map((exercise) => exercise.id));
      expect(ids.size).toBe(session.exercises.length);
      for (const exercise of session.exercises) {
        if ('options' in exercise) {
          expect(exercise.options.length).toBeGreaterThanOrEqual(2);
          expect(new Set(exercise.options).size).toBe(exercise.options.length);
          expect(exercise.answer).toBeGreaterThanOrEqual(0);
          expect(exercise.answer).toBeLessThan(exercise.options.length);
        }
        if (exercise.type === 'fill-blank') {
          expect(exercise.sentence).toContain('___');
          expect(exercise.options[exercise.answer]).toBe(exercise.wordKorean);
        }
        if (exercise.type === 'listening') {
          expect(exercise.speak).toBeTruthy();
          expect(exercise.options).toContain(exercise.speak);
        }
      }
    }
  });

  it('only tests words and sentences that exist in the fixture content', () => {
    const session = buildDay61Session(LESSONS, SCENARIOS, '2026-12-16');
    const knownWords = new Set(LESSONS.flatMap((item) => item.vocabulary.map((word) => word.korean)));
    for (const exercise of session.exercises) {
      if (exercise.wordKorean) expect(knownWords.has(exercise.wordKorean)).toBe(true);
    }
    for (const word of session.focusWords) expect(knownWords.has(word.korean)).toBe(true);
  });

  it('degrades gracefully with thin content', () => {
    const session = buildDay61Session([lesson(1, 1)], [], '2026-12-16');
    expect(session.exercises.length).toBeGreaterThan(0);
    expect(session.scenario).toBeNull();
    expect(session.grammarLesson?.day).toBe(1);
    const empty = buildDay61Session([], [], '2026-12-16');
    expect(empty.exercises).toEqual([]);
    expect(empty.scenario).toBeNull();
    expect(empty.grammarLesson).toBeNull();
  });
});

describe('day61 records', () => {
  it('reads the best record and counts completed days', () => {
    const state: ProgressState = {
      ...emptyState(),
      day61: {
        '2026-12-15': { date: '2026-12-15', score: 9, total: 12, completedAt: '2026-12-15T10:00:00Z' },
        '2026-12-16': { date: '2026-12-16', score: 11, total: 12, completedAt: '2026-12-16T10:00:00Z' },
      },
    };
    expect(day61Record(state, '2026-12-16')?.score).toBe(11);
    expect(day61Record(state, '2026-12-17')).toBeNull();
    expect(day61CompletedCount(state)).toBe(2);
    expect(day61CompletedCount(emptyState())).toBe(0);
  });

  it('scores as a rounded percent', () => {
    expect(day61Percent(9, 12)).toBe(75);
    expect(day61Percent(12, 12)).toBe(100);
    expect(day61Percent(0, 0)).toBe(0);
  });
});
