/* Christmas decorations (Dec 2026). One file, loaded by index.html and install.html.
   One garland along the top, the full width of the screen (22 Dec 2026: the side and bottom pieces were taken off). It has its
   own strip, so the menus, the portal and every game sit below it and nothing is ever covered.
   Pictures only: they take no clicks and are hidden from screen readers. They take themselves down when Christmas Day ends (changed 25 Dec 2026).
   To take them down sooner, set ON to false. Looking at them out of season: add ?xmas=1. */
(function () {
  var ON = true, now = new Date(), force = /[?&]xmas=1/.test(location.search);
  if (!force && (!ON || now >= new Date(2026, 11, 26))) return;   // down for good from midnight, 26 December 2026
  var D = 'xmas/', app = !!document.getElementById('pageA');
  var css = ':root{--xt:calc(88px + env(safe-area-inset-top));--xp:580px;--xo:-54px}' +
    '@media (max-width:700px),(max-height:560px){:root{--xt:calc(56px + env(safe-area-inset-top));--xp:390px;--xo:-38px}}' +
    '#xmas{position:fixed;inset:0;z-index:7;pointer-events:none;overflow:hidden}' +
    // the strip behind the garland is the top bar's own colour, so there are no pale gaps between the branches in light mode
    '#xmas:before{content:"";position:absolute;left:0;right:0;top:0;height:var(--xt);background:#0b0f19}' +
    '#xmas i{position:absolute;display:block;left:0;right:0;top:env(safe-area-inset-top);height:calc(var(--xp)*.28);margin-top:var(--xo);background:url(' + D + 'garland.webp) 50% 0/var(--xp) auto repeat-x}' +
    '@media print{#xmas{display:none}}';
  if (app) css += '.page,#menu{top:var(--xt)!important;bottom:0!important}.page{height:calc(100% - var(--xt))!important}' +
    '#menu{padding-top:0!important}#menu .hbar{padding-top:14px!important}#bar{top:var(--xt)!important;z-index:8!important}#cover{padding-top:calc(var(--xt) + 16px)!important}';
  else css += 'body{padding-top:var(--xt)}@media print{body{padding-top:0}}';
  var s = document.createElement('style'); s.id = 'xmas-css'; s.textContent = css; document.head.appendChild(s);
  var x = document.createElement('div'); x.id = 'xmas'; x.setAttribute('aria-hidden', 'true');
  x.innerHTML = '<i></i>';
  document.body.appendChild(x);
})();
