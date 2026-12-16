import type { LessonProgress, ProgressState, QuizAttempt, ReviewCard, Vocab } from '../types';
import { currentStreak, localDateKey } from '../lib/localDate';
import { PASS_PERCENT } from '../data/courseMeta';
import { emptyRewards, mergeRewards, parseRewards } from '../lib/rewards';
import { emptyPet, mergePet, parsePet } from '../lib/pet';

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
    day61: {},
    missions: {},
    missionActivity: {},
    rewards: emptyRewards(),
    pet: emptyPet(),
    referralBonusApplied: false,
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

/** XP awards, shared by the progress context (awarding) and reconciliation (backfill). */
export const XP_VALUES = {
  reading: 10,
  listening: 10,
  speaking: 10,
  lesson: 20,
  quizPerCorrect: 2,
  login: 2,
} as const;

/**
 * The XP this progress must have earned at minimum: every finished
 * reading/listening/speaking step, every completed lesson, and the best
 * daily-test (and final-exam) score per day. Repeat attempts, reviews,
 * challenges and login bonuses only ever add more, so this is a safe floor.
 *
 * Older progress can sit below the floor — lessons finished before daily XP
 * tracking existed, or daily rows that never synced — which is how a learner
 * with 60/60 lessons could show only a handful of XP.
 */
export function earnedXpFloor(state: ProgressState): number {
  let floor = 0;
  for (const lp of Object.values(state.lessons)) {
    if (lp.reading) floor += XP_VALUES.reading;
    if (lp.listening) floor += XP_VALUES.listening;
    if (lp.speaking) floor += XP_VALUES.speaking;
    if (lp.completed) floor += XP_VALUES.lesson;
  }
  const bestQuizByDay = new Map<number, number>();
  let bestFinal = 0;
  for (const attempt of state.attempts) {
    if (attempt.id.startsWith('final-')) {
      bestFinal = Math.max(bestFinal, attempt.score);
    } else {
      bestQuizByDay.set(attempt.day, Math.max(bestQuizByDay.get(attempt.day) ?? 0, attempt.score));
    }
  }
  for (const score of bestQuizByDay.values()) floor += score * XP_VALUES.quizPerCorrect;
  floor += bestFinal * XP_VALUES.quizPerCorrect;
  return floor;
}

/**
 * Backfills XP that completed progress must have earned but the daily ledger
 * is missing. The shortfall is credited to the earliest day the learner is
 * known to have studied (first lesson completion, else first login, else
 * today) so today's XP and the weekly chart are not inflated. Additive and
 * idempotent: once the ledger reaches the floor this returns the state
 * unchanged, and no progress is ever removed.
 */
export function reconcileXp(state: ProgressState, today = localDateKey()): ProgressState {
  const shortfall = earnedXpFloor(state) - totalXp(state);
  if (shortfall <= 0) return state;

  const completionDays = Object.values(state.lessons)
    .map((lp) => lp.completedAt?.slice(0, 10))
    .filter((day): day is string => typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day))
    .sort();
  const creditDay = completionDays[0] ?? [...(state.loginDays ?? [])].sort()[0] ?? today;
  const existing = state.daily[creditDay] ?? { minutes: 0, xp: 0 };
  return {
    ...state,
    daily: {
      ...state.daily,
      [creditDay]: { minutes: existing.minutes, xp: existing.xp + shortfall },
    },
  };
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
  for (let day = 1; day <= TOTAL_LESSONS; day++) {
    if (!done.has(day)) return day;
  }
  return TOTAL_LESSONS;
}

/**
 * Days the learner actually studied. Minutes only tick while a lesson page is
 * open, so a day also counts when XP beyond the login bonus was earned
 * (lesson steps, tests, reviews, challenges). Counting minutes alone made
 * the study streak read 0 for learners who studied in the guided flow.
 */
export function activeDaySet(state: ProgressState): Set<string> {
  return new Set(
    Object.entries(state.daily)
      .filter(([, d]) => d.minutes > 0 || d.xp > XP_VALUES.login)
      .map(([k]) => k),
  );
}

/** Current study streak — the one streak number shown across the app. */
export function studyStreak(state: ProgressState, today = localDateKey()): number {
  const days = activeDaySet(state);
  // Days a streak freeze protected count as covered, bridging one missed day.
  for (const day of state.rewards?.freezesUsed ?? []) days.add(day);
  return currentStreak(days, today);
}

