/* The full exam questions in the game (25 Dec 2026, Ngoni): the tiles under "Full exam questions" open on the game's own screen, with its bar, its answer
   tiles and Pearson's layout, like every other section. Loaded by game.html only. Drawing, playing, saving and marking stay in game/main-2.txt (showExam). */
(function () {
  'use strict';
  var D = document, B = D.body, card = D.getElementById('card'); if (!card || !window.MutationObserver) return;
  function $(i) { return D.getElementById(i); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function all(q, r) { return [].slice.call((r || D).querySelectorAll(q)); }
  var W = /\b(two|three|four|five|six)\b/g, NUM = { 2: 'two', 3: 'three', 4: 'four', 5: 'five' };
  var st = D.createElement('style');
  st.textContent = '#card.xgame .xpart{border-top:1px solid var(--line);padding:18px 0 6px!important;display:grid;gap:12px}#card.xgame .xq{display:flex!important;gap:12px;align-items:flex-start;margin:0!important;font-weight:400;font-size:clamp(18px,2.2vw,22px)}' +
    '#card.xgame .xq .qn,#card.xgame .xq b{font-weight:700}#card.xgame .xq .qn{min-width:1.6em}#card.xgame .xq .qt{flex:1;min-width:0}#card.xgame .xq>b{white-space:nowrap}' +
    '#card.xgame .player{flex-wrap:wrap}#card.xgame .player p,#card.xgame .player .xst{margin:0!important}#card.xgame .player .xst{flex:1 1 200px}#card.xgame .xmc>label{display:none!important}' +
    '#card.xgame .xmc .opt{width:100%;font-size:inherit}#card.xgame .xtot{text-align:right;font-weight:700;margin:6px 0 14px}#card.xgame .xres:empty{display:none}#card.xgame .xres p{margin:0 0 4px!important}#card.xgame .xres.part{background:var(--hot-soft)}' +
    '#card.xgame .tyBox{width:100%!important;max-width:none!important}#examSlot .meter{display:block}';
  D.head.appendChild(st);

  /* the tiles: a bar like the others, and a heading of their own where the work also has the shorter exam practice */
  function tiles() {
    var s = $('examSlot'); if (!s) return;
    var h = s.querySelector('h3.sub-h'); if (h && h.textContent.trim() === 'Exam practice' && all('#rounds .round[data-id]').some(function (b) { return /^e\d+$/.test(b.dataset.id); })) h.textContent = 'Full exam questions';
    all('.round[data-x]', s).forEach(function (b) {
      if (b.querySelector('.meter')) return; var c = b.querySelector('.count'), m = c && c.textContent.match(/^(\d+)\/(\d+)/), i = D.createElement('span');
      i.className = 'meter'; i.innerHTML = '<i style="width:' + (m ? Math.round(100 * m[1] / m[2]) : 0) + '%"></i>'; if (c) b.insertBefore(i, c); });
  }
  function bar(num, lab, p, prog) {
    $('fNum').textContent = num; $('fNumL').textContent = lab; $('fProg').style.width = Math.round(100 * prog) + '%';
    $('fG').textContent = '–'; $('fGrade').className = 'fgrade';
  }
  function done(x) { return all('input.tyBox,textarea', x).some(function (e) { return e.value.trim(); }) || !!x.querySelector('.xmc input:checked'); }
  function count() { var P = all('.xpart', card), n = P.filter(done).length; bar(n + '/' + P.length, 'answered', null, P.length ? n / P.length : 0); }

  function dress() {
    var send = $('xSend'); if (!send || card.querySelector('.xghead')) return;   // not a full exam question, or done already
    card.classList.add('xgame');
    var P = all('.xpart', card), t = card.querySelector('p.question'), name = t ? t.textContent : 'Exam practice', T = 0, back = $('xBack');
    P.forEach(function (x) {
      var q = x.firstElementChild, s = q.querySelector('span'), m = q.lastElementChild, id = s.querySelector('b').textContent, n = +(m.textContent.match(/\d+/) || [1])[0]; T += n;
      s.querySelector('b').remove(); var text = s.textContent.trim(); q.removeAttribute('style'); q.className = 'xq';
      q.innerHTML = '<span class="qn">' + esc(id) + '</span><span class="qt">' + esc(text).replace(W, '<b>$1</b>') + '</span><b>(' + n + ')</b>';
      var play = x.querySelector('.xplay'); if (play) { var pl = D.createElement('div'), pp = play.parentNode; pl.className = 'player'; play.classList.remove('ghost'); x.insertBefore(pl, pp); pl.appendChild(pp); all('.xau,.xst', x).forEach(function (e) { pl.appendChild(e); }); }
      var g = x.querySelector('.xmc'); if (!g) return;
      var k = +g.dataset.k || 1, note = g.previousElementSibling; if (note && note.classList.contains('note')) note.innerHTML = k > 1 ? 'Choose <b>' + (NUM[k] || k) + '</b> answers.' : 'Choose the correct answer.';
      g.classList.add('opts'); g.setAttribute('role', k > 1 ? 'group' : 'radiogroup'); g.setAttribute('aria-label', 'Answers to ' + id);
      all('label', g).forEach(function (l) {
        var box = l.querySelector('input'), b = D.createElement('button'), o = l.cloneNode(true); all('input,b', o).forEach(function (e) { e.remove(); });
        b.type = 'button'; b.className = 'opt'; b.setAttribute('role', k > 1 ? 'checkbox' : 'radio'); b.setAttribute('aria-checked', 'false');
        b.innerHTML = '<span class="k">' + esc(box.value) + '</span><span>' + o.innerHTML.trim() + '</span>'; g.appendChild(b); box._b = b;
        b.addEventListener('click', function () { if (box.disabled) return; box.checked = k > 1 ? !box.checked : true; box.dispatchEvent(new Event('change', { bubbles: true })); });
      });
      g.addEventListener('change', function () { all('input', g).forEach(function (i) { if (i._b) { i._b.classList.toggle('sel', i.checked); i._b.setAttribute('aria-checked', i.checked); } }); });
    });
    if (t) t.remove();
    card.insertAdjacentHTML('afterbegin', '<div class="chips xghead"><span class="chip bars">' + esc(name) + '</span><span class="chip">Exam practice</span><span class="qnum">' + P.length + (P.length > 1 ? ' parts' : ' part') + ' · ' + T + (T > 1 ? ' marks' : ' mark') + '</span></div>');
    var nav = send.parentNode, qn = (name.match(/^Question (\d+)/) || [])[1]; nav.insertAdjacentHTML('beforebegin', '<p class="xtot">(Total for ' + (qn ? 'Question ' + qn : 'this question') + ' = ' + T + (T > 1 ? ' marks)' : ' mark)') + '</p>');
    back.hidden = true;
    // the next one, once this one is marked
    var L = all('#examSlot .round[data-x]'), i = L.map(function (b) { return b.querySelector('h3').textContent; }).indexOf(name), nx = i >= 0 && L[i + 1], nid = nx && nx.dataset.x, nb;
    if (nx) { nb = D.createElement('button'); nb.type = 'button'; nb.className = 'btn'; nb.hidden = true; nb.textContent = 'Next: ' + nx.querySelector('h3').textContent;
      nb.addEventListener('click', function () { back.click(); var b = all('#examSlot .round[data-x]').filter(function (e) { return e.dataset.x === nid; })[0]; if (b) b.click(); }); nav.appendChild(nb); }
    // the game's bar
    B.classList.add('focus'); B.classList.remove('in-ml'); $('fbar').hidden = false; $('fTitle').textContent = ((D.querySelector('h1') || {}).firstChild || {}).textContent || ''; $('fSub').textContent = 'Exam practice · ' + name; $('fBack').textContent = '← Sections'; count();
    var stx = $('xSt'), on = function () { if (send.textContent !== 'Submitted') count(); };
    card.oninput = card.onchange = function () { if ($('xSend')) on(); };
    new MutationObserver(function () {
      all('.xres', card).forEach(function (r) { var m = r.textContent.match(/^\s*([\d.]+) out of (\d+) mark/); if (r.firstChild) r.className = 'xres feedback ' + (!m ? 'part' : +m[1] >= +m[2] ? 'ok' : +m[1] ? 'part' : 'no'); });
      if (send.textContent !== 'Submitted') return; send.hidden = true; if (nb) nb.hidden = false;
      var s = stx.textContent.match(/scored ([\d.]+) out of (\d+(?:\.\d+)?)/); if (s) bar(s[1] + '/' + s[2], 'marks', null, 1);
    }).observe(nav, { childList: true, characterData: true, subtree: true });
    setTimeout(function () { window.scrollTo(0, 0); }, 0);
  }
  // leaving by the game's own Back button also stops the extract and its countdown
  $('fBack').addEventListener('click', function () { var b = $('xBack'); if (!b) return; b.click(); setTimeout(function () { var s = $('examSlot'); if (s) s.scrollIntoView({ block: 'start' }); }, 60); }, true);
  new MutationObserver(function () { if ($('xSend')) dress(); else { card.classList.remove('xgame'); card.oninput = card.onchange = null; } }).observe(card, { childList: true });
  new MutationObserver(tiles).observe($('rounds'), { childList: true, subtree: true });
  tiles(); dress();
  var more = D.createElement('script'); more.src = 'gamelook.js'; B.appendChild(more);   // the look of every question, and full screen from the start
})();