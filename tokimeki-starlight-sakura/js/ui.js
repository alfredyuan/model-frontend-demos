// 《星樱回忆 · 三年之约》 Frontend UI Controller (`js/ui.js`) — V3 Complete-Surpass Edition
// Pure browser ES Module — zero external dependencies.

import {
  TOTAL_WEEKS,
  VISIBLE_HEROINES,
  HEROINE_IDS,
  BG_PATHS as ENGINE_BG_PATHS,
  CG_PATHS as ENGINE_CG_PATHS,
  CONFESSION_CG_MAP,
  V3_CG_EVENTS,
  V3_MILESTONE_CG_EVENTS,
  NICKNAME_EVENTS,
  MINIGAME_SCRIPTS_V3,
  EPILOGUES_2027,
  GALLERY_META_V3,
  createNewGame,
  getCalendarInfo,
  getAvailableActions,
  executeWeeklyAction,
  callKenta,
  callHeroineForDate,
  startScheduledDate,
  resolveSceneChoice,
  resolvePostDateWalk,
  resolveDelinquentBattle,
  resolveSportsDash,
  resolveWalkHome,
  resolveBirthdayGift,
  resolveIncomingCall,
  resolveGraduation,
  getDisplayNameForHeroine,
  resolveNicknameChoice,
  resolveV3MiniGame,
  evaluateGraduation1999,
  evaluateCareer2027,
  getEpilogue2027,
  buildTimeCapsuleLines,
  getGalleryStatus,
  unlockGalleryItem,
  saveGame,
  loadGame,
  exportSaveCode,
  importSaveCode,
} from './engine.js';

import * as storyData from './story_data.js';
import * as minigames from './minigames.js';
import * as audioMod from './audio.js';

const audio = audioMod.audio || audioMod.default || {};

const CHARACTERS = storyData.CHARACTERS || {};
const DATE_SPOTS = storyData.DATE_SPOTS || [];
const GIFTS = storyData.GIFTS || [];
const OPENING_SCENE = storyData.OPENING_SCENE;
const MEET_SCENES = storyData.MEET_SCENES || {};
const PHONE_RESPONSES = storyData.PHONE_RESPONSES || {};
const DATE_SCENES = storyData.DATE_SCENES || {};
const WALK_HOME_SCRIPTS = storyData.WALK_HOME_SCRIPTS || {};
const BIRTHDAY_SCENES = storyData.BIRTHDAY_SCENES || {};
const INCOMING_CALLS = storyData.INCOMING_CALLS || {};
const POST_DATE_WALK = storyData.POST_DATE_WALK || {};
const SIGNATURE_CG_EVENTS = storyData.SIGNATURE_CG_EVENTS || {};
const DELINQUENT_BATTLE_SCRIPTS = storyData.DELINQUENT_BATTLE_SCRIPTS || {};
const SPORTS_DASH_SCRIPTS = storyData.SPORTS_DASH_SCRIPTS || {};
const HARUKA_ACTS = storyData.HARUKA_ACTS || [];
const KENTA_INTEL_LINES = storyData.KENTA_INTEL_LINES || {};
const ENDINGS = storyData.ENDINGS || {};
const GALLERY_META = storyData.GALLERY_META_V3 || GALLERY_META_V3 || storyData.GALLERY_META || [];
const getDateScene = typeof storyData.getDateScene === 'function' ? storyData.getDateScene : null;

// ============================================================================
// CANONICAL ASSET MAPS & V3 TOLERANT CATALOG FALLBACKS
// ============================================================================

const BG_PATHS = {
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
  ...(ENGINE_BG_PATHS || {}),
};

// All 52 CGs imported from engine.js (Single Source of Truth)
const CG_PATHS = {
  ...(ENGINE_CG_PATHS || {}),
};

const FALLBACK_BGM_CATALOG = [
  // Core (9)
  { id: 'title', title: '星樱序曲 · 1996', subtitle: 'Starlight Sakura Overture', category: 'core', bpm: 84 },
  { id: 'spring', title: '四月樱花坡道', subtitle: 'Spring Breeze Campus', category: 'core', bpm: 108 },
  { id: 'summer', title: '汽水与蝉鸣的午后', subtitle: 'Midsummer Sunlight', category: 'core', bpm: 98 },
  { id: 'autumn', title: '银杏落叶与课后教室', subtitle: 'Golden Autumn Nostalgia', category: 'core', bpm: 76 },
  { id: 'winter', title: '初雪与围巾的温度', subtitle: 'Snowflake Bell Waltz', category: 'core', bpm: 88 },
  { id: 'date', title: '心动假日漫步', subtitle: 'Holiday Date Swing', category: 'core', bpm: 114 },
  { id: 'confession', title: '传说之树下的誓言', subtitle: 'Under the Legendary Sakura', category: 'core', bpm: 72 },
  { id: 'battle', title: '夕阳街头防卫战', subtitle: '16-Bit Street Showdown', category: 'core', bpm: 146 },
  { id: 'festival', title: '星樱祭典进行曲', subtitle: 'School Festival Parade', category: 'core', bpm: 132 },
  // 8 Heroine Themes (8)
  { id: 'theme_shion', title: '白川 诗音 · 晨曦樱花笺', subtitle: 'Shion’s Theme · 清雅钢琴与竖琴', category: 'heroine', bpm: 92, characterId: 'shion' },
  { id: 'theme_hina', title: '朝仓 阳菜 · 操场柠檬汽水', subtitle: 'Hina’s Theme · 元气吉他与拍手节拍', category: 'heroine', bpm: 124, characterId: 'hina' },
  { id: 'theme_kanade', title: '如月 奏 · 图书馆的静谧书页', subtitle: 'Kanade’s Theme · 温柔弦乐与钢片琴', category: 'heroine', bpm: 78, characterId: 'kanade' },
  { id: 'theme_reina', title: '橘 玲奈 · 夕阳画室与摩卡', subtitle: 'Reina’s Theme · 都会爵士电钢琴', category: 'heroine', bpm: 104, characterId: 'reina' },
  { id: 'theme_akira', title: '浅井 晶 · 星光物理实验室', subtitle: 'Akira’s Theme · 理性合成器与水晶音色', category: 'heroine', bpm: 110, characterId: 'akira' },
  { id: 'theme_yukari', title: '绫濑 紫织 · 抹茶烟雾与风铃', subtitle: 'Yukari’s Theme · 和风古筝与长笛', category: 'heroine', bpm: 82, characterId: 'yukari' },
  { id: 'theme_natsuki', title: '苍井 夏希 · 蔚蓝泳池水花', subtitle: 'Natsuki’s Theme · 清爽海风贝斯律动', category: 'heroine', bpm: 118, characterId: 'natsuki' },
  { id: 'theme_haruka', title: '雾岛 晴香 · 走廊尽头的考拉八音盒', subtitle: 'Haruka’s Theme · 隐秘八音盒与微光', category: 'heroine', bpm: 74, characterId: 'haruka' },
  // Era & 2027 Tracks (5)
  { id: 'theme_kenta', title: '早川 健太 · 情报屋的热线', subtitle: 'Kenta’s Intel Groove', category: 'era', bpm: 116, characterId: 'kenta' },
  { id: 'night_phone', title: '深夜的电话听筒', subtitle: 'Late Night Corded Phone', category: 'era', bpm: 70 },
  { id: 'epilogue_2027', title: '2027 · 跨越三十年的重逢', subtitle: 'Thirty Years Later · City Glow', category: 'era', bpm: 86 },
  { id: 'reunion_warm', title: '星樱旧校舍同窗会', subtitle: 'Warm Alumni Reunion', category: 'era', bpm: 90 },
  { id: 'ending_credits', title: '致敬 1996–2027 · 星樱终曲', subtitle: 'Starlight Sakura Grand Finale', category: 'era', bpm: 80 },
];

const FALLBACK_MINIGAME_CATALOG = [
  {
    id: 'delinquent_battle',
    name: '街头防卫战',
    icon: '🥊',
    subtitle: '16-Bit 回合制格斗 · 守护约会对象',
    desc: '在约会归途遭遇街头混混！合理运用普通攻击、防御蓄力与必杀技，在她的注视下帅气取胜。',
    triggerHint: '假日校外约会时概率触发',
  },
  {
    id: 'sports_dash',
    name: '体育祭百米冲刺',
    icon: '🏃',
    subtitle: '节拍冲刺 · 黄金区间连击',
    desc: '在星樱体育祭百米跑道上，瞄准黄金节奏区间连续点击冲刺，夺取全校第一！',
    triggerHint: '每年 5 月体育祭触发',
  },
  {
    id: 'pillow_fight',
    name: '京都旅馆枕头大战',
    icon: '🛏️',
    subtitle: '修学旅行 · 躲避老师手电筒',
    desc: '和室榻榻米上的热血枕头大战！投掷枕头、灵活躲闪，老师巡房手电扫过时立刻按住「装睡」！',
    triggerHint: '二年级 10 月京都修学旅行触发',
  },
  {
    id: 'starlight_shooter',
    name: '星光樱花射击',
    icon: '⭐',
    subtitle: '致敬经典 TwinBee · 纵版弹幕射击',
    desc: '驾驶星光樱花战机穿梭云海！发射星光射线、射击云铃收集强化道具，击败关底机械首领。',
    triggerHint: '游乐园或商业街约会时概率触发',
  },
  {
    id: 'cultural_rhythm',
    name: '文化祭节奏舞台',
    icon: '🎵',
    subtitle: '4 轨下落式音乐节奏 · 聚光灯舞台',
    desc: '使用 D / F / J / K 或屏幕四键，在樱花与星光音符落到判定线时精准击打，引爆全场欢呼！',
    triggerHint: '每年 11 月星樱文化祭触发',
  },
  {
    id: 'goldfish_scoop',
    name: '夏日祭捞金鱼',
    icon: '🐠',
    subtitle: '纸网耐久博弈 · 捕捉金色锦鲤',
    desc: '移动纸网瞄准游动的红金鱼与稀有的金色锦鲤，精准下网捞起，同时小心别把湿纸网撕破！',
    triggerHint: '每年 8 月夏日花火大会触发',
  },
];

const ARCADE_BEST_KEY = 'tokimeki_arcade_best_v3';

const VALID_EXPRS = new Set(['normal', 'happy', 'blush', 'sad']);

const STAT_META = [
  { key: 'arts', label: '文科', max: 250, color: '#5c7cfa' },
  { key: 'science', label: '理科', max: 250, color: '#38a3a5' },
  { key: 'culture', label: '艺术', max: 250, color: '#c77dff' },
  { key: 'sports', label: '运动', max: 250, color: '#f4845f' },
  { key: 'misc', label: '杂学', max: 250, color: '#e9b44c' },
  { key: 'charm', label: '容姿', max: 250, color: '#e86f8c' },
  { key: 'guts', label: '根性', max: 250, color: '#4d908e' },
  { key: 'club', label: '社团', max: 200, color: '#7b8cde' },
];

const ALL_STAT_LABELS = {
  arts: '文科',
  science: '理科',
  culture: '艺术',
  sports: '运动',
  misc: '杂学',
  charm: '容姿',
  guts: '根性',
  club: '社团',
  stress: '压力',
  affection: '好感',
  heartbeat: '心跳',
};

const CLUB_LABELS = {
  literature: '文学社',
  science: '科学社',
  art: '美术社',
  track: '田径社',
};

const SEASON_META = {
  spring: { label: '🌸 春', cls: 'season-spring' },
  summer: { label: '🌻 夏', cls: 'season-summer' },
  autumn: { label: '🍁 秋', cls: 'season-autumn' },
  winter: { label: '❄️ 冬', cls: 'season-winter' },
};

const OUTCOME_LABELS = {
  great: { text: '大成功！', cls: 'outcome-great' },
  success: { text: '成功', cls: 'outcome-success' },
  fail: { text: '稍有失误', cls: 'outcome-fail' },
  sick: { text: '疲劳休养', cls: 'outcome-sick' },
};

const FALLBACK_COLORS = {
  shion: '#d95b7a',
  hina: '#e68a3e',
  kanade: '#5a6cb8',
  reina: '#d49a38',
  akira: '#3c99a8',
  yukari: '#8a63b5',
  natsuki: '#2d8bd6',
  haruka: '#c96f85',
  kenta: '#3b6ea5',
};

const HEROINE_SHORT_NAMES = {
  shion: '诗音',
  hina: '阳菜',
  kanade: '奏',
  reina: '玲奈',
  akira: '晶',
  yukari: '紫织',
  natsuki: '夏希',
  haruka: '晴香',
};

const DECISION_MODALS = new Set(['walkhome', 'birthday', 'postdate-walk', 'nickname']);

// ============================================================================
// RUNTIME UI STATE
// ============================================================================

const uiState = {
  screen: 'title', // 'title' | 'setup' | 'hub' | 'stage' | 'ending'
  state: null,
  setupBlood: 'O',
  setupClub: 'literature',

  // Hub state
  hubBackdropMode: 'bedroom', // 'bedroom' | 'campus'
  hubBgSlot: 'a',
  currentHubBg: '',
  lastOutcome: null,
  bookedDate: null,
  dateReadyToday: null,

  // VN Stage state
  sceneQueue: [],
  activeScene: null,
  activeLines: [],
  lineIndex: 0,
  choiceResolved: false,
  onQueueComplete: null,
  stageBgSlot: 'a',
  currentStageBg: '',
  currentCharId: null,
  currentExpr: null,
  currentOutfit: 'school',
  typingTimer: null,
  typingFullText: '',
  typingPos: 0,
  isTyping: false,
  fastForward: false,
  fastTimer: null,
  backlog: [],

  // Modals & V2/V3 interactive flows
  activeModal: null,
  modalSwitchedBgm: false,
  dateModalHeroineId: null,
  dateModalSpotId: null,
  endingData: null,

  // Gallery Hub V3 state
  galleryHubTab: 'album', // 'album' | 'jukebox' | 'arcade'
  galleryFilter: 'all', // 'all' | 'milestone' | 'heroine' | 'epilogue' | 'ending'
  galleryHeroineFilter: 'all', // 'all' | heroineId
  jukeboxTrackId: null,
  lightboxReturnToGallery: false,

  // Pending decision flows
  pendingWalkHome: null, // { offer, onDone }
  pendingBirthday: null, // { offer, onDone }
  pendingPostDateWalk: null, // { heroineId, bg, onDone }
  pendingNickname: null, // { offer, onDone }
  pendingNicknameOffer: null, // captured from resolveSceneChoice
  incomingCallResolved: false,

  // Mini-game & Arcade state
  minigameActive: false,
  arcadeMode: false,
  activeMiniGameClose: null,

  // Graduation Act 1 & Act 3 Year-Roller state
  gradAct1Ending: null,
  rollerEnding: null,
  rollerTimers: [],

  // Audio unlock
  audioUnlocked: false,
};

// ============================================================================
// DOM, CATALOG & ASSET HELPERS
// ============================================================================

const $ = (id) => document.getElementById(id);

function getBgmCatalog() {
  if (Array.isArray(audioMod.BGM_CATALOG) && audioMod.BGM_CATALOG.length > 0) {
    return audioMod.BGM_CATALOG;
  }
  if (Array.isArray(audio?.BGM_CATALOG) && audio.BGM_CATALOG.length > 0) {
    return audio.BGM_CATALOG;
  }
  return FALLBACK_BGM_CATALOG;
}

function getMinigameCatalog() {
  if (Array.isArray(minigames.MINIGAME_CATALOG) && minigames.MINIGAME_CATALOG.length > 0) {
    return minigames.MINIGAME_CATALOG;
  }
  return FALLBACK_MINIGAME_CATALOG;
}

function getVisibleHeroineIds() {
  if (Array.isArray(VISIBLE_HEROINES) && VISIBLE_HEROINES.length > 0) {
    return VISIBLE_HEROINES;
  }
  return Object.keys(CHARACTERS || {}).filter((id) => id !== 'kenta' && !CHARACTERS[id]?.hidden);
}

function getAllHeroineIds() {
  if (Array.isArray(HEROINE_IDS) && HEROINE_IDS.length > 0) return HEROINE_IDS;
  return [...getVisibleHeroineIds(), 'haruka'];
}

function resolveBgPath(bgKey) {
  if (!bgKey) return BG_PATHS.bg_campus_spring;
  if (BG_PATHS[bgKey]) return BG_PATHS[bgKey];
  if (CG_PATHS[bgKey]) return CG_PATHS[bgKey];
  if (bgKey.includes('/') || bgKey.endsWith('.webp')) return bgKey;
  return BG_PATHS.bg_campus_spring;
}

function resolveCgPath(cgKey) {
  if (!cgKey) return '';
  if (CG_PATHS[cgKey]) return CG_PATHS[cgKey];
  if (BG_PATHS[cgKey]) return BG_PATHS[cgKey];
  if (cgKey.includes('/') || cgKey.endsWith('.webp')) return cgKey;
  return '';
}

function getSpriteUrl(charId, expr = 'normal', outfit = 'school') {
  if (!charId) return '';
  if (charId === 'kenta') return 'assets/characters/kenta_normal.webp';
  if (outfit === 'casual' || expr === 'casual') {
    if (!expr || expr === 'normal' || expr === 'casual') {
      return `assets/characters/${charId}_casual.webp`;
    }
    const safeExpr = VALID_EXPRS.has(expr) ? expr : 'normal';
    return safeExpr === 'normal'
      ? `assets/characters/${charId}_casual.webp`
      : `assets/characters/${charId}_casual_${safeExpr}.webp`;
  }
  const safeExpr = VALID_EXPRS.has(expr) ? expr : 'normal';
  return `assets/characters/${charId}_${safeExpr}.webp`;
}

const IMG_LOAD_TOKENS = new WeakMap();
const TRANSPARENT_PX = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

function clearImgSafe(imgEl) {
  if (!imgEl) return;
  IMG_LOAD_TOKENS.set(imgEl, (IMG_LOAD_TOKENS.get(imgEl) || 0) + 1);
  imgEl.dataset.targetSrc = '';
  imgEl.dataset.charKey = '';
  imgEl.classList.remove('is-img-loading');
  imgEl.src = TRANSPARENT_PX;
}

function setImgWithFallback(imgEl, src, fallbackSrc) {
  if (!imgEl) return;
  if (!src) {
    clearImgSafe(imgEl);
    return;
  }
  if (imgEl.dataset.targetSrc === src && imgEl.complete && imgEl.naturalWidth > 0) {
    imgEl.classList.remove('is-img-loading');
    return;
  }

  const token = (IMG_LOAD_TOKENS.get(imgEl) || 0) + 1;
  IMG_LOAD_TOKENS.set(imgEl, token);
  imgEl.dataset.targetSrc = src;

  const filePart = src.split('/').pop() || '';
  const nextChar = filePart.split('_')[0] || filePart;
  const prevChar = imgEl.dataset.charKey || '';
  // Blank immediately when switching to a different character/image so previous avatar NEVER flashes!
  if (prevChar !== nextChar) {
    imgEl.classList.add('is-img-loading');
    imgEl.src = TRANSPARENT_PX;
  }
  imgEl.dataset.charKey = nextChar;

  const loadInto = (url, allowFallback) => {
    const pre = new Image();
    pre.onload = () => {
      if (IMG_LOAD_TOKENS.get(imgEl) !== token) return;
      imgEl.src = url;
      imgEl.classList.remove('is-img-loading');
    };
    pre.onerror = () => {
      if (IMG_LOAD_TOKENS.get(imgEl) !== token) return;
      if (allowFallback && fallbackSrc && fallbackSrc !== url) {
        loadInto(fallbackSrc, false);
      } else {
        imgEl.classList.remove('is-img-loading');
      }
    };
    pre.src = url;
  };
  loadInto(src, true);
}

function preloadSceneSprites(scene) {
  if (!scene || !Array.isArray(scene.lines)) return;
  const seen = new Set();
  const baseOutfit = scene.meta?.outfit || scene.outfit || 'school';
  for (const beat of scene.lines) {
    if (!beat || !beat.charId) continue;
    const outfit = beat.outfit || (beat.expr === 'casual' ? 'casual' : baseOutfit);
    const expr = beat.charId === 'kenta' ? 'normal' : (beat.expr || 'normal');
    const url = `./${getSpriteUrl(beat.charId, expr, outfit)}`;
    if (seen.has(url)) continue;
    seen.add(url);
    const im = new Image();
    im.src = url;
  }
}

function detectContextualSfx(beat, fullText) {
  if (!fullText) return null;
  if (/撞了个满怀|撞上|撞到|撞进|相撞|碰了一下|砰[的一]?声|咚[的一]?声|拌了一脚|绊了一脚|跌坐|差点摔/.test(fullText)) {
    return { sfx: 'bump', bumpStage: true };
  }
  if (/书[本袋]?掉了|散落一地|笔记本掉|掉在地上|哗啦一声|滑落在地/.test(fullText)) {
    return { sfx: 'book_drop', bumpStage: false };
  }
  if (/跑开了|一溜烟|逃也似的|小跑着离开|急匆匆跑|脚步声渐渐/.test(fullText)) {
    return { sfx: 'footsteps_run', bumpStage: false };
  }
  if (/挂断了|嘟嘟嘟|咔嚓一声挂|忙音/.test(fullText)) {
    return { sfx: 'phone_hangup', bumpStage: false };
  }
  if (/敲了敲门|敲门声|笃笃|咚咚敲/.test(fullText)) {
    return { sfx: 'door_knock', bumpStage: false };
  }
  if (/上课铃|放学铃|预备铃|钟声响/.test(fullText)) {
    return { sfx: 'bell_chime', bumpStage: false };
  }
  if (/快门|咔嚓|按下快门/.test(fullText)) {
    return { sfx: 'shutter', bumpStage: false };
  }
  if (/水花四溅|泼了过来|浪花拍|跳进泳池/.test(fullText)) {
    return { sfx: 'splash_soft', bumpStage: false };
  }
  return null;
}

function triggerStageBump() {
  const stage = $('screen-stage');
  if (!stage) return;
  stage.classList.remove('stage-bump');
  void stage.offsetWidth;
  stage.classList.add('stage-bump');
  setTimeout(() => stage.classList.remove('stage-bump'), 320);
}

function getCharColor(charId) {
  if (!charId) return '#e86f8c';
  return CHARACTERS?.[charId]?.themeColor || FALLBACK_COLORS[charId] || '#e86f8c';
}

function getPlayerFirstName(state = uiState.state) {
  const full = String(state?.playerName || '林 悠真').trim();
  const parts = full.split(/\s+/).filter(Boolean);
  if (parts.length > 1) return parts[parts.length - 1];
  if (full.length > 2) return full.slice(1);
  return full || '悠真';
}

