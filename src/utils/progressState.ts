import type { LessonProgress, ProgressState, QuizAttempt, ReviewCard, Vocab } from '../types';
import { currentStreak, localDateKey } from '../lib/localDate';
import { LESSONS, PASS_PERCENT } from '../data/lessons';

export const TOTAL_LESSONS = 60;

export function emptyLesson(): LessonProgress {
  return { reading: false, listening: false, speaking: false, quizBest: null, completed: false, completedAt: null };
}

export function emptyState(): ProgressState {
  return {
    version: 1,
    lessons: {},
    attempts: [],
    bookmarks: [],
    daily: {},
    loginDays: [],
    lastLessonDay: null,
    reviews: {},
    skills: {},
    challenges: {},
  };
}

export function lessonOf(state: ProgressState, day: number): LessonProgress {
  return state.lessons[String(day)] ?? emptyLesson();
}

/** Lesson is complete only when reading, listening, speaking AND the daily test are all done. */
export function withCompletion(lp: LessonProgress): LessonProgress {
  const passed = (lp.quizBest ?? 0) >= PASS_PERCENT;
  const done = lp.reading && lp.listening && lp.speaking && passed;
  return {
    ...lp,
    completed: done,
    completedAt: done ? (lp.completedAt ?? new Date().toISOString()) : null,
  };
}

export function xpForDay(state: ProgressState, dateKey: string): number {
  return state.daily[dateKey]?.xp ?? 0;
}

export function totalXp(state: ProgressState): number {
  return Object.values(state.daily).reduce((sum, d) => sum + d.xp, 0);
}

/** Counts how often each Korean word was answered wrongly. Drives spaced revision. */
export function incorrectCounts(state: ProgressState): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const a of state.attempts) {
    for (const w of a.wrong) counts[w] = (counts[w] ?? 0) + 1;
  }
  return counts;
}

export function completedDays(state: ProgressState): number[] {
  return Object.entries(state.lessons)
    .filter(([, lp]) => lp.completed)
    .map(([day]) => Number(day))
    .sort((a, b) => a - b);
}

/** The first published lesson that is not complete yet. */
export function currentLessonDay(state: ProgressState): number {
  const done = new Set(completedDays(state));
  const next = LESSONS.find((l) => !done.has(l.day));
  return next ? next.day : LESSONS[LESSONS.length - 1].day;
}

export function loginStreak(state: ProgressState, today = localDateKey()): number {
  return currentStreak(new Set(state.loginDays ?? []), today);
}

export function activeDaySet(state: ProgressState): Set<string> {
  return new Set(Object.entries(state.daily).filter(([, d]) => d.minutes > 0).map(([k]) => k));
}

export function weeklyMinutes(state: ProgressState, today = localDateKey()): { label: string; minutes: number }[] {
  const out: { label: string; minutes: number }[] = [];
  const [y, m, d] = today.split('-').map(Number);
  for (let i = 6; i >= 0; i--) {
    const date = new Date(y, m - 1, d - i);
    const key = localDateKey(date);
    out.push({
      label: date.toLocaleDateString('en-US', { weekday: 'short' }),
      minutes: state.daily[key]?.minutes ?? 0,
    });
  }
  return out;
}

export interface Badge {
  id: string;
  title: string;
  unlocked: boolean;
}

/** True when all 60 lessons are complete (reading, listening, speaking and the daily test). */
export function courseComplete(state: ProgressState): boolean {
  return completedDays(state).length >= TOTAL_LESSONS;
}

/** Final exam attempts are stored with an id that starts with "final-". */
export function finalAttempts(state: ProgressState): QuizAttempt[] {
  return state.attempts.filter((a) => a.id.startsWith('final-'));
}

/** The most recent final exam attempt that reached the pass mark, or null. */
export function passedFinal(state: ProgressState): QuizAttempt | null {
  return finalAttempts(state).find((a) => a.total > 0 && (a.score / a.total) * 100 >= PASS_PERCENT) ?? null;
}

export function badgesFor(state: ProgressState): Badge[] {
  const done = completedDays(state);
  const streak = currentStreak(activeDaySet(state));
  const perfect = state.attempts.some((a) => a.score === a.total && a.total > 0);
  return [
    { id: 'first', title: 'First lesson', unlocked: done.length >= 1 },
    { id: 'module1', title: 'Module 1 complete', unlocked: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].every((d) => done.includes(d)) },
    { id: 'streak3', title: '3-day streak', unlocked: streak >= 3 },
    { id: 'streak7', title: '7-day streak', unlocked: streak >= 7 },
    { id: 'perfect', title: 'Perfect daily test', unlocked: perfect },
    { id: 'bookmarks5', title: '5 saved words', unlocked: state.bookmarks.length >= 5 },
    { id: 'course', title: 'Course complete (60 days)', unlocked: courseComplete(state) },
    { id: 'final', title: 'Final exam passed', unlocked: passedFinal(state) !== null },
  ];
}

