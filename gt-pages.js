/* ================= GCSE Theory: an explanation page for every new idea =================
   GTP.own(n) the pages for unit n's new ideas (shown before the clock starts); GTP.back(n) the pages a review week looks back at.
   Pages that Note Names already has (notes-pages.js) are used as they are; the GCSE ones are here.
   A page: [title, [short sentences], [[caption, example]…], table]. table = rows [[word, meaning]…] or the name of a GT.W word group. */
const GTP = (function () {
  const acc = { '#': 1, b: -1, n: 0, x: 2, bb: -2, '': 0 };
  const note = s => { const m = s.match(/^([A-G])(#|bb|b|x|n)?(\d)$/); return { d: 7 * Number(m[3]) + 'CDEFGAB'.indexOf(m[1]), a: acc[m[2] || ''] }; };
  const S = txt => { const st = txt.split(' / ').map(p => { const w = p.split(' '), k = w[1] && w[1][0] === '@' ? Number(w.splice(1, 1)[0].slice(1)) : 0; return { c: w[0], f: k, items: w.slice(1).map(x => ({ n: x.split('+').map(note) })) }; });
    return { draw: { staves: st }, play: [].concat(...st.map(s => s.items.map(i => i.n))), lab: 1 }; };
  const Gd = txt => { const s = S(txt); s.draw.grand = 1; s.lab = 0; const [t, b] = s.draw.staves; s.play = t.items.map((it, i) => (b.items[i] ? b.items[i].n : []).concat(it.n)); return s; };
  const Q = (k, o) => { const b = GT.build(Object.assign({ k: k }, o)); return { draw: b.draw, play: b.play, long: b.long, lab: !(b.draw && b.draw.grand) }; };
  const ci = (f, m, g, i, s) => Q('cinv', { c: 'g', f: f, m: m, g: g, i: i, s: s || 0 }), pr = (f, m, x) => Q('prog', { f: f, m: m, x: x });

  const P = {
    techmin: ['Technical names in a minor key', ['The names are the same in a minor key: tonic, supertonic, mediant, subdominant, dominant, submediant, leading note.', 'The leading note is the raised 7th. In A minor it is G♯.'], [['A harmonic minor', () => S('t A4 B4 C5 D5 E5 F5 G#5 A5')]], [['Tonic', 'A'], ['Mediant', 'C'], ['Dominant', 'E'], ['Submediant', 'F'], ['Leading note', 'G♯']]],
    findkey: ['Finding the key of a melody', ['The key signature narrows it down to two keys: a major key and its relative minor.', 'Look for the raised 7th of the minor key. If it is there, and the tune ends on the minor tonic, the music is minor.'], [['D major: no A♯, ends on D', () => S('t @2 D4 F#4 A4 G4 E4 D4')], ['B minor: A♯, ends on B', () => S('t @2 B4 C#5 D5 C#5 B4 A#4 B4')]]],
    comp1: ['Compound intervals', ['An interval wider than an octave is a compound interval.', 'Count every letter name: C up to the E above the next C is ten letters, so a 10th.'], [['C to E: a major 3rd', () => S('t C4 E4')], ['C to the E an octave higher: a major 10th', () => S('t C4 E5')]], [['9th', 'Compound 2nd'], ['10th', 'Compound 3rd'], ['11th', 'Compound 4th'], ['12th', 'Compound 5th'], ['13th', 'Compound 6th'], ['14th', 'Compound 7th'], ['15th', 'Two octaves']]],
    comp2: ['Naming a compound interval', ['Take an octave away, name the simple interval, then add the octave back.', 'The quality stays the same: a minor 3rd plus an octave is a minor 10th, also called a compound minor 3rd.'], [['G to B♭: a minor 3rd', () => S('t G4 Bb4')], ['G to the B♭ above: a minor 10th', () => S('t G4 Bb5')]]],
    abc: ['a, b and c', ['Grade 5 names a chord by its numeral and its position.', 'a: root position, the root in the bass. b: first inversion, the 3rd in the bass. c: second inversion, the 5th in the bass.'], [['C major: Ia', () => ci(0, 'maj', 0, 0)], ['Ib: E in the bass', () => ci(0, 'maj', 0, 1)], ['Ic: G in the bass', () => ci(0, 'maj', 0, 2)]]],
    grandread: ['Reading a chord on two staves', ['On a grand stave, the bass note is on the bass stave. The other notes are above it, on the treble stave.', 'Name every note, find the root, then look at the bass note to find the position.'], [['G major: Va', () => ci(0, 'maj', 4, 0)], ['G major with B in the bass: Vb', () => ci(0, 'maj', 4, 1)]]],
    g5ch: ['Chords I, II, IV and V', ['These are the four Grade 5 chords. In a major key, I, IV and V are major and II is minor.', 'Use capital numerals with a, b and c, as the Grade 5 exam does.'], [['C major: I', () => ci(0, 'maj', 0, 0)], ['II', () => ci(0, 'maj', 1, 0)], ['IV', () => ci(0, 'maj', 3, 0)], ['V', () => ci(0, 'maj', 4, 0)]]],
    cad64: ['The cadential 6-4', ['Ic often comes just before V at a cadence. The bass stays on the dominant while the chord above moves.', 'Ic – V – I is one of the most common endings in Classical music.'], [['C major: Ic – V – I', () => Gd('t E4+G4+C5 D4+G4+B4 E4+G4+C5 / b G2 G2 C3')]]],
    cadfit1: ['Choosing chords at a cadence', ['Each melody note at the cadence must belong to the chord under it.', 'Write out chords I, II, IV and V first. Then find the chord pair that fits both notes.'], [['C major: D, then C', () => S('t D5 C5')]], [['I', 'C E G'], ['II', 'D F A'], ['IV', 'F A C'], ['V', 'G B D'], ['D, then C', 'D is in V, C is in I: V – I, a perfect cadence']]],
    cadfit2: ['Which cadence fits?', ['Ends on I: perfect (V – I) or plagal (IV – I). Ends on V: imperfect (I – V, II – V or IV – V).', 'Look at the last note first: is it in chord I or in chord V? Then test the note before it in each chord.'], [['G major: C, then B', () => S('t @1 C5 B4')]], [['C, then B in G major', 'B is in I (G B D), and C is in IV (C E G) but not in V (D F♯ A): IV – I, a plagal cadence']]],
    prog1: ['Chord progressions', ['A progression is a series of chords. Name each one with a numeral from the key.', 'I – IV – V – I is the backbone of thousands of pieces.'], [['C major: I – IV – V – I', () => pr(0, 'maj', 0)]]],
    prog2: ['Pop progressions', ['I – V – vi – IV and vi – IV – I – V are the same four chords in a different order.', 'They are heard in a huge number of pop songs.'], [['G major: I – V – vi – IV', () => pr(1, 'maj', 1)], ['G major: vi – IV – I – V', () => pr(1, 'maj', 3)]]],
    circle: ['The circle of 5ths', ['vi – ii – V – I: each root falls a 5th to the next.', 'ii – V – I is the same idea with three chords, and is common in jazz.'], [['C major: vi – ii – V – I', () => pr(0, 'maj', 6)], ['F major: ii – V – I', () => pr(-1, 'maj', 4)]]],
    minprog: ['Progressions in minor keys', ['i and iv are minor. V is major, because the 7th is raised.', 'VI is major and gives a warmer colour. ii° is diminished.'], [['A minor: i – iv – V – i', () => pr(0, 'min', 0)], ['A minor: i – VI – iv – V', () => pr(0, 'min', 1)]]],
    minch: ['Chords I, II, IV and V in a minor key', ['Build them from the harmonic minor, with its raised 7th.', 'I and IV are minor, V is major and II is diminished.'], [['A minor: I', () => ci(0, 'min', 0, 0)], ['II', () => ci(0, 'min', 1, 0)], ['IV', () => ci(0, 'min', 3, 0)], ['V', () => ci(0, 'min', 4, 0)]]],
    v7: ['V7 and its inversions', ['V7 is chord V with a 7th added: G B D F in C major.', 'V7a has the root in the bass, V7b the 3rd, V7c the 5th and V7d the 7th.'], [['C major: V7a', () => ci(0, 'maj', 4, 0, 1)], ['V7b', () => ci(0, 'maj', 4, 1, 1)], ['V7d', () => ci(0, 'maj', 4, 3, 1)]]],
    trans4: ['B♭, A, F and E♭ instruments', ['Each instrument sounds lower than written by a fixed interval.', 'To find concert pitch, move down by that interval. To write a part, move up.'], [['Clarinet in A: written C', () => S('t C5')], ['You hear A', () => S('t A4')]], [['Clarinet in B♭, trumpet in B♭', 'A major 2nd lower'], ['Clarinet in A', 'A minor 3rd lower'], ['Horn in F', 'A perfect 5th lower'], ['Alto saxophone in E♭', 'A major 6th lower']]],
    transw: ['Writing a part for a transposing instrument', ['Start from concert pitch and move up by the instrument’s interval.', 'Move the letter first, then check the semitones.'], [['Concert pitch: E♭', () => S('t Eb5')], ['Written for clarinet in B♭: F', () => S('t F5')]]],
    transkey: ['Transposing the key', ['The key moves by the same interval as the notes.', 'A B♭ part is written a major 2nd higher: concert F major becomes G major. A part in A is written a minor 3rd higher: concert F major becomes A♭ major.'], [['Concert pitch: F major', () => Q('key', { c: 't', f: -1, m: 'maj' })], ['Clarinet in B♭: G major', () => Q('key', { c: 't', f: 1, m: 'maj' })]]],
    earsc: ['Scales by ear', ['Major scales sound bright. Natural minor scales sound darker.', 'The harmonic minor has a wide gap between its 6th and 7th notes.'], [['A natural minor', () => Q('scale', { c: 't', p: -2 + 5, a: 0, t: 'nat', o: ['nat'] })], ['A harmonic minor', () => Q('scale', { c: 't', p: 3, a: 0, t: 'harm', o: ['harm'] })]]],
    allch: ['Chords in any key', ['Find the key from the key signature first. Then count up to the root of the chord.', 'In keys with many sharps or flats, write the chord out in letters before you decide.'], [['F♯ major: IVb', () => ci(6, 'maj', 3, 1)], ['E♭ minor: Vc', () => ci(-6, 'min', 4, 2)]]],
    allpr: ['Progressions in any key', ['A progression sounds the same in every key: only the letters change.', 'Find chord I first, then count from it.'], [['E major: I – IV – V – I', () => pr(4, 'maj', 0)], ['B♭ major: I – IV – V – I', () => pr(-2, 'maj', 0)]]],
    w_pit: ['Melody and harmony words', ['These are words from the GCSE word list.', 'Use them to describe what you hear in a set work.'], [], 'pit'],
    w_ton: ['Tonality words', ['Tonality is about keys: major, minor, modal or none.'], [], 'ton'],
    w_orn: ['Ornaments', ['Ornaments decorate a single note.', 'Mordents and turns are quick. A trill can last as long as the note.'], [], 'orn'],
    w_it1: ['Grade 5 tempo words', ['These speed words come up at Grade 5 and in GCSE scores.'], [], 'it1'],
    w_it2: ['Grade 5 character words', ['These words tell you the mood and how to play.'], [], 'it2'],
    w_it3: ['Grade 5 direction words', ['These words tell you what to do next, or how to change.'], [], 'it3'],
    w_tex: ['Texture', ['Texture is how many parts there are and how they fit together.'], [], 'tex'],
    w_str: ['Structure', ['Structure is the order of the sections in a piece.'], [], 'str'],
    w_ins: ['Instruments', ['Know the family, the clef and how each instrument makes its sound.'], [], 'ins'],
    w_voi: ['Voices', ['From highest to lowest: soprano, mezzo-soprano, alto, tenor, baritone, bass.'], [], 'voi'],
    w_son: ['Sonority and performance', ['Sonority is the quality of the sound. These words describe how the sound is made.'], [], 'son'],
    w_rhy: ['Rhythm and metre', ['These words describe beats, accents and patterns.'], [], 'rhy'],
    w_gen: ['Styles and genres', ['These words help you place a piece in its period and context.'], [], 'gen'],
    w_tech: ['Music technology', ['These words describe recording and studio effects.'], [], 'tech']
  };
  // the new ideas in each unit; ids not found here are Note Names pages (notes-pages.js)
  const U = { 1: 'threeclefs altoclef alines aspaces', 2: 'midC3 led3 samepitch', 3: 'sharpflat dblsharp dblflat enharm dblsame', 4: 'values dots triplet addup', 5: 'timesig compound simplecomp irregular fitcomp',
    7: 'majscale degrees degnames', 8: 'ordsharps ordflats allsharps allflats altokeys', 9: 'relminor natminor harmonic melodic', 10: 'minorsig techmin findkey',
    12: 'interval majminint perfint', 13: 'augint dimint tritone', 14: 'comp1 comp2', 15: 'earint', 16: 'triad majmin dimch augch spelltri', 17: 'chsym dom7 sev4 sym7',
    19: 'primary romanmaj', 20: 'romanmin romanmin7', 21: 'inversion abc grandread', 22: 'g5ch cad64', 23: 'w_pit harwords w_ton',
    25: 'cadence perfcad plagcad', 26: 'impcad intcad cad4', 27: 'cadfit1 cadfit2', 28: 'perfmin plagmin impmin intmin picardy', 29: 'prog1 prog2 cad64', 30: 'circle minprog',
    32: 'minch v7', 33: 'transp trans4 transw', 34: 'transkey samepitch', 35: 'modul domsub tonicmin', 36: 'wholechr penta modes', 37: 'w_orn artwords',
    39: 'tempo w_it1', 40: 'w_it2 w_it3 dynamics', 41: 'w_tex w_str', 42: 'w_ins w_voi w_son', 43: 'w_rhy harwords w_gen w_tech',
    45: 'earch earcad', 46: 'earsc earint', 47: 'allch', 48: 'allpr' };
  const ids = s => s ? s.split(' ') : [];
  const own = u => !u || u.hol || !u.n ? [] : ids(U[u.n]);
  const back = u => { if (!u || !u.n) return []; const r = u.hol ? [u.n] : GT.reviews(u.n); return r.map(n => ids(U[n])).reduce((a, b) => a.concat(b), []).filter((x, i, a) => a.indexOf(x) === i); };
  const page = id => { const p = P[id]; if (!p) return NPG.page(id); const tb = typeof p[3] === 'string' ? GT.W[p[3]] : p[3] || []; return { title: p[0], say: p[1], ex: p[2].map(e => Object.assign({ cap: e[0] }, e[1]())), table: tb }; };

  /* the pages themselves (the same viewer as Note Names): list = page names, end = { label, go }, quit = where Back goes from the first page */
  function show(list, end, quit) {
    let i = 0; const draw = () => { hush(); const p = page(list[i]), last = i === list.length - 1;
      $('#card').innerHTML = `<p style="margin:0"><span class="chip">${end.chip || 'New idea'} ${i + 1} of ${list.length}</span></p><h2 class="q" id="npT" tabindex="-1">${H(p.title)}</h2><div class="np">${p.say.map(x => `<p>${H(x)}</p>`).join('')}</div>
        ${p.ex.length ? `<div class="npx${p.ex.length > 1 && !p.ex.some(e => e.draw.grand || e.draw.staves && (e.draw.staves.length > 1 || e.draw.staves[0].items.length > 5)) ? ' two' : ''}">${p.ex.map((e, j) => `<figure><figcaption>${H(e.cap)}</figcaption><svg class="stave" id="np${j}" role="img" aria-label="${esc(e.cap)}"></svg>${(e.play && e.play.length) || e.beat ? `<button class="btn ghost" type="button" data-np="${j}">▶ Hear it</button>` : ''}</figure>`).join('')}</div>` : ''}
        ${p.table.length ? `<table class="npt">${p.table.map(r => `<tr><th scope="row">${H(r[0])}</th><td>${H(r[1])}</td></tr>`).join('')}</table>` : ''}
        ${last && end.note ? `<p class="note">${end.note}</p>` : ''}<p class="npn"><button class="btn ghost" type="button" id="npB">Back</button> <button class="btn" type="button" id="npN">${last ? end.label : 'Next'}</button></p>`;
      p.ex.forEach((e, j) => render($('#np' + j), e.draw, { labels: !!(e.lab && e.draw.staves && !e.draw.grand) }));
      document.querySelectorAll('[data-np]').forEach(b => b.onclick = () => sound(p.ex[Number(b.dataset.np)]));
      $('#npB').onclick = () => { if (i) { i--; draw(); } else { hush(); quit(); } };
      $('#npN').onclick = () => { if (last) { hush(); end.go(); } else { i++; draw(); } };
      const c = $('#card'); if (c.getBoundingClientRect().top < 0) c.scrollIntoView(); $('#npT').focus({ preventScroll: true }); };
    draw();
  }
  const K = (d, n) => 'gtPages:' + (d.email || '') + ':' + n;
  const seen = (d, n) => { try { return localStorage.getItem(K(d, n)) === '1'; } catch (e) { return false; } }, mark = (d, n) => { try { localStorage.setItem(K(d, n), '1'); } catch (e) { } };
  return { own: own, back: back, page: page, show: show, seen: seen, mark: mark, all: Object.keys(P), U: U };
})();
