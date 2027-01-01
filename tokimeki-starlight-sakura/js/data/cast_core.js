// 《星樱回忆 · 三年之约》V2 · 角色与核心数据
// 契约：CONTRACTS_V2.md 第 1–2 节。纯 ESM，零外部依赖。
// 文本中的 `{player}` 由运行时替换为主角姓名。

// ───────────────────────── 0. 书写工具 ─────────────────────────
// 供 js/data/* 共用；js/story_data.js 不再对外导出这些工具。

export const NAMES = {
  shion: '白川 诗音',
  hina: '朝仓 阳菜',
  kanade: '如月 奏',
  reina: '橘 玲奈',
  akira: '浅井 晶',
  yukari: '绫濑 紫织',
  natsuki: '苍井 夏希',
  haruka: '雾岛 晴香',
  kenta: '早川 健太',
};

export const say = (charId, expr, text, extra = {}) => ({ speaker: NAMES[charId], charId, expr, text, ...extra });
export const narr = (text, extra = {}) => ({ speaker: '旁白', charId: null, text, ...extra });
export const me = (text, extra = {}) => ({ speaker: '{player}', charId: null, text, ...extra });
export const voice = (speaker, text, extra = {}) => ({ speaker, charId: null, text, ...extra });

const speakerOf = (charId) => (expr, text, extra) => say(charId, expr, text, extra);
export const shion = speakerOf('shion');
export const hina = speakerOf('hina');
export const kanade = speakerOf('kanade');
export const reina = speakerOf('reina');
export const akira = speakerOf('akira');
export const yukari = speakerOf('yukari');
export const natsuki = speakerOf('natsuki');
export const haruka = speakerOf('haruka');
export const kenta = (text, extra) => say('kenta', 'normal', text, extra);

// 给一组台词统一挂上同一张 CG；单句自带的 cg 优先。
export const withCG = (cg, beats) => beats.map((beat) => ({ cg, ...beat }));

// ───────────────────────── 1. 角色 ─────────────────────────
// unlockRule：满足 anyOf 中任意一组即可相识；组内所有条件须同时成立。

