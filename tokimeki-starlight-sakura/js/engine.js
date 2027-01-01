// 《星樱回忆 · 三年之约》 — pure deterministic 3-year simulation engine.
// Pure ESM. The only module it loads is the frozen story-data contract
// module sitting next to it. No DOM access; the only browser global it
// ever touches is localStorage, always behind a typeof guard, so the
// exact same code runs in a browser and under Node.js.

// Namespace import: ONLY from ./story_data.js, and tolerant of a V1-era
// story_data that does not yet export every V2 name (missing = undefined).
import * as storyData from './story_data.js';

const CHARACTERS = storyData.CHARACTERS;
const DATE_SPOTS = storyData.DATE_SPOTS;
const OPENING_SCENE = storyData.OPENING_SCENE;
const MEET_SCENES = storyData.MEET_SCENES;
const PHONE_RESPONSES = storyData.PHONE_RESPONSES;
const DATE_SCENES = storyData.DATE_SCENES;
const SEASONAL_EVENTS = storyData.SEASONAL_EVENTS;
const BOMB_SCRIPTS = storyData.BOMB_SCRIPTS;
const HARUKA_ACTS = storyData.HARUKA_ACTS;
const KENTA_INTEL_LINES = storyData.KENTA_INTEL_LINES;
const ENDINGS = storyData.ENDINGS;
const GALLERY_META = storyData.GALLERY_META;
const GIFTS = storyData.GIFTS;
const WALK_HOME_SCRIPTS = storyData.WALK_HOME_SCRIPTS || storyData.WALK_HOME;
const BIRTHDAY_SCENES = storyData.BIRTHDAY_SCENES;
const INCOMING_CALLS = storyData.INCOMING_CALLS;
const POST_DATE_WALK = storyData.POST_DATE_WALK;
const SIGNATURE_CG_EVENTS = storyData.SIGNATURE_CG_EVENTS;
const DELINQUENT_BATTLE_SCRIPTS = storyData.DELINQUENT_BATTLE_SCRIPTS;
const SPORTS_DASH_SCRIPTS = storyData.SPORTS_DASH_SCRIPTS;
const getDateSceneFn = typeof storyData.getDateScene === 'function' ? storyData.getDateScene : null;

// ---------------------------------------------------------------------------
// Section 1 canonical constants
// ---------------------------------------------------------------------------

export const WEEKS_PER_MONTH = 4;
export const WEEKS_PER_YEAR = 48;
export const TOTAL_WEEKS = 144; // 3 years x 12 months x 4 weeks, week 0..143

export const HIDDEN_HEROINE = 'haruka';
// V3-ready: derive visible heroines from CHARACTERS (!hidden && id!=='kenta').
// Canonical V2 order first, any future V3 heroines appended in data order.
const CANONICAL_VISIBLE = ['shion', 'hina', 'kanade', 'reina', 'akira', 'yukari', 'natsuki'];
function deriveVisibleHeroines() {
  const derived = [];
  if (CHARACTERS && typeof CHARACTERS === 'object') {
    for (const [key, c] of Object.entries(CHARACTERS)) {
      if (!c || typeof c !== 'object' || c.hidden) continue;
      const id = typeof c.id === 'string' && c.id ? c.id : key;
      if (id === 'kenta' || derived.includes(id)) continue;
      derived.push(id);
    }
  }
  if (!derived.length) return [...CANONICAL_VISIBLE];
  const ordered = CANONICAL_VISIBLE.filter((id) => derived.includes(id));
  for (const id of derived) if (!ordered.includes(id)) ordered.push(id);
  return ordered;
}
export const VISIBLE_HEROINES = deriveVisibleHeroines();
export const HEROINE_IDS = [...VISIBLE_HEROINES, HIDDEN_HEROINE];

export const STAT_KEYS = [
  'arts', 'science', 'culture', 'sports', 'misc', 'charm', 'guts', 'stress', 'club',
];

export const ACTION_KEYS = [
  'study_arts', 'study_science', 'practice_culture', 'train_sports',
  'groom_charm', 'read_misc', 'club_activity', 'rest',
];

export const CLUB_KEYS = ['literature', 'science', 'art', 'track'];
const CANONICAL_DATE_LOCATIONS = ['park', 'seaside', 'amusement', 'campus', 'shrine', 'aquarium', 'cinema', 'cafe'];
function deriveDateLocations() {
  const fromSpots = [];
  if (Array.isArray(DATE_SPOTS)) {
    for (const s of DATE_SPOTS) {
      const id = typeof s === 'string' ? s : s?.id;
      if (typeof id === 'string' && id && !fromSpots.includes(id)) fromSpots.push(id);
    }
  }
  if (!fromSpots.length) return [...CANONICAL_DATE_LOCATIONS];
  const ordered = CANONICAL_DATE_LOCATIONS.filter((id) => fromSpots.includes(id));
  for (const id of fromSpots) if (!ordered.includes(id)) ordered.push(id);
  return ordered;
}
export const DATE_LOCATIONS = deriveDateLocations();
export const DATE_LOCATION_IDS = DATE_LOCATIONS;

export const BG_PATHS = {
  bg_title_tree: 'assets/backgrounds/bg_title_tree.webp',
  bg_campus_spring: 'assets/backgrounds/bg_campus_spring.webp',
  bg_classroom: 'assets/backgrounds/bg_classroom.webp',
  bg_bedroom: 'assets/backgrounds/bg_bedroom.webp',
  bg_campus_autumn: 'assets/backgrounds/bg_campus_autumn.webp',
  bg_campus_winter: 'assets/backgrounds/bg_campus_winter.webp',
  bg_park_date: 'assets/backgrounds/bg_park_date.webp',
  bg_seaside_sunset: 'assets/backgrounds/bg_seaside_sunset.webp',
  bg_amusement_park: 'assets/backgrounds/bg_amusement_park.webp',
  bg_shrine_winter: 'assets/backgrounds/bg_shrine_winter.webp',
  bg_aquarium: 'assets/backgrounds/bg_aquarium.webp',
  bg_cinema: 'assets/backgrounds/bg_cinema.webp',
  bg_cafe_street: 'assets/backgrounds/bg_cafe_street.webp',
};

export const CG_PATHS = {
  cg_haruka_hallway: 'assets/cg/cg_haruka_hallway.webp',
  cg_confession_tree: 'assets/cg/cg_confession_tree.webp',
  cg_shion_confession: 'assets/cg/cg_shion_confession.webp',
  cg_hina_bento: 'assets/cg/cg_hina_bento.webp',
  cg_kanade_library: 'assets/cg/cg_kanade_library.webp',
  cg_reina_sunset: 'assets/cg/cg_reina_sunset.webp',
  cg_akira_lab: 'assets/cg/cg_akira_lab.webp',
  cg_yukari_tea: 'assets/cg/cg_yukari_tea.webp',
  cg_natsuki_pool: 'assets/cg/cg_natsuki_pool.webp',
  cg_haruka_confession: 'assets/cg/cg_haruka_confession.webp',
};

export const SAVE_KEY = 'tokimeki_save_v1';
export const GALLERY_KEY = 'tokimeki_gallery_v1';

const STAT_LIMITS = {
  arts: 250, science: 250, culture: 250, sports: 250, misc: 250,
  charm: 250, guts: 250, stress: 100, club: 200,
};

const ACTION_DEFS = [
  { id: 'study_arts', label: '学习文科', icon: '📖', desc: '钻研国文与历史，提升文科。', primaryStat: 'arts', stressDelta: 6 },
  { id: 'study_science', label: '学习理科', icon: '🔬', desc: '演算数理化，提升理科。', primaryStat: 'science', stressDelta: 6 },
  { id: 'practice_culture', label: '艺术修养', icon: '🎨', desc: '绘画与音乐熏陶，提升艺术。', primaryStat: 'culture', stressDelta: 5 },
  { id: 'train_sports', label: '体育锻炼', icon: '🏃', desc: '操场挥汗，提升运动与根性。', primaryStat: 'sports', stressDelta: 4 },
  { id: 'groom_charm', label: '时尚仪容', icon: '✨', desc: '打理发型与穿搭，提升容姿。', primaryStat: 'charm', stressDelta: 4 },
  { id: 'read_misc', label: '杂学阅读', icon: '📰', desc: '博览杂志与百科，提升杂学。', primaryStat: 'misc', stressDelta: 5 },
  { id: 'club_activity', label: '社团活动', icon: '🎺', desc: '参加所属社团，提升社团熟练度与相关能力。', primaryStat: 'club', stressDelta: 5 },
  { id: 'rest', label: '休息', icon: '😴', desc: '在家好好休息，大幅降低压力。', primaryStat: 'stress', stressDelta: -20 },
];
export const ACTION_DEFINITIONS = ACTION_DEFS;

const CLUB_RELATED_STAT = { literature: 'arts', science: 'science', art: 'culture', track: 'sports' };
const CLUB_LABELS = { literature: '文学社', science: '科学社', art: '美术社', track: '田径社' };

const BLOOD_BONUSES = {
  A: { arts: 5, science: 5 },
  B: { misc: 5, charm: 3, guts: 2 },
  O: { sports: 5, guts: 5, charm: 2 },
  AB: { culture: 5, science: 3, misc: 2 },
};

const CLUB_BONUSES = {
  literature: { arts: 8, culture: 4, club: 10 },
  science: { science: 8, misc: 4, club: 10 },
  art: { culture: 8, charm: 4, club: 10 },
  track: { sports: 8, guts: 4, club: 10 },
};

// Haruka hidden acts (V2: 12 acts): [first week the act can fire, last week,
// preferred actions]. Any weekly action at/after start+2 (or past its range)
// also fires it, so a normal one-action-per-week 3-year run sees every act.
// Windows are generated from HARUKA_ACTS.length so shorter/longer data works.
const HARUKA_CANONICAL_STARTS = [2, 14, 26, 38, 50, 62, 74, 86, 98, 110, 122, 134];
function buildHarukaWindows() {
  const count = Array.isArray(HARUKA_ACTS) && HARUKA_ACTS.length ? HARUKA_ACTS.length : 12;
  const windows = [];
  for (let i = 0; i < count; i += 1) {
    let start;
    if (i < HARUKA_CANONICAL_STARTS.length) start = HARUKA_CANONICAL_STARTS[i];
    else start = Math.min(TOTAL_WEEKS - 4, HARUKA_CANONICAL_STARTS[HARUKA_CANONICAL_STARTS.length - 1] + (i - HARUKA_CANONICAL_STARTS.length + 1) * 2);
    // For fewer than 12 acts, spread the last act to pre-graduation.
    if (count < 12 && i === count - 1) start = Math.max(start, 134);
    if (count !== 12 && count > 1 && i < count - 1) {
      start = Math.round(2 + (132 * i) / Math.max(1, count - 1));
      if (i === 0) start = 2;
    }
    windows.push({ start, end: Math.min(TOTAL_WEEKS - 1, start + 9), actions: ACTION_KEYS });
  }
  return windows;
}
const HARUKA_WINDOWS = buildHarukaWindows();
export const HARUKA_ACT_WINDOWS = HARUKA_WINDOWS.map((w) => ({ start: w.start, end: w.end }));

