import { beforeEach, describe, expect, it } from 'vitest';
import {
  TOUR_STEPS,
  hasSeenTour,
  initialTourState,
  isNewAccount,
  markTourSeen,
  shouldAutoShowTour,
  tourAutoShowDecision,
  tourReducer,
} from './tour';

describe('tour seen flag', () => {
  beforeEach(() => localStorage.clear());

  it('is per-user: another account on the same device still gets its one tour', () => {
    expect(hasSeenTour('user-1')).toBe(false);
    markTourSeen('user-1');
    expect(hasSeenTour('user-1')).toBe(true);
    expect(hasSeenTour('user-2')).toBe(false);
  });

  it('regression: marking seen on display means no repeat without any interaction', () => {
    // Component marks seen the moment the offer is shown; even if the app
    // is closed / ignored, the next visit must not show it again.
    const now = Date.parse('2026-12-16T12:00:00Z');
    const input = {
      pathname: '/dashboard',
      seen: hasSeenTour('new-user'),
      completedCount: 0,
      authLoading: false,
      signedIn: true,
      accountCreatedAt: '2026-12-16T11:00:00Z',
      progressReady: true,
      now,
    };
    expect(tourAutoShowDecision(input)).toBe('show');
    markTourSeen('new-user'); // done on display, before Skip/Watch
    expect(tourAutoShowDecision({ ...input, seen: hasSeenTour('new-user') })).toBe('never');
  });
});

describe('isNewAccount', () => {
  const now = Date.parse('2026-12-16T12:00:00Z');
  it('accepts accounts created within 7 days, rejects older/unknown', () => {
    expect(isNewAccount('2026-12-16T11:59:00Z', now)).toBe(true);
    expect(isNewAccount('2026-12-10T12:00:00Z', now)).toBe(true);
    expect(isNewAccount('2026-12-08T12:00:00Z', now)).toBe(false);
    expect(isNewAccount('2026-11-29T12:00:00Z', now)).toBe(false);
    expect(isNewAccount(null, now)).toBe(false);
    expect(isNewAccount('not-a-date', now)).toBe(false);
  });
});

describe('tourAutoShowDecision', () => {
  const now = Date.parse('2026-12-16T12:00:00Z');
  const newUser = {
    pathname: '/dashboard',
    seen: false,
    completedCount: 0,
    authLoading: false,
    signedIn: true,
    accountCreatedAt: '2026-12-16T10:00:00Z',
    progressReady: true,
    now,
  };

  it('shows once for a brand-new signed-in account', () => {
    expect(tourAutoShowDecision(newUser)).toBe('show');
    expect(shouldAutoShowTour({ ...newUser, pathname: '/' })).toBe(true);
  });

  it('never shows to guests (no landing-page auto-show anymore)', () => {
    expect(tourAutoShowDecision({ ...newUser, signedIn: false, pathname: '/' })).toBe('never');
    expect(tourAutoShowDecision({ ...newUser, signedIn: false })).toBe('never');
  });

  it('never shows to existing/returning users, and suppresses silently', () => {
    // Old account (owner case), even with no local progress loaded.
    expect(
      tourAutoShowDecision({ ...newUser, accountCreatedAt: '2026-11-29T10:00:00Z' }),
    ).toBe('suppress');
    // Any completed lesson, even on a new account.
    expect(tourAutoShowDecision({ ...newUser, completedCount: 21 })).toBe('suppress');
    // Unknown creation time is treated as existing, never nagged.
    expect(tourAutoShowDecision({ ...newUser, accountCreatedAt: null })).toBe('suppress');
  });

  it('waits for auth and cloud progress instead of racing empty local state', () => {
    expect(tourAutoShowDecision({ ...newUser, authLoading: true })).toBe('wait');
    expect(tourAutoShowDecision({ ...newUser, progressReady: false })).toBe('wait');
  });

  it('never blocks auth, share, legal, settings or start pages', () => {
    for (const pathname of ['/login', '/signup', '/certificate/share', '/privacy', '/terms', '/settings', '/start', '/lessons']) {
      expect(shouldAutoShowTour({ ...newUser, pathname })).toBe(false);
    }
  });

  it('already-seen users are never shown again', () => {
    expect(tourAutoShowDecision({ ...newUser, seen: true })).toBe('never');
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

  it('guide is Horangi the pet tiger', () => {
    expect(TOUR_STEPS[0].title).toBe("Hi, I'm Horangi, your pet tiger! Welcome to Hangul 60");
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
