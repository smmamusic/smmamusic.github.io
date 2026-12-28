/* SMMA data bridge (8 Dec 2026)
   Runs the same server functions the pupil pages already use, as the signed-in pupil. Two ways of reaching them:
   - sign-in in the app (config.js apiUrl + clientId set): the pupil signs in with Google here, and each call is sent
     straight to the Apps Script sign-in entry point with that sign-in, which Google checks. Works on every device,
     including Safari and iPhone, which block Google's sign-in inside frames.
   - hidden frame (apiUrl empty): a hidden frame at …/exec?g=rpc, signed in through the browser's Google cookie.

   SMMA_API.call(fn, ...args)        -> Promise of the server's answer
   SMMA_API.save(fn, ...args)        -> resolves at once; the call is kept in a local outbox (survives reloads,
                                        lost signal, closed laptops, signing in again) and sent in order until the server confirms it
   SMMA_API.cached(fn, args, onData) -> shows the last copy straight away, then refreshes it from the server
   SMMA_API.pending()                -> number of saves not yet confirmed
   SMMA_API.direct                   -> true when signing in happens in the app
   SMMA_API.signInButton(el)         -> draws Google's sign-in button in el
   SMMA_API.user()                   -> { email, name } of the pupil signed in here, or null
   Events on window (sign-in in the app only): 'smma-signin' (the pupil needs to sign in; detail.wrong = a non-school
   account was chosen) and 'smma-signed-in'. */
