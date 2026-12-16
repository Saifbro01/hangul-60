import { KEYBOARD_ROWS, SENTENCES, WORDS } from '../data/typing';
import { mulberry32, shuffle } from './games';

/**
 * Korean keyboard practice (/keyboard): a real 두벌식 (2-set) composer.
 *
 * The older Typing trainer checks Latin key sequences; this game instead
 * feeds jamo into a small Hangul IME, so tapping ㅎ ㅏ ㄴ composes 한 on
 * screen exactly like a Korean keyboard. Pure logic only — composition,
 * canonical keystrokes, levels and scoring — so it is unit-tested without
 * a DOM. Content reuses the typing lab's words and sentences.
 */

// ---------------------------------------------------------------------------
// Jamo tables (compatibility jamo, in Unicode syllable order)
// ---------------------------------------------------------------------------

const INITIALS = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
const MEDIALS = ['ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ', 'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ'];
// Index 0 is "no final", matching the Unicode syllable formula.
const FINALS = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];

const COMPOUND_VOWELS: Record<string, string> = {
  'ㅗㅏ': 'ㅘ', 'ㅗㅐ': 'ㅙ', 'ㅗㅣ': 'ㅚ',
  'ㅜㅓ': 'ㅝ', 'ㅜㅔ': 'ㅞ', 'ㅜㅣ': 'ㅟ',
  'ㅡㅣ': 'ㅢ',
};
const COMPOUND_FINALS: Record<string, string> = {
  'ㄱㅅ': 'ㄳ', 'ㄴㅈ': 'ㄵ', 'ㄴㅎ': 'ㄶ',
  'ㄹㄱ': 'ㄺ', 'ㄹㅁ': 'ㄻ', 'ㄹㅂ': 'ㄼ', 'ㄹㅅ': 'ㄽ',
  'ㄹㅌ': 'ㄾ', 'ㄹㅍ': 'ㄿ', 'ㄹㅎ': 'ㅀ',
  'ㅂㅅ': 'ㅄ',
};
const splitOf = (table: Record<string, string>): Record<string, [string, string]> =>
  Object.fromEntries(Object.entries(table).map(([pair, joined]) => [joined, [pair[0], pair[1]]]));
const VOWEL_PARTS = splitOf(COMPOUND_VOWELS);
const FINAL_PARTS = splitOf(COMPOUND_FINALS);

/** Consonants that can never close a syllable (tense ㄸ ㅃ ㅉ). */
const NO_FINAL = new Set(['ㄸ', 'ㅃ', 'ㅉ']);

export const isConsonant = (jamo: string): boolean => INITIALS.includes(jamo);
export const isVowel = (jamo: string): boolean => MEDIALS.includes(jamo);
export const isJamo = (char: string): boolean => isConsonant(char) || isVowel(char);

// ---------------------------------------------------------------------------
// Composer state machine
// ---------------------------------------------------------------------------

export interface Composing {
  initial?: string;
  medial?: string;
  final?: string;
}

export interface ComposerState {
  /** Finished text (committed syllables, spaces, punctuation). */
  committed: string;
  /** The syllable currently being built, if any. */
  composing: Composing;
}

export const emptyComposer: ComposerState = { committed: '', composing: {} };

function renderComposing({ initial, medial, final }: Composing): string {
  if (initial && medial) {
    const code =
      0xac00 +
      (INITIALS.indexOf(initial) * MEDIALS.length + MEDIALS.indexOf(medial)) * FINALS.length +
      Math.max(0, FINALS.indexOf(final ?? ''));
    return String.fromCharCode(code);
  }
  return initial ?? medial ?? '';
}

/** Everything on screen: committed text plus the in-progress syllable. */
export function composerText(state: ComposerState): string {
  return state.committed + renderComposing(state.composing);
}

function commit(state: ComposerState): ComposerState {
  return { committed: composerText(state), composing: {} };
}

