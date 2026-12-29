const CACHE = 'smma-shell-v39';
const SHELL = ['./', 'index.html', 'config.js', 'smma.css', 'trims.js', 'api.js', 'menu.js', 'crops.js', 'extras.js', 'areas.js', 'look.js', 'review.js', 'groups.js', 'lat.html', 'page.html', 'app.html', 'manifest.webmanifest', 'icon.svg', 'favicon.png', 'xmas.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
// The set works' pictures (areas.js) have a store of their own, which an update here leaves alone.
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && !/^smma-pics-/.test(k)).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
function keep(e, key, r) { if (r.status === 200) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(key, copy)).catch(() => {})); } return r; }   // never an error page
// Shell only: network first, cache as offline fallback. The portal itself is never cached.
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (u.origin !== location.origin || q.method !== 'GET') return;
  // With no connection: this file, or the copy kept under another version. Only a page may fall back to the app's front page.
  const offline = err => caches.match(q).then(r => r || caches.match(q, { ignoreSearch: true })).then(r => r || (q.mode === 'navigate' ? caches.match('index.html') : null)).then(r => { if (r) return r; throw err; });
  // 8 Dec 2026 (speed): page code fetched with a version (?v=…, e.g. game/main-1.txt, pages/<g>.txt, port.js, smma.css) never changes
  // under the same version, so it comes from this device first. A new version is a new address, fetched afresh.
  if (u.searchParams.has('v') && !/\/(examgame|crops)\.js$/.test(u.pathname) && /\.(txt|js|css)$/.test(u.pathname) && q.cache !== 'reload') {
    e.respondWith(caches.open(CACHE).then(c => c.match(q)).then(hit => hit || fetch(q).then(r => keep(e, q, r))).catch(offline));
    return;
  }
  // 28 Dec 2026 (speed): a page is the same file whatever follows its "?" (game.html?g=psycho, game.html?g=pine), so it is fetched and kept
  // once, under its plain address. The new Response carries no address of its own, so the page still sees the one it was opened with.
  if (u.search && /(\.html|\/)$/.test(u.pathname)) {
    const plain = u.origin + u.pathname;
    e.respondWith(fetch(plain, { cache: q.cache }).then(r => { keep(e, plain, r); return r; }).catch(offline)
      .then(r => new Response(r.body, { status: r.status, statusText: r.statusText, headers: r.headers })));
    return;
  }
  e.respondWith(fetch(q).then(r => keep(e, q, r)).catch(offline));
});
