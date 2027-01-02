// 《星樱回忆 · 三年之约》V2 · 事件与结局
// 契约：CONTRACTS_V2.md 第 2 节。季节事件、专属 CG、遭遇战、百米冲刺、晴香十二幕、九个结局。

import {
  narr, me, voice, shion, hina, kanade, reina, akira, yukari, natsuki, haruka, kenta, withCG,
} from './cast_core.js';
import { CONFESSION_CG_MAP } from './v3_content.js';

// 晴香在结局亲口报上名字之前，只以“？？？”或“考拉发夹的女生”示人。
const unknown = (expr, text, extra) => ({ ...haruka(expr, text, extra), speaker: '？？？' });
const koala = (expr, text, extra) => ({ ...haruka(expr, text, extra), speaker: '考拉发夹的女生' });

const TREE_CG = { cg: 'cg_confession_tree' };
const SHION_CG = { cg: CONFESSION_CG_MAP.shion };
const HINA_CG = { cg: CONFESSION_CG_MAP.hina };
const KANADE_CG = { cg: CONFESSION_CG_MAP.kanade };
const REINA_CG = { cg: CONFESSION_CG_MAP.reina };
const AKIRA_CG = { cg: CONFESSION_CG_MAP.akira };
const YUKARI_CG = { cg: CONFESSION_CG_MAP.yukari };
const NATSUKI_CG = { cg: CONFESSION_CG_MAP.natsuki };
const HARUKA_CG = { cg: CONFESSION_CG_MAP.haruka };
const HALLWAY_CG = { cg: 'cg_haruka_hallway' };

// ───────────────────────── 1. 季节与校园事件 ─────────────────────────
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
  club_summer_camp: {
    id: 'club_summer_camp',
    title: '一九九七年八月 · 社团夏日合宿',
    bg: 'bg_seaside_sunset',
    bgm: 'summer',
    cg: null,
    lines: [
      narr('二年级的夏天。社团包下了海边的一间旧民宿，三天两夜。榻榻米的味道，蚊香的味道，还有怎么也关不紧的纱窗。'),
      narr('白天从早练到晚。大家喊着，吵着，互相挑毛病，然后在井边，一起把头伸到冰凉的水管底下。', { sfx: 'stat_up' }),
      kenta('哟！辛苦啦！回家社也来合宿了！'),
      me('回家社合什么宿啊，不是应该在家吗？'),
      kenta('正因为平时都在家，合宿才要出门啊！你看，我还带了西瓜。……半个。另外半个，在电车上没忍住。'),
      narr('夜里，海边生起了篝火。火星噼啪地往天上飞，有人起了个头，唱起了跑调的校歌。'),
    ],
    choice: {
      prompt: '合宿的最后一晚，你打算——',
      options: [
        {
          id: 'practice', label: '叫上几个社员，再练最后一轮。', stressDelta: 6, statDelta: { club: 8, guts: 3 },
          replyLines: [
            narr('练到月亮偏西，谁都没有喊停。最后一次成功的时候，大家愣了一秒，然后抱在一起又叫又跳。', { sfx: 'stat_up' }),
            narr('民宿的老奶奶从窗口探出头来：“年轻真好啊——。现在给我睡觉！”'),
          ],
        },
        {
          id: 'campfire', label: '坐在篝火边，听大家说心里话。', stressDelta: -12, statDelta: { club: 4, charm: 3 },
          replyLines: [
            narr('平时最严厉的学长说，他其实一直怕自己不够好。平时最安静的学妹说，这里是她第一个不想请假的地方。'),
            narr('火光把每一张脸都照得很近。原来所谓的社团，就是一群害怕的人，决定一起不害怕。', { sfx: 'heart_chime' }),
          ],
        },
        {
          id: 'courage', label: '跟健太去参加“试胆大会”。', stressDelta: -6, statDelta: { club: 3, guts: 4 },
          replyLines: [
            kenta('别、别怕，有我在！……刚才是不是有人拍我肩膀？喂，是你吧？说是你啊！'),
            narr('不是我。是一把挂在树枝上的伞。健太的惨叫声，据说隔壁镇都听见了。', { sfx: 'stat_up' }),
          ],
        },
      ],
    },
    meta: { event: 'club_summer_camp', year: 2 },
  },
  club_national_win: {
    id: 'club_national_win',
    title: '一九九八年八月 · 全国大会，最后的名字',
    bg: 'bg_campus_spring',
    bgm: 'festival',
    cg: null,
    lines: [
      narr('三年级的八月，全国大会的决赛日。会场大得说话都有回音，胸口的号码牌被汗浸得发皱。', { sfx: 'whistle' }),
      narr('该做的全都做完了。我们站成一排，手臂贴着手臂，等着台上的人念出结果。'),
      voice('大会广播', '全国高中社团大会，优胜——'),
      narr('很长很长的停顿。我听见旁边的学妹在数自己的心跳。'),
      voice('大会广播', '——星樱学园！！', { sfx: 'victory' }),
      narr('一瞬间，什么声音都听不见了。然后，有人扑了上来，接着是第二个，第三个。眼泪和汗水，分不清是谁的。'),
      kenta('赢啦——！！我兄弟是全国第一——！！那边的大叔，你听见没有！那个是我兄弟——！！'),
      me('（……三年前，我连社团教室在几楼都找不到。）'),
      shion('happy', '恭喜你，{player}。……嗓子？没什么。只是刚才，稍微喊得，大声了一点。'),
      narr('那面优胜旗比想象中重得多。大家轮流举着它，一直举到了回家的最后一班电车上。', { sfx: 'sakura_chime' }),
    ],
    meta: { event: 'club_national', result: 'win', year: 3 },
  },
  club_national_try: {
    id: 'club_national_try',
    title: '一九九八年八月 · 全国大会，差一点的夏天',
    bg: 'bg_campus_spring',
    bgm: 'summer',
    cg: null,
    lines: [
      narr('三年级的八月，全国大会。能站在这里，已经是星樱学园的第一次。', { sfx: 'whistle' }),
      narr('我们把三年的东西，一样不剩地全都拿了出来。没有失误，也没有后悔。'),
      voice('大会广播', '……以上，是进入决赛的队伍。'),
      narr('没有我们的名字。大家静静地站着，谁也没有先动。蝉叫得很响。'),
      narr('最先哭出来的，是平时最凶的那个家伙。他一边哭，一边还在骂：“哭什么哭，都不准哭！”'),
      kenta('……喂。给，全社的份。可乐，冰的。我跑了三家店。'),
      me('健太……'),
      kenta('我啊，没参加过社团，不懂这些。不过刚才坐我旁边的大叔问我，“那是哪个学校，真不错啊”。我说，是我兄弟的学校。'),
      narr('罐子碰在一起，叮叮当当地响成一片。学弟擦干眼泪，抢过了社旗：“明年，轮到我们带着它来。”', { sfx: 'heart_chime' }),
      narr('差一点的夏天。可是很多年以后，我最先想起来的，一定也是这个夏天。', { sfx: 'stat_up' }),
    ],
    meta: { event: 'club_national', result: 'try', year: 3 },
  },
};

// ───────────────────────── 2. 专属 CG 事件 ─────────────────────────
// 首次达到高好感时触发一次。可能在任意季节发生，文本不写死时间。

const signatureEvent = (heroineId, cg, title, bg, prologue, highlight) => ({
  id: `signature_${heroineId}`,
  title,
  bg,
  bgm: 'date',
  cg: null,
  cgUnlock: cg,
  lines: [...prologue, ...withCG(cg, highlight)],
  meta: { event: 'signature_cg', heroineId, cgId: cg },
});

