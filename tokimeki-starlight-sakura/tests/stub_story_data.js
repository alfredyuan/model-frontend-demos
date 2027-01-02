// V2 test stub for js/story_data.js — lives ONLY under tests/.
// The test runner symlinks it to js/story_data.js temporarily and removes it.

const beat = (speaker, charId, text, expr = 'normal') => ({ speaker, charId, expr, text });
const nar = (text) => beat('旁白', null, text);

function scene(id, title, lines, extra = {}) {
  return { id, title, bg: extra.bg || 'bg_campus_spring', lines, ...(extra.cg ? { cg: extra.cg } : {}), ...(extra.cgUnlock ? { cgUnlock: extra.cgUnlock } : {}), ...(extra.choice ? { choice: extra.choice } : {}), ...(extra.meta ? { meta: extra.meta } : {}) };
}
function choice3(idPrefix, goodText) {
  return {
    prompt: '你想怎么做？',
    options: [
      { id: `${idPrefix}_best`, label: '用心回应', affectionDelta: 6, heartbeatDelta: 5, replyLines: [nar(goodText)] },
      { id: `${idPrefix}_mid`, label: '微笑点头', affectionDelta: 3, heartbeatDelta: 2, replyLines: [nar('她开心地笑了。')] },
      { id: `${idPrefix}_low`, label: '心不在焉', affectionDelta: 0, heartbeatDelta: 0, stressDelta: 2, replyLines: [nar('气氛稍微冷了一下。')] },
    ],
  };
}

const CHAR_DEFS = [
  ['shion', '白川 诗音', { month: 4, weekOfMonth: 2 }, ['rose', 'book'], ['spicy_snack'], 'cg_shion_confession', ['park', 'campus'], { affection: 60, heartbeat: 40, stats: { arts: 40, science: 40, culture: 40, sports: 40, charm: 40, misc: 40 } }],
  ['hina', '星野 日向', { month: 6, weekOfMonth: 3 }, ['plush', 'handmade_bento'], ['book'], 'cg_hina_bento', ['park', 'seaside'], { affection: 55, heartbeat: 35, stats: { sports: 60, guts: 40 } }],
  ['kanade', '藤原 奏', { month: 10, weekOfMonth: 1 }, ['book', 'music_box'], ['spicy_snack'], 'cg_kanade_library', ['campus', 'park'], { affection: 55, heartbeat: 35, stats: { arts: 60, culture: 40 } }],
  ['reina', '高岭 玲奈', { month: 12, weekOfMonth: 4 }, ['rose', 'sketchbook'], ['plush'], 'cg_reina_sunset', ['seaside', 'cafe'], { affection: 55, heartbeat: 35, stats: { culture: 60, charm: 40 } }],
  ['akira', '浅井 晶', { month: 9, weekOfMonth: 2 }, ['science_kit', 'book'], ['plush'], 'cg_akira_lab', ['campus', 'aquarium'], { affection: 55, heartbeat: 35, stats: { science: 60, misc: 40 } }],
  ['yukari', '绫濑 紫织', { month: 1, weekOfMonth: 3 }, ['tea_set', 'sketchbook'], ['spicy_snack'], 'cg_yukari_tea', ['cafe', 'shrine'], { affection: 55, heartbeat: 35, stats: { culture: 60, arts: 40 } }],
  ['natsuki', '苍井 夏希', { month: 8, weekOfMonth: 1 }, ['swim_goggles', 'handmade_bento'], ['book'], 'cg_natsuki_pool', ['seaside', 'aquarium'], { affection: 55, heartbeat: 35, stats: { sports: 70, guts: 40 } }],
];

export const CHARACTERS = {};
for (const [id, name, birthdayWeek, favGifts, dislikedGifts, signatureCG, favLocations, confessionReq] of CHAR_DEFS) {
  CHARACTERS[id] = {
    id, name, hidden: false, birthdayWeek, favGifts, dislikedGifts, signatureCG,
    favLocations, dislikedLocations: id === 'shion' ? ['amusement'] : ['shrine'],
    confessionReq,
    unlockRule: { description: `unlock ${id}` },
  };
}
CHARACTERS.haruka = {
  id: 'haruka', name: '雾岛 晴香', hidden: true,
  birthdayWeek: { month: 2, weekOfMonth: 1 }, favGifts: ['music_box'], dislikedGifts: [],
  signatureCG: 'cg_haruka_confession', favLocations: [], dislikedLocations: [],
  confessionReq: { affection: 999, heartbeat: 999, stats: {} }, unlockRule: { description: 'hidden' },
};
CHARACTERS.kenta = { id: 'kenta', name: '佐藤 健太', hidden: false };

