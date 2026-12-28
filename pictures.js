/* Set work pictures – drop page (22 Dec 2026, Ngoni). On the app's home, under Teaching, for his account only: m.dev decides whether it is
   drawn, and the server checks his account again before it saves or lists anything (SetWorkPics.gs). One space per set work: drop a picture,
   choose one, or click the space and paste. It goes to his private Drive folder; pupils see nothing. Loaded by crops.js on the home only. */
(function () {
  'use strict';
  var X = window.SMMA_EXTRA; if (!X || window.SMMA_PICS) return; window.SMMA_PICS = 1;
  var SETS = [['A level', [['festeburg', 'Ein feste Burg'], ['wenlock', 'On Wenlock Edge'], ['claraschumann', 'Clara Schumann Piano Trio'], ['berlioz', 'Symphonie fantastique'], ['psycho', 'Psycho'], ['batman', 'Batman Returns'],
    ['pine', 'Back in the Day'], ['houndsoflove', 'Hounds of Love'], ['revolver', 'Revolver'], ['estampes', 'Estampes'], ['breathing', 'Breathing Under Water'], ['petals', 'Petals'], ['riteofspring', 'The Rite of Spring']]],
    ['GCSE', [['brandenburg', 'Brandenburg Concerto No. 5'], ['pathetique', 'Path\u00e9tique'], ['purcell', 'Music for a While'], ['killerqueen', 'Killer Queen'], ['defyinggravity', 'Defying Gravity'], ['starwars', 'Star Wars'], ['release', 'Release'], ['samba', 'Samba em Prel\u00fadio']]]];
  var open = false, asked = false, SAY = {}, PIC = {}, ERR = '', MAXPX = 1600;
  var st = document.createElement('style');
  st.textContent = '#menu .pcs { display:grid; grid-template-columns:repeat(auto-fill,minmax(150px,1fr)); gap:10px; margin:6px 0 16px; }' +
    '#menu .pc { position:relative; display:flex; flex-direction:column; border:1px solid var(--line); border-radius:12px; overflow:hidden; background:var(--panel); cursor:pointer; }' +
    '#menu .pc input { position:absolute; inset:0; width:100%; height:100%; opacity:0; cursor:pointer; font-size:0; }' +
    '#menu .pc:hover, #menu .pc.over { border-color:var(--acc); } #menu .pc:focus-within { outline:3px solid var(--acc); outline-offset:2px; } #menu .pc.over i { background:var(--line); }' +
    '#menu .pc i { display:flex; align-items:center; justify-content:center; aspect-ratio:4/3; padding:8px; text-align:center; font-style:normal; font-size:.85rem; color:var(--mut); background:var(--bg) center/cover no-repeat; } #menu .pc i.bad { color:var(--low); font-weight:700; }' +
    '#menu .pc b { padding:10px 12px; font-size:.95rem; line-height:1.25; color:var(--hi); } #menu .pcerr { color:var(--low); font-weight:700; }';
  document.head.appendChild(st);
  function api() { return window.SMMA_API.call.apply(null, arguments); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function msg(e) { return String(e && e.message || e); }
  function face(id) { var s = SAY[id] || {}; return '<i role="status"' + (s.bad ? ' class="bad"' : '') + (PIC[id] && !s.t ? ' style="background-image:url(' + PIC[id] + ')"' : '') + '>' + (s.t ? esc(s.t) : PIC[id] ? '' : s.at ? 'Saved ' + esc(s.at) : 'Drop picture') + '</i>'; }
  function html() {
    return '<details class="more" id="pcsBox"' + (open ? ' open' : '') + '><summary>Set work pictures</summary>' + (ERR ? '<p class="pcerr">' + esc(ERR) + '</p>' : '') + SETS.map(function (g) {
      return '<h3>' + g[0] + '</h3><div class="pcs">' + g[1].map(function (w) { return '<label class="pc" data-pc="' + w[0] + '">' + face(w[0]) + '<b>' + esc(w[1]) + '</b><input type="file" accept="image/*" aria-label="Picture for ' + esc(w[1]) + '"></label>'; }).join('') + '</div>'; }).join('') + '</details>';
  }
  function show(id) { var i = document.querySelector('#menu [data-pc="' + id + '"] i'); if (i) i.outerHTML = face(id); }
  function load() {
    if (asked) return; asked = true;
    api('getSetWorkPics').then(function (r) { ERR = ''; Object.keys(r || {}).forEach(function (id) { if (!SAY[id]) { SAY[id] = { at: r[id] }; show(id); } }); },
      function (e) { asked = false; ERR = 'The saved pictures could not be checked. ' + msg(e); var b = document.getElementById('pcsBox'); if (b) b.outerHTML = html(); });
  }
  // Made no larger than 1600 pixels on this device first, so each picture saves in a moment
  function shrink(file) {
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onerror = function () { URL.revokeObjectURL(u); no(new Error('That file is not a picture this browser can open')); };
      im.onload = function () {
        var k = Math.min(1, MAXPX / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'), x = c.getContext('2d');
        c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
        x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', .9));
      };
      im.src = u;
    });
  }
  function take(id, files) {
    var f = [].filter.call(files || [], function (x) { return /^image\//.test(x.type); })[0], had = SAY[id];
    if (had && had.busy) return;
    if (!f) { SAY[id] = { t: 'No picture found. Save it first, then drop the file.', bad: 1 }; return show(id); }
    SAY[id] = { t: 'Saving\u2026', busy: 1 }; show(id);
    shrink(f).then(function (d) { return api('saveSetWorkPic', id, 'image/jpeg', d.slice(d.indexOf(',') + 1)).then(function (r) { PIC[id] = d; SAY[id] = { at: r && r.at || 'now' }; }); })
      .catch(function (e) { SAY[id] = { t: 'Not saved: ' + msg(e), bad: 1 }; }).then(function () { show(id); });
  }
  function tile(ev) { return ev.target && ev.target.closest ? ev.target.closest('#menu [data-pc]') : null; }
  function over(t) { [].forEach.call(document.querySelectorAll('#menu .pc.over'), function (o) { if (o !== t) o.classList.remove('over'); }); if (t) t.classList.add('over'); }
  function shown() { return open && document.getElementById('pcsBox'); }
  document.addEventListener('dragover', function (ev) { if (!shown()) return; ev.preventDefault(); over(tile(ev)); });   // a drop that misses never opens the file in the app's place
  document.addEventListener('drop', function (ev) { if (!shown()) return; ev.preventDefault(); over(null); var t = tile(ev); if (t) take(t.getAttribute('data-pc'), ev.dataTransfer && ev.dataTransfer.files); });
  document.addEventListener('dragleave', function (ev) { if (!ev.relatedTarget) over(null); });
  document.addEventListener('change', function (ev) { var t = tile(ev); if (t && ev.target.files && ev.target.files.length) { take(t.getAttribute('data-pc'), ev.target.files); ev.target.value = ''; } });
  document.addEventListener('paste', function (ev) { var t = tile(ev) || (shown() && document.querySelector('#menu .pc:hover')); if (t && ev.clipboardData && ev.clipboardData.files.length) { ev.preventDefault(); take(t.getAttribute('data-pc'), ev.clipboardData.files); } });
  document.addEventListener('toggle', function (ev) { if (ev.target.id === 'pcsBox') { open = ev.target.open; if (open) load(); } }, true);

  var was = X.teacherPanel;
  X.teacherPanel = function (m) { return was(m) + (m.dev && !m.mirror ? html() : ''); };
  var L = window.SMMA_MENU && window.SMMA_MENU.last; if (L && L[0] && L[0].dev && L[2] && !document.body.classList.contains('paged')) window.SMMA_MENU.redraw();
})();
