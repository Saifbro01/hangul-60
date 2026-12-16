// First-login character tour (Horangi the pet tiger), Clash-of-Clans style:
// a friendly character pops up, offers Watch/Skip, then walks through the
// main features one speech bubble at a time. Auto-shows exactly once, only
// on the first login after a NEW account is created — never to guests and
// never to existing/returning learners. Replayable from Settings via the
// REPLAY_EVENT window event.

export const TOUR_SEEN_PREFIX = 'hangul60:tour-seen:';
/** Auto-show window: account must have been created within this long. */
export const TOUR_NEW_ACCOUNT_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;
export const TOUR_REPLAY_EVENT = 'hangul60:replay-tour';

export interface TourStep {
  id: string;
  /** English title; also the i18n key. */
  title: string;
  /** English body; also the i18n key. */
  body: string;
  /** Route the step points at, if any. */
  route?: string;
  /** English label for the route link; also the i18n key. */
  routeLabel?: string;
}

export const TOUR_STEPS: TourStep[] = [
  {
    id: 'welcome',
    title: "Hi, I'm Horangi, your pet tiger! Welcome to Hangul 60",
    body: '호랑이 means tiger in Korean. I will show you around in under a minute — or tap Skip and explore on your own.',
  },
  {
    id: 'lessons',
    title: '60 lessons, 60 minutes a day',
    body: 'One lesson a day takes you from reading Hangul to real Korean conversation, in Bangla and English.',
    route: '/lessons',
    routeLabel: 'See the lessons',
  },
  {
    id: 'speaking',
    title: 'Speaking lab',
    body: 'Listen, shadow the sentence out loud, and get scored on your pronunciation.',
    route: '/speaking',
    routeLabel: 'Open Speaking lab',
  },
  {
    id: 'games',
    title: 'Practice games',
    body: 'Flashcard Speed Round, Listening Dictation and Sentence Builder make revision feel like a game — and earn XP.',
    route: '/practice',
    routeLabel: 'Play the games',
  },
  {
    id: 'grammar-word',
    title: 'Grammar reference and Word of the Day',
    body: 'Every grammar pattern in one searchable place, plus a fresh Korean word on your dashboard every day.',
    route: '/grammar',
    routeLabel: 'Open grammar reference',
  },
  {
    id: 'day61-certificate',
    title: 'Day 61+ and your certificate',
    body: 'After Day 60, keep going with daily Day 61+ sessions. Finish the course and earn a certificate with a QR code anyone can scan to verify.',
    route: '/day61',
    routeLabel: 'See Day 61+',
  },
  {
    id: 'reminders',
    title: 'Daily reminders',
    body: 'Turn on reminders in Settings and I will nudge you at your study time so your streak never breaks. Ready? Let us start Day 1!',
    route: '/settings',
    routeLabel: 'Open Settings',
  },
];

function storage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

/**
 * Seen for THIS user. Deliberately per-user only: a device flag left by a
 * guest visit or another account must not suppress the one-time tour for a
 * genuinely new account signing in on the same device.
 */
export function hasSeenTour(scope: string): boolean {
  const store = storage();
  if (!store) return false;
  try {
    return store.getItem(`${TOUR_SEEN_PREFIX}${scope}`) === '1';
  } catch {
    return false;
  }
}

/** Persist per-user (and device, for legacy readers) that the tour is done. */
export function markTourSeen(scope: string): void {
  const store = storage();
  if (!store) return;
  try {
    store.setItem(`${TOUR_SEEN_PREFIX}device`, '1');
    store.setItem(`${TOUR_SEEN_PREFIX}${scope}`, '1');
  } catch {
    // Storage blocked: the tour may appear again next visit.
  }
}

export interface TourDecisionInput {
  pathname: string;
  seen: boolean;
  /** Lessons already completed — returning learners are never interrupted. */
  completedCount: number;
  authLoading: boolean;
  /** Only a signed-in learner can ever be auto-shown the tour. */
  signedIn: boolean;
  /** Supabase account creation time (user.created_at), if known. */
  accountCreatedAt?: string | null;
  /**
   * Cloud progress has finished loading for this user. Deciding before that
   * races the sync: local state starts empty, so a returning learner with
   * completed lessons looked brand-new and got the tour again.
   */
  progressReady: boolean;
  now?: number;
}

/** True only for an account created inside the new-account window. */
export function isNewAccount(
  accountCreatedAt: string | null | undefined,
  now: number = Date.now(),
): boolean {
  if (!accountCreatedAt) return false;
  const created = Date.parse(accountCreatedAt);
  if (Number.isNaN(created)) return false;
  const age = now - created;
  return age >= -60_000 && age <= TOUR_NEW_ACCOUNT_WINDOW_MS;
}

export type TourAutoShowDecision =
  /** Show the offer now (and mark seen immediately, before any interaction). */
  | 'show'
  /** Existing/returning learner: never show, mark seen silently. */
  | 'suppress'
  /** Not eligible right now (guest, already seen): never show, mark nothing. */
  | 'never'
  /** Too early to decide (auth/progress loading, or not on an entry route). */
  | 'wait';

export function tourAutoShowDecision(input: TourDecisionInput): TourAutoShowDecision {
  if (input.authLoading) return 'wait';
  if (!input.signedIn) return 'never';
  if (input.seen) return 'never';
  if (!input.progressReady) return 'wait';
  if (input.completedCount > 0) return 'suppress';
  if (!isNewAccount(input.accountCreatedAt, input.now)) return 'suppress';
  if (input.pathname !== '/' && input.pathname !== '/dashboard') return 'wait';
  return 'show';
}

/** Tour auto-opens only for a brand-new signed-in account, exactly once. */
export function shouldAutoShowTour(input: TourDecisionInput): boolean {
  return tourAutoShowDecision(input) === 'show';
}

export type TourPhase = 'offer' | 'steps' | 'done';

export interface TourState {
  phase: TourPhase;
  step: number;
}

export const initialTourState: TourState = { phase: 'offer', step: 0 };

export type TourAction = 'watch' | 'skip' | 'next' | 'back' | 'finish' | 'replay';

/** Pure step navigation so it can be unit-tested without rendering. */
export function tourReducer(state: TourState, action: TourAction, total = TOUR_STEPS.length): TourState {
  switch (action) {
    case 'watch':
      return { phase: 'steps', step: 0 };
    case 'replay':
      return { phase: 'steps', step: 0 };
    case 'skip':
    case 'finish':
      return { phase: 'done', step: state.step };
    case 'next':
      return state.step >= total - 1
        ? { phase: 'done', step: state.step }
        : { phase: 'steps', step: state.step + 1 };
    case 'back':
      return { phase: 'steps', step: Math.max(0, state.step - 1) };
    default:
      return state;
  }
}
