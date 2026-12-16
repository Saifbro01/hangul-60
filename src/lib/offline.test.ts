import { describe, expect, it } from 'vitest';
import {
  ASSET_CACHE,
  CURRENT_CACHES,
  RUNTIME_CACHE,
  SHELL_CACHE,
  cacheNameFor,
  cacheStrategy,
  isHashedAsset,
  precachePaths,
  shouldCacheResponse,
  staleCaches,
} from './offline';

const ORIGIN = 'https://hangul60.pages.dev';

describe('cache strategy', () => {
  it('navigations and HTML are network-first with shell fallback', () => {
    expect(cacheStrategy({ url: `${ORIGIN}/`, mode: 'navigate' }, ORIGIN)).toBe('network-first-shell');
    expect(cacheStrategy({ url: `${ORIGIN}/index.html` }, ORIGIN)).toBe('network-first-shell');
    expect(cacheNameFor('network-first-shell')).toBe(SHELL_CACHE);
  });

  it('hashed build assets (bundled lesson content) are cache-first', () => {
    expect(isHashedAsset('/assets/index-a1b2.js')).toBe(true);
    expect(isHashedAsset('/icons/icon-192.png')).toBe(false);
    expect(cacheStrategy({ url: `${ORIGIN}/assets/LessonPage-x9.js` }, ORIGIN)).toBe('cache-first-asset');
    expect(cacheNameFor('cache-first-asset')).toBe(ASSET_CACHE);
  });

  it('static files use stale-while-revalidate', () => {
    expect(cacheStrategy({ url: `${ORIGIN}/icons/icon-192.png` }, ORIGIN)).toBe('stale-while-revalidate');
    expect(cacheStrategy({ url: `${ORIGIN}/manifest.webmanifest` }, ORIGIN)).toBe('stale-while-revalidate');
    expect(cacheNameFor('stale-while-revalidate')).toBe(RUNTIME_CACHE);
  });

  it('never intercepts cross-origin, non-GET, SW or precache manifest', () => {
    expect(cacheStrategy({ url: 'https://xyz.supabase.co/rest/v1/progress' }, ORIGIN)).toBe('network-only');
    expect(cacheStrategy({ url: `${ORIGIN}/assets/a.js`, method: 'POST' }, ORIGIN)).toBe('network-only');
    expect(cacheStrategy({ url: `${ORIGIN}/sw.js` }, ORIGIN)).toBe('network-only');
    expect(cacheStrategy({ url: `${ORIGIN}/precache-manifest.json` }, ORIGIN)).toBe('network-only');
    expect(cacheNameFor('network-only')).toBeNull();
  });
});

describe('cache bookkeeping', () => {
  it('only caches successful same-origin responses', () => {
    expect(shouldCacheResponse(200, 'basic')).toBe(true);
    expect(shouldCacheResponse(404, 'basic')).toBe(false);
    expect(shouldCacheResponse(200, 'opaque')).toBe(false);
    expect(shouldCacheResponse(0, 'opaque')).toBe(false);
  });

  it('deletes only old hangul60 caches, keeping current and foreign ones', () => {
    const existing = ['hangul60-v3', ...CURRENT_CACHES, 'someone-elses-cache'];
    expect(staleCaches(existing)).toEqual(['hangul60-v3']);
  });

  it('normalises the precache manifest to hashed asset paths', () => {
    expect(
      precachePaths({
        files: ['assets/index-a.js', '/assets/LessonPage-b.js', 'index.html', 'assets/index-a.js', 42],
      }),
    ).toEqual(['/assets/index-a.js', '/assets/LessonPage-b.js']);
    expect(precachePaths(null)).toEqual([]);
    expect(precachePaths({ files: 'nope' })).toEqual([]);
  });
});
