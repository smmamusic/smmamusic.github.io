/* Pages drawn by Apps Script, tidied as they arrive (25 Dec 2026). page.html and app.html pass each page through here before showing it.
   Words only: an explanation nobody needs is taken out, a long one is shortened. No question, answer, mark or saved work is touched, and a line
   that is no longer in a page is simply left alone, so a change in Apps Script can never break anything here.
   Each entry: [the pages it is for, the words as the page has them, what stands there instead]. */
(function () {
  // GCSE Exam Trainer on a phone (26 Dec 2026, Ngoni): one row of tabs, full-width buttons, a score that fills the screen, nothing wider than the phone
  var PHONE = [
    '@media (max-width: 640px) {',
    'html body:not(#_):not(#__) main.xgt nav.tabs:not(:has(> :nth-child(5))){flex-wrap: nowrap!important; justify-content: space-between!important; gap: 0!important; overflow: visible!important}',
    'html body:not(#_):not(#__) main.xgt nav.tabs:has(> :nth-child(5)){display: grid!important; grid-template-columns: repeat(3, auto)!important; justify-content: space-between!important; gap: 0 12px!important; overflow: visible!important}',
    'html body:not(#_):not(#__) main.xgt nav.tabs > button.btn{font-size: clamp(14px, 4.1vw, 17px)!important; min-height: 48px!important; white-space: nowrap!important}',
    'html body:not(#_):not(#__) main.xgt > h1::before{left: -20px!important; right: -20px!important}',
    'html body:not(#_):not(#__) main.xgt > h1{font-size: 26px!important; line-height: 1.25!important; overflow-wrap: anywhere!important}',
    'html body:not(#_):not(#__) main.xgt .qh h2.same{display: none!important}',
    'html body:not(#_):not(#__) main.xgt .qh h2{font-size: 21px!important; line-height: 1.3!important}',
    'html body:not(#_):not(#__) main.xgt .row .r{max-width: 34vw!important}',
    'html body:not(#_):not(#__) main.xgt .row[data-e] > .r:last-of-type{grid-column: 1 / -1!important; max-width: none!important; text-align: left!important}',
    'html body:not(#_):not(#__) main.xgt .row[data-e] > span:nth-of-type(2){grid-column: 1 / -1!important}',
    'html body:not(#_):not(#__) main.xgt .mut.sm:has(+ .pl){display: none!important}',
    'html body:not(#_):not(#__) main.xgt .pl{gap: 4px 14px!important}',
    'html body:not(#_):not(#__) main.xgt .pl .tr{height: 44px!important}',
    'html body:not(#_):not(#__) main.xgt .pl .tr input{height: 44px!important; touch-action: pan-y!important}',
    'html body:not(#_):not(#__) main.xgt .pl .t{flex: 1 0 100%!important; text-align: left!important}',
    'html body:not(#_):not(#__) main.xgt .sc{margin-left: -20px!important; margin-right: -20px!important; border-radius: 0!important; border-width: 1px 0!important; max-height: 60vh!important; max-height: 60dvh!important; overflow-x: hidden!important}',
    'html body:not(#_):not(#__) main.xgt :is([data-check], [data-hand], [data-finish], [data-build], [data-savemark], [data-score]){width: 100%!important; min-height: 48px!important}',
    'html body:not(#_):not(#__) main.xgt .act:has(> [data-go]){display: grid!important; grid-template-columns: 1fr 1fr!important; gap: 12px!important}',
    'html body:not(#_):not(#__) main.xgt [data-go]{width: 100%!important; min-height: 48px!important; padding: 8px 6px!important}',
    'html body:not(#_):not(#__) main.xgt :is(input:not([type=range]):not([type=checkbox]):not([type=radio]), textarea){font-size: 16px!important}',
    'html body:not(#_):not(#__) main.xgt .op label{min-height: 50px!important; touch-action: manipulation!important}',
    'html body:not(#_):not(#__) main.xgt :is(p, li, span, b, h2, h3){overflow-wrap: break-word!important}',
    'html body:not(#_):not(#__) main.xgt .gap button{max-width: 100%!important; min-height: 40px!important}',
    'html body:not(#_):not(#__) main.xgt .sts .mv{grid-template-columns: repeat(auto-fit, minmax(84px, 1fr))!important}',
    'html body:has(main.xgt) .lg-theme{max-width: calc(100vw - 40px)!important; box-sizing: border-box!important; flex-wrap: wrap!important}',
    '}'].join('');
  var LAT = /^(lat|k3\w+)$/, D_ = /^dictation$/, T = [
    // Dictation: one way in to the instructions (the tutorial), no paragraph above the questions
    [D_, 'How to use Dictation – quick tutorial', 'How Dictation works'],
    [D_, "'<details><summary>Instructions</summary>' + guideHtml() + '</details></div>' + tabs + kinds +", "'</div>' + tabs + kinds +"],
    [D_, "'<div class=\"intro\">' + intro(S.level, S.kind) + '</div>' +", "'' +"],
    [D_, "'Your ' + LEVEL[S.level] + ' grade, from your first attempt at every question you have done: <b>' + T.got + ' out of ' + T.out + '</b>' + (S.scales && S.scales[S.level] ? ' (' + esc(S.scales[S.level].paper) + ').' : '.')", "'<b>' + T.got + ' of ' + T.out + '</b> marks on first attempts'"],
    [D_, "': first attempts <b>' + got + ' out of ' + out + '</b>.'", "': <b>' + got + ' of ' + out + '</b>'"],
    [D_, "'<p class=\"note\">' + B.total + (B.total === 1 ? ' pupil' : ' pupils') + ' on this board.</p>'", "''"],
    [D_, 'Only your first attempt at each question counts (this week: first attempts since Monday). The top 10 are shown, plus your own place.', 'First attempts only.'],
    // Dictation: a playing cut short (another app opened, the names ticked) no longer leaves Play stuck and the answers locked.
    // All five go together, so they are made only if the page has every one
    [D_, [["playing = []; timers.forEach(clearTimeout); timers = []; }", "playing = []; timers.forEach(clearTimeout); timers = []; playOver(); }\n  // the end of a playing, whether it ran out or was stopped (another app opened, the rhythm clapped): the Play button and the answer pad always come back\n  var OVER = null; function playOver() { var f = OVER; OVER = null; if (f) f(); }"],
      ["c.plays++; btn.disabled = true; btn.textContent = 'Playing…';\n    timers.push(setTimeout(function () {\n      if (S.cur !== c) return; c.heard = true;", "c.plays++; c.on = true; btn.disabled = true; btn.textContent = 'Playing…';\n    OVER = function () {\n      c.on = false; if (S.cur !== c) return; c.heard = true; btn = $('#play') || btn;"],
      ["pad.classList.remove('locked');\n    }, (t - a.currentTime) * 1000 + 200));", "pad.classList.remove('locked');\n    };\n    timers.push(setTimeout(playOver, (t - a.currentTime) * 1000 + 200));"],
      ["id=\"play\"' + (c.maxPlays && c.plays >= c.maxPlays ? ' disabled'", "id=\"play\"' + (c.on || c.maxPlays && c.plays >= c.maxPlays ? ' disabled'"],
      ["var playLbl = c.maxPlays ?", "var playLbl = c.on ? 'Playing…' : c.maxPlays ?"]]],
    // Vocabulary: the app's own bar and title, and the games by name
    [/^vocab$/, '<header><div class="row"><h1>GCSE Music <span>Vocabulary</span> Games</h1>', '<div class="smma-bar"><div class="in"><img class="smma-logo" src="https://www.smmacademy.org/images/logo.png" alt="St Mary Magdalene Academy"></div></div><header hidden style="display:none"><div class="row">'],
    [/^vocab$/, '<main>\n<div class="label">Element (MADTSHIRT)</div>', '<main>\n<h1>Vocabulary</h1>\n<div class="label">Element</div>'],
    [/^portal$/, '<b>Music Portal</b>', ''],
    [/^live$/, '<h1>SMMA Live Quiz</h1><p class="note">Set-work questions, played live in class or as a challenge. Practice only: it never counts towards your set-work grades.</p>', '<h1>Live Quiz</h1>'],
    [/^live$/, '<a id="homeA" href="#">Menu</a>', '<a id="homeA" href="#">Home</a>'],
    [/^live$/, '<p class="note">Type the PIN on the board.</p>', ''],
    [/^vocab$/, ",desc:'Work through every term in the element until each is mastered (multiple choice and written).'}", ",desc:''}"],
    [/^vocab$/, ",desc:'10 multiple-choice questions, as in Section A: pick the one correct box.'}", ",desc:''}"],
    [/^vocab$/, ",desc:'10 written answers: read the description, name the term.'}", ",desc:''}"],
    [/^vocab$/, ",desc:'Set-work and unfamiliar-listening questions in the four commonest Pearson question types.'}", ",desc:''}"],
    [/^vocab$/, ",desc:'Pick a set work: a mixed round of its terms, exam questions and guide-sheet facts.'}", ",desc:''}"],
    [/^vocab$/, ",desc:'Every example on the guide sheets: styles, moods, structures, chords, keys and wider listening.'}", ",desc:''}"],
    [/^vocab$/, ",desc:'Section B technique: AO3/AO4, mark levels, vocabulary upgrades and an essay builder.'}", ",desc:''}"],
    [/^vocab$/, ",desc:'Pair 6 terms with their meanings against the clock.'}", ",desc:''}"],
    [/^vocab$/, ",desc:'Revise every term, sorted by element.'}", ",desc:''}"],
    [LAT, '<p class="note">Each game practises one part of your Autumn LAT. A quarter of the questions are multiple choice; for the rest you type the answer, put things in order or build the rhythm.</p>', ''],
    [LAT, '<b>${esc(GAMES[g].title)}</b><span>${esc(by)}</span>', '<b>${esc(GAMES[g].title)}</b>'],
    [LAT, '<p class="note">Each game opens in its own window. Come back to this page to see your progress.</p>', ''],
    [LAT, 'Ranked by the percentage of questions right first time, across all seven games. You join a board once you have answered ${lb.min} questions in that period.', 'Answer ${lb.min} questions to join.'],
    [LAT, 'background:#fff6d6;color:#111', 'color:var(--accent-ink)'],
    [LAT, 'Your answers are saved to your school account and your teacher can see them. Play again to practise – your first answer to each question is the one that counts.', 'Your first answer to each question is the one that counts.'],
    // GCSE Exam Trainer: a name for its phone layout (PHONE, above), and no second copy of the set work's name above its own question
    [/^gcseexam$/, '<style>.btn{font-size:15px}</style>', '<style>.btn{font-size:15px}</style><style>' + PHONE + '</style>'],
    [/^gcseexam$/, '<main class="wrap" id="app">', '<main class="wrap xgt" id="app">'],
    [/^gcseexam$/, "<h2>${paper?'Question '+no", "<h2${!paper&&V&&V.title===D.work[q.g].t?' class=\"same\"':''}>${paper?'Question '+no"],
    [/^gcseexam$/, '<p class="mut">Past-paper answers are marked from Pearson’s mark schemes, box by box.</p>', ''],
    [/^gcseexam$/, '<p class="mut">Most often asked first. Each one opens with how to answer it.</p>', ''],
    [/^gcseexam$/, "o.y+(o.y===1?' part':' parts')+' in the papers since 2018'", "''"],
    [/^gcseexam$/, 'Questions 1 to 6 of a real paper, marked at the end. Questions that need you to read or write notation are left out. Practise Question 7 on the <a href="${esc(DICT)}">Dictation page</a>.', 'Questions 1 to 6, marked at the end. Question 7 is under <a href="${esc(DICT)}">Dictation</a>.'],
    [/^gcseexam$/, 'Plan your comparison, write it, then hand it in. Your teacher marks it out of 12.', 'Your teacher marks it out of 12.'],
    [/^sectiona$/, 'Questions 1 to 3. Choose a set work, then practise its question types or its past-paper questions. Every answer is marked from Pearson’s mark schemes.', ''],
    [/^sectiona$/, '<span>${p} from past papers, ${Q.length-p} for practice</span>', ''],
    [/^sectiona$/, '<p class="lead">Every past essay on this set work. Each one has a sorting task, a paragraph with gaps, a recall test, a planner and a page to write on.</p>', ''],
    [/^sectiona$/, '<p class="lead">Most often asked first. Choose one to see how to answer it.</p>', ''],
    [/^sectiona$/, '<span>${s.past} from past papers, ${s.prac} for practice</span>', ''],
    [/^sectiona$/, '<p class="lead">The whole Anthology score. Turn the pages with the buttons; your page is remembered for the questions too.</p>', ''],
    [/^essaybuilder$/, '<p>Every essay set on your set works since 2018, with the points from Pearson’s mark schemes.</p>', ''],
    [/^portal$/, 'Heard something interesting? Share a YouTube link with a note on why you chose it.', 'Share a YouTube link and say why you chose it.'],
    [/^portal$/, '<p class="lab c">My work</p><h2>Submissions and feedback</h2>', '<h2>My work</h2>'],
    [/^portal$/, '<p class="lab c">Tasks</p><h1>What pupils can submit</h1>', '<h1>Tasks</h1>'],
    [/^deepcuts$/, '<p class="note2">Any correct answer counts. Go for one you think few others will say.</p>', ''],
    [/^staff$/, 'Choose a class, then a pupil: flight path, predicted grade, homework, games and sign-ins', 'Choose a class, then a pupil.'],
    [/^home$/, '<div class="sub">% right first time · Pearson boundaries</div>', ''],
    [/^home$/, '<div class="sub">Your lowest areas so far</div>', ''],
    [/^home$/, '<div class="sub">Pearson-style melodic and rhythmic dictation</div>', ''],
    [/^portal$/, "<h1>${greet()}, ${H(p.name.split(' ')[0])}</h1>", '<h1>Hand in work</h1>'],
    [/^portal$/, "<h1>${greet()}, ${H(B.cfg.teacherName.replace(/^Mr\\s+/,'Mr '))}</h1>", '<h1>Handed-in work</h1>'],
    [/^essaybuilder$/, 'These points come from Pearson’s mark scheme for this question. Choose the element each one belongs to.', 'Choose the element for each point.'],
    [/^essaybuilder$/, 'Each missing word is one of Pearson’s points for this question.', ''],
    // the teacher home writes into the line removed above; without this it stops half drawn
    [/^home$/, "secs[0].querySelector('.sub').textContent='Open a class to see each pupil';", ''],
    // the set-work views of the A level trainer had no way home
    [/^sectiona$/, "$('#asb').innerHTML=(`<button type=\"button\" class=\"asw\"", "$('#asb').innerHTML=(HOME?`<a class=\"fback\" href=\"${esc(HOME)}\">Home</a>`:'')+(`<button type=\"button\" class=\"asw\""],
    [/^home$/, 'The list is at the top of the Staff area', 'Open Pupils to see the list']
  ];
  window.SMMA_TRIM = function (g, html) { try { T.forEach(function (t) { if (!t[0].test(g || 'home')) return; var all = Array.isArray(t[1]) ? t[1] : [[t[1], t[2]]];
    if (all.length > 1 && !all.every(function (p) { return html.indexOf(p[0]) >= 0; })) return; all.forEach(function (p) { html = html.split(p[0]).join(p[1]); }); }); } catch (e) {} return html; };
})();
