export interface TodayPlanInput {
  completedLessons: number;
  totalLessons: number;
  hasRecommendedLesson: boolean;
  revisionDue: number;
  challengeCompleted: boolean;
  savedWords: number;
}

export interface TodayPlanSummary {
  /** Roughly how long the remaining short actions need; a full lesson counts separately. */
  estimatedMinutes: number;
  currentPercent: number;
  projectedPercent: number;
  projectedCompletedLessons: number;
  remainingLessons: number;
  revisionDue: number;
  challengeCompleted: boolean;
  savedWords: number;
  savedWordPracticeAvailable: boolean;
  activeTasks: number;
}

export const TODAY_ESTIMATES = {
  lessonMinutes: 60,
  revisionMinutes: 5,
  challengeMinutes: 5,
  savedWordMinutes: 5,
} as const;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Pure plan calculation. Progress preview shows what completing the recommended
 * lesson would change; it never writes to progress itself.
 */
export function buildTodayPlan(input: TodayPlanInput): TodayPlanSummary {
  const totalLessons = Math.max(1, input.totalLessons);
  const completedLessons = clamp(input.completedLessons, 0, totalLessons);
  const revisionDue = Math.max(0, input.revisionDue);
  const savedWords = Math.max(0, input.savedWords);
  const hasRecommendedLesson = input.hasRecommendedLesson && completedLessons < totalLessons;

  const projectedCompletedLessons = clamp(completedLessons + (hasRecommendedLesson ? 1 : 0), 0, totalLessons);
  const savedWordPracticeAvailable = savedWords > 0;
  const activeTasks =
    (hasRecommendedLesson ? 1 : 0) +
    (revisionDue > 0 ? 1 : 0) +
    (input.challengeCompleted ? 0 : 1) +
    (savedWordPracticeAvailable ? 1 : 0);

  const estimatedMinutes =
    (hasRecommendedLesson ? TODAY_ESTIMATES.lessonMinutes : 0) +
    (revisionDue > 0 ? TODAY_ESTIMATES.revisionMinutes : 0) +
    (input.challengeCompleted ? 0 : TODAY_ESTIMATES.challengeMinutes) +
    (savedWordPracticeAvailable ? TODAY_ESTIMATES.savedWordMinutes : 0);

  return {
    estimatedMinutes,
    currentPercent: Math.round((completedLessons / totalLessons) * 100),
    projectedPercent: Math.round((projectedCompletedLessons / totalLessons) * 100),
    projectedCompletedLessons,
    remainingLessons: totalLessons - completedLessons,
    revisionDue,
    challengeCompleted: input.challengeCompleted,
    savedWords,
    savedWordPracticeAvailable,
    activeTasks,
  };
}
