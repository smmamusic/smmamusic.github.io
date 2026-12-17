window.SMMA_CONFIG = {
  execUrl: 'https://script.google.com/a/macros/smmacademy.org/s/AKfycbwDE4izvXXthk1UhoWGekkvFFB-e_PMa7RgDHNTg9cyXQ2TkXGP10q-aXRIZxe0eT4g/exec',
  domain: 'smmacademy.org',
  // Sign-in inside the app (one UI on every device). Leave apiUrl empty to keep the old hidden-frame sign-in.
  clientId: '669480539284-ul28spgtcqmt92eb19sad0l7kicd0rth.apps.googleusercontent.com',
  apiUrl: '',   // the "Anyone" web app deployment of the same Apps Script project: https://script.google.com/macros/s/…/exec
  readyTimeoutMs: 9000,
  // games rebuilt on GitHub, switched on one at a time (8 Dec 2026: set-work games, Y13 OOLA and Note game added;
  // then Y13 Theory OOLA, Y12 OOLA, Harmony and Tonality, Interactive Games, Live Quiz, Vocabulary Games and Composition Planner, through app.html)
  native: { k3values: 'lat.html?g=k3values', k3sums: 'lat.html?g=k3sums', notes: 'notes.html',
    pathetique: 'game.html?g=pathetique', brandenburg: 'game.html?g=brandenburg', purcell: 'game.html?g=purcell', wenlock: 'game.html?g=wenlock',
    festeburg: 'game.html?g=festeburg', psycho: 'game.html?g=psycho', killerqueen: 'game.html?g=killerqueen', starwars: 'game.html?g=starwars',
    defyinggravity: 'game.html?g=defyinggravity', houndsoflove: 'game.html?g=houndsoflove', claraschumann: 'game.html?g=claraschumann',
    revolver: 'game.html?g=revolver', pine: 'game.html?g=pine', berlioz: 'game.html?g=berlioz', batman: 'game.html?g=batman',
    release: 'game.html?g=release', breathing: 'game.html?g=breathing', samba: 'game.html?g=samba', estampes: 'game.html?g=estampes',
    riteofspring: 'game.html?g=riteofspring', petals: 'game.html?g=petals', oola: 'game.html?g=oola',
    oola13t: 'oola13t.html', oola12: 'oola12.html', theory: 'theory.html', puzzles: 'puzzles.html',   // 8 Dec 2026 (hardening): the ports that keep unsent answers on the device
    live: 'app.html?g=live', vocab: 'app.html?g=vocab', compose: 'compose.html',
    dictation: 'dictation-go.html' },   // 14 Dec 2026: Dictation opens the Apps Script page (…/exec?g=dictation) full window, so it works on every device
  start: 'portal'   // 'portal' = pupils land on the portal first (8 Dec 2026); 'menu' = land on the games menu drawn in the app
};

/* Set works by area of study (17 Dec 2026), in specification order. Used by every menu that lists set works:
   menu.js (games menu), pages/puzzles.txt (Interactive Games) and game/main-2.txt (menu inside the game page).
   SMMA_AOS.group(level, items) -> [{ h: area of study, items: [...] }]. An item is matched by its id, or else by the words in its
   title or work. Anything not matched goes under "Other set works", so a new game is never lost from a menu. */
window.SMMA_AOS = {
  gcse: [
    ['Instrumental Music 1700–1820', [['brandenburg', /brandenburg/i], ['pathetique', /path[eé]tique/i]]],
    ['Vocal Music', [['purcell', /purcell|music for a while/i], ['killerqueen', /killer queen/i]]],
    ['Music for Stage and Screen', [['defyinggravity', /defying gravity|wicked/i], ['starwars', /star wars/i]]],
    ['Fusions', [['release', /\brelease\b|afro celt/i], ['samba', /samba em prel/i]]]
  ],
  alevel: [
    ['Vocal Music', [['festeburg', /feste burg/i], ['wenlock', /wenlock/i]]],
    ['Instrumental Music', [['claraschumann', /schumann/i], ['berlioz', /berlioz|fantastique/i]]],
    ['Music for Film', [['batman', /batman/i], ['psycho', /psycho/i]]],
    ['Popular Music and Jazz', [['pine', /courtney pine|back in the day/i], ['houndsoflove', /hounds of love|kate bush/i], ['revolver', /revolver|beatles/i]]],
    ['Fusions', [['estampes', /estampes|debussy/i], ['breathing', /breathing under water|shankar/i]]],
    ['New Directions', [['petals', /petals|saariaho/i], ['riteofspring', /rite of spring|stravinsky/i]]]
  ],
  group: function (level, items) {
    var areas = this[level] || [], left = (items || []).slice(), out = [];
    function take(test) { var hit = left.filter(test); left = left.filter(function (x) { return hit.indexOf(x) < 0; }); return hit; }
    var byId = {};
    areas.forEach(function (a) { a[1].forEach(function (w) { byId[w[0]] = take(function (x) { return x.id === w[0]; }); }); });
    areas.forEach(function (a) {
      var got = [];
      a[1].forEach(function (w) { got = got.concat(byId[w[0]], take(function (x) { return w[1].test((x.title || '') + ' ' + (x.work || '')); })); });
      if (got.length) out.push({ h: a[0], items: got });
    });
    if (left.length) out.push({ h: 'Other set works', items: left });
    return out;
  }
};

