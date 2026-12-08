/* SMMA data bridge (8 Dec 2026)
   Talks to the Apps Script portal through a hidden frame at …/exec?g=rpc, which runs the same server functions
   the pupil pages already use, as the signed-in pupil.

   SMMA_API.call(fn, ...args)        -> Promise of the server's answer
   SMMA_API.save(fn, ...args)        -> resolves at once; the call is kept in a local outbox (survives reloads,
                                        lost signal, closed laptops) and sent in order until the server confirms it
   SMMA_API.cached(fn, args, onData) -> shows the last copy straight away, then refreshes it from the server
   SMMA_API.pending()                -> number of saves not yet confirmed */
(function () {
  var BASE = window.SMMA_CONFIG.execUrl, OUTBOX = 'smma-outbox-v1', CACHE = 'smma-cache-v1:';
  var frame = null, target = null, targetOrigin = '*', ready = false, waiters = [], calls = {}, seq = 0, flushing = false;
  var ORIGIN_RX = /(^https:\/\/script\.google\.com$)|(\.googleusercontent\.com$)/;

  function ls(k, v) {
    try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); }
    catch (x) { return null; }
  }
  // Apps Script puts the real page in a nested sandbox frame: accept a window anywhere inside our iframe
  function inside(win, host) {
    try { for (var w = win, i = 0; w && i < 5; i++) { if (w === host) return true; if (w === w.parent) break; w = w.parent; } } catch (x) {}
    return false;
  }
  function mount() {
    ready = false; target = null;
    if (frame) frame.remove();
    frame = document.createElement('iframe');
    frame.id = 'rpc'; frame.title = 'data bridge'; frame.setAttribute('aria-hidden', 'true');
    frame.style.cssText = 'position:absolute;width:0;height:0;border:0;visibility:hidden';
    frame.src = BASE + '?g=rpc';
    document.body.appendChild(frame);
  }
  function whenReady() { return ready ? Promise.resolve() : new Promise(function (r) { waiters.push(r); }); }

  window.addEventListener('message', function (e) {
    if (!ORIGIN_RX.test(e.origin) || !frame || !inside(e.source, frame.contentWindow)) return;
    var d = e.data || {};
    if (d.type === 'smma-rpc-ready') {
      ready = true; target = e.source; targetOrigin = e.origin;
      var w = waiters; waiters = []; w.forEach(function (f) { f(); }); flush();
    }
    if (d.type === 'smma-rpc-result' && calls[d.id]) {
      var c = calls[d.id]; delete calls[d.id]; clearTimeout(c.t);
      d.ok ? c.res(d.value) : c.rej(new Error(d.error || 'Server error'));
    }
  });

  function call(fn) {
    var args = Array.prototype.slice.call(arguments, 1);
    return whenReady().then(function () {
      return new Promise(function (res, rej) {
        var id = 'c' + (++seq) + '_' + Date.now();
        calls[id] = { res: res, rej: rej, t: setTimeout(function () { delete calls[id]; rej(new Error('No reply from the server')); }, 30000) };
        target.postMessage({ type: 'smma-rpc', id: id, fn: fn, args: args }, targetOrigin);
      });
    });
  }

  function save(fn) {
    var args = Array.prototype.slice.call(arguments, 1), box = ls(OUTBOX) || [];
    box.push({ fn: fn, args: args, at: Date.now(), tries: 0 });
    ls(OUTBOX, box); flush();
    return Promise.resolve({ queued: true });
  }
  function flush() {
    if (flushing || !ready || !navigator.onLine) return;
    var box = ls(OUTBOX) || []; if (!box.length) return;
    flushing = true;
    var item = box[0];
    call.apply(null, [item.fn].concat(item.args)).then(function () {
      var b = ls(OUTBOX) || []; b.shift(); ls(OUTBOX, b); flushing = false; flush();
    }, function (err) {
      var b = ls(OUTBOX) || [], msg = String(err && err.message || err);
      // The server refused it for good (e.g. time up, already answered): drop it, keep it in a log, move on
      if (/time is up|already|unknown question|not need|press start/i.test(msg) || (b[0] && b[0].tries >= 20)) {
        var dead = ls(OUTBOX + ':failed') || []; dead.push({ item: b.shift(), error: msg, when: Date.now() }); ls(OUTBOX + ':failed', dead.slice(-50));
        ls(OUTBOX, b); flushing = false; flush(); return;
      }
      if (b[0]) { b[0].tries++; ls(OUTBOX, b); }
      flushing = false; setTimeout(flush, Math.min(30000, 1000 * Math.pow(2, (b[0] && b[0].tries) || 1)));
    });
  }

  function cached(fn, args, onData) {
    var key = CACHE + fn + ':' + JSON.stringify(args || []), hit = ls(key);
    if (hit && onData) { try { onData(hit.v, true); } catch (x) {} }
    return call.apply(null, [fn].concat(args || [])).then(function (v) { ls(key, { v: v, at: Date.now() }); if (onData) onData(v, false); return v; });
  }

  window.addEventListener('online', flush);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) flush(); });
  setInterval(flush, 15000);

  window.SMMA_API = {
    call: call, save: save, cached: cached,
    pending: function () { return (ls(OUTBOX) || []).length; },
    ready: function () { return ready; },
    reconnect: mount
  };
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