function inferCurrentHeroineId() {
  if (uiState.currentCharId && uiState.currentCharId !== 'kenta') return uiState.currentCharId;
  const meta = uiState.activeScene?.meta || {};
  return (
    meta.heroineId ||
    meta.v3HeroineId ||
    meta.meetHeroineId ||
    meta.signatureHeroineId ||
    meta.bombHeroineId ||
    null
  );
}

function formatText(raw, heroineId = null) {
  if (raw == null) return '';
  const st = uiState.state;
  const name = st?.playerName || '林 悠真';
  const hId = heroineId || inferCurrentHeroineId();
  const nick =
    hId && typeof getDisplayNameForHeroine === 'function'
      ? getDisplayNameForHeroine(st, hId)
      : name;
  return String(raw)
    .replaceAll('{nick}', nick)
    .replaceAll('{playerFirst}', getPlayerFirstName(st))
    .replaceAll('{player}', name);
}

function getSpotById(spotId) {
  return (DATE_SPOTS || []).find((s) => s.id === spotId) || null;
}

function getScheduledDate(state) {
  if (!state) return null;
  return state.scheduledDate || state.pendingDate || uiState.bookedDate || null;
}

function unwrapDateScene(rawScene, heroineId, locationId, tier = null) {
  if (!rawScene && typeof getDateScene === 'function' && heroineId && locationId) {
    try {
      rawScene = getDateScene(heroineId, locationId, tier || 'friendly');
    } catch {
      rawScene = null;
    }
  }
  if (!rawScene) return null;
  if (Array.isArray(rawScene.lines)) return rawScene;
  const preferred =
    tier === 'heartbeat' ? rawScene.heartbeat || rawScene.friendly : rawScene.friendly || rawScene.heartbeat;
  if (preferred && Array.isArray(preferred.lines)) return preferred;
  return null;
}

function normalizeSceneWithCasual(scene, forceCasual = false) {
  if (!scene) return null;
  if (!forceCasual) return scene;
  return {
    ...scene,
    meta: {
      ...(scene.meta || {}),
      outfit: scene.meta?.outfit || 'casual',
    },
  };
}

function normalizeBeats(input, fallbackSpeaker = '', fallbackCharId = null, fallbackExpr = 'normal') {
  if (!input) return [];
  if (Array.isArray(input)) {
    return input
      .map((item) => {
        if (typeof item === 'string') {
          return { speaker: fallbackSpeaker, charId: fallbackCharId, expr: fallbackExpr, text: item };
        }
        return item;
      })
      .filter(Boolean);
  }
  if (typeof input === 'string') {
    return [{ speaker: fallbackSpeaker, charId: fallbackCharId, expr: fallbackExpr, text: input }];
  }
  if (Array.isArray(input.lines)) return input.lines;
  return [];
}

function getGalleryCatalogEntries() {
  try {
    const raw = getGalleryStatus();
    if (Array.isArray(raw) && raw.length > 0) return raw;
    if (raw && Array.isArray(raw.items) && raw.items.length > 0) return raw.items;
  } catch {
    // fallback below
  }
  return Array.isArray(GALLERY_META) ? GALLERY_META : [];
}

function getUnlockedGallerySet() {
  const unlocked = new Set();
  try {
    const raw = getGalleryStatus();
    if (!raw) return unlocked;
    if (raw instanceof Set) {
      raw.forEach((v) => unlocked.add(v));
    } else if (Array.isArray(raw)) {
      raw.forEach((item) => {
        if (typeof item === 'string') unlocked.add(item);
        else if (item && item.unlocked && item.id) unlocked.add(item.id);
      });
    } else if (typeof raw === 'object') {
      if (Array.isArray(raw.unlocked)) {
        raw.unlocked.forEach((id) => unlocked.add(id));
      } else if (Array.isArray(raw.items)) {
        raw.items.forEach((item) => {
          if (item?.unlocked && item?.id) unlocked.add(item.id);
        });
      } else {
        Object.entries(raw).forEach(([k, v]) => {
          if (v === true) unlocked.add(k);
        });
      }
    }
  } catch {
    // ignore storage errors
  }
  return unlocked;
}

function isGalleryEntryUnlocked(unlockedSet, id) {
  if (!id) return false;
  return (
    unlockedSet.has(id) ||
    unlockedSet.has(id.replace(/^ending_/, '')) ||
    (!id.startsWith('ending_') && unlockedSet.has(`ending_${id}`))
  );
}

function safeUnlockGallery(id) {
  if (!id) return;
  try {
    unlockGalleryItem(id);
  } catch {
    // ignore
  }
}

function readArcadeBestMap() {
  try {
    const raw = localStorage.getItem(ARCADE_BEST_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {
    // ignore
  }
  return {};
}

function getArcadeBestScore(gameId) {
  const localMap = readArcadeBestMap();
  const localVal = typeof localMap[gameId] === 'number' ? localMap[gameId] : null;
  const stateBestRaw = uiState.state?.history?.miniGameBest?.[gameId];
  const stateVal =
    typeof stateBestRaw === 'number'
      ? stateBestRaw
      : typeof stateBestRaw?.score === 'number'
        ? stateBestRaw.score
        : null;
  if (localVal == null && stateVal == null) return null;
  return Math.max(localVal ?? -Infinity, stateVal ?? -Infinity);
}

function saveArcadeBestScore(gameId, score) {
  if (!gameId || typeof score !== 'number' || !Number.isFinite(score)) return false;
  const rounded = Math.round(score);
  const prevBest = getArcadeBestScore(gameId);
  const isNewRecord = prevBest == null || rounded > prevBest;
  if (isNewRecord) {
    try {
      const map = readArcadeBestMap();
      map[gameId] = rounded;
      localStorage.setItem(ARCADE_BEST_KEY, JSON.stringify(map));
    } catch {
      // ignore
    }
    if (uiState.state?.history) {
      if (!uiState.state.history.miniGameBest) uiState.state.history.miniGameBest = {};
      uiState.state.history.miniGameBest[gameId] = rounded;
    }
  }
  return isNewRecord;
}

function extractMiniGameScore(type, result = {}) {
  if (!result || typeof result !== 'object') return 0;
  if (typeof result.score === 'number' && Number.isFinite(result.score)) return result.score;
  if (type === 'delinquent_battle') {
    if (typeof result.hpRemaining === 'number') return result.won ? 100 + result.hpRemaining : Math.max(10, result.hpRemaining);
    return result.won ? 150 : 30;
  }
  for (const k of ['fishCaught', 'hits', 'bellsCollected', 'maxCombo', 'accuracy']) {
    if (typeof result[k] === 'number' && Number.isFinite(result[k])) return result[k];
  }
  if (result.rank === 1) return 100;
  if (result.rank === 2) return 70;
  return 40;
}

function safeSave(state) {
  if (!state) return;
  try {
    saveGame(state);
  } catch {
    // ignore
  }
}

function safeLoad() {
  try {
    return loadGame();
  } catch {
    return null;
  }
}

function safeCallKenta(state) {
  if (!state) return { intro: [], reports: [], harukaHint: null };
  try {
    return callKenta(state) || { intro: [], reports: [], harukaHint: null };
  } catch {
    return { intro: [], reports: [], harukaHint: null };
  }
}

function showToast(message, variant = 'default', duration = 2600) {
  const container = $('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = `toast ${variant === 'sakura' ? 'toast-sakura' : variant === 'warn' ? 'toast-warn' : ''}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s ease';
    setTimeout(() => el.remove(), 260);
  }, duration);
}

// ============================================================================
// AUDIO HELPERS
// ============================================================================

function ensureAudioUnlocked() {
  if (uiState.audioUnlocked) return;
  uiState.audioUnlocked = true;
  try {
    audio.unlock?.();
    syncAudioForScreen();
  } catch {
    // ignore
  }
}

function playSfx(id) {
  try {
    audio.playSFX?.(id);
  } catch {
    // ignore
  }
}

function playBgm(trackId) {
  if (!trackId) return;
  try {
    audio.playBGM?.(trackId);
  } catch {
    // ignore
  }
}

function stopBgm() {
  try {
    audio.stopBGM?.();
  } catch {
    // ignore
  }
}

function syncAudioForScreen() {
  if (!uiState.audioUnlocked || uiState.minigameActive || uiState.jukeboxTrackId) return;
  if (uiState.screen === 'title' || uiState.screen === 'setup') {
    playBgm('title');
  } else if (uiState.screen === 'hub' && uiState.state) {
    const cal = getCalendarInfo(uiState.state.week || 0);
    playBgm(cal?.bgm || cal?.season || 'spring');
  } else if (uiState.screen === 'ending') {
    playBgm(uiState.endingData?.epilogue2027?.bgm || 'ending_credits');
  }
}

function updateMuteButtons() {
  let muted = false;
  try {
    muted = Boolean(audio.isMuted?.());
  } catch {
    muted = false;
  }
  document.querySelectorAll('.mute-icon').forEach((el) => {
    el.textContent = muted ? '🔇' : '🔊';
  });
  document.querySelectorAll('.mute-label').forEach((el) => {
    el.textContent = muted ? '已静音' : '音乐开';
  });
}

function updateVoiceButtons() {
  let on = true;
  try {
    on = typeof audio.isVoiceEnabled === 'function' ? Boolean(audio.isVoiceEnabled()) : true;
  } catch {
    on = true;
  }
  document.querySelectorAll('.voice-icon').forEach((el) => {
    el.textContent = on ? '🗣️' : '🔕';
    el.closest('button')?.classList.toggle('voice-muted', !on);
  });
}

function handleToggleVoice() {
  ensureAudioUnlocked();
  try {
    audio.toggleVoice?.();
  } catch {
    // ignore
  }
  updateVoiceButtons();
  playSfx('click');
}

function handleToggleMute() {
  ensureAudioUnlocked();
  try {
    audio.toggleMute?.();
  } catch {
    // ignore
  }
  updateMuteButtons();
  playSfx('click');
}

// ============================================================================
// SAKURA PETAL CANVAS LAYER (Low-CPU rAF)
// ============================================================================

class SakuraPetalCanvas {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    this.petals = [];
    this.mode = 'sakura'; // 'sakura' | 'autumn' | 'snow' | 'none'
    this.running = false;
    this.width = 0;
    this.height = 0;
    this.lastTs = 0;

    if (this.canvas && this.ctx) {
      this.resize();
      window.addEventListener('resize', () => this.resize(), { passive: true });
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && this.running) {
          this.lastTs = performance.now();
        }
      });
      this.setMode('sakura');
      this.start();
    }
  }

  resize() {
    if (!this.canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setMode(mode) {
    if (this.mode === mode && this.petals.length > 0) return;
    this.mode = mode;
    if (mode === 'none') {
      this.petals = [];
      if (this.ctx) this.ctx.clearRect(0, 0, this.width, this.height);
      return;
    }
    const isMobile = this.width <= 600;
    const count = mode === 'sakura' ? (isMobile ? 18 : 28) : isMobile ? 12 : 20;
    this.petals = Array.from({ length: count }, () => this.spawnPetal(true));
  }

  spawnPetal(randomY = false) {
    const size = this.mode === 'snow' ? 2.5 + Math.random() * 3.5 : 6 + Math.random() * 7;
    const sakuraColors = ['rgba(255, 214, 226, 0.85)', 'rgba(247, 168, 191, 0.78)', 'rgba(255, 238, 244, 0.88)'];
    const autumnColors = ['rgba(235, 174, 72, 0.78)', 'rgba(222, 130, 68, 0.72)', 'rgba(246, 206, 114, 0.8)'];
    const color =
      this.mode === 'snow'
        ? 'rgba(255, 255, 255, 0.82)'
        : this.mode === 'autumn'
          ? autumnColors[Math.floor(Math.random() * autumnColors.length)]
          : sakuraColors[Math.floor(Math.random() * sakuraColors.length)];

    return {
      x: Math.random() * (this.width + 80) - 40,
      y: randomY ? Math.random() * this.height : -20 - Math.random() * 60,
      size,
      vy: (this.mode === 'snow' ? 18 : 22) + Math.random() * 24,
      vx: -10 - Math.random() * 18,
      swayAmp: 12 + Math.random() * 24,
      swaySpeed: 0.7 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 1.6,
      flip: Math.random() * Math.PI * 2,
      flipSpeed: 1.2 + Math.random() * 1.4,
      color,
    };
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTs = performance.now();
    const tick = (now) => {
      if (!this.running) return;
      requestAnimationFrame(tick);
      if (document.hidden || this.mode === 'none') return;
      const dt = Math.min((now - this.lastTs) / 1000, 0.05);
      this.lastTs = now;
      this.updateAndDraw(dt);
    };
    requestAnimationFrame(tick);
  }

  updateAndDraw(dt) {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.clearRect(0, 0, this.width, this.height);

    for (let i = 0; i < this.petals.length; i++) {
      const p = this.petals[i];
      p.phase += p.swaySpeed * dt;
      p.y += p.vy * dt;
      p.x += (p.vx + Math.sin(p.phase) * p.swayAmp) * dt;
      p.rot += p.rotSpeed * dt;
      p.flip += p.flipSpeed * dt;

      if (p.y > this.height + 24 || p.x < -60) {
        this.petals[i] = this.spawnPetal(false);
        this.petals[i].x = Math.random() * (this.width + 120);
        continue;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;

      if (this.mode === 'snow') {
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const scaleY = 0.45 + 0.55 * Math.abs(Math.cos(p.flip));
        ctx.scale(1, scaleY);
        const s = p.size;
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.7);
        ctx.bezierCurveTo(s * 0.85, -s * 0.7, s * 0.9, s * 0.45, 0, s * 0.9);
        ctx.bezierCurveTo(-s * 0.9, s * 0.45, -s * 0.85, -s * 0.7, 0, -s * 0.7);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}

let petalCanvas = null;

function updateParticleAtmosphere() {
  if (!petalCanvas) return;
  if (uiState.minigameActive) {
    petalCanvas.setMode('none');
    return;
  }
  if (uiState.screen === 'title' || uiState.screen === 'setup' || uiState.screen === 'ending') {
    petalCanvas.setMode('sakura');
    return;
  }
  if (uiState.screen === 'hub' && uiState.state) {
    if (uiState.hubBackdropMode === 'bedroom') {
      petalCanvas.setMode('none');
      return;
    }
    const cal = getCalendarInfo(uiState.state.week || 0);
    if (cal.season === 'spring') petalCanvas.setMode('sakura');
    else if (cal.season === 'autumn') petalCanvas.setMode('autumn');
    else if (cal.season === 'winter') petalCanvas.setMode('snow');
    else petalCanvas.setMode('none');
    return;
  }
  if (uiState.screen === 'stage') {
    const bg = uiState.currentStageBg || '';
    const cg = uiState.activeScene?.cg || '';
    if (
      bg.includes('title_tree') ||
      bg.includes('campus_spring') ||
      cg.includes('confession') ||
      cg.includes('epilogue') ||
      uiState.activeScene?.bgm === 'confession'
    ) {
      petalCanvas.setMode('sakura');
    } else if (bg.includes('campus_autumn')) {
      petalCanvas.setMode('autumn');
    } else if (bg.includes('campus_winter') || bg.includes('shrine_winter') || cg.includes('winter')) {
      petalCanvas.setMode('snow');
    } else {
      petalCanvas.setMode('none');
    }
  }
}

// ============================================================================
// SCREEN NAVIGATION
// ============================================================================

const SCREEN_IDS = ['title', 'setup', 'hub', 'stage', 'ending'];

function hideCinematicOverlays() {
  clearRollerTimers();
  if ($('grad-act1-overlay')) $('grad-act1-overlay').hidden = true;
  if ($('year-roller-overlay')) $('year-roller-overlay').hidden = true;
  uiState.gradAct1Ending = null;
  uiState.rollerEnding = null;
}

function switchScreen(screenName) {
  if (!SCREEN_IDS.includes(screenName)) return;
  closeModal();
  clearStageTimers();
  try { audio.stopVoice?.(); } catch { /* ignore */ }

  SCREEN_IDS.forEach((name) => {
    const el = $(`screen-${name}`);
    if (!el) return;
    if (name === screenName) {
      el.hidden = false;
      requestAnimationFrame(() => el.classList.add('active'));
    } else {
      el.classList.remove('active');
      el.hidden = true;
    }
  });

  uiState.screen = screenName;
  updateMuteButtons();

  if (screenName === 'title') renderTitleScreen();
  else if (screenName === 'hub') renderHub();

  updateParticleAtmosphere();
  syncAudioForScreen();
}

// ============================================================================
// SCREEN 1: TITLE SCREEN
// ============================================================================

function renderTitleScreen() {
  const saved = safeLoad();
  const btnContinue = $('btn-continue');
  const continueMeta = $('btn-continue-meta');

  if (saved && typeof saved.week === 'number') {
    btnContinue.disabled = false;
    const cal = getCalendarInfo(Math.min(saved.week, TOTAL_WEEKS - 1));
    continueMeta.textContent = `${saved.playerName || '林 悠真'} · ${cal.label}`;
  } else {
    btnContinue.disabled = true;
    continueMeta.textContent = '暂无存档';
  }

  const entries = getGalleryCatalogEntries();
  const totalGallery = entries.length || 61;
  const unlockedSet = getUnlockedGallerySet();
  const unlockedCount = entries.length
    ? entries.filter((e) => isGalleryEntryUnlocked(unlockedSet, e.id)).length
    : unlockedSet.size;
  const countEl = $('title-gallery-count');
  if (countEl) countEl.textContent = `${unlockedCount}/${totalGallery}`;
}

// ============================================================================
// SCREEN 2: NEW GAME SETUP
// ============================================================================

function initSetupHandlers() {
  const bloodGroup = $('blood-type-group');
  if (bloodGroup) {
    bloodGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-blood]');
      if (!btn) return;
      ensureAudioUnlocked();
      playSfx('click');
      uiState.setupBlood = btn.dataset.blood;
      bloodGroup.querySelectorAll('[data-blood]').forEach((el) => {
        const active = el === btn;
        el.classList.toggle('active', active);
        el.setAttribute('aria-pressed', String(active));
      });
    });
  }

  const clubGrid = $('club-grid');
  if (clubGrid) {
    clubGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-club]');
      if (!btn) return;
      ensureAudioUnlocked();
      playSfx('click');
      uiState.setupClub = btn.dataset.club;
      clubGrid.querySelectorAll('[data-club]').forEach((el) => {
        const active = el === btn;
        el.classList.toggle('active', active);
        el.setAttribute('aria-pressed', String(active));
      });
    });
  }

  $('btn-setup-back')?.addEventListener('click', () => {
    ensureAudioUnlocked();
    playSfx('click');
    switchScreen('title');
  });

  $('setup-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    ensureAudioUnlocked();
    playSfx('sakura_chime');

    const rawName = $('input-player-name')?.value?.trim() || '林 悠真';
    uiState.state = createNewGame({
      playerName: rawName,
      bloodType: uiState.setupBlood || 'O',
      club: uiState.setupClub || 'literature',
    });
    uiState.bookedDate = null;
    uiState.dateReadyToday = null;
    uiState.hubBackdropMode = 'campus';
    uiState.lastOutcome = {
      outcome: 'success',
      logText: '四月的樱花大道满目绯红，星樱学园的三年生活正式开启！',
      deltas: {},
    };
    safeSave(uiState.state);

    if (OPENING_SCENE) {
      playSceneQueue([OPENING_SCENE], () => {
        switchScreen('hub');
      });
    } else {
      switchScreen('hub');
    }
  });
}

// ============================================================================
// SCREEN 3: WEEKLY HUB
// ============================================================================

function crossfadeBackground(prefix, slotKey, currentKey, bgKey) {
  const path = resolveBgPath(bgKey);
  if (uiState[currentKey] === path) return;
  uiState[currentKey] = path;

  const nextSlot = uiState[slotKey] === 'a' ? 'b' : 'a';
  const prevEl = $(`${prefix}-bg-${uiState[slotKey]}`);
  const nextEl = $(`${prefix}-bg-${nextSlot}`);
  if (nextEl) {
    nextEl.style.backgroundImage = `url('./${path}')`;
    nextEl.classList.add('active');
  }
  if (prevEl) {
    prevEl.classList.remove('active');
  }
  uiState[slotKey] = nextSlot;
}

function renderIncomingCallBanner(state) {
  const banner = $('hub-incoming-call-banner');
  if (!banner) return;

  const incoming = state?.incomingCall;
  if (!incoming || !incoming.heroineId) {
    banner.hidden = true;
    return;
  }

  const hId = incoming.heroineId;
  const hName = CHARACTERS?.[hId]?.name || hId;
  const spotName = getSpotById(incoming.locationId)?.name || '周末约会';

  banner.hidden = false;
  setImgWithFallback(
    $('incoming-banner-avatar'),
    `./${getSpriteUrl(hId, 'happy')}`,
    `./${getSpriteUrl(hId, 'normal')}`,
  );
  $('incoming-banner-avatar').alt = hName;
  $('incoming-banner-title').textContent = `📞 ${hName} 打来电话邀请你周末出门！`;
  $('incoming-banner-sub').textContent = `她似乎想邀你一起去「${spotName}」，快点击接听吧！`;
}

