/* New Year fireworks (1 Jan 2027, today only). One file, loaded by index.html and install.html.
   A 15-second display over the home when the app opens, and 6 seconds each time a pupil comes back to it. It stops the moment a
   page or game opens. Pictures only: no sound, no clicks taken, hidden from screen readers, and nothing at all for anyone whose
   device asks for less motion. Never more than two bursts a second, and no full-screen flashes.
   It ends by itself at midnight tonight. To stop it sooner, set ON to false. Looking at it another day: add ?fireworks=1. */
(function () {
  var ON = true, END = new Date(2027, 0, 2), force = /[?&]fireworks=1/.test(location.search);
  function today() { var n = new Date(); return force || (ON && n >= new Date(2027, 0, 1) && n < END); }
  if (!today() || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  var app = !!document.getElementById('pageA'), cover = document.getElementById('cover');
  var c = null, g, W, H, R, rockets, sparks, until, next, last, seen = false, was = false;
  function home() { return !document.hidden && (!app || (!document.body.classList.contains('paged') && (!cover || cover.classList.contains('hidden')))); }
  function size() { if (!c) return; R = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; c.width = W * R; c.height = H * R; g.setTransform(R, 0, 0, R, 0, 0); g.lineCap = 'round'; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function start(ms) {
    stop(); c = document.createElement('canvas'); c.id = 'fireworks'; c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:4;pointer-events:none';
    g = c.getContext('2d'); if (!g) { c = null; return; }
    document.body.appendChild(c); size(); rockets = []; sparks = []; last = performance.now(); until = last + ms; next = last + 200;
    requestAnimationFrame(frame);
  }
  function stop() { if (c) c.remove(); c = null; }
  function burst(r) {
    var light = document.documentElement.classList.contains('light');
    var cols = light ? ['#9a6b00', '#b3261e', '#1d4ed8', '#7e22ce', '#047857'] : ['#f2cc55', '#ff7a6b', '#7cb7ff', '#d59bff', '#6fe3b0'];
    var a = cols[Math.floor(rnd(0, 5))], b = Math.random() < .4 ? cols[Math.floor(rnd(0, 5))] : a, n = W < 700 ? 54 : 84, v = Math.min(W, H) * rnd(.34, .5);
    for (var i = 0; i < n; i++) { var t = i / n * 6.283 + rnd(-.05, .05), s = v * (i % 3 ? rnd(.85, 1) : rnd(.35, .6));
      sparks.push({ x: r.x, y: r.y, tx: r.x, ty: r.y, vx: Math.cos(t) * s, vy: Math.sin(t) * s, age: 0, life: rnd(1.3, 2), col: i % 3 ? a : b }); }
  }
  function frame(now) {
    if (!c) return;
    var dt = Math.min((now - last) / 1000, .05), i, p, k; last = now;
    if (now < until && now > next) { next = now + rnd(550, 950); rockets.push({ x: rnd(W * .12, W * .88), y: H, top: rnd(H * .14, H * .45), v: H * rnd(.75, .95) }); }
    g.clearRect(0, 0, W, H);
    for (i = rockets.length; i--;) { p = rockets[i]; p.y -= p.v * dt;
      if (p.y <= p.top) { rockets.splice(i, 1); burst(p); continue; }
      g.globalAlpha = .8; g.strokeStyle = '#d4af37'; g.lineWidth = 2; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x, p.y + 16); g.stroke(); }
    for (i = sparks.length; i--;) { p = sparks[i]; p.age += dt; if (p.age >= p.life) { sparks.splice(i, 1); continue; }
      k = Math.exp(-2.2 * dt); p.vx *= k; p.vy = p.vy * k + 70 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.tx += (p.x - p.tx) * 3.2 * dt; p.ty += (p.y - p.ty) * 3.2 * dt;
      g.globalAlpha = Math.min(1, 1.6 * (1 - p.age / p.life)); g.strokeStyle = p.col; g.lineWidth = 2.4;
      g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.tx, p.ty); g.stroke(); }
    if (now >= until && !rockets.length && !sparks.length) return stop();
    requestAnimationFrame(frame);
  }
  function check() {
    var h = home(); if (h === was) return; was = h;
    if (!h) return stop();
    if (today()) { start(seen ? 6000 : 15000); seen = true; }
  }
  var mo = new MutationObserver(check); mo.observe(document.body, { attributes: true, attributeFilter: ['class'] }); if (cover) mo.observe(cover, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', check); window.addEventListener('resize', size); check();
})();
