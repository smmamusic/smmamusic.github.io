/* SMMA Music – games menu, drawn in the app (8 Dec 2026)
   Reads only: getMenu() and getPuzzleMenu(), the same server functions the old menu and the puzzles page use.
   Nothing is saved from this screen. Every game still opens its own Apps Script page, which saves answers as before.
   SMMA_MENU.draw(menu, puzzles, live) – live=false means a copy kept on this device (drawn without name or progress). */
(function () {
  var C = window.SMMA_CONFIG, BASE = C.execUrl, el = null, pick = '';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function link(q) { return BASE + (q ? '?' + q : ''); }
  function g(id) { return link('g=' + encodeURIComponent(id)); }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (x) { return null; } }

  function tile(url, name, by, right) {
    return '<li><button type="button" class="tile" data-go="' + esc(url) + '"><span class="tx"><span class="nm">' + esc(name) + '</span>' +
      (by ? '<span class="by">' + esc(by) + '</span>' : '') + '</span>' + (right ? '<span class="pr">' + right + '</span>' : '') + '<span class="go" aria-hidden="true">›</span></button></li>';
  }
  function list(h, items) { return items.length ? (h ? '<h3>' + esc(h) + '</h3>' : '') + '<ul class="tiles">' + items.join('') + '</ul>' : ''; }
  function prog(m, x, live) {
    var p = live && (m.prog || {})[x.id];
    if (!p) return x.n ? esc(x.n) + ' questions' : '';
    var pc = p.total ? Math.round(100 * p.answered / p.total) : 0;
    return '<b>' + esc(p.answered) + ' of ' + esc(p.total) + '</b> answered' + (p.grade && p.grade !== '–' ? ', grade <b>' + esc(p.grade) + '</b>' : '') +
      '<span class="bar"><i style="width:' + Math.max(0, Math.min(100, pc)) + '%"></i></span>';
  }
  function short(t) { return String(t || '').replace(/ Listening Challenge$/, ''); }

  function levels(m, P, live) {
    var out = [], games = m.games || [], sets = (P && P.sets) || [];
    var puzz = function (lvl) {
      var s = sets.filter(function (x) { return x.level === lvl; });
      return s.length ? [tile(g('puzzles'), 'Set-work puzzles', 'Crossword, Connections, Wordle and Word search for ' + s.map(function (x) { return x.work.split(' · ')[0]; }).filter(function (v, i, a) { return a.indexOf(v) === i; }).join(', ') + '. Practice only.', '')] : [];
    };
    // 18 Dec 2026 (Ngoni): its own menu, first. 19 Dec 2026: called KS3 Theory (it was Note Names)
    if (m.notes) out.push({ k: 'notes', tab: 'KS3 Theory', h: 'KS3 Theory', d: 'Years 7 and 8 · one new unit every Monday · ' + m.notes.mins + ' minutes', parts: [
      list('', [tile(g('notes'), m.notes.title, 'Read this week’s new ideas, then play for ' + m.notes.mins + ' minutes: notes, rhythm, keys, chords and cadences. Every unit is listed; score 80% on a unit to try the next one early.', '')])] });
    // 18 Dec 2026 (Ngoni): GCSE Theory (Years 10 and 11) is its own menu too, like KS3 Theory
    if (m.gtheory) out.push({ k: 'gtheory', tab: 'GCSE Theory', h: 'GCSE Theory', d: 'Years 10 and 11 · Grade 5 theory and the GCSE word list · ' + m.gtheory.mins + ' minutes', parts: [
      list('', [tile(g('gtheory'), m.gtheory.title, 'Read the new ideas, then play for ' + m.gtheory.mins + ' minutes: clefs, keys, intervals, chords, inversions, cadences and progressions. Every unit is listed; score 80% on a unit to try the next one early. Year 11: every unit is open for revision.', '')])] });
    if (m.lat || m.notes) out.push({ k: 'ks3', tab: 'Years 7 and 8', h: 'Years 7 and 8', d: 'Listening and dictation', parts: [
      list('', [].concat(m.lat ? m.lat.games.map(function (x) { return tile(g(x.id), x.title, x.by, ''); }) : [],
        [tile(g('dictation'), 'Dictation', 'Melodic and rhythmic dictation, with Kodály names.', '')]))] });   // 11 Dec 2026: dictation.html
    var gc = games.filter(function (x) { return x.level === 'gcse'; });
    if (gc.length || m.compose || m.vocab) out.push({ k: 'gcse', tab: 'GCSE', h: 'GCSE', d: 'Pearson Edexcel 1MU0', parts: [
      list('Dictation', [tile(g('dictation'), 'Dictation', 'Melodic and rhythmic dictation, set out like Question 7.', '')]),
      list('Listening games', gc.map(function (x) { return tile(g(x.id), short(x.title), x.work, prog(m, x, live)); })),
      list('Interactive games', [].concat(
        P && P.krillionGcse ? [tile(P.krillionGcse, 'Music Krillion', 'Set-work listening and every term in the GCSE glossary. Type any correct answer: the rarer it is, the deeper you dive.', '')] : [],
        puzz('gcse'),
        m.live ? [tile(g('live'), 'Live Quiz', 'Play live in class with a PIN, or take on a challenge your teacher has set. Practice only.', '')] : [])),
      list('Vocabulary and composing', [].concat(
        m.vocab ? [tile(g('vocab'), 'Vocabulary Games', 'Every key term, Section A and B exam-style questions, guide sheets and essay tools.', '')] : [],
        m.compose ? [tile(g('compose'), 'Composition Planner', 'Plan your free composition stage by stage. Your teacher reads it and leaves feedback.', '')] : []))] });
    var al = games.filter(function (x) { return x.level === 'alevel'; });
    if (al.length) out.push({ k: 'alevel', tab: 'A level', h: 'A level', d: 'Pearson Edexcel 9MU0', parts: [
      list('Dictation', [tile(g('dictation'), 'Dictation', 'Melodic and rhythmic dictation, set out like Question 4.', '')]),
      list('Listening games', al.map(function (x) { return tile(g(x.id), short(x.title), x.work, prog(m, x, live)); })),
      list('Interactive games', [].concat(
        P && P.krillion ? [tile(P.krillion, 'Music Krillion', 'Seven set-work questions a day. Type any correct answer: the rarer it is, the deeper you dive.', '')] : [],
        puzz('alevel'),
        m.live ? [tile(g('live'), 'Live Quiz', 'Play live in class with a PIN, or take on a challenge your teacher has set. Practice only.', '')] : [])),
      list('Timed papers and tests', [].concat(
        m.oola !== false ? [tile(g('oola'), 'Y13 OOLA', 'Seven A level set works in 50 minutes. One sitting.', '')] : [],
        m.oola13t ? [tile(g('oola13t'), 'Y13 OOLA – Cadences and Intervals', 'Theory only. Typed answers, you mark your own. One hour, one sitting.', '')] : [],
        m.oola12 ? [tile(g('oola12'), 'Y12 OOLA', 'On Wenlock Edge and Psycho. Written answers, 55 minutes, one sitting.', '')] : [],
        m.theory ? [tile(g('theory'), 'Harmony and Tonality tests', 'Cadences, chords, keys and modes. Typed answers, 14 timed tests.', '')] : []))] });
    return out;
  }

  function draw(m, P, live) {
    el = el || document.getElementById('menu');
    if (!m) return;
    var L = levels(m, P, live);
    var yr = (String(m.year || m.cls || '').match(/\d+/) || [])[0], mine = yr ? ({ 7: 'notes', 8: 'notes', 9: 'ks3', 10: 'gcse', 11: 'gcse', 12: 'alevel', 13: 'alevel' })[yr] : '';
    if (!pick) pick = ls('smma-menu-ks') || '';
    if (!L.some(function (l) { return l.k === pick; })) pick = ((L.filter(function (l) { return l.k === mine; })[0]) || L[0] || {}).k || '';
    var cur = L.filter(function (l) { return l.k === pick; })[0];
    var who = live && m.name ? '<p class="who">Signed in as <b>' + esc(m.name) + '</b>' + (m.cls ? ', ' + esc(m.cls) : '') + (m.mirror ? ' <span class="mir">mirror view</span>' : '') + '</p>' : '';
    var todo = live && m.todo && m.todo.length ? '<section class="todo"><h3>To do</h3><ul>' + m.todo.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></section>' : '';
    var foot = [tile(link('p=home'), 'My portal', 'Grades, topics to revisit and upcoming tasks', ''),
      tile(link('g=games&full=1&lb=1'), 'Leaderboards', 'School and class leaderboards', '')];
    if (live && m.staff) foot.push(tile(g('staff'), 'Staff area', 'Classes, tasks and marking', ''));
    // 14 Dec 2026 (UI review): the games menu had no way back except a tile at the very bottom – Home and Hand in work now sit at the top, as on every other page
    var nav = '<nav class="mnav" aria-label="Main"><button type="button" data-go="' + esc(link('')) + '">Home</button>' + (live && !m.staff && yr && +yr < 10 ? '' : '<button type="button" data-go="' + esc(link('g=portal')) + '">Hand in work</button>') + '</nav>';   // 15 Dec 2026: Hand in work is for Years 10, 12 and 13
    el.innerHTML = '<header class="top"><img src="icon.svg" alt=""><div class="tw"><h1>SMMA Music</h1>' + who + '</div>' + nav + '</header>' + todo +
      (L.length > 1 ? '<div class="ks" role="tablist">' + L.map(function (l) { return '<button type="button" role="tab" aria-selected="' + (l.k === pick) + '" class="' + (l.k === pick ? 'on' : '') + '" data-k="' + l.k + '">' + esc(l.tab) + '</button>'; }).join('') + '</div>' : '') +
      (cur ? '<div class="lvl"><h2>' + esc(cur.h) + '</h2><p>' + esc(cur.d) + '</p></div>' + cur.parts.join('') : '<p class="note">No games are open for your year group yet.</p>') +
      list('More', foot) + (live ? '' : '<p class="note" id="sync">Updating…</p>');
  }

  document.addEventListener('click', function (ev) {
    var t = ev.target.closest && ev.target.closest('#menu [data-k],#menu [data-go]'); if (!t) return;
    if (t.dataset.k) { pick = t.dataset.k; ls('smma-menu-ks', pick); if (window.SMMA_MENU.last) draw.apply(null, window.SMMA_MENU.last); return; }
    if (t.dataset.go && window.SMMA_OPEN) window.SMMA_OPEN(t.dataset.go);
  });

  window.SMMA_MENU = { draw: function (m, P, live) { window.SMMA_MENU.last = [m, P, live]; draw(m, P, live); }, last: null };
})();
