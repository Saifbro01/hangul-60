import type { ProgressState, ReviewCard, ReviewRating, SkillStat, Vocab } from '../types';
import { addDays, localDateKey } from '../lib/localDate';
import { incorrectCounts } from '../utils/progressState';
import { findVocab, getLesson, MODULES } from '../data/lessons';
import { courseVocabulary, findLessonForWord } from './curriculum';

export const MIN_EASE = 1.3;
export const MAX_EASE = 3;
export const DAILY_CHALLENGE_SIZE = 8;

export interface RevisionWord extends Vocab {
  source: 'due' | 'mistake' | 'bookmark' | 'course';
  wrongCount: number;
  due: string | null;
}

export interface WeakSkill {
  type: string;
  correct: number;
  total: number;
  accuracy: number;
}

export interface ModuleWeakness {
  module: number;
  title: string;
  wrong: number;
  words: number;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function emptyReviewCard(korean: string, today = localDateKey()): ReviewCard {
  return { korean, due: today, interval: 0, ease: 2.5, reps: 0, lapses: 0, lastReviewed: null };
}

/**
 * SM-2 style scheduling. "Again" brings the card back today, "Hard" grows slowly,
 * "Good" follows the normal ease curve and "Easy" jumps ahead.
 */
export function scheduleReview(card: ReviewCard, rating: ReviewRating, today = localDateKey()): ReviewCard {
  let { interval, ease, reps, lapses } = card;

  if (rating === 'again') {
    reps = 0;
    interval = 0;
    ease = Math.max(MIN_EASE, ease - 0.2);
    lapses += 1;
  } else if (rating === 'hard') {
    interval = reps === 0 ? 1 : Math.max(1, Math.round(interval * 1.2));
    ease = Math.max(MIN_EASE, ease - 0.15);
    reps += 1;
  } else if (rating === 'good') {
    interval = reps === 0 ? 1 : reps === 1 ? 3 : Math.max(1, Math.round(interval * ease));
    reps += 1;
  } else {
    interval = reps === 0 ? 2 : reps === 1 ? 4 : Math.max(1, Math.round(interval * ease * 1.3));
    ease = Math.min(MAX_EASE, ease + 0.15);
    reps += 1;
  }

  return {
    ...card,
    due: addDays(today, interval),
    interval,
    ease: round2(ease),
    reps,
    lapses,
    lastReviewed: new Date().toISOString(),
  };
}

/** Human label for the interval a rating would produce, e.g. "3 days". */
export function intervalLabel(card: ReviewCard, rating: ReviewRating, today = localDateKey()): string {
  const next = scheduleReview(card, rating, today);
  if (next.interval === 0) return 'today';
  return next.interval === 1 ? '1 day' : `${next.interval} days`;
}

export function isDue(card: ReviewCard, today = localDateKey()): boolean {
  return card.due <= today;
}

export function reviewCards(state: ProgressState): Record<string, ReviewCard> {
  return state.reviews ?? {};
}

export function dueCards(state: ProgressState, today = localDateKey()): ReviewCard[] {
  return Object.values(reviewCards(state))
    .filter((card) => isDue(card, today))
    .sort((a, b) => a.due.localeCompare(b.due));
}

export function dueTomorrow(state: ProgressState, today = localDateKey()): number {
  const tomorrow = addDays(today, 1);
  return Object.values(reviewCards(state)).filter((card) => card.due === tomorrow).length;
}

export function nextDueDate(state: ProgressState, today = localDateKey()): string | null {
  const future = Object.values(reviewCards(state))
    .map((card) => card.due)
    .filter((due) => due > today)
    .sort();
  return future[0] ?? null;
}

/** Words missed in quizzes, most-missed first, with their vocabulary data. */
export function mistakeWords(state: ProgressState): { word: Vocab; count: number }[] {
  const counts = incorrectCounts(state);
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([korean, count]) => {
      const word = findVocab(korean);
      return word ? { word, count } : null;
    })
    .filter((entry): entry is { word: Vocab; count: number } => Boolean(entry));
}

export function mistakeCount(state: ProgressState): number {
  return mistakeWords(state).length;
}

/**
 * Builds a smart deck: due cards first, then mistakes, bookmarks and recent course
 * vocabulary so a new learner still has something useful to review.
 */
