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
  function short(t) { return String(t || '').replace(/ Listening Challenge$/, ''); }

  /* ---------- styles: added after index.html's own, so the old games-menu styles there no longer apply ---------- */
  var CSS = [
    'html { --bg:#0b0f19; --panel:#111725; --line:#1f2937; --tx:#e2e8f0; --hi:#fff; --mut:#94a3b8; --acc:#d4af37; --accInk:#0b0f19; --ok:#22c55e; --mid:#f59e0b; --low:#f43f5e; }',
    'html.light { --bg:#e8ebf1; --panel:#fff; --line:#aab3c2; --tx:#1f2937; --hi:#0e1b33; --mut:#4b5563; --acc:#7a5f0a; --accInk:#fff; --ok:#15803d; --mid:#b45309; --low:#be123c; }',
    'html,body,#menu,.page,#cover { background:var(--bg); }',
    '#menu { position:fixed; inset:0; overflow-y:auto; padding:0 0 calc(40px + env(safe-area-inset-bottom)); color:var(--tx); font-family:Arial,Arimo,"Helvetica Neue",Helvetica,sans-serif; font-size:16px; line-height:1.5; }',
    '#menu > * { max-width:none; margin-left:0; margin-right:0; }',
    '#menu button { font:inherit; color:inherit; }',
    '#menu :focus-visible { outline:3px solid var(--acc); outline-offset:2px; }',
    '#menu .hbar { --line:#1f2937; --tx:#e2e8f0; --hi:#fff; --acc:#d4af37; color:var(--tx); position:sticky; top:0; z-index:4; background:#0b0f19; border-bottom:1px solid var(--line); padding-top:env(safe-area-inset-top); }',
    '#menu .hbar .in { max-width:1040px; margin:0 auto; padding:10px 20px; display:flex; align-items:center; gap:14px; }',
    '#menu .brand { min-height:44px; min-width:44px; display:flex; align-items:center; gap:12px; margin-right:auto; color:var(--hi); text-decoration:none; font-weight:700; }',
    '#menu .brand img { height:34px; width:auto; }',
    '#menu .brand img.ic { width:34px; border-radius:8px; }',
    '#menu .nav { display:flex; gap:8px; flex:none; }',
    '#menu .pill { min-height:44px; padding:0 14px; border-radius:10px; border:1px solid var(--line); background:transparent; font-weight:700; font-size:.9rem; cursor:pointer; white-space:nowrap; }',
    '#menu .pill:hover, #menu .pill[aria-current=page] { border-color:var(--acc); color:var(--acc); }',
    '#menu .wrap { max-width:1040px; margin:0 auto; padding:24px 20px 0; }',
    '#menu .hello h1 { margin:0; color:var(--hi); font-size:clamp(1.6rem,4vw,2.2rem); line-height:1.2; }',
    '#menu .role { margin:4px 0 0; color:var(--mut); font-size:.95rem; }',
    '#menu .notice { margin:18px 0 0; background:var(--panel); border:1px solid var(--acc); border-radius:14px; padding:14px 18px; }',
    '#menu .notice b { color:var(--acc); } #menu .notice p { margin:4px 0 0; }',
    '#menu .notice.mir { margin-bottom:20px; display:flex; flex-wrap:wrap; align-items:center; gap:8px 14px; } #menu .notice.mir p { flex:1; margin:0; min-width:200px; }',
    '#menu .notice.mir button { min-height:44px; padding:0 16px; border-radius:10px; border:0; background:var(--acc); color:var(--accInk); font-weight:700; cursor:pointer; }',
    '#menu .top { display:grid; grid-template-columns:3fr 2fr; align-items:stretch; gap:16px; margin:24px 0 8px; }',
    '#menu .top.solo { grid-template-columns:1fr; }',
    '#menu .panel { background:var(--panel); border:1px solid var(--line); border-radius:16px; padding:18px 20px; min-width:0; }',
    '#menu .panel h2 { margin:0 0 12px; font-size:1.05rem; color:var(--hi); }',
    '#menu .tasks, #menu .lines, #menu .cards { list-style:none; margin:0; padding:0; }',
    '#menu .tasks { display:grid; gap:8px; }',
    '#menu .task { width:100%; min-height:56px; display:flex; align-items:center; gap:12px; text-align:left; background:var(--bg); border:1px solid var(--line); border-radius:12px; padding:10px 14px; cursor:pointer; }',
    '#menu .grp .task { background:var(--panel); }',
    '#menu .task:hover, #menu .rc:hover, #menu .target:hover { border-color:var(--acc); }',
    '#menu .task .tx { flex:1; min-width:0; } #menu .task .tx b { display:block; color:var(--hi); } #menu .task .tx span { display:block; color:var(--mut); font-size:.85rem; }',
    '#menu .when { color:var(--mut); font-size:.85rem; white-space:nowrap; }',
    '#menu .go { flex:none; font-weight:700; color:var(--acc); white-space:nowrap; font-size:inherit; line-height:inherit; }',
    '#menu .go::after { content:" \u203a"; }',
    '#menu .lines { display:grid; gap:6px; margin-top:10px; } #menu .lines li { padding-left:16px; position:relative; } #menu .lines li::before { content:""; position:absolute; left:0; top:.6em; width:7px; height:7px; border-radius:50%; background:var(--acc); }',
    '#menu .tasks + .lines { border-top:1px solid var(--line); padding-top:10px; }',
    '#menu .clear { margin:0; color:var(--ok); font-weight:700; }',
    '#menu .muted { margin:0; color:var(--mut); }',
    '#menu .target { width:100%; display:grid; gap:2px; text-align:left; background:var(--bg); border:1px solid var(--line); border-radius:12px; padding:12px 14px; cursor:pointer; }',
    '#menu .target b { color:var(--hi); font-size:1.05rem; } #menu .target span { color:var(--mut); font-size:.9rem; } #menu .target .why { color:var(--low); font-weight:700; } #menu .target .go { margin-top:6px; color:var(--acc); }',
    // Start here: one thing to do now, chosen for the pupil; what comes after it sits beside it (below, on a phone)
    '#menu .panel.st1 { border:2px solid var(--acc) !important; display:flex; flex-direction:column; }',
    '#menu .start { flex:1; width:100%; display:flex; flex-direction:column; justify-content:center; align-items:flex-start; gap:4px; text-align:left; background:none; border:0; padding:0; cursor:pointer; }',
    '#menu .start .why { color:var(--mut); font-weight:700; font-size:.95rem; } #menu .start .why.late { color:var(--low); }',
    '#menu .start b { color:var(--hi); font-size:clamp(1.5rem,2.6vw,2rem); line-height:1.25; } #menu .start .sub { color:var(--mut); }',
    '#menu .start .btn1 { margin-top:0; min-height:52px; min-width:160px; padding:0 24px; display:inline-flex; align-items:center; justify-content:center; border-radius:10px; background:var(--acc); color:var(--accInk); font-weight:700; font-size:1.1rem; } #menu .start .sub { margin-bottom:14px; }',
    '#menu .start:hover .btn1 { filter:brightness(1.1); } #menu .start.busy .btn1 { opacity:.7; }',
    '#menu .nxt .clear { margin-bottom:12px; } #menu .more .cards { margin-bottom:4px; } #menu .more .lines { margin-top:12px; }',
    '#menu .stage { margin-top:32px; }',
    '#menu .sth { display:flex; flex-wrap:wrap; align-items:flex-end; justify-content:space-between; gap:12px; border-bottom:1px solid var(--line); padding-bottom:12px; }',
    '#menu .sth h2 { margin:0; color:var(--hi); font-size:1.5rem; } #menu .sth p { margin:2px 0 0; color:var(--mut); font-size:.9rem; }',
    '#menu .ks { display:flex; flex-wrap:nowrap; margin:0; gap:4px; background:var(--panel); border:1px solid var(--line); border-radius:12px; padding:4px; }',
    '#menu .ks button { flex:none; min-width:0; min-height:44px; padding:0 14px; border:0; border-radius:9px; background:transparent; font-weight:700; cursor:pointer; color:var(--mut); }',
    '#menu .ks button[aria-selected=true] { background:var(--acc); color:var(--accInk); }',
    '#menu .parts { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:26px 10px; margin-top:20px; }',
    '#menu .grp { margin-top:22px; min-width:0; scroll-margin-top:var(--jump,130px); } #menu .parts .grp { margin-top:0; grid-column:span var(--n,4); }',
    // links to each group, kept in view under the top bar, so nothing on a long page is more than one press away
    '#menu .jump { position:sticky; top:var(--hbar,64px); z-index:3; display:flex; gap:8px; margin:0 -20px; padding:10px 20px; background:var(--bg); overflow-x:auto; scrollbar-width:none; }',
    '#menu .jump::-webkit-scrollbar { display:none; }',
    '#menu .jump button { flex:none; min-height:44px; padding:0 14px; border-radius:10px; border:1px solid var(--line); background:var(--panel); color:var(--tx); font-weight:700; font-size:.9rem; cursor:pointer; white-space:nowrap; }',
    '#menu .jump button:hover, #menu .jump button[aria-current=true] { border-color:var(--acc); color:var(--acc); }',
    '#menu .sh { display:flex; align-items:baseline; justify-content:space-between; gap:12px; margin-bottom:10px; }',
    '#menu h3, #menu .sh h3 { margin:0; font-size:1.05rem; color:var(--hi); text-transform:none; letter-spacing:normal; }',
    '#menu .sh .sub { color:var(--mut); font-size:.85rem; text-align:right; }',
    '#menu .cards { display:grid; grid-template-columns:repeat(var(--n,4),minmax(0,1fr)); gap:10px; }',
    '#menu .rc { width:100%; height:100%; min-height:72px; display:flex; flex-direction:column; align-items:flex-start; gap:3px; text-align:left; background:var(--panel); border:1px solid var(--line); border-radius:14px; padding:14px 16px; cursor:pointer; }',
    '#menu .rc:active, #menu .task:active { transform:scale(.99); }',
    '#menu .rc.busy, #menu .task.busy, #menu .target.busy { border-color:var(--acc); }',
    '#menu .rc .nm { display:block; margin:0; font-weight:700; color:var(--hi); font-size:1.02rem; }',
    '#menu .rc .by { display:block; margin:0; color:var(--mut); font-size:.88rem; line-height:1.4; }',
    '#menu .staff { --n:4; } #menu .rc .tag { font-size:.75rem; font-weight:700; color:var(--acc); }',
    '#menu .rc .meta { width:100%; margin-top:auto; padding-top:8px; font-size:.82rem; color:var(--mut); display:grid; gap:5px; }',
    '#menu .rc .prow { display:flex; justify-content:space-between; gap:8px; } #menu .rc .gr { color:var(--hi); }',
    '#menu .rc .bar { display:block; height:5px; margin:0; border-radius:3px; background:var(--line); overflow:hidden; } #menu .rc .bar i { display:block; height:100%; background:var(--acc); }',
    '#menu .band { font-weight:700; } #menu .band.ok { color:var(--ok); } #menu .band.mid { color:var(--mid); } #menu .band.low { color:var(--low); }',
    '#menu .rc.feature { border-color:var(--acc); border-width:2px; padding:16px 18px; }',
    '#menu .rc.feature .nm { font-size:1.2rem; }',
    '#menu .cards.one { grid-template-columns:1fr; }',
    '#menu .rc .prior { border-top:1px solid var(--line); padding-top:6px; margin-top:3px; }',
    '#menu .swnote { background:var(--panel); border:1px solid var(--line); border-left:4px solid var(--acc,#1f6feb); border-radius:12px; padding:12px 14px; margin:0 0 12px; font-size:.95rem; line-height:1.5; }',
    '#menu .rc.feature { flex-direction:row; align-items:center; gap:16px; } #menu .rc.feature .tx { flex:1; min-width:0; }',
    '#menu .more { margin-top:10px; } #menu .more summary { min-height:44px; display:flex; align-items:center; cursor:pointer; color:var(--acc); font-weight:700; list-style:none; } #menu .more summary::-webkit-details-marker { display:none; } #menu .more summary::after { content:"\\203a"; margin-left:8px; transition:transform .15s; } #menu .more[open] summary::after { transform:rotate(90deg); }',
    '#menu .more .task { padding:8px 14px; }',
    '#menu .mirror { display:flex; flex-wrap:wrap; align-items:center; gap:10px; margin-top:12px; color:var(--mut); font-size:.9rem; }',
    '#menu .mirror select { min-height:44px; max-width:100%; padding:0 10px; border-radius:10px; border:1px solid var(--line); background:var(--panel); color:var(--tx); font:inherit; }',
    '#menu .empty { margin-top:24px; background:var(--panel); border:1px dashed var(--line); border-radius:14px; padding:18px; color:var(--mut); }',
    '#menu .foot { margin-top:40px; border-top:1px solid var(--line); padding-top:16px; color:var(--mut); font-size:.85rem; display:flex; flex-wrap:wrap; gap:8px 16px; align-items:center; }',
    '#menu .themesw button { min-height:44px; padding:0 12px; border-radius:10px; border:1px solid var(--line); background:none; cursor:pointer; color:var(--mut); }',
    '#menu .themesw { display:inline-flex; align-items:center; gap:4px; }',
    '#menu .themesw button[aria-pressed=true] { border-color:var(--acc); color:var(--acc); }',
    '#menu .skel { display:grid; gap:8px; } #menu .skel i { display:block; height:14px; border-radius:7px; background:linear-gradient(90deg,var(--line),var(--panel),var(--line)); background-size:200% 100%; animation:smmask 1.2s linear infinite; } #menu .skel i+i { width:60%; }',
    '@keyframes smmask { to { background-position:-200% 0; } }',
    '@media (prefers-reduced-motion:reduce) { #menu .more summary::after { transition:none; } #menu .skel i { animation:none; } #menu .rc:active, #menu .task:active { transform:none; } }',
    '@media (max-width:960px) { #menu .parts, #menu .staff .cards { grid-template-columns:repeat(2,minmax(0,1fr)); } #menu .parts .grp { grid-column:1 / -1; } #menu .cards { grid-template-columns:repeat(2,minmax(0,1fr)); } }',
    '@media (max-width:760px) { #menu .top { grid-template-columns:1fr; } }',
    '@media (max-width:640px) { #menu .bt { display:none; } #menu .hbar .in { padding:8px 12px; gap:8px; } #menu .brand img { height:28px; } #menu .pill { padding:0 11px; font-size:.85rem; } #menu .nav { gap:6px; } #menu .wrap { padding:18px 14px 0; } #menu .parts, #menu .cards, #menu .staff .cards { grid-template-columns:minmax(0,1fr); } #menu .cards { gap:8px; } #menu .rc { min-height:60px; padding:10px 14px; } #menu .rc .meta { padding-top:4px; } #menu .rc .idle { display:none; } #menu .sh { flex-direction:column; gap:2px; } #menu .sh .sub { text-align:left; } #menu .jump { margin:0 -14px; padding:10px 14px; } #menu .ks { width:100%; } #menu .ks button { flex:1; padding:0 6px; } #menu .due1 .btn1 { width:100%; } }',
    // on a phone the shorter groups stand two to a row by name; what each one is stays readable to a screen reader
    '@media (max-width:640px) { #menu .cards.duo { grid-template-columns:repeat(2,minmax(0,1fr)); } #menu .cards.duo > li:last-child:nth-child(odd) { grid-column:1 / -1; } #menu .cards.duo .rc { justify-content:center; min-height:64px; } #menu .cards.duo .by, #menu .rc.feature .by { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); } #menu .cards.duo .rc, #menu .rc.feature { position:relative; } #menu .grp { margin-top:18px; } #menu .parts { gap:20px 10px; margin-top:12px; } #menu .stage { margin-top:24px; } }',
    '@media (max-width:380px) { #menu .nav .pill[data-lbnav] { display:none; } }'
  ].join('\n');
  (function () {
    if (document.getElementById('smma-home-css')) return;
    var s = document.createElement('style'); s.id = 'smma-home-css'; s.textContent = CSS;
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
    return '<li><button type="button" class="rc' + (opt.feature ? ' feature' : '') + '" data-go="' + esc(url) + '">' +
      (opt.feature ? '<span class="tx">' : '') + (opt.tag ? '<span class="tag">' + esc(opt.tag) + '</span>' : '') +
      '<span class="nm">' + esc(name) + '</span>' + (by ? '<span class="by">' + esc(by) + '</span>' : '') +
      (opt.meta ? '<span class="meta' + (opt.idle ? ' idle' : '') + '">' + opt.meta + '</span>' : '') + (opt.feature ? '</span><span class="go">Open</span>' : '') + '</button>' + (CUR ? X.comment(CUR, url, name) : '') + '</li>';
  }
  // Wide screens have four columns: a group of one to three cards takes only the columns it needs, so small groups share a row.
  var SWNOTE = '<p class="swnote"><b>A fresh start with your set works.</b> We have reviewed every question and answer so that your practice is closer to the Pearson exam and you can rely on your marks. Each set work now takes you through the music from beginning to end. Everyone starts again from zero, but the work you have already done still counts: your points and finished homework are safe, and your earlier scores are on the cards below. Take it one section at a time. Each one you finish is one less to revise before the exam.</p>';
  function group(title, sub, items, after) {
    items = items.filter(Boolean); if (!items.length) return '';
    var one = items.length === 1 && /class="rc feature"/.test(items[0]), n = one ? 4 : Math.min(4, items.length);
    return '<section class="grp" tabindex="-1" data-grp="' + esc(title) + '" style="--n:' + n + '"><div class="sh"><h3>' + esc(title) + '</h3>' + (sub ? '<span class="sub">' + esc(sub) + '</span>' : '') + '</div>' + (title === 'Set works' ? SWNOTE : '') + '<ul class="cards' + (one ? ' one' : title === 'Set works' || title === 'Teaching' ? '' : ' duo') + '">' + items.join('') + '</ul>' + (after || '') + '</section>';
  }
  function started(m, x, live) { return !!(live && ((m.prog || {})[x.id] || (H && (H.grades || []).some(function (y) { return y.id === x.id; })))); }
  function setwork(m, x, live) { return card(g(x.id), short(x.title), x.work, { meta: setworkMeta(m, x, live), idle: !started(m, x, live) }); }
  // Set works: the ones a pupil has comments on or has started come first; the rest wait behind one press. Staff see them all.
  function setworks(m, list, live) {
    if (m.staff && !m.mirror) return group('Set works', 'Listening and score questions', list.map(function (x) { return setwork(m, x, live); }));
    function rank(x) { var p = (m.prog || {})[x.id] || ((H && H.grades) || []).filter(function (y) { return y.id === x.id; })[0]; return live && (m.fb || {})[x.id] ? 0 : !started(m, x, live) ? 3 : p && p.total && p.answered >= p.total ? 2 : 1; }
    var L = list.map(function (x, i) { return { x: x, i: i, r: rank(x) }; }).sort(function (a, b) { return a.r - b.r || a.i - b.i; });
    var n = Math.max(4, L.filter(function (o) { return !o.r; }).length); if (L.length < n + 2) n = L.length;
    var cards = L.map(function (o) { return setwork(m, o.x, live); });
    return group('Set works', 'Listening and score questions', cards.slice(0, n), n < L.length ? more('sets', 'Show ' + (L.length - n) + ' more set works', '<ul class="cards">' + cards.slice(n).join('') + '</ul>') : '');
  }
  // Progress on a set-work card: answered of total, grade and band once started
  function setworkMeta(m, x, live) {
    if (m.staff && !m.mirror) live = false;   // the teacher's own scores are never on screen
    var p = live && (m.prog || {})[x.id], gr = live && H && (H.grades || []).filter(function (y) { return y.id === x.id; })[0];
    var pr = p && p.pa ? '<span class="prior">Prior progress: ' + esc(p.pa) + ' of ' + esc(p.pt) + ' answered' + (p.pg ? ' · Grade ' + esc(p.pg) : '') + '</span>' : '';   // 25 Dec 2026: the score from before the questions were reviewed
    if (!p && !gr) return x.n ? esc(x.n) + ' questions' : '';
    var ans = (gr && gr.answered) || (p && p.answered) || 0, tot = (gr && gr.total) || (p && p.total) || x.n || 0, grade = (gr && gr.grade) || (p && p.grade), pct = gr ? gr.pct : null;
    var w = tot ? Math.max(0, Math.min(100, Math.round(100 * ans / tot))) : 0, b = pct != null ? band(pct) : null;
    return '<span class="prow"><span>' + esc(ans) + ' of ' + esc(tot) + ' answered</span>' + (grade && grade !== '–' ? '<b class="gr">Grade ' + esc(grade) + '</b>' : '') + '</span>' +
      '<span class="bar"><i style="width:' + w + '%"></i></span>' + (b ? '<span class="band ' + b[0] + '">' + b[1] + ' · ' + pc(pct) + ' right first time</span>' : '') + pr;
  }

  /* ---------- what each key stage has, grouped by what it is for ---------- */
  function stages(m, P, live) {
    var out = [], games = m.games || [], lat = (m.lat && m.lat.games) || [], sets = (P && P.sets) || [], y = yearOf(m);
    var puzz = function (lvl) {
      var s = sets.filter(function (x) { return x.level === lvl; }); if (!s.length) return '';
      return card(g('puzzles'), 'Set-work puzzles', 'Crossword, Connections, Wordle and word search.');
    };
    var live_ = m.live ? card(g('live'), 'Live Quiz', 'Join with a PIN in class, or take on a challenge.') : '';
    var hand = (!live || m.staff || !y || y >= 10) ? card(g('portal'), 'Hand in work', 'Upload your compositions and recordings for feedback.') : '';

    if (m.notes || m.lat) out.push({ k: 'ks3', tab: 'Years 7 and 8', h: 'Years 7 and 8', d: 'Key Stage 3 music', parts: [
      group('This week', '', [m.notes ? card(g('notes'), m.notes.title || 'KS3 Theory', 'A new unit every Monday. Read the new ideas, then play for ' + m.notes.mins + ' minutes.', { feature: true }) : '']),
      group('Theory practice', '', lat.filter(function (x) { return x.id !== 'k3rhythm'; }).map(function (x) { return card(g(x.id), x.title, x.by); })),
      group('Dictation', '', lat.filter(function (x) { return x.id === 'k3rhythm'; }).map(function (x) { return card(g(x.id), x.title, x.by); }).concat([card(g('dictation'), 'Dictation', 'Listen, then write the rhythm and the melody. Kodály names help you.')]))
    ] });

    var gc = games.filter(function (x) { return x.level === 'gcse'; });
    if (gc.length || m.gtheory || m.compose || m.vocab) out.push({ k: 'gcse', tab: 'GCSE', h: 'GCSE Music', d: 'Pearson Edexcel 1MU0 · Years 10 and 11', parts: [
      group('This week', '', [m.gtheory ? card(g('gtheory'), m.gtheory.title || 'GCSE Theory', 'A new unit every Monday: keys, intervals, chords and cadences. ' + m.gtheory.mins + ' minutes.' + (y === 11 ? ' Every unit is open for revision.' : ''), { feature: true }) : '']),
      setworks(m, gc, live),
      group('Exam skills', '', [
        card(g('dictation'), 'Dictation', 'Melodic and rhythmic dictation, set out like Question 7.'),
        m.vocab ? card(g('vocab'), 'Vocabulary and exam questions', 'Every key term, Section A and B questions, guide sheets and essay tools.') : '']),
      group('Composing', '', [m.compose ? card(g('compose'), 'Composition Planner', 'Plan your free composition stage by stage. Your teacher leaves feedback.') : '', hand]),
      group('Practice games', 'Not part of your grade', [
        P && P.krillionGcse ? card(P.krillionGcse, 'Music Krillion', 'Type any correct answer: the rarer it is, the deeper you dive.') : '', puzz('gcse'), live_])
    ] });

    // the Section A Exam Trainer covers every set work, so it stands with the exam skills, not among the set works
    var isTr = function (x) { return x.id === 'sectiona'; }, alv = games.filter(function (x) { return x.level === 'alevel'; }), al = alv.filter(function (x) { return !isTr(x); }), tr = alv.filter(isTr)[0];
    if (alv.length) out.push({ k: 'alevel', tab: 'A level', h: 'A level Music', d: 'Pearson Edexcel 9MU0 · Years 12 and 13', parts: [
      setworks(m, al, live),
      group('Timed papers', '', [
        m.oola !== false ? card(g('oola'), 'Y13 OOLA', 'Seven set works in 50 minutes, in one sitting.') : '',
        m.oola13t ? card(g('oola13t'), 'Y13 OOLA: cadences and intervals', 'Theory only. Typed answers that you mark yourself. One hour, in one sitting.') : '',
        m.oola12 ? card(g('oola12'), 'Y12 OOLA', 'On Wenlock Edge and Psycho. Written answers, 55 minutes, in one sitting.') : '']),
      group('Exam skills', '', [tr ? card(g(tr.id), tr.title, 'Every Section A question type step by step, then past papers and practice on all 13 set works.', { meta: setworkMeta(m, tr, live), idle: !started(m, tr, live) }) : '', m.theory ? card(g('theory'), 'Harmony and tonality tests', 'Cadences, chords, keys and modes. 14 timed tests.') : '', card(g('dictation'), 'Dictation', 'Melodic and rhythmic dictation, set out like Question 4.')]),
      group('Coursework', '', [hand]),
      group('Practice games', 'Not part of your grade', [
        P && P.krillion ? card(P.krillion, 'Music Krillion', 'Seven set-work questions a day. The rarer your answer, the deeper you dive.') : '', puzz('alevel'), live_])
    ] });
    return out;
  }

  /* ---------- top of the page: greeting, notices, what is due, next target ---------- */
  function greeting(m, live) {
    var hr = new Date().getHours(), hi = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
    var first = live ? (H && H.teacher) || String((H && H.name) || m.name || '').split(' ')[0] : '';
    var today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    var who = live ? (m.staff && !m.mirror ? ['Teacher', today] : [m.cls, today]) : [today];
    return '<div class="hello"><h1>' + esc(hi + (first ? ', ' + first : '')) + '</h1><p class="role">' + esc(who.filter(Boolean).join(' · ')) + '</p></div>';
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
      q.push({ u: u, j: u ? '' : y < 10 ? 'Theory practice' : 'Set works', t: t.title, s: String(t.kind || '').replace(/^Overdue · /, ''), late: t.late, why: (t.late ? 'Overdue homework' : 'Homework') + (t.due ? (t.late ? ', was due ' : ', due ') + fmtDate(t.due) : '') });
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
  function dueBlock(m, live) {
    if (!live || (m.staff && !m.mirror)) return '';   // staff get the Teaching section instead
    var wait = '<div class="skel"><i></i><i></i></div>';
    if (!H) return '<div class="top"><section class="panel st1 due1" aria-busy="true"><h2>Start here</h2>' + wait + '</section><section class="panel nxt" aria-busy="true"><h2>After that</h2>' + wait + '</section></div>';
    var q = queue(m), x = q[0], todo = (H.todo || []).filter(function (t) { return !/note names/i.test(t); }).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    if (!x) return '';
    function row(o) { return '<li><button type="button" class="task" ' + to(o) + '><span class="tx"><b>' + esc(o.t) + '</b><span>' + esc([o.s, o.why].filter(Boolean).join(' · ')) + '</span></span><span class="go" aria-hidden="true"></span></button></li>'; }
    var rest = q.slice(4), n = rest.length + (H.todo || []).filter(function (t) { return !/note names/i.test(t); }).length;
    var after = q.length > 1 || todo || !q.busy;
    return '<div class="top' + (after ? '' : ' solo') + '"><section class="panel st1 due1"><h2>Start here</h2><button type="button" class="start" ' + to(x) + '><span class="why' + (x.late ? ' late' : '') + '">' + esc(x.why) + '</span><b>' + esc(x.t) + '</b><span class="sub">' + esc(x.s) + '</span><span class="btn1">Start</span></button></section>' +
      (!after ? '' : '<section class="panel nxt"><h2>' + (q.length > 1 || todo ? 'After that' : 'Homework') + '</h2>' + (q.busy ? '' : '<p class="clear">Homework done. Nothing is due.</p>') +
      (q.length > 1 ? '<ul class="tasks">' + q.slice(1, 4).map(row).join('') + '</ul>' : '') +
      (n ? more('todo', n + ' more', (rest.length ? '<ul class="tasks">' + rest.map(row).join('') + '</ul>' : '') + (todo ? '<ul class="lines">' + todo + '</ul>' : '')) : '') + '</section>') + '</div>';
  }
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
      card(link('p=home'), 'Teacher home', 'Your classes, to-do list, calendars and Satchel One.', sat ? { tag: sat + ' Satchel One result' + (sat > 1 ? 's' : '') + ' to enter' } : null),
      card(g('staff'), 'Staff area', 'Every pupil: progress, sign-ins, outstanding tasks and notices.'),
      card(g('assess'), 'Assessment', 'Mark against the Pearson grids; feedback is written for you.'),
      card(g('portal'), 'Handed-in work', 'Set tasks and mark what pupils have uploaded.')].concat(X.teacherCards(m));
    return '<div class="staff">' + group('Teaching', 'Only staff see this', items) + X.teacherPanel(m) + '</div>' +
      (m.dev ? '<div class="mirror"><label for="devPick">See the app as a pupil</label><select id="devPick"><option value="">Off: my own view</option></select></div>' : '');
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
    var showHand = !live || m.staff || !y || y >= 10;
    var nav = '<nav class="nav" aria-label="Main"><button type="button" class="pill" aria-current="page" data-home>Home</button>' +
      (showHand ? '<button type="button" class="pill" data-go="' + esc(g('portal')) + '">Hand in work</button>' : '') +
      '<button type="button" class="pill" data-lbnav data-jump="Leaderboards">Leaderboards</button></nav>';
    var ks = many ? '<div class="ks" role="tablist" aria-label="Key stage">' + L.map(function (l) { return '<button type="button" role="tab" aria-selected="' + (l.k === pick) + '" data-k="' + l.k + '">' + esc(l.tab) + '</button>'; }).join('') + '</div>' : '';
    var names = cur ? cur.parts.map(function (p) { return (/data-grp="([^"]*)"/.exec(p) || [])[1]; }).filter(Boolean) : [];
    if (live && cur) names.push('Leaderboards');
    var jump = names.length > 3 ? '<nav class="jump" aria-label="Go to">' + names.map(function (n) { return '<button type="button" data-jump="' + n + '">' + n + '</button>'; }).join('') + '</nav>' : '';
    var fk = document.activeElement && document.activeElement.getAttribute && document.activeElement.closest && document.activeElement.closest('#menu') ? document.activeElement.getAttribute('data-k') : '';
    el.innerHTML =
      '<header class="hbar"><div class="in"><a class="brand" href="./" data-home><img src="' + LOGO + '" alt="St Mary Magdalene Academy" onerror="this.onerror=null;this.src=\'icon.svg\';this.className=\'ic\'"><span class="bt">Music at St Mary Magdalene Academy</span></a>' + nav + '</div></header>' +
      '<div class="wrap">' + (live && m.mirror ? '<div class="notice mir" role="status"><b>Mirror view</b><p>You are seeing exactly what ' + esc(m.name || m.mirror) + (m.cls ? ' (' + esc(m.cls) + ')' : '') + ' sees.</p>' + X.mirrorTools(m) + '<button type="button" id="mirrorExit">Leave mirror</button></div>' : '') +
      greeting(m, live) + notices() + dueBlock(m, live) + (live ? X.checks(m) : '') + staffBlock(m, live) +
      (cur ? '<div class="stage"><div class="sth"><div><h2>' + esc(cur.h) + '</h2><p>' + esc(cur.d) + '</p></div>' + ks + '</div>' + jump + '<div class="parts">' + cur.parts.join('') + '</div>' + (live ? X.boardsHtml() : '') + '</div>'
        : '<p class="empty">Nothing is open for your year group yet. Your teacher will set it up soon.</p>') +
      '<footer class="foot"><span>Signed in with your school Google account. Your answers save as you go.</span><span class="themesw" role="group" aria-label="Colours">Colours ' +
      ['light', 'dark', 'system'].map(function (v) { return '<button type="button" data-theme-v="' + v + '">' + v.charAt(0).toUpperCase() + v.slice(1) + '</button>'; }).join('') + '</span>' +
      (live ? '' : '<span id="sync">Updating…</span>') + '</footer></div>';
    theme(); measure(); X.mount(m, pick, live);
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
    var t = ev.target.closest && ev.target.closest('#menu [data-k],#menu [data-go],#menu [data-home],#menu [data-theme-v],#menu [data-jump],#menu #mirrorExit'); if (!t) return;
    if (t.id === 'mirrorExit') return mirrorTo('', t);
    if (t.hasAttribute('data-theme-v')) { ls('lg-theme', t.getAttribute('data-theme-v')); theme(); return; }
    if (t.hasAttribute('data-home')) { ev.preventDefault(); var mn = document.getElementById('menu'); if (mn) mn.scrollTop = 0; window.scrollTo(0, 0); return; }
    if (t.dataset.k) { pick = t.dataset.k; ls('smma-home-ks', pick); if (window.SMMA_MENU.last) draw.apply(null, window.SMMA_MENU.last); return; }
    if (t.hasAttribute('data-jump')) {
      if (t.getAttribute('data-jump') === 'Leaderboards') X.openBoards();
      if (t.hasAttribute('data-all')) { var d = el.querySelector('[data-more=sets]'); if (d) d.open = true; }   // homework on several set works: show them all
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
