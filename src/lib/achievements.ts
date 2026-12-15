import type { ProgressState } from '../types';
import {
  activeDaySet,
  completedDays,
  courseComplete,
  passedFinal,
  totalXp,
} from '../utils/progressState';
import { longestStreak } from './localDate';
import { MODULES } from '../data/courseMeta';

export type AchievementTier = 'bronze' | 'silver' | 'gold';

export type AchievementIcon =
  | 'star'
  | 'flame'
  | 'book'
  | 'award'
  | 'target'
  | 'zap'
  | 'trophy'
  | 'bookmark';

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  tier: AchievementTier;
  icon: AchievementIcon;
  /** Number needed to unlock. */
  target: number;
  /** Current progress, capped at target when displayed. */
  value: (state: ProgressState) => number;
}

const perfectTests = (state: ProgressState) =>
  state.attempts.filter((attempt) => attempt.total > 0 && attempt.score === attempt.total).length;

const recordedMinutes = (state: ProgressState) =>
  Object.values(state.daily).reduce((sum, day) => sum + Math.max(0, day.minutes), 0);

/**
 * Study minutes for milestones. Recorded minutes only tick while a lesson
 * page is open, so older/guided-flow progress can show none; a completed
 * lesson (a 60-minute day by design) counts as at least 20 minutes here so
 * the milestone cannot stay locked after finishing lessons. The weekly
 * chart still shows recorded minutes only.
 */
const totalMinutes = (state: ProgressState) =>
  Math.max(recordedMinutes(state), completedDays(state).length * 20);

const moduleOne = MODULES[0];
const moduleOneDays = moduleOne.days[1] - moduleOne.days[0] + 1;

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-lesson',
    title: 'First step',
    description: 'Complete your first lesson.',
    tier: 'bronze',
    icon: 'star',
    target: 1,
    value: (state) => completedDays(state).length,
  },
  {
    id: 'module-1',
    title: 'Module 1 complete',
    description: `Finish all ${moduleOneDays} lessons in Module 1.`,
    tier: 'silver',
    icon: 'book',
    target: moduleOneDays,
    value: (state) =>
      completedDays(state).filter((day) => day >= moduleOne.days[0] && day <= moduleOne.days[1]).length,
  },
  {
    id: 'half-way',
    title: 'Half way there',
    description: 'Complete 30 of the 60 lessons.',
    tier: 'silver',
    icon: 'target',
    target: 30,
    value: (state) => completedDays(state).length,
  },
  {
    id: 'course-complete',
    title: 'Course complete',
    description: 'Complete all 60 lessons.',
    tier: 'gold',
    icon: 'trophy',
    target: 60,
    value: (state) => (courseComplete(state) ? 60 : completedDays(state).length),
  },
  {
    id: 'streak-3',
    title: 'Three-day streak',
    description: 'Study on three days in a row.',
    tier: 'bronze',
    icon: 'flame',
    target: 3,
    value: (state) => longestStreak(activeDaySet(state)),
  },
  {
    id: 'streak-7',
    title: 'Seven-day streak',
    description: 'Study on seven days in a row.',
    tier: 'silver',
    icon: 'flame',
    target: 7,
    value: (state) => longestStreak(activeDaySet(state)),
  },
  {
    id: 'streak-30',
    title: 'Thirty-day streak',
    description: 'Study on thirty days in a row.',
    tier: 'gold',
    icon: 'flame',
    target: 30,
    value: (state) => longestStreak(activeDaySet(state)),
  },
  {
    id: 'perfect-test',
    title: 'Perfect test',
    description: 'Score 100% on any daily test.',
    tier: 'bronze',
    icon: 'award',
    target: 1,
    value: perfectTests,
  },
  {
    id: 'words-5',
    title: 'Word collector',
    description: 'Save 5 words to your bookmarks.',
    tier: 'bronze',
    icon: 'bookmark',
    target: 5,
    value: (state) => state.bookmarks.length,
  },
  {
    id: 'words-25',
    title: 'Word hoarder',
    description: 'Save 25 words to your bookmarks.',
    tier: 'silver',
    icon: 'bookmark',
    target: 25,
    value: (state) => state.bookmarks.length,
  },
  {
    id: 'xp-100',
    title: '100 XP',
    description: 'Earn 100 XP.',
    tier: 'bronze',
    icon: 'zap',
    target: 100,
    value: totalXp,
  },
  {
    id: 'xp-1000',
    title: '1000 XP',
    description: 'Earn 1000 XP.',
    tier: 'gold',
    icon: 'zap',
    target: 1000,
    value: totalXp,
  },
  {
    id: 'minutes-60',
    title: 'One hour in',
    description: 'Study for 60 minutes in total.',
    tier: 'bronze',
    icon: 'target',
    target: 60,
    value: totalMinutes,
  },
  {
    id: 'daily-challenge',
    title: 'Daily challenge',
    description: 'Complete one daily challenge.',
    tier: 'silver',
    icon: 'award',
    target: 1,
    value: (state) => Object.keys(state.challenges ?? {}).length,
  },
  {
    id: 'final-pass',
    title: 'Final exam passed',
    description: 'Pass the final exam.',
    tier: 'gold',
    icon: 'trophy',
    target: 1,
    value: (state) => (passedFinal(state) ? 1 : 0),
  },
];

export interface AchievementStatus extends AchievementDef {
  current: number;
  unlocked: boolean;
  percent: number;
}

export function achievementsFor(state: ProgressState): AchievementStatus[] {
  return ACHIEVEMENTS.map((def) => {
    const value = Math.max(0, Math.floor(def.value(state)));
    const current = Math.min(value, def.target);
    return {
      ...def,
      current,
      unlocked: value >= def.target,
      percent: def.target <= 0 ? 100 : Math.min(100, Math.round((current / def.target) * 100)),
    };
  });
}

export function unlockedAchievementIds(state: ProgressState): string[] {
  return achievementsFor(state).filter((item) => item.unlocked).map((item) => item.id);
}
