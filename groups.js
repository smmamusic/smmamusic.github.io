/* Collapsible menu groups (23 Dec 2026, Ngoni): test accounts only. On the home, each group (Teaching, This week, Set works, Exam skills, Leaderboards…)
   folds away to its heading: press the heading to fold or open it. A link to a folded group opens it.
   - Pupils never see this, and nothing is ever folded for them. The mirror view of a pupil shows exactly what the pupil sees.
   - The choice is kept with the account on the server (getMenuGroups / saveMenuGroups, MenuGroups.gs, which checks the account again), so it
     follows the account to any computer. A copy here means the menu opens the right way at once, and holds the choice while there is no connection.
   - Display only: menu.js draws the page as before. Links, homework and marks are untouched.
   To turn it off, take the groups.js line out of crops.js. */
(function () {
  'use strict';
  if (window.SMMA_GROUPS) return;
  var KEY = 'smma-groups', asked = '', saving = false, again = false, mem = null;
  var st = document.createElement('style');
  st.textContent = '#menu .gsf > :not(.sh):not(h2) { display:none !important; } #menu .gsf > .sh, #menu .gsf > h2 { margin-bottom:0; }' +
    '#menu .gsb { display:inline-flex; align-items:center; gap:10px; min-height:44px; margin:-8px 0; padding:0; border:0; background:none; white-space:nowrap; cursor:pointer; } #menu .gsb:hover { color:var(--acc); }' +
    '#menu .gsb::after { content:""; flex:none; width:8px; height:8px; margin-top:-4px; border:solid var(--acc); border-width:0 2px 2px 0; transform:rotate(45deg); } #menu .gsb[aria-expanded=false]::after { margin-top:0; transform:rotate(-45deg); }';
  document.head.appendChild(st);

  function all(s) { return [].slice.call(document.querySelectorAll('#menu ' + s)); }
  // the copy on this device: e = the account, h = the folded groups ("gcse/Set works"), d = not yet saved to the account
  function kept() { try { var x = JSON.parse(localStorage.getItem(KEY) || 'null'); return x && Array.isArray(x.h) ? x : null; } catch (e) { return null; } }
  function keep(x) { mem = x; try { localStorage.setItem(KEY, JSON.stringify(x)); } catch (e) {} }
  function acc(m) { return String(m.email || '').toLowerCase(); }
  function mine(m) { var e = acc(m), x = mem && mem.e === e ? mem : kept(); return x && x.e === e ? x : { e: e, h: [], d: 0 }; }
  function now() { var L = window.SMMA_MENU.last, m = L && L[2] && L[0]; return m && m.isTest && !m.mirror ? m : null; }

  /* ---------- the account's own copy ---------- */
  function save() {
    var m = now(); if (!m) return; if (saving) { again = true; return; }
    var x = mine(m), was = JSON.stringify(x.h); saving = true;
    function next() { saving = false; if (again) { again = false; save(); } }
    window.SMMA_API.call('saveMenuGroups', x.h).then(function () {
      var y = mem && mem.e === x.e ? mem : x; if (JSON.stringify(y.h) === was) keep({ e: x.e, h: y.h, d: 0 }); next();
    }, next);   // no connection: kept here, and saved the next time the menu opens
  }
  function load(m) {
    var e = acc(m); if (asked === e || !window.SMMA_API) return; asked = e;
    if (mine(m).d) return save();
    window.SMMA_API.call('getMenuGroups').then(function (h) {
      if (!Array.isArray(h) || mine(m).d || saving) return;
      keep({ e: e, h: h, d: 0 }); if (now()) show(h);
    }, function () { asked = ''; });
  }

  /* ---------- on the page ---------- */
  function fold(b, shut) { b.closest('[data-grp]').classList.toggle('gsf', shut); b.setAttribute('aria-expanded', String(!shut)); }
  function show(h) { all('.gsb').forEach(function (b) { fold(b, h.indexOf(b.getAttribute('data-gsb')) >= 0); }); }
  function turn(b, shut) {
    var m = now(); if (!m) return; var k = b.getAttribute('data-gsb'), h = mine(m).h.filter(function (y) { return y !== k; }); if (shut) h.push(k);
    fold(b, shut); keep({ e: acc(m), h: h, d: 1 }); save();
  }
  function lay(m, ks, live) {   // after every draw of the home
    if (!m || m.mirror) return;
    if (live && !m.isTest) { mem = null; try { localStorage.removeItem(KEY); } catch (e) {} return; }   // a pupil on a computer a test account has used
    var x = live ? mine(m) : kept(); if (!x) return;
    all('[data-grp]').forEach(function (s) {
      var t = s.querySelector('.sh h3, h2'), b = document.createElement('button'); if (!t || t.querySelector('.gsb')) return;
      b.type = 'button'; b.className = 'gsb'; b.setAttribute('data-gsb', (s.closest('.stage') ? ks : 'staff') + '/' + s.getAttribute('data-grp'));
      while (t.firstChild) b.appendChild(t.firstChild); t.appendChild(b); });
    show(x.h); if (live) load(m);
  }
  document.addEventListener('click', function (ev) {
    if (!ev.target.closest) return;
    var b = ev.target.closest('#menu .gsb'), j = ev.target.closest('#menu [data-jump]'); if (b) return turn(b, b.getAttribute('aria-expanded') === 'true');
    if (j) b = all('.gsf .gsb').filter(function (y) { return y.closest('[data-grp]').getAttribute('data-grp') === j.getAttribute('data-jump'); })[0]; if (b) turn(b, false);
  });

  function start() {
    var X = window.SMMA_EXTRA; if (!X || !X.mount || !window.SMMA_MENU) return;
    window.SMMA_GROUPS = 1;
    var mount = X.mount; X.mount = function (m, ks, live) { var r = mount.apply(X, arguments); try { lay(m, ks, live); } catch (e) {} return r; };
    if (window.SMMA_MENU.last && !document.body.classList.contains('paged')) window.SMMA_MENU.redraw();   // drawn before this file arrived
  }
  if (document.readyState === 'loading' && !(window.SMMA_EXTRA && window.SMMA_MENU)) document.addEventListener('DOMContentLoaded', start); else start();
})();
