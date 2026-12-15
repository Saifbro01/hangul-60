import type { ReviewCard, ReviewRating } from '../types';
import { addDays, localDateKey } from '../lib/localDate';

export const MIN_EASE = 1.3;
export const MAX_EASE = 3;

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
