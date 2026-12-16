import { describe, expect, it } from 'vitest';
import { alignSpeech, bestAlignment, compareSpeech, decomposeHangul } from './speechFeedback';

describe('alignSpeech', () => {
  it('scores an exact match 100% with all words correct', () => {
    const r = alignSpeech('저는 학생입니다', '저는 학생입니다.');
    expect(r.score).toBe(1);
    expect(r.words.map((w) => w.status)).toEqual(['correct', 'correct']);
  });

  it('ignores spacing differences from the recogniser', () => {
    const r = alignSpeech('저는학생입니다', '저는 학생입니다');
    expect(r.score).toBe(1);
    expect(r.words.every((w) => w.status === 'correct')).toBe(true);
  });

  it('marks a missing word wrong but keeps the rest green', () => {
    const r = alignSpeech('저는 입니다', '저는 학생입니다');
    expect(r.words[0].status).toBe('correct');
    expect(r.words[1].status).not.toBe('correct');
    expect(r.score).toBeGreaterThan(0.3);
    expect(r.score).toBeLessThan(0.85);
  });

  it('gives partial credit for a near-miss syllable', () => {
    // 학생 -> 학셍 (one jamo off in the last syllable)
    const r = alignSpeech('저는 학셍입니다', '저는 학생입니다');
    expect(r.words[1].score).toBeGreaterThan(0.6);
    expect(r.score).toBeGreaterThan(0.8);
  });

  it('penalises extra words only slightly', () => {
    const r = alignSpeech('저는 학생입니다 정말', '저는 학생입니다');
    expect(r.words.every((w) => w.status === 'correct')).toBe(true);
    expect(r.score).toBeGreaterThan(0.8);
    expect(r.extra.length).toBeGreaterThan(0);
  });

  it('scores empty recognition as zero, all words wrong', () => {
    const r = alignSpeech('', '안녕하세요');
    expect(r.score).toBe(0);
    expect(r.words).toEqual([{ word: '안녕하세요', status: 'wrong', score: 0, heard: '' }]);
  });

  it('scores completely different speech low', () => {
    const r = alignSpeech('맛있는 음식', '저는 학생입니다');
    expect(r.score).toBeLessThan(0.55);
  });
});

describe('bestAlignment', () => {
  it('picks the alternative closest to the target', () => {
    const { transcript, alignment } = bestAlignment(
      ['저는 학셍입니다', '저는 학생입니다', '전혀 다른 말'],
      '저는 학생입니다',
    );
    expect(transcript).toBe('저는 학생입니다');
    expect(alignment.score).toBe(1);
  });

  it('handles no alternatives', () => {
    expect(bestAlignment([], '안녕').alignment.score).toBe(0);
  });
});

describe('compareSpeech', () => {
  it('keeps match/close/different levels with word detail', () => {
    expect(compareSpeech('안녕하세요', '안녕하세요').level).toBe('match');
    expect(compareSpeech('안녕하세오', '안녕하세요').level).toBe('close');
    expect(compareSpeech('맛있어요', '안녕하세요').level).toBe('different');
    expect(compareSpeech('안녕하세요', '안녕하세요').words).toHaveLength(1);
  });
});

describe('decomposeHangul', () => {
  it('splits syllables into jamo', () => {
    expect(decomposeHangul('한')).toHaveLength(3);
    expect(decomposeHangul('가')).toHaveLength(2);
  });
});
