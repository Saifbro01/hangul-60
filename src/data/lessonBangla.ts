import type { BanglaLessonText } from './lessonBn/types';
import { BN_MODULE1 } from './lessonBn/module1';
import { BN_MODULE2 } from './lessonBn/module2';
import { BN_MODULE3 } from './lessonBn/module3';
import { BN_MODULE4 } from './lessonBn/module4';

export type { BanglaLessonText };

/**
 * Bangla metadata for lessons that do not carry inline `*Bn` fields.
 * Kept in one place so lesson content files stay readable and unchanged.
 */
export const LESSON_BN: Record<number, BanglaLessonText> = {
  ...BN_MODULE1,
  ...BN_MODULE2,
  ...BN_MODULE3,
  ...BN_MODULE4,
};

export function banglaFor(day: number): BanglaLessonText | undefined {
  return LESSON_BN[day];
}