export const CHARACTERS = {
  shion: {
    id: 'shion',
    name: NAMES.shion,
    reading: 'しらかわ しおん',
    title: '隔壁家的优等生',
    birthday: '5月14日',
    bloodType: 'A',
    club: '学生会',
    hidden: false,
    themeColor: '#d6455d',
    tagline: '“我会等你的。不过，我不会为你走慢哦。”',
    bio: '与你隔着一道矮篱笆长大的青梅竹马。成绩、运动、待人接物都无可挑剔，是全校仰望的学生会之星。只有你还记得，她小时候怕打雷，会抱着枕头敲你家的窗。她对自己严格，对你也一样——因为她一直相信，你能走到她身边来。',
    birthdayWeek: { month: 5, weekOfMonth: 2 },
    favGifts: ['hair_ribbon', 'fountain_pen'],
    dislikedGifts: ['perfume', 'circuit_kit'],
    signatureCG: 'cg_shion_confession',
    unlockRule: { anyOf: [{ start: true }], hint: '开学第一天便在身边' },
    favLocations: ['park', 'shrine', 'cafe'],
    dislikedLocations: ['amusement'],
    statWeights: { arts: 1, science: 1, culture: 1, sports: 1, misc: 0.8, charm: 1 },
    confessionReq: {
      affection: 80,
      heartbeat: 65,
      stats: { arts: 110, science: 110, culture: 100, sports: 100, misc: 90, charm: 110 },
    },
  },
  hina: {
    id: 'hina',
    name: NAMES.hina,
    reading: 'あさくら ひな',
    title: '操场边的小太阳',
    birthday: '8月7日',
    bloodType: 'O',
    club: '田径社（经理）',
    hidden: false,
    themeColor: '#f08a3c',
    tagline: '“加油这两个字，我说多少遍都不会腻！”',
    bio: '田径社的经理，书包里永远装着创可贴、盐渍柠檬和多捏的一个饭团。她不在乎谁跑第一，只在乎谁跑到了最后。总在为别人鼓掌的她，偶尔也会想：有没有一个人，会回头看看鼓掌的自己呢？',
    birthdayWeek: { month: 8, weekOfMonth: 1 },
    favGifts: ['sports_towel', 'koala_plush'],
    dislikedGifts: ['perfume', 'fountain_pen'],
    signatureCG: 'cg_hina_bento',
    unlockRule: { anyOf: [{ stats: { sports: 28 } }, { club: 'track' }], hint: '运动达到 28，或加入田径社' },
    favLocations: ['park', 'amusement'],
    dislikedLocations: ['campus'],
    statWeights: { sports: 1.6, guts: 1.5, club: 0.8 },
    confessionReq: { affection: 70, heartbeat: 55, stats: { sports: 120, guts: 110 } },
  },
  kanade: {
    id: 'kanade',
    name: NAMES.kanade,
    reading: 'きさらぎ かなで',
    title: '图书馆靠窗的诗',
    birthday: '11月23日',
    bloodType: 'AB',
    club: '文学社',
    hidden: false,
    themeColor: '#4b5fa8',
    tagline: '“有些话太轻了……要夹在书页里，才不会被风吹走。”',
    bio: '总坐在图书馆最里侧靠窗位置的文学社少女。说话轻得像翻书声，写下的句子却烫得惊人。她习惯躲在镜片和诗集后面看世界，直到有人在借书卡上，把名字写在了她的名字下面。',
    birthdayWeek: { month: 11, weekOfMonth: 4 },
    favGifts: ['poetry_book', 'fountain_pen'],
    dislikedGifts: ['perfume', 'sports_towel'],
    signatureCG: 'cg_kanade_library',
    unlockRule: { anyOf: [{ stats: { arts: 28 } }, { club: 'literature' }], hint: '文科达到 28，或加入文学社' },
    favLocations: ['campus', 'park', 'cinema'],
    dislikedLocations: ['amusement'],
    statWeights: { arts: 1.6, culture: 1.3, misc: 0.5 },
    confessionReq: { affection: 75, heartbeat: 60, stats: { arts: 130, culture: 105 } },
  },
  reina: {
    id: 'reina',
    name: NAMES.reina,
    reading: 'たちばな れいな',
    title: '美术社的流行风向标',
    birthday: '7月20日',
    bloodType: 'B',
    club: '美术社',
    hidden: false,
    themeColor: '#c99a2e',
    tagline: '“普通？那可是我的字典里唯一被涂掉的词哦。”',
    bio: '走到哪里，哪里就像杂志内页的美术社少女。爱捉弄人，爱新鲜事，随身带着速写本和一次性相机。大家都觉得她耀眼又潇洒，却很少有人发现，她的速写本里画的全是别人，唯独没有一张自己的脸。',
    birthdayWeek: { month: 7, weekOfMonth: 3 },
    favGifts: ['watercolor', 'perfume', 'mix_tape'],
    dislikedGifts: ['fountain_pen', 'sports_towel'],
    signatureCG: 'cg_reina_sunset',
    unlockRule: { anyOf: [{ stats: { culture: 26 } }, { stats: { charm: 26 } }, { club: 'art' }], hint: '艺术修养或魅力达到 26，或加入美术社' },
    favLocations: ['amusement', 'seaside'],
    dislikedLocations: ['shrine'],
    statWeights: { culture: 1.3, charm: 1.5, misc: 1 },
    confessionReq: { affection: 75, heartbeat: 65, stats: { culture: 110, charm: 120, misc: 90 } },
  },
  akira: {
    id: 'akira',
    name: NAMES.akira,
    reading: 'あさい あきら',
    title: '第二理科室的天才发明家',
    birthday: '10月12日',
    bloodType: 'AB',
    club: '科学部（部长兼唯一的正式社员）',
    hidden: false,
    themeColor: '#2f9e8f',
    tagline: '“哼哼哼……为本天才的伟大实验，献出你的星期天吧！”',
    bio: '霸占第二理科室的科学部部长，自称“二十一世纪的支配者”。白大褂口袋里塞满电阻、螺丝和吃了一半的能量饼干，一年炸掉过三次窗玻璃。父母是常年驻外的研究员，七岁那年，她造出了第一台会说“欢迎回家”的机器。她能算出彗星的轨道，却算不出该怎么开口说一句“陪陪我”。',
    birthdayWeek: { month: 10, weekOfMonth: 2 },
    favGifts: ['circuit_kit', 'koala_plush'],
    dislikedGifts: ['poetry_book', 'hair_ribbon'],
    signatureCG: 'cg_akira_lab',
    unlockRule: { anyOf: [{ stats: { science: 28 } }, { club: 'science' }], hint: '理科达到 28，或加入科学部' },
    favLocations: ['campus', 'amusement'],
    dislikedLocations: ['shrine'],
    statWeights: { science: 1.8, misc: 1, guts: 0.6 },
    confessionReq: { affection: 75, heartbeat: 60, stats: { science: 135, misc: 95 } },
  },
  yukari: {
    id: 'yukari',
    name: NAMES.yukari,
    reading: 'あやせ ゆかり',
    title: '慢半拍的古都风千金',
    birthday: '6月17日',
    bloodType: 'O',
    club: '茶道部・弓道部',
    hidden: false,
    themeColor: '#8a5fb0',
    tagline: '“不着急呀——。茶，要等它自己凉到刚刚好呢。”',
    bio: '茶道世家绫濑流的独生女，说话走路都比别人慢半拍，打一通电话能把红茶泡成凉茶。可一旦握起弓，她的眼神会静得让整座道场屏住呼吸。从小到大，穿什么、学什么、几点回家，家里全都定好了。所以她才总是慢慢地走：走得慢一点，属于自己的时间，就会长一点。',
    birthdayWeek: { month: 6, weekOfMonth: 3 },
    favGifts: ['wagashi', 'hair_ribbon'],
    dislikedGifts: ['perfume', 'circuit_kit'],
    signatureCG: 'cg_yukari_tea',
    unlockRule: {
      anyOf: [{ stats: { culture: 32 } }, { stats: { arts: 32, guts: 24 } }],
      hint: '艺术修养达到 32，或文科达到 32 且毅力达到 24',
    },
    favLocations: ['shrine', 'park'],
    dislikedLocations: ['cinema'],
    statWeights: { culture: 1.6, arts: 1.1, guts: 0.8 },
    confessionReq: { affection: 75, heartbeat: 60, stats: { culture: 130, arts: 100, guts: 90 } },
  },
  natsuki: {
    id: 'natsuki',
    name: NAMES.natsuki,
    reading: 'あおい なつき',
    title: '追着浪花跑的王牌',
    birthday: '9月12日',
    bloodType: 'B',
    club: '游泳部（兼田径社外援）',
    hidden: false,
    themeColor: '#2b8fd6',
    tagline: '“别在岸上发呆啦！水里可舒服了，下来！”',
    bio: '游泳部的绝对王牌，田径社缺人时也会被借去跑接力。爽快、仗义、走路带风，情人节收到的巧克力比全校男生都多，大家叫她“星樱的王子”。她总是笑着挥手接受。只有更衣柜最里面那只软乎乎的海豚玩偶知道：王子偶尔，也想当一次被人温柔对待的女孩子。',
    birthdayWeek: { month: 9, weekOfMonth: 2 },
    favGifts: ['sports_towel', 'mix_tape'],
    dislikedGifts: ['poetry_book', 'perfume'],
    signatureCG: 'cg_natsuki_pool',
    unlockRule: {
      anyOf: [{ stats: { sports: 35 } }, { season: 'summer', year: 1 }],
      hint: '运动达到 35，或迎来第一年的夏天',
    },
    favLocations: ['seaside', 'aquarium'],
    dislikedLocations: ['cafe'],
    statWeights: { sports: 1.8, guts: 1.2, charm: 0.6 },
    confessionReq: { affection: 72, heartbeat: 58, stats: { sports: 135, guts: 115 } },
  },
  haruka: {
    id: 'haruka',
    name: NAMES.haruka,
    reading: 'きりしま はるか',
    title: '走廊里的考拉发夹',
    birthday: '3月9日',
    bloodType: 'O',
    club: '无（放学后总说“刚好路过”）',
    hidden: true,
    themeColor: '#b9794a',
    tagline: '“对、对不起，打错了……！”',
    bio: '同年级不同班的女生，焦糖色的短发上别着一只小考拉。走廊、图书馆、深夜的电话线那头——她总是刚好出现，又总是慌慌张张地跑开。考拉一旦抱住一棵树，就不会轻易松手。她喜欢一个人，也是这样。',
    birthdayWeek: { month: 3, weekOfMonth: 2 },
    favGifts: ['koala_plush', 'mix_tape'],
    dislikedGifts: ['perfume', 'circuit_kit'],
    signatureCG: 'cg_haruka_confession',
    unlockRule: { anyOf: [], hint: '？？？' },
    favLocations: ['seaside', 'shrine', 'aquarium'],
    dislikedLocations: [],
    statWeights: {},
    // 隐藏线由偶遇进度（actIndex）判定，不设好感与属性门槛。
    confessionReq: { affection: 0, heartbeat: 0, stats: {} },
  },
  kenta: {
    id: 'kenta',
    name: NAMES.kenta,
    reading: 'はやかわ けんた',
    title: '星樱第一情报员（自称）',
    birthday: '9月1日',
    bloodType: 'B',
    club: '回家社（名誉社长）',
    hidden: false,
    themeColor: '#3d7ea6',
    tagline: '“兄弟，你的青春就包在我的小本本上了！”',
    bio: '入学第一天就勾着你肩膀自称“死党”的刺猬头。口袋里有一本写满女生生日的情报手册，自己却从没收到过一块巧克力。嘴上不着调，可每次你搞砸的时候，第一个打来电话的总是他。',
    favLocations: ['amusement'],
    dislikedLocations: ['campus'],
    statWeights: {},
    confessionReq: { affection: 0, heartbeat: 0, stats: {} },
  },
};