(function () {
  var CFG = window.SMMA_CONFIG, BASE = CFG.execUrl, OUTBOX = 'smma-outbox-v1', CACHE = 'smma-cache-v1:', TOKEN = 'smma-signin-v1';
  var DIRECT = !!(CFG.apiUrl && CFG.clientId);
  var frame = null, target = null, targetOrigin = '*', ready = false, waiters = [], calls = {}, seq = 0, flushing = false;
  // Shown inside the school Google page (…/exec?g=app, for iPhone, iPad and Safari): that page passes each call on, so no hidden frame is needed
  var HOSTED = !DIRECT && window.parent !== window && /[?&]host=1(&|$)/.test(location.search);
  var ORIGIN_RX = /(^https:\/\/script\.google\.com$)|(\.googleusercontent\.com$)/;

  function ls(k, v) {
    try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); }
    catch (x) { return null; }
  }
  function whenReady() { return ready ? Promise.resolve() : new Promise(function (r) { waiters.push(r); }); }
  function setReady() {
    ready = true;
    var w = waiters; waiters = []; w.forEach(function (f) { f(); }); flush();
  }
  function fire(name, detail) { try { window.dispatchEvent(new CustomEvent(name, { detail: detail || {} })); } catch (x) {} }

  /* ---------------- hidden frame ---------------- */
  // Apps Script puts the real page in a nested sandbox frame: accept a window anywhere inside our iframe
  function inside(win, host) {
    try { for (var w = win, i = 0; w && i < 5; i++) { if (w === host) return true; if (w === w.parent) break; w = w.parent; } } catch (x) {}
    return false;
  }
  function mount() {
    ready = false; target = null;
    if (HOSTED) {
      var n = 0; (function ping() { if (ready || n++ > 60) return; try { window.parent.postMessage({ type: 'smma-rpc-ping' }, '*'); } catch (x) {} setTimeout(ping, 500); })();
      return;
    }
    if (frame) frame.remove();
    frame = document.createElement('iframe');
    frame.id = 'rpc'; frame.title = 'data bridge'; frame.setAttribute('aria-hidden', 'true');
    frame.style.cssText = 'position:absolute;width:0;height:0;border:0;visibility:hidden';
    frame.src = BASE + '?g=rpc';
    document.body.appendChild(frame);
  }
  window.addEventListener('message', function (e) {
    if (DIRECT || !ORIGIN_RX.test(e.origin) || (HOSTED ? e.source !== window.parent : !frame || !inside(e.source, frame.contentWindow))) return;
    var d = e.data || {};
    if (d.type === 'smma-rpc-ready' && !(HOSTED && ready)) { target = e.source; targetOrigin = e.origin; setReady(); }
    if (d.type === 'smma-rpc-result' && calls[d.id]) {
      var c = calls[d.id]; delete calls[d.id]; clearTimeout(c.t);
      d.ok ? c.res(d.value) : c.rej(new Error(d.error || 'Server error'));
    }
  });
  function frameCall(fn, args) {
    return whenReady().then(function () {
      return new Promise(function (res, rej) {
        var id = 'c' + (++seq) + '_' + Date.now();
        calls[id] = { res: res, rej: rej, t: setTimeout(function () { delete calls[id]; rej(new Error('No reply from the server')); }, 30000) };
        target.postMessage({ type: 'smma-rpc', id: id, fn: fn, args: args }, targetOrigin);
      });
    });
  }

  /* ---------------- sign-in in the app ---------------- */
  var gisP = null, renewT = null, renewing = false, authFails = [];
  var inFrame = (function () { try { return window.parent !== window && window.parent.location.origin === location.origin && !!window.parent.SMMA_API; } catch (x) { return false; } })();

  function jwt(t) {
    try { var p = String(t).split('.')[1].replace(/-/g, '+').replace(/_/g, '/'); while (p.length % 4) p += '=';
      return JSON.parse(decodeURIComponent(escape(atob(p)))); } catch (x) { return null; }
  }
  // The sign-in Google gives lasts an hour; one with less than a minute left is treated as gone.
  function current() { var s = ls(TOKEN); return s && s.t && s.exp * 1000 > Date.now() + 60000 ? s : null; }
  function gis() {
    return gisP || (gisP = new Promise(function (res, rej) {
      if (window.google && google.accounts && google.accounts.id) return start(res);
      var s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
      s.onload = function () { start(res); };
      s.onerror = function () { gisP = null; rej(new Error('Google sign-in could not load')); };
      document.head.appendChild(s);
    }));
    function start(res) {
      google.accounts.id.initialize({
        client_id: CFG.clientId, callback: onCred, hd: CFG.domain, auto_select: true, itp_support: true,
        use_fedcm_for_prompt: true, cancel_on_tap_outside: false, context: 'signin'
      });
      res(google.accounts.id);
    }
  }
  function onCred(r) {
    var p = jwt(r && r.credential);
    if (!p) return;
    if (CFG.domain && p.hd !== CFG.domain) { renewing = false; fire('smma-signin', { wrong: p.email || '' }); return; }
    ls(TOKEN, { t: r.credential, exp: p.exp, email: p.email, name: p.name || '' });
    signedIn();
  }
  function signedIn() {
    var s = current(); if (!s) return;
    renewing = false;
    clearTimeout(renewT);   // renewed quietly five minutes before it runs out, so a pupil mid-game is not interrupted
    renewT = setTimeout(renew, Math.max(10000, s.exp * 1000 - Date.now() - 5 * 60000));
    setReady(); fire('smma-signed-in', { email: s.email, name: s.name });
  }
  function need() {
    renewing = false;
    if (inFrame) { try { return window.parent.SMMA_API.need(); } catch (x) {} }
    fire('smma-signin', {});
  }
  // Quiet sign-in: if the pupil has signed in on this device before, Google signs them straight back in.
  // If that does not happen within a few seconds, the pupil is asked to press the sign-in button.
  function renew() {
    if (renewing) return;
    var now = Date.now(); authFails = authFails.filter(function (t) { return now - t < 120000; });
    if (authFails.length >= 2) return need();   // the server keeps refusing: stop asking Google and show the button
    if (inFrame) { try { return window.parent.SMMA_API.renew(); } catch (x) {} }
    renewing = true;
    gis().then(function (id) { id.prompt(); }, function () {});
    setTimeout(function () { if (renewing && !current()) need(); renewing = false; }, 5000);
  }
  function whenSigned() {
    var s = current(); if (s) return Promise.resolve(s);
    if (ready) { ready = false; renew(); }
    return whenReady().then(whenSigned);
  }
  function post(s, fn, args) {
    var ctl = window.AbortController ? new AbortController() : null;
    var t = setTimeout(function () { if (ctl) ctl.abort(); }, 30000);
    // text/plain keeps this a simple request, which Apps Script answers from any browser
    return fetch(CFG.apiUrl, {
      method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, credentials: 'omit', redirect: 'follow',
      body: JSON.stringify({ token: s.t, fn: fn, args: args }), signal: ctl ? ctl.signal : undefined
    }).then(function (r) { return r.text(); }).then(function (txt) {
      clearTimeout(t);
      var d; try { d = JSON.parse(txt); } catch (x) { throw new Error('No reply from the server'); }
      if (d.auth) {
        authFails.push(Date.now());
        try { if ((ls(TOKEN) || {}).t === s.t) localStorage.removeItem(TOKEN); } catch (x) {}
        ready = false; renew();
        throw new Error('Not signed in');
      }
      if (!d.ok) throw new Error(d.error || 'Server error');
      return d.value;
    }, function (e) {
      clearTimeout(t);
      throw (e && e.message === 'Not signed in') ? e : new Error('No reply from the server');
    });
  }
  if (DIRECT) window.addEventListener('storage', function (e) { if (e.key === TOKEN && current()) signedIn(); });   // signed in in another window or frame

  /* ---------------- calls, outbox, cache ---------------- */
  function call(fn) {
    var args = Array.prototype.slice.call(arguments, 1);
    if (!DIRECT) return frameCall(fn, args);
    return whenSigned().then(function (s) { return post(s, fn, args); });
  }

  // The outbox. If this device's storage is full the items wait in memory, so they are still sent while the page is open
  var MEM = null;
  function outGet() { return MEM ? MEM.slice() : ls(OUTBOX) || []; }
  function outPut(b) { try { localStorage.setItem(OUTBOX, JSON.stringify(b)); MEM = null; } catch (x) { MEM = b; } }

  function save(fn) {
    var args = Array.prototype.slice.call(arguments, 1), box = outGet();
    box.push({ fn: fn, args: args, at: Date.now(), tries: 0 });
    outPut(box); flush();
    return Promise.resolve({ queued: true });
  }
  // Taken out by what it is, not by its place: another open tab may have sent and removed the first item meanwhile
  function same(a, b) { return a.at === b.at && a.fn === b.fn && JSON.stringify(a.args) === JSON.stringify(b.args); }
  function find(b, item) { for (var i = 0; i < b.length; i++) if (same(b[i], item)) return i; return -1; }
  function flush() {
    if (flushing || !ready || !navigator.onLine) return;
    var box = outGet(); if (!box.length) return;
    flushing = true;
    var item = box[0];
    call.apply(null, [item.fn].concat(item.args)).then(function () {
      var b = outGet(), i = find(b, item); if (i >= 0) { b.splice(i, 1); outPut(b); } flushing = false; flush();
    }, function (err) {
      var b = outGet(), i = find(b, item), mine = b[i], msg = String(err && err.message || err);
      // Waiting for the pupil to sign in again: keep the answer and send it once they have (signing in calls flush)
      if (/not signed in/i.test(msg)) { flushing = false; return; }
      // The server refused it for good (e.g. time up, already answered): drop it, keep it in a log, move on.
      // An answer that simply could not reach the server is never dropped: it is kept and tried again.
      if (/time is up|already|unknown question|not need|press start/i.test(msg) || (mine && mine.tries >= 20 && !/no reply/i.test(msg))) {
        if (mine) { var dead = ls(OUTBOX + ':failed') || []; dead.push({ item: b.splice(i, 1)[0], error: msg, when: Date.now() }); ls(OUTBOX + ':failed', dead.slice(-50)); outPut(b); }
        flushing = false; flush(); return;
      }
      if (mine) { mine.tries++; outPut(b); }
      flushing = false; setTimeout(flush, Math.min(30000, 1000 * Math.pow(2, Math.min(15, (mine && mine.tries) || 1))));
    });
  }

  function cached(fn, args, onData) {
    var key = CACHE + fn + ':' + JSON.stringify(args || []), hit = ls(key);
    if (hit && onData) { try { onData(hit.v, true); } catch (x) {} }
    return call.apply(null, [fn].concat(args || [])).then(function (v) { ls(key, { v: v, at: Date.now() }); if (onData) onData(v, false); return v; });
  }

  window.addEventListener('online', flush);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { if (DIRECT && ready && !current()) { ready = false; renew(); } flush(); } });
  setInterval(flush, 15000);

  window.SMMA_API = {
    call: call, save: save, cached: cached,
    pending: function () { return (outGet()).length; },
    ready: function () { return ready; },
    reconnect: DIRECT ? function () { if (current()) signedIn(); else { ready = false; renew(); } } : mount,
    direct: DIRECT,
    hosted: HOSTED,
    user: function () { var s = DIRECT && current(); return s ? { email: s.email, name: s.name } : null; },
    signInButton: function (el) {
      if (!DIRECT || !el) return;
      gis().then(function (id) {
        el.innerHTML = '';
        id.renderButton(el, { type: 'standard', theme: 'filled_blue', size: 'large', shape: 'pill', text: 'signin_with', logo_alignment: 'left', width: 260 });
      }, function () { el.textContent = 'Google sign-in could not load. Check the connection and try again.'; });
    },
    signOut: function () { try { localStorage.removeItem(TOKEN); } catch (x) {} ready = false; try { google.accounts.id.disableAutoSelect(); } catch (x) {} need(); },
    need: need, renew: renew
  };
  if (DIRECT) { if (current()) signedIn(); else renew(); }
  else if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