/** Merges local and remote state. Keeps the most progress from either side. */
export function mergeStates(a: ProgressState, b: ProgressState): ProgressState {
  const lessons: Record<string, LessonProgress> = { ...a.lessons };
  for (const [key, rb] of Object.entries(b.lessons)) {
    const ra = lessons[key] ?? emptyLesson();
    lessons[key] = withCompletion({
      reading: ra.reading || rb.reading,
      listening: ra.listening || rb.listening,
      speaking: ra.speaking || rb.speaking,
      quizBest: Math.max(ra.quizBest ?? -1, rb.quizBest ?? -1) < 0 ? null : Math.max(ra.quizBest ?? 0, rb.quizBest ?? 0),
      completed: ra.completed || rb.completed,
      completedAt: ra.completedAt ?? rb.completedAt,
    });
  }

  const attemptById = new Map<string, QuizAttempt>();
  for (const x of [...a.attempts, ...b.attempts]) attemptById.set(x.id, x);
  const attempts = [...attemptById.values()].sort((x, y) => y.date.localeCompare(x.date)).slice(0, 200);

  const bookmarkMap = new Map<string, Vocab>();
  for (const x of [...a.bookmarks, ...b.bookmarks]) bookmarkMap.set(x.korean, x);

  const daily: Record<string, { minutes: number; xp: number }> = { ...a.daily };
  for (const [key, rb] of Object.entries(b.daily)) {
    const ra = daily[key] ?? { minutes: 0, xp: 0 };
    daily[key] = { minutes: Math.max(ra.minutes, rb.minutes), xp: Math.max(ra.xp, rb.xp) };
  }

  return {
    version: 1,
    lessons,
    attempts,
    bookmarks: [...bookmarkMap.values()],
    daily,
    loginDays: [...new Set([...(a.loginDays ?? []), ...(b.loginDays ?? [])])].sort(),
    lastLessonDay: a.lastLessonDay ?? b.lastLessonDay,
    reviews: mergeReviews(a.reviews, b.reviews),
    skills: mergeSkills(a.skills, b.skills),
    challenges: mergeChallenges(a.challenges, b.challenges),
  };
}

function mergeReviews(a: ProgressState['reviews'], b: ProgressState['reviews']): NonNullable<ProgressState['reviews']> {
  const out: NonNullable<ProgressState['reviews']> = { ...(a ?? {}) };
  for (const [korean, card] of Object.entries(b ?? {})) {
    const current = out[korean];
    if (!current || (card.lastReviewed ?? '') > (current.lastReviewed ?? '')) out[korean] = card;
  }
  return out;
}

function mergeSkills(a: ProgressState['skills'], b: ProgressState['skills']): NonNullable<ProgressState['skills']> {
  const out: NonNullable<ProgressState['skills']> = { ...(a ?? {}) };
  for (const [type, stat] of Object.entries(b ?? {})) {
    const current = out[type];
    // Keep the more complete tally so accuracy is never inflated by a partial merge.
    out[type] = !current || stat.total > current.total ? stat : current;
  }
  return out;
}

function mergeChallenges(
  a: ProgressState['challenges'],
  b: ProgressState['challenges'],
): NonNullable<ProgressState['challenges']> {
  const out: NonNullable<ProgressState['challenges']> = { ...(a ?? {}) };
  for (const [date, record] of Object.entries(b ?? {})) {
    const current = out[date];
    if (!current || record.score > current.score) out[date] = record;
  }
  return out;
}

