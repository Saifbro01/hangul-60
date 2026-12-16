import { describe, expect, it } from 'vitest';
import { SENTENCES, WORDS } from '../data/typing';
import {
  backspace,
  canonicalStrokes,
  composerText,
  emptyComposer,
  inputChar,
  inputJamo,
  itemPoints,
  jamoForLatinKey,
  keyForJamo,
  keyboardAccuracy,
  keyboardDeck,
  keyboardPool,
  keyboardXp,
  type ComposerState,
} from './keyboard';

/** Type a jamo string (spaces/punctuation included) through the composer. */
function type(strokes: string): string {
  let state: ComposerState = emptyComposer;
  for (const char of strokes) state = inputChar(state, char);
  return composerText(state);
}

describe('Hangul composition', () => {
  it('composes initial + medial + final into one syllable', () => {
    expect(type('ㅎㅏㄴ')).toBe('한');
    expect(type('ㅇㅏㄴㄴㅕㅇ')).toBe('안녕');
  });

  it('builds compound vowels (ㅗ+ㅏ=ㅘ, ㅡ+ㅣ=ㅢ)', () => {
    expect(type('ㄱㅗㅏ')).toBe('과');
    expect(type('ㅇㅡㅣ')).toBe('의');
    expect(type('ㅅㅏㄱㅗㅏ')).toBe('사과');
  });

  it('builds compound finals (ㄹ+ㄱ=ㄺ, ㅂ+ㅅ=ㅄ)', () => {
    expect(type('ㅇㅣㄹㄱ')).toBe('읽');
    expect(type('ㄱㅏㅂㅅ')).toBe('값');
  });

  it('moves a final to the next syllable when a vowel follows', () => {
    expect(type('ㅁㅓㄱㅇㅓㅇㅛ')).toBe('먹어요');
    // Compound final: first half stays, second half moves.
    expect(type('ㅇㅣㄹㄱㅓ')).toBe('일거');
  });

  it('keeps tense consonants out of the final slot', () => {
    // ㄸ cannot be a batchim, so it starts the next syllable.
    expect(type('ㅇㅏㄸㅏ')).toBe('아따');
    expect(type('ㅇㅣㅆㅇㅓㅇㅛ')).toBe('있어요');
  });

  it('handles lone jamo, spaces and punctuation', () => {
    expect(type('ㄱ')).toBe('ㄱ');
    expect(type('ㅏ')).toBe('ㅏ');
    expect(type('ㅇㅏㄴㄴㅕㅇㅎㅏㅅㅔㅇㅛ.')).toBe('안녕하세요.');
    expect(type('ㅈㅓㄴㅡㄴ ㅎㅏㄱㅅㅐㅇㅇㅣㅂㄴㅣㄷㅏ.')).toBe('저는 학생입니다.');
  });

  it('backspace removes one jamo step at a time', () => {
    let state = emptyComposer;
    for (const char of 'ㅇㅣㄹㄱ') state = inputJamo(state, char);
    expect(composerText(state)).toBe('읽');
    state = backspace(state);
    expect(composerText(state)).toBe('일');
    state = backspace(state);
    expect(composerText(state)).toBe('이');
    state = backspace(state);
    expect(composerText(state)).toBe('ㅇ');
    state = backspace(state);
    expect(composerText(state)).toBe('');
    // Then it eats committed syllables whole.
    state = emptyComposer;
    for (const char of 'ㅎㅏㄴ ') state = inputChar(state, char);
    expect(composerText(backspace(state))).toBe('한');
    expect(composerText(backspace(backspace(state)))).toBe('');
  });
});