export const DATE_SPOTS = ['park', 'seaside', 'amusement', 'campus', 'shrine', 'aquarium', 'cinema', 'cafe']
  .map((id) => ({ id, name: id, desc: `${id} spot` }));

export const GIFTS = [
  { id: 'rose', name: '玫瑰花束', icon: '🌹', category: 'flower', desc: '红玫瑰' },
  { id: 'book', name: '精装诗集', icon: '📖', category: 'book', desc: '精装书' },
  { id: 'chocolate', name: '手工巧克力', icon: '🍫', category: 'food', desc: '巧克力' },
  { id: 'plush', name: '小熊玩偶', icon: '🧸', category: 'toy', desc: '玩偶' },
  { id: 'tea_set', name: '和风茶具', icon: '🍵', category: 'tea', desc: '茶具' },
  { id: 'science_kit', name: '天文望远镜模型', icon: '🔭', category: 'science', desc: '科学套件' },
  { id: 'sketchbook', name: '高级素描本', icon: '🎨', category: 'art', desc: '素描本' },
  { id: 'swim_goggles', name: '竞速泳镜', icon: '🥽', category: 'sports', desc: '泳镜' },
  { id: 'music_box', name: '樱花音乐盒', icon: '🎵', category: 'music', desc: '音乐盒' },
  { id: 'handmade_bento', name: '手作便当', icon: '🍱', category: 'food', desc: '便当' },
  { id: 'spicy_snack', name: '激辣仙贝', icon: '🌶️', category: 'food', desc: '辣味零食' },
];

export const OPENING_SCENE = scene('opening', '樱花坡道', [nar('{player}转入星樱学园。'), beat('白川 诗音', 'shion', '你好，我是白川诗音。', 'happy')]);

function makeMeet(id) {
  const name = CHARACTERS[id].name;
  return scene(`meet_${id}`, `相遇 · ${name}`, [nar(`第一次遇见${name}。`), beat(name, id, '请多关照。', 'happy')]);
}
export const MEET_SCENES = {};
export const PHONE_RESPONSES = {};
export const WALK_HOME_SCRIPTS = {};
export const BIRTHDAY_SCENES = {};
export const INCOMING_CALLS = {};
export const POST_DATE_WALK = {};
export const DATE_SCENES = {};
export const SIGNATURE_CG_EVENTS = {};

const LOC_BG = { park: 'bg_park_date', seaside: 'bg_seaside_sunset', amusement: 'bg_amusement_park', campus: 'bg_campus_spring', shrine: 'bg_shrine_winter', aquarium: 'bg_aquarium', cinema: 'bg_cinema', cafe: 'bg_cafe_street' };

