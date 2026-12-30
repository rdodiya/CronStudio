// Service Worker for Cron Studio
const CACHE_NAME = 'cron-studio-v3';

const PRECACHE_URLS = ['/', '/explain/'];
const STATIC_ASSET_RE = /\/_next\/static\/[^"'\\\s<>)]+/g;

function isCacheableResponse(response) {
  if (!response || response.status !== 200 || response.type !== 'basic') {
    return false;
  }
  const cacheControl = response.headers.get('Cache-Control') || '';
  if (cacheControl.toLowerCase().includes('no-store')) {
    return false;
  }
  return true;
}

async function precacheAppShell(cache) {
  const assetUrls = new Set();

  await Promise.all(
    PRECACHE_URLS.map(async (pageUrl) => {
      try {
        const res = await fetch(pageUrl, { cache: 'reload' });
        if (!isCacheableResponse(res)) return;
        await cache.put(pageUrl, res.clone());
        const html = await res.text();
        const matches = html.match(STATIC_ASSET_RE);
        if (matches) {
          for (const asset of matches) {
            assetUrls.add(asset);
          }
        }
      } catch {
        // Best-effort precache
      }
    })
  );

  await Promise.all(
    Array.from(assetUrls).map(async (assetUrl) => {
      try {
        const res = await fetch(assetUrl);
        if (isCacheableResponse(res)) {
          await cache.put(assetUrl, res);
        }
      } catch {
        // Best-effort precache
      }
    })
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => precacheAppShell(cache))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;

  // Only handle same-origin GET requests
  if (request.method !== 'GET') {
    return;
  }

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  // Never intercept service worker updates themselves
  if (url.pathname === '/sw.js') {
    return;
  }

  // Cache-first strategy for immutable static assets (_next/static)
  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }
        return fetch(request).then((networkResponse) => {
          if (isCacheableResponse(networkResponse)) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(request, responseToCache);
            });
          }
          return networkResponse;
        });
      })
    );
    return;
  }

  // Network-first strategy for navigations and other same-origin requests with offline fallback
  event.respondWith(
    fetch(request)
      .then((networkResponse) => {
        if (isCacheableResponse(networkResponse)) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, responseToCache);
          });
        }
        return networkResponse;
      })
      .catch(() => {
        return caches.match(request, { ignoreSearch: request.mode === 'navigate' }).then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse;
          }
          if (request.mode === 'navigate') {
            if (url.pathname.startsWith('/explain')) {
              return caches.match('/explain/').then((res) => res || caches.match('/'));
            }
            return caches.match('/');
          }
          return new Response('Offline', { status: 503, statusText: 'Offline' });
        });
      })
  );
});
