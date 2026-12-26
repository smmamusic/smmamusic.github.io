/* The set works' pictures and colours inside the games (22 Dec 2026, Ngoni). The menu is left alone: areas.js draws its set work cards.
   - While a question on a set work is on screen, that work's whole picture stands in the banner at the top, in its own shape, never cropped.
     On pages that mix set works (OOLAs, exam trainers, harmony tests, puzzles) the portrait and the colours are
     those of the question on screen and change with it. The set work is read from the name the page itself prints beside the question,
     never from an answer. A question or page with no set work has no picture, only colours of its own.
   The pictures are those already on this device. Where there are none (Years 7 and 8) colours are drawn here.
   Looks only: no text, link, answer or mark is touched. To turn it off, take the look.js line out of crops.js. */
(function () {
  'use strict';
  if (window.SMMA_LOOK) return;
  var P = {}, menu = document.getElementById('menu');
  function gather() {   // the pictures areas.js has put on the menu's set work cards
    [].forEach.call(menu.querySelectorAll('.sw.has[data-sw]'), function (b) {
      var k = b.querySelector('.bk'), i = b.querySelector('.ph img'); if (k && i && k.style.backgroundImage) { var o = b.smmaWhole || { u: i.src, r: i.naturalWidth / i.naturalHeight || 1 }; P[b.getAttribute('data-sw')] = { u: 'url("' + o.u + '")', r: o.r, b: k.style.backgroundImage }; } }); }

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
      if (!at || b.top <= y) at = id; }
    return at;
  }
  // one picture gives way to the next with a short fade
  function layer(box, tag, bg) {
    var L = [].filter.call(box.children, function (x) { return x.tagName === tag.toUpperCase() && !x.__out; }), old = L[L.length - 1]; if (old && old.__bg === bg) return;
    var n = box.ownerDocument.createElement(tag); n.__bg = bg; if (bg) n.style.backgroundImage = bg; if (old) n.className = 'lkin'; box.insertBefore(n, old ? old.nextSibling : tag === 'b' ? null : box.firstChild);
    L.forEach(function (x) { x.__out = 1; if (!bg || tag === 'b') x.style.opacity = 0; setTimeout(function () { x.remove(); }, 600); });
  }

  // the portrait: in the banner at the top while a question is on screen, the whole picture in its own shape
  var PORT = '.lk-pt { --h:104px; flex:none; position:relative; display:block; height:min(var(--h),calc(var(--mw) / var(--r,1))); aspect-ratio:var(--r,1); --mw:190px; border-radius:10px; overflow:hidden; background:#141b2b; pointer-events:none; } ' +
    '.lk-pt b { position:absolute; inset:0; background:center/100% 100% no-repeat; transition:opacity .45s; } .lk-pt .lkin { animation:lkin .45s both; } .lk-pt::after { content:""; position:absolute; inset:0; border-radius:inherit; box-shadow:inset 0 0 0 1px rgba(255,255,255,.28); } @keyframes lkin { from { opacity:0; } }' +
    'body.focus:has(.fin > .lk-pt) #card { scroll-margin-top:140px; } @media (max-width:700px) { body.focus:has(.fin > .lk-pt) #card { scroll-margin-top:98px; } .lk-pt { --h:68px; --mw:92px; } .fin:has(> .lk-pt):has(#fTitle) .fwhere { visibility:hidden; } .fin:has(> .lk-pt):has(#fTitle) .fnum span { display:none !important; } } @media (max-height:640px) { .lk-pt { --h:72px; } }' +
    '@media (max-width:700px) { .in:has(> .lk-pt) :is(.smma-word, .smma-logo, .smma-sep) { display:none !important; } }' +
    // the set-work games' background (areas.js), for the same reason
    '@media (min-width:1181px) { div.swp-bk::before { content:""; position:absolute; inset:0; z-index:1; background:var(--bg); opacity:.38; } div.swp-bk::after { z-index:2; inset:0 auto 0 calc(50% - 640px); width:1280px; background:linear-gradient(90deg,transparent,var(--bg) 10.2%,var(--bg) 89.8%,transparent); } }' +
    '@media (prefers-reduced-motion:reduce) { .lk-pt .lkin { animation:none; } .lk-pt b { transition:none; } } @media print { .lk-pt { display:none; } }';
  function portrait(d, url, r, own) {   // own: a game's question bar, which is only seen while questions are answered
    var b = d.querySelector('.lk-pt'), bar = url && (own || [].filter.call(d.querySelectorAll('.smma-bar, .fbar, body > .top, header.bar'), function (x) { return x.offsetHeight; })[0]), to = bar && (bar.querySelector('.fin, .in') || bar);
    if (!to) { if (b) b.remove(); return; }
    if (!b) { b = d.createElement('div'); b.className = 'lk-pt'; b.setAttribute('aria-hidden', 'true'); }
    if (b.parentNode !== to) to.insertBefore(b, to.firstElementChild);
    b.style.setProperty('--r', r || 1); layer(b, 'b', url);
  }
  function css(d, t) { if (d.getElementById('lk-css')) return; var s = d.createElement('style'); s.id = 'lk-css'; s.textContent = t; (d.head || d.documentElement).appendChild(s); }
  function dress(f) {
    var d, w, id, set, u, i;
    try { w = f.contentWindow; d = w.document; if (w.location.origin !== location.origin || !d.body || d.readyState === 'loading') return; } catch (e) { return; }
    if (d.body.classList.contains('dc')) return;   // Music Krillion keeps its sea
    if (d.body.classList.contains('swp')) {   // a set work's game: areas.js has put its picture in the title; here it stands in the banner while questions are answered
      i = d.querySelector('.swp-ph'); if (!i) return; u = 'url("' + i.src + '")';
      css(d, PORT); portrait(d, u, +i.getAttribute('data-r'), d.getElementById('fbar'));
      return; }
    id = new URLSearchParams(w.location.search).get('g') || (/\/(\w+)\.html$/.exec(w.location.pathname) || [])[1] || 'home'; if (id === 'page') id = 'home';
    set = /\/game\.html$/.test(w.location.pathname) && id !== 'oola' && id !== 'game'; if (set) return;   // areas.js dresses these
    if (!d.querySelector('.smma-bar, .fbar, body > .top, header.bar')) return;   // not drawn yet
    css(d, PORT);
    // 25 Dec 2026 (Ngoni): the coloured sides and bars are for the set works' own pages only (areas.js). Here only the picture of the question's set work is shown.
    if (!/^(staff|assess|portal|home)$/.test(id)) id = current(d, w) || id;
    portrait(d, P[id] ? P[id].u : '', P[id] && P[id].r);
    if (!d.__lkw) { d.__lkw = 1; var due = 0, again = function () { if (!due) due = setTimeout(function () { due = 0; try { dress(f); } catch (e) {} }, 80); };   // the next question, or a scroll to it
      new w.MutationObserver(again).observe(d.body, { childList: true, subtree: true }); d.addEventListener('scroll', again, { passive: true, capture: true }); }
  }
  function pages() { ['pageA', 'pageB'].forEach(function (n) { var f = document.getElementById(n); if (f) try { dress(f); } catch (e) {} }); }

  function start() {
    var due = 0; function run() { due = 0; try { gather(); } catch (e) {} }
    run(); new MutationObserver(function () { if (!due) due = setTimeout(run, 60); }).observe(menu, { childList: true, subtree: true });
    ['pageA', 'pageB'].forEach(function (n) { var f = document.getElementById(n); if (!f) return; f.addEventListener('load', pages);
      if (f.title) { f.setAttribute('aria-label', f.title); f.removeAttribute('title'); } });   // still named for a screen reader, without a label that pops up over the page
    window.addEventListener('message', function (e) { if (e.origin === location.origin && e.data && e.data.type === 'smma-portal-ready') pages(); });
    setInterval(pages, 700);   // some pages write themselves again after they load
  }
  window.SMMA_LOOK = {};
  if (menu) start();
})();
