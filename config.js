window.SMMA_CONFIG = {
  execUrl: 'https://script.google.com/a/macros/smmacademy.org/s/AKfycbwDE4izvXXthk1UhoWGekkvFFB-e_PMa7RgDHNTg9cyXQ2TkXGP10q-aXRIZxe0eT4g/exec',
  domain: 'smmacademy.org',
  // Sign-in inside the app (one UI on every device). Leave apiUrl empty to keep the old hidden-frame sign-in.
  clientId: '669480539284-ul28spgtcqmt92eb19sad0l7kicd0rth.apps.googleusercontent.com',
  apiUrl: '',   // the "Anyone" web app deployment of the same Apps Script project: https://script.google.com/macros/s/…/exec
  readyTimeoutMs: 9000,
  // games rebuilt on GitHub, switched on one at a time (8 Dec 2026: set-work games, Y13 OOLA and Note game added;
  // then Y13 Theory OOLA, Y12 OOLA, Harmony and Tonality, Interactive Games, Live Quiz, Vocabulary Games and Composition Planner, through app.html)
  native: { k3values: 'lat.html?g=k3values', k3sums: 'lat.html?g=k3sums', k3stave: 'lat.html?g=k3stave', k3time: 'lat.html?g=k3time', k3tempo: 'lat.html?g=k3tempo', k3inst: 'lat.html?g=k3inst', k3rhythm: 'lat.html?g=k3rhythm', notes: 'notes.html',
    pathetique: 'game.html?g=pathetique', brandenburg: 'game.html?g=brandenburg', purcell: 'game.html?g=purcell', wenlock: 'game.html?g=wenlock',
    festeburg: 'game.html?g=festeburg', psycho: 'game.html?g=psycho', killerqueen: 'game.html?g=killerqueen', starwars: 'game.html?g=starwars',
    defyinggravity: 'game.html?g=defyinggravity', houndsoflove: 'game.html?g=houndsoflove', claraschumann: 'game.html?g=claraschumann',
    revolver: 'game.html?g=revolver', pine: 'game.html?g=pine', berlioz: 'game.html?g=berlioz', batman: 'game.html?g=batman',
    release: 'game.html?g=release', breathing: 'game.html?g=breathing', samba: 'game.html?g=samba', estampes: 'game.html?g=estampes',
    riteofspring: 'game.html?g=riteofspring', petals: 'game.html?g=petals', oola: 'game.html?g=oola',
    oola13t: 'oola13t.html', oola12: 'oola12.html', theory: 'theory.html', puzzles: 'puzzles.html',   // 8 Dec 2026 (hardening): the ports that keep unsent answers on the device
    live: 'app.html?g=live', vocab: 'app.html?g=vocab', compose: 'compose.html',
    dictation: 'page.html?g=dictation', deepcuts: 'page.html?g=deepcuts', gtheory: 'gtheory.html',
    staff: 'page.html?g=staff', assess: 'page.html?g=assess', portal: 'page.html?g=portal', home: 'page.html?p=home', sectiona: 'page.html?g=sectiona', gcseexam: 'page.html?g=gcseexam', essaybuilder: 'page.html?g=essaybuilder' },   // 20 Dec 2026 (UI overhaul step 5): Staff area, Assessment, Hand in work and Teacher home (…/exec?p=home) open inside the app: page.html asks the server for the page (smmaAppPage) and draws it here, so it is always the server's latest
  nativeArgs: (function () { var o = { staff: ['cls'], deepcuts: ['lv'], puzzles: ['play'], sectiona: ['essays', 'q'], essaybuilder: ['q'] }; 'pathetique brandenburg purcell wenlock festeburg psycho killerqueen starwars defyinggravity houndsoflove claraschumann revolver pine berlioz batman release breathing samba estampes riteofspring petals'.split(' ').forEach(function (g) { o[g] = ['rv']; }); return o; })(),   // 22 Dec 2026: Practise now (?rv=topic) opens the app's own copy of the game
  // nativeArgs: the other address values these pages take with them (Staff area: the class to open)   // 18 Dec 2026: GCSE Theory (Years 10 and 11)   // 14 Dec 2026: Dictation opens the Apps Script page (…/exec?g=dictation) full window, so it works on every device
  start: 'menu'   // 20 Dec 2026 (UI overhaul): everyone lands on the home drawn in the app (to do, grades, every resource for their key stage). 'portal' = the old Apps Script portal home first
};

