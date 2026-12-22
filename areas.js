/* Set works by area of study, with pictures (22 Dec 2026, Ngoni). menu.js draws the "Set works" group as before; this file then lays the same
   cards out by area of study. Each keeps its name, composer and work, number of questions, progress and comment, and stands on its own picture:
   the whole picture shows, its outer edge is drawn outwards to fill the sides, and the page beside each row takes its colours.
   The pictures come from the server after sign-in (getSetWorkPhotos, SetWorkPics.gs) and a copy is kept on this device; none are on GitHub.
   A set work's own page (game.html, opened inside the app) takes the same picture: sharp in its title banner, blurred down both sides.
   Opened to every GCSE and A level pupil on 22 Dec 2026. To close it: FOR = 'owner' here (his account only) and SWP.open = false on the server. */
(function () {
  'use strict';
  if (window.SMMA_AREAS) return; window.SMMA_AREAS = 1;
  var FOR = 'all', BOX = 'smma-pics-v1', PH = {}, V = {}, asked = {}, WAIT = {};
  var AREAS = {
    alevel: [['Vocal Music', ['festeburg', 'wenlock']], ['Instrumental Music', ['claraschumann', 'berlioz']], ['Music for Film', ['batman', 'psycho']],
      ['Popular Music and Jazz', ['pine', 'houndsoflove', 'revolver']], ['Fusions', ['estampes', 'breathing']], ['New Directions', ['petals', 'riteofspring']]],
    gcse: [['Instrumental Music 1700\u20131820', ['brandenburg', 'pathetique']], ['Vocal Music', ['purcell', 'killerqueen']],
      ['Music for Stage and Screen', ['defyinggravity', 'starwars']], ['Fusions', ['release', 'samba']]] };

  // How his saved pictures are trimmed (screenshot edges and buttons off, the subject centred): [width, height of the saved picture, left, top, right, bottom].
  // A new picture of another size is shown whole.
  var TRIM = {"festeburg":[510,688,4,0,506,640],"wenlock":[516,644,3,3,513,640],"claraschumann":[740,956,110,34,736,690],"berlioz":[508,678,3,20,505,600],"psycho":[1200,1186,10,4,1184,1168],"batman":[1104,1106,0,0,1100,1100],"pine":[496,536,3,3,493,533],"houndsoflove":[496,542,3,3,493,525],"estampes":[496,634,3,3,493,620],"breathing":[506,740,3,95,503,600],"petals":[500,732,204,165,494,600],"riteofspring":[518,524,3,3,515,521],"brandenburg":[514,354,6,4,508,336],"pathetique":[514,524,3,3,511,520],"purcell":[510,530,6,6,502,508],"killerqueen":[522,342,6,4,514,322],"defyinggravity":[1106,630,4,2,1100,626],"starwars":[508,282,3,3,505,279],"release":[1380,812,180,0,1230,812],"samba":[516,536,3,3,513,532],"revolver":[514,506,100,30,514,440]};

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
    '#menu .sw { --hi:#fff; --tx:#e2e8f0; --mut:#d3dae6; --line:rgba(255,255,255,.28); --acc:#e3c04b; --ok:#4ade80; --mid:#fbbf24; --low:#fda4af; --R:1.2; position:relative; isolation:isolate; overflow:hidden; flex:1; width:100%; height:auto; min-height:0; display:flex; flex-direction:column; align-items:stretch; gap:0; text-align:left; padding:0; border:0; border-radius:14px; background:#141b2b; color:var(--tx); cursor:pointer; }',
    '#menu .sw::after { content:""; position:absolute; inset:0; border-radius:inherit; box-shadow:inset 0 0 0 1px rgba(255,255,255,.14); pointer-events:none; } #menu .sw:hover::after, #menu .sw.busy::after { box-shadow:inset 0 0 0 2px var(--acc); }',
    '#menu .sw .bk { position:absolute; inset:-12%; z-index:-1; background:center/cover no-repeat; filter:blur(22px) saturate(1.25); }',
    '#menu .sw .ph { position:relative; display:flex; align-items:center; justify-content:center; aspect-ratio:var(--R); overflow:hidden; padding:12px; text-align:center; font-weight:700; font-size:1.35rem; line-height:1.2; color:var(--acc); }',
    '#menu .sw .ph i { position:absolute; inset:-14px; background:center/100% 100% no-repeat; filter:blur(9px); }',
    // --r is the picture's own shape: where it leaves room at the sides (or above and below), its edge melts into the blurred colours
    '#menu .sw .ph img { --pw:calc(100% * min(1, var(--r) / var(--R))); --hh:calc(100% * min(1, var(--R) / var(--r))); --fx:min(9%, (100% - var(--pw)) * .8); --fy:min(9%, (100% - var(--hh)) * .8); position:absolute; inset:0; width:100%; height:100%; object-fit:contain;' +
      ' -webkit-mask:linear-gradient(90deg,transparent calc(50% - var(--pw) / 2),#000 calc(50% - var(--pw) / 2 + var(--fx)),#000 calc(50% + var(--pw) / 2 - var(--fx)),transparent calc(50% + var(--pw) / 2)),linear-gradient(transparent calc(50% - var(--hh) / 2),#000 calc(50% - var(--hh) / 2 + var(--fy)),#000 calc(50% + var(--hh) / 2 - var(--fy)),transparent calc(50% + var(--hh) / 2)); -webkit-mask-composite:source-in;' +
      ' mask:linear-gradient(90deg,transparent calc(50% - var(--pw) / 2),#000 calc(50% - var(--pw) / 2 + var(--fx)),#000 calc(50% + var(--pw) / 2 - var(--fx)),transparent calc(50% + var(--pw) / 2)),linear-gradient(transparent calc(50% - var(--hh) / 2),#000 calc(50% - var(--hh) / 2 + var(--fy)),#000 calc(50% + var(--hh) / 2 - var(--fy)),transparent calc(50% + var(--hh) / 2)); mask-composite:intersect; }',
    '#menu .sw.has .ph { font-size:0; padding:0; }',
    '#menu .sw .cap { flex:1; display:flex; flex-direction:column; gap:3px; padding:12px 14px 14px; background:rgba(9,13,22,.8); }',
    '#menu .sw .nm { font-weight:700; font-size:1.02rem; line-height:1.25; color:var(--hi); } #menu .sw .by { font-size:.84rem; line-height:1.4; color:var(--mut); overflow-wrap:break-word; }',
    '#menu .sw .meta { width:auto; margin-top:auto; padding-top:8px; display:grid; gap:5px; font-size:.84rem; color:var(--hi); } #menu .sw .prow { display:flex; flex-wrap:wrap; justify-content:space-between; gap:2px 8px; }',
    '#menu .sw .bar { display:block; height:5px; border-radius:3px; background:var(--line); overflow:hidden; } #menu .sw .bar i { display:block; height:100%; background:var(--acc); }',
    // the page beside each row takes the colours of the picture next to it (wide screens)
    '#menu .gl { display:none; }',
    '@media (min-width:1180px) { #menu .gl { display:block; position:absolute; top:-70px; bottom:-90px; width:calc((100vw - 1000px) / 2 + 30px); overflow:hidden; opacity:.6; pointer-events:none; --y:linear-gradient(transparent,#000 24%,#000 76%,transparent); } html.light #menu .gl { opacity:.55; }' +
      ' #menu .gl::before { content:""; position:absolute; inset:-60px; background:inherit; background-size:cover; filter:blur(30px) saturate(1.3); } #menu .gl { background-size:0 0; background-repeat:no-repeat; background-position:center; }' +
      ' #menu .gl.l { right:calc(100% - 30px); -webkit-mask:linear-gradient(90deg,#000 45%,transparent),var(--y); -webkit-mask-composite:source-in; mask:linear-gradient(90deg,#000 45%,transparent),var(--y); mask-composite:intersect; }' +
      ' #menu .gl.r { left:calc(100% - 30px); -webkit-mask:linear-gradient(270deg,#000 45%,transparent),var(--y); -webkit-mask-composite:source-in; mask:linear-gradient(270deg,#000 45%,transparent),var(--y); mask-composite:intersect; } }',
    '@media (max-width:760px) { #menu .aos { grid-template-columns:minmax(0,1fr); } #menu .ar { grid-column:auto; } }',
    '@media (max-width:640px) { #menu .aos { row-gap:22px; } #menu .pw { grid-template-columns:repeat(2,minmax(0,1fr)); } #menu .pw > li:last-child:nth-child(odd) { grid-column:1 / -1; } #menu .pw > li:last-child:nth-child(odd) .sw { --R:2; } #menu .pw > li:last-child:nth-child(odd) .sw:not(.has) { --R:3.4; } #menu .sw .cap { padding:10px 12px 12px; } }',
    '@media (prefers-reduced-motion:no-preference) { #menu .sw .fresh { animation:swin .35s ease-out; } @keyframes swin { from { opacity:0; } } }'
  ].join('\n');
  document.head.appendChild(st);

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function on(m) { return !!m && (FOR === 'all' || !!m.dev); }
  function bg(id) { return PH[id] ? ' style="background-image:url(' + PH[id].u + ')"' : ''; }
  function first(ids) { return ids.filter(function (id) { return PH[id]; })[0]; }
  function pic(id, fresh) { return PH[id] ? '<i style="background-image:url(' + PH[id].e + ')"></i><img class="' + (fresh ? 'fresh' : '') + '" alt="" src="' + PH[id].u + '" style="--r:' + PH[id].r + '">' : ''; }

  // o: go(id) = the game's address, name(x), meta(x), comment(x)
  function html(list, o) {
    var lv = (list[0] || {}).level, left = list.slice(), A = (AREAS[lv] || []).map(function (a) {
      return { h: a[0], w: a[1].map(function (id) { var i = left.map(function (x) { return x.id; }).indexOf(id); return i < 0 ? null : left.splice(i, 1)[0]; }).filter(Boolean) }; }).filter(function (a) { return a.w.length; });
    if (left.length) A.push({ h: 'More set works', w: left });
    ask(lv);
    return '<div class="aos">' + A.map(function (a, i) {
      var mate = A[i % 2 ? i - 1 : i + 1], n = a.w.length, w = mate ? Math.round(20 * n / (n + mate.w.length)) : 20, side = i % 2 ? 'r' : 'l', near = a.w.map(function (x) { return x.id; }); if (i % 2) near.reverse();
      return '<section class="ar" style="--w:' + w + ';--c:' + Math.min(n, 4) + '"><h4>' + esc(a.h) + '</h4><i class="gl ' + side + '" aria-hidden="true" data-gl="' + esc(near.join(' ')) + '"' + bg(first(near)) + '></i><ul class="pw">' + a.w.map(function (x) {
        return '<li><button type="button" class="rc sw' + (PH[x.id] ? ' has' : '') + '" data-sw="' + esc(x.id) + '" data-go="' + esc(o.go(x.id)) + '"><span class="bk"' + bg(x.id) + '></span><span class="ph" aria-hidden="true" data-t="' + esc(o.name(x)) + '">' + (pic(x.id) || esc(o.name(x))) + '</span>' +
          '<span class="cap"><span class="nm">' + esc(o.name(x)) + '</span>' + (x.work ? '<span class="by">' + esc(x.work).replace(/\b(No\.|Op\.|movement|Volume|Parts|Episode) (?=[\dIVX])/g, '$1\u00a0') + '</span>' : '') + '<span class="meta">' + o.meta(x) + '</span></span></button>' + o.comment(x) + '</li>'; }).join('') + '</ul></section>'; }).join('') + '</div>';
  }

  /* ---------- the pictures ---------- */
  // What fills the room beside a picture: only its outer edge, drawn outwards, so no second figure shows in the blur
  function edges(im) {
    var c = document.createElement('canvas'), x = c.getContext('2d'), W = c.width = 120, H = c.height = 100, w = im.naturalWidth, h = im.naturalHeight, k = Math.min(W / w, H / h), a = (W - w * k) / 2, b = (H - h * k) / 2, s = Math.max(1, Math.round(w * .03)), t = Math.max(1, Math.round(h * .03));
    x.drawImage(im, a, b, w * k, h * k);
    if (a > .5) { x.drawImage(im, 0, 0, s, h, 0, 0, a + 1, H); x.drawImage(im, w - s, 0, s, h, W - a - 1, 0, a + 1, H); }
    if (b > .5) { x.drawImage(im, 0, 0, w, t, 0, 0, W, b + 1); x.drawImage(im, 0, h - t, w, t, 0, H - b - 1, W, b + 1); }
    try { return c.toDataURL('image/jpeg', .85); } catch (e) { return im.src; }
  }
  function take(pics) {
    return Promise.all(Object.keys(pics || {}).map(function (id) {
      return fetch(pics[id]).then(function (r) { return r.blob(); }).then(function (b) {
        return new Promise(function (ok) {
          var u = URL.createObjectURL(b), im = new Image();
          function done() { PH[id] = { u: u, r: (im.naturalWidth / im.naturalHeight).toFixed(3), e: edges(im) }; show(id); (WAIT[id] || []).splice(0).forEach(function (f) { f(); }); ok(); }
          im.onerror = function () { ok(); };
          im.onload = function () {
            var t = TRIM[id]; if (!t || t[0] !== im.naturalWidth || t[1] !== im.naturalHeight) return done();
            var c = document.createElement('canvas'), w = t[4] - t[2], h = t[5] - t[3], k = Math.min(1, 720 / Math.max(w, h)); c.width = Math.round(w * k); c.height = Math.round(h * k);
            var x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, t[2], t[3], w, h, 0, 0, c.width, c.height);
            c.toBlob(function (n) { if (!n) return done(); URL.revokeObjectURL(u); u = URL.createObjectURL(n); im.onload = done; im.src = u; }, 'image/jpeg', .9);
          };
          im.src = u; }); }).catch(function () {}); }));
  }
  function show(id) {
    [].forEach.call(document.querySelectorAll('#menu [data-sw="' + id + '"]'), function (b) {
      b.classList.add('has'); b.querySelector('.bk').style.backgroundImage = 'url(' + PH[id].u + ')'; b.querySelector('.ph').innerHTML = pic(id, true); });
    [].forEach.call(document.querySelectorAll('#menu [data-gl~="' + id + '"]'), function (g) { g.style.backgroundImage = 'url(' + PH[first(g.getAttribute('data-gl').split(' '))].u + ')'; });
  }
  function kept(lv) { return window.caches ? caches.open(BOX).then(function (c) { return c.match('pics-' + lv); }).then(function (r) { return r ? r.json() : null; }).catch(function () { return null; }) : Promise.resolve(null); }
  function keep(lv, d) { if (window.caches) caches.open(BOX).then(function (c) { return c.put('pics-' + lv, new Response(JSON.stringify(d), { headers: { 'Content-Type': 'application/json' } })); }).catch(function () {}); }
  function ask(lv) {
    if (asked[lv] || !window.SMMA_API) return; asked[lv] = 1;
    kept(lv).then(function (d) { if (d && d.v) { V[lv] = d.v; return take(d.pics); } })
      .then(function () { return SMMA_API.call('getSetWorkPhotos', lv, V[lv] || ''); })
      .then(function (d) { if (!d || d.same || !d.pics) return; V[lv] = d.v; keep(lv, d); return take(d.pics); })
      .catch(function () { setTimeout(function () { asked[lv] = 0; }, 60000); });   // the names stand in the pictures' place meanwhile
  }

  /* ---------- the set work's own page ---------- */
  var GAME = [
    'html body.swp.swp { background:transparent !important; } html:has(body.swp) { background:var(--bg) !important; }',
    // tinted glass: the picture blurred under a dark layer, behind the top bar, the question bar and the title; the logo is left exactly as it is
    '.swp-gl { position:absolute; inset:0; z-index:-1; overflow:hidden; border-radius:inherit; pointer-events:none; } .swp-gl i { position:absolute; inset:-30px; background:center/cover no-repeat; filter:blur(24px) saturate(1.35); } .swp-gl::after { content:""; position:absolute; inset:0; background:rgba(9,13,22,.7); } :is(.smma-bar, .fbar) > .swp-gl::after { background:rgba(9,13,22,.6); }',
    'html body.swp.swp :is(.smma-bar, .fbar) { isolation:isolate; background:#0b0f19 !important; border-color:rgba(255,255,255,.2) !important; } html body.swp.swp .smma-bar.smma-bar a, html body.swp.swp .fbar.fbar .fback { border-color:rgba(255,255,255,.42) !important; color:#fff !important; background:rgba(9,13,22,.3) !important; } html body.swp.swp .smma-bar.smma-bar a:hover, html body.swp.swp .fbar.fbar .fback:hover { border-color:#fff !important; }',
    'html body.swp.swp .fbar :is(.fwhere span, .fnum span) { color:#d3dae6 !important; }',
    '.swp-bk { position:fixed; inset:0; z-index:-1; overflow:hidden; pointer-events:none; opacity:.62; -webkit-mask:linear-gradient(90deg,#000 calc(50% - 640px),transparent calc(50% - 500px),transparent calc(50% + 500px),#000 calc(50% + 640px)); mask:linear-gradient(90deg,#000 calc(50% - 640px),transparent calc(50% - 500px),transparent calc(50% + 500px),#000 calc(50% + 640px)); }',
    '.swp-bk i { position:absolute; inset:-80px; background:center/cover no-repeat; filter:blur(38px) saturate(1.3); }',
    '@media (max-width:1180px) { .swp-bk { opacity:.34; -webkit-mask:linear-gradient(#000,transparent 85%); mask:linear-gradient(#000,transparent 85%); } }',
    'body.swp header.hero { position:relative; isolation:isolate; overflow:hidden; flex-wrap:nowrap; align-items:center; gap:20px; min-height:176px; padding:0 20px 0 0 !important; border-radius:16px; background:#141b2b; color:#fff; box-shadow:inset 0 0 0 1px rgba(255,255,255,.14); }',
    'body.swp header.hero .swp-ph { flex:none; align-self:stretch; height:176px; width:auto; max-width:38%; object-fit:cover; -webkit-mask:linear-gradient(90deg,#000 72%,transparent); mask:linear-gradient(90deg,#000 72%,transparent); }',
    'body.swp header.hero h1 { flex:1; min-width:0; color:#fff !important; } body.swp header.hero h1 small { color:#d3dae6 !important; }',
    'body.swp header.hero .stat { background:rgba(9,13,22,.55) !important; border-color:rgba(255,255,255,.28) !important; } body.swp header.hero .stat b { color:#fff !important; } body.swp header.hero .stat span { color:#d3dae6 !important; }',
    'body.swp .who:not(:empty) { justify-self:start; max-width:100%; overflow-wrap:anywhere; background:var(--surface); border:1px solid var(--line); border-radius:10px; padding:8px 14px; }',
    '@media (max-width:860px) { body.swp header.hero { flex-wrap:wrap; gap:0 14px; min-height:0; padding:0 0 14px !important; } body.swp header.hero .swp-ph { height:124px; max-width:44%; } body.swp header.hero h1 { font-size:clamp(20px,5.4vw,28px) !important; padding:10px 14px 0 0; } body.swp header.hero h1 small { font-size:14px; line-height:1.3; } body.swp header.hero .stats { width:100%; padding:14px 14px 0; } }',
    '@media (prefers-reduced-motion:no-preference) { .swp-bk, .swp-gl, .swp-ph { animation:swpin .4s ease-out; } @keyframes swpin { from { opacity:0; } } }'
  ].join('\n');
  function levelOf(id) { return Object.keys(AREAS).filter(function (lv) { return AREAS[lv].some(function (x) { return x[1].indexOf(id) >= 0; }); })[0]; }
  function dress(f) {
    var d, w, id, lv, L = window.SMMA_MENU && window.SMMA_MENU.last;
    try { w = f.contentWindow; d = w.document; if (!/\/game\.html$/.test(w.location.pathname)) return; id = new URLSearchParams(w.location.search).get('g'); } catch (e) { return; }
    lv = levelOf(id); if (!lv || !(FOR === 'all' || on(L && L[0]))) return;
    if (!PH[id]) { (WAIT[id] = WAIT[id] || []).push(function () { dress(f); }); ask(lv); return; }
    var h = d.querySelector('header.hero'); if (!h || !d.body || d.querySelector('.swp-bk')) return;
    var s = d.createElement('style'), b = d.createElement('div'), i = d.createElement('i'), p = d.createElement('img'), u = 'url(' + PH[id].u + ')';
    s.textContent = GAME; (d.head || d.documentElement).appendChild(s);
    b.className = 'swp-bk'; b.setAttribute('aria-hidden', 'true'); i.style.backgroundImage = u; b.appendChild(i); d.body.insertBefore(b, d.body.firstChild);
    [h, d.querySelector('.smma-bar'), d.getElementById('fbar')].forEach(function (x) { if (!x) return; var g = d.createElement('span'), t = d.createElement('i'); g.className = 'swp-gl'; g.setAttribute('aria-hidden', 'true'); t.style.backgroundImage = u; g.appendChild(t); x.insertBefore(g, x.firstChild); });
    p.className = 'swp-ph'; p.alt = ''; p.src = PH[id].u; h.insertBefore(p, h.children[1]);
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
    var d = document.createElement('div');
    d.innerHTML = html(list, { go: function (id) { return was[id].b.getAttribute('data-go'); }, name: function (x) { return was[x.id].b.querySelector('.nm').textContent; },
      meta: function (x) { var t = was[x.id].b.querySelector('.meta'); return t ? t.innerHTML : ''; }, comment: function () { return ''; } });
    list.forEach(function (x) { var to = d.querySelector('[data-sw="' + x.id + '"]').parentNode, o = was[x.id]; o.b.remove(); while (o.li.firstChild) to.appendChild(o.li.firstChild); });   // his comments move across as they are
    [].forEach.call(s.querySelectorAll('.cards, .more'), function (o) { o.remove(); });
    s.appendChild(d.firstChild);
  }
  function start() {
    var X = window.SMMA_EXTRA; if (!X || !X.mount || !window.SMMA_MENU) return;
    var mount = X.mount; X.mount = function (m) { try { lay(m); } catch (e) {} return mount.apply(X, arguments); };
    var L = window.SMMA_MENU.last; if (L && on(L[0])) lay(L[0]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
