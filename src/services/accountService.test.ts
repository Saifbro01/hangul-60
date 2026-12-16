import { beforeEach, describe, expect, it, vi } from 'vitest';

const rpc = vi.fn();

vi.mock('../lib/supabase', () => ({
  supabase: {
    rpc: (...args: unknown[]) => rpc(...args),
  },
}));

import {
  clearLocalAccountData,
  deleteMyAccount,
  isDeleteConfirmation,
  isMissingDeleteFunction,
  localAccountKeys,
} from './accountService';

describe('isDeleteConfirmation', () => {
  it('accepts only the exact word DELETE', () => {
    expect(isDeleteConfirmation('DELETE')).toBe(true);
    expect(isDeleteConfirmation('  DELETE  ')).toBe(true);
    expect(isDeleteConfirmation('delete')).toBe(false);
    expect(isDeleteConfirmation('DELET')).toBe(false);
    expect(isDeleteConfirmation('DELETE!')).toBe(false);
    expect(isDeleteConfirmation('')).toBe(false);
  });
});

describe('deleteMyAccount', () => {
  beforeEach(() => {
    rpc.mockReset();
  });

  it('calls the delete_my_account RPC with no arguments', async () => {
    rpc.mockResolvedValue({ error: null });
    await deleteMyAccount();
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(rpc).toHaveBeenCalledWith('delete_my_account');
  });

  it('throws when the RPC fails, so local data is not wiped', async () => {
    const failure = { code: 'PGRST202', message: 'Could not find the function public.delete_my_account' };
    rpc.mockResolvedValue({ error: failure });
    await expect(deleteMyAccount()).rejects.toBe(failure);
  });
});

describe('isMissingDeleteFunction', () => {
  it('detects the not-yet-migrated errors', () => {
    expect(isMissingDeleteFunction({ code: 'PGRST202', message: 'x' })).toBe(true);
    expect(isMissingDeleteFunction({ code: '42883', message: 'x' })).toBe(true);
    expect(
      isMissingDeleteFunction({ message: 'function public.delete_my_account() does not exist' }),
    ).toBe(true);
    expect(isMissingDeleteFunction({ code: '42501', message: 'permission denied' })).toBe(false);
    expect(isMissingDeleteFunction(new Error('offline'))).toBe(false);
    expect(isMissingDeleteFunction(null)).toBe(false);
  });
});

describe('clearLocalAccountData', () => {
  it('removes only this student’s progress keys', () => {
    localStorage.clear();
    for (const key of localAccountKeys('user-1')) localStorage.setItem(key, 'x');
    localStorage.setItem('hangul60:progress:user-2', 'keep');
    localStorage.setItem('hangul60:theme', 'keep');

    clearLocalAccountData('user-1');

    for (const key of localAccountKeys('user-1')) expect(localStorage.getItem(key)).toBeNull();
    expect(localStorage.getItem('hangul60:progress:user-2')).toBe('keep');
    expect(localStorage.getItem('hangul60:theme')).toBe('keep');
  });
});
