window.SMMA_CONFIG = {
  execUrl: 'https://script.google.com/a/macros/smmacademy.org/s/AKfycbwDE4izvXXthk1UhoWGekkvFFB-e_PMa7RgDHNTg9cyXQ2TkXGP10q-aXRIZxe0eT4g/exec',
  domain: 'smmacademy.org',
  // Sign-in inside the app (one UI on every device). Leave apiUrl empty to keep the old hidden-frame sign-in.
  clientId: '669480539284-ul28spgtcqmt92eb19sad0l7kicd0rth.apps.googleusercontent.com',
  apiUrl: '',   // the "Anyone" web app deployment of the same Apps Script project: https://script.google.com/macros/s/…/exec
  readyTimeoutMs: 9000,
  // games rebuilt on GitHub, switched on one at a time (8 Dec 2026: set-work games, Y13 OOLA and Note game added;
  // then Y13 Theory OOLA, Y12 OOLA, Harmony and Tonality, Interactive Games, Live Quiz, Vocabulary Games and Composition Planner, through app.html)
  native: { k3values: 'lat.html?g=k3values', k3sums: 'lat.html?g=k3sums', notes: 'notes.html',
    pathetique: 'game.html?g=pathetique', brandenburg: 'game.html?g=brandenburg', purcell: 'game.html?g=purcell', wenlock: 'game.html?g=wenlock',
    festeburg: 'game.html?g=festeburg', psycho: 'game.html?g=psycho', killerqueen: 'game.html?g=killerqueen', starwars: 'game.html?g=starwars',
    defyinggravity: 'game.html?g=defyinggravity', houndsoflove: 'game.html?g=houndsoflove', claraschumann: 'game.html?g=claraschumann',
    revolver: 'game.html?g=revolver', pine: 'game.html?g=pine', berlioz: 'game.html?g=berlioz', batman: 'game.html?g=batman',
    release: 'game.html?g=release', breathing: 'game.html?g=breathing', samba: 'game.html?g=samba', estampes: 'game.html?g=estampes',
    riteofspring: 'game.html?g=riteofspring', petals: 'game.html?g=petals', oola: 'game.html?g=oola',
    oola13t: 'oola13t.html', oola12: 'oola12.html', theory: 'theory.html', puzzles: 'puzzles.html',   // 8 Dec 2026 (hardening): the ports that keep unsent answers on the device
    live: 'app.html?g=live', vocab: 'app.html?g=vocab', compose: 'compose.html',
    dictation: 'dictation-go.html' },   // 14 Dec 2026: Dictation opens the Apps Script page (…/exec?g=dictation) full window, so it works on every device
  start: 'portal'   // 'portal' = pupils land on the portal first (8 Dec 2026); 'menu' = land on the games menu drawn in the app
};