function renderHub() {
  const state = uiState.state;
  if (!state) return;

  const weekIdx = Math.max(0, Math.min(state.week || 0, TOTAL_WEEKS));
  const cal = getCalendarInfo(Math.min(weekIdx, TOTAL_WEEKS - 1));
  const kentaData = safeCallKenta(state);
  const reports = Array.isArray(kentaData.reports) ? kentaData.reports : [];
  const metReports = reports.filter((r) => r.met);
  const bombReports = metReports.filter((r) => r.bombState === 'warning' || r.bombState === 'critical');

  // Backdrop
  const targetBg = uiState.hubBackdropMode === 'bedroom' ? 'bg_bedroom' : cal.seasonBg || 'bg_campus_spring';
  crossfadeBackground('hub', 'hubBgSlot', 'currentHubBg', targetBg);
  const backdropIcon = $('hub-backdrop-icon');
  if (backdropIcon) {
    backdropIcon.textContent = uiState.hubBackdropMode === 'bedroom' ? '🏠' : '🌸';
  }
  updateParticleAtmosphere();

  // Top HUD Calendar & Progress
  const calLabel = $('hud-calendar-label');
  if (calLabel) calLabel.textContent = cal.label || '1996年 4月 第1周';

  const seasonInfo = SEASON_META[cal.season] || SEASON_META.spring;
  const seasonTag = $('hud-season-tag');
  if (seasonTag) {
    seasonTag.textContent = seasonInfo.label;
    seasonTag.className = `season-tag ${seasonInfo.cls}`;
  }

  const displayWeek = Math.min(weekIdx + 1, TOTAL_WEEKS);
  const pct =
    typeof cal.progressPct === 'number'
      ? Math.round(cal.progressPct)
      : Math.round((displayWeek / TOTAL_WEEKS) * 100);
  if ($('hud-week-counter')) $('hud-week-counter').textContent = `Week ${displayWeek} / ${TOTAL_WEEKS}`;
  if ($('hud-progress-pct')) $('hud-progress-pct').textContent = `${pct}%`;
  if ($('hud-progress-fill')) $('hud-progress-fill').style.width = `${Math.max(1, Math.min(100, pct))}%`;

  // Active Bomb Alert Badge
  const bombPill = $('hud-bomb-alert');
  const kentaDot = $('kenta-btn-badge');
  if (bombReports.length > 0) {
    const first = bombReports[0];
    if (bombPill) {
      bombPill.hidden = false;
      $('hud-bomb-text').textContent =
        bombReports.length === 1 ? `炸弹预警 · ${first.name}` : `炸弹预警 (${bombReports.length})`;
    }
    if (kentaDot) kentaDot.hidden = false;
  } else {
    if (bombPill) bombPill.hidden = true;
    if (kentaDot) kentaDot.hidden = true;
  }

  // Player Profile & Met Avatars
  if ($('hub-player-name')) $('hub-player-name').textContent = state.playerName || '林 悠真';
  if ($('hub-player-club')) $('hub-player-club').textContent = CLUB_LABELS[state.club] || state.club || '文学社';
  if ($('hub-player-blood')) $('hub-player-blood').textContent = `${state.bloodType || 'O'}型`;

  const metWrap = $('hub-met-avatars');
  if (metWrap) {
    metWrap.innerHTML = '';
    metReports.forEach((r) => {
      const hasBomb = r.bombState === 'warning' || r.bombState === 'critical';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `met-avatar-chip ${hasBomb ? 'has-bomb' : ''}`;
      btn.title = `${r.name} · ${r.moodText || ''}${hasBomb ? '（💣炸弹预警！）' : ''}`;
      btn.innerHTML = `
        <img src="./${getSpriteUrl(r.id, hasBomb ? 'sad' : 'normal')}" alt="${r.name}" />
        ${hasBomb ? '<span class="met-avatar-bomb-dot">💣</span>' : ''}
      `;
      btn.addEventListener('click', () => {
        ensureAudioUnlocked();
        openKentaModal();
      });
      metWrap.appendChild(btn);
    });
  }

  renderIncomingCallBanner(state);

  // Scheduled Date Reminder & Sunday Date CTA
  const scheduled = getScheduledDate(state);
  const reminderPill = $('hub-date-reminder');
  const dateBtn = $('btn-book-date');
  const dateIcon = $('btn-date-icon');
  const dateTitle = $('btn-date-title');
  const dateSub = $('btn-date-sub');

  if (scheduled && scheduled.heroineId) {
    const heroineName = CHARACTERS?.[scheduled.heroineId]?.name || scheduled.heroineId;
    const spotName = getSpotById(scheduled.locationId)?.name || scheduled.locationId;
    if (reminderPill) {
      reminderPill.hidden = false;
      $('hub-date-reminder-text').textContent = `已预约约会：${heroineName} · ${spotName}`;
    }
    if (dateBtn) {
      dateBtn.classList.add('date-ready');
      dateIcon.textContent = '💝';
      dateTitle.textContent = '前往约会！';
      dateSub.textContent = `${heroineName} · ${spotName}`;
    }
  } else {
    if (reminderPill) reminderPill.hidden = true;
    if (dateBtn) {
      dateBtn.classList.remove('date-ready');
      dateIcon.textContent = '💌';
      dateTitle.textContent = '预约假日约会';
      dateSub.textContent = metReports.length > 0 ? `可致电 ${metReports.length} 位女生` : '结识女生后可预约';
    }
  }

  // 8 Stats Meters
  const stats = state.stats || {};
  const statsGrid = $('hub-stats-grid');
  if (statsGrid) {
    statsGrid.innerHTML = STAT_META.map((m) => {
      const val = Math.max(0, Math.round(stats[m.key] ?? 0));
      const fillPct = Math.min(100, Math.round((val / m.max) * 100));
      return `
        <div class="stat-row">
          <span class="stat-name">${m.label}</span>
          <div class="stat-bar-track">
            <div class="stat-bar-fill" style="width:${fillPct}%; background:${m.color};"></div>
          </div>
          <span class="stat-value">${val}</span>
        </div>
      `;
    }).join('');
  }

  // Stress Gauge (danger threshold 85)
  const stress = Math.max(0, Math.min(100, Math.round(stats.stress ?? 0)));
  const stressBox = document.querySelector('.stress-box');
  if (stressBox) {
    stressBox.classList.toggle('stress-warn', stress >= 55 && stress < 85);
    stressBox.classList.toggle('stress-danger', stress >= 85);
  }
  if ($('hub-stress-val')) $('hub-stress-val').textContent = `${stress} / 100`;
  if ($('hub-stress-fill')) $('hub-stress-fill').style.width = `${stress}%`;
  if ($('hub-stress-hint')) {
    $('hub-stress-hint').textContent = stress >= 85 ? '⚠ 极易生病' : stress >= 55 ? '注意劳逸' : '状态良好';
  }

  renderOutcomeBanner();

  // Weekly Actions Grid (8 cards)
  const actions = getAvailableActions(state) || [];
  const actionsGrid = $('hub-actions-grid');
  if (actionsGrid) {
    actionsGrid.innerHTML = '';
    actions.forEach((act) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'action-card';
      card.dataset.actionId = act.id;

      const primaryLabel = act.primaryStat ? ALL_STAT_LABELS[act.primaryStat] || act.primaryStat : '休息';
      const stressVal = typeof act.stressDelta === 'number' ? act.stressDelta : 0;
      const stressChip =
        stressVal < 0
          ? `<span class="action-chip stress-down">压力 ${stressVal}</span>`
          : stressVal > 0
            ? `<span class="action-chip stress-up">压力 +${stressVal}</span>`
            : '';

      card.innerHTML = `
        <div class="action-card-top">
          <span class="action-icon">${act.icon || '✿'}</span>
          <span class="action-title">${act.label}</span>
        </div>
        <p class="action-desc">${act.desc || ''}</p>
        <div class="action-hints">
          <span class="action-chip">${act.id === 'rest' ? '恢复体力' : `${primaryLabel} ↑`}</span>
          ${stressChip}
        </div>
      `;

      card.addEventListener('click', () => handleExecuteWeeklyAction(act.id));
      actionsGrid.appendChild(card);
    });
  }
}

function renderOutcomeBanner() {
  const info = uiState.lastOutcome;
  const badge = $('hub-outcome-badge');
  const text = $('hub-outcome-text');
  const deltaWrap = $('hub-delta-pills');

  if (!info) {
    if (badge) {
      badge.textContent = '每周日程';
      badge.className = 'outcome-badge';
    }
    if (text) text.textContent = '选择本周的成长指令，或点击下方按钮在周日打电话联络感情。';
    if (deltaWrap) deltaWrap.innerHTML = '';
    return;
  }

  const meta = OUTCOME_LABELS[info.outcome] || { text: '日程完成', cls: '' };
  if (badge) {
    badge.textContent = meta.text;
    badge.className = `outcome-badge ${meta.cls}`;
  }
  if (text) text.textContent = formatText(info.logText || '充实的一周过去了。');

  if (deltaWrap) {
    deltaWrap.innerHTML = '';
    Object.entries(info.deltas || {}).forEach(([k, v]) => {
      if (!v) return;
      const pill = document.createElement('span');
      const isStress = k === 'stress';
      const isPositiveGood = isStress ? v < 0 : v > 0;
      pill.className = `delta-pill ${isPositiveGood ? 'pos' : 'neg'}`;
      const label = ALL_STAT_LABELS[k] || k;
      pill.textContent = `${v > 0 ? '+' : ''}${v} ${label}`;
      deltaWrap.appendChild(pill);
    });
  }
}

function handleExecuteWeeklyAction(actionId) {
  if (!uiState.state) return;
  ensureAudioUnlocked();
  playSfx('click');

  const res = executeWeeklyAction(uiState.state, actionId);
  if (!res) return;
  if (res.state) uiState.state = res.state;

  if (res.outcome === 'great') playSfx('sakura_chime');
  else if (res.outcome === 'success') playSfx('stat_up');
  else if (res.outcome === 'sick' || res.outcome === 'fail') playSfx('stat_down');

  uiState.hubBackdropMode = actionId === 'rest' || res.outcome === 'sick' ? 'bedroom' : 'campus';

  uiState.lastOutcome = {
    outcome: res.outcome,
    logText: res.logText,
    deltas: res.deltas || {},
  };

  if (res.scheduledDateToday) {
    uiState.dateReadyToday = res.scheduledDateToday;
    uiState.bookedDate = res.scheduledDateToday;
  }

  safeSave(uiState.state);

  const triggered = Array.isArray(res.triggeredScenes) ? res.triggeredScenes.filter(Boolean) : [];
  const introId = SPORTS_DASH_SCRIPTS?.intro?.id;
  const alreadyHasSportsIntro = Boolean(introId && triggered.some((s) => s?.id === introId));

  // Sequential V2 + V3 Post-Action Pipeline
  const stepFinishToHub = () => {
    if (res.isGraduation || (uiState.state?.week ?? 0) >= TOTAL_WEEKS) {
      triggerGraduationFlow();
      return;
    }

    if (res.scheduledDateToday) {
      uiState.hubBackdropMode = 'bedroom';
      switchScreen('hub');
      const hName = CHARACTERS?.[res.scheduledDateToday.heroineId]?.name || '她';
      showToast(`💝 今天是与 ${hName} 的约会日！点击「前往约会！」出发吧！`, 'sakura', 3400);
      return;
    }

    switchScreen('hub');

    if (uiState.state?.incomingCall?.heroineId) {
      playSfx('phone_ring');
      const callerName = CHARACTERS?.[uiState.state.incomingCall.heroineId]?.name || '她';
      showToast(`📞 ${callerName} 打来电话邀请你周末出门！`, 'sakura', 3200);
    }
  };

  const stepNickname = () => {
    const nickOffer = res.nicknameOffer || uiState.pendingNicknameOffer || uiState.state?.nicknameOffer || null;
    uiState.pendingNicknameOffer = null;
    if (nickOffer?.heroineId && !uiState.state?.history?.nicknameAsked?.[nickOffer.heroineId]) {
      switchScreen('hub');
      openNicknameModal(nickOffer, stepFinishToHub);
      return;
    }
    stepFinishToHub();
  };

  const stepWalkHome = () => {
    if (res.walkHomeOffer?.heroineId) {
      switchScreen('hub');
      openWalkHomeModal(res.walkHomeOffer, stepNickname);
      return;
    }
    stepNickname();
  };

  const stepBirthday = () => {
    if (res.birthdayOffer?.heroineId) {
      switchScreen('hub');
      openBirthdayModal(res.birthdayOffer, stepWalkHome);
      return;
    }
    stepWalkHome();
  };

  const stepMiniGame = () => {
    const mg = res.pendingMiniGame;
    if (mg?.type === 'sports_dash') {
      runSportsDashFlow(mg.year, {
        playIntro: !alreadyHasSportsIntro,
        onDone: stepBirthday,
      });
      return;
    }
    if (
      mg?.type &&
      ['pillow_fight', 'starlight_shooter', 'cultural_rhythm', 'goldfish_scoop'].includes(mg.type)
    ) {
      runV3MiniGameFlow(mg.type, {
        heroineId: mg.heroineId,
        year: mg.year,
        playIntro: true,
        onDone: stepBirthday,
      });
      return;
    }
    stepBirthday();
  };

  if (triggered.length > 0) {
    playSceneQueue(triggered, stepMiniGame);
  } else {
    stepMiniGame();
  }
}

function handleStartBookedDate() {
  if (!uiState.state) return;
  ensureAudioUnlocked();
  playSfx('heart_chime');

  const scheduledBefore = getScheduledDate(uiState.state);
  let result = null;
  try {
    result = startScheduledDate(uiState.state);
  } catch {
    result = null;
  }

  const heroineId = result?.heroineId || result?.scene?.heroineId || scheduledBefore?.heroineId || null;
  const locationId = result?.locationId || scheduledBefore?.locationId || null;
  const mainScene = normalizeSceneWithCasual(unwrapDateScene(result?.scene, heroineId, locationId), true);

  if (!result || !mainScene) {
    if (scheduledBefore && scheduledBefore.week && scheduledBefore.week > (uiState.state.week || 0)) {
      showToast(`约会已定在第 ${scheduledBefore.week + 1} 周周末，请先完成本周日程！`, 'sakura');
      return;
    }
    if (heroineId && locationId) {
      const hState = uiState.state?.heroines?.[heroineId];
      const tier = (hState?.affection || 0) >= 55 || (hState?.heartbeat || 0) >= 40 ? 'heartbeat' : 'friendly';
      const fallbackRaw = DATE_SCENES?.[heroineId]?.[locationId];
      const fallbackScene = normalizeSceneWithCasual(unwrapDateScene(fallbackRaw, heroineId, locationId, tier), true);
      if (fallbackScene) {
        uiState.bookedDate = null;
        uiState.dateReadyToday = null;
        playSceneQueue([fallbackScene], () => switchScreen('hub'));
        return;
      }
    }
    showToast('当前没有可出发的预约约会，先打电话预约一位女生吧！');
    openDateModal();
    return;
  }

  uiState.bookedDate = null;
  uiState.dateReadyToday = null;
  safeSave(uiState.state);

  if (result.bombDefused) {
    showToast('✨ 成功赴约，对方心里的阴霾彻底消散了（炸弹已拆除）！', 'sakura', 3400);
  }

  const finishDateFlow = () => {
    uiState.hubBackdropMode = 'bedroom';
    safeSave(uiState.state);
    switchScreen('hub');
  };

  const stepNicknameAfterDate = () => {
    const nickOffer = result.nicknameOffer || uiState.pendingNicknameOffer || uiState.state?.nicknameOffer || null;
    uiState.pendingNicknameOffer = null;
    if (nickOffer?.heroineId && !uiState.state?.history?.nicknameAsked?.[nickOffer.heroineId]) {
      openNicknameModal(nickOffer, finishDateFlow);
      return;
    }
    finishDateFlow();
  };

  const stepPostDateEvents = () => {
    if (result.delinquentEncounter && heroineId) {
      runDelinquentBattleFlow(heroineId, {
        playIntro: true,
        onDone: stepNicknameAfterDate,
      });
      return;
    }

    if (
      (result.starlightShooter || result.pendingMiniGame?.type === 'starlight_shooter') &&
      heroineId
    ) {
      runV3MiniGameFlow('starlight_shooter', {
        heroineId,
        playIntro: true,
        onDone: () => {
          if (result.postDateWalkAvailable) {
            openPostDateWalkModal(heroineId, mainScene.bg || 'bg_seaside_sunset', stepNicknameAfterDate);
          } else {
            stepNicknameAfterDate();
          }
        },
      });
      return;
    }

    if (result.postDateWalkAvailable && heroineId) {
      openPostDateWalkModal(heroineId, mainScene.bg || 'bg_seaside_sunset', stepNicknameAfterDate);
      return;
    }

    stepNicknameAfterDate();
  };

  const dateScenesToPlay = [mainScene];
  const v3DateCg = result.v3CgScene || result.v3Scene;
  if (v3DateCg && Array.isArray(v3DateCg.lines)) {
    dateScenesToPlay.push(v3DateCg);
  }

  playSceneQueue(dateScenesToPlay, stepPostDateEvents);
}

// ============================================================================
// V3 3-ACT GRADUATION FINALE (1999 Certificate → Sakura Tree → 2027 Epilogue → Life Card)
// ============================================================================

function clearRollerTimers() {
  (uiState.rollerTimers || []).forEach((t) => clearTimeout(t));
  uiState.rollerTimers = [];
}

function hydrateEndingV3(endingObj, fallbackEndingId = 'solo') {
  const st = uiState.state || ensureStateForQA();
  const base = endingObj ? { ...endingObj } : { ...(ENDINGS?.[fallbackEndingId] || ENDINGS?.solo || { id: fallbackEndingId }) };
  const endingId = base.id || fallbackEndingId || 'solo';

  const grad1999 = base.grad1999 || evaluateGraduation1999(st);
  const career2027 = base.career2027 || evaluateCareer2027(st, grad1999);
  const epilogue2027 = base.epilogue2027 || getEpilogue2027(st, endingId, grad1999, career2027);
  const timeCapsuleLines =
    Array.isArray(base.timeCapsuleLines) && base.timeCapsuleLines.length > 0
      ? base.timeCapsuleLines
      : buildTimeCapsuleLines(st, endingId, grad1999, career2027);

  const confessionCg =
    endingId === 'solo'
      ? 'cg_confession_tree'
      : base.cg && base.cg !== 'cg_confession_tree'
        ? base.cg
        : CONFESSION_CG_MAP?.[endingId] || `cg_${endingId}_confession`;
  const epilogueCg = epilogue2027?.cg || (endingId === 'solo' ? 'cg_epilogue_reunion' : `cg_epilogue_${endingId}`);

  const hId = endingId === 'solo' ? null : endingId;
  const history = st.history || {};
  const lifeCard = base.lifeCard || {
    playerName: st.playerName || '林 悠真',
    endingId,
    heroineId: hId,
    heroineName: hId ? CHARACTERS?.[hId]?.name || hId : null,
    nickname: hId ? getDisplayNameForHeroine(st, hId) : st.playerName || '林 悠真',
    club: st.club,
    clubLabel: CLUB_LABELS[st.club] || st.club || '文学社',
    confessionCg,
    epilogueCg,
    grad1999,
    career2027,
    bestExamRank: history.bestExamRank ?? 200,
    datesCompleted: history.datesCompleted ?? 0,
    mostVisitedSpot: history.mostVisitedSpot || null,
    bombsExploded: history.bombsExploded ?? st.bombExplosions ?? 0,
    miniGameBest: { ...(history.miniGameBest || {}) },
  };

  if (base.scene && typeof base.scene === 'object') {
    base.scene = { ...base.scene, cg: base.scene.cg || confessionCg };
  }

  return {
    ...base,
    id: endingId,
    heroineId: hId,
    cg: confessionCg,
    grad1999,
    career2027,
    epilogue2027,
    timeCapsuleLines,
    lifeCard,
  };
}

function triggerGraduationFlow() {
  if (!uiState.state) return;
  const resolved = resolveGraduation(uiState.state);
  const ending = hydrateEndingV3(resolved, resolved?.id || 'solo');
  uiState.endingData = ending;

  safeUnlockGallery(ending.id);
  if (ending.id && !ending.id.startsWith('ending_')) safeUnlockGallery(`ending_${ending.id}`);
  if (ending.cg && CG_PATHS[ending.cg]) safeUnlockGallery(ending.cg);
  if (ending.epilogue2027?.cg && CG_PATHS[ending.epilogue2027.cg]) {
    safeUnlockGallery(ending.epilogue2027.cg);
  }
  safeSave(uiState.state);

  showGraduationAct1(ending);
}

function showGraduationAct1(ending) {
  hideCinematicOverlays();
  closeModal();
  clearStageTimers();

  const fullEnding = hydrateEndingV3(ending, ending?.id || 'solo');
  uiState.gradAct1Ending = fullEnding;
  uiState.endingData = fullEnding;

  const grad = fullEnding.grad1999 || {};
  const st = uiState.state || ensureStateForQA();
  const stats = st.stats || {};

  if ($('grad1999-icon')) $('grad1999-icon').textContent = grad.icon || '🎓';
  if ($('grad1999-tier-badge')) $('grad1999-tier-badge').textContent = grad.badge || grad.tier || 'A';
  if ($('grad1999-title')) $('grad1999-title').textContent = grad.title || '普通大学';
  if ($('grad1999-summary')) $('grad1999-summary').textContent = formatText(grad.summary || '三年的星樱生活圆满落幕，崭新的人生大门向你敞开。');
  if ($('grad1999-quote')) $('grad1999-quote').textContent = `「${formatText(grad.quote || '毕业快乐，前路明亮。')}」`;

  const strip = $('grad1999-stats-strip');
  if (strip) {
    const academic = Math.round((stats.arts || 0) + (stats.science || 0) + (stats.culture || 0) + (stats.misc || 0));
    const pills = [
      `学业总评 ${academic}`,
      `社团 ${Math.round(stats.club || 0)}`,
      `容姿 ${Math.round(stats.charm || 0)}`,
      `运动 ${Math.round(stats.sports || 0)}`,
    ];
    strip.innerHTML = pills.map((p) => `<span class="grad-cert-stat-pill">${p}</span>`).join('');
  }

  ensureAudioUnlocked();
  playSfx('sakura_chime');
  playBgm('spring');

  const overlay = $('grad-act1-overlay');
  if (overlay) overlay.hidden = false;
}

function startGraduationAct2(ending) {
  hideCinematicOverlays();
  const fullEnding = hydrateEndingV3(ending, ending?.id || 'solo');
  uiState.endingData = fullEnding;

  const scene = fullEnding.scene;
  if (scene && Array.isArray(scene.lines) && scene.lines.length > 0) {
    const act2Scene = {
      ...scene,
      cg: scene.cg || fullEnding.cg,
      bgm: scene.bgm || 'confession',
      meta: { ...(scene.meta || {}), heroineId: fullEnding.heroineId },
    };
    playSceneQueue([act2Scene], () => {
      startGraduationAct3(fullEnding);
    });
  } else {
    startGraduationAct3(fullEnding);
  }
}