export function buildRevisionDeck(state: ProgressState, today = localDateKey(), limit = 20): RevisionWord[] {
  const cards = reviewCards(state);
  const out: RevisionWord[] = [];
  const seen = new Set<string>();

  const push = (word: Vocab, source: RevisionWord['source'], wrongCount: number) => {
    if (seen.has(word.korean) || out.length >= limit) return;
    seen.add(word.korean);
    out.push({ ...word, source, wrongCount, due: cards[word.korean]?.due ?? null });
  };

  for (const card of dueCards(state, today)) {
    const word = findVocab(card.korean);
    if (word) push(word, 'due', incorrectCounts(state)[word.korean] ?? 0);
  }

  for (const { word, count } of mistakeWords(state)) push(word, 'mistake', count);
  for (const word of state.bookmarks) push(word, 'bookmark', incorrectCounts(state)[word.korean] ?? 0);

  const recentDay = state.lastLessonDay;
  const recent = recentDay ? getLesson(recentDay) : null;
  if (recent) {
    for (const word of recent.vocabulary) push(word, 'course', 0);
  }
  for (const word of courseVocabulary()) push(word, 'course', 0);

  return out;
}

export function weakSkills(state: ProgressState, minimum = 1): WeakSkill[] {
  const skills = state.skills ?? {};
  return Object.entries(skills)
    .filter(([, stat]) => stat.total >= minimum)
    .map(([type, stat]: [string, SkillStat]) => ({
      type,
      correct: stat.correct,
      total: stat.total,
      accuracy: stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0,
    }))
    .sort((a, b) => a.accuracy - b.accuracy || b.total - a.total);
}

/** Groups wrong answers by the module that taught the word. */
export function moduleWeakness(state: ProgressState): ModuleWeakness[] {
  const byModule = new Map<number, { wrong: number; words: Set<string> }>();
  for (const { word, count } of mistakeWords(state)) {
    const lesson = findLessonForWord(word.korean);
    const module = lesson?.module ?? 0;
    if (!module) continue;
    const entry = byModule.get(module) ?? { wrong: 0, words: new Set<string>() };
    entry.wrong += count;
    entry.words.add(word.korean);
    byModule.set(module, entry);
  }
  return [...byModule.entries()]
    .map(([module, entry]) => ({
      module,
      title: getModuleTitle(module),
      wrong: entry.wrong,
      words: entry.words.size,
    }))
    .sort((a, b) => b.wrong - a.wrong);
}

function getModuleTitle(module: number): string {
  return MODULES.find((item) => item.number === module)?.title ?? `Module ${module}`;
}

/* ------------------------------------------------------------------ */
/* Daily challenge                                                     */
/* ------------------------------------------------------------------ */

function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], seed: number): T[] {
  const out = [...items];
  const random = seededRandom(seed);
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function challengeSeed(dateKey: string): number {
  return Number(dateKey.replace(/-/g, '')) || 1;
}

/** Deterministic 8-word challenge for a date: due cards and mistakes first. */
export function challengeWords(state: ProgressState, dateKey = localDateKey()): Vocab[] {
  const seed = challengeSeed(dateKey);
  const pool: Vocab[] = [];
  const seen = new Set<string>();
  const push = (word: Vocab) => {
    if (seen.has(word.korean)) return;
    seen.add(word.korean);
    pool.push(word);
  };

  for (const card of dueCards(state, dateKey)) {
    const word = findVocab(card.korean);
    if (word) push(word);
  }
  for (const { word } of mistakeWords(state)) push(word);
  for (const word of state.bookmarks) push(word);
  const recent = state.lastLessonDay ? getLesson(state.lastLessonDay) : null;
  if (recent) for (const word of recent.vocabulary) push(word);
  for (const word of courseVocabulary()) push(word);

  return shuffle(pool, seed).slice(0, DAILY_CHALLENGE_SIZE);
}

export function challengeRecord(state: ProgressState, dateKey = localDateKey()) {
  return state.challenges?.[dateKey] ?? null;
}

export function challengeCompleted(state: ProgressState, dateKey = localDateKey()): boolean {
  return Boolean(challengeRecord(state, dateKey));
}
