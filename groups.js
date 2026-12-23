/* Show or hide menu groups (23 Dec 2026, Ngoni): test accounts only. A list under the key-stage heading on the home, with a tick for each key-stage
   tab and each group on the page (This week, Set works, Exam skills, Leaderboards…). An unticked one goes from the test account's own menu.
   - Each group also folds away to its heading: press the heading to fold or open it. A link to a folded group opens it.
   - Pupils never see the list or the folding, and nothing is ever hidden from them. The mirror view of a pupil shows everything the pupil sees.
   - The choice is kept with the account on the server (getMenuGroups / saveMenuGroups, MenuGroups.gs, which checks the account again), so it
     follows the account to any computer. A copy here means the menu opens the right way at once, and holds the choice while there is no connection.
   - Display only: menu.js draws the page as before and this file takes away what is unticked. Links, homework and marks are untouched.
   To turn it off, take the groups.js line out of crops.js. */
(function () {
  'use strict';
  if (window.SMMA_GROUPS) return;
  var KEY = 'smma-groups', open = false, asked = '', saving = false, again = false;
  var st = document.createElement('style');
  st.textContent = '#menu [data-grp][hidden] { display:none !important; }' +
    '#menu .gsh { margin-top:12px; } #menu .gsh summary { display:inline-flex; align-items:center; min-height:44px; cursor:pointer; color:var(--acc); font-weight:700; }' +
    '#menu .gsh .in { background:var(--panel); border:1px solid var(--line); border-radius:14px; padding:14px 18px; }' +
    '#menu .gsh fieldset { border:0; margin:0 0 8px; padding:0; min-width:0; display:flex; flex-wrap:wrap; gap:0 22px; } #menu .gsh legend { padding:0; font-weight:700; color:var(--hi); }' +
    '#menu .gsh label { display:inline-flex; align-items:center; gap:8px; min-height:44px; cursor:pointer; } #menu .gsh input { width:20px; height:20px; margin:0; accent-color:var(--acc); }' +
    '#menu .gsh .ft { display:flex; flex-wrap:wrap; align-items:center; gap:8px 16px; color:var(--mut); font-size:.9rem; }' +
    '#menu .gsh .ft button { min-height:44px; padding:0 14px; border-radius:10px; border:1px solid var(--line); background:none; font-weight:700; cursor:pointer; } #menu .gsh .ft button:disabled { opacity:.5; cursor:default; }';
  st.textContent += '#menu .gsf > :not(.sh):not(h2) { display:none !important; } #menu .gsf > .sh, #menu .gsf > h2 { margin-bottom:0; }' +
    '#menu .gsb { display:inline-flex; align-items:center; gap:10px; min-height:44px; margin:-8px 0; padding:0; border:0; background:none; white-space:nowrap; cursor:pointer; } #menu .gsb:hover { color:var(--acc); }' +
    '#menu .gsb::after { content:""; flex:none; width:8px; height:8px; margin-top:-4px; border:solid var(--acc); border-width:0 2px 2px 0; transform:rotate(45deg); } #menu .gsb[aria-expanded=false]::after { margin-top:0; transform:rotate(-45deg); }';
  document.head.appendChild(st);

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function all(s) { return [].slice.call(document.querySelectorAll('#menu ' + s)); }
  // the copy on this device: e = the account, h = what is hidden ("gcse" a tab, "gcse/Set works" a group, "-gcse/Set works" a group folded to its heading), d = not yet saved to the account
  function kept() { try { var x = JSON.parse(localStorage.getItem(KEY) || 'null'); return x && Array.isArray(x.h) ? x : null; } catch (e) { return null; } }
  var mem = null;
  function keep(x) { mem = x; try { localStorage.setItem(KEY, JSON.stringify(x)); } catch (e) {} }
  function mine(m) { var e = String(m.email || '').toLowerCase(), x = mem && mem.e === e ? mem : kept(); return x && x.e === e ? x : { e: e, h: [], d: 0 }; }
  function now() { var L = window.SMMA_MENU.last, m = L && L[2] && L[0]; return m && m.isTest && !m.mirror ? m : null; }
  function redraw() { if (!document.body.classList.contains('paged')) window.SMMA_MENU.redraw(); }

  /* ---------- the account's own copy ---------- */
  function save() {
    var m = now(); if (!m) return; if (saving) { again = true; return; }
    var x = mine(m), was = JSON.stringify(x.h); saving = true; say('Saving\u2026');
    window.SMMA_API.call('saveMenuGroups', x.h).then(function () {
      saving = false; var y = mem && mem.e === x.e ? mem : x; if (JSON.stringify(y.h) === was) { keep({ e: x.e, h: y.h, d: 0 }); say('Saved.'); }
      if (again) { again = false; save(); }
    }, function () { saving = false; if (again) { again = false; return save(); } say('Kept on this computer. It will save to your account next time the menu opens.'); });
  }
  function load(m) {
    var e = String(m.email || '').toLowerCase(); if (asked === e || !window.SMMA_API) return; asked = e;
    if (mine(m).d) return save();
    window.SMMA_API.call('getMenuGroups').then(function (h) {
      var x = mine(m); if (!Array.isArray(h) || x.d || saving || JSON.stringify(h) === JSON.stringify(x.h)) return;
      keep({ e: e, h: h, d: 0 }); if (now()) redraw();
    }, function () { asked = ''; });
  }
  var said = '';
  function say(t) { said = t; var s = document.querySelector('#menu .gsh [role=status]'); if (s) s.textContent = t; }

  /* ---------- after every draw of the home ---------- */
  function lay(m, ks, live) {
    if (!m || m.mirror) return;
    if (live && !m.isTest) { mem = null; try { localStorage.removeItem(KEY); } catch (e) {} return; }   // a pupil on a computer a test account has used
    var x = live ? mine(m) : kept(); if (!x) return;
    var tabs = all('.ks [data-k]').map(function (b) { return { k: b.getAttribute('data-k'), t: b.textContent, b: b }; });
    var grps = all('.stage [data-grp]').map(function (s) { return { k: ks + '/' + s.getAttribute('data-grp'), t: s.getAttribute('data-grp'), s: s }; });
    function off(k) { return x.h.indexOf(k) >= 0; }
    var left = tabs.filter(function (t) { return !off(t.k); }); if (!left.length) left = tabs;   // one tab always stays
    if (live) panel(x, tabs, grps, left, off);
    // every group folds from its heading
    all('[data-grp]').forEach(function (s) {
      var k = (s.closest('.stage') ? ks : 'staff') + '/' + s.getAttribute('data-grp'), t = s.querySelector('.sh h3, h2'), b = document.createElement('button'); if (!t || t.querySelector('.gsb')) return;
      b.type = 'button'; b.className = 'gsb'; b.setAttribute('data-gsb', k); while (t.firstChild) b.appendChild(t.firstChild); t.appendChild(b); fold(s, b, off('-' + k)); });
    // what is hidden
    grps.forEach(function (g) { if (off(g.k)) g.s.hidden = true; });
    all('[data-jump]').forEach(function (b) { if ((b.closest('.jump') || b.hasAttribute('data-lbnav')) && off(ks + '/' + b.getAttribute('data-jump'))) b.remove(); });
    var j = document.querySelector('#menu .jump'); if (j && j.children.length < 2) j.remove();
    if (left.length < tabs.length) {
      tabs.forEach(function (t) { if (left.indexOf(t) < 0) t.b.remove(); });
      if (left.length === 1) { var r = document.querySelector('#menu .ks'); if (r) r.style.display = 'none'; }
      if (!left.some(function (t) { return t.k === ks; })) setTimeout(function () { var b = document.querySelector('#menu .ks [data-k="' + left[0].k + '"]'); if (b) b.click(); }, 0);   // the tab last looked at is hidden: the first one left opens
    }
    if (live) load(m);
  }
  function fold(s, b, shut) { s.classList.toggle('gsf', shut); b.setAttribute('aria-expanded', String(!shut)); }
  function turn(b, shut) {
    var m = now(); if (!m) return; var k = '-' + b.getAttribute('data-gsb'), h = mine(m).h.filter(function (y) { return y !== k; }), a = document.querySelector('#menu [data-gshall]'); if (shut) h.push(k);
    fold(b.closest('[data-grp]'), b, shut); if (a) a.disabled = !h.length; keep({ e: String(m.email || '').toLowerCase(), h: h, d: 1 }); save();
  }
  function panel(x, tabs, grps, left, off) {
    var h = document.querySelector('#menu .sth'); if (!h) return;
    function tick(k, t, on, lock) { return '<label><input type="checkbox" data-gsh="' + esc(k) + '"' + (on ? ' checked' : '') + (lock ? ' disabled' : '') + '>' + esc(t) + '</label>'; }
    var d = document.createElement('details'), title = h.querySelector('h2'); d.className = 'gsh'; d.open = open;
    d.innerHTML = '<summary>Show or hide groups</summary><div class="in">' +
      (tabs.length > 1 ? '<fieldset><legend>Key stages</legend>' + tabs.map(function (t) { var on = left.indexOf(t) >= 0; return tick(t.k, t.t, on, on && left.length === 1); }).join('') + '</fieldset>' : '') +
      '<fieldset><legend>' + esc(title ? title.textContent : 'Groups') + '</legend>' + grps.map(function (g) { return tick(g.k, g.t, !off(g.k)); }).join('') + '</fieldset>' +
      '<div class="ft"><button type="button" data-gshall' + (x.h.length ? '' : ' disabled') + '>Show everything</button><span>Only your own menu changes. Pupils still see every group.</span><span role="status">' + esc(said) + '</span></div></div>';
    h.parentNode.insertBefore(d, h.nextSibling);
    d.addEventListener('toggle', function () { if (d.isConnected) open = d.open; });
  }
  function set(h, back) {
    var m = now(); if (!m) return; keep({ e: String(m.email || '').toLowerCase(), h: h, d: 1 }); said = ''; open = true;
    window.SMMA_MENU.redraw(); save();
    var f = all('.gsh [data-gsh]').filter(function (i) { return i.getAttribute('data-gsh') === back; })[0] || document.querySelector('#menu .gsh summary'); if (f) f.focus({ preventScroll: true });
  }
  document.addEventListener('change', function (ev) {
    var k = ev.target && ev.target.getAttribute && ev.target.getAttribute('data-gsh'), m = k && now(); if (!m) return;
    var h = mine(m).h.filter(function (y) { return y !== k; }); if (!ev.target.checked) h.push(k); set(h, k);
  });
  document.addEventListener('click', function (ev) {
    if (!ev.target.closest) return; if (ev.target.closest('#menu [data-gshall]')) return set([], '');
    var b = ev.target.closest('#menu .gsb'), j = ev.target.closest('#menu [data-jump]'); if (b) return turn(b, b.getAttribute('aria-expanded') === 'true');
    if (j) b = all('.gsf .gsb').filter(function (y) { return y.closest('[data-grp]').getAttribute('data-grp') === j.getAttribute('data-jump'); })[0]; if (b) turn(b, false);
  });

  function start() {
    var X = window.SMMA_EXTRA; if (!X || !X.mount || !window.SMMA_MENU) return;
    window.SMMA_GROUPS = 1;
    var mount = X.mount; X.mount = function (m, ks, live) { var r = mount.apply(X, arguments); try { lay(m, ks, live); } catch (e) {} return r; };
    if (window.SMMA_MENU.last) redraw();   // drawn before this file arrived
  }
  if (document.readyState === 'loading' && !(window.SMMA_EXTRA && window.SMMA_MENU)) document.addEventListener('DOMContentLoaded', start); else start();
})();