function startGraduationAct3(ending) {
  hideCinematicOverlays();
  closeModal();
  clearStageTimers();

  const fullEnding = hydrateEndingV3(ending, ending?.id || 'solo');
  uiState.rollerEnding = fullEnding;
  uiState.endingData = fullEnding;

  const overlay = $('year-roller-overlay');
  const yearEl = $('roller-year-display');
  const subEl = $('roller-subtitle');
  const stepEls = Array.from(document.querySelectorAll('#roller-steps .roller-step'));

  ensureAudioUnlocked();
  playSfx('sakura_chime');
  playBgm(fullEnding.epilogue2027?.bgm || (fullEnding.heroineId ? 'epilogue_2027' : 'reunion_warm'));

  const milestones = [
    { year: '1999.03', sub: '樱花树下的誓言，定格在了十八岁的春天……' },
    { year: '2008', sub: '走过大学与初入社会的灯火，各自奔赴远方……' },
    { year: '2016', sub: '时代浪潮奔涌向前，心底那枚星樱徽章从未褪色……' },
    { year: '2027.03', sub: '三十年后的春天——我们如约回到了星樱树下。' },
  ];

  stepEls.forEach((el) => {
    el.classList.remove('lit', 'current');
  });
  if (overlay) overlay.hidden = false;

  const applyStep = (idx) => {
    const m = milestones[idx];
    if (!m) return;
    if (yearEl) {
      yearEl.textContent = m.year;
      yearEl.classList.remove('pulse');
      void yearEl.offsetWidth;
      yearEl.classList.add('pulse');
    }
    if (subEl) subEl.textContent = m.sub;
    stepEls.forEach((el, i) => {
      el.classList.toggle('lit', i <= idx);
      el.classList.toggle('current', i === idx);
    });
  };

  applyStep(0);
  milestones.slice(1).forEach((_, i) => {
    const t = setTimeout(() => applyStep(i + 1), (i + 1) * 700);
    uiState.rollerTimers.push(t);
  });
}

function playAct3EpilogueScenes(ending) {
  hideCinematicOverlays();
  const fullEnding = hydrateEndingV3(ending, ending?.id || 'solo');
  uiState.endingData = fullEnding;

  const ep = fullEnding.epilogue2027 || {};
  const epBgm = ep.bgm || (fullEnding.heroineId ? 'epilogue_2027' : 'reunion_warm');
  const scenes = [];

  if (Array.isArray(fullEnding.timeCapsuleLines) && fullEnding.timeCapsuleLines.length > 0) {
    scenes.push({
      id: `time_capsule_${fullEnding.id}`,
      title: '1999 → 2027 · 开启星樱时间胶囊',
      bg: 'bg_title_tree',
      bgm: epBgm,
      meta: { heroineId: fullEnding.heroineId },
      lines: fullEnding.timeCapsuleLines,
    });
  }

  if (Array.isArray(ep.lines) && ep.lines.length > 0) {
    scenes.push({
      id: `epilogue_2027_${fullEnding.id}`,
      title: `${ep.yearLabel || '2027 · 三十年后'} · ${ep.title || '再会'}`,
      bg: 'bg_title_tree',
      cg: ep.cg || (fullEnding.heroineId ? `cg_epilogue_${fullEnding.heroineId}` : 'cg_epilogue_reunion'),
      bgm: epBgm,
      meta: { heroineId: fullEnding.heroineId },
      lines: ep.lines,
    });
  }

  if (scenes.length > 0) {
    playSceneQueue(scenes, () => showEndingScreen(fullEnding));
  } else {
    showEndingScreen(fullEnding);
  }
}

// ============================================================================
// V2 + V3 PLAYABLE MINI-GAME OVERLAY FLOWS & STANDALONE ARCADE MODE
// ============================================================================

function openMiniGameOverlay({ arcade = false } = {}) {
  closeModal();
  clearStageTimers();
  const overlay = $('minigame-overlay');
  const mount = $('minigame-mount');
  const exitBtn = $('btn-arcade-exit');
  if (mount) mount.innerHTML = '';
  if (exitBtn) exitBtn.hidden = !arcade;
  if (overlay) overlay.hidden = false;
  uiState.minigameActive = true;
  uiState.arcadeMode = arcade;
  uiState.activeMiniGameClose = null;
  updateParticleAtmosphere();
  return mount;
}

function closeMiniGameOverlay() {
  try {
    if (typeof uiState.activeMiniGameClose === 'function') {
      const fn = uiState.activeMiniGameClose;
      uiState.activeMiniGameClose = null;
      fn();
    }
  } catch {
    // ignore
  }
  const overlay = $('minigame-overlay');
  const mount = $('minigame-mount');
  const exitBtn = $('btn-arcade-exit');
  if (mount) mount.innerHTML = '';
  if (exitBtn) exitBtn.hidden = true;
  if (overlay) overlay.hidden = true;
  uiState.minigameActive = false;
  uiState.arcadeMode = false;
  updateParticleAtmosphere();
}

function getMiniGameLauncher(type) {
  const map = {
    delinquent_battle: minigames.launchDelinquentBattle,
    sports_dash: minigames.launchSportsDash,
    pillow_fight: minigames.launchPillowFight,
    starlight_shooter: minigames.launchStarlightShooter,
    cultural_rhythm: minigames.launchCulturalRhythm,
    goldfish_scoop: minigames.launchGoldfishScoop,
  };
  return typeof map[type] === 'function' ? map[type] : null;
}

function mountMiniGameFallback(mount, type, onComplete) {
  const meta = getMinigameCatalog().find((g) => g.id === type) || {
    icon: '🕹️',
    name: type,
    desc: '经典星樱小游戏模块加载就绪后将自动启用。',
  };
  mount.innerHTML = `
    <div class="minigame-fallback-card">
      <div style="font-size:2.6rem;">${meta.icon || '🕹️'}</div>
      <h3>${meta.name}</h3>
      <p>${meta.desc || ''}</p>
      <div class="minigame-fallback-actions">
        <button type="button" class="btn btn-primary" data-fallback-rank="1">🏆 完美通关 (120分)</button>
        <button type="button" class="btn btn-secondary" data-fallback-rank="2">✨ 顺利完成 (80分)</button>
        <button type="button" class="btn btn-ghost" data-fallback-rank="3">🌸 轻松体验 (50分)</button>
      </div>
    </div>
  `;
  mount.querySelectorAll('[data-fallback-rank]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rank = Number(btn.dataset.fallbackRank) || 1;
      const score = rank === 1 ? 120 : rank === 2 ? 80 : 50;
      onComplete(
        type === 'delinquent_battle'
          ? { won: rank <= 2, hpRemaining: score, turns: 3 }
          : { rank, score, hits: 10, caughtCount: 0, bellsCollected: 6, maxCombo: 18, accuracy: 92, fishCaught: 8, goldenKoi: rank === 1 ? 1 : 0 },
      );
    });
  });
}

function runDelinquentBattleFlow(heroineId, { playIntro = true, onDone } = {}) {
  const hId = heroineId || 'shion';
  const heroine = CHARACTERS?.[hId] || { id: hId, name: hId, themeColor: getCharColor(hId) };
  const finish = typeof onDone === 'function' ? onDone : () => switchScreen('hub');

  const launchBattleNow = () => {
    const mount = openMiniGameOverlay({ arcade: false });
    if (!mount) {
      finish();
      return;
    }

    ensureAudioUnlocked();
    playBgm('battle');

    const st = uiState.state || ensureStateForQA();
    const spriteUrl = `./${getSpriteUrl(hId, 'normal', 'casual')}`;
    const launcher = getMiniGameLauncher('delinquent_battle');

    const handleComplete = (battleResult = { won: true, hpRemaining: 60, turns: 3 }) => {
      closeMiniGameOverlay();
      saveArcadeBestScore('delinquent_battle', extractMiniGameScore('delinquent_battle', battleResult));
      let res = null;
      try {
        res = resolveDelinquentBattle(uiState.state || st, hId, battleResult);
      } catch {
        res = null;
      }
      safeSave(uiState.state);

      if (battleResult.won) playSfx('victory');
      else playSfx('stat_down');

      let aftermathScene = null;
      if (res?.scene && Array.isArray(res.scene.lines)) {
        aftermathScene = res.scene;
      } else if (res && Array.isArray(res.lines)) {
        aftermathScene = res;
      } else {
        const fallbackScript = battleResult.won
          ? DELINQUENT_BATTLE_SCRIPTS?.win
          : DELINQUENT_BATTLE_SCRIPTS?.loseInfirmary;
        aftermathScene = typeof fallbackScript === 'function' ? fallbackScript(hId) : fallbackScript;
      }

      if (aftermathScene && Array.isArray(aftermathScene.lines)) {
        const normalized = battleResult.won
          ? normalizeSceneWithCasual(aftermathScene, true)
          : aftermathScene;
        playSceneQueue([normalized], finish);
      } else {
        showToast(
          battleResult.won
            ? `✨ 成功击退街头混混！${heroine.name} 满眼都是敬佩！`
            : `🏥 在医务室休养时，${heroine.name} 温柔地照顾了你……`,
          'sakura',
          3200,
        );
        finish();
      }
    };

    try {
      if (launcher) {
        uiState.activeMiniGameClose = launcher({
          container: mount,
          playerName: st.playerName || '林 悠真',
          stats: st.stats || {},
          heroine,
          spriteUrl,
          audio,
          onComplete: handleComplete,
        });
      } else {
        mountMiniGameFallback(mount, 'delinquent_battle', handleComplete);
      }
    } catch {
      closeMiniGameOverlay();
      finish();
    }
  };

  if (playIntro) {
    const rawIntro = DELINQUENT_BATTLE_SCRIPTS?.intro;
    const introScene = typeof rawIntro === 'function' ? rawIntro(hId) : rawIntro;
    if (introScene && Array.isArray(introScene.lines)) {
      playSceneQueue([normalizeSceneWithCasual(introScene, true)], launchBattleNow);
      return;
    }
  }

  launchBattleNow();
}

function runSportsDashFlow(year = null, { playIntro = true, onDone } = {}) {
  const st = uiState.state || ensureStateForQA();
  const resolvedYear = year || getCalendarInfo(st.week || 0)?.year || 1;
  const finish = typeof onDone === 'function' ? onDone : () => switchScreen('hub');

  const launchDashNow = () => {
    const mount = openMiniGameOverlay({ arcade: false });
    if (!mount) {
      finish();
      return;
    }

    ensureAudioUnlocked();
    playBgm('festival');

    const launcher = getMiniGameLauncher('sports_dash');
    const handleComplete = (dashResult = { rank: 1, score: 100, finishTime: 11.2 }) => {
      closeMiniGameOverlay();
      saveArcadeBestScore('sports_dash', extractMiniGameScore('sports_dash', dashResult));
      let res = null;
      try {
        res = resolveSportsDash(uiState.state || st, dashResult);
      } catch {
        res = null;
      }
      safeSave(uiState.state);

      const rank = dashResult?.rank || 2;
      if (rank === 1) playSfx('victory');
      else if (rank === 2) playSfx('sakura_chime');
      else playSfx('stat_up');

      let celebrationScene = null;
      if (res?.scene && Array.isArray(res.scene.lines)) {
        celebrationScene = res.scene;
      } else if (res && Array.isArray(res.lines)) {
        celebrationScene = res;
      } else {
        celebrationScene = SPORTS_DASH_SCRIPTS?.[`rank${rank}`] || SPORTS_DASH_SCRIPTS?.rank2;
      }

      if (celebrationScene && Array.isArray(celebrationScene.lines)) {
        playSceneQueue([celebrationScene], finish);
      } else {
        showToast(`🏃 体育祭短跑获得第 ${rank} 名！全场掌声雷动！`, 'sakura', 3200);
        finish();
      }
    };

    try {
      if (launcher) {
        uiState.activeMiniGameClose = launcher({
          container: mount,
          playerName: st.playerName || '林 悠真',
          stats: st.stats || {},
          year: resolvedYear,
          audio,
          onComplete: handleComplete,
        });
      } else {
        mountMiniGameFallback(mount, 'sports_dash', handleComplete);
      }
    } catch {
      closeMiniGameOverlay();
      finish();
    }
  };

  if (playIntro && SPORTS_DASH_SCRIPTS?.intro && Array.isArray(SPORTS_DASH_SCRIPTS.intro.lines)) {
    playSceneQueue([SPORTS_DASH_SCRIPTS.intro], launchDashNow);
    return;
  }

  launchDashNow();
}

function runV3MiniGameFlow(type, { heroineId = 'shion', year = null, playIntro = true, onDone } = {}) {
  if (type === 'delinquent_battle') {
    runDelinquentBattleFlow(heroineId, { playIntro, onDone });
    return;
  }
  if (type === 'sports_dash') {
    runSportsDashFlow(year, { playIntro, onDone });
    return;
  }

  const st = uiState.state || ensureStateForQA();
  const hId = heroineId || 'shion';
  const heroine = CHARACTERS?.[hId] || { id: hId, name: hId, themeColor: getCharColor(hId) };
  const resolvedYear = year || getCalendarInfo(st.week || 0)?.year || 1;
  const finish = typeof onDone === 'function' ? onDone : () => switchScreen('hub');

  const launchNow = () => {
    const mount = openMiniGameOverlay({ arcade: false });
    if (!mount) {
      finish();
      return;
    }

    ensureAudioUnlocked();
    playBgm(type === 'starlight_shooter' ? 'battle' : 'festival');

    const spriteUrl = `./${getSpriteUrl(hId, 'happy')}`;
    const launcher = getMiniGameLauncher(type);

    const handleComplete = (mgResult = { rank: 1, score: 100 }) => {
      closeMiniGameOverlay();
      saveArcadeBestScore(type, extractMiniGameScore(type, mgResult));

      let res = null;
      try {
        res = resolveV3MiniGame(uiState.state || st, type, { ...mgResult, heroineId: hId });
      } catch {
        res = null;
      }
      safeSave(uiState.state);

      const rank = res?.rank || mgResult?.rank || 2;
      if (rank === 1) playSfx('victory');
      else if (rank === 2) playSfx('sakura_chime');
      else playSfx('stat_up');

      const meta = getMinigameCatalog().find((g) => g.id === type);
      const lines = Array.isArray(res?.lines) ? res.lines : [];

      if (lines.length > 0) {
        const cal = getCalendarInfo(st.week || 0);
        const resultScene = {
          id: `v3_mg_res_${type}_${Date.now()}`,
          title: `${meta?.icon || '🕹️'} ${meta?.name || type} · 第${rank}名`,
          bg: cal?.seasonBg || 'bg_campus_spring',
          bgm: 'festival',
          meta: { heroineId: hId },
          lines,
        };
        playSceneQueue([resultScene], finish);
        if (res?.deltas) setTimeout(() => showStageDeltaToast(res.deltas), 220);
      } else {
        showToast(`${meta?.icon || '🕹️'} ${meta?.name || type} 获得第 ${rank} 名！`, 'sakura', 3200);
        finish();
      }
    };

    try {
      if (launcher) {
        uiState.activeMiniGameClose = launcher({
          container: mount,
          playerName: st.playerName || '林 悠真',
          stats: st.stats || {},
          heroine,
          spriteUrl,
          year: resolvedYear,
          audio,
          onComplete: handleComplete,
        });
      } else {
        mountMiniGameFallback(mount, type, handleComplete);
      }
    } catch {
      closeMiniGameOverlay();
      finish();
    }
  };

  if (playIntro) {
    const rawIntro = MINIGAME_SCRIPTS_V3?.[type]?.intro;
    const introScene = typeof rawIntro === 'function' ? rawIntro(hId) : rawIntro;
    if (introScene && Array.isArray(introScene.lines) && introScene.lines.length > 0) {
      playSceneQueue([introScene], launchNow);
      return;
    }
  }

  launchNow();
}

function launchArcadeMiniGame(type) {
  ensureAudioUnlocked();
  playSfx('click');

  const st = uiState.state;
  const stats = st?.stats || {
    arts: 85,
    science: 85,
    culture: 85,
    sports: 85,
    misc: 85,
    charm: 85,
    guts: 85,
    stress: 10,
    club: 65,
  };
  const playerName = st?.playerName || '林 悠真';

  // Pick highest met heroine or Shion for cheering sprite
  let hId = 'shion';
  if (st?.heroines) {
    let bestAff = -1;
    getVisibleHeroineIds().forEach((id) => {
      const rec = st.heroines[id];
      if (rec?.met && (rec.affection || 0) > bestAff) {
        bestAff = rec.affection || 0;
        hId = id;
      }
    });
  }
  const heroine = CHARACTERS?.[hId] || { id: hId, name: '白川 诗音', themeColor: getCharColor(hId) };
  const spriteUrl = `./${getSpriteUrl(hId, 'happy')}`;
  const mount = openMiniGameOverlay({ arcade: true });
  if (!mount) return;

  playBgm(type === 'delinquent_battle' || type === 'starlight_shooter' ? 'battle' : 'festival');

  const launcher = getMiniGameLauncher(type);
  const meta = getMinigameCatalog().find((g) => g.id === type);

  const handleArcadeFinish = (result = {}) => {
    closeMiniGameOverlay();
    const score = extractMiniGameScore(type, result);
    const isNewRecord = saveArcadeBestScore(type, score);
    if (st) safeSave(st);
    playSfx(isNewRecord ? 'victory' : 'sakura_chime');
    showToast(
      isNewRecord
        ? `🏆 新纪录！${meta?.name || type} 得分 ${Math.round(score)}！`
        : `🕹️ ${meta?.name || type} 挑战完成，得分 ${Math.round(score)}`,
      'sakura',
      3000,
    );
    syncAudioForScreen();
    openGalleryModal('arcade');
  };

  try {
    if (launcher) {
      uiState.activeMiniGameClose = launcher({
        container: mount,
        playerName,
        stats,
        heroine,
        spriteUrl,
        year: 2,
        audio,
        onComplete: handleArcadeFinish,
      });
    } else {
      mountMiniGameFallback(mount, type, handleArcadeFinish);
    }
  } catch {
    closeMiniGameOverlay();
    syncAudioForScreen();
    openGalleryModal('arcade');
  }
}

// ============================================================================
// SCREEN 4: VISUAL NOVEL STAGE
// ============================================================================

function clearStageTimers() {
  if (uiState.typingTimer) {
    clearTimeout(uiState.typingTimer);
    uiState.typingTimer = null;
  }
  if (uiState.fastTimer) {
    clearTimeout(uiState.fastTimer);
    uiState.fastTimer = null;
  }
  uiState.isTyping = false;
}

function updateStageOutfitPill(outfit) {
  const pill = $('stage-outfit-pill');
  if (!pill) return;
  pill.hidden = outfit !== 'casual';
}

function playSceneQueue(scenes, onComplete) {
  const valid = (scenes || []).filter((s) => s && Array.isArray(s.lines));
  if (valid.length === 0) {
    if (typeof onComplete === 'function') onComplete();
    return;
  }
  uiState.sceneQueue = valid.slice();
  uiState.onQueueComplete = onComplete || null;
  uiState.fastForward = false;
  updateFastButton();
  switchScreen('stage');
  startNextSceneInQueue();
}

function startNextSceneInQueue() {
  if (uiState.sceneQueue.length === 0) {
    const done = uiState.onQueueComplete;
    uiState.activeScene = null;
    uiState.onQueueComplete = null;
    updateStageOutfitPill('school');
    if (typeof done === 'function') done();
    else if (uiState.state) switchScreen('hub');
    else switchScreen('title');
    return;
  }

  const scene = uiState.sceneQueue.shift();
  uiState.activeScene = scene;
  uiState.activeLines = scene.lines.slice();
  uiState.lineIndex = 0;
  uiState.choiceResolved = false;
  uiState.currentCharId = null;
  uiState.currentExpr = null;
  uiState.currentOutfit = scene.meta?.outfit || scene.outfit || 'school';

  if (scene.cgUnlock) {
    safeUnlockGallery(scene.cgUnlock);
  }

  const sceneHeroineId =
    scene.meta?.heroineId ||
    scene.meta?.v3HeroineId ||
    scene.meta?.meetHeroineId ||
    scene.meta?.signatureHeroineId ||
    null;

  const ribbon = $('stage-title-ribbon');
  if (ribbon) ribbon.textContent = formatText(scene.title || '星樱学园 · 回忆片段', sceneHeroineId);
  updateStageOutfitPill(uiState.currentOutfit);

  if (scene.bg) {
    crossfadeBackground('stage', 'stageBgSlot', 'currentStageBg', scene.bg);
  }

  if (scene.bgm) {
    playBgm(scene.bgm);
  } else if (sceneHeroineId && getAllHeroineIds().includes(sceneHeroineId)) {
    playBgm(`theme_${sceneHeroineId}`);
  }

  applyStageCg(scene.cg || null);
  hideStageChoices();
  hideStageSprite();
  preloadSceneSprites(scene);
  updateParticleAtmosphere();

  renderCurrentBeat();
}

function applyStageCg(cgKey) {
  const cgLayer = $('stage-cg-layer');
  const cgImg = $('stage-cg-img');
  if (!cgLayer || !cgImg) return;

  if (cgKey) {
    const path = resolveCgPath(cgKey);
    if (path) {
      setImgWithFallback(cgImg, `./${path}`, '');
      cgLayer.hidden = false;
      hideStageSprite();
      if (CG_PATHS[cgKey]) safeUnlockGallery(cgKey);
      return;
    }
  }
  cgLayer.hidden = true;
  clearImgSafe(cgImg);
}

function hideStageSprite() {
  const img = $('stage-sprite-img');
  if (!img) return;
  img.hidden = true;
  img.className = 'stage-sprite-img';
  clearImgSafe(img);
  uiState.currentCharId = null;
  uiState.currentExpr = null;
}

function updateStageSprite(charId, expr = 'normal', cgActive = false, outfit = 'school') {
  const img = $('stage-sprite-img');
  if (!img) return;

  if (cgActive || !charId) {
    if (cgActive || charId === null) hideStageSprite();
    return;
  }

  const normalizedExpr =
    charId === 'kenta'
      ? 'normal'
      : expr === 'casual'
        ? 'casual'
        : VALID_EXPRS.has(expr)
          ? expr
          : 'normal';

  const effectiveOutfit = outfit === 'casual' || normalizedExpr === 'casual' ? 'casual' : 'school';
  const nextSrc = `./${getSpriteUrl(charId, normalizedExpr, effectiveOutfit)}`;
  const fallbackSrc = `./${getSpriteUrl(charId, 'normal', effectiveOutfit)}`;

  const isNewChar = uiState.currentCharId !== charId;
  const isNewExpr = uiState.currentExpr !== normalizedExpr || uiState.currentOutfit !== effectiveOutfit;

  img.hidden = false;
  if (img.getAttribute('src') !== nextSrc) {
    setImgWithFallback(img, nextSrc, fallbackSrc);
  }

  if (isNewChar || isNewExpr) {
    img.className = 'stage-sprite-img';
    void img.offsetWidth;
    if (isNewChar) img.classList.add('sprite-enter');
    if (normalizedExpr === 'happy') img.classList.add('expr-happy');
    else if (normalizedExpr === 'blush') img.classList.add('expr-blush');
    else if (normalizedExpr === 'sad') img.classList.add('expr-sad');
  }

  uiState.currentCharId = charId;
  uiState.currentExpr = normalizedExpr;
  uiState.currentOutfit = effectiveOutfit;
}

