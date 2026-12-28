/* SMMA app ports (8 Dec 2026): Apps Script pages running from smmamusic.github.io.
   <g>.html calls SMMA_PORT({ g, title, src, first, keep }). pages/<g>.txt is the Apps Script page, copied unchanged
   (Apps Script version 166). It is drawn here with only the two values Apps Script wrote into it filled in:
     <?!= include_('Theme') ?>        -> the Theme block (Theme.html; the same block notes.html carries)
     <?!= JSON.stringify(home) ?>     -> the web-app address from config.js (what siteLink_('home') gives)
   Before the page's own code, the bridge below runs:
   - google.script.run: each call goes, with the same arguments, through the app's data bridge (SMMA_API) to the same
     Apps Script function, so every answer is saved and marked by the server exactly as before;
   - calls in "keep" carry the pupil's answers: each is kept on this device (localStorage "smmaOut:<g>") until the server
     has it; anything still held is sent again, in order and only as the same signed-in pupil, before the page's first call
     on the next visit, and in the background (every 20 seconds and when the connection comes back) until the server has it;
   - window.smmaBusy: the app waits while a save is on its way or held, before it closes the page;
   - 'smma-portal-ready' goes to the app once the page has drawn its first screen (the reply to a "first" call), or after 2.5 s;
   - links to other portal pages open in the app, in the same window; other sites open in a new tab.
   After the Theme block comes the app look: Montserrat, uppercase headings, gold #d4af37 on navy #0e1b33, Light / Dark / System kept.
   After a change to one of these pages in Apps Script, copy it into pages/<g>.txt again and raise V. */