/* House font (14 Dec 2026, Ngoni): Arial, as on Pearson Edexcel exam papers, for headings and text; normal capitals (no all-caps).
   Arimo (metric-identical to Arial) is loaded for Chromebooks and Android, which have no Arial.
   Every page loads this file, so the fonts are added here once; pages the app shows in its frames get them too.
   Music symbols keep their own fonts (MetDemo, Noto Music): only the page's heading/text fonts are changed. */
(function () {
  var FONT = 'https://fonts.googleapis.com/css2?family=Arimo:ital,wght@0,400;0,700;1,400;1,700&display=swap';
  var CSS = ':root,html.dark,html{--display:Arial,Arimo,"Helvetica Neue",Helvetica,sans-serif!important;--body:Arial,Arimo,"Helvetica Neue",Helvetica,sans-serif!important}' +
    'body{font-family:var(--body)!important}' +
    'h1,h2,h3,h4,.question,.q,.smma-word{font-family:var(--display)!important;letter-spacing:normal!important}' +
    'h1,h2,h3,h4{font-weight:700!important}' +
    'button,input,select,textarea,.btn{font-family:var(--body)!important}' +
    'body *:not(svg):not(svg *){text-transform:none!important}' +
    'h1,h2,h3,h4,h5,h6,button,.btn,a,label,small,span,p,li,div{letter-spacing:normal!important}' +
    // 14 Dec 2026 (UI review): game pages – "All games" went to the same place as Home, so it is hidden; on a phone the bar is logo + Home + Hand in work, with no sideways scrolling
    '#allBtn{display:none!important}@media (max-width:560px){.smma-bar .smma-t{display:none!important}.smma-bar .in{justify-content:space-between}.smma-bar a{padding:0 12px!important}}' +
    // games menu: Home and Hand in work at the top (menu.js)
    '#menu .top .tw{flex:1;min-width:0}.mnav{display:flex;gap:6px;flex:none}.mnav button{font-weight:600;font-size:.9rem;padding:9px 12px;border-radius:10px;border:1px solid rgba(244,241,232,.25);background:transparent;color:inherit;cursor:pointer;white-space:nowrap}.mnav button:hover{border-color:#d4af37}@media (max-width:420px){#menu .top img{width:40px!important;height:40px!important}.mnav button{padding:8px 10px}}' +
    // 17 Dec 2026: area of study headings inside Listening games
    '#menu h4{margin:14px auto 6px;font-size:1rem;color:#f4f1e8}#menu h3+h4{margin-top:4px}' +
    // 15 Dec 2026: the To do list lives on the home page, so the games menu no longer repeats it
    '#menu .todo{display:none!important}@media (max-width:420px){#menu .top h1{font-size:1.05rem!important}}' +
    // 15 Dec 2026: light mode contrast – a darker page behind white cards, borders and outlined buttons at 3:1, darker gold text, solid tags (game pages; the games menu stays navy)
    'html:not(.dark){--bg:#e8ebf1!important;--line:#aab3c2!important;--muted:#4b5563!important;--accent:#7a5f0a!important}html:not(.dark) :is(.opt,.btn.ghost,button.ghost,.ghost,input,select,textarea,.tyBox,.lg-theme){border-color:#8b95a7!important}html:not(.dark) :is(.card,.panel,.item,.row,.tile,#card,.empty){box-shadow:0 1px 3px rgba(14,27,51,.12)}html:not(.dark) :is(.opt,button):disabled{opacity:.85!important}html:not(.dark) .chip:not(.hot){background:#f1e4b8!important;color:#3a2c04!important;border:1px solid #a8862a!important}html:not(.dark) .chip.hot{border:1px solid currentColor!important}';
  // 15 Dec 2026 (UI review): with no colour chosen yet, pages follow the device setting; Chromebooks start in light mode
  try { if (!localStorage.getItem('lg-theme')) localStorage.setItem('lg-theme', /CrOS/.test(navigator.userAgent) ? 'light' : 'system'); } catch (e) {}
  // 15 Dec 2026 (UI review): a typed question already answered shows the answer and feedback only, not an empty box and a Check button
  if (/\/game\.html$/.test(location.pathname)) document.addEventListener('DOMContentLoaded', function () {
    var tidy = function () { var f = document.getElementById('fb'), b = f && f.querySelector('.feedback b'), done = !!(b && /^You have answered this one/.test(b.textContent || ''));
      document.querySelectorAll('.opt-typed').forEach(function (i) { var q = i.closest('p'); if (q && q.hidden !== done) q.hidden = done; });
      var t = document.getElementById('tyB'), tp = t && t.closest('p'); if (tp && tp.hidden !== done) tp.hidden = done; };
    new MutationObserver(tidy).observe(document.body, { childList: true, subtree: true });
  });
  function add(doc) {
    try {
      if (!doc || !doc.head || doc.getElementById('smma-font')) return;
      var l = doc.createElement('link'); l.rel = 'stylesheet'; l.href = FONT; doc.head.appendChild(l);
      var s = doc.createElement('style'); s.id = 'smma-font'; s.textContent = CSS; doc.head.appendChild(s);
    } catch (e) {}
  }
  function frames() {
    var f = document.querySelectorAll('iframe');
    for (var i = 0; i < f.length; i++) { try { add(f[i].contentDocument); } catch (e) {} }   // same-site frames only
  }
  function go() { add(document); frames(); }
  if (document.head) go(); else document.addEventListener('DOMContentLoaded', go);
  document.addEventListener('DOMContentLoaded', go);
  document.addEventListener('load', function (e) { if (e.target && e.target.tagName === 'IFRAME') { try { add(e.target.contentDocument); } catch (x) {} } }, true);
  setInterval(frames, 1500);
})();
