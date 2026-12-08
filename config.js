window.SMMA_CONFIG = {
  execUrl: 'https://script.google.com/a/macros/smmacademy.org/s/AKfycbwDE4izvXXthk1UhoWGekkvFFB-e_PMa7RgDHNTg9cyXQ2TkXGP10q-aXRIZxe0eT4g/exec',
  domain: 'smmacademy.org',
  // Sign-in inside the app (one UI on every device). Leave apiUrl empty to keep the old hidden-frame sign-in.
  clientId: '669480539284-ul28spgtcqmt92eb19sad0l7kicd0rth.apps.googleusercontent.com',
  apiUrl: '',   // the "Anyone" web app deployment of the same Apps Script project: https://script.google.com/macros/s/…/exec
  readyTimeoutMs: 9000,
  native: { k3values: 'lat.html?g=k3values', k3sums: 'lat.html?g=k3sums' },   // games rebuilt on GitHub, switched on one at a time
  start: 'portal'   // 'portal' = pupils land on the portal first (8 Dec 2026); 'menu' = land on the games menu drawn in the app
};