/** Feed one jamo (consonant or vowel) into the composer. */
export function inputJamo(state: ComposerState, jamo: string): ComposerState {
  if (!isJamo(jamo)) return state;
  const { initial, medial, final } = state.composing;

  if (isVowel(jamo)) {
    if (!initial && !medial) return { ...state, composing: { medial: jamo } };
    if (initial && !medial) return { ...state, composing: { initial, medial: jamo } };
    if (initial && medial && final) {
      // The final consonant moves to the next syllable: 먹 + ㅓ → 머거.
      // A compound final keeps its first half behind: 읽 + ㅓ → 일거.
      const parts = FINAL_PARTS[final];
      const kept = parts ? parts[0] : undefined;
      const moved = parts ? parts[1] : final;
      const done = commit({ ...state, composing: { initial, medial, final: kept } });
      return { ...done, composing: { initial: moved, medial: jamo } };
    }
    // initial+medial (no final) or a lone vowel: try a compound vowel
    // (ㅗ+ㅏ=ㅘ), otherwise finish this syllable and start a lone vowel.
    const joined = medial ? COMPOUND_VOWELS[medial + jamo] : undefined;
    if (joined) return { ...state, composing: { initial, medial: joined } };
    return { ...commit(state), composing: { medial: jamo } };
  }

  // Consonant input.
  if (!initial && !medial) return { ...state, composing: { initial: jamo } };
  if (initial && medial && !final && !NO_FINAL.has(jamo)) {
    return { ...state, composing: { initial, medial, final: jamo } };
  }
  if (initial && medial && final) {
    const joined = COMPOUND_FINALS[final + jamo];
    if (joined) return { ...state, composing: { initial, medial, final: joined } };
  }
  // Lone initial, lone vowel, tense consonant after a vowel, or a final
  // that cannot grow: finish the current syllable, start the next one.
  return { ...commit(state), composing: { initial: jamo } };
}

/** Feed a non-jamo character (space, punctuation): commits, then appends. */
export function inputChar(state: ComposerState, char: string): ComposerState {
  if (isJamo(char)) return inputJamo(state, char);
  const done = commit(state);
  return { committed: done.committed + char, composing: {} };
}

/**
 * Backspace removes one jamo step at a time, like a real IME:
 * 읽 → 일 → 이 → ㅇ → (gone), and only then eats committed syllables.
 */
export function backspace(state: ComposerState): ComposerState {
  const { initial, medial, final } = state.composing;
  if (final) {
    const parts = FINAL_PARTS[final];
    return { ...state, composing: { initial, medial, final: parts ? parts[0] : undefined } };
  }
  if (medial) {
    const parts = VOWEL_PARTS[medial];
    if (parts) return { ...state, composing: { initial, medial: parts[0] } };
    return { ...state, composing: initial ? { initial } : {} };
  }
  if (initial) return { ...state, composing: {} };
  return { committed: state.committed.slice(0, -1), composing: {} };
}

// ---------------------------------------------------------------------------
// Latin keys ⇄ jamo (두벌식 layout, reusing the typing lab's rows)
// ---------------------------------------------------------------------------

/** Shift layer of the 2-set layout, including ㅒ/ㅖ on O/P. */
export const SHIFT_JAMO: Record<string, string> = {
  q: 'ㅃ', w: 'ㅉ', e: 'ㄸ', r: 'ㄲ', t: 'ㅆ', o: 'ㅒ', p: 'ㅖ',
};

const LATIN_TO_JAMO: Record<string, string> = {};
for (const row of KEYBOARD_ROWS) {
  for (const key of row) {
    LATIN_TO_JAMO[key.key] = key.jamo;
    const shifted = SHIFT_JAMO[key.key];
    if (shifted) LATIN_TO_JAMO[key.key.toUpperCase()] = shifted;
  }
}

/** 'q' → ㅂ, 'Q' → ㅃ, 'k' → ㅏ … undefined for non-layout keys. */
export function jamoForLatinKey(key: string): string | undefined {
  return LATIN_TO_JAMO[key];
}

export interface KeyHint {
  /** Latin key to press, lower-case. */
  key: string;
  /** True when Shift must be held (tense consonants, ㅒ, ㅖ). */
  shift: boolean;
}

/** Which physical/on-screen key produces this jamo (for hints/highlight). */
export function keyForJamo(jamo: string): KeyHint | undefined {
  for (const [latin, value] of Object.entries(LATIN_TO_JAMO)) {
    if (value === jamo) return { key: latin.toLowerCase(), shift: latin !== latin.toLowerCase() };
  }
  return undefined;
}

