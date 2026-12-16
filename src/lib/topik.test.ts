import { describe, expect, it } from 'vitest';
import { LESSONS } from '../data/lessons';
import { SURVIVAL_SCENARIOS } from '../data/survival';
import {
  TOPIK_PRESETS,
  buildTopikPaper,
  formatClock,
  isExpired,
  remainingSeconds,
  scoreTopik,
  topikPreset,
  topikTypeCounts,
  topikXp,
} from './topik';

describe('topik presets', () => {
  it('offers 20 questions / 25 minutes and 40 / 50', () => {
    expect(TOPIK_PRESETS).toContainEqual({ id: 'standard', questions: 20, minutes: 25 });
    expect(TOPIK_PRESETS).toContainEqual({ id: 'full', questions: 40, minutes: 50 });
    expect(topikPreset('nope').id).toBe('standard');
  });

  it('splits a paper across the four sections', () => {
    expect(topikTypeCounts(20)).toEqual({ listening: 5, vocabulary: 5, grammar: 5, reading: 5 });
    expect(topikTypeCounts(40)).toEqual({ listening: 10, vocabulary: 10, grammar: 10, reading: 10 });
    const ten = topikTypeCounts(10);
    expect(Object.values(ten).reduce((a, b) => a + b, 0)).toBe(10);
  });
});

describe('buildTopikPaper', () => {
  it('builds a deterministic 20-question paper with all four types', () => {
    const a = buildTopikPaper(LESSONS, SURVIVAL_SCENARIOS, 42, 20);
    const b = buildTopikPaper(LESSONS, SURVIVAL_SCENARIOS, 42, 20);
    expect(a).toEqual(b);
    expect(a).toHaveLength(20);
    for (const type of ['listening', 'vocabulary', 'grammar', 'reading'] as const) {
      expect(a.filter((q) => q.type === type)).toHaveLength(5);
    }
    // Listening section comes first, like the real TOPIK I paper.
    expect(a.slice(0, 5).every((q) => q.type === 'listening')).toBe(true);
  });

  it('builds a full 40-question paper', () => {
    const paper = buildTopikPaper(LESSONS, SURVIVAL_SCENARIOS, 7, 40);
    expect(paper).toHaveLength(40);
  });

  it('every question has 4 unique options, one answer, Bangla + explanation', () => {
    const paper = buildTopikPaper(LESSONS, SURVIVAL_SCENARIOS, 123, 40);
    for (const q of paper) {
      expect(q.optionsEn).toHaveLength(4);
      expect(q.optionsBn).toHaveLength(4);
      expect(new Set(q.optionsEn.map((o) => o.trim().toLowerCase())).size).toBe(4);
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(4);
      expect(q.promptBn.length).toBeGreaterThan(0);
      expect(q.explanationEn.length).toBeGreaterThan(0);
      expect(q.explanationBn.length).toBeGreaterThan(0);
      if (q.type === 'listening') expect(q.speak).toBeTruthy();
      if (q.type === 'reading' || q.type === 'grammar') expect(q.passage).toBeTruthy();
      if (q.type === 'grammar') expect(q.passage).toContain('___');
    }
  });

  it('does not repeat a listening/reading target inside one paper', () => {
    const paper = buildTopikPaper(LESSONS, SURVIVAL_SCENARIOS, 99, 40);
    const speaks = paper.filter((q) => q.speak).map((q) => q.speak);
    expect(new Set(speaks).size).toBe(speaks.length);
    const passages = paper.filter((q) => q.type === 'reading').map((q) => q.passage);
    expect(new Set(passages).size).toBe(passages.length);
  });

  it('different seeds give different papers', () => {
    const a = buildTopikPaper(LESSONS, SURVIVAL_SCENARIOS, 1, 20);
    const b = buildTopikPaper(LESSONS, SURVIVAL_SCENARIOS, 2, 20);
    expect(a.map((q) => q.id + q.promptEn)).not.toEqual(b.map((q) => q.id + q.promptEn));
  });
});

describe('scoreTopik', () => {
  const paper = buildTopikPaper(LESSONS, SURVIVAL_SCENARIOS, 42, 20);

  it('scores a perfect paper at 100% with capped XP', () => {
    const result = scoreTopik(paper, paper.map((q) => q.answer));
    expect(result.correct).toBe(20);
    expect(result.percent).toBe(100);
    expect(result.band).toBe('excellent');
    expect(result.xp).toBe(30);
    expect(result.byType).toHaveLength(4);
    expect(result.byType.every((row) => row.percent === 100)).toBe(true);
  });

  it('counts unanswered as wrong and breaks down by type', () => {
    const answers = paper.map((q, i) => (i < 5 ? q.answer : null));
    const result = scoreTopik(paper, answers);
    expect(result.correct).toBe(5);
    expect(result.answered).toBe(5);
    expect(result.percent).toBe(25);
    expect(result.band).toBe('keep-practising');
    const listening = result.byType.find((row) => row.type === 'listening');
    expect(listening).toMatchObject({ correct: 5, total: 5, percent: 100 });
  });

  it('caps XP at 50 however many are correct', () => {
    expect(topikXp(40)).toBe(50);
    expect(topikXp(0)).toBe(0);
    expect(topikXp(-3)).toBe(0);
  });
});

describe('timer maths', () => {
  it('counts down and expires at zero', () => {
    const start = 1_000_000;
    expect(remainingSeconds(1500, start, start)).toBe(1500);
    expect(remainingSeconds(1500, start, start + 61_000)).toBe(1439);
    expect(remainingSeconds(1500, start, start + 9_999_000)).toBe(0);
    expect(isExpired(1500, start, start + 1_499_000)).toBe(false);
    expect(isExpired(1500, start, start + 1_500_000)).toBe(true);
  });

  it('formats mm:ss', () => {
    expect(formatClock(0)).toBe('00:00');
    expect(formatClock(65)).toBe('01:05');
    expect(formatClock(25 * 60)).toBe('25:00');
    expect(formatClock(50 * 60)).toBe('50:00');
    expect(formatClock(-5)).toBe('00:00');
  });
});