export const SIGNATURE_CG_EVENTS = {
  shion: signatureEvent('shion', 'cg_shion_confession', '悄悄多开的那一枝', 'bg_classroom', [
    narr('放学后，诗音站在我的课桌前，难得地，有点吞吞吐吐。'),
    shion('normal', '{player}，你今天……有空吗？有一样东西，想让你看。要趁太阳下山之前。'),
    narr('她带着我，走上了后山坡。听说传说之樱偶尔会挑一个谁也没料到的日子，悄悄多开上几枝。', { bg: 'bg_title_tree' }),
    shion('happy', '你看，就是那一枝。今天早上巡视的时候发现的。……我还没有，告诉任何人。'),
  ], [
    narr('风来了。只有那一枝上的花瓣，轻轻地落下来，落在她绯红的长发上。', { sfx: 'sakura_chime' }),
    shion('normal', '第一个想到的，就是你。……不是老师，也不是学生会。很奇怪吧？'),
    shion('normal', '小时候，我们每年都来这里捡花瓣。你总说要捡满一书包，结果每次，都捡到睡着。是我背你回去的哦。'),
    me('等等，不是我背你吗？'),
    shion('happy', '……呵呵，被你发现了。是你背的我。我其实没睡着。一次，都没有。'),
    narr('她摘下那只明黄色的发箍，握在手里。没有了“白川同学”的她，看起来小了好几岁。'),
    shion('blush', '那时候我就在想，这条路，要是再长一点就好了。……现在，也在想。'),
    shion('blush', '{player}，我有一句话……'),
    narr('花瓣落在她的嘴唇上。她愣了一下，轻轻拈下来，放进了我的手心，合上我的手指。', { sfx: 'heart_chime' }),
    shion('blush', '……不，还不行。这句话，要等到毕业那天，等这棵树的花全部开了再说。'),
    shion('happy', '所以，在那之前，要好好保管这片花瓣。弄丢了……我可就不说了哦。'),
  ]),

  hina: signatureEvent('hina', 'cg_hina_bento', '只做给一个人的便当', 'bg_classroom', [
    narr('午休铃刚响，走廊上就传来了一路小跑的脚步声。门哗啦一声拉开，阳菜站在门口，脸红得像番茄。'),
    hina('blush', '{player}同学！那个！请、请跟我来一下！不要问为什么！问了我就说不出来了！'),
    narr('她拉着我，跑到了操场边的大树底下。野餐布已经铺好了，四个角，都用秒表和哨子压着。', { bg: 'bg_campus_spring' }),
  ], [
    narr('她跪坐下来，双手捧出一只便当盒，像在递交一份非常重要的成绩单。'),
    hina('blush', '平时的便当，都是大家的份，顺便多做一个。可是，这个……不是顺便。'),
    hina('blush', '从菜单开始，就只想着你。怕酸还是爱酸，吃饭是先吃菜还是先吃饭……我的笔记本，写了整整四页。'),
    narr('打开盖子。玉子烧、小番茄、章鱼香肠。白米饭上，用海苔一片一片，剪了一颗小太阳。', { sfx: 'heart_chime' }),
    me('……这颗太阳，在笑。'),
    hina('happy', '嗯！剪坏了九张海苔！后来想着你吃到它的样子，手就不抖了！'),
    narr('她的手指上，又多了两枚创可贴。我夹起一块玉子烧，甜甜的，还带着一点点焦。'),
    me('阳菜，这是我吃过最好吃的便当。'),
    hina('sad', '……呜。'),
    hina('blush', '对、对不起，明明是高兴……我每天都跟别人说“辛苦了”、“加油”。可是今天才知道，原来我最想听的，是这一句。'),
    hina('happy', '那个，{player}同学！以后，每天……不是，偶尔也行！偶尔，也请让我……只做给你一个人吃！', { sfx: 'heart_chime' }),
  ]),

  kanade: signatureEvent('kanade', 'cg_kanade_library', '第三层书架的夕阳', 'bg_classroom', [
    narr('图书馆的还书箱里，有一本书夹着纸条。上面是熟悉的、细细的字迹：“四点二十分，第三层书架。”'),
    narr('四点二十分。是每天夕阳刚好照到那层书架的时间。'),
  ], [
    narr('奏站在光里。灰尘像金色的雪，在她身边慢慢地飘。她抱着那本旧诗集，指尖按着最后一页。', { sfx: 'page' }),
    kanade('normal', '您来了呢。……我数了，今天，是您第一次在这里和我说话之后的……不，还是，不说数字了。您会，吓到的。'),
    kanade('normal', '这本书，明天，就要从书架上撤下来了。太旧了，没有人借……会被，送去仓库。'),
    me('那张借书卡呢？'),
    kanade('blush', '……我，向老师要来了。'),
    narr('她从诗集里抽出那张发黄的卡片。一整列，全都是“如月奏”。一行，又一行，孤零零地排下来。'),
    kanade('blush', '以前，我觉得，这些名字很寂寞。现在看，原来它们，是在排队。排了很久很久的队……等着，走到这里来。'),
    narr('在最末尾的空格里，有人用铅笔，轻轻地，写下了两个名字。并排的，在同一个格子里。', { sfx: 'heart_chime' }),
    kanade('blush', '……是我写的。对不起，没有经过您的同意……'),
    me('奏。念出来给我听，好吗？'),
    kanade('blush', '……如月奏。……{player}。'),
    narr('图书馆里很安静。两个名字，在夕阳里轻轻地碰在一起，然后，谁也没有离开谁。'),
    kanade('happy', '……念出来，原来这么好听。比我读过的……任何一首，都好听。', { sfx: 'sakura_chime' }),
  ]),

  reina: signatureEvent('reina', 'cg_reina_sunset', '跟你一起看的橙', 'bg_classroom', [
    narr('我的课桌上贴着一张便条：“紧急！！带上你自己！速来防波堤！——橘”。三个感叹号，一个比一个大。'),
    narr('赶到的时候，玲奈正坐在一地的颜料中间。画布上的天空，涂了又刮，刮了又涂，已经厚得像一堵墙。', { bg: 'bg_seaside_sunset' }),
    reina('sad', '不对……还是不对。这个颜色，我找了好久好久。红加黄不对，加一点紫也不对。明明每次跟你一起看的时候，就在眼前的！'),
  ], [
    narr('太阳正好落到海面上。整个世界，都被染成了那种说不出名字的橙色。', { sfx: 'sakura_chime' }),
    reina('normal', '你看！就是这个！快，别说话，让我——……咦？'),
    narr('她举着画笔，看看天，又看看我，忽然不动了。画笔上的颜料滴下来，落在了她的鞋尖上。'),
    me('怎么了？'),
    reina('blush', '……我一个人来的那几天，也看了日落。同一个地方，同一个时间。可是，不是这个颜色。'),
    reina('blush', '不是颜料的问题。……是你没在旁边的时候，它就只是，普通的橙色而已。'),
    narr('她捂住脸，手指上的颜料，在脸颊上印出了五个橙色的小点。'),
    reina('blush', '搞什么啊……橘玲奈，居然会输给这种，老掉牙的理由……好丢脸，丢脸死了……', { sfx: 'heart_chime' }),
    me('你脸上沾到了。跟天空一样的颜色。'),
    reina('blush', '……不准擦。就这样。今天，就让它留着。'),
    narr('那幅画最后没有画完。她在右下角，空着的地方，写下了标题：《跟你一起看的橙（未完成）》。'),
    reina('happy', '要画完它的话，得再看很多很多次日落才行呢。……你，有空吧？接下来的，很多很多次。', { sfx: 'shutter' }),
  ]),

  akira: signatureEvent('akira', 'cg_akira_lab', '世纪大发明的启动仪式', 'bg_classroom', [
    narr('晚上七点，校舍里只有第二理科室还亮着灯。门上贴着：“世纪大发明·启动仪式。来宾：一名。”'),
    akira('happy', '你来了，助手！哼哼哼……历史性的一刻！本天才花费了整整九年，终于在今天，完成了最终改良！'),
    me('九年？那不是，从你七岁开始吗？'),
    akira('normal', '……废话少说。站到那条线后面。启动！'),
  ], [
    narr('啪。灯全灭了，只剩下一团暖黄色的光。桌子中央，是一只用旧铁皮拼成的小机器人，焊痕歪歪扭扭，一看就是小孩子的手艺。', { sfx: 'click' }),
    akira('normal', '它是我的第一号作品。功能，只有一个。门打开的时候，它会说“欢迎回家”。'),
    akira('normal', '说了九年，每天一次。每次开门的都是我，所以，它总是说给我听。……很傻的机器吧。'),
    narr('她伸手，轻轻按下了机器人胸口的开关。齿轮咔哒咔哒地转起来，眼睛，亮了。'),
    voice('一号机', '今、天、也、来、了、呢。……太、好、了。'),
    akira('blush', '……改、改良点，就是这一句。我重录了三百次。因为……已经不需要，“欢迎回家”了。', { sfx: 'heart_chime' }),
    akira('blush', '这阵子，每天开门的人，变成了你。我就想……应该有一句话，是说给你听的。可是我自己，又说不出口……所以……'),
    me('晶。'),
    akira('blush', '什、什么！有话就说！要、要批评音质的话，扬声器的直径只有四厘米，这是物理极限……'),
    me('它说得很好。但我更想听发明者本人说一次。'),
    narr('灯光底下，天才推了推护目镜。推了一次，又一次。最后，她干脆把它摘了下来。'),
    akira('blush', '…………今天，也来了呢。……太好了。', { sfx: 'heart_chime' }),
    narr('小小的机器人，在旁边啪嗒啪嗒地，拍起了铁皮手掌。'),
  ]),

  yukari: signatureEvent('yukari', 'cg_yukari_tea', '刚刚好的一碗茶', 'bg_campus_spring', [
    narr('茶室的门口，挂着一块小小的木牌：“本日，只招待一位客人。”字很漂亮，墨迹还没有干透。'),
    yukari('normal', '您来了呀。请进。……今天，没有茶会，没有老师，也没有家里的人。只有一只水壶，和我。'),
  ], [
    narr('水壶在炉上，发出松林一样的声音。紫织跪坐在光里，藤紫色的长发垂下来，一动，也不动。'),
    me('在等什么？'),
    yukari('normal', '在等水，告诉我，它好了呀。太早，茶会涩。太晚，香气就走了呢。'),
    yukari('normal', '小时候，我总也等不好。祖母就说，“紫织，你心里想着一个人，想着他推开门进来的样子。想好了，水就好了”。'),
    yukari('blush', '可是呀，我不知道该想谁。想祖母，想父亲，想客人……水，总是差了一点点。'),
    narr('茶筅落进碗里。沙沙，沙沙。像雨，又像一个人，在很远的地方慢慢地走过来。'),
    narr('她把茶碗捧到我面前。翠绿色的泡沫，细得像初春的苔。我喝了一口。'),
    me('……不烫，也不凉。刚刚好。'),
    yukari('blush', '……是吗。刚刚好，吗。', { sfx: 'heart_chime' }),
    narr('她低下头，肩膀轻轻地颤着。过了一会儿，我才发现，那不是在笑。'),
    yukari('sad', '十年了呢。第一次……有人说，刚刚好。'),
    yukari('blush', '今天，水开的时候，我想的是您推开门的样子呀。从昨天晚上，就一直，一直在想了。'),
    yukari('happy', '哎呀……茶，要凉了呢。没关系，我再为您，点一碗。再点一碗……一直点下去，好吗？', { sfx: 'sakura_chime' }),
  ]),

  natsuki: signatureEvent('natsuki', 'cg_natsuki_pool', '第四泳道，关灯之后', 'bg_campus_spring', [
    narr('泳池的灯，已经关了一大半。社员们都走光了，只有第四泳道，还有一个人在来来回回地游。'),
    natsuki('normal', '呼……哈……哦，{player}？你怎么，还没回去？'),
    me('看台上落了东西。'),
    natsuki('happy', '哈哈，什么东西？'),
    me('一个不肯上岸的王牌。'),
  ], [
    narr('她愣了一下，然后游到池边，把胳膊搭在我脚边的瓷砖上。水面慢慢地静下来，光的花纹，在她脸上轻轻地摇。'),
    natsuki('normal', '……被你看出来了啊。今天，计时退步了。零点三秒。'),
    natsuki('normal', '大家都说，“偶尔嘛，学姐没关系的”。我也说，没关系没关系。……然后，就不敢上岸了。一上岸，就得笑。'),
    me('在这里，不用笑。'),
    narr('水滴从她的发梢落下来，一滴，两滴。在水面上，画出一圈一圈的圆。'),
    natsuki('sad', '……我怕。怕哪一天游不快了，大家就会发现，原来苍井夏希什么都不剩了。'),
    natsuki('sad', '“王子”也好，“王牌”也好……大家喜欢的，都是赢的那个我嘛。'),
    me('我第一次来这里的时候，你用浮板砸了我的头。'),
    natsuki('normal', '……啊？突然说这个干嘛。'),
    me('翻过铁丝网跑过来，急得眼泪都快出来了，问我死了没有。我喜欢的，是那个家伙。她那天，什么都没赢。'),
    narr('她张着嘴，说不出话来。然后，一把捞起泳池的水，泼在了自己的脸上。', { sfx: 'heart_chime' }),
    natsuki('blush', '……可恶。这样，就分不清了吧。哪个是水，哪个是……可恶。'),
    natsuki('blush', '喂。手，伸过来。拉我上去。……不是因为爬不上去。是因为……今天，想让人拉一次。'),
    narr('湿漉漉的手，握住了我的。很凉，很用力，很久都没有松开。', { sfx: 'sakura_chime' }),
  ]),
};

