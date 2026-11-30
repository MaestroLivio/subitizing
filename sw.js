// Offline shell for "Il colpo d’occhio". Clips are cached on first play and
// precached from the app once it knows the catalog; the long masters stay online.
const CACHE = 'colpo-occhio-v10';
const SHELL = [
  './', './index.html', './styles.css', './app.js', './art.js',
  './data/content.json', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(
    SHELL.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => {})),
  )).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(
    keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)),
  )).then(() => self.clients.claim()));
});

self.addEventListener('message', (e) => {
  const msg = e.data || {};
  if (msg.type === 'PRECACHE' && Array.isArray(msg.urls)) {
    e.waitUntil(caches.open(CACHE).then((c) => Promise.all(
      msg.urls.slice(0, 40).map((u) => c.add(u).catch(() => {})),
    )));
  }
  if (msg.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // media: never fight the browser over byte ranges, the masters are streamed
  if (req.headers.has('range')) return;

  // the catalog is small and changes with every release: network first
  if (url.pathname.endsWith('content.json')) {
    e.respondWith(fetch(req).then((res) => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(req)));
    return;
  }

  if (url.pathname.endsWith('.mp4')) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok && res.status === 200) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      }
      return res;
    }).catch(() => caches.match(req))));
    return;
  }

  e.respondWith(caches.match(req).then((hit) => {
    const net = fetch(req).then((res) => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      }
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});
