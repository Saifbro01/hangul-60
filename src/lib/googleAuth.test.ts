import { describe, expect, it } from 'vitest';
import { friendlyGoogleError, googleRedirectUrl, parseOAuthReturnError } from './googleAuth';

describe('googleRedirectUrl', () => {
  it('returns the plain site URL without a hash route', () => {
    expect(googleRedirectUrl('https://hangul60.pages.dev', '/')).toBe('https://hangul60.pages.dev/');
    expect(googleRedirectUrl('http://localhost:5173', '/index.html')).toBe('http://localhost:5173/index.html');
  });
});

describe('friendlyGoogleError', () => {
  it('explains when the provider is not enabled yet', () => {
    expect(friendlyGoogleError('Unsupported provider: provider is not enabled')).toContain('not switched on yet');
  });

  it('explains a cancelled sign-in', () => {
    expect(friendlyGoogleError('access_denied')).toContain('cancelled');
  });

  it('falls back to a generic friendly message', () => {
    expect(friendlyGoogleError('something exploded')).toContain('did not work');
  });
});

describe('parseOAuthReturnError', () => {
  it('reads errors from the query string', () => {
    expect(parseOAuthReturnError('?error=access_denied&error_description=User+cancelled', '')).toContain('cancelled');
  });

  it('reads errors from inside the hash fragment', () => {
    expect(parseOAuthReturnError('', '#error=server_error&error_description=provider+is+not+enabled')).toContain(
      'not switched on yet',
    );
    expect(parseOAuthReturnError('', '#/login?error=access_denied')).toContain('cancelled');
  });

  it('returns null when there is no error (normal PKCE return)', () => {
    expect(parseOAuthReturnError('?code=abc123', '#/dashboard')).toBeNull();
    expect(parseOAuthReturnError('', '#/login')).toBeNull();
  });
});
