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
// V3 exports (all optional — undefined when running against a V2 story_data).
const CONFESSION_CG_MAP_RAW = storyData.CONFESSION_CG_MAP;
const V3_CG_EVENTS_RAW = storyData.V3_CG_EVENTS;
const V3_MILESTONE_CG_EVENTS_RAW = storyData.V3_MILESTONE_CG_EVENTS;
const NICKNAME_EVENTS_RAW = storyData.NICKNAME_EVENTS;
const MINIGAME_SCRIPTS_V3_RAW = storyData.MINIGAME_SCRIPTS_V3;
const GRADUATION_PATHS_1999_RAW = storyData.GRADUATION_PATHS_1999;
const MODERN_CAREERS_2027_RAW = storyData.MODERN_CAREERS_2027;
const EPILOGUES_2027_RAW = storyData.EPILOGUES_2027;
const GALLERY_META_V3_RAW = storyData.GALLERY_META_V3;
const buildTimeCapsuleLinesRaw = typeof storyData.buildTimeCapsuleLines === 'function'
  ? storyData.buildTimeCapsuleLines : null;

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
  cg_hina_confession: 'assets/cg/cg_hina_confession.webp',
  cg_kanade_confession: 'assets/cg/cg_kanade_confession.webp',
  cg_reina_confession: 'assets/cg/cg_reina_confession.webp',
  cg_akira_confession: 'assets/cg/cg_akira_confession.webp',
  cg_yukari_confession: 'assets/cg/cg_yukari_confession.webp',
  cg_natsuki_confession: 'assets/cg/cg_natsuki_confession.webp',
  cg_shion_summer: 'assets/cg/cg_shion_summer.webp',
  cg_hina_summer: 'assets/cg/cg_hina_summer.webp',
  cg_kanade_summer: 'assets/cg/cg_kanade_summer.webp',
  cg_reina_summer: 'assets/cg/cg_reina_summer.webp',
  cg_akira_summer: 'assets/cg/cg_akira_summer.webp',
  cg_yukari_summer: 'assets/cg/cg_yukari_summer.webp',
  cg_natsuki_summer: 'assets/cg/cg_natsuki_summer.webp',
  cg_haruka_summer: 'assets/cg/cg_haruka_summer.webp',
  cg_shion_winter: 'assets/cg/cg_shion_winter.webp',
  cg_hina_winter: 'assets/cg/cg_hina_winter.webp',
  cg_kanade_winter: 'assets/cg/cg_kanade_winter.webp',
  cg_reina_winter: 'assets/cg/cg_reina_winter.webp',
  cg_akira_winter: 'assets/cg/cg_akira_winter.webp',
  cg_yukari_winter: 'assets/cg/cg_yukari_winter.webp',
  cg_natsuki_winter: 'assets/cg/cg_natsuki_winter.webp',
  cg_haruka_winter: 'assets/cg/cg_haruka_winter.webp',
  cg_shion_date: 'assets/cg/cg_shion_date.webp',
  cg_hina_date: 'assets/cg/cg_hina_date.webp',
  cg_kanade_date: 'assets/cg/cg_kanade_date.webp',
  cg_reina_date: 'assets/cg/cg_reina_date.webp',
  cg_akira_date: 'assets/cg/cg_akira_date.webp',
  cg_yukari_date: 'assets/cg/cg_yukari_date.webp',
  cg_natsuki_date: 'assets/cg/cg_natsuki_date.webp',
  cg_haruka_date: 'assets/cg/cg_haruka_date.webp',
  cg_epilogue_shion: 'assets/cg/cg_epilogue_shion.webp',
  cg_epilogue_hina: 'assets/cg/cg_epilogue_hina.webp',
  cg_epilogue_kanade: 'assets/cg/cg_epilogue_kanade.webp',
  cg_epilogue_reina: 'assets/cg/cg_epilogue_reina.webp',
  cg_epilogue_akira: 'assets/cg/cg_epilogue_akira.webp',
  cg_epilogue_yukari: 'assets/cg/cg_epilogue_yukari.webp',
  cg_epilogue_natsuki: 'assets/cg/cg_epilogue_natsuki.webp',
  cg_epilogue_haruka: 'assets/cg/cg_epilogue_haruka.webp',
  cg_epilogue_reunion: 'assets/cg/cg_epilogue_reunion.webp',
  cg_school_trip_kyoto: 'assets/cg/cg_school_trip_kyoto.webp',
  cg_cultural_festival_stage: 'assets/cg/cg_cultural_festival_stage.webp',
  cg_club_nationals: 'assets/cg/cg_club_nationals.webp',
};

export const SAVE_KEY = 'tokimeki_save_v1';
export const GALLERY_KEY = 'tokimeki_gallery_v1';