// ───────────────────────── 2. 约会地点 ─────────────────────────

export const DATE_SPOTS = [
  {
    id: 'park',
    name: '湖畔植物公园',
    bg: 'bg_park_date',
    seasonBonus: ['spring', 'autumn'],
    desc: '木桥横过湖面，温室里有全县最老的山茶。适合慢慢走、慢慢说话。',
  },
  {
    id: 'seaside',
    name: '星樱落日海滨',
    bg: 'bg_seaside_sunset',
    seasonBonus: ['summer'],
    desc: '沿着防波堤一直走到白色灯塔，刚好赶得上太阳沉进海里。',
  },
  {
    id: 'amusement',
    name: '海滨复古游乐园',
    bg: 'bg_amusement_park',
    seasonBonus: ['spring', 'summer'],
    desc: '摩天轮转一圈十二分钟。据说有人用这十二分钟，说完了一辈子的话。',
  },
  {
    id: 'campus',
    name: '学园图书馆',
    bg: 'bg_classroom',
    seasonBonus: ['autumn', 'winter'],
    desc: '假日的校舍空荡荡的，只剩窗外的海，和铅笔划过纸面的声音。',
  },
  {
    id: 'shrine',
    name: '山丘星樱神社',
    bg: 'bg_shrine_winter',
    seasonBonus: ['winter'],
    desc: '一百零八级石阶尽头的小神社。黄昏点灯以后，整座小镇都在脚下。',
  },
  {
    id: 'aquarium',
    name: '海滨海底水族馆',
    bg: 'bg_aquarium',
    seasonBonus: ['summer', 'winter'],
    desc: '二十米长的海底隧道，鱼群从头顶游过。光是蓝色的，说话会不自觉地变小声。',
  },
  {
    id: 'cinema',
    name: '复古星空电影院',
    bg: 'bg_cinema',
    seasonBonus: ['autumn', 'winter'],
    desc: '天花板画满星座的老影院。开场前灯一暗，头顶的星星就会亮起来。',
  },
  {
    id: 'cafe',
    name: '海岸商业街咖啡馆',
    bg: 'bg_cafe_street',
    seasonBonus: ['spring', 'autumn'],
    desc: '红砖路尽头的小店，唱片机总放着老爵士。奶油苏打上的樱桃，每杯只有一颗。',
  },
];