export function weeklyMinutes(
  state: ProgressState,
  today = localDateKey(),
  locale = 'en-GB',
): { label: string; minutes: number }[] {
  const out: { label: string; minutes: number }[] = [];
  const [y, m, d] = today.split('-').map(Number);
  for (let i = 6; i >= 0; i--) {
    const date = new Date(y, m - 1, d - i);
    const key = localDateKey(date);
    out.push({
      label: date.toLocaleDateString(locale, { weekday: 'short' }),
      minutes: state.daily[key]?.minutes ?? 0,
    });
  }
  return out;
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
    // Day 61+ records sync via day61_sessions (migration 0012); merging keeps
    // the best score per date so neither side can erase the other.
    day61: mergeChallenges(a.day61, b.day61),
    missions: mergeMissions(a.missions, b.missions),
    missionActivity: mergeMissionActivity(a.missionActivity, b.missionActivity),
    rewards: mergeRewards(a.rewards, b.rewards),
    pet: mergePet(a.pet, b.pet),
    // Once the referral bonus is mirrored on any device it stays mirrored;
    // the daily-ledger merge above already keeps the higher XP.
    referralBonusApplied: Boolean(a.referralBonusApplied || b.referralBonusApplied),
  };
}

function mergeMissions(
  a: ProgressState['missions'],
  b: ProgressState['missions'],
): NonNullable<ProgressState['missions']> {
  const out: NonNullable<ProgressState['missions']> = { ...(a ?? {}) };
  for (const [date, record] of Object.entries(b ?? {})) {
    // A claim is a claim: keep the earlier one so XP is never double-counted.
    if (!out[date] || record.claimedAt < out[date].claimedAt) out[date] = record;
  }
  return out;
}

function mergeMissionActivity(
  a: ProgressState['missionActivity'],
  b: ProgressState['missionActivity'],
): NonNullable<ProgressState['missionActivity']> {
  const out: NonNullable<ProgressState['missionActivity']> = {};
  for (const source of [a ?? {}, b ?? {}]) {
    for (const [date, kinds] of Object.entries(source)) {
      const day = { ...(out[date] ?? {}) };
      for (const [kind, count] of Object.entries(kinds)) day[kind] = Math.max(day[kind] ?? 0, count);
      out[date] = day;
    }
  }
  return out;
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

/**
 * Merges per-date best-score records (daily challenges and Day 61+ sessions).
 * Deterministic and lossless: every date from either side survives, the
 * higher score wins, ties break on the larger total, then the earlier
 * completion — so merge(a, b) and merge(b, a) agree.
 */
export function mergeChallenges(
  a: ProgressState['challenges'],
  b: ProgressState['challenges'],
): NonNullable<ProgressState['challenges']> {
  const out: NonNullable<ProgressState['challenges']> = { ...(a ?? {}) };
  for (const [date, record] of Object.entries(b ?? {})) {
    const current = out[date];
    if (
      !current ||
      record.score > current.score ||
      (record.score === current.score && record.total > current.total) ||
      (record.score === current.score &&
        record.total === current.total &&
        record.completedAt < current.completedAt)
    ) {
      out[date] = record;
    }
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

  const parseRecords = (raw: unknown): NonNullable<ProgressState['challenges']> => {
    const out: NonNullable<ProgressState['challenges']> = {};
    if (!raw || typeof raw !== 'object') return out;
    for (const [date, value] of Object.entries(raw as Record<string, unknown>)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
      const v = value as { score?: unknown; total?: unknown; completedAt?: unknown };
      const total = Math.max(0, Math.min(1000, Number(v.total) || 0));
      out[date] = {
        date,
        score: Math.max(0, Math.min(total, Number(v.score) || 0)),
        total,
        completedAt: typeof v.completedAt === 'string' ? v.completedAt : new Date().toISOString(),
      };
    }
    return out;
  };
  const challenges = parseRecords(r.challenges);
  const day61 = parseRecords(r.day61);

  const missions: NonNullable<ProgressState['missions']> = {};
  if (r.missions && typeof r.missions === 'object') {
    const types = ['words', 'lesson', 'game', 'speaking', 'dictation', 'xp', 'challenge'];
    for (const [date, value] of Object.entries(r.missions as Record<string, unknown>)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
      const v = value as { type?: unknown; xp?: unknown; claimedAt?: unknown };
      if (typeof v.type !== 'string' || !types.includes(v.type)) continue;
      missions[date] = {
        date,
        type: v.type as NonNullable<ProgressState['missions']>[string]['type'],
        xp: Math.max(0, Math.min(1000, Number(v.xp) || 0)),
        claimedAt: typeof v.claimedAt === 'string' ? v.claimedAt : new Date().toISOString(),
      };
    }
  }
  const missionActivity: NonNullable<ProgressState['missionActivity']> = {};
  if (r.missionActivity && typeof r.missionActivity === 'object') {
    for (const [date, value] of Object.entries(r.missionActivity as Record<string, unknown>)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !value || typeof value !== 'object') continue;
      const day: Record<string, number> = {};
      for (const [kind, count] of Object.entries(value as Record<string, unknown>)) {
        if (kind.length <= 40) day[kind] = Math.max(0, Math.min(10000, Number(count) || 0));
      }
      missionActivity[date] = day;
    }
  }

  return { version: 1, lessons, attempts, bookmarks, daily, loginDays, lastLessonDay, reviews, skills, challenges, day61, missions, missionActivity, rewards: parseRewards(r.rewards), pet: parsePet(r.pet), referralBonusApplied: r.referralBonusApplied === true };
}
