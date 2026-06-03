/**
 * Service Worker — minimaal, opt-in.
 *
 * Default: cache-only voor static assets, network-first voor alles anders.
 * Bypass-flag: `?nocache=1` zet SW + alle caches uit en `?nocache=0` weer aan
 * (handig bij deploy/cache-issues).
 *
 * Registratie: in app/layout.tsx of een client-only effect:
 *   if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js");
 */
const CACHE_NAME = "app-cache-v1";
const STATIC_PATTERNS = [
  /\/_next\/static\//,
  /\.(?:js|css|woff2?|png|jpg|jpeg|gif|svg|webp|avif|ico)$/,
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))),
    ),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Bypass: ?nocache=1
  if (url.searchParams.get("nocache") === "1") {
    event.respondWith(fetch(request));
    return;
  }

  // Static assets: cache-first
  if (STATIC_PATTERNS.some((p) => p.test(url.pathname))) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        const res = await fetch(request);
        if (res.ok) cache.put(request, res.clone());
        return res;
      }),
    );
    return;
  }

  // Default: network-first met cache-fallback
  event.respondWith(
    fetch(request)
      .then((res) => {
        if (res.ok && url.origin === self.location.origin) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(request, copy));
        }
        return res;
      })
      .catch(() => caches.match(request).then((c) => c ?? new Response("Offline", { status: 503 }))),
  );
});

// Listen voor messages om handmatig te resetten
self.addEventListener("message", (event) => {
  if (event.data === "skip-waiting") self.skipWaiting();
  if (event.data === "clear-cache") {
    event.waitUntil(caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k)))));
  }
});
