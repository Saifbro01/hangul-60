import type { ExampleSentence, ProgressState, ReviewRating, Vocab } from '../types';
import { localDateKey } from './localDate';
import { findVocab, getLesson } from '../data/lessons';
import { courseVocabulary, findLessonForWord } from '../engine/curriculum';
import { dueCards } from '../engine/revision';

export { emptyReviewCard, intervalLabel, scheduleReview } from '../engine/reviewSchedule';

/**
 * Vocabulary Anki/SRS deck (feature 6) — a focused flip-card deck on top of
 * the existing Smart revision scheduling: same review_cards rows, same SM-2
 * scheduleReview grading, no second schedule to conflict. Queue order:
 * due cards first (oldest due first), then saved/bookmarked words that have
 * no card yet (added automatically), then fresh course words.
 */

export type DeckSource = 'due' | 'saved' | 'course';

export interface DeckCard extends Vocab {
  source: DeckSource;
  due: string | null;
  isNew: boolean;
}

export interface DeckStats {
  due: number;
  newSaved: number;
  totalCards: number;
  learned: number; // cards graded at least once
  saved: number;
}

export const DECK_SESSION_SIZE = 20;
export const DECK_NEW_COURSE_LIMIT = 10;

export function deckStats(state: ProgressState, today: string = localDateKey()): DeckStats {
  const cards = Object.values(state.reviews ?? {});
  return {
    due: dueCards(state, today).length,
    newSaved: state.bookmarks.filter((w) => !state.reviews?.[w.korean]).length,
    totalCards: cards.length,
    learned: cards.filter((c) => c.reps > 0 || c.lastReviewed).length,
    saved: state.bookmarks.length,
  };
}

export function buildDeckQueue(
  state: ProgressState,
  today: string = localDateKey(),
  limit: number = DECK_SESSION_SIZE,
): DeckCard[] {
  const out: DeckCard[] = [];
  const seen = new Set<string>();
  const push = (word: Vocab, source: DeckSource) => {
    if (seen.has(word.korean) || out.length >= limit) return;
    seen.add(word.korean);
    const card = state.reviews?.[word.korean];
    out.push({ ...word, source, due: card?.due ?? null, isNew: !card });
  };

  // 1. Due cards, oldest first (dueCards already sorts by due date).
  for (const card of dueCards(state, today)) {
    const word = state.bookmarks.find((b) => b.korean === card.korean) ?? findVocab(card.korean);
    if (word) push(word, 'due');
  }
  // 2. Saved words join the deck automatically, even before first grading.
  for (const word of state.bookmarks) push(word, 'saved');
  // 3. Fresh course words: recent lesson first, then course order, capped
  //    so a session is not flooded with brand-new cards.
  let newCourse = 0;
  const pushCourse = (word: Vocab) => {
    if (newCourse >= DECK_NEW_COURSE_LIMIT || seen.has(word.korean) || state.reviews?.[word.korean]) return;
    newCourse += 1;
    push(word, 'course');
  };
  const recent = state.lastLessonDay ? getLesson(state.lastLessonDay) : null;
  if (recent) for (const word of recent.vocabulary) pushCourse(word);
  for (const word of courseVocabulary()) pushCourse(word);

  return out;
}

/** After grading: "Again" re-queues the card at the end, others leave. */
export function nextDeckQueue(queue: DeckCard[], rating: ReviewRating): DeckCard[] {
  if (!queue.length) return queue;
  const [current, ...rest] = queue;
  return rating === 'again' ? [...rest, current] : rest;
}

export interface DeckSummary {
  reviewed: number;
  again: number;
  hard: number;
  good: number;
  easy: number;
  /** Share graded Good/Easy, 0–100. */
  retention: number;
}

export function deckSummary(ratings: ReviewRating[]): DeckSummary {
  const count = (r: ReviewRating) => ratings.filter((x) => x === r).length;
  const good = count('good');
  const easy = count('easy');
  return {
    reviewed: ratings.length,
    again: count('again'),
    hard: count('hard'),
    good,
    easy,
    retention: ratings.length ? Math.round(((good + easy) / ratings.length) * 100) : 0,
  };
}

/** Example sentence for a word from its lesson, preferring one containing it. */
export function deckExample(korean: string): ExampleSentence | null {
  const lesson = findLessonForWord(korean);
  if (!lesson?.examples?.length) return null;
  return lesson.examples.find((e) => e.korean.includes(korean)) ?? lesson.examples[0];
}
