import type { MissionRecord, MissionType, ProgressState } from '../types';

export type { MissionType };
import { addDays, currentStreak, localDateKey } from './localDate';

/**
 * Daily mission (feature 5) — one deterministic mission per local date,
 * rotating through seven types. Progress is detected from activity already
 * recorded today (review cards, lesson attempts, daily XP, the existing
 * daily-challenge quiz) plus a small per-day activity log the progress
 * context stamps for games / dictation / speaking self-reports.
 *
 * Claims live in ProgressState.missions (per-user local progress, merged on
 * sync, carried by export/import). The Supabase daily_challenges table
 * (migration 0010) only stores the quiz score/total, so it cannot hold a
 * mission type/claim without clobbering the quiz record — no migration is
 * needed; the bonus XP itself lands in the synced daily ledger.
 */

export interface MissionDef {
  type: MissionType;
  /** English title — doubles as the i18n key. */
  title: string;
  desc: string;
  target: number;
  bonusXp: number;
  to: string;
  cta: string;
  /** True when progress is self-reported (no central hook exists). */
  selfReport?: boolean;
}

export const MISSION_BONUS_XP = 20;

export const MISSIONS: MissionDef[] = [
  {
    type: 'words',
    title: 'Review 5 words',
    desc: 'Flip and grade five cards in your vocabulary deck.',
    target: 5,
    bonusXp: MISSION_BONUS_XP,
    to: '/deck',
    cta: 'Open vocabulary deck',
  },
  {
    type: 'lesson',
    title: 'Finish a lesson test',
    desc: 'Complete one lesson daily test today.',
    target: 1,
    bonusXp: MISSION_BONUS_XP,
    to: '/lessons',
    cta: 'Go to lessons',
  },
  {
    type: 'game',
    title: 'Play a practice game',
    desc: 'Finish one round of Speed Round, Sentence Builder or a TOPIK mock.',
    target: 1,
    bonusXp: MISSION_BONUS_XP,
    to: '/speed',
    cta: 'Play a game',
  },
  {
    type: 'speaking',
    title: 'Shadow 5 sentences',
    desc: 'Listen and repeat five sentences in the speaking lab, then tap +1 for each.',
    target: 5,
    bonusXp: MISSION_BONUS_XP,
    to: '/speaking',
    cta: 'Open speaking lab',
    selfReport: true,
  },
  {
    type: 'dictation',
    title: 'Finish a dictation round',
    desc: 'Hear it, build it: complete one Listening Dictation round.',
    target: 1,
    bonusXp: MISSION_BONUS_XP,
    to: '/dictation',
    cta: 'Open dictation',
  },
  {
    type: 'xp',
    title: 'Earn 30 XP today',
    desc: 'Any study counts — lessons, games and reviews all add XP.',
    target: 30,
    bonusXp: MISSION_BONUS_XP,
    to: '/practice',
    cta: 'Open Practice Lab',
  },
  {
    type: 'challenge',
    title: 'Beat the daily challenge',
    desc: 'Finish today’s eight-question daily challenge quiz.',
    target: 1,
    bonusXp: MISSION_BONUS_XP,
    to: '/challenge',
    cta: 'Start challenge',
  },
];

/** Whole days since the epoch for a YYYY-MM-DD key (local calendar math). */
export function epochDay(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

/** Deterministic mission for a date: same for every learner, rotates daily. */
export function missionForDate(dateKey: string = localDateKey()): MissionDef {
  const index = ((epochDay(dateKey) % MISSIONS.length) + MISSIONS.length) % MISSIONS.length;
  return MISSIONS[index];
}

function isToday(iso: string | null | undefined, dateKey: string): boolean {
  if (!iso) return false;
  const date = new Date(iso);
  return !Number.isNaN(date.getTime()) && localDateKey(date) === dateKey;
}

export function missionActivity(state: ProgressState, dateKey: string, kind: string): number {
  return Math.max(0, state.missionActivity?.[dateKey]?.[kind] ?? 0);
}

/** Raw progress toward today's mission (may exceed the target). */
export function missionProgress(state: ProgressState, dateKey: string = localDateKey()): number {
  const mission = missionForDate(dateKey);
  switch (mission.type) {
    case 'words': {
      const reviewed = Object.values(state.reviews ?? {}).filter((c) => isToday(c.lastReviewed, dateKey)).length;
      return Math.max(reviewed, missionActivity(state, dateKey, 'words'));
    }
    case 'lesson': {
      const attempts = state.attempts.filter((a) => isToday(a.date, dateKey)).length;
      const completed = Object.values(state.lessons).filter((l) => isToday(l.completedAt, dateKey)).length;
      return Math.max(attempts, completed, missionActivity(state, dateKey, 'lesson'));
    }
    case 'game':
      return missionActivity(state, dateKey, 'game');
    case 'speaking':
      return missionActivity(state, dateKey, 'speaking');
    case 'dictation':
      return missionActivity(state, dateKey, 'dictation');
    case 'xp': {
      // Exclude an already-claimed bonus so the bar reflects study XP.
      const claimed = state.missions?.[dateKey]?.xp ?? 0;
      return Math.max(0, (state.daily[dateKey]?.xp ?? 0) - claimed);
    }
    case 'challenge':
      return state.challenges?.[dateKey] ? 1 : missionActivity(state, dateKey, 'challenge');
  }
}

export function missionClaim(state: ProgressState, dateKey: string = localDateKey()): MissionRecord | null {
  return state.missions?.[dateKey] ?? null;
}

export function canClaimMission(state: ProgressState, dateKey: string = localDateKey()): boolean {
  return !missionClaim(state, dateKey) && missionProgress(state, dateKey) >= missionForDate(dateKey).target;
}

/**
 * Claims today's bonus exactly once. Returns the same state object when the
 * mission is unfinished or already claimed, so callers can no-op safely.
 */
export function applyMissionClaim(state: ProgressState, dateKey: string = localDateKey()): ProgressState {
  if (!canClaimMission(state, dateKey)) return state;
  const mission = missionForDate(dateKey);
  const record: MissionRecord = {
    date: dateKey,
    type: mission.type,
    xp: mission.bonusXp,
    claimedAt: new Date().toISOString(),
  };
  const day = state.daily[dateKey] ?? { minutes: 0, xp: 0 };
  return {
    ...state,
    missions: { ...(state.missions ?? {}), [dateKey]: record },
    daily: { ...state.daily, [dateKey]: { minutes: day.minutes, xp: day.xp + mission.bonusXp } },
  };
}

/** Stamps one unit of mission activity (game/dictation/speaking/words…). */
export function applyMissionActivity(
  state: ProgressState,
  kind: string,
  dateKey: string = localDateKey(),
  amount = 1,
): ProgressState {
  const day = state.missionActivity?.[dateKey] ?? {};
  return {
    ...state,
    missionActivity: {
      ...(state.missionActivity ?? {}),
      [dateKey]: { ...day, [kind]: Math.max(0, (day[kind] ?? 0) + amount) },
    },
  };
}

/** Consecutive days with a claimed mission (alive if yesterday claimed). */
export function missionStreak(state: ProgressState, dateKey: string = localDateKey()): number {
  return currentStreak(new Set(Object.keys(state.missions ?? {})), dateKey);
}

export function nextMission(dateKey: string = localDateKey()): MissionDef {
  return missionForDate(addDays(dateKey, 1));
}
