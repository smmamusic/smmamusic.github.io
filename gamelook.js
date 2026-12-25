/* Every question (25 Dec 2026, Ngoni): the marks stand beside the question at the question's own size, the parts of the page sit close together,
   and a section opens in full screen. A pupil who leaves full screen keeps the smaller view for the rest of that visit. */
(function () {
  'use strict';
  var D = document, card = D.getElementById('card'); if (!card || !window.MutationObserver) return;
  var st = D.createElement('style');
  st.textContent = '.question.pq>.pmk{flex:none;align-self:flex-end;margin:0!important;font:inherit;font-weight:700!important;white-space:nowrap;text-align:right}.ptot,#card .xtot{font-size:clamp(17px,2vw,20px)}' +
    '#card .xq,#card .xq>b,#card .xq .qn{font-size:clamp(20px,2.6vw,26px)!important;line-height:1.25}#card .xq>b{align-self:flex-end}#card>div:empty{display:none}@media (min-width:621px){html.full body.focus #card .xq,html.full body.focus #card .xq>b,html.full body.focus #card .xq .qn{font-size:28px!important}}' +
    'body.focus #card{align-content:start;gap:18px}body.focus #card .player{padding:10px 14px}body.focus #card .tyBox{width:100%!important;max-width:none!important;font-size:18px;padding:12px 14px!important}body.focus #card .nav{margin-top:2px}' +
    // full screen without a score beside the question: lines of a length that is easy to read
    '@media (min-width:1200px){html.full body.focus #card:not(:has(> #scoreSlot > .score:not(.hidden))){padding-left:max(28px,calc((100% - 1160px)/2));padding-right:max(28px,calc((100% - 1160px)/2))}}';
  D.head.appendChild(st);
  function marks() {
    [].forEach.call(card.querySelectorAll('.question.pq'), function (p) {
      var m = p.parentNode.querySelector(':scope > .pmk'); if (!m) return;
      var b = D.createElement('b'); b.className = 'pmk'; b.textContent = m.textContent; b.setAttribute('aria-label', m.getAttribute('aria-label') || ''); m.remove(); p.appendChild(b);
    });
  }
  new MutationObserver(marks).observe(card, { childList: true, subtree: true }); marks();

  var KEY = 'smma-small', ours = false;
  function small(v) { try { if (v === undefined) return sessionStorage.getItem(KEY) === '1'; if (v) sessionStorage.setItem(KEY, '1'); else sessionStorage.removeItem(KEY); } catch (e) { return false; } }
  D.addEventListener('click', function (e) {
    var F = window.SMMA_FULL, t = e.target.closest ? e.target.closest('.round') : null; if (!F || !e.isTrusted) return;
    if (e.target.closest && e.target.closest('.fullb')) { small(F.on()); return; }   // the button: out = keep the smaller view, in = full screen again
    if (t && !t.disabled && !F.on() && !small()) { ours = true; F.enter(); }
  }, true);
  // Esc also counts as the pupil's choice, as long as the game is still on the screen
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && window.SMMA_FULL && SMMA_FULL.on()) small(true); }, true);
  D.addEventListener('fullscreenchange', function () { if (!D.fullscreenElement && ours && D.visibilityState === 'visible') { ours = false; small(true); } });
})();

/* Two recordings (25 Dec 2026): a question that compares two passages has a second player under the first, "Extract 1" and "Extract 2", in ordinary
   questions, in the exam practice on one screen and in the tests. The server says which questions have one (getSecondClips) and sends it (getAudio, 2). */
