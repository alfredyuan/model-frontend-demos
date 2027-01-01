// 《星樱回忆 · 三年之约》剧本与数据模块
// 契约：CONTRACTS.md 第 1–3 节。纯 ESM，零外部导入。
// 文本中的 `{player}` 由运行时替换为主角姓名。

// ───────────────────────── 内部书写工具（不导出） ─────────────────────────

const NAMES = {
  shion: '白川 诗音',
  hina: '朝仓 阳菜',
  kanade: '如月 奏',
  reina: '橘 玲奈',
  haruka: '雾岛 晴香',
  kenta: '早川 健太',
};

const say = (charId, expr, text, extra = {}) => ({ speaker: NAMES[charId], charId, expr, text, ...extra });
const narr = (text, extra = {}) => ({ speaker: '旁白', charId: null, text, ...extra });
const me = (text, extra = {}) => ({ speaker: '{player}', charId: null, text, ...extra });
const voice = (speaker, text, extra = {}) => ({ speaker, charId: null, text, ...extra });
const shion = (expr, text, extra) => say('shion', expr, text, extra);
const hina = (expr, text, extra) => say('hina', expr, text, extra);
const kanade = (expr, text, extra) => say('kanade', expr, text, extra);
const reina = (expr, text, extra) => say('reina', expr, text, extra);
const haruka = (expr, text, extra) => say('haruka', expr, text, extra);
const kenta = (text, extra) => say('kenta', 'normal', text, extra);
// 晴香在结局亲口报上名字之前，只以“？？？”或“考拉发夹的女生”示人。
const unknown = (expr, text, extra) => ({ ...haruka(expr, text, extra), speaker: '？？？' });
const koala = (expr, text, extra) => ({ ...haruka(expr, text, extra), speaker: '考拉发夹的女生' });

const TREE_CG = { cg: 'cg_confession_tree' };
const HALLWAY_CG = { cg: 'cg_haruka_hallway' };

// ───────────────────────── 1. 角色 ─────────────────────────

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
    favLocations: ['park', 'shrine'],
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
    favLocations: ['campus', 'park'],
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
    favLocations: ['amusement', 'seaside'],
    dislikedLocations: ['shrine'],
    statWeights: { culture: 1.3, charm: 1.5, misc: 1 },
    confessionReq: { affection: 75, heartbeat: 65, stats: { culture: 110, charm: 120, misc: 90 } },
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
    favLocations: ['seaside', 'shrine'],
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
];

// ───────────────────────── 3. 开场 ─────────────────────────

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

// ───────────────────────── 4. 初遇 ─────────────────────────

const meetScene = (heroineId, title, bg, lines, prompt, options) => ({
  id: `meet_${heroineId}`,
  title,
  bg,
  cg: null,
  lines,
  choice: { prompt, options },
  meta: { event: 'meet', heroineId },
});

export const MEET_SCENES = {
  shion: meetScene('shion', '放学后 · 只隔一道篱笆', 'bg_classroom', [
    narr('放学后的教室只剩下值日生。我把最后一张椅子翻上桌面时，门被轻轻拉开了。'),
    shion('normal', '果然还在。值日又被早川同学推给你了？'),
    me('他说今天有“关乎人类命运的情报收集”。学生会忙完了？'),
    shion('normal', '刚开完会。……大家都叫我“白川同学”，说话时会不自觉地站直。好像我是什么展览品一样。'),
    shion('sad', '我也会忘带伞，也会解不出题啊。'),
    narr('窗边的光落在她的发箍上。我忽然想起，那个打雷的夜里，抱着枕头敲我窗户的小女孩。'),
    shion('blush', '……你在笑什么？'),
  ], '诗音有点不安地等着我的回答。', [
    {
      id: 'best', label: '“在我这儿，你一直都是诗音啊。”', affectionDelta: 6, heartbeatDelta: 4,
      replyLines: [
        shion('blush', '……突然说这种话，太狡猾了。', { sfx: 'heart_chime' }),
        shion('happy', '那么在你面前，我就稍微……偷一会儿懒吧。回家吗？顺路哦。'),
        me('住隔壁当然顺路。'),
      ],
    },
    {
      id: 'neutral', label: '“优等生也挺辛苦的嘛。”', affectionDelta: 3, heartbeatDelta: 1,
      replyLines: [
        shion('normal', '是我自己选的，不能抱怨。不过，谢谢你肯听。'),
        shion('happy', '你也别光顾着同情我。下次考试，我可是会看你的排名的。'),
      ],
    },
    {
      id: 'awkward', label: '“想起你小时候尿床的事了。”', affectionDelta: -2, heartbeatDelta: -1,
      replyLines: [
        shion('sad', '……那是你。是你尿床，我帮你瞒着阿姨的。', { sfx: 'stat_down' }),
        shion('normal', '真是的。值日加油，我先回去了。'),
      ],
    },
  ]),

  hina: meetScene('hina', '操场边 · 多出来的那个饭团', 'bg_campus_spring', [
    narr('体育课的长跑测试，我拼着最后一口气冲过终点，然后直挺挺地倒在了草地上。'),
    hina('sad', '同学！同学你还好吗？来，慢慢呼吸，不能一下子躺平哦！'),
    narr('一条冰毛巾盖在额头上。逆光里，是一双琥珀色的眼睛，和歪掉的白色发夹。'),
    hina('happy', '太好了，脸色回来了！我叫朝仓阳菜，是田径社的经理！你刚才最后一圈，超——帅的！'),
    me('……我是倒数第三个到的。'),
    hina('normal', '可是你中间明明岔气了，一直按着肚子，却一步都没有停。我都看见了哦。'),
    hina('blush', '那、那个，我今天饭团不小心多捏了一个。梅子馅的……要吃吗？'),
  ], '她双手捧着饭团，捏得圆滚滚的。', [
    {
      id: 'neutral', label: '“谢谢，那我就不客气了。”', affectionDelta: 3, heartbeatDelta: 1,
      replyLines: [
        hina('happy', '请用请用！跑完步要补充盐分，这可是经理的常识！'),
        hina('normal', '下次长跑，我也会在终点拿着毛巾等的！'),
      ],
    },
    {
      id: 'best', label: '“原来有人在看啊……忽然觉得跑完真好。”', affectionDelta: 6, heartbeatDelta: 3,
      replyLines: [
        hina('blush', '欸……！那、那是当然的！努力的人，一定会有人看着的！', { sfx: 'heart_chime' }),
        me('唔，这个饭团，好吃得想再跑一圈。'),
        hina('happy', '啊哈哈，不可以！先休息！……不过，我明天再多捏一个好了。'),
      ],
    },
    {
      id: 'awkward', label: '“梅子……我有点怕酸。”', affectionDelta: -1, heartbeatDelta: 0,
      replyLines: [
        hina('sad', '啊，这样啊……对不起，没先问你。', { sfx: 'stat_down' }),
        hina('normal', '不过我记住了！怕酸的{player}同学！下次换鲑鱼的！'),
      ],
    },
  ]),

  kanade: meetScene('kanade', '图书馆 · 借书卡上的名字', 'bg_classroom', [
    narr('图书馆最里面的书架，夕阳刚好照到第三层。我伸手去拿那本旧诗集，碰到了另一只手。'),
    kanade('blush', '啊……！对、对不起……您先请……'),
    narr('深靛蓝的长发，细细的银框眼镜。她把手缩回胸前，像一只合上翅膀的蝴蝶。'),
    me('不用不用，你先看吧。……咦，这张借书卡上，写的全是同一个名字。“如月奏”？'),
    kanade('blush', '那、那是……我。因为没有别人借……我想，它会寂寞的……'),
    narr('从书页间飘下来一枚压干的四叶草书签。她慌忙蹲下去捡，我先一步拾了起来。'),
    kanade('normal', '……您，也喜欢诗吗？'),
  ], '声音很轻，她却第一次抬起头看我。', [
    {
      id: 'neutral', label: '“其实是国语作业要用……”', affectionDelta: 2, heartbeatDelta: 1,
      replyLines: [
        kanade('normal', '作业……也是一种缘分。请翻到第四十二页，那一首……很短，但是很好。'),
        kanade('happy', '希望它能帮上您的忙。'),
      ],
    },
    {
      id: 'awkward', label: '“一个人借这么多遍？好怪哦。”', affectionDelta: -3, heartbeatDelta: -1,
      replyLines: [
        kanade('sad', '……是，是呢。我也觉得……有一点怪。', { sfx: 'stat_down' }),
        narr('她接过书签，低着头，悄悄消失在书架后面。我忽然很想把那句话收回来。'),
      ],
    },
    {
      id: 'best', label: '在借书卡上，把自己的名字写在她下面。', affectionDelta: 6, heartbeatDelta: 4,
      replyLines: [
        kanade('blush', '{player}……同学。', { sfx: 'heart_chime' }),
        kanade('blush', '好奇怪……只是多了一行字，这张卡片，就好像……变暖和了。'),
        me('等我看完，换你来接。'),
        kanade('happy', '……嗯。我会等的。'),
      ],
    },
  ]),

  reina: meetScene('reina', '走廊 · 请不要动，模特先生', 'bg_classroom', [
    reina('normal', '停！就是那里！不——要——动！'),
    narr('我抱着一摞作业本僵在教室门口。窗台上坐着一个蜂蜜色波浪发的女生，铅笔在速写本上飞快地跑。'),
    me('……那个，我手快断了。'),
    reina('happy', '再十秒！夕阳、歪掉的领带、一脸认命的表情……Perfect！简直是“昭和劳动者”！'),
    me('现在是平成。'),
    reina('happy', '噗，会吐槽，加十分！我是美术社的橘玲奈。喏，成品，特别给你看一眼。'),
    narr('画里的我，抱着作业本站在一大片光里。线条潇洒，神情却温柔得不像我自己。'),
    reina('normal', '怎么样？可以诚实地夸我哦。'),
  ], '她晃着铅笔，绿色的眼睛闪闪发亮。', [
    {
      id: 'best', label: '“原来在你眼里，普通的走廊是这个样子。”', affectionDelta: 6, heartbeatDelta: 4,
      replyLines: [
        reina('blush', '……欸？', { sfx: 'heart_chime' }),
        reina('blush', '一般人都说“画得好像”或者“把我画帅一点”……你这人，开口就往人家心里走啊。'),
        reina('happy', '决定了！{player}，从今天起，你是我的御用模特。没有拒绝权！'),
      ],
    },
    {
      id: 'awkward', label: '“模特费怎么算？”', affectionDelta: -1, heartbeatDelta: 0,
      replyLines: [
        reina('sad', '哇，浪漫当场死亡。', { sfx: 'stat_down' }),
        reina('normal', '给，一颗水果糖。多的没有了，劳动者先生。'),
      ],
    },
    {
      id: 'neutral', label: '“画得真好！不愧是美术社。”', affectionDelta: 3, heartbeatDelta: 1,
      replyLines: [
        reina('happy', '标准答案！不过本小姐爱听，收下了。'),
        reina('normal', '下次换个有意思的姿势哦。拜——拜，劳动者先生！'),
      ],
    },
  ]),
};

// ───────────────────────── 5. 电话 ─────────────────────────