// ---------------------------------------------------------------------------
// V3 fallback data (used only when story_data.js is still the V2 module).
// Every table below is overridden per-key by real V3 story data when present.
// ---------------------------------------------------------------------------
function v3Beat(speaker, charId, text, expr = 'normal') {
  return { speaker, charId, expr, text };
}
function v3HeroineName(id) {
  return CHARACTERS?.[id]?.name || id;
}
const V3_ALL_IDS = [...HEROINE_IDS];
const FALLBACK_CONFESSION_CG_MAP = {};
for (const id of V3_ALL_IDS) FALLBACK_CONFESSION_CG_MAP[id] = `cg_${id}_confession`;
export const CONFESSION_CG_MAP = {
  ...FALLBACK_CONFESSION_CG_MAP,
  ...(CONFESSION_CG_MAP_RAW && typeof CONFESSION_CG_MAP_RAW === 'object' ? CONFESSION_CG_MAP_RAW : {}),
};
function fallbackV3Scene(heroineId, kind) {
  const name = v3HeroineName(heroineId);
  const conf = {
    summer: { bg: 'bg_seaside_sunset', place: '夏日的海边', title: `夏日 · ${name}` },
    winter: { bg: 'bg_shrine_winter', place: '冬日的神社', title: `冬日 · ${name}` },
    date: { bg: 'bg_park_date', place: '心跳不已的约会', title: `心跳约会 · ${name}` },
  }[kind] || { bg: 'bg_campus_spring', place: '校园', title: name };
  return {
    id: `v3_${heroineId}_${kind}`,
    title: conf.title,
    bg: conf.bg,
    bgm: `theme_${heroineId}`,
    cg: `cg_${heroineId}_${kind}`,
    cgUnlock: `cg_${heroineId}_${kind}`,
    lines: [
      v3Beat('旁白', null, `${conf.place}，{player}和${name}并肩走着。`),
      v3Beat(name, heroineId, '能像这样和{nick}在一起……我很开心。', 'blush'),
      v3Beat(name, heroineId, '你知道吗，有些话，我只想说给你听。', 'happy'),
      v3Beat('旁白', null, '风轻轻吹过，两个人的影子靠得很近。'),
      v3Beat(name, heroineId, '答应我，要把今天记在心里，好吗？', 'blush'),
      v3Beat('我', null, '嗯，我一定不会忘记今天。'),
    ],
    choice: {
      prompt: '你想怎么回应她？',
      options: [
        { id: `v3_${kind}_best`, label: '握住她的手', affectionDelta: 6, heartbeatDelta: 5, replyLines: [v3Beat(name, heroineId, '……嗯，这样就好。', 'blush')] },
        { id: `v3_${kind}_mid`, label: '微笑着点头', affectionDelta: 3, heartbeatDelta: 2, replyLines: [v3Beat(name, heroineId, '嘿嘿，那就说定了。', 'happy')] },
      ],
    },
  };
}
export const V3_CG_EVENTS = (() => {
  const out = {};
  for (const id of V3_ALL_IDS) {
    const raw = V3_CG_EVENTS_RAW && typeof V3_CG_EVENTS_RAW === 'object' ? V3_CG_EVENTS_RAW[id] : null;
    out[id] = {
      summer: raw?.summer || fallbackV3Scene(id, 'summer'),
      winter: raw?.winter || fallbackV3Scene(id, 'winter'),
      date: raw?.date || fallbackV3Scene(id, 'date'),
    };
  }
  return out;
})();
export const V3_MILESTONE_CG_EVENTS = (() => {
  const raw = V3_MILESTONE_CG_EVENTS_RAW && typeof V3_MILESTONE_CG_EVENTS_RAW === 'object'
    ? V3_MILESTONE_CG_EVENTS_RAW : {};
  const mk = (key, cg, title, bg, text) => raw[key] || {
    id: `v3_${key}`, title, bg, bgm: 'festival', cg, cgUnlock: cg,
    lines: [v3Beat('旁白', null, text), v3Beat('旁白', null, '这一刻，被永远定格在了星樱的相册里。')],
  };
  return {
    school_trip_kyoto: mk('school_trip_kyoto', 'cg_school_trip_kyoto', '修学旅行 · 京都', 'bg_park_date', '京都的街道上，修学旅行的队伍笑声不断。'),
    cultural_festival_stage: mk('cultural_festival_stage', 'cg_cultural_festival_stage', '文化祭 · 舞台', 'bg_campus_spring', '文化祭的舞台上，灯光亮起，全场屏住了呼吸。'),
    club_nationals: mk('club_nationals', 'cg_club_nationals', '社团全国大赛', 'bg_campus_spring', '全国大赛的赛场上，星樱的名字被大声喊了出来。'),
  };
})();
export const NICKNAME_EVENTS = (() => {
  const out = {};
  for (const id of V3_ALL_IDS) {
    const raw = NICKNAME_EVENTS_RAW && typeof NICKNAME_EVENTS_RAW === 'object' ? NICKNAME_EVENTS_RAW[id] : null;
    if (raw && typeof raw === 'object') { out[id] = raw; continue; }
    const name = v3HeroineName(id);
    out[id] = {
      bg: 'bg_campus_spring',
      bgm: `theme_${id}`,
      intro: [
        v3Beat(name, id, '那个……我们已经这么熟了，我可以换个称呼叫你吗？', 'blush'),
        v3Beat('旁白', null, '她有点紧张地看着你，等着你的回答。'),
      ],
      options: [
        { id: 'first_name', label: '直呼我的名字', nickname: '{playerFirst}', reply: [v3Beat(name, id, '{nick}……嘿嘿，这样叫感觉更近了一点。', 'happy')] },
        { id: 'cute_name', label: '亲密一点的小名', nickname: '{playerFirst}酱', reply: [v3Beat(name, id, '{nick}！……怎么样，只有我能这样叫你哦。', 'blush')] },
        { id: 'keep_name', label: '保持原样就好', nickname: '{player}', reply: [v3Beat(name, id, '嗯，{nick}，那就还是这样叫你吧。', 'normal')] },
      ],
    };
  }
  return out;
})();
const V3_MINIGAME_FALLBACK_TEXT = {
  goldfish_scoop: { name: '捞金鱼', emoji: '🐠' },
  pillow_fight: { name: '枕头大战', emoji: '🛏️' },
  cultural_rhythm: { name: '文化祭节奏舞台', emoji: '🎵' },
  starlight_shooter: { name: '星光射击', emoji: '⭐' },
};
function fallbackMiniGameScene(type, stage, heroineId) {
  const hid = typeof heroineId === 'string' && heroineId ? heroineId : null;
  const name = hid ? v3HeroineName(hid) : '大家';
  const label = V3_MINIGAME_FALLBACK_TEXT[type]?.name || type;
  const texts = {
    intro: `${label}即将开始！`,
    rank1: `太厉害了！${label}拿下了最好的成绩！`,
    rank2: `${label}顺利结束，留下了不错的回忆。`,
    rank3: `${label}结束了，虽然有点遗憾，但笑得很开心。`,
  };
  return {
    id: `v3_minigame_${type}_${stage}`,
    title: `${label} · ${stage === 'intro' ? '开始' : `第${stage.replace('rank', '')}名`}`,
    bg: 'bg_campus_spring',
    bgm: 'festival',
    lines: [
      v3Beat('旁白', null, texts[stage] || texts.rank3),
      ...(hid ? [v3Beat(name, hid, stage === 'rank1' ? '你太厉害啦！' : '下次一定会更好的！', stage === 'rank1' ? 'happy' : 'normal')] : []),
    ],
  };
}
export const MINIGAME_SCRIPTS_V3 = (() => {
  const out = {};
  for (const type of Object.keys(V3_MINIGAME_FALLBACK_TEXT)) {
    const raw = MINIGAME_SCRIPTS_V3_RAW && typeof MINIGAME_SCRIPTS_V3_RAW === 'object'
      ? MINIGAME_SCRIPTS_V3_RAW[type] : null;
    out[type] = {
      intro: raw?.intro || ((heroineId) => fallbackMiniGameScene(type, 'intro', heroineId)),
      rank1: raw?.rank1 || ((heroineId) => fallbackMiniGameScene(type, 'rank1', heroineId)),
      rank2: raw?.rank2 || ((heroineId) => fallbackMiniGameScene(type, 'rank2', heroineId)),
      rank3: raw?.rank3 || ((heroineId) => fallbackMiniGameScene(type, 'rank3', heroineId)),
    };
  }
  return out;
})();
function academicSumOf(state) {
  const s = state?.stats || {};
  return (s.arts || 0) + (s.science || 0) + (s.culture || 0) + (s.misc || 0);
}
const FALLBACK_GRADUATION_PATHS_1999 = [
  { id: 'elite_university', title: '东京顶尖大学', tier: 'S', icon: '🎓', badge: 'S', reqDesc: '学业总评极高', match: (s) => academicSumOf(s) >= 480 || ((s.history?.bestExamRank ?? 200) <= 5 && academicSumOf(s) >= 400), summary: '以优异的成绩考入东京的顶尖大学，星樱的传说又添一笔。', quote: '樱花树下立下的目标，终于抵达了。' },
  { id: 'science_university', title: '国立大学理工学部', tier: 'S', icon: '🔬', badge: 'S', reqDesc: '理科与杂学出众', match: (s) => (s.stats.science || 0) >= 170 && (s.stats.misc || 0) >= 100, summary: '走进国立大学的理工学部，实验室的灯为你亮起。', quote: '公式的尽头，是新的世界。' },
  { id: 'humanities_university', title: '国立大学文学部', tier: 'A', icon: '📚', badge: 'A', reqDesc: '文科与艺术出众', match: (s) => (s.stats.arts || 0) >= 170 && (s.stats.culture || 0) >= 100, summary: '在文学部的书页之间，开启属于你的故事。', quote: '故事，从这里继续写下去。' },
  { id: 'art_university', title: '美术大学', tier: 'A', icon: '🎨', badge: 'A', reqDesc: '艺术与容姿出众', match: (s) => (s.stats.culture || 0) >= 170 && (s.stats.charm || 0) >= 100, summary: '背着画板走进美术大学，色彩就是你的语言。', quote: '把青春画成最亮的颜色。' },
  { id: 'sports_university', title: '体育大学', tier: 'A', icon: '🏃', badge: 'A', reqDesc: '运动与根性出众', match: (s) => (s.stats.sports || 0) >= 170 && (s.stats.guts || 0) >= 100, summary: '体育大学的跑道上，你的汗水闪闪发光。', quote: '冲线之后，还有更远的跑道。' },
  { id: 'prestigious_university', title: '知名私立大学', tier: 'A', icon: '🏫', badge: 'A', reqDesc: '学业总评优秀', match: (s) => academicSumOf(s) >= 360, summary: '考入知名私立大学，新生活的大门敞开了。', quote: '努力从来不会白费。' },
  { id: 'club_recommendation', title: '社团推荐升学', tier: 'B', icon: '🎺', badge: 'B', reqDesc: '社团成绩突出', match: (s) => (s.stats.club || 0) >= 150, summary: '凭借社团三年的成绩获得推荐升学，热爱有了回响。', quote: '热爱，是最好的推荐信。' },
  { id: 'creative_vocational', title: '创意专门学校', tier: 'B', icon: '✏️', badge: 'B', reqDesc: '艺术或容姿见长', match: (s) => (s.stats.culture || 0) >= 100 || (s.stats.charm || 0) >= 120, summary: '在创意专门学校里，把喜欢的事变成手艺。', quote: '喜欢的事，值得认真做一辈子。' },
  { id: 'sports_vocational', title: '体育专门学校', tier: 'B', icon: '⚽', badge: 'B', reqDesc: '运动见长', match: (s) => (s.stats.sports || 0) >= 100, summary: '进入体育专门学校，向着职业的赛场前进。', quote: '汗水会带你去想去的地方。' },
  { id: 'general_university', title: '地方大学', tier: 'B', icon: '🎒', badge: 'B', reqDesc: '学业总评达标', match: (s) => academicSumOf(s) >= 200, summary: '考入地方大学，在熟悉的节奏里稳步向前。', quote: '平凡的每一步，也是前进。' },
  { id: 'ronin_retry', title: '再战一年', tier: 'C', icon: '🌱', badge: 'C', reqDesc: '学业尚需积累', match: (s) => academicSumOf(s) < 120, summary: '决定再用一年追赶梦想，星樱的樱花明年还会开。', quote: '晚开的花，也一样会盛放。' },
  { id: 'normal_college', title: '普通大学', tier: 'C', icon: '🏫', badge: 'C', reqDesc: '顺利升学', match: () => true, summary: '顺利升入大学，三年的星樱生活画上句号，新篇章开始了。', quote: '毕业快乐，前路明亮。' },
];
export const GRADUATION_PATHS_1999 = Array.isArray(GRADUATION_PATHS_1999_RAW) && GRADUATION_PATHS_1999_RAW.length
  ? GRADUATION_PATHS_1999_RAW : FALLBACK_GRADUATION_PATHS_1999;