function renderCurrentBeat() {
  clearStageTimers();

  if (uiState.lineIndex >= uiState.activeLines.length) {
    if (uiState.activeScene?.choice && !uiState.choiceResolved) {
      showStageChoices(uiState.activeScene.choice);
      return;
    }
    startNextSceneInQueue();
    return;
  }

  const beat = uiState.activeLines[uiState.lineIndex];
  if (!beat) {
    uiState.lineIndex += 1;
    renderCurrentBeat();
    return;
  }

  if (beat.bg) {
    crossfadeBackground('stage', 'stageBgSlot', 'currentStageBg', beat.bg);
  }
  if (beat.cg !== undefined) {
    applyStageCg(beat.cg);
  }
  if (beat.bgm) {
    playBgm(beat.bgm);
  }
  if (beat.sfx) {
    playSfx(beat.sfx);
  }

  const effectiveOutfit =
    beat.outfit ||
    (beat.expr === 'casual' ? 'casual' : null) ||
    uiState.activeScene?.meta?.outfit ||
    uiState.activeScene?.outfit ||
    'school';
  updateStageOutfitPill(effectiveOutfit);

  const cgActive = !$('stage-cg-layer')?.hidden;

  if (cgActive) {
    hideStageSprite();
  } else if (beat.charId !== undefined) {
    updateStageSprite(beat.charId, beat.expr || 'normal', false, effectiveOutfit);
  } else if (uiState.currentCharId && (beat.expr !== undefined || beat.outfit !== undefined)) {
    updateStageSprite(uiState.currentCharId, beat.expr || uiState.currentExpr || 'normal', false, effectiveOutfit);
  }

  updateParticleAtmosphere();

  const beatHeroineId =
    (beat.charId && beat.charId !== 'kenta' ? beat.charId : null) ||
    inferCurrentHeroineId();

  const speakerText = formatText(beat.speaker || '', beatHeroineId);
  const speakerEl = $('stage-speaker');
  if (speakerEl) {
    if (!speakerText || speakerText === '旁白') {
      speakerEl.hidden = true;
    } else {
      speakerEl.hidden = false;
      speakerEl.textContent = speakerText;
      speakerEl.style.background = beat.charId ? getCharColor(beat.charId) : '#4d5778';
    }
  }

  const fullText = formatText(beat.text || '', beatHeroineId);
  uiState.backlog.push({
    speaker: speakerText || '旁白',
    color: beat.charId ? getCharColor(beat.charId) : '#5a607a',
    text: fullText,
  });
  if (uiState.backlog.length > 80) uiState.backlog.shift();

  // Contextual physical/event SFX (collision bump, book drop, footsteps, school chime, etc.)
  if (!beat.sfx && !uiState.fastForward) {
    const autoCue = detectContextualSfx(beat, fullText);
    if (autoCue) {
      playSfx(autoCue.sfx);
      if (autoCue.bumpStage) triggerStageBump();
    }
  } else if (beat.sfx === 'bump') {
    triggerStageBump();
  }

  // Warm per-character Chinese Qwen3-TTS playback (including male protagonist!)
  const playerNameNow = uiState.state?.playerName || '林 悠真';
  const isPlayerBeat =
    !beat.charId && (beat.speaker === '{player}' || (speakerText && speakerText === playerNameNow));
  const voiceCharId =
    beat.charId ||
    (beat.speaker === '电话里的声音' || beat.speaker === '考拉发夹的女生' || beat.speaker === '雾岛 晴香'
      ? 'haruka'
      : isPlayerBeat
        ? 'player'
        : null);
  const replayBtn = $('btn-stage-replay-voice');
  if (voiceCharId && !uiState.fastForward) {
    try {
      audio.playVoice?.({
        charId: voiceCharId,
        speaker: beat.speaker || '',
        expr: voiceCharId === 'player' ? 'normal' : (beat.expr || uiState.currentExpr || 'normal'),
        text: beat.text || fullText,
        playerName: playerNameNow,
        nickname: beatHeroineId ? getDisplayNameForHeroine(uiState.state, beatHeroineId) : '',
      });
    } catch { /* ignore */ }
    if (replayBtn) replayBtn.hidden = false;
  } else {
    try { audio.stopVoice?.(); } catch { /* ignore */ }
    if (replayBtn) replayBtn.hidden = !voiceCharId;
  }

  startTypewriter(fullText);
}

function startTypewriter(fullText) {
  const textEl = $('stage-text');
  const indicator = $('stage-next-indicator');
  if (!textEl) return;

  uiState.typingFullText = fullText;
  uiState.typingPos = 0;
  uiState.isTyping = true;
  textEl.textContent = '';
  if (indicator) indicator.classList.remove('visible');

  const delay = uiState.fastForward ? 4 : 22;

  const step = () => {
    if (!uiState.isTyping) return;
    const chunk = uiState.fastForward ? 3 : 1;
    uiState.typingPos = Math.min(fullText.length, uiState.typingPos + chunk);
    textEl.textContent = fullText.slice(0, uiState.typingPos);

    if (uiState.typingPos >= fullText.length) {
      finishTyping();
      return;
    }
    uiState.typingTimer = setTimeout(step, delay);
  };

  step();
}

function finishTyping() {
  clearStageTimers();
  const textEl = $('stage-text');
  const indicator = $('stage-next-indicator');
  if (textEl) textEl.textContent = uiState.typingFullText;
  if (indicator) indicator.classList.add('visible');

  if (uiState.fastForward) {
    uiState.fastTimer = setTimeout(() => {
      advanceStage();
    }, 340);
  }
}

function advanceStage() {
  if (uiState.screen !== 'stage' || uiState.activeModal || uiState.minigameActive) return;
  if (!$('stage-choices')?.hidden) return;

  ensureAudioUnlocked();

  if (uiState.isTyping) {
    finishTyping();
    return;
  }

  playSfx('page');
  uiState.lineIndex += 1;
  renderCurrentBeat();
}

function showStageChoices(choice) {
  uiState.fastForward = false;
  updateFastButton();
  clearStageTimers();

  const wrap = $('stage-choices');
  const promptEl = $('stage-choice-prompt');
  const listEl = $('stage-choice-list');
  if (!wrap || !listEl) return;

  const hId = inferCurrentHeroineId();
  if (promptEl) {
    const pText = formatText(choice.prompt || '你要怎么回应？', hId);
    promptEl.textContent = pText;
    promptEl.hidden = !pText;
  }

  listEl.innerHTML = '';
  (choice.options || []).forEach((opt, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choice-btn';
    btn.dataset.optionId = opt.id;
    btn.innerHTML = `
      <span class="choice-index">${idx + 1}</span>
      <span>${formatText(opt.label, hId)}</span>
    `;
    btn.addEventListener('click', () => handleSelectChoice(opt));
    listEl.appendChild(btn);
  });

  wrap.hidden = false;
}

function hideStageChoices() {
  const wrap = $('stage-choices');
  if (wrap) wrap.hidden = true;
}

function handleSelectChoice(option) {
  if (!uiState.activeScene) return;
  ensureAudioUnlocked();
  hideStageChoices();
  uiState.choiceResolved = true;

  let res = null;
  if (uiState.state) {
    try {
      res = resolveSceneChoice(uiState.state, uiState.activeScene, option.id);
      safeSave(uiState.state);
    } catch {
      res = null;
    }
  }

  if (res?.nicknameOffer?.heroineId) {
    uiState.pendingNicknameOffer = res.nicknameOffer;
  }

  const deltas = res?.deltas || {
    affection: option.affectionDelta || 0,
    heartbeat: option.heartbeatDelta || 0,
    stress: option.stressDelta || 0,
    ...(option.statDelta || {}),
  };

  showStageDeltaToast(deltas);

  if ((deltas.affection || 0) > 0 || (deltas.heartbeat || 0) > 0) {
    playSfx('heart_chime');
  } else if ((deltas.affection || 0) < 0) {
    playSfx('stat_down');
  } else {
    playSfx('click');
  }

  const replyLines = res?.replyLines || option.replyLines || [];
  if (replyLines.length > 0) {
    uiState.activeLines = replyLines.slice();
    uiState.lineIndex = 0;
    renderCurrentBeat();
  } else {
    startNextSceneInQueue();
  }
}

function showStageDeltaToast(deltas) {
  const toast = $('stage-delta-toast');
  if (!toast || !deltas) return;

  const flat = {};
  const coreKeys = ['affection', 'heartbeat', 'stress'];
  coreKeys.forEach((k) => {
    const val =
      typeof deltas[k] === 'number'
        ? deltas[k]
        : typeof deltas[`${k}Delta`] === 'number'
          ? deltas[`${k}Delta`]
          : 0;
    if (val) flat[k] = val;
  });
  if (deltas.statDelta && typeof deltas.statDelta === 'object') {
    Object.entries(deltas.statDelta).forEach(([k, v]) => {
      if (typeof v === 'number' && v !== 0) flat[k] = v;
    });
  }
  Object.entries(deltas).forEach(([k, v]) => {
    if (typeof v !== 'number' || v === 0) return;
    if (k.endsWith('Delta') || coreKeys.includes(k)) return;
    flat[k] = v;
  });

  const parts = [];
  Object.entries(flat).forEach(([k, v]) => {
    const label = ALL_STAT_LABELS[k] || k;
    const icon = k === 'affection' ? '♥ ' : k === 'heartbeat' ? '💓 ' : '';
    parts.push(`${icon}${label} ${v > 0 ? '+' : ''}${v}`);
  });

  if (parts.length === 0) return;
  toast.textContent = parts.join('  ·  ');
  toast.hidden = false;
  clearTimeout(toast._hideTimer);
  toast._hideTimer = setTimeout(() => {
    toast.hidden = true;
  }, 2400);
}

function updateFastButton() {
  const btn = $('btn-stage-fast');
  if (!btn) return;
  btn.classList.toggle('active', uiState.fastForward);
  btn.setAttribute('aria-pressed', String(uiState.fastForward));
}

// ============================================================================
// SCREEN 5: COLLECTIBLE 1999 → 2027 LIFE CARD SCREEN
// ============================================================================

function showEndingScreen(ending) {
  hideCinematicOverlays();
  const endObj = hydrateEndingV3(
    ending ||
      ENDINGS?.solo || {
        id: 'solo',
        title: '微风中的毕业礼',
        subtitle: '新的旅程即将启程',
        heroineId: null,
        cg: 'cg_confession_tree',
        epilogue: '三年的校园时光如樱花般掠过，这段青春记忆将永远珍藏在心底。',
      },
    ending?.id || 'solo',
  );

  uiState.endingData = endObj;
  safeUnlockGallery(endObj.id);
  if (endObj.id && !endObj.id.startsWith('ending_')) safeUnlockGallery(`ending_${endObj.id}`);
  if (endObj.cg && CG_PATHS[endObj.cg]) safeUnlockGallery(endObj.cg);
  if (endObj.epilogue2027?.cg && CG_PATHS[endObj.epilogue2027.cg]) {
    safeUnlockGallery(endObj.epilogue2027.cg);
  }

  switchScreen('ending');
  playBgm('ending_credits');

  const bgPath =
    resolveCgPath(endObj.epilogue2027?.cg) ||
    resolveCgPath(endObj.cg) ||
    resolveBgPath(endObj.cg || 'cg_confession_tree');
  if ($('ending-bg')) $('ending-bg').style.backgroundImage = `url('./${bgPath}')`;

  const isHaruka = endObj.id === 'haruka' || endObj.heroineId === 'haruka';
  if ($('ending-badge')) {
    $('ending-badge').textContent = isHaruka
      ? '1999 → 2027 · 隐藏真结局人生纪念档案卡'
      : endObj.heroineId
        ? '1999 → 2027 · 星樱人生纪念档案卡'
        : '1999 → 2027 · 星樱青春纪念档案卡';
  }
  if ($('ending-title')) $('ending-title').textContent = formatText(endObj.title || '毕业结局', endObj.heroineId);
  if ($('ending-subtitle')) $('ending-subtitle').textContent = formatText(endObj.subtitle || endObj.epilogue2027?.title || '', endObj.heroineId);
  if ($('ending-epilogue')) $('ending-epilogue').textContent = formatText(endObj.epilogue || '', endObj.heroineId);

  const heroineRow = $('ending-heroine-row');
  const charData = endObj.heroineId ? CHARACTERS?.[endObj.heroineId] : null;
  const lc = endObj.lifeCard || {};
  const ep = endObj.epilogue2027 || {};

  if (heroineRow && charData) {
    heroineRow.hidden = false;
    setImgWithFallback(
      $('ending-heroine-avatar'),
      `./${getSpriteUrl(endObj.heroineId, 'blush')}`,
      `./${getSpriteUrl(endObj.heroineId, 'normal')}`,
    );
    $('ending-heroine-avatar').alt = charData.name;
    $('ending-heroine-name').textContent = `${charData.name} · ${charData.title || ''}`;
    $('ending-heroine-tagline').textContent = charData.tagline || '';

    const roleEl = $('ending-heroine-role2027');
    if (roleEl) {
      if (ep.partner2027Role) {
        roleEl.hidden = false;
        roleEl.textContent = `2027 · ${ep.partner2027Role}`;
      } else {
        roleEl.hidden = true;
      }
    }

    const nickEl = $('ending-nickname-badge');
    const savedNick = uiState.state?.history?.nicknames?.[endObj.heroineId];
    if (nickEl) {
      if (savedNick) {
        nickEl.hidden = false;
        nickEl.textContent = `💓 她的专属称呼：${savedNick}`;
      } else {
        nickEl.hidden = true;
      }
    }
  } else if (heroineRow) {
    heroineRow.hidden = true;
  }

  // 1999 Destination & 2027 Career Cards
  const g1999 = endObj.grad1999 || {};
  const c2027 = endObj.career2027 || {};
  if ($('lifecard-1999-icon')) $('lifecard-1999-icon').textContent = g1999.icon || '🎓';
  if ($('lifecard-1999-badge')) $('lifecard-1999-badge').textContent = g1999.badge || g1999.tier || 'A';
  if ($('lifecard-1999-title')) $('lifecard-1999-title').textContent = g1999.title || '普通大学';
  if ($('lifecard-1999-summary')) $('lifecard-1999-summary').textContent = formatText(g1999.summary || '', endObj.heroineId);
  if ($('lifecard-1999-quote')) $('lifecard-1999-quote').textContent = g1999.quote ? `「${formatText(g1999.quote, endObj.heroineId)}」` : '';

  if ($('lifecard-2027-era')) $('lifecard-2027-era').textContent = c2027.eraTag || '2027 · 三十年后';
  if ($('lifecard-2027-icon')) $('lifecard-2027-icon').textContent = c2027.icon || '✨';
  if ($('lifecard-2027-title')) $('lifecard-2027-title').textContent = c2027.title || '温暖的本地创业者';
  if ($('lifecard-2027-headline')) $('lifecard-2027-headline').textContent = formatText(c2027.headline || '', endObj.heroineId);
  if ($('lifecard-2027-summary')) $('lifecard-2027-summary').textContent = formatText(c2027.summary || '', endObj.heroineId);

  // Playthrough Memory Stats Grid
  const st = uiState.state || createNewGame({});
  if ($('ending-player-meta')) {
    const nickTag =
      endObj.heroineId && st.history?.nicknames?.[endObj.heroineId]
        ? `（「${st.history.nicknames[endObj.heroineId]}」）`
        : '';
    $('ending-player-meta').textContent = `${st.playerName || '林 悠真'}${nickTag} · ${CLUB_LABELS[st.club] || '文学社'}`;
  }

  const memGrid = $('ending-memory-grid');
  if (memGrid) {
    const bestExam = lc.bestExamRank ?? st.history?.bestExamRank ?? 200;
    const datesCount = lc.datesCompleted ?? st.history?.datesCompleted ?? 0;
    const bombs = lc.bombsExploded ?? st.history?.bombsExploded ?? 0;
    const favSpotId = lc.mostVisitedSpot || st.history?.mostVisitedSpot;
    const favSpotName = favSpotId ? getSpotById(favSpotId)?.name || favSpotId : '樱花坡道';
    const clubName = lc.clubLabel || CLUB_LABELS[st.club] || '文学社';
    const mgBestObj = lc.miniGameBest || st.history?.miniGameBest || {};
    const mgCount = Object.keys(mgBestObj).length;

    const memCards = [
      { label: '最佳考试名次', val: bestExam < 200 ? `全校第 ${bestExam} 名` : '稳健毕业', perfect: bestExam <= 10 },
      { label: '三年约会次数', val: `${datesCount} 次`, perfect: datesCount >= 10 },
      { label: '情感危机纪录', val: bombs === 0 ? '零炸弹通关 ✨' : `触发 ${bombs} 次`, perfect: bombs === 0 },
      { label: '所属社团', val: clubName, perfect: false },
      { label: '最常去约会地', val: favSpotName, perfect: false },
      { label: '街机小游戏', val: mgCount > 0 ? `留名 ${mgCount} 项` : '青春留影', perfect: mgCount >= 3 },
    ];

    memGrid.innerHTML = memCards
      .map(
        (c) => `
      <div class="memory-chip ${c.perfect ? 'perfect' : ''}">
        <span>${c.label}</span>
        <strong>${c.val}</strong>
      </div>
    `,
      )
      .join('');
  }

  const grid = $('ending-stats-grid');
  if (grid) {
    const stats = st.stats || {};
    grid.innerHTML = STAT_META.map(
      (m) => `
      <div class="ending-stat-chip">
        <span>${m.label}</span>
        <strong>${Math.round(stats[m.key] ?? 0)}</strong>
      </div>
    `,
    ).join('');
  }
}

// ============================================================================
// MODALS: KENTA, DATE BOOKING, V3 GALLERY HUB, SAVE, BACKLOG, LIGHTBOX,
// V2 MODALS + V3 NICKNAME MODAL
// ============================================================================

const MODAL_IDS = [
  'kenta',
  'date',
  'gallery',
  'save',
  'backlog',
  'lightbox',
  'incoming-call',
  'walkhome',
  'birthday',
  'postdate-walk',
  'nickname',
];

function openModal(modalId) {
  const backdrop = $('modal-backdrop');
  if (!backdrop) return;
  MODAL_IDS.forEach((id) => {
    const el = $(`modal-${id}`);
    if (el) el.hidden = id !== modalId;
  });
  backdrop.hidden = false;
  uiState.activeModal = modalId;
}

function closeModal() {
  const wasLightbox = uiState.activeModal === 'lightbox';
  const returnToGallery = wasLightbox && uiState.lightboxReturnToGallery;
  const wasGallery = uiState.activeModal === 'gallery';
  const hadSwitchedBgm = uiState.modalSwitchedBgm;

  if (returnToGallery) {
    uiState.lightboxReturnToGallery = false;
    openModal('gallery');
    return;
  }

  const backdrop = $('modal-backdrop');
  if (backdrop) backdrop.hidden = true;
  MODAL_IDS.forEach((id) => {
    const el = $(`modal-${id}`);
    if (el) el.hidden = true;
  });
  uiState.activeModal = null;
  uiState.lightboxReturnToGallery = false;

  if (wasGallery && uiState.jukeboxTrackId) {
    uiState.jukeboxTrackId = null;
    updateJukeboxNowPlaying();
    syncAudioForScreen();
  } else if (hadSwitchedBgm) {
    uiState.modalSwitchedBgm = false;
    syncAudioForScreen();
  }
}

function openKentaModal() {
  if (!uiState.state) return;
  ensureAudioUnlocked();
  playSfx('phone_ring');
  playBgm('theme_kenta');
  uiState.modalSwitchedBgm = true;

  const data = safeCallKenta(uiState.state);
  const reports = Array.isArray(data.reports) ? data.reports : [];
  const metReports = reports.filter((r) => r.met);
  const visibleIds = getVisibleHeroineIds();
  const unmetCount = Math.max(
    0,
    reports.length ? reports.filter((r) => !r.met).length : visibleIds.length - metReports.length,
  );

  const introLine =
    Array.isArray(data.intro) && data.intro.length > 0
      ? formatText(data.intro[0].text)
      : KENTA_INTEL_LINES?.intro?.[0]?.text
        ? formatText(KENTA_INTEL_LINES.intro[0].text)
        : '喂喂，兄弟！刚拿到第一手女生情报，赶紧记下来！';
  if ($('kenta-intro-text')) $('kenta-intro-text').textContent = introLine;

  const list = $('kenta-reports-list');
  if (list) {
    list.innerHTML = '';
    if (metReports.length === 0) {
      list.innerHTML = `<div class="unmet-note">目前还没有结识的女生哦！多参加不同课程或社团活动去偶遇吧。</div>`;
    } else {
      metReports.forEach((r) => {
        const hasBomb = r.bombState === 'warning' || r.bombState === 'critical';
        const expr = hasBomb ? 'sad' : r.affection >= 65 ? 'happy' : 'normal';
        const affPct = Math.max(0, Math.min(100, Math.round(r.affection ?? 0)));
        const hbPct = Math.max(0, Math.min(100, Math.round(r.heartbeat ?? 0)));
        const charInfo = CHARACTERS?.[r.id] || {};
        const favNames = (r.favLocations || charInfo.favLocations || []).map(
          (locId) => getSpotById(locId)?.name || locId,
        );
        const bday = charInfo.birthdayWeek;
        const bdayBadge =
          bday && bday.month
            ? `<span class="intel-bday-chip">🎂 ${bday.month}月第${bday.weekOfMonth || 1}周</span>`
            : '';
        const nick = uiState.state?.history?.nicknames?.[r.id];
        const nickBadge = nick ? `<span class="intel-bday-chip">💓 叫你「${nick}」</span>` : '';
        const moodText =
          r.moodText ||
          (typeof KENTA_INTEL_LINES?.moodLabel === 'function'
            ? KENTA_INTEL_LINES.moodLabel(affPct, hbPct)
            : '友好');

        const card = document.createElement('div');
        card.className = `intel-card ${hasBomb ? 'has-bomb' : ''}`;
        card.innerHTML = `
          <img class="intel-avatar" src="./${getSpriteUrl(r.id, expr)}" alt="${r.name}" />
          <div class="intel-info">
            <div class="intel-top">
              <span class="intel-name" style="color:${getCharColor(r.id)};">${r.name}</span>
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                ${nickBadge}
                ${bdayBadge}
                <span class="intel-mood-badge">${moodText}</span>
              </div>
            </div>
            <div class="intel-meters">
              <div class="intel-meter">
                <div class="intel-meter-label"><span>♥ 好感度</span><span>${affPct}</span></div>
                <div class="intel-meter-track"><div class="intel-meter-fill affection" style="width:${affPct}%"></div></div>
              </div>
              <div class="intel-meter">
                <div class="intel-meter-label"><span>💓 心跳度</span><span>${hbPct}</span></div>
                <div class="intel-meter-track"><div class="intel-meter-fill heartbeat" style="width:${hbPct}%"></div></div>
              </div>
            </div>
            <div class="intel-bottom">
              <div class="intel-spots">
                <span>偏好：</span>
                ${favNames.map((n) => `<span class="spot-chip">${n}</span>`).join('')}
              </div>
              ${
                hasBomb
                  ? `<div class="intel-bomb-row">
                       <span class="intel-bomb-badge">💣 炸弹预警${r.bombWeeksLeft != null ? ` · 剩${r.bombWeeksLeft}周` : ''}</span>
                       <button type="button" class="btn-defuse-mini" data-defuse-id="${r.id}">立即约她拆弹 →</button>
                     </div>`
                  : ''
              }
            </div>
          </div>
        `;

        card.querySelector('[data-defuse-id]')?.addEventListener('click', () => {
          openDateModal(r.id);
        });
        list.appendChild(card);
      });
    }
  }

  const unmetNote = $('kenta-unmet-note');
  if (unmetNote) {
    if (unmetCount > 0) {
      unmetNote.hidden = false;
      unmetNote.textContent = `校园里还有 ${unmetCount} 位尚未结识的女生，多尝试理科、艺术、运动或社团活动去邂逅她们吧！`;
    } else {
      unmetNote.hidden = true;
    }
  }

  const rumorText =
    data.harukaHint ||
    KENTA_INTEL_LINES?.harukaRumor ||
    '对了，听说教学楼走廊里常有个别着小考拉发夹的女生，总在不远处偷偷看你……奇怪，电话簿里却怎么也查不到她的名字。';
  if ($('kenta-rumor-text')) $('kenta-rumor-text').textContent = formatText(rumorText);

  if (metReports.some((r) => r.bombState === 'warning' || r.bombState === 'critical')) {
    playSfx('bomb_tick');
  }

  openModal('kenta');
}

