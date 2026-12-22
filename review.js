/* Review this question (22 Dec 2026, Ngoni): test accounts only, on every page that asks questions, so unclear or silly questions can be sent
   for review from where they are seen. Loaded once by the app window (crops.js); it puts one button in the page on screen, whatever drew it.
   - Pupils, and the mirror view of a pupil, never see it, and the server checks the account again (saveQuestionReview, QuestionReview.gs).
   - Sent: the game, the question, everything on screen with it, and a picture of any drawn notation (the theory
     questions are made up afresh each time, so the picture is the only record of them).
   - It goes to the Sheet in the private Drive folder "Check these questions". With no connection it is kept here and sent later.
   Nothing about questions, answers, marking or progress is touched. To turn it off, take the review.js line out of crops.js. */
(function () {
  'use strict';
  if (window.SMMA_REVIEW) return;
  var KEY = 'smma-review-out', NOT = /^(staff|assess|portal|home)$/, sending = false;
  var NAMES = { notes: 'KS3 Theory', gtheory: 'GCSE Theory', theory: 'Harmony and Tonality tests', oola: 'Y13 OOLA', oola12: 'Y12 OOLA', oola13t: 'Y13 OOLA: cadences and intervals', puzzles: 'Interactive games',
    dictation: 'Dictation', deepcuts: 'Music Krillion', live: 'Live quiz', vocab: 'Vocabulary games', compose: 'Composition planner', sectiona: 'A level Exam Trainer', gcseexam: 'GCSE Exam Trainer', essaybuilder: 'A level Exam Trainer: essays' };

  function tester() { var L = window.SMMA_MENU && window.SMMA_MENU.last, m = L && L[0]; return !!(m && m.isTest && !m.mirror); }
  function clean(s) { return String(s || '').replace(/[\u00a0\t ]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{2,}/g, '\n').trim(); }
  function seen(e) { var b = e && e.getBoundingClientRect(); return !!(b && b.width && b.height); }

  /* ---------- sending ---------- */
  function box() { try { return JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch (e) { return []; } }
  function keep(L) { try { localStorage.setItem(KEY, JSON.stringify(L)); return true; } catch (e) { return false; } }
  function send(o) { return window.SMMA_API.call('saveQuestionReview', o); }
  function flush() {
    var L = box(); if (sending || !L.length || !tester() || !window.SMMA_API || !SMMA_API.ready() || !navigator.onLine) return;
    sending = true;
    send(L[0]).then(function () { keep(box().filter(function (x) { return x.rid !== L[0].rid; })); sending = false; flush(); }, function () { sending = false; });
  }

  /* ---------- what is on screen ---------- */
  function game(w, d) {
    var g = new URLSearchParams(w.location.search).get('g') || (/\/(\w+)\.html$/.exec(w.location.pathname) || [])[1] || '';
    if (g === 'page' || g === 'app') g = 'home';
    var t = NAMES[g] || clean((d.title || '').replace(/ Listening Challenge$/, '')) || g;
    return { id: g, title: t };
  }
  // the text of a block as it is read on screen, then what has been chosen or typed in it
  function words(e) {
    var t = clean(e.innerText), a = [];
    [].forEach.call(e.querySelectorAll('input, textarea, select'), function (i) {
      if (/^(hidden|range|button|submit)$/.test(i.type)) return;
      if (/^(radio|checkbox)$/.test(i.type)) { if (i.checked) a.push(clean(i.closest('label') ? i.closest('label').innerText : i.value)); }
      else if (i.value && seen(i)) a.push(i.tagName === 'SELECT' && i.selectedOptions[0] ? i.selectedOptions[0].text : i.value); });
    return (t + (a.length ? '\n[Entered: ' + a.join(' | ') + ']' : '')).slice(0, 6000);
  }
  function asks(e) { var q = [].filter.call(e.querySelectorAll('.question, .qtext, .q, .clue-bar'), seen)[0]; return q ? clean(q.innerText) : ''; }
  // several questions down one page (exam trainers, crossword clues, extended questions) are listed, so the right one can be chosen
  function list(d) {
    var L = [].filter.call(d.querySelectorAll('article.ex, .part[data-r], .xpart, .clues li'), seen).map(function (e) {
      return { e: e, q: asks(e) || clean(e.innerText).split('\n').slice(0, 3).join(' '), ref: e.getAttribute('data-r') || e.id || '' }; });
    if (L.length) return L;
    var m = ['#card', '#app', 'main', '.wrap'].map(function (s) { return d.querySelector(s); }).filter(seen)[0] || d.body;
    var h = m.querySelector('.head'), t = asks(m) || (h ? clean(m.innerText.replace(h.innerText, '')) : clean(m.innerText));
    return [{ e: m, q: t.slice(0, 1500), ref: '' }];
  }
  function nearest(L, w) {
    var y = w.innerHeight * .4, best = 0, far = 1e9;
    L.forEach(function (x, i) { if (x.e.classList.contains('on')) { best = i; far = -1; return; } var b = x.e.getBoundingClientRect(), n = b.top > y ? b.top - y : b.bottom < y ? y - b.bottom : 0; if (n < far) { far = n; best = i; } });
    return best;
  }
  function where(d, e) {
    var a = [], add = function (x) { var t = x && seen(x) ? clean(x.innerText).replace(/\n/g, ' · ') : ''; if (t && t.length < 220 && a.indexOf(t) < 0) a.push(t); };
    [].forEach.call(d.querySelectorAll('#fbar .fwhere, .head > div:first-child, #card .chips'), add);
    var s = e.closest('section.card'); if (s) add(s.querySelector('.qh')); add(e.querySelector('.hd'));
    return a.join(' | ').slice(0, 600);
  }
  // drawn notation as a picture that stands on its own: the colours and fonts the page gives it are written into it
  function picture(e, w) {
    var s = [].filter.call(e.querySelectorAll('svg'), function (x) { var b = x.getBoundingClientRect(); return b.width > 120 && b.height > 40 && !x.closest('button, .opt'); })[0]; if (!s) return '';
    try {
      var c = s.cloneNode(true), A = [s].concat([].slice.call(s.querySelectorAll('*'))), B = [c].concat([].slice.call(c.querySelectorAll('*'))), b = s.getBoundingClientRect();
      if (A.length > 1500) return '';
      A.forEach(function (x, i) { var k = w.getComputedStyle(x); B[i].removeAttribute('class');
        ['fill', 'stroke', 'stroke-width', 'opacity', 'display', 'visibility'].concat(x.tagName === 'text' || x.tagName === 'tspan' ? ['font-family', 'font-size', 'font-style', 'font-weight', 'text-anchor'] : []).forEach(function (p) { B[i].style.setProperty(p, k.getPropertyValue(p)); }); });
      c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', Math.round(b.width)); c.setAttribute('height', Math.round(b.height));
      if (!c.getAttribute('viewBox')) c.setAttribute('viewBox', '0 0 ' + Math.round(b.width) + ' ' + Math.round(b.height));
      var bg = 'rgb(255, 255, 255)'; for (var p = s; p && p.nodeType === 1; p = p.parentElement) { var v = w.getComputedStyle(p).backgroundColor; if (v && !/^(transparent|rgba\(.*, 0\))$/.test(v)) { bg = v; break; } }
      c.style.background = bg;
      var out = new w.XMLSerializer().serializeToString(c); return out.length <= 400000 ? out : '';
    } catch (x) { return ''; }
  }

  /* ---------- the button: one press sends the question on screen ---------- */
  // Where several questions share a page, the press lists them (the one in view is marked) and choosing one sends it.
  var CSS = ':host{all:initial}*{box-sizing:border-box;font-family:Arial,Arimo,sans-serif}[hidden]{display:none!important}button{font:inherit;color:inherit;cursor:pointer}' +
    '.go,.f,.m{position:fixed;right:12px;bottom:var(--up,12px);z-index:2147482100;color:#0f172a;background:#fff;border:1px solid #6b7280;font-size:15px;line-height:1.4;box-shadow:0 2px 10px rgba(0,0,0,.3)}' +
    '.go{min-height:44px;padding:0 16px;border-radius:22px;font-weight:700}.go:disabled{opacity:.7}.m{margin:0;bottom:calc(var(--up,12px) + 52px);max-width:min(380px,calc(100vw - 24px));padding:10px 14px;border-radius:10px}.m:empty{display:none}' +
    '.f{width:min(420px,calc(100vw - 24px));max-height:min(520px,calc(100vh - 24px - var(--up,12px)));overflow:auto;border-radius:14px;padding:14px;display:grid;gap:8px}h2{margin:0;font-size:17px}' +
    '.f button{min-height:44px;padding:8px 12px;border:1px solid #6b7280;border-radius:10px;background:transparent;text-align:left}.f .on{border:2px solid #1d4ed8;font-weight:700}.f .x{text-align:center}' +
    '.d :is(.go,.f,.m){background:#141b2b;color:#e8edf5;border-color:#7f8aa0}.d .f button{border-color:#7f8aa0}.d .f .on{border-color:#06afd9}:focus-visible{outline:3px solid #06afd9;outline-offset:2px}@media print{.go,.f,.m{display:none}}';

  function build(d, w) {
    var host = d.createElement('div'); host.id = 'smma-review';
    var R = host.attachShadow({ mode: 'open' });
    R.innerHTML = '<style>' + CSS + '</style><div class="r"><p class="m" role="status"></p><button type="button" class="go">Review this question</button><div class="f" role="dialog" aria-label="Which question?" hidden></div></div>';
    // the page underneath must not take these keys and presses as an answer
    ['keydown', 'keyup', 'keypress', 'click', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend'].forEach(function (n) { host.addEventListener(n, function (e) { e.stopPropagation(); }); });
    var go = R.querySelector('.go'), f = R.querySelector('.f'), m = R.querySelector('.m'), timer = 0;
    function say(t) { clearTimeout(timer); m.textContent = t; timer = setTimeout(function () { m.textContent = ''; }, 4000); }
    function close() { f.hidden = true; go.hidden = false; go.focus(); }
    function report(x) {
      var G = game(w, d), short = x.q.replace(/\n/g, ' '); short = short.length > 90 ? short.slice(0, 90) + '\u2026' : short;
      var o = { rid: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), at: Date.now(), game: G.id, title: G.title, where: x.where, ref: x.ref, q: x.q, screen: x.text, pic: x.pic };
      go.disabled = true; say('Sending\u2026');
      send(o).then(function () { go.disabled = false; say('Sent to Check these questions: ' + short); }, function () {
        go.disabled = false; var B = box(); B.push(o); if (!keep(B)) { o.pic = ''; if (!keep(B)) return say('That did not send. Please press again.'); }
        say('Kept on this device. It will be sent as soon as the server answers.'); });
    }
    go.onclick = function () {
      var L = list(d).slice(0, 200), at = nearest(L, w);
      // taken now, so a timed page that moves on does not change what is sent
      L.forEach(function (x, i) { x.text = words(x.e); x.where = where(d, x.e); x.pic = Math.abs(i - at) < 4 ? picture(x.e, w) : ''; });
      if (L.length === 1) return report(L[0]);
      f.innerHTML = '<h2>Which question?</h2>';
      L.forEach(function (x, i) { var b = d.createElement('button'); b.type = 'button'; b.textContent = x.q.slice(0, 160); if (i === at) b.className = 'on'; b.onclick = function () { close(); report(x); }; f.appendChild(b); });
      var c = d.createElement('button'); c.type = 'button'; c.className = 'x'; c.textContent = 'Cancel'; c.onclick = close; f.appendChild(c);
      m.textContent = ''; go.hidden = true; f.hidden = false; f.querySelector('.on').focus();
    };
    R.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !f.hidden) { e.preventDefault(); close(); } });
    return host;
  }
  function put(f) {
    var d, w, h; try { w = f.contentWindow; d = w.document; if (w.location.origin !== location.origin || !d.body || d.readyState === 'loading') return; } catch (e) { return; }
    h = d.getElementById('smma-review');
    if (!tester() || w.location.href === 'about:blank' || NOT.test(game(w, d).id)) { if (h) h.remove(); return; }
    if (!h) { h = build(d, w); d.body.appendChild(h); }
    var bar = d.getElementById('tst') || d.getElementById('mirrorBar');
    h.style.setProperty('--up', (bar ? bar.offsetHeight + 12 : 12) + 'px');
    h.shadowRoot.querySelector('.r').classList.toggle('d', d.documentElement.classList.contains('dark'));
  }
  function go() { ['pageA', 'pageB'].forEach(function (n) { var f = document.getElementById(n); if (f) try { put(f); } catch (e) {} }); }
  window.SMMA_REVIEW = { flush: flush };
  setInterval(go, 700);   // pages rewrite themselves after they load
  setInterval(flush, 20000); window.addEventListener('online', flush); setTimeout(flush, 6000);
})();
