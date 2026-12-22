/* Christmas decorations (Dec 2026). One file, loaded by index.html and install.html.
   The decorations sit in their own space round the edge of the app (a garland along the top; on wide screens, side pieces and
   bottom corners too), so the menus, the portal and every game are moved in to make room and nothing is ever covered.
   Pictures only: they take no clicks and are hidden from screen readers. They take themselves down after 6 January.
   To take them down sooner, set ON to false. Looking at them out of season: add ?xmas=1. */
(function () {
  var ON = true, now = new Date(), force = /[?&]xmas=1/.test(location.search);
  if (!force && (!ON || now >= new Date(2027, 0, 7))) return;   // down for good from 7 January 2027
  var D = 'xmas/', app = !!document.getElementById('pageA');
  var css = ':root{--xt:calc(88px + env(safe-area-inset-top));--xg:0px;--xp:580px;--xo:-54px}' +
    '@media (max-width:700px),(max-height:560px){:root{--xt:calc(56px + env(safe-area-inset-top));--xp:390px;--xo:-38px}}' +
    '@media (min-width:1180px) and (min-height:561px){:root{--xg:112px}}' +
    '@media (min-width:1500px) and (min-height:561px){:root{--xg:140px}}' +
    '#xmas{position:fixed;inset:0;z-index:7;pointer-events:none;overflow:hidden}' +
    '#xmas i{position:absolute;display:block;background-repeat:no-repeat}' +
    '#xmas .g{left:0;right:0;top:env(safe-area-inset-top);height:calc(var(--xp)*.28);margin-top:var(--xo);background:url(' + D + 'garland.webp) 50% 0/var(--xp) auto repeat-x}' +
    '#xmas .s,#xmas .c{display:none}' +
    '@media (min-width:1180px) and (min-height:561px){' +
      '#xmas .s{display:block;top:0;width:var(--xg);height:calc(var(--xg)*4.2308);max-height:calc(100% - var(--xg)*.62);background-size:var(--xg) auto;background-position:0 100%}' +
      '#xmas .c{display:block;bottom:calc(var(--xg)*-.08);width:var(--xg);height:calc(var(--xg)*.6604);background-size:100% 100%}' +
      '#xmas .l{left:0}#xmas .r{right:0}' +
      '#xmas .s.l{background-image:url(' + D + 'side-left.webp)}#xmas .s.r{background-image:url(' + D + 'side-right.webp)}' +
      '#xmas .c.l{background-image:url(' + D + 'corner-left.webp)}#xmas .c.r{background-image:url(' + D + 'corner-right.webp)}}' +
    '@media print{#xmas{display:none}}';
  if (app) css += '.page,#menu{top:var(--xt)!important;left:var(--xg)!important;right:var(--xg)!important;bottom:0!important}' +
    '.page{width:calc(100% - 2*var(--xg))!important;height:calc(100% - var(--xt))!important}' +
    '#menu{padding-top:0!important}#menu .hbar{padding-top:14px!important}#bar{top:var(--xt)!important;z-index:8!important}#cover{padding-top:calc(var(--xt) + 16px)!important}' +
    // the games menu scrolls, so it also ends with an arrangement of its own
    '#menu:after{content:"";display:block;width:min(260px,70%);aspect-ratio:480/317;margin:26px auto 0;background:url(' + D + 'corner-left.webp) 50%/contain no-repeat}';
  else css += 'body{padding-top:var(--xt)}@media print{body{padding-top:0}}';
  var s = document.createElement('style'); s.id = 'xmas-css'; s.textContent = css; document.head.appendChild(s);
  var x = document.createElement('div'); x.id = 'xmas'; x.setAttribute('aria-hidden', 'true');
  x.innerHTML = '<i class="s l"></i><i class="s r"></i><i class="c l"></i><i class="c r"></i><i class="g"></i>';
  document.body.appendChild(x);
})();
