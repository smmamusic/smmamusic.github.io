/* SMMA Music – the parts of the home that used to live only on the old set works menu (22 Dec 2026):
   leaderboards, Mr Masiyakurima's comments, answers sent for checking, Disputed answers (teacher) and the first-visit form.
   The same server functions as before: getAllLeaderboards, saveFeedback, sendFeedbackNow, getDisputes, decideDispute, changeDispute, getScore,
   getTeacherLessons, profileMenu, setProfile. menu.js puts the pieces on the page; this file fills them in. */
(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function api() { return window.SMMA_API.call.apply(null, arguments); }
  function $(id) { return document.getElementById(id); }
  function msg(e) { return String(e && e.message || e); }
  function plain(h) { var d = document.createElement('div'); d.innerHTML = String(h == null ? '' : h).replace(/<(?:script|img|iframe|svg|object)[^>]*>/gi, ''); return d.textContent || ''; }

  var CSS = [
    '#menu .boards { margin-top:32px; background:var(--panel); border:1px solid var(--line); border-radius:16px; padding:18px 20px; scroll-margin-top:var(--jump,130px); }',
    '#menu .boards h2 { margin:0 0 12px; font-size:1.5rem; color:var(--hi); }',
    '#menu .bt-row { display:flex; flex-wrap:wrap; gap:6px 18px; margin-bottom:12px; } #menu .bt-set { display:flex; flex-wrap:wrap; gap:6px; }',
    '#menu .xb { min-height:44px; padding:0 14px; border-radius:10px; border:1px solid var(--line); background:transparent; color:var(--tx); font-weight:700; font-size:.9rem; cursor:pointer; }',
    '#menu .xb:hover { border-color:var(--acc); } #menu .xb[aria-pressed=true], #menu .xb.main { background:var(--acc); border-color:var(--acc); color:var(--accInk); } #menu .xb:disabled { opacity:.6; cursor:default; }',
    '#menu .board { width:100%; border-collapse:collapse; } #menu .board th { text-align:left; color:var(--mut); font-size:.85rem; font-weight:700; padding:6px 8px; } #menu .board td { padding:10px 8px; border-top:1px solid var(--line); }',
    '#menu .board .n { text-align:right; font-variant-numeric:tabular-nums; } #menu .board th:first-child, #menu .board td:first-child { width:44px; }',
    '#menu .board .me td { color:var(--hi); font-weight:700; background:var(--bg); } #menu .board .top3 { color:var(--acc); font-weight:700; }',
    '#menu .xm { margin:12px 0 0; }',
    '#menu .xn { margin:10px 0 0; color:var(--mut); font-size:.85rem; }',
    '#menu .fbn { margin:6px 0 0; padding:10px 14px; border-left:3px solid var(--acc); background:var(--panel); border-radius:0 10px 10px 0; font-size:.9rem; } #menu .fbn b { color:var(--acc); } #menu .fbn p { margin:2px 0 0; white-space:pre-line; }',
    '#menu .fbe { margin-top:6px; } #menu .fbe summary { min-height:44px; display:flex; align-items:center; cursor:pointer; color:var(--acc); font-weight:700; font-size:.9rem; }',
    '#menu textarea, #menu .xf input, #menu .xf select { width:100%; box-sizing:border-box; min-height:44px; padding:10px 12px; border-radius:10px; border:1px solid var(--line); background:var(--bg); color:var(--tx); font:inherit; }',
    '#menu .fbe .xb { margin-top:6px; } #menu .fbe .xn { display:inline-block; margin:0 0 0 10px; }',
    '#menu .cards > li:has(.fbn), #menu .cards > li:has(.fbe) { display:flex; flex-direction:column; } #menu .cards > li:has(.fbn) .rc, #menu .cards > li:has(.fbe) .rc { height:auto; flex:1; }',
    '#menu .xp { margin-top:14px; } #menu .xp h3 { margin:0 0 6px; } #menu .dis { border-top:1px solid var(--line); padding:14px 0; } #menu .dis p { margin:4px 0; } #menu .dcd { border-top:1px solid var(--line); padding:14px 0; } #menu .dcd p { margin:4px 0; } #menu .dcd .xb { margin:6px 6px 0 0; } #menu #disDone > .xf { margin:8px 0 12px; } #menu .dpt { border:0; margin:8px 0; padding:0; } #menu .dpt legend { padding:0; font-weight:700; } #menu .dpt label { display:flex; flex-wrap:wrap; align-items:center; gap:4px 8px; min-height:44px; } #menu .dpt input { width:20px; height:20px; } #menu .dis img { max-width:100%; border-radius:8px; background:#fff; }',
    '#menu .ms { margin:10px 0; padding:10px 14px; border:1px solid var(--line); border-radius:10px; background:var(--bg); } #menu .ms p { margin:4px 0 0; } #menu .ms ol { margin:4px 0 0; padding-left:22px; }',
    '#menu .xf.fl { display:flex; flex-wrap:wrap; gap:10px; margin:12px 0; } #menu .xf.fl label { flex:1; min-width:140px; font-weight:700; } #menu .xf.fl select { margin-top:4px; }',
    '#menu .dis .xf { display:flex; flex-wrap:wrap; gap:8px; margin-top:8px; } #menu .dis .xf input { flex:1; width:auto; min-width:180px; }',
    '#menu .prof { max-width:560px; margin:24px auto 0; } #menu .prof label { display:block; margin:14px 0; font-weight:700; color:var(--hi); } #menu .prof label > * { margin-top:6px; font-weight:400; } #menu .prof .err { color:var(--low); font-weight:700; min-height:1.5em; }',
    '@media (max-width:640px) { #menu .boards { padding:16px 14px; } #menu .board th, #menu .board td { padding-left:4px; padding-right:4px; } }'
  ].join('\n');
  var st = document.createElement('style'); st.id = 'smma-extras-css'; st.textContent = CSS; document.head.appendChild(st);

  /* ---------- leaderboards ---------- */
  // The last copy on this device shows at once; a fresh one is fetched when the page has settled, at most once a minute.
  var B = null, KEY = '', AT = 0, FAIL = false, S = { sec: '', tab: 'cls', yr: '', per: 'week', kind: '', dk: '', db: '' }, KS = '';
  var FULL = false;   // the home shows the top three and the pupil's own place; one press shows every board
  function openBoards() { if (!FULL) { FULL = true; drawBoards(); } }
  function boardsHtml() { return '<section class="boards" id="boards" tabindex="-1" data-grp="Leaderboards"><h2>Leaderboards</h2><div id="boardsIn" aria-live="polite"></div></section>'; }
  function mountBoards(m, ks) {
    if (!$('boardsIn')) return;
    var k = 'lgLb:v2:' + String(m.mirror || m.email || '').toLowerCase();
    if (k !== KEY) { KEY = k; B = null; AT = 0; S.yr = ''; try { B = JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) {} }
    if (ks && ks !== KS) { KS = ks; S.sec = ks; }   // the boards follow the key stage being looked at
    drawBoards();
    if (Date.now() - AT > 60000) { AT = Date.now(); FAIL = false; setTimeout(function () {
      api('getAllLeaderboards').then(function (L) { if (k !== KEY) return; B = L; try { localStorage.setItem(k, JSON.stringify(L)); } catch (e) {} drawBoards(); },
        function () { AT = 0; FAIL = true; drawBoards(); }); }, 1200); }
  }
  // "This week" is nearly empty on a Monday and in the holidays: until the reader chooses, a week with fewer than three names gives way to all time
  function period(b) { if (!S.chose) S.per = b.week.list.length < 3 && b.all.list.length > b.week.list.length ? 'all' : 'week'; }
  function drawBoards() {
    var el = $('boardsIn'), L = B; if (!el) return;
    if (!L) { el.innerHTML = FAIL ? '<p class="muted">The leaderboards could not load.</p><p><button type="button" class="xb" data-lbretry>Try again</button></p>' : '<div class="skel"><i></i><i></i></div>'; return; }
    var secs = (L.levels || []).map(function (l) { return [l.id, l.title]; });
    if (L.ks3) secs.push(['ks3', 'Years 7 and 8']); if ((L.dict || []).length) secs.push(['dict', 'Dictation']);
    if (!secs.length) { el.innerHTML = '<p class="muted">There are no leaderboards for your year group yet.</p>'; return; }
    if (!secs.some(function (x) { return x[0] === S.sec; })) S.sec = secs[0][0];
    function set(f, items) { return items.length < 2 ? '' : '<div class="bt-set">' + items.map(function (x) { return '<button type="button" class="xb" aria-pressed="' + (S[f] === x[0]) + '" data-lb="' + f + ':' + esc(x[0]) + '">' + esc(x[1]) + '</button>'; }).join('') + '</div>'; }
    function rows() { return '<div class="bt-row">' + [].slice.call(arguments).join('') + '</div>'; }
    function table(h, list, cols) {
      if (list && !FULL) list = list.filter(function (x, i) { return i < 3 || x.me; });
      return list && list.length ? '<table class="board"><tr>' + h.map(function (y, i) { return '<th' + (i > 1 ? ' class="n"' : '') + '>' + y + '</th>'; }).join('') + '</tr>' + list.map(function (x) {
        return '<tr' + (x.me ? ' class="me"' : '') + '><td' + (x.rank <= 3 ? ' class="top3"' : '') + '>' + esc(x.rank) + '</td><td>' + esc(x.who) + (x.me ? ' (you)' : '') + '</td>' + cols(x).map(function (c) { return '<td class="n">' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>'
        : '<p class="muted">No scores yet. Be the first!</p>'; }
    var pts = function (x) { return [x.pts]; }, per = [['week', 'This week'], ['all', 'All time']], h = secs.length > 1 ? rows(set('sec', secs)) : '', note;
    if (S.sec === 'ks3') {
      var K = L.ks3, kinds = []; if (K.lat) kinds.push(['lat', 'Theory and listening']); if (K.notes) kinds.push(['notes', 'KS3 Theory']);
      if (!kinds.some(function (x) { return x[0] === S.kind; })) S.kind = kinds[0][0];
      if (['y7', 'y8', 'ks3'].indexOf(S.yr) < 0) S.yr = +K.myYear === 8 ? 'y8' : +K.myYear === 7 ? 'y7' : 'ks3';
      var kb = S.kind === 'lat' ? K.lat : K.notes; period(kb.boards[S.yr]); var list = kb.boards[S.yr][S.per].list;
      h += rows(set('kind', kinds), set('yr', [['y7', 'Year 7'], ['y8', 'Year 8'], ['ks3', 'Both']]), set('per', per)) +
        (S.kind === 'lat' ? table(['Place', 'Pupil', 'Right first time', 'Answered'], list, function (x) { return [x.pct + '%', x.n]; }) : table(['Place', 'Pupil', 'Points'], list, pts));
      note = S.kind === 'lat' ? 'Ranked by the percentage of questions right first time. You join once you have answered ' + (K.lat.min || 10) + ' questions.' : 'Points from the weekly theory units.';
    } else if (S.sec === 'dict') {
      var D = L.dict.filter(function (x) { return x.ks === S.dk; })[0] || L.dict.filter(function (x) { return x.ks === KS; })[0] || L.dict[0]; S.dk = D.ks;
      if (!D.boards[S.db]) S.db = D.mine && D.boards[D.mine] ? D.mine : 'ks';
      period(D.boards[S.db]);
      h += rows(set('dk', L.dict.map(function (x) { return [x.ks, x.title]; })), set('db', D.tabs), set('per', per)) + table(['Place', 'Pupil', 'Marks'], D.boards[S.db][S.per].list, pts);
      note = 'Only your first attempt at each dictation counts. The top 10 are shown, plus your own place.';
    } else {
      var l = L.levels.filter(function (x) { return x.id === S.sec; })[0], C = l.classes || [];   // classes: staff only, one board for each class; a pupil has "My class"
      var one = C.filter(function (x) { return x.cls === S.tab; })[0]; if (!one && !(L.cls && S.tab === 'cls')) S.tab = 'school';
      h += rows(set('tab', (L.cls ? [['cls', 'My class (' + L.cls + ')']] : []).concat([['school', 'Whole school']], C.map(function (x) { return [x.cls, x.cls]; })))) + table(['Place', 'Pupil', 'Points'], one ? one.list : S.tab === 'school' ? l.school : l.cls, pts);
      note = '1 point for each question right first time and each test question right. Retries do not score.';
    }
    if (FULL) { el.innerHTML = h + '<p class="xn">' + esc(note) + '</p>'; return; }
    var t = h.slice(h.indexOf('<table') < 0 ? h.indexOf('<p class="muted">') : h.indexOf('<table'));   // the board alone, without the choices above it
    var what = S.sec === 'ks3' ? { y7: 'Year 7', y8: 'Year 8', ks3: 'Years 7 and 8' }[S.yr] + ', ' + (S.kind === 'lat' ? 'theory and listening' : 'KS3 Theory') + (S.per === 'week' ? ', this week' : ', all time') : S.sec === 'dict' ? 'Dictation' + (S.per === 'week' ? ', this week' : ', all time') : S.tab === 'school' ? 'Whole school' : S.tab !== 'cls' ? S.tab : 'My class (' + L.cls + ')';
    el.innerHTML = '<p class="muted">' + esc(what) + '</p>' + t + '<p class="xm"><button type="button" class="xb" data-lbfull>Show all leaderboards</button></p>';
  }

  /* ---------- comments from Mr Masiyakurima: a pupil reads them under the card; in mirror view he writes them there ---------- */
  var DRAFT = {}, SAID = {}, OPEN = {};
  function idOf(url) { var x = /[?&]g=([a-z0-9]+)/.exec(url || ''); return x && x[1] !== 'portal' && x[1] !== 'staff' && x[1] !== 'assess' ? x[1] : ''; }
  function first(m) { return String(m.name || 'the pupil').trim().split(/\s+/)[0]; }
  function comment(m, url, name) {
    var id = idOf(url), f = id && m.fb && m.fb[id]; if (!id) return '';
    if (m.mirror && m.dev) { var k = m.mirror + '|' + id, open = OPEN[k] || k in DRAFT;
      return '<details class="fbe" data-fbk="' + esc(k) + '"' + (open ? ' open' : '') + '><summary>' + (f ? 'Your comment' : 'Add a comment') + '</summary><textarea rows="3" aria-label="' + esc('Comment for ' + first(m) + ' on ' + name) + '">' + esc(k in DRAFT ? DRAFT[k] : f ? f.c : '') +
        '</textarea><button type="button" class="xb" data-fbsave="' + esc(id) + '" data-nm="' + esc(name) + '">Save</button><span class="xn" role="status">' + esc(SAID[k] || (f ? (f.q ? 'Saved ' + f.at + '. Goes in the 4pm email' : 'Saved ' + f.at + '. Emailed') : '')) + '</span></details>'; }
    return f ? '<div class="fbn"><b>Comment from Mr Masiyakurima' + (f.at ? ', ' + esc(f.at) : '') + '</b><p>' + esc(f.c) + '</p></div>' : '';
  }
  function mirrorTools(m) { return m.mirror && m.dev ? '<button type="button" data-fbnow>Email ' + esc(first(m)) + '\u2019s comments now</button>' : ''; }
  function M() { var L = window.SMMA_MENU && window.SMMA_MENU.last; return L && L[0]; }

  /* ---------- answers a pupil asked him to check ---------- */
  function checks(m) {
    var L = (m && m.disputes) || []; if (!L.length || (m.staff && !m.mirror)) return '';
    return '<section class="panel xp"><h2>Answers you asked Mr Masiyakurima to check</h2><ul class="lines">' + L.slice(0, 6).map(function (x) {
      return '<li>' + esc(x.work) + (x.n ? ', question ' + esc(x.n) : '') + ': \u201c' + esc(x.ans) + '\u201d. ' + (x.status === 'Open' ? 'Waiting to be checked.' : x.status === 'Accepted' ? 'Accepted. Your mark has been added.' : 'Checked. ' + esc(x.reason || 'Have another look at the mark scheme answer.') + (x.ms ? ' The mark scheme says: ' + esc(x.ms) : '')) + '</li>'; }).join('') + '</ul></section>';
  }

  /* ---------- teacher: disputed answers and lesson resources ---------- */
  var DIS = null, disOpen = false, disErr = '', WHY = {}, LES = null;
  function teacherCards(m) {
    if (!m.dev || m.mirror) return [];
    return ['<li><button type="button" class="rc" data-dis aria-expanded="' + disOpen + '"><span class="nm">Disputed answers</span><span class="by">Answers pupils have asked you to check.</span>' + (DIS && DIS.open.length ? '<span class="meta">' + DIS.open.length + ' to decide</span>' : '') + '</button></li>'];
  }
  function teacherPanel(m) {
    if (!m.dev || m.mirror) return '';
    var les = LES && LES.length ? '<details class="more"><summary>Lesson resources</summary><ul class="tasks">' + LES.map(function (x) {
      return '<li><button type="button" class="task" data-go="' + esc(window.SMMA_CONFIG.execUrl + '?view=lesson&r=' + encodeURIComponent(x.id)) + '"><span class="tx"><b>' + esc(x.title) + '</b><span>' + esc(x.cls + ': ' + x.blurb) + '</span></span><span class="when">' + esc(x.n) + ' steps</span></button></li>'; }).join('') + '</ul></details>' : '';
    return '<div id="disp"></div>' + les;
  }
  var FC = '', FW = '';
  function msText(m) {
    if (!m) return '<p class="muted">The mark scheme for this question could not be read.</p>';
    function or(l) { return esc(l[0]) + (l.length > 1 ? ' <span class="muted">or ' + l.slice(1).map(esc).join(', ') + '</span>' : ''); }
    return '<div class="ms"><b>Mark scheme' + (m.marks > 1 ? ' (' + m.marks + ' marks)' : ' (1 mark)') + '</b>' +
      (m.points ? '<p>One mark for each of these' + (m.ordered ? ', in this order' : '') + ':</p><ol>' + m.points.map(function (l) { return '<li>' + or(l) + '</li>'; }).join('') + '</ol>'
        : '<p>' + esc(m.answer) + '</p>' + (m.accept.length ? '<p>Also accepted: ' + m.accept.map(esc).join(', ') + '</p>' : '')) +
      (m.no && m.no.length ? '<p>Not accepted: ' + m.no.map(esc).join(', ') + '</p>' : '') + (m.exp ? '<p class="muted">' + esc(plain(m.exp)) + '</p>' : '') + '</div>';
  }
  function pickList(id, label, all, cur) { return all.length < 2 ? '' : '<label>' + label + '<select id="' + id + '"><option value="">All</option>' + all.map(function (x) { return '<option' + (x === cur ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select></label>'; }
  function uniq(a) { return a.filter(function (x, i) { return x && a.indexOf(x) === i; }).sort(); }
  // 22 Dec 2026: decisions already made, one entry for each question and wording, each of which can be changed
  var DEC = [], ED = '', DOPEN = false, DQ = '', SAIDD = {}, NONE = 'Tick at least one part to accept.';
  function groupDecided(H) {
    var by = {}, out = [];
    H.forEach(function (h, i) { var k = h.group || 'row' + i, g = by[k]; if (!g) { g = by[k] = { h: h, key: k, who: [], can: !!h.group }; out.push(g); }
      if (h.status === 'Accepted' && g.h.status !== 'Accepted') g.h = h; g.who.push(h.name + (h.cls ? ' (' + h.cls + ')' : '')); });
    return out;
  }
  function decidedHtml() {
    DEC = groupDecided(DIS.history); if (!DEC.length) return '';
    return '<details class="more" id="disDone"' + (DOPEN ? ' open' : '') + '><summary>Decided</summary><div class="xf"><input type="search" id="disQ" aria-label="Find a decided answer" placeholder="Find a pupil, answer or set work" value="' + esc(DQ) + '"></div>' + DEC.map(function (g, i) {
      var h = g.h, yes = h.status === 'Accepted', open = ED === g.key;
      return '<div class="dcd" data-h="' + i + '"><p><b>\u201c' + esc(h.ans) + '\u201d: ' + esc(h.status.toLowerCase()) + '</b>' + (h.credited ? ', ' + esc(h.credited) + ' answers credited' : '') + '</p>' + (h.reason ? '<p>Reason: ' + esc(h.reason) + '</p>' : '') +
        '<p>' + esc(h.work) + (h.n ? ', question ' + esc(h.n) : '') + (h.q ? ': ' + esc(plain(h.q)) : '') + '</p><p class="muted">' + esc(g.who.join(', ')) + '</p>' + msText(h.ms) +
        (!g.can ? '' : !open ? '<button type="button" class="xb" data-ded>Change decision</button>' :
          '<p>' + (yes ? 'Rejecting takes this wording out of the mark scheme and takes back the marks it earned.' : 'Accepting adds this wording to the mark scheme and credits every pupil who wrote it.') + '</p>' + (yes ? '' : partsHtml(h.parts)) +
          '<div class="xf"><input type="text" class="dwhy" maxlength="200" aria-label="Reason, shown to the pupil" placeholder="Reason (optional, shown to the pupil)" value="' + esc(h.reason || '') + '">' +
          (yes ? '<button type="button" class="xb main" data-dch="reject">Change to rejected</button>' : '<button type="button" class="xb main" data-dch="accept">Change to accepted</button><button type="button" class="xb" data-dch="reject">Save reason</button>') +
          '<button type="button" class="xb" data-ded>Cancel</button></div>') + '<p class="xn" role="status">' + esc(SAIDD[g.key] || '') + '</p></div>'; }).join('') + '</details>';
  }
  function findDecided() { var q = DQ.trim().toLowerCase(); [].forEach.call(document.querySelectorAll('#disp .dcd'), function (d) { var g = DEC[+d.getAttribute('data-h')]; d.hidden = !!q && (g.h.ans + ' ' + g.h.work + ' ' + g.who.join(' ')).toLowerCase().indexOf(q) < 0; }); }
  // an answer worth more than one mark: he ticks the parts that earn one
  function partsHtml(P) {
    return !P ? '' : '<fieldset class="dpt"><legend>Accept gives a mark for each part you tick</legend>' + P.map(function (p) {
      return '<label><input type="checkbox" data-part="' + p.i + '"' + (p.ok ? ' checked disabled' : ' checked') + '> \u201c' + esc(p.text) + '\u201d' + (p.ok ? ' <span class="muted">(already has its mark)</span>' : '') + '</label>'; }).join('') + '</fieldset>';
  }
  function ticked(box) { var a = box.querySelectorAll('[data-part]:not(:disabled)'); return a.length ? [].filter.call(a, function (x) { return x.checked; }).map(function (x) { return +x.getAttribute('data-part'); }) : null; }
  function drawDis() {
    var el = $('disp'); if (!el) return; if (!disOpen) { el.innerHTML = ''; return; }
    if (!DIS) { el.innerHTML = '<section class="panel xp"><h2>Disputed answers</h2>' + (disErr ? '<p class="muted">' + esc(disErr) + '</p>' : '<div class="skel"><i></i><i></i></div>') + '</section>'; return; }
    el.innerHTML = '<section class="panel xp"><h2>Disputed answers</h2><p class="muted">Accept adds the wording to the mark scheme, credits every pupil who wrote it and marks it right from now on.</p>' +
      (DIS.open.length ? '<div class="xf fl">' + pickList('disC', 'Class', uniq([].concat.apply([], DIS.open.map(function (g) { return g.pupils.map(function (p) { return p.cls; }); }))), FC) + pickList('disW', 'Set work', uniq(DIS.open.map(function (g) { return g.work; })), FW) + '</div>' + DIS.open.map(function (g, i) {
        if ((FW && g.work !== FW) || (FC && !g.pupils.some(function (p) { return p.cls === FC; }))) return '';
        return '<div class="dis" data-i="' + i + '"><p><b>' + g.pupils.length + (g.pupils.length > 1 ? ' pupils' : ' pupil') + ' wrote \u201c' + esc(g.ans) + '\u201d</b></p><p>' + esc(g.work) + (g.n ? ', question ' + esc(g.n) : '') + (g.bars ? ', ' + esc(g.bars.charAt(0).toLowerCase() + g.bars.slice(1)) : '') + ': ' + esc(plain(g.q)) + '</p>' +
          msText(g.ms) + (g.why && !/^Not close/.test(g.why) ? '<p class="muted">Why it is close: ' + esc(g.why) + '</p>' : '') +
          '<p class="muted">' + g.pupils.map(function (p) { return esc(p.name) + (p.cls ? ' (' + esc(p.cls) + ')' : ''); }).join(', ') + '</p>' +
          '<div class="dsc">' + (g.score || []).map(function (f) { return '<img alt="Score extract" data-g="' + esc(g.gid) + '" data-f="' + esc(f) + '">'; }).join('') + '</div>' +
          partsHtml(g.parts) + '<div class="xf"><button type="button" class="xb main" data-dec="accept">Accept</button><input type="text" aria-label="Reason, shown to the pupil" placeholder="Reason (optional, shown to the pupil)" value="' + esc(WHY[g.group] || '') + '"><button type="button" class="xb" data-dec="reject">Reject</button></div><p class="xn" role="status"></p></div>'; }).join('')
        : '<p class="clear">Nothing is waiting for you.</p>') +
      decidedHtml() + '</section>';
    findDecided();
    [].forEach.call(el.querySelectorAll('.dis'), function (d) {   // the bars themselves, cut from the Anthology page (crops.js)
      var g = DIS.open[+d.getAttribute('data-i')], sb = d.querySelector('.dsc'); if (!sb) return;
      var get = function (a, f) { return api('getScore', a, f); };
      var old = function () { [].forEach.call(sb.querySelectorAll('img[data-f]'), function (i) { get(i.getAttribute('data-g'), i.getAttribute('data-f')).then(function (s) { i.src = s; }, function () { i.remove(); }); }); };
      if (!window.SMMA_X) return old();
      SMMA_X.map(g.gid).then(function (X) { var r = SMMA_X.find(X, g.qid || String(g.group || '').split('|')[1], g.score); if (r && r.l) { sb.innerHTML = SMMA_X.html(g.gid, r, 'Score extract'); SMMA_X.fill(sb, get); } else old(); });
    });
  }
  function loadDis() { disErr = ''; api('getDisputes').then(function (d) { DIS = d; drawDis(); }, function (e) { disErr = 'The list could not load. ' + msg(e); drawDis(); }); }

  /* ---------- after every draw of the home ---------- */
  function mount(m, ks, live) {
    if (!live) return; mountBoards(m, ks); drawDis();
    if (m.dev && !m.mirror && LES === null) { LES = []; api('getTeacherLessons').then(function (l) { LES = l || []; if (LES.length && window.SMMA_MENU.last && !document.body.classList.contains('paged')) window.SMMA_MENU.redraw(); }, function () {}); }
  }
  document.addEventListener('input', function (ev) {
    var t = ev.target, d; if (t.id === 'disQ') { DQ = t.value; findDecided(); return; } d = t.closest && t.closest('#menu [data-fbk]'); if (d) { DRAFT[d.getAttribute('data-fbk')] = t.value; return; }
    d = t.closest && t.closest('#menu .dis'); if (d && DIS && !t.hasAttribute('data-part')) WHY[DIS.open[+d.getAttribute('data-i')].group] = t.value;
  });
  document.addEventListener('change', function (ev) { var t = ev.target; if (t.id === 'disC') FC = t.value; else if (t.id === 'disW') FW = t.value; else return; drawDis(); var k = $(t.id); if (k) k.focus(); });
  document.addEventListener('toggle', function (ev) { var k = ev.target.getAttribute && ev.target.getAttribute('data-fbk'); if (k) OPEN[k] = ev.target.open; if (ev.target.id === 'disDone') DOPEN = ev.target.open; }, true);
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest && ev.target.closest('#menu [data-lb],#menu [data-lbfull],#menu [data-lbretry],#menu [data-fbsave],#menu [data-fbnow],#menu [data-dis],#menu [data-dec],#menu [data-ded],#menu [data-dch]'); if (!t) return;
    var m = M() || {}, p, s;
    if (t.hasAttribute('data-lbfull')) { openBoards(); s = document.querySelector('#boardsIn [data-lb]'); if (s) s.focus({ preventScroll: true }); return; }
    if (t.hasAttribute('data-lb')) { p = t.getAttribute('data-lb').split(':'); S[p[0]] = p[1]; if (p[0] === 'per') S.chose = true; drawBoards(); s = document.querySelector('#boardsIn [data-lb="' + p.join(':') + '"]'); if (s) s.focus({ preventScroll: true }); return; }
    if (t.hasAttribute('data-lbretry')) { AT = 0; FAIL = false; return mountBoards(m, KS); }
    if (t.hasAttribute('data-dis')) { disOpen = !disOpen; t.setAttribute('aria-expanded', disOpen); drawDis(); if (disOpen) loadDis(); return; }
    if (t.hasAttribute('data-fbnow')) { p = t.textContent; t.disabled = true; t.textContent = 'Sending\u2026';
      return api('sendFeedbackNow', m.mirror).then(function (r) { Object.keys(m.fb || {}).forEach(function (k) { m.fb[k].q = false; }); t.textContent = r && r.comments ? 'Sent: ' + r.comments + (r.comments > 1 ? ' comments' : ' comment') : 'Nothing was waiting to send'; }, function (e) { t.disabled = false; t.textContent = p; alert('That did not send. ' + msg(e)); }); }
    if (t.hasAttribute('data-fbsave')) {
      var box = t.closest('[data-fbk]'), key = box.getAttribute('data-fbk'), id = t.getAttribute('data-fbsave'), txt = box.querySelector('textarea').value; s = box.querySelector('[role=status]'); t.disabled = true; s.textContent = 'Saving\u2026';
      return api('saveFeedback', m.mirror, id, t.getAttribute('data-nm'), txt).then(function (r) { m.fb = m.fb || {}; if (r.c) m.fb[id] = { c: r.c, at: r.at, q: r.q }; else delete m.fb[id];
        if (DRAFT[key] === txt) delete DRAFT[key]; SAID[key] = !r.c ? 'Comment removed' : r.q ? 'Saved. ' + first(m) + ' gets it in ' + r.when : 'Saved. Nothing new to email'; t.disabled = false; s.textContent = SAID[key]; },
        function (e) { t.disabled = false; s.textContent = 'Not saved: ' + msg(e); });
    }
    var hd = t.closest('.dcd');
    if (hd) {
      var hg = DEC[+hd.getAttribute('data-h')], hi = hd.getAttribute('data-h'), to = t.getAttribute('data-dch'), hb = hd.querySelectorAll('button'), from = hg.h.status;
      if (!to) { ED = ED === hg.key ? '' : hg.key; delete SAIDD[hg.key]; drawDis(); s = document.querySelector('#disp .dcd[data-h="' + hi + '"] ' + (ED ? '.dwhy' : '[data-ded]')); if (s) s.focus(); return; }
      p = hd.querySelector('.dwhy').value; s = hd.querySelector('[role=status]'); var hp = ticked(hd); if (to === 'accept' && hp && !hp.length) { s.textContent = NONE; return; } [].forEach.call(hb, function (b) { b.disabled = true; }); s.textContent = 'Saving\u2026';
      return api('changeDispute', hg.key, to, p, hp).then(function (r) { r = r || {};
        SAIDD[hg.key] = to === 'accept' ? 'Changed to accepted. Answers credited: ' + (r.credited || 0) + '.' : from === 'Accepted' ? 'Changed to rejected. Marks taken back: ' + (r.removed || 0) + '.' : 'Reason saved.';
        s.textContent = SAIDD[hg.key]; ED = ''; loadDis(); },
        function (e) { s.textContent = 'Not saved: ' + msg(e); [].forEach.call(hb, function (b) { b.disabled = false; }); });
    }
    var d = t.closest('.dis'), g = DIS.open[+d.getAttribute('data-i')], dec = t.getAttribute('data-dec'), bs = d.querySelectorAll('button'), i; s = d.querySelector('[role=status]'); var pt = ticked(d); if (dec === 'accept' && pt && !pt.length) { s.textContent = NONE; return; }
    for (i = 0; i < bs.length; i++) bs[i].disabled = true; s.textContent = 'Saving\u2026';
    api('decideDispute', g.group, dec, WHY[g.group] || '', pt).then(function (r) { s.textContent = dec === 'accept' ? 'Accepted. ' + ((r && r.credited) || 0) + ' answers credited.' : 'Rejected.'; delete WHY[g.group]; setTimeout(loadDis, 1200); },
      function (e) { s.textContent = 'Not saved: ' + msg(e); for (i = 0; i < bs.length; i++) bs[i].disabled = false; });
  });

  /* ---------- first visit: an account the class lists cannot match says who it is; Mr Masiyakurima then confirms it ---------- */
  var YEARS = ['Year 7', 'Year 8', 'Year 9', 'Year 10', 'Year 11', 'Year 12', 'Year 13'];
  function profile(m, done) {
    var yr = m.year || '', cc = '', off = '', nm = m.name || '', P = { names: {}, waiting: null }, host = $('menu'), err = '';
    function draw() {
      var list = (m.classes || []).filter(function (c) { return c.year === yr; }), W = P.waiting;
      host.innerHTML = '<div class="wrap"><section class="panel prof"><h2>Tell us who you are</h2><p class="muted">Signed in as ' + esc(m.email) + '. You only do this once.</p>' +
        (W ? '<p><b>' + (W.rejected ? 'Mr Masiyakurima could not confirm your last request.' : 'Your request is waiting for Mr Masiyakurima to check it.') + '</b> ' + (W.official ? esc(W.official) + '. ' : '') + (W.rejected ? 'Check your details and send it again, or speak to him in your lesson.' : 'Your games open as soon as he confirms it.') + '</p>' : '') +
        '<div class="xf"><label>Your first name and surname<input id="pfName" type="text" autocomplete="name" value="' + esc(nm) + '"></label>' +
        '<label>Your year group<select id="pfYear"><option value="">Choose your year</option>' + YEARS.map(function (y) { return '<option' + (y === yr ? ' selected' : '') + '>' + y + '</option>'; }).join('') + '</select></label>' +
        (yr ? list.length ? '<label>Your music class<select id="pfCls"><option value="">Choose your class</option>' + list.map(function (c) { return '<option value="' + esc(c.code) + '"' + (c.code === cc ? ' selected' : '') + '>' + esc(c.code + (c.course ? ', ' + c.course : '')) + '</option>'; }).join('') + '</select></label>'
          : '<p>There is no music class for ' + esc(yr) + ' on the list. Please speak to Mr Masiyakurima.</p>' : '') +
        (cc ? '<label>Your name on the class list<select id="pfOff"><option value="">Choose your name</option>' + (P.names[cc] || []).map(function (n) { var v = n + ' \u00b7 ' + cc; return '<option value="' + esc(v) + '"' + (v === off ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '<option value="-"' + (off === '-' ? ' selected' : '') + '>My name is not on this list</option></select></label><button type="button" class="xb main" id="pfGo">Save</button>' : '') +
        '</div><p class="err" role="alert">' + esc(err) + '</p></section></div>';
      $('pfName').oninput = function () { nm = this.value; };
      $('pfYear').onchange = function () { yr = this.value; cc = off = err = ''; draw(); $('pfYear').focus(); };
      if ($('pfCls')) $('pfCls').onchange = function () { cc = this.value; off = err = ''; draw(); $('pfCls').focus(); };
      if ($('pfOff')) $('pfOff').onchange = function () { off = this.value; if (off && off !== '-' && !nm.trim()) { nm = off.split(' \u00b7 ')[0]; $('pfName').value = nm; } };
      if ($('pfGo')) $('pfGo').onclick = function () {
        if (!off) { err = 'Choose your name from the list, or \u201cMy name is not on this list\u201d.'; return draw(); }
        var b = this; b.disabled = true; b.textContent = 'Saving\u2026';
        api('setProfile', nm.trim(), yr, cc, off === '-' ? '' : off).then(function () { host.innerHTML = '<div class="wrap"><div class="skel" style="margin-top:40px"><i></i><i></i></div></div>'; done(); },
          function (e) { err = msg(e); api('profileMenu').then(function (x) { P = x || P; draw(); }, draw); });
      };
    }
    draw(); api('profileMenu').then(function (x) { P = x || P; draw(); }, function () {});
  }

  window.SMMA_EXTRA = { boardsHtml: boardsHtml, comment: comment, mirrorTools: mirrorTools, checks: checks, teacherCards: teacherCards, teacherPanel: teacherPanel, mount: mount, profile: profile, openBoards: openBoards };
})();