export const PHONE_RESPONSES = {
  shion: {
    accept: [
      shion('normal', '您好，这里是白川家。……{player}？隔着一道篱笆还打电话，真有你的。'),
      shion('happy', '那天吗？嗯，我把学生会的事提前做完就好。可以哦。'),
      shion('normal', '不许迟到。我会提早五分钟到，所以……你提早六分钟吧。'),
    ],
    shyAccept: [
      shion('blush', '……其实，电话刚响的时候，我就在想会不会是你。'),
      shion('blush', '嗯，我去。衣服……该穿哪件好呢。啊，不是在问你！'),
      shion('happy', '晚安，{player}。你把窗帘拉开一点——看到了吗？我在跟你挥手。'),
    ],
    decline: [
      shion('normal', '谢谢你约我。不过……对不起，这次还是算了。'),
      shion('sad', '不是讨厌你。只是觉得，现在的我们，都还有该先做好的事吧。'),
    ],
    busy: [
      shion('sad', '那天啊……学生会要整理预算，已经答应大家了。对不起。'),
      shion('normal', '下次再约我，好吗？……我是说真的。不是客套。'),
    ],
  },
  hina: {
    accept: [
      hina('happy', '喂喂，朝仓家！哇，是{player}同学！刚好我在洗便当盒！'),
      hina('happy', '要去要去！便当交给我，你只要负责饿肚子就好！'),
      hina('normal', '那到时候见！要早点睡哦，睡眠也是训练的一部分！'),
    ],
    shyAccept: [
      hina('blush', '就、就我们两个人吗？不是大家一起……？'),
      hina('blush', '啊，没有没有！我超开心的！开心得刚才把泡沫抹到脸上了……'),
      hina('happy', '那天的便当，我会做得比平时更用心一点点。……一点点哦！'),
    ],
    decline: [
      hina('sad', '唔……对不起，{player}同学。那天，我想一个人好好休息一下。'),
      hina('normal', '不过你打来我很高兴！学校见，要记得吃早饭哦！'),
    ],
    busy: [
      hina('sad', '啊——！那天社团有练习赛，我要给大家准备饮料和毛巾！'),
      hina('normal', '真的好可惜……下次，下次一定！拉钩！……啊，电话里拉不了钩。'),
    ],
  },
  kanade: {
    accept: [
      kanade('normal', '……您好，如月家。啊，{player}同学……您好。'),
      kanade('happy', '那天……嗯。我有空。我会带一本适合那个地方的书。'),
      kanade('normal', '那么……到时见。……您先挂吧。我，不太擅长先挂电话。'),
    ],
    shyAccept: [
      kanade('blush', '……啊。请、请等一下，我把门关上……'),
      kanade('blush', '我愿意去。……刚才那句话，我说得是不是太快了？'),
      kanade('happy', '从现在到那天为止的日子……我会一页一页，慢慢地翻过去的。'),
    ],
    decline: [
      kanade('sad', '对不起……我，还不太习惯和别人一起出门。'),
      kanade('normal', '如果可以的话……在图书馆，再多和我说几次话……好吗？'),
    ],
    busy: [
      kanade('sad', '那天……是文学社刊物的截稿日。最后一首诗，怎么也写不完……'),
      kanade('normal', '等写完了……可以，第一个念给您听吗？'),
    ],
  },
  reina: {
    accept: [
      reina('normal', '喂——这里是橘家的当红明星。哦呀，是我的御用模特先生！'),
      reina('happy', '约会邀请？OK！本小姐批准了！相机我带，你带上你那张认命的脸就行。'),
      reina('normal', '对了，穿得像样一点哦。走在我旁边可是很考验人的。'),
    ],
    shyAccept: [
      reina('blush', '……欸，你认真的？我还以为你会拖拖拉拉再过两个礼拜呢。'),
      reina('blush', '才没有在等！只是碰巧坐在电话旁边涂指甲油而已！……全涂歪了，你赔。'),
      reina('happy', '嗯，去。约好了哦？放我鸽子的话，我就把你画成鸽子。'),
    ],
    decline: [
      reina('normal', '嗯——Sorry！总觉得没什么心情呢。'),
      reina('happy', '别垂头丧气的嘛。等你再有意思一点，说不定换我约你哦。'),
    ],
    busy: [
      reina('sad', '啊，真不巧。那天要去市里看画展，票都买好了，只有一张。'),
      reina('normal', '……早知道就买两张了。开玩笑的。一半是。'),
    ],
  },
};

// ───────────────────────── 6. 约会（4 × 5 = 20 幕） ─────────────────────────
// 同一幕可能在任意季节、任意学年触发，文本不写死时间。

const SPOT_BY_ID = Object.fromEntries(DATE_SPOTS.map((spot) => [spot.id, spot]));

// [好感, 心跳]：最爱地点收益更高，不擅长的地点收益更低、失误更痛。
const DATE_DELTAS = {
  fav: { best: [10, 8], neutral: [4, 2], awkward: [-3, -2] },
  plain: { best: [8, 6], neutral: [3, 1], awkward: [-4, -3] },
  disliked: { best: [6, 5], neutral: [2, 1], awkward: [-6, -4] },
};
const RESULT_SFX = { best: 'heart_chime', neutral: 'stat_up', awkward: 'stat_down' };

// options 的每一项：[结果, 选项文本, ...回应台词]
const dateScene = (heroineId, locationId, title, lines, prompt, options) => {
  const { favLocations, dislikedLocations } = CHARACTERS[heroineId];
  let tier = 'plain';
  if (favLocations.includes(locationId)) tier = 'fav';
  else if (dislikedLocations.includes(locationId)) tier = 'disliked';
  const spot = SPOT_BY_ID[locationId];
  return {
    id: `date_${heroineId}_${locationId}`,
    title: `${spot.name} · ${title}`,
    bg: spot.bg,
    bgm: 'date',
    cg: null,
    lines,
    choice: {
      prompt,
      options: options.map(([outcome, label, ...replyLines]) => ({
        id: outcome,
        label,
        affectionDelta: DATE_DELTAS[tier][outcome][0],
        heartbeatDelta: DATE_DELTAS[tier][outcome][1],
        replyLines: replyLines.map((beat, i) => (i === 0 ? { sfx: RESULT_SFX[outcome], ...beat } : beat)),
      })),
    },
    meta: { event: 'date', heroineId, locationId },
  };
};

