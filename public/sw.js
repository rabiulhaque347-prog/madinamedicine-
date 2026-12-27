// Opens the app fast and also without internet. Shop data never goes through here.
const CACHE = 'madina-v4';

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(['/', '/scan', '/manifest.json'])).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});

const keep = (request, response) => {
  if (response && response.status === 200) { const copy = response.clone(); caches.open(CACHE).then((c) => c.put(request, copy)); }
  return response;
};
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  // Built files never change (their name does): the kept copy is always right.
  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(caches.match(request).then((hit) => hit || fetch(request).then((r) => keep(request, r))));
    return;
  }
  // The page itself: newest first, but do not wait long on a slow line.
  const fresh = fetch(request).then((r) => keep(request, r));
  const kept = () => caches.match(request).then((hit) => hit || (request.mode === 'navigate' ? caches.match('/') : undefined));
  event.respondWith(new Promise((done, fail) => {
    const timer = request.mode === 'navigate' ? setTimeout(() => kept().then((hit) => hit && done(hit)), 1500) : null;
    fresh.then(done, () => kept().then((hit) => (hit ? done(hit) : fail(new Error('offline'))))).finally(() => clearTimeout(timer));
  }));
  event.waitUntil(fresh.catch(() => {}));
});