function openDateModal(preselectHeroineId = null) {
  if (!uiState.state) return;
  ensureAudioUnlocked();
  playSfx('click');

  const data = safeCallKenta(uiState.state);
  const metHeroines = (data.reports || []).filter((r) => r.met);

  if (metHeroines.length === 0) {
    showToast('还没有结识可以约会的女生，先通过课程或社团认识朋友吧！');
    return;
  }

  uiState.dateModalHeroineId =
    preselectHeroineId && metHeroines.some((r) => r.id === preselectHeroineId)
      ? preselectHeroineId
      : metHeroines[0].id;
  uiState.dateModalSpotId = DATE_SPOTS?.[0]?.id || 'park';

  $('date-booking-picker').hidden = false;
  $('date-phone-reply').hidden = true;
  $('btn-date-cancel').hidden = false;
  $('btn-date-confirm').hidden = false;
  $('btn-date-done').hidden = true;

  renderDateModalSelections(metHeroines);
  openModal('date');
}

function renderDateModalSelections(metHeroines) {
  const hList = $('date-heroine-list');
  const sGrid = $('date-spot-grid');
  if (!hList || !sGrid) return;

  const selectedHeroine = metHeroines.find((h) => h.id === uiState.dateModalHeroineId) || metHeroines[0];
  const favSet = new Set(selectedHeroine?.favLocations || CHARACTERS?.[selectedHeroine?.id]?.favLocations || []);

  hList.innerHTML = '';
  metHeroines.forEach((h) => {
    const hasBomb = h.bombState === 'warning' || h.bombState === 'critical';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `date-heroine-btn ${h.id === uiState.dateModalHeroineId ? 'active' : ''}`;
    btn.innerHTML = `
      <img src="./${getSpriteUrl(h.id, hasBomb ? 'sad' : 'normal')}" alt="${h.name}" />
      <div class="date-heroine-meta">
        <strong>${h.name} ${hasBomb ? '💣' : ''}</strong>
        <small>${h.moodText || '好感 ' + Math.round(h.affection || 0)}</small>
      </div>
    `;
    btn.addEventListener('click', () => {
      playSfx('click');
      uiState.dateModalHeroineId = h.id;
      renderDateModalSelections(metHeroines);
    });
    hList.appendChild(btn);
  });

  sGrid.innerHTML = '';
  (DATE_SPOTS || []).forEach((spot) => {
    const isFav = favSet.has(spot.id);
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `date-spot-card ${spot.id === uiState.dateModalSpotId ? 'active' : ''}`;
    card.innerHTML = `
      <div class="date-spot-thumb" style="background-image:url('./${resolveBgPath(spot.bg)}');">
        ${isFav ? '<span class="spot-fav-tag">★ 她很喜欢</span>' : ''}
      </div>
      <div class="date-spot-body">
        <strong>${spot.name}</strong>
        <p>${spot.desc || ''}</p>
      </div>
    `;
    card.addEventListener('click', () => {
      playSfx('click');
      uiState.dateModalSpotId = spot.id;
      renderDateModalSelections(metHeroines);
    });
    sGrid.appendChild(card);
  });
}

function handleConfirmDateCall() {
  if (!uiState.state || !uiState.dateModalHeroineId || !uiState.dateModalSpotId) return;
  ensureAudioUnlocked();
  playSfx('phone_ring');

  const hId = uiState.dateModalHeroineId;
  const locId = uiState.dateModalSpotId;
  const res = callHeroineForDate(uiState.state, hId, locId);

  const lines =
    Array.isArray(res?.lines) && res.lines.length > 0
      ? res.lines
      : res?.accepted
        ? PHONE_RESPONSES?.[hId]?.accept || [
            { speaker: CHARACTERS?.[hId]?.name || hId, expr: 'happy', text: '好呀，那我们周末见！' },
          ]
        : PHONE_RESPONSES?.[hId]?.decline || [
            { speaker: CHARACTERS?.[hId]?.name || hId, expr: 'normal', text: '抱歉，这周我有点事……下次再约吧。' },
          ];

  const firstExpr = lines[0]?.expr || (res?.accepted ? 'happy' : 'normal');
  const hName = CHARACTERS?.[hId]?.name || hId;
  const spotName = getSpotById(locId)?.name || locId;

  if (res?.accepted) {
    playSfx('heart_chime');
    uiState.bookedDate = res.scheduled || { heroineId: hId, locationId: locId, week: uiState.state.week || 0 };
    safeSave(uiState.state);
  } else {
    playSfx('stat_down');
  }

  $('date-booking-picker').hidden = true;
  $('date-phone-reply').hidden = false;
  $('btn-date-cancel').hidden = true;
  $('btn-date-confirm').hidden = true;
  $('btn-date-done').hidden = false;

  setImgWithFallback(
    $('date-reply-avatar'),
    `./${getSpriteUrl(hId, firstExpr)}`,
    `./${getSpriteUrl(hId, 'normal')}`,
  );
  $('date-reply-avatar').alt = hName;
  $('date-reply-speaker').textContent = hName;
  const badge = $('date-reply-badge');
  badge.textContent = res?.accepted ? `✓ 约会预约成功 · ${spotName}` : '△ 此次婉拒';
  badge.className = `reply-status-badge ${res?.accepted ? 'accepted' : 'declined'}`;

  $('date-reply-lines').innerHTML = lines.map((beat) => `<p>${formatText(beat.text || '', hId)}</p>`).join('');

  if (uiState.screen === 'hub') {
    renderHub();
  }
}

// ============================================================================
// V2 MODAL 7: INCOMING HEROINE PHONE CALL MODAL
// ============================================================================

function openIncomingCallModal() {
  const incoming = uiState.state?.incomingCall;
  if (!incoming || !incoming.heroineId) return;

  ensureAudioUnlocked();
  playSfx('phone_ring');

  uiState.incomingCallResolved = false;

  const hId = incoming.heroineId;
  const locId = incoming.locationId || DATE_SPOTS?.[0]?.id || 'park';
  const hName = CHARACTERS?.[hId]?.name || hId;
  const spot = getSpotById(locId);
  const spotName = spot?.name || locId;

  const introBeats = normalizeBeats(
    incoming.introLines?.length ? incoming.introLines : INCOMING_CALLS?.[hId]?.intro,
    hName,
    hId,
    'blush',
  );
  const linesToShow =
    introBeats.length > 0
      ? introBeats
      : [{ speaker: hName, expr: 'blush', text: `喂，{nick}？这周末有空吗……我想约你一起去${spotName}。` }];

  $('incoming-modal-title').textContent = `📞 正在接听来电…… · ${hName}`;
  setImgWithFallback(
    $('incoming-modal-avatar'),
    `./${getSpriteUrl(hId, linesToShow[0]?.expr || 'blush')}`,
    `./${getSpriteUrl(hId, 'normal')}`,
  );
  $('incoming-modal-avatar').alt = hName;
  $('incoming-modal-speaker').textContent = hName;

  const badge = $('incoming-modal-spot-badge');
  badge.textContent = `💌 邀约地点 · ${spotName}`;
  badge.className = 'reply-status-badge accepted';

  $('incoming-modal-lines').innerHTML = linesToShow
    .map((beat) => `<p>${formatText(beat.text || '', hId)}</p>`)
    .join('');

  const preview = $('incoming-spot-preview');
  if (preview && spot) {
    preview.hidden = false;
    $('incoming-spot-thumb').style.backgroundImage = `url('./${resolveBgPath(spot.bg)}')`;
    $('incoming-spot-name').textContent = spot.name;
    $('incoming-spot-desc').textContent = spot.desc || '';
  } else if (preview) {
    preview.hidden = true;
  }

  $('btn-incoming-decline').hidden = false;
  $('btn-incoming-accept').hidden = false;
  $('btn-incoming-done').hidden = true;

  openModal('incoming-call');
}

function handleResolveIncomingCall(accept) {
  const incoming = uiState.state?.incomingCall;
  if (!incoming || !incoming.heroineId || uiState.incomingCallResolved) return;

  ensureAudioUnlocked();
  uiState.incomingCallResolved = true;

  const hId = incoming.heroineId;
  const locId = incoming.locationId || DATE_SPOTS?.[0]?.id || 'park';
  const hName = CHARACTERS?.[hId]?.name || hId;
  const spotName = getSpotById(locId)?.name || locId;

  let res = null;
  try {
    res = resolveIncomingCall(uiState.state, accept);
  } catch {
    res = null;
  }

  if (uiState.state?.incomingCall) {
    uiState.state.incomingCall = null;
  }

  if (accept) {
    playSfx('heart_chime');
    const scheduled = getScheduledDate(uiState.state) || {
      heroineId: hId,
      locationId: locId,
      week: uiState.state.week || 0,
    };
    uiState.bookedDate = scheduled;
  } else {
    playSfx('stat_down');
  }
  safeSave(uiState.state);

  const rawReply =
    Array.isArray(res) && res.length > 0
      ? res
      : Array.isArray(res?.lines) && res.lines.length > 0
        ? res.lines
        : accept
          ? INCOMING_CALLS?.[hId]?.acceptReply
          : INCOMING_CALLS?.[hId]?.declineReply;

  const replyBeats = normalizeBeats(rawReply, hName, hId, accept ? 'happy' : 'sad');
  const displayBeats =
    replyBeats.length > 0
      ? replyBeats
      : [
          {
            speaker: hName,
            expr: accept ? 'happy' : 'sad',
            text: accept
              ? `太好了！那我们这周末在${spotName}不见不散哦！`
              : '这样啊……没关系，下次有空再一起出门吧。',
          },
        ];

  const expr = displayBeats[0]?.expr || (accept ? 'happy' : 'sad');
  setImgWithFallback(
    $('incoming-modal-avatar'),
    `./${getSpriteUrl(hId, expr)}`,
    `./${getSpriteUrl(hId, 'normal')}`,
  );

  const badge = $('incoming-modal-spot-badge');
  badge.textContent = accept ? `✓ 约会已定下 · ${spotName}` : '△ 已婉言谢绝';
  badge.className = `reply-status-badge ${accept ? 'accepted' : 'declined'}`;

  $('incoming-modal-lines').innerHTML = displayBeats
    .map((beat) => `<p>${formatText(beat.text || '', hId)}</p>`)
    .join('');

  $('btn-incoming-decline').hidden = true;
  $('btn-incoming-accept').hidden = true;
  $('btn-incoming-done').hidden = false;

  if (uiState.screen === 'hub') {
    renderHub();
  }
}

// ============================================================================
// V2 MODAL 8: AFTER-SCHOOL WALK-HOME MODAL
// ============================================================================

function openWalkHomeModal(offer, onDone) {
  if (!offer || !offer.heroineId) {
    if (typeof onDone === 'function') onDone();
    return;
  }

  const hId = offer.heroineId;
  const charInfo = CHARACTERS?.[hId] || { name: hId, title: '星樱学园' };
  const hName = charInfo.name || hId;

  const inviteBeats = normalizeBeats(
    offer.inviteLines?.length ? offer.inviteLines : WALK_HOME_SCRIPTS?.[hId]?.invite,
    hName,
    hId,
    'normal',
  );
  const linesToShow =
    inviteBeats.length > 0
      ? inviteBeats
      : [{ speaker: hName, expr: 'normal', text: '呀，{nick}！你也刚准备回家吗？夕阳把校门染得好漂亮呢。' }];

  uiState.pendingWalkHome = { offer, onDone };

  $('walkhome-modal-title').textContent = `夕阳下的校门 · 与 ${hName} 偶遇`;
  setImgWithFallback(
    $('walkhome-portrait'),
    `./${getSpriteUrl(hId, linesToShow[0]?.expr || 'normal')}`,
    `./${getSpriteUrl(hId, 'normal')}`,
  );
  $('walkhome-portrait').alt = hName;
  $('walkhome-heroine-name').textContent = hName;
  $('walkhome-heroine-name').style.color = getCharColor(hId);
  $('walkhome-heroine-title').textContent = charInfo.title || '同校同学';

  $('walkhome-lines').innerHTML = linesToShow
    .map((beat) => `<p>${formatText(beat.text || '', hId)}</p>`)
    .join('');

  playSfx('sakura_chime');
  openModal('walkhome');
}

function handleResolveWalkHome(invite) {
  const pending = uiState.pendingWalkHome;
  if (!pending) return;
  uiState.pendingWalkHome = null;

  const { offer, onDone } = pending;
  const hId = offer.heroineId;
  const hName = CHARACTERS?.[hId]?.name || hId;
  const finish = typeof onDone === 'function' ? onDone : () => switchScreen('hub');

  ensureAudioUnlocked();
  closeModal();

  let res = null;
  try {
    res = resolveWalkHome(uiState.state, hId, invite);
  } catch {
    res = null;
  }
  safeSave(uiState.state);

  const accepted = res?.accepted ?? invite;
  if (invite && accepted) playSfx('heart_chime');
  else if (invite) playSfx('stat_down');
  else playSfx('page');

  const rawLines =
    Array.isArray(res?.lines) && res.lines.length > 0
      ? res.lines
      : Array.isArray(res) && res.length > 0
        ? res
        : invite
          ? WALK_HOME_SCRIPTS?.[hId]?.accept || WALK_HOME_SCRIPTS?.[hId]?.shyAccept
          : WALK_HOME_SCRIPTS?.[hId]?.decline;

  const beats = normalizeBeats(rawLines, hName, hId, accepted ? 'blush' : 'normal');
  const displayBeats =
    beats.length > 0
      ? beats
      : [
          {
            speaker: hName,
            charId: hId,
            expr: invite && accepted ? 'happy' : 'normal',
            text:
              invite && accepted
                ? '好呀！一起走回去吧，一路上正好聊聊今天社团的趣事。'
                : '嗯，那明天学校见！路上小心哦。',
          },
        ];

  const cal = getCalendarInfo(uiState.state?.week || 0);
  const walkScene = {
    id: `walkhome_${hId}_${Date.now()}`,
    title: `放学后的回家路 · ${hName}`,
    bg: cal?.seasonBg || 'bg_campus_autumn',
    bgm: `theme_${hId}`,
    meta: { heroineId: hId },
    lines: displayBeats.map((b) => ({
      ...b,
      charId: b.charId !== undefined ? b.charId : hId,
      speaker: b.speaker || hName,
    })),
  };

  playSceneQueue([walkScene], finish);
  if (res?.deltas) {
    setTimeout(() => showStageDeltaToast(res.deltas), 220);
  }
}

// ============================================================================
// V2 MODAL 9: HEROINE BIRTHDAY GIFT PICKER MODAL
// ============================================================================

function getCuratedBirthdayChoices(heroineId, providedChoices) {
  const catalog = Array.isArray(GIFTS) ? GIFTS : [];
  const resolveGift = (g) => {
    if (g && typeof g === 'object' && g.id) return g;
    if (typeof g === 'string') return catalog.find((item) => item.id === g) || null;
    return null;
  };

  if (Array.isArray(providedChoices) && providedChoices.length > 0) {
    const resolved = providedChoices.map(resolveGift).filter(Boolean);
    if (resolved.length > 0) return resolved.slice(0, 3);
  }

  const charInfo = CHARACTERS?.[heroineId] || {};
  const favIds = new Set(charInfo.favGifts || []);
  const dislikeIds = new Set(charInfo.dislikedGifts || []);
  const fav = catalog.find((g) => favIds.has(g.id)) || catalog[0];
  const dislike = catalog.find((g) => dislikeIds.has(g.id) && g.id !== fav?.id) || catalog[1];
  const neutral =
    catalog.find((g) => !favIds.has(g.id) && !dislikeIds.has(g.id) && g.id !== fav?.id && g.id !== dislike?.id) ||
    catalog[2];

  const picked = [fav, neutral, dislike].filter(Boolean);
  if (picked.length > 0) return picked;

  return [
    { id: 'sakura_ribbon', name: '樱花发带', icon: '🎀', category: '饰品', desc: '精致柔软的淡粉色丝绸发带。' },
    { id: 'music_box', name: '星光八音盒', icon: '🎵', category: '纪念品', desc: '拧动发条就会响起温柔旋律。' },
    { id: 'macaron_box', name: '海岸马卡龙礼盒', icon: '🧁', category: '甜点', desc: '商业街人气甜品店的限定礼盒。' },
  ];
}

function openBirthdayModal(offer, onDone) {
  if (!offer || !offer.heroineId) {
    if (typeof onDone === 'function') onDone();
    return;
  }

  const hId = offer.heroineId;
  const charInfo = CHARACTERS?.[hId] || { name: hId };
  const hName = charInfo.name || hId;
  const choices = getCuratedBirthdayChoices(hId, offer.choices);

  uiState.pendingBirthday = { offer: { ...offer, choices }, onDone };

  $('birthday-modal-title').textContent = `🎂 ${hName} 的生日惊喜`;
  setImgWithFallback(
    $('birthday-avatar'),
    `./${getSpriteUrl(hId, 'happy')}`,
    `./${getSpriteUrl(hId, 'normal')}`,
  );
  $('birthday-avatar').alt = hName;
  $('birthday-heroine-name').textContent = `${hName} · 生日快乐！`;

  const rawIntro = BIRTHDAY_SCENES?.[hId]?.intro;
  const introBeats = normalizeBeats(rawIntro, hName, hId, 'happy');
  $('birthday-intro-text').textContent =
    introBeats.length > 0
      ? formatText(introBeats[0].text, hId)
      : `今天是 ${hName} 的生日！从下面 3 份精选礼物中挑选最合她心意的一份吧～`;

  const grid = $('birthday-gift-grid');
  if (grid) {
    grid.innerHTML = '';
    choices.forEach((gift) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'gift-card';
      card.dataset.giftId = gift.id;
      card.innerHTML = `
        <span class="gift-icon">${gift.icon || '🎁'}</span>
        <strong class="gift-name">${gift.name || gift.id}</strong>
        ${gift.category ? `<span class="gift-category">${gift.category}</span>` : ''}
        <p class="gift-desc">${gift.desc || ''}</p>
        <span class="gift-pick-cta">🎁 送出这份礼物</span>
      `;
      card.addEventListener('click', () => handleSelectBirthdayGift(gift));
      grid.appendChild(card);
    });
  }

  playSfx('sakura_chime');
  openModal('birthday');
}

function handleSelectBirthdayGift(gift) {
  const pending = uiState.pendingBirthday;
  if (!pending) return;
  uiState.pendingBirthday = null;

  const { offer, onDone } = pending;
  const hId = offer.heroineId;
  const hName = CHARACTERS?.[hId]?.name || hId;
  const finish = typeof onDone === 'function' ? onDone : () => switchScreen('hub');

  ensureAudioUnlocked();
  closeModal();

  let res = null;
  try {
    res = resolveBirthdayGift(uiState.state, hId, gift.id);
  } catch {
    res = null;
  }
  safeSave(uiState.state);

  const tier = res?.tier || 'ok';
  if (tier === 'great') playSfx('sakura_chime');
  else if (tier === 'awkward') playSfx('stat_down');
  else playSfx('heart_chime');

  let reactionScene = null;
  if (res?.scene && Array.isArray(res.scene.lines)) {
    reactionScene = res.scene;
  } else {
    const rawLines =
      Array.isArray(res?.lines) && res.lines.length > 0
        ? res.lines
        : BIRTHDAY_SCENES?.[hId]?.[tier];
    const beats = normalizeBeats(rawLines, hName, hId, tier === 'great' ? 'blush' : tier === 'awkward' ? 'sad' : 'happy');
    const displayBeats =
      beats.length > 0
        ? beats
        : [
            {
              speaker: hName,
              charId: hId,
              expr: tier === 'great' ? 'blush' : tier === 'awkward' ? 'sad' : 'happy',
              text:
                tier === 'great'
                  ? `哇……「${gift.name}」！你怎么知道我一直想要这个？谢谢你，{nick}！`
                  : tier === 'awkward'
                    ? `啊……「${gift.name}」吗？嗯，谢谢你的心意……`
                    : `谢谢你送的「${gift.name}」，这份生日礼物我很开心！`,
            },
          ];

    const cal = getCalendarInfo(uiState.state?.week || 0);
    reactionScene = {
      id: `birthday_${hId}_${Date.now()}`,
      title: `🎂 ${hName} 的生日 · ${gift.name}`,
      bg: cal?.seasonBg || 'bg_campus_spring',
      bgm: `theme_${hId}`,
      meta: { heroineId: hId },
      lines: displayBeats.map((b) => ({
        ...b,
        charId: b.charId !== undefined ? b.charId : hId,
        speaker: b.speaker || hName,
      })),
    };
  }

  playSceneQueue([reactionScene], finish);
  if (res?.deltas) {
    setTimeout(() => showStageDeltaToast(res.deltas), 220);
  }
}

