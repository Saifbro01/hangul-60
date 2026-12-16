import { describe, expect, it } from 'vitest';
import type { LessonData } from '../types';
import { LESSONS } from '../data/lessons';
import { SURVIVAL_SCENARIOS } from '../data/survival';
import {
  answerBuilder,
  answerSpeed,
  builderAccuracy,
  builderQuestions,
  builderXp,
  emptyBuilderState,
  checkDictation,
  dictationPool,
  dictationQuestions,
  dictationXp,
  emptySpeedState,
  normalizeKorean,
  speedAccuracy,
  speedQuestions,
  speedXp,
  vocabPool,
} from './games';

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

const FIXTURE = [
  lesson(1, ['사과', '물', '책', '학교']),
  lesson(2, ['친구', '물', '집', '밥', '차', '개']),
];

describe('speed round', () => {
  it('builds a unique vocab pool, first occurrence wins', () => {
    const pool = vocabPool(FIXTURE);
    expect(pool).toHaveLength(9);
    expect(pool.find((p) => p.vocab.korean === '물')?.lessonDay).toBe(1);
  });

  it('generates deterministic questions with one correct choice', () => {
    const a = speedQuestions(FIXTURE, 42, 20);
    const b = speedQuestions(FIXTURE, 42, 20);
    expect(a).toEqual(b);
    for (const q of a) {
      expect(q.choices).toHaveLength(4);
      expect(q.choices[q.correctIndex].korean).toBe(q.vocab.korean);
      const meanings = q.choices.map((c) => c.english);
      expect(new Set(meanings).size).toBe(4);
    }
  });

  it('does not repeat a word until the pool is exhausted', () => {
    const qs = speedQuestions(FIXTURE, 7, 9);
    expect(new Set(qs.map((q) => q.vocab.korean)).size).toBe(9);
    const longer = speedQuestions(FIXTURE, 7, 30);
    for (let i = 1; i < longer.length; i += 1) {
      expect(longer[i].vocab.korean).not.toBe(longer[i - 1].vocab.korean);
    }
  });

  it('scores with combo bonus and resets combo on a miss', () => {
    let s = emptySpeedState;
    s = answerSpeed(s, true); // 10
    s = answerSpeed(s, true); // 12
    s = answerSpeed(s, true); // 14
    expect(s).toMatchObject({ score: 36, combo: 3, bestCombo: 3, correct: 3, answered: 3 });
    s = answerSpeed(s, false);
    expect(s).toMatchObject({ score: 36, combo: 0, bestCombo: 3, correct: 3, answered: 4 });
    expect(speedAccuracy(s)).toBe(75);
    expect(speedXp(s)).toBe(6);
  });

  it('caps combo bonus and XP', () => {
    let s = emptySpeedState;
    for (let i = 0; i < 20; i += 1) s = answerSpeed(s, true);
    // 10+12+14+16+18 then 20 each
    expect(s.score).toBe(10 + 12 + 14 + 16 + 18 + 20 * 15);
    expect(speedXp(s)).toBe(30);
  });

  it('works on the real course vocabulary', () => {
    const qs = speedQuestions(LESSONS, 123, 40);
    expect(qs).toHaveLength(40);
    expect(new Set(qs.map((q) => q.vocab.korean)).size).toBe(40);
  });
});

