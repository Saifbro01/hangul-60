// Easier-to-understand first week (Days 1-7): beginners quit when everything
// feels hard to follow, so week 1 gets free hints, clearer guidance and
// milestone celebrations. The course itself is unchanged: same lessons,
// same questions, same pass mark, same daily pace as every other week.

export const FIRST_WEEK_LAST_DAY = 7;

export function isFirstWeekDay(day: number): boolean {
  return Number.isInteger(day) && day >= 1 && day <= FIRST_WEEK_LAST_DAY;
}


export type Milestone = 1 | 3 | 7;

/** Small-win milestone reached by finishing this day, if any. */
export function milestoneForDay(day: number): Milestone | null {
  return day === 1 || day === 3 || day === 7 ? day : null;
}

/**
 * Show the easy-start card while the learner is still inside week 1.
 * Existing users past Day 7 never see it.
 */
export function showEasyStart(currentDay: number, completedCount: number): boolean {
  return isFirstWeekDay(currentDay) && completedCount < FIRST_WEEK_LAST_DAY;
}

/**
 * Free week-1 hint: first character of the answer plus its length.
 * Never reveals the whole answer for multi-character answers.
 */
export function hintForAnswer(answer: string): string {
  const clean = answer.trim();
  if (!clean) return '';
  const chars = [...clean.replace(/\s+/g, '')];
  if (chars.length <= 1) return '·';
  return `${chars[0]}${'·'.repeat(Math.min(chars.length - 1, 8))}`;
}