for (const [id, name] of CHAR_DEFS.map((d) => [d[0], d[1]])) {
  MEET_SCENES[id] = makeMeet(id);
  PHONE_RESPONSES[id] = {
    accept: [beat(name, id, '嗯……好呀，那周日见！', 'happy')],
    shyAccept: [beat(name, id, '诶……我、我看看……应该可以。', 'blush')],
    decline: [beat(name, id, '对不起，那天我可能有点事……下次吧。', 'sad')],
    busy: [beat(name, id, '现在有点忙，晚点再说好吗？')],
  };
  WALK_HOME_SCRIPTS[id] = {
    invite: [beat(name, id, '你也往这边走吗？', 'normal')],
    accept: [beat(name, id, '嗯，一起走吧。', 'happy'), nar('两人并肩走在夕阳下。')],
    shyAccept: [beat(name, id, '……嗯，那就走到车站吧。', 'blush')],
    decline: [beat(name, id, '我还有点事，先走啦。', 'sad')],
  };
  BIRTHDAY_SCENES[id] = {
    intro: [nar(`今天是${name}的生日。`)],
    great: [beat(name, id, '哇……我最喜欢这个了！谢谢你！', 'happy')],
    ok: [beat(name, id, '谢谢你，我很开心。', 'happy')],
    awkward: [beat(name, id, '啊……这个……谢谢。', 'sad')],
  };
  INCOMING_CALLS[id] = {
    intro: [beat(name, id, '周末……要一起出去吗？', 'blush')],
    acceptReply: [beat(name, id, '真的吗？那周日见！', 'happy')],
    declineReply: [beat(name, id, '这样啊……那下次吧。', 'sad')],
  };
  POST_DATE_WALK[id] = {
    prompt: [beat(name, id, '回去的路……能一起走吗？', 'blush')],
    yesLines: [beat(name, id, '嗯……谢谢你陪我。', 'happy'), nar('晚风里，两人的影子靠得很近。')],
    noLines: [beat(name, id, '那……下次见。', 'sad')],
  };
  SIGNATURE_CG_EVENTS[id] = scene(
    `signature_${id}`, `特别时刻 · ${name}`,
    [beat(name, id, '这一刻，我只想让你看见。', 'blush'), nar('（特别CG解锁）')],
    { cgUnlock: CHARACTERS[id].signatureCG, cg: CHARACTERS[id].signatureCG },
  );
  DATE_SCENES[id] = {};
  for (const loc of Object.keys(LOC_BG)) {
    DATE_SCENES[id][loc] = {};
    for (const tier of ['friendly', 'heartbeat']) {
      DATE_SCENES[id][loc][tier] = {
        id: `date_${id}_${loc}_${tier}`, title: `${name} · ${loc}`,
        bg: LOC_BG[loc], meta: { outfit: 'casual', tier },
        lines: [beat(name, id, tier === 'heartbeat' ? '和你在一起，心跳好快……' : '今天天气真好。', tier === 'heartbeat' ? 'blush' : 'happy'), nar('{player}和她度过了愉快的时光。')],
        choice: choice3(`date_${id}_${loc}_${tier}`, '她笑得格外开心。'),
      };
    }
  }
}

export function getDateScene(heroineId, locationId, tier) {
  const entry = DATE_SCENES[heroineId]?.[locationId];
  if (!entry) return null;
  if (entry.friendly || entry.heartbeat) return entry[tier] || entry.friendly;
  return entry;
}

const seasonal = (id, title) => scene(id, title, [nar(`${title}。`)]);
export const SEASONAL_EVENTS = {
  sports_festival: seasonal('sports_festival', '体育祭'),
  exam_top: seasonal('exam_top', '考试 · 优异'),
  exam_mid: seasonal('exam_mid', '考试 · 中等'),
  exam_low: seasonal('exam_low', '考试 · 待努力'),
  summer_fireworks: seasonal('summer_fireworks', '夏日花火'),
  school_trip: seasonal('school_trip', '修学旅行'),
  cultural_festival: seasonal('cultural_festival', '文化祭'),
  christmas_party: seasonal('christmas_party', '圣诞派对'),
  new_year_shrine: seasonal('new_year_shrine', '新年参拜'),
  valentine_choco: seasonal('valentine_choco', '情人节巧克力'),
  valentine_haruka_locker: seasonal('valentine_haruka_locker', '鞋柜里的巧克力'),
  club_summer_camp: seasonal('club_summer_camp', '社团夏日合宿'),
  club_national_win: seasonal('club_national_win', '全国大赛 · 优胜'),
  club_national_try: seasonal('club_national_try', '全国大赛 · 奋战'),
};

export const BOMB_SCRIPTS = { defused: {}, exploded: {} };
for (const [id, name] of CHAR_DEFS.map((d) => [d[0], d[1]])) {
  BOMB_SCRIPTS.defused[id] = [beat(name, id, '你终于来找我了……', 'blush')];
  BOMB_SCRIPTS.exploded[id] = scene(`bomb_exploded_${id}`, '炸弹爆炸', [beat(name, id, '你一直都不理我……', 'sad')]);
}

export const HARUKA_ACTS = Array.from({ length: 12 }, (_, i) => {
  const n = i + 1;
  const base = scene(`haruka_act${n}`, `晴香 · 第${n}幕`, [
    nar(`（晴香的身影第${n}次出现在转角。）`),
    beat('雾岛 晴香', 'haruka', n === 1 ? '啊……对不起，撞到你了。' : '又是……你啊。', n === 1 ? 'blush' : 'normal'),
  ], n === 1 ? { cg: 'cg_haruka_hallway', cgUnlock: 'cg_haruka_hallway' } : {});
  if (n === 5) base.lines[0] = { ...base.lines[0], outfit: 'casual' };
  if (n === 12) {
    base.choice = {
      prompt: '樱花树下，她轻声问：毕业那天，你会等我吗？',
      options: [
        { id: 'promise_wait', label: '等她——毕业那天去樱花树下等她', replyLines: [beat('雾岛 晴香', 'haruka', '……嗯，约定好了。', 'blush')] },
        { id: 'look_away', label: '移开视线', replyLines: [nar('你移开了视线。')] },
      ],
    };
  }
  return base;
});