// ───────────────────────── 3. 小混混遭遇战 ─────────────────────────
// 约会途中触发，女主角身着便服。未登记的 heroineId 使用 FALLBACK 文本，便于日后追加新角色。

const punk = (text, extra) => voice('海岸暴走小混混', text, extra);
const boss = (text, extra) => voice('不良番长', text, extra);

const BATTLE_LINES = {
  shion: {
    intro: [
      shion('normal', '请让开。这里是公共道路。还有，您的校服，少了三颗扣子。'),
      shion('blush', '……{player}，别逞强。可是，如果你要上的话——我就在这里，一步也不退。'),
    ],
    win: [
      shion('sad', '你的手……流血了。真是的，为什么要做这么危险的事。万一，万一你……'),
      me('你不是说，一步也不退吗。那我就更不能退了。'),
      shion('blush', '……笨蛋。……很帅。这句话，只说一次。手，给我。一直到家，都不许放开。'),
    ],
    lose: [
      shion('sad', '别动。碘酒会有一点疼。……是你小时候教我的，疼的时候，就数数。'),
      me('抱歉，没能打赢。'),
      shion('blush', '谁要你赢了。你挡在我前面的时候，我想的只有一件事……求求你，别受伤。'),
      shion('blush', '……绷带，我打了蝴蝶结。明天之前，不准拆。这是，逞强的惩罚。'),
    ],
  },
  hina: {
    intro: [
      hina('sad', '不、不可以打架！大家好好说话……呀！'),
      hina('blush', '{player}同学！……加、加油！右边！注意右边！我会给你看着后面的！'),
    ],
    win: [
      hina('happy', '赢了——！{player}同学赢了！好厉害好厉害好厉害！'),
      hina('sad', '……呜，腿软了。其实，我怕得要命……一直喊，是因为一停下来，就会哭出来……'),
      hina('blush', '创可贴有的，有十枚。……让我贴。拜托了，全部都让我来贴。'),
    ],
    lose: [
      hina('sad', '冰袋、纱布、创可贴……啊，手不要抖，不要抖啊，朝仓阳菜……'),
      me('阳菜，我没事的。你看，还能动。'),
      hina('sad', '才不是没事！……跑步摔倒的人，我照顾过好多好多个。可是从来没有，这么害怕过。'),
      hina('blush', '今天，你是我一个人的选手。经理命令：躺好，不准动，让我……再握一会儿手。'),
    ],
  },
  kanade: {
    intro: [
      kanade('sad', '……！{player}同学……'),
      kanade('blush', '请……请住手！！……我、我的声音，原来，可以这么大。……请您，一定要小心。'),
    ],
    win: [
      kanade('blush', '……结束了，吗？我，一直闭着眼睛……不。中途，睁开了。'),
      kanade('blush', '书里的骑士，都穿着银色的铠甲。可是……领子歪掉的，才是真的。我今天，知道了。'),
      kanade('happy', '请您，低一下头。……这里，沾到灰了。好了。……我的，骑士先生。'),
    ],
    lose: [
      kanade('sad', '疼……吗？对不起，我，不知道该怎么做……只好，把手放在这里。'),
      narr('她冰凉的手指，轻轻地盖在我发烫的额角上。'),
      kanade('blush', '您不是输了。书里说，“挡在前面的人，从那一刻起，就已经赢了”。……是我，刚刚写的书。'),
      kanade('blush', '我念诗给您听。直到，不疼了为止。……所以，可以，慢一点好。'),
    ],
  },
  reina: {
    intro: [
      reina('normal', '哇——，这发型，这外套，这配色！恐龙时代的化石吗？谢绝参展，慢走不送！'),
      reina('blush', '……（小声）喂，{player}，我的腿在抖，帮我挡一下。……上、上啊！我的御用模特是最强的！'),
    ],
    win: [
      reina('happy', '刚才那一下！再摆一次！我要画下来！标题就叫“英雄，与他歪掉的领子”！'),
      reina('blush', '……开玩笑的。画不了。手，还在抖。……刚才，我还以为，你要消失了。'),
      reina('blush', '拜托你，以后要帅的话，先通知我一声。心脏……会受不了的啦。'),
    ],
    lose: [
      reina('normal', '哎呀呀，这个熊猫眼左右不对称，零分。我来帮你在另一边也画一个……'),
      reina('sad', '……啊哈哈。不行，今天讲不出笑话。一看到你的脸，就、就讲不出来……'),
      reina('blush', '笨蛋。大笨蛋。模特的脸是很贵的，知不知道。……疼的话，就捏我的手。多用力都没关系。'),
    ],
  },
  akira: {
    intro: [
      akira('normal', '哼，两只未进化完全的灵长类。助手，根据计算，你的胜率是百分之四十三点七！'),
      akira('blush', '……但、但是，本天才的计算，也出过错！给我，赢给我看！'),
    ],
    win: [
      akira('happy', '哈哈哈哈！看到了吗！这就是本天才的助手！胜率百分之四十三点七，实测值，百分之百！'),
      akira('blush', '……误差的来源，我分析过了。你看了我一眼以后，出力，上升了。'),
      akira('blush', '那、那么以后，每次都看一眼吧。……这是，科学的建议。'),
    ],
    lose: [
      akira('sad', '别动。消毒液的浓度是我重新调过的，百分之零点五。这样，就不会疼。……应该，不会疼。'),
      me('你手边那个，冒烟的是什么？'),
      akira('normal', '自动反击用护卫机器人，设计图。今晚做。明天开始，它走在你旁边。……一百台。'),
      akira('blush', '……开玩笑的。一台都不要。走在你旁边的，是我。……位置，不让。'),
    ],
  },
  yukari: {
    intro: [
      yukari('normal', '哎呀……两位，是迷路了吗？茶室的话，不在这边哦。'),
      yukari('blush', '……{player}同学。肩膀放松，慢慢地，吐气。对方的动作，其实，比箭要慢得多呢。'),
    ],
    win: [
      yukari('happy', '哎呀，漂亮的一击呢。就像，箭自己，飞到了靶心上一样。'),
      yukari('blush', '……不过，真奇怪。我拉弓的时候，心都不会跳的。刚才，却跳得，好快好快。'),
      yukari('blush', '请您，走慢一点回去吧。它，还没有停下来呢。'),
    ],
    lose: [
      yukari('normal', '不着急，不着急。药膏，要一点点地，慢慢推开……哎呀，这里也，肿起来了呢。'),
      me('让你看到难看的样子了。'),
      yukari('sad', '不难看呀。……只是，我头一次觉得，自己走得太慢了。要是能再快一点，跑到您前面就好了。'),
      yukari('blush', '下一次，请等我拿弓来呢。……呵呵，您的脸，怎么白了？'),
    ],
  },
  natsuki: {
    intro: [
      natsuki('normal', '哟，想找麻烦？来得正好，我刚好没热够身——'),
      natsuki('blush', '……喂，{player}，你干嘛挡在我前面？我可比你能打……欸。你、你是认真的啊。'),
    ],
    win: [
      natsuki('happy', '好小子！最后那一下，帅呆了！来，击掌！'),
      natsuki('blush', '……从小到大，都是我挡在别人前面的。被人挡在后面，原来是，这种感觉啊。'),
      natsuki('blush', '……有点，不习惯。不过，不讨厌。……下次，也让我躲一下吧。就一下。'),
    ],
    lose: [
      natsuki('normal', '你看你，叫你让我上，偏不听！来，胳膊抬起来。疼？疼就对了！'),
      natsuki('sad', '……笨蛋啊你。明明怕得要死，腿都在抖，还说什么，“站到我后面去”。'),
      natsuki('blush', '从来没有人，跟我说过这句话。……所以，输了也没关系。我今天，已经赢了。'),
    ],
  },
};