export const DATE_SCENES = {
  shion: {
    park: dateScene('shion', 'park', '木桥上的约定', [
      shion('happy', '你看，这座木桥还在。小学远足的时候，你就是从这里掉下去的。'),
      me('明明是为了捡你的帽子。'),
      shion('normal', '……嗯。你浑身湿透，还把帽子举得高高的，说“没有弄湿哦”。'),
      narr('她把手搭在桥栏上。湖面映着两个人的影子，比那时候高了许多，也远了一点。'),
      shion('blush', '那顶帽子，我还留着。很奇怪吧？早就戴不下了。'),
    ], '诗音望着湖面，没有看我。', [
      ['neutral', '“你从小就很爱惜东西呢。”',
        shion('normal', '……是呢。爱惜东西。'),
        shion('happy', '走吧，去温室看山茶。这次可别再掉下去了。')],
      ['best', '“再掉一次，我还是会去捡的。”',
        shion('blush', '……笨蛋。都高中生了，还说这种小学生的话。'),
        narr('她低下头，肩膀轻轻碰了碰我的。那一步的距离，不知不觉消失了。'),
        shion('happy', '不过，下次换我拉住你。不会让你掉下去的。')],
      ['awkward', '“那么旧的帽子，扔了吧。”',
        shion('sad', '……说得也是。只是一顶旧帽子而已。'),
        narr('回去的路上，她始终走在我前面半步。')],
    ]),
    seaside: dateScene('shion', 'seaside', '海风与发箍', [
      shion('normal', '海风好大……头发全乱了。稍等，我整理一下。'),
      narr('她摘下那只明黄色的发箍，绯红的长发一下子散开，被夕阳染成了另一种颜色。'),
      shion('blush', '……不要一直看。没有发箍，我总觉得自己没穿戴整齐。'),
      me('它对你很重要吧？'),
      shion('normal', '像是开关。戴上它，我就是“白川同学”。所以偶尔……也想关掉一会儿。'),
    ], '风把她的头发吹到我的肩上。', [
      ['best', '“那今天就先关掉吧。发箍我替你拿着。”',
        shion('blush', '……可以吗？那，到灯塔为止。'),
        narr('她脱了鞋，沿着浪花的边缘跑起来，笑声大得吓飞了海鸥。'),
        shion('happy', '{player}！快来！水好凉！……啊，不许告诉学生会的人！')],
      ['awkward', '“优等生也会累？不像你啊。”',
        shion('sad', '……不像我。那，怎样才像我呢？'),
        shion('normal', '没什么。风大了，回去吧。')],
      ['neutral', '“你散着头发也很好看。”',
        shion('blush', '谢、谢谢。被你当面夸，反而不知道该看哪里。'),
        shion('normal', '好了，戴回去了。走到灯塔那边看看吧。')],
    ]),
    amusement: dateScene('shion', 'amusement', '十二分钟的摩天轮', [
      narr('从过山车上下来以后，诗音坐在长椅上，坐姿端正，脸色发白。'),
      shion('sad', '我没事。只是……地面还在动。'),
      me('你不擅长这种，怎么不早说？'),
      shion('normal', '因为你看起来很期待。……而且，我不想让你觉得我扫兴。'),
      shion('blush', '那个，摩天轮的话，我可以。它转得很慢。'),
    ], '队伍不长，她的手还有一点凉。', [
      ['awkward', '“那你在这儿歇着，我再去坐一次过山车！”',
        shion('sad', '……好。你去吧，我看着包。'),
        narr('等我跑回来时，她已经把两张摩天轮的票，折得小小的收进了口袋。')],
      ['neutral', '“先喝点水，歇够了再去。”',
        shion('normal', '谢谢你。柠檬水……你还记得我晕车要喝这个。'),
        shion('happy', '好多了。走吧，趁天还没黑。')],
      ['best', '“不想坐的时候就说不想。我又不会因此走掉。”',
        shion('blush', '……你怎么，总能说中我最怕的事。'),
        narr('摩天轮升到最高处时，她轻轻抓住了我的袖口。'),
        shion('blush', '那我说了哦。我不想……这么快就转完一圈。')],
    ]),
    campus: dateScene('shion', 'campus', '邻座的参考书', [
      shion('normal', '这道题，辅助线画错了。你从第二步开始，就在凭气势解题。'),
      me('气势也是很重要的。'),
      shion('happy', '那请你用气势把它擦掉，重来。'),
      narr('假日的图书馆里只有我们两个。她讲题的时候会把头发别到耳后，声音比上课时柔和得多。'),
      shion('blush', '……其实，我也可以一个人在家念书的。只是，想和你坐在一起念。'),
    ], '铅笔停在半空。她在等我说点什么。', [
      ['best', '“我想追上你。不是为了排名。”',
        shion('blush', '……'),
        shion('blush', '那，你要是走累了，就喊我的名字。我会停下来等的。只对你破例。'),
        narr('她把那张画满红圈的草稿纸，悄悄夹进了自己的笔记本。')],
      ['neutral', '“有你教，下次考试稳了。”',
        shion('normal', '不许依赖我。……不过，考前可以再来一次。'),
        shion('happy', '点心我带。你负责别睡着。')],
      ['awkward', '“反正你什么都会，借我抄一下嘛。”',
        shion('sad', '……我不是“什么都会”。我只是，比别人多做了很多遍。'),
        shion('normal', '笔记借你。自己看吧。')],
    ]),
    shrine: dateScene('shion', 'shrine', '石阶尽头的心愿', [
      shion('normal', '九十八、九十九……还有九级。小时候我们比赛，你每次都在这里耍赖。'),
      me('我是在这里等你。你总在这儿鞋带松掉。'),
      shion('blush', '……原来你是在等我。我一直以为，是我赶上了你。'),
      narr('灯笼一盏接一盏地亮了。她合起双手，闭上眼睛，许了很久很久的愿。'),
      shion('happy', '许好了。你猜我许了什么？'),
    ], '灯火映在她的眼睛里。', [
      ['neutral', '“考试第一名？”',
        shion('happy', '那个不用求神明，靠自己就好了。'),
        shion('normal', '提示一下……是靠我一个人，办不到的事。')],
      ['awkward', '“你什么都有了，还有什么好求的？”',
        shion('sad', '……大家都这么说。连你也是。'),
        narr('下山的一百零八级台阶，谁都没有数。')],
      ['best', '“猜不到。但我许的愿里，有你。”',
        shion('blush', '……说出来的话，就不灵了啊。'),
        shion('blush', '没办法。我的愿望也分你一半好了。两个人守着，总有一个会实现吧。'),
        narr('下台阶时她的鞋带又松了。这一次，她是看着我，慢慢蹲下去系的。')],
    ]),
  },

  hina: {
    park: dateScene('hina', 'park', '三层便当大作战', [
      hina('happy', '锵锵——！朝仓特制三层便当！第一层饭团，第二层炸鸡，第三层……还是炸鸡！'),
      me('你几点起来做的？'),
      hina('normal', '四点半！啊，不是特意的哦，是闹钟它自己太有干劲了！'),
      narr('她的手指上贴着两枚创可贴。见我看过去，她飞快地把手藏到了身后。'),
      hina('blush', '玉子烧我练了好多次。你、你先尝那个……味道怎么样？'),
    ], '阳菜紧张得屏住了呼吸。', [
      ['best', '“好吃。……手还疼吗？下次我来给你打下手。”',
        hina('blush', '欸……你、你看到啦。'),
        hina('blush', '平时都是我问别人疼不疼……被人反过来问，原来是这种感觉呀。'),
        hina('happy', '那说好了！下次你负责打鸡蛋！蛋壳掉进去要罚洗碗哦！')],
      ['neutral', '“超好吃！可以开店了！”',
        hina('happy', '真的？！太好了——！多吃点多吃点，还有一层呢！'),
        hina('normal', '看别人吃得香，我就觉得早起一点也不亏！')],
      ['awkward', '“唔，好像有点咸。”',
        hina('sad', '啊……是不是我把盐放了两次……对不起！'),
        hina('normal', '没关系，我都吃掉就好！下次，下次一定做好！')],
    ]),
    seaside: dateScene('hina', 'seaside', '跑到灯塔去', [
      hina('happy', '{player}同学，我们跑到灯塔吧！输的人请客吃红豆冰棒！'),
      me('你不是经理吗，怎么比选手还有精神？'),
      hina('normal', '嘿嘿。其实……我初中的时候，也是跑步的。'),
      hina('sad', '后来膝盖受伤了。医生说，当兴趣跑跑没关系，比赛就……不行了。'),
      hina('happy', '不过没事！现在大家冲线的时候，我也觉得自己在跑！'),
    ], '她笑得很灿烂，手却轻轻按着膝盖。', [
      ['awkward', '“过去的事就别想啦！来，跑！”',
        hina('sad', '……嗯，也是呢！跑吧！'),
        narr('她跑在我前面，没有回头。到了灯塔，她说是海风太大，才揉了眼睛。')],
      ['best', '“那今天不比赛。我们一起慢慢跑，一起到。”',
        hina('blush', '……一起，到？'),
        narr('夕阳里，两串脚印并排伸向灯塔。最后一步，我们数着“一、二”同时踩了下去。'),
        hina('blush', '……终点线有人陪着，原来是这么开心的事啊。谢谢你，{player}同学。')],
      ['neutral', '“冰棒我请。你歇着，别勉强。”',
        hina('normal', '你好温柔哦。那我要红豆的！'),
        hina('happy', '一人一半！冰棒就是要掰开来吃才好吃！')],
    ]),
    amusement: dateScene('hina', 'amusement', '鬼屋与勇敢的经理', [
      hina('happy', '鬼屋！去鬼屋！别怕，我会保护你的！经理要照顾好每一个人！'),
      narr('三十秒后。'),
      hina('sad', '呀啊啊啊啊——！{player}同学你在哪里——！'),
      me('在这儿。你抓的就是我的胳膊。'),
      hina('blush', '……咦？啊，那、那你可千万不要走开……'),
    ], '黑暗里，她的手抖得厉害。', [
      ['neutral', '“跟紧我，出口就在前面。”',
        hina('blush', '嗯、嗯……！我闭着眼睛，你带路！'),
        hina('happy', '出来了——！看吧，我说会没事的！……虽然是你带的路。')],
      ['best', '“今天换我照顾你。害怕也没关系。”',
        hina('blush', '……可以，害怕吗？'),
        narr('她没有再尖叫，只是把我的手握得紧紧的。走出鬼屋，阳光刺眼，谁也没有先松开。'),
        hina('blush', '那个……外面已经不黑了。可是……再、再一会儿，好吗？')],
      ['awkward', '（躲到旁边，突然）“哇！”',
        hina('sad', '呀——！！……呜。'),
        hina('sad', '好过分……我刚才，真的以为只剩我一个人了。')],
    ]),
    campus: dateScene('hina', 'campus', '经理的社团日志', [
      hina('normal', '唔……图书馆好安静。我连肚子叫都不敢叫。'),
      narr('她坐得笔直，坚持了四分钟，然后悄悄从书包里抽出一本厚厚的笔记。'),
      me('这是……社团日志？每个人的成绩、伤病、爱吃的东西……全记着？'),
      hina('happy', '嗯！这样他们一点点进步，我都看得见！这个人三个月快了零点四秒哦，厉害吧！'),
      hina('blush', '啊，不可以翻后面！后面那页……是、是你的。'),
    ], '她整个人扑在了笔记本上。', [
      ['awkward', '（趁她不注意抽走笔记）“我看看——”',
        hina('sad', '不要！……还给我。'),
        hina('sad', '我不是生气……只是，那一页，我还没有写好。')],
      ['neutral', '“好好好，不看。你真的很用心。”',
        hina('normal', '嘿嘿，我笨嘛，不写下来就会忘。'),
        hina('happy', '等你哪天破了纪录，我就念给你听！')],
      ['best', '“那我也做一本。第一页写：朝仓阳菜，今天也很努力。”',
        hina('blush', '……欸。'),
        hina('blush', '奇怪……明明是开心的，眼睛怎么……'),
        narr('她翻开笔记本挡住脸。后来我瞥见那一页的角落，画着一颗小小的太阳，和我的名字。')],
    ]),
    shrine: dateScene('hina', 'shrine', '大家的绘马', [
      hina('happy', '台阶一百零八级！当作腿部训练，冲呀——！'),
      narr('等我喘着气爬上去时，她已经在绘马架前写满了三块木牌。'),
      me('“愿社团全员不受伤”“愿妈妈的腰好起来”“愿小卖部阿婆长命百岁”……全是别人的愿望啊。你自己的呢？'),
      hina('blush', '我的？……啊，忘了。'),
    ], '她拿着笔，是真的愣住了。', [
      ['best', '买一块新的绘马，写上“愿阳菜的愿望也能实现”。',
        hina('blush', '……你，替我写呀。'),
        hina('blush', '从来没有人……那、那我现在想到一个了。可是不能告诉你。'),
        narr('她把木牌挂在架子最高的地方，踮着脚，拜了又拜。')],
      ['awkward', '“替别人操心太多，会很累的吧？”',
        hina('sad', '……我，是不是多管闲事了？'),
        hina('normal', '没、没什么！下山吧，天要黑了。')],
      ['neutral', '“那快补一个，神明还没下班。”',
        hina('happy', '啊哈哈，说得对！那就……“愿明天也能吃得香”！'),
        hina('normal', '很朴素吧？可是这样就很幸福了呀。')],
    ]),
  },

  kanade: {
    park: dateScene('kanade', 'park', '湖畔的朗读会', [
      kanade('normal', '这里的长椅……风吹过来的时候，会有水的味道。我很喜欢。'),
      narr('她从布包里取出那本旧诗集。书页的边角磨得圆圆的，像被握过很多次的手。'),
      kanade('blush', '那个……我，有在练习。念给别人听。只是，还没有过“别人”。'),
      me('那今天我来当“别人”。'),
      kanade('blush', '……那么。请您，不要看着我……听就好。'),
    ], '一首很短的诗。她念完最后一个字，湖面静静的。', [
      ['neutral', '“很好听。你的声音很适合念诗。”',
        kanade('happy', '谢谢您……我念错了两个字，您没有发现吧？'),
        kanade('normal', '……说出来了。刚才应该瞒着您的。')],
      ['awkward', '“……啊，念完了？我差点睡着。”',
        kanade('sad', '……是呢。我的声音，太小了……'),
        narr('她合上书，把手叠在封面上。那天没有再翻开。')],
      ['best', '“再念一遍好吗？这次我想记住它。”',
        kanade('blush', '……记住……？'),
        narr('第二遍，她的声音不再发抖。念到“你”这个字时，她抬起眼睛，看了我一下。'),
        kanade('happy', '诗是会消失在风里的……可是，如果您记得，它就有地方可去了。')],
    ]),
    seaside: dateScene('kanade', 'seaside', '写给海的信', [
      kanade('normal', '海……比书里写的，声音更大呢。'),
      narr('她把鞋子整整齐齐地摆好，光着脚站在潮水刚好够不到的地方。'),
      kanade('happy', '我小时候，会把写好的诗装进瓶子里，丢进海里。'),
      me('有人回信吗？'),
      kanade('sad', '没有。……不过，我后来想，也许是我写得太小声了。'),
    ], '她手里握着一只小小的玻璃瓶。', [
      ['best', '“这一封给我吧。我来回信。”',
        kanade('blush', '……您，要收下吗？不是海……是您？'),
        narr('瓶子从她的手心落进我的手心，还带着体温。'),
        kanade('blush', '请……一个人的时候再看。回信，多久都没关系。我很会等。')],
      ['neutral', '“我们一起扔远一点试试。”',
        kanade('happy', '好。一、二……啊，只飞了一点点。'),
        kanade('normal', '不过……这次是两个人的份。也许，会漂得比较远。')],
      ['awkward', '“往海里丢瓶子，算乱扔垃圾吧？”',
        kanade('sad', '啊……是、是的呢。对不起，我没有想到……'),
        narr('她把瓶子收回布包里，扣上了扣子。')],
    ]),
    amusement: dateScene('kanade', 'amusement', '旋转木马的背面', [
      narr('人潮、广播、爆米花机的声音。奏抱紧布包，几乎贴着墙在走。'),
      kanade('sad', '对不起……人好多，声音都叠在一起，我有点……听不见自己了。'),
      me('要不要回去？'),
      kanade('normal', '……不。是您约我来的。我想看看，您喜欢的地方，是什么样子。'),
      kanade('blush', '只是……可以走慢一点吗？'),
    ], '她的手指轻轻揪住了我的衣角。', [
      ['awkward', '“多逛逛就习惯了！先去坐海盗船！”',
        kanade('sad', '海、海盗船……好、好的……'),
        narr('下来以后，她在洗手间里待了很久。出来时还在小声说着“对不起”。')],
      ['best', '带她绕到旋转木马背面的安静长椅。',
        kanade('blush', '这里……只听得见音乐。像是把热闹，装进了八音盒里。'),
        me('我喜欢的其实是这里。一直想带个人来看。'),
        kanade('happy', '……那么，我也喜欢上了。以后听到旋转木马的曲子，大概……都会想起今天。')],
      ['neutral', '“先买杯热可可，坐下来歇会儿。”',
        kanade('normal', '谢谢您……好甜。眼镜，起雾了。'),
        kanade('happy', '雾里面的灯……一团一团的，像蒲公英。')],
    ]),
    campus: dateScene('kanade', 'campus', '靠窗的两张椅子', [
      kanade('happy', '{player}同学。……我，先占好位子了。'),
      narr('图书馆最里侧，靠窗。那张总是空着的椅子上，放着她的手帕。'),
      kanade('blush', '平时……我都跟大家说，这里有人。其实没有的。只是……想留着。'),
      me('给谁留的？'),
      kanade('blush', '……以前不知道。最近……好像，知道了。'),
    ], '阳光慢慢移过桌面，移到她的指尖。', [
      ['awkward', '“占着座位不让人坐，不太好吧。”',
        kanade('sad', '……您说得对。是我任性了……'),
        narr('她默默收起手帕。之后的两个小时，只剩下翻书声。')],
      ['neutral', '“谢谢，那我就坐下啦。你在读什么？”',
        kanade('normal', '是外国的诗集。这个词，我查了三本字典，意思都不一样。'),
        kanade('happy', '我想……大概三个都对。喜欢一样东西，就会这样的。')],
      ['best', '“那以后这把椅子，就写我的名字吧。”',
        kanade('blush', '……！'),
        narr('她从笔记本上撕下一小角，写了几个字，折好，悄悄压在椅垫下面。'),
        kanade('blush', '写好了。……这样，就算您不在，我也不是一个人看书了。')],
    ]),
    shrine: dateScene('kanade', 'shrine', '灯笼下的短句', [
      narr('灯笼亮起来的时候，奏停下脚步，轻轻吸了一口气。'),
      kanade('blush', '……“灯火，是夜晚写给人的短笺”。……啊。刚刚，才想到的。请当作没有听见……'),
      narr('她慌忙把抽到的签文举到灯下。镜片上，映着两点小小的橙色。'),
      kanade('normal', '“待人：会来，但会迟到。”……您觉得，神明说的是谁呢？'),
    ], '她问得很轻，睫毛却一直在颤。', [
      ['best', '“抱歉，让你等了这么久。”',
        kanade('blush', '……啊。'),
        kanade('blush', '不久的。……不，也许很久。可是，您一开口，我就全忘记了。'),
        narr('她把那张签文折成细细的一条，没有系在树上，而是放进了诗集里。')],
      ['neutral', '“刚才那句短诗，下一句让我来接吧。”',
        kanade('happy', '好的……“灯火，是夜晚写给人的短笺”——'),
        me('“收信人，正好抬头”。'),
        kanade('happy', '……很好。真的，很好。')],
      ['awkward', '“签文这种东西，谁抽都差不多。”',
        kanade('sad', '……是呢。大概，印了很多张一样的吧。'),
        kanade('normal', '风凉了。我们……下去吧。')],
    ]),
  },

  reina: {
    park: dateScene('reina', 'park', '本日的模特', [
      reina('happy', '好，模特先生请坐到桥边！眼神要像“被猫抢走了鱼”！……就是这个！太棒了！不许动！'),
      narr('铅笔沙沙地响。她画画的时候完全不说笑话，绿色的眼睛认真得让人不敢眨眼。'),
      me('说起来，你的速写本里，怎么一张自画像都没有？'),
      reina('normal', '……啊啦，被发现了。因为我不知道要画哪一个我嘛。'),
    ], '她用玩笑的语气说着，笔却停住了。', [
      ['awkward', '“画最好看的那个不就行了。”',
        reina('normal', '哈哈，那倒是！……大家也都这么说。'),
        reina('sad', '嗯，今天就到这里吧。光线，变了。'),
        narr('她合上速写本，那幅画终究没有给我看。')],
      ['best', '“本子借我。我来画你。”',
        reina('blush', '你？画我？……噗，这是什么，土豆？土豆戴了假发？'),
        me('是笑起来的橘玲奈。'),
        reina('blush', '……笨蛋。画得这么丑，害我都想裱起来了。')],
      ['neutral', '“哪一个都是你啊。”',
        reina('happy', '哦呀，很会说嘛。加五分。'),
        reina('normal', '那作业就交给你啦：给我数数看，到底有几个。')],
    ]),
    seaside: dateScene('reina', 'seaside', '调不出来的颜色', [
      reina('normal', '看那道光！橙色里夹着紫，紫里面还有一点点绿……啊啊，我的颜料里没有这个色！'),
      narr('她举着一次性相机比划了半天，最后又放了下来。'),
      me('不拍吗？只剩几张了？'),
      reina('normal', '剩最后一张。……拍下来就会变成“照片”。可我想要的是“现在”。'),
      reina('blush', '哎呀，突然说起文艺话了。快吐槽我。'),
    ], '太阳只剩最后一条边。', [
      ['neutral', '“那就用眼睛多看一会儿。”',
        reina('happy', '赞成！来，坐下坐下，特等席！'),
        reina('normal', '……明天要是调出这个颜色了，就取名叫“跟你一起看的橙”。土吧？')],
      ['best', '拿过相机，反过来对着两个人：“‘现在’里也有我们啊。”',
        reina('blush', '等、等等，我头发被风——', { sfx: 'shutter' }),
        reina('blush', '……真是的。我可是专拍别人的，很久没有被拍进去了。', { sfx: 'heart_chime' }),
        reina('happy', '洗出来以后，要给我两张哦。一张贴速写本，一张……保密。')],
      ['awkward', '“别浪费胶卷嘛，随便拍一张得了。”',
        reina('sad', '随便啊……嗯，随便。'),
        narr('快门响了一声。她连取景框都没有看。', { sfx: 'shutter' })],
    ]),
    amusement: dateScene('reina', 'amusement', '大头贴机的最后一张', [
      reina('happy', '大头贴！新机型！有二十四种边框！{player}，冲了！'),
      me('里面也太挤了吧。'),
      reina('happy', '挤才有气氛嘛。来，三、二、一——你怎么每张都在闭眼！'),
      narr('帘子里只有一点点大。她的肩膀抵着我的，头发上有橙花的味道。'),
      reina('blush', '……最、最后一张了。摆什么姿势，由你决定。'),
    ], '屏幕上跳着倒数：五、四——', [
      ['best', '什么姿势都不摆，只是转过头看着她。',
        reina('blush', '欸？看、看镜头啊！看我干嘛——', { sfx: 'shutter' }),
        narr('印出来的那一张，我在看她，她满脸通红地看着我。二十四种边框，哪一种都没用上。', { sfx: 'heart_chime' }),
        reina('blush', '……这张我没收。全部没收。不、不准讨价还价！')],
      ['neutral', '“比剪刀手！最经典的！”',
        reina('happy', '老土——！可是意外地可爱！'),
        reina('normal', '贴你的电话机上，不许撕哦。我会抽查的。')],
      ['awkward', '“快点拍完吧，里面好热。”',
        reina('sad', '……好好好，拍完啦。给，你那份。'),
        reina('normal', '下次我找别人拍好了。开玩笑的。……大概。')],
    ]),
    campus: dateScene('reina', 'campus', '空教室的画展', [
      reina('happy', '欢迎光临！橘玲奈迷你画展，地点：假日的教室。观众：一名！'),
      narr('黑板上贴满了速写。打瞌睡的老师、小卖部抢面包的人群、替花浇水的校工。全是没人注意过的瞬间。'),
      me('这张……是我？还有这张。这张也是。'),
      reina('blush', '那、那是因为你老在我眼前晃！取材方便而已！'),
      reina('normal', '喂，认真问你。我爸妈希望我考“正经的”大学。画画这种事……你觉得呢？'),
    ], '她坐在讲台上晃着腿，没有看我。', [
      ['neutral', '“别急着决定，慢慢想。”',
        reina('normal', '嗯。你说话真像老师。不过……也对。'),
        reina('happy', '那么今天先闭馆！请本画家喝罐咖啡吧！')],
      ['awkward', '“画画当兴趣就好了吧？”',
        reina('sad', '……啊哈哈。果然，大家都这么说呢。'),
        narr('她一张一张揭下黑板上的画，动作很轻，没有再说笑。')],
      ['best', '“以后真的开画展，第一张票要留给我。”',
        reina('blush', '……你是说“以后”哦？不是“如果”？'),
        reina('blush', '糟糕，灰尘进眼睛了。都怪黑板擦。'),
        reina('happy', '好！给你001号！不过呢——展览的第一幅画，可能会让你很害羞哦。')],
    ]),
    shrine: dateScene('reina', 'shrine', '一百零八级与高跟靴', [
      reina('sad', '呼……呼……谁、谁设计的台阶！完全没有考虑过高跟靴！'),
      me('是你说这双靴子“死也要穿”的。'),
      reina('normal', '因为搭配起来最好看嘛。……脚后跟磨破了而已，小事小事。'),
      narr('她笑着摆手，走路却一瘸一拐的。前面还有四十多级。'),
      reina('blush', '看什么看。本小姐就算瘸着，也是很优雅的。'),
    ], '灯笼的光里，她偷偷咬着嘴唇。', [
      ['awkward', '“谁叫你爱漂亮，活该。”',
        reina('sad', '……是是是，我活该。'),
        reina('normal', '我在这里等，你自己上去拜吧。不用管我。')],
      ['best', '蹲下来：“上来。逞强的时间结束了。”',
        reina('blush', '哈？！这、这么多人……会被看到的啦……'),
        narr('过了好久，背上一暖。她把脸埋在我的肩后，轻得像一片叶子。'),
        reina('blush', '……喂。就算有一天，我没有那么好看了……你也会停下来等我吗？……算了，当我没说！')],
      ['neutral', '递上创可贴：“先贴上，慢慢走。”',
        reina('happy', '你居然随身带这个？贴心加十分。'),
        reina('normal', '嗯，能走了。下次约这里，我穿球鞋。……是说，有下次的话。')],
    ]),
  },
};