// ============================================================================
// V2 MODAL 10: POST-DATE WALK-HOME CHOICE MODAL
// ============================================================================

function openPostDateWalkModal(heroineId, bgKey, onDone) {
  const hId = heroineId || 'shion';
  const charInfo = CHARACTERS?.[hId] || { name: hId };
  const hName = charInfo.name || hId;

  uiState.pendingPostDateWalk = { heroineId: hId, bg: bgKey || 'bg_seaside_sunset', onDone };

  $('postdate-modal-title').textContent = `夕阳西下 · 要送 ${hName} 回家吗？`;
  setImgWithFallback(
    $('postdate-portrait'),
    `./${getSpriteUrl(hId, 'normal', 'casual')}`,
    `./${getSpriteUrl(hId, 'normal', 'school')}`,
  );
  $('postdate-portrait').alt = hName;
  $('postdate-heroine-name').textContent = hName;
  $('postdate-heroine-name').style.color = getCharColor(hId);

  const rawPrompt = POST_DATE_WALK?.[hId]?.prompt;
  const promptText =
    typeof rawPrompt === 'string'
      ? rawPrompt
      : Array.isArray(rawPrompt) && rawPrompt[0]?.text
        ? rawPrompt[0].text
        : `愉快的约会渐渐迎来暮色，微风吹拂着 ${hName} 的发梢……要不要趁着晚霞送她回家呢？`;
  $('postdate-prompt-text').textContent = formatText(promptText, hId);

  openModal('postdate-walk');
}

function handleResolvePostDateWalk(accept) {
  const pending = uiState.pendingPostDateWalk;
  if (!pending) return;
  uiState.pendingPostDateWalk = null;

  const { heroineId: hId, bg, onDone } = pending;
  const hName = CHARACTERS?.[hId]?.name || hId;
  const finish = typeof onDone === 'function' ? onDone : () => switchScreen('hub');

  ensureAudioUnlocked();
  closeModal();

  let res = null;
  try {
    res = resolvePostDateWalk(uiState.state, hId, accept);
  } catch {
    res = null;
  }
  safeSave(uiState.state);

  if (accept) playSfx('heart_chime');
  else playSfx('page');

  const rawLines =
    Array.isArray(res) && res.length > 0
      ? res
      : Array.isArray(res?.lines) && res.lines.length > 0
        ? res.lines
        : accept
          ? POST_DATE_WALK?.[hId]?.yesLines
          : POST_DATE_WALK?.[hId]?.noLines;

  const beats = normalizeBeats(rawLines, hName, hId, accept ? 'blush' : 'normal');
  const displayBeats =
    beats.length > 0
      ? beats
      : [
          {
            speaker: hName,
            charId: hId,
            expr: accept ? 'blush' : 'normal',
            text: accept
              ? '谢谢你一直送到家门口……今天真的度过了特别开心的一天，下次再一起出门吧！'
              : '那就在车站挥手道别吧！今天非常开心，回家的路上小心哦。',
          },
        ];

  const postScene = {
    id: `postdate_walk_${hId}_${Date.now()}`,
    title: accept ? `暮色归途 · 送 ${hName} 回家` : `车站道别 · ${hName}`,
    bg: bg || 'bg_seaside_sunset',
    bgm: `theme_${hId}`,
    meta: { outfit: 'casual', heroineId: hId },
    lines: displayBeats.map((b) => ({
      ...b,
      charId: b.charId !== undefined ? b.charId : hId,
      speaker: b.speaker || hName,
    })),
  };

  playSceneQueue([postScene], finish);
  const deltas = res?.deltas || (accept ? { affection: 5, heartbeat: 8 } : null);
  if (deltas) {
    setTimeout(() => showStageDeltaToast(deltas), 220);
  }
}

// ============================================================================
// V3 MODAL 11: HEARTBEAT NICKNAME MODAL (心动改称呼)
// ============================================================================

function previewNicknameValue(template) {
  const st = uiState.state || ensureStateForQA();
  const full = st.playerName || '林 悠真';
  const first = getPlayerFirstName(st);
  if (!template) return full;
  return String(template)
    .replaceAll('{playerFirst}', first)
    .replaceAll('{player}', full)
    .replaceAll('{nick}', first);
}

function openNicknameModal(offer, onDone) {
  const hId = offer?.heroineId;
  if (!hId) {
    if (typeof onDone === 'function') onDone();
    return;
  }

  const charInfo = CHARACTERS?.[hId] || { name: hId, title: '星樱学园' };
  const hName = charInfo.name || hId;
  const event = offer.event || NICKNAME_EVENTS?.[hId] || {
    bg: 'bg_campus_spring',
    bgm: `theme_${hId}`,
    intro: [{ speaker: hName, charId: hId, expr: 'blush', text: '那个……我们已经这么熟了，我可以换个称呼叫你吗？' }],
    options: [
      { id: 'first_name', label: '直呼我的名字', nickname: '{playerFirst}' },
      { id: 'cute_name', label: '亲密一点的小名', nickname: '{playerFirst}君' },
      { id: 'keep_name', label: '保持原样就好', nickname: '{player}' },
    ],
  };

  uiState.pendingNickname = { heroineId: hId, event, onDone };

  $('nickname-modal-title').textContent = `${hName} 想换一个更亲密的称呼……`;
  setImgWithFallback(
    $('nickname-portrait'),
    `./${getSpriteUrl(hId, 'blush')}`,
    `./${getSpriteUrl(hId, 'normal')}`,
  );
  $('nickname-portrait').alt = hName;
  $('nickname-heroine-name').textContent = hName;
  $('nickname-heroine-name').style.color = getCharColor(hId);
  $('nickname-heroine-title').textContent = charInfo.title || '心动时刻';

  const introBeats = normalizeBeats(event.intro, hName, hId, 'blush');
  $('nickname-intro-lines').innerHTML = introBeats
    .map((b) => `<p>${formatText(b.text || '', hId)}</p>`)
    .join('');

  const optList = $('nickname-options-list');
  if (optList) {
    optList.innerHTML = '';
    const options = Array.isArray(event.options) && event.options.length > 0 ? event.options : [];
    options.forEach((opt) => {
      const preview = previewNicknameValue(opt.nickname);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'nickname-opt-btn';
      btn.dataset.optionId = opt.id;
      btn.innerHTML = `
        <strong>${formatText(opt.label || opt.id, hId)}</strong>
        <span class="nickname-opt-preview">「${preview}」</span>
      `;
      btn.addEventListener('click', () => handleResolveNickname(opt.id, ''));
      optList.appendChild(btn);
    });
  }

  const input = $('input-custom-nickname');
  if (input) input.value = '';

  ensureAudioUnlocked();
  playSfx('heart_chime');
  playBgm(event.bgm || `theme_${hId}`);
  uiState.modalSwitchedBgm = true;

  openModal('nickname');
}

function handleResolveNickname(optionId, customNick = '') {
  const pending = uiState.pendingNickname;
  if (!pending) return;
  uiState.pendingNickname = null;

  const { heroineId: hId, event, onDone } = pending;
  const hName = CHARACTERS?.[hId]?.name || hId;
  const finish = typeof onDone === 'function' ? onDone : () => switchScreen('hub');

  ensureAudioUnlocked();
  uiState.modalSwitchedBgm = false;
  closeModal();

  let res = null;
  try {
    res = resolveNicknameChoice(uiState.state || ensureStateForQA(), hId, optionId, customNick);
  } catch {
    res = null;
  }
  safeSave(uiState.state);

  playSfx('heart_chime');
  const chosenNick = res?.nickname || customNick || uiState.state?.playerName || '林 悠真';
  showToast(`💓 ${hName} 今后会称呼你为「${chosenNick}」啦！`, 'sakura', 3200);

  const beats = normalizeBeats(res?.lines, hName, hId, 'blush');
  const displayBeats =
    beats.length > 0
      ? beats
      : [
          {
            speaker: hName,
            charId: hId,
            expr: 'blush',
            text: `${chosenNick}……嘿嘿，感觉两个人的距离又拉近了一点呢。`,
          },
        ];

  const nickScene = {
    id: `nickname_reply_${hId}_${Date.now()}`,
    title: `💓 心动改称呼 · ${hName}`,
    bg: event?.bg || 'bg_campus_spring',
    bgm: event?.bgm || `theme_${hId}`,
    meta: { heroineId: hId },
    lines: displayBeats.map((b) => ({
      ...b,
      charId: b.charId !== undefined ? b.charId : hId,
      speaker: b.speaker || hName,
    })),
  };

  playSceneQueue([nickScene], finish);
  if (res?.deltas) {
    setTimeout(() => showStageDeltaToast(res.deltas), 220);
  }
}

// ============================================================================
// V3 UPGRADED GALLERY HUB (61-Item Album / 22-Track Jukebox / 6-Game Arcade)
// ============================================================================

function setGalleryHubTab(tab) {
  const validTab = ['album', 'jukebox', 'arcade'].includes(tab) ? tab : 'album';
  uiState.galleryHubTab = validTab;

  document.querySelectorAll('[data-hub-tab]').forEach((btn) => {
    const active = btn.dataset.hubTab === validTab;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });

  if ($('gallery-panel-album')) $('gallery-panel-album').hidden = validTab !== 'album';
  if ($('gallery-panel-jukebox')) $('gallery-panel-jukebox').hidden = validTab !== 'jukebox';
  if ($('gallery-panel-arcade')) $('gallery-panel-arcade').hidden = validTab !== 'arcade';

  if (validTab === 'album') renderGalleryAlbum();
  else if (validTab === 'jukebox') renderGalleryJukebox();
  else if (validTab === 'arcade') renderGalleryArcade();
}