const BATTLE_FALLBACK = {
  intro: [narr('身后的她攥紧了我的衣角。我深吸一口气，往前站了一步。')],
  win: [narr('她跑过来，眼眶红红的，一遍又一遍地确认我有没有受伤。')],
  lose: [narr('她低着头，一圈一圈地替我缠着绷带，缠得很慢，很仔细。')],
};

const battleScene = (stage, title, bg, bgm, buildLines) => (heroineId) => ({
  id: `delinquent_${stage}_${heroineId}`,
  title,
  bg,
  bgm,
  cg: null,
  lines: buildLines(BATTLE_LINES[heroineId] ?? BATTLE_FALLBACK),
  meta: { event: 'delinquent_battle', stage, heroineId, outfit: 'casual' },
});

export const DELINQUENT_BATTLE_SCRIPTS = {
  intro: battleScene('intro', '海岸商业街 · 飞机头来袭', 'bg_cafe_street', 'battle', (lines) => [
    narr('回去的路上，巷口传来了改装摩托车的轰鸣。仔细一听，是有人用嘴配的音。', { sfx: 'whistle' }),
    punk('噗噜噜噜噜——！站住！这条街，从今天早上九点开始，归咱们“海岸暴走联合”管了！'),
    boss('哼。小子，约会啊？很幸福嘛。老子看见幸福的家伙，飞机头就会痒。'),
    narr('长度惊人的飞机头，拖到脚踝的长外套，背后绣着“夜露死苦”。“苦”字，还绣错了一笔。'),
    ...lines.intro,
    me('……站到我后面去。'),
    boss('有种！小的们，上！——喂，别踩老子的外套！', { sfx: 'hit' }),
  ]),
  win: battleScene('win', '夕阳下的胜利', 'bg_cafe_street', 'date', (lines) => [
    narr('咚。引以为傲的飞机头，软绵绵地塌了下去，像一根晒了太久的香蕉。', { sfx: 'victory' }),
    boss('可、可恶……干得漂亮，小子！老子承认你了！……顺便问一下，你用的是什么发蜡？'),
    punk('大哥！别问了！快走啊！便利店的打工，要迟到了——！'),
    narr('噗噜噜噜的声音，靠着两条腿，慢慢远去了。街灯正好亮了起来。'),
    ...lines.win.map((beat, i, all) => (i === all.length - 1 ? { sfx: 'heart_chime', ...beat } : beat)),
  ]),
  loseInfirmary: battleScene('lose', '保健室的白色窗帘', 'bg_classroom', 'date', (lines) => [
    narr('再睁开眼的时候，看见的是熟悉的天花板。消毒水的味道。星樱学园的保健室。', { sfx: 'stat_down' }),
    narr('后来听说，那个番长看我倒下去，当场吓白了脸，一路背着我跑到了学校门口，鞠了一躬才走。'),
    narr('枕头边，放着一瓶没开封的发蜡，贴着纸条：“有骨气。对不住。”'),
    ...lines.lose.map((beat, i, all) => (i === all.length - 1 ? { sfx: 'heart_chime', ...beat } : beat)),
    narr('窗帘被风轻轻吹起来。伤口还在疼，可是不知道为什么，有点希望，时间走得再慢一点。'),
  ]),
};

// ───────────────────────── 4. 运动会百米冲刺 ─────────────────────────

const sportsDash = (stage, title, lines) => ({
  id: `sports_dash_${stage}`,
  title,
  bg: 'bg_campus_spring',
  bgm: 'festival',
  cg: null,
  lines,
  meta: { event: 'sports_dash', stage },
});

export const SPORTS_DASH_SCRIPTS = {
  intro: sportsDash('intro', '运动会 · 百米冲刺', [
    narr('五月的天空，蓝得像刚刚洗过。广播里放着进行曲，操场上的白线，亮得晃眼。', { sfx: 'whistle' }),
    kenta('各位观众！现在即将登场的，是本年度最大的黑马！我的死党！赔率是……啊，老师，没有，我没有在开盘口！'),
    shion('normal', '百米项目的选手，请到起点集合。……{player}，鞋带。'),
    shion('happy', '好了。我在终点那边，负责记录。……所以，早一点过来吧。'),
    narr('蹲下身，指尖碰到发烫的跑道。左右两边的对手，呼吸声都听得见。'),
    kenta('记住！别一开始就拼命！呼吸！节奏！还有，别踩到自己的鞋带——！'),
    voice('裁判老师', '各就各位——！预备——！', { sfx: 'whistle' }),
  ]),
  rank1: sportsDash('rank1', '运动会 · 最先碰到的终点带', [
    narr('白色的终点带，碰到了胸口。轻得，像一片羽毛。', { sfx: 'victory' }),
    voice('大会广播', '第一名——！{player}同学——！'),
    kenta('赢啦啊啊啊——！看见没有！看见没有！那是我教的！我教他系的鞋带！'),
    shion('normal', '鞋带，是我提醒的。……记录，我写好了。第一名。'),
    shion('blush', '你跑过来的时候……我差一点，忘了按秒表。这件事，请不要写进报告里。', { sfx: 'heart_chime' }),
    narr('膝盖在发抖，喉咙里全是铁锈味。可是抬起头的时候，整片天空，好像都是我的。'),
  ]),
  rank2: sportsDash('rank2', '运动会 · 只差半步', [
    narr('冲线的瞬间，眼角的余光里，还有另一个人的肩膀。只差半步。', { sfx: 'stat_up' }),
    voice('大会广播', '第二名——！{player}同学——！'),
    kenta('啊啊啊，就差那么一丁点！你要是有我这样的刘海，就赢了！'),
    me('用头发冲线，不算数吧。'),
    shion('happy', '最后二十米，你是全场最快的哦。……我这里的记录，写得清清楚楚。'),
    narr('刚才的对手走过来，用力地拍了拍我的后背：“明年，再来一次。”那只手，热得发烫。', { sfx: 'heart_chime' }),
  ]),
  rank3: sportsDash('rank3', '运动会 · 跑到最后的人', [
    narr('肺像是要炸开了。别人的背影，在汗水里晃成一片。可是脚，没有停。', { sfx: 'stat_up' }),
    voice('大会广播', '第三名——！{player}同学——！跑完了全程！请大家给予掌声——！'),
    kenta('好样的！第三名！奖状上也有名字的！我连报名表都没交呢！'),
    shion('normal', '来，水。慢慢喝。……中途，你差点摔倒了，对吧。'),
    shion('happy', '可是，你没有停下来。我看见的，是那个。', { sfx: 'heart_chime' }),
    narr('看台的角落里，也有一个人，拍手拍了很久很久。太阳很大，看不清是谁。'),
  ]),
};