export const BOMB_WARNING_WEEKS = 8;
export const BOMB_CRITICAL_WEEKS = 12;
export const BOMB_EXPLODE_WEEKS = 16;

// Exact calendar weeks (0-based) on which fixed events fire after that
// week's action resolves. Exams are Jul W3 / Dec W2 / Mar W3 each year.
export const EXAM_WEEKS = [14, 33, 46, 62, 81, 94, 110, 129, 142];
export const SEASONAL_EVENT_WEEKS = {
  sports_festival: [6, 54, 102],
  exam: EXAM_WEEKS,
  summer_fireworks: [18, 66, 114],
  school_trip: [74],
  cultural_festival: [30, 78, 126],
  christmas_party: [35, 83, 131],
  new_year_shrine: [36, 84, 132],
  valentine_choco: [41, 89, 137],
  club_summer_camp: [64],
  club_national_win: [113],
  club_national_try: [113],
};

// ---------------------------------------------------------------------------
// Small utilities
// ---------------------------------------------------------------------------

function clamp(value, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

function clampStat(key, value) {
  return clamp(value, 0, STAT_LIMITS[key] ?? 250);
}

function clone(value) {
  if (value === null || typeof value !== 'object') return value;
  try {
    return JSON.parse(JSON.stringify(value));
  } catch {
    return value;
  }
}

function hashSeed(seed) {
  if (typeof seed === 'number' && Number.isFinite(seed)) return Math.trunc(seed) >>> 0;
  const text = String(seed ?? '');
  let h = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Deterministic LCG kept inside the serializable state, so a saved and
// reloaded game continues the exact same random sequence.
function nextRandom(state) {
  let s = (Number(state.rngState) >>> 0) || 0x9e3779b9;
  s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
  state.rngState = s;
  return s / 4294967296;
}

function getStorage() {
  try {
    if (typeof localStorage !== 'undefined' && localStorage) return localStorage;
  } catch {
    return null;
  }
  return null;
}

let memorySave = null;
const memoryGallery = new Set();

function readGallerySet() {
  const set = new Set(memoryGallery);
  const storage = getStorage();
  if (storage) {
    try {
      const raw = storage.getItem(GALLERY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) parsed.forEach((id) => set.add(id));
      }
    } catch { /* corrupted gallery storage is ignored */ }
  }
  return set;
}

function writeGallerySet(set) {
  memoryGallery.clear();
  set.forEach((id) => memoryGallery.add(id));
  const storage = getStorage();
  if (storage) {
    try { storage.setItem(GALLERY_KEY, JSON.stringify([...set])); } catch { /* ignore */ }
  }
}

function fillText(text, state) {
  if (typeof text !== 'string') return text;
  const name = state?.playerName || '林 悠真';
  return text.split('{player}').join(name);
}

function formatBeat(beat, state) {
  if (!beat || typeof beat !== 'object') return beat;
  return { ...beat, text: fillText(beat.text, state) };
}

function formatLines(lines, state) {
  return Array.isArray(lines) ? lines.map((b) => formatBeat(b, state)) : [];
}

// Resolve a story-data entry that may be a Scene object or a generator.
function resolveSceneEntry(entry, context, fallbackId) {
  let scene = null;
  if (typeof entry === 'function') {
    try { scene = entry(context); } catch { scene = null; }
    if (!scene || typeof scene !== 'object') {
      try { scene = entry(context?.state); } catch { scene = null; }
    }
    if (!scene || typeof scene !== 'object') {
      try { scene = entry(); } catch { scene = null; }
    }
  } else if (entry && typeof entry === 'object') {
    scene = entry;
  }
  if (!scene || typeof scene !== 'object') {
    return {
      id: fallbackId || 'scene',
      title: '……',
      bg: 'bg_classroom',
      lines: [{ speaker: '旁白', charId: null, text: '……' }],
    };
  }
  return scene;
}

function formatScene(scene, state, extraMeta) {
  const copy = { ...scene };
  copy.lines = formatLines(scene.lines, state);
  copy.meta = { ...(scene.meta || {}), ...(extraMeta || {}) };
  if (scene.choice && Array.isArray(scene.choice.options)) {
    copy.choice = {
      ...scene.choice,
      options: scene.choice.options.map((opt) => ({
        ...opt,
        replyLines: formatLines(opt.replyLines, state),
      })),
    };
  }
  return copy;
}

// Entries in V2 script tables may be DialogueBeat[], a Scene, or a function
// returning either (sometimes keyed by heroineId). Normalise to lines.
function linesFromEntry(entry, state, heroineId, fallbackText) {
  if (!entry) return fallbackText ? [{ speaker: '旁白', charId: null, text: fallbackText }] : [];
  if (Array.isArray(entry)) return formatLines(entry, state);
  if (typeof entry === 'function' || (entry && typeof entry === 'object' && (entry.lines || entry.id))) {
    const scene = resolveSceneEntry(entry, { state, heroineId, week: state?.week }, `scene_${heroineId || 'x'}`);
    if (Array.isArray(scene?.lines) && scene.lines.length) return formatLines(scene.lines, state);
    if (Array.isArray(entry)) return formatLines(entry, state);
  }
  if (entry && typeof entry === 'object') {
    for (const k of ['lines', 'beats', 'text']) {
      if (Array.isArray(entry[k])) return formatLines(entry[k], state);
      if (typeof entry[k] === 'string') return [{ speaker: CHARACTERS?.[heroineId]?.name || '旁白', charId: heroineId || null, text: fillText(entry[k], state) }];
    }
  }
  return fallbackText ? [{ speaker: '旁白', charId: null, text: fallbackText }] : [];
}

function resolveHeroineScene(entry, state, heroineId, fallbackId) {
  if (typeof entry === 'function') {
    for (const arg of [heroineId, { state, heroineId, week: state?.week }, state]) {
      try {
        const s = entry(arg);
        if (s && typeof s === 'object' && !Array.isArray(s)) return s;
        if (Array.isArray(s)) return { id: fallbackId, title: '……', bg: 'bg_classroom', lines: s };
      } catch { /* try next calling convention */ }
    }
  }
  return resolveSceneEntry(entry, { state, heroineId, week: state?.week }, fallbackId);
}

function giftList() {
  if (Array.isArray(GIFTS)) return GIFTS.filter((g) => g && (typeof g === 'string' || g.id));
  if (GIFTS && typeof GIFTS === 'object') return Object.values(GIFTS).filter((g) => g && g.id);
  return [];
}
function giftById(giftId) {
  const found = giftList().find((g) => (typeof g === 'string' ? g : g.id) === giftId);
  if (found) return typeof found === 'string' ? { id: found, name: found } : { ...found };
  return giftId ? { id: giftId, name: giftId } : null;
}

function signatureCgId(state, id, scene) {
  return scene?.cgUnlock || scene?.meta?.cgUnlock || scene?.cg || CHARACTERS?.[id]?.signatureCG || null;
}

// Fire a heroine's one-time signature CG event if she just crossed the
// threshold. Pushes into triggeredScenes when a collector is supplied.
function checkSignatureCG(state, id, triggeredScenes) {
  const rec = state.heroines?.[id];
  if (!rec || !rec.met || rec.signatureTriggered || rec.signatureSeen) return null;
  if (!(rec.affection >= 70 && rec.heartbeat >= 50)) return null;
  rec.signatureTriggered = true;
  rec.signatureSeen = true;
  if (!Array.isArray(state.signatureSeen)) state.signatureSeen = [];
  if (!state.signatureSeen.includes(id)) state.signatureSeen.push(id);
  const raw = SIGNATURE_CG_EVENTS?.[id];
  if (!raw && !CHARACTERS?.[id]?.signatureCG) return null;
  const scene = formatScene(
    resolveHeroineScene(raw, state, id, `signature_${id}`),
    state, { eventKey: 'signature_cg', signatureHeroineId: id, heroineId: id },
  );
  const cg = signatureCgId(state, id, scene);
  if (cg) unlockInState(state, cg);
  unlockSceneGallery(state, scene);
  if (triggeredScenes) triggeredScenes.push(scene);
  return scene;
}
function checkAllSignatureCGs(state, triggeredScenes) {
  const fired = [];
  for (const id of VISIBLE_HEROINES) {
    const s = checkSignatureCG(state, id, triggeredScenes);
    if (s) fired.push(s);
  }
  return fired;
}

function selectDateScene(state, heroineId, locationId) {
  const rec = state?.heroines?.[heroineId];
  const tier = rec && (rec.affection >= 55 || rec.heartbeat >= 40) ? 'heartbeat' : 'friendly';
  let raw = null;
  if (getDateSceneFn) {
    try { raw = getDateSceneFn(heroineId, locationId, tier); } catch { raw = null; }
    if (raw && typeof raw === 'object' && (raw.friendly || raw.heartbeat) && !raw.lines) {
      raw = raw[tier] || raw.friendly || raw.heartbeat;
    }
  }
  if (!raw) {
    const entry = DATE_SCENES?.[heroineId]?.[locationId];
    if (entry && typeof entry === 'object' && !Array.isArray(entry) && (entry.friendly || entry.heartbeat) && !entry.lines) {
      raw = entry[tier] || entry.friendly || entry.heartbeat;
    } else if (entry) raw = entry;
  }
  const scene = resolveSceneEntry(raw, { state, heroineId, locationId, tier, week: state?.week }, `date_${heroineId}_${locationId}`);
  return { scene, tier };
}

// ---------------------------------------------------------------------------
// State construction / normalisation
// ---------------------------------------------------------------------------

function heroineRecord(id, week) {
  return {
    id,
    met: id === 'shion',
    affection: id === 'shion' ? 25 : 0,
    heartbeat: id === 'shion' ? 5 : 0,
    lastContactWeek: id === 'shion' ? week : null,
    lastPhoneWeek: null,
    weeksSinceContact: 0,
    bombTimer: 0,
    bombState: 'none',
    bombWeeksLeft: null,
    bombExplosions: 0,
    signatureTriggered: false,
    signatureSeen: false,
    signatureUnlocked: false,
  };
}

export function createNewGame({ playerName = '林 悠真', bloodType = 'O', club = 'literature', seed = Date.now() } = {}) {
  const name = typeof playerName === 'string' && playerName.trim() ? playerName.trim() : '林 悠真';
  const blood = BLOOD_BONUSES[bloodType] ? bloodType : 'O';
  const clubId = CLUB_KEYS.includes(club) ? club : 'literature';

  const stats = {
    arts: 10, science: 10, culture: 10, sports: 10, misc: 10,
    charm: 10, guts: 10, stress: 0, club: 0,
  };
  for (const [k, v] of Object.entries(BLOOD_BONUSES[blood])) stats[k] = clampStat(k, stats[k] + v);
  for (const [k, v] of Object.entries(CLUB_BONUSES[clubId])) stats[k] = clampStat(k, stats[k] + v);

  const heroines = {};
  for (const id of VISIBLE_HEROINES) heroines[id] = heroineRecord(id, 0);

  const state = {
    version: 2,
    playerName: name,
    bloodType: blood,
    club: clubId,
    clubId,
    clubLabel: CLUB_LABELS[clubId],
    seed,
    rngState: hashSeed(seed) || 0x9e3779b9,
    week: 0,
    stats,
    heroines,
    haruka: {
      id: 'haruka', actIndex: 0, encounters: 0, seenActs: [],
      affection: 0, heartbeat: 0, promise: false, harukaPromise: false,
    },
    meta: { harukaPromise: false, waitForHaruka: false, openingSceneId: OPENING_SCENE?.id || 'opening' },
    scheduledDate: null,
    scheduled: null,
    lastDateContext: null,
    galleryUnlocked: [],
    examHistory: [],
    lastExam: null,
    bombExplosions: 0,
    graduated: false,
    isGraduation: false,
    endingId: null,
    ending: null,
    log: [],
    incomingCall: null,
    postDateWalkAvailable: false,
    delinquentEncounter: false,
    pendingMiniGame: null,
    walkHomeOffer: null,
    birthdayOffer: null,
    signatureSeen: [],
    lastSportsDash: null,
    lastDelinquentBattle: null,
  };
  return state;
}

// Fill any missing fields so hand-built or older saves behave identically.
function ensureState(state) {
  if (!state || typeof state !== 'object') throw new TypeError('engine: a valid state object is required');
  if (typeof state.week !== 'number') {
    state.week = typeof state.currentWeek === 'number' ? state.currentWeek : 0;
  }
  state.week = clamp(Math.trunc(state.week), 0, TOTAL_WEEKS);
  if (!state.stats || typeof state.stats !== 'object') state.stats = {};
  const baseStats = {
    arts: 10, science: 10, culture: 10, sports: 10, misc: 10,
    charm: 10, guts: 10, stress: 0, club: 0,
  };
  for (const key of STAT_KEYS) {
    const v = Number(state.stats[key]);
    state.stats[key] = clampStat(key, Number.isFinite(v) ? v : baseStats[key]);
  }
  if (!state.heroines || typeof state.heroines !== 'object') state.heroines = {};
  for (const id of VISIBLE_HEROINES) {
    const alt = state.girls?.[id];
    const rec = state.heroines[id] && typeof state.heroines[id] === 'object'
      ? state.heroines[id] : (alt && typeof alt === 'object' ? alt : {});
    const fresh = heroineRecord(id, state.week);
    for (const [k, v] of Object.entries(fresh)) {
      if (rec[k] === undefined) rec[k] = v;
    }
    // Alternative flat affection maps imply the heroine was met.
    if (state.affection && typeof state.affection === 'object' && typeof state.affection[id] === 'number' && (!rec.affection)) {
      rec.affection = state.affection[id];
    }
    rec.affection = clamp(rec.affection, 0, 100);
    rec.heartbeat = clamp(rec.heartbeat, 0, 100);
    if (rec.affection > 0 || rec.heartbeat > 0) rec.met = true;
    if (rec.met && typeof rec.lastContactWeek !== 'number') rec.lastContactWeek = state.week;
    // Honour both canonical derivations and hand-set counters.
    const derivedIgnored = typeof rec.lastContactWeek === 'number'
      ? Math.max(0, state.week - rec.lastContactWeek) : 0;
    const storedIgnored = typeof rec.weeksSinceContact === 'number' ? rec.weeksSinceContact : 0;
    rec.weeksSinceContact = Math.max(derivedIgnored, storedIgnored);
    state.heroines[id] = rec;
  }
  if (!state.haruka || typeof state.haruka !== 'object') state.haruka = {};
  const har = state.haruka;
  if (typeof har.actIndex !== 'number') {
    har.actIndex = typeof state.harukaActIndex === 'number' ? state.harukaActIndex
      : (typeof har.encounters === 'number' ? har.encounters : 0);
  }
  const harukaActCap = Math.max(12, Array.isArray(HARUKA_ACTS) ? HARUKA_ACTS.length : 0);
  har.actIndex = clamp(Math.trunc(har.actIndex), 0, harukaActCap);
  if (!Array.isArray(har.seenActs)) har.seenActs = [];
  if (typeof har.encounters !== 'number') har.encounters = har.actIndex;
  har.affection = clamp(har.affection || 0, 0, 100);
  har.heartbeat = clamp(har.heartbeat || 0, 0, 100);
  if (!state.meta || typeof state.meta !== 'object') state.meta = {};
  // Promise aliases: any of them can switch the hidden true route on.
  const promise = Boolean(
    state.meta.harukaPromise || state.meta.waitForHaruka || har.promise
    || har.harukaPromise || state.harukaPromise,
  );
  if (promise) {
    state.meta.harukaPromise = true;
    state.meta.waitForHaruka = true;
    har.promise = true;
    har.harukaPromise = true;
  }
  if (state.scheduledDate === undefined && state.scheduled) state.scheduledDate = state.scheduled;
  if (state.scheduledDate && typeof state.scheduledDate === 'object') {
    state.scheduled = state.scheduledDate;
  } else {
    state.scheduledDate = null;
    state.scheduled = null;
  }
  if (!Array.isArray(state.galleryUnlocked)) state.galleryUnlocked = [];
  if (!Array.isArray(state.examHistory)) state.examHistory = [];
  if (!Array.isArray(state.log)) state.log = [];
  if (typeof state.rngState !== 'number') state.rngState = hashSeed(state.seed ?? 1) || 0x9e3779b9;
  // ---- V1 -> V2 save migration: initialise every V2 field cleanly. ----
  if (state.incomingCall === undefined) state.incomingCall = null;
  if (state.postDateWalkAvailable === undefined) state.postDateWalkAvailable = false;
  if (state.delinquentEncounter === undefined) state.delinquentEncounter = false;
  if (state.pendingMiniGame === undefined) state.pendingMiniGame = null;
  if (state.walkHomeOffer === undefined) state.walkHomeOffer = null;
  if (state.birthdayOffer === undefined) state.birthdayOffer = null;
  if (!Array.isArray(state.signatureSeen)) {
    state.signatureSeen = VISIBLE_HEROINES.filter((id) => state.heroines[id]?.signatureTriggered || state.heroines[id]?.signatureSeen);
  }
  for (const id of VISIBLE_HEROINES) {
    const rec = state.heroines[id];
    if (rec.signatureTriggered || rec.signatureSeen) {
      rec.signatureTriggered = true; rec.signatureSeen = true;
      if (!state.signatureSeen.includes(id)) state.signatureSeen.push(id);
    }
  }
  if (state.lastSportsDash === undefined) state.lastSportsDash = null;
  if (state.lastDelinquentBattle === undefined) state.lastDelinquentBattle = null;
  if (typeof state.bombExplosions !== 'number') state.bombExplosions = 0;
  if (typeof state.graduated !== 'boolean') state.graduated = Boolean(state.isGraduation && state.week >= TOTAL_WEEKS);
  state.version = 2;
  return state;
}

function applyStatDeltas(state, deltas) {
  const applied = {};
  for (const [key, raw] of Object.entries(deltas || {})) {
    if (!STAT_KEYS.includes(key)) continue;
    const before = state.stats[key];
    state.stats[key] = clampStat(key, before + Number(raw || 0));
    applied[key] = state.stats[key] - before;
  }
  return applied;
}

function mergeDeltas(target, source) {
  for (const [k, v] of Object.entries(source || {})) target[k] = (target[k] || 0) + v;
  return target;
}

function applyHeroineDeltas(state, id, affectionDelta = 0, heartbeatDelta = 0) {
  if (id === 'haruka') {
    const beforeA = state.haruka.affection;
    const beforeH = state.haruka.heartbeat;
    state.haruka.affection = clamp(beforeA + affectionDelta, 0, 100);
    state.haruka.heartbeat = clamp(beforeH + heartbeatDelta, 0, 100);
    return {
      affection: state.haruka.affection - beforeA,
      heartbeat: state.haruka.heartbeat - beforeH,
    };
  }
  const rec = state.heroines[id];
  if (!rec) return { affection: 0, heartbeat: 0 };
  const beforeA = rec.affection;
  const beforeH = rec.heartbeat;
  rec.affection = clamp(beforeA + affectionDelta, 0, 100);
  rec.heartbeat = clamp(beforeH + heartbeatDelta, 0, 100);
  return { affection: rec.affection - beforeA, heartbeat: rec.heartbeat - beforeH };
}

function unlockInState(state, id) {
  if (!id) return;
  if (!state.galleryUnlocked.includes(id)) state.galleryUnlocked.push(id);
  unlockGalleryItem(id);
}

// ---------------------------------------------------------------------------
// Calendar
// ---------------------------------------------------------------------------

export function getCalendarInfo(week) {
  const w = clamp(Math.trunc(Number(week) || 0), 0, TOTAL_WEEKS);
  const monthsSince = Math.min(Math.floor(w / WEEKS_PER_MONTH), 35);
  const weekOfMonth = w >= TOTAL_WEEKS ? 4 : (w % WEEKS_PER_MONTH) + 1;
  const month = ((3 + monthsSince) % 12) + 1; // April is month 4 at offset 3
  const calendarYear = 1996 + Math.floor((3 + monthsSince) / 12);
  const year = Math.min(3, Math.floor(monthsSince / 12) + 1);
  let season = 'winter';
  if ([3, 4, 5].includes(month)) season = 'spring';
  else if ([6, 7, 8].includes(month)) season = 'summer';
  else if ([9, 10, 11].includes(month)) season = 'autumn';
  const seasonBg = {
    spring: 'bg_campus_spring', summer: 'bg_campus_spring',
    autumn: 'bg_campus_autumn', winter: 'bg_campus_winter',
  }[season];
  const seasonLabel = { spring: '春', summer: '夏', autumn: '秋', winter: '冬' }[season];
  return {
    year,
    calendarYear,
    month,
    weekOfMonth,
    season,
    seasonBg,
    bgm: season,
    label: `${calendarYear}年${month}月 第${weekOfMonth}周 · ${year}年级 · ${seasonLabel}`,
    progressPct: Math.round((w / TOTAL_WEEKS) * 1000) / 10,
  };
}

// ---------------------------------------------------------------------------
// Weekly actions
// ---------------------------------------------------------------------------

export function getAvailableActions(state) {
  void state;
  return ACTION_DEFS.map((a) => ({ ...a }));
}

function refreshBombFields(rec, week) {
  // Effective neglect = max of every way a caller can express it:
  // lastContactWeek derivation, a hand-set weeksSinceContact, or a
  // hand-set bombTimer (which counts lonely weeks from the threshold).
  let ignored = 0;
  if (typeof rec.lastContactWeek === 'number') ignored = Math.max(ignored, week - rec.lastContactWeek);
  if (typeof rec.weeksSinceContact === 'number') ignored = Math.max(ignored, rec.weeksSinceContact);
  if (typeof rec.bombTimer === 'number' && rec.bombTimer > 0) {
    ignored = Math.max(ignored, rec.bombTimer + BOMB_WARNING_WEEKS - 1);
  }
  rec.weeksSinceContact = Math.max(0, ignored);
  if (!rec.met || (rec.affection ?? 0) <= 0 || ignored < BOMB_WARNING_WEEKS) {
    rec.bombTimer = 0;
    rec.bombState = 'none';
    rec.bombWeeksLeft = null;
  } else if (ignored < BOMB_CRITICAL_WEEKS) {
    rec.bombTimer = ignored - BOMB_WARNING_WEEKS + 1;
    rec.bombState = 'warning';
    rec.bombWeeksLeft = BOMB_EXPLODE_WEEKS - ignored;
  } else if (ignored < BOMB_EXPLODE_WEEKS) {
    rec.bombTimer = ignored - BOMB_WARNING_WEEKS + 1;
    rec.bombState = 'critical';
    rec.bombWeeksLeft = BOMB_EXPLODE_WEEKS - ignored;
  } else {
    rec.bombTimer = ignored - BOMB_WARNING_WEEKS + 1;
    rec.bombState = 'critical';
    rec.bombWeeksLeft = 0;
  }
}

function resetBombContact(rec, week) {
  rec.lastContactWeek = week;
  rec.weeksSinceContact = 0;
  rec.bombTimer = 0;
  rec.bombState = 'none';
  rec.bombWeeksLeft = null;
}

// Updates loneliness; when allowed, detonates overdue bombs. Returns notes.
function updateBombs(state, { allowExplode, triggeredScenes, deltas }) {
  const notes = [];
  for (const id of VISIBLE_HEROINES) {
    const rec = state.heroines[id];
    if (!rec.met) continue;
    if ((rec.affection ?? 0) <= 0) {
      refreshBombFields(rec, state.week);
      continue;
    }
    // One more lonely week has passed; max() in refresh keeps this from
    // double-counting the lastContactWeek derivation.
    if (allowExplode && typeof rec.weeksSinceContact === 'number') rec.weeksSinceContact += 1;
    refreshBombFields(rec, state.week);
    if (allowExplode && rec.weeksSinceContact >= BOMB_EXPLODE_WEEKS) {
      const name = CHARACTERS?.[id]?.name || id;
      const explodedScene = resolveSceneEntry(
        BOMB_SCRIPTS?.exploded?.[id],
        { state, heroineId: id, week: state.week },
        `bomb_exploded_${id}`,
      );
      triggeredScenes.push(formatScene(explodedScene, state, {
        eventKey: 'bomb_exploded', bombHeroineId: id, heroineId: id,
      }));
      // Classic chain penalty: everyone cools down, stress spikes.
      for (const other of VISIBLE_HEROINES) {
        const o = state.heroines[other];
        if (!o.met) continue;
        if (other === id) applyHeroineDeltas(state, other, -30, -20);
        else applyHeroineDeltas(state, other, -15, -10);
      }
      if (deltas) mergeDeltas(deltas, applyStatDeltas(state, { stress: 25 }));
      rec.bombExplosions = (rec.bombExplosions || 0) + 1;
      state.bombExplosions = (state.bombExplosions || 0) + 1;
      resetBombContact(rec, state.week);
      notes.push(`${name}的炸弹爆炸了！流言在校园里传开……`);
      unlockSceneGallery(state, explodedScene);
    }
  }
  return notes;
}

function unlockSceneGallery(state, scene) {
  const cg = scene?.cgUnlock || scene?.meta?.cgUnlock;
  if (cg) unlockInState(state, cg);
  if (scene?.cg) {
    // A fullscreen CG that is itself a gallery item unlocks when seen.
    if (CG_PATHS[scene.cg]) unlockInState(state, scene.cg);
  }
}

const MEET_CONDITIONS = {
  // V1 thresholds kept (backwards compat) + stricter-looking V2 thresholds are
  // a subset, so every V1/V2 positive unlock case fires.
  hina: (s) => s.stats.sports >= 28 || s.stats.sports >= 25 || s.club === 'track' || (s.club === 'track' && s.stats.club >= 15) || s.week >= 16,
  kanade: (s) => s.stats.arts >= 28 || s.stats.arts >= 25 || s.stats.culture >= 25 || s.club === 'literature' || (s.club === 'literature' && s.stats.club >= 15) || s.week >= 24,
  reina: (s) => s.stats.culture >= 26 || s.stats.charm >= 26 || s.stats.culture >= 25 || s.stats.charm >= 25 || s.stats.misc >= 25 || s.club === 'art' || (s.club === 'art' && s.stats.club >= 15) || s.week >= 32,
  akira: (s) => s.stats.science >= 28 || s.club === 'science',
  yukari: (s) => (s.stats.culture >= 32 || s.stats.arts >= 32) && s.stats.guts >= 24,
  natsuki: (s) => {
    if (s.stats.sports >= 35) return true;
    const cal = getCalendarInfo(s.week);
    return cal.year === 1 && cal.season === 'summer';
  },
};

function genericMeetCondition(state, id) {
  const rule = CHARACTERS?.[id]?.unlockRule;
  if (rule && typeof rule === 'object') {
    if (typeof rule.stat === 'string' && typeof rule.threshold === 'number' && (state.stats[rule.stat] || 0) >= rule.threshold) return true;
    if (typeof rule.club === 'string' && state.club === rule.club) return true;
    if (typeof rule.week === 'number' && state.week >= rule.week) return true;
    if (typeof rule.minWeek === 'number' && state.week >= rule.minWeek) return true;
  }
  // V3 fallback: any strong stat, relevant club time, or mid-game guarantee.
  return Math.max(...STAT_KEYS.map((k) => state.stats[k] || 0)) >= 35 || state.week >= 48;
}

function checkIntroductions(state, triggeredScenes, notes) {
  for (const id of VISIBLE_HEROINES) {
    if (id === 'shion') continue;
    const rec = state.heroines[id];
    if (rec.met) continue;
    const condition = MEET_CONDITIONS[id] || ((s) => genericMeetCondition(s, id));
    if (!condition(state)) continue;
    rec.met = true;
    rec.affection = Math.max(rec.affection, 10);
    resetBombContact(rec, state.week);
    const scene = resolveSceneEntry(MEET_SCENES?.[id], { state, heroineId: id, week: state.week }, `meet_${id}`);
    triggeredScenes.push(formatScene(scene, state, { eventKey: 'meet', meetHeroineId: id, heroineId: id }));
    unlockSceneGallery(state, scene);
    notes.push(`结识了${CHARACTERS?.[id]?.name || id}。`);
  }
}

function seasonalEventsForWeek(week) {
  const r = week % WEEKS_PER_YEAR;
  const year = Math.min(3, Math.floor(week / WEEKS_PER_YEAR) + 1);
  const events = [];
  if (r === 6) events.push({ key: 'sports_festival' });
  if (r === 14) events.push({ key: 'exam' });
  if (r === 18) events.push({ key: 'summer_fireworks' });
  if (r === 16 && year === 2) events.push({ key: 'club_summer_camp' });
  if (r === 17 && year === 3) events.push({ key: 'club_national' });
  if (r === 26 && year === 2) events.push({ key: 'school_trip' });
  if (r === 30) events.push({ key: 'cultural_festival' });
  if (r === 33) events.push({ key: 'exam' });
  if (r === 35) events.push({ key: 'christmas_party' });
  if (r === 36) events.push({ key: 'new_year_shrine' });
  if (r === 41) events.push({ key: 'valentine_choco' });
  if (r === 46) events.push({ key: 'exam' });
  return events;
}

function checkSeasonalEvents(state, triggeredScenes, notes, deltas) {
  for (const ev of seasonalEventsForWeek(state.week)) {
    if (ev.key === 'exam') {
      const score = Math.round(
        state.stats.arts + state.stats.science + state.stats.culture + state.stats.misc,
      );
      const jitter = Math.floor(nextRandom(state) * 11) - 5;
      const rank = clamp(Math.round(200 * Math.exp(-score / 250)) + jitter, 1, 200);
      const exam = { week: state.week, score, rank, totalStudents: 200 };
      state.lastExam = exam;
      state.examHistory.push(exam);
      const key = rank <= 10 ? 'exam_top' : rank <= 50 ? 'exam_mid' : 'exam_low';
      if (rank <= 10) {
        for (const id of VISIBLE_HEROINES) {
          if (state.heroines[id].met) applyHeroineDeltas(state, id, 5, 3);
        }
      }
      const scene = resolveSceneEntry(
        SEASONAL_EVENTS?.[key],
        { state, week: state.week, score, rank, exam },
        key,
      );
      const formatted = formatScene(scene, state, {
        eventKey: key, examRank: rank, examScore: score, week: state.week,
      });
      triggeredScenes.push(formatted);
      unlockSceneGallery(state, formatted);
      notes.push(`全校考试公布：${score}分，第${rank}名（共200人）。`);
      void deltas;
      continue;
    }
    const eventKey = ev.key === 'club_national'
      ? ((state.stats.club || 0) >= 60 ? 'club_national_win' : 'club_national_try')
      : ev.key;
    const scene = resolveSceneEntry(
      SEASONAL_EVENTS?.[eventKey],
      { state, week: state.week },
      eventKey,
    );
    const formatted = formatScene(scene, state, { eventKey, week: state.week });
    triggeredScenes.push(formatted);
    unlockSceneGallery(state, formatted);
    if (deltas) {
      if (eventKey === 'club_summer_camp') mergeDeltas(deltas, applyStatDeltas(state, { club: 8, guts: 2, stress: -3 }));
      if (eventKey === 'club_national_win') mergeDeltas(deltas, applyStatDeltas(state, { club: 6, charm: 4, guts: 4 }));
      if (eventKey === 'club_national_try') mergeDeltas(deltas, applyStatDeltas(state, { club: 4, guts: 3 }));
    }
    notes.push(formatted.title || eventKey);
    if (ev.key === 'valentine_choco' && state.haruka.actIndex >= 4) {
      const locker = resolveSceneEntry(
        SEASONAL_EVENTS?.valentine_haruka_locker,
        { state, week: state.week },
        'valentine_haruka_locker',
      );
      const lf = formatScene(locker, state, { eventKey: 'valentine_haruka_locker', week: state.week });
      triggeredScenes.push(lf);
      unlockSceneGallery(state, lf);
      notes.push('鞋柜里有一盒贴着考拉贴纸的手作巧克力……');
    }
  }
}

function checkHarukaAct(state, actionId, triggeredScenes, notes) {
  const acts = Array.isArray(HARUKA_ACTS) ? HARUKA_ACTS : [];
  const idx = state.haruka.actIndex;
  if (idx >= acts.length) return;
  const win = HARUKA_WINDOWS[idx] || { start: 0, end: TOTAL_WEEKS - 1, actions: ACTION_KEYS };
  if (state.week < win.start) return;
  const preferred = win.actions.includes(actionId);
  const guaranteed = state.week >= Math.min(win.end, win.start + 2) || state.week > win.end;
  if (!preferred && !guaranteed) return;
  const scene = resolveSceneEntry(acts[idx], { state, week: state.week, harukaAct: idx + 1 }, `haruka_act${idx + 1}`);
  const formatted = formatScene(scene, state, {
    eventKey: 'haruka_act', harukaAct: idx + 1, heroineId: 'haruka',
  });
  triggeredScenes.push(formatted);
  state.haruka.actIndex = idx + 1;
  state.haruka.encounters = state.haruka.actIndex;
  if (!state.haruka.seenActs.includes(idx + 1)) state.haruka.seenActs.push(idx + 1);
  unlockSceneGallery(state, formatted);
  if (formatted.cgUnlock) unlockInState(state, formatted.cgUnlock);
  notes.push('走廊的转角，似乎有个熟悉的身影一闪而过……');
}

const OUTCOME_GAINS = {
  study_arts: { great: { arts: 11 }, success: { arts: 7 }, fail: { arts: 2, guts: 1 } },
  study_science: { great: { science: 11 }, success: { science: 7 }, fail: { science: 2, guts: 1 } },
  practice_culture: { great: { culture: 11, charm: 1, guts: 2 }, success: { culture: 7, guts: 1 }, fail: { culture: 2, guts: 1 } },
  train_sports: { great: { sports: 10, guts: 5 }, success: { sports: 7, guts: 4 }, fail: { sports: 3, guts: 2 } },
  groom_charm: { great: { charm: 11 }, success: { charm: 7 }, fail: { charm: 2, guts: 1 } },
  read_misc: { great: { misc: 11 }, success: { misc: 7 }, fail: { misc: 2, guts: 1 } },
};

function deterministicRotate(items, seedText) {
  if (items.length < 2) return [...items];
  const shift = hashSeed(seedText) % items.length;
  return [...items.slice(shift), ...items.slice(0, shift)];
}

function birthdayChoicesFor(state, heroineId) {
  const ch = CHARACTERS?.[heroineId] || {};
  const favIds = Array.isArray(ch.favGifts) ? ch.favGifts : [];
  const dislikedIds = Array.isArray(ch.dislikedGifts) ? ch.dislikedGifts : [];
  const all = giftList();
  const fav = favIds.map(giftById).find(Boolean) || all[0] || { id: 'rose', name: '玫瑰花束' };
  const disliked = dislikedIds.map(giftById).find(Boolean)
    || all.find((g) => g.id !== fav.id && !favIds.includes(g.id)) || { id: 'mystery_box', name: '神秘盒子' };
  const neutral = all.find((g) => g.id !== fav.id && g.id !== disliked.id && !favIds.includes(g.id) && !dislikedIds.includes(g.id))
    || all.find((g) => g.id !== fav.id && g.id !== disliked.id)
    || { id: 'book', name: '精装书' };
  const picks = [fav, neutral, disliked].filter((g, i, a) => g && a.findIndex((x) => x.id === g.id) === i)
    .map((g) => ({ ...g }));
  while (picks.length < 3) picks.push({ id: `gift_${picks.length}`, name: '小礼物' });
  return deterministicRotate(picks.slice(0, 3), `${heroineId}:${state.week}:${state.seed ?? ''}`);
}

function computeV2WeeklyOffers(state, triggeredScenes, notes) {
  state.pendingMiniGame = null;
  state.walkHomeOffer = null;
  state.birthdayOffer = null;
  if (state.week >= TOTAL_WEEKS) return;
  const cal = getCalendarInfo(state.week);
  const weekEvents = seasonalEventsForWeek(state.week);
  const isExamWeek = weekEvents.some((e) => e.key === 'exam');
  const isSportsWeek = weekEvents.some((e) => e.key === 'sports_festival');

  // Sports Festival mini-game hook (May W3 = sports_festival weeks).
  if (isSportsWeek) {
    state.pendingMiniGame = { type: 'sports_dash', year: cal.year };
    if (SPORTS_DASH_SCRIPTS?.intro) {
      const intro = formatScene(
        resolveHeroineScene(SPORTS_DASH_SCRIPTS.intro, state, null, 'sports_dash_intro'),
        state, { eventKey: 'sports_dash_intro', week: state.week, year: cal.year },
      );
      triggeredScenes.push(intro);
      unlockSceneGallery(state, intro);
    }
    notes.push('体育祭短跑小游戏即将开始！');
  }

  // Birthdays: first met heroine whose birthdayWeek matches this week.
  for (const id of VISIBLE_HEROINES) {
    const rec = state.heroines[id];
    const bw = CHARACTERS?.[id]?.birthdayWeek;
    if (!rec?.met || !bw) continue;
    if (bw.month === cal.month && bw.weekOfMonth === cal.weekOfMonth) {
      state.birthdayOffer = { heroineId: id, choices: birthdayChoicesFor(state, id) };
      const introEntry = BIRTHDAY_SCENES?.[id]?.intro;
      if (introEntry) {
        const lines = linesFromEntry(introEntry, state, id);
        if (lines.length) state.birthdayOffer.introLines = lines;
      }
      notes.push(`这周是${CHARACTERS?.[id]?.name || id}的生日。`);
      break;
    }
  }

  // After-school walk-home: ~18% on normal non-exam weeks.
  const metIds = VISIBLE_HEROINES.filter((id) => state.heroines[id]?.met);
  if (!isExamWeek && metIds.length) {
    if (nextRandom(state) < 0.18) {
      const heroineId = metIds[Math.floor(nextRandom(state) * metIds.length) % metIds.length];
      const inviteLines = linesFromEntry(
        WALK_HOME_SCRIPTS?.[heroineId]?.invite, state, heroineId,
        '放学路上，要不要一起走？',
      );
      state.walkHomeOffer = { heroineId, inviteLines };
      notes.push('放学时，校门口有个熟悉的身影。');
    }
  }

  // Sunday incoming call: ~20% when a heroine is close and no date booked.
  state.incomingCall = null;
  if (!state.scheduledDate) {
    const eligible = VISIBLE_HEROINES.filter((id) => state.heroines[id]?.met && state.heroines[id].affection >= 55);
    if (eligible.length && nextRandom(state) < 0.20) {
      const heroineId = eligible[Math.floor(nextRandom(state) * eligible.length) % eligible.length];
      const ch = CHARACTERS?.[heroineId] || {};
      const favLoc = Array.isArray(ch.favLocations) && ch.favLocations.length ? ch.favLocations[0] : 'park';
      const locationId = DATE_LOCATIONS.includes(favLoc) ? favLoc : 'park';
      state.incomingCall = {
        heroineId, locationId,
        introLines: linesFromEntry(INCOMING_CALLS?.[heroineId]?.intro, state, heroineId, '周末要一起出去吗？'),
      };
      notes.push(`${ch.name || heroineId}打来了电话。`);
    }
  }
}

export function executeWeeklyAction(state, actionId) {
  ensureState(state);
  if (!ACTION_KEYS.includes(actionId)) {
    throw new Error(`engine: unknown weekly action "${actionId}"`);
  }
  const scheduledDateToday = state.scheduledDate ? { ...state.scheduledDate } : null;
  if (state.week >= TOTAL_WEEKS) {
    return {
      state, outcome: 'success', deltas: {}, logText: '毕业之日已经到来。',
      triggeredScenes: [], scheduledDateToday, isGraduation: true,
      pendingMiniGame: null, walkHomeOffer: null, birthdayOffer: null, incomingCall: null,
    };
  }

  const def = ACTION_DEFS.find((a) => a.id === actionId);
  const isSick = state.stats.stress >= 85 && actionId !== 'rest';
  let outcome;
  let deltas = {};
  const notes = [];

  if (isSick) {
    outcome = 'sick';
    deltas = applyStatDeltas(state, {
      stress: -35, arts: -2, science: -2, culture: -2, sports: -2, misc: -2, charm: -2,
    });
    notes.push('压力过高，身体撑不住了——这一周被迫在家休养。');
  } else if (actionId === 'rest') {
    const roll = nextRandom(state);
    outcome = roll < 0.25 ? 'great' : 'success';
    deltas = applyStatDeltas(state, { stress: outcome === 'great' ? -30 : -20 });
    notes.push(outcome === 'great' ? '睡了个好觉，整个人都轻快起来。' : '在家休息了一周，身心放松了不少。');
  } else if (actionId === 'club_activity') {
    const roll = nextRandom(state);
    const greatT = clamp(0.15 + state.stats.guts * 0.0004 - state.stats.stress * 0.0005, 0.05, 0.3);
    const failT = clamp(0.18 + state.stats.stress * 0.002 - state.stats.guts * 0.0004, 0.05, 0.4);
    outcome = roll < greatT ? 'great' : roll > 1 - failT ? 'fail' : 'success';
    const related = CLUB_RELATED_STAT[state.club] || 'misc';
    const table = {
      great: { club: 12, [related]: 6 },
      success: { club: 8, [related]: 4 },
      fail: { club: 3, [related]: 1, guts: 1 },
    };
    deltas = applyStatDeltas(state, {
      ...table[outcome], stress: outcome === 'fail' ? 8 : 5,
    });
    notes.push(`${state.clubLabel || CLUB_LABELS[state.club] || '社团'}活动结束了。`);
  } else {
    const roll = nextRandom(state);
    const greatT = clamp(0.15 + state.stats.guts * 0.0004 - state.stats.stress * 0.0005, 0.05, 0.3);
    const failT = clamp(0.18 + state.stats.stress * 0.002 - state.stats.guts * 0.0004, 0.05, 0.4);
    outcome = roll < greatT ? 'great' : roll > 1 - failT ? 'fail' : 'success';
    const gains = OUTCOME_GAINS[actionId][outcome];
    const stressGain = outcome === 'great' ? Math.max(3, def.stressDelta - 1)
      : outcome === 'fail' ? def.stressDelta + 3 : def.stressDelta;
    deltas = applyStatDeltas(state, { ...gains, stress: stressGain });
    if (outcome === 'great') notes.push('灵感如泉涌，这一周格外充实！');
    else if (outcome === 'fail') notes.push('状态不佳，进度有些磕磕绊绊……');
    else notes.push('按计划稳步前进的一周。');
  }

  state.week += 1;

  const triggeredScenes = [];
  notes.push(...updateBombs(state, { allowExplode: true, triggeredScenes, deltas }));
  checkIntroductions(state, triggeredScenes, notes);
  checkSeasonalEvents(state, triggeredScenes, notes, deltas);
  computeV2WeeklyOffers(state, triggeredScenes, notes);
  checkAllSignatureCGs(state, triggeredScenes);
  checkHarukaAct(state, actionId, triggeredScenes, notes);

  const isGraduation = state.week >= TOTAL_WEEKS;
  if (isGraduation) state.isGraduation = true;

  const outcomeLabel = { great: '大成功', success: '成功', fail: '失败', sick: '生病休养' }[outcome];
  const cal = getCalendarInfo(Math.min(state.week, TOTAL_WEEKS - 1));
  const logText = `【${cal.label}】${def.label}：${outcomeLabel}。${notes.join(' ')}`.trim();
  state.log.push(logText);
  if (state.log.length > 240) state.log = state.log.slice(-240);

  return {
    state,
    outcome,
    deltas,
    logText,
    triggeredScenes,
    scheduledDateToday: state.scheduledDate ? { ...state.scheduledDate } : scheduledDateToday,
    isGraduation,
    pendingMiniGame: state.pendingMiniGame ? { ...state.pendingMiniGame } : null,
    walkHomeOffer: state.walkHomeOffer
      ? { ...state.walkHomeOffer, inviteLines: state.walkHomeOffer.inviteLines ? [...state.walkHomeOffer.inviteLines] : state.walkHomeOffer.inviteLines } : null,
    birthdayOffer: state.birthdayOffer
      ? { ...state.birthdayOffer, choices: state.birthdayOffer.choices ? state.birthdayOffer.choices.map((c) => ({ ...c })) : state.birthdayOffer.choices } : null,
    incomingCall: state.incomingCall ? { ...state.incomingCall } : null,
  };
}

// ---------------------------------------------------------------------------
// Phone: Kenta intel & dating
// ---------------------------------------------------------------------------

function moodTextFor(affection, heartbeat) {
  if (typeof KENTA_INTEL_LINES?.moodLabel === 'function') {
    try {
      const t = KENTA_INTEL_LINES.moodLabel(affection, heartbeat);
      if (typeof t === 'string' && t) return t;
    } catch { /* fall through */ }
  }
  if (affection >= 80 && heartbeat >= 60) return '心跳不已，仿佛只差一句告白';
  if (affection >= 60) return '非常在意你，眼睛总追着你跑';
  if (affection >= 40) return '对你很有好感，相处时笑容变多了';
  if (affection >= 20) return '把你当成不错的朋友';
  if (affection > 0) return '刚刚认识，还有些生疏';
  return '尚未相识';
}

export function callKenta(state) {
  ensureState(state);
  const reports = VISIBLE_HEROINES.map((id) => {
    const rec = state.heroines[id];
    refreshBombFields(rec, state.week);
    const ch = CHARACTERS?.[id] || {};
    return {
      id,
      name: ch.name || id,
      met: Boolean(rec.met),
      affection: rec.met ? rec.affection : 0,
      heartbeat: rec.met ? rec.heartbeat : 0,
      moodText: rec.met ? moodTextFor(rec.affection, rec.heartbeat)
        : (KENTA_INTEL_LINES?.noBombs && !rec.met ? '尚未相识' : '尚未相识'),
      favLocations: Array.isArray(ch.favLocations) ? [...ch.favLocations] : [],
      bombState: rec.met ? rec.bombState : 'none',
      bombWeeksLeft: rec.met ? rec.bombWeeksLeft : null,
    };
  });
  let harukaHint = null;
  if (state.haruka.actIndex >= 1 && KENTA_INTEL_LINES?.harukaRumor) {
    harukaHint = String(KENTA_INTEL_LINES.harukaRumor);
  }
  return {
    intro: formatLines(KENTA_INTEL_LINES?.intro, state),
    reports,
    harukaHint,
  };
}

function genericPhoneBeat(heroineId, text) {
  const name = CHARACTERS?.[heroineId]?.name || '她';
  return [{ speaker: name, charId: heroineId, expr: 'normal', text }];
}

export function callHeroineForDate(state, heroineId, locationId) {
  ensureState(state);
  if (heroineId === 'haruka' || heroineId === HIDDEN_HEROINE) {
    return {
      accepted: false,
      lines: [{ speaker: '旁白', charId: null, text: '电话簿里没有雾岛晴香的号码——你们甚至还没有正式交换过联系方式。' }],
      scheduled: null,
    };
  }
  if (!VISIBLE_HEROINES.includes(heroineId)) {
    return { accepted: false, lines: genericPhoneBeat(heroineId, '这个号码似乎打不通……'), scheduled: null };
  }
  const rec = state.heroines[heroineId];
  const phone = PHONE_RESPONSES?.[heroineId] || {};
  if (!rec.met) {
    return {
      accepted: false,
      lines: formatLines(phone.busy, state).length
        ? formatLines(phone.busy, state) : genericPhoneBeat(heroineId, '你们还没有正式认识，贸然打过去只会尴尬。'),
      scheduled: null,
    };
  }
  if (!DATE_LOCATIONS.includes(locationId)) {
    return { accepted: false, lines: genericPhoneBeat(heroineId, '那个地方……我没听清，能换个地方吗？'), scheduled: null };
  }
  if (state.scheduledDate) {
    return {
      accepted: false,
      lines: formatLines(phone.busy, state).length
        ? formatLines(phone.busy, state) : genericPhoneBeat(heroineId, '这周已经有约了，先赴完那个约吧。'),
      scheduled: null,
    };
  }

  refreshBombFields(rec, state.week);
  const ch = CHARACTERS?.[heroineId] || {};
  const fav = Array.isArray(ch.favLocations) && ch.favLocations.includes(locationId);
  const disliked = Array.isArray(ch.dislikedLocations) && ch.dislikedLocations.includes(locationId);
  const spot = Array.isArray(DATE_SPOTS) ? DATE_SPOTS.find((s) => s.id === locationId) : null;
  void spot;
  const bombBonus = rec.bombState === 'critical' ? 20 : rec.bombState === 'warning' ? 15 : 0;
  const effective = rec.affection + rec.heartbeat * 0.3 + (fav ? 12 : 0) + (disliked ? -12 : 0) + bombBonus;
  const accepted = rec.affection >= 20 || effective >= 30;

  rec.lastPhoneWeek = state.week;
  if (!accepted) {
    return {
      accepted: false,
      lines: formatLines(phone.decline, state).length
        ? formatLines(phone.decline, state) : genericPhoneBeat(heroineId, '对不起，那天我可能有点事……下次吧。'),
      scheduled: null,
    };
  }
  const scheduled = { heroineId, locationId, week: state.week };
  state.scheduledDate = scheduled;
  state.scheduled = scheduled;
  const useShy = effective < 55 && Array.isArray(phone.shyAccept) && phone.shyAccept.length;
  const rawLines = useShy ? phone.shyAccept : phone.accept;
  return {
    accepted: true,
    lines: formatLines(rawLines, state).length
      ? formatLines(rawLines, state) : genericPhoneBeat(heroineId, '嗯……好呀，那周日见！'),
    scheduled: { ...scheduled },
  };
}

export function startScheduledDate(state) {
  ensureState(state);
  const scheduled = state.scheduledDate;
  if (!scheduled || typeof scheduled !== 'object') {
    return {
      scene: {
        id: 'no_date', title: '没有预约', bg: 'bg_bedroom',
        lines: [{ speaker: '旁白', charId: null, text: '这周还没有约任何人出门。' }],
      },
      heroineId: null, locationId: null, bombDefused: false,
      tier: 'friendly', dateTier: 'friendly', postDateWalkAvailable: false, delinquentEncounter: false,
    };
  }
  const { heroineId, locationId } = scheduled;
  const rec = state.heroines[heroineId];
  if (rec) refreshBombFields(rec, state.week);
  const hadBomb = Boolean(rec && (rec.bombState !== 'none' || rec.bombTimer > 0));
  const bombDefused = hadBomb;
  const affectionBefore = rec ? rec.affection : 0;

  const { scene: rawScene, tier } = selectDateScene(state, heroineId, locationId);
  const scene = formatScene(rawScene, state, {
    heroineId, locationId, dateLocation: locationId, outfit: 'casual', tier,
  });
  scene.meta.outfit = 'casual';
  scene.meta.tier = tier;

  if (rec) {
    const ch = CHARACTERS?.[heroineId] || {};
    const fav = Array.isArray(ch.favLocations) && ch.favLocations.includes(locationId);
    const disliked = Array.isArray(ch.dislikedLocations) && ch.dislikedLocations.includes(locationId);
    applyHeroineDeltas(state, heroineId, fav ? 8 : disliked ? 1 : 5, fav ? 6 : disliked ? 0 : 3);
    applyStatDeltas(state, { stress: -4 });
    resetBombContact(rec, state.week);
  }

  let defusedLines = [];
  if (bombDefused) {
    const d = linesFromEntry(BOMB_SCRIPTS?.defused?.[heroineId], state, heroineId);
    if (d.length) defusedLines = d;
  }

  // Post-date walk-home is always offered; delinquent battle rolls ~22%
  // on non-campus dates when she already cares (affection >= 30).
  const postDateWalkAvailable = true;
  const delinquentEncounter = Boolean(
    rec && locationId !== 'campus' && affectionBefore >= 30 && nextRandom(state) < 0.22,
  );
  state.postDateWalkAvailable = postDateWalkAvailable;
  state.delinquentEncounter = delinquentEncounter;

  state.lastDateContext = {
    heroineId, locationId, sceneId: scene.id, week: state.week, tier,
    postDateWalkAvailable, delinquentEncounter,
  };
  state.scheduledDate = null;
  state.scheduled = null;
  unlockSceneGallery(state, scene);

  return {
    scene, heroineId, locationId, bombDefused, defusedLines,
    tier, dateTier: tier, postDateWalkAvailable, delinquentEncounter,
  };
}

// --- V2 resolvers -----------------------------------------------------------

function withProps(lines, props) {
  const arr = Array.isArray(lines) ? lines : [];
  Object.assign(arr, props);
  return arr;
}

export function resolvePostDateWalk(state, heroineId, accept) {
  ensureState(state);
  const id = heroineId || state.lastDateContext?.heroineId || null;
  const scripts = id ? POST_DATE_WALK?.[id] : null;
  state.postDateWalkAvailable = false;
  if (!id || !state.heroines[id]) {
    return withProps([], { accepted: false, deltas: { affection: 0, heartbeat: 0 } });
  }
  if (!accept) {
    const lines = linesFromEntry(scripts?.noLines || scripts?.decline, state, id, '那……下次见。');
    return withProps(lines, { accepted: false, deltas: { affection: 0, heartbeat: 0 } });
  }
  const applied = applyHeroineDeltas(state, id, 5, 8);
  resetBombContact(state.heroines[id], state.week);
  // prompt lines precede the accepted walk lines when data provides them.
  const yes = linesFromEntry(scripts?.yesLines || scripts?.accept, state, id, '嗯，一起走回去吧。');
  const lines = scripts?.prompt ? [...linesFromEntry(scripts.prompt, state, id), ...yes] : yes;
  const deltas = { affection: applied.affection, heartbeat: applied.heartbeat, affectionDelta: applied.affection, heartbeatDelta: applied.heartbeat };
  return withProps(lines, { accepted: true, deltas, lines: [...lines] });
}

export function resolveDelinquentBattle(state, heroineId, outcome) {
  ensureState(state);
  const opts = outcome && typeof outcome === 'object' ? outcome : { won: Boolean(outcome) };
  const won = Boolean(opts.won);
  const id = heroineId || state.lastDateContext?.heroineId || 'shion';
  state.delinquentEncounter = false;
  let deltas = { affection: 0, heartbeat: 0, stress: 0, statDelta: {} };
  let raw;
  if (won) {
    const aff = state.heroines[id] ? applyHeroineDeltas(state, id, 12, 18) : { affection: 0, heartbeat: 0 };
    const stats = applyStatDeltas(state, { guts: 6 });
    if (state.heroines[id]) resetBombContact(state.heroines[id], state.week);
    deltas = { affection: aff.affection, heartbeat: aff.heartbeat, affectionDelta: aff.affection, heartbeatDelta: aff.heartbeat, stress: 0, statDelta: { ...stats }, ...stats };
    raw = DELINQUENT_BATTLE_SCRIPTS?.win;
  } else {
    const aff = state.heroines[id] ? applyHeroineDeltas(state, id, 8, 0) : { affection: 0, heartbeat: 0 };
    const stats = applyStatDeltas(state, { stress: 12 });
    deltas = { affection: aff.affection, heartbeat: aff.heartbeat, affectionDelta: aff.affection, heartbeatDelta: 0, stress: stats.stress || 0, stressDelta: stats.stress || 0, statDelta: { ...stats }, ...stats };
    raw = DELINQUENT_BATTLE_SCRIPTS?.loseInfirmary || DELINQUENT_BATTLE_SCRIPTS?.lose;
  }
  state.lastDelinquentBattle = { heroineId: id, won, hpRemaining: typeof opts.hpRemaining === 'number' ? opts.hpRemaining : null, week: state.week };
  const scene = formatScene(
    resolveHeroineScene(raw, state, id, won ? `delinquent_win_${id}` : `delinquent_lose_${id}`),
    state, { eventKey: won ? 'delinquent_win' : 'delinquent_lose', heroineId: id },
  );
  unlockSceneGallery(state, scene);
  scene.deltas = deltas;
  scene.won = won;
  return scene;
}

export function resolveSportsDash(state, result) {
  ensureState(state);
  const rankRaw = Number(result?.rank);
  const rank = [1, 2, 3].includes(rankRaw) ? rankRaw : 3;
  const score = typeof result?.score === 'number' ? result.score : 0;
  const statTable = { 1: { sports: 8, guts: 5, charm: 3 }, 2: { sports: 5, guts: 3, charm: 1 }, 3: { sports: 3, guts: 2 } };
  const heroTable = { 1: [6, 4], 2: [4, 2], 3: [2, 1] };
  const stats = applyStatDeltas(state, statTable[rank]);
  const [affGain, hbGain] = heroTable[rank];
  for (const id of VISIBLE_HEROINES) {
    if (state.heroines[id]?.met) {
      applyHeroineDeltas(state, id, affGain, hbGain);
      resetBombContact(state.heroines[id], state.week);
    }
  }
  state.pendingMiniGame = null;
  state.lastSportsDash = { rank, score, week: state.week };
  const scene = formatScene(
    resolveHeroineScene(SPORTS_DASH_SCRIPTS?.[`rank${rank}`], state, null, `sports_dash_rank${rank}`),
    state, { eventKey: `sports_dash_rank${rank}`, rank, score },
  );
  unlockSceneGallery(state, scene);
  scene.deltas = { statDelta: { ...stats }, ...stats, affection: affGain, heartbeat: hbGain };
  scene.rank = rank; scene.score = score;
  return scene;
}

export function resolveWalkHome(state, heroineId, invite) {
  ensureState(state);
  const id = heroineId || state.walkHomeOffer?.heroineId || null;
  const noResult = { accepted: false, lines: [], deltas: { affection: 0, heartbeat: 0, affectionDelta: 0, heartbeatDelta: 0 } };
  if (!id || !state.heroines[id]) { state.walkHomeOffer = null; return noResult; }
  const rec = state.heroines[id];
  const scripts = WALK_HOME_SCRIPTS?.[id] || {};
  state.walkHomeOffer = null;
  if (!invite) {
    return { accepted: false, lines: linesFromEntry(scripts.decline, state, id, '那明天见啦。'), deltas: { ...noResult.deltas } };
  }
  const accepted = Boolean(rec.met && rec.affection >= 15);
  if (!accepted) {
    return { accepted: false, lines: linesFromEntry(scripts.decline, state, id, '啊……我还有点事，先走啦。'), deltas: { ...noResult.deltas } };
  }
  const entry = rec.affection >= 40 ? (scripts.accept || scripts.shyAccept) : (scripts.shyAccept || scripts.accept);
  const applied = applyHeroineDeltas(state, id, 3, 4);
  resetBombContact(rec, state.week);
  const deltas = { affection: applied.affection, heartbeat: applied.heartbeat, affectionDelta: applied.affection, heartbeatDelta: applied.heartbeat };
  return { accepted: true, lines: linesFromEntry(entry, state, id, '嗯……一起走吧。'), deltas };
}

export function resolveBirthdayGift(state, heroineId, giftId) {
  ensureState(state);
  const id = heroineId || state.birthdayOffer?.heroineId || null;
  const empty = { tier: 'ok', lines: [], deltas: { affection: 0, heartbeat: 0, affectionDelta: 0, heartbeatDelta: 0 } };
  if (!id || !state.heroines[id]) { state.birthdayOffer = null; return empty; }
  const ch = CHARACTERS?.[id] || {};
  const fav = Array.isArray(ch.favGifts) && ch.favGifts.includes(giftId);
  const disliked = Array.isArray(ch.dislikedGifts) && ch.dislikedGifts.includes(giftId);
  const tier = fav ? 'great' : disliked ? 'awkward' : 'ok';
  const gains = { great: [14, 10], ok: [6, 4], awkward: [-4, -3] }[tier];
  const applied = applyHeroineDeltas(state, id, gains[0], gains[1]);
  resetBombContact(state.heroines[id], state.week);
  if (state.birthdayOffer?.heroineId === id) state.birthdayOffer = null;
  const entry = BIRTHDAY_SCENES?.[id]?.[tier] || BIRTHDAY_SCENES?.[id]?.ok;
  const lines = linesFromEntry(entry, state, id, tier === 'great' ? '好喜欢，谢谢你！' : tier === 'awkward' ? '啊……谢谢。' : '谢谢你，我很开心。');
  const deltas = { affection: applied.affection, heartbeat: applied.heartbeat, affectionDelta: applied.affection, heartbeatDelta: applied.heartbeat };
  return { tier, lines, deltas, giftId, heroineId: id };
}

export function resolveIncomingCall(state, accept) {
  ensureState(state);
  const call = state.incomingCall;
  if (!call || typeof call !== 'object' || !call.heroineId) {
    return withProps([], { accepted: false, lines: [], scheduled: null });
  }
  const { heroineId, locationId } = call;
  const scripts = INCOMING_CALLS?.[heroineId] || {};
  state.incomingCall = null;
  if (!accept) {
    const applied = state.heroines[heroineId] ? applyHeroineDeltas(state, heroineId, -2, 0) : { affection: 0, heartbeat: 0 };
    const lines = linesFromEntry(scripts.declineReply || scripts.decline, state, heroineId, '这样啊……那下次吧。');
    const deltas = { affection: applied.affection, heartbeat: 0, affectionDelta: applied.affection, heartbeatDelta: 0 };
    return withProps(lines, { accepted: false, lines: [...lines], scheduled: null, deltas });
  }
  const scheduled = { heroineId, locationId: locationId || 'park', week: state.week };
  state.scheduledDate = scheduled;
  state.scheduled = scheduled;
  if (state.heroines[heroineId]) state.heroines[heroineId].lastPhoneWeek = state.week;
  const lines = linesFromEntry(scripts.acceptReply || scripts.accept, state, heroineId, '真的吗？那周日见！');
  return withProps(lines, { accepted: true, lines: [...lines], scheduled: { ...scheduled }, deltas: { affection: 0, heartbeat: 0 } });
}

// ---------------------------------------------------------------------------
// Scene choices
// ---------------------------------------------------------------------------

function heroineFromScene(state, scene) {
  if (!scene || typeof scene !== 'object') return null;
  const meta = scene.meta || {};
  for (const cand of [meta.heroineId, meta.charId, meta.meetHeroineId, meta.bombHeroineId, scene.charId]) {
    if (cand === 'haruka' || VISIBLE_HEROINES.includes(cand)) return cand;
  }
  const acts = Array.isArray(HARUKA_ACTS) ? HARUKA_ACTS : [];
  if (acts.some((a) => a && (a === scene || a.id === scene.id))) return 'haruka';
  if (typeof scene.id === 'string') {
    for (const id of HEROINE_IDS) if (scene.id.includes(id)) return id;
  }
  // Look the scene up in the date-scene table.
  if (DATE_SCENES && typeof DATE_SCENES === 'object') {
    for (const hid of VISIBLE_HEROINES) {
      const byLoc = DATE_SCENES[hid];
      if (!byLoc) continue;
      for (const loc of Object.keys(byLoc)) {
        const s = byLoc[loc];
        if (s && typeof s === 'object' && s.id === scene.id) return hid;
        if (s && typeof s === 'object' && (s.friendly || s.heartbeat)) {
          if (s.friendly?.id === scene.id || s.heartbeat?.id === scene.id) return hid;
        }
      }
    }
  }
  const ctx = state.lastDateContext;
  if (ctx && ctx.sceneId === scene.id) return ctx.heroineId;
  return null;
}

export function resolveSceneChoice(state, scene, optionId) {
  ensureState(state);
  const empty = { replyLines: [], deltas: { affection: 0, heartbeat: 0, stress: 0, affectionDelta: 0, heartbeatDelta: 0, stressDelta: 0, statDelta: {} } };
  if (!scene || typeof scene !== 'object' || !scene.choice || !Array.isArray(scene.choice.options)) return empty;
  const option = scene.choice.options.find((o) => o && o.id === optionId);
  if (!option) return empty;

  const target = heroineFromScene(state, scene);

  // Haruka hidden acts advance when their choice is resolved, too.
  const acts = Array.isArray(HARUKA_ACTS) ? HARUKA_ACTS : [];
  const actPos = acts.findIndex((a) => a && (a === scene || a.id === scene.id));
  const metaAct = typeof scene.meta?.harukaAct === 'number' ? scene.meta.harukaAct : null;
  const harukaActNo = actPos >= 0 ? actPos + 1 : metaAct;
  if ((target === 'haruka' || harukaActNo) && harukaActNo) {
    if (state.haruka.actIndex < harukaActNo) {
      state.haruka.actIndex = harukaActNo;
      state.haruka.encounters = state.haruka.actIndex;
    }
    if (!state.haruka.seenActs.includes(harukaActNo)) state.haruka.seenActs.push(harukaActNo);
  }

  const combinedStats = { ...(option.statDelta || {}) };
  if (typeof option.stressDelta === 'number') {
    combinedStats.stress = (combinedStats.stress || 0) + option.stressDelta;
  }
  const appliedStats = applyStatDeltas(state, combinedStats);

  let aff = { affection: 0, heartbeat: 0 };
  if (target && (option.affectionDelta || option.heartbeatDelta)) {
    aff = applyHeroineDeltas(state, target, option.affectionDelta || 0, option.heartbeatDelta || 0);
    if (target !== 'haruka') {
      resetBombContact(state.heroines[target], state.week);
    }
  }

  const oid = String(option.id || '').toLowerCase();
  const label = String(option.label || '');
  if (oid.includes('haruka') || oid.includes('wait') || label.includes('等她') || label.includes('等待走廊')) {
    state.meta.harukaPromise = true;
    state.meta.waitForHaruka = true;
    state.haruka.promise = true;
    state.haruka.harukaPromise = true;
    state.harukaPromise = true;
  }

  unlockSceneGallery(state, scene);
  if (scene.cgUnlock) unlockInState(state, scene.cgUnlock);

  const stressApplied = appliedStats.stress || 0;
  const deltas = {
    affection: aff.affection,
    heartbeat: aff.heartbeat,
    stress: stressApplied,
    affectionDelta: aff.affection,
    heartbeatDelta: aff.heartbeat,
    stressDelta: stressApplied,
    statDelta: { ...appliedStats },
    ...appliedStats,
  };
  return { replyLines: formatLines(option.replyLines, state), deltas };
}

// ---------------------------------------------------------------------------
// Graduation
// ---------------------------------------------------------------------------

function confessionScore(state, id) {
  const rec = state.heroines[id];
  const req = CHARACTERS?.[id]?.confessionReq || {};
  let statScore = 0;
  for (const [k, need] of Object.entries(req.stats || {})) {
    if (need > 0) statScore += Math.min((state.stats[k] || 0) / need, 1.5) * 10;
  }
  return rec.affection + rec.heartbeat * 0.8 + statScore;
}

function meetsConfession(state, id) {
  const rec = state.heroines[id];
  if (!rec || !rec.met) return false;
  const req = CHARACTERS?.[id]?.confessionReq || {};
  if (typeof req.affection === 'number' && rec.affection < req.affection) return false;
  if (typeof req.heartbeat === 'number' && rec.heartbeat < req.heartbeat) return false;
  for (const [k, need] of Object.entries(req.stats || {})) {
    if ((state.stats[k] || 0) < need) return false;
  }
  return true;
}

export function resolveGraduation(state) {
  ensureState(state);
  const eligible = VISIBLE_HEROINES.filter((id) => meetsConfession(state, id));
  let winner = null;
  let best = -Infinity;
  for (const id of eligible) {
    const s = confessionScore(state, id);
    if (s > best) { best = s; winner = id; }
  }

  const actIndex = state.haruka.actIndex;
  const promise = Boolean(
    state.meta.harukaPromise || state.meta.waitForHaruka
    || state.haruka.promise || state.haruka.harukaPromise || state.harukaPromise,
  );

  const actsLength = Array.isArray(HARUKA_ACTS) ? HARUKA_ACTS.length : 0;
  const promiseActThreshold = Math.min(11, actsLength || 11);
  let endingId;
  if (promise && actIndex >= promiseActThreshold) {
    endingId = 'haruka'; // 12-act promise route (Act 12 Sakura Tree promise).
  } else if (winner) {
    endingId = winner;
  } else if (actIndex >= 7) {
    endingId = 'haruka'; // No visible confession + deep secret-crush route.
  } else {
    endingId = 'solo';
  }

  const raw = ENDINGS?.[endingId];
  const fallbackScene = {
    id: `ending_${endingId}`, title: '传说之樱',
    bg: 'bg_title_tree', cg: 'cg_confession_tree',
    lines: [{ speaker: '旁白', charId: null, text: '樱花飞舞的坡道上，三年的故事迎来了结局。' }],
  };
  let ending;
  if (raw && typeof raw === 'object') {
    ending = {
      ...raw,
      id: endingId,
      heroineId: endingId === 'solo' ? null : endingId,
      cg: raw.cg || (endingId === 'shion' ? 'cg_shion_confession' : endingId === 'haruka' ? 'cg_haruka_confession' : 'cg_confession_tree'),
      scene: formatScene(resolveSceneEntry(raw.scene || (Array.isArray(raw.lines) ? raw : undefined), { state, endingId }, `ending_${endingId}`), state, { endingId }),
    };
  } else {
    ending = {
      id: endingId,
      title: endingId === 'haruka' ? '传说之樱 · 晴香' : endingId === 'solo' ? '各自的春天' : '传说之樱',
      subtitle: '',
      heroineId: endingId === 'solo' ? null : endingId,
      cg: 'cg_confession_tree',
      scene: fallbackScene,
      epilogue: '',
    };
  }

  state.graduated = true;
  state.isGraduation = true;
  state.endingId = endingId;
  state.ending = ending;
  unlockInState(state, endingId);
  unlockInState(state, `ending_${endingId}`);
  unlockInState(state, ending.cg || 'cg_confession_tree');
  unlockInState(state, 'cg_confession_tree');
  if (Array.isArray(GALLERY_META)) {
    for (const item of GALLERY_META) {
      if (item && (item.id === endingId || item.id === `ending_${endingId}`
        || (item.type === 'ending' && typeof item.id === 'string' && item.id.includes(endingId)))) {
        unlockInState(state, item.id);
      }
    }
  }
  return ending;
}

// ---------------------------------------------------------------------------
// Gallery, save / load, save codes
// ---------------------------------------------------------------------------

export function unlockGalleryItem(id) {
  if (!id || typeof id !== 'string') return false;
  const set = readGallerySet();
  set.add(id);
  writeGallerySet(set);
  return true;
}

export function getGalleryStatus() {
  const set = readGallerySet();
  const base = Array.isArray(GALLERY_META) && GALLERY_META.length
    ? GALLERY_META
    : [
      ...Object.entries(CG_PATHS).map(([id, image]) => ({ id, type: 'cg', title: id, image, desc: '' })),
      ...[...VISIBLE_HEROINES, 'haruka', 'solo'].map((id) => ({
        id: `ending_${id}`, type: 'ending', title: `结局 · ${id}`, image: CG_PATHS.cg_confession_tree, desc: '',
      })),
    ];
  const status = base.map((item) => ({ ...item, unlocked: set.has(item.id) }));
  for (const id of set) {
    if (!status.some((i) => i.id === id)) {
      status.push({ id, type: 'cg', title: id, image: '', desc: '', unlocked: true });
    }
  }
  // Hybrid shape: an array of entries that also answers map-style lookups.
  status.unlocked = status.filter((i) => i.unlocked).map((i) => i.id);
  status.locked = status.filter((i) => !i.unlocked).map((i) => i.id);
  status.items = [...status];
  for (const item of status) status[item.id] = item;
  return status;
}

export function saveGame(state) {
  if (!state || typeof state !== 'object') return false;
  ensureState(state);
  const raw = JSON.stringify(state);
  memorySave = raw;
  const storage = getStorage();
  if (storage) {
    try { storage.setItem(SAVE_KEY, raw); } catch { /* ignore quota errors */ }
  }
  return true;
}

export function loadGame() {
  let raw = memorySave;
  const storage = getStorage();
  if (storage) {
    try {
      const stored = storage.getItem(SAVE_KEY);
      if (stored) raw = stored;
    } catch { /* ignore */ }
  }
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return ensureState(clone(parsed));
  } catch {
    return null;
  }
}

