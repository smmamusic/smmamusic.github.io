/* SMMA Music – the app's home (20 Dec 2026, UI overhaul)
   One page for everyone, in the portal's look: what is due first, then every resource for the pupil's key stage,
   grouped by what it is for. Pupils see only their own key stage (getMenu already locks it); staff switch key stage.
   Reads only: getMenu(), getPuzzleMenu() and hmHome() – the same server functions the old menu and the portal home use.
   Nothing is saved from this screen; every game still opens its own page, which saves answers as before.
   SMMA_MENU.draw(menu, puzzles, live)  – live=false: a copy kept on this device (drawn without name, progress or to-do)
   SMMA_MENU.home(h)                    – the portal-home data (to do, tasks, grades, topics to revisit, notices) */
(function () {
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
    '#menu .brand { display:flex; align-items:center; gap:12px; margin-right:auto; color:var(--hi); text-decoration:none; font-weight:700; min-width:0; }',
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
    '#menu .notice.mir { display:flex; flex-wrap:wrap; align-items:center; gap:8px 14px; } #menu .notice.mir p { flex:1; margin:0; min-width:200px; }',
    '#menu .notice.mir button { min-height:44px; padding:0 16px; border-radius:10px; border:0; background:var(--acc); color:var(--accInk); font-weight:700; cursor:pointer; }',
    '#menu .top { display:grid; grid-template-columns:3fr 2fr; align-items:stretch; gap:16px; margin:24px 0 8px; }',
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
    '#menu .stage { margin-top:32px; }',
    '#menu .sth { display:flex; flex-wrap:wrap; align-items:flex-end; justify-content:space-between; gap:12px; border-bottom:1px solid var(--line); padding-bottom:12px; }',
    '#menu .sth h2 { margin:0; color:var(--hi); font-size:1.5rem; } #menu .sth p { margin:2px 0 0; color:var(--mut); font-size:.9rem; }',
    '#menu .ks { display:flex; flex-wrap:nowrap; margin:0; gap:4px; background:var(--panel); border:1px solid var(--line); border-radius:12px; padding:4px; }',
    '#menu .ks button { flex:none; min-width:0; min-height:40px; padding:0 14px; border:0; border-radius:9px; background:transparent; font-weight:700; cursor:pointer; color:var(--mut); }',
    '#menu .ks button[aria-selected=true] { background:var(--acc); color:var(--accInk); }',
    '#menu .grp { margin-top:22px; }',
    '#menu .sh { display:flex; align-items:baseline; justify-content:space-between; gap:12px; margin-bottom:10px; }',
    '#menu h3, #menu .sh h3 { margin:0; font-size:1.05rem; color:var(--hi); text-transform:none; letter-spacing:normal; }',
    '#menu .sh .sub { color:var(--mut); font-size:.85rem; text-align:right; }',
    '#menu .cards { display:grid; grid-template-columns:repeat(auto-fill,minmax(240px,1fr)); gap:10px; }',
    '#menu .rc { width:100%; height:100%; min-height:72px; display:flex; flex-direction:column; align-items:flex-start; gap:3px; text-align:left; background:var(--panel); border:1px solid var(--line); border-radius:14px; padding:14px 16px; cursor:pointer; }',
    '#menu .rc:active, #menu .task:active { transform:scale(.99); }',
    '#menu .rc.busy, #menu .task.busy, #menu .target.busy { border-color:var(--acc); }',
    '#menu .rc .nm { display:block; margin:0; font-weight:700; color:var(--hi); font-size:1.02rem; }',
    '#menu .rc .by { display:block; margin:0; color:var(--mut); font-size:.88rem; line-height:1.4; }',
    '#menu .rc .tag { font-size:.75rem; font-weight:700; color:var(--acc); }',
    '#menu .rc .meta { width:100%; margin-top:auto; padding-top:8px; font-size:.82rem; color:var(--mut); display:grid; gap:5px; }',
    '#menu .rc .prow { display:flex; justify-content:space-between; gap:8px; } #menu .rc .gr { color:var(--hi); }',
    '#menu .rc .bar { display:block; height:5px; margin:0; border-radius:3px; background:var(--line); overflow:hidden; } #menu .rc .bar i { display:block; height:100%; background:var(--acc); }',
    '#menu .band { font-weight:700; } #menu .band.ok { color:var(--ok); } #menu .band.mid { color:var(--mid); } #menu .band.low { color:var(--low); }',
    '#menu .rc.feature { border-color:var(--acc); border-width:2px; padding:16px 18px; }',
    '#menu .rc.feature .nm { font-size:1.2rem; }',
    '#menu .cards:has(.feature) { grid-template-columns:1fr; }',
    '#menu .mirror { display:flex; flex-wrap:wrap; align-items:center; gap:10px; margin-top:12px; color:var(--mut); font-size:.9rem; }',
    '#menu .mirror select { min-height:44px; max-width:100%; padding:0 10px; border-radius:10px; border:1px solid var(--line); background:var(--panel); color:var(--tx); font:inherit; }',
    '#menu .empty { margin-top:24px; background:var(--panel); border:1px dashed var(--line); border-radius:14px; padding:18px; color:var(--mut); }',
    '#menu .foot { margin-top:40px; border-top:1px solid var(--line); padding-top:16px; color:var(--mut); font-size:.85rem; display:flex; flex-wrap:wrap; gap:8px 16px; align-items:center; }',
    '#menu .flink, #menu .themesw button { min-height:36px; padding:0 10px; border-radius:8px; border:1px solid var(--line); background:none; cursor:pointer; color:var(--mut); }',
    '#menu .flink:hover { border-color:var(--acc); color:var(--acc); }',
    '#menu .themesw { display:inline-flex; align-items:center; gap:4px; }',
    '#menu .themesw button[aria-pressed=true] { border-color:var(--acc); color:var(--acc); }',
    '#menu .skel { display:grid; gap:8px; } #menu .skel i { display:block; height:14px; border-radius:7px; background:linear-gradient(90deg,var(--line),var(--panel),var(--line)); background-size:200% 100%; animation:smmask 1.2s linear infinite; } #menu .skel i+i { width:60%; }',
    '@keyframes smmask { to { background-position:-200% 0; } }',
    '@media (prefers-reduced-motion:reduce) { #menu .skel i { animation:none; } #menu .rc:active, #menu .task:active { transform:none; } }',
    '@media (max-width:760px) { #menu .top { grid-template-columns:1fr; } }',
    '@media (max-width:640px) { #menu .bt { display:none; } #menu .hbar .in { padding:8px 12px; gap:8px; } #menu .brand img { height:28px; } #menu .pill { padding:0 11px; font-size:.85rem; } #menu .nav { gap:6px; } #menu .wrap { padding:18px 14px 0; } #menu .cards { grid-template-columns:1fr; } #menu .ks { width:100%; } #menu .ks button { flex:1; padding:0 6px; } #menu .task { flex-wrap:wrap; } #menu .task .tx { flex-basis:100%; } #menu .when { margin-right:auto; } }',
    '@media (max-width:380px) { #menu .nav .pill[data-lb] { display:none; } }'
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
      (opt.tag ? '<span class="tag">' + esc(opt.tag) + '</span>' : '') +
      '<span class="nm">' + esc(name) + '</span>' + (by ? '<span class="by">' + esc(by) + '</span>' : '') +
      (opt.meta ? '<span class="meta">' + opt.meta + '</span>' : '') + '</button></li>';
  }
  function group(title, sub, items) {
    items = items.filter(Boolean); if (!items.length) return '';
    return '<section class="grp"><div class="sh"><h3>' + esc(title) + '</h3>' + (sub ? '<span class="sub">' + esc(sub) + '</span>' : '') + '</div><ul class="cards">' + items.join('') + '</ul></section>';
  }
  // Progress on a set-work card: answered of total, grade and band once started
  function setworkMeta(m, x, live) {
    var p = live && (m.prog || {})[x.id], gr = live && H && (H.grades || []).filter(function (y) { return y.id === x.id; })[0];
    if (!p && !gr) return x.n ? esc(x.n) + ' questions' : '';
    var ans = (gr && gr.answered) || (p && p.answered) || 0, tot = (gr && gr.total) || (p && p.total) || x.n || 0, grade = (gr && gr.grade) || (p && p.grade), pct = gr ? gr.pct : null;
    var w = tot ? Math.max(0, Math.min(100, Math.round(100 * ans / tot))) : 0, b = pct != null ? band(pct) : null;
    return '<span class="prow"><span>' + esc(ans) + ' of ' + esc(tot) + ' answered</span>' + (grade && grade !== '–' ? '<b class="gr">Grade ' + esc(grade) + '</b>' : '') + '</span>' +
      '<span class="bar"><i style="width:' + w + '%"></i></span>' + (b ? '<span class="band ' + b[0] + '">' + b[1] + ' · ' + pc(pct) + ' right first time</span>' : '');
  }

  /* ---------- what each key stage has, grouped by what it is for ---------- */
  function stages(m, P, live) {
    var out = [], games = m.games || [], sets = (P && P.sets) || [], y = yearOf(m);
    var puzz = function (lvl) {
      var s = sets.filter(function (x) { return x.level === lvl; }); if (!s.length) return '';
      return card(g('puzzles'), 'Set-work puzzles', 'Crossword, Connections, Wordle and word search. Practice only.');
    };
    var live_ = m.live ? card(g('live'), 'Live Quiz', 'Join with a PIN in class, or take on a challenge. Practice only.') : '';
    var hand = (!live || m.staff || !y || y >= 10) ? card(g('portal'), 'Hand in work', 'Upload your compositions and recordings for feedback.') : '';

    if (m.notes || m.lat) out.push({ k: 'ks3', tab: 'Years 7 and 8', h: 'Years 7 and 8', d: 'Key Stage 3 music', parts: [
      group('This week', '', [m.notes ? card(g('notes'), m.notes.title || 'KS3 Theory', 'A new unit every Monday. Read the new ideas, then play for ' + m.notes.mins + ' minutes.', { feature: true, tag: 'Weekly theory' }) : '']),
      group('Listening', '', m.lat ? m.lat.games.map(function (x) { return card(g(x.id), x.title, x.by); }) : []),
      group('Dictation', '', [card(g('dictation'), 'Dictation', 'Listen, then write the rhythm and the melody. Kodály names help you.')])
    ] });

    var gc = games.filter(function (x) { return x.level === 'gcse'; });
    if (gc.length || m.gtheory || m.compose || m.vocab) out.push({ k: 'gcse', tab: 'GCSE', h: 'GCSE Music', d: 'Pearson Edexcel 1MU0 · Years 10 and 11', parts: [
      group('This week', '', [m.gtheory ? card(g('gtheory'), m.gtheory.title || 'GCSE Theory', 'A new unit every Monday: keys, intervals, chords and cadences. ' + m.gtheory.mins + ' minutes.' + (y === 11 ? ' Every unit is open for revision.' : ''), { feature: true, tag: 'Weekly theory' }) : '']),
      group('Set works', 'Listening and score questions', gc.map(function (x) { return card(g(x.id), short(x.title), x.work, { meta: setworkMeta(m, x, live) }); })),
      group('Exam skills', '', [
        card(g('dictation'), 'Dictation', 'Melodic and rhythmic dictation, set out like Question 7.'),
        m.vocab ? card(g('vocab'), 'Vocabulary and exam questions', 'Every key term, Section A and B questions, guide sheets and essay tools.') : '']),
      group('Composing', '', [m.compose ? card(g('compose'), 'Composition Planner', 'Plan your free composition stage by stage. Your teacher leaves feedback.') : '', hand]),
      group('Practice games', 'These do not count towards your grades', [
        P && P.krillionGcse ? card(P.krillionGcse, 'Music Krillion', 'Type any correct answer: the rarer it is, the deeper you dive.') : '', puzz('gcse'), live_])
    ] });

    var al = games.filter(function (x) { return x.level === 'alevel'; });
    if (al.length) out.push({ k: 'alevel', tab: 'A level', h: 'A level Music', d: 'Pearson Edexcel 9MU0 · Years 12 and 13', parts: [
      group('Set works', 'Listening and score questions', al.map(function (x) { return card(g(x.id), short(x.title), x.work, { meta: setworkMeta(m, x, live) }); })),
      group('Timed papers and tests', 'One sitting each', [
        m.oola !== false ? card(g('oola'), 'Y13 OOLA', 'Seven set works in 50 minutes.') : '',
        m.oola13t ? card(g('oola13t'), 'Y13 OOLA: cadences and intervals', 'Theory only. Typed answers that you mark yourself. One hour.') : '',
        m.oola12 ? card(g('oola12'), 'Y12 OOLA', 'On Wenlock Edge and Psycho. Written answers, 55 minutes.') : '',
        m.theory ? card(g('theory'), 'Harmony and tonality tests', 'Cadences, chords, keys and modes. 14 timed tests.') : '']),
      group('Exam skills', '', [card(g('dictation'), 'Dictation', 'Melodic and rhythmic dictation, set out like Question 4.')]),
      group('Coursework', '', [hand]),
      group('Practice games', 'These do not count towards your grades', [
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
  function dueBlock(m, live) {
    if (!live || (m.staff && !m.mirror)) return '';   // staff get the Teaching section instead
    if (!H) return '<div class="top"><section class="panel due" aria-busy="true"><h2>To do</h2><div class="skel"><i></i><i></i></div></section><section class="panel nxt"><h2>Next revision target</h2><div class="skel"><i></i><i></i></div></section></div>';
    var rows = (H.tasks || []).map(function (t) {
      return '<li><button type="button" class="task" data-go="' + esc(t.game ? g(t.game) : g('portal')) + '"><span class="tx"><b>' + esc(t.title) + '</b><span>' + esc(t.kind || '') + '</span></span>' +
        (t.due ? '<span class="when">Due ' + esc(fmtDate(t.due)) + '</span>' : '') + '<span class="go">Start</span></button></li>';
    }).join('');
    var todo = (H.todo || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    var dueIn = rows || todo ? (rows ? '<ul class="tasks">' + rows + '</ul>' : '') + (todo ? '<ul class="lines">' + todo + '</ul>' : '') : '<p class="clear">All done. Nothing is due.</p>';
    var r = (H.revisit || [])[0];
    var nx = r ? '<button type="button" class="target" data-go="' + esc(rvUrl(r)) + '"><b>' + esc(r.topic) + '</b><span>' + esc(r.game) + '</span><span class="why">' +
      (r.auto ? r.wrong + ' question' + (r.wrong === 1 ? '' : 's') + ' not yet right' : pc(r.pct) + ' right first time') + '</span><span class="go">Practise now</span></button>'
      : '<p class="muted">Nothing to work on yet. Anything you get wrong appears here, so you know what to practise.</p>';
    return '<div class="top"><section class="panel due"><h2>To do</h2>' + dueIn + '</section><section class="panel nxt"><h2>Next revision target</h2>' + nx + '</section></div>';
  }
  function revisitBlock(live) {
    if (!live || !H || !H.revisit || H.revisit.length < 2) return '';
    var list = H.revisit.slice(1, 6).map(function (r) {
      return '<li><button type="button" class="task" data-go="' + esc(rvUrl(r)) + '"><span class="tx"><b>' + esc(r.topic) + '</b><span>' + esc(r.game) + '</span></span><span class="when">' +
        (r.auto ? r.wrong + ' to fix' : pc(r.pct)) + '</span><span class="go">Practise</span></button></li>';
    }).join('');
    return '<section class="grp"><div class="sh"><h3>More to revisit</h3><span class="sub">Your lowest areas so far</span></div><ul class="tasks">' + list + '</ul></section>';
  }
  // Staff only: teaching tools, the Satchel One reminder and the mirror
  function staffBlock(m, live) {
    if (!live || !m.staff || m.mirror) return '';
    var x = H && H.mine, sat = 0; if (x && x.sat) x.sat.forEach(function (s) { sat += s.n || 0; });
    var items = [
      card(link('p=home'), 'Teacher home', 'Your classes, to-do list, calendars and Satchel One.', sat ? { tag: sat + ' Satchel One result' + (sat > 1 ? 's' : '') + ' to enter' } : null),
      card(g('staff'), 'Staff area', 'Every pupil: progress, sign-ins, outstanding tasks and notices.'),
      card(g('assess'), 'Assessment', 'Mark against the Pearson grids; feedback is written for you.'),
      card(g('portal'), 'Handed-in work', 'Set tasks and mark what pupils have uploaded.')];
    return group('Teaching', 'Only staff see this', items) +
      (m.dev ? '<div class="mirror"><label for="devPick">See the app as a pupil</label><select id="devPick"><option value="">Off: my own view</option></select></div>' : '');
  }

  function draw(m, P, live) {
    el = el || document.getElementById('menu');
    if (!m) return;
    var L = stages(m, P, live), y = yearOf(m), mine = y ? ({ 7: 'ks3', 8: 'ks3', 9: 'ks3', 10: 'gcse', 11: 'gcse', 12: 'alevel', 13: 'alevel' })[y] : '';
    if (!pick) pick = ls('smma-home-ks') || '';
    var many = L.length > 1;
    if (!L.some(function (l) { return l.k === pick; }) || !many) pick = ((L.filter(function (l) { return l.k === mine; })[0]) || L[0] || {}).k || '';
    var cur = L.filter(function (l) { return l.k === pick; })[0];
    var showHand = !live || m.staff || !y || y >= 10;
    var lb = link('g=games&full=1&lb=1');
    var nav = '<nav class="nav" aria-label="Main"><button type="button" class="pill" aria-current="page" data-home>Home</button>' +
      (showHand ? '<button type="button" class="pill" data-go="' + esc(g('portal')) + '">Hand in work</button>' : '') +
      '<button type="button" class="pill" data-lb data-go="' + esc(lb) + '">Leaderboards</button></nav>';
    var ks = many ? '<div class="ks" role="tablist" aria-label="Key stage">' + L.map(function (l) { return '<button type="button" role="tab" aria-selected="' + (l.k === pick) + '" data-k="' + l.k + '">' + esc(l.tab) + '</button>'; }).join('') + '</div>' : '';
    var fk = document.activeElement && document.activeElement.getAttribute && document.activeElement.closest && document.activeElement.closest('#menu') ? document.activeElement.getAttribute('data-k') : '';
    el.innerHTML =
      '<header class="hbar"><div class="in"><a class="brand" href="./" data-home><img src="' + LOGO + '" alt="St Mary Magdalene Academy" onerror="this.onerror=null;this.src=\'icon.svg\';this.className=\'ic\'"><span class="bt">Music at St Mary Magdalene Academy</span></a>' + nav + '</div></header>' +
      '<div class="wrap">' + (live && m.mirror ? '<div class="notice mir" role="status"><b>Mirror view</b><p>You are seeing exactly what ' + esc(m.name || m.mirror) + (m.cls ? ' (' + esc(m.cls) + ')' : '') + ' sees.</p><button type="button" id="mirrorExit">Leave mirror</button></div>' : '') +
      greeting(m, live) + notices() + dueBlock(m, live) + staffBlock(m, live) +
      (cur ? '<div class="stage"><div class="sth"><div><h2>' + esc(cur.h) + '</h2><p>' + esc(cur.d) + '</p></div>' + ks + '</div>' + cur.parts.join('') + '</div>'
        : '<p class="empty">Nothing is open for your year group yet. Your teacher will set it up soon.</p>') +
      revisitBlock(live) +
      '<footer class="foot"><span>Signed in with your school Google account. Your answers save as you go.</span><span class="themesw" role="group" aria-label="Colours">Colours ' +
      ['light', 'dark', 'system'].map(function (v) { return '<button type="button" data-theme-v="' + v + '">' + v.charAt(0).toUpperCase() + v.slice(1) + '</button>'; }).join('') + '</span>' +
      '<button type="button" class="flink" data-go="' + esc(lb) + '">Leaderboards</button>' + (live ? '' : '<span id="sync">Updating…</span>') + '</footer></div>';
    theme();
    if (fk) { var k = el.querySelector('[data-k="' + fk + '"]'); if (k) k.focus(); }
    var dp = document.getElementById('devPick');
    if (dp && window.SMMA_API) SMMA_API.call('devPupils').then(function (l) {
      (l || []).filter(function (p) { return p.email; }).sort(function (a, b) { return (a.cls + a.name).localeCompare(b.cls + b.name); }).forEach(function (p) {
        var o = document.createElement('option'); o.value = p.email; o.textContent = (p.cls ? p.cls + ' · ' : '') + (p.name || p.email); dp.appendChild(o); });
    }).catch(function () {});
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
    var t = ev.target.closest && ev.target.closest('#menu [data-k],#menu [data-go],#menu [data-home],#menu [data-theme-v],#menu #mirrorExit'); if (!t) return;
    if (t.id === 'mirrorExit') return mirrorTo('', t);
    if (t.hasAttribute('data-theme-v')) { ls('lg-theme', t.getAttribute('data-theme-v')); theme(); return; }
    if (t.hasAttribute('data-home')) { ev.preventDefault(); var mn = document.getElementById('menu'); if (mn) mn.scrollTop = 0; window.scrollTo(0, 0); return; }
    if (t.dataset.k) { pick = t.dataset.k; ls('smma-home-ks', pick); if (window.SMMA_MENU.last) draw.apply(null, window.SMMA_MENU.last); return; }
    if (t.dataset.go && window.SMMA_OPEN) window.SMMA_OPEN(t.dataset.go);
  });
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
    last: null
  };
})();
