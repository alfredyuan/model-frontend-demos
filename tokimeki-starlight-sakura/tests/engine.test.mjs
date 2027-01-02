// Thorough unit & full-playthrough tests for js/engine.js.
// Run: node tests/engine.test.mjs
//
// js/story_data.js is written by a parallel agent. If it is absent, this
// runner temporarily symlinks tests/stub_story_data.js into place, and
// always removes that symlink again before exiting — a real
// js/story_data.js is never touched.

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const enginePath = path.join(root, 'js', 'engine.js');
const storyPath = path.join(root, 'js', 'story_data.js');
const stubPath = path.join(root, 'tests', 'stub_story_data.js');

let createdLink = false;
let linkedStubIsOurs = false;
try {
  const stat = fs.lstatSync(storyPath);
  if (stat.isSymbolicLink() && path.resolve(path.dirname(storyPath), fs.readlinkSync(storyPath)) === stubPath) {
    linkedStubIsOurs = true; // leftover from an interrupted earlier run
  }
} catch {
  fs.symlinkSync(stubPath, storyPath);
  createdLink = true;
  linkedStubIsOurs = true;
}

// --- tiny assertion harness -------------------------------------------------
let passed = 0;
let failed = 0;
const failures = [];
function ok(cond, name) {
  if (cond) { passed += 1; } else { failed += 1; failures.push(name); console.error(`  ✗ ${name}`); }
}
function eq(actual, expected, name) {
  ok(Object.is(actual, expected), `${name} (expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)})`);
}
function deepEq(actual, expected, name) {
  ok(JSON.stringify(actual) === JSON.stringify(expected), `${name} (expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)})`);
}
function section(name) { console.log(`\n■ ${name}`); }

