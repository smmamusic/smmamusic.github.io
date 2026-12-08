# Year-group access – fixes for Apps Script (audit of 8 December 2026)

Audit of the Apps Script project "SMMA Listening Games" (editor copy read on 8 December 2026; deployment version 166).
Rule: A level material only for Years 12–13, GCSE only for Years 10–11, KS3 only for Years 7–8. Staff and test accounts
(TEACHERS, HUB.TEST_ACCOUNTS) are exempt. Every public function (no trailing `_`) can be called by any signed-in user,
from any page with `google.script.run` and from the app's data bridge (`?g=rpc`, Automation.gs `autoRpcPage_`), so each
one must check the year group or role itself.

Line numbers are the line on which the function starts in the editor copy.

## Passed (server-side check in place)

| Area | Functions | Check |
|---|---|---|
| Set-work games (Code.gs) | getAudio 556, getScore 569, submit 578 (submit0_ 589), getMyReport 820, downloadMyReport 826, finishGame 835, getLeaderboard 1265, getMissedTests 1555, getTests 1565, startTest 1591, submitTest 1601, startRedo 1651, startTestRedo 1666 | `ksGate_(G.level)` (Code.gs 293): year must be known and must match |
| Y13 set-work OOLA (Code.gs) | getOola 1743, startOola 1760, finishOola 1767, submitOola 1774, redoOola 1682 | needProfile, then `ksBlock_('alevel')`; `ksGate_('alevel')` |
| KS3 games (Lat.gs) | getLat 50, getLatAudio 60, submitLat 69 | `latWho_` 42 (KS3 only) |
| Note game (Notes.gs) | getNotes 112, startNotes 131, submitNotes 141, finishNotes 166 | needProfile then `ksBlock_('ks3')`; `ksGate_('ks3')` |
| Y12 OOLA (Oola12.gs) | saveOola12Draft 60, getOola12 222, startOola12 227, lockOola12 236, getOola12Audio 269, getOola12Score 289, resetOola12 299 | `o12Who_` 46 (Year 12 only) |
| Y13 Theory OOLA (Oola13.gs) | saveOola13tDraft 64, getOola13t 140, startOola13t 145, lockOola13t 153, nextOola13t 172, getOola13tAudio 197 / getOola13tScore 198 (via o13Asset_ 186), resetOola13t 200 | `o13Who_` 39 (Year 13 only) |
| Harmony and Tonality (Theory.gs) | 76–284 (all pupil calls) | `thWho_` 51 (A level only) |
| Interactive Games (Puzzles.gs) | getPuzzleMenu 31, getPuzzleSet 42, getPuzzleWords 51 | `pzWho_` 23 (own key stage's set works only) |
| Music Krillion (DeepCuts.gs) | getDeepCuts 552, dcSaveAnswer 567, dcSaveAnswers 582, dcFinish 605 | `dcWho_(lv)` 463 |
| Composition Planner (Compose.gs) | getCompose 73, saveCompose 85, submitComposeQuiz 114, resetCompose 177 | `cpWho_` 25 (GCSE only) |
| Vocabulary Games (Vocab.gs) | saveVocab 34; page via doGetMain_ | `vbWho_` 13 (GCSE only) |
| Live Quiz (LiveQuiz.gs) | lqBoot 55 (pupils never get the question file), lqCreate 81 (staff), lqHost 112 / lqAct 121 / lqSave 155 / lqPic 228 (`lqHostCheck_` 102: host or teacher), lqJoin 183, lqSelfQ 254, lqSelfBoard 295 (`lqKs_` 41), lqPoll 200 / lqAnswer 214 (only players on the game's roster), lqSelfAnswer 268 / lqSelfSave 283 (only a run started by lqSelfQ), lqCloseChallenge 303 | as listed |
| Lesson questions (LessonQuestions.gs) | getLessonBoot 33, getLessonAudio 62, submitLesson 75; setLessonOpen 51, getLessonLive 95 (staff) | `ksGate_`, `lessonGate_` 59, `lessonStaff_` 16 |
| Teacher lessons (TeacherLesson.gs) | getTeacherLessons 161, getLesson 186, lessonAudio 213, lessonScore 214, lessonFile 215, saveLessonTally 221, makeLessonReport 228 | `owner_` / `teacher_` (LESSON_OWNERS) |
| Disputes and leaderboards (Disputes.gs) | getDisputes 55, decideDispute 67 (`dispOwner_`); getAllLeaderboards 136 (own key stage only; nothing for an unknown year) | as listed |
| Mirror and owner tools (Code.gs) | getLive 1396, devPupils 2254, getMenuAs 2264, saveFeedback 2272, sendFeedbackNow 2323, setMirror 2355, getMenusAs 2379 | TEACHERS / `fbOwner_` 2241; `mirrorTarget_` 2344 is teacher-only and mirrored writes are refused (MIRROR_BLOCK) |
| Portal (Portal.gs) | ptSaveMarks 305, ptSaveTask 325 | `ptIsTeacher_` 237 |

## Gaps and the fix for each

### 1. getBoot (Code.gs 469) – questions and answer keys to a pupil whose year group is not known (IMPORTANT)

`ksBlock_` (Code.gs 286) returns `null` when the year is unknown, and the lock line in getBoot also skips pupils without a
saved year. So a signed-in pupil who is not on the Register, or whose Register row has no year group, receives the whole
question list of **any** game, GCSE or A level, including each question's scrambled answer key (`k: ob_(…)`). The page then
shows the "Tell us who you are" form, but the questions have already been sent. Fix: send no questions until the year is
known. The page already handles this (Index.html: `if(b.needProfile) return showProfile(…)`, then calls getBoot again).

Before (Code.gs, getBoot, after `const locked = ksBlock_(G.level, email);`):

```js
  if (locked && !(email && !isTest_(email) && !(r && r.year))) return { locked: locked, title: d.title || CONFIG.TITLE, subtitle: d.subtitle || '', gid: G.id, level: G.level, home: siteLink_('home') };
```

After (one line added below it):

```js
  if (locked && !(email && !isTest_(email) && !(r && r.year))) return { locked: locked, title: d.title || CONFIG.TITLE, subtitle: d.subtitle || '', gid: G.id, level: G.level, home: siteLink_('home') };
  if (email && !staff_(email) && !isTest_(email) && !(r && r.year)) return { needProfile: true, email: email, name: name, cls: cls, classes: classCodes_(), title: d.title || CONFIG.TITLE, subtitle: d.subtitle || '', gid: G.id, level: G.level, rounds: [], questions: [], progress: {}, redo: {}, scale: scale_(dG) };   // 8 Dec 2026: year group not known yet – no questions or answer keys until it is
```

Check before deploying: `setProfile` (Code.gs 1943) must clear the `who:<email>` cache that `hubWho_` keeps for 10 minutes,
otherwise the second getBoot after the form still sees no year. (Not yet confirmed in this audit.)

### 2. getMenu_ (Code.gs 1210) – every key stage listed for a pupil whose year is not known (minor)

`n` is 0 both for staff and for a pupil with no known year, and `!n || …` then lists every game. The app shows the
profile form instead of the menu (needProfile), so nothing opens, but the list itself should be empty.

Before:

```js
  const n = staff_(email) ? 0 : yearOfWho_(who);   // key-stage lock (12 Nov 2026): pupils see only their own key stage's games
  const shown = n ? games.filter(g => ksOk_(g.level, n)) : games;
```

After:

```js
  const all = staff_(email) || isTest_(email), n = all ? 0 : (yearOfWho_(who) || -1);   // 8 Dec 2026: -1 = pupil, year not known yet: nothing listed
  const shown = n ? games.filter(g => ksOk_(g.level, n)) : games;
```

(`ksOk_(level, -1)` is always false, so every `!n || ksOk_(…)` flag in the returned object becomes false for that pupil;
`needProfile` is unchanged. The menu in the app, menu.js, only draws key-stage tabs for the levels getMenu returns.)

### 3. Maintenance functions any pupil can run (IMPORTANT)

These public functions have no teacher check, so any signed-in pupil can run them through `google.script.run` or the
app's data bridge. Some change or rebuild results, send emails or return other pupils' data
(`checkLatLeaderboards` returns the KS3 leaderboards, pupil names included, to anyone):

- AppSignIn.gs: smmaAppTest 87
- Automation.gs: rvRefresh 34, installAutomation 111
- Code.gs: setup 168, importPathetique 193, importWenlock 194, mergePsycho 223, discountWrongYears 307, reorgResults 389,
  refreshReports 865, setupMenuCache 1209, dailyPrompts 1882 (sends emails), migrateV11 1902, loadClassCodes 1942,
  satchelRoster 2068, satchelRematch 2215
- Compose.gs: setupCompose 183 · DeepCuts.gs: dcReloadGcse 449, dcRescoreDives 621, setupDeepCuts 634
- Disputes.gs: warmLeaderboards 153, installLeaderboardWarmer 154
- HealthCheck.gs: nightlyHealthCheck 15, runHealthCheckNow 40, installHealthCheck 47
- Lat.gs: setupLat 104, checkLatLeaderboards 160 · Notes.gs: checkKs3Leaderboards 252
- Oola12.gs: remarkOola12 277, setupOola12 305 · Oola13.gs: setupOola13t 206 · Puzzles.gs: setupPuzzles 62
- Remark.gs: fullRebuild 16, stageApplyBanks 19, remarkAll 83, remarkDryRun 119, remarkRun 120, rmSnapshot 131,
  rmCompare 137, rmWriteExaminer 163, rmPlanX 173
- Safe.gs: drainAll 96, installDrainTrigger 108 (drainInbox 107 stays open: the pupil pages call it)
- Theory.gs: setupTheory 290, remarkTheory 304, importTheory 316 · Tidy.gs: tidyRegisters 20

Fix: add this helper once (Code.gs, next to `fbOwner_`):

```js
// 8 Dec 2026: maintenance jobs – the teacher account, a time trigger or the editor only; never a pupil (google.script.run / app bridge)
function adminOnly_() { const e = String(realEmail_() || '').toLowerCase(); if (e && TEACHERS.indexOf(e) < 0) throw new Error('This is for the teacher account only.'); }
```

and make `adminOnly_();` the first statement of each function above, e.g.

```js
function setup() {
  adminOnly_();
  const out = [];
```

Time triggers run as the account that installed them (the teacher account, which is in TEACHERS) or with no user, so
they keep working. If the triggers were installed from an account that is not in TEACHERS, add that account to TEACHERS first.

## Still to confirm (the editor could not be read again before this report)

- `doGetMain_` routes reachable through `smmaAppPage` (AppSignIn.gs 69) and doGet: `view=satchel` (`satchelText_`),
  `view=lesson` (`lessonPage_`), `g=portal` (`ptPage_` / `ptBoot` 260, `ptSubmit` 285): check that each returns another
  pupil's data or staff pages only to TEACHERS.
- Home.gs public functions (hmHome 12, hmSaveNotes 49, stData 403 … lmSetStatus 626, cxImport 345): role checks run
  through `staff_` / `lmAllowed_`; confirm each one throws for a pupil before it reads anything.
- What remarkDryRun, rmCompare and nightlyHealthCheck return (pupil figures?) – covered by fix 3 either way.
