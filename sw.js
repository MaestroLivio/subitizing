// Offline shell for "Il colpo d’occhio". Videos are not downloaded or cached
// automatically; the full masters always require a network connection.
const CACHE = 'colpo-occhio-v54';
const CARDS_CACHE = 'colpo-occhio-schede';
const LEGACY_CARDS_CACHE = 'colpo-occhio-v35';
const SHELL = [
  './', './index.html', './styles.css', './app.js', './art.js', './paths.js',
  './data/content.json', './manifest.webmanifest', './path-play.js', './path-activities.js', './path-figures.js',
  './riddle-inputs.js',
  './avventura.js', './avventura.css', './avventura-gesti.js', './avventura-gesti.css',
  './avventura-dati.js', './avventura-stato.js',
  './avventura-audio.js', './avventura-prove.js', './avventura-arte.js',
  './avventura-schede.js',
  './avventura-difficolta.js',
  './avventura-arcade.js',
  './avventura-curricolo.js', './avventura-laboratorio.js', './avventura-laboratorio.css', './avventura-lezioni.js',
  './avventura-tappe.js', './avventura-soluzione.js',
  './avventura-lavagna.js', './avventura-lavagna.css',
  // Gli esempi sul banco sono piccoli e fanno parte del percorso: si possono
  // guardare anche senza rete.
  './tutorial/foresta.mp4', './tutorial/foresta.it.vtt',
  './tutorial/complemento.mp4', './tutorial/complemento.it.vtt',
  './tutorial/piazza.mp4', './tutorial/piazza.it.vtt',
  './tutorial/ponti.mp4', './tutorial/ponti.it.vtt',
  './tutorial/officina.mp4', './tutorial/officina.it.vtt',
  './tutorial/mercato.mp4', './tutorial/mercato.it.vtt',
  './tutorial/misure.mp4', './tutorial/misure.it.vtt',
  './tutorial/equilibrio.mp4', './tutorial/equilibrio.it.vtt',
  './assets/musica/CREDITS.md',
  './materiali.js', './materiali-gioco.js', './data/materiali.json', './data/materiali-media.json',
  './assets/euro/ATTRIBUTION.md',
  './assets/euro/coin-1euro-italy.jpg', './assets/euro/coin-2euro-italy.jpg',
  './assets/euro/note-5euro-specimen.jpg', './assets/euro/note-10euro-specimen.jpg',
  './assets/euro/note-20euro-specimen.jpg', './assets/euro/note-50euro-specimen.jpg',
  './assets/euro/note-100euro-specimen.jpg',
  './captions/v1.it.vtt', './captions/v2.it.vtt',
  './captions/v3.it.vtt', './captions/v4.it.vtt',
  './captions/x1.it.vtt', './captions/x2.it.vtt',
  './captions/x3.it.vtt', './captions/x4.it.vtt',
  './captions/clips/v1-choc.it.vtt',
  './captions/clips/v1-collana-20.it.vtt',
  './captions/clips/v1-tappa-10.it.vtt',
  './captions/clips/v2-collana-50.it.vtt',
  './captions/clips/v2-tappa-10.it.vtt',
  './captions/clips/v3-piazza-100.it.vtt',
  './captions/clips/v3-amici-100.it.vtt',
  './captions/clips/v3-tappa-10.it.vtt',
  './captions/clips/x1-money-value.it.vtt',
  './captions/clips/x1-money-count.it.vtt',
  './captions/clips/x1-money-exchange.it.vtt',
  './captions/clips/x2-money-rest.it.vtt',
  './captions/clips/v4-compensation.it.vtt',
  './captions/clips/v4-subtraction.it.vtt',
  './captions/clips/v4-flexible.it.vtt',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(
    SHELL.map((u) => {
      const request = c.add(new Request(u, { cache: 'reload' }));
      return /\.(?:png|jpe?g|svg|vtt|mp[34]|wav|md)$/.test(u) ? request.catch(() => {}) : request;
    }),
  )).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(
    keys.filter((k) => /^colpo-occhio-v\d+$/.test(k) && k !== CACHE && k !== LEGACY_CARDS_CACHE)
      .map((k) => caches.delete(k)),
  )).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // the catalog is small and changes with every release: network first
  if (['/content.json', '/materiali.json', '/materiali-media.json'].some(file => url.pathname.endsWith(file))) {
    e.respondWith(fetch(req).then((res) => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      }
      return res;
    }).catch(async () => await (await caches.open(CACHE)).match(req) || await caches.match(req, { cacheName: CARDS_CACHE }) ||
      caches.match(req, { cacheName: LEGACY_CARDS_CACHE })));
    return;
  }

  // Gli audio piccoli del pacchetto offline supportano anche Range: <audio>
  // richiede spesso bytes=0-. Non confonderli con i master video online.
  const tutorial = /\/tutorial\/[^/]+\.mp4$/.test(url.pathname);
  if (req.headers.has('range') && (tutorial || /\/assets\/musica\/.*\.mp3$/.test(url.pathname))) {
    e.respondWith(caches.match(url.href, { cacheName: CACHE }).then(async hit => {
      if (!hit) return fetch(req);
      const buffer = await hit.arrayBuffer();
      const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range'));
      if (!match || !match[1] && !match[2]) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${buffer.byteLength}` } });
      const start = match[1] ? Number(match[1]) : Math.max(0, buffer.byteLength - Number(match[2]));
      const end = match[1] && match[2] ? Math.min(Number(match[2]), buffer.byteLength - 1) : buffer.byteLength - 1;
      if (start > end || start >= buffer.byteLength) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${buffer.byteLength}` } });
      return new Response(buffer.slice(start, end + 1), { status: 206, headers: {
        'Content-Type': tutorial ? 'video/mp4' : 'audio/mpeg', 'Content-Length': String(end - start + 1),
        'Content-Range': `bytes ${start}-${end}/${buffer.byteLength}`, 'Accept-Ranges': 'bytes',
      } });
    }));
    return;
  }
  // Let the browser handle video requests and byte ranges directly. Never
  // put large media files in Cache Storage without an explicit user action.
  if (url.pathname.endsWith('.mp4') && !tutorial || req.headers.has('range')) return;

  e.respondWith((async () => await caches.match(req, { cacheName: CACHE }) ||
    (url.pathname.includes('/assets/materiali/')
      ? await caches.match(req, { cacheName: CARDS_CACHE }) || await caches.match(req, { cacheName: LEGACY_CARDS_CACHE })
      : undefined))().then((hit) => {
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
