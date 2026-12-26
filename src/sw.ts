/// <reference lib="webworker" />

interface ManifestEntry {
  url: string;
  revision?: string | null;
}

declare const self: ServiceWorkerGlobalScope & {
  __WB_MANIFEST?: Array<ManifestEntry | string>;
};

const APP_SHELL_CACHE = 'sillage-app-shell-v2';
const ASSETS_3D_CACHE = 'sillage-3d-assets-v2';
const MAX_3D_CACHE_ENTRIES = 36;
const OFFLINE_FALLBACK_URL = '/offline.html';
const CORE_SHELL_URLS = ['/', '/index.html', '/offline.html', '/icon.svg', '/manifest.webmanifest'];

function normalizeManifestUrls(entries: Array<ManifestEntry | string> | undefined): string[] {
  const urls = new Set<string>(CORE_SHELL_URLS);
  if (!Array.isArray(entries)) return Array.from(urls);
  for (const item of entries) {
    const rawUrl = typeof item === 'string' ? item : item?.url;
    if (rawUrl) {
      urls.add(rawUrl.startsWith('/') ? rawUrl : `/${rawUrl}`);
    }
  }
  return Array.from(urls);
}

function isQuotaError(err: unknown): boolean {
  if (!err) return false;
  if (err instanceof DOMException && (err.name === 'QuotaExceededError' || err.code === 22)) {
    return true;
  }
  return /quota/i.test(String(err));
}

async function notifyClientsQuotaError(): Promise<void> {
  const clients = await self.clients.matchAll({ includeUncontrolled: true, type: 'window' });
  clients.forEach((client) => {
    client.postMessage({ type: 'SW_QUOTA_ERROR' });
  });
}

async function trimOldest3dEntries(cache: Cache, countToRemove: number): Promise<void> {
  const keys = await cache.keys();
  const limit = Math.min(countToRemove, keys.length);
  for (let i = 0; i < limit; i++) {
    await cache.delete(keys[i]);
  }
}

async function safeCachePut(cacheName: string, request: Request | string, response: Response): Promise<void> {
  if (!response || (!response.ok && response.type !== 'opaque')) return;

  const cache = await caches.open(cacheName);

  // Enforce bounded entry count on 3D/media cache
  if (cacheName === ASSETS_3D_CACHE) {
    const existingKeys = await cache.keys();
    if (existingKeys.length >= MAX_3D_CACHE_ENTRIES) {
      await trimOldest3dEntries(cache, existingKeys.length - MAX_3D_CACHE_ENTRIES + 4);
    }
  }

  try {
    await cache.put(request, response.clone());
  } catch (err) {
    if (isQuotaError(err)) {
      try {
        const assetCache = await caches.open(ASSETS_3D_CACHE);
        const keys = await assetCache.keys();
        if (keys.length > 0) {
          await trimOldest3dEntries(assetCache, Math.max(1, Math.ceil(keys.length / 2)));
          await cache.put(request, response.clone());
          return;
        }
      } catch {
        // Retry failed due to persistent storage limit
      }
      await notifyClientsQuotaError();
    }
  }
}

function is3dOrMediaRequest(url: URL): boolean {
  const path = url.pathname.toLowerCase();
  if (
    /r3f|three|panorama|flacon|atelier/.test(path) &&
    (path.endsWith('.js') || path.endsWith('.wasm') || path.endsWith('.glb') || path.endsWith('.gltf'))
  ) {
    return true;
  }
  if (/\.(glb|gltf|bin|wasm|hdr|exr|ktx2)$/.test(path)) {
    return true;
  }
  if (url.hostname === 'lh3.googleusercontent.com') {
    return true;
  }
  return false;
}

function isSpaRoutePath(pathname: string): boolean {
  const p = pathname.toLowerCase();
  return p === '/' || p === '/index.html' || p.startsWith('/experience') || p.startsWith('/contact');
}

