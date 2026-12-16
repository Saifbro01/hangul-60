import { describe, expect, it } from 'vitest';
import { EPS_QUESTIONS, EPS_WORDS, epsXp } from './eps';
describe('eps', () => {
  it('has workplace vocab with Bangla meanings', () => {
    expect(EPS_WORDS.length).toBeGreaterThanOrEqual(48);
    expect(EPS_WORDS.every(w => w.bn && w.en && w.ko)).toBe(true);
    expect(new Set(EPS_WORDS.map(w=>w.cat)).size).toBe(4);
  });
  it('mock has listening and reading with valid answers', () => {
    expect(EPS_QUESTIONS.filter(q=>q.type==='listening')).toHaveLength(10);
    expect(EPS_QUESTIONS.filter(q=>q.type==='reading')).toHaveLength(10);
    for (const q of EPS_QUESTIONS) { expect(q.optionsEn).toHaveLength(4); expect(q.answer).toBeGreaterThanOrEqual(0); expect(q.answer).toBeLessThan(4); }
  });
  it('caps XP', () => { expect(epsXp(20)).toBe(30); expect(epsXp(5)).toBe(10); });
});
