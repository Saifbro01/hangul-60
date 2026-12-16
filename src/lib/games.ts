import type { LessonData, Vocab } from '../types';
import type { SurvivalScenario } from '../data/survival';

/**
 * Duolingo-style practice games: Flashcard Speed Round + Listening Dictation.
 *
 * Pure logic only — question generation, scoring and answer checking — so it
 * can be unit-tested without a DOM. Content comes from the existing course
 * vocabulary, lesson examples/dialogue and survival phrases; nothing new is
 * invented here. Generation is seeded, so the same seed always produces the
 * same round (handy for tests and for "play again" feeling fair).
 */

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: readonly T[], rng: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Random seed for a fresh round. */
export function randomSeed(): number {
  return Math.floor(Math.random() * 0xffffffff);
}

// ---------------------------------------------------------------------------
// Flashcard Speed Round
// ---------------------------------------------------------------------------

export interface SpeedQuestion {
  vocab: Vocab;
  lessonDay: number;
  /** Four meaning choices; exactly one is the word's own meaning. */
  choices: Vocab[];
  correctIndex: number;
}

export interface SpeedState {
  score: number;
  combo: number;
  bestCombo: number;
  correct: number;
  answered: number;
}

export const SPEED_ROUND_SECONDS = 60;
export const emptySpeedState: SpeedState = { score: 0, combo: 0, bestCombo: 0, correct: 0, answered: 0 };

/** Unique course vocabulary with the day each word first appears. */
export function vocabPool(lessons: readonly LessonData[]): { vocab: Vocab; lessonDay: number }[] {
  const seen = new Set<string>();
  const pool: { vocab: Vocab; lessonDay: number }[] = [];
  for (const lesson of lessons) {
    for (const vocab of lesson.vocabulary) {
      if (!vocab.korean || seen.has(vocab.korean)) continue;
      seen.add(vocab.korean);
      pool.push({ vocab, lessonDay: lesson.day });
    }
  }
  return pool;
}

/**
 * A deck of speed questions. Words do not repeat until the whole pool has
 * been used; distractors are other words whose English AND Bangla meanings
 * differ from the answer, so there is never a second correct choice.
 */
export function speedQuestions(
  lessons: readonly LessonData[],
  seed: number,
  count = 80,
): SpeedQuestion[] {
  const pool = vocabPool(lessons);
  if (pool.length < 4) return [];
  const rng = mulberry32(seed);
  const questions: SpeedQuestion[] = [];
  let deck = shuffle(pool, rng);
  let cursor = 0;
  while (questions.length < count) {
    if (cursor >= deck.length) {
      deck = shuffle(pool, rng);
      cursor = 0;
      // Avoid the same word twice in a row across the reshuffle.
      if (deck.length > 1 && questions.length && deck[0].vocab.korean === questions[questions.length - 1].vocab.korean) {
        [deck[0], deck[1]] = [deck[1], deck[0]];
      }
    }
    const entry = deck[cursor];
    cursor += 1;
    const distractors = shuffle(
      pool.filter(
        (p) =>
          p.vocab.korean !== entry.vocab.korean &&
          p.vocab.english.trim().toLowerCase() !== entry.vocab.english.trim().toLowerCase() &&
          p.vocab.bangla.trim() !== entry.vocab.bangla.trim(),
      ),
      rng,
    ).slice(0, 3);
    if (distractors.length < 3) continue;
    const choices = shuffle([entry.vocab, ...distractors.map((d) => d.vocab)], rng);
    questions.push({
      vocab: entry.vocab,
      lessonDay: entry.lessonDay,
      choices,
      correctIndex: choices.findIndex((c) => c.korean === entry.vocab.korean),
    });
  }
  return questions;
}

/**
 * Score one answer. Correct: 10 points + combo bonus (2 per combo step,
 * capped at +10). Wrong: combo resets, no points.
 */
