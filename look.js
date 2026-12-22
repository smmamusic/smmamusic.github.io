/* The set works' pictures and colours inside the games (22 Dec 2026, Ngoni). The menu is left alone: areas.js draws its set work cards.
   - A set work's game: its picture stands behind the line above each question and in the question bar (areas.js gives the page its colours).
   - Every other game and page: tinted glass top bar, colours down both sides. Where a page mixes set works (OOLAs, exam trainers, harmony
     tests, puzzles) the picture and colours are those of the question on screen and change with it. The set work is read from the name the
     page itself prints beside the question, never from an answer. A page that names none keeps one set work of its own (OF below).
   The pictures are those already on this device. Where there are none (Years 7 and 8) colours are drawn here.
   Looks only: no text, link, answer or mark is touched. To turn it off, take the look.js line out of crops.js. */
(function () {
  'use strict';
  if (window.SMMA_LOOK) return;
  var P = {}, menu = document.getElementById('menu');
  // pairs of colours for a resource without a picture: gold, wine, teal, violet, green, blue, rust, rose
  var MIX = [['#b8860b', '#5b2a12'], ['#a3264a', '#3b1140'], ['#0f8a8a', '#123a63'], ['#6d4bc3', '#1c2a66'], ['#3f8f4f', '#0d3f46'], ['#2f6fc4', '#2a1a5e'], ['#c2562a', '#4a1230'], ['#c04f8a', '#43206b']];
  var NAMED = { notes: 0, k3values: 1, k3sums: 2, k3stave: 3, k3time: 4, k3tempo: 5, k3inst: 6, k3rhythm: 7, dictation: 2, gtheory: 0, vocab: 4, compose: 6, portal: 5, puzzles: 7, live: 3, deepcuts: 5, theory: 0, sectiona: 1, gcseexam: 1, oola: 6, oola13t: 3, oola12: 4, staff: 2, assess: 6, home: 0 };

  // resource -> its set work: [at A level, at GCSE]
  var OF = { sectiona: 'berlioz pathetique', gcseexam: 'psycho brandenburg', oola: 'riteofspring starwars', oola12: 'wenlock purcell', oola13t: 'festeburg brandenburg', theory: 'claraschumann pathetique', dictation: 'festeburg purcell',
    gtheory: 'claraschumann brandenburg', vocab: 'batman killerqueen', compose: 'estampes defyinggravity', portal: 'houndsoflove release', puzzles: 'revolver samba', live: 'pine starwars', deepcuts: 'breathing killerqueen',
    notes: 'claraschumann pathetique', staff: 'petals defyinggravity', assess: 'wenlock samba', home: 'berlioz brandenburg' };
  // the picture for a resource: its own, or its set work's; the first of the two that this person has
  function art(id) {
    if (P[id]) return P[id]; var a = (OF[id] || '').split(' ').filter(function (k) { return P[k]; })[0]; if (a) return P[a];
    var k = Object.keys(P).sort(); return k.length ? P[k[num(id) % k.length]] : null; }
  function num(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  // the colours of a resource: its picture's, else a pair of its own
  function tint(id) {
    var a = art(id); if (a) return a.b;
    var c = MIX[(NAMED[id] != null ? NAMED[id] : num(id)) % MIX.length];
    return 'radial-gradient(120% 140% at 12% 0%,' + c[0] + ' 0%,transparent 62%),radial-gradient(120% 150% at 100% 100%,' + c[0] + 'aa 0%,transparent 55%),linear-gradient(135deg,' + c[1] + ',' + c[1] + ')';
  }
  function gather() {   // the pictures areas.js has put on the menu's set work cards
    [].forEach.call(menu.querySelectorAll('.sw.has[data-sw]'), function (b) {
      var k = b.querySelector('.bk'), i = b.querySelector('.ph img'); if (k && i && k.style.backgroundImage) P[b.getAttribute('data-sw')] = { u: 'url("' + i.src + '")', b: k.style.backgroundImage }; }); }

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
    for (var i = 0; i < E.length; i++) { var e = E[i]; if (e.closest(SKIP)) continue; var id = named(e.textContent); if (!id) continue; var b = e.getBoundingClientRect(); if (!b.width) continue;
      var q = e.closest('.head, .qh') || (e.matches('#card > .note') ? e : null); if (q && P[id]) { q.classList.add('lk-q'); if (q.__pic !== P[id].u) { q.__pic = P[id].u; q.style.setProperty('--pic', P[id].u); } }   // the picture behind this question's own heading
      if (!at || b.top <= y) at = id; }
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
  // the line above a question, on its set work's picture: dark where the words are, clear towards the right
  var QUES = ':is(.lk-q, body.lk-g #card > .chips:first-child) { display:flex; flex-wrap:wrap; align-items:center; gap:8px; min-height:80px; box-sizing:border-box; padding:14px 16px !important; border:0 !important; border-radius:12px; color:#fff !important; background:linear-gradient(90deg,#0d1220 0%,#0d1220 52%,rgba(13,18,32,.15) 72%,rgba(13,18,32,.15) 100%),var(--pic) 100% 25%/50% auto no-repeat #0d1220 !important; }' +
    '.lk-q { justify-content:space-between; } .lk-q :is(h1, h2, h3, p, .note, .mut, .work) { color:#fff !important; margin:0 !important; } :is(.lk-q .got, body.lk-g #card > .chips:first-child .qnum, .lk-q > .mut) { background:rgba(9,13,22,.78); color:#fff !important; border-radius:8px; padding:4px 10px; }' +
    '@media (max-width:620px) { :is(.lk-q, body.lk-g #card > .chips:first-child) { min-height:68px; padding:12px !important; background:linear-gradient(rgba(9,13,22,.62),rgba(9,13,22,.62)),var(--pic) 50% 25%/cover no-repeat #141b2b !important; } }' +
    '@media print { .lk-q, body.lk-g #card > .chips:first-child { background:none !important; color:#000 !important; } }';
  var GAME = QUES + 'body.lk-g .fbar > .swp-gl::before { content:""; position:absolute; z-index:1; top:0; bottom:0; right:36%; width:min(300px,26%); background:var(--pic) 50% 25%/cover no-repeat; -webkit-mask:linear-gradient(90deg,transparent,#000 30%,#000 70%,transparent); mask:linear-gradient(90deg,transparent,#000 30%,#000 70%,transparent); } body.lk-g .fbar > .swp-gl::after { z-index:2; } @media (max-width:860px) { body.lk-g .fbar > .swp-gl::before { display:none; } }';
  function css(d, t) { if (d.getElementById('lk-css')) return; var s = d.createElement('style'); s.id = 'lk-css'; s.textContent = t; (d.head || d.documentElement).appendChild(s); }
  function dress(f) {
    var d, w, id, set, u, b, i;
    try { w = f.contentWindow; d = w.document; if (w.location.origin !== location.origin || !d.body || d.readyState === 'loading') return; } catch (e) { return; }
    if (d.body.classList.contains('dc')) return;   // Music Krillion keeps its sea
    if (d.body.classList.contains('swp')) {   // a set work's game: areas.js has put its picture in the title; here it goes onto the questions
      i = d.querySelector('.swp-ph'); if (!i || d.body.classList.contains('lk-g')) return;
      css(d, GAME); d.body.style.setProperty('--pic', 'url("' + i.src + '")'); d.body.classList.add('lk-g'); return; }
    var bars = [].filter.call(d.querySelectorAll('.smma-bar, .fbar, body > .top, header.bar'), function (x) { return x.parentNode && !x.querySelector('.lk-gl'); });
    id = new URLSearchParams(w.location.search).get('g') || (/\/(\w+)\.html$/.exec(w.location.pathname) || [])[1] || 'home'; if (id === 'page') id = 'home';
    set = /\/game\.html$/.test(w.location.pathname) && id !== 'oola' && id !== 'game'; if (set) return;   // areas.js dresses these
    if (!d.querySelector('.smma-bar, .fbar, body > .top, header.bar')) return;   // not drawn yet
    css(d, PAGE + QUES);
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
    var due = 0; function run() { due = 0; try { gather(); } catch (e) {} }
    run(); new MutationObserver(function () { if (!due) due = setTimeout(run, 60); }).observe(menu, { childList: true, subtree: true });
    ['pageA', 'pageB'].forEach(function (n) { var f = document.getElementById(n); if (f) f.addEventListener('load', pages); });
    window.addEventListener('message', function (e) { if (e.origin === location.origin && e.data && e.data.type === 'smma-portal-ready') pages(); });
    setInterval(pages, 700);   // some pages write themselves again after they load
  }
  window.SMMA_LOOK = { tint: tint };
  if (menu) start();
})();
