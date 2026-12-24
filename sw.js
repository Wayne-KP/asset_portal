// Runs in the background so notifications show even when the portal is closed.
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');

// push.js passes the public Firebase settings in the address, after "?cfg=".
if (self.location.search.indexOf('?cfg=') === 0) {
    firebase.initializeApp(JSON.parse(decodeURIComponent(self.location.search.slice(5))));
    firebase.messaging();
}
firebase.messaging();

self.addEventListener('notificationclick', function (event) {
    event.notification.close();
    const url = (event.notification.data && event.notification.data.url) || '/';
    event.waitUntil(clients.openWindow(url));
});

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