/* Full screen for the set-work games (22 Dec 2026, Ngoni): an option, never forced. Loaded by game.html only.
   A button in the game's top bar (and on its Sections page) fills the whole screen: the browser's own bars, the app's garland and
   the empty sides are all covered. The page is only laid out wider; nothing about questions, marking or saving changes.
   Where the browser has no full screen (iPhone) or refuses it, the game covers the whole app window instead.
   Esc or the same button goes back. It also ends by itself when the game closes or the app needs a sign-in. */
(function () {
  'use strict';
  if (window.SMMA_FULL || !(window.SMMA_T && SMMA_T.gid)) return;
  var D = document, H = D.documentElement, covered = false, btns = [], frame = null, was = '';
  try { if (window.SMMA_IN_APP) frame = window.frameElement; } catch (e) {}

  var st = D.createElement('style');
  st.textContent =
    '.fullb{all:unset;box-sizing:border-box;cursor:pointer;flex:none;display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 14px;border:1px solid #1f2937;border-radius:10px;color:#e2e8f0;font:700 14px/1 Arial,Arimo,sans-serif;white-space:nowrap}' +
    '.fullb:hover{background:#151a27;border-color:#d4af37}.fullb:focus-visible{outline:2px solid #d4af37;outline-offset:2px}' +
    '.fullb svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
    '@media (max-width:760px){.fullb{padding:0;width:44px;justify-content:center}.fullb span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}}' +
    'html.full .wrap,html.full body.focus .wrap{max-width:none;padding:16px clamp(12px,2vw,36px) 64px}' +
    'html.full :is(.smma-bar .in,.fbar .fin){max-width:none;padding-left:clamp(12px,2vw,36px);padding-right:clamp(12px,2vw,36px)}' +
    'html.full body.focus #card{min-height:calc(100vh - 160px);align-content:start}' +
    'html.full .score .sbody{max-height:56vh}' +
    // a wide screen or the board: the score on the left, the question and its answers beside it, so both are in view together
    '@media (min-width:1500px){' +
      'html.full body.focus #card:has(> #scoreSlot > .score:not(.hidden)){grid-template-columns:minmax(0,3fr) minmax(0,2fr);grid-template-rows:repeat(14,auto) 1fr;gap:0 28px}' +
      'html.full body.focus #card:has(> #scoreSlot > .score:not(.hidden)) > *{grid-column:2;margin-top:0;margin-bottom:14px}' +
      'html.full body.focus #card:has(> #scoreSlot > .score:not(.hidden)) > .chips{grid-column:1/-1;grid-row:1}' +
      'html.full body.focus #card:has(> #scoreSlot > .score:not(.hidden)) > .player{grid-column:1/-1;grid-row:2}' +
      'html.full body.focus #card > #scoreSlot:has(> .score:not(.hidden)){grid-column:1!important;grid-row:1/16;align-self:start}' +
      'html.full body.focus #card:has(> .chips) > #scoreSlot:has(> .score:not(.hidden)){grid-row:2/16}' +
      'html.full body.focus #card:has(> .player) > #scoreSlot:has(> .score:not(.hidden)){grid-row:3/16}' +
      'html.full body.focus #card .question{font-size:30px}html.full body.focus #card .opt{font-size:20px}' +
      'html.full body.focus #card > #scoreSlot > .score .sbody{max-height:calc(100vh - 330px)}' +
      'html.full body.focus #card:has(> #scoreSlot > .score:not(.hidden)) .opts{grid-template-columns:minmax(0,1fr)}}';
  D.head.appendChild(st);

  var OUT = '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', IN = '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>';
  function el() { return D.fullscreenElement || D.webkitFullscreenElement || null; }
  function on() { return covered || el() === H; }
  function paint() {
    var f = on(); H.classList.toggle('full', f);
    btns.forEach(function (b) { b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + (f ? IN : OUT) + '</svg><span>' + (f ? 'Exit full screen' : 'Full screen') + '</span>';
      b.title = f ? 'Exit full screen (Esc)' : 'Full screen'; b.setAttribute('aria-label', f ? 'Exit full screen' : 'Full screen'); });
  }
  function cover(yes) {   // no full screen in this browser: the game's frame covers the app window
    if (yes === covered) return; covered = yes;
    if (frame) {
      if (yes) { was = frame.style.cssText;
        [['top', 'env(safe-area-inset-top)'], ['height', 'calc(100% - env(safe-area-inset-top))'], ['z-index', '9']].forEach(function (p) { frame.style.setProperty(p[0], p[1], 'important'); }); }
      else frame.style.cssText = was;
    }
    paint();
  }
  function enter() {
    var f = H.requestFullscreen || H.webkitRequestFullscreen, p;
    if (!f || !(D.fullscreenEnabled || D.webkitFullscreenEnabled)) return cover(true);
    try { p = f.call(H); } catch (e) { return cover(true); }
    if (p && p.then) p.then(null, function () { cover(true); });
    else setTimeout(function () { if (!el()) cover(true); }, 700);
  }
  function leave() {
    if (covered) cover(false);
    if (el()) { try { var p = (D.exitFullscreen || D.webkitExitFullscreen).call(D); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
  }
  function button(host, before) {
    if (!host) return; var b = D.createElement('button'); b.type = 'button'; b.className = 'fullb';
    b.addEventListener('click', function () { if (on()) leave(); else enter(); });
    host.insertBefore(b, before || null); btns.push(b);
  }
  button(D.querySelector('#fbar .fin'), D.querySelector('#fbar .fscore'));
  button(D.querySelector('.smma-bar .in'));
  paint();
  D.addEventListener('fullscreenchange', paint); D.addEventListener('webkitfullscreenchange', paint);
  D.addEventListener('keydown', function (e) { var c = D.getElementById('card'); if (e.key === 'Escape' && covered && !(c && c.classList.contains('fsopen'))) leave(); });   // Esc closes an open full score first
  window.addEventListener('pagehide', leave);
  // the app has moved to another page, or is asking for a sign-in: neither may be hidden behind the game
  if (frame) try {
    var sign = frame.ownerDocument.getElementById('cover');
    var m = new MutationObserver(function () { if (on() && (!frame.classList.contains('on') || (sign && !sign.classList.contains('hidden')))) leave(); });
    m.observe(frame, { attributes: true, attributeFilter: ['class'] }); if (sign) m.observe(sign, { attributes: true, attributeFilter: ['class'] });
  } catch (e) {}
  window.SMMA_FULL = { on: on, enter: enter, leave: leave };
})();