// ───────────────────────── 3. 生日礼物 ─────────────────────────

export const GIFTS = [
  { id: 'hair_ribbon', name: '绸缎发带', icon: '🎀', category: '饰品', desc: '老和服店用余料做的发带，在光下会泛出一层很淡的花纹。' },
  { id: 'sports_towel', name: '刺绣运动毛巾', icon: '🧣', category: '运动', desc: '厚实又吸水，角落里可以绣上名字。擦汗、擦眼泪都合适。' },
  { id: 'poetry_book', name: '布面旧诗集', icon: '📖', category: '书籍', desc: '旧书街淘来的初版，空白处还留着前任主人的铅笔批注。' },
  { id: 'watercolor', name: '二十四色固体水彩', icon: '🎨', category: '美术', desc: '铁盒装的进口颜料，打开盖子，像打开一小块彩虹。' },
  { id: 'circuit_kit', name: '电子元件组装套件', icon: '🔧', category: '科学', desc: '电容、马达、发光二极管一应俱全。说明书写着“成品由您决定”。' },
  { id: 'wagashi', name: '手作和果子礼盒', icon: '🍡', category: '点心', desc: '商店街老铺当天现做的，六只小点心，每一只都是不同的花。' },
  { id: 'mix_tape', name: '自录精选磁带', icon: '📼', category: '音乐', desc: '守着收音机录了三个晚上，曲目是手写的。B 面最后还留着一小段空白。' },
  { id: 'koala_plush', name: '考拉毛绒玩偶', icon: '🐨', category: '玩偶', desc: '怀里抱着一截布做的小树枝，怎么拽都不松手。' },
  { id: 'perfume', name: '百货公司名牌香水', icon: '🌹', category: '时尚', desc: '柜台小姐极力推荐的大人香氛。瓶子很漂亮，味道也很有存在感。' },
  { id: 'fountain_pen', name: '深蓝色钢笔', icon: '🖋️', category: '文具', desc: '沉甸甸的，笔尖要写上一阵子才会顺手，会慢慢记住主人的字。' },
];

// ───────────────────────── 4. 开场 ─────────────────────────