let engine;
let story;
try {
  // 0. Syntax + import hygiene (checked from source, before loading).
  section('module hygiene');
  const check = spawnSync(process.execPath, ['--check', enginePath], { encoding: 'utf8' });
  eq(check.status, 0, 'node --check js/engine.js passes');
  const src = fs.readFileSync(enginePath, 'utf8');
  const froms = [...src.matchAll(/from\s+'([^']+)'/g)].map((m) => m[1]);
  ok(froms.length >= 1 && froms.every((f) => f === './story_data.js'), 'engine imports ONLY from ./story_data.js');
  ok(!/\brequire\s*\(/.test(src), 'engine uses no require()');
  ok(!/\bdocument\b/.test(src) && !/\bwindow\b/.test(src), 'engine has zero DOM references');
  ok(/typeof localStorage !== ['"]undefined['"]/.test(src), 'localStorage access is typeof-guarded');

  engine = await import(pathToFileURL(enginePath).href);
  story = await import(pathToFileURL(storyPath).href);
  const E = engine;
  const S = story;

  const fresh = (opts = {}) => E.createNewGame({ seed: 42, ...opts });
  function runWeeks(state, action, n, collect) {
    let last = null;
    for (let i = 0; i < n; i += 1) {
      const a = typeof action === 'function' ? action(state, i) : action;
      last = E.executeWeeklyAction(state, a);
      if (collect) collect.push(...last.triggeredScenes);
    }
    return last;
  }
  function scenesAtWeek(targetWeek, mutator, action = 'rest') {
    const s = fresh();
    s.week = targetWeek - 1;
    if (mutator) mutator(s);
    return E.executeWeeklyAction(s, action).triggeredScenes;
  }
  const eventKeys = (scenes) => scenes.map((sc) => sc.meta?.eventKey).filter(Boolean);

  // 1. Constants & exports ---------------------------------------------------
  section('constants & exports (CONTRACTS §1/§4)');
  eq(E.TOTAL_WEEKS, 144, 'TOTAL_WEEKS = 144');
  eq(E.WEEKS_PER_MONTH, 4, 'WEEKS_PER_MONTH = 4');
  deepEq(E.VISIBLE_HEROINES, ['shion', 'hina', 'kanade', 'reina', 'akira', 'yukari', 'natsuki'], 'VISIBLE_HEROINES (V2 dynamic from CHARACTERS)');
  eq(E.HIDDEN_HEROINE, 'haruka', 'HIDDEN_HEROINE = haruka');
  deepEq(E.HEROINE_IDS, [...E.VISIBLE_HEROINES, 'haruka'], 'HEROINE_IDS = visible + haruka');
  ok(!E.VISIBLE_HEROINES.includes('haruka') && !E.VISIBLE_HEROINES.includes('kenta'), 'haruka/kenta never visible heroines');
  deepEq(E.STAT_KEYS, ['arts', 'science', 'culture', 'sports', 'misc', 'charm', 'guts', 'stress', 'club'], 'STAT_KEYS = 9 stats');
  deepEq(E.ACTION_KEYS, ['study_arts', 'study_science', 'practice_culture', 'train_sports', 'groom_charm', 'read_misc', 'club_activity', 'rest'], 'ACTION_KEYS = 8 commands');
  deepEq(E.DATE_LOCATIONS, ['park', 'seaside', 'amusement', 'campus', 'shrine', 'aquarium', 'cinema', 'cafe'], 'DATE_LOCATIONS (8 spots)');
  eq(E.BG_PATHS.bg_campus_spring, 'assets/backgrounds/bg_campus_spring.webp', 'BG_PATHS formula');
  eq(E.BG_PATHS.bg_aquarium, 'assets/backgrounds/bg_aquarium.webp', 'BG_PATHS aquarium (V2)');
  eq(E.BG_PATHS.bg_cinema, 'assets/backgrounds/bg_cinema.webp', 'BG_PATHS cinema (V2)');
  eq(E.BG_PATHS.bg_cafe_street, 'assets/backgrounds/bg_cafe_street.webp', 'BG_PATHS cafe street (V2)');
  eq(E.CG_PATHS.cg_haruka_hallway, 'assets/cg/cg_haruka_hallway.webp', 'CG_PATHS formula');
  for (const cg of ['cg_shion_confession', 'cg_hina_bento', 'cg_kanade_library', 'cg_reina_sunset', 'cg_akira_lab', 'cg_yukari_tea', 'cg_natsuki_pool', 'cg_haruka_confession']) {
    eq(E.CG_PATHS[cg], `assets/cg/${cg}.webp`, `CG_PATHS ${cg} (V2)`);
  }
  for (const fn of ['createNewGame', 'getCalendarInfo', 'getAvailableActions', 'executeWeeklyAction', 'callKenta', 'callHeroineForDate', 'startScheduledDate', 'resolveSceneChoice', 'resolveGraduation', 'getGalleryStatus', 'unlockGalleryItem', 'saveGame', 'loadGame', 'exportSaveCode', 'importSaveCode', 'resolvePostDateWalk', 'resolveDelinquentBattle', 'resolveSportsDash', 'resolveWalkHome', 'resolveBirthdayGift', 'resolveIncomingCall']) {
    eq(typeof E[fn], 'function', `export ${fn} is a function`);
  }
  ok(Array.isArray(S.HARUKA_ACTS) && S.HARUKA_ACTS.length === 12, 'story data provides HARUKA_ACTS[0..11] (12 acts)');
  ok(S.DATE_SCENES && E.VISIBLE_HEROINES.every((id) => E.DATE_LOCATIONS.every((loc) => S.DATE_SCENES[id]?.[loc]?.friendly && S.DATE_SCENES[id]?.[loc]?.heartbeat)), 'story data provides 7x8x2 tiered DATE_SCENES');
  ok(typeof S.getDateScene === 'function' && S.getDateScene('shion', 'park', 'heartbeat') === S.DATE_SCENES.shion.park.heartbeat, 'story data getDateScene(id, loc, tier)');
  ok(Array.isArray(S.GIFTS) && S.GIFTS.length >= 10, 'story data GIFTS >= 10');
  ok(S.SIGNATURE_CG_EVENTS && E.VISIBLE_HEROINES.every((id) => S.SIGNATURE_CG_EVENTS[id]), 'SIGNATURE_CG_EVENTS for all 7 visible');
  ok(S.GALLERY_META.length === 61 || S.GALLERY_META.length === 19, 'GALLERY_META = 61 (V3) or 19 (V2)');

  // 2. Calendar ---------------------------------------------------------------
  section('calendar (Apr 1996 W1 -> Mar 1999 W4)');
  let cal = E.getCalendarInfo(0);
  eq(cal.year, 1, 'week0 school year 1'); eq(cal.calendarYear, 1996, 'week0 calendar 1996');
  eq(cal.month, 4, 'week0 April'); eq(cal.weekOfMonth, 1, 'week0 W1');
  eq(cal.season, 'spring', 'week0 spring'); eq(cal.progressPct, 0, 'week0 progress 0');
  ok(cal.label.includes('1996') && cal.label.includes('4月'), 'week0 label mentions 1996 April');
  cal = E.getCalendarInfo(4);
  eq(cal.month, 5, 'week4 May'); eq(cal.weekOfMonth, 1, 'week4 May W1');
  cal = E.getCalendarInfo(47);
  eq(cal.year, 1, 'week47 still year 1'); eq(cal.month, 3, 'week47 March'); eq(cal.calendarYear, 1997, 'week47 calendar 1997');
  cal = E.getCalendarInfo(48);
  eq(cal.year, 2, 'week48 year 2'); eq(cal.month, 4, 'week48 April'); eq(cal.calendarYear, 1997, 'week48 calendar 1997');
  cal = E.getCalendarInfo(143);
  eq(cal.year, 3, 'week143 year 3'); eq(cal.month, 3, 'week143 March');
  eq(cal.calendarYear, 1999, 'week143 calendar 1999'); eq(cal.weekOfMonth, 4, 'week143 W4');
  cal = E.getCalendarInfo(144);
  eq(cal.progressPct, 100, 'week144 (graduation) progress 100'); eq(cal.year, 3, 'week144 clamps to year 3');
  eq(E.getCalendarInfo(13).season, 'summer', 'July is summer');
  eq(E.getCalendarInfo(27).season, 'autumn', 'October is autumn');
  eq(E.getCalendarInfo(37).season, 'winter', 'January is winter');
  eq(E.getCalendarInfo(37).bgm, 'winter', 'winter bgm key');
  ok(Object.hasOwn(E.BG_PATHS, E.getCalendarInfo(0).seasonBg), 'seasonBg is a valid BG key');
  eq(E.getCalendarInfo(72).progressPct, 50, 'week72 progress 50%');

  // 3. New game, blood/club bonuses, clamping bases ---------------------------
  section('createNewGame');
  const g0 = fresh();
  eq(g0.week, 0, 'new game starts week 0');
  eq(g0.playerName, '林 悠真', 'default player name');
  eq(g0.bloodType, 'O', 'default blood type O');
  eq(g0.club, 'literature', 'default club literature');
  eq(g0.heroines.shion.met, true, 'shion met at start');
  ok(['hina', 'kanade', 'reina', 'akira', 'yukari', 'natsuki'].every((id) => g0.heroines[id].met === false), 'other 6 heroines unmet at start');
  ok(E.VISIBLE_HEROINES.every((id) => g0.heroines[id]), 'state.heroines has all 7 visible records');
  eq(g0.incomingCall, null, 'incomingCall starts null (V2)');
  eq(g0.postDateWalkAvailable, false, 'postDateWalkAvailable starts false (V2)');
  eq(g0.pendingMiniGame, null, 'pendingMiniGame starts null (V2)');
  eq(g0.haruka.actIndex, 0, 'haruka actIndex 0 at start');
  eq(g0.stats.stress, 0, 'stress starts 0');
  ok(E.STAT_KEYS.every((k) => typeof g0.stats[k] === 'number'), 'all 9 stats present');
  ok(JSON.parse(JSON.stringify(g0)).stats.arts === g0.stats.arts, 'state is JSON-serializable');
  const gA = E.createNewGame({ bloodType: 'A', club: 'literature', seed: 1 });
  const gO = E.createNewGame({ bloodType: 'O', club: 'literature', seed: 1 });
  ok(gA.stats.arts > gO.stats.arts && gA.stats.science > gO.stats.science, 'blood A boosts arts/science');
  ok(gO.stats.sports > gA.stats.sports && gO.stats.guts > gA.stats.guts, 'blood O boosts sports/guts');
  const gTrack = E.createNewGame({ bloodType: 'O', club: 'track', seed: 1 });
  ok(gTrack.stats.sports > gO.stats.sports && gTrack.stats.club >= 10, 'track club boosts sports + club stat');
  const gArt = E.createNewGame({ bloodType: 'B', club: 'art', seed: 1 });
  ok(gArt.stats.culture > gO.stats.culture, 'art club boosts culture');
  eq(E.createNewGame({ playerName: '  ', bloodType: 'X', club: 'nope', seed: 1 }).bloodType, 'O', 'invalid blood/club fall back safely');

  // 4. Deterministic PRNG -------------------------------------------------------
  section('deterministic seeded PRNG');
  const seq = ['study_arts', 'train_sports', 'read_misc', 'rest', 'club_activity', 'study_science'];
  const d1 = fresh({ seed: 1234 }); const d2 = fresh({ seed: 1234 });
  for (let i = 0; i < 30; i += 1) { E.executeWeeklyAction(d1, seq[i % seq.length]); E.executeWeeklyAction(d2, seq[i % seq.length]); }
  deepEq(d1.stats, d2.stats, 'same seed + same actions => identical stats');
  deepEq(d1.heroines, d2.heroines, 'same seed => identical heroines');
  eq(d1.haruka.actIndex, d2.haruka.actIndex, 'same seed => identical haruka progress');
  // Save/export in the middle must not disturb the random sequence.
  const c1 = fresh({ seed: 99 });
  runWeeks(c1, (s, i) => seq[i % seq.length], 10);
  const restored = E.importSaveCode(E.exportSaveCode(c1));
  runWeeks(c1, (s, i) => seq[(i + 10) % seq.length], 10);
  runWeeks(restored, (s, i) => seq[(i + 10) % seq.length], 10);
  deepEq(restored.stats, c1.stats, 'export/import mid-run preserves PRNG continuation');

  // 5. Weekly actions ------------------------------------------------------------
  section('weekly actions');
  const actions = E.getAvailableActions(fresh());
  eq(actions.length, 8, '8 weekly actions available');
  deepEq(actions.map((a) => a.id), E.ACTION_KEYS, 'action ids match ACTION_KEYS');
  ok(actions.every((a) => a.label && a.icon && a.desc && a.primaryStat && typeof a.stressDelta === 'number'), 'each action has label/icon/desc/primaryStat/stressDelta');

  const w1 = fresh();
  const beforeArts = w1.stats.arts;
  const r1 = E.executeWeeklyAction(w1, 'study_arts');
  eq(w1.week, 1, 'executeWeeklyAction advances exactly one week');
  ok(['great', 'success', 'fail'].includes(r1.outcome), 'study outcome is great/success/fail');
  ok(w1.stats.arts > beforeArts, 'study_arts raises arts (even on fail, +effort)');
  eq(r1.deltas.arts, w1.stats.arts - beforeArts, 'returned deltas match actual arts change');
  ok(typeof r1.logText === 'string' && r1.logText.length > 0, 'logText present');
  ok(Array.isArray(r1.triggeredScenes), 'triggeredScenes is an array');
  eq(r1.isGraduation, false, 'not graduation at week 1');

  const wRest = fresh(); wRest.stats.stress = 60;
  const rRest = E.executeWeeklyAction(wRest, 'rest');
  ok(wRest.stats.stress < 60, 'rest lowers stress');
  ok(rRest.outcome === 'great' || rRest.outcome === 'success', 'rest never fails');

  const wSick = fresh(); wSick.stats.stress = 90;
  const sickArts = wSick.stats.arts;
  const rSick = E.executeWeeklyAction(wSick, 'study_arts');
  eq(rSick.outcome, 'sick', 'stress>=85 forces illness outcome');
  ok(wSick.stats.stress < 90, 'illness week sharply lowers stress');
  ok(wSick.stats.arts <= sickArts, 'illness week grants no study gain (stat deducted)');
  eq(wSick.week, 1, 'illness still advances the week');

  const wClamp = fresh(); wClamp.stats.arts = 249;
  E.executeWeeklyAction(wClamp, 'study_arts');
  ok(wClamp.stats.arts <= 250, 'stats clamp at 250');
  const wClamp2 = fresh(); wClamp2.stats.club = 199;
  E.executeWeeklyAction(wClamp2, 'club_activity');
  ok(wClamp2.stats.club <= 200, 'club stat clamps at 200');
  ok(E.STAT_KEYS.every((k) => { const s = fresh(); s.stats[k] = -50; E.executeWeeklyAction(s, 'rest'); return s.stats[k] >= 0; }), 'stats never drop below 0 after a week');

  let threw = false;
  try { E.executeWeeklyAction(fresh(), 'do_homework'); } catch { threw = true; }
  ok(threw, 'unknown action id throws');

  for (const [action, stat] of [['study_science', 'science'], ['practice_culture', 'culture'], ['train_sports', 'sports'], ['groom_charm', 'charm'], ['read_misc', 'misc'], ['club_activity', 'club']]) {
    const s = fresh(); const b = s.stats[stat];
    E.executeWeeklyAction(s, action);
    ok(s.stats[stat] > b, `${action} raises ${stat}`);
  }

  // 6. Heroine introductions ------------------------------------------------------
  section('heroine introductions');
  const iHina = fresh(); iHina.stats.sports = 30;
  const iHinaRes = E.executeWeeklyAction(iHina, 'train_sports');
  eq(iHina.heroines.hina.met, true, 'hina met via sports threshold');
  ok(iHinaRes.triggeredScenes.some((sc) => sc.meta?.meetHeroineId === 'hina' || sc.id === S.MEET_SCENES.hina.id), 'hina meet scene returned');
  const iKanade = fresh(); iKanade.stats.arts = 30;
  E.executeWeeklyAction(iKanade, 'study_arts');
  eq(iKanade.heroines.kanade.met, true, 'kanade met via arts threshold');
  const iReina = fresh(); iReina.stats.culture = 30;
  E.executeWeeklyAction(iReina, 'practice_culture');
  eq(iReina.heroines.reina.met, true, 'reina met via culture threshold');
  const iWeek = fresh();
  runWeeks(iWeek, 'rest', 16);
  eq(iWeek.heroines.hina.met, true, 'hina guaranteed met by week threshold (wk16)');
  // V2 new heroines
  const iAkira = fresh(); iAkira.stats.science = 30;
  E.executeWeeklyAction(iAkira, 'study_science');
  eq(iAkira.heroines.akira.met, true, 'akira met via science>=28');
  const iAkiraClub = E.createNewGame({ seed: 42, club: 'science' });
  E.executeWeeklyAction(iAkiraClub, 'rest');
  eq(iAkiraClub.heroines.akira.met, true, 'akira met via science club');
  const iYukari = fresh(); iYukari.stats.culture = 35; iYukari.stats.guts = 25;
  E.executeWeeklyAction(iYukari, 'practice_culture');
  eq(iYukari.heroines.yukari.met, true, 'yukari met via culture>=32 & guts>=24');
  const iYukariArts = fresh(); iYukariArts.stats.arts = 35; iYukariArts.stats.guts = 30;
  E.executeWeeklyAction(iYukariArts, 'study_arts');
  eq(iYukariArts.heroines.yukari.met, true, 'yukari met via arts>=32 & guts>=24');
  const iYukariNo = fresh(); iYukariNo.stats.culture = 35; iYukariNo.stats.guts = 10;
  E.executeWeeklyAction(iYukariNo, 'practice_culture');
  eq(iYukariNo.heroines.yukari.met, false, 'yukari NOT met without guts>=24');
  const iNatsuki = fresh(); iNatsuki.stats.sports = 36;
  E.executeWeeklyAction(iNatsuki, 'train_sports');
  eq(iNatsuki.heroines.natsuki.met, true, 'natsuki met via sports>=35');
  const iNatsukiSummer = fresh(); iNatsukiSummer.week = 7;
  E.executeWeeklyAction(iNatsukiSummer, 'rest');
  eq(iNatsukiSummer.week, 8, 'natsuki summer setup reaches Y1 summer week');
  eq(E.getCalendarInfo(8).season, 'summer', 'week 8 is Y1 summer');
  eq(iNatsukiSummer.heroines.natsuki.met, true, 'natsuki met via summer Y1');
  const iAkiraMeetScene = fresh(); iAkiraMeetScene.stats.science = 40;
  const akiraRes = E.executeWeeklyAction(iAkiraMeetScene, 'study_science');
  ok(akiraRes.triggeredScenes.some((sc) => sc.meta?.meetHeroineId === 'akira'), 'akira meet scene returned');

  // 7. Phone, dates, choices -------------------------------------------------------
  section('phone & dates');
  const pHaruka = fresh();
  const harukaCall = E.callHeroineForDate(pHaruka, 'haruka', 'park');
  eq(harukaCall.accepted, false, 'haruka can NEVER be called for a date');
  eq(harukaCall.scheduled, null, 'haruka call schedules nothing');
  ok(harukaCall.lines.length >= 1, 'haruka rejection returns clean lines');
  eq(E.callHeroineForDate(fresh(), 'hina', 'park').accepted, false, 'unmet heroine cannot be dated');
  eq(E.callHeroineForDate(fresh(), 'shion', 'moon').accepted, false, 'invalid location rejected');

  const p1 = fresh();
  const early = E.callHeroineForDate(p1, 'shion', 'campus');
  eq(early.accepted, true, 'shion (met, fav location) accepts early date');
  deepEq(early.scheduled, { heroineId: 'shion', locationId: 'campus', week: 0 }, 'scheduled shape {heroineId, locationId, week}');

  const p2 = fresh(); p2.heroines.hina.met = true; p2.heroines.hina.affection = 80; p2.heroines.hina.lastContactWeek = 0;
  const call2 = E.callHeroineForDate(p2, 'hina', 'park');
  eq(call2.accepted, true, 'high-affection hina accepts date');
  const affBeforeDate = p2.heroines.hina.affection;
  const date = E.startScheduledDate(p2);
  eq(date.heroineId, 'hina', 'startScheduledDate heroineId');
  eq(date.locationId, 'park', 'startScheduledDate locationId');
  eq(date.tier, 'heartbeat', 'affection>=55 selects heartbeat tier');
  eq(date.scene.id, S.DATE_SCENES.hina.park.heartbeat.id, 'heartbeat date scene from DATE_SCENES[heroine][location].heartbeat');
  eq(date.scene.meta.outfit, 'casual', 'date scene meta.outfit = casual');
  eq(date.scene.meta.tier, 'heartbeat', 'date scene meta.tier = heartbeat');
  eq(date.postDateWalkAvailable, true, 'date sets postDateWalkAvailable: true');
  ok(p2.heroines.hina.affection > affBeforeDate, 'going on a date raises affection');
  eq(p2.scheduledDate, null, 'scheduled date cleared after startScheduledDate');
  eq(date.bombDefused, false, 'no bomb to defuse on a fresh date => bombDefused false');
  ok(date.scene.choice && date.scene.choice.options.length === 3, 'date scene carries a 3-option choice');
  const best = [...date.scene.choice.options].sort((a, b) => ((b.affectionDelta || 0) + (b.heartbeatDelta || 0)) - ((a.affectionDelta || 0) + (a.heartbeatDelta || 0)))[0];
  const affBeforeChoice = p2.heroines.hina.affection;
  const choiceRes = E.resolveSceneChoice(p2, date.scene, best.id);
  ok(choiceRes.replyLines.length >= 1, 'resolveSceneChoice returns replyLines');
  eq(p2.heroines.hina.affection, Math.min(100, affBeforeChoice + (best.affectionDelta || 0)), 'choice affectionDelta applied exactly (clamped)');
  eq(choiceRes.deltas.affection, p2.heroines.hina.affection - affBeforeChoice, 'choice deltas report applied affection');

  eq(E.startScheduledDate(fresh()).bombDefused, false, 'startScheduledDate with no booking is a safe no-op');
  deepEq(E.resolveSceneChoice(fresh(), date.scene, 'no_such_option').replyLines, [], 'unknown choice option is a safe no-op');

  // Synthetic scene: statDelta / stressDelta / heartbeats all honoured.
  const syn = fresh(); syn.heroines.shion.affection = 10; syn.heroines.shion.heartbeat = 10; syn.stats.stress = 20; syn.stats.arts = 10;
  const synScene = {
    id: 'date_shion_park', title: 't', bg: 'bg_park_date', lines: [],
    choice: { prompt: 'p', options: [{ id: 'opt', label: 'x', affectionDelta: 5, heartbeatDelta: 4, stressDelta: -2, statDelta: { arts: 3 }, replyLines: [{ speaker: '白川 诗音', charId: 'shion', text: '好。' }] }] },
  };
  const synRes = E.resolveSceneChoice(syn, synScene, 'opt');
  eq(syn.heroines.shion.affection, 15, 'synthetic choice affection applied');
  eq(syn.heroines.shion.heartbeat, 14, 'synthetic choice heartbeat applied');
  eq(syn.stats.arts, 13, 'synthetic choice statDelta applied');
  eq(syn.stats.stress, 18, 'synthetic choice stressDelta applied');
  eq(synRes.deltas.statDelta.arts, 3, 'synthetic deltas.statDelta reports arts');

  // 8. Kenta intel ------------------------------------------------------------------
  section('callKenta intel & bomb radar');
  const k0 = E.callKenta(fresh());
  eq(k0.reports.length, 7, 'kenta reports exactly the 7 visible heroines');
  ok(!k0.reports.some((r) => r.id === 'haruka'), 'haruka never appears in kenta reports / phone book');
  eq(k0.reports.find((r) => r.id === 'shion').met, true, 'kenta knows shion is met');
  eq(k0.reports.find((r) => r.id === 'hina').met, false, 'kenta knows hina is unmet');
  ok(k0.reports.every((r) => typeof r.moodText === 'string' && Array.isArray(r.favLocations)), 'reports carry moodText + favLocations');
  eq(k0.harukaHint, null, 'no haruka hint before any haruka act');
  ok(Array.isArray(k0.intro), 'kenta intro lines present');
  const kActs = fresh();
  runWeeks(kActs, 'rest', 3);
  ok(kActs.haruka.actIndex >= 1, 'haruka act 1 fired by week 3 of normal play');
  const k1 = E.callKenta(kActs);
  ok(typeof k1.harukaHint === 'string' && k1.harukaHint.length > 0, 'haruka rumor hint appears after act 1');

  // 9. Bomb system ---------------------------------------------------------------------
  section('bomb system (warning -> critical -> defuse / explode)');
  const b1 = fresh();
  runWeeks(b1, 'rest', 8);
  eq(b1.heroines.shion.bombState, 'warning', 'ignored 8 weeks => warning');
  ok(b1.heroines.shion.bombTimer >= 1, 'bombTimer accumulates loneliness from week 8');
  ok(typeof b1.heroines.shion.bombWeeksLeft === 'number', 'warning carries bombWeeksLeft fuse');
  const kBomb = E.callKenta(b1);
  eq(kBomb.reports.find((r) => r.id === 'shion').bombState, 'warning', 'bomb appears on kenta radar as warning');
  runWeeks(b1, 'rest', 4);
  eq(b1.heroines.shion.bombState, 'critical', 'ignored 12 weeks => critical');

  const b2 = fresh();
  runWeeks(b2, 'rest', 9);
  eq(b2.heroines.shion.bombState, 'warning', 'defuse setup: shion in warning');
  b2.heroines.shion.affection = 80;
  eq(E.callHeroineForDate(b2, 'shion', 'park').accepted, true, 'lonely heroine accepts a defusing date');
  const defuse = E.startScheduledDate(b2);
  eq(defuse.bombDefused, true, 'dating a bombed heroine returns bombDefused: true');
  eq(b2.heroines.shion.bombState, 'none', 'date defuses bomb state');
  eq(b2.heroines.shion.bombTimer, 0, 'date resets bombTimer to 0');

  const bHand = fresh(); bHand.heroines.shion.weeksSinceContact = 10;
  eq(E.callKenta(bHand).reports.find((r) => r.id === 'shion').bombState, 'warning', 'hand-set weeksSinceContact is honoured by the bomb radar');
  deepEq(E.EXAM_WEEKS, [14, 33, 46, 62, 81, 94, 110, 129, 142], 'EXAM_WEEKS exported (Jul/Dec/Mar x3 years)');
  ok(E.SEASONAL_EVENT_WEEKS.christmas_party.every((w) => E.getCalendarInfo(w).month === 12 && E.getCalendarInfo(w).weekOfMonth === 4), 'Christmas weeks are exactly Dec W4');
  ok(E.SEASONAL_EVENT_WEEKS.new_year_shrine.every((w) => E.getCalendarInfo(w).month === 1 && E.getCalendarInfo(w).weekOfMonth === 1), 'New Year weeks are exactly Jan W1');
  ok(E.SEASONAL_EVENT_WEEKS.valentine_choco.every((w) => E.getCalendarInfo(w).month === 2 && E.getCalendarInfo(w).weekOfMonth === 2), 'Valentine weeks are exactly Feb W2');

  const b3 = fresh();
  const explodedScenes = [];
  runWeeks(b3, 'rest', 15, explodedScenes);
  b3.heroines.shion.affection = 80; b3.stats.stress = 10;
  const boomRes = E.executeWeeklyAction(b3, 'rest');
  ok(boomRes.triggeredScenes.some((sc) => sc.meta?.eventKey === 'bomb_exploded' && sc.meta?.bombHeroineId === 'shion')
    || boomRes.triggeredScenes.some((sc) => sc.id === S.BOMB_SCRIPTS.exploded.shion.id),
  'neglected until fuse 0 => BOMB_SCRIPTS.exploded[shion] scene returned');
  ok(b3.heroines.shion.affection < 80, 'explosion drops the heroine affection');
  ok(b3.stats.stress > 10, 'explosion raises stress');
  ok(b3.heroines.shion.bombTimer === 0 && b3.heroines.shion.bombState === 'none', 'bomb resets after exploding');

  // 10. Seasonal events & exams -----------------------------------------------------------
  section('seasonal events & exams');
  ok(eventKeys(scenesAtWeek(6)).includes('sports_festival'), 'Sports Festival fires in May');
  ok(eventKeys(scenesAtWeek(18)).includes('summer_fireworks'), 'Fireworks fire in August');
  ok(eventKeys(scenesAtWeek(30)).includes('cultural_festival'), 'Cultural Festival fires in November');
  ok(eventKeys(scenesAtWeek(35)).includes('christmas_party'), 'Christmas fires Dec W4');
  ok(eventKeys(scenesAtWeek(36)).includes('new_year_shrine'), 'New Year Shrine fires Jan W1');
  ok(eventKeys(scenesAtWeek(41)).includes('valentine_choco'), 'Valentine fires Feb W2');
  ok(eventKeys(scenesAtWeek(74)).includes('school_trip'), 'Year-2 School Trip fires Oct of year 2');
  ok(!eventKeys(scenesAtWeek(26)).includes('school_trip'), 'no school trip in year 1');

  const lockerScenes = scenesAtWeek(41, (s) => { s.haruka.actIndex = 4; });
  ok(eventKeys(lockerScenes).includes('valentine_haruka_locker'), 'Valentine shoe-locker Haruka chocolate when actIndex>=4');
  const noLocker = scenesAtWeek(41, (s) => { s.haruka.actIndex = 2; });
  ok(!eventKeys(noLocker).includes('valentine_haruka_locker'), 'no locker chocolate before actIndex>=4');

  const examHigh = fresh();
  examHigh.week = 13;
  Object.assign(examHigh.stats, { arts: 200, science: 200, culture: 200, misc: 200 });
  const examHighRes = E.executeWeeklyAction(examHigh, 'study_arts');
  ok(examHigh.lastExam && examHigh.lastExam.week === 14, 'exam recorded at Jul exam week');
  eq(examHigh.lastExam.totalStudents, 200, 'exam ranked among 200 students');
  ok(examHigh.lastExam.rank >= 1 && examHigh.lastExam.rank <= 20, 'maxed academics => near-top rank');
  ok(eventKeys(examHighRes.triggeredScenes).some((k) => k.startsWith('exam')), 'exam scene returned with eventKey');
  const examLow = fresh(); examLow.week = 13;
  E.executeWeeklyAction(examLow, 'rest');
  ok(examLow.lastExam.rank > examHigh.lastExam.rank, 'weak academics rank far below strong academics');
  ok(examLow.lastExam.rank >= 1 && examLow.lastExam.rank <= 200, 'rank always within 1..200');
  eq(examLow.examHistory.length, 1, 'exam history accumulates');

  // 11. Haruka hidden route ------------------------------------------------------------------
  section('HARUKA hidden secret-crush route');
  const h1 = fresh();
  const h1Res = runWeeks(h1, 'rest', 3, []);
  void h1Res;
  eq(h1.haruka.actIndex, 1, 'Act 1 fires in Y1 spring window');
  const hActs = fresh();
  const hScenes = [];
  runWeeks(hActs, 'rest', 40, hScenes);
  const actOrder = hScenes.filter((sc) => sc.meta?.eventKey === 'haruka_act').map((sc) => sc.meta.harukaAct);
  deepEq(actOrder, [...new Set(actOrder)], 'haruka acts never repeat');
  ok(actOrder.every((v, i) => i === 0 || v > actOrder[i - 1]), 'haruka acts fire strictly sequentially');
  ok(hScenes.some((sc) => sc.id === S.HARUKA_ACTS[0].id), 'Act 1 scene is HARUKA_ACTS[0]');

  // Act-12 promise choice (options[0].id === 'promise_wait' in V2 data).
  const hPromise = fresh(); hPromise.haruka.actIndex = 11;
  const act12 = S.HARUKA_ACTS[11];
  eq(act12?.choice?.options?.[0]?.id, 'promise_wait', 'Act 12 first option is promise_wait');
  const waitOpt = act12?.choice?.options?.find((o) => /haruka|wait|promise/i.test(o.id));
  if (waitOpt) {
    E.resolveSceneChoice(hPromise, act12, waitOpt.id);
    eq(hPromise.meta.harukaPromise, true, 'choosing promise_wait in Act 12 sets meta.harukaPromise');
    eq(hPromise.haruka.actIndex, 12, 'resolving Act 12 choice completes actIndex 12');
  }
  const hSyn = fresh(); hSyn.haruka.actIndex = 11;
  E.resolveSceneChoice(hSyn, {
    id: 'haruka_act12', title: 't', bg: 'bg_campus_winter', lines: [], meta: { harukaAct: 12 },
    choice: { prompt: 'p', options: [{ id: 'wait_for_haruka', label: '毕业那天，去樱花树下等她', replyLines: [{ speaker: '旁白', text: '记住了。' }] }] },
  }, 'wait_for_haruka');
  eq(hSyn.meta.harukaPromise, true, 'choice id containing wait/haruka sets harukaPromise (synthetic)');
  eq(hSyn.haruka.actIndex, 12, 'resolving Act 12 choice completes actIndex 12 (synthetic)');

  const galleryAfterAct1 = E.getGalleryStatus();
  const hallway = Array.isArray(galleryAfterAct1) ? galleryAfterAct1.find((i) => i.id === 'cg_haruka_hallway') : null;
  if (hallway) eq(hallway.unlocked, true, 'Act 1 unlocks cg_haruka_hallway in gallery');
  if (Array.isArray(galleryAfterAct1)) ok(galleryAfterAct1.unlocked.includes('cg_haruka_hallway'), 'gallery unlocked list includes hallway CG');

  // 12. Graduation ------------------------------------------------------------------------------
  section('resolveGraduation');
  function makeEligible(state, id, maxed = false) {
    const req = S.CHARACTERS[id].confessionReq;
    const rec = state.heroines[id];
    rec.met = true; rec.lastContactWeek = state.week;
    rec.affection = maxed ? 100 : req.affection;
    rec.heartbeat = maxed ? 100 : req.heartbeat;
    for (const [k, v] of Object.entries(req.stats || {})) state.stats[k] = maxed ? Math.min(E.STAT_KEYS.includes(k) && k === 'club' ? 200 : 250, 250) : v;
    return state;
  }
  const gradShion = makeEligible(fresh(), 'shion'); gradShion.week = 144;
  eq(E.resolveGraduation(gradShion).id, 'shion', 'eligible shion wins her ending');
  eq(gradShion.endingId, 'shion', 'state records shion ending');
  const gradHina = makeEligible(fresh(), 'hina'); gradHina.week = 144;
  const hinaEnding = E.resolveGraduation(gradHina);
  eq(hinaEnding.id, 'hina', 'eligible hina wins her ending');
  eq(hinaEnding.heroineId, 'hina', 'ending heroineId matches');
  ok(hinaEnding.scene && Array.isArray(hinaEnding.scene.lines), 'ending carries a scene');

  const gradBoth = fresh(); makeEligible(gradBoth, 'shion'); makeEligible(gradBoth, 'hina', true); gradBoth.week = 144;
  eq(E.resolveGraduation(gradBoth).id, 'hina', 'highest-scoring eligible visible heroine wins over lower-scoring one');

  const gradHaruka = fresh(); gradHaruka.haruka.actIndex = 7; gradHaruka.week = 144;
  const harukaEnding = E.resolveGraduation(gradHaruka);
  eq(harukaEnding.id, 'haruka', 'no visible confession + actIndex>=7 => HARUKA hidden ending (V2)');
  eq(harukaEnding.heroineId, 'haruka', 'haruka ending heroineId');
  eq(harukaEnding.cg, 'cg_haruka_confession', 'haruka ending uses cg_haruka_confession');

  const gradPromise = fresh(); makeEligible(gradPromise, 'hina', true);
  gradPromise.haruka.actIndex = 12; gradPromise.meta.harukaPromise = true; gradPromise.week = 144;
  eq(E.resolveGraduation(gradPromise).id, 'haruka', 'actIndex>=min(11, acts) + promise overrides visible heroine (V2)');
  const gradPromise11 = fresh(); makeEligible(gradPromise11, 'hina', true);
  gradPromise11.haruka.actIndex = 11; gradPromise11.haruka.promise = true; gradPromise11.week = 144;
  eq(E.resolveGraduation(gradPromise11).id, 'haruka', 'actIndex=11 + haruka.promise triggers hidden ending');
  const gradPromise7 = fresh(); makeEligible(gradPromise7, 'hina', true);
  gradPromise7.haruka.actIndex = 7; gradPromise7.meta.harukaPromise = true; gradPromise7.week = 144;
  eq(E.resolveGraduation(gradPromise7).id, 'hina', 'actIndex=7 + promise does NOT override an eligible visible heroine in V2');

  const gradSolo = fresh(); gradSolo.haruka.actIndex = 4; gradSolo.week = 144;
  const soloEnding = E.resolveGraduation(gradSolo);
  eq(soloEnding.id, 'solo', 'no visible + actIndex<7 => solo ending (V2)');
  eq(soloEnding.heroineId, null, 'solo ending heroineId is null');
  eq(gradSolo.graduated, true, 'graduation flags the state');
  const galleryEnd = E.getGalleryStatus();
  ok(galleryEnd.unlocked.includes('haruka') || galleryEnd.unlocked.includes('ending_haruka'), 'graduation unlocks ending gallery entry');

  // 13. Gallery / save / codes ---------------------------------------------------------------------
  section('gallery, saveGame/loadGame, save codes');
  eq(E.unlockGalleryItem('cg_confession_tree'), true, 'unlockGalleryItem returns true');
  const gal = E.getGalleryStatus();
  ok(Array.isArray(gal), 'getGalleryStatus returns an array of entries');
  const treeEntry = gal.find((i) => i.id === 'cg_confession_tree');
  if (treeEntry) eq(treeEntry.unlocked, true, 'unlocked CG reports unlocked: true');
  ok(gal.unlocked.includes('cg_confession_tree'), 'gallery unlocked id list is exposed');
  eq(E.unlockGalleryItem(''), false, 'unlockGalleryItem rejects empty id');

  const sv = E.createNewGame({ playerName: '测试 🌸 悠真', seed: 7 });
  sv.week = 33; sv.stats.arts = 123; sv.heroines.shion.affection = 66;
  eq(E.saveGame(sv), true, 'saveGame returns true');
  const loaded = E.loadGame();
  eq(loaded.playerName, '测试 🌸 悠真', 'loadGame restores unicode player name');
  eq(loaded.week, 33, 'loadGame restores week');
  eq(loaded.stats.arts, 123, 'loadGame restores stats');
  eq(loaded.heroines.shion.affection, 66, 'loadGame restores heroines');

  const code = E.exportSaveCode(sv);
  ok(/^[A-Za-z0-9+/=]+$/.test(code), 'exportSaveCode is plain base64');
  const imported = E.importSaveCode(code);
  eq(imported.playerName, '测试 🌸 悠真', 'importSaveCode survives UTF-8 (Chinese + emoji)');
  deepEq(imported.stats, sv.stats, 'save-code round-trip preserves stats');
  eq(E.importSaveCode('!!! not a save !!!'), null, 'importSaveCode rejects garbage');
  eq(E.importSaveCode(Buffer.from('not json at all').toString('base64')), null, 'importSaveCode rejects non-JSON payload');
  eq(E.importSaveCode(''), null, 'importSaveCode rejects empty code');
  const cont = E.importSaveCode(code);
  E.executeWeeklyAction(cont, 'rest');
  eq(cont.week, 34, 'imported state remains fully playable');

  // 13b. V2 mechanics ---------------------------------------------------------------------
  section('V2: 2-tier dates, post-date walk, delinquent battle');
  const dFriendly = fresh();
  eq(E.callHeroineForDate(dFriendly, 'shion', 'park').accepted, true, 'friendly date booking');
  const friendlyDate = E.startScheduledDate(dFriendly);
  eq(friendlyDate.tier, 'friendly', 'low affection/heartbeat selects friendly tier');
  eq(friendlyDate.scene.id, S.DATE_SCENES.shion.park.friendly.id, 'friendly scene id from tiered DATE_SCENES');
  eq(friendlyDate.scene.meta.outfit, 'casual', 'friendly date outfit casual');
  eq(friendlyDate.delinquentEncounter, false, 'no delinquent roll below affection 30');
  const dCampus = fresh(); dCampus.heroines.shion.affection = 80;
  E.callHeroineForDate(dCampus, 'shion', 'campus');
  eq(E.startScheduledDate(dCampus).delinquentEncounter, false, 'campus dates never roll delinquent encounter');
  // Flat V1-style DATE_SCENES fallback (mutate stub table, then restore).
  const origCampus = S.DATE_SCENES.shion.campus;
  S.DATE_SCENES.shion.campus = { id: 'flat_campus_date', title: 'flat', bg: 'bg_campus_spring', lines: [{ speaker: '白川 诗音', charId: 'shion', text: '好。' }], choice: S.DATE_SCENES.shion.park.friendly.choice };
  try {
    const dFlat = fresh(); dFlat.heroines.shion.affection = 90;
    E.callHeroineForDate(dFlat, 'shion', 'campus');
    const flat = E.startScheduledDate(dFlat);
    eq(flat.scene.id, 'flat_campus_date', 'flat V1 Scene falls back cleanly in 2-tier system');
    eq(flat.scene.meta.outfit, 'casual', 'flat fallback still tagged outfit casual');
  } finally { S.DATE_SCENES.shion.campus = origCampus; }
  // Delinquent encounter roll ~22% over many seeds on non-campus dates.
  let encounters = 0; const trials = 200;
  for (let seed = 1; seed <= trials; seed += 1) {
    const s = E.createNewGame({ seed: `encounter-${seed}` }); s.heroines.shion.affection = 50;
    E.callHeroineForDate(s, 'shion', 'park');
    if (E.startScheduledDate(s).delinquentEncounter) encounters += 1;
  }
  ok(encounters >= 10 && encounters <= 80, `delinquent encounter rolls sometimes (~22%, got ${encounters}/${trials})`);

  const pw = fresh(); pw.heroines.shion.affection = 50; pw.heroines.shion.heartbeat = 10;
  const pwLines = E.resolvePostDateWalk(pw, 'shion', true);
  ok(Array.isArray(pwLines) && pwLines.length >= 1, 'resolvePostDateWalk accept returns DialogueBeat[]');
  eq(pw.heroines.shion.affection, 55, 'post-date walk accept +5 affection');
  eq(pw.heroines.shion.heartbeat, 18, 'post-date walk accept +8 heartbeat');
  const pwNo = fresh(); pwNo.heroines.shion.affection = 50;
  E.resolvePostDateWalk(pwNo, 'shion', false);
  eq(pwNo.heroines.shion.affection, 50, 'post-date walk decline grants no bonus');

  const bw = fresh(); bw.heroines.hina.met = true; bw.heroines.hina.affection = 40; bw.heroines.hina.heartbeat = 10; bw.stats.guts = 20; bw.stats.stress = 10;
  const winScene = E.resolveDelinquentBattle(bw, 'hina', { won: true, hpRemaining: 42 });
  eq(winScene.id, S.DELINQUENT_BATTLE_SCRIPTS.win('hina').id, 'delinquent win returns win script scene');
  eq(bw.heroines.hina.affection, 52, 'delinquent win +12 affection');
  eq(bw.heroines.hina.heartbeat, 28, 'delinquent win +18 heartbeat');
  eq(bw.stats.guts, 26, 'delinquent win +6 guts');
  const bl = fresh(); bl.heroines.hina.met = true; bl.heroines.hina.affection = 40; bl.stats.stress = 10;
  const loseScene = E.resolveDelinquentBattle(bl, 'hina', { won: false, hpRemaining: 0 });
  eq(loseScene.id, S.DELINQUENT_BATTLE_SCRIPTS.loseInfirmary('hina').id, 'delinquent lose returns infirmary scene');
  eq(bl.heroines.hina.affection, 48, 'delinquent lose +8 affection (infirmary visit)');
  eq(bl.stats.stress, 22, 'delinquent lose +12 stress');

  section('V2: sports dash, walk-home, birthdays, incoming calls');
  const sdWeek = fresh(); sdWeek.week = 5;
  const sdRes = E.executeWeeklyAction(sdWeek, 'rest');
  deepEq(sdRes.pendingMiniGame, { type: 'sports_dash', year: 1 }, 'May W3 pendingMiniGame sports_dash');
  deepEq(sdWeek.pendingMiniGame, { type: 'sports_dash', year: 1 }, 'pendingMiniGame mirrored on state');
  ok(sdRes.triggeredScenes.some((sc) => sc.id === S.SPORTS_DASH_SCRIPTS.intro.id), 'sports dash intro scene alongside pendingMiniGame');
  for (const [rank, sportsMin] of [[1, 8], [2, 5], [3, 3]]) {
    const s = fresh(); s.heroines.shion.affection = 40; const sportsBefore = s.stats.sports;
    const sc = E.resolveSportsDash(s, { rank, score: 100 - rank });
    eq(sc.id, S.SPORTS_DASH_SCRIPTS[`rank${rank}`].id, `resolveSportsDash rank${rank} scene`);
    ok(s.stats.sports - sportsBefore >= sportsMin - 2, `resolveSportsDash rank${rank} awards sports`);
    ok(s.heroines.shion.affection > 40, `resolveSportsDash rank${rank} boosts met heroines`);
    eq(s.pendingMiniGame, null, `resolveSportsDash rank${rank} clears pendingMiniGame`);
  }

  const wh = fresh(); wh.heroines.shion.affection = 50; wh.heroines.shion.heartbeat = 10;
  const whRes = E.resolveWalkHome(wh, 'shion', true);
  eq(whRes.accepted, true, 'resolveWalkHome invite accepted at affection>=15');
  ok(whRes.lines.length >= 1 && whRes.deltas.affection === 3, 'walk-home lines + deltas');
  eq(wh.heroines.shion.heartbeat, 14, 'walk-home +4 heartbeat');
  const whNo = fresh(); whNo.heroines.shion.affection = 50;
  eq(E.resolveWalkHome(whNo, 'shion', false).accepted, false, 'resolveWalkHome decline not accepted');
  // Walk-home offer appears during normal play.
  let sawWalkOffer = false;
  const whRun = fresh({ seed: 777 });
  for (let i = 0; i < 60 && whRun.week < 60; i += 1) { const r = E.executeWeeklyAction(whRun, 'rest'); if (r.walkHomeOffer || whRun.walkHomeOffer) { sawWalkOffer = true; break; } }
  ok(sawWalkOffer, 'walkHomeOffer appears on a weekly action within 60 weeks');

  const weekForBw = (bw) => {
    const mOffset = (bw.month >= 4 ? bw.month - 4 : bw.month + 8);
    return mOffset * 4 + (bw.weekOfMonth - 1);
  };
  const shionBdWeek = weekForBw(S.CHARACTERS.shion.birthdayWeek);
  const bd = fresh();
  bd.week = Math.max(0, shionBdWeek - 1);
  const bdRes = E.executeWeeklyAction(bd, 'rest');
  eq(bdRes.birthdayOffer?.heroineId, 'shion', 'birthdayOffer on shion birthdayWeek');
  eq(bd.birthdayOffer?.heroineId, 'shion', 'birthdayOffer mirrored on state');
  eq(bdRes.birthdayOffer.choices.length, 3, 'birthdayOffer has exactly 3 gift choices');
  const bdIds = bdRes.birthdayOffer.choices.map((c) => c.id);
  const shionFav = S.CHARACTERS.shion.favGifts[0];
  const shionBad = S.CHARACTERS.shion.dislikedGifts[0];
  ok(bdIds.some((id) => S.CHARACTERS.shion.favGifts.includes(id)) && bdIds.some((id) => S.CHARACTERS.shion.dislikedGifts.includes(id)), 'birthday choices include 1 fav + 1 disliked');
  ok(bdIds.some((id) => !S.CHARACTERS.shion.favGifts.includes(id) && !S.CHARACTERS.shion.dislikedGifts.includes(id)), 'birthday choices include 1 neutral');
  const bdFav = fresh(); bdFav.heroines.shion.affection = 40; bdFav.heroines.shion.heartbeat = 10;
  const favRes = E.resolveBirthdayGift(bdFav, 'shion', shionFav);
  eq(favRes.tier, 'great', 'fav gift tier great'); eq(bdFav.heroines.shion.affection, 54, 'fav gift +14 affection'); eq(bdFav.heroines.shion.heartbeat, 20, 'fav gift +10 heartbeat');
  ok(favRes.lines.length >= 1, 'birthday gift returns lines');
  const neutralId = bdIds.find((id) => !S.CHARACTERS.shion.favGifts.includes(id) && !S.CHARACTERS.shion.dislikedGifts.includes(id));
  const bdOk = fresh(); bdOk.heroines.shion.affection = 40; bdOk.heroines.shion.heartbeat = 10;
  eq(E.resolveBirthdayGift(bdOk, 'shion', neutralId).tier, 'ok', 'neutral gift tier ok');
  eq(bdOk.heroines.shion.affection, 46, 'neutral gift +6 affection');
  const bdBad = fresh(); bdBad.heroines.shion.affection = 40; bdBad.heroines.shion.heartbeat = 10;
  eq(E.resolveBirthdayGift(bdBad, 'shion', shionBad).tier, 'awkward', 'disliked gift tier awkward');
  eq(bdBad.heroines.shion.affection, 36, 'disliked gift -4 affection'); eq(bdBad.heroines.shion.heartbeat, 7, 'disliked gift -3 heartbeat');
  const hinaBdWeek = weekForBw(S.CHARACTERS.hina.birthdayWeek);
  const bdHina = fresh(); bdHina.heroines.hina.met = true; bdHina.heroines.hina.lastContactWeek = hinaBdWeek - 1; bdHina.week = hinaBdWeek - 1;
  eq(E.executeWeeklyAction(bdHina, 'rest').birthdayOffer?.heroineId, 'hina', 'birthdayOffer on met hina birthdayWeek');
  const yukariBdWeek = weekForBw(S.CHARACTERS.yukari.birthdayWeek);
  const bdUnmet = fresh(); bdUnmet.week = yukariBdWeek - 1;
  ok(E.executeWeeklyAction(bdUnmet, 'rest').birthdayOffer?.heroineId !== 'yukari', 'no birthdayOffer for unmet heroine');

  const ic = fresh(); ic.heroines.shion.affection = 60;
  ic.incomingCall = { heroineId: 'shion', locationId: 'park', introLines: [] };
  const icAccept = E.resolveIncomingCall(ic, true);
  eq(icAccept.accepted, true, 'resolveIncomingCall accept flag');
  ok(Array.isArray(icAccept) && icAccept.length >= 1, 'resolveIncomingCall accept returns reply lines');
  deepEq(ic.scheduledDate, { heroineId: 'shion', locationId: 'park', week: 0 }, 'incoming call accept books the date immediately');
  eq(ic.incomingCall, null, 'incomingCall cleared after accept');
  const icNo = fresh(); icNo.heroines.shion.affection = 60;
  icNo.incomingCall = { heroineId: 'shion', locationId: 'park', introLines: [] };
  E.resolveIncomingCall(icNo, false);
  eq(icNo.heroines.shion.affection, 58, 'incoming call decline -2 affection');
  eq(icNo.scheduledDate, null, 'incoming call decline books nothing');
  const icBlocked = fresh(); icBlocked.heroines.shion.affection = 80;
  icBlocked.scheduledDate = { heroineId: 'shion', locationId: 'park', week: 0 };
  E.executeWeeklyAction(icBlocked, 'rest');
  eq(icBlocked.incomingCall, null, 'no incoming call while a date is scheduled');
  let sawCall = false;
  const icRun = fresh({ seed: 31415 }); icRun.heroines.shion.affection = 90; icRun.heroines.shion.heartbeat = 50;
  for (let i = 0; i < 40; i += 1) { const r = E.executeWeeklyAction(icRun, 'rest'); if (r.incomingCall || icRun.incomingCall) { sawCall = true; break; } icRun.heroines.shion.affection = 90; }
  ok(sawCall, 'incomingCall appears on entering a week at affection>=55');

  section('V2: club camp, nationals, signature CG');
  ok(eventKeys(scenesAtWeek(64)).includes('club_summer_camp'), 'Club Summer Camp fires Y2 Aug W1 (week 64)');
  ok(eventKeys(scenesAtWeek(113, (s) => { s.stats.club = 10; })).includes('club_national_try'), 'Nationals try fires Y3 Aug W2 with low club stat');
  ok(eventKeys(scenesAtWeek(113, (s) => { s.stats.club = 100; })).includes('club_national_win'), 'Nationals win fires Y3 Aug W2 with high club stat');
  const sig = fresh(); sig.heroines.shion.affection = 70; sig.heroines.shion.heartbeat = 50;
  const sigRes = E.executeWeeklyAction(sig, 'rest');
  ok(sigRes.triggeredScenes.some((sc) => sc.meta?.eventKey === 'signature_cg' && sc.meta?.signatureHeroineId === 'shion'), 'signature CG scene at affection>=70 & heartbeat>=50');
  ok(E.getGalleryStatus().unlocked.includes('cg_shion_confession'), 'signature CG unlocked in gallery');
  const sig2 = E.executeWeeklyAction(sig, 'rest');
  ok(!sig2.triggeredScenes.some((sc) => sc.meta?.eventKey === 'signature_cg'), 'signature CG fires only once');
  const sigLow = fresh(); sigLow.heroines.shion.affection = 69; sigLow.heroines.shion.heartbeat = 50;
  ok(!E.executeWeeklyAction(sigLow, 'rest').triggeredScenes.some((sc) => sc.meta?.eventKey === 'signature_cg'), 'no signature CG below thresholds');

  section('V2: new heroine endings & save migration');
  for (const id of ['akira', 'yukari', 'natsuki']) {
    const s = makeEligible(fresh(), id); s.week = 144;
    eq(E.resolveGraduation(s).id, id, `eligible ${id} wins her ending`);
    eq(E.resolveGraduation(makeEligible(fresh(), id)).heroineId, id, `${id} ending heroineId`);
  }
  const shionCgEnding = makeEligible(fresh(), 'shion'); shionCgEnding.week = 144;
  eq(E.resolveGraduation(shionCgEnding).cg, 'cg_shion_confession', 'shion ending uses cg_shion_confession');

  const v1Save = {
    version: 1, playerName: '旧存档君', bloodType: 'O', club: 'literature', seed: 5, rngState: 12345, week: 20,
    stats: { arts: 50, science: 50, culture: 50, sports: 50, misc: 50, charm: 50, guts: 50, stress: 10, club: 20 },
    heroines: {
      shion: { id: 'shion', met: true, affection: 66, heartbeat: 33, lastContactWeek: 20 },
      hina: { id: 'hina', met: true, affection: 40, heartbeat: 20, lastContactWeek: 19 },
      kanade: { id: 'kanade', met: false, affection: 0, heartbeat: 0 },
      reina: { id: 'reina', met: false, affection: 0, heartbeat: 0 },
    },
    haruka: { actIndex: 3, seenActs: [1, 2, 3], encounters: 3 },
    meta: {}, galleryUnlocked: [], examHistory: [], log: [],
  };
  const migrated = E.importSaveCode(JSON.stringify(v1Save));
  ok(migrated, 'V1 save code imports without crashing');
  eq(migrated.playerName, '旧存档君', 'migration preserves player name');
  eq(migrated.heroines.shion.affection, 66, 'migration preserves V1 heroine affection');
  for (const id of ['akira', 'yukari', 'natsuki']) {
    ok(migrated.heroines[id] && migrated.heroines[id].met === false && migrated.heroines[id].affection === 0, `migration initialises missing heroine ${id}`);
  }
  eq(Object.keys(migrated.heroines).filter((id) => E.VISIBLE_HEROINES.includes(id)).length, 7, 'migrated save has all 7 visible heroines');
  eq(migrated.incomingCall, null, 'migration initialises incomingCall');
  eq(migrated.postDateWalkAvailable, false, 'migration initialises postDateWalkAvailable');
  eq(migrated.delinquentEncounter, false, 'migration initialises delinquentEncounter');
  eq(migrated.pendingMiniGame, null, 'migration initialises pendingMiniGame');
  ok(Array.isArray(migrated.signatureSeen), 'migration initialises signatureSeen');
  eq(migrated.version, 2, 'migration bumps save version to 2');
  E.saveGame(JSON.parse(JSON.stringify(v1Save)));
  const loadedV1 = E.loadGame();
  ok(loadedV1 && loadedV1.heroines.akira && loadedV1.heroines.yukari && loadedV1.heroines.natsuki, 'loadGame migrates V1 save (new heroines present)');
  E.executeWeeklyAction(migrated, 'rest');
  eq(migrated.week, 21, 'migrated save remains playable');
  const v2Round = fresh(); v2Round.incomingCall = { heroineId: 'shion', locationId: 'park', introLines: [] };
  const v2Imported = E.importSaveCode(E.exportSaveCode(v2Round));
  eq(v2Imported.incomingCall?.heroineId, 'shion', 'V2 fields survive save-code round-trip');

  // 14. V3 Complete-Surpass Edition ---------------------------------------------------------------------
  section('V3: 52 CG registry & V3 exports');
  const CANONICAL_52_CGS = [
    'cg_haruka_hallway', 'cg_confession_tree', 'cg_shion_confession', 'cg_haruka_confession',
    'cg_hina_bento', 'cg_kanade_library', 'cg_reina_sunset', 'cg_akira_lab', 'cg_yukari_tea', 'cg_natsuki_pool',
    'cg_hina_confession', 'cg_kanade_confession', 'cg_reina_confession', 'cg_akira_confession', 'cg_yukari_confession', 'cg_natsuki_confession',
    'cg_shion_summer', 'cg_hina_summer', 'cg_kanade_summer', 'cg_reina_summer', 'cg_akira_summer', 'cg_yukari_summer', 'cg_natsuki_summer', 'cg_haruka_summer',
    'cg_shion_winter', 'cg_hina_winter', 'cg_kanade_winter', 'cg_reina_winter', 'cg_akira_winter', 'cg_yukari_winter', 'cg_natsuki_winter', 'cg_haruka_winter',
    'cg_shion_date', 'cg_hina_date', 'cg_kanade_date', 'cg_reina_date', 'cg_akira_date', 'cg_yukari_date', 'cg_natsuki_date', 'cg_haruka_date',
    'cg_epilogue_shion', 'cg_epilogue_hina', 'cg_epilogue_kanade', 'cg_epilogue_reina', 'cg_epilogue_akira', 'cg_epilogue_yukari', 'cg_epilogue_natsuki', 'cg_epilogue_haruka', 'cg_epilogue_reunion',
    'cg_school_trip_kyoto', 'cg_cultural_festival_stage', 'cg_club_nationals',
  ];
  eq(CANONICAL_52_CGS.length, 52, 'canonical CG list itself has 52 ids');
  eq(Object.keys(E.CG_PATHS).length, 52, 'CG_PATHS registers all 52 canonical CGs');
  for (const cg of CANONICAL_52_CGS) {
    eq(E.CG_PATHS[cg], `assets/cg/${cg}.webp`, `CG_PATHS ${cg} (V3)`);
  }
  for (const fn of ['evaluateGraduation1999', 'evaluateCareer2027', 'getEpilogue2027', 'resolveNicknameChoice', 'resolveV3MiniGame', 'getDisplayNameForHeroine', 'buildTimeCapsuleLines']) {
    eq(typeof E[fn], 'function', `V3 export ${fn} is a function`);
  }
  eq(E.CONFESSION_CG_MAP.shion, 'cg_shion_confession', 'CONFESSION_CG_MAP shion');
  eq(E.CONFESSION_CG_MAP.hina, 'cg_hina_confession', 'CONFESSION_CG_MAP hina (V3 bespoke)');
  eq(E.CONFESSION_CG_MAP.haruka, 'cg_haruka_confession', 'CONFESSION_CG_MAP haruka');
  ok(E.HEROINE_IDS.every((id) => E.V3_CG_EVENTS[id]?.summer && E.V3_CG_EVENTS[id]?.winter && E.V3_CG_EVENTS[id]?.date), 'V3_CG_EVENTS summer/winter/date for all 8 heroines');
  ok(E.HEROINE_IDS.every((id) => Array.isArray(E.NICKNAME_EVENTS[id]?.options) && E.NICKNAME_EVENTS[id].options.length === 3), 'NICKNAME_EVENTS offers 3 options per heroine');
  eq(E.GRADUATION_PATHS_1999.length, 12, 'GRADUATION_PATHS_1999 has 12 destinations');
  ok(E.GRADUATION_PATHS_1999.every((p) => p.id && p.title && ['S', 'A', 'B', 'C'].includes(p.tier) && typeof p.match === 'function'), 'every 1999 path has id/title/tier/match');
  eq(E.MODERN_CAREERS_2027.length, 10, 'MODERN_CAREERS_2027 has 10 careers');
  ok(E.MODERN_CAREERS_2027.every((p) => p.id && p.title && typeof p.match === 'function'), 'every 2027 career has id/title/match');
  deepEq(Object.keys(E.EPILOGUES_2027).sort(), [...E.HEROINE_IDS, 'solo'].sort(), 'EPILOGUES_2027 keyed by 8 heroines + solo');
  for (const id of E.HEROINE_IDS) {
    eq(E.EPILOGUES_2027[id].cg, `cg_epilogue_${id}`, `EPILOGUES_2027 ${id} cg`);
    eq(E.EPILOGUES_2027[id].bgm, 'epilogue_2027', `EPILOGUES_2027 ${id} bgm`);
    ok(Array.isArray(E.EPILOGUES_2027[id].lines) && E.EPILOGUES_2027[id].lines.length >= 5, `EPILOGUES_2027 ${id} has lines`);
  }
  eq(E.EPILOGUES_2027.solo.cg, 'cg_epilogue_reunion', 'solo epilogue uses reunion CG');
  ok(['pillow_fight', 'starlight_shooter', 'cultural_rhythm', 'goldfish_scoop'].every((t) => E.MINIGAME_SCRIPTS_V3[t]?.rank1 && E.MINIGAME_SCRIPTS_V3[t]?.rank2 && E.MINIGAME_SCRIPTS_V3[t]?.rank3), 'MINIGAME_SCRIPTS_V3 rank scripts for all 4 new games');
  const galV3 = E.getGalleryStatus();
  eq(galV3.length, 61, 'getGalleryStatus returns 61 items (52 CGs + 9 endings)');
  eq(galV3.filter((i) => i.type === 'cg').length, 52, 'gallery holds 52 CG entries');
  eq(galV3.filter((i) => i.type === 'ending').length, 9, 'gallery holds 9 ending entries');
  ok(CANONICAL_52_CGS.every((cg) => galV3.some((i) => i.id === cg && i.image === `assets/cg/${cg}.webp`)), 'every gallery CG entry maps to its webp path');

  section('V3: history telemetry & migration');
  const h0 = fresh();
  eq(h0.history.bestExamRank, 200, 'history.bestExamRank starts at 200');
  eq(h0.history.datesCompleted, 0, 'history.datesCompleted starts at 0');
  deepEq(h0.history.spotCounts, {}, 'history.spotCounts starts empty');
  deepEq(h0.history.giftsGiven, [], 'history.giftsGiven starts empty');
  eq(h0.history.bombsExploded, 0, 'history.bombsExploded starts at 0');
  deepEq(h0.history.nicknames, {}, 'history.nicknames starts empty');
  deepEq(h0.history.miniGameBest, {}, 'history.miniGameBest starts empty');
  const hExam = fresh(); hExam.week = 13;
  Object.assign(hExam.stats, { arts: 200, science: 200, culture: 200, misc: 200 });
  E.executeWeeklyAction(hExam, 'study_arts');
  eq(hExam.history.bestExamRank, hExam.lastExam.rank, 'exam updates history.bestExamRank');
  ok(hExam.history.bestExamRank < 200, 'bestExamRank improves after a strong exam');
  const hDate = fresh(); hDate.heroines.hina.met = true; hDate.heroines.hina.affection = 80; hDate.heroines.hina.lastContactWeek = 0;
  E.callHeroineForDate(hDate, 'hina', 'park');
  E.startScheduledDate(hDate);
  eq(hDate.history.datesCompleted, 1, 'date increments history.datesCompleted');
  eq(hDate.history.spotCounts.park, 1, 'date increments history.spotCounts[park]');
  eq(hDate.history.mostVisitedSpot, 'park', 'history.mostVisitedSpot tracks the favourite spot');
  const hGift = fresh(); hGift.heroines.shion.affection = 40;
  E.resolveBirthdayGift(hGift, 'shion', S.CHARACTERS.shion.favGifts[0]);
  eq(hGift.history.giftsGiven.length, 1, 'birthday gift recorded in history.giftsGiven');
  eq(hGift.history.giftsGiven[0], S.CHARACTERS.shion.favGifts[0], 'history.giftsGiven stores the gift id');
  const hBomb = fresh();
  runWeeks(hBomb, 'rest', 15);
  hBomb.heroines.shion.affection = 80; hBomb.stats.stress = 10;
  E.executeWeeklyAction(hBomb, 'rest');
  ok(hBomb.history.bombsExploded >= 1, 'bomb explosion recorded in history.bombsExploded');
  eq(hBomb.history.bombsExploded, hBomb.bombExplosions, 'history.bombsExploded mirrors state.bombExplosions');
  const v1WithHistory = {
    version: 1, playerName: '迁移君', bloodType: 'O', club: 'literature', seed: 5, rngState: 999, week: 10,
    stats: { arts: 50, science: 50, culture: 50, sports: 50, misc: 50, charm: 50, guts: 50, stress: 10, club: 20 },
    heroines: { shion: { id: 'shion', met: true, affection: 66, heartbeat: 33, lastContactWeek: 10 } },
    haruka: { actIndex: 2, seenActs: [1, 2], encounters: 2 }, meta: {}, galleryUnlocked: [], examHistory: [], log: [],
    history: { bestExamRank: 42, datesCompleted: 3, nicknames: { shion: '悠真' } },
  };
  const migratedV3 = E.importSaveCode(JSON.stringify(v1WithHistory));
  ok(migratedV3, 'V1/V2 save with partial history imports');
  eq(migratedV3.history.bestExamRank, 42, 'migration preserves recorded bestExamRank');
  eq(migratedV3.history.datesCompleted, 3, 'migration preserves recorded datesCompleted');
  eq(migratedV3.history.nicknames.shion, '悠真', 'migration preserves recorded nicknames');
  deepEq(migratedV3.history.spotCounts, {}, 'migration defaults missing spotCounts');
  deepEq(migratedV3.history.miniGameBest, {}, 'migration defaults missing miniGameBest');
  eq(E.getDisplayNameForHeroine(migratedV3, 'shion'), '悠真', 'migrated nickname drives getDisplayNameForHeroine');
  const migratedPlain = E.importSaveCode(JSON.stringify({ ...v1WithHistory, history: undefined }));
  eq(migratedPlain.history.bestExamRank, 200, 'save without any history migrates to default bestExamRank');
  ok(migratedPlain.history && typeof migratedPlain.history.v3EventsSeen === 'object', 'save without history gains v3EventsSeen');

  section('V3: heartbeat nickname system');
  eq(E.getDisplayNameForHeroine(fresh(), 'shion'), '林 悠真', 'display name falls back to playerName');
  const nState = fresh(); nState.heroines.shion.affection = 70; nState.heroines.shion.heartbeat = 55;
  const nRes = E.executeWeeklyAction(nState, 'rest');
  eq(nRes.nicknameOffer?.heroineId, 'shion', 'nicknameOffer fires at affection>=65 & heartbeat>=48');
  ok(Array.isArray(nRes.nicknameOffer?.event?.options) && nRes.nicknameOffer.event.options.length === 3, 'nicknameOffer event carries 3 options');
  const nAffBefore = nState.heroines.shion.affection; const nHbBefore = nState.heroines.shion.heartbeat;
  const nChoice = E.resolveNicknameChoice(nState, 'shion', nRes.nicknameOffer.event.options[0].id);
  ok(typeof nChoice.nickname === 'string' && nChoice.nickname.length > 0, 'resolveNicknameChoice returns a nickname');
  eq(nState.history.nicknames.shion, nChoice.nickname, 'nickname persisted in history.nicknames');
  eq(nState.history.nicknameAsked.shion, true, 'nicknameAsked marked after resolving');
  eq(nState.heroines.shion.affection, Math.min(100, nAffBefore + 6), 'nickname choice grants +6 affection');
  eq(nState.heroines.shion.heartbeat, Math.min(100, nHbBefore + 10), 'nickname choice grants +10 heartbeat');
  ok(Array.isArray(nChoice.lines) && nChoice.lines.length >= 1, 'nickname choice returns reply lines');
  ok(!nChoice.lines.some((b) => typeof b.text === 'string' && b.text.includes('{nick}')), 'nickname lines have {nick} substituted');
  eq(E.getDisplayNameForHeroine(nState, 'shion'), nChoice.nickname, 'display name uses the saved nickname');
  eq(E.executeWeeklyAction(nState, 'rest').nicknameOffer, null, 'no nickname re-offer after nicknameAsked');
  const nCustom = fresh();
  const nCustomRes = E.resolveNicknameChoice(nCustom, 'hina', 'custom', '小悠');
  eq(nCustomRes.nickname, '小悠', 'custom nickname honoured');
  eq(E.getDisplayNameForHeroine(nCustom, 'hina'), '小悠', 'custom nickname drives display name');
  const nHaruka = fresh(); nHaruka.haruka.actIndex = 9;
  eq(E.executeWeeklyAction(nHaruka, 'rest').nicknameOffer?.heroineId, 'haruka', 'nicknameOffer fires for Haruka at actIndex>=9');
  const nHarukaRes = E.resolveNicknameChoice(nHaruka, 'haruka', E.NICKNAME_EVENTS.haruka.options[0].id);
  eq(nHaruka.history.nicknames.haruka, nHarukaRes.nickname, 'Haruka nickname persisted');
  eq(nHaruka.haruka.affection, 6, 'Haruka nickname choice grants +6 affection');

  section('V3: seasonal/date/milestone CG triggers & theme BGM');
  const bgmMeet = fresh(); bgmMeet.stats.sports = 30;
  const bgmMeetRes = E.executeWeeklyAction(bgmMeet, 'train_sports');
  eq(bgmMeetRes.triggeredScenes.find((sc) => sc.meta?.meetHeroineId === 'hina')?.bgm, 'theme_hina', 'meet scene defaults to theme_<heroineId> BGM');
  const bgmDateState = fresh(); bgmDateState.heroines.hina.met = true; bgmDateState.heroines.hina.affection = 80;
  E.callHeroineForDate(bgmDateState, 'hina', 'park');
  const bgmDateScene = E.startScheduledDate(bgmDateState).scene;
  ok(typeof bgmDateScene.bgm === 'string' && bgmDateScene.bgm.length > 0, 'date scene carries a BGM (its own, or the heroine theme by default)');
  // Unspecified-BGM routing: strip bgm from copies of the data, then restore.
  const origDateScene = S.DATE_SCENES.hina.park.heartbeat;
  S.DATE_SCENES.hina.park.heartbeat = { ...origDateScene, bgm: undefined };
  try {
    const bgmDate2 = fresh(); bgmDate2.heroines.hina.met = true; bgmDate2.heroines.hina.affection = 80;
    E.callHeroineForDate(bgmDate2, 'hina', 'park');
    eq(E.startScheduledDate(bgmDate2).scene.bgm, 'theme_hina', 'date scene defaults to theme_<heroineId> BGM when unspecified');
  } finally { S.DATE_SCENES.hina.park.heartbeat = origDateScene; }
  const origSigScene = S.SIGNATURE_CG_EVENTS.shion;
  S.SIGNATURE_CG_EVENTS.shion = { ...origSigScene, bgm: undefined };
  try {
    const bgmSig = fresh(); bgmSig.heroines.shion.affection = 70; bgmSig.heroines.shion.heartbeat = 50;
    eq(E.executeWeeklyAction(bgmSig, 'rest').triggeredScenes.find((sc) => sc.meta?.eventKey === 'signature_cg')?.bgm, 'theme_shion', 'signature CG scene defaults to theme_<heroineId> BGM when unspecified');
  } finally { S.SIGNATURE_CG_EVENTS.shion = origSigScene; }
  const vSummer = fresh(); vSummer.week = 16; vSummer.heroines.shion.affection = 90; vSummer.heroines.shion.lastContactWeek = 16;
  const vSummerRes = E.executeWeeklyAction(vSummer, 'rest');
  const summerScene = vSummerRes.triggeredScenes.find((sc) => sc.meta?.eventKey === 'v3_summer');
  ok(summerScene, 'V3 summer CG scene fires in Aug W2/W3');
  eq(summerScene?.cg, 'cg_shion_summer', 'summer scene unlocks the highest-affection heroine summer CG');
  eq(summerScene?.bgm, 'theme_shion', 'summer scene carries heroine theme BGM');
  ok(vSummer.history.v3EventsSeen.shion_summer !== undefined, 'summer event marked seen in history.v3EventsSeen');
  ok(E.getGalleryStatus().unlocked.includes('cg_shion_summer'), 'summer CG unlocked in gallery');
  const vSummerAgain = fresh(); vSummerAgain.week = 16; vSummerAgain.heroines.shion.affection = 90; vSummerAgain.heroines.shion.lastContactWeek = 16;
  E.executeWeeklyAction(vSummerAgain, 'rest');
  vSummerAgain.week = 17;
  ok(!E.executeWeeklyAction(vSummerAgain, 'rest').triggeredScenes.some((sc) => sc.meta?.eventKey === 'v3_summer' && sc.cg === 'cg_shion_summer'), 'summer CG fires only once per heroine');
  const vWinter = fresh(); vWinter.week = 34; vWinter.heroines.kanade.met = true; vWinter.heroines.kanade.affection = 95; vWinter.heroines.kanade.heartbeat = 50; vWinter.heroines.kanade.lastContactWeek = 34;
  const winterScene = E.executeWeeklyAction(vWinter, 'rest').triggeredScenes.find((sc) => sc.meta?.eventKey === 'v3_winter');
  eq(winterScene?.cg, 'cg_kanade_winter', 'V3 winter CG scene fires Dec W4 / Jan W1 with its CG');
  const vDate = fresh(); vDate.heroines.hina.met = true; vDate.heroines.hina.affection = 85; vDate.heroines.hina.heartbeat = 60;
  E.callHeroineForDate(vDate, 'hina', 'park');
  const vDateRes = E.startScheduledDate(vDate);
  eq(vDateRes.v3CgScene?.cg, 'cg_hina_date', 'heartbeat date at affection>=76 triggers V3 date CG scene');
  ok(E.getGalleryStatus().unlocked.includes('cg_hina_date'), 'date CG unlocked in gallery');
  E.callHeroineForDate(vDate, 'hina', 'park');
  eq(E.startScheduledDate(vDate).v3CgScene, null, 'date CG fires only once per heroine');
  eq(vDate.history.datesCompleted, 2, 'both dates counted in history');
  ok(scenesAtWeek(74).some((sc) => sc.cg === 'cg_school_trip_kyoto'), 'Y2 School Trip triggers cg_school_trip_kyoto scene');
  ok(E.getGalleryStatus().unlocked.includes('cg_school_trip_kyoto'), 'school trip CG unlocked in gallery');
  ok(scenesAtWeek(30).some((sc) => sc.cg === 'cg_cultural_festival_stage'), 'Cultural Festival triggers cg_cultural_festival_stage scene');
  ok(scenesAtWeek(113, (s) => { s.stats.club = 100; }).some((sc) => sc.cg === 'cg_club_nationals'), 'Y3 Club Nationals triggers cg_club_nationals scene');

  section('V3: mini-game hooks & resolveV3MiniGame');
  const mgGold = fresh(); mgGold.week = 17;
  eq(E.executeWeeklyAction(mgGold, 'rest').pendingMiniGame?.type, 'goldfish_scoop', 'goldfish_scoop pending at Summer Fireworks (Aug W3)');
  const mgPillow = fresh(); mgPillow.week = 73;
  eq(E.executeWeeklyAction(mgPillow, 'rest').pendingMiniGame?.type, 'pillow_fight', 'pillow_fight pending on Y2 School Trip');
  const mgRhythm = fresh(); mgRhythm.week = 77;
  eq(E.executeWeeklyAction(mgRhythm, 'rest').pendingMiniGame?.type, 'cultural_rhythm', 'cultural_rhythm pending at Cultural Festival');
  let starlightFound = 0; let starlightState = null;
  for (let seed = 1; seed <= 60; seed += 1) {
    const s = E.createNewGame({ seed: `star-${seed}` }); s.heroines.shion.affection = 50;
    E.callHeroineForDate(s, 'shion', 'cafe');
    const d = E.startScheduledDate(s);
    if (d.pendingMiniGame?.type === 'starlight_shooter') { starlightFound += 1; if (!starlightState) starlightState = s; }
  }
  ok(starlightFound >= 3, `starlight_shooter rolls on amusement/cafe dates (${starlightFound}/60)`);
  starlightState.pendingMiniGame = null;
  E.callHeroineForDate(starlightState, 'shion', 'cafe');
  ok(E.startScheduledDate(starlightState).pendingMiniGame?.type !== 'starlight_shooter', 'starlight_shooter fires at most once per year');
  const MG_PRIMARY = { goldfish_scoop: 'charm', pillow_fight: 'guts', cultural_rhythm: 'culture', starlight_shooter: 'misc' };
  for (const type of Object.keys(MG_PRIMARY)) {
    const s = fresh(); s.heroines.shion.affection = 40; s.heroines.shion.heartbeat = 10;
    const statBefore = s.stats[MG_PRIMARY[type]];
    const res = E.resolveV3MiniGame(s, type, { rank: 1, score: 123, heroineId: 'shion' });
    eq(res.rank, 1, `resolveV3MiniGame ${type} returns rank`);
    eq(res.type, type, `resolveV3MiniGame ${type} echoes type`);
    ok(Array.isArray(res.lines) && res.lines.length >= 1, `resolveV3MiniGame ${type} returns rank lines`);
    ok(s.stats[MG_PRIMARY[type]] > statBefore, `resolveV3MiniGame ${type} awards ${MG_PRIMARY[type]}`);
    ok(s.heroines.shion.affection > 40, `resolveV3MiniGame ${type} awards affection`);
    eq(s.history.miniGameBest[type], 123, `resolveV3MiniGame ${type} records personal best`);
    E.resolveV3MiniGame(s, type, { rank: 3, score: 10, heroineId: 'shion' });
    eq(s.history.miniGameBest[type], 123, `resolveV3MiniGame ${type} keeps best against a lower score`);
  }
  const mgRank2 = E.resolveV3MiniGame(fresh(), 'goldfish_scoop', { rank: 2, score: 55, heroineId: 'shion' });
  eq(mgRank2.rank, 2, 'resolveV3MiniGame honours rank2 results');
  ok(mgRank2.deltas && typeof mgRank2.deltas === 'object', 'resolveV3MiniGame returns deltas object');

  section('V3: 1999 graduation, 2027 careers & epilogues');
  const gElite = fresh(); Object.assign(gElite.stats, { arts: 200, science: 200, culture: 200, misc: 200 });
  const elite1999 = E.evaluateGraduation1999(gElite);
  eq(elite1999.tier, 'S', 'maxed academics earn an S-tier 1999 destination');
  ok(['elite_university', 'top_national_uni', 'frontier_tech_institute'].includes(elite1999.id), `maxed academics earn top S-tier university path (got ${elite1999.id})`);
  const low1999 = E.evaluateGraduation1999(fresh());
  ok(['normal_college', 'ronin_retry'].includes(low1999.id), 'low-stat state still gets a guaranteed 1999 fallback');
  ok(typeof low1999.title === 'string' && low1999.title.length > 0, '1999 fallback carries a title');
  const gSci = fresh(); Object.assign(gSci.stats, { science: 200, misc: 180 });
  ok(['ai_founder', 'ai_frontier_founder'].includes(E.evaluateCareer2027(gSci, elite1999).id), 'science-focused state earns the AI founder 2027 career');
  const lowCareer = E.evaluateCareer2027(fresh(), low1999);
  ok(typeof lowCareer.title === 'string' && lowCareer.title.length > 0, 'career evaluation always falls back to a 2027 career');
  const epiShion = E.getEpilogue2027(fresh(), 'shion', elite1999, E.evaluateCareer2027(gElite, elite1999));
  eq(epiShion.cg, 'cg_epilogue_shion', 'getEpilogue2027 shion CG');
  eq(epiShion.bgm, 'epilogue_2027', 'getEpilogue2027 bgm is epilogue_2027');
  ok(epiShion.yearLabel.includes('2027'), 'getEpilogue2027 yearLabel mentions 2027');
  ok(Array.isArray(epiShion.lines) && epiShion.lines.length >= 5, 'getEpilogue2027 returns epilogue lines');
  eq(E.getEpilogue2027(fresh(), 'solo').cg, 'cg_epilogue_reunion', 'getEpilogue2027 solo uses reunion CG');
  const capsuleState = fresh();
  capsuleState.history.bestExamRank = 3; capsuleState.history.datesCompleted = 12;
  capsuleState.history.spotCounts = { park: 5 }; capsuleState.history.mostVisitedSpot = 'park';
  capsuleState.history.nicknames.shion = '悠真';
  const capsule = E.buildTimeCapsuleLines(capsuleState, 'shion', elite1999, E.evaluateCareer2027(gElite, elite1999));
  ok(capsule.length >= 5 && capsule.length <= 7, 'time capsule returns 5-7 lines');
  ok(capsule.map((b) => b.text).join('').includes('第3名'), 'time capsule reads bestExamRank from history');
  ok(capsule.map((b) => b.text).join('').includes('12次'), 'time capsule reads datesCompleted from history');
  const gradV3 = makeEligible(fresh(), 'hina'); gradV3.week = 144;
  const endingV3 = E.resolveGraduation(gradV3);
  eq(endingV3.id, 'hina', 'V3 graduation still awards the eligible heroine ending');
  eq(endingV3.cg, 'cg_hina_confession', 'V3 graduation uses the bespoke confession CG');
  ok(endingV3.grad1999 && typeof endingV3.grad1999.title === 'string', 'graduation returns grad1999');
  ok(endingV3.career2027 && typeof endingV3.career2027.title === 'string', 'graduation returns career2027');
  eq(endingV3.epilogue2027?.cg, 'cg_epilogue_hina', 'graduation returns the 2027 epilogue for the heroine');
  ok(Array.isArray(endingV3.timeCapsuleLines) && endingV3.timeCapsuleLines.length >= 5, 'graduation returns timeCapsuleLines');
  ok(endingV3.lifeCard && endingV3.lifeCard.heroineId === 'hina', 'graduation returns a lifeCard for the heroine');
  eq(endingV3.lifeCard.grad1999Title, endingV3.grad1999.title, 'lifeCard summarises the 1999 destination');
  eq(endingV3.lifeCard.career2027Title, endingV3.career2027.title, 'lifeCard summarises the 2027 career');
  eq(endingV3.lifeCard.confessionCg, 'cg_hina_confession', 'lifeCard records the confession CG');
  ok(E.getGalleryStatus().unlocked.includes('cg_hina_confession'), 'graduation unlocks the confession CG in gallery');
  ok(E.getGalleryStatus().unlocked.includes('cg_epilogue_hina'), 'graduation unlocks the 2027 epilogue CG in gallery');
  const gradSoloV3 = fresh(); gradSoloV3.haruka.actIndex = 4; gradSoloV3.week = 144;
  const soloV3 = E.resolveGraduation(gradSoloV3);
  eq(soloV3.id, 'solo', 'V3 solo graduation still works');
  eq(soloV3.epilogue2027?.cg, 'cg_epilogue_reunion', 'solo graduation epilogue is the reunion CG');
  ok(E.getGalleryStatus().unlocked.includes('cg_epilogue_reunion'), 'solo graduation unlocks the reunion CG');

  // 15. Full 144-week playthroughs ---------------------------------------------------------------------
  section('full 144-week playthroughs');
  const ROTATION = ['study_arts', 'study_science', 'practice_culture', 'train_sports', 'groom_charm', 'read_misc', 'club_activity'];
  function playthrough({ seed, club, target, focus, dateTarget }) {
    const s = E.createNewGame({ seed, club, bloodType: 'O' });
    const scenes = [];
    let i = 0;
    let last = null;
    while (s.week < E.TOTAL_WEEKS) {
      const action = s.stats.stress > 70 ? 'rest' : focus[i % focus.length];
      i += 1;
      last = E.executeWeeklyAction(s, action);
      scenes.push(...last.triggeredScenes);
      if (dateTarget && s.week < E.TOTAL_WEEKS) {
        const id = dateTarget(s);
        if (id && s.heroines[id].met && !s.scheduledDate) {
          const loc = S.CHARACTERS[id].favLocations?.[0] || 'park';
          const call = E.callHeroineForDate(s, id, loc);
          if (call.accepted) {
            const d = E.startScheduledDate(s);
            if (d.scene?.choice) {
              const opt = [...d.scene.choice.options].sort((a, b) => ((b.affectionDelta || 0) + (b.heartbeatDelta || 0)) - ((a.affectionDelta || 0) + (a.heartbeatDelta || 0)))[0];
              E.resolveSceneChoice(s, d.scene, opt.id);
            }
          }
        }
      }
      void target;
    }
    return { state: s, scenes, last };
  }
  const countKey = (scenes, key) => scenes.filter((sc) => sc.meta?.eventKey === key).length;
  const countExam = (scenes) => scenes.filter((sc) => String(sc.meta?.eventKey || '').startsWith('exam')).length;

  // Haruka / no-dating balanced run: doubles as the seasonal census.
  const harukaRun = playthrough({ seed: 2028, club: 'literature', focus: ROTATION, dateTarget: null });
  eq(harukaRun.state.week, 144, 'playthrough reaches week 144');
  eq(harukaRun.last.isGraduation, true, 'final week reports isGraduation');
  ok(E.VISIBLE_HEROINES.every((id) => harukaRun.state.heroines[id].met), 'all visible heroines met during a normal 3-year run');
  eq(harukaRun.state.haruka.actIndex, 12, 'all 12 Haruka acts reachable in a normal run (actIndex=12)');
  deepEq(harukaRun.scenes.filter((sc) => sc.meta?.eventKey === 'haruka_act').map((sc) => sc.meta.harukaAct),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 'Haruka Acts 1..12 fire in order across Y1-Y3');
  eq(countExam(harukaRun.scenes), 9, '9 exams across 3 years (Jul/Dec/Mar each year)');
  eq(countKey(harukaRun.scenes, 'sports_festival'), 3, 'Sports Festival x3');
  eq(countKey(harukaRun.scenes, 'summer_fireworks'), 3, 'Fireworks x3');
  eq(countKey(harukaRun.scenes, 'cultural_festival'), 3, 'Cultural Festival x3');
  eq(countKey(harukaRun.scenes, 'christmas_party'), 3, 'Christmas x3');
  eq(countKey(harukaRun.scenes, 'new_year_shrine'), 3, 'New Year Shrine x3');
  eq(countKey(harukaRun.scenes, 'valentine_choco'), 3, 'Valentine x3');
  eq(countKey(harukaRun.scenes, 'school_trip'), 1, 'School Trip exactly once (Y2)');
  ok(countKey(harukaRun.scenes, 'valentine_haruka_locker') >= 1, 'Haruka locker chocolate appears during the run');
  eq(harukaRun.state.examHistory.length, 9, 'examHistory holds all 9 exams');
  eq(E.resolveGraduation(harukaRun.state).id, 'haruka', 'no-dating run ends with Haruka hidden ending');

  // Shion-focused run (trains all 6 balanced stats required by Shion).
  const SHION_FOCUS = ['study_arts', 'study_science', 'practice_culture', 'train_sports', 'groom_charm', 'read_misc'];
  const shionRun = playthrough({ seed: 2026, club: 'literature', focus: SHION_FOCUS, dateTarget: () => 'shion' });
  eq(shionRun.state.week, 144, 'shion run reaches graduation');
  const shionReq = S.CHARACTERS.shion.confessionReq;
  ok(shionRun.state.heroines.shion.affection >= shionReq.affection, 'shion run reaches her affection threshold by dating');
  eq(E.resolveGraduation(shionRun.state).id, 'shion', 'shion-focused 3-year run earns the Shion ending');

  // Hina-focused run.
  const hinaRun = playthrough({
    seed: 2027, club: 'track',
    focus: ['train_sports', 'club_activity', 'train_sports', 'study_arts', 'train_sports', 'club_activity', 'read_misc'],
    dateTarget: () => 'hina',
  });
  eq(hinaRun.state.week, 144, 'hina run reaches graduation');
  ok(hinaRun.state.stats.sports >= S.CHARACTERS.hina.confessionReq.stats.sports, 'hina run reaches her sports threshold');
  eq(E.resolveGraduation(hinaRun.state).id, 'hina', 'sports-focused 3-year run earns the Hina ending');

  // Akira / Yukari / Natsuki focused runs (V2 heroines).
  const akiraRun = playthrough({
    seed: 2030, club: 'science',
    focus: ['study_science', 'read_misc', 'study_science', 'read_misc', 'club_activity'],
    dateTarget: () => 'akira',
  });
  eq(akiraRun.state.week, 144, 'akira run reaches graduation');
  eq(akiraRun.state.heroines.akira.met, true, 'akira met during her run');
  eq(E.resolveGraduation(akiraRun.state).id, 'akira', 'science-focused 3-year run earns the Akira ending');

  // Yukari run (custom): defuse others' critical bombs at their *disliked*
  // location (minimal +1 gain, worst choice) so chain explosions don't wipe
  // her out, while fully dating Yukari at her favourite location.
  const yukariState = E.createNewGame({ seed: 2031, club: 'art', bloodType: 'O' });
  const YUKARI_FOCUS = ['practice_culture', 'study_arts', 'train_sports', 'practice_culture', 'study_arts'];
  for (let i = 0; yukariState.week < E.TOTAL_WEEKS; i += 1) {
    const res = E.executeWeeklyAction(yukariState, yukariState.stats.stress > 70 ? 'rest' : YUKARI_FOCUS[i % YUKARI_FOCUS.length]);
    if (res.birthdayOffer?.heroineId === 'yukari') E.resolveBirthdayGift(yukariState, 'yukari', S.CHARACTERS.yukari.favGifts[0]);
    if (res.walkHomeOffer?.heroineId === 'yukari') E.resolveWalkHome(yukariState, 'yukari', true);
    if (yukariState.week >= E.TOTAL_WEEKS) break;
    const urgent = E.VISIBLE_HEROINES.find((id) => id !== 'yukari' && yukariState.heroines[id].met && yukariState.heroines[id].bombState === 'critical');
    const target = urgent || (yukariState.heroines.yukari.met ? 'yukari' : 'shion');
    if (!yukariState.scheduledDate && yukariState.heroines[target].met) {
      const loc = urgent ? (S.CHARACTERS[target].dislikedLocations?.[0] || 'shrine') : (S.CHARACTERS[target].favLocations?.[0] || 'park');
      if (E.callHeroineForDate(yukariState, target, loc).accepted) {
        const d = E.startScheduledDate(yukariState);
        if (d.scene?.choice) {
          const opts = [...d.scene.choice.options].sort((a, b) => ((a.affectionDelta || 0) + (a.heartbeatDelta || 0)) - ((b.affectionDelta || 0) + (b.heartbeatDelta || 0)));
          E.resolveSceneChoice(yukariState, d.scene, urgent ? opts[0].id : opts[opts.length - 1].id);
        }
        if (!urgent) E.resolvePostDateWalk(yukariState, target, true);
      }
    }
  }
  const yukariRun = { state: yukariState };
  eq(yukariRun.state.week, 144, 'yukari run reaches graduation');
  eq(yukariRun.state.heroines.yukari.met, true, 'yukari met during her run');
  eq(E.resolveGraduation(yukariRun.state).id, 'yukari', 'culture/arts-focused 3-year run earns the Yukari ending');

  const natsukiRun = playthrough({
    seed: 2032, club: 'track',
    focus: ['train_sports', 'club_activity', 'train_sports', 'study_arts', 'train_sports'],
    dateTarget: () => 'natsuki',
  });
  eq(natsukiRun.state.week, 144, 'natsuki run reaches graduation');
  eq(natsukiRun.state.heroines.natsuki.met, true, 'natsuki met during her run');
  eq(E.resolveGraduation(natsukiRun.state).id, 'natsuki', 'sports-focused 3-year run earns the Natsuki ending');

  // Acting after graduation is a safe no-op graduation marker.
  const post = E.executeWeeklyAction(shionRun.state, 'rest');
  eq(post.isGraduation, true, 'actions at week 144 report graduation');
  eq(shionRun.state.week, 144, 'week never exceeds 144');
} finally {
  if (linkedStubIsOurs) {
    try { fs.unlinkSync(storyPath); } catch { /* already gone */ }
  }
}

section('cleanup');
if (linkedStubIsOurs) {
  ok(!fs.existsSync(storyPath), 'temporary js/story_data.js symlink removed after tests');
} else {
  ok(fs.existsSync(storyPath), 'real js/story_data.js left untouched');
}

console.log(`\n${'='.repeat(60)}`);
console.log(`engine.test.mjs: ${passed} passed, ${failed} failed (${passed + failed} assertions)`);
if (failures.length) {
  console.log('FAILURES:');
  for (const f of failures) console.log(`  - ${f}`);
}
process.exitCode = failed ? 1 : 0;