self.addEventListener('install', (event) => {
  const urlsToPrecache = normalizeManifestUrls(self.__WB_MANIFEST);
  event.waitUntil(
    caches.open(APP_SHELL_CACHE).then(async (cache) => {
      for (const url of urlsToPrecache) {
        try {
          const req = new Request(url, { cache: 'reload' });
          const res = await fetch(req);
          if (res.ok) {
            await safeCachePut(APP_SHELL_CACHE, url, res);
          }
        } catch {
          // Best-effort per entry in dev or transient offline installs
        }
      }
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) =>
                key.startsWith('sillage-') &&
                key !== APP_SHELL_CACHE &&
                key !== ASSETS_3D_CACHE
            )
            .map((obsoleteKey) => caches.delete(obsoleteKey))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    void self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // 1. Navigation requests: SPA routes serve cached app shell offline; unknown routes fall back to /offline.html
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        if (isSpaRoutePath(url.pathname)) {
          const cachedShell =
            (await caches.match(request, { cacheName: APP_SHELL_CACHE })) ||
            (await caches.match('/index.html', { cacheName: APP_SHELL_CACHE })) ||
            (await caches.match('/', { cacheName: APP_SHELL_CACHE }));

          if (cachedShell) {
            // Silently revalidate index.html when online
            event.waitUntil(
              fetch('/index.html')
                .then((res) => safeCachePut(APP_SHELL_CACHE, '/index.html', res))
                .catch(() => undefined)
            );
            return cachedShell;
          }
        }

        try {
          const networkRes = await fetch(request);
          if (networkRes.ok && isSpaRoutePath(url.pathname)) {
            event.waitUntil(safeCachePut(APP_SHELL_CACHE, '/index.html', networkRes.clone()));
          }
          return networkRes;
        } catch {
          if (isSpaRoutePath(url.pathname)) {
            const shellFallback =
              (await caches.match('/index.html', { cacheName: APP_SHELL_CACHE })) ||
              (await caches.match('/', { cacheName: APP_SHELL_CACHE }));
            if (shellFallback) return shellFallback;
          }
          const offlinePage = await caches.match(OFFLINE_FALLBACK_URL, {
            cacheName: APP_SHELL_CACHE,
          });
          return (
            offlinePage ||
            new Response('Offline — Atelier Standby', {
              status: 503,
              headers: { 'Content-Type': 'text/plain; charset=utf-8' },
            })
          );
        }
      })()
    );
    return;
  }

  // 2. 3D Scenes, Geometry Chunks, & Archival Media: Stale-While-Revalidate + Quota Guard
  if (is3dOrMediaRequest(url)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(ASSETS_3D_CACHE);
        const cached = await cache.match(request);

        const networkFetch = fetch(request)
          .then(async (networkRes) => {
            if (networkRes && (networkRes.ok || networkRes.type === 'opaque')) {
              await safeCachePut(ASSETS_3D_CACHE, request, networkRes);
            }
            return networkRes;
          })
          .catch(() => undefined);

        if (cached) {
          event.waitUntil(networkFetch);
          return cached;
        }

        const fresh = await networkFetch;
        if (fresh) return fresh;
        return new Response('', { status: 504, statusText: 'Offline asset unavailable' });
      })()
    );
    return;
  }

  // 3. Same-origin App Shell & Google Fonts: Cache-First
  const isSameOrigin = url.origin === self.location.origin;
  const isGoogleFonts =
    url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';

  if (isSameOrigin || isGoogleFonts) {
    event.respondWith(
      (async () => {
        const cached = await caches.match(request, { cacheName: APP_SHELL_CACHE });
        if (cached) return cached;

        try {
          const networkRes = await fetch(request);
          if (networkRes && (networkRes.ok || networkRes.type === 'opaque')) {
            event.waitUntil(safeCachePut(APP_SHELL_CACHE, request, networkRes));
          }
          return networkRes;
        } catch {
          return new Response('', { status: 504, statusText: 'Offline' });
        }
      })()
    );
  }
});
