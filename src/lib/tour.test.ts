import { beforeEach, describe, expect, it } from 'vitest';
import {
  TOUR_STEPS,
  hasSeenTour,
  initialTourState,
  markTourSeen,
  shouldAutoShowTour,
  tourReducer,
} from './tour';

describe('tour seen flag', () => {
  beforeEach(() => localStorage.clear());

  it('starts unseen and is seen after marking, for device and user', () => {
    expect(hasSeenTour('user-1')).toBe(false);
    markTourSeen('user-1');
    expect(hasSeenTour('user-1')).toBe(true);
    // Device flag means a later sign-in on the same device is not nagged.
    expect(hasSeenTour('user-2')).toBe(true);
    expect(hasSeenTour('guest')).toBe(true);
  });
});

describe('shouldAutoShowTour', () => {
  const base = { pathname: '/', seen: false, completedCount: 0, authLoading: false };

  it('shows on landing and first dashboard entry', () => {
    expect(shouldAutoShowTour(base)).toBe(true);
    expect(shouldAutoShowTour({ ...base, pathname: '/dashboard' })).toBe(true);
  });

  it('never blocks auth, share, legal or settings pages', () => {
    for (const pathname of ['/login', '/signup', '/certificate/share', '/privacy', '/terms', '/settings', '/start']) {
      expect(shouldAutoShowTour({ ...base, pathname })).toBe(false);
    }
  });

  it('skips returning learners and anyone who already saw it', () => {
    expect(shouldAutoShowTour({ ...base, completedCount: 3 })).toBe(false);
    expect(shouldAutoShowTour({ ...base, seen: true })).toBe(false);
    expect(shouldAutoShowTour({ ...base, authLoading: true })).toBe(false);
  });
});

describe('tourReducer', () => {
  it('offer -> watch -> steps, next/back clamp, finish at the end', () => {
    let s = tourReducer(initialTourState, 'watch');
    expect(s).toEqual({ phase: 'steps', step: 0 });
    s = tourReducer(s, 'back');
    expect(s.step).toBe(0);
    s = tourReducer(s, 'next');
    expect(s.step).toBe(1);
    s = tourReducer(s, 'back');
    expect(s.step).toBe(0);
    for (let i = 0; i < TOUR_STEPS.length; i++) s = tourReducer(s, 'next');
    expect(s.phase).toBe('done');
  });

  it('skip works from the offer and mid-tour; replay restarts', () => {
    expect(tourReducer(initialTourState, 'skip').phase).toBe('done');
    const mid = { phase: 'steps' as const, step: 3 };
    expect(tourReducer(mid, 'skip').phase).toBe('done');
    expect(tourReducer({ phase: 'done', step: 3 }, 'replay')).toEqual({ phase: 'steps', step: 0 });
  });

  it('has 6-8 steps covering the main features', () => {
    expect(TOUR_STEPS.length).toBeGreaterThanOrEqual(6);
    expect(TOUR_STEPS.length).toBeLessThanOrEqual(8);
    const ids = TOUR_STEPS.map((s) => s.id);
    expect(ids).toContain('lessons');
    expect(ids).toContain('speaking');
    expect(ids).toContain('games');
  });
});
