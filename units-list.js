/* ================= Every unit, with padlocks (Ngoni, 19 Dec 2026) – KS3 Theory and GCSE Theory =================
   The server sends each unit as { n, opens, open, early, best, plays }. An open unit is a button. A locked unit shows a padlock and
   the Monday it opens. 29 Dec 2026 (Ngoni): the server now marks every unit still to come as early, so none has a padlock: each is a
   button with the date it is taught.
   UL.html(units, { title: n => text, now: this week's unit, groups: [[first unit, heading], …] })   UL.wire(root, (n, early) => …) */
const UL = (function () {
  // 22 Dec 2026 (Ngoni): test accounts have no padlocks, and tester.js gives them skip, go to and end. Never in the mirror view of a pupil.
  function tester() { try { const L = window.parent !== window && window.parent.SMMA_MENU && window.parent.SMMA_MENU.last, m = L && L[0]; return !!(m && (m.isTest || m.staff) && !m.mirror); } catch (e) { return false; } }
  window.addEventListener('DOMContentLoaded', () => { if (!tester()) return; window.SMMA_TESTER = 'units'; const x = document.createElement('script'); x.src = 'tester.js'; document.head.appendChild(x); });
  const LOCK = '<svg class="lk" viewBox="0 0 16 16" width="18" height="18" aria-hidden="true"><rect x="2.5" y="7" width="11" height="8" rx="1.8" fill="currentColor"/><path d="M5 7V5.2a3 3 0 0 1 6 0V7" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
  const day = t => new Date(t).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  let styled = false;
  function style() { if (styled) return; styled = true; const e = document.createElement('style');
    e.textContent = '.ul{display:grid;gap:8px}.ul h3{margin:14px 0 2px;font-size:16px}' +
      '.ub{box-sizing:border-box;display:flex;gap:12px;align-items:center;width:100%;padding:10px 14px;border:1px solid var(--line);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;text-align:left}' +
      'button.ub{cursor:pointer}button.ub:hover,button.ub:focus-visible{border-color:var(--accent);outline:none}' +
      '.ub .un{font-weight:700;min-width:2.2em;display:flex;align-items:center}.ub .ut{flex:1;min-width:0}.ub .ut small{display:block;color:var(--muted);font-size:14px;margin-top:2px}' +
      '.ub .us{font-size:14px;color:var(--muted);white-space:nowrap}.ub.lockd{background:transparent;border-style:dashed}.ub.lockd .lk{color:var(--muted)}.ub.off .ut{color:var(--muted)}' +
      '.ub .ue{white-space:nowrap;font-size:14px;padding:8px 12px}.ul .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}' +
      '@media(max-width:560px){.ub.lockd{flex-wrap:wrap}.ub .ue{width:100%}}';
    document.head.appendChild(e); }
  function row(x, prev, o) {
    const t = (window.H || String)(o.title(x.n)), score = x.best > 0 ? 'Best ' + Math.round(x.best * 100) + '%' : x.plays ? 'Played' : '';
    if (x.open) return '<button class="ub" type="button" data-u="' + x.n + '"><span class="un">' + x.n + '</span><span class="ut">' + t + (x.n === o.now ? ' <span class="chip">This week</span>' : '') + '</span><span class="us">' + (score || 'Open') + '</span></button>';
    const when = x.opens ? 'Opens ' + day(x.opens) : 'Opens soon';
    if (x.early) return '<button class="ub" type="button" data-e="' + x.n + '"><span class="un">' + x.n + '</span><span class="ut">' + t + (x.opens ? '<small>Taught from ' + day(x.opens) + '</small>' : '') + '</span><span class="us">' + (score || 'Open') + '</span></button>';
    return '<div class="ub lockd off"><span class="un">' + LOCK + '<span class="sr">Locked</span></span><span class="ut">' + x.n + '. ' + t + '<small>' + when + '</small></span></div>';
  }
  function html(units, o) {
    if (!units || !units.length) return ''; style(); let out = '', gi = -1; if (tester()) units = units.map(x => Object.assign({}, x, { open: true }));
    units.forEach((x, i) => {
      if (o.groups) { let g = -1; o.groups.forEach((gr, k) => { if (x.n >= gr[0]) g = k; }); if (g !== gi) { gi = g; if (g >= 0) out += '<h3>' + o.groups[g][1] + '</h3>'; } }
      out += row(x, i ? units[i - 1].n : 0, o); });
    return '<div class="ul">' + (units.some(x => !x.open && !x.early) ? '<p class="note uln">Score 80% on a unit to open the next one early.</p>' : '') + out + '</div>';
  }
  function wire(root, play) { root = root || document;
    root.querySelectorAll('[data-u]').forEach(b => { b.onclick = () => play(Number(b.dataset.u), false); });
    root.querySelectorAll('[data-e]').forEach(b => { b.onclick = () => play(Number(b.dataset.e), true); }); }
  return { html: html, wire: wire, day: day };
})();