export function answerSpeed(state: SpeedState, correct: boolean): SpeedState {
  if (!correct) {
    return { ...state, combo: 0, answered: state.answered + 1 };
  }
  const combo = state.combo + 1;
  const points = 10 + Math.min(combo - 1, 5) * 2;
  return {
    score: state.score + points,
    combo,
    bestCombo: Math.max(state.bestCombo, combo),
    correct: state.correct + 1,
    answered: state.answered + 1,
  };
}

export function speedAccuracy(state: SpeedState): number {
  return state.answered === 0 ? 0 : Math.round((state.correct / state.answered) * 100);
}

/** XP for a finished speed round, capped so grinding has diminishing returns. */
export function speedXp(state: SpeedState): number {
  return Math.min(30, state.correct * 2);
}

// ---------------------------------------------------------------------------
// Listening Dictation
// ---------------------------------------------------------------------------

export interface DictationSentence {
  korean: string;
  bangla: string;
  english: string;
  /** Lesson day it comes from, or 0 for survival phrases. */
  lessonDay: number;
  /** Lesson title naming the grammar pattern, when from a lesson. */
  grammarEn?: string;
  grammarBn?: string;
}

export interface DictationQuestion {
  sentence: DictationSentence;
  /** The sentence's words plus two decoys, shuffled, for tile mode. */
  tiles: string[];
}

export const DICTATION_ROUNDS = 10;

const HANGUL = /[\u3130-\u318f\uac00-\ud7a3]/;

export function sentenceWords(korean: string): string[] {
  return korean.trim().split(/\s+/).filter(Boolean);
}

/**
 * Sentences worth dictating: 2–8 words, contains Hangul, has a meaning.
 * Lesson examples + dialogue first, then survival phrases.
 */
export function dictationPool(
  lessons: readonly LessonData[],
  survival: readonly SurvivalScenario[] = [],
): DictationSentence[] {
  const seen = new Set<string>();
  const pool: DictationSentence[] = [];
  const add = (s: DictationSentence) => {
    const words = sentenceWords(s.korean);
    if (words.length < 2 || words.length > 8) return;
    if (!HANGUL.test(s.korean) || seen.has(s.korean)) return;
    if (!s.english && !s.bangla) return;
    seen.add(s.korean);
    pool.push(s);
  };
  for (const lesson of lessons) {
    for (const e of lesson.examples ?? []) {
      add({ korean: e.korean, bangla: e.bangla, english: e.english, lessonDay: lesson.day, grammarEn: lesson.title, grammarBn: lesson.titleBn });
    }
    for (const line of lesson.dialogue) {
      add({ korean: line.korean, bangla: line.bangla ?? '', english: line.english, lessonDay: lesson.day, grammarEn: lesson.title, grammarBn: lesson.titleBn });
    }
  }
  for (const scenario of survival) {
    for (const phrase of scenario.phrases) {
      add({ korean: phrase.korean, bangla: phrase.bangla, english: phrase.english, lessonDay: 0 });
    }
  }
  return pool;
}

/**
 * Pick a round of dictation questions. Sentences from lessons the learner has
 * reached (lessonDay <= maxDay, survival always allowed) are preferred; if
 * that leaves too few, the whole pool is used. No repeats within a round.
 */
export function dictationQuestions(
  pool: readonly DictationSentence[],
  seed: number,
  count = DICTATION_ROUNDS,
  maxDay = 0,
): DictationQuestion[] {
  if (!pool.length) return [];
  const rng = mulberry32(seed);
  const reachable = pool.filter((s) => s.lessonDay === 0 || (maxDay > 0 && s.lessonDay <= maxDay));
  const rest = pool
    .filter((s) => !reachable.includes(s))
    .sort((a, b) => a.lessonDay - b.lessonDay);
  // Reached lessons first; if they cannot fill a round, top up with the
  // nearest upcoming lessons rather than jumping to the end of the course.
  const picked = [
    ...shuffle(reachable, rng),
    ...shuffle(rest.slice(0, Math.max(0, count - reachable.length) * 3), rng),
  ].slice(0, Math.min(count, pool.length));
  const decoyWords = [...new Set(pool.flatMap((s) => sentenceWords(s.korean)))];
  return picked.map((sentence) => {
    const words = sentenceWords(sentence.korean);
    const decoys = shuffle(
      decoyWords.filter((w) => !words.includes(w)),
      rng,
    ).slice(0, 2);
    return { sentence, tiles: shuffle([...words, ...decoys], rng) };
  });
}

