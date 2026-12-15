// Lightweight course facts that the landing page and progress helpers need
// without downloading every lesson body. The full lesson objects live in
// ./lessons and are loaded only by the pages that teach from them.

export const MODULES = [
  { number: 1, title: 'Hangul Mastery', days: [1, 7] as const },
  { number: 2, title: 'Essential Vocabulary', days: [8, 14] as const },
  { number: 3, title: 'Grammar Foundation', days: [15, 21] as const },
  { number: 4, title: 'Everyday Communication', days: [22, 28] as const },
  { number: 5, title: 'Verbs and Tenses', days: [29, 35] as const },
  { number: 6, title: 'Real Life in Korea', days: [36, 42] as const },
  { number: 7, title: 'Listening and Speaking', days: [43, 49] as const },
  { number: 8, title: 'TOPIK I Foundation and Graduation', days: [50, 60] as const },
];

export const PASS_PERCENT = 70;

/** Days that have a fully written lesson (the whole 60-day course). */
export const WRITTEN_LESSON_COUNT = MODULES.reduce((sum, m) => sum + (m.days[1] - m.days[0] + 1), 0);

/** True when the given day has a written lesson, based on the module ranges. */
export function hasWrittenLesson(day: number): boolean {
  return MODULES.some((m) => day >= m.days[0] && day <= Math.min(m.days[1], WRITTEN_LESSON_COUNT));
}
