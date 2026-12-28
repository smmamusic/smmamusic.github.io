/* Review this question (22 Dec 2026, Ngoni): test accounts only, on every page that asks questions, so unclear or silly questions can be sent
   for review from where they are seen. Loaded once by the app window (crops.js); it puts one button in the banner of the page on screen, whatever drew it.
   - The banner is the bar at the top that is showing (question bar, or the page's own). Where a page has none, or it has been scrolled out of view,
     the button waits at the bottom right, so the question being read is still the one sent.
   - Pupils, and the mirror view of a pupil, never see it, and the server checks the account again (saveQuestionReview, QuestionReview.gs).
   - The press opens a small box to say why, which may be left empty.
   - Sent: the game, the reason, the question, everything on screen with it, and a picture of any drawn notation (the theory
     questions are made up afresh each time, so the picture is the only record of them).
   - It goes to the Sheet in the private Drive folder "Check these questions". With no connection it is kept here and sent later.
   - The same question is sent once only. Its report ID is made from the question itself, so this device refuses a second press
     and the Sheet, which keeps one row for each report ID, refuses it from any other device.
   Nothing about questions, answers, marking or progress is touched. To turn it off, take the review.js line out of crops.js. */
(function () {
  'use strict';
  if (window.SMMA_REVIEW) return;
  var KEY = 'smma-review-out', NOT = /^(staff|assess|portal|home)$/, sending = false;
  var NAMES = { notes: 'KS3 Theory', gtheory: 'GCSE Theory', theory: 'Harmony and Tonality Tests', oola: 'Y13 OOLA', oola12: 'Y12 OOLA', oola13t: 'Y13 OOLA – Cadences and Intervals', puzzles: 'Interactive Games',
    dictation: 'Dictation', deepcuts: 'Music Krillion', live: 'Live Quiz', vocab: 'Vocabulary Games', compose: 'Composition Planner', sectiona: 'A level Exam Trainer', gcseexam: 'GCSE Exam Trainer', essaybuilder: 'A level Exam Trainer: essays' };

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

  /* ---------- once only ---------- */
  var DONE = 'smma-review-sent', here = new WeakMap();   // here: the very question on screen, which stays sent however its drawing changes once answered
  function sent() { try { return JSON.parse(localStorage.getItem(DONE) || '[]') || []; } catch (e) { return []; } }
  function mark(k, yes) { var L = sent().filter(function (x) { return x !== k; }); if (yes) L.push(k); try { localStorage.setItem(DONE, JSON.stringify(L.slice(-3000))); } catch (e) {} }
  function hash(t) { var a = 5381, b = 52711; for (var i = 0; i < t.length; i++) { var c = t.charCodeAt(i); a = (a * 33 ^ c) >>> 0; b = (b * 31 + c) >>> 0; } return 'q' + a.toString(36) + 'z' + b.toString(36) + 'z' + t.length.toString(36); }
  // what makes a question itself: its words, bars, clip, choices in any order and printed stave; never the answer given, the score or its place in the round
  function same(x, id) {
    var g = function (s) { return [].map.call(x.e.querySelectorAll(s), function (n) { return clean(n.textContent); }); }, st = x.e.querySelector('#st');
    return hash([id, x.ref, clean(x.q), g('.chip.bars'), g('.player .label'), g('.bigw'), g('.opt > span:last-child, .key[data-k]').map(function (t) { return t.replace(/^\d+(?=\D)/, ''); }).sort(),
      st ? st.innerHTML.replace(/ (class|style|id)="[^"]*"/g, '') : ''].join('|'));
  }
  function spot(x) { return x.e.querySelector('.question, .qtext, .q, .clue-bar') || x.e; }
  function already(x) { return here.get(x.at) === x.q || sent().indexOf(x.key) >= 0; }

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

  /* ---------- the button: a press opens a small box to say why, then Send ---------- */
  // Where several questions share a page, the press lists them (the one in view is marked) and one is chosen first.
  var CSS = ':host{all:initial}*{box-sizing:border-box;font-family:Arial,Arimo,sans-serif}[hidden]{display:none!important}button{font:inherit;color:inherit;cursor:pointer}' +
    '.go,.f,.m{color:#0f172a;background:#fff;border:1px solid #6b7280;font-size:15px;line-height:1.4}.f,.m{position:fixed;right:12px;bottom:calc(var(--up,12px) + 52px);z-index:2147482100;box-shadow:0 2px 10px rgba(0,0,0,.3)}' +
    '.go{position:fixed;right:12px;bottom:var(--up,12px);z-index:2147482100;box-shadow:0 2px 10px rgba(0,0,0,.3);min-height:44px;padding:0 16px;border-radius:22px;font-weight:700;white-space:nowrap}.go:disabled{opacity:.7}.m{margin:0;max-width:min(380px,calc(100vw - 24px));padding:10px 14px;border-radius:10px}.m:empty{display:none}' +
    '.f{width:min(420px,calc(100vw - 24px));max-height:min(520px,calc(100vh - 76px - var(--up,12px)));overflow:auto;border-radius:14px;padding:14px;display:grid;gap:8px}h2{margin:0;font-size:17px}' +
    '.f button{min-height:44px;padding:8px 12px;border:1px solid #6b7280;border-radius:10px;background:transparent;text-align:left}.f .on{border:2px solid #1d4ed8;font-weight:700}.f [aria-disabled]{opacity:.6}.f .x{text-align:center}.qq{margin:0;font-weight:700;overflow-wrap:anywhere;white-space:pre-line}textarea{width:100%;font:inherit;font-size:16px;color:inherit;background:transparent;border:1px solid #6b7280;border-radius:10px;padding:8px 10px;resize:vertical}.two{display:grid;grid-template-columns:1fr 1fr;gap:8px}.f .send{background:#0b1a33;border-color:#0b1a33;color:#fff;font-weight:700}' +
    '.d :is(.go,.f,.m){background:#141b2b;color:#e8edf5;border-color:#7f8aa0}.d .f button,.d textarea{border-color:#7f8aa0}.d .f .send{background:#d4af37;border-color:#d4af37;color:#0b0f19}.d .f .on{border-color:#06afd9}' +
    // in the banner: drawn like the banner's other buttons; the list and the message open just below it
    '.r.b .go{position:static;width:100%;box-shadow:none;border-radius:10px;padding:0 14px;font-size:14px;color:#fff;background:rgba(9,13,22,.3);border-color:rgba(255,255,255,.42)}.r.b .go:hover{border-color:#d4af37}' +
    '.r.b :is(.f,.m){top:var(--dn,80px);right:var(--rt,12px);bottom:auto}.r.b .f{max-height:min(520px,calc(100vh - var(--dn,80px) - var(--up,12px)))}' +
    ':focus-visible{outline:3px solid #06afd9;outline-offset:2px}@media print{.go,.f,.m{display:none}}';
  // the page's side of it: the banner's list lies over the page, and on a phone the button has a line of its own under the title and score
  var BARS = '.smma-bar, .fbar, body > .top, header.bar';
  var SIDE = '#smma-review.inb{display:block!important;flex:none}#smma-review.inb.end{margin-left:auto}:is(' + BARS + '):has(#smma-review.open){z-index:60!important}' +
    '@media (max-width:700px){:has(> #smma-review.inb){flex-wrap:wrap!important}#smma-review.inb{flex:1 0 100%;order:9}body.focus:has(#smma-review.inb) #card.card{scroll-margin-top:156px}}';

  function build(d, w) {
    var host = d.createElement('div'); host.id = 'smma-review';
    var R = host.attachShadow({ mode: 'open' });
    R.innerHTML = '<style>' + CSS + '</style><div class="r"><p class="m" role="status"></p><button type="button" class="go">Review this question</button><div class="f" role="dialog" aria-label="Which question?" hidden></div></div>';
    // the page underneath must not take these keys and presses as an answer
    ['keydown', 'keyup', 'keypress', 'click', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend'].forEach(function (n) { host.addEventListener(n, function (e) { e.stopPropagation(); }); });
    var go = R.querySelector('.go'), f = R.querySelector('.f'), m = R.querySelector('.m'), timer = 0;
    function lift() {   // the list and the message sit just below the banner, in line with the button
      var p = host.closest(BARS); host.classList.toggle('open', !f.hidden || !!m.textContent); if (!p) return;
      var g = go.getBoundingClientRect(); host.style.setProperty('--dn', Math.round(Math.max(0, p.getBoundingClientRect().bottom) + 8) + 'px'); host.style.setProperty('--rt', Math.max(12, Math.round(d.documentElement.clientWidth - g.right)) + 'px'); }
    function say(t) { clearTimeout(timer); m.textContent = t; lift(); timer = setTimeout(function () { m.textContent = ''; lift(); }, 4000); }
    function close() { f.hidden = true; lift(); go.focus(); }
    host.busy = function () { return !f.hidden; };
    function report(x) {
      var G = game(w, d), short = x.q.replace(/\n/g, ' '); short = short.length > 90 ? short.slice(0, 90) + '\u2026' : short;
      if (already(x)) return say('You have already sent this question: ' + short);
      var p = x.at; mark(x.key, true); here.set(p, x.q);
      var o = { rid: x.key, at: Date.now(), game: G.id, title: G.title, where: x.where, ref: x.ref, q: x.q, why: x.why || '', screen: x.text, pic: x.pic };
      go.disabled = true; say('Sending\u2026');
      send(o).then(function () { go.disabled = false; say('Sent to Check these questions: ' + short); }, function () {
        go.disabled = false; var B = box(); B.push(o); if (!keep(B)) { o.pic = ''; if (!keep(B)) { mark(x.key, false); here.delete(p); return say('That did not send. Please press again.'); } }
        say('Kept on this device. It will be sent as soon as the server answers.'); });
    }
    function ask(x) {   // the small box: why this question needs looking at
      if (already(x)) { if (!f.hidden) close(); return report(x); }
      f.setAttribute('aria-label', 'Review this question');
      f.innerHTML = '<p class="qq"></p><label for="why">Why does it need looking at?</label><textarea id="why" rows="3" maxlength="1000"></textarea><div class="two"><button type="button" class="x">Cancel</button><button type="button" class="x send">Send</button></div>';
      f.querySelector('.qq').textContent = x.q.length > 160 ? x.q.slice(0, 160) + '\u2026' : x.q;
      var t = f.querySelector('textarea'), done = function () { x.why = t.value.trim(); close(); report(x); };
      f.querySelector('.x').onclick = close; f.querySelector('.send').onclick = done;
      t.onkeydown = function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); done(); } };
      clearTimeout(timer); m.textContent = ''; f.hidden = false; lift(); t.focus();
    }
    go.onclick = function () {
      if (!f.hidden) return close();
      var L = list(d).slice(0, 200), at = nearest(L, w);
      // taken now, so a timed page that moves on does not change what is sent
      var id = game(w, d).id;
      L.forEach(function (x, i) { x.key = same(x, id); x.at = spot(x); x.text = words(x.e); x.where = where(d, x.e); x.pic = Math.abs(i - at) < 4 ? picture(x.e, w) : ''; });
      if (L.length === 1) return ask(L[0]);
      f.setAttribute('aria-label', 'Which question?'); f.innerHTML = '<h2>Which question?</h2>';
      L.forEach(function (x, i) { var b = d.createElement('button'); b.type = 'button'; b.textContent = (already(x) ? 'Already sent: ' : '') + x.q.slice(0, 160); if (already(x)) b.setAttribute('aria-disabled', 'true'); if (i === at) b.className = 'on'; b.onclick = function () { ask(x); }; f.appendChild(b); });
      var c = d.createElement('button'); c.type = 'button'; c.className = 'x'; c.textContent = 'Cancel'; c.onclick = close; f.appendChild(c);
      m.textContent = ''; f.hidden = false; lift(); f.querySelector('.on').focus();
    };
    R.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !f.hidden) { e.preventDefault(); close(); } });
    return host;
  }
  // the banner showing at the top now, and the row inside it that holds its buttons
  function banner(d) {
    var b = [].filter.call(d.querySelectorAll(BARS), function (x) { return x.offsetHeight && x.getBoundingClientRect().bottom > 24; })[0];
    return b ? b.querySelector('.fin, .in') || [].filter.call(b.children, function (x) { return x.classList.contains('wrap'); })[0] || b : null;
  }
  function seat(d, h) {
    if (h.busy() && h.isConnected) return;   // never moved while its list is open
    var to = banner(d), c = d.getElementById('smma-review-css');
    if (!c) { c = d.createElement('style'); c.id = 'smma-review-css'; c.textContent = SIDE; (d.head || d.documentElement).appendChild(c); }
    if (h.parentNode !== (to || d.body)) {
      var next = to && [].filter.call(to.children, function (x) { return x.matches('.fscore, #pclk'); })[0];   // before the score or the clocks
      (to || d.body).insertBefore(h, next || null); }
    h.classList.toggle('inb', !!to); h.classList.toggle('end', !!to && !to.querySelector('a, .fwhere, .t'));
    h.shadowRoot.querySelector('.r').classList.toggle('b', !!to);
  }
  function put(f) {
    var d, w, h; try { w = f.contentWindow; d = w.document; if (w.location.origin !== location.origin || !d.body || d.readyState === 'loading') return; } catch (e) { return; }
    h = d.getElementById('smma-review');
    if (!tester() || w.location.href === 'about:blank' || NOT.test(game(w, d).id)) { if (h) h.remove(); return; }
    if (!h) h = build(d, w);
    seat(d, h);
    var bar = d.getElementById('tst') || d.getElementById('mirrorBar');
    h.style.setProperty('--up', (bar ? bar.offsetHeight + 12 : 12) + 'px');
    h.shadowRoot.querySelector('.r').classList.toggle('d', d.documentElement.classList.contains('dark'));
  }
  function go() { ['pageA', 'pageB'].forEach(function (n) { var f = document.getElementById(n); if (f) try { put(f); } catch (e) {} }); }
  window.SMMA_REVIEW = { flush: flush };
  setInterval(go, 700);   // pages rewrite themselves after they load
  setInterval(flush, 20000); window.addEventListener('online', flush); setTimeout(flush, 6000);
})();
