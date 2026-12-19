/* ================= GCSE Theory (Years 10 and 11): the course and its questions =================
   Grade 5 theory (ABRSM syllabus from 2020) in the parts the Pearson Edexcel GCSE (1MU0) uses, with the GCSE music vocabulary
   (specification Appendix 3). Built on the Note Names engine (NT, notes-course.js), which must be loaded first.
   The same file runs on the server (GtEngine.gs, after a copy of notes-course.js): the server makes every question and marks it,
   so the right answer never reaches the pupil's browser before they answer.
   GT.stages(n, hol)   the stages of course unit n          GT.make(g)   a new question from a stage's generator
   GT.build(q)         ask, want, options, drawing, sound    GT.unit(week, cohort)   which unit a week plays */
const GT = (function () {
  const L = 'CDEFGAB', mod = (a, n) => ((a % n) + n) % n, rnd = a => a[Math.floor(Math.random() * a.length)], ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const nm = NT.nm, midi = NT.midi, ks = NT.ks, BASE = NT.BASE, CN = NT.CN;
  const uniq = a => a.filter((x, i) => a.indexOf(x) === i);
  const tries = fn => { for (let i = 0; i < 400; i++) { const r = fn(); if (r) return r; } throw new Error('no question'); };
  const tonic = (f, m) => { const l = mod(4 * f + (m === 'min' ? 5 : 0), 7); return { d: 28 + l, a: ks(l, f) }; };
  const keyN = (f, m) => nm(tonic(f, m)) + (m === 'min' ? ' minor' : ' major');
  // a note of the key: k steps above the tonic t (any octave); in a minor key the 7th is raised when r is set (harmonic minor)
  const kn = (t, k, f, m, r) => { const d = t.d + k; let a = ks(mod(d, 7), f); if (m === 'min' && r && mod(k, 7) === 6) a++; return { d: d, a: a }; };
  const at = (n, lo, hi, c) => { const x = { d: n.d, a: n.a }; while (x.d - BASE[c] < lo) x.d += 7; while (x.d - BASE[c] > hi) x.d -= 7; return x; };
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const ORD = ['Tonic (1st)', 'Supertonic (2nd)', 'Mediant (3rd)', 'Subdominant (4th)', 'Dominant (5th)', 'Submediant (6th)', 'Leading note (7th)'];
  const RN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'], POS = 'abcd', POSN = ['root position', 'first inversion', 'second inversion', 'third inversion'];
  const ISEM = [0, 2, 4, 5, 7, 9, 11, 12], IP = [0, 3, 4, 7];
  const iq = (n, s) => { const x = s - ISEM[n], p = IP.indexOf(n) >= 0; return x === 0 ? (p ? 'Perfect' : 'Major') : x === 1 ? 'Augmented' : x === -1 ? (p ? 'Diminished' : 'Minor') : x === -2 && !p ? 'Diminished' : ''; };
  const ORDN = n => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
  const odd = ns => ns.some(n => (n.a === 1 && (mod(n.d, 7) === 2 || mod(n.d, 7) === 6)) || (n.a === -1 && (mod(n.d, 7) === 0 || mod(n.d, 7) === 3)));
  const qual = ns => { const s = ns.slice(1).map(n => mod(midi(n) - midi(ns[0]), 12)).join(','); return { '4,7': ' major', '3,7': ' minor', '3,6': ' diminished', '4,8': ' augmented', '4,7,10': ' dominant seventh' }[s] || ''; };

  /* ---------- the GCSE music vocabulary (Appendix 3 of the 1MU0 specification) and the Grade 5 Italian terms: [word, meaning] ---------- */
  const W = {
    it1: [['Grave', 'Very slow and solemn'], ['Lento', 'Slow'], ['Larghetto', 'Rather slow'], ['Andantino', 'A little faster than andante'], ['Allegretto', 'Fairly quick'], ['Prestissimo', 'As fast as possible'],
      ['Allargando', 'Broadening out'], ['Ritenuto', 'Held back at once'], ['Stringendo', 'Pressing on faster'], ['Rallentando', 'Gradually slowing down'], ['Rubato', 'With some freedom of time'], ['Alla breve', 'Two minim beats in a bar']],
    it2: [['Maestoso', 'Majestic'], ['Cantabile', 'In a singing style'], ['Dolce', 'Sweetly'], ['Espressivo', 'With expression'], ['Giocoso', 'Playful and merry'], ['Grazioso', 'Gracefully'], ['Agitato', 'Agitated'],
      ['Leggiero', 'Lightly'], ['Pesante', 'Heavily'], ['Marcato', 'Each note stressed'], ['Tranquillo', 'Calmly'], ['Mesto', 'Sad'], ['Misterioso', 'Mysteriously'], ['Con brio', 'With vigour'], ['Risoluto', 'Boldly']],
    it3: [['Morendo', 'Dying away'], ['Smorzando', 'Dying away in tone and speed'], ['Sotto voce', 'In an undertone'], ['Largamente', 'Broadly'], ['Sostenuto', 'Sustained'], ['Subito', 'Suddenly'], ['Simile', 'Carry on in the same way'],
      ['Poco a poco', 'Little by little'], ['Attacca', 'Go straight on to the next section'], ['Dal segno', 'Repeat from the sign'], ['Da capo', 'Repeat from the beginning'], ['Senza', 'Without'], ['Sempre', 'Always'], ['Meno', 'Less'], ['Quasi', 'As if']],
    pit: [['Arpeggio (broken chord)', 'The notes of a chord played one after another'], ['Conjunct (stepwise)', 'Moving by step to the next note'], ['Leap', 'A jump to a note more than a step away'],
      ['Drone', 'A long note or notes held under the music'], ['Fanfare', 'A short, loud flourish, often for brass, built on the notes of a chord'], ['Ground bass', 'A bass line repeated again and again while the music above changes'],
      ['Monotone', 'A tune that stays on one repeated note'], ['Ornamentation', 'Decorating a melody with extra notes such as trills and turns'], ['Riff', 'A short, catchy pattern repeated in popular music'],
      ['Sequence', 'A phrase repeated straight away at a higher or lower pitch'], ['Theme', 'The main musical idea of a piece'], ['Chord sequence', 'A series of chords, often repeated'], ['Melisma', 'Several notes sung to one syllable']],
    ton: [['Atonal', 'Not in any key'], ['Chromatic', 'Using notes from outside the key'], ['Diatonic', 'Using only the notes of the key'], ['Modal', 'Based on a mode rather than a major or minor scale'],
      ['Pentatonic', 'Based on a scale of five notes'], ['Modulation', 'Moving from one key to another'], ['Relative minor', 'The minor key that shares a major key’s key signature'], ['Dominant key', 'The key a 5th above the tonic'],
      ['Tonality', 'Whether music is major, minor, modal or in no key at all'], ['Tonic', 'The home note of the key']],
    str: [['Binary form', 'Two sections, A and B, often both repeated'], ['Ternary form', 'Three sections, A B A: the opening returns at the end'], ['Rondo form', 'A main section that keeps returning between contrasting ones: A B A C A'],
      ['Strophic', 'The same music for every verse'], ['Sonata form', 'Exposition, development and recapitulation'], ['Introduction', 'The opening section, before the main material'], ['Coda', 'The closing section that rounds a piece off'],
      ['Phrase', 'A musical sentence'], ['Verse-chorus form', 'Verses with different words, and a chorus that repeats']],
    tex: [['Monophony', 'One melody line on its own'], ['Homophony', 'A melody with chords underneath'], ['Polyphony', 'Several independent melodies at once'], ['Heterophony', 'Two or more versions of the same melody at once'],
      ['Imitation', 'One part copies another a little later'], ['Two-part texture', 'Two independent lines at once'], ['Basso continuo', 'A bass line with chords filled in, played by harpsichord or organ with a bass instrument'],
      ['Unison', 'Everyone on the same notes'], ['Accompaniment', 'The parts that support the melody']],
    son: [['Pizzicato', 'Plucking a string instead of bowing it'], ['Arco', 'Played with the bow'], ['Double stopping', 'Playing two strings at once on a string instrument'], ['Tremolo', 'Very fast repeated notes, or a fast shake between two notes'],
      ['Glissando', 'A slide from one pitch to another'], ['Harmonics', 'High, pure notes made by touching a string lightly'], ['Hammer-on', 'A guitar note sounded by bringing a finger down hard on the string'],
      ['Pull-off', 'A guitar note sounded by pulling a finger off the string'], ['Tablature', 'Guitar notation that shows strings and frets instead of notes'], ['Tessitura', 'The range where most of a part lies'],
      ['Range', 'The distance from the lowest to the highest note'], ['Word painting', 'Music that copies the meaning of the words'], ['Improvisation', 'Making music up as it is performed'], ['Timbre', 'The particular sound quality of an instrument or voice']],
    rhy: [['Syncopation', 'Accents off the beat'], ['Swung rhythm', 'Pairs of quavers played long then short'], ['Dotted rhythm', 'A long dotted note followed by a short one'], ['Triplet', 'Three notes in the time of two'],
      ['Metre', 'How beats are grouped in bars: duple, triple or quadruple'], ['Anacrusis', 'An upbeat before the first full bar'], ['Hemiola', 'Two bars of triple time that feel like three bars of duple'],
      ['Ostinato', 'A short pattern repeated again and again'], ['Pedal (point)', 'A note held or repeated in the bass while the chords change above it'], ['Accent', 'A note played with extra force']],
    gen: [['Baroque', 'About 1600 to 1750: continuo, ornaments, terraced dynamics'], ['Classical', 'About 1750 to 1820: balanced phrases, clear melody and accompaniment'], ['Concerto', 'A piece for a soloist and orchestra'],
      ['Concerto grosso', 'A Baroque piece for a small group of soloists and a larger string group'], ['Cantata', 'A piece in several movements for voices and instruments'], ['Sonata', 'A piece in several movements for one or two instruments'],
      ['Suite', 'A set of dances'], ['Gigue', 'A lively Baroque dance in compound time'], ['Fusion', 'A style that mixes two or more traditions'], ['Oral tradition', 'Music passed on by ear, not written down'],
      ['Musical theatre', 'A stage show that tells a story through songs, speech and dance'], ['Samba', 'A Brazilian style with layered percussion and syncopated rhythms'], ['Prelude', 'A short piece that introduces a larger one']],
    tech: [['Multi-track recording', 'Recording each part on its own track, then mixing them together'], ['Overdubbing', 'Recording a new part over one already recorded'], ['Pitch shift', 'An effect that raises or lowers the pitch of a sound'],
      ['Flanger', 'A swirling, sweeping effect made by mixing a sound with a delayed copy'], ['Chorus effect', 'An effect that makes one sound like several'], ['Reverb', 'An effect that adds the echo of a room'],
      ['Distortion', 'An effect that makes a sound gritty and fuzzy'], ['Sample', 'A short recording reused in a new piece'], ['Sequencer', 'Software that records and plays back parts as data']],
    ins: [['Violin', 'The highest string instrument: treble clef'], ['Viola', 'A string instrument that reads the alto clef'], ['Cello', 'A string instrument held between the knees: mostly bass clef'],
      ['Double bass', 'The lowest string instrument: it sounds an octave lower than written'], ['Flute', 'A woodwind instrument with no reed: the player blows across a hole'], ['Oboe', 'A woodwind instrument with a double reed: treble clef'],
      ['Clarinet', 'A woodwind instrument with a single reed, usually in B♭ or A'], ['Bassoon', 'A low woodwind instrument with a double reed: bass clef'], ['Horn', 'A brass instrument in F: it sounds a perfect 5th lower than written'],
      ['Trumpet', 'The highest brass instrument, usually in B♭'], ['Trombone', 'A brass instrument with a slide: bass clef'], ['Tuba', 'The lowest brass instrument'], ['Timpani', 'Large drums that can be tuned to notes'], ['Harp', 'A string instrument whose strings are plucked']],
    voi: [['Soprano', 'The highest female voice'], ['Mezzo-soprano', 'A female voice between soprano and alto'], ['Alto', 'The lowest female voice'], ['Tenor', 'The highest male voice'], ['Baritone', 'A male voice between tenor and bass'], ['Bass', 'The lowest male voice']],
    orn: [['Trill', 'Rapid alternation of the note and the note above'], ['Upper mordent', 'The note, the note above, then the note again, very quickly'], ['Lower mordent', 'The note, the note below, then the note again, very quickly'],
      ['Turn', 'The note above, the note, the note below, then the note'], ['Acciaccatura', 'A crushed note, played as quickly as possible before the main note'], ['Appoggiatura', 'A leaning note that takes up part of the main note’s time']]
  };
  const SAME = [['Conjunct (stepwise)', 'Sequence'], ['Drone', 'Pedal (point)'], ['Ground bass', 'Ostinato'], ['Riff', 'Ostinato'], ['Unison', 'Monophony'], ['Imitation', 'Polyphony'], ['Arco', 'Tremolo'],
    ['Pitch shift', 'Glissando'], ['Chorus effect', 'Flanger'], ['Ritenuto', 'Rallentando'], ['Morendo', 'Smorzando'], ['Largamente', 'Allargando'], ['Grave', 'Lento'], ['Lento', 'Larghetto'], ['Trill', 'Tremolo'], ['Upper mordent', 'Trill']];
  const near = (a, b) => SAME.some(p => p.indexOf(a) >= 0 && p.indexOf(b) >= 0);

  /* ---------- chord progressions (major keys use quality numerals: I ii iii IV V vi; c = second inversion) ---------- */
  const PROG = { maj: [['I', 'IV', 'V', 'I'], ['I', 'V', 'vi', 'IV'], ['I', 'vi', 'IV', 'V'], ['vi', 'IV', 'I', 'V'], ['ii', 'V', 'I'], ['I', 'IV', 'Ic', 'V', 'I'], ['vi', 'ii', 'V', 'I'], ['I', 'ii', 'V', 'I'], ['I', 'IV', 'I', 'V']],
    min: [['i', 'iv', 'V', 'i'], ['i', 'VI', 'iv', 'V'], ['i', 'iv', 'ic', 'V', 'i'], ['i', 'ii°', 'V', 'i'], ['VI', 'iv', 'i', 'V'], ['iv', 'V', 'i']] };
  const ALT = { maj: { I: ['vi', 'IV'], ii: ['IV', 'vi'], iii: ['vi'], IV: ['ii', 'vi'], V: ['IV', 'vi'], vi: ['IV', 'ii'], Ic: ['I', 'IV'] }, min: { i: ['iv', 'VI'], 'ii°': ['iv', 'VI'], iv: ['VI', 'i'], V: ['iv', 'VI'], VI: ['iv', 'i'], ic: ['i', 'iv'] } };
  const DEG = s => ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii'].indexOf(s.replace(/[°c]/g, '').toLowerCase());
  const CAD = [['V', 'I', 'perfect'], ['IV', 'I', 'plagal'], ['I', 'V', 'imperfect'], ['II', 'V', 'imperfect'], ['IV', 'V', 'imperfect']];
  const tones = g => [g, g + 2, g + 4].map(x => mod(x, 7));
  const cadFits = (a, b) => CAD.filter(p => tones(RN.indexOf(p[0])).indexOf(a) >= 0 && tones(RN.indexOf(p[1])).indexOf(b) >= 0);
  const cadLab = p => p[0] + ' – ' + p[1] + ' (' + p[2] + ')';

  // transposing instruments: [name, letters lower, semitones lower, interval in words, change of key signature for the written part]
  const TI = [['clarinet in B♭', 1, 2, 'major 2nd', 2], ['trumpet in B♭', 1, 2, 'major 2nd', 2], ['clarinet in A', 2, 3, 'minor 3rd', -3], ['horn in F', 4, 7, 'perfect 5th', 1], ['alto saxophone in E♭', 5, 9, 'major 6th', 3]];

  // melodies that make a key clear: steps above the tonic; minor ones use the raised 7th (step -1 or 6)
  const MEL = { maj: [[0, 2, 4, 2, 1, 0], [4, 3, 2, 1, 0], [0, 1, 2, 3, 4, 2, 0], [4, 5, 4, 3, 2, 1, 0], [0, 4, 3, 2, 1, -1, 0]], min: [[0, 1, 2, 1, 0, -1, 0], [4, 3, 2, 1, 0, -1, 0], [0, 2, 4, 3, 1, -1, 0], [2, 1, 0, -1, 0, 4, 0]] };

  /* ---------- making a question: the facts only ---------- */
  const GEN = {
    cinv: p => tries(() => { const f = ri(p.lo, p.hi), m = rnd(p.m), g = rnd(p.g), s = p.sev && g === 4 && Math.random() < 0.5 ? 1 : 0, i = ri(0, Math.min(p.inv == null ? 2 : p.inv, s ? 3 : 2)); return { c: rnd(p.c), f: f, m: m, g: g, i: i, s: s }; }),
    prog: p => { const m = rnd(p.m), L_ = PROG[m].map((x, i) => i).filter(i => !p.x || p.x[m].indexOf(i) >= 0); return { f: ri(p.lo, p.hi), m: m, x: rnd(L_) }; },
    cadfit: p => tries(() => { const f = rnd(p.f), x = ri(0, CAD.length - 1), a = rnd(tones(RN.indexOf(CAD[x][0]))), b = rnd(tones(RN.indexOf(CAD[x][1]))); return cadFits(a, b).length === 1 && a !== 6 ? { f: f, a: a, b: b } : null; }),
    cint: p => tries(() => { const c = rnd(p.c), x = ri(-2, 2), k = rnd(p.n), a = rnd(p.acc || [0]), b = rnd(p.acc || [0]), n1 = { d: BASE[c] + x, a: a }, n2 = { d: n1.d + k, a: b }, w = iq(k - 7, midi(n2) - midi(n1) - 12); return w && !odd([n1, n2]) && x + k <= 13 ? { c: c, p: x, a: a, n: k, a2: b } : null; }),
    tr: p => tries(() => { const x = rnd(p.x), w = rnd(p.w || ['ws']), n = { d: BASE.t + ri(0, 8), a: rnd([0, 0, 0, 1, -1]) }, o = { d: n.d + (w === 'ws' ? -TI[x][1] : TI[x][1]), a: 0 }; o.a = midi(n) + (w === 'ws' ? -TI[x][2] : TI[x][2]) - midi(o); return Math.abs(o.a) <= 1 && !odd([n, o]) ? { x: x, p: n.d - BASE.t, a: n.a, w: w } : null; }),
    trk: p => tries(() => { const x = rnd(p.x), f = ri(p.lo, p.hi), m = rnd(p.m); return Math.abs(f + TI[x][4]) <= 6 ? { x: x, f: f, m: m } : null; }),
    deg2: p => ({ c: rnd(p.c), f: ri(p.lo, p.hi), m: rnd(p.m), g: ri(0, 6), w: rnd(p.w || ['name']) }),
    okey: p => { const m = rnd(p.m); return { c: rnd(p.c), f: ri(p.lo, p.hi), m: m, x: ri(0, MEL[m].length - 1) }; },
    gterm: p => { const g = rnd(p.g); return { g: g, i: ri(0, W[g].length - 1), m: rnd(['t', 'd']) }; }
  };

  /* ---------- working a question out ---------- */
  const st1 = (c, items, f) => ({ staves: [{ c: c, f: f || 0, items: items }] });
  const chordNotes = (q) => { const t = tonic(q.f, q.m), deg = [0, 2, 4].concat(q.s ? [6] : []).map(k => q.g + k); return deg.map(k => kn(t, k, q.f, q.m, q.g === 4 || q.g === 6)); };
  const B = {
    cinv: q => { const K = keyN(q.f, q.m), root = chordNotes(q), bassN = root[q.i], name = RN[q.g] + (q.s ? '7' : '') + POS[q.i], all = root.map(nm).join(' ');
      let draw, play;
      if (q.c === 'g') { const b = at(bassN, -1, 6, 'b'), up = root.map(n => at(n, 0, 6, 't')).sort((x, y) => x.d - y.d); draw = { grand: 1, staves: [{ c: 't', f: q.f, items: [{ n: up }] }, { c: 'b', f: q.f, items: [{ n: [b] }] }] }; play = [[b].concat(up)]; }
      else { const ns = root.slice(q.i).concat(root.slice(0, q.i).map(n => ({ d: n.d + 7, a: n.a }))), lo = at(ns[0], -1, 3, q.c), sh = lo.d - ns[0].d; const v = ns.map(n => ({ d: n.d + sh, a: n.a })); draw = st1(q.c, [{ n: v }], q.f); play = [v]; }
      const wrong = uniq([0, 1, 2].concat(q.s ? [3] : []).filter(i => i !== q.i).map(i => RN[q.g] + (q.s ? '7' : '') + POS[i]).concat([0, 1, 3, 4].filter(g => g !== q.g).map(g => RN[g] + POS[Math.min(q.i, 2)])));
      return { task: 'Chords and inversions', ask: 'The key is ' + K + '. Which chord is this?', want: name, wrong: wrong, draw: draw, play: play, secs: 30,
        why: 'Chord ' + RN[q.g] + (q.s ? '7' : '') + ' in ' + K + ' is ' + all + '. ' + nm(bassN) + ', the ' + ['root', '3rd', '5th', '7th'][q.i] + ', is in the bass: ' + POSN[q.i] + ', so ' + name + '.', desc: K }; },
    prog: q => { const P = PROG[q.m][q.x], K = keyN(q.f, q.m), t = tonic(q.f, q.m); let T0 = t.d; while (T0 - BASE.b > 4) T0 -= 7; while (T0 - BASE.b < -2) T0 += 7; const tt = { d: T0, a: t.a };
      let prev = null; const chs = P.map(s => { const g = DEG(s), inv = /c$/.test(s) ? 2 : 0, ns = [0, 2, 4].map(k => kn(tt, g + k, q.f, q.m, g === 4 || g === 6)); let b = ns[inv]; b = at(b, -1, 6, 'b');
        const cands = []; [0, 1, 2].forEach(r => { for (let o = -1; o <= 2; o++) { const v = ns.slice(r).concat(ns.slice(0, r).map(n => ({ d: n.d + 7, a: n.a }))).map(n => ({ d: n.d + 7 * o, a: n.a })); if (v[0].d - BASE.t >= -1 && v[2].d - BASE.t <= 9) cands.push(v); } });
        const sc = v => prev ? v.reduce((a, n, i) => a + Math.abs(n.d - prev[i].d), 0) : Math.abs(v[0].d - (BASE.t + 3)); cands.sort((x, y) => sc(x) - sc(y)); prev = cands[0]; return { b: b, up: cands[0], ns: ns }; });
      const want = P.join(' – '), A = ALT[q.m], wr = [];
      P.forEach((s, j) => (A[s] || []).forEach(x => { const v = P.slice(); v[j] = x; if (!v.some((y, k) => k && y === v[k - 1])) wr.push(v.join(' – ')); }));
      return { task: 'Chord progressions', ask: 'The key is ' + K + '. Which chord progression is this?', want: want, wrong: uniq(wr).filter(x => x !== want), long: 1, secs: 34,
        draw: { grand: 1, staves: [{ c: 't', f: q.f, items: chs.map(c => ({ n: c.up })) }, { c: 'b', f: q.f, items: chs.map(c => ({ n: [c.b] })) }] }, play: chs.map(c => [c.b].concat(c.up)),
        why: 'In ' + K + ': ' + chs.map((c, j) => nm(c.ns[0]) + qual(c.ns) + (/c$/.test(P[j]) ? ' with its 5th in the bass' : '')).join(', then ') + '. That is ' + want + '.', desc: K + ', ' + want }; },
    cadfit: q => { const t = tonic(q.f, 'maj'), K = keyN(q.f, 'maj'), n1 = at(kn(t, q.a, q.f, 'maj'), 1, 7, 't'), n2a = kn(t, q.b, q.f, 'maj'); let n2 = at(n2a, -1, 9, 't'); [-7, 7].forEach(o => { if (Math.abs(n2.d + o - n1.d) < Math.abs(n2.d - n1.d) && n2.d + o - BASE.t >= -1 && n2.d + o - BASE.t <= 9) n2 = { d: n2.d + o, a: n2.a }; });
      const fit = cadFits(q.a, q.b), w = fit.length === 1 ? cadLab(fit[0]) : '', sp = g => tones(g).map(k => nm(kn(t, k, q.f, 'maj'))).join(' ');
      return { task: 'Chords at a cadence', ask: 'The key is ' + K + '. A phrase ends on these two melody notes. Which chords fit the cadence?', want: w, wrong: CAD.map(cadLab).filter(x => x !== w), long: 1, secs: 34,
        draw: st1('t', [{ n: [n1], min: 1 }, { n: [n2], min: 1 }], q.f), play: [[n1], [n2]],
        why: fit.length === 1 ? nm(n1) + ' is in chord ' + fit[0][0] + ' (' + sp(RN.indexOf(fit[0][0])) + ') and ' + nm(n2) + ' is in chord ' + fit[0][1] + ' (' + sp(RN.indexOf(fit[0][1])) + '). No other cadence fits both notes, so it is ' + w + '.' : '', desc: K }; },
    cint: q => { const n1 = { d: BASE[q.c] + q.p, a: q.a }, n2 = { d: n1.d + q.n, a: q.a2 }, s = midi(n2) - midi(n1), w = iq(q.n - 7, s - 12), num = q.n + 1, f = (k, x) => k + ' ' + ORDN(x),
        sm = ['', '2nd', '3rd', '4th', '5th', '6th', '7th', 'octave'][q.n - 7], P = IP.indexOf(q.n - 7) >= 0;
      return { task: 'Compound intervals', ask: 'Name this interval: quality and number', want: f(w, num), wrong: (P ? ['Perfect', 'Augmented', 'Diminished'] : ['Major', 'Minor', 'Augmented', 'Diminished']).filter(k => k !== w).map(k => f(k, num)).concat([num - 1, num + 1].filter(x => x > 8 && x < 16).map(x => f(IP.indexOf(x - 8) >= 0 ? 'Perfect' : 'Major', x))),
        draw: st1(q.c, [{ n: [n1] }, { n: [n2] }]), play: [[n1], [n2], [n1, n2]], secs: 28,
        why: nm(n1) + ' up to ' + nm(n2) + ' is ' + num + ' letter names: a ' + ORDN(num) + ', which is a compound ' + sm + '. Take away the octave and it is a ' + (w + ' ' + sm).toLowerCase() + ', so a ' + f(w, num).toLowerCase() + '.' }; },
    tr: q => { const I = TI[q.x], n = { d: BASE.t + q.p, a: q.a }, ws = q.w === 'ws', o = { d: n.d + (ws ? -I[1] : I[1]), a: 0 }; o.a = midi(n) + (ws ? -I[2] : I[2]) - midi(o); const w = nm(o);
      return { task: 'Transposing instruments', ask: ws ? 'This is a written note for the ' + I[0] + '. Which note sounds (concert pitch)?' : 'This note is at concert pitch. Which note is written for the ' + I[0] + '?', want: w,
        wrong: uniq([nm({ d: n.d + (ws ? I[1] : -I[1]), a: 0 }), nm(n), nm({ d: o.d + 1, a: 0 }), nm({ d: o.d - 1, a: 0 }), nm({ d: o.d, a: o.a ? 0 : 1 }), nm({ d: o.d, a: o.a === -1 ? 0 : -1 })]).filter(x => x !== w),
        draw: st1('t', [{ n: [n] }]), play: [[ws ? o : n]], secs: 26,
        why: 'The ' + I[0] + ' sounds a ' + I[3] + ' lower than written, so ' + (ws ? 'move down a ' + I[3] + ': ' + nm(n) + ' sounds as ' + w : 'write it a ' + I[3] + ' higher: ' + nm(n) + ' is written as ' + w) + '.', desc: I[0] }; },
    trk: q => { const I = TI[q.x], c = keyN(q.f, q.m), w = keyN(q.f + I[4], q.m);
      return { task: 'Transposing instruments', ask: 'A piece is in ' + c + ' at concert pitch. In which key is the part for the ' + I[0] + ' written?', want: w,
        wrong: uniq([keyN(q.f - I[4], q.m), c, keyN(q.f + I[4] + 1, q.m), keyN(q.f + I[4] - 1, q.m), keyN(q.f + I[4], q.m === 'maj' ? 'min' : 'maj')]).filter(x => x !== w && !/undefined/.test(x)), secs: 24,
        why: 'The ' + I[0] + ' sounds a ' + I[3] + ' lower, so its part is written a ' + I[3] + ' higher: ' + c + ' becomes ' + w + '.', desc: I[0] }; },
    deg2: q => { const t = tonic(q.f, q.m), K = keyN(q.f, q.m), n = at(kn(t, q.g, q.f, q.m, true), -1, 8, q.c);
      if (q.w === 'note') { const others = [0, 1, 2, 3, 4, 5, 6].filter(g => g !== q.g).map(g => nm(kn(t, g, q.f, q.m, true))).concat([nm({ d: n.d, a: n.a + 1 }), nm({ d: n.d, a: n.a - 1 })]);
        return { task: 'Technical names', ask: 'In ' + K + ', which note is the ' + ORD[q.g].replace(/ \(.*/, '').toLowerCase() + '?', want: nm(n), wrong: uniq(others.filter(x => !/undefined/.test(x))), secs: 18,
          why: 'Count up ' + K + ' from ' + nm(t) + (q.m === 'min' ? ', with the raised 7th' : '') + ': the ' + ORD[q.g].toLowerCase() + ' is ' + nm(n) + '.', desc: K }; }
      return { task: 'Technical names', ask: 'The key is ' + K + '. What is the technical name of this note?', want: ORD[q.g], wrong: ORD.filter((x, i) => i !== q.g), draw: st1(q.c, [{ n: [n] }], q.f), play: [[at(t, -1, 8, q.c)], [n]], secs: 18,
        why: 'Count up from ' + nm(t) + ': ' + nm(n) + ' is the ' + ORD[q.g].toLowerCase() + ' of ' + K + '.', desc: K }; },
    okey: q => { const t = at(tonic(q.f, q.m), -1, 3, q.c), ns = MEL[q.m][q.x].map(k => kn(t, k, q.f, q.m, true)), w = keyN(q.f, q.m), rel = keyN(q.f, q.m === 'maj' ? 'min' : 'maj'), lt = kn(tonic(q.f, 'min'), 6, q.f, 'min', true);
      return { task: 'Finding the key', ask: 'Which key is this melody in?', want: w, wrong: uniq([rel, keyN(q.f + 1, q.m), keyN(q.f - 1, q.m), keyN(q.f + 1, q.m === 'maj' ? 'min' : 'maj')]).filter(x => x !== w), draw: st1(q.c, ns.map(n => ({ n: [n] })), q.f), play: ns.map(n => [n]), secs: 28,
        why: 'The key signature fits ' + keyN(q.f, 'maj') + ' or ' + keyN(q.f, 'min') + '. ' + (q.m === 'min' ? nm(lt) + ' is the raised leading note of ' + w + ', and the melody ends on ' + nm(ns[ns.length - 1]) + ', so it is ' + w + '.' : 'There is no ' + nm(lt) + ' (the leading note of ' + rel + '), and the melody ends on ' + nm(ns[ns.length - 1]) + ', so it is ' + w + '.'), desc: CN[q.c] }; },
    gterm: q => { const g = W[q.g], e = g[q.i], k = q.m === 't' ? 1 : 0;
      return { task: 'Musical vocabulary', ask: k ? 'What does this mean?' : 'Which word means this?', big: e[1 - k], want: e[k], wrong: g.filter((x, i) => i !== q.i && !near(x[0], e[0])).map(x => x[k]), secs: 20,
        why: e[0] + ': ' + e[1][0].toLowerCase() + e[1].slice(1) + '.', desc: e[0] }; }
  };
  const mine = k => !!B[k];
  function build(q) { if (!mine(q.k)) return NT.build(q); const b = B[q.k](q); if (!b.want || /undefined|NaN/.test(b.want)) throw new Error('bad question');
    b.wrong = uniq((b.wrong || []).filter(x => x && x !== b.want && !/undefined|NaN/.test(x))); if (!b.desc) b.desc = '';
    const d = b.draw; if (d && d.staves) b.desc = (b.desc ? b.desc + ': ' : '') + d.staves.map(s => s.items.map(i => i.n.map(n => nm(n) + Math.floor(n.d / 7)).join('+')).join(' ')).filter(Boolean).join(' | ');
    if (!b.draw && q.k !== 'gterm') b.draw = { staves: [{ c: ['t', 'b', 'a'].indexOf(q.c) >= 0 ? q.c : 't', f: 0, items: [] }] };   // a clef wherever the question is about notes, keys or chords (19 Dec 2026)
    return b; }
  function make(g, last) { for (let i = 0; i < 30; i++) { const q = mine(g[0]) ? Object.assign({ k: g[0] }, GEN[g[0]](g[1])) : NT.make(g); if (JSON.stringify(q) !== last || i === 29) return q; } }

  /* ---------- the course: 54 units, one a week from January of Year 10 to study leave in Year 11 ----------
     Each unit: [title, [two short lines], three stages [name, generator…]]. A review unit is [title, lines, { rev: [[units], [units], [units]] }].
     Stage 1 of every unit is a warm-up from earlier weeks and the last stage mixes the new work with the old. */
  const T = ['t'], Bc = ['b'], A = ['a'], TB = ['t', 'b'], TBA = ['t', 'b', 'a'], W6 = [-1, 0, 1], W2 = [-2, -1, 0, 1, 2], MM = ['maj', 'min'], MJ = ['maj'], MN = ['min'], I5 = [0, 1, 3, 4];
  const n = (c, lo, hi, acc) => ['note', { c: c.split(''), lo: lo, hi: hi, acc: acc }], v = (...g) => ['gterm', { g: g }], t_ = (...g) => ['term', { g: g }];
  const key = (c, lo, hi, ...m) => ['key', { c: c, lo: lo, hi: hi, m: m }], cnt = (lo, hi, ...m) => ['count', { lo: lo, hi: hi, m: m }], cd = (tt, lo, hi, m, wy) => ['cad', { t: tt, lo: lo, hi: hi, m: m, w: wy }];
  const ch = (c, tt, m, x) => ['chord', Object.assign({ c: c, t: tt, m: m }, x || {})], it = (c, nn, m, x) => ['int', Object.assign({ c: c, n: nn, m: m }, x || {})], sca = (c, tt, x) => ['scale', Object.assign({ c: c, t: tt }, x || {})];
  const rom = (c, lo, hi, m, g) => ['roman', { c: c, lo: lo, hi: hi, m: m, g: g }], ci = (c, lo, hi, m, x) => ['cinv', Object.assign({ c: c, lo: lo, hi: hi, m: m, g: I5 }, x || {})];
  const pg = (lo, hi, m, x) => ['prog', { lo: lo, hi: hi, m: m, x: x }], tr = (x, w) => ['tr', { x: x, w: w }], trk = (x, lo, hi, m) => ['trk', { x: x, lo: lo, hi: hi, m: m }];
  const dg = (c, lo, hi, m, w) => ['deg2', { c: c, lo: lo, hi: hi, m: m, w: w }], ok = (c, lo, hi, m) => ['okey', { c: c, lo: lo, hi: hi, m: m }];
  const REV = (title, a, b, c) => [title, ['No new topics this week.', 'Show how much you have kept.'], { rev: [a, b, c] }];
  const PP = ['perfect', 'plagal'], II = ['imperfect', 'interrupted'], ALL = PP.concat(II), G5K = [-1, 0, 1, 2];
  const U = [
    /* Year 10, spring 1 */
    ['Three clefs', ['Treble points at G, bass at F and alto at middle C.', 'Check the clef before you name any note.'], ['Treble and bass', n('tb', 0, 8)], ['The alto clef', n('a', 0, 8), ['clef', { c: TBA }]], ['All three clefs', n('tba', 0, 8)]],
    ['Ledger lines and middle C', ['Middle C: one ledger line below treble, one above bass, the middle line of alto.', 'Count on line, space, line from the edge of the stave.'], ['Treble and bass', n('tb', -5, 13)], ['Alto', n('a', -4, 12)], ['Same pitch?', ['match', { cs: [['t', 'a'], ['a', 'b'], ['t', 'b']] }]]],
    ['Accidentals and enharmonics', ['♯ ♭ ♮ move a note by a semitone. Double sharps and flats move it by two.', 'Enharmonic notes sound the same with different names: F♯ and G♭.'], ['Sharps and flats', n('tba', -2, 10, [1, -1])], ['Doubles', ['sign', { s: [2, -2, 1, -1, 0] }], n('tb', 0, 8, [2, -2])], ['Enharmonic equivalents', ['same', { c: TB }], ['same', { c: T, dbl: 1 }]]],
    ['Note values, dots and triplets', ['A dot adds half the value again.', 'A triplet fits three notes into the time of two.'], ['Notes and rests', ['val', { v: [1, 2, 4, 8, 16], rest: 1, dot: 1 }]], ['Adding up', ['sum', { lv: 3 }]], ['Which time signature?', ['fits', { lv: 3, n: [2, 3, 4] }]]],
    ['Simple, compound and irregular time', ['Simple beats split into two, compound beats into three.', '5/4 and 7/8 are irregular: the beats fall into uneven groups.'], ['Beats in a bar', ['time', { ts: ['2/4', '3/4', '4/4', '2/2', '3/8', '6/8', '9/8', '12/8'], m: ['b'] }]], ['Simple, compound or irregular?', ['time', { ts: ['2/4', '3/4', '4/4', '2/2', '6/8', '9/8', '12/8', '5/4', '7/8'], m: ['t'] }]], ['Fit the bar', ['fits', { comp: 1 }], ['fits', { lv: 3, n: [2, 3, 4, 5] }]]],
    REV('Half-term review 1', [1, 2], [3, 4], [5]),
    /* Year 10, spring 2 */
    ['Major scales and technical names', ['Every major scale goes tone, tone, semitone, tone, tone, tone, semitone.', 'Tonic, supertonic, mediant, subdominant, dominant, submediant, leading note.'], ['Tone or semitone?', ['step', { c: TB, acc: W6 }]], ['Name the degree', dg(TB, -2, 2, MJ)], ['Find the note', dg(T, -3, 3, MJ, ['note'])]],
    ['Major keys to six sharps and flats', ['Sharps come in the order F C G D A E B, flats in the order B E A D G C F.', 'Last sharp: go up a semitone. Flats: the last flat but one names the key.'], ['Sharp keys', key(TB, 0, 6, 'maj')], ['Flat keys', key(TB, -6, 0, 'maj')], ['In three clefs', key(TBA, -6, 6, 'maj'), cnt(-6, 6, 'maj')]],
    ['Minor scales', ['The relative minor shares the key signature: go down three semitones.', 'Harmonic minor raises the 7th. Melodic minor raises the 6th and 7th going up.'], ['Relative keys', ['rel', { lo: -6, hi: 6 }]], ['The raised 7th', ['lead', { lo: -5, hi: 5 }]], ['Which minor?', sca(TB, ['nat', 'harm', 'mel', 'maj'])]],
    ['Minor keys and finding the key', ['A minor key uses its relative major’s key signature.', 'An accidental that raises the 7th is the clue that the music is minor.'], ['Minor key signatures', key(TBA, -6, 6, 'min')], ['Technical names in minor keys', dg(TB, -4, 4, MN)], ['Which key?', ok(TB, -4, 4, MM)]],
    REV('Half-term review 2', [7, 8], [9, 10], [3, 5]),
    /* Year 10, summer 1 */
    ['Intervals: number and quality', ['Count the letter names, including both notes.', '2nds, 3rds, 6ths and 7ths are major or minor. 4ths, 5ths and octaves are perfect.'], ['Major and minor', it(TB, [1, 2, 5, 6], 'f', { acc: W6, q: ['Major', 'Minor'] })], ['Perfect', it(TB, [3, 4, 7], 'f', { acc: W6, q: ['Perfect'] })], ['All of them', it(TB, [1, 2, 3, 4, 5, 6, 7], 'f', { acc: W6, q: ['Major', 'Minor', 'Perfect'] })]],
    ['Augmented, diminished and the tritone', ['Augmented is a semitone wider than major or perfect.', 'Diminished is a semitone narrower than minor or perfect.'], ['4ths and 5ths', it(TB, [3, 4], 'f', { acc: W6 })], ['Every quality', it(TB, [1, 2, 3, 4, 5, 6], 'f', { acc: W6 })], ['Three clefs, any note', it(TBA, [1, 2, 3, 4, 5, 6, 7], 'f', { acc: W2 })]],
    ['Compound intervals', ['An interval wider than an octave is compound.', 'A 10th is an octave plus a 3rd: a compound 3rd.'], ['9ths and 10ths', ['cint', { c: TB, n: [8, 9] }]], ['Up to the 15th', ['cint', { c: TB, n: [8, 9, 10, 11, 12, 13, 14] }]], ['Simple and compound', ['cint', { c: TB, n: [8, 9, 10, 11, 12], acc: W6 }], it(TB, [1, 2, 3, 4, 5, 6], 'f', { acc: W6 })]],
    ['Intervals by ear', ['Sing the two notes, then count the steps between them.', 'Major 3rds sound bright, minor 3rds darker. Perfect 5ths sound open.'], ['3rds and 5ths', it(T, [2, 4], 'ear', { q: ['Major', 'Minor', 'Perfect'] })], ['Up to the octave', it(T, [1, 2, 3, 4, 5, 7], 'ear', { q: ['Major', 'Minor', 'Perfect'] })], ['See and hear', it(TB, [1, 2, 3, 4, 5, 6, 7], 'f', { acc: W6 })]],
    ['Triads', ['A triad is a root, a 3rd and a 5th.', 'Major, minor, diminished or augmented: count the semitones.'], ['Major and minor', ch(TB, ['maj', 'min'], ['name'])], ['Four types', ch(TBA, ['maj', 'min', 'dim', 'aug'], ['type'])], ['Spell it', ch(T, ['maj', 'min', 'dim', 'aug'], ['spell'])]],
    ['Chord symbols and sevenths', ['C means C major, Cm C minor, C7 a dominant seventh.', 'A dominant seventh is a major triad with a minor 7th on top.'], ['Chord symbols', ch(TB, ['maj', 'min', 'dim', 'aug'], ['sym'])], ['Sevenths', ch(TB, ['dom', 'ma7', 'mi7', 'di7'], ['type'], { lim: 4 })], ['Symbols with sevenths', ch(TB, ['dom', 'ma7', 'mi7', 'su4'], ['sym'], { lim: 3 })]],
    REV('Half-term review 3', [12, 13], [14, 15], [16, 17]),
    /* Year 10, summer 2 */
    ['Roman numerals in major keys', ['Chords are numbered from the note they are built on.', 'I, IV and V are major. ii, iii and vi are minor. vii° is diminished.'], ['I, IV and V', rom(TB, -3, 3, MJ, [0, 3, 4])], ['All seven', rom(TB, -3, 3, MJ, [0, 1, 2, 3, 4, 5, 6])], ['Every major key', rom(TBA, -6, 6, MJ, [0, 1, 3, 4, 5])]],
    ['Roman numerals in minor keys', ['i and iv are minor. V is major, because the 7th is raised.', 'ii° and vii° are diminished. III and VI are major.'], ['i, iv and V', rom(TB, -3, 3, MN, [0, 3, 4])], ['All seven', rom(TB, -3, 3, MN, [0, 1, 2, 3, 4, 5, 6])], ['Major and minor keys', rom(TBA, -5, 5, MM, [0, 1, 3, 4, 5])]],
    ['Inversions: a, b and c', ['a = root position, b = first inversion (3rd in the bass), c = second inversion (5th in the bass).', 'Look at the lowest note only.'], ['Which position?', ch(TB, ['maj', 'min'], ['inv'], { inv: 2 })], ['In C, G, D and F major', ci(['g'], -1, 2, MJ)], ['On one stave', ci(TB, -1, 2, MJ)]],
    ['Chords I, II, IV and V in every position', ['These four chords, each in a, b or c, are the Grade 5 chords.', 'Ic is often followed by V: the cadential 6-4.'], ['Up to two sharps and flats', ci(['g'], -2, 2, MJ)], ['Up to four', ci(['g', 't', 'b'], -4, 4, MJ)], ['In three clefs', ci(TBA, -4, 4, MJ)]],
    ['Melody and pitch words', ['These are the words examiners expect for melody.', 'Use them when you describe what you hear.'], ['Melody', v('pit')], ['Melody and harmony', v('pit'), t_('har')], ['Tonality', v('ton')]],
    REV('End of Year 10 review', [19, 20], [21, 22], [8, 12, 16, 23]),
    /* Year 11, autumn 1 */
    ['Perfect and plagal cadences', ['A cadence is the two chords that end a phrase.', 'Perfect: V – I. Plagal: IV – I.'], ['Numerals', cd(PP, -3, 3, MJ, ['rn'])], ['See and hear', cd(PP, -3, 3, MJ, ['see'])], ['By ear', cd(PP, -2, 2, MJ, ['ear'])]],
    ['Imperfect and interrupted cadences', ['Imperfect ends on V, like a comma.', 'Interrupted is V – vi: a surprise.'], ['Numerals', cd(II, -3, 3, MJ, ['rn'])], ['See and hear', cd(II, -3, 3, MJ, ['see'])], ['All four', cd(ALL, -3, 3, MJ, ['see', 'ear'])]],
    ['Choosing chords at a cadence', ['Each melody note must belong to the chord under it.', 'Try V – I, IV – I, I – V, II – V and IV – V: only one will fit both notes.'], ['C and G major', ['cadfit', { f: [0, 1] }]], ['C, G, D and F major', ['cadfit', { f: G5K }]], ['Cadences mixed', ['cadfit', { f: G5K }], cd(ALL, -2, 2, MJ, ['see'])]],
    ['Cadences in minor keys', ['Perfect: V – i. Plagal: iv – i. Interrupted: V – VI.', 'A Tierce de Picardie is a major last chord in a minor piece.'], ['Numerals', cd(ALL, -4, 4, MN, ['rn'])], ['See and hear', cd(ALL, -4, 4, MN, ['see'])], ['Last chords', ['picardy', { lo: -3, hi: 3 }], cd(ALL, -4, 4, MM, ['see'])]],
    ['Chord progressions 1', ['I – IV – V – I is the most common progression of all.', 'I – V – vi – IV is the progression of countless pop songs.'], ['In C, G and F major', pg(-1, 1, MJ, { maj: [0, 1, 2, 3, 8], min: [] })], ['In more keys', pg(-3, 3, MJ, { maj: [0, 1, 2, 3, 5, 8], min: [] })], ['With the cadential 6-4', pg(-3, 3, MJ, { maj: [0, 5, 7, 8], min: [] })]],
    ['Chord progressions 2', ['vi – ii – V – I moves round the circle of 5ths.', 'Minor keys use i, iv, V and VI.'], ['ii – V – I and the circle', pg(-3, 3, MJ, { maj: [4, 6, 7], min: [] })], ['Minor keys', pg(-3, 3, MN, { maj: [], min: [0, 1, 2, 3, 4, 5] })], ['Major and minor', pg(-3, 3, MM)]],
    REV('Half-term review 5', [25, 26, 27], [28], [29, 30]),
    /* Year 11, autumn 2 */
    ['Minor keys and the dominant seventh', ['In a minor key, V has the raised 7th: E G♯ B in A minor.', 'V7 adds a 7th to chord V. V7b has its 3rd in the bass.'], ['I, II, IV and V in minor keys', ci(['g'], -3, 3, MN)], ['Add V7', ci(['g'], -3, 3, MM, { sev: 1 })], ['On one stave', ci(TB, -3, 3, MM, { sev: 1 })]],
    ['Transposing instruments', ['B♭ instruments sound a major 2nd lower than written, A instruments a minor 3rd lower.', 'The horn in F sounds a perfect 5th lower.'], ['B♭ instruments', tr([0, 1], ['ws'])], ['B♭, A and F', tr([0, 2, 3], ['ws'])], ['Both ways', tr([0, 1, 2, 3, 4], ['ws', 'sw'])]],
    ['Transposing keys and clefs', ['A B♭ part is written a major 2nd higher, so its key signature has two more sharps (or two fewer flats).', 'Moving a melody to another clef at the same pitch keeps every note the same.'], ['Written keys', trk([0, 1, 2, 3], -3, 3, MJ)], ['Major and minor', trk([0, 2, 3, 4], -3, 3, MM)], ['Same pitch, new clef', ['match', { cs: [['t', 'a'], ['a', 'b'], ['t', 'b']] }]]],
    ['Modulation and related keys', ['Music often modulates to the dominant, the subdominant or the relative minor.', 'The dominant has one more sharp. The subdominant has one more flat.'], ['Dominant and subdominant', ['modu', { lo: -3, hi: 4, r: ['dom', 'sub'] }]], ['Relative and tonic minor', ['modu', { lo: -2, hi: 4, r: ['rel', 'ton', 'dom'] }]], ['Related keys', ['modu', { lo: -3, hi: 4, r: ['dom', 'sub', 'rel', 'ton'] }], ['rel', { lo: -6, hi: 6 }]]],
    ['Other scales and modes', ['Pentatonic has five notes. Whole tone has only tones. Chromatic has only semitones.', 'Dorian is minor with a raised 6th. Mixolydian is major with a flat 7th.'], ['Chromatic, whole tone, pentatonic', sca(T, ['chr', 'who', 'pent', 'blu', 'maj'])], ['Modes', sca(TB, ['dor', 'mix', 'lyd', 'phr', 'maj', 'nat'])], ['By ear', sca(T, ['maj', 'harm', 'pent', 'who', 'chr'], { ear: 1 })]],
    ['Ornaments and articulation', ['Ornaments decorate a note. Articulation shows how it is attacked and joined.', 'An upper mordent goes up to the note above. A lower mordent goes down.'], ['Ornaments', v('orn')], ['Articulation', t_('art')], ['Both', v('orn'), t_('art')]],
    REV('Christmas review', [32, 33], [34, 35], [36, 37]),
    /* Year 11, spring 1 */
    ['Italian terms: tempo', ['Most performance directions are Italian.', 'Learn them from slow to fast, and the ones that change speed.'], ['Speeds', t_('tem')], ['Grade 5 speeds', v('it1')], ['Both', t_('tem'), v('it1')]],
    ['Italian terms: character', ['These words tell you the mood and how to play.', 'Many end in -oso or -ando.'], ['Character', v('it2')], ['Directions', v('it3')], ['Dynamics and character', t_('dyn'), v('it2', 'it3')]],
    ['Texture and structure', ['Texture is how the parts fit together.', 'Structure is how the sections are ordered.'], ['Texture', v('tex')], ['Structure', v('str')], ['Both', v('tex', 'str')]],
    ['Instruments, voices and sonority', ['Know each instrument’s family, its clef and how it makes its sound.', 'Sonority words describe the sound and how it is played.'], ['Instruments and voices', v('ins', 'voi')], ['Performance techniques', v('son')], ['All together', v('ins', 'voi', 'son')]],
    ['Rhythm, harmony and style words', ['Rhythm and harmony words come up in every Section A question.', 'Style words help you place music in its context.'], ['Rhythm and metre', v('rhy')], ['Harmony', t_('har')], ['Styles, genres and technology', v('gen', 'tech')]],
    REV('Half-term review 7', [39, 40], [41, 42], [43]),
    /* Year 11, spring 2 */
    ['Hearing chords and cadences', ['Settled or tense? Major or minor? Then listen for the bass.', 'Finished: perfect or plagal. Unfinished: imperfect. Surprise: interrupted.'], ['Chords by ear', ch(T, ['maj', 'min', 'dim', 'aug', 'dom'], ['ear'])], ['Cadences by ear', cd(ALL, -3, 3, MJ, ['ear'])], ['Major and minor keys', cd(ALL, -3, 3, MM, ['ear'])]],
    ['Hearing scales and intervals', ['Sing the scale back in your head and listen for the steps.', 'The raised 7th of the harmonic minor leaves a wide gap.'], ['Scales by ear', sca(T, ['maj', 'nat', 'harm', 'mel'], { ear: 1 })], ['Intervals by ear', it(T, [1, 2, 3, 4, 5, 6, 7], 'ear', { q: ['Major', 'Minor', 'Perfect'] })], ['Both', sca(T, ['maj', 'harm', 'pent', 'who', 'chr', 'mix'], { ear: 1 }), it(T, [2, 4, 7], 'ear', { q: ['Major', 'Minor', 'Perfect'] })]],
    ['Chords in every key', ['I, II, IV and V in a, b and c, in keys up to six sharps or flats.', 'Find the key, build the chord, then look at the bass.'], ['Major keys', ci(['g'], -6, 6, MJ)], ['Minor keys', ci(['g'], -6, 6, MN, { sev: 1 })], ['Every clef', ci(TBA, -6, 6, MM, { sev: 1 })]],
    ['Progressions in every key', ['The same progressions sound the same in any key.', 'Find I first, then count from it.'], ['Major keys', pg(-5, 5, MJ)], ['Minor keys', pg(-4, 4, MN)], ['All of them', pg(-5, 5, MM)]],
    ['Every GCSE word', ['All the vocabulary from the GCSE word list, mixed.', 'Say each word in a sentence about a set work.'], ['Melody, tonality and harmony', v('pit', 'ton'), t_('har')], ['Texture, structure and sonority', v('tex', 'str', 'son')], ['Rhythm, styles and technology', v('rhy', 'gen', 'tech')]],
    ['Grade 5 check: rhythm, pitch and keys', ['A mix of everything on rhythm, clefs, keys and scales.', 'Take your time with the key signatures.'], ['Rhythm and time', ['fits', { comp: 1 }], ['time', { ts: ['2/4', '3/4', '4/4', '2/2', '6/8', '9/8', '12/8', '5/4', '7/8'], m: ['t', 'b'] }], ['sum', { lv: 3 }]], ['Clefs and notes', n('tba', -4, 12, [1, -1, 2, -2]), ['match', { cs: [['t', 'a'], ['a', 'b'], ['t', 'b']] }]], ['Keys and scales', key(TBA, -6, 6, 'maj', 'min'), dg(TB, -6, 6, MM), ok(TB, -4, 4, MM)]],
    REV('Easter review', [45, 46], [47, 48], [49, 50]),
    /* Year 11, summer: up to study leave */
    ['Grade 5 check: intervals, chords and cadences', ['A mix of everything on intervals, chords and cadences.', 'Name the key first every time.'], ['Intervals', it(TBA, [1, 2, 3, 4, 5, 6, 7], 'f', { acc: W2 }), ['cint', { c: TB, n: [8, 9, 10, 11, 12], acc: W6 }]], ['Chords', ci(['g', 't', 'b', 'a'], -6, 6, MM, { sev: 1 }), rom(TBA, -6, 6, MM, [0, 1, 3, 4, 5])], ['Cadences', ['cadfit', { f: G5K }], cd(ALL, -4, 4, MM, ['see', 'rn'])]],
    ['Grade 5 check: everything', ['One last full mix before study leave.', 'Read every question carefully.'], ['Pitch and keys', n('tba', -4, 12, [1, -1, 2, -2]), key(TBA, -6, 6, 'maj', 'min'), tr([0, 2, 3], ['ws', 'sw'])], ['Harmony', ci(['g'], -6, 6, MM, { sev: 1 }), pg(-5, 5, MM), cd(ALL, -4, 4, MM, ['see'])], ['Words', v('it1', 'it2', 'it3', 'pit', 'ton', 'str', 'tex', 'son', 'rhy')]],
    REV('Final review', [21, 22, 47], [29, 30, 48], [27, 33, 52])
  ];

  /* ---------- the calendar: Mondays of SMMA teaching weeks (the same runs as Note Names, notes-course.js) ----------
     2026–27: SMMA's own term dates. 2027–28: SMMA's 2026–27 pattern until its dates are published; change both files together.
     The Year 10 class of 2026–27 (leaving in 2028) starts on 4 January 2027 and plays one unit a week until study leave.
     A later Year 10 starts in its first September week. Once a class has played every unit, or for anyone in Year 11 in 2026–27,
     every unit is open at once (revision). */
  const runs = (d, k) => { const o = [], t0 = Date.UTC(d[0], d[1] - 1, d[2]); for (let i = 0; i < k; i++) o.push(t0 + i * 604800000); return o; };
  const Y26 = [].concat(runs([2027, 1, 4], 6), runs([2027, 2, 22], 5), runs([2027, 4, 12], 7), runs([2027, 6, 7], 6));
  const Y27 = [].concat(runs([2027, 8, 30], 7), runs([2027, 11, 1], 7), runs([2028, 1, 3], 6), runs([2028, 2, 21], 7), runs([2028, 4, 24], 5), runs([2028, 6, 5], 6));
  const YR = 52 * 604800000, ms = w => { const m = String(w || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m ? Date.UTC(Number(m[3]), Number(m[2]) - 1, Number(m[1])) : 0; };
  const yearWeeks = y => y === 2026 ? Y26 : y === 2027 ? Y27 : Y27.map(x => x + (y - 2027) * YR);   // teaching Mondays of the school year starting in September of y
  const acad = x => { const d = new Date(x); return d.getUTCMonth() >= 7 ? d.getUTCFullYear() : d.getUTCFullYear() - 1; };   // 1 August starts a new school year
  // cohort = the summer the class takes GCSE (2027 for this year's Year 11). → { n, hol } this week's unit, { rev: 1 } revision, { before: first Monday }
  function unit(week, cohort) {
    const x = ms(week); cohort = Number(cohort); if (!x || !cohort) return null;
    if (cohort <= 2027) return { rev: 1 };
    const start = cohort === 2028 ? [Y26] : [yearWeeks(cohort - 2)]; const list = start.concat([yearWeeks(cohort - 1)]).reduce((a, b) => a.concat(b), []).filter(t => cohort > 2028 || t >= Y26[0]);
    if (x < list[0]) return { before: list[0] };
    const i = list.indexOf(x); if (i >= U.length) return { rev: 1 }; if (i >= 0) return { n: i + 1 };
    const k = list.filter(z => z < x).length; if (k >= U.length) return { rev: 1 }; return { n: Math.max(1, k), hol: true };
  }
  const cohortOf = (yr, week) => { const x = ms(week) || Date.now(); return acad(x) + 1 + (11 - Number(yr)); };
  const when = (cohort, n) => { const list = (cohort === 2028 ? Y26 : yearWeeks(cohort - 2)).concat(yearWeeks(cohort - 1)); return list[n - 1] || 0; };

  /* ---------- stages ---------- */
  const gens = u => [].concat.apply([], u.slice(2).map(s => s.rev ? [] : s.slice(1)));
  const BASIC = [n('tba', 0, 8), key(TB, -2, 2, 'maj')];
  function earlier(k, from) { const o = []; from.forEach(b => { const j = k - b; if (j >= 1) { const u = U[j - 1]; (u[2].rev ? [].concat.apply([], u[2].rev.map(r => [].concat.apply([], r.map(i => gens(U[i - 1]))))) : gens(u).slice(-2)).slice(0, 4).forEach(g => o.push(g)); } }); return o; }
  function stages(k, hol) {   // → [{ n, name, gens }]
    const x = U[k - 1], out = [], add = (name, g) => out.push({ n: out.length + 1, name: name, gens: g });
    if (hol) { add('Holiday warm-up', BASIC.concat(earlier(k, [3, 4]))); add('Holiday mix', gens(x).concat(earlier(k, [1, 2, 3])).filter(Boolean)); add('Holiday challenge', gens(x).length ? gens(x).slice(-2) : earlier(k, [1, 2])); return out.map(s => (s.gens.length ? s : Object.assign(s, { gens: BASIC }))); }
    if (x[2].rev) { add('Warm-up', BASIC.concat(earlier(k, [2, 4]))); x[2].rev.forEach((r, i) => add('Review ' + (i + 1), [].concat.apply([], r.map(j => gens(U[j - 1]))))); add('Final mix', [].concat.apply([], [].concat.apply([], x[2].rev).map(j => gens(U[j - 1]).slice(-1)))); return out; }
    const w0 = earlier(k, [1, 2, 5]), old = w0.length ? w0 : BASIC;
    add('Warm-up', old); x.slice(2).forEach(s => add(s[0], s.slice(1))); add('Mix it up', gens(x).concat(old.slice(0, 2))); return out;
  }
  const info = (k, hol) => { const x = U[k - 1]; return { title: hol ? 'Holiday practice' : x[0], learn: hol ? ['A mix of what you have done so far.', 'This one is extra practice.'] : x[1], n: k, hol: !!hol }; };
  const reviews = k => { const x = U[k - 1]; return x && x[2].rev ? [].concat.apply([], x[2].rev) : []; };
  const plan = () => U.map((u, i) => ({ n: i + 1, title: u[0], rev: !!u[2].rev }));
  function options(b, k) { const o = [b.want]; (b.wrong || []).slice().sort(() => Math.random() - 0.5).forEach(x => { if (o.length < (k || 4) && o.indexOf(x) < 0) o.push(x); }); return o.sort(() => Math.random() - 0.5); }
  const kinds = Object.keys(B);
  return { U: U, W: W, unit: unit, cohortOf: cohortOf, when: when, stages: stages, info: info, reviews: reviews, plan: plan, make: make, build: build, options: options, kinds: kinds, keyN: keyN, total: U.length };
})();
if (typeof module !== 'undefined') module.exports = GT;
