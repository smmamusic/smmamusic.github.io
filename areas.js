/* Set works by area of study, with pictures (22 Dec 2026, Ngoni). menu.js draws the "Set works" group as before; this file then lays the same
   cards out by area of study. Each keeps its name, composer and work, number of questions, progress and comment, and stands on its own picture:
   the picture fills the top of its card, sharp, straight from his file, and the page beside each row takes its colours.
   The pictures come from the server after sign-in (getSetWorkPhotos, SetWorkPics.gs) and a copy is kept on this device; none are on GitHub.
   Until a picture is there its place is a plain panel: never the set work's name, never a broken picture. The finished pictures are kept
   on this device (BOX), so on every later visit they are opened before the home is uncovered (picwait, crops.js).
   A download that fails is tried again by itself.
   A set work's own page (game.html, opened inside the app) takes the same picture: whole and sharp in its title banner, blurred down both sides.
   Opened to every GCSE and A level pupil on 22 Dec 2026. To close it: FOR = 'owner' here (his account only) and SWP.open = false on the server. */
(function () {
  'use strict';
  if (window.SMMA_AREAS) return; window.SMMA_AREAS = 1;
  var FOR = 'all', BOX = 'smma-pics-v2', OLD = 'smma-pics-v1', PH = {}, V = {}, asked = {}, tries = {}, WAIT = {};
  var AREAS = {
    alevel: [['Vocal Music', ['festeburg', 'wenlock']], ['Instrumental Music', ['claraschumann', 'berlioz']], ['Music for Film', ['batman', 'psycho']],
      ['Popular Music and Jazz', ['pine', 'houndsoflove', 'revolver']], ['Fusions', ['estampes', 'breathing']], ['New Directions', ['petals', 'riteofspring']]],
    gcse: [['Instrumental Music 1700\u20131820', ['brandenburg', 'pathetique']], ['Vocal Music', ['purcell', 'killerqueen']],
      ['Music for Stage and Screen', ['defyinggravity', 'starwars']], ['Fusions', ['release', 'samba']]] };

  // How his saved pictures are trimmed (screenshot edges and buttons off, the subject centred): [width, height of the saved picture, left, top, right, bottom].
  // A new picture of another size fills its card, framed towards the top, where faces are.
  var TRIM = {"festeburg":[510,688,0,2,510,427],"wenlock":[516,644,0,25,516,455],"claraschumann":[740,956,110,60,736,582],"berlioz":[508,678,2,50,506,470],"psycho":[1200,1186,10,4,1184,982],"batman":[1104,1106,0,150,1104,1070],"pine":[496,536,3,18,493,426],"houndsoflove":[496,542,3,3,493,411],"revolver":[514,506,60,50,514,428],"estampes":[496,634,3,3,493,411],"breathing":[506,740,0,125,506,547],"petals":[500,732,100,180,498,512],"riteofspring":[518,524,3,8,515,435],"brandenburg":[514,354,6,4,508,339],"pathetique":[514,524,3,95,511,434],"purcell":[510,530,6,18,502,349],"killerqueen":[522,342,14,4,503,330],"defyinggravity":[1106,630,90,2,1026,626],"starwars":[508,282,47,3,461,279],"release":[1380,812,150,0,1368,812],"samba":[516,536,3,3,513,343]};

  // Inside the games the whole picture is shown, in its own shape (22 Dec 2026): only screenshot edges, rounded corners and buttons come off. Same order as TRIM.
  var WHOLE = {"claraschumann":[740,956,88,28,740,956],"psycho":[1200,1186,6,2,1186,1178],"pine":[496,536,3,3,493,533],"houndsoflove":[496,542,3,3,493,532],"estampes":[496,634,3,3,493,630],"petals":[500,732,0,0,498,720],"brandenburg":[514,354,6,4,508,339],"purcell":[510,530,6,4,502,518],"killerqueen":[522,342,10,4,508,330],"release":[1380,812,0,0,1376,812],"samba":[516,536,3,3,513,532]};

  var st = document.createElement('style');
  st.textContent = [
    '#menu { overflow-x:hidden; }',
    '#menu .aos { display:grid; grid-template-columns:repeat(20,minmax(0,1fr)); gap:26px 20px; }',
    '#menu .ar { position:relative; grid-column:span var(--w,10); min-width:0; display:flex; flex-direction:column; }',
    '#menu .ar h4 { margin:0 0 10px; font-size:1rem; line-height:1.3; color:var(--hi); }',
    '#menu .pw { flex:1; list-style:none; margin:0; padding:0; display:grid; grid-template-columns:repeat(var(--c,2),minmax(0,1fr)); gap:10px; position:relative; z-index:1; }',
    '#menu .pw > li { display:flex; flex-direction:column; min-width:0; }',
    // a comment sits under its own card; the cards beside it keep their height
    '#menu .aos:has(.fbn) { align-items:start; } #menu .pw:has(.fbn) > li { display:grid; grid-row:span 2; grid-template-rows:subgrid; row-gap:0; }',
    // always light words on a darkened picture, in both colour settings
    '#menu .sw { --hi:#fff; --tx:#e2e8f0; --mut:#d3dae6; --line:rgba(255,255,255,.28); --acc:#e3c04b; --ok:#4ade80; --mid:#fbbf24; --low:#fda4af; position:relative; isolation:isolate; overflow:hidden; flex:1; width:100%; height:auto; min-height:0; display:flex; flex-direction:column; align-items:stretch; gap:0; text-align:left; padding:0; border:0; border-radius:14px; background:#141b2b; color:var(--tx); cursor:pointer; }',
    '#menu .sw::after { content:""; position:absolute; inset:0; border-radius:inherit; box-shadow:inset 0 0 0 1px rgba(255,255,255,.14); pointer-events:none; } #menu .sw:hover::after, #menu .sw.busy::after { box-shadow:inset 0 0 0 2px var(--acc); }',
    '#menu .sw .bk { position:absolute; inset:0; z-index:-1; background:center/cover no-repeat; }',
    '#menu .sw .ph { position:relative; display:flex; align-items:center; justify-content:center; aspect-ratio:var(--R); overflow:hidden; background:linear-gradient(100deg,#1a2234 35%,#273149 50%,#1a2234 65%) 0 0/300% 100%; animation:swwait 1.8s linear infinite; }',
    '@keyframes swwait { from { background-position:100% 0; } to { background-position:0 0; } } @keyframes swin { from { opacity:0; } }',
    '#menu .sw .ph img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; object-position:50% 25%; }',
    '#menu .sw.has .ph { background:#141b2b; animation:none; } #menu .sw.new .ph img, #menu .sw.new .bk { animation:swin .3s both; }',
    '@media (prefers-reduced-motion:reduce) { #menu .sw .ph, #menu .sw.new .ph img, #menu .sw.new .bk { animation:none; } }',
    '#menu .sw .cap { flex:1; display:flex; flex-direction:column; gap:3px; padding:12px 14px 14px; background:rgba(9,13,22,.8); }',
    '#menu .sw .nm { font-weight:700; font-size:1.02rem; line-height:1.25; color:var(--hi); } #menu .sw .by { font-size:.84rem; line-height:1.4; color:var(--mut); overflow-wrap:break-word; }',
    '#menu .sw .meta { width:auto; margin-top:auto; padding-top:8px; display:grid; gap:5px; font-size:.84rem; color:var(--hi); } #menu .sw .prow { display:flex; flex-wrap:wrap; justify-content:space-between; gap:2px 8px; }',
    '#menu .sw .bar { display:block; height:5px; border-radius:3px; background:var(--line); overflow:hidden; } #menu .sw .bar i { display:block; height:100%; background:var(--acc); }',
    // the page beside each row takes the colours of the picture next to it (wide screens)
    '#menu .gl { display:none; }',
    '@media (min-width:1180px) { #menu .gl { display:block; position:absolute; top:-70px; bottom:-90px; width:calc((100vw - 1000px) / 2 + 30px); background:center/100% 100% no-repeat; opacity:.62; pointer-events:none; } #menu .gl.l { right:calc(100% - 30px); } #menu .gl.r { left:calc(100% - 30px); transform:scaleX(-1); } }',
    '@media (max-width:760px) { #menu .aos { grid-template-columns:minmax(0,1fr); } #menu .ar { grid-column:auto; } }',
    '@media (max-width:640px) { #menu .aos { row-gap:22px; } #menu .pw { grid-template-columns:repeat(2,minmax(0,1fr)); } #menu .pw > li:last-child:nth-child(odd) { grid-column:1 / -1; } #menu .pw > li:last-child:nth-child(odd) .sw { --R:1.7; } #menu .sw .cap { padding:10px 12px 12px; } }'
  ].join('\n');
  document.head.appendChild(st);

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function on(m) { return !!m && (FOR === 'all' || !!m.dev); }
  function bg(id, k) { return PH[id] ? ' style="background-image:url(' + PH[id][k] + ')"' : ''; }
  function first(ids) { return ids.filter(function (id) { return PH[id]; })[0]; }
  // the picture itself, already opened: the same one is moved into each new drawing of the menu, so a redraw never blinks
  function place(root) { [].forEach.call(root.querySelectorAll('[data-sw]'), function (b) { var id = b.getAttribute('data-sw'), h = b.querySelector('.ph'); if (PH[id]) b.smmaWhole = { u: PH[id].w, r: PH[id].r }; if (PH[id] && h.firstChild !== PH[id].im) { h.textContent = ''; h.appendChild(PH[id].im); } }); }

  // o: go(id) = the game's address, name(x), meta(x), comment(x)
  function html(list, o) {
    var lv = (list[0] || {}).level, left = list.slice(), A = (AREAS[lv] || []).map(function (a) {
      return { h: a[0], w: a[1].map(function (id) { var i = left.map(function (x) { return x.id; }).indexOf(id); return i < 0 ? null : left.splice(i, 1)[0]; }).filter(Boolean) }; }).filter(function (a) { return a.w.length; });
    if (left.length) A.push({ h: 'More', w: left });
    ask(lv);
    return '<div class="aos" style="--R:' + (lv === 'gcse' ? 1.5 : 1.2) + '">' + A.map(function (a, i) {
      var mate = A[i % 2 ? i - 1 : i + 1], n = a.w.length, w = mate ? Math.round(20 * n / (n + mate.w.length)) : 20, side = i % 2 ? 'r' : 'l', near = a.w.map(function (x) { return x.id; }); if (i % 2) near.reverse();
      return '<section class="ar" style="--w:' + w + ';--c:' + Math.min(n, 4) + '"><h4>' + esc(a.h) + '</h4><i class="gl ' + side + '" aria-hidden="true" data-gl="' + esc(near.join(' ')) + '"' + bg(first(near), 'g') + '></i><ul class="pw">' + a.w.map(function (x) {
        return '<li><button type="button" class="rc sw' + (PH[x.id] ? ' has' : '') + '" data-sw="' + esc(x.id) + '" data-go="' + esc(o.go(x.id)) + '"><span class="bk"' + bg(x.id, 'b') + '></span><span class="ph" aria-hidden="true"></span>' +
          '<span class="cap"><span class="nm">' + esc(o.name(x)) + '</span>' + (x.work ? '<span class="by">' + esc(x.work).replace(/\b(No\.|Op\.|movement|Volume|Parts|Episode) (?=[\dIVX])/g, '$1\u00a0') + '</span>' : '') + '<span class="meta">' + o.meta(x) + '</span></span></button>' + o.comment(x) + '</li>'; }).join('') + '</ul></section>'; }).join('') + '</div>';
  }

  /* ---------- the pictures ---------- */
  // Every blur is made once, here, as a small ready-made image. Nothing is blurred live, so the page scrolls smoothly on any device.
  function sheet(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; c.x = c.getContext('2d'); c.x.imageSmoothingQuality = 'high'; return c; }
  function soften(im) {   // down to a few dots of colour, a little richer, then up again in steps
    var b = sheet(112, 96), c, n; b.x.drawImage(im, 0, 0, 112, 96); [4, 2, 1].forEach(function (k) { c = sheet(7 * k, 6 * k); c.x.drawImage(b, 0, 0, 7 * k, 6 * k); b = c; });
    var d = b.x.getImageData(0, 0, 7, 6), p = d.data; for (var i = 0; i < p.length; i += 4) { var g = p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11; for (var k = 0; k < 3; k++) p[i + k] = g + (p[i + k] - g) * 1.4; }
    b.x.putImageData(d, 0, 0);
    [2, 4, 8, 16, 32, 64].forEach(function (k) {   // each step up is laid over itself a little to each side, so no edges or streaks are left
      c = sheet(7 * k, 6 * k); n = k < 64 ? k / 3 : 0; c.x.drawImage(b, 0, 0, 7 * k, 6 * k);
      if (n) [[n, 0, .5], [-n, 0, .33], [0, n, .25], [0, -n, .2]].forEach(function (o) { c.x.globalAlpha = o[2]; c.x.drawImage(b, o[0], o[1], 7 * k, 6 * k); }); c.x.globalAlpha = 1; b = c; });
    return b;
  }
  function fade(s) {   // the colours beside a row: strong at the screen's edge, gone before the cards, soft above and below
    var c = sheet(160, 200), x = c.x, g; x.drawImage(s, s.width * .28, 0, s.width * .44, s.height, 0, 0, 160, 200); x.globalCompositeOperation = 'destination-in';
    g = x.createLinearGradient(0, 0, 160, 0); g.addColorStop(0, '#000'); g.addColorStop(.45, '#000'); g.addColorStop(.72, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'transparent'); x.fillStyle = g; x.fillRect(0, 0, 160, 200);
    g = x.createLinearGradient(0, 0, 0, 200); g.addColorStop(0, 'transparent'); g.addColorStop(.12, 'rgba(0,0,0,.35)'); g.addColorStop(.26, '#000'); g.addColorStop(.74, '#000'); g.addColorStop(.88, 'rgba(0,0,0,.35)'); g.addColorStop(1, 'transparent'); x.fillStyle = g; x.fillRect(0, 0, 160, 200); return c;
  }
  function file(c, type) { return new Promise(function (ok, no) { c.toBlob(function (b) { if (b) ok(b); else no(new Error('No picture')); }, type, .92); }); }
  // each finished picture is opened, ready to draw, before it is shown; what is opened is held, so the browser never lets go of it
  function open_(f) { var u = f.map(function (b) { return URL.createObjectURL(b); }), im = u.map(function (q) { var i = new Image(); i.alt = ''; i.draggable = false; i.decoding = 'sync'; i.src = q; return i; });
    return Promise.all(im.map(function (i) { return i.decode ? i.decode() : new Promise(function (ok, no) { i.onload = ok; i.onerror = no; }); })).then(function () { return { u: u[0], b: u[1], g: u[2], w: u[3], r: im[3].naturalWidth / im[3].naturalHeight, im: im[0], hold: im, f: f }; }); }
  function make(id, data) {
    return fetch(data).then(function (r) { return r.blob(); }).then(function (b) {
      return new Promise(function (ok, no) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = no; im.src = URL.createObjectURL(b); });
    }).then(function (im) {
      function cut(t) {   // the part of the saved picture to use; a new picture of another size is used whole
        var all = !t || t[0] !== im.naturalWidth || t[1] !== im.naturalHeight, x = all ? 0 : t[2], y = all ? 0 : t[3], w = all ? im.naturalWidth : t[4] - t[2], h = all ? im.naturalHeight : t[5] - t[3], k = Math.min(1, 1200 / Math.max(w, h));
        var c = sheet(Math.round(w * k), Math.round(h * k)); c.x.drawImage(im, x, y, w, h, 0, 0, c.width, c.height); return c; }
      var c = cut(TRIM[id]), o = cut(WHOLE[id]), s = soften(c); URL.revokeObjectURL(im.src);
      return Promise.all([file(c, 'image/jpeg'), file(s, 'image/jpeg'), file(fade(s), 'image/png'), file(o, 'image/jpeg')]);
    }).then(open_);
  }
  // several at once, all shown at the same moment; one that will not open leaves its plain panel and never holds up the rest
  function all(ids, f) { var ready = {}; return Promise.all(ids.map(function (id) { return Promise.resolve().then(function () { return f(id); }).then(function (x) { ready[id] = x; }).catch(function () {}); })).then(function () { return ready; }); }
  function reveal(ready) {
    var ids = Object.keys(ready); ids.forEach(function (id) { PH[id] = ready[id]; }); ids.forEach(show);
    ids.forEach(function (id) { (WAIT[id] || []).splice(0).forEach(function (f) { try { f(); } catch (e) {} }); });
  }
  function show(id) {
    [].forEach.call(document.querySelectorAll('#menu [data-sw="' + id + '"]'), function (b) {
      if (!b.classList.contains('has')) { b.classList.add('new'); setTimeout(function () { b.classList.remove('new'); }, 400); }
      b.classList.add('has'); b.querySelector('.bk').style.backgroundImage = 'url(' + PH[id].b + ')'; place(b.parentNode); });
    [].forEach.call(document.querySelectorAll('#menu [data-gl~="' + id + '"]'), function (g) { g.style.backgroundImage = 'url(' + PH[first(g.getAttribute('data-gl').split(' '))].g + ')'; });
  }

  // On this device: the finished pictures, with the version they came from and how they were trimmed. A new version or a new trim makes them afresh.
  var CUT = JSON.stringify([TRIM, WHOLE]).split('').reduce(function (h, c) { return (h * 31 + c.charCodeAt(0)) >>> 0; }, 1), KEPT = {};
  function kept(lv) {
    if (!window.caches) return Promise.resolve();
    return caches.open(BOX).then(function (c) { return c.match('pics-' + lv).then(function (r) { return r ? r.json() : null; }).then(function (d) {
      if (!d || d.cut !== CUT) return null;
      return all(d.ids, function (id) { return Promise.all(['u', 'b', 'g', 'w'].map(function (k) { return c.match('pic-' + id + '-' + k).then(function (r) { return r.blob(); }); })).then(open_); }).then(function (ready) {
        if (d.ids.every(function (id) { return ready[id]; })) V[lv] = d.v;   // any missing: fetched again
        reveal(ready); }); }); })
      .then(function () { if (!V[lv]) return caches.has(OLD).then(function (y) { return y ? caches.open(OLD).then(function (c) { return c.match('pics-' + lv); }).then(function (r) { return r ? r.json() : null; }).then(function (d) { return d && d.pics ? take(lv, d) : null; }) : null; }); })   // the copy an earlier version kept
      .catch(function () {});
  }
  function keep(lv, v, ready) {
    var ids = Object.keys(ready); if (!window.caches || !ids.length) return;
    caches.open(BOX).then(function (c) { return c.delete('pics-' + lv).then(function () { return Promise.all(ids.map(function (id) { return Promise.all(['u', 'b', 'g', 'w'].map(function (k, i) { return c.put('pic-' + id + '-' + k, new Response(ready[id].f[i])); })); })); })
      .then(function () { return c.put('pics-' + lv, new Response(JSON.stringify({ v: v, cut: CUT, ids: ids }), { headers: { 'Content-Type': 'application/json' } })); }); }).catch(function () {});
  }
  function take(lv, d) {
    var ids = Object.keys(d.pics);
    return all(ids, function (id) { return make(id, d.pics[id]); }).then(function (ready) {
      reveal(ready); if (!ids.every(function (id) { return ready[id]; })) throw new Error('A picture did not open');
      V[lv] = d.v; keep(lv, d.v, ready); });
  }
  function ask(lv) {
    if (!AREAS[lv] || asked[lv] || !window.SMMA_API) return; asked[lv] = 1;
    (KEPT[lv] || Promise.resolve()).then(function () { return SMMA_API.call('getSetWorkPhotos', lv, V[lv] || ''); })
      .then(function (d) { if (d && !d.same && d.pics) return take(lv, d); })
      .then(function () { tries[lv] = 0; }, function () { var n = tries[lv] = (tries[lv] || 0) + 1; setTimeout(function () { asked[lv] = 0; ask(lv); }, Math.min(300000, 2000 * Math.pow(2, n - 1))); });   // 2, 4, 8 seconds and so on, up to 5 minutes
  }
  Object.keys(AREAS).forEach(function (lv) { KEPT[lv] = kept(lv); });

  /* ---------- the set work's own page ---------- */
  var GAME = [
    'html body.swp.swp { background:transparent !important; } html:has(body.swp) { background:var(--bg) !important; }',
    // tinted glass: the picture blurred under a dark layer, behind the top bar, the question bar and the title; the logo is left exactly as it is
    '.swp-gl { position:absolute; inset:0; z-index:-1; overflow:hidden; border-radius:inherit; pointer-events:none; } .swp-gl i { position:absolute; inset:0; background:center/cover no-repeat; } .swp-gl::after { content:""; position:absolute; inset:0; background:rgba(9,13,22,.7); } :is(.smma-bar, .fbar) > .swp-gl::after { background:rgba(9,13,22,.6); }',
    'html body.swp.swp :is(.smma-bar, .fbar) { isolation:isolate; background:#0b0f19 !important; border-color:rgba(255,255,255,.2) !important; } html body.swp.swp .smma-bar.smma-bar a, html body.swp.swp .fbar.fbar .fback { border-color:rgba(255,255,255,.42) !important; color:#fff !important; background:rgba(9,13,22,.3) !important; } html body.swp.swp .smma-bar.smma-bar a:hover, html body.swp.swp .fbar.fbar .fback:hover { border-color:#fff !important; }',
    'html body.swp.swp .fbar :is(.fwhere span, .fnum span) { color:#d3dae6 !important; }',
    '.swp-bk { position:fixed; inset:0; z-index:-1; overflow:hidden; pointer-events:none; transform:translateZ(0); } .swp-bk i { position:absolute; inset:0; background:center/cover no-repeat; }',
    '.swp-bk::after { content:""; position:absolute; inset:0; --w:color-mix(in srgb,var(--bg) 38%,transparent); background:linear-gradient(90deg,var(--w) calc(50% - 640px),var(--bg) calc(50% - 510px),var(--bg) calc(50% + 510px),var(--w) calc(50% + 640px)); }',
    '@media (max-width:1180px) { .swp-bk::after { background:linear-gradient(color-mix(in srgb,var(--bg) 66%,transparent),var(--bg) 85%); } }',
    'body.swp header.hero { position:relative; isolation:isolate; overflow:hidden; flex-wrap:nowrap; align-items:center; gap:20px; min-height:176px; padding:0 20px 0 0 !important; border-radius:16px; background:#141b2b; color:#fff; box-shadow:inset 0 0 0 1px rgba(255,255,255,.14); }',
    'body.swp header.hero .swp-ph { flex:none; align-self:center; height:auto; width:auto; max-height:176px; max-width:min(38%,300px); }',
    'body.swp header.hero h1 { flex:1; min-width:0; color:#fff !important; } body.swp header.hero h1 small { color:#d3dae6 !important; }',
    'body.swp header.hero .stat { background:rgba(9,13,22,.55) !important; border-color:rgba(255,255,255,.28) !important; } body.swp header.hero .stat b { color:#fff !important; } body.swp header.hero .stat span { color:#d3dae6 !important; }',
    'body.swp .who:not(:empty) { justify-self:start; max-width:100%; overflow-wrap:anywhere; background:var(--surface); border:1px solid var(--line); border-radius:10px; padding:8px 14px; }',
    '@media (max-width:860px) { body.swp header.hero { flex-wrap:wrap; gap:0 14px; min-height:0; padding:0 0 14px !important; } body.swp header.hero .swp-ph { max-height:150px; max-width:42%; } body.swp header.hero h1 { font-size:clamp(20px,5.4vw,28px) !important; padding:10px 14px 0 0; } body.swp header.hero h1 small { font-size:14px; line-height:1.3; } body.swp header.hero .stats { width:100%; padding:14px 14px 0; } }'
  ].join('\n');
  function levelOf(id) { return Object.keys(AREAS).filter(function (lv) { return AREAS[lv].some(function (x) { return x[1].indexOf(id) >= 0; }); })[0]; }
  function dress(f) {
    var d, w, id, lv, L = window.SMMA_MENU && window.SMMA_MENU.last;
    try { w = f.contentWindow; d = w.document; if (!/\/game\.html$/.test(w.location.pathname)) return; id = new URLSearchParams(w.location.search).get('g'); } catch (e) { return; }
    lv = levelOf(id); if (!lv || !(FOR === 'all' || on(L && L[0]))) return;
    if (!PH[id]) { (WAIT[id] = WAIT[id] || []).push(function () { dress(f); }); ask(lv); return; }
    var h = d.querySelector('header.hero'); if (!h || !d.body || d.querySelector('.swp-bk')) return;
    var s = d.createElement('style'), b = d.createElement('div'), i = d.createElement('i'), p = d.createElement('img'), u = 'url(' + PH[id].b + ')';
    s.textContent = GAME; (d.head || d.documentElement).appendChild(s);
    b.className = 'swp-bk'; b.setAttribute('aria-hidden', 'true'); i.style.backgroundImage = u; b.appendChild(i); d.body.insertBefore(b, d.body.firstChild);
    [h, d.querySelector('.smma-bar'), d.getElementById('fbar')].forEach(function (x) { if (!x) return; var g = d.createElement('span'), t = d.createElement('i'); g.className = 'swp-gl'; g.setAttribute('aria-hidden', 'true'); t.style.backgroundImage = u; g.appendChild(t); x.insertBefore(g, x.firstChild); });
    p.className = 'swp-ph'; p.alt = ''; p.src = PH[id].w; p.setAttribute('data-r', PH[id].r); h.insertBefore(p, h.children[1]);
    d.body.classList.add('swp');
  }
  ['pageA', 'pageB'].forEach(function (n) { var f = document.getElementById(n); if (f) f.addEventListener('load', function () { dress(f); }); });
  window.addEventListener('message', function (e) {   // as soon as the page says it is drawn, before it comes into view
    if (e.origin !== location.origin || !e.data || e.data.type !== 'smma-portal-ready') return;
    ['pageA', 'pageB'].forEach(function (n) { var f = document.getElementById(n); if (f && f.contentWindow === e.source) dress(f); });
  });

  /* ---------- in place of the plain cards, before the page is seen ---------- */
  function lay(m) {
    var s = on(m) && document.querySelector('#menu [data-grp="Set works"]'); if (!s || s.querySelector('.aos')) return;
    var was = {}, list = [];
    [].forEach.call(s.querySelectorAll('.cards > li'), function (li) {
      var b = li.querySelector('.rc'), id = b && (/[?&]g=([^&]+)/.exec(b.getAttribute('data-go')) || [])[1], x = (m.games || []).filter(function (y) { return y.id === id; })[0]; if (!x) return;
      was[id] = { li: li, b: b }; list.push(x); });
    if (!list.length || list.length !== s.querySelectorAll('.cards > li').length) return;   // anything unexpected: the plain cards stay
    var other = list.filter(function (x) { return levelOf(x.id) !== x.level; }), skills = document.querySelector('#menu [data-grp="Exam skills"]'), ul = skills && skills.querySelector('.cards');
    if (ul && other.length && other.length < list.length) {   // not a set work (the GCSE Exam Trainer): a plain card, first among the exam skills, as at A level
      other.slice().reverse().forEach(function (x) { ul.insertBefore(was[x.id].li, ul.firstChild); });
      skills.style.setProperty('--n', Math.min(4, ul.children.length)); list = list.filter(function (x) { return other.indexOf(x) < 0; });
    }
    var d = document.createElement('div');
    d.innerHTML = html(list, { go: function (id) { return was[id].b.getAttribute('data-go'); }, name: function (x) { return was[x.id].b.querySelector('.nm').textContent; },
      meta: function (x) { var t = was[x.id].b.querySelector('.meta'); return t ? t.innerHTML : ''; }, comment: function () { return ''; } });
    list.forEach(function (x) { var to = d.querySelector('[data-sw="' + x.id + '"]').parentNode, o = was[x.id]; o.b.remove(); while (o.li.firstChild) to.appendChild(o.li.firstChild); });   // his comments move across as they are
    [].forEach.call(s.querySelectorAll('.cards, .more'), function (o) { o.remove(); });
    place(d); s.appendChild(d.firstChild);
    if (m.staff && !m.mirror) Object.keys(AREAS).forEach(ask);   // staff switch between GCSE and A level: both are fetched
  }
  function start() {
    var X = window.SMMA_EXTRA; if (!X || !X.mount || !window.SMMA_MENU) return;
    var mount = X.mount; X.mount = function (m) { try { lay(m); } catch (e) {} return mount.apply(X, arguments); };
    var L = window.SMMA_MENU.last; if (L && on(L[0])) lay(L[0]);
    Promise.all([KEPT.alevel, KEPT.gcse]).then(function () { document.documentElement.classList.remove('picwait'); });
  }
  if (document.readyState === 'loading' && !(window.SMMA_EXTRA && window.SMMA_MENU)) document.addEventListener('DOMContentLoaded', start); else start();
})();
