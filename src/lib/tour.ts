// First-visit character tour ("Hani" the guide), Clash-of-Clans style:
// a friendly character pops up, offers Watch/Skip, then walks through the
// main features one speech bubble at a time. Shown once per device/user;
// replayable from Settings via the REPLAY_EVENT window event.

export const TOUR_SEEN_PREFIX = 'hangul60:tour-seen:';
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
    title: "Hi, I'm Hani! Welcome to Hangul 60",
    body: 'I will show you around in under a minute — or tap Skip and explore on your own.',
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

/** Seen if either the device flag or this user's flag is set. */
export function hasSeenTour(scope: string): boolean {
  const store = storage();
  if (!store) return false;
  try {
    return (
      store.getItem(`${TOUR_SEEN_PREFIX}device`) === '1' ||
      store.getItem(`${TOUR_SEEN_PREFIX}${scope}`) === '1'
    );
  } catch {
    return false;
  }
}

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
}

/** Tour auto-opens only on the landing page or first dashboard entry. */
export function shouldAutoShowTour(input: TourDecisionInput): boolean {
  if (input.authLoading || input.seen) return false;
  if (input.completedCount > 0) return false;
  return input.pathname === '/' || input.pathname === '/dashboard';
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
