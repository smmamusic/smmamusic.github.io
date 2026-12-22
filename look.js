/* One look for the whole app (22 Dec 2026, Ngoni): the set works' picture-and-colour design carried to everything else.
   areas.js draws the set work cards and dresses each set work's own page. This file gives the rest the same design:
   - home: every other card has a picture along its top and the same dark glass; to-do rows and "Start here" show the picture too;
   - every other page (theory, dictation, tests, puzzles, hand in work, staff ...): the same tinted glass top bar, its colours down both sides.
   Every resource stands for one set work (OF below: a related one where there is one, otherwise simply its own), and always the same one.
   Where a page mixes set works (OOLAs, exam trainers, harmony tests, puzzles) the picture and colours are those of the question on screen,
   and change with it: the set work is read from the name the page itself prints beside the question, never from an answer.
   The pictures are those already on this device, softened by areas.js. Where there are none (Years 7 and 8) colours are drawn here.
   Looks only: no text, link, answer or mark is touched. To turn it off, take the look.js line out of crops.js. */
(function () {
  'use strict';
  if (window.SMMA_LOOK) return;
  var P = {}, menu = document.getElementById('menu'), CARD = '#menu .rc:not(.sw).lk';
  // pairs of colours for a resource without a picture: gold, wine, teal, violet, green, blue, rust, rose
  var MIX = [['#b8860b', '#5b2a12'], ['#a3264a', '#3b1140'], ['#0f8a8a', '#123a63'], ['#6d4bc3', '#1c2a66'], ['#3f8f4f', '#0d3f46'], ['#2f6fc4', '#2a1a5e'], ['#c2562a', '#4a1230'], ['#c04f8a', '#43206b']];
  var NAMED = { notes: 0, k3values: 1, k3sums: 2, k3stave: 3, k3time: 4, k3tempo: 5, k3inst: 6, k3rhythm: 7, dictation: 2, gtheory: 0, vocab: 4, compose: 6, portal: 5, puzzles: 7, live: 3, deepcuts: 5, theory: 0, sectiona: 1, gcseexam: 1, oola: 6, oola13t: 3, oola12: 4, staff: 2, assess: 6, home: 0 };

  var st = document.createElement('style');
  st.textContent = [
    CARD + ' { --hi:#fff; --tx:#e2e8f0; --mut:#d3dae6; --line:rgba(255,255,255,.28); --acc:#e3c04b; --ok:#4ade80; --mid:#fbbf24; --low:#fda4af; position:relative; isolation:isolate; overflow:hidden; border:0; padding-top:24px; background:#141b2b; color:var(--tx); }',
    CARD + '::after { content:""; position:absolute; inset:0; border-radius:inherit; box-shadow:inset 0 0 0 1px rgba(255,255,255,.14); pointer-events:none; } ' + CARD + ':hover::after, ' + CARD + '.busy::after { box-shadow:inset 0 0 0 2px var(--acc); }',
    // the colours stand clear along the top, as a picture does on a set work, and glow through the dark glass below
    '#menu .lkb { position:absolute; inset:0; z-index:-1; background:center/cover no-repeat; } #menu .lkb::after { content:""; position:absolute; inset:10px 0 0; background:rgba(9,13,22,.74); } ' + CARD + ':has(.lkp) .lkb::after { top:0; background:rgba(9,13,22,.8); }',
    '#menu .lkp { flex:none; align-self:stretch; height:84px; margin:-14px -16px 10px; background:50% 25%/cover no-repeat; } ' + CARD + ':has(.lkp) { padding-top:14px; } ' + CARD + ' > .lkp ~ .nm { margin-top:0; } #menu .rc.feature.lk > .lkp { width:220px; height:auto; min-height:96px; margin:-16px 0 -16px -18px; }',
    '#menu .lkt { flex:none; width:48px; height:48px; border-radius:10px; background:50% 25%/cover no-repeat; box-shadow:inset 0 0 0 1px rgba(255,255,255,.18); }',
    '#menu .start .lkh { align-self:stretch; height:clamp(110px,15vw,170px); margin-bottom:12px; border-radius:12px; background:50% 25%/cover no-repeat; } #menu .start .lkh.c { height:10px; }',
    '@media (max-width:640px) { ' + CARD + ' { padding-top:18px; } #menu .cards.duo .rc.lk { justify-content:flex-start; } #menu .lkp { height:64px; margin:-10px -14px 8px; } ' + CARD + ':has(.lkp) { padding-top:10px; } #menu .rc.feature.lk > .lkp { width:110px; margin:-10px 0 -10px -14px; } }'
  ].join('\n');
  document.head.appendChild(st);

  // resource -> its set work: [at A level, at GCSE]
  var OF = { sectiona: 'berlioz pathetique', gcseexam: 'psycho brandenburg', oola: 'riteofspring starwars', oola12: 'wenlock purcell', oola13t: 'festeburg brandenburg', theory: 'claraschumann pathetique', dictation: 'festeburg purcell',
    gtheory: 'claraschumann brandenburg', vocab: 'batman killerqueen', compose: 'estampes defyinggravity', portal: 'houndsoflove release', puzzles: 'revolver samba', live: 'pine starwars', deepcuts: 'breathing killerqueen',
    notes: 'claraschumann pathetique', staff: 'petals defyinggravity', assess: 'wenlock samba', home: 'berlioz brandenburg' };
  // the picture for a resource: its own, or its set work's; the first of the two that this person has
  function art(id) {
    if (P[id]) return P[id]; var a = (OF[id] || '').split(' ').filter(function (k) { return P[k]; })[0]; if (a) return P[a];
    var k = Object.keys(P).sort(); return k.length ? P[k[num(id) % k.length]] : null; }
  function idOf(u) { try { var q = new URL(u, location.href).searchParams; return q.get('g') || (q.get('p') === 'home' ? 'home' : ''); } catch (e) { return ''; } }
  function num(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  // the colours of a resource: its picture's, else a pair of its own
  function tint(id) {
    var a = art(id); if (a) return a.b;
    var c = MIX[(NAMED[id] != null ? NAMED[id] : num(id)) % MIX.length];
    return 'radial-gradient(120% 140% at 12% 0%,' + c[0] + ' 0%,transparent 62%),radial-gradient(120% 150% at 100% 100%,' + c[0] + 'aa 0%,transparent 55%),linear-gradient(135deg,' + c[1] + ',' + c[1] + ')';
  }
  function span(cls, bg) { var s = document.createElement('span'); s.className = cls; s.setAttribute('aria-hidden', 'true'); s.style.backgroundImage = bg; return s; }
  function each(sel, f) { [].forEach.call(menu.querySelectorAll(sel), f); }

  function home() {
    each('.sw.has[data-sw]', function (b) {
      var id = b.getAttribute('data-sw'), k = b.querySelector('.bk'), i = b.querySelector('.ph img'); if (k && i && k.style.backgroundImage) P[id] = { u: 'url("' + i.src + '")', b: k.style.backgroundImage }; });
    each('.rc:not(.sw)', function (b) {
      var n = b.querySelector('.nm'), id = idOf(b.getAttribute('data-go') || '') || (n ? n.textContent : ''), a = art(id), k = a ? a.u : 'col'; if (b.__lk === k) return; b.__lk = k;
      [].forEach.call(b.querySelectorAll('.lkb, .lkp'), function (x) { x.remove(); }); b.classList.add('lk');
      if (a) b.insertBefore(span('lkp', a.u), b.firstChild); b.insertBefore(span('lkb', tint(id)), b.firstChild); });
    each('.task[data-go], .task[data-jump], .start', function (b) {
      var id = idOf(b.getAttribute('data-go') || '') || 'home', a = art(id), k = a ? a.u : 'col', had = b.querySelector('.lkt, .lkh'); if (b.__lk === k) return; b.__lk = k; if (had) had.remove();
      b.insertBefore(span(b.classList.contains('start') ? 'lkh' + (a ? '' : ' c') : 'lkt', a ? a.u : tint(id)), b.firstChild); });
  }

  /* ---------- the set work of the question on screen ---------- */
  var NAMES = [['festeburg', /feste burg/i], ['wenlock', /wenlock edge|is my team plough|bredon hill/i], ['claraschumann', /clara schumann/i], ['berlioz', /symphonie fantastique|berlioz/i], ['batman', /batman returns/i], ['psycho', /\bpsycho\b/i],
    ['pine', /courtney pine|back in the day|inner state|lady day|love and affection/i], ['houndsoflove', /hounds of love|cloudbusting|dream of sheep|under ice/i], ['revolver', /\brevolver\b|eleanor rigby|here, there and everywhere|i want to tell you|tomorrow never knows/i],
    ['estampes', /estampes|pagodes|grenade/i], ['breathing', /breathing under ?water/i], ['petals', /\bpetals\b/i], ['riteofspring', /rite of spring/i], ['brandenburg', /brandenburg/i], ['pathetique', /path[e\u00e9]tique/i], ['purcell', /music for a while/i],
    ['killerqueen', /killer queen/i], ['defyinggravity', /defying gravity/i], ['starwars', /star wars/i], ['release', /afro celt|\bRelease\b/], ['samba', /samba em/i]];
  var SKIP = 'button, a, li, table, details, .list, .opts, .opt, .feedback, #fb, [data-fb], .sc, .score, .xsc, .lk-gl';
  function named(t) { var L = t && t.length < 180 ? NAMES.filter(function (n) { return n[1].test(t); }) : []; return L.length === 1 ? L[0][0] : ''; }   // two names in one line ("On Wenlock Edge and Psycho") say nothing about this question
  // several questions down one page: the last one whose heading has reached the upper part of the screen
  function current(d, w) {
    var at = '', y = w.innerHeight * .45, E = d.querySelectorAll('h1, h2, h3, .note, .mut, .work, .chip, .question');
    for (var i = 0; i < E.length; i++) { var e = E[i]; if (e.closest(SKIP)) continue; var id = named(e.textContent); if (!id) continue; var b = e.getBoundingClientRect(); if (!b.width) continue; if (at && b.top > y) break; at = id; }
    return at;
  }
  // one picture gives way to the next with a short fade
  function layer(box, tag, bg) {
    var L = [].filter.call(box.children, function (x) { return x.tagName === tag.toUpperCase() && !x.__out; }), old = L[L.length - 1]; if (old && old.__bg === bg) return;
    var n = box.ownerDocument.createElement(tag); n.__bg = bg; if (bg) n.style.backgroundImage = bg; if (old) n.className = 'lkin'; box.insertBefore(n, old ? old.nextSibling : tag === 'b' ? null : box.firstChild);
    L.forEach(function (x) { x.__out = 1; if (!bg || tag === 'b') x.style.opacity = 0; setTimeout(function () { x.remove(); }, 600); });
  }

  /* ---------- the other pages ---------- */
  var BAR = ':is(.smma-bar, .fbar, body > .top, header.bar)', X = 'html body.lkp.lkp ';
  var PAGE = [
    'html body.lkp.lkp { background:transparent !important; } html:has(body.lkp) { background:var(--bg) !important; }',
    '.lk-bk { position:fixed; inset:0; z-index:-1; overflow:hidden; pointer-events:none; } .lk-bk i { position:absolute; inset:0; background:center/cover no-repeat; }',
    '.lk-bk::after { content:""; position:absolute; inset:0; --w:color-mix(in srgb,var(--bg) 38%,transparent); --h:calc(var(--cw,1060px) / 2); background:linear-gradient(90deg,var(--w) calc(50% - var(--h) - 130px),var(--bg) calc(50% - var(--h)),var(--bg) calc(50% + var(--h)),var(--w) calc(50% + var(--h) + 130px)); }',
    '.lk-gl { position:absolute; inset:0; z-index:-1; overflow:hidden; pointer-events:none; } .lk-gl i { position:absolute; inset:0; background:center/cover no-repeat; } .lk-gl b { position:absolute; top:0; bottom:0; right:16%; width:min(300px,26%); background:50% 25%/cover no-repeat; transition:opacity .45s; -webkit-mask:linear-gradient(90deg,transparent,#000 30%,#000 70%,transparent); mask:linear-gradient(90deg,transparent,#000 30%,#000 70%,transparent); } :is(.lk-gl, .lk-bk) .lkin { animation:lkin .45s both; } @keyframes lkin { from { opacity:0; } } @media (max-width:860px) { .lk-gl b { display:none; } } @media (prefers-reduced-motion:reduce) { :is(.lk-gl, .lk-bk) .lkin { animation:none; } .lk-gl b { transition:none; } } .lk-gl::after { content:""; position:absolute; inset:0; background:rgba(9,13,22,.6); }',
    X + BAR + ' { isolation:isolate; background:#0b0f19 !important; border-color:rgba(255,255,255,.2) !important; } ' + X + BAR + '.lk-st { position:relative; }',
    X + ':is(.smma-bar a, .fbar .fback, .top .tab, .top a, header.bar .pill):not(.on):not([aria-pressed=true]):not([aria-current=page]) { border-color:rgba(255,255,255,.42) !important; color:#fff !important; background-color:rgba(9,13,22,.3) !important; }',
    X + ':is(.fbar .fwhere span, .fbar .fnum span) { color:#d3dae6 !important; }',
    '@media print { .lk-bk, .lk-gl { display:none; } }'
  ].join('\n');
  function dress(f) {
    var d, w, id, set, u, b, i;
    try { w = f.contentWindow; d = w.document; if (w.location.origin !== location.origin || !d.body || d.readyState === 'loading') return; } catch (e) { return; }
    if (d.body.classList.contains('dc') || d.body.classList.contains('swp')) return;   // Music Krillion keeps its sea; a set work's page has its own picture
    var bars = [].filter.call(d.querySelectorAll('.smma-bar, .fbar, body > .top, header.bar'), function (x) { return x.parentNode && !x.querySelector('.lk-gl'); });
    id = new URLSearchParams(w.location.search).get('g') || (/\/(\w+)\.html$/.exec(w.location.pathname) || [])[1] || 'home'; if (id === 'page') id = 'home';
    set = /\/game\.html$/.test(w.location.pathname) && id !== 'oola' && id !== 'game'; if (set) return;   // areas.js dresses these
    if (!d.querySelector('.smma-bar, .fbar, body > .top, header.bar')) return;   // not drawn yet
    if (!d.getElementById('lk-css')) { var s = d.createElement('style'); s.id = 'lk-css'; s.textContent = PAGE; (d.head || d.documentElement).appendChild(s); }
    b = d.querySelector('.lk-bk'); if (!b) { b = d.createElement('div'); b.className = 'lk-bk'; b.setAttribute('aria-hidden', 'true'); d.body.appendChild(b); d.body.classList.add('lkp'); }
    // the middle stays plain behind the page's own column, however wide that is
    var c = d.querySelector('main.wrap, body > .wrap, #app, main'), cw = c ? Math.round(c.getBoundingClientRect().width) + 40 : 1100; if (cw > 60 && b.getAttribute('data-w') !== String(cw)) { b.setAttribute('data-w', cw); b.style.setProperty('--cw', cw + 'px'); }
    bars.forEach(function (x) {
      if (w.getComputedStyle(x).position === 'static') x.classList.add('lk-st');
      var g = d.createElement('span'); g.className = 'lk-gl'; g.setAttribute('aria-hidden', 'true'); x.appendChild(g); });
    if (!/^(staff|assess|portal|home)$/.test(id)) id = current(d, w) || id;
    u = tint(id); i = art(id); layer(b, 'i', u); [].forEach.call(d.querySelectorAll('.lk-gl'), function (g) { layer(g, 'i', u); layer(g, 'b', i ? i.u : ''); });
    if (!d.__lkw) { d.__lkw = 1; var due = 0, again = function () { if (!due) due = setTimeout(function () { due = 0; try { dress(f); } catch (e) {} }, 80); };   // the next question, or a scroll to it
      new w.MutationObserver(again).observe(d.body, { childList: true, subtree: true }); d.addEventListener('scroll', again, { passive: true, capture: true }); }
  }
  function pages() { ['pageA', 'pageB'].forEach(function (n) { var f = document.getElementById(n); if (f) try { dress(f); } catch (e) {} }); }

  function start() {
    var due = 0; function run() { due = 0; try { home(); } catch (e) {} }
    run(); new MutationObserver(function () { if (!due) { due = 1; Promise.resolve().then(run); } }).observe(menu, { childList: true, subtree: true });   // before the change is seen
    ['pageA', 'pageB'].forEach(function (n) { var f = document.getElementById(n); if (f) f.addEventListener('load', pages); });
    window.addEventListener('message', function (e) { if (e.origin === location.origin && e.data && e.data.type === 'smma-portal-ready') pages(); });
    setInterval(pages, 700);   // some pages write themselves again after they load
  }
  window.SMMA_LOOK = { tint: tint };
  if (menu) start();
})();
