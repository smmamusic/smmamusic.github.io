/* SMMA Music – the app's home (20 Dec 2026, UI overhaul)
   One page for everyone, in the portal's look: what is due first, then every resource for the pupil's key stage,
   grouped by what it is for. Pupils see only their own key stage (getMenu already locks it); staff switch key stage.
   Reads only: getMenu(), getPuzzleMenu() and hmHome() – the same server functions the old menu and the portal home use.
   Nothing is saved from this screen; every game still opens its own page, which saves answers as before.
   SMMA_MENU.draw(menu, puzzles, live)  – live=false: a copy kept on this device (drawn without name, progress or to-do)
   SMMA_MENU.home(h)                    – the portal-home data (to do, tasks, grades, topics to revisit, notices) */
(function () {
  var X = window.SMMA_EXTRA, CUR = null;   // extras.js: leaderboards, comments, disputed answers; CUR = the menu being drawn
  var C = window.SMMA_CONFIG, BASE = C.execUrl, el = null, pick = '', H = null;
  var LOGO = 'https://www.smmacademy.org/images/logo.png';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function link(q) { return BASE + (q ? '?' + q : ''); }
  function g(id) { return link('g=' + encodeURIComponent(id)); }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (x) { return null; } }
  function yearOf(m) { return +((String((m && (m.year || m.cls)) || '').match(/\d+/) || [])[0] || 0); }
  function pc(x) { return Math.round((x || 0) * 100) + '%'; }
  function band(p) { return p >= 0.6875 ? ['ok', 'Strong'] : p >= 0.4875 ? ['mid', 'Growing'] : ['low', 'Focus']; }
  function fmtDate(iso) { if (!iso) return ''; var d = new Date(iso + 'T12:00:00'); return isNaN(d) ? '' : d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); }
  // 28 Dec 2026: the server's short titles, given their proper names
  var PROPER = { 'Rite of Spring': 'The Rite of Spring', 'Brandenburg': 'Brandenburg Concerto No. 5', 'Courtney Pine': 'Back in the Day' };
  function short(t) { t = String(t || '').replace(/ Listening Challenge$/, ''); return Object.prototype.hasOwnProperty.call(PROPER, t) ? PROPER[t] : t; }

  /* ---------- styles: added after index.html's own, so the old games-menu styles there no longer apply ---------- */
  // 25 Dec 2026 redesign. Five text sizes only (--t1 to --t5). Titles in Bodoni Moda, the engraved face of printed scores and concert
  // programmes; everything read or pressed in Hanken Grotesk. Solid gold is kept for one thing: the button of the next task.
  var CSS = [
    'html { --bg:#0b0f19; --panel:#111725; --line:rgba(160,180,215,.2); --tx:#d5dce7; --hi:#fff; --mut:#9aa7ba; --acc:#d4af37; --accInk:#0b0f19; --ok:#4ade80; --mid:#fbbf24; --low:#fb7185; }',
    'html.light { --bg:#d3d8e0; --panel:#dfe3e9; --line:rgba(27,36,51,.24); --tx:#1b2433; --hi:#0b1628; --mut:#434d5c; --acc:#654d05; --accInk:#fff; --ok:#14602f; --mid:#82400a; --low:#a01038; }',
    'html { --raise:#141c2d; --deep:#070a12; --veil:rgba(11,15,25,.74); --glow:rgba(120,146,196,.13); --grain:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'180\' height=\'180\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'.9\' numOctaves=\'2\' stitchTiles=\'stitch\'/%3E%3CfeColorMatrix values=\'0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .07 0\'/%3E%3C/filter%3E%3Crect width=\'180\' height=\'180\' filter=\'url(%23n)\'/%3E%3C/svg%3E"); }',
    'html.light { --raise:#e2e6ec; --deep:#c4cbd6; --veil:rgba(211,216,224,.78); --glow:rgba(255,255,255,.55); }',
    'html,body,#menu,.page,#cover { background-color:var(--bg); }',
    '#menu { background-image:var(--grain); }',
    '#menu { --t1:clamp(2.5rem,5.4vw,4.25rem); --t2:1.75rem; --t3:1.1875rem; --t4:1rem; --t5:.875rem; --serif:"Bodoni Moda",Didot,"Bodoni 72","Playfair Display",Georgia,serif; --sans:"Hanken Grotesk",Arial,Arimo,"Helvetica Neue",sans-serif; position:fixed; inset:0; overflow-y:auto; padding:0 0 calc(48px + env(safe-area-inset-bottom)); color:var(--tx); font-family:var(--sans); font-size:var(--t4); line-height:1.5; -webkit-font-smoothing:antialiased; }',
    '#menu > * { max-width:none; margin-left:0; margin-right:0; }',
    '#menu button { font:inherit; color:inherit; background:none; border:0; padding:0; text-align:left; cursor:pointer; }',
    '#menu ul { list-style:none; margin:0; padding:0; } #menu p { margin:0; }',
    '#menu h1, #menu h2, #menu h3, #menu h4 { margin:0; color:var(--hi); font-size:var(--t4); line-height:1.2; }',
    '#menu :focus-visible { outline:2px solid var(--acc); outline-offset:4px; border-radius:2px; }',
    '#menu .sr { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }',
    '#menu .wrap, #menu .hbar .in, #menu .hero .in { width:100%; max-width:1200px; margin:0 auto !important; padding-left:max(32px,env(safe-area-inset-left)); padding-right:max(32px,env(safe-area-inset-right)); }',
    '#menu .hbar { --line:#253044; --tx:#d5dce7; --hi:#fff; --acc:#d4af37; color:var(--tx); position:sticky; top:0; z-index:4; background:rgba(11,15,25,.82); -webkit-backdrop-filter:blur(18px) saturate(1.3); backdrop-filter:blur(18px) saturate(1.3); border-bottom:1px solid var(--line); padding-top:env(safe-area-inset-top); }',
    '#menu .hbar .in { min-height:64px; display:flex; align-items:center; gap:32px; }',
    '#menu .brand { min-height:44px; min-width:44px; display:flex; align-items:center; margin-right:auto; }',
    '#menu .brand img { height:36px; width:auto; } #menu .brand img.ic { width:36px; border-radius:8px; }',
    '#menu .nav { display:flex; gap:32px; flex:none; }',
    '#menu .pill { min-height:44px; font-size:var(--t4); white-space:nowrap; } #menu .pill:hover { color:var(--hi); text-decoration:underline; text-decoration-color:var(--acc); text-underline-offset:8px; }',
    '#menu .notice { display:flex; flex-wrap:wrap; align-items:baseline; gap:2px 16px; padding:14px 0; border-bottom:1px solid var(--line); } #menu .notice b { color:var(--acc); }',
    '#menu .notice.mir { align-items:center; } #menu .notice.mir p { flex:1; min-width:200px; } #menu .notice.mir button { min-height:44px; padding:0 16px; border:1px solid var(--line); border-radius:6px; font-weight:600; }',
    '#menu .hero { position:relative; isolation:isolate; overflow:hidden; background:radial-gradient(90% 120% at 18% -20%,var(--glow),transparent 62%); }',
    '#menu .hero .in { min-height:min(480px,68vh); padding-top:40px; padding-bottom:56px; display:flex; flex-direction:column; justify-content:space-between; align-items:flex-start; gap:48px; }',
    '#menu .hero.none .in { min-height:300px; justify-content:flex-end; } #menu .hero.none.wait .in { min-height:min(480px,68vh); }',
    '#menu .art { position:absolute; z-index:-1; inset:0; background:no-repeat center/cover; }',
    '#menu .hero:not(.pic) .art { background:var(--acc); opacity:.5; -webkit-mask:var(--stave) center/100% 100% no-repeat; mask:var(--stave) center/100% 100% no-repeat; --stave:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 1200 500\' preserveAspectRatio=\'none\'%3E%3Cdefs%3E%3ClinearGradient id=\'g\'%3E%3Cstop offset=\'.36\' stop-opacity=\'0\'/%3E%3Cstop offset=\'.8\'/%3E%3C/linearGradient%3E%3C/defs%3E%3Cg fill=\'none\' stroke=\'url(%23g)\' stroke-width=\'1.3\'%3E%3Cpath d=\'M0 330C420 470 640 60 1200 96\'/%3E%3Cpath d=\'M0 344C420 486 650 92 1200 142\'/%3E%3Cpath d=\'M0 358C420 502 660 124 1200 188\'/%3E%3Cpath d=\'M0 372C420 518 670 156 1200 234\'/%3E%3Cpath d=\'M0 386C420 534 680 188 1200 280\'/%3E%3C/g%3E%3C/svg%3E"); }',
    '#menu .hero.pic .art { left:44%; background-position:50% 24%; -webkit-mask:linear-gradient(90deg,transparent,rgba(0,0,0,.55) 34%,#000 62%); mask:linear-gradient(90deg,transparent,rgba(0,0,0,.55) 34%,#000 62%); animation:smmain .6s both; }',
    '#menu .hero.pic .art::after { content:""; position:absolute; inset:0; background:linear-gradient(0deg,var(--bg),transparent 38%); }',
    '@keyframes smmain { from { opacity:0; } }',
    '#menu .hello { display:flex; flex-wrap:wrap; align-items:baseline; gap:0 14px; } #menu .hello h1 { font-size:var(--t3); font-weight:600; } #menu .role { color:var(--mut); font-size:var(--t4); }',
    '#menu .hello.big { display:block; } #menu .hello.big h1 { font-family:var(--serif); font-weight:500; font-size:var(--t1); line-height:1.04; } #menu .hello.big .role { margin-top:12px; }',
    '#menu .start { display:flex; flex-direction:column; align-items:flex-start; max-width:720px; }',
    '#menu .start .why { font-weight:600; color:var(--acc); } #menu .start .why.late { color:var(--low); }',
    '#menu .start b { margin-top:12px; color:var(--hi); font-family:var(--serif); font-weight:500; font-size:var(--t1); line-height:1.04; text-wrap:balance; }',
    '#menu .start b.long { font-size:var(--t2); line-height:1.2; }',
    '#menu .start .sub { margin-top:14px; font-size:var(--t3); color:var(--tx); }',
    '#menu .start .btn1 { margin-top:32px; min-height:56px; min-width:176px; padding:0 32px; display:inline-flex; align-items:center; justify-content:center; border-radius:6px; background:var(--acc); color:var(--accInk); font-weight:700; font-size:var(--t3); transition:filter .15s; }',
    'html.light #menu .start .btn1 { background:#d4af37; color:#0b0f19; }',
    '#menu .start:hover .btn1 { filter:brightness(1.12); } #menu .start.busy .btn1 { opacity:.7; }',
    '#menu .nxt { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:0 32px; } #menu .nxt h2 { padding-top:17px; font-size:var(--t3); font-weight:600; } #menu .nxt > .tasks { grid-column:2 / -1; } #menu .nxt > .more, #menu .nxt > .clear { grid-column:2 / -1; } #menu .nxt > .clear { padding:16px 0; }',
    '#menu .tasks { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:0 32px; }',
    '#menu .task { width:100%; height:100%; min-height:56px; display:flex; flex-direction:column; justify-content:flex-start; padding:16px 0; border-top:1px solid var(--line); }',
    '#menu .task b { display:block; font-weight:600; color:var(--hi); } #menu .task > span, #menu .task .tx span, #menu .when { display:block; font-size:var(--t5); color:var(--mut); }',
    '#menu .task:hover, #menu .cards .rc:not(.sw):hover { border-color:var(--acc); } #menu .task:hover b, #menu .rc:hover .nm { color:var(--acc); } #menu .task.busy, #menu .rc.busy { opacity:.6; }',
    '#menu .lines { display:grid; gap:8px; } #menu .lines li { padding:12px 0; border-top:1px solid var(--line); }',
    '#menu .clear { color:var(--ok); font-weight:600; } #menu .muted { color:var(--mut); }',
    '#menu .more summary { min-height:44px; display:inline-flex; align-items:center; cursor:pointer; font-weight:600; list-style:none; } #menu .more summary::-webkit-details-marker { display:none; } #menu .more summary:hover { color:var(--acc); }',
    '#menu .more summary::after { content:""; width:7px; height:7px; margin:-4px 0 0 10px; border:solid currentColor; border-width:0 1.5px 1.5px 0; transform:rotate(45deg); } #menu .more[open] summary::after { margin-top:4px; transform:rotate(225deg); }',
    '#menu .stage { margin-top:72px; }',
    '#menu .sth { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:12px 32px; } #menu .sth > div:first-child { display:flex; flex-wrap:wrap; align-items:baseline; gap:0 14px; } #menu .sth h2 { font-size:var(--t3); font-weight:600; } #menu .sth p { font-size:var(--t4); color:var(--mut); }',
    '#menu .ks { display:flex; gap:28px; } #menu .ks button { min-height:44px; color:var(--mut); font-weight:600; border-bottom:2px solid transparent; } #menu .ks button:hover { color:var(--hi); } #menu .ks button[aria-selected=true] { color:var(--hi); border-color:var(--acc); }',
    '#menu .jump { position:sticky; top:var(--hbar,64px); z-index:3; display:flex; gap:32px; margin:0 calc(50% - 50vw); padding:0 calc(50vw - 50%); background:var(--veil); -webkit-backdrop-filter:blur(18px); backdrop-filter:blur(18px); border-bottom:1px solid var(--line); overflow-x:auto; scrollbar-width:none; } #menu .jump::-webkit-scrollbar { display:none; }',
    '#menu .jump button { flex:none; min-height:52px; white-space:nowrap; color:var(--mut); } #menu .jump button:hover { color:var(--hi); }',
    '#menu .parts { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:64px 40px; margin-top:40px; }',
    '#menu .grp { min-width:0; scroll-margin-top:var(--jump,130px); } #menu .grp:focus { outline:none; } #menu .grp.sets { grid-column:1 / -1; } #menu .grp.wide { grid-column:span 2; }',
    '#menu .sh { display:flex; flex-wrap:wrap; align-items:baseline; justify-content:space-between; gap:0 16px; margin-bottom:20px; } #menu .sh h3, #menu .boards h2 { font-family:var(--serif); font-weight:500; font-size:var(--t2); } #menu .sh .sub { white-space:nowrap; font-size:var(--t5); color:var(--mut); }',
    '#menu .grp.wide .cards { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:0 40px; }',
    '#menu .cards > li { display:flex; flex-direction:column; } #menu .rc { width:100%; flex:1; display:flex; flex-direction:column; padding:14px 0 16px; border-top:1px solid var(--line); min-height:48px; }',
    '#menu .rc .nm { font-weight:600; font-size:var(--t4); color:var(--hi); } #menu .rc .by, #menu .rc .meta, #menu .rc .tag { font-size:var(--t5); color:var(--mut); } #menu .rc .tag { order:1; color:var(--low); font-weight:600; } #menu .cards .rc:not(.sw) .by { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); } #menu .cards .rc:not(.sw) { position:relative; justify-content:flex-start; }',
    '#menu .rc .meta { display:grid; gap:6px; margin-top:4px; }',
    '#menu .rc .prow { display:flex; justify-content:space-between; gap:8px; font-variant-numeric:tabular-nums; } #menu .rc .gr { color:var(--hi); font-weight:600; }',
    '#menu .rc .bar { display:block; height:2px; background:var(--line); } #menu .rc .bar i { display:block; height:100%; background:var(--hi); }',
    '#menu .band { font-weight:600; } #menu .band.ok { color:var(--ok); } #menu .band.mid { color:var(--mid); } #menu .band.low { color:var(--low); }',
    '#menu .swnote { display:flex; align-items:center; justify-content:space-between; gap:8px 32px; margin:-8px 0 24px; color:var(--mut); } #menu .swnote button { flex:none; min-height:44px; color:var(--hi); font-weight:600; text-decoration:underline; text-decoration-color:var(--line); text-underline-offset:5px; } #menu .swnote button:hover { text-decoration-color:var(--acc); }',
    '#menu .allsets { display:none; }',
    '#menu .wrap.staff { margin-top:16px !important; } #menu .staff .cards { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:0 40px; }',
    '#menu .stage, #menu .nxt { position:relative; isolation:isolate; } #menu .band_, #menu .boards { position:relative; }',
    '#menu .band_::before, #menu .nxt::before, #menu .boards::before { content:""; position:absolute; z-index:-1; top:0; bottom:0; left:calc(50% - 50vw); width:100vw; background:var(--raise) var(--grain); box-shadow:0 1px 0 var(--line), 0 -1px 0 var(--line); } #menu .boards::before { background:var(--deep) var(--grain); box-shadow:none; }',
    '#menu .parts.band_ { padding:56px 0 64px; margin-top:64px; } #menu .nxt { padding-top:8px; padding-bottom:12px; } #menu .nxt .task { border-top-color:transparent; }',
    '#menu .mirror { display:flex; flex-wrap:wrap; align-items:center; gap:8px 16px; margin-top:20px; } #menu .mirror select { min-height:44px; max-width:100%; padding:0 12px; border-radius:6px; border:1px solid var(--line); background:var(--bg); color:var(--tx); font:inherit; }',
    '#menu .empty { margin-top:32px; color:var(--mut); }',
    '#menu .foot { margin-top:72px; padding-top:16px; border-top:1px solid var(--line); display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px 32px; font-size:var(--t5); color:var(--mut); }',
    '#menu .themesw { display:inline-flex; align-items:center; gap:20px; } #menu .themesw button { min-height:44px; min-width:44px; text-align:center; } #menu .themesw button[aria-pressed=true] { color:var(--hi); text-decoration:underline; text-decoration-color:var(--acc); text-underline-offset:7px; text-decoration-thickness:2px; }',
    '#menu .skel { width:min(560px,100%); display:grid; gap:14px; } #menu .skel i { display:block; height:44px; background:linear-gradient(90deg,var(--panel),var(--line),var(--panel)); background-size:200% 100%; animation:smmask 1.4s linear infinite; } #menu .skel i+i { width:60%; }',
    '@keyframes smmask { to { background-position:-200% 0; } }',
    '@media (max-width:900px) { #menu .hero.pic .art { left:58%; } #menu .hero.pic .start { max-width:62%; } #menu .parts, #menu .staff .cards { grid-template-columns:repeat(2,minmax(0,1fr)); } #menu .nxt { grid-template-columns:minmax(0,1fr); } #menu .nxt > * { grid-column:1 !important; } #menu .nxt h2 { padding-bottom:12px; } }',
    '@media (max-width:640px) { #menu { --t2:1.625rem; } #menu .wrap, #menu .hbar .in, #menu .hero .in { padding-left:20px; padding-right:20px; } #menu .hbar .in { min-height:56px; gap:16px; } #menu .brand img { height:30px; } #menu .nav { gap:20px; } #menu .hero .in { min-height:0; padding-top:18px; padding-bottom:28px; gap:56px; } #menu .hero.none .in { min-height:200px; } #menu .hero.pic .in { gap:132px; } #menu .hero.pic .art { inset:82px 0 auto; height:108px; -webkit-mask:linear-gradient(180deg,#000 55%,transparent); mask:linear-gradient(180deg,#000 55%,transparent); } #menu .hero.pic .art::after { display:none; } #menu .start, #menu .hero.pic .start, #menu .start .btn1 { width:100%; max-width:none; } #menu .start .btn1 { margin-top:24px; } }',
    '@media (max-width:640px) { #menu .parts.band_ { padding:32px 0 36px; margin-top:32px; } #menu .nxt .tasks li + li .task { border-top-color:var(--line); } }',
    '@media (max-width:640px) { #menu .tasks, #menu .parts, #menu .staff .cards { grid-template-columns:minmax(0,1fr); } #menu .grp.wide:not(.pair) .cards { grid-template-columns:minmax(0,1fr); } #menu .grp.pair .cards { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:0 20px; } #menu .grp.wide { grid-column:auto; } #menu .task { min-height:48px; padding:10px 0; } #menu .stage { margin-top:32px; } #menu .jump { font-size:var(--t5); justify-content:space-between; gap:12px; margin:0 -20px; padding:0 20px; } #menu .parts { gap:30px; margin-top:24px; } #menu .sh { margin-bottom:8px; } #menu .swnote { align-items:flex-start; margin:0 0 12px; } #menu .swnote button { margin-top:-10px; } #menu .foot { margin-top:36px; } }',
    '@media (max-width:640px) { #menu .cards .rc:not(.sw) { min-height:45px; padding:10px 0; justify-content:center; } #menu .rc .idle { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); } #menu .rc { position:relative; } #menu .sets.few .xtra, #menu .sets.few .ar:not(:has(li:not(.xtra))) { display:none !important; } #menu .sets.few .allsets { display:block; width:100%; min-height:48px; font-weight:600; color:var(--hi); border-top:1px solid var(--line); } }',
    '@media (prefers-reduced-motion:reduce) { #menu .skel i, #menu .hero.pic .art { animation:none; } #menu .start .btn1 { transition:none; } }',
    '#menu .jump { background:var(--grain), var(--bg); border-top:0; } #menu .stage:not(:has(.ks, .jump)) .sth { display:none; }'
  ].join('\n');
  (function () {
    if (document.getElementById('smma-home-css')) return;
    var s = document.createElement('style'), f = document.createElement('link'); s.id = 'smma-home-css'; s.textContent = CSS;
    f.rel = 'stylesheet'; f.href = 'https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,400..700&family=Hanken+Grotesk:wght@400..700&display=swap'; (document.head || document.documentElement).appendChild(f);
    (document.head || document.documentElement).appendChild(s);
  })();

  /* ---------- colours: the same setting as every portal page (lg-theme) ---------- */
  function theme() {
    var p = ls('lg-theme') || 'system', dark = p === 'dark' || (p !== 'light' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark); document.documentElement.classList.toggle('light', !dark);
    document.querySelectorAll('[data-theme-v]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-theme-v') === p)); });
  }
  theme();
  try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme); } catch (x) {}

  /* ---------- pieces ---------- */
  // A card for one resource. opt.meta = progress under the description, opt.tag = a short label above the title.
  function card(url, name, by, opt) {
    opt = opt || {};
    return '<li><button type="button" class="rc' + '" data-go="' + esc(url) + '">' +
      (opt.tag ? '<span class="tag">' + esc(opt.tag) + '</span>' : '') +
      '<span class="nm">' + esc(name) + '</span>' + (by ? '<span class="by">' + esc(by) + '</span>' : '') +
      (opt.meta ? '<span class="meta' + (opt.idle ? ' idle' : '') + '">' + opt.meta + '</span>' : '') + '</button>' + (CUR && !opt.quiet ? X.comment(CUR, url, name) : '') + '</li>';
  }
  // 25 Dec 2026: the notice about the reviewed set works, in one sentence. Once dismissed it stays away for that account on this device.
  function noteKey(m) { return 'smma-setnote:' + String((m && m.email) || '').toLowerCase(); }
  function setnote() {
    if (!CUR || CUR.mirror || CUR.staff || ls(noteKey(CUR))) return '';
    return '<p class="swnote"><span>Set works start afresh because the questions now follow Pearson’s exam wording and are marked more accurately; your points, finished homework and earlier scores are safe.</span><button type="button" data-setnote aria-label="Dismiss this notice">Dismiss</button></p>';
  }
  function group(title, sub, items, after) {
    items = items.filter(Boolean); if (!items.length) return '';
    var sets = title === 'Set works';
    return '<section class="grp' + (sets ? ' sets' : (title === 'Theory practice' ? ' wide' : '') + (items.length > 5 ? ' pair' : '')) + '" tabindex="-1" data-grp="' + esc(title) + '"><div class="sh"><h3>' + esc(title) + '</h3>' + (sub ? '<span class="sub">' + esc(sub) + '</span>' : '') + '</div>' + (sets ? setnote() : '') + '<ul class="cards">' + items.join('') + '</ul>' + (after || '') + '</section>';
  }
  function started(m, x, live) { return !!(live && ((m.prog || {})[x.id] || (H && (H.grades || []).some(function (y) { return y.id === x.id; })))); }
  function setwork(m, x, live) { return card(g(x.id), short(x.title), x.work, { meta: setworkMeta(m, x, live), idle: !started(m, x, live) }); }
  // Set works: the ones a pupil has comments on or has started come first; the rest wait behind one press. Staff see them all.
  function setworks(m, list, live) {
    if (m.staff && !m.mirror) return group('Set works', '', list.map(function (x) { return setwork(m, x, live); }));
    function rank(x) { var p = (m.prog || {})[x.id] || ((H && H.grades) || []).filter(function (y) { return y.id === x.id; })[0]; return live && (m.fb || {})[x.id] ? 0 : !started(m, x, live) ? 3 : p && p.total && p.answered >= p.total ? 2 : 1; }
    var L = list.map(function (x, i) { return { x: x, i: i, r: rank(x) }; }).sort(function (a, b) { return a.r - b.r || a.i - b.i; });
    var n = Math.max(4, L.filter(function (o) { return !o.r; }).length); if (L.length < n + 2) n = L.length;
    var cards = L.map(function (o) { return setwork(m, o.x, live); });
    return group('Set works', '', cards.slice(0, n), n < L.length ? more('sets', 'Show ' + (L.length - n) + ' more set works', '<ul class="cards">' + cards.slice(n).join('') + '</ul>') : '');
  }
  // Progress on a set-work card: answered of total, grade and band once started
  function setworkMeta(m, x, live) {
    if (m.staff && !m.mirror) live = false;   // the teacher's own scores are never on screen
    var p = live && (m.prog || {})[x.id], gr = live && H && (H.grades || []).filter(function (y) { return y.id === x.id; })[0];
    var pr = p && p.pa ? '<span class="prior">Earlier score: ' + esc(p.pa) + ' of ' + esc(p.pt) + (p.pg ? ', grade ' + esc(p.pg) : '') + '</span>' : '';   // 25 Dec 2026: the score from before the questions were reviewed
    if (!p && !gr) return '';
    var ans = (gr && gr.answered) || (p && p.answered) || 0, tot = (gr && gr.total) || (p && p.total) || x.n || 0, grade = (gr && gr.grade) || (p && p.grade), pct = gr ? gr.pct : null;
    var w = tot ? Math.max(0, Math.min(100, Math.round(100 * ans / tot))) : 0, b = pct != null ? band(pct) : null;
    return '<span class="prow"><span>' + esc(ans) + ' of ' + esc(tot) + ' answered</span>' + (grade && grade !== '–' ? '<b class="gr">Grade ' + esc(grade) + '</b>' : '') + '</span>' +
      '<span class="bar"><i style="width:' + w + '%"></i></span>' + (b ? '<span class="band ' + b[0] + '">' + b[1] + ' · ' + pc(pct) + ' right first time</span>' : '') + pr;
  }

  /* ---------- what each key stage has, grouped by what it is for ---------- */
  function stages(m, P, live) {
    var out = [], games = m.games || [], lat = (m.lat && m.lat.games) || [], sets = (P && P.sets) || [], y = yearOf(m);
    // each puzzle by its own name; a comment on the puzzles stands under the first
    var puzz = function (lvl) {
      var s = sets.filter(function (x) { return x.level === lvl; }); if (!s.length) return [];
      return [['crossword', 'Crossword'], ['connections', 'Connections'], ['wordle', 'Wordle'], ['search', 'Word search']].filter(function (p) { return s.some(function (x) { return !x.games || x.games[p[0]]; }); })
        .map(function (p, i) { return card(g('puzzles') + '&play=' + p[0], p[1], '', { quiet: i > 0 }); });
    };
    var live_ = m.live ? card(g('live'), 'Live Quiz', '') : '';

    if (m.notes || m.lat) out.push({ k: 'ks3', tab: 'Years 7 and 8', h: 'Years 7 and 8', d: 'Key Stage 3 music', parts: [
      group('Theory practice', '', [m.notes ? card(g('notes'), m.notes.title || 'KS3 Theory', '') : ''].concat(lat.filter(function (x) { return x.id !== 'k3rhythm'; }).map(function (x) { return card(g(x.id), x.title, ''); }))),
      group('Dictation', '', lat.filter(function (x) { return x.id === 'k3rhythm'; }).map(function (x) { return card(g(x.id), x.title, ''); }).concat([card(g('dictation'), 'Dictation', '')]))
    ] });

    var gc = games.filter(function (x) { return x.level === 'gcse'; });
    if (gc.length || m.gtheory || m.compose || m.vocab) out.push({ k: 'gcse', tab: 'GCSE', h: 'GCSE Music', d: 'Pearson Edexcel 1MU0 · Years 10 and 11', parts: [
      setworks(m, gc, live),
      group('Exam skills', '', [
        m.gtheory ? card(g('gtheory'), m.gtheory.title || 'GCSE Theory', '') : '',
        card(g('dictation'), 'Dictation', ''),
        m.vocab ? card(g('vocab'), 'Vocabulary and exam questions', '') : '']),
      group('Composing', '', [m.compose ? card(g('compose'), 'Composition Planner', '') : '']),
      group('Practice games', 'Not part of your grade', [
        P && P.krillionGcse ? card(P.krillionGcse, 'Music Krillion', '') : '', ].concat(puzz('gcse'), live_))
    ] });

    // the Section A Exam Trainer covers every set work, so it stands with the exam skills, not among the set works
    var isTr = function (x) { return x.id === 'sectiona'; }, alv = games.filter(function (x) { return x.level === 'alevel'; }), al = alv.filter(function (x) { return !isTr(x); }), tr = alv.filter(isTr)[0];
    if (alv.length) out.push({ k: 'alevel', tab: 'A level', h: 'A level Music', d: 'Pearson Edexcel 9MU0 · Years 12 and 13', parts: [
      setworks(m, al, live),
      group('Timed papers', '', [
        m.oola !== false ? card(g('oola'), 'Y13 OOLA', '', { meta: '50 minutes, in one sitting' }) : '',
        m.oola13t ? card(g('oola13t'), 'Y13 OOLA: cadences and intervals', '', { meta: '60 minutes, in one sitting' }) : '',
        m.oola12 ? card(g('oola12'), 'Y12 OOLA', '', { meta: '55 minutes, in one sitting' }) : '']),
      group('Exam skills', '', [tr ? card(g(tr.id), tr.title, '', { meta: setworkMeta(m, tr, live), idle: !started(m, tr, live) }) : '', m.theory ? card(g('theory'), 'Harmony and Tonality Tests', '') : '', card(g('dictation'), 'Dictation', '')]),
      group('Practice games', 'Not part of your grade', [
        P && P.krillion ? card(P.krillion, 'Music Krillion', '') : '', ].concat(puzz('alevel'), live_))
    ] });
    return out;
  }

  /* ---------- top of the page: greeting, notices, what is due, next target ---------- */
  function greeting(m, live, big) {
    var hr = new Date().getHours(), hi = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
    var first = live ? (H && H.teacher) || String((H && H.name) || m.name || '').split(' ')[0] : '';
    var today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    var who = live ? (m.staff && !m.mirror ? ['Teacher', today] : [m.cls, today]) : [today];
    return '<div class="hello' + (big ? ' big' : '') + '"><h1>' + esc(hi + (first ? ', ' + first : '')) + '</h1><p class="role">' + esc(who.filter(Boolean).join(' · ')) + '</p></div>';
  }
  function notices() {
    return H && H.notices && H.notices.length ? H.notices.map(function (n) { return '<div class="notice" role="note"><b>Notice</b><p>' + esc(n.text).replace(/\n/g, '<br>') + '</p></div>'; }).join('') : '';
  }
  function rvUrl(r) { return r.id ? g(r.id) + (r.auto ? '&rv=' + encodeURIComponent(r.topic) : '') : ''; }
  /* What to do, most useful first: unfinished homework (overdue at the top), a hand-in due within a week, this week's theory,
     the weakest topic, later hand-ins, then what was started or opened last. Each row: u address (or j: a group on this page), t title, s detail, why. */
  function weekKey(m) { var d = new Date(); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return 'smma-theory:' + String((m && m.email) || '').toLowerCase() + ':' + d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function queue(m) {
    var q = [], tasks = H.tasks || [], y = yearOf(m), soon = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
    function hw(t) {
      var nn = /note names|ks3 theory/i.test(t.title) && m.notes, u = t.game ? g(t.game) : nn ? g('notes') : '';
      q.push({ u: u, j: u ? '' : y < 10 ? 'Theory practice' : 'Set works', t: t.title, s: String(t.kind || '').replace(/^Overdue · /, ''), late: t.late, why: (t.late ? 'Homework overdue' : 'Homework') + (t.due ? (t.late ? '. It was due ' : ', due ') + fmtDate(t.due) : '') });
    }
    function hand(t) { q.push({ u: g('portal'), t: t.title, s: /^hand in/i.test(t.kind || '') ? '' : t.kind || '', why: 'Hand in' + (t.due ? ' by ' + fmtDate(t.due) : '') }); }
    var home = tasks.filter(function (t) { return t.game || 'late' in t; }), work = tasks.filter(function (t) { return !(t.game || 'late' in t); });
    home.filter(function (t) { return t.late; }).concat(home.filter(function (t) { return !t.late; })).forEach(hw);
    work.filter(function (t) { return t.due && t.due <= soon; }).forEach(hand);
    var th = m.notes ? 'notes' : m.gtheory ? 'gtheory' : '', T = m.notes || m.gtheory, had = th && q.some(function (x) { return x.u === g(th); });
    // KS3: the to-do list says whether this week's 20 minutes are done. GCSE: until it has been opened this week on this device.
    var due = th && !had && (th === 'notes' ? (H.todo || []).some(function (t) { return /note names/i.test(t); }) : !ls(weekKey(m)));
    if (due) q.push({ u: g(th), t: T.title || 'Theory', s: T.mins ? T.mins + ' minutes' : '', why: 'This week\u2019s theory' });
    var rv = (H.revisit || []).filter(function (r) { return rvUrl(r); }).slice(0, 6).map(function (r) {
      return { u: rvUrl(r), t: r.topic, s: r.game, why: r.auto ? r.wrong + ' question' + (r.wrong === 1 ? '' : 's') + ' to put right' : pc(r.pct) + ' right first time' }; });
    if (rv[0]) q.push(rv[0]);
    work.filter(function (t) { return !(t.due && t.due <= soon); }).forEach(hand);
    var last = lastOpened(m), un = (H.grades || []).filter(function (x) { return x.title && x.total && x.answered < x.total && (m.games || []).some(function (o) { return o.id === x.id; }); }).sort(function (a, b) { return b.answered / b.total - a.answered / a.total; })[0];
    function add(x) { if (!q.some(function (o) { return o.u === x.u; })) q.push(x); }
    if (last) add({ u: last.u, t: last.t, s: '', why: 'Last opened' });
    q = q.concat(rv.slice(1));
    if (un) add({ u: g(un.id), t: short(un.title), s: '', why: un.answered + ' of ' + un.total + ' answered' });
    if (!q.length) {   // nothing recorded yet: the first resource of the pupil's own key stage
      var f = th ? { u: g(th), t: T.title || 'Theory' } : (m.games || [])[0] ? { u: g(m.games[0].id), t: short(m.games[0].title) } : m.lat && (m.lat.games || [])[0] ? { u: g(m.lat.games[0].id), t: m.lat.games[0].title } : null;
      if (f) q.push({ u: f.u, t: f.t, s: '', why: 'A good place to begin' });
    }
    q.busy = home.length + work.length;
    return q;
  }
  function to(x) { return x.u ? 'data-go="' + esc(x.u) + '"' : 'data-jump="' + esc(x.j) + '" data-all'; }
  // The opening of the page: the greeting, then the next task over the whole width, with that set work's picture behind it. What follows is a line below.
  function dueBlock(m, live) {
    var art = '<i class="art" aria-hidden="true"></i>', plain = '<section class="hero none">' + art + '<div class="in">' + greeting(m, live, true) + '</div></section>';
    if (!live) return plain.replace('hero none', 'hero none wait');   // the room the next task will take, so nothing jumps when it arrives
    if (m.staff && !m.mirror) return plain;   // staff get the Teaching section instead
    if (!H) return '<section class="hero" aria-busy="true">' + art + '<div class="in">' + greeting(m, live) + '<h2 class="sr">Start here</h2><div class="skel"><i></i><i></i></div></div></section>';
    var q = queue(m), x = q[0], todo = (H.todo || []).filter(function (t) { return !/note names/i.test(t); }).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    if (!x) return plain;
    function row(o) { return '<li><button type="button" class="task" ' + to(o) + '><b>' + esc(o.t) + '</b><span>' + esc([o.s, o.why].filter(Boolean).join(' · ')) + '</span></button></li>'; }
    var rest = q.slice(4), n = rest.length + (H.todo || []).filter(function (t) { return !/note names/i.test(t); }).length, pic = (/[?&]g=([a-z0-9]+)/.exec(x.u) || [])[1] || '';
    return '<section class="hero" data-pic="' + esc(pic) + '">' + art + '<div class="in">' + greeting(m, live) + '<h2 class="sr">Start here</h2><button type="button" class="start" ' + to(x) + '><span class="why' + (x.late ? ' late' : '') + '">' + esc(x.why) + '</span><b' + (x.t.length > 48 ? ' class="long"' : '') + '>' + esc(x.t) + '</b>' + (x.s ? '<span class="sub">' + esc(x.s) + '</span>' : '') + '<span class="btn1">Start</span></button></div></section>' +
      (!(q.length > 1 || todo || !q.busy) ? '' : '<section class="wrap nxt"><h2>' + (q.length > 1 || todo ? 'After that' : 'Homework') + '</h2>' + (q.busy ? '' : '<p class="clear">Homework done. Nothing is due.</p>') +
      (q.length > 1 ? '<ul class="tasks">' + q.slice(1, 4).map(row).join('') + '</ul>' : '') +
      (n ? more('todo', n + ' more', (rest.length ? '<ul class="tasks">' + rest.map(row).join('') + '</ul>' : '') + (todo ? '<ul class="lines">' + todo + '</ul>' : '')) : '') + '</section>');
  }
  // The picture of the next task's set work, once areas.js has it on this device. A task with no picture keeps the stave.
  var picWatch = null;
  function heroPic() {
    if (picWatch) { picWatch.disconnect(); picWatch = null; }
    var h = el.querySelector('.hero[data-pic]'), id = h && h.getAttribute('data-pic'), b = id && el.querySelector('[data-sw="' + id + '"]'); if (!b) return;
    function put() { if (!b.smmaWhole) return false; h.querySelector('.art').style.backgroundImage = 'url("' + b.smmaWhole.u + '")'; h.classList.add('pic'); return true; }
    if (!put()) { picWatch = new MutationObserver(function () { setTimeout(function () { if (put() && picWatch) { picWatch.disconnect(); picWatch = null; } }, 0); }); picWatch.observe(b, { attributes: true, attributeFilter: ['class'] }); }
  }
  // On a phone the set works already begun are shown (four at least); one press shows them all.
  var ALLSETS = false;
  function foldSets() {
    var s = el.querySelector('.grp.sets'), L = s ? [].slice.call(s.querySelectorAll('.aos [data-sw]')).map(function (b) { return b.parentNode; }) : []; if (L.length < 6) return;
    var on = L.filter(function (li) { return li.querySelector('.bar, .fbn') || (li.querySelector('.fbe textarea') || {}).value; }); L.forEach(function (li) { if (on.length < 4 && on.indexOf(li) < 0) on.push(li); });
    L.forEach(function (li) { if (on.indexOf(li) < 0) li.classList.add('xtra'); }); if (on.length === L.length) return;
    s.classList.toggle('few', !ALLSETS);
    s.insertAdjacentHTML('beforeend', '<button type="button" class="allsets" data-allsets>Show all ' + L.length + ' set works</button>');
  }
  // areas.js may arrive after the page is drawn: the set works it lays out then are folded and pictured in the same way
  var setsWatch = null;
  function lateSets() {
    if (setsWatch) { setsWatch.disconnect(); setsWatch = null; }
    var s = el.querySelector('.grp.sets'); if (!s || s.querySelector('.aos')) return;
    setsWatch = new MutationObserver(function () { if (!s.querySelector('.aos')) return; setsWatch.disconnect(); setsWatch = null; foldSets(); heroPic(); }); setsWatch.observe(s, { childList: true });
  }
  function showSets() { ALLSETS = true; var s = el.querySelector('.grp.sets'); if (s) s.classList.remove('few'); }

  // The last resource opened from this page on this device, kept under the pupil's own account
  function lastKey(m) { return 'smma-last:' + String((m && m.email) || '').toLowerCase(); }
  function lastOpened(m) { if (!m || m.staff || m.mirror || !m.email) return null; try { var x = JSON.parse(ls(lastKey(m)) || 'null'); return x && x.u && x.t ? x : null; } catch (e) { return null; } }
  // A part of the page kept behind one press; it stays open when the page is drawn again
  var OPENED = {};
  function more(k, label, inner) { return '<details class="more" data-more="' + k + '"' + (OPENED[k] ? ' open' : '') + '><summary>' + esc(label) + '</summary>' + inner + '</details>'; }
  // Staff only: teaching tools, the Satchel One reminder and the mirror
  function staffBlock(m, live) {
    if (!live || !m.staff || m.mirror) return '';
    var x = H && H.mine, sat = 0; if (x && x.sat) x.sat.forEach(function (s) { sat += s.n || 0; });
    var items = [
      card(link('p=home'), 'Teacher home', '', sat ? { tag: sat + ' Satchel One result' + (sat > 1 ? 's' : '') + ' to enter' } : null),
      card(g('staff'), 'Pupils', ''),
      card(g('assess'), 'Assessment', ''),
      card(g('portal'), 'Handed-in work', '')].concat(X.teacherCards(m));
    return '<div class="wrap staff">' + group('Teaching', 'Only staff see this', items) + X.teacherPanel(m) + '</div>' +
      (m.dev ? '<div class="wrap mirror"><label for="devPick">See the app as a pupil</label><select id="devPick"><option value="">Off: my own view</option></select></div>' : '');
  }

  function draw(m, P, live) {
    el = el || document.getElementById('menu');
    if (!m) return;
    CUR = live ? m : null;
    var L = stages(m, P, live), y = yearOf(m), mine = y ? ({ 7: 'ks3', 8: 'ks3', 9: 'ks3', 10: 'gcse', 11: 'gcse', 12: 'alevel', 13: 'alevel' })[y] : '';
    if (!pick) pick = ls('smma-home-ks') || '';
    var many = L.length > 1;
    if (!L.some(function (l) { return l.k === pick; }) || !many) pick = ((L.filter(function (l) { return l.k === mine; })[0]) || L[0] || {}).k || '';
    var cur = L.filter(function (l) { return l.k === pick; })[0];
    var showHand = !live || (m.staff && m.mirror) || (!m.staff && (!y || y >= 10));   // staff have Handed-in work under Teaching
    var nav = '<nav class="nav" aria-label="Main">' +
      (showHand ? '<button type="button" class="pill" data-go="' + esc(g('portal')) + '">Hand in work</button>' : '') +
      '<button type="button" class="pill" data-lbnav data-jump="Leaderboards">Leaderboards</button></nav>';
    var ks = many ? '<div class="ks" role="tablist" aria-label="Key stage">' + L.map(function (l) { return '<button type="button" role="tab" aria-selected="' + (l.k === pick) + '" data-k="' + l.k + '">' + esc(l.tab) + '</button>'; }).join('') + '</div>' : '';
    var names = cur ? cur.parts.map(function (p) { return (/data-grp="([^"]*)"/.exec(p) || [])[1]; }).filter(Boolean) : [];
    var jump = names.length > 2 ? '<nav class="jump" aria-label="Go to">' + names.map(function (n) { return '<button type="button" data-jump="' + n + '">' + n + '</button>'; }).join('') + '</nav>' : '';
    var fk = document.activeElement && document.activeElement.getAttribute && document.activeElement.closest && document.activeElement.closest('#menu') ? document.activeElement.getAttribute('data-k') : '';
    el.innerHTML =
      '<header class="hbar"><div class="in"><a class="brand" href="./" data-home><img src="' + LOGO + '" alt="St Mary Magdalene Academy" onerror="this.onerror=null;this.src=\'icon.svg\';this.className=\'ic\'"><span class="bt">Music at St Mary Magdalene Academy</span></a>' + nav + '</div></header>' +
      '<div class="wrap">' + (live && m.mirror ? '<div class="notice mir" role="status"><b>Mirror view</b><p>You are seeing exactly what ' + esc(m.name || m.mirror) + (m.cls ? ' (' + esc(m.cls) + ')' : '') + ' sees.</p>' + X.mirrorTools(m) + '<button type="button" id="mirrorExit">Leave mirror</button></div>' : '') + notices() + '</div>' +
      dueBlock(m, live) + '<div class="wrap">' + (live ? X.checks(m) : '') + '</div>' + staffBlock(m, live) +
      '<div class="wrap">' + (cur ? '<div class="stage"><div class="sth"><div><h2' + (many ? ' class="sr"' : '') + '>' + esc(cur.h) + '</h2><p>' + esc(cur.d) + '</p></div>' + ks + '</div>' + jump + cur.parts.filter(function (p) { return / sets"/.test(p); }).map(function (p) { return '<div class="parts">' + p + '</div>'; }).join('') + '<div class="parts band_">' + cur.parts.filter(function (p) { return !/ sets"/.test(p); }).join('') + '</div>' + (live ? X.boardsHtml() : '') + '</div>'
        : '<p class="empty">Nothing is open for your year group yet. Your teacher will set something up soon.</p>') +
      '<footer class="foot"><span>Your answers save as you go.</span><span class="themesw" role="group" aria-label="Colours">Colours ' +
      ['light', 'dark', 'system'].map(function (v) { return '<button type="button" data-theme-v="' + v + '">' + v.charAt(0).toUpperCase() + v.slice(1) + '</button>'; }).join('') + '</span>' +
      (live ? '' : '<span id="sync">Updating…</span>') + '</footer></div>';
    theme(); measure(); X.mount(m, pick, live); foldSets(); heroPic(); lateSets();
    if (fk) { var k = el.querySelector('[data-k="' + fk + '"]'); if (k) k.focus(); }
    var dp = document.getElementById('devPick');
    if (dp && window.SMMA_API) SMMA_API.call('devPupils').then(function (l) {
      (l || []).filter(function (p) { return p.email; }).sort(function (a, b) { return (a.cls + a.name).localeCompare(b.cls + b.name); }).forEach(function (p) {
        var o = document.createElement('option'); o.value = p.email; o.textContent = (p.cls ? p.cls + ' · ' : '') + (p.name || p.email); dp.appendChild(o); });
    }).catch(function () {});
  }

  // The jump links sit just under the top bar, whatever its height, and a group scrolled to stops below both
  function measure() {
    var b = el && el.querySelector('.hbar'), j = el && el.querySelector('.jump'); if (!b || !b.offsetHeight) return;
    el.style.setProperty('--hbar', b.offsetHeight + 'px'); el.style.setProperty('--jump', (b.offsetHeight + (j ? j.offsetHeight : 0) + 24) + 'px');
  }
  window.addEventListener('resize', measure);
  function jumpTo(name) {
    var s = [].filter.call(el.querySelectorAll('[data-grp]'), function (x) { return x.getAttribute('data-grp') === name; })[0]; if (!s) return;
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    s.focus({ preventScroll: true }); s.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  }

  // The portal-home data (to do, tasks, grades, topics to revisit, notices), fetched whenever the home is drawn live.
  // A pupil's own copy is kept on this device under their account (as the portal home did), never a staff or mirror view.
  var homeAt = 0, homeShown = false;
  function loadHome(m) {
    if (!window.SMMA_API || Date.now() - homeAt < 20000) return; homeAt = Date.now();
    var key = 'smma-home-v2:' + String(m.email || '').toLowerCase(), keep = !m.staff && !m.mirror && !m.dev && /@/.test(m.email || '');
    if (keep && !homeShown) try { var c = JSON.parse(localStorage.getItem(key) || 'null'); if (c) { homeShown = true; H = c; } } catch (x) {}
    SMMA_API.call('hmHome').then(function (h) {
      if (!h) return; homeShown = true; window.SMMA_MENU.home(h);
      try { if (keep) localStorage.setItem(key, JSON.stringify(h)); } catch (x) {}
    }).catch(function () { if (!homeShown) window.SMMA_MENU.home({ tasks: [], todo: [], revisit: [], grades: [], notices: [] }); });
  }

  function mirrorTo(email, ctl) {
    if (ctl) ctl.disabled = true;
    SMMA_API.call('setMirror', email).then(function () { try { localStorage.removeItem('smma-menu-v1'); } catch (x) {} location.reload(); })
      .catch(function (e) { if (ctl) ctl.disabled = false; alert('That did not work: ' + (e && e.message || e)); });
  }
  document.addEventListener('change', function (ev) { if (ev.target && ev.target.id === 'devPick' && ev.target.value) mirrorTo(ev.target.value, ev.target); });
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest && ev.target.closest('#menu [data-k],#menu [data-go],#menu [data-home],#menu [data-theme-v],#menu [data-jump],#menu [data-setnote],#menu [data-allsets],#menu #mirrorExit'); if (!t) return;
    if (t.id === 'mirrorExit') return mirrorTo('', t);
    if (t.hasAttribute('data-setnote')) { if (CUR) ls(noteKey(CUR), '1'); var grp = t.closest('[data-grp]'); t.parentNode.remove(); if (grp) grp.focus({ preventScroll: true }); return; }
    if (t.hasAttribute('data-allsets')) { showSets(); var nx = el.querySelector('.sets .xtra button'); if (nx) nx.focus({ preventScroll: true }); return; }
    if (t.hasAttribute('data-theme-v')) { ls('lg-theme', t.getAttribute('data-theme-v')); theme(); return; }
    if (t.hasAttribute('data-home')) { ev.preventDefault(); var mn = document.getElementById('menu'); if (mn) mn.scrollTop = 0; window.scrollTo(0, 0); return; }
    if (t.dataset.k) { pick = t.dataset.k; ls('smma-home-ks', pick); if (window.SMMA_MENU.last) draw.apply(null, window.SMMA_MENU.last); return; }
    if (t.hasAttribute('data-jump')) {
      if (t.getAttribute('data-jump') === 'Leaderboards') X.openBoards();
      if (t.hasAttribute('data-all')) { showSets(); var d = el.querySelector('[data-more=sets]'); if (d) d.open = true; }   // homework on several set works: show them all
      return jumpTo(t.getAttribute('data-jump'));
    }
    if (t.dataset.go && window.SMMA_OPEN) {
      var M = window.SMMA_MENU.last && window.SMMA_MENU.last[2] && window.SMMA_MENU.last[0], nm = t.classList.contains('rc') && t.querySelector('.nm');
      if (M && !M.staff && !M.mirror && M.email && t.dataset.go === g('gtheory')) ls(weekKey(M), '1');
      if (M && nm && !M.staff && !M.mirror && M.email) ls(lastKey(M), JSON.stringify({ u: t.dataset.go, t: nm.textContent }));
      window.SMMA_OPEN(t.dataset.go);
    }
  });
  document.addEventListener('toggle', function (ev) { var k = ev.target && ev.target.getAttribute && ev.target.getAttribute('data-more'); if (k) OPENED[k] = ev.target.open; }, true);
  // Arrow keys move between the key-stage tabs (staff)
  document.addEventListener('keydown', function (ev) {
    var t = ev.target; if (!t || !t.getAttribute || !t.getAttribute('data-k') || (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft')) return;
    var all = [].slice.call(document.querySelectorAll('#menu [data-k]')), i = all.indexOf(t), n = all[(i + (ev.key === 'ArrowRight' ? 1 : all.length - 1)) % all.length];
    if (n) { n.focus(); n.click(); }
  });

  window.SMMA_MENU = {
    draw: function (m, P, live) {
      window.SMMA_MENU.last = [m, P, live]; if (live && m) loadHome(m); draw(m, P, live);
      document.querySelectorAll('#menu .busy').forEach(function (t) { t.classList.remove('busy'); });
    },
    home: function (h) { H = h; if (window.SMMA_MENU.last && window.SMMA_MENU.last[2]) draw.apply(null, window.SMMA_MENU.last); },
    redraw: function () { if (window.SMMA_MENU.last) draw.apply(null, window.SMMA_MENU.last); },
    last: null
  };
})();