/* House font (14 Dec 2026, Ngoni): Arial, as on Pearson Edexcel exam papers, for headings and text; normal capitals (no all-caps).
   Arimo (metric-identical to Arial) is loaded for Chromebooks and Android, which have no Arial.
   Every page loads this file, so the fonts are added here once; pages the app shows in its frames get them too.
   Music symbols keep their own fonts (MetDemo, Noto Music): only the page's heading/text fonts are changed. */
(function () {
  var FONT = 'https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,400..700&family=Hanken+Grotesk:ital,wght@0,400..700;1,400..700&display=swap';
  var CSS = ':root,html.dark,html{--display:Arial,Arimo,"Helvetica Neue",Helvetica,sans-serif!important;--body:Arial,Arimo,"Helvetica Neue",Helvetica,sans-serif!important}' +
    'body{font-family:var(--body)!important}' +
    'h1,h2,h3,h4,.question,.q,.smma-word{font-family:var(--display)!important;letter-spacing:normal!important}' +
    'h1,h2,h3,h4{font-weight:700!important}' +
    'button,input,select,textarea,.btn{font-family:var(--body)!important}' +
    'body *:not(svg):not(svg *){text-transform:none!important}' +
    'h1,h2,h3,h4,h5,h6,button,.btn,a,label,small,span,p,li,div{letter-spacing:normal!important}' +
    // 14 Dec 2026 (UI review): game pages – "All games" went to the same place as Home, so it is hidden; on a phone the bar is logo + Home + Hand in work, with no sideways scrolling
    '#allBtn{display:none!important}@media (max-width:560px){.smma-bar .smma-t{display:none!important}.smma-bar .in{justify-content:space-between}.smma-bar a{padding:0 12px!important}}' +
    // 20 Dec 2026: the home (menu.js) brings its own styles; the old games-menu fixes that were here are no longer needed
    // 15 Dec 2026: light mode contrast – a darker page behind white cards, borders and outlined buttons at 3:1, darker gold text, solid tags (game pages)
    'html:not(.dark){--bg:#d3d8e0!important;--line:#aab3c2!important;--muted:#4b5563!important;--accent:#7a5f0a!important}html:not(.dark) :is(.opt,.btn.ghost,button.ghost,.ghost,input,select,textarea,.tyBox,.lg-theme){border-color:#8b95a7!important}html:not(.dark) :is(.card,.panel,.item,.row,.tile,#card,.empty){box-shadow:0 1px 3px rgba(14,27,51,.12)}html:not(.dark) :is(.opt,button):disabled{opacity:.85!important}html:not(.dark) .chip:not(.hot){background:#f1e4b8!important;color:#3a2c04!important;border:1px solid #a8862a!important}html:not(.dark) .chip.hot{border:1px solid currentColor!important}';
  // 15 Dec 2026 (UI review): with no colour chosen yet, pages follow the device setting; Chromebooks start in light mode
  try { if (!localStorage.getItem('lg-theme')) localStorage.setItem('lg-theme', /CrOS/.test(navigator.userAgent) ? 'light' : 'system'); } catch (e) {}
  // 15 Dec 2026 (UI review): a typed question already answered shows the answer and feedback only, not an empty box and a Check button
  if (/\/game\.html$/.test(location.pathname)) document.addEventListener('DOMContentLoaded', function () {
    var tidy = function () { var f = document.getElementById('fb'), b = f && f.querySelector('.feedback b'), done = !!(b && /^You have answered this one/.test(b.textContent || ''));
      document.querySelectorAll('.opt-typed').forEach(function (i) { var q = i.closest('p'); if (q && q.hidden !== done) q.hidden = done; });
      var t = document.getElementById('tyB'), tp = t && t.closest('p'); if (tp && tp.hidden !== done) tp.hidden = done; };
    new MutationObserver(tidy).observe(document.body, { childList: true, subtree: true });
  });
  // 22 Dec 2026: the optional full screen button of the set-work games (fullscreen.js)
  if (/\/game\.html$/.test(location.pathname)) document.addEventListener('DOMContentLoaded', function () { var s = document.createElement('script'); s.src = 'fullscreen.js?v=20261222f1'; document.body.appendChild(s);
    var x = document.createElement('script'); x.src = 'examgame.js?v=20261225a1'; document.body.appendChild(x); });   // 25 Dec 2026: the full exam questions on the game's screen
  // 20 Dec 2026 (UI overhaul step 4): smma.css is the one style file for every page, in the home's colours (on for everyone).
  // ?style=old goes back to the styles above in this browser, ?style=new returns to smma.css.
  var SHEET = new URL('smma.css?v=13', (document.currentScript && document.currentScript.src) || location.href).href, NEW = true;
  try { var q = /[?&]style=(new|old)\b/.exec(location.search); if (q) localStorage.setItem('smma-style', q[1]); NEW = localStorage.getItem('smma-style') !== 'old'; } catch (e) {}
  // the file's text is put in each page as a <style>, so it can be kept last without being fetched again
  // A page inside the app takes the copy the app window already has, so it is never drawn in its old colours first (22 Dec 2026).
  var TEXT = '';
  try { if (window.parent !== window) TEXT = window.parent.SMMA_STYLE || ''; } catch (e) {}
  if (NEW && !TEXT && window.fetch) fetch(SHEET).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) { if (!t) return; TEXT = window.SMMA_STYLE = t;
    var docs = [document]; var f = document.querySelectorAll('iframe'); for (var i = 0; i < f.length; i++) { try { if (f[i].contentDocument) docs.push(f[i].contentDocument); } catch (e) {} }
    docs.forEach(function (d) { var k = d.getElementById('smma-font'); if (k && k.hasAttribute('data-smma')) k.textContent = TEXT; });
  }).catch(function () {});
  // A page that does not say light or dark but is drawn dark (Staff area, Assessment) is marked dark before smma.css goes in,
  // so it keeps its dark colours instead of being given the light ones
  function mark(doc) {
    try { var d = doc.documentElement, w = doc.defaultView, c = null; if (d.classList.contains('dark') || d.classList.contains('light')) return;
      [doc.body, d].some(function (x) { if (!x) return false; var m = w.getComputedStyle(x).backgroundColor.match(/[\d.]+/g); if (m && m.length >= 3 && (m.length < 4 || +m[3] > 0)) { c = m; return true; } return false; });
      if (c && (.299 * c[0] + .587 * c[1] + .114 * c[2]) < 110) d.classList.add('dark'); } catch (e) {}
  }
  function add(doc) {
    try {
      if (!doc || !doc.head || !doc.body) return;   // once the page has a body, so its own colours can be read first
      var had = doc.getElementById('smma-font');
      if (had && had.hasAttribute('data-smma')) return;   // already done
      if (had && !NEW) return;
      if (had) had.remove();   // an older copy of these styles written into the page itself (some Apps Script pages carry one): smma.css replaces it
      var l = doc.createElement('link'); l.rel = 'stylesheet'; l.href = FONT; doc.head.appendChild(l);
      if (NEW) { mark(doc); var k = doc.createElement('style'); k.id = 'smma-font'; k.setAttribute('data-smma', '1'); k.textContent = TEXT || ('@import url("' + SHEET + '");'); (doc.body || doc.head).appendChild(k); return; }
      var s = doc.createElement('style'); s.id = 'smma-font'; s.textContent = CSS; doc.head.appendChild(s);
    } catch (e) {}
  }
  function frames() {
    var f = document.querySelectorAll('iframe');
    for (var i = 0; i < f.length; i++) { try { add(f[i].contentDocument); } catch (e) {} }   // same-site frames only
  }
  // smma.css must stay the last style sheet, so the home's colours win over a page's own (pages add their styles after it)
  function last(doc) {
    try { var k = doc && doc.getElementById('smma-font'); if (!k || !NEW || !k.hasAttribute('data-smma')) return;
      if (TEXT && k.textContent !== TEXT) k.textContent = TEXT;
      var all = doc.querySelectorAll('style, link[rel=stylesheet]'); if (all[all.length - 1] !== k) (doc.body || doc.head).appendChild(k); } catch (e) {}
  }
  // 22 Dec 2026: every page shown in the app has the same way out, a Home button in its top bar. Several had none (KS3 Theory, GCSE
  // Theory, the OOLAs, the harmony tests, the puzzles), and others called it Games menu, Main menu or Set works.
  function toHome(e) {
    var d = this.ownerDocument, c = d.getElementById('pclk'), on = !!(c && /\d/.test(c.textContent));   // time left shows only while a test is running
    e.preventDefault(); e.stopPropagation();
    if (on && !d.defaultView.confirm('Leave this timed test? The clock keeps running.')) return;
    window.SMMA_OPEN(window.SMMA_CONFIG.execUrl);
  }
  function bar(doc) {
    try {
      if (typeof window.SMMA_OPEN !== 'function' || !doc.body) return;
      var b = doc.querySelector('.smma-bar .in, body > .top, header.bar .in'), a, i, home = null, t;
      a = doc.querySelectorAll('.smma-bar a, body > .top a, header.bar a, .fbar .fback');
      for (i = 0; i < a.length; i++) { t = a[i].textContent.trim();
        if (a[i].className === 'fback') { if (/^← (Games|KS3 games|Home)$/.test(t)) a[i].textContent = 'Home'; continue; }
        if (a[i].id === 'allBtn') continue;
        if (t === 'Set works' && home) { a[i].style.display = 'none'; continue; }
        if (/^(← )?(Games menu|Main menu|All games|Listening Games)$/.test(t)) { a[i].textContent = t = 'Home'; if (!a[i].closest('.smma-bar')) a[i].classList.add('smma-home'); }
        if (t === 'Home') home = home || a[i]; }
      // a page whose bar came without the school logo (the exam trainers) is given it, so every bar begins the same way (25 Dec 2026)
      if (!doc.querySelector('.fbar .smma-logo')) { var fb = doc.querySelector('.fbar .fin'); if (fb) { var im = doc.createElement('img'); im.className = 'smma-logo'; im.alt = 'St Mary Magdalene Academy'; im.src = 'https://www.smmacademy.org/images/logo.png'; im.onerror = function () { im.remove(); }; fb.insertBefore(im, fb.firstChild); } }
      if (b && !home) { home = doc.createElement('a'); home.className = 'smma-home'; home.href = window.SMMA_CONFIG.execUrl; home.textContent = 'Home'; home.addEventListener('click', toHome); (b.querySelector('.wrap') || b).appendChild(home); }
    } catch (e) {}
  }
  function go() { add(document); frames(); last(document); var f = document.querySelectorAll('iframe'); for (var i = 0; i < f.length; i++) { try { last(f[i].contentDocument); bar(f[i].contentDocument); } catch (e) {} } }
  if (document.head) go(); else document.addEventListener('DOMContentLoaded', go);
  document.addEventListener('DOMContentLoaded', go);
  document.addEventListener('load', function (e) { if (e.target && e.target.tagName === 'IFRAME') { try { add(e.target.contentDocument); } catch (x) {} } }, true);
  // 20 Dec 2026 (UI overhaul step 5): Teacher home (…/exec?p=home) and a class in the Staff area (…/exec?g=staff&cls=…) open inside
  // the app too, through page.html (config.native), like the pages with one address value
  function inApp(u) {
    try { var x = new URL(u, location.href), n = window.SMMA_CONFIG.native || {}, keys = [];
      if (x.origin !== 'https://script.google.com' || !/\/(exec|dev)$/.test(x.pathname)) return null;
      x.searchParams.forEach(function (v, k) { if (k !== 'shell') keys.push(k); });
      if (keys.length === 1 && x.searchParams.get('p') === 'home' && n.home) return n.home;
      var g = x.searchParams.get('g'), ok = (window.SMMA_CONFIG.nativeArgs || {})[g];
      if (g && n[g] && ok && keys.length > 1 && keys.every(function (k) { return k === 'g' || ok.indexOf(k) >= 0; }))
        return n[g] + (n[g].indexOf('?') < 0 ? '?' : '&') + keys.filter(function (k) { return k !== 'g'; }).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(x.searchParams.get(k)); }).join('&');
    } catch (e) {} return null;
  }
  if (/\/(index\.html)?$/.test(location.pathname)) (function wrap() {   // the app window only (index.html draws SMMA_OPEN)
    if (typeof window.SMMA_OPEN !== 'function') return setTimeout(wrap, 50);
    if (window.SMMA_OPEN.wrapped) return;
    var open = window.SMMA_OPEN; window.SMMA_OPEN = function (u) { return open(inApp(u) || u); }; window.SMMA_OPEN.wrapped = true;
  })();
  setInterval(go, 600);   // 20 Dec 2026: the page itself too, so it is restyled within a moment – pages drawn by port.js (OOLAs, Theory, puzzles) replace their document after loading
})();
