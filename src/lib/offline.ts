/**
 * Offline mode (feature 10) — the cache-strategy decisions behind
 * public/sw.js, kept as pure functions so they are unit-testable.
 * public/sw.js is plain JS (service workers cannot import the bundle), so it
 * mirrors these rules; keep the two in sync when either changes.
 *
 * Strategy:
 * - Navigations (HTML): network-first, cached shell fallback, so a new
 *   deploy is picked up immediately when online and the app still opens
 *   offline.
 * - Hashed build assets (/assets/*): cache-first. Vite fingerprints the
 *   filenames, so a cached copy can never be stale; lesson content is
 *   bundled into these chunks, which is what makes lessons work offline.
 *   The build emits /precache-manifest.json listing every chunk (including
 *   lazy lesson pages) and the SW precaches them all at install.
 * - Other same-origin statics (icons, manifest, screenshots):
 *   stale-while-revalidate — instant from cache, refreshed in background.
 * - Everything else (cross-origin APIs, Supabase, audio, non-GET):
 *   network-only; never cached, never intercepted.
 */

export const SW_CACHE_VERSION = 'v4';
export const SHELL_CACHE = `hangul60-shell-${SW_CACHE_VERSION}`;
export const ASSET_CACHE = `hangul60-assets-${SW_CACHE_VERSION}`;
export const RUNTIME_CACHE = `hangul60-runtime-${SW_CACHE_VERSION}`;
export const CURRENT_CACHES = [SHELL_CACHE, ASSET_CACHE, RUNTIME_CACHE];

export const APP_SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/apple-touch-icon.png',
];

export type CacheStrategy =
  | 'network-first-shell'
  | 'cache-first-asset'
  | 'stale-while-revalidate'
  | 'network-only';

export interface RequestLike {
  url: string;
  method?: string;
  mode?: string;
}

/** True for Vite's fingerprinted output, e.g. /assets/index-a1b2c3.js */
export function isHashedAsset(pathname: string): boolean {
  return pathname.startsWith('/assets/');
}

const STATIC_EXTENSIONS = /\.(?:png|jpe?g|svg|webp|gif|ico|webmanifest|woff2?|ttf)$/i;

export function cacheStrategy(request: RequestLike, origin: string): CacheStrategy {
  if ((request.method ?? 'GET') !== 'GET') return 'network-only';
  let url: URL;
  try {
    url = new URL(request.url, origin);
  } catch {
    return 'network-only';
  }
  if (url.origin !== origin) return 'network-only';
  // The SW script and precache manifest must always be fresh, or updates
  // would never be discovered.
  if (url.pathname === '/sw.js' || url.pathname === '/precache-manifest.json') {
    return 'network-only';
  }
  if (request.mode === 'navigate' || url.pathname === '/' || url.pathname.endsWith('.html')) {
    return 'network-first-shell';
  }
  if (isHashedAsset(url.pathname)) return 'cache-first-asset';
  if (STATIC_EXTENSIONS.test(url.pathname)) return 'stale-while-revalidate';
  return 'network-only';
}

/** Which cache a strategy reads/writes (null = no cache). */
export function cacheNameFor(strategy: CacheStrategy): string | null {
  switch (strategy) {
    case 'network-first-shell':
      return SHELL_CACHE;
    case 'cache-first-asset':
      return ASSET_CACHE;
    case 'stale-while-revalidate':
      return RUNTIME_CACHE;
    default:
      return null;
  }
}

/** Only successful same-origin responses are worth storing. */
export function shouldCacheResponse(status: number, type: string): boolean {
  return status === 200 && (type === 'basic' || type === 'default');
}

/** Old hangul60-* caches from previous versions, safe to delete on activate. */
export function staleCaches(existing: string[]): string[] {
  return existing.filter((name) => name.startsWith('hangul60-') && !CURRENT_CACHES.includes(name));
}

/**
 * Normalises the build's precache manifest into absolute paths the SW can
 * cache. Accepts the emitted { files: [...] } shape defensively.
 */
export function precachePaths(manifest: unknown): string[] {
  const files =
    manifest && typeof manifest === 'object' && Array.isArray((manifest as { files?: unknown }).files)
      ? ((manifest as { files: unknown[] }).files as unknown[])
      : [];
  const paths = files
    .filter((file): file is string => typeof file === 'string' && file.length > 0)
    .map((file) => (file.startsWith('/') ? file : `/${file}`))
    .filter((path) => isHashedAsset(path));
  return [...new Set(paths)];
}