const FALLBACK_MODERN_CAREERS_2027 = [
  { id: 'ai_founder', title: 'AI 前沿科技创始人', eraTag: '2027 · 前沿科技', icon: '🤖', badge: 'AI Founder', match: (s, g) => ((s.stats.science || 0) >= 170 && (s.stats.misc || 0) >= 120) || g?.id === 'science_university', headline: '创立了自己的 AI 公司', summary: '2027年，你创立的 AI 公司刚完成新一轮融资，办公室窗外是东京的夜景。' },
  { id: 'quant_investor', title: '量化与跨境投资人', eraTag: '2027 · 全球金融', icon: '📈', badge: 'Quant', match: (s) => (s.stats.science || 0) >= 150 && (s.stats.misc || 0) >= 150, headline: '在量化与跨境投资领域站稳脚跟', summary: '屏幕上的曲线跨越时区，你冷静地做着跨越大陆的决策。' },
  { id: 'professor_pi', title: '大学教授 · 实验室 PI', eraTag: '2027 · 学术', icon: '🎓', badge: 'Professor', match: (s, g) => academicSumOf(s) >= 550 || g?.id === 'elite_university', headline: '成为大学教授，带起了自己的实验室', summary: '讲台上，你把当年在星樱图书馆查到深夜的问题，讲给新一代学生听。' },
  { id: 'spatial_architect', title: '空间建筑师 · 品牌总监', eraTag: '2027 · 空间美学', icon: '🏛️', badge: 'Architect', match: (s) => (s.stats.culture || 0) >= 170 && (s.stats.charm || 0) >= 120, headline: '主导的空间品牌刷屏了社交网络', summary: '你设计的空间成了年轻人打卡的圣地，光线和故事都被你安排得刚刚好。' },
  { id: 'global_visual_curator', title: '全球视觉策展人', eraTag: '2027 · 全球策展', icon: '🖼️', badge: 'Curator', match: (s) => (s.stats.culture || 0) >= 150 && (s.stats.misc || 0) >= 100, headline: '在世界各地策展视觉艺术', summary: '从东京到巴黎，你策展的展览让不同文化的人在同一幅画面前停下脚步。' },
  { id: 'independent_creator', title: '独立创作者 · 播客主理人', eraTag: '2027 · 内容创作', icon: '🎙️', badge: 'Creator', match: (s) => (s.stats.charm || 0) >= 150 && (s.stats.culture || 0) >= 100, headline: '经营着百万听众的播客', summary: '每周深夜，你的声音陪伴着无数人入睡，评论区总有人说“像回到了高中时代”。' },
  { id: 'sports_rehab_producer', title: '运动康复师 · 纪录片制片', eraTag: '2027 · 体育纪实', icon: '🏅', badge: 'Producer', match: (s) => (s.stats.sports || 0) >= 160 && (s.stats.guts || 0) >= 100, headline: '拍的运动员纪录片拿了奖', summary: '镜头里是伤愈复出的选手，你比谁都懂那份不服输。' },
  { id: 'digital_nomad_developer', title: '数字游民独立开发者', eraTag: '2027 · 远程世界', icon: '💻', badge: 'Indie Dev', match: (s) => (s.stats.science || 0) >= 120 && (s.stats.misc || 0) >= 100, headline: '带着笔记本走遍了世界', summary: '在京都的咖啡馆提交代码，在里斯本的海边发布新版本——自由是你的工位。' },
  { id: 'education_mentor', title: '教育导师 · 社区创办人', eraTag: '2027 · 教育', icon: '🌸', badge: 'Mentor', match: (s) => (s.stats.arts || 0) >= 120 || (s.stats.charm || 0) >= 120, headline: '创办的学习社区帮了很多年轻人', summary: '你把自己当年摸索出的路，做成了照亮别人的灯。' },
  { id: 'warm_local_entrepreneur', title: '温暖的本地创业者', eraTag: '2027 · 本地生活', icon: '🏠', badge: 'Local', match: () => true, headline: '在家乡开了一家温暖的小店', summary: '店门口挂着星樱的旧照片，常有老同学推门进来，笑着说“好久不见”。' },
];
export const MODERN_CAREERS_2027 = Array.isArray(MODERN_CAREERS_2027_RAW) && MODERN_CAREERS_2027_RAW.length
  ? MODERN_CAREERS_2027_RAW : FALLBACK_MODERN_CAREERS_2027;
