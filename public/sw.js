/* MIHORA VU service worker — safe caching, never a stale site.
 * __BUILD_VERSION__ is replaced at build time (scripts/generate-pwa-assets.ts)
 * with a hash of the built shell, so every deploy gets fresh caches and
 * old caches are purged on activate.
 *  - HTML/navigation: network-first (fresh deploys always win; cache is
 *    only an offline fallback).
 *  - Hashed /assets/*: cache-first (immutable by content hash).
 *  - Study data (demo-exam-data, midterm-data, reviews, guides):
 *    stale-while-revalidate in the versioned cache.
 *  - Reviews Worker API + anything cross-origin: network-only, untouched.
 */
const VERSION = '__BUILD_VERSION__';
const SHELL_CACHE = `mihora-shell-${VERSION}`;
const ASSET_CACHE = `mihora-assets-${VERSION}`;
const DATA_CACHE = `mihora-data-${VERSION}`;
const KEEP = [SHELL_CACHE, ASSET_CACHE, DATA_CACHE];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then((cache) => cache.addAll(['/', '/offline.html']))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => !KEEP.includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function isDataPath(pathname) {
  return (
    pathname.startsWith('/demo-exam-data/') ||
    pathname.startsWith('/midterm-data/') ||
    pathname.startsWith('/midterm-reviews-data/') ||
    pathname.startsWith('/study-guides/')
  );
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  // Cross-origin (reviews Worker API, Drive downloads, GA, fonts): untouched.
  if (url.origin !== self.location.origin) return;

  // Navigations / HTML: network-first.
  if (request.mode === 'navigate' || request.destination === 'document') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          // Never cache error responses (P1-16): a cached 404/500
          // would keep serving the error after the site recovers.
          if (res.ok) {
            const copy = res.clone();
            caches.open(SHELL_CACHE).then((cache) => cache.put(request, copy));
          }
          return res;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          return cached || (await caches.match('/offline.html')) || caches.match('/');
        })
    );
    return;
  }

  // Hashed build assets: cache-first.
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((res) => {
            const copy = res.clone();
            caches.open(ASSET_CACHE).then((cache) => cache.put(request, copy));
            return res;
          })
      )
    );
    return;
  }

  // Study data: stale-while-revalidate (versioned cache, purged per deploy).
  if (isDataPath(url.pathname)) {
    event.respondWith(
      caches.open(DATA_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        const network = fetch(request)
          .then((res) => {
            if (res.ok) cache.put(request, res.clone());
            return res;
          })
          .catch(() => cached);
        return cached || network;
      })
    );
    return;
  }

  // Everything else same-origin (icons, logo, manifest): network-first,
  // cache fallback — small files, freshness beats speed.
  event.respondWith(
    fetch(request)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(SHELL_CACHE).then((cache) => cache.put(request, copy));
        }
        return res;
      })
      .catch(() => caches.match(request))
  );
});