const B64_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function base64EncodeBytes(bytes) {
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i];
    const b = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const c = i + 2 < bytes.length ? bytes[i + 2] : 0;
    out += B64_ALPHABET[a >> 2];
    out += B64_ALPHABET[((a & 3) << 4) | (b >> 4)];
    out += i + 1 < bytes.length ? B64_ALPHABET[((b & 15) << 2) | (c >> 6)] : '=';
    out += i + 2 < bytes.length ? B64_ALPHABET[c & 63] : '=';
  }
  return out;
}

function base64DecodeBytes(text) {
  const clean = String(text).replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  if (!clean || /[^A-Za-z0-9+/=]/.test(clean)) return null;
  const bytes = [];
  let buffer = 0;
  let bits = 0;
  for (const ch of clean) {
    if (ch === '=') break;
    const v = B64_ALPHABET.indexOf(ch);
    if (v < 0) return null;
    buffer = (buffer << 6) | v;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((buffer >> bits) & 0xff);
    }
  }
  return new Uint8Array(bytes);
}

export function exportSaveCode(state) {
  if (!state || typeof state !== 'object') throw new TypeError('engine: exportSaveCode requires a state object');
  ensureState(state);
  const json = JSON.stringify(state);
  const bytes = new TextEncoder().encode(json); // UTF-8 safe for Chinese names
  return base64EncodeBytes(bytes);
}

export function importSaveCode(code) {
  if (!code || typeof code !== 'string') return null;
  const trimmed = code.trim();
  try {
    if (trimmed.startsWith('{')) {
      const parsed = JSON.parse(trimmed);
      return parsed && typeof parsed === 'object' ? ensureState(clone(parsed)) : null;
    }
    const body = trimmed.startsWith('TM1:') ? trimmed.slice(4) : trimmed;
    const bytes = base64DecodeBytes(body);
    if (!bytes) return null;
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json);
    if (!parsed || typeof parsed !== 'object') return null;
    return ensureState(clone(parsed));
  } catch {
    return null;
  }
}