const EPILOGUE_ROLES_2027 = {
  shion: '大学文学教授', hina: '运动康复师', kanade: '图书馆馆长兼作家', reina: '品牌总监',
  akira: '研究所首席研究员', yukari: '茶道文化策展人', natsuki: '游泳国家队教练', haruka: '绘本作家', solo: '星樱校友会主办人',
};
function fallbackEpilogue(heroineId) {
  const isSolo = heroineId === 'solo';
  const name = isSolo ? '大家' : v3HeroineName(heroineId);
  const role = EPILOGUE_ROLES_2027[heroineId] || '老同学';
  const lines = isSolo ? [
    v3Beat('旁白', null, '2027年春天，星樱学园的旧校舍前，老同学们再次聚在了一起。'),
    v3Beat('旁白', null, '三十年过去，樱花还是那株樱花，人却都走出了各自精彩的人生。'),
    v3Beat('佐藤 健太', 'kenta', '嘿嘿，我就说吧，咱们班的人，个个都了不起！', 'happy'),
    v3Beat('旁白', null, '有人成了教授，有人开了自己的店，有人的节目陪伴着千万人入睡。'),
    v3Beat('旁白', null, '{player}站在树下，忽然想起1999年埋下的那只时间胶囊。'),
    v3Beat('旁白', null, '胶囊打开的那一刻，十八岁的字迹和三十年后的笑声，重叠在了一起。'),
    v3Beat('佐藤 健太', 'kenta', '下次……不，下个三十年，还在这里见！', 'happy'),
    v3Beat('旁白', null, '樱花簌簌落下，像一场温柔的、迟到了三十年的掌声。'),
    v3Beat('旁白', null, '星樱的故事，永远不会真正结束。'),
    v3Beat('旁白', null, '——2027年，樱花树下，再会。'),
  ] : [
    v3Beat('旁白', null, `2027年，${name}已经是${role}了。`),
    v3Beat(name, heroineId, '好久不见了呢，{nick}。', 'blush'),
    v3Beat('旁白', null, '三十年的时光在她的眉眼间沉淀成了温柔的光。'),
    v3Beat(name, heroineId, '你知道吗，这么多年，我一直留着星樱的那张照片。', 'normal'),
    v3Beat('旁白', null, '手机相册翻到最深处，是樱花树下年轻的两个人。'),
    v3Beat(name, heroineId, '世界变得好快啊——视频、AI、满天飞的消息……但有些事，一直没变。', 'happy'),
    v3Beat(name, heroineId, '比如，我看到樱花的时候，还是会想起你。', 'blush'),
    v3Beat('佐藤 健太', 'kenta', '哟——两位，三十年了还能让樱花树当电灯泡啊！', 'happy'),
    v3Beat('旁白', null, '三个人笑作一团，像回到了1996年的那个春天。'),
    v3Beat(name, heroineId, '{nick}，接下来的三十年，也请多多关照了。', 'happy'),
  ];
  return {
    id: heroineId, title: isSolo ? '2027 · 星樱同窗会' : `2027 · 与${name}的再会`,
    yearLabel: '2027 · 三十年后', cg: isSolo ? 'cg_epilogue_reunion' : `cg_epilogue_${heroineId}`,
    bgm: 'epilogue_2027', partner2027Role: role, lines,
  };
}
export const EPILOGUES_2027 = (() => {
  const out = {};
  for (const id of [...V3_ALL_IDS, 'solo']) {
    const raw = EPILOGUES_2027_RAW && typeof EPILOGUES_2027_RAW === 'object' ? EPILOGUES_2027_RAW[id] : null;
    out[id] = raw && typeof raw === 'object' ? raw : fallbackEpilogue(id);
  }
  return out;
})();
export const GALLERY_META_V3 = (() => {
  if (Array.isArray(GALLERY_META_V3_RAW) && GALLERY_META_V3_RAW.length) return GALLERY_META_V3_RAW;
  const oldById = new Map((Array.isArray(GALLERY_META) ? GALLERY_META : []).map((i) => [i?.id, i]));
  const heroineOfCg = (cgId) => {
    for (const id of V3_ALL_IDS) {
      if (cgId === `cg_${id}_confession` || cgId.startsWith(`cg_${id}_`)
        || cgId === `cg_epilogue_${id}` || CHARACTERS?.[id]?.signatureCG === cgId) return id;
    }
    return null;
  };
  const entries = Object.keys(CG_PATHS).map((id) => {
    const old = oldById.get(id);
    const isEpilogue = id.startsWith('cg_epilogue_');
    const isMilestone = ['cg_school_trip_kyoto', 'cg_cultural_festival_stage', 'cg_club_nationals', 'cg_confession_tree', 'cg_haruka_hallway'].includes(id);
    return {
      id, type: 'cg',
      tab: isEpilogue ? 'epilogue' : isMilestone ? 'milestone' : 'heroine',
      heroineId: heroineOfCg(id),
      title: old?.title && old.title !== id ? old.title : id,
      image: CG_PATHS[id], desc: old?.desc || '', hint: old?.hint || '',
    };
  });
  for (const id of [...V3_ALL_IDS, 'solo']) {
    const eid = `ending_${id}`;
    const old = oldById.get(eid) || oldById.get(id);
    entries.push({
      id: eid, type: 'ending', tab: 'ending', heroineId: id === 'solo' ? null : id,
      title: old?.title && old.title !== eid ? old.title : `结局 · ${id}`,
      image: CG_PATHS.cg_confession_tree, desc: old?.desc || '', hint: old?.hint || '',
    });
  }
  return entries;
})();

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

export function getDisplayNameForHeroine(state, heroineId) {
  const nick = state?.history?.nicknames?.[heroineId];
  if (typeof nick === 'string' && nick) return nick;
  return state?.playerName || '林 悠真';
}

function defaultHistory() {
  return {
    bestExamRank: 200, datesCompleted: 0, spotCounts: {}, giftsGiven: [],
    bombsExploded: 0, v3EventsSeen: {}, nicknames: {}, nicknameAsked: {},
    miniGameBest: {}, mostVisitedSpot: null,
  };
}

function ensureHistory(state) {
  if (!state.history || typeof state.history !== 'object' || Array.isArray(state.history)) {
    state.history = defaultHistory();
  }
  const h = state.history;
  const d = defaultHistory();
  if (typeof h.bestExamRank !== 'number' || !Number.isFinite(h.bestExamRank)) h.bestExamRank = d.bestExamRank;
  h.bestExamRank = clamp(Math.trunc(h.bestExamRank), 1, 200);
  if (typeof h.datesCompleted !== 'number' || !Number.isFinite(h.datesCompleted)) h.datesCompleted = 0;
  h.datesCompleted = Math.max(0, Math.trunc(h.datesCompleted));
  if (!h.spotCounts || typeof h.spotCounts !== 'object' || Array.isArray(h.spotCounts)) h.spotCounts = {};
  if (!Array.isArray(h.giftsGiven)) h.giftsGiven = [];
  if (typeof h.bombsExploded !== 'number' || !Number.isFinite(h.bombsExploded)) {
    h.bombsExploded = typeof state.bombExplosions === 'number' ? state.bombExplosions : 0;
  }
  h.bombsExploded = Math.max(0, Math.trunc(h.bombsExploded));
  if (typeof state.bombExplosions === 'number') h.bombsExploded = Math.max(h.bombsExploded, state.bombExplosions);
  if (!h.v3EventsSeen || typeof h.v3EventsSeen !== 'object' || Array.isArray(h.v3EventsSeen)) h.v3EventsSeen = {};
  if (!h.nicknames || typeof h.nicknames !== 'object' || Array.isArray(h.nicknames)) h.nicknames = {};
  if (!h.nicknameAsked || typeof h.nicknameAsked !== 'object' || Array.isArray(h.nicknameAsked)) h.nicknameAsked = {};
  if (!h.miniGameBest || typeof h.miniGameBest !== 'object' || Array.isArray(h.miniGameBest)) h.miniGameBest = {};
  if (typeof h.mostVisitedSpot !== 'string' || !h.mostVisitedSpot) {
    h.mostVisitedSpot = mostVisitedSpotOf(state) || null;
  }
  return h;
}

