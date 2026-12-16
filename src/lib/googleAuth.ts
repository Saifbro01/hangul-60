// Google sign-in (Supabase OAuth) helpers.
//
// The app uses HashRouter, so the OAuth redirect target must NOT carry the
// route in a way that swallows Supabase's `?code=` PKCE parameter. We send
// Google/Supabase back to the plain site URL (origin + pathname, the same
// URL already allow-listed for email links); supabase-js
// (detectSessionInUrl + PKCE) exchanges the code on load, and a pending flag
// in localStorage tells the app to continue to the dashboard afterwards.

export const GOOGLE_OAUTH_PENDING_KEY = 'hangul60:oauth-pending';
export const OAUTH_ERROR_KEY = 'hangul60:oauth-error';

/** Plain site URL used as the OAuth redirect target (no hash route). */
export function googleRedirectUrl(origin: string, pathname: string): string {
  return origin + pathname;
}

/**
 * Map a raw OAuth/Supabase error to a friendly, translatable message key.
 * The most common case before the owner finishes provider setup in
 * Google Cloud + Supabase is "provider is not enabled".
 */
export function friendlyGoogleError(message: string): string {
  const m = message.toLowerCase();
  if (
    m.includes('provider is not enabled') ||
    m.includes('unsupported provider') ||
    m.includes('provider not enabled') ||
    m.includes('validation_failed')
  ) {
    return 'Google sign-in is not switched on yet. Please use email for now.';
  }
  if (m.includes('access_denied') || m.includes('cancel')) {
    return 'Google sign-in was cancelled. You can try again or use email.';
  }
  if (m.includes('rate limit') || m.includes('too many')) {
    return 'Too many attempts. Please wait a minute and try again.';
  }
  return 'Google sign-in did not work. Please try again or use email.';
}

/**
 * If Supabase/Google sent the student back with an error, extract it.
 * Errors can arrive in the query string (?error=...) or, with HashRouter
 * URLs, inside the hash fragment (#error=... / #/login?error=...).
 * Returns a friendly message key, or null when there is no error.
 */
export function parseOAuthReturnError(search: string, hash: string): string | null {
  const fromParams = (raw: string): string | null => {
    const cleaned = raw.replace(/^[#?]/, '');
    const queryStart = cleaned.indexOf('?');
    const params = new URLSearchParams(queryStart >= 0 ? cleaned.slice(queryStart + 1) : cleaned);
    const description = params.get('error_description');
    const error = params.get('error');
    if (!description && !error) return null;
    return friendlyGoogleError(description ?? error ?? '');
  };
  return fromParams(search) ?? fromParams(hash);
}