(function () {
  var V = '20261228p1';
  var THEME_START = '<script>/* Light / Dark / System colour setting', THEME_END = '.lg-theme .lg-snd[aria-pressed=false]{color:var(--bad)}</style>\n';

  function bridge(O) {
    var P = window.parent, inApp = false; try { inApp = P !== window && !!P.SMMA_OPEN && P.location.origin === location.origin; } catch (e) {}
    window.SMMA_IN_APP = inApp;
    window.SMMA_CONFIG = window.SMMA_CONFIG || O.C;
    var FIRST = O.first || [], KEEP = O.keep || [], OUTK = 'smmaOut:' + O.g;
    window.SMMA_API_P = window.SMMA_API_P || new Promise(function (res) {
      if (inApp) return res(P.SMMA_API);
      var x = document.createElement('script'); x.src = 'api.js'; x.onload = function () { res(window.SMMA_API); }; document.head.appendChild(x);
    });
    // who is signed in: the app's games menu knows (never in a teacher's mirror view, where nothing is saved)
    function menu() { try { var L = inApp && P.SMMA_MENU && P.SMMA_MENU.last; return L && L[0] ? L[0] : null; } catch (e) { return null; } }
    function me() { var m = menu(); if (m && !m.mirror && m.email) return String(m.email).toLowerCase();
      try { var u = window.SMMA_API && SMMA_API.user && SMMA_API.user(); if (u && u.email) return String(u.email).toLowerCase(); } catch (e) {} return ''; }
    function mirror() { var m = menu(); return !!(m && m.mirror); }
    var MEM = null;   // storage full: answers wait here, so they are still sent again while the page is open
    function outGet() { if (MEM) return MEM.slice(); try { var o = JSON.parse(localStorage.getItem(OUTK) || '[]'); return Array.isArray(o) ? o : []; } catch (e) { return []; } }
    function outPut(o) { o = o.slice(-200); try { o.length ? localStorage.setItem(OUTK, JSON.stringify(o)) : localStorage.removeItem(OUTK); MEM = null; } catch (e) { MEM = o; } }
    // a newer draft of the same question replaces the older one; anything else is kept exactly as sent
    function key(fn, a) { return fn + '|' + JSON.stringify(/Draft$/.test(fn) ? a.slice(0, -1) : a); }
    function hold(fn, a, who, at) { var k = key(fn, a), o = outGet().filter(function (x) { return x.k !== k; }); o.push({ k: k, fn: fn, a: a, who: who, at: at }); outPut(o); return k; }
    function drop(k, at) { outPut(outGet().filter(function (x) { return !(x.k === k && x.at <= at); })); }
    function lost(e) { return /no reply|timed out|network|failed to fetch|not signed in|load failed|connection/i.test(String(e && e.message || e)); }
    var READ = /^(get[A-Z]|ping$|lqPoll$|lqBoot$)/, W = 0, flushing = null, LIVE = {}, started = false;
    function flush() {
      if (flushing) return flushing;
      var who = me(), mine = outGet().filter(function (x) { return x.who && x.who === who && !LIVE[x.k]; });
      if (!who || !mine.length) return Promise.resolve();
      W++;
      flushing = window.SMMA_API_P.then(function (A) {
        return mine.reduce(function (p, x) { return p.then(function (go) { if (go === false) return false;
          // skip it if the page has sent it again itself meanwhile (a newer draft, or the same call)
          if (LIVE[x.k] || (/Draft$/.test(x.fn) && LIVE['fn:' + x.fn]) || !outGet().some(function (y) { return y.k === x.k && y.at === x.at; })) return;
          return A.call.apply(null, [x.fn].concat(x.a)).then(function () { drop(x.k, x.at); }, function (e) { if (lost(e)) return false; drop(x.k, x.at); }); }); }, Promise.resolve());
      }).then(function () { W--; flushing = null; }, function () { W--; flushing = null; });
      return flushing;
    }
    function call(fn, args, ok, fail, uo) {
      var w = !READ.test(fn), who = me(), k = null, at = Date.now(); if (w) W++;
      if (KEEP.indexOf(fn) >= 0 && who && !mirror()) { k = hold(fn, args, who, at); LIVE[k] = (LIVE[k] || 0) + 1; LIVE['fn:' + fn] = (LIVE['fn:' + fn] || 0) + 1; }
      function done() { if (k) { if (!--LIVE[k]) delete LIVE[k]; if (!--LIVE['fn:' + fn]) delete LIVE['fn:' + fn]; } }
      // anything held from an earlier visit goes first, before the page's first call; after that it is retried in the background
      var first = started ? Promise.resolve() : (started = true, flush());
      first.then(function () { return window.SMMA_API_P; }).then(function (A) { return A.call.apply(null, [fn].concat(args)); }).then(function (v) {
        if (w) W--; done(); if (k) drop(k, at); if (FIRST.indexOf(fn) >= 0) setTimeout(window.smmaReady, 0); if (ok) ok(v, uo);
      }, function (e) {
        if (w) W--; done(); if (k && !lost(e)) drop(k, at); if (FIRST.indexOf(fn) >= 0) setTimeout(window.smmaReady, 0);
        // the bridge gave up waiting: the answer may still arrive, so it is reported like a dropped connection (the page tries again)
        if (/no reply/i.test(String(e && e.message || e))) e = new Error('Connection timed out – no reply from the server');
        if (fail) fail(e, uo); else if (window.console) console.error(e);
      });
    }
    function runner(ok, fail, uo) {
      return new Proxy({}, { get: function (_, k) {
        if (k === 'withSuccessHandler') return function (f) { return runner(f, fail, uo); };
        if (k === 'withFailureHandler') return function (f) { return runner(ok, f, uo); };
        if (k === 'withUserObject') return function (o) { return runner(ok, fail, o); };
        if (typeof k !== 'string' || k === 'then') return undefined;
        return function () { call(k, Array.prototype.slice.call(arguments), ok, fail, uo); };
      } });
    }
    window.google = window.google || {}; google.script = { run: runner(null, null, undefined) };
    window.smmaBusy = function () { var who = me(); return W > 0 || (!!who && navigator.onLine !== false && outGet().some(function (x) { return x.who === who; })); };
    window.addEventListener('online', function () { flush(); });
    setInterval(function () { if (outGet().length) flush(); }, 20000);
    var RX = /^https:\/\/script\.google\.com\/.*\/(exec|dev)(\?|#|$)/, WO = window.open;
    function abs(u) { try { return new URL(String(u || ''), location.href).href; } catch (x) { return String(u || ''); } }
    window.smmaGo = function (u) { if (inApp) P.SMMA_OPEN(u); else location.href = 'index.html'; };
    var stub = { closed: false, close: function () {}, focus: function () {}, opener: null };
    window.open = function (u, n) { var s = abs(u); if (RX.test(s)) { window.smmaGo(s); return stub; }
      if (/^_(top|parent|self)$/i.test(n || '') && /^https?:/i.test(s)) { WO.call(window, s, '_blank', 'noopener'); return stub; }
      return WO.apply(window, arguments); };
    window.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button) return; var a = e.target && e.target.closest ? e.target.closest('a[href]') : null; if (!a) return;
      var raw = a.getAttribute('href') || ''; if (/^(#|javascript:|mailto:|tel:|blob:|data:)/i.test(raw)) return;
      var h = a.href; if (RX.test(h)) { e.preventDefault(); window.smmaGo(h); return; }
      if (/^https?:/i.test(h) && !/^https:\/\/smmamusic\.github\.io\//.test(h)) { e.preventDefault(); WO.call(window, h, '_blank', 'noopener'); }
    }, false);
    var sent = false; window.smmaReady = function () { if (sent) return; sent = true; try { if (inApp) P.postMessage({ type: 'smma-portal-ready', title: document.title }, location.origin); } catch (e) {} };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(window.smmaReady, 2500); }); else setTimeout(window.smmaReady, 2500);
  }

  var LOOK = '<style>\n/* SMMA Music app look (8 Dec 2026): Montserrat, uppercase headings, gold #d4af37 on navy #0e1b33. Light / Dark / System kept.\n' +
    '   Loaded after the Theme block so these rules win; score extracts stay on white paper with dark ink. */\n' +
    ':root{--navy:#0e1b33;--gold:#d4af37;--accent:#8a6d12;--accent-soft:#f6efd8;--accent-ink:#0e1b33;--display:"Montserrat",system-ui,sans-serif;--body:"Montserrat",system-ui,sans-serif}\n' +
    'html.dark{--bg:#0e1b33;--surface:#16284a;--line:#243a63;--accent:#d4af37;--accent-soft:#1d3157;--accent-ink:#d4af37;--muted:#b7bfcf;--ink:#f4f1e8}\n' +
    'body{font-family:"Montserrat",system-ui,sans-serif}\n' +
    'h1,h2,h3,.top .t,.lvl,.fwhere b{text-transform:uppercase;letter-spacing:.04em}\nh1{font-weight:800}\n' +
    '.top,html.dark .top{background:#0e1b33!important;color:#f4f1e8;border-bottom:2px solid #d4af37}\n.top .clk{color:#d4af37}\n' +
    '.bar,html.dark .bar{background:#16284a}.bar i{background:#d4af37}\n' +
    '.btn,html.dark .btn{background:#d4af37;color:#0e1b33;box-shadow:none}\n' +
    '.btn:hover:not([disabled]):not(:disabled),html.dark .btn:hover:not([disabled]):not(:disabled){background:#e0c15a}\n' +
    '.btn.ghost,html.dark .btn.ghost{background:transparent;color:var(--ink);border:1px solid var(--line)}\n' +
    '.btn.ghost:hover:not([disabled]):not(:disabled){border-color:#d4af37}\n' +
    '.btn.on,.btn.ghost.on{background:#d4af37!important;border-color:#d4af37!important;color:#0e1b33!important}\n' +
    '.chip,html.dark .chip{background:rgba(212,175,55,.18);color:var(--ink)}\n' +
    '.lg-theme button[aria-pressed=true]{background:#d4af37;color:#0e1b33}\n' +
    '.btn:focus-visible,textarea:focus,input:focus-visible,select:focus-visible{outline-color:#d4af37}\n' +
    'html.dark textarea,html.dark input,html.dark select{background:#0e1b33;color:#f4f1e8;border-color:#243a63}\n' +
    'html.dark .panel{border-color:#243a63}\n</style>\n';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function get(u, mode) { return fetch(u + (u.indexOf('?') < 0 ? '?' : '&') + 'v=' + V, { cache: mode || 'default' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); }); }
  function theme(mode) { return get('notes.html', mode).then(function (s) { var a = s.indexOf(THEME_START), b = a < 0 ? -1 : s.indexOf(THEME_END, a); if (b < 0) throw new Error('Part of the page is out of date'); return s.slice(a, b + THEME_END.length); }); }

  window.SMMA_PORT = function (o) {
    var C = window.SMMA_CONFIG || {}, tries = 0;
    var cfg = { g: o.g, first: o.first, keep: o.keep, C: C };
    var head = '<meta charset="utf-8"><title>' + esc(o.title) + '</title>\n<script>(' + bridge + ')(' + JSON.stringify(cfg).replace(/</g, '\\u003c') + ');<\/script>\n';
    function fill(src, th) {
      var home = JSON.stringify(C.execUrl || '').replace(/</g, '\\u003c'), n = 0;
      var out = src.replace(/<\?!=\s*include_\('Theme'\)\s*\?>/g, function () { n++; return th + LOOK; })
        .replace(/<\?!=\s*JSON\.stringify\(home\)\s*\?>/g, function () { n++; return home; });
      if (n !== 2 || out.indexOf('<?') >= 0) throw new Error('Part of the page is out of date');
      out = out.replace(/<link [^>]*fonts\.googleapis\.com\/css2\?family=Montserrat[^>]*>\s*/, '');   // smma.css sets every font, so this one was fetched and never seen
      var m = /<head[^>]*>/i.exec(out); if (!m) throw new Error('Part of the page is out of date');
      return out.slice(0, m.index + m[0].length) + head + out.slice(m.index + m[0].length);
    }
    function load(mode) { return Promise.all([get('pages/' + o.g + '.txt', mode), theme(mode)]).then(function (t) { return fill(t[0], t[1]); }); }
    function write(html) { document.open(); document.write(html); document.close(); }
    function fail(e) {
      if (++tries < 3) return setTimeout(function () { load('reload').then(write, fail); }, 800 * tries);
      document.body.innerHTML = '<div style="min-height:100vh;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;text-align:center;padding:24px;font-family:Montserrat,system-ui,sans-serif;color:#f4f1e8">' +
        '<p style="margin:0">This page could not open just now.</p><p style="margin:0;opacity:.7;font-size:.9rem">' + esc(e && e.message || e) + '</p>' +
        '<button type="button" onclick="location.reload()" style="font:700 1rem Montserrat,system-ui,sans-serif;padding:12px 24px;border-radius:12px;border:0;background:#d4af37;color:#0e1b33;cursor:pointer">Try again</button></div>';
      try { if (window.parent !== window) window.parent.postMessage({ type: 'smma-portal-ready', title: o.title }, location.origin); } catch (x) {}
    }
    load().then(write, fail);
  };
})();