// ───────────────────────── 5. 雾岛晴香 · 十二次偶遇 ─────────────────────────
// 按顺序触发。meta.timing 为剧情设定的学年与月份（学年从四月算起，一至三月属于同一学年的末尾）。
// 隐藏结局最早可在看完第 7 幕后触发，因此结局只回收第 1–7 幕的伏笔。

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
    meta: { timing: { year: 1, month: 4 } },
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
    meta: { timing: { year: 1, month: 7 } },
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
    meta: { timing: { year: 1, month: 10 } },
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
    meta: { timing: { year: 1, month: 11 } },
  }),

  harukaAct(5, '二月的雪 · 一张旧准考证', 'bg_campus_winter', 'winter', {
    lines: [
      narr('高一的二月。明天，就是下一届新生的入学考试了。我被健太拖着，来帮忙布置考场。'),
      kenta('搬一张桌子，食堂阿姨送一个面包！搬十张，就是十个面包！这叫经济学！'),
      narr('搬到第七张桌子的时候，抽屉的夹缝里，掉出来一张皱巴巴的纸。', { bg: 'bg_classroom', sfx: 'page' }),
      narr('是去年的准考证。姓名和照片那一栏，被雪水泡花了，只剩下号码还看得清：〇四一七。'),
      me('〇四一七……我是〇四一六。这是，坐在我旁边的人啊。'),
      narr('窗外下着和那天一样大的雪。暖炉的味道，铅笔的声音，忽然，全都回来了。'),
      narr('一只冻得通红的手，在空空的笔袋里，翻来翻去。我把橡皮掰成了两半。她抬起头来——可是，我怎么也想不起她的脸。'),
      me('我那时候，好像还跟她说了一句什么。……说了什么来着？'),
      narr('走廊上，传来很轻的、有谁吸了一口气的声音。'),
    ],
    choice: {
      prompt: '纸张很旧，却被人很仔细地抚平过折痕。',
      options: [
        {
          id: 'letter', label: '在背面写上：“考上了吗？要是考上了，恭喜你。”', affectionDelta: 7, heartbeatDelta: 8,
          replyLines: [
            narr('我把它放回抽屉的夹缝里。反正，大概不会有人看见吧。'),
            narr('第二天早上，那张准考证不见了。桌面上，留着一行小小的铅笔字：“考上了。谢谢你。”', { sfx: 'heart_chime' }),
            unknown('blush', '（……他忘了自己说过什么。没关系。那句话，我替他，好好地记着。）'),
          ],
        },
        {
          id: 'lost', label: '送到失物招领处去。', affectionDelta: 4, heartbeatDelta: 4,
          replyLines: [
            narr('放学时路过，招领处的老师说：“刚才有个女生来领走了。跑得上气不接下气的。”'),
            narr('“她还问我，是谁送来的。我说了你的名字。结果她啊，对着那张废纸，鞠了一个躬。”', { sfx: 'page' }),
          ],
        },
        {
          id: 'remember', label: '看着窗外的雪，努力回想她的脸。', affectionDelta: 3, heartbeatDelta: 5,
          replyLines: [
            narr('想起来的，只有发抖的手指，和交卷铃响的时候，一声小小的“谢谢”。'),
            me('……希望她，现在也在什么地方，过得很好。'),
            unknown('sad', '（……嗯。我很好哦。就在这里。……就在，这扇门的后面。）'),
          ],
        },
      ],
    },
    meta: { timing: { year: 1, month: 2 } },
  }),

  harukaAct(6, '五月的保健室 · 绣着考拉的手帕', 'bg_classroom', 'spring', {
    lines: [
      narr('高二的五月。大概是连着熬了几夜，体育课上，眼前忽然一黑。再有知觉的时候，人已经躺在保健室里了。'),
      narr('窗帘轻轻地飘。额头上凉凉的，有谁，把一条湿手帕，很轻很轻地放了上来。'),
      narr('眼皮太重，睁不开。只听见水滴落进脸盆里的声音，还有一个很小很小的说话声。'),
      koala('sad', '……又在勉强自己了。灯，每天都亮到那么晚。……啊，我、我不是特意去看的。是刚好，路过你家楼下。'),
      koala('normal', '老师说，只是太累了，睡一觉就会好。所以……好好睡吧。我只待五分钟。'),
      narr('五分钟过去了。十分钟过去了。手帕换了三次水。她的手指，偶尔会碰到我的头发，然后像被烫到一样，缩回去。'),
      koala('blush', '你睡着的时候，我就不会结巴了呢。……好奇怪。明明有这么多话，想跟醒着的你说。'),
    ],
    choice: {
      prompt: '手帕凉丝丝的，带着一点点牛奶糖的味道。',
      options: [
        {
          id: 'sleep', label: '继续装睡，让她把话说完。', affectionDelta: 7, heartbeatDelta: 8,
          replyLines: [
            koala('blush', '……请你，不要那么努力也没关系。就算考得不好，跑得不快……也、也有人，觉得你很好的。'),
            koala('blush', '……说、说出来了。呜哇，我在说什么啊。不行不行，再待下去，要变成蒸汽了……', { sfx: 'heart_chime' }),
            narr('啪嗒啪嗒的脚步声跑远了。枕边留下一条浅蓝色的手帕，角落里，绣着一只眼睛一大一小的考拉。'),
          ],
        },
        {
          id: 'thanks', label: '闭着眼睛，像说梦话一样：“……谢谢。”', affectionDelta: 6, heartbeatDelta: 9,
          replyLines: [
            koala('blush', '——！！'),
            narr('咣当！脸盆翻了。接着是道歉声，擦地板声，又一次撞到桌角的声音。', { sfx: 'stat_down' }),
            koala('blush', '（……是梦话。对，是梦话。……可是，他是对着我说的。是梦话，也没关系。）', { sfx: 'heart_chime' }),
          ],
        },
        {
          id: 'open', label: '努力睁开眼睛。', affectionDelta: 4, heartbeatDelta: 6,
          replyLines: [
            narr('逆光里，焦糖色的短发一晃。等眼睛适应了光线，只剩下窗帘，还在轻轻地摆动。'),
            narr('保健老师推门进来：“咦，那孩子走了？她可是从上课，一直坐到现在哦。”', { sfx: 'page' }),
          ],
        },
      ],
    },
    meta: { timing: { year: 2, month: 5 } },
  }),

  harukaAct(7, '夏日黄昏 · 防波堤上的快门', 'bg_seaside_sunset', 'summer', {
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
    meta: { timing: { year: 2, month: 8 }, outfit: 'casual' },
  }),

  harukaAct(8, '新年的灯笼 · 没有写名字的绘马', 'bg_shrine_winter', 'winter', {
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
    meta: { timing: { year: 2, month: 1 } },
  }),

  harukaAct(9, '情人节 · 鞋柜里的考拉贴纸', 'bg_campus_winter', 'winter', {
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
    meta: { timing: { year: 2, month: 2 } },
  }),

  harukaAct(10, '梅雨的间隙 · 考拉与一截树枝', 'bg_title_tree', 'spring', {
    lines: [
      narr('高三的六月，雨刚刚停。我爬上后山坡的时候，传说之樱底下，有一个人正跪在湿漉漉的草地上，找着什么。'),
      koala('sad', '没有……这里也没有……怎么办，怎么办……'),
      me('在找什么？我来帮你。'),
      koala('blush', '呀！……啊、是、是你……那个，是考拉。考拉的……树枝，不见了。'),
      narr('她摊开手心。那只旧旧的小考拉，怀里空空的，两只胳膊，还保持着拥抱的姿势。'),
      narr('我们一起找。她低着头，不敢看我，却一点一点地说起了话来。大概是因为，这样就不用对上眼睛。'),
      koala('normal', '因为爸爸的工作，我小学，换了五所学校。每次刚刚记住大家的名字，就要说再见了。……后来，我就不去记了。'),
      koala('normal', '奶奶给了我这只考拉。她说，“小考拉现在没有树。等你找到了，不想离开的地方，就让它抱住”。'),
      koala('blush', '它空着手，空了七年。然后……开学典礼那天，这棵树上掉下来一小截树枝，刚好落在我的头上。'),
      me('所以，就是那一截啊。'),
    ],
    choice: {
      prompt: '草丛里，有一小截熟悉的树枝，静静地躺着。',
      options: [
        {
          id: 'hug', label: '捡起来，放回考拉的怀里：“不想离开的地方，找到了啊。”', affectionDelta: 8, heartbeatDelta: 9,
          replyLines: [
            koala('blush', '……嗯。找到了。那天，在人群里……一眼，就找到了。', { sfx: 'heart_chime' }),
            me('人群？不是树吗？'),
            koala('blush', '树！是、是树！人群后面的树！'),
            narr('考拉抱住了树枝，紧紧的。雨后的阳光，从叶子的缝隙里，一颗一颗落在她的头发上。'),
          ],
        },
        {
          id: 'search', label: '“它抱得这么久，一定很喜欢这棵树吧。”', affectionDelta: 6, heartbeatDelta: 7,
          replyLines: [
            koala('blush', '……很喜欢。非常，非常喜欢。……喜欢得，不知道该怎么办才好。'),
            narr('说完，她自己先呆住了，然后抓起考拉和树枝，鞠了三个躬，从山坡上一路跑了下去。', { sfx: 'heart_chime' }),
          ],
        },
        {
          id: 'new', label: '另外折一截新的树枝给她。', affectionDelta: 2, heartbeatDelta: 3,
          replyLines: [
            koala('sad', '谢谢你……可是，不行的。对它来说，只有那一截，才是……'),
            narr('她继续低头找着。天快黑的时候，我听见身后，传来一声小小的、快要哭出来的“找到了”。'),
          ],
        },
      ],
    },
    meta: { timing: { year: 3, month: 6 } },
  }),

  harukaAct(11, '最后的夏天 · 对着海练习的人', 'bg_seaside_sunset', 'summer', {
    lines: [
      narr('高三的八月。补习班下课以后，我绕了远路，沿着海边往回走。'),
      narr('防波堤的尽头，站着一个人。没有穿制服，焦糖色的短发，被海风吹得乱乱的。'),
      narr('三年来，好像第一次，是我先看见了她。', { sfx: 'sakura_chime' }),
      koala('normal', '……咳。你好。今天，天气真好。……不对，太普通了。', { outfit: 'casual' }),
      narr('她把小考拉放在石墩上，正对着它，一本正经地鞠了一躬。'),
      koala('normal', '好久不见。……不对，昨天才在走廊见过。……是我单方面，见过。', { outfit: 'casual' }),
      koala('blush', '那个！其实我，从很久以前就……就……呜，考拉，你不要那样看着我嘛。', { outfit: 'casual' }),
      narr('她蹲了下去，抱着膝盖。过了一会儿，又猛地站起来，对着大海，用尽全力地喊。'),
      koala('blush', '我叫——！！雾——', { outfit: 'casual' }),
      narr('呜——————。又是那艘渡轮。它好像，专门在等这一刻似的。'),
      koala('sad', '……渡轮先生，你是不是，讨厌我啊。', { outfit: 'casual' }),
    ],
    choice: {
      prompt: '她还没有发现你。海风，正从她那边吹过来。',
      options: [
        {
          id: 'drink', label: '把一罐冰牛奶咖啡放在台阶上，悄悄离开。', affectionDelta: 7, heartbeatDelta: 9,
          replyLines: [
            narr('罐子底下，我压了一张补习班的传单。背面写着：“练习辛苦了。加油。”'),
            koala('blush', '……咦？谁放的……“练习”……咦？！咦咦咦？！被、被听见了？！从哪里开始？！', { outfit: 'casual', sfx: 'heart_chime' }),
            narr('身后传来一声长长的惨叫。我忍着笑，没有回头。不管她在练习对谁说，我都希望，那个人能好好地听见。'),
          ],
        },
        {
          id: 'shout', label: '在远处，朝着海大喊：“渡轮——！你好吵——！”', affectionDelta: 6, heartbeatDelta: 8,
          replyLines: [
            narr('她吓得跳了起来，转过头，看见了我。脸，从夕阳色，变成了比夕阳还红的颜色。'),
            koala('blush', '你、你、你……从什么时候……', { outfit: 'casual' }),
            me('刚到。只听见了渡轮。'),
            koala('happy', '……噗。嗯！它真的，好吵！三年了，一直，都好吵！', { outfit: 'casual', sfx: 'heart_chime' }),
          ],
        },
        {
          id: 'watch', label: '站在原地，静静地看着她的背影。', affectionDelta: 4, heartbeatDelta: 6,
          replyLines: [
            narr('夕阳把她的影子拉得很长，长得，快要碰到我的鞋尖。'),
            narr('原来，看着一个人的背影，是这种心情。有点远，有点暖，又有一点点说不出来的着急。', { sfx: 'heart_chime' }),
          ],
        },
      ],
    },
    meta: { timing: { year: 3, month: 8 }, outfit: 'casual' },
  }),

  harukaAct(12, '毕业前夕 · 雨夹雪的校门', 'bg_campus_winter', 'winter', {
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
    meta: { timing: { year: 3, month: 2 }, harukaPromiseOptionId: 'promise_wait' },
  }),
];

