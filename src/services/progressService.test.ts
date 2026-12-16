import { beforeEach, describe, expect, it, vi } from 'vitest';

const deleted: string[] = [];

vi.mock('../lib/supabase', () => ({
  supabase: {
    from: (table: string) => ({
      delete: () => ({
        eq: async () => {
          deleted.push(table);
          return { error: null };
        },
      }),
    }),
  },
}));

import { deleteRemoteProgress } from './progressService';

describe('deleteRemoteProgress', () => {
  beforeEach(() => {
    deleted.length = 0;
  });

  it('deletes every student-owned progress table, including achievements', async () => {
    await deleteRemoteProgress('user-1');

    expect(deleted).toContain('achievements');
    expect(deleted).toEqual(
      expect.arrayContaining([
        'user_progress',
        'quiz_attempts',
        'vocabulary_bookmarks',
        'speaking_attempts',
        'daily_activity',
        'review_cards',
        'skill_stats',
        'daily_challenges',
        'day61_sessions',
        'push_subscriptions',
        'achievements',
      ]),
    );
    expect(deleted).toHaveLength(11);
  });
});