// ---------------------------------------------------------------------------
// Canonical keystrokes for a target
// ---------------------------------------------------------------------------

/**
 * The jamo keystroke sequence that types `target` on a 2-set keyboard:
 * syllables split into initial / medial / final, compound vowels and
 * finals split into their two strokes, spaces and punctuation kept.
 * Feeding the result back through the composer reproduces the target,
 * which is what makes per-keystroke accuracy and next-key hints fair.
 */
export function canonicalStrokes(target: string): string[] {
  const strokes: string[] = [];
  for (const char of target) {
    const code = char.charCodeAt(0) - 0xac00;
    if (code < 0 || code >= INITIALS.length * MEDIALS.length * FINALS.length) {
      strokes.push(char);
      continue;
    }
    const final = FINALS[code % FINALS.length];
    const medial = MEDIALS[Math.floor(code / FINALS.length) % MEDIALS.length];
    const initial = INITIALS[Math.floor(code / (FINALS.length * MEDIALS.length))];
    strokes.push(initial);
    strokes.push(...(VOWEL_PARTS[medial] ?? [medial]));
    if (final) strokes.push(...(FINAL_PARTS[final] ?? [final]));
  }
  return strokes;
}

// ---------------------------------------------------------------------------
// Levels, items, scoring
// ---------------------------------------------------------------------------

export type KeyboardLevel = 1 | 2 | 3;

export interface KeyboardItem {
  korean: string;
  bangla: string;
  romanization?: string;
}

export interface KeyboardLevelInfo {
  level: KeyboardLevel;
  title: string;
  desc: string;
  seconds: number;
}

export const KEYBOARD_LEVELS: KeyboardLevelInfo[] = [
  { level: 1, title: 'Level 1 · Short words', desc: 'Two-syllable words. Watch each syllable compose as you tap.', seconds: 60 },
  { level: 2, title: 'Level 2 · Longer words', desc: 'Three syllables and up, with batchim and tense consonants.', seconds: 60 },
  { level: 3, title: 'Level 3 · Sentences', desc: 'Full sentences with spaces and a full stop.', seconds: 90 },
];

const syllables = (text: string): number =>
  [...text].filter((char) => char >= '가' && char <= '힣').length;

export function keyboardPool(level: KeyboardLevel): KeyboardItem[] {
  if (level === 3) return SENTENCES.map(({ korean, bangla }) => ({ korean, bangla }));
  const words = WORDS.filter((word) =>
    level === 1 ? syllables(word.korean) <= 2 : syllables(word.korean) >= 3,
  );
  return words.map(({ korean, bangla, romanization }) => ({ korean, bangla, romanization }));
}

/** A shuffled deck for one round; reshuffles (no instant repeat) when spent. */
export function keyboardDeck(level: KeyboardLevel, seed: number, count = 60): KeyboardItem[] {
  const pool = keyboardPool(level);
  if (!pool.length) return [];
  const rng = mulberry32(seed);
  const deck: KeyboardItem[] = [];
  while (deck.length < count) {
    const batch = shuffle(pool, rng);
    if (deck.length && batch.length > 1 && batch[0].korean === deck[deck.length - 1].korean) {
      [batch[0], batch[1]] = [batch[1], batch[0]];
    }
    deck.push(...batch);
  }
  return deck.slice(0, count);
}

/** Points for finishing one item: longer items and clean typing pay more. */
export function itemPoints(target: string, mistakes: number, level: KeyboardLevel): number {
  const base = syllables(target) * 10 + (level - 1) * 5;
  return Math.max(5, base - mistakes * 2);
}

export function keyboardAccuracy(correctStrokes: number, totalStrokes: number): number {
  return totalStrokes === 0 ? 100 : Math.round((correctStrokes / totalStrokes) * 100);
}

/**
 * XP for a finished round. Capped at 30 here (recordPracticeXp caps any
 * single award at 50), and halved when accuracy is under 50% so mashing
 * keys cannot farm XP.
 */
export function keyboardXp(level: KeyboardLevel, completed: number, accuracy: number): number {
  const raw = completed * (level + 2);
  const scaled = accuracy < 50 ? Math.floor(raw / 2) : raw;
  return Math.min(30, Math.max(0, scaled));
}
