// Read-only weekly insights for the Profile page.
//
// Everything here is computed from data the app already stores (daily minutes,
// login days, lesson completion dates, quiz attempts and review cards). Nothing
// in this module writes to progress.

import type { ProgressState } from '../types';
import { addDays, localDateKey, recentLocalDateKeys } from './localDate';

export type ActivityLevel = 0 | 1 | 2 | 3 | 4;

export interface HeatmapDay {
  /** Local date key, YYYY-MM-DD. */
  key: string;
  minutes: number;
  level: ActivityLevel;
}

export interface ForecastDay {
  key: string;
  /** Cards due on this day; today also includes anything overdue. */
  count: number;
  /** Cards that were already due before today. */
  overdue: number;
}

export interface WeekSummary {
  lessons: number;
  answered: number;
  correct: number;
  /** 0-100, or null when no questions were answered. */
  accuracy: number | null;
  minutes: number;
  reviews: number;
  activeDays: number;
}

/** A day's intensity from study minutes: quiet, light, steady, strong, deep. */
export function activityLevel(minutes: number): ActivityLevel {
  const value = Number.isFinite(minutes) ? Math.max(0, minutes) : 0;
  if (value <= 0) return 0;
  if (value < 10) return 1;
  if (value < 25) return 2;
  if (value < 45) return 3;
  return 4;
}

function loggedIn(state: ProgressState, key: string): boolean {
  return (state.loginDays ?? []).includes(key);
}

/**
 * Oldest-first list of the last `weeks` weeks. Opening the app counts as a
 * light day, so a learner who only reviewed for a minute still sees the habit.
 */
export function buildHeatmap(state: ProgressState, today = localDateKey(), weeks = 12): HeatmapDay[] {
  const days = Math.max(1, Math.floor(weeks)) * 7;
  return recentLocalDateKeys(days, today).map((key) => {
    const minutes = state.daily[key]?.minutes ?? 0;
    const level = activityLevel(minutes);
    return {
      key,
      minutes,
      level: level === 0 && loggedIn(state, key) ? 1 : level,
    };
  });
}

/** Due cards for today (overdue included) and the next `days - 1` days. */
export function reviewForecast(state: ProgressState, today = localDateKey(), days = 7): ForecastDay[] {
  const cards = Object.values(state.reviews ?? {}).filter((card) => typeof card.due === 'string');
  const total = Math.max(1, Math.floor(days));
  return Array.from({ length: total }, (_, index) => {
    const key = addDays(today, index);
    if (key !== today) {
      return { key, count: cards.filter((card) => card.due === key).length, overdue: 0 };
    }
    const overdue = cards.filter((card) => card.due < today).length;
    return { key, count: cards.filter((card) => card.due <= today).length, overdue };
  });
}

function localKeyOf(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : localDateKey(date);
}

/** Lesson, quiz, review and minute totals for the last `days` days. */
export function weekSummary(state: ProgressState, today = localDateKey(), days = 7): WeekSummary {
  const keys = recentLocalDateKeys(Math.max(1, Math.floor(days)), today);
  const start = keys[0];
  const inWindow = (key: string | null) => key !== null && key >= start && key <= today;

  const lessons = Object.values(state.lessons).filter((lesson) => inWindow(localKeyOf(lesson.completedAt))).length;

  let answered = 0;
  let correct = 0;
  for (const attempt of state.attempts) {
    const stamp = localKeyOf(attempt.date) ?? localKeyOf((attempt as { createdAt?: unknown }).createdAt);
    if (!inWindow(stamp)) continue;
    answered += attempt.total;
    correct += attempt.score;
  }

  const reviews = Object.values(state.reviews ?? {}).filter((card) => inWindow(localKeyOf(card.lastReviewed))).length;

  let minutes = 0;
  let activeDays = 0;
  for (const key of keys) {
    const value = state.daily[key]?.minutes ?? 0;
    if (value > 0) {
      minutes += value;
      activeDays += 1;
    }
  }

  return {
    lessons,
    answered,
    correct,
    accuracy: answered > 0 ? Math.round((correct / answered) * 100) : null,
    minutes: Math.round(minutes),
    reviews,
    activeDays,
  };
}