export const OPENING_SCENE = {
  id: 'opening',
  title: '一九九六年四月 · 樱花飘落的校门',
  bg: 'bg_campus_spring',
  bgm: 'spring',
  cg: null,
  lines: [
    narr('一九九六年，四月。', { sfx: 'sakura_chime' }),
    narr('海风从坡道下面吹上来，把整条路的樱花都吹向校门。崭新的制服有点硬，领口蹭得脖子发痒。'),
    narr('我翻了翻书包。笔盒里躺着半块橡皮。入学考那天下着雪，邻座的女生找不到橡皮，急得手都在抖，我就把自己的掰了一半给她。'),
    me('……不知道那个人考上了没有。', { sfx: 'page' }),
    narr('我连她的脸都没看清。只是这半块橡皮，不知怎么一直没舍得扔。'),
    shion('normal', '第一天就在校门口发呆？领带歪了哦，{player}。'),
    narr('绯红色的长发，明黄色的发箍。从幼儿园起就住在我家隔壁的白川诗音，正站在花瓣里看着我。'),
    me('诗音！……你也考的星樱啊。'),
    shion('normal', '我可是新生代表。你大概又没听阿姨说话吧。'),
    shion('happy', '别动。……好了。这下总算像个高中生了。'),
    narr('她替我把领带扶正，指尖很快收了回去。小时候明明天天牵着手去上学，不知从什么时候开始，我们之间隔了一步的距离。'),
    shion('normal', '{player}，高中有三年。听起来很长，可我觉得，会一眨眼就过去。'),
    shion('blush', '所以……要好好努力。我会看着的。那么，礼堂见。'),
    kenta('喂喂喂——！刚才那位！那不是白川诗音吗！你跟她什么关系！'),
    me('……你是哪位？'),
    kenta('早川健太！跟你同班，座位就在你后面！从今天起就是你的死党，请多关照！'),
    kenta('看到这个小本子没？全年级女生的生日、兴趣、爱去的地方，本大爷正在收集！以后周日打电话给我，绝对不亏。', { sfx: 'page' }),
    me('……你到底是来上学的，还是来当侦探的？'),
    kenta('来谱写青春的！对了，你知道那棵树吧？后山坡上的“传说之樱”。', { bg: 'bg_title_tree' }),
    kenta('听说毕业典礼那天，在那棵树下由女生告白而结成的恋人，会永远幸福。我姐姐的学姐的表姐，就是这么结的婚！'),
    me('关系也太远了吧。'),
    narr('我笑着抬起头。山坡上，那棵比校舍还老的樱花树正在落花，安安静静的，像在等着谁。'),
    narr('那时候我还不知道。就在同一阵风里，校门旁的人群后面，也有一个人正望着我，轻轻松了一口气。', { bg: 'bg_campus_spring' }),
    narr('三年的时光，从这一天开始了。', { sfx: 'sakura_chime' }),
  ],
  meta: { event: 'opening', introduces: ['shion', 'kenta'] },
};

// ───────────────────────── 5. 场景构造（供 dates_a / dates_b 使用） ─────────────────────────

export const meetScene = (heroineId, title, bg, lines, prompt, options) => ({
  id: `meet_${heroineId}`,
  title,
  bg,
  cg: null,
  lines,
  choice: { prompt, options },
  meta: { event: 'meet', heroineId },
});

// 最爱地点收益更高，不擅长的地点收益更低、失误更痛；heartbeat 幕在此之上再加成。
const DATE_DELTAS = {
  fav: { best: [10, 8], neutral: [4, 2], awkward: [-3, -2] },
  plain: { best: [8, 6], neutral: [3, 1], awkward: [-4, -3] },
  disliked: { best: [6, 5], neutral: [2, 1], awkward: [-6, -4] },
};
const HEARTBEAT_BONUS = { best: [2, 4], neutral: [1, 2], awkward: [0, -1] };
const RESULT_SFX = { best: 'heart_chime', neutral: 'stat_up', awkward: 'stat_down' };

// 一幕约会的草稿。options 的每一项：[结果, 选项文本, ...回应台词]
export const draft = (title, lines, prompt, options) => ({ title, lines, prompt, options });

const dateScene = (heroineId, spot, tier, { title, lines, prompt, options }) => {
  const { favLocations, dislikedLocations } = CHARACTERS[heroineId];
  let liking = 'plain';
  if (favLocations.includes(spot.id)) liking = 'fav';
  else if (dislikedLocations.includes(spot.id)) liking = 'disliked';
  return {
    id: `date_${heroineId}_${spot.id}_${tier}`,
    title: `${spot.name} · ${title}`,
    bg: spot.bg,
    bgm: 'date',
    cg: null,
    lines,
    choice: {
      prompt,
      options: options.map(([outcome, label, ...replyLines]) => {
        const [affection, heartbeat] = DATE_DELTAS[liking][outcome];
        const [moreAffection, moreHeartbeat] = tier === 'heartbeat' ? HEARTBEAT_BONUS[outcome] : [0, 0];
        return {
          id: outcome,
          label,
          affectionDelta: affection + moreAffection,
          heartbeatDelta: heartbeat + moreHeartbeat,
          replyLines: replyLines.map((beat, i) => (i === 0 ? { sfx: RESULT_SFX[outcome], ...beat } : beat)),
        };
      }),
    },
    meta: { event: 'date', heroineId, locationId: spot.id, outfit: 'casual', tier },
  };
};

// 把 { [heroineId]: { [locationId]: draft } } 两张表合成 { [heroineId]: { [locationId]: { friendly, heartbeat } } }
export const buildDateScenes = (friendly, heartbeat) => Object.fromEntries(
  Object.keys(friendly).map((heroineId) => [
    heroineId,
    Object.fromEntries(DATE_SPOTS.map((spot) => [
      spot.id,
      {
        friendly: dateScene(heroineId, spot, 'friendly', friendly[heroineId][spot.id]),
        heartbeat: dateScene(heroineId, spot, 'heartbeat', heartbeat[heroineId][spot.id]),
      },
    ])),
  ]),
);