function mostVisitedSpotOf(state) {
  const counts = state?.history?.spotCounts;
  if (!counts || typeof counts !== 'object') return null;
  let best = null;
  let bestCount = 0;
  for (const [spot, count] of Object.entries(counts)) {
    if (typeof count === 'number' && count > bestCount) { best = spot; bestCount = count; }
  }
  return best;
}

function recordDateInHistory(state, locationId) {
  const h = ensureHistory(state);
  h.datesCompleted += 1;
  if (locationId) {
    h.spotCounts[locationId] = (typeof h.spotCounts[locationId] === 'number' ? h.spotCounts[locationId] : 0) + 1;
    h.mostVisitedSpot = mostVisitedSpotOf(state);
  }
}

function recordMiniGameBest(state, type, score) {
  const h = ensureHistory(state);
  if (!type || typeof score !== 'number' || !Number.isFinite(score)) return;
  const prev = h.miniGameBest[type];
  const prevScore = typeof prev === 'number' ? prev : (typeof prev?.score === 'number' ? prev.score : -Infinity);
  if (score > prevScore) h.miniGameBest[type] = score;
}

function fillText(text, state, heroineId) {
  if (typeof text !== 'string') return text;
  const name = state?.playerName || '林 悠真';
  let out = text;
  if (out.includes('{nick}')) {
    out = out.split('{nick}').join(getDisplayNameForHeroine(state, heroineId));
  }
  if (out.includes('{player}')) {
    out = out.split('{player}').join(name);
  }
  return out;
}

