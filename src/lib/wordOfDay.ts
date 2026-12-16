import type { ExampleSentence, LessonData, Vocab } from '../types';
import { localDateKey } from './localDate';

/**
 * Word of the day — one Korean word from the existing course vocabulary,
 * the same for every learner on a given local date.
 *
 * The pool is every unique vocabulary word in the 60 lessons (first
 * occurrence wins), shuffled once with a fixed seed so consecutive days
 * jump around the course instead of marching lesson by lesson. The day's
 * index is the epoch day number modulo the pool size, so no word repeats
 * until the whole pool has been shown (well over a year of words), and
 * the selection is a pure function of the date — no storage, no server.
 */

export interface WordOfDay {
  vocab: Vocab;
  /** Lesson day the word first appears in. */
  lessonDay: number;
  /** Example sentence from that lesson containing the word, if one exists. */
  example: ExampleSentence | null;
  /** Position in the rotation and pool size, e.g. for "word 123 of 540". */
  index: number;
  poolSize: number;
}

interface PoolEntry {
  vocab: Vocab;
  lessonDay: number;
  example: ExampleSentence | null;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Every unique course word, in a fixed shuffled rotation order. */
export function wordOfDayPool(lessons: readonly LessonData[]): PoolEntry[] {
  const seen = new Set<string>();
  const pool: PoolEntry[] = [];
  for (const lesson of lessons) {
    for (const vocab of lesson.vocabulary) {
      if (!vocab.korean || seen.has(vocab.korean)) continue;
      seen.add(vocab.korean);
      // Match the word itself, or its stem for dictionary-form verbs/adjectives
      // ending in 다 (타다 appears in sentences as 타요/탑니다).
      const stem = vocab.korean.length > 1 && vocab.korean.endsWith('다')
        ? vocab.korean.slice(0, -1)
        : vocab.korean;
      const matches = (text: string) => text.includes(vocab.korean) || text.includes(stem);
      const example =
        lesson.examples?.find((e) => matches(e.korean)) ??
        lesson.dialogue
          .filter((line) => matches(line.korean) && line.bangla)
          .map((line) => ({ korean: line.korean, bangla: line.bangla as string, english: line.english }))[0] ??
        null;
      pool.push({ vocab, lessonDay: lesson.day, example });
    }
  }
  // Fixed-seed shuffle: same rotation on every device and every visit.
  const rng = mulberry32(0x60da7);
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}

/** Whole days since the Unix epoch for a YYYY-MM-DD local date key. */
export function epochDay(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

export function wordOfDay(
  lessons: readonly LessonData[],
  dateKey: string = localDateKey(),
): WordOfDay | null {
  const pool = wordOfDayPool(lessons);
  if (!pool.length) return null;
  const index = ((epochDay(dateKey) % pool.length) + pool.length) % pool.length;
  const entry = pool[index];
  return { ...entry, index, poolSize: pool.length };
}