// ───────────────────────── 6. 结局 ─────────────────────────
// 只引用必定发生过的情节（开场、初遇的固定台词；晴香线为第 1–7 次偶遇），不依赖玩家选过的选项。

const ending = (id, { title, subtitle, heroineId, cg = 'cg_confession_tree', lines, epilogue }) => ({
  id,
  title,
  subtitle,
  heroineId,
  cg,
  scene: {
    id: `ending_${id}`,
    title: `一九九九年三月 · ${title}`,
    bg: 'bg_campus_spring',
    bgm: 'confession',
    cg: null,
    cgUnlock: cg,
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
    cg: CONFESSION_CG_MAP.shion,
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
      narr('她抬起手，摘下了那只明黄色的发箍。风一下子吹开了她的长发。', SHION_CG),
      shion('blush', '现在站在这里的，不是学生会的白川同学。只是从小住在你隔壁的，诗音。', SHION_CG),
      shion('blush', '{player}。我喜欢你。从小学那年，你为了捡我的帽子掉进湖里，还浑身湿透地对我笑的那天起……一直，一直喜欢你。', { ...SHION_CG, sfx: 'heart_chime' }),
      me('……我也是。我这三年，就是为了能走到你身边，说这句话。', SHION_CG),
      shion('happy', '……笨蛋。你早就在了呀。', { ...SHION_CG, sfx: 'sakura_chime' }),
      narr('她哭着笑了。我伸手替她拂去肩上的花瓣，就像三年前的春天，她替我扶正领带那样。', SHION_CG),
    ],
    epilogue: '后来，两家之间的那道矮篱笆被拆掉了。诗音说，反正每天都要翻过去，太不像话。四月的早晨，她站在门口等我，领带依旧由她来系。“歪了哦。”她说。其实没有歪。我们都知道。',
  }),

  hina: ending('hina', {
    title: '终点线上的小太阳',
    subtitle: '朝仓阳菜 · 陪跑者结局',
    heroineId: 'hina',
    cg: CONFESSION_CG_MAP.hina,
    lines: [
      narr('一九九九年，三月。礼堂里的歌声停了，走廊上到处都是哭声和快门声。'),
      narr('我的桌上放着一个饭团。包装纸上写着：“请跑到传说之樱！终点有人等！”', { sfx: 'page' }),
      me('……都毕业了，还要我跑啊。'),
      narr('我还是跑了。坡道、石阶、最后一个弯。逆着光，有人张开双臂，拉着一条白色的终点带。', { bg: 'bg_title_tree', sfx: 'sakura_chime' }),
      hina('happy', '加油——！最后十米——！……冲线！辛苦了，{player}同学！'),
      hina('happy', '给，毛巾！还有盐渍柠檬！还有、还有……'),
      hina('sad', '……啊，不行。我明明决定了，今天要笑到最后的。'),
      hina('blush', '我啊，一直在为很多很多人加油。谁跑得好，我都开心。可是不知道从什么时候开始……', HINA_CG),
      hina('blush', '只有你跑的时候，我会忘记按秒表。', HINA_CG),
      hina('blush', '第一次见面那天，你按着肚子，那么难受，却一步都没有停。从那天起，不管操场上有多少人，我一眼就能找到你。', HINA_CG),
      hina('blush', '{player}同学。我喜欢你！以后的路……可以不要只让我在终点等，让我陪你一起跑吗？', { ...HINA_CG, sfx: 'heart_chime' }),
      me('每次跑完，我第一个想看到的都是你。……一起跑吧。你累了，我就背你。', HINA_CG),
      hina('happy', '呜……哇啊啊……！太好了……！啊，这个不是哭！是、是冲线后的汗！', { ...HINA_CG, sfx: 'sakura_chime' }),
      narr('白色的终点带被风吹起来，和花瓣一起，轻轻缠住了我们两个人的手。', HINA_CG),
    ],
    epilogue: '几年后，小小的公寓厨房，清晨四点半。闹钟还没响，我已经打好了鸡蛋。“蛋壳掉进去啦！罚洗碗！”阳菜从背后探出头来，笑得像刚升起来的太阳。便当有两份，一样大。她的笔记本换了新的，第一页写着：今天，两个人也都很努力。',
  }),

  kanade: ending('kanade', {
    title: '借书卡的最后一行',
    subtitle: '如月奏 · 诗与回信结局',
    heroineId: 'kanade',
    cg: CONFESSION_CG_MAP.kanade,
    lines: [
      narr('一九九九年，三月。典礼结束后，我去图书馆还最后一本书。'),
      narr('是那本旧诗集。借书卡的最后一行，不知什么时候多了一句话：“下一页，在樱花树下。”', { sfx: 'page' }),
      narr('山坡上，深靛蓝的长发被风轻轻托起。她抱着一本手工装订的小册子，站在落花中间。', { bg: 'bg_title_tree', sfx: 'sakura_chime' }),
      kanade('blush', '{player}同学……您，读到了呢。'),
      kanade('normal', '我一直觉得……有些话太轻了，说出口就会被风吹走。所以，全都写了下来。'),
      narr('她翻开册子。三年份的诗。夕阳里的书架，碰在一起的指尖，靠窗的椅子。每一首，都没有题目。'),
      kanade('blush', '不是忘了写……是因为题目都一样。写出来的话，就会被您发现的。'),
      me('是什么题目？'),
      narr('奏合上了册子。她摘下眼镜，第一次，没有隔着任何东西看着我。', KANADE_CG),
      kanade('blush', '……是，您的名字。', { ...KANADE_CG, sfx: 'heart_chime' }),
      kanade('blush', '今天，我不念诗。也不写在纸上。我想用自己的声音，说给您听。', KANADE_CG),
      kanade('blush', '我喜欢您。比所有读过的句子……都还要喜欢。', { ...KANADE_CG, sfx: 'sakura_chime' }),
      me('我听见了。一个字都没有被风吹走。……我也喜欢你，奏。', KANADE_CG),
      kanade('happy', '……啊。原来，回信……是这样的声音。', KANADE_CG),
      narr('一片花瓣落在册子的空白页上。她轻轻合起来，把这个春天，夹在了里面。', KANADE_CG),
    ],
    epilogue: '几年后，旧书街的角落里出现了一本薄薄的诗集，作者如月奏。扉页上印着：“献给那个把名字写在我下面的人。”靠窗的桌边，两把椅子挨得很近。她写完一行，抬起头，轻声问：“这一句，您觉得怎么样？”我总是请她，再念一遍。',
  }),

  reina: ending('reina', {
    title: '第001号入场券',
    subtitle: '橘玲奈 · 自画像结局',
    heroineId: 'reina',
    cg: CONFESSION_CG_MAP.reina,
    lines: [
      narr('一九九九年，三月。毕业典礼散场时，有人往我的口袋里塞了一张手绘的票。'),
      narr('“橘玲奈个人画展。地点：传说之樱。观众：限一名。No.001。”', { sfx: 'page' }),
      narr('山坡上立着一只画架，盖着白布。蜂蜜色的波浪发在风里闪闪发亮。', { bg: 'bg_title_tree', sfx: 'sakura_chime' }),
      reina('happy', 'Welcome——！唯一的观众先生！迟到的话，本画廊可是要关门的哦。'),
      reina('normal', '咳。今天只展出一幅。我画了最久，撕了最多次的一幅。'),
      narr('白布滑落。画里的女孩没有化妆，头发乱糟糟的，眼睛红红的，正笑得毫无防备。'),
      me('这是……你的自画像？'),
      reina('blush', '嗯。我从来不画自己的，因为不知道该画哪一个我。现在知道了。……是你看着我的时候，那一个。'),
      reina('sad', '大家都觉得橘玲奈什么都不怕。其实，我超怕的。怕不有趣了，就没有人留下来。', REINA_CG),
      reina('blush', '可是你这家伙，我逞强也好，出丑也好，你都不走。害我……再也没办法只当你是模特了。', REINA_CG),
      reina('blush', '听好了，我只说一次！{player}，我喜欢你！不是开玩笑，一半也不是，是百分之百的！', { ...REINA_CG, sfx: 'heart_chime' }),
      me('这幅画我买了。用一辈子分期付款，行吗？', REINA_CG),
      reina('blush', '……噗。什么嘛，好土。土死了……呜，笨蛋，妆都要花了。……啊，今天没化妆。', REINA_CG),
      reina('happy', '成交！不退不换哦！', { ...REINA_CG, sfx: 'shutter' }),
      narr('她举起一次性相机，反过来对着我们。最后一张底片里，全是花瓣和两张笑歪了的脸。', { ...REINA_CG, sfx: 'sakura_chime' }),
    ],
    epilogue: '玲奈考上了美术大学，画室里永远乱得像台风刚过。第一次正式办展那天，门口的第一幅画是一个抱着作业本、领带歪掉的男生，标题叫《昭和劳动者》。“都说了现在是平成。”我说。她挽住我的胳膊，笑得整间画廊都亮了起来。',
  }),

  akira: ending('akira', {
    title: '世界征服计划的共犯',
    subtitle: '浅井晶 · 天才与助手结局',
    heroineId: 'akira',
    cg: CONFESSION_CG_MAP.akira,
    lines: [
      narr('一九九九年，三月。毕业典礼上，校长致辞的时候，第二理科室最后一次爆炸了。没有人感到惊讶。'),
      narr('回到座位，抽屉里有一只铁皮小机器人。它抬起头，吐出来一张纸条：“坐标已锁定。即刻前往传说之樱。违者改造。”', { sfx: 'page' }),
      narr('机器人咔哒咔哒地走在前面，替我带路。走到山坡上，它停下来，啪嗒啪嗒地拍起了手。', { bg: 'bg_title_tree', sfx: 'sakura_chime' }),
      akira('happy', '哼哼哼……哈哈哈哈！你终于来了，助手！本天才的世界征服计划，今天，即将进入最终阶段！'),
      narr('风把她的白大褂吹得鼓鼓的，就像第一次见面那天一样。只是今天，护目镜推到了头顶上。'),
      me('最终阶段，是什么？'),
      akira('normal', '……首先，要说明前提。本天才花了三年，计算征服世界所需要的条件。资金、设备、人员，全部算出来了。'),
      akira('normal', '可是，有一个变量，怎么算都算不通。把它代入任何公式，结果，都会变成无限大。'),
      akira('blush', '那个变量……从理科室的门飞出去的那天，就出现了。明明烟那么大，它却没有跑掉，还问我，有没有事。', AKIRA_CG),
      akira('sad', '……一般人，都会跑掉的。同学也是，老师也是。爸爸妈妈也……很忙。所以我以为，能留在我身边的，只有我自己做出来的东西。', AKIRA_CG),
      akira('blush', '可是你，不是我做的。没有开关，没有程序……却每天，每天，都自己走进来了。', AKIRA_CG),
      narr('她从口袋里掏出一张餐巾纸，又掏出一张草稿纸，全都写得密密麻麻。然后，把它们一起抛向了空中。', AKIRA_CG),
      akira('blush', '我放弃计算了！听好，{player}！本天才……不对。我，浅井晶，喜欢你！没有证明过程！没有误差范围！就是，喜欢你！', { ...AKIRA_CG, sfx: 'heart_chime' }),
      me('那，征服世界呢？', AKIRA_CG),
      akira('blush', '……改、改目标了。世界太大，维护费太高。先……先征服你一个。……可以，吗？', AKIRA_CG),
      me('抱歉，你来晚了。很早以前，就已经被征服了。', AKIRA_CG),
      akira('sad', '……呜。……泪腺故障。不，不用修。这个，就这样放着吧。', { ...AKIRA_CG, sfx: 'sakura_chime' }),
      narr('铁皮机器人仰起头，用沙沙的声音说：“欢、迎、回、家。”这一次，晶和我，同时回答了它。', AKIRA_CG),
      akira('happy', '……我们，回来了。', AKIRA_CG),
    ],
    epilogue: '几年后，某研究所的走廊上，每隔一阵子就会传来一声巨响。“助手！灭火器！”我已经习惯了，提着水桶推开门。白烟里，晶顶着一头乱发，得意地举起最新的发明。桌子的角落里，铁皮机器人还在工作。它的台词又更新过一次，由两个人一起录的：“欢迎回家。今天，也一起吃晚饭吧。”锅里的咖喱，正好是两人份。没有焦。',
  }),

  yukari: ending('yukari', {
    title: '慢慢走，走到春天',
    subtitle: '绫濑紫织 · 一期一会结局',
    heroineId: 'yukari',
    cg: CONFESSION_CG_MAP.yukari,
    lines: [
      narr('一九九九年，三月。毕业典礼结束了。我的鞋柜里，放着一封用和纸写的信。'),
      narr('只有一行，墨香还在。“山坡上的花，想必已经开了。不知您那边，可否稍等我片刻。”', { sfx: 'page' }),
      narr('传说之樱底下，没有人。我靠着树干坐下来。她的“片刻”，是多久呢。一个小时，还是两个小时？', { bg: 'bg_title_tree', sfx: 'sakura_chime' }),
      narr('没关系。等她这件事，我已经很拿手了。'),
      narr('可是，还不到五分钟，坡道下面就传来了脚步声。啪嗒，啪嗒啪嗒啪嗒。很急，很乱，跌跌撞撞。'),
      me('……咦？'),
      yukari('sad', '哈啊……哈啊……{player}、同学……！等、等一下……请等一下……！'),
      narr('藤紫色的长发散开了，袜子上全是泥，一只鞋提在手里。那个连打招呼都要十秒钟的紫织，是跑着来的。'),
      yukari('sad', '车……家里的车，直接开来了学校。说，典礼一结束，就去京都的本家……说，都已经，安排好了……'),
      yukari('normal', '我坐上去了。像平常一样，说了“好的呢”。然后，车子经过这座山坡……我看见，花开了。'),
      yukari('blush', '……我就，自己把车门，打开了。', YUKARI_CG),
      narr('她把手按在胸口，努力地调整着呼吸。花瓣落在她汗湿的额角上。', YUKARI_CG),
      yukari('blush', '我这一辈子，什么都慢。因为我想，只要慢一点，别人替我决定好的日子，就会晚一点来。', YUKARI_CG),
      yukari('blush', '可是刚才，我第一次觉得……要快一点。再快一点。不然，就赶不上了。赶不上，我自己，想要的日子了。', YUKARI_CG),
      yukari('blush', '所以，这句话，我也不慢慢说了。……我喜欢您！{player}同学！最、最喜欢您了！', { ...YUKARI_CG, sfx: 'heart_chime' }),
      narr('用时，不到三秒。是她说过的，最快的一句话。', YUKARI_CG),
      me('……我也喜欢你，紫织。接下来，不用跑了。', YUKARI_CG),
      me('我陪你，慢慢走。', { ...YUKARI_CG, sfx: 'sakura_chime' }),
      yukari('sad', '……哎呀。……哎呀呀。怎么办呢，眼泪……也跑得，好快呀。', YUKARI_CG),
      narr('我替她拾起另一只鞋，蹲下来，帮她穿好。从山坡到校门，平时只要五分钟。那天，我们走了一个小时。', YUKARI_CG),
    ],
    epilogue: '海边的老街上，开了一间小小的茶室。菜单只有一行：“茶。请慢用。”听说绫濑家的老爷起初大发雷霆，后来偷偷来喝过一次，坐了一整个下午，走的时候只说：“……火候，刚刚好。”打烊以后，紫织会端来两只茶碗，和我并排坐在屋檐下看海。“哎呀，太阳要落下去了呢。”门限，早就没有了。我们有的是时间。',
  }),

  natsuki: ending('natsuki', {
    title: '向着没有泳道的海',
    subtitle: '苍井夏希 · 王牌与看台结局',
    heroineId: 'natsuki',
    cg: CONFESSION_CG_MAP.natsuki,
    lines: [
      narr('一九九九年，三月。毕业典礼刚结束，走廊上就响起了学妹们的尖叫声：“苍井学姐不见了！第二颗扣子还没要到呢！”'),
      narr('我走到校舍门口，天上忽然飞来一个东西，正中我的脑门。……一只浮板。', { sfx: 'hit' }),
      narr('上面用油性笔写着歪歪扭扭的大字：“传说之樱！跑步过来！数到二十五之前！”'),
      me('一、二、三……喂，这不可能吧！'),
      narr('冲上山坡的时候，我数到了一百四十七。短发的女生背对着我，站在漫天的花瓣里。', { bg: 'bg_title_tree', sfx: 'sakura_chime' }),
      natsuki('happy', '慢死了——！俯卧撑，一百二十二个！……先、先欠着。'),
      natsuki('normal', '这里好安静啊。跟枪响之前一样。……哈哈，腿在抖。全国大赛都没抖成这样。'),
      natsuki('normal', '我收到大学的推荐了。要去很远的地方，游更大的泳池。大家都说，“恭喜啊，王子殿下”。'),
      natsuki('sad', '可是今天，我不想当王子了。', NATSUKI_CG),
      natsuki('blush', '王子要一直帅，一直笑，一直站在最前面。可是，在你面前……我会紧张，会害怕，会想着，今天头发有没有翘起来。', NATSUKI_CG),
      natsuki('blush', '第一次见面那天，我让你数到二十五。其实游到一半，我就忘了自己在比赛。满脑子都在想……那个人，有没有在看我呀。', NATSUKI_CG),
      narr('她转过身来。蓝色的眼睛里，晃着一整片海。没有泳道线，也没有岸。', NATSUKI_CG),
      natsuki('blush', '……啊啊，可恶！预备——！', NATSUKI_CG),
      natsuki('blush', '我喜欢你！{player}！不是好兄弟的那种！是、是想跟你牵手，想穿裙子给你看，想被你……被你，当成女孩子的那种，喜欢！！', { ...NATSUKI_CG, sfx: 'heart_chime' }),
      narr('喊得太大声了，坡道下面的鸟，全都飞了起来。', NATSUKI_CG),
      me('从被浮板砸中的那天起，我眼里的你，就一直是女孩子啊。……是我最喜欢的，女孩子。', NATSUKI_CG),
      natsuki('sad', '……真的？……真的真的？……呜，犯规，抢跑，你这家伙，绝对抢跑了……！', { ...NATSUKI_CG, sfx: 'sakura_chime' }),
      narr('她一头扑了过来，力气大得，我们俩一起倒在了花瓣堆里。天空，蓝得就像水底。', NATSUKI_CG),
      natsuki('happy', '嘿嘿……碰到终点了。这一次，我可不转身了哦。', NATSUKI_CG),
    ],
    epilogue: '大赛的看台，左边第一排，总坐着一个穿香蕉色难看外套的男人。水里的她说，不用找，一抬头就看得见。很多年以后，海边开了一间小小的游泳教室，招牌是一只圆滚滚的海豚，专收怕水的孩子。开张那天，她穿了一条白色的长裙子，从门里探出半个脑袋，脸红得像夕阳：“……不准笑哦。”我没有笑。因为太好看了，连数数都忘了。',
  }),

  haruka: ending('haruka', {
    title: '雾散之后，是晴天',
    subtitle: '雾岛晴香 · 传说之樱隐藏结局',
    heroineId: 'haruka',
    cg: CONFESSION_CG_MAP.haruka,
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
      haruka('blush', '保健室的那条手帕，也是我。那只考拉，绣坏了三次……眼睛，还是一大一小的。'),
      narr('她从学生手册里，取出一张边角磨软了的照片。落日，防波堤，和一个望着海的背影。是我。'),
      haruka('sad', '这是我唯一一张，有你的照片。虽然只有背影……可是我这三年，一直看着的，就是你的背影呀。'),
      haruka('sad', '你开心的日子，我在走廊这头，也跟着开心。你难过的日子……我在柱子后面，急得直掉眼泪，却连一句“加油”都说不出口。'),
      haruka('sad', '好几次我都想，算了吧。就这样远远地看着，毕业了，就会忘记的。'),
      narr('风停了。她低头看着那只旧旧的小考拉，指尖轻轻碰了碰它怀里的树枝。', HARUKA_CG),
      haruka('blush', '可是，考拉这种动物很笨的。一旦抱住了一棵树……就算睡着了，也不会松手。', HARUKA_CG),
      haruka('blush', '……我也是。', { ...HARUKA_CG, sfx: 'sakura_chime' }),
      narr('她抬起头来。眼泪一颗一颗地往下掉，她却没有躲，也没有逃。三年来第一次，她笔直地看着我的眼睛。', HARUKA_CG),
      haruka('blush', '{player}同学。我喜欢你。', { ...HARUKA_CG, sfx: 'heart_chime' }),
      haruka('blush', '从那个下雪天开始，一千多个日子，每一天，每一天……我都最喜欢你了。', HARUKA_CG),
      haruka('sad', '……说完了。我全部，都说完了。就算你现在说“对不起”，我也可以笑着——', HARUKA_CG),
      narr('我打开书包，翻出那个用了三年的笔盒。最底下，有一样不知为什么，一直没舍得扔的东西。', HARUKA_CG),
      narr('半块橡皮。', HARUKA_CG),
      haruka('sad', '……欸？', HARUKA_CG),
      narr('我把它放进她的手心，轻轻推过去。两道缺口碰在一起，严丝合缝，像从来没有分开过。', { ...HARUKA_CG, sfx: 'heart_chime' }),
      me('对不起，我居然花了三年，才认出你来。', HARUKA_CG),
      me('走廊转角没有人撞上来的时候，我会回头。电话半夜响起来的时候，我会有点期待。……原来我一直在等的，是你。', HARUKA_CG),
      me('晴香。春天到了。……终于，见面了。', { ...HARUKA_CG, sfx: 'sakura_chime' }),
      haruka('blush', '……呜……呜啊啊啊……！', HARUKA_CG),
      narr('她像走廊上的那一天一样，一头撞进了我怀里。这一次，没有东西掉下来。也没有人说对不起。', HARUKA_CG),
      haruka('blush', '……再叫一次。名字……再叫一次，好吗？', HARUKA_CG),
      me('晴香。', HARUKA_CG),
      haruka('happy', '……嗯。我在。我在这里！我不是路过，也没有打错！', { ...HARUKA_CG, sfx: 'heart_chime' }),
      narr('花瓣漫天地落下来。小小的考拉夹在我们中间，紧紧抱着它的树枝，像是在笑。', HARUKA_CG),
      narr('雾散了。今天，是个大晴天。', { ...HARUKA_CG, sfx: 'sakura_chime' }),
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