/**
 * Forgiving normalization for dictation answers: spacing and punctuation do
 * not matter, only the Hangul (and any digits/letters) the learner heard.
 */
export function normalizeKorean(text: string): string {
  return text
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\u3130-\u318f\uac00-\ud7a3a-z0-9]/g, '');
}

export interface DictationCheck {
  correct: boolean;
  /** Share of the target's words the answer contains, 0–100. */
  wordAccuracy: number;
}

export function checkDictation(answer: string, target: string): DictationCheck {
  const correct = normalizeKorean(answer) !== '' && normalizeKorean(answer) === normalizeKorean(target);
  const targetWords = sentenceWords(target).map(normalizeKorean).filter(Boolean);
  const answerWords = new Set(sentenceWords(answer).map(normalizeKorean).filter(Boolean));
  const matched = targetWords.filter((w) => answerWords.has(w)).length;
  return {
    correct,
    wordAccuracy: targetWords.length === 0 ? 0 : Math.round((matched / targetWords.length) * 100),
  };
}

/** XP for a finished dictation round. */
export function dictationXp(correct: number): number {
  return Math.min(30, correct * 3);
}

// ---------------------------------------------------------------------------
// Sentence Builder
// ---------------------------------------------------------------------------

export interface BuilderQuestion {
  sentence: DictationSentence;
  /** The sentence's words plus 1–2 decoys, shuffled. */
  tiles: string[];
}

export const BUILDER_ROUNDS = 10;

/**
 * Pick a round of sentence-builder questions from the dictation pool:
 * meaning is the prompt, Korean word tiles are the answer. Same level
 * preference as dictation (reached lessons first, survival always allowed),
 * no repeats within a round, 1 decoy for short sentences and 2 otherwise.
 */
export function builderQuestions(
  pool: readonly DictationSentence[],
  seed: number,
  count = BUILDER_ROUNDS,
  maxDay = 0,
): BuilderQuestion[] {
  if (!pool.length) return [];
  const rng = mulberry32(seed);
  const reachable = pool.filter((s) => s.lessonDay === 0 || (maxDay > 0 && s.lessonDay <= maxDay));
  const rest = pool
    .filter((s) => !reachable.includes(s))
    .sort((a, b) => a.lessonDay - b.lessonDay);
  const picked = [
    ...shuffle(reachable, rng),
    ...shuffle(rest.slice(0, Math.max(0, count - reachable.length) * 3), rng),
  ].slice(0, Math.min(count, pool.length));
  const decoyWords = [...new Set(pool.flatMap((s) => sentenceWords(s.korean)))];
  return picked.map((sentence) => {
    const words = sentenceWords(sentence.korean);
    const decoys = shuffle(
      decoyWords.filter((w) => !words.includes(w)),
      rng,
    ).slice(0, words.length >= 3 ? 2 : 1);
    return { sentence, tiles: shuffle([...words, ...decoys], rng) };
  });
}

export interface BuilderState {
  score: number;
  combo: number;
  bestCombo: number;
  correct: number;
  answered: number;
}

export const emptyBuilderState: BuilderState = {
  score: 0,
  combo: 0,
  bestCombo: 0,
  correct: 0,
  answered: 0,
};

/** Same scoring as the speed round: 10 + combo bonus capped at +10. */
export function answerBuilder(state: BuilderState, correct: boolean): BuilderState {
  return answerSpeed(state, correct);
}

export function builderAccuracy(state: BuilderState): number {
  return speedAccuracy(state);
}

/** XP for a finished builder round, capped like the other games. */
export function builderXp(correct: number): number {
  return Math.min(30, correct * 3);
}
