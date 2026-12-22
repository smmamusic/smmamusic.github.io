/* SMMA Music – tools for test accounts only (22 Dec 2026, Ngoni). Pupils never load this file and the server checks again.
   A bar at the foot of the page: skip a question, go to any unit, stage, question or test, and end at any point.
   - Harmony and Tonality tests (theory.html): the server's testTheory (Theory.gs) moves the test account's own sitting.
     Those sittings are kept in the "test" tabs, never with the pupils' marks.
   - KS3 Theory and GCSE Theory (loaded by units-list.js): every unit opens as a preview, which saves nothing. */
(function () {
  var MODE = window.SMMA_TESTER; if (!MODE || window.__tester) return; window.__tester = 1;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function el(id) { return document.getElementById(id); }
  function opts(a, v) { return a.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (String(x[0]) === String(v) ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join(''); }
  function bar(html) {
    var b = el('tst');
    if (!b) {
      b = document.createElement('div'); b.id = 'tst'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Test account tools');
      b.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:50;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;padding:8px 12px;background:var(--surface,#fff);color:var(--ink,#1b2130);border-top:2px solid var(--accent,#a3172e);font-size:15px';
      document.body.appendChild(b); document.body.style.paddingBottom = '130px';
    }
    b.innerHTML = '<b>Test account</b>' + html;
    [].forEach.call(b.querySelectorAll('select'), function (s) { s.style.cssText = 'font:inherit;min-height:44px;max-width:min(320px,90vw);padding:0 8px;border-radius:6px;border:1px solid var(--line,#ccc)'; });
    // the light / dark switch sits above the bar, never on it
    var c = el('tstCss'); if (!c) { c = document.createElement('style'); c.id = 'tstCss'; document.head.appendChild(c); }
    c.textContent = '#tst .btn{padding:8px 14px;min-height:44px;font-size:15px}.lg-theme{bottom:' + (b.offsetHeight + 8) + 'px!important}';
    c.textContent = c.textContent.replace(/bottom:\d+/, 'bottom:' + (b.offsetHeight + 8));
    return b;
  }
  function hide() { var b = el('tst'); if (b) { b.remove(); var c = el('tstCss'); if (c) c.remove(); document.body.style.paddingBottom = ''; } }
  function btn(act, text) { return '<button type="button" class="btn ghost" data-t="' + act + '">' + text + '</button>'; }

  /* ---------- Harmony and Tonality tests ---------- */
  if (MODE === 'tests') {
    var TESTS = null, asking = false, busy = false, was = '';
    var call = function (act, arg) { return new Promise(function (ok, no) { google.script.run.withSuccessHandler(ok).withFailureHandler(no).testTheory(act, arg === undefined ? null : arg); }); };
    var go = function (act, arg) {
      if (busy) return; busy = true; [].forEach.call(el('tst').querySelectorAll('button,select'), function (x) { x.disabled = true; });
      call(act, arg).then(function (st) { busy = false; was = ''; window.show(st); }, function (e) { busy = false; was = ''; alert('That did not work: ' + (e && e.message || e)); });
    };
    // port.js writes the page over this one, so look for its screens rather than waiting for an event
    setInterval(function () {
      var app = el('app'); if (busy || !app || typeof window.show !== 'function' || !window.google || !google.script) return;
      var on = app.querySelector('#parts,#next'), h = on ? app.querySelector('.head .note').textContent : '';
      if (!on) { was = ''; return hide(); }
      if (!TESTS) { if (!asking) { asking = true; call('info').then(function (r) { TESTS = r.tests; }, function () { setTimeout(function () { asking = false; }, 5000); }); } return; }
      var key = h + (app.querySelector('#parts') ? 'q' : 'f'); if (key === was && el('tst')) return; was = key;
      var m = /^(.*) · Question (\d+) of (\d+)/.exec(h) || [], t = TESTS.filter(function (x) { return x.title === m[1]; })[0] || {}, qs = [];
      for (var i = 1; i <= +m[3]; i++) qs.push([i - 1, 'Question ' + i]);
      var b = bar(btn('back', 'Previous question') + '<select data-s="go" aria-label="Go to a question">' + opts(qs, m[2] - 1) + '</select>' + btn('skip', 'Skip question') +
        '<select data-s="test" aria-label="Go to another test">' + opts(TESTS.map(function (x) { return [x.id, 'Test ' + x.no + ': ' + x.title]; }), t.id) + '</select>' + btn('end', 'End and see results') + btn('menu', 'End and see all tests'));
      b.onclick = function (e) { var x = e.target.closest('[data-t]'); if (x) go(x.getAttribute('data-t')); };
      b.onchange = function (e) { var x = e.target; go(x.getAttribute('data-s'), x.value); };
    }, 300);
    return;
  }

  /* ---------- KS3 Theory and GCSE Theory ---------- */
  // Works the page's own "Try any unit" controls (#pvW unit, #pvS stage, #pvG open) and its Back link, which only test accounts are sent.
  var AT = null, UNITS = '', shown = '';   // AT: the unit open as a preview, or null
  function pick(u) { var w = el('pvW'); if (!w) { var k = el('bk'); if (k) k.click(); w = el('pvW'); } if (!w) return false; w.value = u; UNITS = w.innerHTML; return true; }
  function open(u, st) { if (!pick(u)) return; el('pvS').value = String(Math.min(5, Math.max(1, +st || 1))); el('pvG').click(); }
  function leave() { AT = null; el('fBack').click(); document.body.classList.remove('focus'); el('fbar').hidden = true; hide(); }
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#pvG,#pvP')) { AT = el('pvW').value; UNITS = el('pvW').innerHTML; } }, true);
  function stage() { return +el('sStage').textContent || 1; }
  function api() { var a = arguments; return window.SMMA_API_P.then(function (A) { return A.call.apply(null, a); }); }
  function endLive(x) {   // a timed go started with the Start button: its answers are in the test log
    var s = stage(); x.disabled = true; x.textContent = 'Ending\u2026';
    (/gtheory/.test(location.pathname) ? api('getGcseTheory').then(function (d) { return d.sid && !d.finished ? api('finishGcseTheory', d.sid, [], s) : null; }) : api('finishNotes', [], s))
      .then(function () { location.reload(); }, function (er) { x.disabled = false; x.textContent = 'End this go now'; alert('That did not work: ' + (er && er.message || er)); });
  }
  function tools() {
    if (!AT) { bar(btn('end', 'End this go now')).onclick = function (e) { var x = e.target.closest('[data-t]'); if (x) endLive(x); }; return; }
    var n = +(/of (\d+)/.exec(el('fSub').textContent) || [0, 1])[1], st = []; for (var i = 1; i <= n; i++) st.push([i, 'Stage ' + i]);
    var b = bar(btn('skip', 'Skip question') + '<select data-s="st" aria-label="Go to a stage">' + opts(st, stage()) + '</select><select data-s="u" aria-label="Go to a unit">' + UNITS + '</select>' + btn('end', 'End'));
    b.querySelector('[data-s=u]').value = AT;
    b.onclick = function (e) { var x = e.target.closest('[data-t]'); if (!x) return; var u = AT, s = stage(); leave(); if (x.getAttribute('data-t') === 'skip') open(u, s); };
    b.onchange = function (e) { var v = e.target.value, u = AT, st = e.target.getAttribute('data-s') === 'st'; leave(); st ? open(u, v) : open(v, 1); };
  }
  // a unit chosen from the list: its page opens as usual, and its buttons use the preview, so no padlock or clock is in the way
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('[data-u]')) return; var g = el('go'), p = el('pgs'), h = document.querySelector('#card .q'); if (!g || !h) return;
    var name = h.textContent.replace(/^Unit (\d+): /, '$1. '), find = function () { el('bk').click(); var o = [].filter.call(el('pvW').options, function (x) { return x.textContent.indexOf(name + ' (') === 0 || x.textContent === name; })[0]; return o ? o.value : ''; };
    g.textContent = 'Open this unit (nothing is saved)'; g.onclick = function () { var u = find(); if (u) open(u, 1); };
    if (p) p.onclick = function () { var u = find(); if (u && pick(u)) el('pvP').click(); };
  });
  setInterval(function () {
    var on = document.body.classList.contains('focus') && !el('fbar').hidden && /^Stage/.test(el('fSub').textContent), key = on ? (AT || 'live') + '|' + el('fSub').textContent.replace(/ ·.*/, '') : '';
    if (key === shown && (!on || el('tst'))) return; shown = key; if (!on) { if (!document.body.classList.contains('focus')) AT = null; return hide(); } if (!el('tst') || document.activeElement.closest('#tst select') === null) tools(); else shown = '';
  }, 250);
})();