// ───────────────────────── 7. 季节与校园事件 ─────────────────────────
// 多数事件每学年重复，文本不写死年级；除诗音与健太（开场即登场）外，不假定其他人已结识。

export const SEASONAL_EVENTS = {
  exam_top: {
    id: 'exam_top',
    title: '成绩公布 · 榜单最上面的名字',
    bg: 'bg_classroom',
    cg: null,
    lines: [
      narr('公告栏前挤满了人。墨水未干的榜单，从天花板一直垂到地面。', { sfx: 'page' }),
      kenta('让一让让一让！我从最下面开始帮你找……没有，没有，还是没有……'),
      kenta('……喂。喂喂喂。你在最上面啊！前十名！你是谁！把我的死党还给我！', { sfx: 'stat_up' }),
      shion('happy', '恭喜你，{player}。……我从那边就看到你的名字了。'),
      shion('blush', '离我这么近。一抬头就能看见，真好。'),
      narr('走廊上，好几道目光朝我看过来。那些亮着台灯的夜晚，原来都算数。'),
    ],
    meta: { event: 'exam', tier: 'top' },
  },
  exam_mid: {
    id: 'exam_mid',
    title: '成绩公布 · 不上不下的风景',
    bg: 'bg_classroom',
    cg: null,
    lines: [
      narr('榜单很长。我的名字在中间，前后都是人，像早高峰的电车。', { sfx: 'page' }),
      kenta('中间好啊！往上看有目标，往下看有我！'),
      me('你在哪儿？'),
      kenta('别找了，弯腰会闪到的。走，拉面，我请！……大碗的你自己补差价。'),
      shion('normal', '{player}。最后那道大题，你的思路是对的，只是没写完吧？'),
      shion('happy', '差一点点的人，下次最可怕了。我会小心的。'),
    ],
    meta: { event: 'exam', tier: 'mid' },
  },
  exam_low: {
    id: 'exam_low',
    title: '成绩公布 · 弯下腰才看得见',
    bg: 'bg_classroom',
    cg: null,
    lines: [
      narr('我从榜首看起，看得脖子发酸，最后蹲了下来。', { sfx: 'stat_down' }),
      kenta('哟，邻居！欢迎来到地下室！这里冬暖夏凉！'),
      me('……补考通知，你也有？'),
      kenta('有，还是彩色的。笑一个嘛，兄弟。榜单每次都会撕下来重贴的，对吧？'),
      narr('放学后，我的桌上放着一本字迹端正的笔记。封面贴着便条：“重点画好了。不许跟别人说。”', { sfx: 'page' }),
      narr('不远处，绯红色的长发在走廊转角一闪就不见了。'),
    ],
    meta: { event: 'exam', tier: 'low' },
  },
  sports_festival: {
    id: 'sports_festival',
    title: '五月 · 运动会，最后一棒',
    bg: 'bg_campus_spring',
    bgm: 'spring',
    cg: null,
    lines: [
      narr('五月晴。白线、彩旗、震耳欲聋的广播进行曲。'),
      kenta('大事不好！接力最后一棒的田中吃坏了肚子！全班投票决定，由你顶上！'),
      me('什么时候投的票？'),
      kenta('刚才！我一个人投的！'),
      narr('来不及抗议，枪声已经响了。接力棒拍进掌心的时候，我们班是第三名，前面的背影只差五步。', { sfx: 'stat_up' }),
      narr('加油声像浪一样涌过来。最后一个弯道——'),
    ],
    choice: {
      prompt: '该怎么跑？',
      options: [
        {
          id: 'sprint', label: '不管了，从现在开始全力冲刺！', stressDelta: 6, statDelta: { sports: 4, guts: 3 },
          replyLines: [
            narr('肺在烧，耳边只剩风声。冲线时我几乎是摔过去的，胸口撞上了白色的终点带。', { sfx: 'stat_up' }),
            kenta('赢啦——！！是哪个天才投票选你的！是我啊！！'),
          ],
        },
        {
          id: 'pace', label: '稳住呼吸，最后二十米再发力。', stressDelta: 2, statDelta: { sports: 3, misc: 2 },
          replyLines: [
            narr('一步，两步。最后二十米，我从外道追了上去，第二名。', { sfx: 'stat_up' }),
            kenta('冷静得像个老头子！不过刚才那下超车，帅到我想给你倒茶！'),
          ],
        },
        {
          id: 'help', label: '旁边的选手摔倒了，先拉他一把。', stressDelta: -4, statDelta: { guts: 4, charm: 2 },
          replyLines: [
            narr('我们俩搭着肩膀，最后一个跑过终点。全场却响起了比第一名更长的掌声。', { sfx: 'heart_chime' }),
            kenta('笨蛋，倒数第一啊！……不过，当你死党真有面子。'),
            narr('看台角落里，有个人拍手拍得特别久，连帽子掉了都没发现。'),
          ],
        },
      ],
    },
    meta: { event: 'sports_festival' },
  },
  summer_fireworks: {
    id: 'summer_fireworks',
    title: '八月 · 花火大会的夜晚',
    bg: 'bg_shrine_winter',
    bgm: 'summer',
    cg: null,
    lines: [
      narr('八月的夜，神社前的石阶两侧挂满了灯笼。苹果糖、捞金鱼、烤鱿鱼的烟，木屐声叮叮咚咚。'),
      kenta('夏天！祭典！浴衣！我为了今天，攒了好久的零用钱！'),
      me('然后呢？'),
      kenta('刚才捞金鱼花光了。一条都没捞到。借我两百块。'),
      narr('咻——咚。', { sfx: 'sakura_chime' }),
      narr('第一朵烟花在头顶绽开，所有人都抬起了头。红的、金的、蓝的光，轮流落在每一张脸上。'),
      kenta('……喂，你说，很多年以后，我们还会记得今天吗？'),
    ],
    choice: {
      prompt: '最大的一朵升上了夜空。',
      options: [
        {
          id: 'remember', label: '“会的。连你借的两百块一起记着。”', stressDelta: -12, statDelta: { charm: 1, misc: 1 },
          replyLines: [
            kenta('小气鬼！……嘿嘿，那我就一直不还好了。这样你就忘不掉我了。'),
            narr('烟花的余烬慢慢落向海面。我们谁也没说话，直到最后一点光也熄灭。'),
          ],
        },
        {
          id: 'wish', label: '闭上眼睛，在心里许一个愿。', stressDelta: -10, statDelta: { culture: 2 },
          replyLines: [
            narr('轰鸣声里，我想到了一个人的侧脸。睁开眼时，漫天都是金色的雨。', { sfx: 'heart_chime' }),
            kenta('你许愿了吧？对烟花许愿有用吗？……等等，我也要！再来一发——！'),
          ],
        },
        {
          id: 'crowd', label: '回头看看身后的人群。', stressDelta: -8, statDelta: { misc: 2 },
          replyLines: [
            narr('人群都仰着头。只有一个穿浅色浴衣的女生没有在看烟花。对上目光的瞬间，她慌忙举起团扇遮住了脸。'),
            narr('下一朵烟花亮起时，那里已经没有人了。团扇上，好像画着一只考拉。'),
          ],
        },
      ],
    },
    meta: { event: 'summer_fireworks' },
  },
  cultural_festival: {
    id: 'cultural_festival',
    title: '十一月 · 星樱学园文化祭',
    bg: 'bg_campus_autumn',
    bgm: 'autumn',
    cg: null,
    lines: [
      narr('银杏落了满地，像有人给校园铺了一层金箔。手绘招牌从校门一路排到礼堂。'),
      kenta('我们班的怀旧咖啡厅，目前营业额：三百元。其中两百是我自己喝的。'),
      shion('normal', '早川同学，走廊的逃生通道不可以堆纸箱。……{player}，你的领结歪了。'),
      shion('happy', '店员先生，等我巡视完，可以来点一杯红茶吗？'),
      kenta('听见没！白川同学要来！全体打起精神！……喂，离收摊还有一小时，你打算怎么过？'),
    ],
    choice: {
      prompt: '文化祭的最后一小时——',
      options: [
        {
          id: 'work', label: '留下来把咖啡厅撑到最后。', stressDelta: 3, statDelta: { guts: 3, charm: 2 },
          replyLines: [
            shion('happy', '红茶很好喝。……水有点烫，不过，看得出你很认真。'),
            kenta('打烊！总营业额破万！今晚的庆功宴，我要喝三罐可乐！'),
          ],
        },
        {
          id: 'club', label: '去自己社团的展位帮忙。', stressDelta: 2, statDelta: { club: 4, misc: 1 },
          replyLines: [
            narr('社员把记录本递给我：来访人数一栏，正字画了整整两页。', { sfx: 'stat_up' }),
            narr('“辛苦了。有你在真好。”夕阳里，那句话听起来有一点重，也有一点暖。'),
          ],
        },
        {
          id: 'wander', label: '一个人慢慢逛完每一间教室。', stressDelta: -8, statDelta: { culture: 3 },
          replyLines: [
            narr('鬼屋、天象仪、旧书市集。留言簿上写满了陌生人的字。'),
            narr('其中一页画着一只小考拉，旁边写着：“今天也看到了。太好了。”看到了什么呢？没有写。', { sfx: 'page' }),
          ],
        },
      ],
    },
    meta: { event: 'cultural_festival' },
  },
  school_trip: {
    id: 'school_trip',
    title: '一九九七年十月 · 京都修学旅行',
    bg: 'bg_campus_autumn',
    bgm: 'autumn',
    cg: null,
    lines: [
      narr('二年级的秋天。清晨在校门口集合以后，新干线把整个年级载到了京都。'),
      kenta('京都！古都！舞妓！……为什么我的行程表上，全是寺？'),
      shion('normal', '因为是修学旅行，早川同学。集合时间六点，迟到的小组写一千字感想。'),
      narr('傍晚，我和小组走散了。石阶两旁的灯笼一盏盏亮起来，远处传来晚钟。', { bg: 'bg_shrine_winter' }),
      kenta('找到你了！听说沿着这条灯笼路走到底都不回头，心里想的人就会出现！怎么样，走不走？'),
    ],
    choice: {
      prompt: '离集合还有二十分钟。',
      options: [
        {
          id: 'walk', label: '走到底，绝不回头。', stressDelta: -8, statDelta: { guts: 3, culture: 2 },
          replyLines: [
            narr('走到一半，身后好像有人轻轻“啊”了一声。我忍住了，没有回头。'),
            narr('路的尽头只有一座小小的石灯。可是掌心莫名地有点热，像是刚刚被谁祝福过。', { sfx: 'sakura_chime' }),
          ],
        },
        {
          id: 'souvenir', label: '去给大家挑伴手礼。', stressDelta: -6, statDelta: { charm: 2, misc: 2 },
          replyLines: [
            kenta('木刀！一定要买木刀！……你怎么在看发簪和信纸？啊——哦——原来如此——'),
            me('闭嘴，帮我拿着袋子。'),
          ],
        },
        {
          id: 'photo', label: '用一次性相机拍下这条路。', stressDelta: -6, statDelta: { culture: 3 },
          replyLines: [
            narr('咔嚓。回去冲洗出来以后，照片里灯笼连成一条河。', { sfx: 'shutter' }),
            narr('照片一角，石灯笼后面露出半截焦糖色的头发。大概是哪个班也走散了的人吧。'),
          ],
        },
      ],
    },
    meta: { event: 'school_trip', year: 2 },
  },
  christmas_party: {
    id: 'christmas_party',
    title: '十二月二十四日 · 平安夜舞会',
    bg: 'bg_campus_winter',
    bgm: 'winter',
    cg: null,
    lines: [
      narr('十二月二十四日，傍晚开始下雪。学生会在礼堂办了圣诞舞会，彩灯一直牵到校门口。', { sfx: 'sakura_chime' }),
      kenta('看我这身！跟表哥借的西装！……裤子是他初中时的，别看脚踝。'),
      shion('normal', '欢迎光临。……很合身哦，{player}。差点没认出来。'),
      shion('blush', '我是主办方，要忙到最后一支舞。所以……你要好好享受，连我的份一起。'),
      narr('唱片机的针落下去，第一支华尔兹响了。窗外的雪，慢慢盖住了白天的脚印。'),
    ],
    choice: {
      prompt: '最后一支舞开始前——',
      options: [
        {
          id: 'help', label: '“换我来看场子，你去歇一支舞。”', stressDelta: -6, statDelta: { guts: 1, charm: 3 },
          replyLines: [
            shion('blush', '……那，你陪我站在这里就好。光是听着音乐，就很像在跳舞了。', { sfx: 'heart_chime' }),
            narr('礼堂的灯暗下来。她的脚尖，在裙摆底下悄悄打着拍子。'),
          ],
        },
        {
          id: 'dance', label: '鼓起勇气，走进舞池。', stressDelta: -10, statDelta: { charm: 2, culture: 2 },
          replyLines: [
            narr('踩了三次脚，道了三次歉，笑了不知多少次。原来跳舞最重要的不是舞步。', { sfx: 'stat_up' }),
            kenta('快看！我也有舞伴了！……是拖把！别拍照！'),
          ],
        },
        {
          id: 'snow', label: '到外面看一会儿雪。', stressDelta: -14, statDelta: { culture: 1 },
          replyLines: [
            narr('校门的石柱上，不知是谁堆了一只小小的雪考拉，鼻子是一颗黑色的纽扣。'),
            narr('旁边的雪地上写着“Merry Christmas”。没有写给谁，字却被人认真地描了两遍。'),
          ],
        },
      ],
    },
    meta: { event: 'christmas_party' },
  },
  new_year_shrine: {
    id: 'new_year_shrine',
    title: '一月一日 · 星樱神社初诣',
    bg: 'bg_shrine_winter',
    bgm: 'winter',
    cg: null,
    lines: [
      narr('新年的第一天。呼出的白气混着甜酒的热气，一百零八级石阶上排满了人。'),
      kenta('新年快乐！今年的目标：交到女朋友！跟去年一样！'),
      me('也跟前年一样吧。'),
      kenta('传统是要守护的！来，抽签抽签！三个签筒，随便挑一个！'),
    ],
    choice: {
      prompt: '摇哪一个签筒？',
      options: [
        {
          id: 'left', label: '左边，漆都磨掉了的旧签筒。', stressDelta: -12, statDelta: { guts: 2, charm: 1 },
          replyLines: [
            narr('大吉。“愿望：成。待人：已在近处，只是未曾开口。”', { sfx: 'sakura_chime' }),
            kenta('大吉！快给我蹭蹭！……“已在近处”？是说我吗？'),
            me('肯定不是你。'),
          ],
        },
        {
          id: 'middle', label: '中间，大家都在摇的那个。', stressDelta: -6, statDelta: { misc: 2 },
          replyLines: [
            narr('末吉。“学业：积小步，可至远方。失物：会以别的样子回来。”', { sfx: 'page' }),
            kenta('末吉最好了，以后只会往上走！……我说得很有哲理吧？'),
          ],
        },
        {
          id: 'right', label: '右边，孤零零没人碰的那个。', stressDelta: -2, statDelta: { guts: 3 },
          replyLines: [
            narr('凶。“出行：留心脚下。”话音未落，我在石阶上滑了一跤。', { sfx: 'stat_down' }),
            kenta('好准！喂，系在树上就没事了。……看吧，坏运气一次用完，今年只剩好事了！'),
          ],
        },
      ],
    },
    meta: { event: 'new_year_shrine' },
  },
  valentine_choco: {
    id: 'valentine_choco',
    title: '二月十四日 · 认得的字迹',
    bg: 'bg_classroom',
    bgm: 'winter',
    cg: null,
    lines: [
      narr('二月十四日。整栋校舍的空气都是甜的，男生们假装若无其事地，第四次整理自己的抽屉。'),
      kenta('零。零。还是零。连我妈都说“今年就免了吧”。……你抽屉里那个是什么？'),
      narr('课本下面压着一只系了丝带的小盒子。卡片上只有一行字：“给{player}。不是人情巧克力，请不要误会。”', { sfx: 'heart_chime' }),
      narr('没有署名。可是这笔字，我认得。一看到，就想起了她低头写字的样子。'),
      kenta('……本命？是本命吧！！我的青春在流泪！快，掰我一个角！'),
      me('不行。这一块，一个角都不能分。'),
      narr('放学路上我拆开了它。有一点苦，然后很甜。明天见到她的时候，该用什么表情说谢谢呢。'),
    ],
    meta: { event: 'valentine_choco' },
  },
  valentine_haruka_locker: {
    id: 'valentine_haruka_locker',
    title: '二月十四日 · 鞋柜里的小考拉',
    bg: 'bg_campus_winter',
    bgm: 'winter',
    cg: null,
    lines: [
      narr('放学时雪又下了起来。我打开鞋柜，一个小小的纸包从鞋子上滑了下来。', { sfx: 'page' }),
      narr('透明纸里包着一颗手工巧克力，圆得不太规整。封口的地方，贴着一枚小小的考拉贴纸。'),
      me('没有名字……。'),
      narr('翻到背面，有一行很小很小的铅笔字，改过好几次：“天气冷，请注意身体。”', { sfx: 'heart_chime' }),
      narr('我把巧克力放进嘴里。很甜，甜得有点笨拙，像是谁把砂糖多放了一勺，又多放了一勺。'),
      narr('校门外的雪地上，一串小小的脚印跑向车站。在第一个转角，它停过一下，好像回头看了看。'),
    ],
    meta: { event: 'valentine_haruka_locker', heroineId: 'haruka' },
  },
};

