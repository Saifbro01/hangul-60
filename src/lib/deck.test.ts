import { describe, expect, it } from 'vitest';
import { emptyState } from '../utils/progressState';
import { courseVocabulary } from '../engine/curriculum';
import {
  buildDeckQueue,
  deckExample,
  deckStats,
  deckSummary,
  emptyReviewCard,
  intervalLabel,
  nextDeckQueue,
  scheduleReview,
} from './deck';

const TODAY = '2026-12-16';
const vocab = courseVocabulary();

describe('buildDeckQueue', () => {
  it('puts due cards first (oldest due first), then saved, then course', () => {
    const state = emptyState();
    const [a, b, c] = vocab;
    state.reviews = {
      [a.korean]: { ...emptyReviewCard(a.korean, TODAY), due: '2026-12-15', reps: 2, interval: 3 },
      [b.korean]: { ...emptyReviewCard(b.korean, TODAY), due: '2026-12-10', reps: 1, interval: 1 },
      // Not due yet — must not appear as due, and blocks re-adding as course.
      [c.korean]: { ...emptyReviewCard(c.korean, TODAY), due: '2026-12-25', reps: 3, interval: 9 },
    };
    const saved = { korean: '사랑', romanization: 'sarang', bangla: 'ভালোবাসা', english: 'love' };
    state.bookmarks = [saved];

    const queue = buildDeckQueue(state, TODAY);
    expect(queue[0].korean).toBe(b.korean); // oldest due
    expect(queue[1].korean).toBe(a.korean);
    expect(queue[0].source).toBe('due');
    expect(queue[2]).toMatchObject({ korean: '사랑', source: 'saved', isNew: true });
    expect(queue.some((q) => q.korean === c.korean)).toBe(false);
    expect(queue.filter((q) => q.source === 'course').length).toBeLessThanOrEqual(10);
    expect(new Set(queue.map((q) => q.korean)).size).toBe(queue.length);
  });

  it('adds saved words automatically and respects the session limit', () => {
    const state = emptyState();
    state.bookmarks = vocab.slice(0, 30);
    const queue = buildDeckQueue(state, TODAY, 20);
    expect(queue).toHaveLength(20);
    expect(queue.every((q) => q.source === 'saved')).toBe(true);
  });

  it('stats count due, new saved and learned', () => {
    const state = emptyState();
    state.bookmarks = [vocab[0], vocab[1]];
    state.reviews = {
      [vocab[0].korean]: { ...emptyReviewCard(vocab[0].korean, TODAY), due: TODAY, reps: 1, lastReviewed: `${TODAY}T08:00:00` },
    };
    const stats = deckStats(state, TODAY);
    expect(stats).toMatchObject({ due: 1, newSaved: 1, totalCards: 1, learned: 1, saved: 2 });
  });
});

describe('SRS grading (shared SM-2 schedule)', () => {
  it('Again returns today, Hard/Good/Easy grow intervals in order', () => {
    const fresh = emptyReviewCard('학교', TODAY);
    expect(scheduleReview(fresh, 'again', TODAY)).toMatchObject({ interval: 0, due: TODAY, lapses: 1 });
    expect(scheduleReview(fresh, 'hard', TODAY).interval).toBe(1);
    expect(scheduleReview(fresh, 'good', TODAY).interval).toBe(1);
    expect(scheduleReview(fresh, 'easy', TODAY).interval).toBe(2);

    const mature = { ...fresh, interval: 10, reps: 4, ease: 2.5 };
    const hard = scheduleReview(mature, 'hard', TODAY).interval;
    const good = scheduleReview(mature, 'good', TODAY).interval;
    const easy = scheduleReview(mature, 'easy', TODAY).interval;
    expect(hard).toBeLessThan(good);
    expect(good).toBeLessThan(easy);
    expect(intervalLabel(mature, 'again', TODAY)).toBe('today');
  });

  it('Again re-queues at the end; other grades remove the card', () => {
    const state = emptyState();
    state.bookmarks = vocab.slice(0, 3);
    const queue = buildDeckQueue(state, TODAY, 3);
    expect(nextDeckQueue(queue, 'again').map((q) => q.korean)).toEqual([
      queue[1].korean,
      queue[2].korean,
      queue[0].korean,
    ]);
    expect(nextDeckQueue(queue, 'good')).toHaveLength(2);
    expect(nextDeckQueue([], 'again')).toEqual([]);
  });

  it('summary counts ratings and retention', () => {
    expect(deckSummary(['again', 'hard', 'good', 'easy', 'good'])).toEqual({
      reviewed: 5,
      again: 1,
      hard: 1,
      good: 2,
      easy: 1,
      retention: 60,
    });
    expect(deckSummary([]).retention).toBe(0);
  });

  it('finds an example sentence for course words', () => {
    const withExample = vocab.find((w) => deckExample(w.korean));
    expect(withExample).toBeTruthy();
    expect(deckExample(withExample!.korean)?.korean.length).toBeGreaterThan(0);
    expect(deckExample('없는단어xyz')).toBeNull();
  });
});