(function () {
  'use strict';
  var D = document, card = D.getElementById('card'), X = window.SMMA_X, gid = window.SMMA_T && SMMA_T.gid || new URLSearchParams(location.search).get('g');
  if (!card || !X || !X.find || !gid || !window.Promise) return;
  var TWO = null, SRC = {}, finds = [], waiting = false, ids = [], au = new Audio(), owner = null;   // finds: the questions the page has just asked an extract for
  function run(fn, a) { return new Promise(function (ok, no) { var r = google.script.run.withSuccessHandler(ok).withFailureHandler(no); r[fn].apply(r, a); }); }
  function fmt(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function lower(t) { return String(t || '').toLowerCase(); }   // as the page's own labels
  var find0 = X.find, ahead0 = X.ahead;
  X.find = function (m, id) { finds.push(id); if (!waiting) { waiting = true; Promise.resolve().then(settle); } return find0.apply(X, arguments); };
  X.ahead = function () { finds.pop(); return ahead0.apply(X, arguments); };   // looking ahead to the next question is not a question on the screen
  function settle() { waiting = false; var f = finds; finds = []; if (f.length) { ids = f; put(); } }
  function stop() { au.pause(); }
  function name(el, t) { if (el && el.textContent !== t) el.textContent = t; }
  function player(id) {   // the same parts, classes and look as the page's own player
    var q = TWO[id], p = D.createElement('div'); p.className = 'player second'; p.dataset.second = id;
    p.innerHTML = '<button class="play" type="button" aria-label="Play extract 2">\u25b6</button><div class="track"><span class="label"></span><input type="range" class="scrub" min="0" max="1000" value="0" aria-label="Move backwards or forwards through extract 2"></div><span class="time"></span>';
    var b = p.querySelector('.play'), sc = p.querySelector('.scrub'), tm = p.querySelector('.time');
    p.querySelector('.label').textContent = 'Extract 2: ' + lower(q[0]); tm.textContent = fmt(0) + ' / ' + fmt(q[1]);
    function sync() { if (owner !== p) return; var d = au.duration || q[1]; tm.textContent = fmt(au.currentTime) + ' / ' + fmt(d); sc.value = d ? Math.round(1000 * au.currentTime / d) : 0; b.textContent = au.paused ? '\u25b6' : '\u275a\u275a'; b.setAttribute('aria-label', au.paused ? 'Play extract 2' : 'Pause extract 2'); }
    p.sync = sync;
    sc.addEventListener('input', function () { if (owner === p && au.duration) au.currentTime = au.duration * sc.value / 1000; });
    b.addEventListener('click', function (e) {
      e.stopPropagation(); quiet();
      if (owner === p) { if (au.paused) au.play().catch(function () {}); else au.pause(); return; }
      var was = owner; owner = null; au.pause(); if (was) name(was.querySelector('.play'), '\u25b6'); owner = p; au.removeAttribute('src'); b.disabled = true; tm.textContent = 'Loading\u2026';
      load(id).then(function (src) { b.disabled = false; if (owner !== p || !D.contains(p)) return; au.src = src; return au.play(); })
        .catch(function () { b.disabled = false; if (owner === p) owner = null; tm.textContent = 'Press \u25b6 to try again'; });
    });
    return p;
  }
  function load(id) { return SRC[id] || (SRC[id] = run('getAudio', [gid, id, 2]).catch(function (e) { delete SRC[id]; throw e; })); }
  ['timeupdate', 'loadedmetadata', 'play', 'pause', 'ended'].forEach(function (n) { au.addEventListener(n, function () { if (owner) owner.sync(); }); });
  // only one extract sounds at a time
  function first(b) { return b.matches('.player:not(.second) .play,#tp'); }
  function quiet() { [].forEach.call(card.querySelectorAll('.player:not(.second) .play,#tp'), function (b) { if (/\u275a/.test(b.textContent)) b.click(); }); }
  card.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('button'); if (b && (first(b) || /^(nextBtn|prevBtn|tyB|ts|xrSend)$/.test(b.id))) stop(); }, true);
  function one(box, id) {   // box: the part of the page with this question
    if (!TWO[id] || box.querySelector('.player.second')) return;
    var p = box.querySelector('.player:not(.second)'), s = player(id), t = box.querySelector('#tp');
    if (p) { var l = p.querySelector('.label'); if (l) name(l, l.textContent.replace(/^Clip: /, 'Extract 1: ')); p.after(s); }
    else if (t) { var h = D.createElement('span'); h.className = 'note'; h.textContent = 'Extract 1 '; t.before(h); var r = t.parentNode.nextElementSibling; (r && r.classList.contains('scrub') ? r : t.parentNode).after(s); }
    else if (box.matches('.xpart')) {   // extract 1 is the clip above an earlier question: say which, before extract 2
      var x = box.querySelector('p.xref'), m = x && x.textContent.match(/^Use the clip.*? question (\d+)/), k = m ? m[1] : +box.dataset.xr, o = D.createElement('p'); o.className = 'note xref'; o.textContent = 'Extract 1 is the clip above question ' + k + '.';
      if (m && !/score/.test(x.textContent)) x.remove(); box.prepend(o, s);
    }
    else return;
    if (!box.matches('.xpart')) setTimeout(function () { if (D.contains(s)) load(id).catch(function () {}); }, 1200);
  }
  function put() {
    if (!TWO) return;
    var P = card.querySelectorAll('.xround .xpart');
    if (P.length) { if (P.length === ids.length) [].forEach.call(P, function (b, i) { one(b, ids[i]); }); }
    else if (ids.every(function (i) { return i === ids[0]; }) && card.querySelector('.player,#tp')) one(card, ids[0]);
  }
  new MutationObserver(function () { if (owner && !D.contains(owner)) { stop(); owner = null; } }).observe(card, { childList: true, subtree: true });
  run('getSecondClips', [gid]).then(function (r) { TWO = r && typeof r === 'object' && Object.keys(r).length ? r : null; put(); }, function () {});   // an older server: one player, as before
})();
