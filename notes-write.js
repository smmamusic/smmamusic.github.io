/* ================= Write-in questions for Note Names and GCSE Theory (Ngoni, 19 Dec 2026) =================
   Pupils put the notes, chords, accidentals and key signatures on the stave themselves, or complete a bar of rhythm.
   Loaded after notes-course.js (NT) and, on the GCSE page, gt-engine.js (GT). The same file runs on the server as WriteIn.gs
   (the last file in the Apps Script project), which makes and marks every GCSE question and marks every Note Names answer again.
   WI.install() adds the write-in kinds to NT and GT and mixes them into every stage: about one write-in to every two or three
   choose-the-answer questions, each matched to what that stage practises.
   Answers are written as columns joined by "|"; a column is its notes "d:a" (d = white-note step, C4 = 28; a = -2 … 2), lowest first.
   A key signature is its accidentals in the order written; a rhythm is its note values joined by ",". */
const WI = (function () {
  const L = 'CDEFGAB', mod = (a, n) => ((a % n) + n) % n, rnd = a => a[Math.floor(Math.random() * a.length)], ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const uniq = a => a.filter((x, i) => a.indexOf(x) === i);
  const tries = fn => { for (let i = 0; i < 400; i++) { const r = fn(); if (r) return r; } throw new Error('no question'); };
  const nm = n => NT.nm(n), midi = n => NT.midi(n), ks = (l, f) => NT.ks(l, f), BASE = NT.BASE, CN = NT.CN;
  const AS = { '-2': 'double flat', '-1': 'flat', '0': 'natural', '1': 'sharp', '2': 'double sharp' };
  const oct = n => nm(n) + Math.floor(n.d / 7), cap = s => s[0].toUpperCase() + s.slice(1);
  const tonic = (f, m) => { const l = mod(4 * f + (m === 'min' ? 5 : 0), 7); return { d: 28 + l, a: ks(l, f) }; };
  const keyN = (f, m) => nm(tonic(f, m)) + (m === 'min' ? ' minor' : ' major');
  const keyOf = (r, m) => { for (let f = -6; f <= 6; f++) { const t = tonic(f, m); if (mod(t.d, 7) === mod(r.d, 7) && t.a === r.a) return f; } return null; };
  const KSN = [0, 1, -1], ksWords = 'The key signature is already written.';
  const step = (r, s, h) => { const n = { d: r.d + s, a: 0 }; n.a = midi(r) + h - midi(n); return n; };
  const odd = ns => ns.some(n => (n.a === 1 && (mod(n.d, 7) === 2 || mod(n.d, 7) === 6)) || (n.a === -1 && (mod(n.d, 7) === 0 || mod(n.d, 7) === 3)));
  const wild = (ns, lim) => ns.some(n => Math.abs(n.a) > (lim || 1));
  const P = (c, n) => n.d - BASE[c];
  const into = (c, n, lo, hi) => { const x = { d: n.d, a: n.a }; while (P(c, x) < lo) x.d += 7; while (P(c, x) > hi) x.d -= 7; return x; };
  const st = (c, f, items) => ({ c: c, f: f || 0, items: items });
  const clefW = c => CN[c] + ' clef';
  const where = (c, n) => { const p = P(c, n); return p < 0 ? 'below the stave' : p > 8 ? 'above the stave' : p % 2 ? 'in the ' + ['1st', '2nd', '3rd', '4th'][(p - 1) / 2] + ' space' : 'on the ' + ['1st', '2nd', '3rd', '4th', '5th'][p / 2] + ' line'; };

  /* ---------- tables ---------- */
  const DEGN = ['tonic', 'supertonic', 'mediant', 'subdominant', 'dominant', 'submediant', 'leading note'];
  const ISEM = [0, 2, 4, 5, 7, 9, 11, 12], IP = [0, 3, 4, 7], INN = ['unison', '2nd', '3rd', '4th', '5th', '6th', '7th', 'octave', '9th', '10th', '11th', '12th', '13th', '14th', 'two octaves'];
  const iq = (n, s) => { const x = s - ISEM[n], p = IP.indexOf(n) >= 0; return x === 0 ? (p ? 'perfect' : 'major') : x === 1 ? 'augmented' : x === -1 ? (p ? 'diminished' : 'minor') : x === -2 && !p ? 'diminished' : ''; };
  const CH = { maj: [[0, 2, 4], [0, 4, 7], 'major triad'], min: [[0, 2, 4], [0, 3, 7], 'minor triad'], dim: [[0, 2, 4], [0, 3, 6], 'diminished triad'], aug: [[0, 2, 4], [0, 4, 8], 'augmented triad'],
    dom: [[0, 2, 4, 6], [0, 4, 7, 10], 'dominant seventh'], ma7: [[0, 2, 4, 6], [0, 4, 7, 11], 'major seventh'], mi7: [[0, 2, 4, 6], [0, 3, 7, 10], 'minor seventh'], di7: [[0, 2, 4, 6], [0, 3, 6, 9], 'diminished seventh'] };
  const INV = ['root position', 'first inversion', 'second inversion', 'third inversion'], POS = 'abcd', RN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  const rn = (g, m, s) => { const maj = m === 'min' ? [0, 0, 1, 0, 1, 1, 0] : [1, 0, 0, 1, 1, 0, 0], dim = m === 'min' ? g === 1 || g === 6 : g === 6, r = RN[g]; return (maj[g] || (m === 'min' && g === 4) ? r : r.toLowerCase()) + (dim && !s ? '°' : '') + (s ? '7' : ''); };
  const SC = { maj: ['major', [0, 1, 2, 3, 4, 5, 6, 7], [0, 2, 4, 5, 7, 9, 11, 12]], nat: ['natural minor', [0, 1, 2, 3, 4, 5, 6, 7], [0, 2, 3, 5, 7, 8, 10, 12]], harm: ['harmonic minor', [0, 1, 2, 3, 4, 5, 6, 7], [0, 2, 3, 5, 7, 8, 11, 12]],
    mel: ['melodic minor (ascending)', [0, 1, 2, 3, 4, 5, 6, 7], [0, 2, 3, 5, 7, 9, 11, 12]], dor: ['Dorian mode', [0, 1, 2, 3, 4, 5, 6, 7], [0, 2, 3, 5, 7, 9, 10, 12]], mix: ['Mixolydian mode', [0, 1, 2, 3, 4, 5, 6, 7], [0, 2, 4, 5, 7, 9, 10, 12]],
    lyd: ['Lydian mode', [0, 1, 2, 3, 4, 5, 6, 7], [0, 2, 4, 6, 7, 9, 11, 12]], phr: ['Phrygian mode', [0, 1, 2, 3, 4, 5, 6, 7], [0, 1, 3, 5, 7, 8, 10, 12]], pent: ['major pentatonic scale', [0, 1, 2, 4, 5, 7], [0, 2, 4, 7, 9, 12]],
    blu: ['blues scale', [0, 2, 3, 4, 4, 6, 7], [0, 3, 5, 6, 7, 10, 12]], who: ['whole-tone scale', [0, 1, 2, 3, 4, 5, 7], [0, 2, 4, 6, 8, 10, 12]] };
  const SCX = { maj: 'tone, tone, semitone, tone, tone, tone, semitone', nat: 'the same notes as its relative major', harm: 'the natural minor with its 7th raised a semitone', mel: 'the natural minor with its 6th and 7th raised on the way up',
    dor: 'a minor scale with a raised 6th', mix: 'a major scale with a flattened 7th', lyd: 'a major scale with a raised 4th', phr: 'a minor scale with a flattened 2nd', pent: 'the major scale without its 4th and 7th',
    blu: 'flattened 3rd, 4th, flattened 5th, 5th and flattened 7th', who: 'six whole tones' };
  // transposing instruments: [name, letters, semitones] written above the sound
  const INST = [['a clarinet in B♭', 1, 2, 'a major 2nd'], ['a clarinet in A', 2, 3, 'a minor 3rd'], ['a horn in F', 4, 7, 'a perfect 5th'], ['a trumpet in B♭', 1, 2, 'a major 2nd'], ['an alto saxophone in E♭', 5, 9, 'a major 6th']];
  // key-signature places: stave positions in the treble clef, moved for the others (as on every published score)
  const KSP = { s: [8, 5, 9, 6, 3, 7, 4], f: [4, 7, 3, 6, 2, 5, 1] }, KSO = { t: 0, b: -2, a: -1, n: 1 }, SO = 'FCGDAEB';
  const ksNotes = (c, f) => { const o = []; for (let i = 0; i < Math.abs(f); i++) o.push({ d: BASE[c] + (f > 0 ? KSP.s : KSP.f)[i] + KSO[c], a: f > 0 ? 1 : -1 }); return o; };
  // chords of a key: scale degree g (0 = tonic), in a minor key the 7th is raised in V and vii
  const kn = (t, k, f, m, r) => { const d = t.d + k; let a = ks(mod(d, 7), f); if (m === 'min' && r && mod(k, 7) === 6) a++; return { d: d, a: a }; };
  const kchord = (f, m, g, s) => { const t = tonic(f, m); return [0, 2, 4].concat(s ? [6] : []).map(k => kn(t, g + k, f, m, g === 4 || g === 6)); };
  const CADS = { perfect: [['Perfect cadence', [4, 0]]], plagal: [['Plagal cadence', [3, 0]]], imperfect: [['Imperfect cadence', [0, 4]], ['Imperfect cadence', [3, 4]]], interrupted: [['Interrupted cadence', [4, 5]]] };
  const PROGS = { maj: [[0, 3, 4, 0], [0, 5, 3, 4], [0, 1, 4, 0], [0, 3, 0, 4]], min: [[0, 3, 4, 0], [0, 5, 3, 4], [0, 3, 4, 5]] };
  // rhythm: note values a pupil can add, in crotchet beats
  const RV = { h: 2, 'q.': 1.5, q: 1, 'e.': 0.75, e: 0.5, s: 0.25, rh: 2, rq: 1, re: 0.5 }, RN_ = { h: 'minim', 'q.': 'dotted crotchet', q: 'crotchet', 'e.': 'dotted quaver', e: 'quaver', s: 'semiquaver', rh: 'minim rest', rq: 'crotchet rest', re: 'quaver rest' };
  const GIVEN = { 1: ['q', 'ee', 'rq'], 2: ['h', 'q. e', 'q q'], 3: ['h.'] }, GIVENC = ['q.', 'eee', 'q e', 'e q'];
  const tlen = t => { const o = (t.match(/[whqes]\.?/g) || []); return o.reduce((a, v) => a + { w: 4, h: 2, q: 1, e: 0.5, s: 0.25 }[v[0]] * (v[1] ? 1.5 : 1), 0); };
  const fr = b => (Math.floor(b) || '') + ({ 0.5: '½', 0.25: '¼', 0.75: '¾' }[b % 1] || '') || '0';

  /* ---------- making a question: the facts only ---------- */
  const GEN = {
    wnote: p => { const o = { c: rnd(p.c), l: ri(0, 6), a: rnd(p.acc && p.acc.length ? p.acc.concat([0]) : [0]) }; if (p.ksig && Math.abs(o.a) <= 1 && Math.random() < 0.5) o.f = rnd([1, 2, 3, 4, -1, -2, -3, -4]); return o; },
    wacc: p => ({ c: rnd(p.c), p: ri(0, 8), a: rnd(p.acc.filter(a => a)) }),
    wst: p => tries(() => { const c = rnd(p.c), x = ri(-1, 7), a = rnd(p.acc || [0]), s = rnd([1, 2]), n2 = step({ d: BASE[c] + x, a: a }, 1, s); return Math.abs(n2.a) <= 1 && !odd([n2, { d: BASE[c] + x, a: a }]) ? { c: c, p: x, a: a, s: s } : null; }),
    wenh: p => tries(() => { const c = rnd(p.c), x = ri(0, 8), a = rnd(p.dbl ? [-2, 2, -1, 1] : [-1, 1]), n = { d: BASE[c] + x, a: a }; return enh(n).length ? { c: c, p: x, a: a } : null; }),
    wsame: p => tries(() => { const cs = rnd(p.cs), x = ri(-2, 10), d = BASE[cs[0]] + x, p2 = d - BASE[cs[1]]; return p2 >= -3 && p2 <= 11 ? { c: cs[0], p: x, c2: cs[1] } : null; }),
    wkey: p => tries(() => { const f = ri(p.lo, p.hi); return f ? { c: rnd(p.c), f: f, m: rnd(p.m || ['maj']) } : null; }),
    wdeg: p => tries(() => { const f = ri(p.lo, p.hi), m = rnd(p.m || ['maj']), g = p.g ? rnd(p.g) : ri(1, 6), n = kn(tonic(f, m), g, f, m, 1); return Math.abs(n.a) <= 1 && Math.abs(f) <= 6 ? { c: rnd(p.c), f: f, m: m, g: g, s: Math.random() < 0.5 ? 1 : 0 } : null; }),
    wint: p => tries(() => { const c = rnd(p.c), x = ri(-2, p.n.some(k => k > 7) ? 2 : 5), k = rnd(p.n), a = rnd(p.acc || [0]), b = rnd(p.acc || [0]), n1 = { d: BASE[c] + x, a: a }, n2 = { d: n1.d + k, a: b }, s = midi(n2) - midi(n1);
      const w = k > 7 ? iq(k - 7, s - 12) : iq(k, s); return w && !odd([n1, n2]) && x + k <= 13 && (!p.q || p.q.map(z => z.toLowerCase()).indexOf(w) >= 0) ? { c: c, p: x, a: a, n: k, a2: b } : null; }),
    wchord: p => tries(() => { const c = rnd(p.c), t = rnd(p.t.filter(x => CH[x])), r = { d: 28 + ri(0, 6), a: rnd([0, 0, 0, 1, -1]) }, ns = up3(r, t), i = p.inv ? ri(0, Math.min(p.inv, ns.length - 1)) : 0;
      return !wild(ns, t === 'di7' ? 2 : 1) && !odd(ns) && ns.reduce((s, n) => s + Math.abs(n.a), 0) <= 3 ? { c: c, r: r.d - 28, ra: r.a, t: t, i: i } : null; }),
    wcinv: p => tries(() => { const f = ri(p.lo, p.hi), m = rnd(p.m || ['maj']), g = rnd(p.g || [0, 3, 4]), s = p.sev && g === 4 && Math.random() < 0.4 ? 1 : 0, i = ri(0, Math.min(p.inv == null ? 2 : p.inv, s ? 3 : 2)), c = rnd((p.c || ['t', 'b']).filter(x => BASE[x] != null));
      return Math.abs(f) <= 6 && !wild(kchord(f, m, g, s)) ? { c: c, f: f, m: m, g: g, i: i, s: s } : null; }),
    wcad: p => tries(() => { const f = p.f ? rnd(p.f) : ri(p.lo, p.hi), m = p.f ? 'maj' : rnd(p.m || ['maj']), prog = !!p.prog, t = prog ? '' : rnd(p.t || ['perfect', 'imperfect', 'plagal', 'interrupted']), x = prog ? ri(0, PROGS[m].length - 1) : ri(0, CADS[t].length - 1);
      return Math.abs(f) <= 5 ? { f: f, m: m, t: t, x: x, c: rnd(['t', 'b']) } : null; }),
    wtrans: p => tries(() => { const x = rnd(p.x || [0, 1, 2]), dir = p.dir || 'up', k = rnd(p.len || [1]), I = INST[x], sg = dir === 'up' ? 1 : -1; let d = BASE.t + ri(dir === 'up' ? -2 : 3, dir === 'up' ? 4 : 8); const ns = [];
      for (let i = 0; i < k; i++) { if (i) d += rnd([-2, -1, -1, 1, 1, 2]); ns.push({ d: d, a: rnd([0, 0, 0, 0, 1, -1]) }); }
      const out = ns.map(n => step(n, sg * I[1], sg * I[2])); return ns.concat(out).every(n => P('t', n) >= -3 && P('t', n) <= 11) && !wild(ns.concat(out)) && !odd(ns.concat(out)) ? { x: x, dir: dir, ns: ns.map(n => [n.d - BASE.t, n.a]) } : null; }),
    wscale: p => tries(() => { const c = rnd(p.c), t = rnd((p.t || ['maj']).filter(x => SC[x])), r = into(c, { d: 28 + ri(0, 6), a: rnd([0, 0, 1, -1]) }, -2, 3), ns = up(r, SC[t][1], SC[t][2]);
      const mode = SC[t][1].length === 8 && Math.random() < 0.55 ? 'acc' : 'miss';
      if (wild(ns) || odd(ns) || ns.reduce((s, n) => s + Math.abs(n.a), 0) > (p.lim || 5) || P(c, ns[ns.length - 1]) > 11) return null;
      const inner = ns.map((n, i) => i).slice(1, -1), miss = []; while (miss.length < (ns.length > 6 ? 3 : 2)) { const i = rnd(inner); if (miss.indexOf(i) < 0) miss.push(i); }
      const kf = mode === 'miss' && /^(maj|nat|harm|mel)$/.test(t) && Math.random() < 0.5 ? keyOf(r, t === 'maj' ? 'maj' : 'min') : null;
      return Object.assign({ c: c, r: r.d - BASE[c], ra: r.a, t: t, m: mode, x: mode === 'miss' ? miss.sort((a, b) => a - b) : [] }, kf ? { f: kf } : {}); }),
    wrhy: p => tries(() => { if (p.comp) { const n = rnd([2, 3, 4]), give = []; for (let i = 0; i < n - 1; i++) give.push(rnd(GIVENC)); const part = rnd(['', '', 'q', 'e']); if (part) give.push(part);
        return { ts: n * 3 + '/8', g: give.join(' '), need: part === 'q' ? 0.5 : part === 'e' ? 1 : 1.5 }; }
      const n = rnd(p.n || [2, 3, 4]), need = rnd(p.lv >= 2 ? [1, 1.5, 2, 0.5, 1] : [1, 2, 1]), give = []; let b = n - need; if (b <= 0) return null;
      while (b > 0.01) { const k = Math.min(b, rnd([1, 1, 2])), t = rnd(GIVEN[k] || GIVEN[1]); if (tlen(t) > b + 0.01) return null; give.push(t); b -= tlen(t); } return { ts: n + '/4', g: give.join(' '), need: need }; })
  };
  const up = (r, s, h) => s.map((x, i) => step(r, x, h[i]));
  const up3 = (r, t) => up(r, CH[t][0], CH[t][1]);
  const enh = n => { const o = []; [-2, -1, 1, 2].forEach(s => { for (let a = -2; a <= 2; a++) { const m = { d: n.d + s, a: a }; if (midi(m) === midi(n)) o.push(m); } }); return o.sort((x, y) => Math.abs(x.a) - Math.abs(y.a)); };

  /* ---------- working a question out: what to show, how the pupil writes, the answer and the explanation ---------- */
  const enc = ns => ns.slice().sort((x, y) => x.d - y.d || x.a - y.a).map(n => n.d + ':' + n.a).join(',');
  const say = ns => ns.slice().sort((x, y) => x.d - y.d).map(oct).join(' ');
  const pcs = ns => uniq(ns.map(n => nm(n)));
  const T1 = [1, -1], T2 = [1, -1, 2, -2];
  const B = {
    wnote: q => { const n = into(q.c, { d: 28 + q.l, a: q.a }, 0, 7), w = nm(n), f = q.f || 0, k = ks(mod(n.d, 7), f);
      const sign = f ? (k === q.a ? '. The key signature already makes it ' + w + ', so it needs no sign of its own' : ', with a ' + AS[q.a] + ' sign just before the note, because the key signature would otherwise make it ' + nm({ d: n.d, a: k })) : q.a ? ', with a ' + AS[q.a] + ' sign just before the note' : '';
      return { task: 'Write the note', ask: 'Write ' + w + ' in the ' + clefW(q.c) + '.' + (f ? ' ' + ksWords : ''), big: w, cols: [[n]], mk: 'pc', draw: { staves: [st(q.c, f, [{ n: [] }])] }, write: { mode: 'notes', st: 0, cols: [0], max: 1, lo: -3, hi: 11, tools: f ? KSN : q.a ? (Math.abs(q.a) === 2 ? T2 : T1) : T1 }, secs: f ? 26 : 22,
        why: w + ' in the ' + clefW(q.c) + ' is ' + where(q.c, n) + sign + '. Any ' + w + ' counts, in any octave.', desc: clefW(q.c) + (f ? ' (key signature ' + Math.abs(f) + (f > 0 ? '♯' : '♭') + ')' : '') + ': write ' + w }; },
    wacc: q => { const n = { d: BASE[q.c] + q.p, a: q.a }, w = nm(n);
      return { task: 'Add the accidental', ask: 'Add a sign to make this note ' + w + '.', big: w, cols: [[n]], mk: 'acc', draw: { staves: [st(q.c, 0, [{ n: [{ d: n.d, a: 0 }] }])] }, write: { mode: 'acc', st: 0, cols: [0], tools: Math.abs(q.a) === 2 ? T2 : T1 }, secs: 16,
        why: 'This note is ' + L[mod(n.d, 7)] + '. A ' + AS[q.a] + ' sign before it makes it ' + w + '.', desc: clefW(q.c) + ': make ' + w }; },
    wst: q => { const n1 = { d: BASE[q.c] + q.p, a: q.a }, n2 = step(n1, 1, q.s), sz = q.s === 1 ? 'semitone' : 'tone';
      return { task: 'Tones and semitones', ask: 'Write the note a ' + sz + ' above this one, using the next letter name.', cols: [[n2]], mk: 'pitch', draw: { staves: [st(q.c, 0, [{ n: [n1], min: 1 }, { n: [], min: 1 }])] }, play: [[n1]],
        write: { mode: 'notes', st: 0, cols: [1], max: 1, lo: q.p - 1, hi: q.p + 3, tools: T1 }, secs: 24, why: 'The next letter after ' + L[mod(n1.d, 7)] + ' is ' + L[mod(n2.d, 7)] + '. A ' + sz + ' above ' + nm(n1) + ' is ' + nm(n2) + '.', desc: clefW(q.c) + ': ' + sz + ' above ' + oct(n1) }; },
    wenh: q => { const n = { d: BASE[q.c] + q.p, a: q.a }, e = enh(n), w = e[0];
      return { task: 'Enharmonic notes', ask: 'Write a note that sounds the same as this one but has a different letter name.', cols: [[w]], mk: 'enh', m0: midi(n), l0: mod(n.d, 7), draw: { staves: [st(q.c, 0, [{ n: [n], min: 1 }, { n: [], min: 1 }])] }, play: [[n]],
        write: { mode: 'notes', st: 0, cols: [1], max: 1, lo: q.p - 3, hi: q.p + 3, tools: T2 }, secs: 26, why: nm(n) + ' sounds the same as ' + e.map(nm).join(' and ') + ': the same key on the piano.', desc: clefW(q.c) + ': same sound as ' + oct(n) }; },
    wsame: q => { const n = { d: BASE[q.c] + q.p, a: 0 };
      return { task: 'Changing clef', ask: 'Write the same note, at the same pitch, in the ' + clefW(q.c2) + '.', cols: [[n]], mk: 'pitch', draw: { staves: [st(q.c, 0, [{ n: [n], min: 1 }]), st(q.c2, 0, [{ n: [], min: 1 }])] }, play: [[n]],
        write: { mode: 'notes', st: 1, cols: [0], max: 1, lo: -3, hi: 11, tools: [] }, secs: 26, why: 'The note is ' + oct(n) + ' (' + (n.d === 28 ? 'middle C' : 'middle C is C4') + '). In the ' + clefW(q.c2) + ' it is ' + where(q.c2, n) + '.', desc: clefW(q.c) + ' to ' + clefW(q.c2) + ': ' + oct(n) }; },
    wkey: q => { const k = keyN(q.f, q.m), ns = ksNotes(q.c, q.f), sh = q.f > 0, list = ns.map(n => L[mod(n.d, 7)]).join(' ');
      return { task: 'Key signatures', ask: 'Write the key signature of ' + k + ' in the ' + clefW(q.c) + '.', cols: [ns], mk: 'ks', draw: { staves: [Object.assign(st(q.c, 0, []), { kres: 7 })] },
        write: { mode: 'ks', st: 0, lo: -2, hi: 10, tools: [1, -1] }, secs: 36 + 3 * ns.length, say: ns.map(nm).join(' '),
        why: k + ' has ' + ns.length + (sh ? ' sharp' : ' flat') + (ns.length > 1 ? 's' : '') + ': ' + ns.map(nm).join(' ') + (ns.length > 1 ? ', always written in that order and in those places on the stave' : ', written in that place on the stave') + (q.m === 'min' ? ' (the same as ' + keyN(q.f, 'maj') + ')' : '') + '.', desc: clefW(q.c) + ': ' + k }; },
    wdeg: q => { const t = tonic(q.f, q.m), n = into(q.c, kn(t, q.g, q.f, q.m, 1), 0, 7), K = keyN(q.f, q.m), dn = DEGN[q.g] + (q.m === 'min' && q.g === 6 ? ' (raised 7th)' : '');
      return { task: 'Scale degrees', ask: 'Write the ' + dn + ' of ' + K + ' in the ' + clefW(q.c) + '. ' + (q.s ? ksWords + ' Add a sign only if the note needs one.' : 'There is no key signature, so add any sign the note needs.'), cols: [[n]], mk: 'pc', draw: { staves: [st(q.c, q.s ? q.f : 0, [{ n: [] }])] },
        write: { mode: 'notes', st: 0, cols: [0], max: 1, lo: -3, hi: 11, tools: q.s ? KSN : T1 }, secs: 28, why: 'Count up from ' + nm(t) + ': the ' + DEGN[q.g] + ' (' + ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th'][q.g] + ' note) of ' + K + ' is ' + nm(n) + (q.m === 'min' && q.g === 6 ? ', raised so that it leads to ' + nm(t) : '') + '.', desc: K + ': ' + DEGN[q.g] }; },
    wint: q => { const n1 = { d: BASE[q.c] + q.p, a: q.a }, n2 = { d: n1.d + q.n, a: q.a2 }, s = midi(n2) - midi(n1), w = (q.n > 7 ? iq(q.n - 7, s - 12) : iq(q.n, s)) + ' ' + INN[q.n];
      return { task: 'Intervals', ask: 'Write a note a ' + w + ' above this one.', cols: [[n2]], mk: 'pitch', draw: { staves: [st(q.c, 0, [{ n: [n1], min: 1 }, { n: [], min: 1 }])] }, play: [[n1]],
        write: { mode: 'notes', st: 0, cols: [1], max: 1, lo: Math.max(-3, q.p), hi: Math.min(14, q.p + q.n + 3), tools: Math.abs(q.a) === 2 || Math.abs(q.a2) === 2 ? T2 : T1 }, secs: 30,
        why: 'Count ' + (q.n + 1) + ' letter names from ' + L[mod(n1.d, 7)] + ' (counting it as 1) to reach ' + L[mod(n2.d, 7)] + '. A ' + w + ' is ' + s + ' semitones, so the note is ' + nm(n2) + '.', desc: clefW(q.c) + ': ' + w + ' above ' + oct(n1) }; },
    wchord: q => { const r = { d: 28 + q.r, a: q.ra }, ns0 = up3(r, q.t), ns1 = ns0.slice(q.i).concat(ns0.slice(0, q.i).map(n => ({ d: n.d + 7, a: n.a }))), lo = into(q.c, ns1[0], -1, 4), ns = ns1.map(n => ({ d: n.d + lo.d - ns1[0].d, a: n.a }));
      const name = nm(r) + ' ' + CH[q.t][2] + (q.i ? ' in ' + INV[q.i] : '');
      return { task: 'Writing chords', ask: 'Write ' + (/^[AEF]/.test(name) ? 'an ' : 'a ') + name + (q.i ? ', in the ' : ' in the ') + clefW(q.c) + '.', cols: [ns], mk: 'chord', draw: { semi: 1, staves: [st(q.c, 0, [{ n: [] }])] },
        write: { mode: 'notes', st: 0, cols: [0], max: 5, lo: -3, hi: 12, tools: q.t === 'di7' || q.t === 'aug' ? T2 : T1 }, secs: 26 + 10 * ns.length,
        why: nm(r) + ' ' + CH[q.t][2] + ': ' + ns0.map(nm).join(' ') + '.' + (q.i ? ' In ' + INV[q.i] + ' the ' + ['', '3rd', '5th', '7th'][q.i] + ', ' + nm(ns0[q.i]) + ', is the lowest note.' : ' In root position ' + nm(r) + ' is the lowest note.'), desc: clefW(q.c) + ': ' + name }; },
    wcinv: q => { const K = keyN(q.f, q.m), ns0 = kchord(q.f, q.m, q.g, q.s), ns1 = ns0.slice(q.i).concat(ns0.slice(0, q.i).map(n => ({ d: n.d + 7, a: n.a }))), lo = into(q.c, ns1[0], -1, 4), ns = ns1.map(n => ({ d: n.d + lo.d - ns1[0].d, a: n.a }));
      const name = rn(q.g, q.m, q.s) + POS[q.i];
      return { task: 'Chords and inversions', ask: 'The key is ' + K + '. Write chord ' + name + ' in the ' + clefW(q.c) + '.', cols: [ns], mk: 'chord', draw: { semi: 1, staves: [st(q.c, q.f, [{ n: [] }])] },
        write: { mode: 'notes', st: 0, cols: [0], max: 5, lo: -3, hi: 12, tools: [0, 1, -1] }, secs: 34 + 10 * ns.length,
        why: 'Chord ' + rn(q.g, q.m, q.s) + ' in ' + K + ' is ' + ns0.map(nm).join(' ') + (q.m === 'min' && (q.g === 4 || q.g === 6) ? ' (with the raised 7th, ' + nm(kn(tonic(q.f, q.m), 6, q.f, q.m, 1)) + ')' : '') + '. The letter ' + POS[q.i] + ' means ' + INV[q.i] + ': ' + nm(ns0[q.i]) + ' is the lowest note.', desc: K + ': ' + name }; },
    wcad: q => { const K = keyN(q.f, q.m), seq = q.t ? CADS[q.t][q.x][1] : PROGS[q.m][q.x], lab = q.t ? CADS[q.t][q.x][0] : 'Chord progression', names = seq.map(g => rn(g, q.m, 0)), c = q.c;
      let prev = null; const cols = seq.map(g => { const ns = kchord(q.f, q.m, g, 0), root = into(c, ns[0], c === 'b' ? 0 : -1, c === 'b' ? 5 : 3), v = ns.map(n => ({ d: n.d + root.d - ns[0].d, a: n.a })); prev = v; return v; });
      return { task: q.t ? 'Writing cadences' : 'Writing chord progressions', ask: 'The key is ' + K + '. Write ' + (q.t ? 'a ' + lab.toLowerCase() + ', ' : 'the chords ') + names.join(' – ') + ', as root-position triads in the ' + clefW(c) + '.', cols: cols, mk: 'chord',
        draw: { semi: 1, staves: [st(c, q.f, cols.map(() => ({ n: [] })))] }, write: { mode: 'notes', st: 0, cols: cols.map((x, i) => i), max: 5, lo: -3, hi: 12, tools: [0, 1, -1] }, secs: 30 + 24 * cols.length,
        why: 'In ' + K + ': ' + names.map((x, i) => x + ' is ' + cols[i].map(nm).join(' ')).join(', ') + '.' + (q.m === 'min' && seq.indexOf(4) >= 0 ? ' V needs the raised 7th, ' + nm(kn(tonic(q.f, q.m), 6, q.f, q.m, 1)) + '.' : ''), desc: K + ': ' + names.join(' – ') }; },
    wtrans: q => { const I = INST[q.x], ns = q.ns.map(x => ({ d: BASE.t + x[0], a: x[1] })), sg = q.dir === 'up' ? 1 : -1, out = ns.map(n => step(n, sg * I[1], sg * I[2]));
      const ask = q.dir === 'up' ? 'This is at concert pitch (the sound you hear). Write it out for ' + I[0] + ', in the treble clef' + (ns.length > 1 ? '.' : '.') : 'This is written for ' + I[0] + ', which sounds ' + I[3] + ' lower than written. Write the note' + (ns.length > 1 ? 's' : '') + ' you hear.';
      return { task: 'Transposing instruments', ask: ask, cols: out.map(n => [n]), mk: 'pitch', draw: { staves: [st('t', 0, ns.map(n => ({ n: [n], min: 1 }))), st('t', 0, ns.map(() => ({ n: [], min: 1 })))] }, play: ns.map(n => [n]),
        write: { mode: 'notes', st: 1, cols: ns.map((x, i) => i), max: 1, lo: -3, hi: 11, tools: T1 }, secs: 26 + 14 * ns.length,
        why: cap(I[0]) + ' is written ' + I[3] + ' higher than it sounds, so ' + (q.dir === 'up' ? 'write every note ' + I[3] + ' higher' : 'the sound is ' + I[3] + ' lower') + ': ' + out.map(nm).join(' ') + '.', desc: I[0].replace(/^an? /, '') + (q.dir === 'up' ? ', concert ' : ', written ') + ns.map(oct).join(' ') }; },
    wscale: q => { const s = SC[q.t], r = { d: BASE[q.c] + q.r, a: q.ra }, ns = up(r, s[1], s[2]), name = nm(r) + ' ' + s[0];
      if (q.m === 'acc') return { task: 'Scales', ask: 'Add the accidentals to make this the scale of ' + name + '. There is no key signature.', cols: ns.map(n => [n]), mk: 'acc', draw: { staves: [st(q.c, 0, ns.map(n => ({ n: [{ d: n.d, a: 0 }] })))] }, play: null,
        write: { mode: 'acc', st: 0, cols: ns.map((x, i) => i), tools: [1, -1].concat(ns.some(n => Math.abs(n.a) === 2) ? [2, -2] : []) }, secs: 44, say: ns.map(nm).join(' '), why: name + ': ' + ns.map(nm).join(' ') + ' (' + SCX[q.t] + ').', desc: clefW(q.c) + ': ' + name };
      return { task: 'Scales', ask: 'Write the missing notes of ' + name + ', going up.' + (q.f != null ? ' ' + ksWords : ''), cols: q.x.map(i => [ns[i]]), mk: 'pitch', draw: { staves: [st(q.c, q.f || 0, ns.map((n, i) => ({ n: q.x.indexOf(i) >= 0 ? [] : [n] })))] },
        write: { mode: 'notes', st: 0, cols: q.x.slice(), max: 1, lo: -3, hi: 12, tools: q.f != null ? KSN : T1 }, secs: 30 + 10 * q.x.length, why: name + ': ' + ns.map(nm).join(' ') + ' (' + SCX[q.t] + ').', desc: clefW(q.c) + ': ' + name + ', missing ' + q.x.map(i => i + 1).join(', ') }; },
    wrhy: q => { const want = q.need === 1.5 ? ['q.'] : q.need === 3 ? ['q.', 'q.'] : q.need === 2 ? ['h'] : q.need === 0.5 ? ['e'] : ['q'], comp = /\/8$/.test(q.ts);
      const vals = (comp ? ['q.', 'q', 'e', 's', 're'] : ['h', 'q.', 'q', 'e', 's', 'rq', 're']).filter(v => RV[v] <= q.need + 0.01);
      return { task: 'Completing a bar', ask: 'This bar is in ' + q.ts + '. Add notes or rests to complete it.', cols: [], rh: want, need: q.need, mk: 'rhy', draw: { rh: q.g, tsig: q.ts }, beat: q.g,
        write: { mode: 'rhy', vals: vals, ts: q.ts }, secs: 32, say: want.map(v => RN_[v]).join(', '), why: 'A bar of ' + q.ts + ' holds ' + (comp ? q.ts.split('/')[0] + ' quavers' : q.ts.split('/')[0] + ' crotchet beats') + '. The notes given add up to ' + fr(tlen(q.g)) + ' beat' + (tlen(q.g) === 1 ? '' : 's') + ', so ' + fr(q.need) + (q.need === 1 ? ' more beat is' : ' more beats are') + ' needed: for example ' + want.map(v => 'a ' + RN_[v]).join(' and ') + '.', desc: q.ts + ': ' + q.g + ' + ' + fr(q.need) + ' beats' }; }
  };
  const kinds = Object.keys(B);
  const is = k => kinds.indexOf(k) >= 0;
  function build(q) { const b = B[q.k](q); b.k = q.k; if (b.mk !== 'rhy') b.want = b.mk === 'ks' ? b.cols[0].map(n => n.d + ':' + n.a).join(',') : b.cols.map(enc).join('|'); else b.want = b.rh.join(',');
    if (!b.say) b.say = b.mk === 'pc' ? pcs(b.cols[0]).join(' ') : b.mk === 'chord' ? b.cols.map(c => c.map(nm).join(' ')).join(' | ') : b.cols.map(say).join(' | ');
    if (/undefined|NaN/.test(b.want + b.say + b.ask)) throw new Error('bad question'); b.wrong = []; b.write.mk = b.mk; return b; }
  function make(g) { return Object.assign({ k: g[0] }, GEN[g[0]](g[1] || {})); }

  /* ---------- marking: a fair examiner's reading of what the pupil wrote ---------- */
  const parse = s => String(s || '').split('|').map(c => c.split(',').filter(Boolean).map(x => { const m = x.split(':'); return { d: Math.round(Number(m[0])), a: Math.round(Number(m[1])) }; }).filter(n => isFinite(n.d) && isFinite(n.a) && Math.abs(n.a) <= 2 && n.d > 0 && n.d < 70));
  const sp = n => mod(n.d, 7) + ':' + n.a;
  function cols(b, ans) { const c = parse(ans); while (c.length < b.cols.length) c.push([]); return c.slice(0, Math.max(1, b.cols.length)); }
  function colOk(b, mine, want) {   // one column right?
    if (!mine.length || mine.length > 6) return false;
    if (b.mk === 'pitch' || b.mk === 'acc') return enc(mine) === enc(want);
    if (b.mk === 'pc') return mine.length === 1 && sp(mine[0]) === sp(want[0]);
    if (b.mk === 'enh') return mine.length === 1 && midi(mine[0]) === b.m0 && mod(mine[0].d, 7) !== b.l0;
    if (b.mk === 'chord') { const lo = mine.slice().sort((x, y) => x.d - y.d)[0], a = uniq(mine.map(sp)).sort().join(' '), w = uniq(want.map(sp)).sort().join(' ');
      return a === w && sp(lo) === sp(want.slice().sort((x, y) => x.d - y.d)[0]) && mine.length <= want.length + 1 && Math.max.apply(null, mine.map(n => n.d)) - lo.d <= 14; }
    return false; }
  function ok(b, ans) { try {
    if (b.mk === 'rhy') { const t = String(ans || '').split(',').filter(Boolean); return t.length > 0 && t.length <= 12 && t.every(v => RV[v] != null) && Math.abs(t.reduce((a, v) => a + RV[v], 0) - b.need) < 0.01; }
    if (b.mk === 'ks') { const m = parse(ans)[0] || []; return m.map(n => n.d + ':' + n.a).join(',') === b.want; }
    const c = cols(b, ans); return b.cols.every((w, i) => colOk(b, c[i] || [], w)); } catch (e) { return false; } }
  // per pupil note: right (true) or wrong (false), for the red and green after answering. → [[bool…] per column]
  function marks(b, ans) { if (b.mk === 'rhy') return [];
    if (b.mk === 'ks') { const m = parse(ans)[0] || [], w = b.cols[0]; return [m.map((n, i) => !!w[i] && w[i].d === n.d && w[i].a === n.a)]; }
    const c = cols(b, ans); return c.map((col, i) => { const w = b.cols[i] || [], all = colOk(b, col, w); return col.map(n => all || (b.mk === 'pitch' || b.mk === 'acc' ? w.some(x => x.d === n.d && x.a === n.a) : b.mk === 'chord' || b.mk === 'pc' ? w.some(x => sp(x) === sp(n)) : false)); }); }
  // the answer in words, for the teacher's results sheet
  function sayAns(b, ans) { try {
    if (b.mk === 'rhy') return String(ans || '').split(',').filter(v => RN_[v]).map(v => RN_[v]).join(', ');
    if (b.mk === 'ks') return (parse(ans)[0] || []).map(nm).join(' ');
    const c = cols(b, ans); return c.map(x => b.mk === 'pc' || b.mk === 'chord' || b.mk === 'enh' ? x.slice().sort((p, q) => p.d - q.d).map(nm).join(' ') : say(x)).filter(Boolean).join(' | '); } catch (e) { return ''; } }

  /* ---------- which write-in questions match a stage ---------- */
  const has = (p, k) => p && p[k] != null;
  function derive(g) { const k = g[0], p = g[1] || {}, C = a => { const o = (a || ['t']).filter(c => BASE[c] != null); return o.length ? o : ['t', 'b']; };
    switch (k) {
      case 'note': { const acc = (p.acc || []).filter(a => a); return [['wnote', { c: C(p.c), acc: acc, ksig: acc.length ? 1 : 0 }]].concat(acc.length ? [['wacc', { c: C(p.c), acc: acc }]] : []); }
      case 'step': return [['wst', { c: C(p.c), acc: (p.acc || [0]).filter(a => Math.abs(a) <= 1) }]];
      case 'same': return [['wenh', { c: C(p.c), dbl: p.dbl ? 1 : 0 }]];
      case 'key': case 'count': return [['wkey', { c: has(p, 'c') ? C(p.c) : ['t', 'b'], lo: p.lo, hi: p.hi, m: p.m || ['maj'] }]];
      case 'deg': return [['wdeg', { c: C(p.c), lo: Math.max(-6, p.lo), hi: Math.min(6, p.hi), m: ['maj'] }]];
      case 'deg2': return [['wdeg', { c: C(p.c), lo: Math.max(-6, p.lo), hi: Math.min(6, p.hi), m: p.m || ['maj'] }]];
      case 'lead': return [['wdeg', { c: ['t', 'b'], lo: Math.max(-5, p.lo), hi: Math.min(5, p.hi), m: ['min'], g: [6] }]];
      case 'scale': return (p.o || p.t || ['maj']).some(x => SC[x]) ? [['wscale', { c: C(p.c), t: (p.o || p.t || ['maj']).filter(x => SC[x]), lim: p.lim }]] : [];
      case 'int': return [['wint', { c: C(p.c), n: (p.n || [2, 3, 4, 5]).filter(x => x >= 1 && x <= 7), acc: p.acc, q: p.q }]];
      case 'word': case 'clef': return [['wnote', { c: C(p.c), acc: [] }]];
      case 'sign': { const acc = (p.s || [1, -1]).filter(a => a); return acc.length ? [['wacc', { c: ['t', 'b'], acc: acc }]] : []; }
      case 'val': return [['wrhy', { lv: p.dot ? 2 : 1 }]];
      case 'time': return [['wrhy', (p.ts || []).some(t => /\/8$/.test(t) && t !== '3/8' && t !== '7/8') ? { comp: 1 } : { lv: 2 }]];
      case 'rel': case 'modu': case 'okey': return [['wkey', { c: ['t', 'b'], lo: Math.max(-6, p.lo == null ? -4 : p.lo), hi: Math.min(6, p.hi == null ? 4 : p.hi), m: ['maj', 'min'] }]];
      case 'cint': return [['wint', { c: C(p.c), n: p.n, acc: p.acc }]];
      case 'chord': return [['wchord', { c: C(p.c), t: (p.o || p.t || ['maj']).filter(x => CH[x]), inv: p.inv || 0 }]];
      case 'roman': return [['wcinv', { c: C(p.c), lo: Math.max(-5, p.lo), hi: Math.min(5, p.hi), m: p.m || ['maj'], g: p.g || [0, 3, 4], inv: 0 }]];
      case 'cinv': return [['wcinv', { c: C(p.c), lo: Math.max(-6, p.lo), hi: Math.min(6, p.hi), m: p.m || ['maj'], g: p.g || [0, 3, 4], inv: p.inv == null ? 2 : p.inv, sev: p.sev }]];
      case 'cad': return [['wcad', { lo: Math.max(-5, p.lo), hi: Math.min(5, p.hi), m: p.m || ['maj'], t: (p.o || p.t || ['perfect']).filter(t => CADS[t]) }]];
      case 'cadfit': return [['wcad', { f: (p.f || [0, 1, -1]).filter(f => Math.abs(f) <= 5), t: ['perfect', 'imperfect', 'plagal', 'interrupted'] }]];
      case 'prog': return [['wcad', { lo: Math.max(-5, p.lo), hi: Math.min(5, p.hi), m: p.m || ['maj'], prog: 1 }]];
      case 'trans': return [['wtrans', { x: [0, 3, 2, 4], dir: 'down', len: [1] }]];
      case 'tr': case 'trk': return [['wtrans', { x: [0, 1, 2], dir: 'up', len: [2, 3] }]];
      case 'match': return [['wsame', { cs: p.cs || [['t', 'b']] }]];
      case 'sum': return [['wrhy', { lv: p.lv || 1 }]];
      case 'fits': return [['wrhy', p.comp ? { comp: 1 } : { lv: p.lv || 1, n: p.n }]];
      default: return []; } }
  // a stage's generators with its write-in questions mixed in, about one in three or four
  function mix(gens) { const mc = gens.filter(g => !is(g[0])); if (!mc.length) return gens; const seen = {}, w = [];
    mc.forEach(g => derive(g).forEach(x => { const j = JSON.stringify(x); if (!seen[j]) { seen[j] = 1; w.push(x); } }));
    return w.length ? blend(mc, w) : gens; }
  function blend(mc, w) { let best = [1, 1, 9];
    for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) { const s = b * w.length / (a * mc.length + b * w.length), e = Math.abs(s - 0.3); if (e < best[2] - 1e-9) best = [a, b, e]; }
    const o = []; for (let i = 0; i < best[0]; i++) o.push(...mc); for (let i = 0; i < best[1]; i++) o.push(...w); return o; }

  // Note Names, server: one answered write-in as the last seven columns of its answers log
  function noteRow(x) { try { const q = x.q; if (!q || !is(q.k) || JSON.stringify(q).length > 400) return null; const b = build(q), a = String(x.ans == null ? '' : x.ans).slice(0, 300), good = ok(b, a);
    const safe = s => String(s == null ? '' : s).replace(/^[=+\-@']+/, '').slice(0, 200);
    return [Math.max(1, Math.min(5, Math.round(Number(x.stage) || 1))), safe(b.task), safe(b.desc), safe(sayAns(b, a)) || '(none)', safe(b.say), good ? 'Correct' : 'Not yet', Math.round(10 * Math.max(0, Math.min(600, Number(x.secs) || 0))) / 10]; }
    catch (e) { return null; } }

  /* ---------- joining the two engines ---------- */
  let done = false;
  function install() { if (done || typeof NT === 'undefined') return; done = true;
    Object.keys(GEN).forEach(k => { NT.gens[k] = GEN[k]; });
    const b0 = NT.build; NT.build = q => (q && is(q.k) ? build(q) : b0(q));
    const m0 = NT.make; NT.make = (g, last) => { if (!is(g[0])) return m0(g, last); for (let i = 0; i < 30; i++) { const q = make(g); if (JSON.stringify(q) !== last || i === 29) return q; } };
    // a week of words only still keeps notation going: its warm-up gets a little revision written on the stave
    const keep = (out, g) => { if (!out.some(s => s.gens.some(x => is(x[0])))) out[0] = Object.assign({}, out[0], { gens: blend(out[0].gens, [].concat.apply([], g.map(derive))) }); return out; };
    const s0 = NT.stages; NT.stages = u => keep(s0(u).map(s => Object.assign({}, s, { gens: mix(s.gens) })), u.y === 1 && u.n < 25 ? [['note', { c: ['t'], lo: 0, hi: 8 }]] : [['note', { c: ['t', 'b', 'a'], lo: -2, hi: 10, acc: [1, -1] }], ['key', { c: ['t', 'b'], lo: -4, hi: 4, m: ['maj'] }]]);
    if (typeof GT !== 'undefined') { const g0 = GT.build; GT.build = q => (q && is(q.k) ? build(q) : g0(q)); const t0 = GT.stages; GT.stages = (n, h) => keep(t0(n, h).map(s => Object.assign({}, s, { gens: mix(s.gens) })), [['note', { c: ['t', 'b', 'a'], lo: -3, hi: 11, acc: [1, -1] }], ['key', { c: ['t', 'b', 'a'], lo: -6, hi: 6, m: ['maj', 'min'] }], ['cinv', { c: ['t', 'b'], lo: -4, hi: 4, m: ['maj', 'min'], g: [0, 3, 4], inv: 2 }]]);
      kinds.forEach(k => { if (GT.kinds.indexOf(k) < 0) GT.kinds.push(k); }); } }
  install();
  return { kinds: kinds, is: is, make: make, build: build, ok: ok, marks: marks, say: sayAns, derive: derive, mix: mix, noteRow: noteRow, install: install, parse: parse, RV: RV, RN: RN_ };
})();
if (typeof module !== 'undefined') module.exports = WI;
