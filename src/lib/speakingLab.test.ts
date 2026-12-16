import { describe, expect, it } from 'vitest';
import type { LessonData } from '../types';
import type { SurvivalScenario } from '../data/survival';
import {
  buildSpeakingPool,
  emptySpeakingSession,
  isPassingFeedback,
  recordSpeakingAttempt,
  speakingSessionSummary,
} from './speakingLab';

function lesson(partial: Partial<LessonData>): LessonData {
  return {
    day: 15,
    module: 3,
    title: 'Test lesson',
    description: '',
    objectives: [],
    explainEn: '',
    explainBn: '',
    vocabulary: [],
    dialogue: [],
    roleplay: { scenario: '', prompt: '' },
    challenge: { prompt: '', target: '' },
    homework: { vocabulary: '', reading: '', listening: '', speaking: '' },
    ...partial,
  };
}

const LESSONS: LessonData[] = [
  lesson({
    day: 15,
    module: 3,
    examples: [{ korean: '저는 밥을 먹어요.', bangla: 'আমি ভাত খাই।', english: 'I eat rice.' }],
    dialogue: [
      { speaker: 'A', korean: '뭐 먹어요?', english: 'What are you eating?' },
      // Same line as the example, without the full stop: must not repeat.
      { speaker: 'B', korean: '저는 밥을 먹어요', english: 'I eat rice.' },
    ],
  }),
  lesson({
    day: 36,
    module: 6,
    examples: [{ korean: '얼마예요?', bangla: 'দাম কত?', english: 'How much is it?' }],
  }),
];

const SCENARIOS: SurvivalScenario[] = [
  {
    id: 'greetings',
    emoji: '👋',
    titleKo: '인사와 자기소개',
    titleEn: 'Greetings & introductions',
    summary: '',
    phrases: [
      {
        korean: '안녕하세요.',
        romanization: 'annyeonghaseyo',
        bangla: 'নমস্কার।',
        english: 'Hello.',
      },
    ],
    dialogue: [
      {
        speaker: 'Visitor',
        korean: '감사합니다.',
        romanization: 'gamsahamnida',
        bangla: 'ধন্যবাদ।',
        english: 'Thank you.',
      },
    ],
    tips: [],
    quiz: [],
  },
];

describe('buildSpeakingPool', () => {
  it('collects lesson examples, dialogue and survival lines without duplicates', () => {
    const pool = buildSpeakingPool(LESSONS, SCENARIOS, { source: 'all', module: null });
    expect(pool.map((item) => item.korean)).toEqual([
      '저는 밥을 먹어요.',
      '뭐 먹어요?',
      '얼마예요?',
      '안녕하세요.',
      '감사합니다.',
    ]);
    expect(pool[0]).toMatchObject({ kind: 'lesson', day: 15, module: 3, bangla: 'আমি ভাত খাই।' });
    expect(pool[3]).toMatchObject({
      kind: 'survival',
      romanization: 'annyeonghaseyo',
      scenarioTitle: 'Greetings & introductions',
    });
  });

  it('filters by source', () => {
    const lessonsOnly = buildSpeakingPool(LESSONS, SCENARIOS, { source: 'lessons', module: null });
    expect(lessonsOnly.every((item) => item.kind === 'lesson')).toBe(true);
    expect(lessonsOnly).toHaveLength(3);

    const survivalOnly = buildSpeakingPool(LESSONS, SCENARIOS, { source: 'survival', module: null });
    expect(survivalOnly.every((item) => item.kind === 'survival')).toBe(true);
    expect(survivalOnly).toHaveLength(2);
  });

  it('filters lessons by module and leaves survival items in place', () => {
    const pool = buildSpeakingPool(LESSONS, SCENARIOS, { source: 'all', module: 6 });
    expect(pool.map((item) => item.korean)).toEqual(['얼마예요?', '안녕하세요.', '감사합니다.']);

    const none = buildSpeakingPool(LESSONS, SCENARIOS, { source: 'lessons', module: 1 });
    expect(none).toEqual([]);
  });
});

describe('speaking session', () => {
  it('counts unique attempted and passed items across retries', () => {
    let session = emptySpeakingSession;
    session = recordSpeakingAttempt(session, 'a', false);
    session = recordSpeakingAttempt(session, 'a', true);
    session = recordSpeakingAttempt(session, 'b', false);
    // A later failed retry never un-passes an item.
    session = recordSpeakingAttempt(session, 'a', false);
    expect(speakingSessionSummary(session)).toEqual({ attempted: 2, passed: 1, attempts: 4 });
  });

  it('does not mutate the previous session', () => {
    const next = recordSpeakingAttempt(emptySpeakingSession, 'a', true);
    expect(emptySpeakingSession.results).toEqual({});
    expect(next.results.a).toEqual({ attempts: 1, passed: true });
  });
});

describe('isPassingFeedback', () => {
  it('passes match and close, not different', () => {
    expect(isPassingFeedback({ level: 'match', score: 1, message: '', words: [] })).toBe(true);
    expect(isPassingFeedback({ level: 'close', score: 0.7, message: '', words: [] })).toBe(true);
    expect(isPassingFeedback({ level: 'different', score: 0.2, message: '', words: [] })).toBe(false);
  });
});
