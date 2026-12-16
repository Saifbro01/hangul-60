/* HANGUL 60 service worker — offline mode + Web Push.
 *
 * Cache strategy (mirrors src/lib/offline.ts; keep the two in sync):
 * - Navigations/HTML: network-first, cached shell fallback, so a new deploy
 *   is picked up as soon as the device is online and the app opens offline.
 * - Hashed build assets (/assets/*): cache-first. Vite fingerprints the
 *   filenames, so a cached copy can never be stale. Lesson content is
 *   bundled into these chunks; the build emits /precache-manifest.json
 *   listing every chunk (including lazy lesson pages) and install precaches
 *   them all, so lessons work offline after the first visit.
 * - Other same-origin statics (icons, manifest, screenshots):
 *   stale-while-revalidate.
 * - Cross-origin (Supabase, audio), non-GET, /sw.js and the precache
 *   manifest: network-only, never intercepted or cached.
 *
 * Updates: caches are versioned; activate deletes old hangul60-* caches and
 * claims clients. A waiting worker activates via the SKIP_WAITING message
 * from the in-app update prompt (PWAUpdatePrompt), so a learner is never
 * reloaded mid-lesson; first installs activate immediately as usual.
 * Push handlers below are unchanged — subscriptions keep working across
 * updates because the registration scope and script URL never change.
 */

const VERSION = 'v4';
const SHELL_CACHE = `hangul60-shell-${VERSION}`;
const ASSET_CACHE = `hangul60-assets-${VERSION}`;
const RUNTIME_CACHE = `hangul60-runtime-${VERSION}`;
const CURRENT_CACHES = [SHELL_CACHE, ASSET_CACHE, RUNTIME_CACHE];
const APP_SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/apple-touch-icon.png',
];

async function precache() {
  const shell = await caches.open(SHELL_CACHE);
  for (const url of APP_SHELL) {
    try {
      await shell.add(new Request(url, { cache: 'reload' }));
    } catch {
      // Missing optional files must not block installation.
    }
  }
  // Every hashed chunk from the build manifest: this is the lesson content.
  try {
    const response = await fetch('/precache-manifest.json', { cache: 'no-store' });
    if (response.ok) {
      const manifest = await response.json();
      const files = Array.isArray(manifest.files) ? manifest.files : [];
      const assets = files
        .filter((file) => typeof file === 'string')
        .map((file) => (file.startsWith('/') ? file : `/${file}`))
        .filter((path) => path.startsWith('/assets/'));
      const cache = await caches.open(ASSET_CACHE);
      await Promise.all(
        [...new Set(assets)].map((url) =>
          cache.add(new Request(url, { cache: 'reload' })).catch(() => undefined),
        ),
      );
      return;
    }
  } catch {
    // Fall through to reading asset URLs out of the HTML.
  }
  try {
    const response = await fetch('/index.html', { cache: 'no-store' });
    const html = await response.text();
    await shell.put('/index.html', new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
    const assets = [...html.matchAll(/(?:src|href)="([^"]*\/assets\/[^"]+)"/g)].map(
      (match) => new URL(match[1], `${self.location.origin}/`).pathname,
    );
    const cache = await caches.open(ASSET_CACHE);
    await Promise.all(
      assets.map((url) => cache.add(new Request(url, { cache: 'reload' })).catch(() => undefined)),
    );
  } catch {
    // Offline at install time: the next controlled visit fills the cache.
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(precache());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('hangul60-') && !CURRENT_CACHES.includes(key))
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

function cacheable(response) {
  return response && response.status === 200 && (response.type === 'basic' || response.type === 'default');
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === '/sw.js' || url.pathname === '/precache-manifest.json') return;

  // Pages: network-first so new deploys land immediately; shell offline.
  if (request.mode === 'navigate' || url.pathname === '/' || url.pathname.endsWith('.html')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (cacheable(response)) {
            const copy = response.clone();
            caches.open(SHELL_CACHE).then((cache) => cache.put('/index.html', copy)).catch(() => undefined);
          }
          return response;
        })
        .catch(async () => (await caches.match('/index.html')) || (await caches.match('/')) || Response.error()),
    );
    return;
  }

  // Hashed assets: cache-first (fingerprinted names cannot go stale).
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            if (cacheable(response)) {
              const copy = response.clone();
              caches.open(ASSET_CACHE).then((cache) => cache.put(request, copy)).catch(() => undefined);
            }
            return response;
          }),
      ),
    );
    return;
  }

  // Other statics: stale-while-revalidate.
  if (/\.(?:png|jpe?g|svg|webp|gif|ico|webmanifest|woff2?|ttf)$/i.test(url.pathname)) {
    event.respondWith(
      caches.open(RUNTIME_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const network = fetch(request)
          .then((response) => {
            if (cacheable(response)) cache.put(request, response.clone()).catch(() => undefined);
            return response;
          })
          .catch(() => cached || Response.error());
        return cached || network;
      }),
    );
  }
  // Anything else same-origin: let the network handle it, uncached.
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
