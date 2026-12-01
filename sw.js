// Offline shell for "Il colpo d’occhio". Videos are not downloaded or cached
// automatically; the full masters always require a network connection.
const CACHE = 'colpo-occhio-v11';
const SHELL = [
  './', './index.html', './styles.css', './app.js', './art.js',
  './data/content.json', './manifest.webmanifest',
  './captions/v1.it.vtt', './captions/v2.it.vtt',
  './captions/v3.it.vtt', './captions/v4.it.vtt',
  './captions/x1.it.vtt', './captions/x2.it.vtt',
  './captions/x3.it.vtt', './captions/x4.it.vtt',
  './captions/clips/v1-collana-20.it.vtt',
  './captions/clips/v1-tappa-10.it.vtt',
  './captions/clips/v2-collana-50.it.vtt',
  './captions/clips/v2-tappa-10.it.vtt',
  './captions/clips/v3-piazza-100.it.vtt',
  './captions/clips/v3-amici-100.it.vtt',
  './captions/clips/v3-tappa-10.it.vtt',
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

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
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

  // Let the browser handle video requests and byte ranges directly. Never
  // put large media files in Cache Storage without an explicit user action.
  if (url.pathname.endsWith('.mp4') || req.headers.has('range')) return;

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
