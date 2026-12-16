// Privacy-friendly first-party visit stats.
//
// What is recorded per page view (see supabase/migrations/0014_site_visits.sql
// and docs/ANALYTICS.md): route path only (never the query string, so shared
// certificate links cannot leak a learner's name), referrer hostname only,
// interface language, coarse device class, a random per-tab session id,
// a country code, and whether the visitor was signed in.
//
// What is NOT recorded: no IP address, no cookies, no user id, no full
// referrer URL, no fingerprinting. Country comes from Cloudflare's trace
// endpoint, which answers with a two-letter code (`loc=BD`); the response
// also contains the caller's IP, which we deliberately never read or store.
// Do Not Track is respected, and every failure is silent: analytics must
// never block or break learning.

import { supabase } from './supabase';

export type DeviceClass = 'mobile' | 'tablet' | 'desktop';

const SESSION_KEY = 'hangul60:analytics-session';
const COUNTRY_KEY = 'hangul60:analytics-country';
const UNKNOWN_COUNTRY = 'XX';
const TRACE_URL = 'https://www.cloudflare.com/cdn-cgi/trace';

/** Same path again within this window counts as one view (StrictMode, double effects, rapid re-renders). */
export const DEDUPE_WINDOW_MS = 2_000;

/** Extracts the country code from a Cloudflare trace body; null when absent/unknown. */
export function parseTraceCountry(trace: string): string | null {
  for (const line of trace.split('\n')) {
    const [key, ...rest] = line.split('=');
    if (key.trim() !== 'loc') continue;
    const code = rest.join('=').trim().toUpperCase();
    return /^[A-Z]{2}$/.test(code) && code !== UNKNOWN_COUNTRY ? code : null;
  }
  return null;
}

/** Coarse device class from a user-agent string. Deliberately not a fingerprint. */
export function detectDevice(userAgent: string, maxTouchPoints = 0): DeviceClass {
  const ua = userAgent.toLowerCase();
  // iPads report a desktop Macintosh UA since iPadOS 13; touch points tell them apart.
  if (/ipad|tablet|kindle|silk|playbook/.test(ua)) return 'tablet';
  if (/macintosh/.test(ua) && maxTouchPoints > 1) return 'tablet';
  if (/android/.test(ua) && !/mobile/.test(ua)) return 'tablet';
  if (/iphone|ipod|android.*mobile|mobile|windows phone|blackberry|opera mini|iemobile/.test(ua)) {
    return 'mobile';
  }
  return 'desktop';
}

/**
 * Hostname of the referring page, or null for direct visits and same-site
 * navigation. Only the host is kept — never the path or query.
 */
export function referrerHost(referrer: string, ownHost: string): string | null {
  if (!referrer) return null;
  try {
    const host = new URL(referrer).hostname.toLowerCase();
    if (!host || host === ownHost.toLowerCase()) return null;
    return host.slice(0, 253);
  } catch {
    return null;
  }
}

/** True when the browser asks not to be tracked. */
export function doNotTrackEnabled(nav: {
  doNotTrack?: string | null;
  msDoNotTrack?: string | null;
}): boolean {
  const value = nav.doNotTrack ?? nav.msDoNotTrack ?? null;
  return value === '1' || value?.toLowerCase() === 'yes';
}

export interface LastView {
  path: string;
  at: number;
}

/** Rapid repeats of the same path are one view; a different path always counts. */
export function shouldTrackView(path: string, now: number, last: LastView | null): boolean {
  if (!path.startsWith('/')) return false;
  if (!last) return true;
  if (last.path !== path) return true;
  return now - last.at >= DEDUPE_WINDOW_MS;
}

/** Route path without query/hash, capped to the column limit. */
export function sanitizePath(pathname: string): string {
  const path = pathname.split(/[?#]/)[0] || '/';
  return (path.startsWith('/') ? path : `/${path}`).slice(0, 200);
}

function sessionStorageOrNull(): Storage | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

/** Random id for this browser tab session only; gone when the tab closes. */
export function analyticsSessionId(): string {
  const storage = sessionStorageOrNull();
  try {
    const existing = storage?.getItem(SESSION_KEY);
    if (existing) return existing;
  } catch {
    // fall through and mint one
  }
  const id =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
  try {
    storage?.setItem(SESSION_KEY, id);
  } catch {
    // private mode etc. — a per-view id still counts the view
  }
  return id;
}

let countryPromise: Promise<string | null> | null = null;

/** Country code once per tab session, cached in sessionStorage; null on any failure. */
export function resolveCountry(): Promise<string | null> {
  if (countryPromise) return countryPromise;
  countryPromise = (async () => {
    const storage = sessionStorageOrNull();
    try {
      const cached = storage?.getItem(COUNTRY_KEY);
      if (cached) return cached === UNKNOWN_COUNTRY ? null : cached;
    } catch {
      // ignore cache failures
    }
    let country: string | null = null;
    try {
      const response = await fetch(TRACE_URL, { credentials: 'omit' });
      if (response.ok) country = parseTraceCountry(await response.text());
    } catch {
      country = null;
    }
    try {
      storage?.setItem(COUNTRY_KEY, country ?? UNKNOWN_COUNTRY);
    } catch {
      // ignore cache failures
    }
    return country;
  })();
  return countryPromise;
}

let lastView: LastView | null = null;

export interface PageViewInput {
  pathname: string;
  language: string;
  isSignedIn: boolean;
}

/**
 * Fire-and-forget page view. Never throws, never blocks the UI, and stays
 * silent when Supabase is unconfigured or migration 0014 has not run yet.
 */
export function trackPageView({ pathname, language, isSignedIn }: PageViewInput): void {
  try {
    if (!supabase) return;
    if (doNotTrackEnabled(navigator)) return;
    const path = sanitizePath(pathname);
    const now = Date.now();
    if (!shouldTrackView(path, now, lastView)) return;
    lastView = { path, at: now };

    const row = {
      path,
      referrer_host: referrerHost(document.referrer, window.location.hostname),
      language: language === 'bn' ? 'bn' : 'en',
      device: detectDevice(navigator.userAgent, navigator.maxTouchPoints ?? 0),
      session_id: analyticsSessionId(),
      is_signed_in: isSignedIn,
    };

    void resolveCountry()
      .then((country) => supabase?.from('site_visits').insert({ ...row, country }))
      .catch(() => undefined);
  } catch {
    // Analytics must never break the app.
  }
}