export const KENTA_INTEL_LINES = {
  intro: [beat('佐藤 健太', 'kenta', '情报就交给我吧！')],
  harukaRumor: '听说走廊那个转学生，总在偷偷看你……',
  moodLabel: null,
};

export const ENDINGS = {};
for (const [id, name] of CHAR_DEFS.map((d) => [d[0], d[1]])) {
  ENDINGS[id] = {
    id, title: `传说之樱 · ${name}`, subtitle: '', heroineId: id,
    cg: CHARACTERS[id].signatureCG, epilogue: `${name}的未来。`,
    scene: scene(`ending_${id}`, `传说之樱 · ${name}`, [beat(name, id, '我喜欢你。', 'blush'), nar('樱花飞舞。')], { cg: CHARACTERS[id].signatureCG, bg: 'bg_title_tree' }),
  };
}
ENDINGS.haruka = {
  id: 'haruka', title: '传说之樱 · 晴香', subtitle: '', heroineId: 'haruka', cg: 'cg_haruka_confession', epilogue: '晴香的未来。',
  scene: scene('ending_haruka', '传说之樱 · 晴香', [beat('雾岛 晴香', 'haruka', '三年了……终于能说出口。', 'blush')], { cg: 'cg_haruka_confession', bg: 'bg_title_tree' }),
};
ENDINGS.solo = {
  id: 'solo', title: '各自的春天', subtitle: '', heroineId: null, cg: 'cg_confession_tree', epilogue: '新的春天。',
  scene: scene('ending_solo', '各自的春天', [nar('各自的春天。')], { bg: 'bg_title_tree' }),
};

const CG_TITLES = Object.keys({
  cg_haruka_hallway: 1, cg_confession_tree: 1, cg_shion_confession: 1, cg_hina_bento: 1,
  cg_kanade_library: 1, cg_reina_sunset: 1, cg_akira_lab: 1, cg_yukari_tea: 1, cg_natsuki_pool: 1, cg_haruka_confession: 1,
});
export const GALLERY_META = [
  ...CG_TITLES.map((id) => ({ id, type: 'cg', title: id, image: `assets/cg/${id}.webp`, desc: '' })),
  ...['shion', 'hina', 'kanade', 'reina', 'akira', 'yukari', 'natsuki', 'haruka', 'solo']
    .map((id) => ({ id: `ending_${id}`, type: 'ending', title: `结局 · ${id}`, image: 'assets/cg/cg_confession_tree.webp', desc: '' })),
];

export const DELINQUENT_BATTLE_SCRIPTS = {
  intro: (heroineId) => scene(`delinquent_intro_${heroineId}`, '不良少年', [nar('几个不良少年挡住了路！'), beat(CHARACTERS[heroineId]?.name || '她', heroineId, '小、小心……', 'sad')]),
  win: (heroineId) => scene(`delinquent_win_${heroineId}`, '挺身而出', [beat(CHARACTERS[heroineId]?.name || '她', heroineId, '你……好帅。', 'blush'), nar('不良少年落荒而逃。')]),
  loseInfirmary: (heroineId) => scene(`delinquent_lose_${heroineId}`, '保健室', [beat(CHARACTERS[heroineId]?.name || '她', heroineId, '别逞强啦……我来照顾你。', 'blush'), nar('保健室里，她笨拙地为你贴上创可贴。')]),
};

export const SPORTS_DASH_SCRIPTS = {
  intro: scene('sports_dash_intro', '体育祭短跑', [nar('100米短跑即将开始！')]),
  rank1: scene('sports_dash_rank1', '短跑 · 第一', [nar('冲线！第一名！')]),
  rank2: scene('sports_dash_rank2', '短跑 · 第二', [nar('第二名冲线！')]),
  rank3: scene('sports_dash_rank3', '短跑 · 第三', [nar('拼尽全力冲线。')]),
};

// V2 merged aliases (Section 2 aggregator names)
export const WALK_HOME = WALK_HOME_SCRIPTS;
