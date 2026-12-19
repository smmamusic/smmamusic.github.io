/* ================= Writing on the stave (Ngoni, 19 Dec 2026) =================
   The pupil's side of the write-in questions in notes-write.js (WI), shared by Note Names and GCSE Theory.
   Tap a line or space to put a note there; hold and drag to move it before letting go (it snaps to the nearest line or space);
   tap a note again to take it away. Choose a sign first to give the next note a sharp, flat or natural, or tap a sign and then
   a note that is already there to change it. Key signatures: choose sharp or flat, then tap the stave, in order.
   Rhythm: tap the note values and rests to add them to the bar. "Hear it" plays what is written; "Check" sends it.
   After marking, every note the pupil wrote is green if it is right and red if not, and the right answer is drawn in green below.
   WIU.mount(box, b, { onCheck(answer) }) → { value(), lock(), reveal({ ok, marks, cols, rh }) } */
const WIU = (function () {
  const S = 20, RED = "#c0392b", GRN = "#1f7a4a", GHOST = "rgba(27,33,48,.32)";
  const SIGN = { "-2": "𝄫", "-1": "♭", "0": "♮", "1": "♯", "2": "𝄪" }, SIGNW = { "-2": "double flat", "-1": "flat", "0": "natural", "1": "sharp", "2": "double sharp" };
  const RNAME = { h: "Minim", "q.": "Dotted crotchet", q: "Crotchet", "e.": "Dotted quaver", e: "Quaver", s: "Semiquaver", rh: "Minim rest", rq: "Crotchet rest", re: "Quaver rest" };
  const mod = (a, n) => ((a % n) + n) % n, clone = o => JSON.parse(JSON.stringify(o)), esc = t => String(t == null ? "" : t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const enc = ns => ns.slice().sort((x, y) => x.d - y.d || x.a - y.a).map(n => n.d + ":" + n.a).join(",");
  let styled = false;
  function style() { if (styled) return; styled = true; const e = document.createElement("style");
    e.textContent = ".wiw{display:grid;gap:10px}.wiw .stave{cursor:crosshair;touch-action:none;max-height:none;user-select:none;-webkit-user-select:none}.wiw.done .stave{cursor:default}" +
      ".witools{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.witools .wt{font:inherit;font-size:17px;font-weight:700;min-width:52px;min-height:48px;padding:6px 12px;border:2px solid var(--line);border-radius:12px;background:transparent;color:var(--ink,#1b2130);cursor:pointer}" +
      ".witools .wt[aria-pressed=true]{border-color:var(--accent);background:var(--accent-soft,rgba(232,119,34,.14))}.witools .wt:disabled{opacity:.45;cursor:default}.witools .wt .mt{font-size:1.5em}" +
      ".wiact{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.wians{display:grid;gap:4px;justify-items:center}.wians .note{margin:0}.wihelp{margin:0;text-align:center}";
    document.head.appendChild(e); }

  function mount(box, b, o) {
    style(); o = o || {}; const W = b.write, mode = W.mode, D0 = b.draw;
    const stI = W.st || 0, wcols = W.cols || [], given = D0.staves ? D0.staves[stI].items.map(it => (it.n || []).map(n => ({ d: n.d, a: n.a }))) : [];
    let tool = null, locked = false, drag = null, ghost = null;
    const mine = {}; wcols.forEach(j => { mine[j] = mode === "acc" ? given[j].map(n => ({ d: n.d, a: 0 })) : []; });
    const ks = [], rh = [];
    const tools = mode === "notes" || mode === "acc" ? (W.tools || []) : mode === "ks" ? [1, -1] : [];
    if (mode === "ks") tool = 1;
    box.innerHTML = `<div class="wiw">
      ${mode === "rhy" ? "" : `<p class="note wihelp">${mode === "acc" ? "Choose a sign, then tap the note it belongs to." : mode === "ks" ? "Choose sharp or flat, then tap the stave for each one, in order." : W.max > 1 ? "Tap the stave to write each note. Drag a note to move it; tap it again to take it away." : "Tap the stave to write the note. Drag it to move it; tap it again to take it away."}</p>`}
      <svg class="stave" id="wiSt" role="img" aria-label="Stave to write on"></svg>
      ${tools.length || mode === "rhy" ? `<div class="witools" role="group" aria-label="${mode === "rhy" ? "Note values" : "Signs"}">${mode === "rhy"
        ? W.vals.map(v => `<button class="wt" type="button" data-v="${v}">${RNAME[v]}</button>`).join("") + `<button class="wt" type="button" data-undo="1">Undo</button>`
        : (mode === "notes" ? `<button class="wt" type="button" data-t="" aria-pressed="true">No sign</button>` : "") + tools.map(a => `<button class="wt" type="button" data-t="${a}" aria-pressed="${tool === a}" aria-label="${SIGNW[a]}">${window.H ? H(SIGN[a]) : SIGN[a]}</button>`).join("")}</div>` : ""}
      <div class="wiact"><button class="btn ghost" type="button" id="wiPlay">▶ Hear it</button><button class="btn ghost" type="button" id="wiClr">Clear</button><button class="btn" type="button" id="wiGo">Check</button></div>
      <div class="wians" id="wiAns"></div></div>`;
    const svg = box.querySelector("#wiSt");
    const fOf = () => D0.staves ? (D0.staves[stI].f || 0) : 0, cOf = () => D0.staves ? D0.staves[stI].c : "t";
    const keyA = d => fOf() ? NT.ks(mod(d, 7), fOf()) : 0;
    const noteA = n => n.s == null ? keyA(n.d) : n.s;
    function spec(col) {   // the drawing, with what the pupil has written (col: colours after marking)
      if (mode === "rhy") return { rh: [D0.rh].concat(rh).filter(Boolean).join(" "), tsig: D0.tsig };
      const D = clone(D0), s = D.staves[stI]; s.rhi = (W.hi == null ? 11 : W.hi) + 1; s.rlo = (W.lo == null ? -2 : W.lo) - 1;
      if (mode === "ks") { s.kres = Math.max(s.kres || 0, ks.length); s.kacc = ks.map((n, i) => ({ d: n.d, a: n.a, col: col ? (col[0][i] ? GRN : RED) : null })); return D; }
      wcols.forEach(j => { const it = s.items[j]; const list = mode === "acc" ? mine[j] : given[j].concat(mine[j].map(n => ({ d: n.d, a: noteA(n) })));
        const sorted = mode === "acc" ? list : list.slice().sort((x, y) => x.d - y.d);
        it.n = sorted.map((n, i) => { const x = { d: n.d, a: n.a }; if (col && col[wcols.indexOf(j)]) x.col = col[wcols.indexOf(j)][mode === "acc" ? i : i - 0] ? GRN : RED; return x; });
        if (ghost && ghost.j === j && !col) it.n.push({ d: ghost.d, a: keyA(ghost.d), col: GHOST }); });
      return D; }
    function paint(col) { render(svg, spec(col)); }
    // the answer, as notes-write.js reads it
    function value() {
      if (mode === "rhy") return rh.join(",");
      if (mode === "ks") return ks.map(n => n.d + ":" + n.a).join(",");
      return wcols.map(j => enc(mode === "acc" ? mine[j] : mine[j].map(n => ({ d: n.d, a: noteA(n) })))).join("|"); }
    // where a tap lands: which column, and which line or space (stave position from the bottom line, 0)
    function at(e) { const g = svg.__g; if (!g || !g.st[stI]) return null; const m = svg.getScreenCTM(); if (!m) return null; const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const q = pt.matrixTransform(m.inverse()), st = g.st[stI];
      let p = Math.round((st.bot - q.y) / (S / 2)); const lo = W.lo == null ? -3 : W.lo, hi = W.hi == null ? 11 : W.hi; if (mode !== "acc") p = Math.max(lo, Math.min(hi, p));
      let j = null, best = 1e9; wcols.forEach(c => { const dx = Math.abs(g.xs[c] - q.x); if (dx < best) { best = dx; j = c; } });
      return { j: j, p: p, d: NT.BASE[st.c] + p, x: q.x }; }
    function changed() { paint(); o.onChange && o.onChange(value()); }
    function setTool(t) { tool = t; box.querySelectorAll("[data-t]").forEach(x => x.setAttribute("aria-pressed", String((x.dataset.t === "" ? null : Number(x.dataset.t)) === tool))); }
    box.querySelectorAll("[data-t]").forEach(x => x.onclick = () => { if (locked) return; const t = x.dataset.t === "" ? null : Number(x.dataset.t); setTool(mode === "acc" && tool === t ? null : t); });
    box.querySelectorAll("[data-v]").forEach(x => x.onclick = () => { if (locked || rh.length >= 12) return; rh.push(x.dataset.v); changed(); });
    box.querySelectorAll("[data-undo]").forEach(x => x.onclick = () => { if (locked) return; rh.pop(); changed(); });
    box.querySelector("#wiClr").onclick = () => { if (locked) return; wcols.forEach(j => { mine[j] = mode === "acc" ? given[j].map(n => ({ d: n.d, a: 0 })) : []; }); ks.length = 0; rh.length = 0; if (mode !== "ks") setTool(null); changed(); };
    box.querySelector("#wiPlay").onclick = () => { if (mode === "rhy") return sound({ beat: [D0.rh].concat(rh).filter(Boolean).join(" ") });
      const s = spec().staves, play = [];
      if (s.length > 1 && stI > 0) s[0].items.forEach(it => it.n.length && play.push(it.n.map(n => ({ d: n.d, a: n.a })))); if (play.length) play.push(null);
      s[stI].items.forEach(it => { const ns = it.n.filter(n => n.col !== GHOST); if (ns.length) play.push(ns.map(n => ({ d: n.d, a: n.a }))); });
      if (play.length) sound({ play: play.filter((x, i, a) => x || i < a.length - 1) }); };
    box.querySelector("#wiGo").onclick = () => { if (!locked && o.onCheck) o.onCheck(value()); };
    if (mode !== "rhy") {
      svg.addEventListener("pointerdown", e => { if (locked) return; const h = at(e); if (!h) return; e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch (x) {} ghost = null;
        if (mode === "acc") { if (h.j == null || tool == null) return; mine[h.j].forEach(n => { n.a = n.a === tool ? 0 : tool; }); changed(); return; }
        if (mode === "ks") { const i = ks.findIndex(n => n.d === h.d); if (i >= 0) ks.splice(i, 1); else if (ks.length < 7 && tool != null) ks.push({ d: h.d, a: tool }); changed(); return; }
        if (h.j == null) return; const col = mine[h.j], i = col.findIndex(n => n.d === h.d);
        if (i >= 0 && tool != null) { col[i].s = tool; setTool(null); changed(); return; }
        if (i >= 0) { drag = { j: h.j, n: col[i], isNew: false, moved: false, d0: h.d }; return; }
        if (col.length >= (W.max || 1) && (W.max || 1) > 1) return;
        const n = { d: h.d, s: tool }; if ((W.max || 1) === 1) col.length = 0; col.push(n); drag = { j: h.j, n: n, isNew: true, moved: false, d0: h.d }; setTool(null); changed(); });
      svg.addEventListener("pointermove", e => { if (locked) return; const h = at(e); if (!h) return;
        if (drag) { if (h.d !== drag.n.d && !mine[drag.j].some(n => n !== drag.n && n.d === h.d)) { drag.n.d = h.d; drag.moved = true; changed(); } return; }
        if (e.pointerType === "mouse" && mode === "notes" && h.j != null) { const g = mine[h.j].some(n => n.d === h.d) ? null : { j: h.j, d: h.d }; if (JSON.stringify(g) !== JSON.stringify(ghost)) { ghost = g; paint(); } } });
      const up = () => { if (!drag) return; if (!drag.isNew && !drag.moved) { const c = mine[drag.j], i = c.indexOf(drag.n); if (i >= 0) c.splice(i, 1); } drag = null; changed(); };
      svg.addEventListener("pointerup", up); svg.addEventListener("pointercancel", up);
      svg.addEventListener("pointerleave", () => { if (ghost) { ghost = null; paint(); } }); }
    paint();
    return {
      value: value,
      lock: () => { locked = true; ghost = null; drag = null; box.querySelector(".wiw").classList.add("done"); box.querySelectorAll(".wiw button").forEach(x => { if (x.id !== "wiPlay") x.disabled = true; }); paint(); },
      // r: { ok, marks, cols, rh } from the marking. The pupil's notes turn green or red; if anything was wrong the right answer follows in green.
      reveal: r => { if (!r) return; if (mode !== "rhy" && r.marks) paint(r.marks.map(c => c.slice()));
        if (r.ok) return; const a = box.querySelector("#wiAns"); let D;
        if (mode === "rhy") D = { rh: [D0.rh].concat(r.rh || []).filter(Boolean).join(" "), tsig: D0.tsig };
        else if (!r.cols) return;
        else { D = clone(D0); const s = D.staves[stI];
          if (mode === "ks") { s.kres = Math.max(7, r.cols[0].length); s.kacc = r.cols[0].map(n => ({ d: n.d, a: n.a, col: GRN })); }
          else wcols.forEach((j, i) => { s.items[j].n = (mode === "acc" ? [] : given[j]).concat((r.cols[i] || []).map(n => ({ d: n.d, a: n.a, col: GRN }))); }); }
        a.innerHTML = `<p class="note">The answer:</p><svg class="stave" role="img" aria-label="The answer"></svg>`; render(a.querySelector("svg"), D, mode === "rhy" ? {} : { col: null }); }
    };
  }
  return { mount: mount };
})();
