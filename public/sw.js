/* HANGUL 60 service worker.
 *
 * Runtime cache: on first visit the shell and the hashed JS/CSS bundle are
 * cached, so lessons keep working offline. Navigations are network-first so a
 * new deploy is picked up as soon as the device is online.
 */

const CACHE = 'hangul60-v3';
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

// --- Web Push daily reminders (docs/PUSH_NOTIFICATIONS.md) ---
self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { body: event.data ? event.data.text() : '' };
  }
  const title = payload.title || 'HANGUL 60 · Study time';
  const options = {
    body: payload.body || "Today's Korean lesson is still waiting.",
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    tag: 'hangul60-daily',
    renotify: false,
    data: { url: payload.url || '/#/dashboard' },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = new URL((event.notification.data && event.notification.data.url) || '/#/dashboard', self.location.origin).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if (new URL(client.url).origin === self.location.origin && 'focus' in client) {
          if ('navigate' in client) client.navigate(target).catch(() => undefined);
          return client.focus();
        }
      }
      return self.clients.openWindow(target);
    }),
  );
});

// Browsers may rotate a subscription; resubscribe with the same VAPID key.
// The app re-upserts the new endpoint to Supabase on its next visit
// (Settings sync), so a rotated endpoint self-heals.
self.addEventListener('pushsubscriptionchange', (event) => {
  const key = event.oldSubscription && event.oldSubscription.options
    ? event.oldSubscription.options.applicationServerKey
    : null;
  if (!key) return;
  event.waitUntil(
    self.registration.pushManager
      .subscribe({ userVisibleOnly: true, applicationServerKey: key })
      .catch(() => undefined),
  );
});
