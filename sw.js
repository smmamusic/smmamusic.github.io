const CACHE = 'smma-shell-v35';
const SHELL = ['./', 'index.html', 'config.js', 'smma.css', 'trims.js', 'api.js', 'menu.js', 'crops.js', 'extras.js', 'areas.js', 'look.js', 'review.js', 'groups.js', 'lat.html', 'page.html', 'app.html', 'manifest.webmanifest', 'icon.svg',
  'icon-192.png', 'icon-512.png', 'favicon.png',
  'xmas.js', 'xmas/garland.webp', 'xmas/side-left.webp', 'xmas/side-right.webp', 'xmas/corner-left.webp', 'xmas/corner-right.webp'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
// The set works' pictures (areas.js) have a store of their own, which an update here leaves alone.
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && !/^smma-pics-/.test(k)).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Shell only: network first, cache as offline fallback. The portal itself is never cached.
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin || e.request.method !== 'GET') return;
  // 8 Dec 2026 (speed): page code fetched with a version (?v=…, e.g. game/main-1.txt, pages/<g>.txt, port.js) never changes
  // under the same version, so it comes from this device first. A new version is a new address, fetched afresh.
  if (u.searchParams.has('v') && !/\/(examgame|crops)\.js$/.test(u.pathname) && /\.(txt|js)$/.test(u.pathname) && e.request.cache !== 'reload') {
    e.respondWith(caches.open(CACHE).then(c => c.match(e.request).then(hit => hit || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
    return;
  }
  e.respondWith(fetch(e.request).then(r => {
    const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
