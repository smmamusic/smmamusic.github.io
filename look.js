/* The set works' pictures and colours inside the games (22 Dec 2026, Ngoni). The menu is left alone: areas.js draws its set work cards.
   - Beside a question on a set work stands that work's picture, upright, as a portrait; on a phone or tablet it is a small one in the
     line above the question. On pages that mix set works (OOLAs, exam trainers, harmony tests, puzzles) the portrait and the colours are
     those of the question on screen and change with it. The set work is read from the name the page itself prints beside the question,
     never from an answer. A question or page with no set work has no picture, only colours of its own.
   The pictures are those already on this device. Where there are none (Years 7 and 8) colours are drawn here.
   Looks only: no text, link, answer or mark is touched. To turn it off, take the look.js line out of crops.js. */
(function () {
  'use strict';
  if (window.SMMA_LOOK) return;
  var P = {}, menu = document.getElementById('menu');
  // pairs of colours for a resource without a picture: gold, wine, teal, violet, green, blue, rust, rose
  var MIX = [['#b8860b', '#5b2a12'], ['#a3264a', '#3b1140'], ['#0f8a8a', '#123a63'], ['#6d4bc3', '#1c2a66'], ['#3f8f4f', '#0d3f46'], ['#2f6fc4', '#2a1a5e'], ['#c2562a', '#4a1230'], ['#c04f8a', '#43206b']];
  var NAMED = { notes: 0, k3values: 1, k3sums: 2, k3stave: 3, k3time: 4, k3tempo: 5, k3inst: 6, k3rhythm: 7, dictation: 2, gtheory: 0, vocab: 4, compose: 6, portal: 5, puzzles: 7, live: 3, deepcuts: 5, theory: 0, sectiona: 1, gcseexam: 1, oola: 6, oola13t: 3, oola12: 4, staff: 2, assess: 6, home: 0 };

  function num(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
  // the colours of a set work: its picture's; of anything else: a pair of its own
  function tint(id) {
    if (P[id]) return P[id].b;
    var c = MIX[(NAMED[id] != null ? NAMED[id] : num(id)) % MIX.length];
    return 'radial-gradient(120% 140% at 12% 0%,' + c[0] + ' 0%,transparent 62%),radial-gradient(120% 150% at 100% 100%,' + c[0] + 'aa 0%,transparent 55%),linear-gradient(135deg,' + c[1] + ',' + c[1] + ')';
  }
  function gather() {   // the pictures areas.js has put on the menu's set work cards
    [].forEach.call(menu.querySelectorAll('.sw.has[data-sw]'), function (b) {
      var k = b.querySelector('.bk'), i = b.querySelector('.ph img'); if (k && i && k.style.backgroundImage) P[b.getAttribute('data-sw')] = { u: 'url("' + i.src + '")', b: k.style.backgroundImage }; }); }

  /* ---------- the set work of the question on screen ---------- */
  var NAMES = [['festeburg', /feste burg/i], ['wenlock', /wenlock edge|is my team plough|bredon hill/i], ['claraschumann', /clara (wieck[ -]?)?schumann/i], ['berlioz', /symphonie fantastique|berlioz/i], ['batman', /batman returns/i], ['psycho', /\bpsycho\b/i],
    ['pine', /courtney pine|back in the day|inner state|lady day|love and affection/i], ['houndsoflove', /hounds of love|cloudbusting|dream of sheep|under ice/i], ['revolver', /\brevolver\b|eleanor rigby|here, there and everywhere|i want to tell you|tomorrow never knows/i],
    ['estampes', /estampes|pagodes|grenade/i], ['breathing', /breathing under ?water/i], ['petals', /\bpetals\b/i], ['riteofspring', /rite of spring/i], ['brandenburg', /brandenburg/i], ['pathetique', /path[e\u00e9]tique/i], ['purcell', /music for a while/i],
    ['killerqueen', /killer queen/i], ['defyinggravity', /defying gravity/i], ['starwars', /star wars/i], ['release', /afro celt|\bRelease\b/], ['samba', /samba em/i]];
  var SKIP = 'button, a, li, table, details, .list, .opts, .opt, .feedback, #fb, [data-fb], .sc, .score, .xsc, .lk-gl';
  function named(t) { var L = t && t.length < 180 ? NAMES.filter(function (n) { return n[1].test(t); }) : []; return L.length === 1 ? L[0][0] : ''; }   // two names in one line ("On Wenlock Edge and Psycho") say nothing about this question
  // several questions down one page: the last one whose heading has reached the upper part of the screen
  function current(d, w) {
    var at = '', y = w.innerHeight * .45, E = d.querySelectorAll('h1, h2, h3, .note, .mut, .work, .chip, .question');
    for (var i = 0; i < E.length; i++) { var e = E[i]; if (e.closest(SKIP)) continue; var id = named(e.textContent); if (!id) continue; var b = e.getBoundingClientRect(); if (!b.width) continue;
      var q = e.closest('.head, .qh') || (e.matches('#card > .note, .hd > h1, #app > .mut') ? e : null); if (q && P[id]) { q.classList.add('lk-q'); if (q.__pic !== P[id].u) { q.__pic = P[id].u; q.style.setProperty('--pic', P[id].u); } }   // the picture for a phone, in this question's own heading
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
    '.lk-bk::after { content:""; position:absolute; inset:0; --w:color-mix(in srgb,var(--bg) 38%,transparent); --h:calc(var(--cw,1060px) / 2); background:linear-gradient(90deg,var(--w) calc(var(--cx,50%) - var(--h) - 130px),var(--bg) calc(var(--cx,50%) - var(--h)),var(--bg) calc(var(--cx,50%) + var(--h)),var(--w) calc(var(--cx,50%) + var(--h) + 130px)); }',
    '.lk-gl { position:absolute; inset:0; z-index:-1; overflow:hidden; pointer-events:none; } .lk-gl i { position:absolute; inset:0; background:center/cover no-repeat; } :is(.lk-gl, .lk-bk) .lkin { animation:lkin .45s both; } @keyframes lkin { from { opacity:0; } } @media (prefers-reduced-motion:reduce) { :is(.lk-gl, .lk-bk) .lkin { animation:none; } } .lk-gl::after { content:""; position:absolute; inset:0; background:rgba(9,13,22,.6); }',
    X + BAR + ' { isolation:isolate; background:#0b0f19 !important; border-color:rgba(255,255,255,.2) !important; } ' + X + BAR + '.lk-st { position:relative; }',
    X + ':is(.smma-bar a, .fbar .fback, .top .tab, .top a, header.bar .pill):not(.on):not([aria-pressed=true]):not([aria-current=page]) { border-color:rgba(255,255,255,.42) !important; color:#fff !important; background-color:rgba(9,13,22,.3) !important; }',
    X + ':is(.fbar .fwhere span, .fbar .fnum span) { color:#d3dae6 !important; }',
    '@media print { .lk-bk, .lk-gl { display:none; } }'
  ].join('\n');
  // the portrait: a column of its own to the left of the page's column (wide screens), or a small one in the line above the question
  var ON = 'body.lk-has:is(.lkp, .focus)', LINE = 'body.lk-has :is(.lk-q, #card > .chips:first-child)';
  var PORT = '.lk-pt { display:none; } @media (min-width:1180px) { ' + ON + ' { padding-left:236px !important; } ' + ON + ' > :is(.smma-bar, .fbar, .top, header.bar) { margin-left:-236px !important; } ' +
    ON + ' > .lk-pt { display:block; position:fixed; z-index:3; left:20px; top:110px; width:204px; aspect-ratio:3/4; border-radius:16px; overflow:hidden; background:#141b2b; box-shadow:0 10px 30px rgba(0,0,0,.35); pointer-events:none; } ' +
    '.lk-pt b { position:absolute; inset:0; background:50% 25%/cover no-repeat; transition:opacity .45s; } .lk-pt .lkin { animation:lkin .45s both; } .lk-pt::after { content:""; position:absolute; inset:0; border-radius:inherit; box-shadow:inset 0 0 0 1px rgba(255,255,255,.22); } } @keyframes lkin { from { opacity:0; } }' +
    '@media (max-width:1179px) { ' + LINE + ' { position:relative; min-height:112px; padding-right:98px !important; box-sizing:border-box; align-content:flex-start; } ' + LINE + '::after { content:""; position:absolute; right:0; top:0; width:84px; height:112px; border-radius:12px; background:var(--pic) 50% 25%/cover no-repeat; } }' +
    '@media (prefers-reduced-motion:reduce) { .lk-pt .lkin { animation:none; } .lk-pt b { transition:none; } } @media print { .lk-pt { display:none !important; } ' + ON + ' { padding-left:0 !important; } }';
  function portrait(d, w, url) {
    var b = d.querySelector('.lk-pt'), has = !!url; if (!b) { if (!has) return; b = d.createElement('div'); b.className = 'lk-pt'; b.setAttribute('aria-hidden', 'true'); d.body.appendChild(b); }
    d.body.classList.toggle('lk-has', has); if (!has) return; layer(b, 'b', url);
    var c = d.querySelector('main.wrap, body > .wrap, #app, main'), bar = [].filter.call(d.querySelectorAll('.smma-bar, .fbar, body > .top, header.bar'), function (x) { return x.offsetHeight; })[0]; if (!c) return;
    b.style.left = Math.max(12, Math.round(c.getBoundingClientRect().left + parseFloat(w.getComputedStyle(c).paddingLeft) - 224)) + 'px'; b.style.top = (bar ? bar.offsetHeight : 60) + 22 + 'px';
  }
  function css(d, t) { if (d.getElementById('lk-css')) return; var s = d.createElement('style'); s.id = 'lk-css'; s.textContent = t; (d.head || d.documentElement).appendChild(s); }
  function dress(f) {
    var d, w, id, set, u, b, i;
    try { w = f.contentWindow; d = w.document; if (w.location.origin !== location.origin || !d.body || d.readyState === 'loading') return; } catch (e) { return; }
    if (d.body.classList.contains('dc')) return;   // Music Krillion keeps its sea
    if (d.body.classList.contains('swp')) {   // a set work's game: areas.js has put its picture in the title; here it stands beside the questions
      i = d.querySelector('.swp-ph'); if (!i) return; u = 'url("' + i.src + '")';
      css(d, PORT); if (d.body.__pic !== u) { d.body.__pic = u; d.body.style.setProperty('--pic', u); } portrait(d, w, u);
      if (!d.__lkw) { d.__lkw = 1; new w.MutationObserver(function () { try { dress(f); } catch (e) {} }).observe(d.body, { attributes: true, attributeFilter: ['class'] }); }   // a section opens or closes
      return; }
    var bars = [].filter.call(d.querySelectorAll('.smma-bar, .fbar, body > .top, header.bar'), function (x) { return x.parentNode && !x.querySelector('.lk-gl'); });
    id = new URLSearchParams(w.location.search).get('g') || (/\/(\w+)\.html$/.exec(w.location.pathname) || [])[1] || 'home'; if (id === 'page') id = 'home';
    set = /\/game\.html$/.test(w.location.pathname) && id !== 'oola' && id !== 'game'; if (set) return;   // areas.js dresses these
    if (!d.querySelector('.smma-bar, .fbar, body > .top, header.bar')) return;   // not drawn yet
    css(d, PAGE + PORT);
    b = d.querySelector('.lk-bk'); if (!b) { b = d.createElement('div'); b.className = 'lk-bk'; b.setAttribute('aria-hidden', 'true'); d.body.appendChild(b); d.body.classList.add('lkp'); }
    // the middle stays plain behind the page's own column, however wide that is
    var c = d.querySelector('main.wrap, body > .wrap, #app, main'), cw = c ? Math.round(c.getBoundingClientRect().width) + 40 : 1100; if (cw > 60 && b.getAttribute('data-w') !== String(cw)) { b.setAttribute('data-w', cw); b.style.setProperty('--cw', cw + 'px'); }
    bars.forEach(function (x) {
      if (w.getComputedStyle(x).position === 'static') x.classList.add('lk-st');
      var g = d.createElement('span'); g.className = 'lk-gl'; g.setAttribute('aria-hidden', 'true'); x.appendChild(g); });
    if (!/^(staff|assess|portal|home)$/.test(id)) id = current(d, w) || id;
    u = tint(id); layer(b, 'i', u); portrait(d, w, P[id] ? P[id].u : ''); [].forEach.call(d.querySelectorAll('.lk-gl'), function (g) { layer(g, 'i', u); });
    if (c) { i = c.getBoundingClientRect(); b.style.setProperty('--cx', Math.round(i.left + i.width / 2) + 'px'); }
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
