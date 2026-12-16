import { describe, expect, it } from 'vitest';
import {
  barPercent,
  classifyAdminError,
  countryLabel,
  formatStat,
  isOwnerEmail,
  parseAdminStats,
} from './adminStats';

describe('isOwnerEmail', () => {
  it('matches only the owner allowlist, case/space-insensitively', () => {
    expect(isOwnerEmail('saifullahalsaif@icloud.com')).toBe(true);
    expect(isOwnerEmail(' SaifullahAlSaif@iCloud.com ')).toBe(true);
    expect(isOwnerEmail('saifullahalsaif113@gmail.com')).toBe(true);
    expect(isOwnerEmail(' SaifullahAlSaif113@Gmail.com ')).toBe(true);
    expect(isOwnerEmail('someone@example.com')).toBe(false);
    expect(isOwnerEmail(null)).toBe(false);
    expect(isOwnerEmail(undefined)).toBe(false);
    expect(isOwnerEmail('')).toBe(false);
  });
});

describe('parseAdminStats', () => {
  it('shapes the RPC JSON, including visits', () => {
    const stats = parseAdminStats({
      generated_at: '2026-12-16T07:00:00Z',
      users: {
        total: 7,
        new_7d: 0,
        new_30d: 7,
        signups_by_day: [
          { date: '2026-11-30', count: 2 },
          { date: '2026-11-29', count: 2 },
          { date: 'bogus', count: 9 },
        ],
      },
      activity: { active_today: 2, active_7d: 2, active_30d: 5, xp_total: 3182, minutes_total: 32 },
      learning: {
        lessons_completed: 47,
        users_with_progress: 5,
        avg_lessons_per_user: '9.4',
        max_lessons_per_user: 21,
        quiz_attempts: 18,
        speaking_attempts: 0,
        bookmarks: 12,
        day61_sessions: 0,
        push_subscriptions: 1,
        achievements: 3,
      },
      visits: {
        views_today: 10,
        views_7d: 40,
        views_30d: 40,
        unique_sessions_30d: 12,
        signed_in_views_30d: 25,
        guest_views_30d: 15,
        top_countries: [
          { label: 'KR', count: 3 },
          { label: 'BD', count: 30 },
        ],
        top_pages: [{ label: '/dashboard', count: 20 }],
        top_referrers: [{ label: 'direct', count: 40 }],
        devices: [{ label: 'mobile', count: 40 }],
      },
    });

    expect(stats.users.total).toBe(7);
    expect(stats.users.signupsByDay).toEqual([
      { date: '2026-11-29', count: 2 },
      { date: '2026-11-30', count: 2 },
    ]);
    expect(stats.activity.xpTotal).toBe(3182);
    expect(stats.learning.avgLessonsPerUser).toBe(9.4);
    expect(stats.learning.pushSubscriptions).toBe(1);
    expect(stats.visits?.viewsToday).toBe(10);
    // Ranked lists come back sorted, biggest first.
    expect(stats.visits?.topCountries[0]).toEqual({ label: 'BD', count: 30 });
  });

  it('treats missing visits as still-collecting and never throws on junk', () => {
    expect(parseAdminStats({ visits: null }).visits).toBeNull();
    const empty = parseAdminStats(null);
    expect(empty.users.total).toBe(0);
    expect(empty.visits).toBeNull();
    expect(parseAdminStats('nope').learning.lessonsCompleted).toBe(0);
    expect(parseAdminStats({ users: { total: -3 } }).users.total).toBe(0);
  });
});

describe('formatting helpers', () => {
  it('barPercent scales to the top row with a visible minimum', () => {
    expect(barPercent(10, 10)).toBe(100);
    expect(barPercent(5, 10)).toBe(50);
    expect(barPercent(1, 1000)).toBe(4);
    expect(barPercent(0, 10)).toBe(0);
    expect(barPercent(5, 0)).toBe(0);
  });

  it('formatStat groups thousands and keeps one decimal', () => {
    expect(formatStat(3182)).toBe('3,182');
    expect(formatStat(9.4)).toBe('9.4');
    expect(formatStat(0)).toBe('0');
  });

  it('countryLabel expands codes and leaves unknowns alone', () => {
    expect(countryLabel('BD', 'en')).toBe('Bangladesh');
    expect(countryLabel('??', 'en')).toBe('??');
    expect(countryLabel('direct', 'bn')).toBe('direct');
  });
});

describe('classifyAdminError', () => {
  it('distinguishes not-authorized from migration-not-applied', () => {
    expect(classifyAdminError({ code: '42501', message: 'Not authorized' }).status).toBe(
      'not-authorized',
    );
    expect(
      classifyAdminError({ code: 'PGRST202', message: 'Could not find the function' }).status,
    ).toBe('not-set-up');
    expect(classifyAdminError({ code: 'XX000', message: 'boom' })).toEqual({
      status: 'error',
      message: 'boom',
    });
  });
});
