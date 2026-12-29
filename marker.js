/* The auto-marker of the A level theory tests and the Y13 OOLA (29 Dec 2026: one copy for both pages). The server marks with the same rules. */
// ---- the same auto-marker the server uses (copied from Oola12.gs, 24 Nov 2026) ----
function o12Norm_(s) {
  return String(s || '').toLowerCase().replace(/♭/g, 'b').replace(/♯/g, '#').replace(/♮/g, '')
    .replace(/\b([a-g])\s*-?\s*flat\b/g, '$1b').replace(/\b([a-g])\s*-?\s*sharp\b/g, '$1#').replace(/\b([a-g])\s*natural\b/g, '$1')
    .replace(/[–—−]/g, '-').replace(/\s+/g, ' ').trim();
}
function o12Any_(t, list) { return (list || []).some(r => new RegExp(r, 'i').test(t)); }
function o12Pos_(t, list) { let best = -1; (list || []).forEach(r => { const m = new RegExp(r, 'i').exec(t); if (m && (best < 0 || m.index < best)) best = m.index; }); return best; }
// ---- Spelling tolerance for the auto-marker (added 20 Nov 2026, Ngoni). Used by the Y12 OOLA and the Harmony and Tonality tests;
// typedOk_ in Code.gs uses the same rules for typed set-work test answers and the Y13 OOLA.
// A clear, unintentional spelling slip in a music term earns the mark:
//   'interupted' → interrupted, 'phyrgian' → phrygian, 'perfec' → perfect, 'minor 2rd' → minor 2nd.
// Safeguards, so a different answer is never mistaken for a slip:
//   • only words of 5+ letters are corrected – note names, numbers and Roman numerals are never touched;
//   • the slip must start with the same letter as the term (so 'perfect' can never become 'imperfect');
//   • one slip allowed (two in words of 9+ letters); a swapped pair of letters counts as one slip;
//   • a word that is itself a term in the rule (major, minor, perfect, plagal …) is never changed;
//   • if the slip is equally close to two terms, it is left alone;

function o12Ordinals_(t) {   // '2rd' → '2nd', '3th' → '3rd', '5nd' → '5th' …
  return t.replace(/\b(\d+)\s*(st|nd|rd|th)\b/g, (m, n) => {
    const k = Number(n) % 100, e = (k >= 11 && k <= 13) ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[k % 10] || 'th');
    return n + e;
  });
}
function o12Dist_(a, b, cap) {   // optimal-string-alignment distance (counts a swapped pair as one), stops early past cap
  if (Math.abs(a.length - b.length) > cap) return cap + 1;
  const d = [];
  for (let i = 0; i <= a.length; i++) { d[i] = [i]; }
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    let rowMin = Infinity;
    for (let j = 1; j <= b.length; j++) {
      const c = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      rowMin = Math.min(rowMin, d[i][j]);
    }
    if (rowMin > cap) return cap + 1;
  }
  return d[a.length][b.length];
}
function o12Vocab_(rule) {   // the music terms named in this part's rule (accept and reject lists)
  const v = {};
  (rule.points || []).forEach(pt => [].concat(pt.re || [], pt.all || [], pt.not || []).forEach(r =>
    (String(r).toLowerCase().replace(/\\[a-z]/g, ' ').match(/[a-z]{5,}/g) || []).forEach(w => v[w] = true)));
  return Object.keys(v);
}
function o12Respell_(t, rule) { return o12RespellWords_(t, o12Vocab_(rule)); }
function o12RespellWords_(t, vocab) {   // returns {text, fixes[]}
  const known = {}, fixes = [];
  vocab.forEach(w => known[w] = true);
  const text = t.replace(/[a-z]{5,}/g, w => {
    if (known[w]) return w;
    const cap = w.length >= 9 ? 2 : 1;
    let best = null, bestD = cap + 1, tie = false;
    vocab.forEach(v => {
      if (v[0] !== w[0]) return;
      if (w.length < v.length && v.indexOf(w) === 0 && v.length - w.length > cap) return;
      const dd = o12Dist_(w, v, cap);
      if (dd < bestD) { best = v; bestD = dd; tie = false; } else if (dd === bestD && v !== best) tie = true;
    });
    if (!best || tie || bestD > cap) return w;
    fixes.push(w + ' → ' + best); return best;
  });
  return { text: text, fixes: fixes };
}
function o12AutoMark_(p, answer) {   // exact marking first; if marks are missing, try again with clear spelling slips corrected (20 Nov 2026, Ngoni)
  const base = o12AutoMarkExact_(p, answer);
  if (base.mark === '' || base.mark >= p.marks || !p.auto) return base;
  const t = o12Norm_(answer); if (!t || t === '(no answer)') return base;
  const ord = o12Ordinals_(t), rs = o12Respell_(ord, p.auto);
  if (ord === t && !rs.fixes.length) return base;
  const alt = o12AutoMarkExact_(p, rs.text);
  if (alt.mark === '' || alt.mark <= base.mark) return base;
  const f = rs.fixes.slice(); if (ord !== t) f.unshift('number ending (e.g. 2rd → 2nd)');
  return { mark: alt.mark, why: alt.why + ' · spelling slip credited: ' + f.join(', ') };
}
function o12AutoMarkExact_(p, answer) {
  const rule = p.auto, t = o12Norm_(answer);
  if (!rule) return { mark: '', why: 'No auto rule – mark by hand' };
  if (!t || t === '(no answer)') return { mark: 0, why: 'No answer' };
  const hit = {}, got = [];
  rule.points.forEach(pt => {
    const ok = (!pt.re || o12Any_(t, pt.re)) && (pt.all || []).every(r => new RegExp(r, 'i').test(t)) && !o12Any_(t, pt.not) && (!pt.needs || hit[pt.needs]);
    if (ok) { hit[pt.l] = true; got.push(pt); }
  });
  let credited = got;
  if (rule.ordered) {   // chords in order: credit the longest run that appears in the right order
    const idx = rule.points.map(pt => got.indexOf(pt) >= 0 ? o12Pos_(t, pt.re) : -1);
    let last = -1; credited = rule.points.filter((pt, i) => { if (idx[i] >= 0 && idx[i] > last) { last = idx[i]; return true; } return false; });
  }
  const mark = Math.min(p.marks, credited.length);
  const why = credited.length ? '✓ ' + credited.map(pt => pt.l).join('; ✓ ') : 'No mark-scheme point found';
  const flag = (!mark && t.length > 25) ? ' · CHECK: long answer, no point matched' : (credited.length > p.marks ? ' · capped at ' + p.marks : '');
  return { mark: mark, why: why + flag };
}
