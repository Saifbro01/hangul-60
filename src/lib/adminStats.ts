// Owner-only admin dashboard stats (see supabase/migrations/0015_admin_stats.sql).
//
// The real access control is server-side: the admin_stats() RPC refuses any
// caller whose email is not on the SQL allowlist. OWNER_EMAILS here only
// decides whether to show the Settings link / attempt the call, so learners
// never see a dead-end page. Keep both lists in sync.

import { supabase } from './supabase';

export const OWNER_EMAILS = [
  'saifullahalsaif113@gmail.com',
  'saifullahalsaif@icloud.com',
] as const;

export function isOwnerEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return (OWNER_EMAILS as readonly string[]).includes(email.trim().toLowerCase());
}

export interface LabelCount {
  label: string;
  count: number;
}

export interface DayCount {
  date: string;
  count: number;
}

export interface VisitStats {
  viewsToday: number;
  views7d: number;
  views30d: number;
  uniqueSessions30d: number;
  signedInViews30d: number;
  guestViews30d: number;
  topCountries: LabelCount[];
  topPages: LabelCount[];
  topReferrers: LabelCount[];
  devices: LabelCount[];
}

export interface AdminStats {
  generatedAt: string | null;
  users: { total: number; new7d: number; new30d: number; signupsByDay: DayCount[] };
  activity: {
    activeToday: number;
    active7d: number;
    active30d: number;
    xpTotal: number;
    minutesTotal: number;
  };
  learning: {
    lessonsCompleted: number;
    usersWithProgress: number;
    avgLessonsPerUser: number;
    maxLessonsPerUser: number;
    quizAttempts: number;
    speakingAttempts: number;
    bookmarks: number;
    day61Sessions: number;
    pushSubscriptions: number;
    achievements: number;
  };
  /** Null until the site_visits table (migration 0014) exists / collects data. */
  visits: VisitStats | null;
}

function num(value: unknown): number {
  const n = typeof value === 'string' ? Number(value) : value;
  return typeof n === 'number' && Number.isFinite(n) && n > 0 ? n : 0;
}

function labelCounts(value: unknown): LabelCount[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((row): row is Record<string, unknown> => !!row && typeof row === 'object')
    .map((row) => ({ label: String(row.label ?? ''), count: num(row.count) }))
    .filter((row) => row.label.length > 0)
    .sort((a, b) => b.count - a.count);
}

function dayCounts(value: unknown): DayCount[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((row): row is Record<string, unknown> => !!row && typeof row === 'object')
    .map((row) => ({ date: String(row.date ?? ''), count: num(row.count) }))
    .filter((row) => /^\d{4}-\d{2}-\d{2}$/.test(row.date))
    .sort((a, b) => a.date.localeCompare(b.date));
}

function section(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
}

/** Normalize the RPC's JSON into a safe, fully-typed shape (never throws). */
export function parseAdminStats(raw: unknown): AdminStats {
  const root = section(raw);
  const users = section(root.users);
  const activity = section(root.activity);
  const learning = section(root.learning);
  const visitsRaw = root.visits;
  const visits = visitsRaw && typeof visitsRaw === 'object' ? section(visitsRaw) : null;

  return {
    generatedAt: typeof root.generated_at === 'string' ? root.generated_at : null,
    users: {
      total: num(users.total),
      new7d: num(users.new_7d),
      new30d: num(users.new_30d),
      signupsByDay: dayCounts(users.signups_by_day),
    },
    activity: {
      activeToday: num(activity.active_today),
      active7d: num(activity.active_7d),
      active30d: num(activity.active_30d),
      xpTotal: num(activity.xp_total),
      minutesTotal: num(activity.minutes_total),
    },
    learning: {
      lessonsCompleted: num(learning.lessons_completed),
      usersWithProgress: num(learning.users_with_progress),
      avgLessonsPerUser: num(learning.avg_lessons_per_user),
      maxLessonsPerUser: num(learning.max_lessons_per_user),
      quizAttempts: num(learning.quiz_attempts),
      speakingAttempts: num(learning.speaking_attempts),
      bookmarks: num(learning.bookmarks),
      day61Sessions: num(learning.day61_sessions),
      pushSubscriptions: num(learning.push_subscriptions),
      achievements: num(learning.achievements),
    },
    visits: visits
      ? {
          viewsToday: num(visits.views_today),
          views7d: num(visits.views_7d),
          views30d: num(visits.views_30d),
          uniqueSessions30d: num(visits.unique_sessions_30d),
          signedInViews30d: num(visits.signed_in_views_30d),
          guestViews30d: num(visits.guest_views_30d),
          topCountries: labelCounts(visits.top_countries),
          topPages: labelCounts(visits.top_pages),
          topReferrers: labelCounts(visits.top_referrers),
          devices: labelCounts(visits.devices),
        }
      : null,
  };
}

/** Width % for a bar in a ranked list; the top row is always full width. */
export function barPercent(count: number, max: number): number {
  if (max <= 0 || count <= 0) return 0;
  return Math.max(4, Math.round((count / max) * 100));
}

/** 1234567 -> "1,234,567"; keeps one decimal for averages like 9.4. */
export function formatStat(value: number): string {
  return value.toLocaleString('en-US', { maximumFractionDigits: 1 });
}

/** "BD" -> "Bangladesh" in the UI language; unknown codes stay as-is. */
export function countryLabel(code: string, language: string): string {
  if (!/^[A-Z]{2}$/.test(code)) return code;
  try {
    return new Intl.DisplayNames([language === 'bn' ? 'bn' : 'en'], { type: 'region' }).of(code) ?? code;
  } catch {
    return code;
  }
}

export type AdminStatsResult =
  | { status: 'ok'; stats: AdminStats }
  | { status: 'not-authorized' }
  | { status: 'not-set-up' }
  | { status: 'error'; message: string };

/** Classify an RPC error so the page can show the right message. */
export function classifyAdminError(error: { code?: string; message?: string } | null): AdminStatsResult {
  const message = error?.message ?? '';
  if (error?.code === '42501' || /not authorized/i.test(message)) {
    return { status: 'not-authorized' };
  }
  // PGRST202 = function not in schema cache (migration 0015 not applied yet).
  if (error?.code === 'PGRST202' || /admin_stats|schema cache|does not exist/i.test(message)) {
    return { status: 'not-set-up' };
  }
  return { status: 'error', message: message || 'Unknown error' };
}

export async function fetchAdminStats(): Promise<AdminStatsResult> {
  if (!supabase) return { status: 'not-set-up' };
  const { data, error } = await supabase.rpc('admin_stats');
  if (error) return classifyAdminError(error);
  return { status: 'ok', stats: parseAdminStats(data) };
}