/** Validates an imported JSON file. Returns a clean state or an error message. */
export function validateImport(raw: unknown): ProgressState | string {
  if (!raw || typeof raw !== 'object') return 'The file is not a valid progress file.';
  const r = raw as Record<string, unknown>;
  if (r.version !== 1) return 'Unsupported progress file version.';
  if (!r.lessons || typeof r.lessons !== 'object') return 'Missing lesson progress.';
  if (!Array.isArray(r.attempts) || !Array.isArray(r.bookmarks)) return 'Missing quiz attempts or bookmarks.';
  if (!r.daily || typeof r.daily !== 'object') return 'Missing daily activity.';

  const lessons: Record<string, LessonProgress> = {};
  for (const [key, value] of Object.entries(r.lessons as Record<string, unknown>)) {
    const day = Number(key);
    if (!Number.isInteger(day) || day < 1 || day > TOTAL_LESSONS) return `Invalid lesson day: ${key}`;
    const v = value as Partial<LessonProgress>;
    lessons[key] = withCompletion({
      reading: v.reading === true,
      listening: v.listening === true,
      speaking: v.speaking === true,
      quizBest: typeof v.quizBest === 'number' && v.quizBest >= 0 && v.quizBest <= 100 ? v.quizBest : null,
      completed: false,
      completedAt: typeof v.completedAt === 'string' ? v.completedAt : null,
    });
  }

  const attempts: QuizAttempt[] = [];
  for (const item of r.attempts as unknown[]) {
    const a = item as Partial<QuizAttempt>;
    if (
      typeof a.id !== 'string' ||
      typeof a.day !== 'number' ||
      typeof a.score !== 'number' ||
      typeof a.total !== 'number' ||
      typeof a.date !== 'string' ||
      !Array.isArray(a.wrong)
    ) {
      return 'A quiz attempt in the file has an invalid format.';
    }
    attempts.push({ id: a.id, day: a.day, score: a.score, total: a.total, date: a.date, wrong: a.wrong.filter((w): w is string => typeof w === 'string') });
  }

  const bookmarks: Vocab[] = [];
  for (const item of r.bookmarks as unknown[]) {
    const b = item as Partial<Vocab>;
    if (typeof b.korean !== 'string' || b.korean.length === 0 || b.korean.length > 200) {
      return 'A bookmark in the file has an invalid word.';
    }
    bookmarks.push({
      korean: b.korean,
      romanization: String(b.romanization ?? ''),
      bangla: String(b.bangla ?? ''),
      english: String(b.english ?? ''),
    });
  }

  const daily: Record<string, { minutes: number; xp: number }> = {};
  for (const [key, value] of Object.entries(r.daily as Record<string, unknown>)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return `Invalid date in daily activity: ${key}`;
    const v = value as { minutes?: unknown; xp?: unknown };
    daily[key] = {
      minutes: Math.max(0, Math.min(1440, Number(v.minutes) || 0)),
      xp: Math.max(0, Number(v.xp) || 0),
    };
  }

  const lastLessonDay =
    typeof r.lastLessonDay === 'number' && r.lastLessonDay >= 1 && r.lastLessonDay <= TOTAL_LESSONS
      ? r.lastLessonDay
      : null;

  const loginDays = Array.isArray(r.loginDays) ? [...new Set(r.loginDays.filter((d): d is string => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)))].sort() : [];

  const reviews: NonNullable<ProgressState['reviews']> = {};
  if (r.reviews && typeof r.reviews === 'object') {
    for (const [korean, value] of Object.entries(r.reviews as Record<string, unknown>)) {
      if (!korean || korean.length > 200) continue;
      const v = value as Partial<ReviewCard>;
      if (typeof v.due !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v.due)) continue;
      reviews[korean] = {
        korean,
        due: v.due,
        interval: Math.max(0, Math.min(3650, Number(v.interval) || 0)),
        ease: Math.max(1.3, Math.min(3, Number(v.ease) || 2.5)),
        reps: Math.max(0, Math.min(10000, Number(v.reps) || 0)),
        lapses: Math.max(0, Math.min(10000, Number(v.lapses) || 0)),
        lastReviewed: typeof v.lastReviewed === 'string' ? v.lastReviewed : null,
      };
    }
  }

  const skills: NonNullable<ProgressState['skills']> = {};
  if (r.skills && typeof r.skills === 'object') {
    for (const [type, value] of Object.entries(r.skills as Record<string, unknown>)) {
      if (!type || type.length > 40) continue;
      const v = value as { correct?: unknown; total?: unknown };
      const total = Math.max(0, Math.min(100000, Number(v.total) || 0));
      const correct = Math.max(0, Math.min(total, Number(v.correct) || 0));
      skills[type] = { correct, total };
    }
  }

  const challenges: NonNullable<ProgressState['challenges']> = {};
  if (r.challenges && typeof r.challenges === 'object') {
    for (const [date, value] of Object.entries(r.challenges as Record<string, unknown>)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
      const v = value as { score?: unknown; total?: unknown; completedAt?: unknown };
      const total = Math.max(0, Math.min(1000, Number(v.total) || 0));
      challenges[date] = {
        date,
        score: Math.max(0, Math.min(total, Number(v.score) || 0)),
        total,
        completedAt: typeof v.completedAt === 'string' ? v.completedAt : new Date().toISOString(),
      };
    }
  }

  return { version: 1, lessons, attempts, bookmarks, daily, loginDays, lastLessonDay, reviews, skills, challenges };
}
