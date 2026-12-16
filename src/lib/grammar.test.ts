import { describe, expect, it } from 'vitest';
import { GRAMMAR_ENTRIES, collectGrammar, searchGrammar } from './grammar';
import { LESSONS } from '../data/lessons';

describe('grammar reference collection', () => {
  it('collects one entry per lesson with an explanation, in day order', () => {
    expect(GRAMMAR_ENTRIES.length).toBeGreaterThanOrEqual(50);
    const days = GRAMMAR_ENTRIES.map((entry) => entry.day);
    expect(days).toEqual([...days].sort((a, b) => a - b));
    expect(new Set(days).size).toBe(days.length);
  });

  it('carries the lesson explanation and examples unchanged', () => {
    const day16 = GRAMMAR_ENTRIES.find((entry) => entry.day === 16);
    const lesson = LESSONS.find((item) => item.day === 16);
    expect(day16?.title).toContain('은/는');
    expect(day16?.explainEn).toBe(lesson?.explainEn);
    expect(day16?.explainBn).toBe(lesson?.explainBn);
    expect(day16?.module).toBe(3);
    expect(day16?.examples.length).toBeGreaterThan(0);
  });

  it('falls back to dialogue lines when a lesson has no examples', () => {
    const early = GRAMMAR_ENTRIES.filter((entry) => entry.module === 1);
    expect(early.length).toBeGreaterThan(0);
    for (const entry of early) {
      expect(entry.examples.length).toBeGreaterThan(0);
      expect(entry.examples[0].korean).toBeTruthy();
    }
  });

  it('skips lessons without an explanation', () => {
    const blank = { ...LESSONS[0], day: 999, explainEn: '  ', explainBn: '' };
    expect(collectGrammar([blank])).toHaveLength(0);
  });
});

describe('grammar search', () => {
  it('finds a pattern by its Korean form', () => {
    const results = searchGrammar(GRAMMAR_ENTRIES, '은/는');
    expect(results.some((entry) => entry.day === 16)).toBe(true);
  });

  it('finds entries by English explanation text', () => {
    const results = searchGrammar(GRAMMAR_ENTRIES, 'topic');
    expect(results.some((entry) => entry.day === 16)).toBe(true);
  });

  it('finds entries by Bangla explanation text', () => {
    const results = searchGrammar(GRAMMAR_ENTRIES, 'কর্তা');
    expect(results.length).toBeGreaterThan(0);
  });

  it('requires every term to match', () => {
    const both = searchGrammar(GRAMMAR_ENTRIES, '은/는 topic');
    expect(both.some((entry) => entry.day === 16)).toBe(true);
    expect(searchGrammar(GRAMMAR_ENTRIES, '은/는 zzzzz')).toHaveLength(0);
  });

  it('filters by module and returns everything for an empty query', () => {
    expect(searchGrammar(GRAMMAR_ENTRIES, '')).toHaveLength(GRAMMAR_ENTRIES.length);
    const module3 = searchGrammar(GRAMMAR_ENTRIES, '', 3);
    expect(module3.length).toBeGreaterThan(0);
    expect(module3.every((entry) => entry.module === 3)).toBe(true);
    expect(searchGrammar(GRAMMAR_ENTRIES, '은/는', 1).every((entry) => entry.module === 1)).toBe(true);
  });
});
