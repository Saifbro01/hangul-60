// First-login study-plan suggestions.
//
// Three quick answers (goal, level, daily minutes) turn into an ordered list
// of suggested next topics with links into existing routes. Pure logic plus
// per-user localStorage persistence, scoped like onboarding.ts. Nothing here
// reads or writes learning progress; callers pass the next incomplete day in.

export type StudyGoal = 'conversation' | 'travel' | 'topik' | 'work-study';
export type StudyLevel = 'beginner' | 'hangul' | 'some';
export type StudyMinutes = 20 | 40 | 60;

export interface StudyPlanAnswers {
  goal: StudyGoal;
  level: StudyLevel;
  minutes: StudyMinutes;
}

export interface StudySuggestion {
  id: string;
  /** Route to open. */
  to: string;
  /** Suggested minutes for this step; steps sum to the daily budget. */
  minutes: number;
  /** i18n key for the step title (English source string). */
  titleKey: string;
  /** i18n key for the one-line explanation. */
  textKey: string;
  /** Set when the step is a specific course day. */
  day?: number;
}

export const STUDY_GOALS: { id: StudyGoal; labelKey: string }[] = [
  { id: 'conversation', labelKey: 'Everyday conversation' },
  { id: 'travel', labelKey: 'Travel in Korea' },
  { id: 'topik', labelKey: 'TOPIK exam' },
  { id: 'work-study', labelKey: 'Work or study' },
];

export const STUDY_LEVELS: { id: StudyLevel; labelKey: string }[] = [
  { id: 'beginner', labelKey: 'Absolute beginner' },
  { id: 'hangul', labelKey: 'I can read Hangul' },
  { id: 'some', labelKey: 'I know some Korean' },
];

export const STUDY_MINUTES: StudyMinutes[] = [20, 40, 60];

const PREFIX = 'hangul60:study-plan:';

export function isStudyPlanAnswers(value: unknown): value is StudyPlanAnswers {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    STUDY_GOALS.some((g) => g.id === v.goal) &&
    STUDY_LEVELS.some((l) => l.id === v.level) &&
    STUDY_MINUTES.includes(v.minutes as StudyMinutes)
  );
}

export function loadStudyPlan(userId: string): StudyPlanAnswers | null {
  try {
    const raw = localStorage.getItem(`${PREFIX}${userId}`);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isStudyPlanAnswers(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveStudyPlan(userId: string, answers: StudyPlanAnswers): void {
  try {
    localStorage.setItem(`${PREFIX}${userId}`, JSON.stringify(answers));
  } catch {
    // Storage can be blocked; suggestions simply will not persist.
  }
}

/**
 * Where a brand-new learner should start, by self-reported level. Lessons are
 * never locked, so this is a suggestion, not a placement lock.
 */
export function suggestedStartDay(level: StudyLevel): number {
  switch (level) {
    case 'hangul':
      return 8; // Module 2: Essential Vocabulary
    case 'some':
      return 15; // Module 3: Grammar Foundation
    default:
      return 1; // Module 1: Hangul Mastery
  }
}

const GOAL_STEP: Record<StudyGoal, { to: string; titleKey: string; textKey: string }> = {
  conversation: {
    to: '/speaking',
    titleKey: 'Speaking practice',
    textKey: 'Shadow real sentences out loud in the speaking lab.',
  },
  travel: {
    to: '/survival',
    titleKey: 'Survival phrases',
    textKey: 'The phrases you need at the airport, hotel and restaurant.',
  },
  topik: {
    to: '/grammar',
    titleKey: 'Grammar reference',
    textKey: 'Every grammar pattern in the course, searchable in one place.',
  },
  'work-study': {
    to: '/reading',
    titleKey: 'Reading practice',
    textKey: 'Build reading speed for classes, signs and messages.',
  },
};

/**
 * Ordered suggested next topics for the answers. `nextDay` is the learner's
 * next incomplete course day (null when the course is finished); existing
 * progress always wins over the level-based starting suggestion.
 */
export function buildSuggestions(
  answers: StudyPlanAnswers,
  nextDay: number | null,
  completedCount: number,
): StudySuggestion[] {
  const goalStep = GOAL_STEP[answers.goal];
  const suggestions: StudySuggestion[] = [];

  if (nextDay !== null) {
    const day = completedCount > 0 ? nextDay : Math.max(nextDay, suggestedStartDay(answers.level));
    suggestions.push({
      id: 'lesson',
      to: `/learn/${day}`,
      minutes: 0, // filled below
      titleKey: 'Your next lesson',
      textKey:
        completedCount > 0
          ? 'Pick up exactly where you left off.'
          : 'Start here — this is the right first topic for your level.',
      day,
    });
  } else {
    suggestions.push({
      id: 'day61',
      to: '/day61',
      minutes: 0,
      titleKey: 'Day 61+ session',
      textKey: 'Course complete — keep going with a daily TOPIK I session.',
    });
  }

  suggestions.push({ id: 'goal', minutes: 0, ...goalStep });

  if (answers.minutes >= 40) {
    suggestions.push({
      id: 'revision',
      to: '/revision',
      minutes: 0,
      titleKey: 'Smart revision',
      textKey: 'Lock in what you learned before it fades.',
    });
  }

  // Split the daily budget: lesson first, goal practice second, revision last.
  const splits: Record<StudyMinutes, number[]> = {
    20: [15, 5],
    40: [25, 10, 5],
    60: [40, 15, 5],
  };
  const parts = splits[answers.minutes];
  suggestions.forEach((s, i) => {
    s.minutes = parts[i] ?? 5;
  });
  return suggestions;
}