// ───────────────────────── 6. 炸弹系统 ─────────────────────────

const explodedScene = (heroineId, title, bg, lines) => ({
  id: `bomb_exploded_${heroineId}`,
  title,
  bg,
  cg: null,
  lines,
  meta: { event: 'bomb_exploded', heroineId, bombExploded: heroineId },
});

export const BOMB_SCRIPTS = {
  warnByKenta: (heroineName, weeksLeft) => [
    kenta(`喂，是我。今天不开玩笑。……${heroineName}最近，样子不太对。`, { sfx: 'bomb_tick' }),
    kenta('她跟朋友说“没事啦，他一定很忙”。笑着说的哦。你懂吧？女生这样笑的时候，最不妙了。'),
    weeksLeft <= 1
      ? kenta('听好，已经没有时间了！这个周日就是最后的机会！现在、马上，打电话约她！', { sfx: 'bomb_tick' })
      : kenta(`照我的经验，最多再撑${weeksLeft}周。在那之前约她出来一次，好好陪她说说话。`),
    kenta('真闹僵了，流言会传遍全年级的。到时候受伤的可不只她一个。……拜托了，兄弟。'),
  ],
  defused: {
    shion: [
      shion('normal', '……其实，这阵子我一直在想，我是不是又擅自期待了什么。'),
      shion('sad', '隔壁的灯明明亮着，却觉得好远。很可笑吧，明明只隔着一道篱笆。'),
      shion('happy', '不过，今天你来了。那就好。……以后不许让我等这么久，知道吗？', { sfx: 'heart_chime' }),
    ],
    hina: [
      hina('sad', '那个啊……我每次都有多捏一个饭团。然后每次，都自己吃掉了。'),
      hina('normal', '我还想，是不是我太吵了，你才躲着我……'),
      hina('happy', '欸嘿嘿，原来不是呀！太好了！啊，不是哭，是安心了！安心也会出水的！', { sfx: 'heart_chime' }),
    ],
    kanade: [
      kanade('sad', '您不来的日子……我把旁边那把椅子，擦了很多遍。'),
      kanade('normal', '我以为，故事就停在那一页了。是我自己……翻得太快了。'),
      kanade('blush', '今天，可以继续往下读了。……谢谢您，回来了。', { sfx: 'heart_chime' }),
    ],
    reina: [
      reina('normal', '哼，还知道来啊？我都快忘记你长什么样了。速写本都要画成别人的了。'),
      reina('sad', '……骗你的。一张都没画成。'),
      reina('blush', '下次再把我晾着，我就真的生气了。……所以，别有下次。拜托。', { sfx: 'heart_chime' }),
    ],
    akira: [
      akira('normal', '哼，来了啊，助手。你缺勤的天数，本天才可是精确到小时记录在案的。'),
      akira('sad', '……实验一个人也能做。只是最近，得出结论的时候，没有人在旁边说“好厉害”。'),
      akira('blush', '听好，这是部长命令：下次缺勤之前，先打电话。……打来说什么都行。', { sfx: 'heart_chime' }),
    ],
    yukari: [
      yukari('normal', '哎呀……是{player}同学呢。我还以为，自己已经把等人这件事，等成习惯了。'),
      yukari('sad', '泡了两杯茶，凉了一杯。再泡两杯，又凉了一杯。……我呀，原来也会觉得时间太慢呢。'),
      yukari('happy', '不过，今天的这一杯，是热的。那就很好了呀。', { sfx: 'heart_chime' }),
    ],
    natsuki: [
      natsuki('normal', '哟，稀客啊。我还以为你掉进海里，被冲到隔壁县去了。'),
      natsuki('sad', '……开玩笑的。就是每次上岸，都会往看台那边瞄一眼。然后觉得自己挺傻的。'),
      natsuki('happy', '行了，你来了就扯平！先说好，再玩失踪，我就把你扔进深水区！', { sfx: 'heart_chime' }),
    ],
  },
  exploded: {
    shion: explodedScene('shion', '流言 · 拉上的窗帘', 'bg_classroom', [
      narr('走进教室的瞬间，说话声忽然停了。', { sfx: 'bomb_boom' }),
      narr('“听说了吗？白川同学昨天在学生会室，一个人哭了……”'),
      shion('sad', '……{player}。没关系，你不用解释。'),
      shion('sad', '我只是一直以为，只要我站得够直、够好，你就会看到我。是我弄错了。'),
      shion('normal', '那么，我还有会要开。……再见。'),
      narr('那天晚上，隔壁房间的窗帘第一次拉得严严实实。'),
      kenta('……流言已经传开了。女生们看你的眼神，都像在看期末考卷。慢慢弥补吧，我陪你。'),
    ]),
    hina: explodedScene('hina', '流言 · 剩下的饭团', 'bg_classroom', [
      narr('我的课桌上，放着一个用手帕包好的饭团。已经冷透了。', { sfx: 'bomb_boom' }),
      hina('sad', '啊……{player}同学。我、我没事的！你看，我很有精神！'),
      hina('sad', '……对不起。今天，好像怎么都笑不好。'),
      hina('sad', '为别人加油，我最拿手了。可是，一直等不到人回头的时候……原来会这么累呀。'),
      narr('她抱起毛巾跑开了。田径社的人一个接一个地，从我身边沉默地走过。'),
      kenta('全校都在传，说你把“小太阳”弄哭了。……先去喝口水吧，你脸色也很差。'),
    ]),
    kanade: explodedScene('kanade', '流言 · 停在一半的名字', 'bg_classroom', [
      narr('图书馆靠窗的位置空着。两把椅子，都空着。', { sfx: 'bomb_boom' }),
      narr('桌上是那本旧诗集。借书卡的最后一行，她的名字只写到一半就停了。'),
      kanade('sad', '……那本书，我还回去了。已经，不用再为我留着了。'),
      kanade('sad', '我不怪您。是我把您随口说的话，一句一句……都抄下来了。'),
      kanade('sad', '太安静的人……大概，就算走了，也不会有声音吧。'),
      kenta('文学社的人说她这几天都没写东西。这话传得很快……你啊，这次真的搞砸了。'),
    ]),
    reina: explodedScene('reina', '流言 · 撕下来的那一页', 'bg_classroom', [
      narr('纸屑飘在走廊上。我捡起一片，上面是半张我的脸。', { sfx: 'bomb_boom' }),
      reina('normal', '哦呀，这不是大忙人嘛。别捡了，画坏的而已。'),
      me('玲奈，我——'),
      reina('sad', '大家都觉得我这种人，没人陪也能自己找乐子吧。……你也是这么想的，对不对？'),
      reina('sad', '我还以为，只有你不会这么想呢。笨的是我啦。拜拜。'),
      kenta('她在美术社把调色盘都摔了，现在全年级都知道了。唉……风声紧，你先低头做人吧。'),
    ]),
    akira: explodedScene('akira', '流言 · 关掉电源的理科室', 'bg_classroom', [
      narr('第二理科室的门上贴着一张纸：“科学部，无限期停止活动。”', { sfx: 'bomb_boom' }),
      narr('里面没有开灯。总是嗡嗡作响的机器，一台接一台地安静了下来。'),
      akira('normal', '是你啊。正好，助手这个职位，今天起撤销。'),
      akira('sad', '本天才算错了一个前提。我以为只要做出足够厉害的东西，就会有人一直留下来看。'),
      akira('sad', '……结果和七岁那年一样嘛。会说“欢迎回家”的，只有机器。'),
      kenta('理科室三天没爆炸了，全校都觉得不对劲，一打听，全打听到你头上来了。……唉，兄弟。'),
    ]),
    yukari: explodedScene('yukari', '流言 · 凉透的第二杯茶', 'bg_classroom', [
      narr('茶室的拉门开着一条缝。榻榻米上摆着两只茶碗，一只空着，一只早就凉透了。', { sfx: 'bomb_boom' }),
      yukari('normal', '哎呀，{player}同学。……对不起呢，今天没有准备您的那一份。'),
      yukari('sad', '我做什么都慢。明白得也慢。所以，直到昨天才终于想明白，您是不会来了。'),
      yukari('sad', '请不用放在心上。茶凉了，倒掉就好。只是……洗碗的时候，有一点点难过呢。'),
      narr('她端正地行了一礼，把拉门轻轻合上。一点声音都没有。'),
      kenta('弓道部说她昨天十二支箭全脱靶了。全脱靶啊，那个绫濑！……现在大家都在问，是谁干的。'),
    ]),
    natsuki: explodedScene('natsuki', '流言 · 没有人的第四泳道', 'bg_classroom', [
      narr('走廊上，几个女生堵在我面前。“苍井学姐今天没去训练，你知道为什么吗？”', { sfx: 'bomb_boom' }),
      natsuki('normal', '喂，你们别闹。不关他的事。……让开让开，都回去上课。'),
      natsuki('sad', '啊——真不像我。为这种事没睡好，说出去会被笑死的吧。'),
      natsuki('sad', '大家都说苍井夏希很坚强，放着不管也没事。你大概也是这么想的。……没关系，我习惯了。'),
      narr('她挥挥手走了。背影还是那么潇洒，只是走得比平时慢了许多。'),
      kenta('完了，“王子后援会”把你列成头号公敌了。这阵子你别一个人走夜路，我陪你。……但也别太指望我。'),
    ]),
  },
};