// ───────────────────────── 8. 炸弹系统 ─────────────────────────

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
  },
};

// ───────────────────────── 9. 雾岛晴香 · 八次偶遇 ─────────────────────────

const harukaAct = (act, title, bg, bgm, { meta, ...rest }) => ({
  id: `haruka_act_${act}`,
  title,
  bg,
  bgm,
  cg: null,
  ...rest,
  meta: { event: 'haruka_act', heroineId: 'haruka', harukaAct: act, ...meta },
});
const phoneVoice = (text, extra) => voice('电话里的声音', text, extra);

export const HARUKA_ACTS = [
  harukaAct(1, '放学后的走廊 · 掉落的小考拉', 'bg_classroom', 'spring', {
    cg: 'cg_haruka_hallway',
    cgUnlock: 'cg_haruka_hallway',
    lines: [
      narr('砰！', { ...HALLWAY_CG, sfx: 'stat_down' }),
      narr('放学后的走廊转角，有什么软软的东西撞进了我怀里。笔记本哗啦啦地散了一地，在夕阳里翻着页。', { ...HALLWAY_CG, sfx: 'page' }),
      unknown('blush', '啊……！对、对不起！我没有看路，我、我……！', HALLWAY_CG),
      narr('焦糖色的短发，清澈的茶色眼睛。她抬头看见我的瞬间，整个人都僵住了，脸一直红到耳朵尖。', HALLWAY_CG),
      me('没事，是我走太快了。你有没有受伤？', HALLWAY_CG),
      narr('我蹲下来帮她捡笔记本。最后捡到的，是一只圆滚滚的小考拉挂件，链子断了，还紧紧抱着一小截树枝。', HALLWAY_CG),
      unknown('blush', '那个是……！那是，很重要的……', { cg: null }),
    ],
    choice: {
      prompt: '小考拉躺在我的手心里，绒毛有些旧了。',
      options: [
        {
          id: 'fix', label: '把断掉的链子扣好，再还给她。', affectionDelta: 6, heartbeatDelta: 6,
          replyLines: [
            me('好了。它抱得真紧，摔成这样都没松手。'),
            unknown('blush', '……嗯。考拉一旦抱住了……就不会放开的。', { sfx: 'heart_chime' }),
            narr('她用双手接过去，按在胸口，深深鞠了一躬，然后跑掉了。'),
            unknown('happy', '（……他一点都没变。太好了。）'),
          ],
        },
        {
          id: 'return', label: '“给，你的考拉。很可爱。”', affectionDelta: 4, heartbeatDelta: 4,
          replyLines: [
            unknown('blush', '可、可、可爱……！是、是说考拉吧！对，考拉！'),
            narr('她抱着笔记本往后退，差点又撞上门框，然后一溜烟跑得没影了。'),
          ],
        },
        {
          id: 'careful', label: '“下次在走廊别跑啦。”', affectionDelta: 2, heartbeatDelta: 2,
          replyLines: [
            unknown('sad', '是……对不起。我会小心的。'),
            narr('她接过考拉，走了几步，又回头看了我一眼，才消失在转角。'),
          ],
        },
      ],
    },
  }),

  harukaAct(2, '深夜十一点四十七分 · 打错的电话', 'bg_bedroom', 'summer', {
    lines: [
      narr('夏夜，十一点四十七分。电话突然响了，我怕吵醒爸妈，扑过去一把抓起话筒。', { sfx: 'phone_ring' }),
      me('喂，你好。我是{player}。'),
      phoneVoice('…………'),
      narr('没有人说话。只听得见很轻的呼吸声，还有电话那头的风铃，叮地响了一下。'),
      me('喂？请问是哪位？'),
      phoneVoice('啊……！那、那个，我、我是……不、不对，请问……是、是荞麦面店吗？'),
      me('……现在快十二点了哦。'),
      phoneVoice('啊……对、对不起打错了！！'),
    ],
    choice: {
      prompt: '声音有点耳熟。话筒那头，她还没有挂断。',
      options: [
        {
          id: 'hangup', label: '“没关系。……那我挂了哦。”', affectionDelta: 2, heartbeatDelta: 2,
          replyLines: [
            phoneVoice('是、是的！打扰了！晚安！'),
            narr('嘟——嘟——。一个打错电话的人，为什么要说晚安呢。'),
            unknown('blush', '（……笨蛋，笨蛋，我这个大笨蛋。什么荞麦面店啊……明明练习了十一遍的。）'),
          ],
        },
        {
          id: 'goodnight', label: '“没关系。天这么热，你也早点睡，晚安。”', affectionDelta: 6, heartbeatDelta: 7,
          replyLines: [
            phoneVoice('……！晚、晚安……！谢、谢谢您！', { sfx: 'heart_chime' }),
            narr('嘟——嘟——。挂断前的最后一秒，我好像听见了一声小小的、开心的尖叫。'),
            unknown('blush', '（他说……晚安。他对我说晚安了……考拉，你听见了吗？）'),
          ],
        },
        {
          id: 'ask', label: '“我们……是不是在哪里见过？”', affectionDelta: 4, heartbeatDelta: 6,
          replyLines: [
            phoneVoice('没、没有！完全没有！我只是路过的！路过的打错电话的人！'),
            narr('嘟——嘟——。……“路过”是什么意思？'),
            unknown('sad', '（……要是刚才说“有”，就好了。）'),
          ],
        },
      ],
    },
  }),

  harukaAct(3, '秋日图书馆 · 斜对面的座位', 'bg_classroom', 'autumn', {
    lines: [
      narr('秋天的图书馆，阳光像蜂蜜一样慢。我从习题里抬起头，发现斜对面坐着一个人。'),
      narr('焦糖色的短发，别着一只小考拉发夹。她把一本《世界有袋类图鉴》竖在面前，竖得很高。'),
      me('（……书拿反了。）'),
      koala('blush', '……！'),
      narr('图鉴“啪”地倒下来。她手忙脚乱地摊开笔记，写错一个字，划掉；又错一个，再划掉。'),
      narr('奇怪的是，她手边明明有橡皮。只有半块，装在小小的透明袋子里，像标本一样，碰都不碰。', { sfx: 'page' }),
    ],
    choice: {
      prompt: '她的笔记上，已经划掉了五个字。',
      options: [
        {
          id: 'lend', label: '把自己的橡皮轻轻推过去。', affectionDelta: 6, heartbeatDelta: 7,
          replyLines: [
            koala('blush', '……啊。', { sfx: 'heart_chime' }),
            narr('她看着那块橡皮，看了很久很久，眼眶一点点红了。'),
            koala('happy', '……谢谢你。又……不，没什么。谢谢。'),
            narr('又？我还没来得及问，闭馆的铃声就响了。'),
          ],
        },
        {
          id: 'smile', label: '指指图鉴，小声说：“反了。”', affectionDelta: 4, heartbeatDelta: 5,
          replyLines: [
            koala('blush', '这、这是……考拉倒挂的时候的读法！'),
            me('考拉会倒挂吗？'),
            koala('blush', '……不会。对不起。'),
          ],
        },
        {
          id: 'study', label: '低下头，继续做题。', affectionDelta: 1, heartbeatDelta: 2,
          replyLines: [
            narr('再抬起头时，对面已经空了。桌上留着一颗牛奶糖，和一张纸条。'),
            narr('“学习辛苦了。”字写得小小的，末尾画着一只考拉。', { sfx: 'page' }),
          ],
        },
      ],
    },
  }),

  harukaAct(4, '文化祭的傍晚 · 多出来的一只鲷鱼烧', 'bg_campus_autumn', 'autumn', {
    lines: [
      narr('文化祭快要收摊了。银杏树下的鲷鱼烧摊子前，已经没有别的客人。'),
      koala('normal', '欢迎光临！刚出炉的鲷鱼烧，红豆馅和奶油——'),
      koala('blush', '……馅。'),
      narr('系着围裙的女生举着夹子，定住了。胸前的名牌被一枚大大的考拉徽章挡住，只看得见最后一个“香”字。'),
      me('一个红豆的。……你脸上有面粉。'),
      koala('blush', '欸？！哪、哪里？！这里？这里吗？'),
      narr('她用沾满面粉的手去擦，越擦越白。递过来的纸袋沉甸甸的，里面有两个。'),
      me('咦，我只点了一个。'),
      koala('blush', '那、那是……找零！不对，是、是我数错了！我数学不好！'),
      narr('同班的女生在后面喊：“喂，你不是说五点就去逛的吗？怎么在这儿站了一整天啊？”'),
      koala('sad', '（……因为他从早上起，还没有经过这里嘛。）'),
      narr('走远以后我咬了一口。多出来的那一只，鱼尾巴上用巧克力歪歪扭扭地画了一张笑脸。', { sfx: 'heart_chime' }),
    ],
  }),

  harukaAct(5, '夏日黄昏 · 防波堤上的快门', 'bg_seaside_sunset', 'summer', {
    lines: [
      narr('高二的夏天。我沿着防波堤散步，海面被落日烧成一整片橘红。'),
      narr('咔嚓。', { sfx: 'shutter' }),
      koala('blush', '啊……！我、我是在拍海！真的是在拍海！'),
      narr('白色的连衣裙，草帽，还有那只小考拉。她把一次性相机藏到身后，差点从石阶上滑下去，我赶紧扶住了她。'),
      me('小心。……我们好像经常遇到。'),
      koala('blush', '是、是呢……好巧。真的，好巧……'),
      koala('normal', '那个……你看，太阳碰到海的时候，是没有声音的。'),
      koala('sad', '明明是这么大的事情……却谁也不会发现。'),
    ],
    choice: {
      prompt: '海浪声里，她的侧脸有一点寂寞。',
      options: [
        {
          id: 'together', label: '“那我们一起看着，就不算没人发现了。”', affectionDelta: 7, heartbeatDelta: 8,
          replyLines: [
            koala('blush', '……嗯。', { sfx: 'heart_chime' }),
            narr('我们隔着一只草帽的距离坐下来，谁也没有说话，直到最后一点光沉进海里。'),
            koala('happy', '……今天的事，我会记得一辈子。啊，我是说日落！日落！'),
          ],
        },
        {
          id: 'photo', label: '“要不要我帮你拍一张？”', affectionDelta: 5, heartbeatDelta: 5,
          replyLines: [
            koala('blush', '不、不用了！胶卷刚才……用完了。最后一张。'),
            koala('happy', '不过没关系。最想拍的，已经拍到了。'),
          ],
        },
        {
          id: 'name', label: '“对了，你叫什么名字？”', affectionDelta: 4, heartbeatDelta: 7,
          replyLines: [
            koala('blush', '我、我叫……！'),
            narr('呜——！渡轮的汽笛盖过了一切。等声音散去，她已经红着脸跑到了坡道上面。'),
            koala('sad', '（……下次。下次一定，好好告诉他。）'),
          ],
        },
      ],
    },
  }),

  harukaAct(6, '新年的灯笼 · 没有写名字的绘马', 'bg_shrine_winter', 'winter', {
    lines: [
      narr('元旦的神社，灯笼在雪里晕开一圈一圈的光。人群推着我往前走。'),
      narr('绘马架前，一个围着红围巾的女生踮着脚，想把木牌挂到最高的地方，怎么也够不着。'),
      me('我来吧。挂这里可以吗？'),
      koala('blush', '谢谢您……呀！是、是你……！不、不可以看！'),
      narr('晚了一步。灯光下，我看见了那行小小的字。'),
      narr('“希望他今年也健健康康。希望他想做的事，都能做成。”'),
      me('……没有写你自己的愿望啊。'),
      koala('blush', '这、这就是……我自己的愿望呀。'),
      narr('钟声响了。雪落在她的考拉发夹上，她双手合十，闭上眼睛，睫毛上沾着小小的白。', { sfx: 'sakura_chime' }),
      koala('happy', '新年快乐。……能在今年的第一天见到你，我的运气，已经全部用完了。'),
      narr('人潮涌过来。等我站稳，红围巾已经隐没在灯笼的光里，只剩木牌在风中轻轻地响。'),
      narr('能被她这样喜欢的“他”，真是个幸福的家伙啊。那时候，我居然是这么想的。'),
    ],
  }),

  harukaAct(7, '情人节 · 鞋柜里的考拉贴纸', 'bg_campus_winter', 'winter', {
    lines: [
      narr('二月十四日，清晨。昨夜的雪还没有人踩过，只有一串小小的脚印，从校门通到鞋柜前。'),
      narr('打开鞋柜。室内鞋上，端端正正地放着一只浅蓝色的盒子。', { sfx: 'page' }),
      narr('没有名字，也没有信。只有蝴蝶结旁边，贴着一枚小小的考拉贴纸。'),
      narr('盒子里是手工做的心形巧克力。边缘有点歪，正中间裂过一道缝，又用白巧克力仔仔细细地补了起来。', { sfx: 'heart_chime' }),
      me('考拉……。'),
      narr('撞在一起的走廊。拿反的图鉴。防波堤上的草帽。总是刚好出现，又总是慌慌张张跑开的，那个人。'),
      narr('鞋柜后面，传来很轻的一声“阿嚏”。'),
    ],
    choice: {
      prompt: '柱子后面，露出半截红围巾。',
      options: [
        {
          id: 'pretend', label: '假装自言自语：“真想当面跟她说声谢谢啊。”', affectionDelta: 7, heartbeatDelta: 9,
          replyLines: [
            narr('红围巾抖了一下。过了很久，柱子后面传来闷闷的、带着鼻音的声音。'),
            koala('blush', '……不、不客气……。啊！我、我不在这里！', { sfx: 'heart_chime' }),
            narr('脚步声啪嗒啪嗒地跑远了。我咬了一口巧克力。那道补起来的缝，是最甜的地方。'),
          ],
        },
        {
          id: 'chase', label: '绕到柱子后面去找她。', affectionDelta: 4, heartbeatDelta: 6,
          replyLines: [
            narr('柱子后面已经没有人了。雪地上的脚印深深浅浅，中间还摔过一跤，印出了一个小小的人形。'),
            narr('人形旁边，写着两个被匆忙抹掉一半的字。第一个，好像是“喜”。'),
          ],
        },
        {
          id: 'keep', label: '把考拉贴纸小心揭下来，贴进学生手册。', affectionDelta: 6, heartbeatDelta: 7,
          replyLines: [
            narr('贴纸在手册的第一页安了家。那只考拉眯着眼，像是抱住了什么，很满足的样子。'),
            koala('blush', '（……他留下来了。考拉，他把你留下来了哦。）', { sfx: 'heart_chime' }),
          ],
        },
      ],
    },
  }),

  harukaAct(8, '毕业前夕 · 雨夹雪的校门', 'bg_campus_winter', 'winter', {
    lines: [
      narr('毕业典礼就在眼前了。放学时雨夹着雪，我没有带伞，站在校门的屋檐下发呆。'),
      koala('normal', '那个……！请、请用这个！'),
      narr('一把浅蓝色的伞递到我面前，伞柄上挂着那只旧旧的小考拉。她自己的肩膀，已经淋湿了一半。'),
      me('那你怎么办？'),
      koala('happy', '我不要紧。我……很擅长跑步的。你也知道吧？我总是在跑。'),
      narr('她笑了。然后笑容慢慢地，像雪一样化掉了。'),
      koala('sad', '……时间过得真快呢。走廊也好，图书馆也好……再过不久，就不能“刚好路过”了。'),
      koala('blush', '{player}同学。我有一件事……就一件。这三年里，我一次都没能好好说完一句话。所以，只有这句，我练习了很久。'),
      koala('blush', '毕业那天……无论如何，能去看看樱花树吗？山坡上的，那棵传说之樱。'),
      koala('sad', '不用等很久。如果没有人来……就当作，是去看花的吧。'),
    ],
    choice: {
      prompt: '雨声很大。她攥着衣角，指节都发白了，却没有逃跑。',
      options: [
        {
          id: 'promise_wait', label: '“我会在樱花树下等你。你来之前，我哪儿也不去。”', affectionDelta: 12, heartbeatDelta: 15,
          replyLines: [
            koala('blush', '……！', { sfx: 'heart_chime' }),
            narr('她睁大了眼睛。落在脸颊上的，分不清是雨，还是雪，还是别的什么。'),
            koala('happy', '……嗯！那……那我也约好了！这一次，我不会再说“打错了”！绝对、绝对不会！'),
            narr('打错了……？我愣在原地。她已经跑进雨里，跑出好远，又转过身，用力地朝我挥手。'),
            narr('那是三年来第一次，她跑开的时候，是笑着回头的。', { sfx: 'sakura_chime' }),
          ],
        },
        {
          id: 'why', label: '“那里会有什么吗？”', affectionDelta: 4, heartbeatDelta: 6,
          replyLines: [
            koala('blush', '……有的。有一个胆小鬼，攒了三年的勇气。'),
            koala('blush', '大、大概吧！也可能只有毛毛虫！再见！'),
            narr('她跑进雨里。伞柄上的考拉，在我手里轻轻晃着。'),
          ],
        },
        {
          id: 'uncertain', label: '“那天可能会跟朋友们在一起……”', affectionDelta: 0, heartbeatDelta: 1,
          replyLines: [
            koala('sad', '……是呀。毕业典礼，大家都会在的。我说了奇怪的话，对不起。'),
            koala('happy', '伞，不用还了。……请不要感冒哦。'),
            narr('她转过身，这一次没有跑。小小的背影，在雨雪里走了很久很久。'),
          ],
        },
      ],
    },
    meta: { harukaPromiseOptionId: 'promise_wait' },
  }),
];

