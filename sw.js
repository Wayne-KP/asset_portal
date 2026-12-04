// Minimal service worker. PHP pages are session-based, so they are never cached.
const CACHE = 'kpasset-static-v1';
const STATIC = [
    'assets/img/logo.png',
    'assets/img/favicon.png',
    'assets/css/style.css'
];

self.addEventListener('install', (e) => {
    e.waitUntil(caches.open(CACHE).then((c) => c.addAll(STATIC)).catch(() => {}));
    self.skipWaiting();
});

self.addEventListener('activate', (e) => {
    e.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
        )
    );
    self.clients.claim();
});

self.addEventListener('fetch', (e) => {
    const req = e.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    if (url.origin !== location.origin) return;

    // Never cache PHP / dynamic pages
    if (url.pathname.endsWith('.php') || req.mode === 'navigate') return;

    // Static assets: cache first, then network
    e.respondWith(
        caches.match(req).then((hit) => hit || fetch(req).then((res) => {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
            return res;
        }))
    );
});