/* HANGUL 60 service worker.
 *
 * Runtime cache: on first visit the shell and the hashed JS/CSS bundle are
 * cached, so lessons keep working offline. Navigations are network-first so a
 * new deploy is picked up as soon as the device is online.
 */

const CACHE = 'hangul60-v2';
const APP_SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icons/icon-192.png',
  '/icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      for (const url of APP_SHELL) {
        try {
          await cache.add(new Request(url, { cache: 'reload' }));
        } catch {
          // Missing optional files must not block installation.
        }
      }

      // Vite hashes the bundle filenames, so read them from the built HTML
      // instead of hard-coding a list that would go stale on every deploy.
      try {
        const response = await fetch('/index.html', { cache: 'no-store' });
        const html = await response.text();
        await cache.put('/index.html', new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
        const assets = [...html.matchAll(/(?:src|href)="([^"]*\/assets\/[^"]+)"/g)].map(
          (match) => new URL(match[1], `${self.location.origin}/`).pathname,
        );
        await Promise.all(
          assets.map((url) => cache.add(new Request(url, { cache: 'reload' })).catch(() => undefined)),
        );
      } catch {
        // Offline at install time: the next controlled visit fills the cache.
      }

      // Do not activate over an open copy until the learner accepts the update.
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key.startsWith('hangul60-') && key !== CACHE).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Pages: try the network, fall back to the cached shell when offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put('/index.html', copy)).catch(() => undefined);
          return response;
        })
        .catch(async () => (await caches.match('/index.html')) || (await caches.match('/')) || Response.error()),
    );
    return;
  }

  // Static assets are hashed by Vite, so cache-first is safe and fast.
  event.respondWith(
    caches.match(request).then(
      (cached) =>
        cached ||
        fetch(request).then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => undefined);
          }
          return response;
        }),
    ),
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});
