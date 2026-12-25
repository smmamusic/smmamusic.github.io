/* Every question (25 Dec 2026, Ngoni): the marks stand beside the question at the question's own size, the parts of the page sit close together,
   and a section opens in full screen. A pupil who leaves full screen keeps the smaller view for the rest of that visit. */
(function () {
  'use strict';
  var D = document, card = D.getElementById('card'); if (!card || !window.MutationObserver) return;
  var st = D.createElement('style');
  st.textContent = '.question.pq>.pmk{flex:none;align-self:flex-end;margin:0!important;font:inherit;font-weight:700!important;white-space:nowrap;text-align:right}.ptot,#card .xtot{font-size:clamp(17px,2vw,20px)}' +
    '#card .xq,#card .xq>b,#card .xq .qn{font-size:clamp(20px,2.6vw,26px)!important;line-height:1.25}#card .xq>b{align-self:flex-end}#card>div:empty{display:none}html.full body.focus #card .xq,html.full body.focus #card .xq>b,html.full body.focus #card .xq .qn{font-size:28px!important}' +
    'body.focus #card{align-content:start;gap:18px}body.focus #card .player{padding:10px 14px}body.focus #card .tyBox{width:100%!important;max-width:none!important;font-size:18px;padding:12px 14px!important}body.focus #card .nav{margin-top:2px}' +
    // full screen without a score beside the question: lines of a length that is easy to read
    '@media (min-width:1200px){html.full body.focus #card:not(:has(> #scoreSlot > .score:not(.hidden))){padding-left:max(28px,calc((100% - 1160px)/2));padding-right:max(28px,calc((100% - 1160px)/2))}}';
  D.head.appendChild(st);
  function marks() {
    [].forEach.call(card.querySelectorAll('.question.pq'), function (p) {
      var m = p.parentNode.querySelector(':scope > .pmk'); if (!m) return;
      var b = D.createElement('b'); b.className = 'pmk'; b.textContent = m.textContent; b.setAttribute('aria-label', m.getAttribute('aria-label') || ''); m.remove(); p.appendChild(b);
    });
  }
  new MutationObserver(marks).observe(card, { childList: true, subtree: true }); marks();

  var KEY = 'smma-small', ours = false;
  function small(v) { try { if (v === undefined) return sessionStorage.getItem(KEY) === '1'; if (v) sessionStorage.setItem(KEY, '1'); else sessionStorage.removeItem(KEY); } catch (e) { return false; } }
  D.addEventListener('click', function (e) {
    var F = window.SMMA_FULL, t = e.target.closest ? e.target.closest('.round') : null; if (!F || !e.isTrusted) return;
    if (e.target.closest && e.target.closest('.fullb')) { small(F.on()); return; }   // the button: out = keep the smaller view, in = full screen again
    if (t && !t.disabled && !F.on() && !small()) { ours = true; F.enter(); }
  }, true);
  // Esc also counts as the pupil's choice, as long as the game is still on the screen
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && window.SMMA_FULL && SMMA_FULL.on()) small(true); }, true);
  D.addEventListener('fullscreenchange', function () { if (!D.fullscreenElement && ours && D.visibilityState === 'visible') { ours = false; small(true); } });
})();