// ───────────────────────── 7. 健太情报 ─────────────────────────

// bombState 键会转成口语；传入现成的中文描述时原样使用。
const URGENCY_TEXT = {
  warning: '引信已经点着了，最近几周内一定要约她一次',
  critical: '马上就要爆了，现在、立刻打电话约她',
};

export const KENTA_INTEL_LINES = {
  intro: [
    kenta('喂喂，恋爱咨询热线，早川健太！……什么嘛，是你啊。我正在吃泡面呢。', { sfx: 'phone_ring' }),
    kenta('要最新情报对吧？等我翻一下小本本……有了有了，听好啦！', { sfx: 'page' }),
  ],
  noBombs: '目前天下太平，没有谁在生你的气！……但是别得意忘形，女孩子的“没事”，可不一定是没事。',
  bombAlert: (name, urgency) => `💣 红色警报！${name}那边很不妙：${URGENCY_TEXT[urgency] ?? urgency}！再放着不管，流言会传遍全校的！`,
  // 好感与心跳均按 0–100 计。
  moodLabel: (affection, heartbeat) => {
    if (affection >= 80 && heartbeat >= 60) return '满眼都是你，就差一棵樱花树了';
    if (affection >= 80) return '最信任的人就是你，只差一次心跳加速';
    if (affection >= 60 && heartbeat >= 50) return '听到你的名字就会脸红';
    if (affection >= 60) return '和你在一起很安心';
    if (affection >= 40) return '跟你聊得来，约她多半会答应';
    if (affection >= 20) return '还算熟的同学，继续加油';
    if (affection >= 8) return '大概记得你的名字……吧';
    return '印象很淡，再不努力就要变成背景了';
  },
  harukaRumor: '对了，有件怪事。最近好几个人说，走廊里老有个戴考拉发夹的女生，一看到你就躲到柱子后面。我查遍了小本本，居然没有她的资料！……喂，你真的没有头绪吗？',
};

