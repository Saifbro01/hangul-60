import { beforeEach, describe, expect, it, vi } from 'vitest';

const rpc = vi.fn();

vi.mock('../lib/supabase', () => ({
  supabase: {
    rpc: (...args: unknown[]) => rpc(...args),
  },
}));

import { claimReferral, fetchReferralInfo, grantReferralReward } from './referralService';

const MISSING = { code: 'PGRST202', message: 'Could not find the function public.claim_referral' };

describe('referralService', () => {
  beforeEach(() => {
    rpc.mockReset();
  });

  it('fetchReferralInfo returns the parsed invite info', async () => {
    rpc.mockResolvedValue({
      data: { code: 'AB3K9XZQ', invited: 2, pending: 1, rewarded: 1, xp_earned: 200 },
      error: null,
    });
    await expect(fetchReferralInfo()).resolves.toEqual({
      code: 'AB3K9XZQ',
      invited: 2,
      pending: 1,
      rewarded: 1,
      xpEarned: 200,
    });
    expect(rpc).toHaveBeenCalledWith('get_referral_info');
  });

  it('degrades to null / unavailable before migration 0016 is applied', async () => {
    rpc.mockResolvedValue({ data: null, error: MISSING });
    await expect(fetchReferralInfo()).resolves.toBeNull();
    await expect(claimReferral('AB3K9XZQ')).resolves.toBe('unavailable');
    await expect(grantReferralReward()).resolves.toBe('unavailable');
  });

  it('claimReferral normalises the code and returns the server status', async () => {
    rpc.mockResolvedValue({ data: { status: 'pending' }, error: null });
    await expect(claimReferral(' ab3k9xzq ')).resolves.toBe('pending');
    expect(rpc).toHaveBeenCalledWith('claim_referral', { p_code: 'AB3K9XZQ' });

    rpc.mockResolvedValue({ data: { status: 'self_referral' }, error: null });
    await expect(claimReferral('AB3K9XZQ')).resolves.toBe('self_referral');
  });

  it('claimReferral never calls the server with an invalid code', async () => {
    await expect(claimReferral('nope!')).resolves.toBe('unavailable');
    expect(rpc).not.toHaveBeenCalled();
  });

  it('grantReferralReward returns rewarded / waiting / already statuses', async () => {
    for (const status of ['rewarded', 'waiting_first_lesson', 'already_rewarded', 'no_referral']) {
      rpc.mockResolvedValue({ data: { status }, error: null });
      await expect(grantReferralReward()).resolves.toBe(status);
    }
    expect(rpc).toHaveBeenCalledWith('grant_referral_reward');
  });

  it('real RPC errors still throw (only missing-function degrades)', async () => {
    const failure = { code: '42501', message: 'permission denied' };
    rpc.mockResolvedValue({ data: null, error: failure });
    await expect(fetchReferralInfo()).rejects.toBe(failure);
    await expect(claimReferral('AB3K9XZQ')).rejects.toBe(failure);
    await expect(grantReferralReward()).rejects.toBe(failure);
  });
});