function formatBeat(beat, state) {
  if (!beat || typeof beat !== 'object') return beat;
  return { ...beat, text: fillText(beat.text, state, beat.charId) };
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
  // V3 heroine theme BGM routing: heroine scenes default to theme_<heroineId>.
  const bgmHeroine = copy.meta.heroineId || copy.meta.meetHeroineId
    || copy.meta.signatureHeroineId || copy.meta.bombHeroineId || null;
  if (!copy.bgm && bgmHeroine && HEROINE_IDS.includes(bgmHeroine)) {
    copy.bgm = `theme_${bgmHeroine}`;
  }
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
    history: {
      bestExamRank: 200, datesCompleted: 0, spotCounts: {}, giftsGiven: [],
      bombsExploded: 0, v3EventsSeen: {}, nicknames: {}, nicknameAsked: {},
      miniGameBest: {}, mostVisitedSpot: null,
    },
    nicknameOffer: null,
    lastStarlightShooterYear: null,
    grad1999: null,
    career2027: null,
    epilogue2027: null,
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
  // ---- V2 -> V3 save migration: telemetry history, cleanly defaulted. ----
  ensureHistory(state);
  if (state.nicknameOffer === undefined) state.nicknameOffer = null;
  if (state.lastStarlightShooterYear === undefined) state.lastStarlightShooterYear = null;
  if (state.grad1999 === undefined) state.grad1999 = null;
  if (state.career2027 === undefined) state.career2027 = null;
  if (state.epilogue2027 === undefined) state.epilogue2027 = null;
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
      state.history.bombsExploded = (state.history.bombsExploded || 0) + 1;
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
      if (rank < state.history.bestExamRank) state.history.bestExamRank = rank;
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

// ---------------------------------------------------------------------------
// V3: nickname system, seasonal/milestone CG events, V3 mini-game resolver
// ---------------------------------------------------------------------------

function playerFirstName(state) {
  const full = String(state?.playerName || '林 悠真').trim();
  const parts = full.split(/\s+/).filter(Boolean);
  if (parts.length > 1) return parts[parts.length - 1];
  if (full.length > 2) return full.slice(1);
  return full || '悠真';
}

function nicknameEventFor(state, heroineId) {
  let ev = NICKNAME_EVENTS?.[heroineId];
  if (typeof ev === 'function') {
    for (const arg of [heroineId, state]) {
      try { const r = ev(arg); if (r && typeof r === 'object') { ev = r; break; } } catch { /* next */ }
    }
  }
  if (!ev || typeof ev !== 'object') return { bg: 'bg_campus_spring', bgm: `theme_${heroineId}`, intro: [], options: [] };
  const copy = clone(ev);
  const out = copy && typeof copy === 'object' ? copy : { ...ev };
  if (Array.isArray(out.intro)) out.intro = formatLines(out.intro, state);
  if (!out.bgm) out.bgm = `theme_${heroineId}`;
  return out;
}

function computeNicknameOffer(state) {
  ensureHistory(state);
  if (state.nicknameOffer?.heroineId && !state.history.nicknameAsked[state.nicknameOffer.heroineId]) {
    return state.nicknameOffer;
  }
  for (const id of HEROINE_IDS) {
    if (state.history.nicknameAsked[id]) continue;
    let eligible = false;
    if (id === 'haruka') {
      eligible = (state.haruka?.actIndex || 0) >= 9;
    } else {
      const rec = state.heroines?.[id];
      eligible = Boolean(rec?.met && rec.affection >= 65 && rec.heartbeat >= 48);
    }
    if (eligible) return { heroineId: id, event: nicknameEventFor(state, id) };
  }
  return null;
}

function refreshNicknameOffer(state) {
  const offer = computeNicknameOffer(state);
  state.nicknameOffer = offer;
  return offer ? { ...offer } : null;
}

export function resolveNicknameChoice(state, heroineId, optionId, customNickname) {
  ensureState(state);
  if (!HEROINE_IDS.includes(heroineId)) {
    return { nickname: state.playerName, lines: [], heroineId: heroineId || null, deltas: { affection: 0, heartbeat: 0 } };
  }
  let ev = NICKNAME_EVENTS?.[heroineId];
  if (typeof ev === 'function') {
    for (const arg of [heroineId, state]) {
      try { const r = ev(arg); if (r && typeof r === 'object') { ev = r; break; } } catch { /* next */ }
    }
  }
  const options = Array.isArray(ev?.options) ? ev.options : [];
  const option = options.find((o) => o && o.id === optionId) || null;
  const expandTemplate = (value) => String(value)
    .split('{playerFirst}').join(playerFirstName(state))
    .split('{player}').join(state.playerName)
    .split('{nick}').join(playerFirstName(state));
  let nickname;
  if (typeof customNickname === 'string' && customNickname.trim()) {
    nickname = expandTemplate(customNickname.trim());
  } else if (option && typeof option.nickname === 'string' && option.nickname) {
    nickname = expandTemplate(option.nickname);
  } else if (optionId === 'keep_name' || optionId === 'keep' || optionId === 'original') {
    nickname = state.playerName;
  } else {
    nickname = state.playerName;
  }
  state.history.nicknames[heroineId] = nickname;
  state.history.nicknameAsked[heroineId] = true;
  const applied = applyHeroineDeltas(state, heroineId, 6, 10);
  if (heroineId !== 'haruka' && state.heroines[heroineId]) {
    resetBombContact(state.heroines[heroineId], state.week);
  }
  if (state.nicknameOffer?.heroineId === heroineId) state.nicknameOffer = null;
  const rawReply = option?.reply || option?.replyLines || option?.lines || null;
  let lines = rawReply
    ? linesFromEntry(rawReply, state, heroineId, null)
    : [];
  if (!lines.length) {
    lines = formatLines([{
      speaker: v3HeroineName(heroineId), charId: heroineId, expr: 'blush',
      text: '{nick}……嗯，这样叫你，我很开心。',
    }], state);
  }
  // Any beat not carrying the heroine as charId may still hold a raw {nick}.
  lines = lines.map((b) => (b && typeof b.text === 'string' && b.text.includes('{nick}')
    ? { ...b, text: b.text.split('{nick}').join(nickname) } : b));
  const deltas = {
    affection: applied.affection, heartbeat: applied.heartbeat,
    affectionDelta: applied.affection, heartbeatDelta: applied.heartbeat,
  };
  return { nickname, lines, heroineId, deltas };
}

function v3SeenKey(heroineId, kind) {
  return `${heroineId}_${kind}`;
}

function heroineAffinityScore(state, id) {
  if (id === 'haruka') return (state.haruka?.affection || 0) + (state.haruka?.heartbeat || 0) * 0.8;
  const rec = state.heroines?.[id];
  return rec ? rec.affection + rec.heartbeat * 0.8 : -1;
}

function highestMetHeroineId(state) {
  let best = null;
  let bestScore = -Infinity;
  for (const id of VISIBLE_HEROINES) {
    if (!state.heroines?.[id]?.met) continue;
    const score = heroineAffinityScore(state, id);
    if (score > bestScore) { bestScore = score; best = id; }
  }
  return best || 'shion';
}

function pickV3Heroine(state, kind) {
  const candidates = [];
  for (const id of VISIBLE_HEROINES) {
    if (!state.heroines?.[id]?.met) continue;
    if (state.history.v3EventsSeen[v3SeenKey(id, kind)] !== undefined) continue;
    candidates.push(id);
  }
  if ((state.haruka?.actIndex || 0) >= 4 && state.history.v3EventsSeen[v3SeenKey('haruka', kind)] === undefined) {
    candidates.push('haruka');
  }
  if (!candidates.length) return null;
  candidates.sort((a, b) => (heroineAffinityScore(state, b) - heroineAffinityScore(state, a))
    || (HEROINE_IDS.indexOf(a) - HEROINE_IDS.indexOf(b)));
  return candidates[0];
}

function triggerV3CgEvent(state, heroineId, kind, triggeredScenes, notes) {
  if (!heroineId || !kind) return null;
  if (state.history.v3EventsSeen[v3SeenKey(heroineId, kind)] !== undefined) return null;
  const raw = V3_CG_EVENTS?.[heroineId]?.[kind];
  const scene = formatScene(
    resolveHeroineScene(raw, state, heroineId, `v3_${heroineId}_${kind}`),
    state, { eventKey: `v3_${kind}`, v3Kind: kind, v3HeroineId: heroineId, heroineId },
  );
  if (!scene.cg) scene.cg = `cg_${heroineId}_${kind}`;
  if (!scene.bgm) scene.bgm = `theme_${heroineId}`;
  state.history.v3EventsSeen[v3SeenKey(heroineId, kind)] = state.week;
  unlockInState(state, scene.cg);
  unlockSceneGallery(state, scene);
  if (triggeredScenes) triggeredScenes.push(scene);
  if (notes) notes.push(scene.title || `v3_${kind}`);
  return scene;
}

function checkV3SeasonalEvents(state, triggeredScenes, notes) {
  const cal = getCalendarInfo(state.week);
  let kind = null;
  if (cal.month === 8 && (cal.weekOfMonth === 2 || cal.weekOfMonth === 3)) kind = 'summer';
  else if ((cal.month === 12 && cal.weekOfMonth === 4) || (cal.month === 1 && cal.weekOfMonth === 1)) kind = 'winter';
  if (!kind) return null;
  const heroineId = pickV3Heroine(state, kind);
  if (!heroineId) return null;
  return triggerV3CgEvent(state, heroineId, kind, triggeredScenes, notes);
}

function checkV3MilestoneEvents(state, triggeredScenes, notes) {
  const keys = seasonalEventsForWeek(state.week).map((e) => e.key);
  let map = null;
  if (keys.includes('school_trip')) map = ['school_trip_kyoto', 'cg_school_trip_kyoto'];
  else if (keys.includes('cultural_festival')) map = ['cultural_festival_stage', 'cg_cultural_festival_stage'];
  else if (keys.includes('club_national')) map = ['club_nationals', 'cg_club_nationals'];
  if (!map) return null;
  const [milestoneKey, cg] = map;
  if (state.history.v3EventsSeen[cg] || state.history.v3EventsSeen[`milestone_${milestoneKey}`]) return null;
  const raw = V3_MILESTONE_CG_EVENTS?.[milestoneKey];
  const scene = formatScene(
    resolveSceneEntry(raw, { state, week: state.week }, `v3_${milestoneKey}`),
    state, { eventKey: `v3_milestone_${milestoneKey}`, milestoneKey, milestoneCg: cg },
  );
  if (!scene.cg) scene.cg = cg;
  state.history.v3EventsSeen[cg] = state.week;
  state.history.v3EventsSeen[`milestone_${milestoneKey}`] = state.week;
  unlockInState(state, cg);
  unlockSceneGallery(state, scene);
  triggeredScenes.push(scene);
  notes.push(scene.title || milestoneKey);
  return scene;
}

function v3MiniGameLines(entry, state, heroineId, fallbackText) {
  if (!entry) return fallbackText ? [{ speaker: '旁白', charId: null, text: fallbackText }] : [];
  if (Array.isArray(entry)) return formatLines(entry, state);
  if (typeof entry === 'function') {
    for (const arg of [heroineId, state, undefined]) {
      try {
        const r = entry(arg);
        if (Array.isArray(r)) return formatLines(r, state);
        if (r && typeof r === 'object' && Array.isArray(r.lines)) return formatLines(r.lines, state);
      } catch { /* try next convention */ }
    }
    return fallbackText ? [{ speaker: '旁白', charId: null, text: fallbackText }] : [];
  }
  if (typeof entry === 'object' && Array.isArray(entry.lines)) return formatLines(entry.lines, state);
  return linesFromEntry(entry, state, heroineId, fallbackText);
}

export function resolveV3MiniGame(state, type, result = {}) {
  ensureState(state);
  const opts = result && typeof result === 'object' ? result : {};
  if (type === 'sports_dash') {
    const scene = resolveSportsDash(state, opts);
    return { type, rank: scene.rank, score: scene.score, deltas: scene.deltas, lines: scene.lines, scene };
  }
  if (type === 'delinquent_battle') {
    const won = typeof opts.won === 'boolean' ? opts.won : opts.rank === 1;
    const scene = resolveDelinquentBattle(state, opts.heroineId || null, { ...opts, won });
    return { type, rank: won ? 1 : 3, score: typeof opts.score === 'number' ? opts.score : (opts.hpRemaining || 0), deltas: scene.deltas, lines: scene.lines, scene };
  }
  const known = ['goldfish_scoop', 'pillow_fight', 'cultural_rhythm', 'starlight_shooter'];
  if (!known.includes(type)) {
    return { type: type || null, rank: 3, score: 0, deltas: { statDelta: {}, affection: 0, heartbeat: 0 }, lines: [] };
  }
  let rank = [1, 2, 3].includes(Number(opts.rank)) ? Number(opts.rank) : null;
  const rawScore = [opts.score, opts.fishCaught, opts.hits, opts.bellsCollected, opts.maxCombo]
    .find((v) => typeof v === 'number' && Number.isFinite(v));
  if (!rank) rank = typeof rawScore === 'number' ? (rawScore >= 80 ? 1 : rawScore >= 40 ? 2 : 3) : 3;
  const score = typeof rawScore === 'number' ? rawScore : ({ 1: 100, 2: 70, 3: 40 }[rank]);
  const heroineId = (typeof opts.heroineId === 'string' && HEROINE_IDS.includes(opts.heroineId)) ? opts.heroineId
    : (typeof state.pendingMiniGame?.heroineId === 'string' && HEROINE_IDS.includes(state.pendingMiniGame.heroineId)
      ? state.pendingMiniGame.heroineId
      : (state.lastDateContext?.heroineId || null));
  const statTables = {
    goldfish_scoop: { 1: { charm: 6, guts: 3, misc: 2 }, 2: { charm: 4, guts: 2 }, 3: { charm: 2, guts: 1 } },
    pillow_fight: { 1: { guts: 6, sports: 5 }, 2: { guts: 4, sports: 3 }, 3: { guts: 2, sports: 1 } },
    cultural_rhythm: { 1: { culture: 7, charm: 5 }, 2: { culture: 5, charm: 3 }, 3: { culture: 2, charm: 1 } },
    starlight_shooter: { 1: { misc: 6, guts: 4, charm: 3 }, 2: { misc: 4, guts: 2, charm: 1 }, 3: { misc: 2, guts: 1 } },
  };
  const heroGains = { 1: [8, 6], 2: [5, 3], 3: [2, 1] }[rank];
  const stats = applyStatDeltas(state, statTables[type][rank]);
  let aff = { affection: 0, heartbeat: 0 };
  if (heroineId) {
    aff = applyHeroineDeltas(state, heroineId, heroGains[0], heroGains[1]);
    if (heroineId !== 'haruka' && state.heroines[heroineId]) resetBombContact(state.heroines[heroineId], state.week);
  } else {
    for (const id of VISIBLE_HEROINES) {
      if (state.heroines[id]?.met) {
        applyHeroineDeltas(state, id, heroGains[0], heroGains[1]);
        resetBombContact(state.heroines[id], state.week);
      }
    }
    aff = { affection: heroGains[0], heartbeat: heroGains[1] };
  }
  recordMiniGameBest(state, type, score);
  if (state.pendingMiniGame?.type === type) state.pendingMiniGame = null;
  state.lastV3MiniGame = { type, rank, score, week: state.week };
  const entry = MINIGAME_SCRIPTS_V3?.[type]?.[`rank${rank}`];
  const lines = v3MiniGameLines(entry, state, heroineId, '小游戏结束了，留下了闪闪发光的回忆。');
  const deltas = {
    statDelta: { ...stats }, ...stats,
    affection: aff.affection, heartbeat: aff.heartbeat,
    affectionDelta: aff.affection, heartbeatDelta: aff.heartbeat,
  };
  return { type, heroineId: heroineId || null, rank, score, deltas, lines };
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

  // V3 mini-game hooks (each seasonal week is distinct from Sports Festival).
  if (!state.pendingMiniGame && weekEvents.some((e) => e.key === 'summer_fireworks')) {
    state.pendingMiniGame = { type: 'goldfish_scoop', year: cal.year, heroineId: highestMetHeroineId(state) };
    notes.push('夏日花火大会的捞金鱼小游戏即将开始！');
  }
  if (!state.pendingMiniGame && ((cal.year === 2 && cal.month === 10 && cal.weekOfMonth === 2)
    || weekEvents.some((e) => e.key === 'school_trip'))) {
    state.pendingMiniGame = { type: 'pillow_fight', year: cal.year, heroineId: highestMetHeroineId(state) };
    notes.push('修学旅行的枕头大战小游戏即将开始！');
  }
  if (!state.pendingMiniGame && ((cal.month === 11 && cal.weekOfMonth === 2)
    || weekEvents.some((e) => e.key === 'cultural_festival'))) {
    state.pendingMiniGame = { type: 'cultural_rhythm', year: cal.year, heroineId: highestMetHeroineId(state) };
    notes.push('文化祭节奏舞台小游戏即将开始！');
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
      pendingMiniGame: null, walkHomeOffer: null, birthdayOffer: null, incomingCall: null, nicknameOffer: null,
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
  checkV3SeasonalEvents(state, triggeredScenes, notes);
  checkV3MilestoneEvents(state, triggeredScenes, notes);
  computeV2WeeklyOffers(state, triggeredScenes, notes);
  checkAllSignatureCGs(state, triggeredScenes);
  checkHarukaAct(state, actionId, triggeredScenes, notes);
  const nicknameOffer = refreshNicknameOffer(state);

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
    nicknameOffer,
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
      v3CgScene: null, v3Scene: null, triggeredScenes: [], starlightShooter: false,
      pendingMiniGame: null, nicknameOffer: null,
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
    recordDateInHistory(state, locationId);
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

  // V3 heartbeat-date CG (once per heroine, affection >= 76).
  let v3CgScene = null;
  if (rec && tier === 'heartbeat' && Math.max(affectionBefore, rec.affection) >= 76) {
    v3CgScene = triggerV3CgEvent(state, heroineId, 'date', null, null);
  }

  // V3 starlight_shooter: ~35% on amusement/cafe dates when no delinquent
  // battle triggered, at most once per school year. The roll is derived
  // from a hash so it never disturbs the save-compatible LCG sequence.
  let starlightShooter = false;
  const calNow = getCalendarInfo(state.week);
  if (rec && (locationId === 'amusement' || locationId === 'cafe')
    && !delinquentEncounter && !state.pendingMiniGame
    && state.lastStarlightShooterYear !== calNow.year) {
    const roll = hashSeed(`${state.seed ?? ''}:${state.week}:${heroineId}:starlight_shooter`) / 4294967296;
    if (roll < 0.35) {
      starlightShooter = true;
      state.pendingMiniGame = { type: 'starlight_shooter', heroineId, locationId, year: calNow.year };
      state.lastStarlightShooterYear = calNow.year;
    }
  }
  const nicknameOffer = refreshNicknameOffer(state);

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
    v3CgScene, v3Scene: v3CgScene,
    triggeredScenes: v3CgScene ? [v3CgScene] : [],
    starlightShooter,
    pendingMiniGame: state.pendingMiniGame ? { ...state.pendingMiniGame } : null,
    nicknameOffer,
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
  if (typeof opts.hpRemaining === 'number') recordMiniGameBest(state, 'delinquent_battle', opts.hpRemaining);
  if (typeof opts.score === 'number') recordMiniGameBest(state, 'delinquent_battle', opts.score);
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
  recordMiniGameBest(state, 'sports_dash', score);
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
  if (giftId) state.history.giftsGiven.push(giftId);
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
  const nicknameOffer = refreshNicknameOffer(state);
  return { replyLines: formatLines(option.replyLines, state), deltas, nicknameOffer };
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

function cleanPathEntry(entry) {
  if (!entry || typeof entry !== 'object') return entry;
  const { match, ...rest } = entry;
  void match;
  return { ...rest };
}

export function evaluateGraduation1999(state) {
  ensureState(state);
  const paths = Array.isArray(GRADUATION_PATHS_1999) ? GRADUATION_PATHS_1999 : [];
  for (const path of paths) {
    if (!path || typeof path !== 'object') continue;
    try {
      if (typeof path.match !== 'function' || path.match(state)) return cleanPathEntry(path);
    } catch { /* a broken matcher never blocks graduation */ }
  }
  const last = paths[paths.length - 1];
  if (last) return cleanPathEntry(last);
  return {
    id: 'normal_college', title: '普通大学', tier: 'C', icon: '🏫', badge: 'C',
    reqDesc: '顺利升学', summary: '顺利升入大学，新篇章开始了。', quote: '毕业快乐，前路明亮。',
  };
}

export function evaluateCareer2027(state, grad1999) {
  ensureState(state);
  const grad = grad1999 || evaluateGraduation1999(state);
  const paths = Array.isArray(MODERN_CAREERS_2027) ? MODERN_CAREERS_2027 : [];
  for (const path of paths) {
    if (!path || typeof path !== 'object') continue;
    try {
      if (typeof path.match !== 'function' || path.match(state, grad)) return cleanPathEntry(path);
    } catch { /* ignore broken matchers */ }
  }
  const last = paths[paths.length - 1];
  if (last) return cleanPathEntry(last);
  return {
    id: 'warm_local_entrepreneur', title: '温暖的本地创业者', eraTag: '2027 · 本地生活',
    icon: '🏠', badge: 'Local', headline: '在家乡开了一家温暖的小店',
    summary: '店门口挂着星樱的旧照片，常有老同学推门进来。',
  };
}

export function getEpilogue2027(state, endingId, grad1999, career2027) {
  ensureState(state);
  let id = typeof endingId === 'string' && endingId ? endingId : 'solo';
  if (id.startsWith('ending_')) id = id.slice('ending_'.length);
  if (!EPILOGUES_2027?.[id]) id = 'solo';
  let entry = EPILOGUES_2027?.[id];
  if (typeof entry === 'function') {
    for (const args of [[state, id, grad1999, career2027], [id], []]) {
      try { const r = entry(...args); if (r && typeof r === 'object') { entry = r; break; } } catch { /* next */ }
    }
  }
  if (!entry || typeof entry !== 'object') entry = fallbackEpilogue(id);
  const copy = { ...entry, id: entry.id || id };
  copy.yearLabel = entry.yearLabel || '2027 · 三十年后';
  copy.cg = entry.cg || (id === 'solo' ? 'cg_epilogue_reunion' : `cg_epilogue_${id}`);
  copy.bgm = entry.bgm || 'epilogue_2027';
  copy.lines = formatLines(Array.isArray(entry.lines) ? entry.lines : [], state);
  return copy;
}

export function buildTimeCapsuleLines(state, heroineId, grad1999, career2027) {
  ensureState(state);
  if (buildTimeCapsuleLinesRaw) {
    try {
      const raw = buildTimeCapsuleLinesRaw(state, heroineId, grad1999, career2027);
      if (Array.isArray(raw) && raw.length) return formatLines(raw, state);
    } catch { /* fall through to the built-in capsule */ }
  }
  const h = state.history;
  const clubLabel = state.clubLabel || CLUB_LABELS[state.club] || '社团';
  const mostSpot = h.mostVisitedSpot || mostVisitedSpotOf(state) || '樱花坡道';
  const nick = heroineId && heroineId !== 'solo' ? getDisplayNameForHeroine(state, heroineId) : state.playerName;
  const speakerName = heroineId && HEROINE_IDS.includes(heroineId) ? v3HeroineName(heroineId) : '旁白';
  const charId = heroineId && HEROINE_IDS.includes(heroineId) ? heroineId : null;
  const lines = [
    { speaker: '旁白', charId: null, expr: 'normal', text: '2027年，1999年埋在樱花树下的星樱时间胶囊，终于被打开了。' },
    { speaker: '旁白', charId: null, expr: 'normal', text: `胶囊里有一张${clubLabel}的合影，还有一张写着“最好的一次考试，第${h.bestExamRank}名”的纸条。` },
    { speaker: speakerName, charId, expr: 'happy', text: `这三年，我们一共出门约会了${h.datesCompleted}次呢，${nick}。` },
    { speaker: '旁白', charId: null, expr: 'normal', text: `去得最多的地方是「${mostSpot}」，胶囊里还夹着一张那里的旧票根。` },
    { speaker: speakerName, charId, expr: 'normal', text: h.bombsExploded > 0 ? `虽然也有过${h.bombsExploded}次差点错过彼此的危机……但我们还是走到了今天。` : '这三年一次危机都没有错过彼此，真的很幸运。' },
    { speaker: speakerName, charId, expr: 'blush', text: grad1999 && career2027 ? `从${grad1999.title}到${career2027.title}——${nick}，谢谢你陪我走这么远。` : `${nick}，谢谢你陪我走这么远。` },
  ];
  return formatLines(lines, state);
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

  // V3: bespoke confession CG + 1999 destination + 2027 career/epilogue.
  const confessionCg = endingId === 'solo' ? 'cg_confession_tree'
    : (CONFESSION_CG_MAP[endingId] || `cg_${endingId}_confession`);
  ending.cg = confessionCg;
  if (ending.scene && typeof ending.scene === 'object') {
    ending.scene = { ...ending.scene, cg: confessionCg };
  }
  const grad1999 = evaluateGraduation1999(state);
  const career2027 = evaluateCareer2027(state, grad1999);
  const epilogue2027 = getEpilogue2027(state, endingId, grad1999, career2027);
  const epilogueCg = epilogue2027.cg || (endingId === 'solo' ? 'cg_epilogue_reunion' : `cg_epilogue_${endingId}`);
  const timeCapsuleLines = buildTimeCapsuleLines(state, endingId, grad1999, career2027);
  const lifeCard = {
    playerName: state.playerName,
    endingId,
    heroineId: endingId === 'solo' ? null : endingId,
    heroineName: endingId === 'solo' ? null : v3HeroineName(endingId),
    nickname: endingId === 'solo' ? state.playerName : getDisplayNameForHeroine(state, endingId),
    club: state.club,
    clubLabel: state.clubLabel || CLUB_LABELS[state.club] || state.club,
    confessionCg,
    epilogueCg,
    grad1999Id: grad1999?.id || null,
    grad1999Title: grad1999?.title || null,
    career2027Id: career2027?.id || null,
    career2027Title: career2027?.title || null,
    grad1999,
    career2027,
    bestExamRank: state.history.bestExamRank,
    datesCompleted: state.history.datesCompleted,
    mostVisitedSpot: state.history.mostVisitedSpot || null,
    giftsGiven: [...state.history.giftsGiven],
    bombsExploded: state.history.bombsExploded,
    miniGameBest: { ...state.history.miniGameBest },
  };
  Object.assign(ending, { grad1999, career2027, epilogue2027, timeCapsuleLines, lifeCard });

  state.graduated = true;
  state.isGraduation = true;
  state.endingId = endingId;
  state.ending = ending;
  state.grad1999 = grad1999;
  state.career2027 = career2027;
  state.epilogue2027 = epilogue2027;
  unlockInState(state, endingId);
  unlockInState(state, `ending_${endingId}`);
  unlockInState(state, ending.cg || 'cg_confession_tree');
  unlockInState(state, 'cg_confession_tree');
  unlockInState(state, confessionCg);
  unlockInState(state, epilogueCg);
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
  // V3: 61 items (52 CGs + 9 endings). Real GALLERY_META_V3 wins when the
  // story module provides it; otherwise the catalog is synthesised here
  // from CG_PATHS, keeping every V2 GALLERY_META id/title intact.
  const base = Array.isArray(GALLERY_META_V3) && GALLERY_META_V3.length
    ? GALLERY_META_V3
    : [
      ...Object.entries(CG_PATHS).map(([id, image]) => ({ id, type: 'cg', title: id, image, desc: '' })),
      ...[...VISIBLE_HEROINES, 'haruka', 'solo'].map((id) => ({
        id: `ending_${id}`, type: 'ending', title: `结局 · ${id}`, image: CG_PATHS.cg_confession_tree, desc: '',
      })),
    ];
  const status = base.map((item) => {
    const unlocked = set.has(item.id)
      || (item.type === 'ending' && typeof item.id === 'string' && item.id.startsWith('ending_')
        && set.has(item.id.slice('ending_'.length)));
    return {
      ...item,
      image: item.image || (item.type === 'cg' ? (CG_PATHS[item.id] || '') : CG_PATHS.cg_confession_tree),
      unlocked,
    };
  });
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
