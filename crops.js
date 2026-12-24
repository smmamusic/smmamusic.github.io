/* Anthology extracts in the questions (22 Dec 2026, Ngoni): the bars a question names, cut from the page of the Edexcel Anthology.
   game/x/<set work>.json says where each line of music stands: c = lines [set work (0 = this one), page, left, top, right, bottom, page width],
   q = question -> lines, i = old picture name(s) -> lines (tests, lessons and disputes), m = printed words hidden because they are the answer,
   x = questions with no extract,
   k = marks drawn on the score, in the style of the exam paper: question -> [kind, line, x from, x to, y, words]: b = bracket below, a = bracket above, s = asterisk, t = words only, l and r = the two halves of a bracket that runs on to the next line, u = asterisk above the extract,
   (y 0 = in the margin under or over the extract; all in the units of the page). The pages come from the server (getScore), once each. No answers are kept here. */
(function () {
  'use strict';
  if (window.SMMA_X && window.SMMA_X.v) return;   // an older copy, kept by the device, is replaced
  var MAPS = {}, PAGES = {}, V = '20261224e1';
  var st = document.createElement('style');
  st.textContent = '.xsc{background:#fff;width:0;min-width:100%}.xcr{position:relative;overflow:hidden;background:#fff;margin:4px 0 8px;min-width:0}' +
    '.xcr img{position:absolute!important;display:block;max-width:none!important;height:auto!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;min-width:0!important}' +
    '.xcr i{position:absolute;display:block;background:#fff;border:1px dashed #8a90a0;border-radius:2px}' +
    '.xhd{font-weight:700;margin:10px 0 2px;color:#111;background:#fff}.xcr .xin{position:absolute;left:0;width:100%;overflow:hidden}.xcr svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}' +
    '.xcr text{font-family:"Times New Roman",Tinos,"Liberation Serif",Times,serif;fill:#000;stroke:#fff;stroke-width:6px;paint-order:stroke;stroke-linejoin:round}.xcr path{fill:none;stroke:#000;stroke-width:2.6}' +
    '.xcr p{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;margin:0;font-size:14px;color:#4a5160;text-align:center}' +
    '@media (max-width:620px){.xsc{overflow-x:auto;-webkit-overflow-scrolling:touch}.xsc>div{min-width:600px}}';
  (document.head || document.documentElement).appendChild(st);
  function site(g) { return fetch('game/x/' + g + '.json?v=' + V).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }); }
  // The server's copy goes with the questions it is using now; this site's copy (game/x/) stands in where the server has none.
  function mine(g) {
    var get = window.SMMA_XGET || (window.SMMA_API && function (x) { return window.SMMA_API.call('getScoreMap', x); });
    if (!get) return site(g);
    return new Promise(function (ok, no) { var t = setTimeout(function () { no(new Error('slow')); }, 12000); get(g).then(function (d) { clearTimeout(t); if (typeof d === 'string' && d) d = JSON.parse(d); d && d.c && d.q ? ok(d) : no(new Error('none')); }).catch(no); })
      .then(function (d) { d.m = d.m || {}; d.i = d.i || {}; return d; }, function () { return site(g); });
  }
  function map(g) {
    return MAPS[g] || (MAPS[g] = mine(g).then(function (d) { return MAPS[g + ':now'] = d; }).catch(function () { delete MAPS[g]; return null; }));
  }
  function find(X, id, names) {   // null = nothing known (the old pictures stand), {none:1} = no extract for this question
    if (!X) return null; names = names || [];
    if (id && X.x && X.x.indexOf(id) >= 0) return { none: 1 };
    var L = id && X.q[id], M = L && X.m[id] || [], K = L && X.k && X.k[id] || [], H = L && X.h && X.h[id] || [];
    if (!L && names.length) L = X.i[names.join(',')] || (names.every(function (n) { return X.i[n]; }) ? [].concat.apply([], names.map(function (n) { return X.i[n]; })) : null);
    if (!L) return null;
    L = L.filter(function (k, i) { return L.indexOf(k) === i; });
    return { l: L.map(function (k) { return { c: X.c[k], m: M.filter(function (a) { return a[0] === k; }), k: K.filter(function (a) { return a[1] === k; }), n: X.n && X.n[k] || [], h: H[L.indexOf(k)] || '' }; }) };
  }
  function html(g, r, alt) {
    var W = Math.max.apply(null, r.l.map(function (z) { return (z.c[4] - z.c[2]) / z.c[6]; })), n = r.l.length;   // pages of different sizes keep the same scale
    return '<div>' + r.l.map(function (z, j) {
      var mk = z.k && z.k[0];   // each line slides by itself, so that marks on two lines can both be seen on a phone
      var c = z.c, w = c[4] - c[2], h = c[5] - c[3], k = z.k || [], nb = z.n || [], p = function (a, b) { return (100 * a / b).toFixed(3) + '%'; };
      var top = k.some(function (a) { return (a[0] === 'a' || a[0] === 'u') && !a[4]; }), up = top ? 84 : nb.length ? 26 : 0, dn = k.some(function (a) { return !a[4] && a[0] === 's'; }) ? 62 : k.some(function (a) { return !a[4] && /[blrt]/.test(a[0]); }) ? 50 : 0, H = h + up + dn;
      return (z.h ? '<div class="xhd">' + z.h + '</div>' : '') + '<div class="xsc"' + (mk ? ' data-mx="' + ((Math.min((mk[2] + mk[3]) / 2, mk[2] + w * .24) - c[2]) / w * (w / c[6] / W)).toFixed(3) + '"' : '') + '><div><div class="xcr" style="width:' + p(w / c[6], W) + ';aspect-ratio:' + w + '/' + H + '"><p>Loading the score…</p><div class="xin" style="top:' + p(up, H) + ';height:' + p(h, H) + '"><img alt="' + alt + (n > 1 ? ', line ' + (j + 1) + ' of ' + n : '') + (k.length ? '. Marked: ' + k.map(function (a) { return a[5]; }).filter(Boolean).join(', ') : '') + '" data-xg="' + (c[0] || g) + '" data-xf="' + c[1] + '.png" style="visibility:hidden;width:' + p(c[6], w) + ';left:' + p(-c[2], w) + ';top:' + p(-c[3], h) + '">' +
        z.m.map(function (a) { return '<i style="left:' + p(a[1] - c[2], w) + ';top:' + p(a[2] - c[3], h) + ';width:' + p(a[3], w) + ';height:' + p(a[4], h) + (a[5] ? ';border:0' : '') + '"></i>'; }).join('') + '</div>' +
        (k.length || nb.length ? '<svg viewBox="0 0 ' + w + ' ' + H + '" aria-hidden="true">' + nb.map(function (a) { return '<text x="' + (a[0] - c[2]) + '" y="' + (up - 7) + '" font-size="20" font-style="italic">' + a[1] + '</text>'; }).join('') + k.map(function (a) { return draw(a, c, h, up); }).join('') + '</svg>' : '') + '</div></div></div>'; }).join('') + '</div>';
  }
  function draw(a, c, h, up) {   // one mark; y is measured on the page, or 0 for the margin
    var x0 = a[2] - c[2], x1 = a[3] - c[2], w = c[4] - c[2], esc = function (s) { return String(s || '').replace(/[&<>]/g, function (q) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[q]; }); };
    var at = function (x, t) { return 'x="' + x + '" text-anchor="' + (x < t.length * 6 ? 'start' : x > w - t.length * 6 ? 'end' : 'middle') + '"'; }, t = esc(a[5]), y;
    if (a[0] === 'u') return '<text x="' + x0 + '" y="' + (up - 14) + '" font-size="40" text-anchor="middle">*</text>' + (t ? '<text ' + at(x0, a[5]) + ' y="' + (up - 44) + '" font-size="25">' + t + '</text>' : '');
    if (a[0] === 's' && !a[4]) return '<text x="' + x0 + '" y="' + (h + up + 36) + '" font-size="40" text-anchor="middle">*</text>' + (t ? '<text ' + at(x0, a[5]) + ' y="' + (h + up + 50) + '" font-size="25">' + t + '</text>' : '');
    if (a[0] === 's') { y = a[4] - c[3] + up; return (t ? '<text ' + at(x0, a[5]) + ' y="' + (y - 16) + '" font-size="25">' + t + '</text>' : '') + '<text x="' + x0 + '" y="' + (y + 16) + '" font-size="40" text-anchor="middle">*</text>'; }
    if (a[0] === 't') { y = a[4] ? a[4] - c[3] + up : h + up + 26; return '<text ' + at(x0, a[5]) + ' y="' + y + '" font-size="21">' + t + '</text>'; }
    var top = a[0] === 'a'; y = a[4] ? a[4] - c[3] + up : top ? up - 42 : h + up + 16;
    return '<path d="M' + x0 + ' ' + (a[0] === 'r' ? y : top ? y + 13 : y - 13) + 'V' + y + 'H' + x1 + (a[0] === 'l' ? '' : 'V' + (top ? y + 13 : y - 13)) + '"/>' + (t ? '<text ' + at((x0 + x1) / 2, a[5]) + ' y="' + (top ? y - 9 : y + 26) + '" font-size="26">' + t + '</text>' : '');
  }
  function page(g, f, get) { var k = g + '/' + f; return PAGES[k] || (PAGES[k] = get(g, f).catch(function (e) { delete PAGES[k]; throw e; })); }
  function fill(root, get) {
    [].forEach.call(root.querySelectorAll('.xsc[data-mx]'), function (b) { b.scrollLeft = b.scrollWidth * b.getAttribute('data-mx') - b.clientWidth / 2; });   // on a phone, slide to the marked place
    [].forEach.call(root.querySelectorAll('img[data-xf]'), function (i) {
      var note = i.closest('.xcr').querySelector('p'), tries = 0;
      (function go() { page(i.getAttribute('data-xg'), i.getAttribute('data-xf'), get).then(function (s) { i.onload = function () { i.style.visibility = ''; if (note) note.remove(); }; i.src = s; },
        function () { if (++tries < 3) setTimeout(go, 1500 * tries); else if (note) note.textContent = 'The score could not load. Use your Anthology.'; }); })();
    });
  }
  window.SMMA_X = { v: V, map: map, now: function (g) { return MAPS[g + ':now'] || null; }, find: find, html: html, fill: fill,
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
/* Test accounts: show or hide the key-stage tabs and groups on their own menu (groups.js). */
if (document.getElementById('menu') && document.getElementById('pageA')) (function () { var s = document.createElement('script'); s.src = 'groups.js'; document.head.appendChild(s); })();