function setGalleryAlbumFilter(filter) {
  uiState.galleryFilter = filter || 'all';
  if (filter === 'milestone') {
    uiState.galleryHeroineFilter = 'all';
  }
  document.querySelectorAll('[data-gallery-filter]').forEach((btn) => {
    const active = btn.dataset.galleryFilter === uiState.galleryFilter;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  renderGalleryAlbum();
}

function inferGalleryTab(item) {
  if (item.tab) return item.tab;
  if (item.type === 'ending') return 'ending';
  if (String(item.id || '').startsWith('cg_epilogue_')) return 'epilogue';
  if (
    ['cg_school_trip_kyoto', 'cg_cultural_festival_stage', 'cg_club_nationals', 'cg_confession_tree', 'cg_haruka_hallway'].includes(
      item.id,
    )
  ) {
    return 'milestone';
  }
  return 'heroine';
}

function renderGalleryAlbum() {
  const unlocked = getUnlockedGallerySet();
  const entries = getGalleryCatalogEntries();

  const totalCount = entries.length || 61;
  const unlockedTotal = entries.filter((e) => isGalleryEntryUnlocked(unlocked, e.id)).length;
  const byTab = { milestone: 0, heroine: 0, epilogue: 0, ending: 0 };
  entries.forEach((e) => {
    const t = inferGalleryTab(e);
    if (byTab[t] !== undefined) byTab[t] += 1;
  });

  if ($('gallery-progress-sub')) {
    $('gallery-progress-sub').textContent = `已解锁 ${unlockedTotal} / ${totalCount} 项珍贵回忆 · 22 首原声 · 6 款复古街机`;
  }
  if ($('hub-tab-album-count')) $('hub-tab-album-count').textContent = `${unlockedTotal}/${totalCount}`;
  if ($('filter-album-all')) $('filter-album-all').textContent = `全部 (${totalCount})`;
  if ($('filter-album-milestone')) $('filter-album-milestone').textContent = `校园里程碑 (${byTab.milestone})`;
  if ($('filter-album-heroine')) $('filter-album-heroine').textContent = `8 女主专属 (${byTab.heroine})`;
  if ($('filter-album-epilogue')) $('filter-album-epilogue').textContent = `2027 后日谈 (${byTab.epilogue})`;
  if ($('filter-album-ending')) $('filter-album-ending').textContent = `毕业结局 (${byTab.ending})`;

  // Heroine sub-filter chips
  const hFilterWrap = $('gallery-heroine-filter');
  if (hFilterWrap) {
    const showHeroineBar = uiState.galleryFilter !== 'milestone';
    hFilterWrap.hidden = !showHeroineBar;
    if (showHeroineBar) {
      hFilterWrap.innerHTML = '';
      const chips = [{ id: 'all', label: '全部角色' }].concat(
        getAllHeroineIds().map((id) => ({
          id,
          label: HEROINE_SHORT_NAMES[id] || CHARACTERS?.[id]?.name || id,
        })),
      );
      chips.forEach((c) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `heroine-filter-chip ${uiState.galleryHeroineFilter === c.id ? 'active' : ''}`;
        btn.textContent = c.label;
        btn.addEventListener('click', () => {
          playSfx('click');
          uiState.galleryHeroineFilter = c.id;
          renderGalleryAlbum();
        });
        hFilterWrap.appendChild(btn);
      });
    }
  }

  // Filter entries
  const filtered = entries.filter((item) => {
    const tab = inferGalleryTab(item);
    if (uiState.galleryFilter !== 'all' && tab !== uiState.galleryFilter) return false;
    if (uiState.galleryFilter !== 'milestone' && uiState.galleryHeroineFilter !== 'all') {
      return item.heroineId === uiState.galleryHeroineFilter;
    }
    return true;
  });

  const grid = $('gallery-album-grid');
  if (!grid) return;
  grid.innerHTML = '';

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="unmet-note">该筛选条件下暂无回忆条目。</div>`;
    return;
  }

  filtered.forEach((item) => {
    const isUnlocked = isGalleryEntryUnlocked(unlocked, item.id);
    const isHarukaSecret =
      item.heroineId === 'haruka' ||
      String(item.id || '').includes('haruka');
    const imgPath = resolveCgPath(item.image || item.id) || resolveBgPath(item.image);

    const card = document.createElement('div');
    card.className = `gallery-card ${isUnlocked ? 'unlocked' : 'locked'}`;

    const lockedTitle = isHarukaSecret ? '？？？ · 走廊里的秘密' : item.type === 'ending' ? '未解锁结局' : '未解锁 CG';
    const lockedHint = item.hint
      ? item.hint
      : isHarukaSecret
        ? '在三年中留意走廊与错拨电话里的神秘身影……'
        : item.type === 'ending'
          ? '在毕业日的传说之樱下达成对应结局解锁'
          : '推进季节剧情与心动事件解锁此插画';

    card.innerHTML = `
      <div class="gallery-thumb" ${isUnlocked ? `style="background-image:url('./${imgPath}');"` : ''}>
        ${
          !isUnlocked
            ? `<div class="gallery-lock-overlay">
                 <span>${isHarukaSecret ? '🐨' : '🔒'}</span>
                 <span>${isHarukaSecret ? '？？？' : 'LOCKED'}</span>
               </div>`
            : ''
        }
      </div>
      <div class="gallery-card-body">
        <strong>${isUnlocked ? item.title : lockedTitle}</strong>
        <p>${isUnlocked ? item.desc || item.title : lockedHint}</p>
      </div>
    `;

    if (isUnlocked) {
      card.addEventListener('click', () => {
        playSfx('shutter');
        uiState.lightboxReturnToGallery = true;
        openLightbox(imgPath, item.title, item.desc || '');
      });
    }
    grid.appendChild(card);
  });
}

function updateJukeboxNowPlaying() {
  const catalog = getBgmCatalog();
  const track = catalog.find((t) => t.id === uiState.jukeboxTrackId) || null;
  const eq = $('jukebox-eq');
  const titleEl = $('jukebox-current-title');
  const subEl = $('jukebox-current-sub');
  const stopBtn = $('btn-jukebox-stop');

  if (eq) eq.classList.toggle('playing', Boolean(track));
  if (titleEl) {
    titleEl.textContent = track ? `♪ 正在播放：${track.title}` : '点击下方任意曲目开始试听';
  }
  if (subEl) {
    subEl.textContent = track
      ? `${track.subtitle || ''} · ${track.bpm || 96} BPM`
      : `共收录 ${catalog.length} 首 1996–2027 原创与女主主题配乐`;
  }
  if (stopBtn) stopBtn.disabled = !track;
}

function renderGalleryJukebox() {
  const catalog = getBgmCatalog();
  if ($('hub-tab-jukebox-count')) $('hub-tab-jukebox-count').textContent = String(catalog.length);
  updateJukeboxNowPlaying();

  const container = $('jukebox-groups');
  if (!container) return;
  container.innerHTML = '';

  const groups = [
    { key: 'core', title: '🌸 四季与校园原声', items: catalog.filter((t) => t.category === 'core') },
    { key: 'heroine', title: '💝 8 位女主专属主题曲', items: catalog.filter((t) => t.category === 'heroine') },
    { key: 'era', title: '✨ 2027 时代与纪念曲', items: catalog.filter((t) => t.category !== 'core' && t.category !== 'heroine') },
  ];

  groups.forEach((grp) => {
    if (grp.items.length === 0) return;
    const section = document.createElement('section');
    section.className = 'jukebox-group';
    section.innerHTML = `<h4 class="jukebox-group-title">${grp.title} (${grp.items.length})</h4>`;

    const grid = document.createElement('div');
    grid.className = 'jukebox-track-grid';

    grp.items.forEach((track) => {
      const isPlaying = uiState.jukeboxTrackId === track.id;
      const dotColor = track.characterId ? getCharColor(track.characterId) : grp.key === 'era' ? '#7b68cc' : '#e86f8c';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `jukebox-track-card ${isPlaying ? 'playing' : ''}`;
      btn.dataset.trackId = track.id;
      btn.innerHTML = `
        <div class="jukebox-track-left">
          <span class="jukebox-track-dot" style="background:${dotColor};"></span>
          <div class="jukebox-track-meta">
            <strong>${track.title}</strong>
            <span>${track.subtitle || track.id}</span>
          </div>
        </div>
        <div class="jukebox-track-right">
          ${
            isPlaying
              ? `<span class="jukebox-playing-badge">▶ 播放中</span>`
              : `<span class="jukebox-bpm">${track.bpm || 96} BPM</span>`
          }
        </div>
      `;

      btn.addEventListener('click', () => {
        ensureAudioUnlocked();
        if (uiState.jukeboxTrackId === track.id) {
          uiState.jukeboxTrackId = null;
          stopBgm();
          playSfx('click');
        } else {
          uiState.jukeboxTrackId = track.id;
          playBgm(track.id);
        }
        renderGalleryJukebox();
      });
      grid.appendChild(btn);
    });

    section.appendChild(grid);
    container.appendChild(section);
  });
}

function renderGalleryArcade() {
  const catalog = getMinigameCatalog();
  if ($('hub-tab-arcade-count')) $('hub-tab-arcade-count').textContent = String(catalog.length);

  const grid = $('arcade-games-grid');
  if (!grid) return;
  grid.innerHTML = '';

  catalog.forEach((game) => {
    const best = getArcadeBestScore(game.id);
    const card = document.createElement('div');
    card.className = 'arcade-card';
    card.dataset.gameId = game.id;
    card.innerHTML = `
      <div class="arcade-card-top">
        <span class="arcade-icon">${game.icon || '🕹️'}</span>
        <div class="arcade-title-wrap">
          <strong>${game.name}</strong>
          <small>${game.subtitle || '16-Bit Retro Mini-Game'}</small>
        </div>
      </div>
      <p class="arcade-desc">${game.desc || ''}</p>
      <p class="arcade-hint">📍 剧情触发：${game.triggerHint || '校园活动期间'}</p>
      <div class="arcade-footer">
        <span class="arcade-best-pill">${best != null ? `🏆 最高分 ${Math.round(best)}` : '尚无纪录'}</span>
        <button type="button" class="btn btn-primary btn-sm" data-launch-arcade="${game.id}">开始挑战 →</button>
      </div>
    `;

    card.querySelector('[data-launch-arcade]')?.addEventListener('click', () => {
      launchArcadeMiniGame(game.id);
    });
    grid.appendChild(card);
  });
}

function openGalleryModal(initialHubTab = 'album') {
  ensureAudioUnlocked();
  playSfx('click');
  openModal('gallery');
  setGalleryHubTab(initialHubTab || uiState.galleryHubTab || 'album');
}

function openLightbox(imgPath, title, desc) {
  setImgWithFallback($('lightbox-img'), `./${imgPath}`, '');
  $('lightbox-img').alt = title || '';
  $('lightbox-title').textContent = title || '';
  $('lightbox-desc').textContent = desc || '';
  openModal('lightbox');
}

function openSaveModal(defaultTab = 'export') {
  ensureAudioUnlocked();
  playSfx('click');

  const feedback = $('save-feedback');
  if (feedback) {
    feedback.textContent = '';
    feedback.classList.remove('error');
  }

  const hasGame = Boolean(uiState.state);
  const tab = defaultTab === 'export' && !hasGame ? 'import' : defaultTab;
  setSaveModalTab(tab);

  if (hasGame) {
    try {
      $('textarea-export-code').value = exportSaveCode(uiState.state);
    } catch {
      $('textarea-export-code').value = '';
    }
  } else {
    $('textarea-export-code').value = '（当前尚未开始游戏，请先开始或导入存档码）';
  }
  $('textarea-import-code').value = '';

  openModal('save');
}

function setSaveModalTab(tab) {
  const isExport = tab === 'export';
  $('tab-save-export').classList.toggle('active', isExport);
  $('tab-save-export').setAttribute('aria-selected', String(isExport));
  $('tab-save-import').classList.toggle('active', !isExport);
  $('tab-save-import').setAttribute('aria-selected', String(!isExport));
  $('panel-save-export').hidden = !isExport;
  $('panel-save-import').hidden = isExport;
}

function openBacklogModal() {
  ensureAudioUnlocked();
  playSfx('page');

  const list = $('backlog-list');
  if (list) {
    list.innerHTML = '';
    if (uiState.backlog.length === 0) {
      list.innerHTML = `<div class="unmet-note">当前还没有对话记录。</div>`;
    } else {
      uiState.backlog.forEach((entry) => {
        const div = document.createElement('div');
        div.className = 'backlog-entry';
        div.style.borderLeftColor = entry.color || '#e86f8c';
        div.innerHTML = `
          <div class="backlog-speaker" style="color:${entry.color || '#25293e'};">${entry.speaker}</div>
          <p class="backlog-text">${entry.text}</p>
        `;
        list.appendChild(div);
      });
      requestAnimationFrame(() => {
        list.scrollTop = list.scrollHeight;
      });
    }
  }
  openModal('backlog');
}

// ============================================================================
// EVENT BINDINGS & KEYBOARD SHORTCUTS
// ============================================================================

function bindGlobalEvents() {
  const unlockOnce = () => ensureAudioUnlocked();
  window.addEventListener('pointerdown', unlockOnce, { once: true, passive: true });
  window.addEventListener('keydown', unlockOnce, { once: true, passive: true });

  // Title buttons
  $('btn-new-game')?.addEventListener('click', () => {
    ensureAudioUnlocked();
    playSfx('click');
    switchScreen('setup');
  });

  $('btn-continue')?.addEventListener('click', () => {
    ensureAudioUnlocked();
    const saved = safeLoad();
    if (!saved) return;
    playSfx('sakura_chime');
    uiState.state = saved;
    uiState.bookedDate = saved.scheduledDate || saved.pendingDate || null;
    uiState.lastOutcome = {
      outcome: 'success',
      logText: '欢迎回到星樱学园，继续书写你的三年记忆！',
      deltas: {},
    };
    switchScreen('hub');
  });

  $('btn-title-import')?.addEventListener('click', () => openSaveModal('import'));
  $('btn-title-gallery')?.addEventListener('click', () => openGalleryModal('album'));
  $('btn-title-mute')?.addEventListener('click', handleToggleMute);

  initSetupHandlers();

  // Hub topbar & Sunday dock
  $('btn-hub-mute')?.addEventListener('click', handleToggleMute);
  $('btn-hub-voice')?.addEventListener('click', handleToggleVoice);
  $('btn-hub-save')?.addEventListener('click', () => openSaveModal('export'));
  $('btn-hub-gallery')?.addEventListener('click', () => openGalleryModal('album'));
  $('btn-hub-title')?.addEventListener('click', () => {
    ensureAudioUnlocked();
    playSfx('click');
    safeSave(uiState.state);
    switchScreen('title');
  });
  $('btn-hub-backdrop')?.addEventListener('click', () => {
    ensureAudioUnlocked();
    playSfx('click');
    uiState.hubBackdropMode = uiState.hubBackdropMode === 'bedroom' ? 'campus' : 'bedroom';
    renderHub();
  });
  $('hud-bomb-alert')?.addEventListener('click', () => openKentaModal());

  $('btn-answer-incoming')?.addEventListener('click', () => openIncomingCallModal());

  $('btn-call-kenta')?.addEventListener('click', () => openKentaModal());
  $('btn-book-date')?.addEventListener('click', () => {
    const scheduled = getScheduledDate(uiState.state);
    if (scheduled && scheduled.heroineId) {
      handleStartBookedDate();
    } else {
      openDateModal();
    }
  });
  $('btn-skip-sunday')?.addEventListener('click', () => {
    ensureAudioUnlocked();
    playSfx('page');
    uiState.hubBackdropMode = 'bedroom';
    uiState.lastOutcome = {
      outcome: 'success',
      logText: '在卧室里静静整理好笔记与日历，准备好迎接新的一周日程了！',
      deltas: {},
    };
    renderHub();
    showToast('🌙 周日安静地度过了，请选择下周行动指令！');
  });

  // VN Stage controls
  $('stage-dialogue-box')?.addEventListener('click', advanceStage);
  $('screen-stage')?.addEventListener('click', (e) => {
    if (e.target.closest('.stage-topbar, .stage-choices, .dialogue-box')) return;
    advanceStage();
  });
  $('btn-stage-backlog')?.addEventListener('click', (e) => {
    e.stopPropagation();
    openBacklogModal();
  });
  $('btn-stage-fast')?.addEventListener('click', (e) => {
    e.stopPropagation();
    ensureAudioUnlocked();
    playSfx('click');
    uiState.fastForward = !uiState.fastForward;
    updateFastButton();
    if (uiState.fastForward && !uiState.isTyping) {
      advanceStage();
    }
  });
  $('btn-stage-voice')?.addEventListener('click', (e) => {
    e.stopPropagation();
    handleToggleVoice();
  });
  $('btn-stage-mute')?.addEventListener('click', (e) => {
    e.stopPropagation();
    handleToggleMute();
  });
  $('btn-stage-replay-voice')?.addEventListener('click', (e) => {
    e.stopPropagation();
    ensureAudioUnlocked();
    try { audio.replayLastVoice?.(); } catch { /* ignore */ }
  });
  updateVoiceButtons();
  try { audio.loadVoiceMap?.(); } catch { /* ignore */ }

  // Ending & Life Card controls
  $('btn-ending-replay-2027')?.addEventListener('click', () => {
    ensureAudioUnlocked();
    playSfx('sakura_chime');
    if (uiState.endingData) {
      startGraduationAct3(uiState.endingData);
    }
  });
  $('btn-ending-replay')?.addEventListener('click', () => {
    ensureAudioUnlocked();
    playSfx('sakura_chime');
    const endObj = uiState.endingData;
    if (endObj?.scene) {
      playSceneQueue([endObj.scene], () => showEndingScreen(endObj));
    }
  });
  $('btn-ending-gallery')?.addEventListener('click', () => openGalleryModal('album'));
  $('btn-ending-title')?.addEventListener('click', () => {
    ensureAudioUnlocked();
    playSfx('click');
    switchScreen('title');
  });

  // Graduation Act 1 & Act 3 Interstitial buttons
  $('btn-grad-to-tree')?.addEventListener('click', () => {
    ensureAudioUnlocked();
    playSfx('sakura_chime');
    const endObj = uiState.gradAct1Ending || uiState.endingData;
    if (endObj) startGraduationAct2(endObj);
    else hideCinematicOverlays();
  });

  $('btn-roller-continue')?.addEventListener('click', () => {
    ensureAudioUnlocked();
    playSfx('page');
    const endObj = uiState.rollerEnding || uiState.endingData;
    if (endObj) playAct3EpilogueScenes(endObj);
    else hideCinematicOverlays();
  });

  // V3 Gallery Hub Tabs & Filters
  document.querySelectorAll('[data-hub-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ensureAudioUnlocked();
      playSfx('click');
      setGalleryHubTab(btn.dataset.hubTab);
    });
  });

  document.querySelectorAll('[data-gallery-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playSfx('click');
      setGalleryAlbumFilter(btn.dataset.galleryFilter);
    });
  });

  $('btn-jukebox-stop')?.addEventListener('click', () => {
    playSfx('click');
    uiState.jukeboxTrackId = null;
    stopBgm();
    renderGalleryJukebox();
  });

  // Arcade mode exit button
  $('btn-arcade-exit')?.addEventListener('click', () => {
    playSfx('click');
    closeMiniGameOverlay();
    syncAudioForScreen();
    openGalleryModal('arcade');
  });

  // V2 Incoming Call Modal buttons
  $('btn-incoming-accept')?.addEventListener('click', () => handleResolveIncomingCall(true));
  $('btn-incoming-decline')?.addEventListener('click', () => handleResolveIncomingCall(false));
  $('btn-incoming-done')?.addEventListener('click', () => {
    playSfx('click');
    closeModal();
    if (uiState.screen === 'hub') renderHub();
  });

  // V2 After-School Walk-Home Modal buttons
  $('btn-walkhome-invite')?.addEventListener('click', () => handleResolveWalkHome(true));
  $('btn-walkhome-decline')?.addEventListener('click', () => handleResolveWalkHome(false));

  // V2 Post-Date Walk-Home Modal buttons
  $('btn-postdate-yes')?.addEventListener('click', () => handleResolvePostDateWalk(true));
  $('btn-postdate-no')?.addEventListener('click', () => handleResolvePostDateWalk(false));

  // V3 Nickname Modal custom form
  $('nickname-custom-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = $('input-custom-nickname')?.value?.trim() || '';
    if (!val) {
      showToast('请输入想要她称呼你的名字，或直接点击上方选项！', 'warn');
      $('input-custom-nickname')?.focus();
      return;
    }
    handleResolveNickname('custom', val);
  });

  // Modal close & controls
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playSfx('click');
      closeModal();
    });
  });
  $('modal-backdrop')?.addEventListener('click', (e) => {
    if (e.target === $('modal-backdrop') && !DECISION_MODALS.has(uiState.activeModal)) {
      playSfx('click');
      closeModal();
    }
  });

  $('btn-date-confirm')?.addEventListener('click', handleConfirmDateCall);

  // Save/Import modal buttons
  $('tab-save-export')?.addEventListener('click', () => {
    playSfx('click');
    setSaveModalTab('export');
  });
  $('tab-save-import')?.addEventListener('click', () => {
    playSfx('click');
    setSaveModalTab('import');
  });
  $('btn-copy-code')?.addEventListener('click', async () => {
    const code = $('textarea-export-code')?.value || '';
    const feedback = $('save-feedback');
    if (!uiState.state || !code) return;
    try {
      await navigator.clipboard.writeText(code);
      playSfx('stat_up');
      feedback.classList.remove('error');
      feedback.textContent = '✓ 存档码已复制到剪贴板！';
    } catch {
      $('textarea-export-code')?.select();
      feedback.classList.remove('error');
      feedback.textContent = '已选中存档码，请按 Ctrl/Cmd + C 复制。';
    }
  });
  $('btn-local-save')?.addEventListener('click', () => {
    const feedback = $('save-feedback');
    if (!uiState.state) return;
    safeSave(uiState.state);
    playSfx('stat_up');
    feedback.classList.remove('error');
    feedback.textContent = '✓ 已成功写入本机自动存档！';
  });
  $('btn-apply-import')?.addEventListener('click', () => {
    const raw = $('textarea-import-code')?.value?.trim() || '';
    const feedback = $('save-feedback');
    if (!raw) {
      feedback.classList.add('error');
      feedback.textContent = '请先粘贴存档码。';
      return;
    }
    try {
      const imported = importSaveCode(raw);
      if (!imported || typeof imported !== 'object') {
        throw new Error('存档格式无效');
      }
      uiState.state = imported;
      uiState.bookedDate = imported.scheduledDate || imported.pendingDate || null;
      safeSave(imported);
      playSfx('sakura_chime');
      closeModal();
      switchScreen('hub');
      showToast('✨ 存档码导入成功，欢迎回到星樱学园！', 'sakura');
    } catch (err) {
      playSfx('stat_down');
      feedback.classList.add('error');
      feedback.textContent = `导入失败：${err?.message || '存档码格式有误'}`;
    }
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    const tag = (e.target?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;

    if (uiState.minigameActive) return;

    if (e.key === 'Escape' && uiState.activeModal && !DECISION_MODALS.has(uiState.activeModal)) {
      closeModal();
      return;
    }

    if (uiState.screen === 'stage' && !uiState.activeModal) {
      if (!$('stage-choices')?.hidden) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx <= 2) {
          const btns = $('stage-choice-list')?.querySelectorAll('.choice-btn');
          btns?.[idx]?.click();
        }
        return;
      }
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        advanceStage();
      }
    }
  });
}

// ============================================================================
// QA AUTOMATION HOOK (`window.__tokimeki`) — V1 + V2 + V3 Full Verification Surface
// ============================================================================

function ensureStateForQA() {
  if (!uiState.state) {
    uiState.state = createNewGame({ playerName: '林 悠真', bloodType: 'O', club: 'literature' });
  }
  return uiState.state;
}

function ensureHeroineMetForQA(heroineId) {
  const st = ensureStateForQA();
  if (st.heroines && st.heroines[heroineId]) {
    st.heroines[heroineId].met = true;
  }
  return st;
}

function resolveSceneByKey(sceneOrId) {
  if (sceneOrId && typeof sceneOrId === 'object') return sceneOrId;
  if (typeof sceneOrId !== 'string') return OPENING_SCENE;
  if (sceneOrId === 'opening') return OPENING_SCENE;
  if (sceneOrId.startsWith('haruka_')) {
    const idx = Number(sceneOrId.split('_')[1]) || 0;
    return HARUKA_ACTS?.[idx] || HARUKA_ACTS?.[0];
  }
  if (MEET_SCENES?.[sceneOrId]) return MEET_SCENES[sceneOrId];
  if (SIGNATURE_CG_EVENTS?.[sceneOrId]) return SIGNATURE_CG_EVENTS[sceneOrId];
  if (V3_MILESTONE_CG_EVENTS?.[sceneOrId]) return V3_MILESTONE_CG_EVENTS[sceneOrId];
  if (sceneOrId.includes(':')) {
    const [hId, locId, tier] = sceneOrId.split(':');
    if (['summer', 'winter', 'date'].includes(locId) && V3_CG_EVENTS?.[hId]?.[locId]) {
      return V3_CG_EVENTS[hId][locId];
    }
    const sc = unwrapDateScene(DATE_SCENES?.[hId]?.[locId], hId, locId, tier || 'friendly');
    if (sc) return normalizeSceneWithCasual(sc, true);
  }
  return OPENING_SCENE;
}

function installQAHook() {
  const api = {
    getSpriteUrl,
    getState: () => uiState.state,
    setState: (nextState) => {
      uiState.state = nextState;
      uiState.bookedDate = nextState?.scheduledDate || nextState?.pendingDate || null;
      if (nextState) safeSave(nextState);
      if (uiState.screen === 'hub') renderHub();
      else if (uiState.screen === 'title') renderTitleScreen();
      return uiState.state;
    },
    openScreen: (screenId) => {
      closeMiniGameOverlay();
      hideCinematicOverlays();
      if (screenId === 'hub' || screenId === 'ending') ensureStateForQA();
      if (screenId === 'ending' && !uiState.endingData) {
        showEndingScreen(ENDINGS?.haruka || ENDINGS?.shion || ENDINGS?.solo);
        return;
      }
      switchScreen(screenId);
    },
    openModal: (modalId) => {
      if (!modalId) {
        closeModal();
        return;
      }
      if (modalId === 'kenta') {
        ensureStateForQA();
        openKentaModal();
      } else if (modalId === 'date') {
        ensureStateForQA();
        openDateModal();
      } else if (modalId === 'gallery') {
        openGalleryModal('album');
      } else if (modalId === 'save') {
        openSaveModal('export');
      } else if (modalId === 'import') {
        openSaveModal('import');
      } else if (modalId === 'backlog') {
        openBacklogModal();
      }
    },
    playScene: (scene, onComplete) => {
      closeMiniGameOverlay();
      hideCinematicOverlays();
      ensureStateForQA();
      playSceneQueue([scene], onComplete || (() => switchScreen('hub')));
    },
    jumpToScene: (sceneOrId, onComplete) => {
      closeMiniGameOverlay();
      hideCinematicOverlays();
      ensureStateForQA();
      const sc = resolveSceneByKey(sceneOrId);
      if (sc) playSceneQueue([sc], onComplete || (() => switchScreen('hub')));
    },
    triggerDemoDate: (heroineId = 'shion', locationId = 'aquarium', tier = 'heartbeat') => {
      closeMiniGameOverlay();
      hideCinematicOverlays();
      ensureHeroineMetForQA(heroineId);
      const raw = DATE_SCENES?.[heroineId]?.[locationId] || DATE_SCENES?.shion?.park;
      const sc = normalizeSceneWithCasual(unwrapDateScene(raw, heroineId, locationId, tier), true);
      if (sc) playSceneQueue([sc], () => switchScreen('hub'));
    },
    triggerHarukaCG: () => {
      closeMiniGameOverlay();
      hideCinematicOverlays();
      ensureStateForQA();
      safeUnlockGallery('cg_haruka_hallway');
      const sc = HARUKA_ACTS?.[0];
      if (sc) playSceneQueue([sc], () => switchScreen('hub'));
    },
    triggerEnding: (endingId = 'haruka', opts = {}) => {
      closeMiniGameOverlay();
      hideCinematicOverlays();
      ensureStateForQA();
      const endObj = hydrateEndingV3(ENDINGS?.[endingId] || ENDINGS?.haruka || ENDINGS?.solo, endingId);
      if (opts?.playScene && endObj.scene) {
        playSceneQueue([endObj.scene], () => showEndingScreen(endObj));
      } else {
        showEndingScreen(endObj);
      }
    },

    // --- V2 QA Hooks ---
    triggerBattle: (heroineId = 'shion', opts = {}) => {
      ensureHeroineMetForQA(heroineId);
      runDelinquentBattleFlow(heroineId, {
        playIntro: Boolean(opts?.playIntro),
        onDone: () => switchScreen('hub'),
      });
    },
    triggerSportsDash: (opts = {}) => {
      ensureStateForQA();
      runSportsDashFlow(opts?.year || 1, {
        playIntro: Boolean(opts?.playIntro),
        onDone: () => switchScreen('hub'),
      });
    },
    triggerBirthday: (heroineId = 'shion') => {
      closeMiniGameOverlay();
      hideCinematicOverlays();
      ensureHeroineMetForQA(heroineId);
      switchScreen('hub');
      openBirthdayModal(
        { heroineId, choices: getCuratedBirthdayChoices(heroineId) },
        () => switchScreen('hub'),
      );
    },
    triggerWalkHome: (heroineId = 'shion') => {
      closeMiniGameOverlay();
      hideCinematicOverlays();
      ensureHeroineMetForQA(heroineId);
      switchScreen('hub');
      openWalkHomeModal(
        { heroineId, inviteLines: WALK_HOME_SCRIPTS?.[heroineId]?.invite || [] },
        () => switchScreen('hub'),
      );
    },
    triggerSignatureCG: (heroineId = 'shion') => {
      closeMiniGameOverlay();
      hideCinematicOverlays();
      ensureHeroineMetForQA(heroineId);
      const sigCg = CHARACTERS?.[heroineId]?.signatureCG;
      if (sigCg) safeUnlockGallery(sigCg);
      const sc = SIGNATURE_CG_EVENTS?.[heroineId] || HARUKA_ACTS?.[0];
      if (sc) {
        if (sc.cg) safeUnlockGallery(sc.cg);
        if (sc.cgUnlock) safeUnlockGallery(sc.cgUnlock);
        playSceneQueue([sc], () => switchScreen('hub'));
      }
    },
    triggerIncomingCall: (heroineId = 'shion', locationId = 'aquarium') => {
      closeMiniGameOverlay();
      hideCinematicOverlays();
      const st = ensureHeroineMetForQA(heroineId);
      st.incomingCall = {
        heroineId,
        locationId,
        introLines: INCOMING_CALLS?.[heroineId]?.intro || [],
      };
      switchScreen('hub');
      openIncomingCallModal();
    },
    triggerPostDateWalk: (heroineId = 'shion') => {
      closeMiniGameOverlay();
      hideCinematicOverlays();
      ensureHeroineMetForQA(heroineId);
      switchScreen('hub');
      openPostDateWalkModal(heroineId, 'bg_seaside_sunset', () => switchScreen('hub'));
    },
    closeMiniGame: () => closeMiniGameOverlay(),

    // --- V3 QA Hooks ---
    triggerV3MiniGame: (type = 'pillow_fight', heroineId = 'shion', opts = {}) => {
      hideCinematicOverlays();
      ensureHeroineMetForQA(heroineId);
      runV3MiniGameFlow(type, {
        heroineId,
        year: opts?.year || 2,
        playIntro: Boolean(opts?.playIntro),
        onDone: () => switchScreen('hub'),
      });
    },
    triggerNickname: (heroineId = 'shion') => {
      closeMiniGameOverlay();
      hideCinematicOverlays();
      ensureHeroineMetForQA(heroineId);
      switchScreen('hub');
      openNicknameModal(
        { heroineId, event: NICKNAME_EVENTS?.[heroineId] },
        () => switchScreen('hub'),
      );
    },
    triggerGraduationAct1: (heroineId = 'shion') => {
      closeMiniGameOverlay();
      hideCinematicOverlays();
      ensureHeroineMetForQA(heroineId);
      const endObj = hydrateEndingV3(ENDINGS?.[heroineId] || ENDINGS?.shion || ENDINGS?.solo, heroineId);
      showGraduationAct1(endObj);
    },
    triggerEpilogue2027: (heroineId = 'shion', opts = {}) => {
      closeMiniGameOverlay();
      hideCinematicOverlays();
      ensureHeroineMetForQA(heroineId);
      const endObj = hydrateEndingV3(ENDINGS?.[heroineId] || ENDINGS?.shion || ENDINGS?.solo, heroineId);
      if (opts?.fullFinale) {
        showGraduationAct1(endObj);
      } else if (opts?.lifeCard) {
        showEndingScreen(endObj);
      } else if (opts?.skipRoller) {
        playAct3EpilogueScenes(endObj);
      } else {
        startGraduationAct3(endObj);
      }
    },
    openJukebox: () => {
      closeMiniGameOverlay();
      hideCinematicOverlays();
      openGalleryModal('jukebox');
    },
    openArcade: () => {
      closeMiniGameOverlay();
      hideCinematicOverlays();
      openGalleryModal('arcade');
    },
    unlockAllGalleryForQA: () => {
      const entries = getGalleryCatalogEntries();
      Object.keys(CG_PATHS).forEach((id) => safeUnlockGallery(id));
      entries.forEach((item) => {
        if (item?.id) safeUnlockGallery(item.id);
      });
      if (uiState.screen === 'title') renderTitleScreen();
      if (uiState.activeModal === 'gallery' && uiState.galleryHubTab === 'album') {
        renderGalleryAlbum();
      }
      return entries.length;
    },

    reset: () => {
      closeMiniGameOverlay();
      hideCinematicOverlays();
      uiState.state = null;
      uiState.bookedDate = null;
      uiState.dateReadyToday = null;
      uiState.lastOutcome = null;
      uiState.backlog = [];
      uiState.endingData = null;
      uiState.pendingWalkHome = null;
      uiState.pendingBirthday = null;
      uiState.pendingPostDateWalk = null;
      uiState.pendingNickname = null;
      uiState.pendingNicknameOffer = null;
      uiState.jukeboxTrackId = null;
      closeModal();
      switchScreen('title');
    },
  };

  window.__tokimeki = api;
}

// ============================================================================
// BOOTSTRAP
// ============================================================================

function init() {
  petalCanvas = new SakuraPetalCanvas($('sakura-canvas'));
  bindGlobalEvents();
  installQAHook();
  updateMuteButtons();
  switchScreen('title');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