// ───────────────────────── 10. 健太情报 ─────────────────────────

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

// ───────────────────────── 11. 结局 ─────────────────────────
// 只引用必定发生过的情节（开场、初遇的固定台词；晴香线为第 1–5 次偶遇），不依赖玩家选过的选项。

const ending = (id, { title, subtitle, heroineId, lines, epilogue }) => ({
  id,
  title,
  subtitle,
  heroineId,
  cg: 'cg_confession_tree',
  scene: {
    id: `ending_${id}`,
    title: `一九九九年三月 · ${title}`,
    bg: 'bg_campus_spring',
    bgm: 'confession',
    cg: null,
    cgUnlock: 'cg_confession_tree',
    lines,
    meta: { event: 'ending', endingId: id, heroineId },
  },
  epilogue,
});

export const ENDINGS = {
  shion: ending('shion', {
    title: '篱笆那边的春天',
    subtitle: '白川诗音 · 青梅竹马结局',
    heroineId: 'shion',
    lines: [
      narr('一九九九年，三月。毕业典礼结束了。今年的樱花开得格外早。'),
      narr('桌子里有一封信。没有署名，只有一行无比熟悉的、端正的字：“在传说之樱下等你。”', { sfx: 'page' }),
      narr('我跑上山坡。绯红色的长发，在花瓣里回过头来。', { bg: 'bg_title_tree', sfx: 'sakura_chime' }),
      shion('normal', '……你迟到了六分钟。我可是提早了五分钟到的。'),
      me('诗音。……那封信，是你？'),
      shion('blush', '是我。毕业答辞写了三天。那封信，写了三年。'),
      shion('normal', '大家都说，白川诗音什么都做得到。可是只有一件事，我练习了多少遍，都做不好。'),
      shion('sad', '就是装作“只是青梅竹马”的样子。'),
      shion('blush', '我对你那么严格，是因为我害怕。怕你停下来，怕我们走到不同的地方去。……其实是我，一直在追着你的背影。'),
      narr('她抬起手，摘下了那只明黄色的发箍。风一下子吹开了她的长发。', TREE_CG),
      shion('blush', '现在站在这里的，不是学生会的白川同学。只是从小住在你隔壁的，诗音。', TREE_CG),
      shion('blush', '{player}。我喜欢你。从小学那年，你为了捡我的帽子掉进湖里，还浑身湿透地对我笑的那天起……一直，一直喜欢你。', { ...TREE_CG, sfx: 'heart_chime' }),
      me('……我也是。我这三年，就是为了能走到你身边，说这句话。', TREE_CG),
      shion('happy', '……笨蛋。你早就在了呀。', { ...TREE_CG, sfx: 'sakura_chime' }),
      narr('她哭着笑了。我伸手替她拂去肩上的花瓣，就像三年前的春天，她替我扶正领带那样。', TREE_CG),
    ],
    epilogue: '后来，两家之间的那道矮篱笆被拆掉了。诗音说，反正每天都要翻过去，太不像话。四月的早晨，她站在门口等我，领带依旧由她来系。“歪了哦。”她说。其实没有歪。我们都知道。',
  }),

  hina: ending('hina', {
    title: '终点线上的小太阳',
    subtitle: '朝仓阳菜 · 陪跑者结局',
    heroineId: 'hina',
    lines: [
      narr('一九九九年，三月。礼堂里的歌声停了，走廊上到处都是哭声和快门声。'),
      narr('我的桌上放着一个饭团。包装纸上写着：“请跑到传说之樱！终点有人等！”', { sfx: 'page' }),
      me('……都毕业了，还要我跑啊。'),
      narr('我还是跑了。坡道、石阶、最后一个弯。逆着光，有人张开双臂，拉着一条白色的终点带。', { bg: 'bg_title_tree', sfx: 'sakura_chime' }),
      hina('happy', '加油——！最后十米——！……冲线！辛苦了，{player}同学！'),
      hina('happy', '给，毛巾！还有盐渍柠檬！还有、还有……'),
      hina('sad', '……啊，不行。我明明决定了，今天要笑到最后的。'),
      hina('blush', '我啊，一直在为很多很多人加油。谁跑得好，我都开心。可是不知道从什么时候开始……', TREE_CG),
      hina('blush', '只有你跑的时候，我会忘记按秒表。', TREE_CG),
      hina('blush', '第一次见面那天，你按着肚子，那么难受，却一步都没有停。从那天起，不管操场上有多少人，我一眼就能找到你。', TREE_CG),
      hina('blush', '{player}同学。我喜欢你！以后的路……可以不要只让我在终点等，让我陪你一起跑吗？', { ...TREE_CG, sfx: 'heart_chime' }),
      me('每次跑完，我第一个想看到的都是你。……一起跑吧。你累了，我就背你。', TREE_CG),
      hina('happy', '呜……哇啊啊……！太好了……！啊，这个不是哭！是、是冲线后的汗！', { ...TREE_CG, sfx: 'sakura_chime' }),
      narr('白色的终点带被风吹起来，和花瓣一起，轻轻缠住了我们两个人的手。', TREE_CG),
    ],
    epilogue: '几年后，小小的公寓厨房，清晨四点半。闹钟还没响，我已经打好了鸡蛋。“蛋壳掉进去啦！罚洗碗！”阳菜从背后探出头来，笑得像刚升起来的太阳。便当有两份，一样大。她的笔记本换了新的，第一页写着：今天，两个人也都很努力。',
  }),

  kanade: ending('kanade', {
    title: '借书卡的最后一行',
    subtitle: '如月奏 · 诗与回信结局',
    heroineId: 'kanade',
    lines: [
      narr('一九九九年，三月。典礼结束后，我去图书馆还最后一本书。'),
      narr('是那本旧诗集。借书卡的最后一行，不知什么时候多了一句话：“下一页，在樱花树下。”', { sfx: 'page' }),
      narr('山坡上，深靛蓝的长发被风轻轻托起。她抱着一本手工装订的小册子，站在落花中间。', { bg: 'bg_title_tree', sfx: 'sakura_chime' }),
      kanade('blush', '{player}同学……您，读到了呢。'),
      kanade('normal', '我一直觉得……有些话太轻了，说出口就会被风吹走。所以，全都写了下来。'),
      narr('她翻开册子。三年份的诗。夕阳里的书架，碰在一起的指尖，靠窗的椅子。每一首，都没有题目。'),
      kanade('blush', '不是忘了写……是因为题目都一样。写出来的话，就会被您发现的。'),
      me('是什么题目？'),
      narr('奏合上了册子。她摘下眼镜，第一次，没有隔着任何东西看着我。', TREE_CG),
      kanade('blush', '……是，您的名字。', { ...TREE_CG, sfx: 'heart_chime' }),
      kanade('blush', '今天，我不念诗。也不写在纸上。我想用自己的声音，说给您听。', TREE_CG),
      kanade('blush', '我喜欢您。比所有读过的句子……都还要喜欢。', { ...TREE_CG, sfx: 'sakura_chime' }),
      me('我听见了。一个字都没有被风吹走。……我也喜欢你，奏。', TREE_CG),
      kanade('happy', '……啊。原来，回信……是这样的声音。', TREE_CG),
      narr('一片花瓣落在册子的空白页上。她轻轻合起来，把这个春天，夹在了里面。', TREE_CG),
    ],
    epilogue: '几年后，旧书街的角落里出现了一本薄薄的诗集，作者如月奏。扉页上印着：“献给那个把名字写在我下面的人。”靠窗的桌边，两把椅子挨得很近。她写完一行，抬起头，轻声问：“这一句，您觉得怎么样？”我总是请她，再念一遍。',
  }),

  reina: ending('reina', {
    title: '第001号入场券',
    subtitle: '橘玲奈 · 自画像结局',
    heroineId: 'reina',
    lines: [
      narr('一九九九年，三月。毕业典礼散场时，有人往我的口袋里塞了一张手绘的票。'),
      narr('“橘玲奈个人画展。地点：传说之樱。观众：限一名。No.001。”', { sfx: 'page' }),
      narr('山坡上立着一只画架，盖着白布。蜂蜜色的波浪发在风里闪闪发亮。', { bg: 'bg_title_tree', sfx: 'sakura_chime' }),
      reina('happy', 'Welcome——！唯一的观众先生！迟到的话，本画廊可是要关门的哦。'),
      reina('normal', '咳。今天只展出一幅。我画了最久，撕了最多次的一幅。'),
      narr('白布滑落。画里的女孩没有化妆，头发乱糟糟的，眼睛红红的，正笑得毫无防备。'),
      me('这是……你的自画像？'),
      reina('blush', '嗯。我从来不画自己的，因为不知道该画哪一个我。现在知道了。……是你看着我的时候，那一个。'),
      reina('sad', '大家都觉得橘玲奈什么都不怕。其实，我超怕的。怕不有趣了，就没有人留下来。', TREE_CG),
      reina('blush', '可是你这家伙，我逞强也好，出丑也好，你都不走。害我……再也没办法只当你是模特了。', TREE_CG),
      reina('blush', '听好了，我只说一次！{player}，我喜欢你！不是开玩笑，一半也不是，是百分之百的！', { ...TREE_CG, sfx: 'heart_chime' }),
      me('这幅画我买了。用一辈子分期付款，行吗？', TREE_CG),
      reina('blush', '……噗。什么嘛，好土。土死了……呜，笨蛋，妆都要花了。……啊，今天没化妆。', TREE_CG),
      reina('happy', '成交！不退不换哦！', { ...TREE_CG, sfx: 'shutter' }),
      narr('她举起一次性相机，反过来对着我们。最后一张底片里，全是花瓣和两张笑歪了的脸。', { ...TREE_CG, sfx: 'sakura_chime' }),
    ],
    epilogue: '玲奈考上了美术大学，画室里永远乱得像台风刚过。第一次正式办展那天，门口的第一幅画是一个抱着作业本、领带歪掉的男生，标题叫《昭和劳动者》。“都说了现在是平成。”我说。她挽住我的胳膊，笑得整间画廊都亮了起来。',
  }),

  haruka: ending('haruka', {
    title: '雾散之后，是晴天',
    subtitle: '雾岛晴香 · 传说之樱隐藏结局',
    heroineId: 'haruka',
    lines: [
      narr('一九九九年，三月。毕业典礼结束了。'),
      narr('抽屉里没有信。走廊上，别人的名字被一个个叫住。我拎起书包，穿过三年来走了无数遍的转角。'),
      narr('……今天，没有人撞上来。'),
      narr('不知为什么，这让我有点寂寞。脚步不知不觉，走上了通往山坡的那条路。'),
      narr('传说之樱开了。满树的花静静地落着，树下空无一人。', { bg: 'bg_title_tree', sfx: 'sakura_chime' }),
      narr('我站了很久。久到花瓣在肩上积了薄薄的一层。'),
      me('……那个总在走廊里跑的女生，今天也会在哪里跑着吗。'),
      voice('远处的声音', '等……等一下——！！'),
      narr('有人从坡道下面跑上来。跑得跌跌撞撞，制服上沾着草叶，胸前的毕业胸花也歪了。'),
      narr('焦糖色的短发。茶色的眼睛。还有，那只小小的考拉。'),
      koala('blush', '哈啊……哈啊……太好了……你还在……太好了……'),
      me('你是……走廊里的……'),
      koala('blush', '请、请不要说话！拜托了！我要是现在停下来……就又会逃走的！'),
      narr('她用力地吸了一口气，把两只手紧紧地按在胸前。'),
      koala('blush', '我叫雾岛晴香！雾气的雾，岛屿的岛，晴天的晴，香气的香！三年级，E班，座位靠走廊！', { sfx: 'heart_chime' }),
      haruka('sad', '……说出来了。三年了，我终于……把名字告诉你了。'),
      haruka('normal', '你大概不记得了。三年前的冬天，入学考试那天，下着很大的雪。'),
      haruka('normal', '我坐在你旁边。太紧张了，橡皮不见了，手抖得连名字都写不好。我想，啊，已经不行了。'),
      haruka('blush', '那个时候，你什么都没问，把自己的橡皮掰成两半，放了一半在我桌上。然后小声说……“没事的，春天见。”'),
      narr('她摊开手心。一只小小的透明袋子里，装着半块橡皮。一次都没有用过，边角已经泛黄了。', { sfx: 'page' }),
      me('……那是……'),
      haruka('sad', '因为这句话，我考上了。开学那天，我在人群里看到你，高兴得想马上跑过去说谢谢。'),
      haruka('sad', '可是，你身边有那么多闪闪发光的人。我站在樱花底下……一步也走不动。'),
      haruka('blush', '走廊上第一次撞到你，是真的没看路。因为……我正在练习怎么跟你打招呼。', HALLWAY_CG),
      haruka('blush', '可是后来的每一次，都不是巧合。', { cg: null }),
      haruka('blush', '那天晚上的电话，没有打错。我把你的号码抄在手心，练习了十一遍“你好，我是雾岛”。结果你一接起来……我就问你，是不是荞麦面店。'),
      haruka('happy', '很笨吧？图鉴拿反了，鲷鱼烧也是故意多放的。海边的那张照片……拍的也不是海。'),
      narr('她从学生手册里，取出一张边角磨软了的照片。落日，防波堤，和一个望着海的背影。是我。'),
      haruka('sad', '这是我唯一一张，有你的照片。虽然只有背影……可是我这三年，一直看着的，就是你的背影呀。'),
      haruka('sad', '你开心的日子，我在走廊这头，也跟着开心。你难过的日子……我在柱子后面，急得直掉眼泪，却连一句“加油”都说不出口。'),
      haruka('sad', '好几次我都想，算了吧。就这样远远地看着，毕业了，就会忘记的。'),
      narr('风停了。她低头看着那只旧旧的小考拉，指尖轻轻碰了碰它怀里的树枝。', TREE_CG),
      haruka('blush', '可是，考拉这种动物很笨的。一旦抱住了一棵树……就算睡着了，也不会松手。', TREE_CG),
      haruka('blush', '……我也是。', { ...TREE_CG, sfx: 'sakura_chime' }),
      narr('她抬起头来。眼泪一颗一颗地往下掉，她却没有躲，也没有逃。三年来第一次，她笔直地看着我的眼睛。', TREE_CG),
      haruka('blush', '{player}同学。我喜欢你。', { ...TREE_CG, sfx: 'heart_chime' }),
      haruka('blush', '从那个下雪天开始，一千多个日子，每一天，每一天……我都最喜欢你了。', TREE_CG),
      haruka('sad', '……说完了。我全部，都说完了。就算你现在说“对不起”，我也可以笑着——', TREE_CG),
      narr('我打开书包，翻出那个用了三年的笔盒。最底下，有一样不知为什么，一直没舍得扔的东西。', TREE_CG),
      narr('半块橡皮。', TREE_CG),
      haruka('sad', '……欸？', TREE_CG),
      narr('我把它放进她的手心，轻轻推过去。两道缺口碰在一起，严丝合缝，像从来没有分开过。', { ...TREE_CG, sfx: 'heart_chime' }),
      me('对不起，我居然花了三年，才认出你来。', TREE_CG),
      me('走廊转角没有人撞上来的时候，我会回头。电话半夜响起来的时候，我会有点期待。……原来我一直在等的，是你。', TREE_CG),
      me('晴香。春天到了。……终于，见面了。', { ...TREE_CG, sfx: 'sakura_chime' }),
      haruka('blush', '……呜……呜啊啊啊……！', TREE_CG),
      narr('她像走廊上的那一天一样，一头撞进了我怀里。这一次，没有东西掉下来。也没有人说对不起。', TREE_CG),
      haruka('blush', '……再叫一次。名字……再叫一次，好吗？', TREE_CG),
      me('晴香。', TREE_CG),
      haruka('happy', '……嗯。我在。我在这里！我不是路过，也没有打错！', { ...TREE_CG, sfx: 'heart_chime' }),
      narr('花瓣漫天地落下来。小小的考拉夹在我们中间，紧紧抱着它的树枝，像是在笑。', TREE_CG),
      narr('雾散了。今天，是个大晴天。', { ...TREE_CG, sfx: 'sakura_chime' }),
    ],
    epilogue: '那年夏天的一个晚上，十一点四十七分，电话响了。“喂，你好，请问……是荞麦面店吗？”话筒那头，有人拼命忍着笑。“打错了。”我说，“这里是雾岛晴香的男朋友家。”风铃叮地响了一声。沉默了好久，她才小小声地说：“……那，没有打错。”书桌上放着一只玻璃瓶，里面是两半合在一起的橡皮。旁边的照片换了一张新的。这一次，两个人都看着镜头。',
  }),

  solo: ending('solo', {
    title: '樱花树下的两罐可乐',
    subtitle: '友情与未完的春天',
    heroineId: null,
    lines: [
      narr('一九九九年，三月。毕业典礼结束了。抽屉里空空的，鞋柜里也是。'),
      narr('我一个人爬上山坡。传说之樱开得正好，好得有点让人生气。', { bg: 'bg_title_tree', sfx: 'sakura_chime' }),
      me('……三年啊。一眨眼就过去了。'),
      kenta('喂——！就知道你在这里！接着！'),
      narr('一罐可乐划过花雨，啪地落进我手里。冰凉的。'),
      me('你怎么来了？'),
      kenta('传说里说“在树下告白会永远幸福”，可没说必须是恋人吧？咳，那我说了啊。'),
      kenta('能当你的死党，这三年，超开心的！……好恶心！忘掉！快给我忘掉！'),
      me('噗……哈哈哈！你脸红了！'),
      kenta('是晚霞！……现在是中午？那就是花粉！'),
      narr('我们碰了一下罐子。泡沫溢出来，流了满手。笑着笑着，不知是谁先揉了揉眼睛。', TREE_CG),
      kenta('听说今年七月世界要毁灭。要是没毁灭的话……八月，再去看花火吧。这次我请客。', TREE_CG),
      me('说定了。', TREE_CG),
      narr('下山的时候，我回头看了一眼。树后好像有谁在，焦糖色的短发一晃，又不见了。', { ...TREE_CG, sfx: 'sakura_chime' }),
      narr('有些故事还没有开口，春天就先到了。不过没关系。路，还长着呢。', TREE_CG),
    ],
    epilogue: '世界没有在七月毁灭。八月的花火大会，健太真的请了客，虽然又在捞金鱼上输光了钱。收拾房间的时候，我翻出了笔盒里的半块橡皮，想了很久，还是没有扔。总觉得在什么地方，有一个人拿着另外一半。也许下一个春天，会在哪个转角撞见吧。',
  }),
};