describe('dictation', () => {
  it('builds a sentence pool from lessons and survival', () => {
    const pool = dictationPool(FIXTURE);
    expect(pool.length).toBeGreaterThan(0);
    expect(pool.every((s) => s.korean.includes(' '))).toBe(true);
    const real = dictationPool(LESSONS, SURVIVAL_SCENARIOS);
    expect(real.length).toBeGreaterThan(100);
  });

  it('generates deterministic, non-repeating questions with tiles', () => {
    const pool = dictationPool(LESSONS, SURVIVAL_SCENARIOS);
    const a = dictationQuestions(pool, 99, 10);
    const b = dictationQuestions(pool, 99, 10);
    expect(a).toEqual(b);
    expect(a).toHaveLength(10);
    expect(new Set(a.map((q) => q.sentence.korean)).size).toBe(10);
    for (const q of a) {
      for (const word of q.sentence.korean.split(/\s+/)) {
        expect(q.tiles).toContain(word);
      }
      expect(q.tiles.length).toBe(q.sentence.korean.split(/\s+/).length + 2);
    }
  });

  it('prefers sentences from lessons the learner has reached', () => {
    const pool = dictationPool(LESSONS, []);
    const qs = dictationQuestions(pool, 5, 10, 3);
    const reachableCount = pool.filter((s) => s.lessonDay <= 3).length;
    // Every reached-lesson sentence is used before topping up from later days.
    expect(qs.filter((q) => q.sentence.lessonDay <= 3)).toHaveLength(
      Math.min(reachableCount, 10),
    );
    const later = dictationQuestions(pool, 5, 10, 30);
    expect(later.every((q) => q.sentence.lessonDay <= 30)).toBe(true);
  });

  it('normalizes spacing and punctuation away', () => {
    expect(normalizeKorean('저는 학교에 가요.')).toBe(normalizeKorean('저는학교에가요'));
    expect(normalizeKorean('안녕하세요!')).toBe('안녕하세요');
    expect(normalizeKorean('  ')).toBe('');
  });

  it('checks answers forgivingly and reports word accuracy', () => {
    expect(checkDictation('저는 학교에 가요', '저는 학교에 가요.').correct).toBe(true);
    expect(checkDictation('저는학교에가요', '저는 학교에 가요.').correct).toBe(true);
    expect(checkDictation('', '저는 학교에 가요.').correct).toBe(false);
    const partial = checkDictation('저는 집에 가요', '저는 학교에 가요.');
    expect(partial.correct).toBe(false);
    expect(partial.wordAccuracy).toBe(67);
    expect(dictationXp(10)).toBe(30);
    expect(dictationXp(4)).toBe(12);
  });
});

describe('sentence builder', () => {
  it('is deterministic, has no repeats, and tiles contain the sentence plus decoys', () => {
    const pool = dictationPool(LESSONS, SURVIVAL_SCENARIOS);
    const a = builderQuestions(pool, 42, 10, 60);
    const b = builderQuestions(pool, 42, 10, 60);
    expect(a).toEqual(b);
    expect(a).toHaveLength(10);
    expect(new Set(a.map((q) => q.sentence.korean)).size).toBe(10);
    for (const q of a) {
      const words = q.sentence.korean.split(/\s+/);
      for (const word of words) expect(q.tiles).toContain(word);
      expect(q.tiles.length).toBe(words.length + (words.length >= 3 ? 2 : 1));
      // Prompt meaning always exists for the learner.
      expect(q.sentence.english || q.sentence.bangla).toBeTruthy();
    }
  });

  it('prefers sentences from lessons the learner has reached', () => {
    const pool = dictationPool(LESSONS, []);
    const qs = builderQuestions(pool, 7, 10, 30);
    expect(qs.every((q) => q.sentence.lessonDay <= 30)).toBe(true);
    expect(builderQuestions([], 1)).toEqual([]);
  });

  it('scores with combos, resets on wrong, and caps XP', () => {
    let state = emptyBuilderState;
    state = answerBuilder(state, true);
    expect(state.score).toBe(10);
    state = answerBuilder(state, true);
    expect(state.score).toBe(22);
    expect(state.bestCombo).toBe(2);
    state = answerBuilder(state, false);
    expect(state.combo).toBe(0);
    expect(state.correct).toBe(2);
    expect(builderAccuracy(state)).toBe(67);
    expect(builderXp(10)).toBe(30);
    expect(builderXp(3)).toBe(9);
  });

  it('carries a grammar note from the source lesson', () => {
    const pool = dictationPool(LESSONS, []);
    const withNote = pool.filter((s) => s.grammarEn);
    expect(withNote.length).toBeGreaterThan(0);
    expect(withNote[0].lessonDay).toBeGreaterThan(0);
  });
});