describe('Latin key mapping', () => {
  it('maps the 2-set layout, including the shift layer', () => {
    expect(jamoForLatinKey('q')).toBe('ㅂ');
    expect(jamoForLatinKey('Q')).toBe('ㅃ');
    expect(jamoForLatinKey('k')).toBe('ㅏ');
    expect(jamoForLatinKey('O')).toBe('ㅒ');
    expect(jamoForLatinKey('P')).toBe('ㅖ');
    expect(jamoForLatinKey('1')).toBeUndefined();
  });

  it('gives a key hint for every jamo a learner must press', () => {
    expect(keyForJamo('ㅂ')).toEqual({ key: 'q', shift: false });
    expect(keyForJamo('ㅃ')).toEqual({ key: 'q', shift: true });
    expect(keyForJamo('ㅖ')).toEqual({ key: 'p', shift: true });
  });

  it('typing-lab key sequences compose into their Korean (words + sentences)', () => {
    for (const item of [...WORDS, ...SENTENCES]) {
      let state = emptyComposer;
      for (const key of item.keys) {
        const jamo = jamoForLatinKey(key);
        state = jamo ? inputJamo(state, jamo) : inputChar(state, key);
      }
      expect(composerText(state), item.korean).toBe(item.korean);
    }
  });
});

describe('canonical strokes', () => {
  it('splits syllables, compound vowels and compound finals', () => {
    expect(canonicalStrokes('한')).toEqual(['ㅎ', 'ㅏ', 'ㄴ']);
    expect(canonicalStrokes('과')).toEqual(['ㄱ', 'ㅗ', 'ㅏ']);
    expect(canonicalStrokes('읽')).toEqual(['ㅇ', 'ㅣ', 'ㄹ', 'ㄱ']);
    expect(canonicalStrokes('값')).toEqual(['ㄱ', 'ㅏ', 'ㅂ', 'ㅅ']);
    expect(canonicalStrokes('가요.')).toEqual(['ㄱ', 'ㅏ', 'ㅇ', 'ㅛ', '.']);
  });

  it('recomposes every pool item exactly (fair hints + accuracy)', () => {
    for (const level of [1, 2, 3] as const) {
      for (const item of keyboardPool(level)) {
        expect(type(canonicalStrokes(item.korean).join('')), item.korean).toBe(item.korean);
      }
    }
  });
});

describe('levels and deck', () => {
  it('level 1 is short words, level 2 longer words, level 3 sentences', () => {
    const syllables = (text: string) => [...text].filter((c) => c >= '가' && c <= '힣').length;
    expect(keyboardPool(1).length).toBeGreaterThan(5);
    expect(keyboardPool(1).every((item) => syllables(item.korean) <= 2)).toBe(true);
    expect(keyboardPool(2).length).toBeGreaterThan(3);
    expect(keyboardPool(2).every((item) => syllables(item.korean) >= 3)).toBe(true);
    expect(keyboardPool(3).every((item) => item.korean.includes(' ') || item.korean.endsWith('.'))).toBe(true);
  });

  it('deck is seeded, full-length and never repeats back-to-back', () => {
    const deck = keyboardDeck(1, 42, 60);
    expect(deck).toHaveLength(60);
    expect(keyboardDeck(1, 42, 60)).toEqual(deck);
    for (let i = 1; i < deck.length; i += 1) {
      expect(deck[i].korean).not.toBe(deck[i - 1].korean);
    }
  });
});

describe('scoring', () => {
  it('points grow with length/level and shrink with mistakes, with a floor', () => {
    expect(itemPoints('물', 0, 1)).toBe(10);
    expect(itemPoints('감사합니다', 0, 2)).toBe(55);
    expect(itemPoints('감사합니다', 5, 2)).toBe(45);
    expect(itemPoints('물', 99, 1)).toBe(5);
  });

  it('accuracy is a rounded percentage, 100 before any stroke', () => {
    expect(keyboardAccuracy(0, 0)).toBe(100);
    expect(keyboardAccuracy(9, 10)).toBe(90);
    expect(keyboardAccuracy(1, 3)).toBe(33);
  });

  it('XP is capped at 30 and halved for mashing (accuracy < 50%)', () => {
    expect(keyboardXp(1, 0, 100)).toBe(0);
    expect(keyboardXp(1, 5, 90)).toBe(15);
    expect(keyboardXp(3, 100, 100)).toBe(30);
    expect(keyboardXp(3, 6, 40)).toBe(15);
    expect(keyboardXp(2, -3, 100)).toBe(0);
  });
});