// ───────────────────────── 12. 回想画廊 ─────────────────────────
// 结局条目的 id 与 ENDINGS[x].id 一致，可直接用 ending.id 解锁。

const CG_IMAGE = {
  cg_haruka_hallway: 'assets/cg/cg_haruka_hallway.webp',
  cg_confession_tree: 'assets/cg/cg_confession_tree.webp',
};

const ENDING_DESC = {
  shion: '青梅竹马摘下了发箍。写给全能而努力的你。',
  hina: '终点线的另一边，有人张开双臂。写给不肯停下脚步的你。',
  kanade: '三年份的诗，只有一个题目。写给懂得倾听的你。',
  reina: '只展出一幅画、只有一位观众的画展。写给看见她真面目的你。',
  haruka: '走廊、电话、半块橡皮。写给愿意等那个声音的你。',
  solo: '两罐可乐，一场花雨。写给拥有最好死党的你。',
};

export const GALLERY_META = [
  {
    id: 'cg_haruka_hallway',
    type: 'cg',
    title: '夕阳走廊的小考拉',
    image: CG_IMAGE.cg_haruka_hallway,
    desc: '散落一地的笔记本，和一只紧紧抱着树枝的考拉挂件。一切从这次相撞开始。',
  },
  {
    id: 'cg_confession_tree',
    type: 'cg',
    title: '传说之樱',
    image: CG_IMAGE.cg_confession_tree,
    desc: '毕业那天，花瓣落尽之前，有人终于把藏了三年的话说出了口。',
  },
  ...Object.values(ENDINGS).map(({ id, title, cg }) => ({
    id,
    type: 'ending',
    title,
    image: CG_IMAGE[cg],
    desc: ENDING_DESC[id],
  })),
];