// ───────────────────────── 8. 回想画廊（10 张 CG + 9 个结局 = 19 项） ─────────────────────────
// 结局条目的 id、title 与 ENDINGS[x] 一致，可直接用 ending.id 解锁。

const cgItem = (id, title, desc) => ({ id, type: 'cg', title, image: `assets/cg/${id}.webp`, desc });
const endingItem = (id, title, cg, desc) => ({ id, type: 'ending', title, image: `assets/cg/${cg}.webp`, desc });

export const GALLERY_META = [
  cgItem('cg_haruka_hallway', '夕阳走廊的小考拉', '散落一地的笔记本，和一只紧紧抱着树枝的考拉挂件。一切从这次相撞开始。'),
  cgItem('cg_confession_tree', '传说之樱', '毕业那天，花瓣落尽之前，有人终于把藏了三年的话说出了口。'),
  cgItem('cg_shion_confession', '摘下发箍的诗音', '樱花树下，没有“白川同学”，只有从小住在隔壁的那个女孩。'),
  cgItem('cg_hina_bento', '阳菜的特制便当', '手指上的创可贴又多了一枚。今天的便当，只做给一个人。'),
  cgItem('cg_kanade_library', '靠窗的两张椅子', '夕阳照到第三层书架的时候，她把名字念出了声。'),
  cgItem('cg_reina_sunset', '跟你一起看的橙', '调了无数次也调不出来的颜色，原来缺的不是颜料。'),
  cgItem('cg_akira_lab', '第二理科室的灯', '伟大的发明终于完成。功能只有一个：说出那句没人说过的话。'),
  cgItem('cg_yukari_tea', '刚刚好的一碗茶', '等水开，等茶凉，等一个人来。她说，等待是很好的事情。'),
  cgItem('cg_natsuki_pool', '第四泳道的水光', '水面安静下来以后，王牌第一次说了“害怕”。'),
  cgItem('cg_haruka_confession', '雾散之后', '三年来第一次，她没有跑开，笔直地看着我的眼睛。'),
  endingItem('shion', '篱笆那边的春天', 'cg_shion_confession', '青梅竹马摘下了发箍。写给全能而努力的你。'),
  endingItem('hina', '终点线上的小太阳', 'cg_hina_bento', '终点线的另一边，有人张开双臂。写给不肯停下脚步的你。'),
  endingItem('kanade', '借书卡的最后一行', 'cg_kanade_library', '三年份的诗，只有一个题目。写给懂得倾听的你。'),
  endingItem('reina', '第001号入场券', 'cg_reina_sunset', '只展出一幅画、只有一位观众的画展。写给看见她真面目的你。'),
  endingItem('akira', '世界征服计划的共犯', 'cg_akira_lab', '天才算尽了一切，只有一个变量无解。写给肯留下来的助手。'),
  endingItem('yukari', '慢慢走，走到春天', 'cg_yukari_tea', '第一次，她跑了起来。写给愿意等茶凉的你。'),
  endingItem('natsuki', '向着没有泳道的海', 'cg_natsuki_pool', '王子脱下了披风。写给在看台上喊得最大声的你。'),
  endingItem('haruka', '雾散之后，是晴天', 'cg_haruka_confession', '走廊、电话、半块橡皮。写给愿意等那个声音的你。'),
  endingItem('solo', '樱花树下的两罐可乐', 'cg_confession_tree', '两罐可乐，一场花雨。写给拥有最好死党的你。'),
];
