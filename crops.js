/* Anthology extracts in the questions (22 Dec 2026, Ngoni): the bars a question names, cut from the page of the Edexcel Anthology.
   game/x/<set work>.json says where each line of music stands: c = lines [set work (0 = this one), page, left, top, right, bottom, page width],
   q = question -> lines, i = old picture name(s) -> lines (tests, lessons and disputes), m = printed words hidden because they are the answer,
   x = questions with no extract. The pages come from the server (getScore), once each. No answers are kept here. */
(function () {
  'use strict';
  if (window.SMMA_X) return;
  var MAPS = {}, PAGES = {}, V = '20261222x3';
  var st = document.createElement('style');
  st.textContent = '.xsc{background:#fff;width:0;min-width:100%}.xcr{position:relative;overflow:hidden;background:#fff;margin:4px 0 8px;min-width:0}' +
    '.xcr img{position:absolute!important;display:block;max-width:none!important;height:auto!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;min-width:0!important}' +
    '.xcr i{position:absolute;display:block;background:#fff;border:1px dashed #8a90a0;border-radius:2px}' +
    '.xcr p{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;margin:0;font-size:14px;color:#4a5160;text-align:center}' +
    '@media (max-width:620px){.xsc{overflow-x:auto;-webkit-overflow-scrolling:touch}.xsc>div{min-width:600px}}';
  (document.head || document.documentElement).appendChild(st);
  function map(g) {
    return MAPS[g] || (MAPS[g] = fetch('game/x/' + g + '.json?v=' + V).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (d) { return MAPS[g + ':now'] = d; }).catch(function () { delete MAPS[g]; return null; }));
  }
  function find(X, id, names) {   // null = nothing known (the old pictures stand), {none:1} = no extract for this question
    if (!X) return null; names = names || [];
    if (id && X.x && X.x.indexOf(id) >= 0) return { none: 1 };
    var L = id && X.q[id], M = L && X.m[id] || [];
    if (!L && names.length) L = X.i[names.join(',')] || (names.every(function (n) { return X.i[n]; }) ? [].concat.apply([], names.map(function (n) { return X.i[n]; })) : null);
    if (!L) return null;
    L = L.filter(function (k, i) { return L.indexOf(k) === i; });
    return { l: L.map(function (k) { return { c: X.c[k], m: M.filter(function (a) { return a[0] === k; }) }; }) };
  }
  function html(g, r, alt) {
    var W = Math.max.apply(null, r.l.map(function (z) { return (z.c[4] - z.c[2]) / z.c[6]; })), n = r.l.length;   // pages of different sizes keep the same scale
    return '<div class="xsc"><div>' + r.l.map(function (z, j) {
      var c = z.c, w = c[4] - c[2], h = c[5] - c[3], p = function (a, b) { return (100 * a / b).toFixed(3) + '%'; };
      return '<div class="xcr" style="width:' + p(w / c[6], W) + ';aspect-ratio:' + w + '/' + h + '"><p>Loading the score…</p><img alt="' + alt + (n > 1 ? ', line ' + (j + 1) + ' of ' + n : '') + '" data-xg="' + (c[0] || g) + '" data-xf="' + c[1] + '.png" style="visibility:hidden;width:' + p(c[6], w) + ';left:' + p(-c[2], w) + ';top:' + p(-c[3], h) + '">' +
        z.m.map(function (a) { return '<i style="left:' + p(a[1] - c[2], w) + ';top:' + p(a[2] - c[3], h) + ';width:' + p(a[3], w) + ';height:' + p(a[4], h) + '"></i>'; }).join('') + '</div>'; }).join('') + '</div></div>';
  }
  function page(g, f, get) { var k = g + '/' + f; return PAGES[k] || (PAGES[k] = get(g, f).catch(function (e) { delete PAGES[k]; throw e; })); }
  function fill(root, get) {
    [].forEach.call(root.querySelectorAll('img[data-xf]'), function (i) {
      var note = i.parentNode.querySelector('p'), tries = 0;
      (function go() { page(i.getAttribute('data-xg'), i.getAttribute('data-xf'), get).then(function (s) { i.onload = function () { i.style.visibility = ''; if (note) note.remove(); }; i.src = s; },
        function () { if (++tries < 3) setTimeout(go, 1500 * tries); else if (note) note.textContent = 'The score could not load. Use your Anthology.'; }); })();
    });
  }
  window.SMMA_X = { map: map, now: function (g) { return MAPS[g + ':now'] || null; }, find: find, html: html, fill: fill,
    ahead: function (g, r, get) { if (r && r.l) r.l.forEach(function (z) { page(z.c[0] || g, z.c[1] + '.png', get).catch(function () {}); }); } };
})();
/* The drop page for set work pictures (pictures.js), on the app's home only; it draws itself for Mr Masiyakurima's account and nobody else. */
if (document.getElementById('menu') && document.getElementById('pageA')) window.addEventListener('load', function () { var s = document.createElement('script'); s.src = 'pictures.js'; document.body.appendChild(s); });
/* The set works by area of study, with their pictures (areas.js). The opening screen stays up until areas.js has them in place, 1.5 seconds at most. */
if (document.getElementById('menu') && document.getElementById('pageA')) (function () {
  var r = document.documentElement, c = document.createElement('style'), s = document.createElement('script');
  c.textContent = 'html.picwait #cover.hidden { opacity:1; pointer-events:auto; }'; document.head.appendChild(c); r.classList.add('picwait'); setTimeout(function () { r.classList.remove('picwait'); }, 1500);
  s.src = 'areas.js'; document.head.appendChild(s); })();
/* The set works' picture-and-colour design on everything else: the home's other cards and to-do rows, and every other page (look.js). */
if (document.getElementById('menu') && document.getElementById('pageA')) (function () { var s = document.createElement('script'); s.src = 'look.js'; document.head.appendChild(s); })();
/* Test accounts: "Review this question" on every page that asks questions; one press sends the question to the Drive folder "Check these questions" (review.js). */
if (document.getElementById('menu') && document.getElementById('pageA')) (function () { var s = document.createElement('script'); s.src = 'review.js'; document.head.appendChild(s); })();
/* The menu's side colours reach the top bar (sides.js). */
if (document.getElementById('menu') && document.getElementById('pageA')) (function () { var s = document.createElement('script'); s.src = 'sides.js'; document.head.appendChild(s); })();
/* Test accounts: show or hide the key-stage tabs and groups on their own menu (groups.js). */
if (document.getElementById('menu') && document.getElementById('pageA')) (function () { var s = document.createElement('script'); s.src = 'groups.js'; document.head.appendChild(s); })();
