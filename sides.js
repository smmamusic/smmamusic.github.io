/* The menu's side colours reach the top bar (23 Dec 2026, Ngoni). areas.js lays soft colours beside each row of set works, starting just above
   the row; here the first row's carry on up to the top of the page, however much stands above it (notices, homework, test account tools).
   Wide screens only, as before. Looks only. To turn it off, take the sides.js line out of crops.js. */
(function () {
  'use strict';
  var menu = document.getElementById('menu'); if (!menu || window.SMMA_SIDES) return; window.SMMA_SIDES = 1;
  // the same blur as the card's own background, faded towards the cards and at its lower end; shares of the size, never pixels (Safari, page zoom)
  var M = 'linear-gradient(90deg,#000 45%,rgba(0,0,0,.45) 72%,transparent),linear-gradient(0deg,transparent,rgba(0,0,0,.35) var(--f1),#000 var(--f2))';
  var s = document.createElement('style');
  s.textContent = '@media (min-width:1180px) { #menu .gl.up { z-index:-1; top:calc(var(--up) * -1); width:calc((100vw - 1000px) / 2 - 6px); background-image:var(--pic) !important; background-size:227% 100%; ' +
    '-webkit-mask-image:' + M + '; -webkit-mask-composite:source-in; mask-image:' + M + '; mask-composite:intersect; } ' +
    '#menu .gl.l.up { right:calc(100% + 6px); } #menu .gl.r.up { left:calc(100% + 6px); } #menu .jump { margin:0 -6px; padding:10px 6px; } }';
  document.head.appendChild(s);

  function set(e, k, v) { if (e.style.getPropertyValue(k) !== v) e.style.setProperty(k, v); }
  function rise() {
    var A = [].filter.call(menu.querySelectorAll('.aos'), function (x) { return x.offsetHeight; })[0]; if (!A) return;
    var y0 = menu.getBoundingClientRect().top - menu.scrollTop;
    [].slice.call(A.children, 0, 2).forEach(function (r) {
      var g = r.querySelector('.gl'), pic = g && g.getAttribute('data-gl').split(' ').map(function (id) { var k = r.querySelector('.sw.has[data-sw="' + id + '"] .bk'); return k ? k.style.backgroundImage : ''; }).filter(Boolean)[0];
      if (!pic) return;   // no picture yet
      var b = r.getBoundingClientRect(), up = Math.max(70, Math.round(b.top - y0)), k = (b.height + 160) / (b.height + 90 + up);
      set(g, '--pic', pic); set(g, '--up', up + 'px'); set(g, '--f1', (12 * k).toFixed(2) + '%'); set(g, '--f2', (26 * k).toFixed(2) + '%');
      g.classList.add('up'); });
  }
  // again whenever the menu is drawn afresh, a picture arrives or anything on it changes height
  var ro = window.ResizeObserver ? new ResizeObserver(rise) : null;
  function look() { if (ro) { ro.disconnect(); ro.observe(menu); [].forEach.call(menu.children, function (x) { ro.observe(x); }); } rise(); }
  new MutationObserver(look).observe(menu, { childList: true, subtree: true });
  window.addEventListener('resize', rise); look();
})();
