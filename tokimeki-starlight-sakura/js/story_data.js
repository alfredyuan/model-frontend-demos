// 《星樱回忆 · 三年之约》V3 剧本数据聚合器
// 契约：CONTRACTS_V2.md 第 2 节、CONTRACTS_V3.md 第 4 节。正文都在 js/data/*，这里只负责合并与导出。
// 追加新角色时：新建一份 dates_*.js，在下方各个 merge 处加上对应的表即可。

import {
  CHARACTERS,
  DATE_SPOTS,
  GIFTS,
  OPENING_SCENE,
  KENTA_INTEL_LINES,
  BOMB_SCRIPTS,
} from './data/cast_core.js';
import {
  MEET_SCENES_A,
  PHONE_RESPONSES_A,
  WALK_HOME_A,
  BIRTHDAY_SCENES_A,
  INCOMING_CALLS_A,
  POST_DATE_WALK_A,
  DATE_SCENES_A,
} from './data/dates_a.js';
import {
  MEET_SCENES_B,
  PHONE_RESPONSES_B,
  WALK_HOME_B,
  BIRTHDAY_SCENES_B,
  INCOMING_CALLS_B,
  POST_DATE_WALK_B,
  DATE_SCENES_B,
} from './data/dates_b.js';
import {
  SEASONAL_EVENTS,
  SIGNATURE_CG_EVENTS,
  DELINQUENT_BATTLE_SCRIPTS,
  SPORTS_DASH_SCRIPTS,
  HARUKA_ACTS,
  ENDINGS,
} from './data/events_endings.js';
import {
  CONFESSION_CG_MAP,
  V3_CG_EVENTS,
  V3_MILESTONE_CG_EVENTS,
  NICKNAME_EVENTS,
  MINIGAME_SCRIPTS_V3,
  GRADUATION_PATHS_1999,
  MODERN_CAREERS_2027,
  EPILOGUES_2027,
  buildTimeCapsuleLines,
  GALLERY_META_V3,
} from './data/v3_content.js';

const MEET_SCENES = { ...MEET_SCENES_A, ...MEET_SCENES_B };
const PHONE_RESPONSES = { ...PHONE_RESPONSES_A, ...PHONE_RESPONSES_B };
const WALK_HOME_SCRIPTS = { ...WALK_HOME_A, ...WALK_HOME_B };
const BIRTHDAY_SCENES = { ...BIRTHDAY_SCENES_A, ...BIRTHDAY_SCENES_B };
const INCOMING_CALLS = { ...INCOMING_CALLS_A, ...INCOMING_CALLS_B };
const POST_DATE_WALK = { ...POST_DATE_WALK_A, ...POST_DATE_WALK_B };
// DATE_SCENES[heroineId][locationId] => { friendly, heartbeat }
const DATE_SCENES = { ...DATE_SCENES_A, ...DATE_SCENES_B };

/**
 * 取一幕约会。缺少指定 tier 时退回 friendly；角色或地点不存在时返回 null。
 * @param {string} heroineId
 * @param {string} locationId
 * @param {'friendly' | 'heartbeat'} [tier]
 */
const getDateScene = (heroineId, locationId, tier = 'friendly') => {
  const scenes = DATE_SCENES[heroineId]?.[locationId];
  return scenes?.[tier] ?? scenes?.friendly ?? null;
};

export {
  // V1
  CHARACTERS,
  DATE_SPOTS,
  OPENING_SCENE,
  MEET_SCENES,
  PHONE_RESPONSES,
  DATE_SCENES,
  SEASONAL_EVENTS,
  BOMB_SCRIPTS,
  HARUKA_ACTS,
  KENTA_INTEL_LINES,
  ENDINGS,
  GALLERY_META_V3 as GALLERY_META, // V3 起为 61 项，包含 V2 的全部 19 个 id
  // V2
  GIFTS,
  WALK_HOME_SCRIPTS,
  BIRTHDAY_SCENES,
  INCOMING_CALLS,
  POST_DATE_WALK,
  SIGNATURE_CG_EVENTS,
  DELINQUENT_BATTLE_SCRIPTS,
  SPORTS_DASH_SCRIPTS,
  getDateScene,
  // V3
  CONFESSION_CG_MAP,
  V3_CG_EVENTS,
  V3_MILESTONE_CG_EVENTS,
  NICKNAME_EVENTS,
  MINIGAME_SCRIPTS_V3,
  GRADUATION_PATHS_1999,
  MODERN_CAREERS_2027,
  EPILOGUES_2027,
  buildTimeCapsuleLines,
  GALLERY_META_V3,
};
