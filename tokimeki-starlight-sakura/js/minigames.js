// 《星樱回忆 · 三年之约》 — arcade interludes.
// Everything, including the artwork, lives inside the host's overlay.
export const MINIGAME_CATALOG = [
  { id: 'delinquent_battle', name: '海岸遭遇战', icon: '🥊', subtitle: 'COAST BATTLE',
    desc: '防御、蓄力，抓住反击机会使出星樱必杀技！', triggerHint: '约会途中遭遇不良少年' },
  { id: 'sports_dash', name: '体育祭 · 100米', icon: '🏁', subtitle: 'RHYTHM DASH',
    desc: '指针回到金色区时按下冲刺，跑出黄金连击。', triggerHint: '体育祭百米赛跑' },
  { id: 'pillow_fight', name: '京都枕头大战', icon: '🌙', subtitle: 'MIDNIGHT PILLOWS',
    desc: '瞄准冒头的同学，躲开飞枕。老师查房时按住装睡！', triggerHint: '二年级 10 月第 2 周 · 京都修学旅行' },
  { id: 'starlight_shooter', name: '星樱飞行队', icon: '🛩️', subtitle: 'STARLIGHT SQUADRON',
    desc: '驾驶星樱号击破铃云，收集金铃，挑战暮色空域的花冠巨舰。', triggerHint: '游乐园或咖啡厅约会' },
  { id: 'cultural_rhythm', name: '文化祭节拍', icon: '🎤', subtitle: 'SAKURA LIVE',
    desc: '当樱花与星星落在判定线上，按下对应的四枚琴键！', triggerHint: '11 月第 2 周 · 文化祭舞台' },
  { id: 'goldfish_scoop', name: '夏夜捞金鱼', icon: '🐟', subtitle: 'GOLDFISH ENNICHI',
    desc: '看准鱼群停顿的一刻，轻提纸网，试试能否捞到金色锦鲤。', triggerHint: '8 月第 3 周 · 夏日花火大会' },
];

const styles = `
.sy-game {
  --ink:#100f30; --gold:#ffdf63; --ice:#77f7ff;
  box-sizing:border-box; width:100%; height:100vh; height:100dvh; max-height:100%;
  min-width:0; min-height:0; display:grid; place-items:center; isolation:isolate;
  padding:12px; color:#fff; overflow:hidden; container-type:inline-size;
  background:radial-gradient(ellipse at 50% 45%, #38367877, #090d28d9),
    repeating-linear-gradient(135deg,#252458 0 8px,#1d1c4d 8px 16px);
  font: bold 16px/1.25 system-ui,"PingFang SC","Microsoft YaHei",sans-serif;
  user-select:none; -webkit-user-select:none; -webkit-tap-highlight-color:transparent;
}
.sy-game *, .sy-game *::before, .sy-game *::after { box-sizing:border-box }
.sy-game [hidden] {display:none!important}
.sy-game canvas {display:block; image-rendering:pixelated}
.sy-game .cab {
  position:relative; display:flex; flex-direction:column; width:min(100%,1060px);
  height:min(100%,724px); min-height:0; min-width:0; padding:6px;
  background:#2e346d; border:3px solid var(--ink); border-radius:14px; overflow:hidden;
  box-shadow:inset 0 0 0 2px #a4b6fd,inset 0 -5px #4e559d,inset 0 5px #707fc6,
    0 0 0 2px #545493, 0 9px #080920, 0 22px 44px #07072299;
}
.sy-game .head, .sy-game .ticker, .sy-game .vitals, .sy-game .readout,
.sy-game .name, .sy-game .line {display:flex; align-items:center; gap:10px; min-width:0}
.sy-game .head {
  padding:0 16px; flex:none; height:60px; border-radius:6px 6px 0 0;
  background:linear-gradient(#384992 0 49%,#303c82 50%); border:2px solid var(--ink);
  border-bottom:4px solid #111437;
}
.sy-game .title {font-size:26px; letter-spacing:2px; text-shadow:2px 3px #161944; font-weight:1000}
.sy-game .en, .sy-game .digits, .sy-game kbd, .sy-game .combo {
  font:bold 17px/1.1 "Courier New",monospace; font-variant-numeric:tabular-nums
}
.sy-game .en {color:#a3caff; font-size:14px; letter-spacing:2px}
.sy-game .stripes {
  flex:1; height:15px; margin:0 7px; transform:skew(-29deg);
  background:linear-gradient(to left,#f679a9 0 8px,transparent 8px 12px,#ffcf69 12px 20px,
    transparent 20px 24px,#75efff 24px 32px,transparent 32px 36px,#1c2864 36px);
}
.sy-game .badge {
  font-size:15px; background:#121736; padding:5px 14px; border-radius:5px;
  box-shadow:0 2px #677aca,inset 0 2px #080b25; white-space:nowrap
}
.sy-game .badge b {color:var(--gold); font:bold 23px monospace; vertical-align:-1px}
.sy-game .field {
  flex:1; min-height:0; position:relative; overflow:hidden; border-inline:2px solid var(--ink);
  background:#45498d
}
.sy-game .world {position:absolute; inset:0; width:100%; height:100%}
.sy-game .foe {
  position:absolute; top:5%; width:20%; transform:translateX(-50%);
  padding:5px 9px 7px; border:2px solid var(--ink); border-radius:5px;
  background:#161738eb; text-align:center; box-shadow:inset 0 0 0 1px #9e86ba,0 2px #321b5099;
  font-size:clamp(13px,1.7cqw,18px); white-space:nowrap; text-shadow:1px 2px var(--ink);
}
.sy-game .foe.out {opacity:.67}
.sy-game .bar {height:16px; background:#10112c; border:2px solid #0b0d25; border-radius:3px;
  box-shadow:0 1px #62669d; overflow:hidden}
.sy-game .foe .bar {margin-top:5px; height:11px}
.sy-game .bar i {display:block; height:100%; width:100%; background:#ff6479;
  box-shadow:inset 0 3px #ffffff6b,inset 0 -3px #4519423b; transition:width .22s ease-out}
.sy-game .cheer {position:absolute; right:0; bottom:0; width:28%; height:100%; pointer-events:none;
  display:flex; flex-direction:column; align-items:center; justify-content:flex-end}
.sy-game .cheer img,.sy-game .portrait {width:100%; height:auto; max-height:69%; min-height:0;
  object-fit:contain; object-position:center bottom; filter:drop-shadow(3px 2px 0 #46234666)}
.sy-game .cheer img {image-rendering:auto}
.sy-game .bubble {
  position:relative; order:-1; flex:none; margin-bottom:6%; width:94%; padding:10px 9px;
  background:#fff9ec; border:3px solid #291937; box-shadow:2px 3px #51254773;
  border-radius:14px; color:#39204d; font-size:clamp(14px,1.75cqw,19px);
  text-align:center; z-index:1;
}
.sy-game .bubble:after {content:""; position:absolute; left:34%; bottom:-11px;
  width:17px; height:17px; border:solid #291937; border-width:0 3px 3px 0;
  background:#fff9ec; transform:skew(-25deg) rotate(36deg)}
.sy-game .girl {position:absolute; bottom:3%; left:50%; transform:translateX(-50%);
  background:#9f285e; border:2px solid #fff3f9; border-radius:5px; padding:4px 11px;
  box-shadow:2px 2px #3f163d; max-width:95%}
.sy-game .girl:before {content:"♥ "; color:#ffaec5}
.sy-game .ticker {height:48px; flex:none; background:#15173b; border:2px solid var(--ink);
  font-size:17px; padding:0 18px; box-shadow:inset 0 2px #434778}
.sy-game .ticker:before {content:"▶"; color:var(--gold); font-size:14px}
.sy-game .ticker span {flex:1}
.sy-game .warn {color:#ffae7c; font-size:14px; flex:none}
.sy-game .panel {flex:none; padding:15px; background:linear-gradient(135deg,#292f64,#1d214f);
  border:2px solid var(--ink); border-top:1px solid #646da8; border-radius:0 0 5px 5px}
.sy-game .vitals {gap:3%; margin:0 4px 16px}
.sy-game .name {font-size:20px; max-width:26%; text-shadow:1px 2px var(--ink)}
.sy-game .clip {overflow:hidden; text-overflow:ellipsis; white-space:nowrap; min-width:0}
.sy-game .meter {flex:1; min-width:0; position:relative}
.sy-game .line {justify-content:space-between; margin-bottom:5px; font-size:15px}
.sy-game .line small {font-size:14px; color:#c2c9f9}
.sy-game .hp {color:#72ffbe}
.sy-game .hp i {background:#33dd9e}
.sy-game .power {color:#ffdb66}
.sy-game .power i {background:#ffbc38}
.sy-game .power .bar:after {content:""; position:absolute; bottom:0; left:60%; height:16px; border-left:2px solid white}
.sy-game .commands {display:grid; gap:12px; grid-template-columns:repeat(4,1fr); padding-bottom:5px}
.sy-game .commands[aria-busy="true"] {opacity:.78}
.sy-game button {
  --base:#325ed5; --top:#4c8cff; --edge:#1b327e;
  background:linear-gradient(var(--top) 0 48%,var(--base) 50%); cursor:pointer;
  display:flex; position:relative; align-items:center; justify-content:center;
  gap:10px; min-width:0; min-height:74px; padding:6px; margin:0;
  border:2px solid #12112f; outline:0; border-radius:7px; touch-action:manipulation;
  font:900 clamp(16px,2cqw,21px)/1.3 system-ui,"PingFang SC","Microsoft YaHei",sans-serif;
  color:white; text-shadow:1px 2px #171337b0; letter-spacing:.5px;
  box-shadow:inset 0 3px #ffffff7a,inset 0 0 0 2px #ffffff40,0 4px var(--edge),0 6px var(--ink);
}
.sy-game button.rose {--base:#c5276d;--top:#f2518b;--edge:#79134e}
.sy-game button.jade {--base:#087b82;--top:#0ea6a5;--edge:#084767}
.sy-game button.iris {--base:#6843c7;--top:#9063ef;--edge:#3c2684}
.sy-game button:disabled {filter:saturate(.4) brightness(.78);cursor:default}
.sy-game button:focus-visible {outline:3px solid #fff684; outline-offset:0}
@media(hover:hover){.sy-game button:not(:disabled):hover {filter:brightness(1.14);transform:translateY(-1px)}}
.sy-game button:not(:disabled):active,.sy-game button.pressed {
  transform:translateY(4px); box-shadow:inset 0 3px #14163844,inset 0 0 0 2px #ffffff50,0 2px var(--ink);
}
.sy-game .commands button {padding-right:22px}
.sy-game kbd {font-size:13px; border-radius:3px; padding:2px 5px; background:#10133377;
  box-shadow:0 1px #ffffff55; color:#fff}
.sy-game .commands kbd {position:absolute; top:7px; right:6px}
.sy-game button small {display:block; font-size:13px; margin-top:4px; font-weight:700;
  letter-spacing:0; color:#fff9e5; text-shadow:0 1px #211b4b}
.sy-game .ready {outline:2px solid #ffec8c; filter:drop-shadow(0 0 6px #ff7dbd)}
.sy-game .icon {width:40px; height:40px; flex:none}
.sy-game .pop {position:absolute; z-index:3; pointer-events:none; white-space:nowrap; color:#fff5a3;
  font:bold clamp(23px,4.2cqw,46px)/1 monospace; text-shadow:2px 3px #381735;
  -webkit-text-stroke:5px #381735; paint-order:stroke fill}
.sy-game .flash {position:absolute;inset:0; pointer-events:none; z-index:2;
  background:linear-gradient(140deg,#ff78cf,#fffbe6 52%,#fff 54%,#f995cd)}
.sy-game .curtain {position:absolute;inset:0; z-index:4; background:#0e1035b8;
  display:grid;place-items:center;padding:14px}
.sy-game .result {position:relative; width:min(100%,440px); padding:26px; text-align:center;
  border:3px solid #15133b; border-radius:10px; background:linear-gradient(#424b98,#1d2258);
  box-shadow:inset 0 0 0 3px #97beff,inset 0 0 0 6px #252963,0 7px #0d0f2a;
  text-shadow:1px 2px var(--ink)}
.sy-game .result h2 {margin:9px 0; font-size:38px; font-weight:1000; color:var(--gold);
  text-shadow:0 3px #b04746, 0 5px #130f2f}
.sy-game .result p {margin:16px 0; font-size:17px}
.sy-game .result button {width:100%;min-height:58px; margin:21px 0 5px; font-size:20px}
.sy-game .result .en {color:#ffe697; font-size:16px}
.sy-game .result .summary {background:#111438; padding:12px; border-radius:5px;
  color:#96f8ff; box-shadow:0 2px #7176b8; font-size:17px}
.sy-game .qa {position:absolute; bottom:5px;right:5px;min-height:34px; font-size:13px;z-index:3}
@container (max-width:720px) {
  .sy-game .cab {height:min(100%,820px);padding:4px}
  .sy-game .head {height:54px; gap:7px;padding:0 9px}
  .sy-game .title {font-size:21px; letter-spacing:1px}
  .sy-game .head .en {display:none}
  .sy-game .badge {padding:5px 9px; font-size:13px}
  .sy-game .badge b {font-size:19px}
  .sy-game .icon {width:34px;height:34px}
  .sy-game .foe {width:31%;padding:5px 3px}
  .sy-game .bubble {width:108%;left:-8%;margin-bottom:12%;font-size:15px;padding:9px 4px}
  .sy-game .girl {font-size:14px; padding:4px 6px}
  .sy-game .ticker {height:52px; padding:0 10px; font-size:15px; gap:6px}
  .sy-game .warn {font-size:13px}
  .sy-game .panel {padding:12px}
  .sy-game .vitals {flex-wrap:wrap;gap:10px 5%; margin:0 1px 14px}
  .sy-game .name {font-size:17px;max-width:100%;width:100%}
  .sy-game .name .icon {width:24px;height:24px}
  .sy-game .commands {grid-template-columns:1fr 1fr; gap:13px 8px}
  .sy-game button {min-height:70px;gap:6px; font-size:18px}
  .sy-game .commands button {padding:5px}
  .sy-game .commands kbd {display:none}
}
@media (max-width:740px) { .sy-game {padding:7px 5px 12px} }
@container (max-width:400px) {
  .sy-game .panel {padding:9px}
  .sy-game .title {font-size:18px}
  .sy-game .ticker {font-size:14px}
  .sy-game .bubble,.sy-game .girl {font-size:13px}
  .sy-game button {font-size:16px; min-height:64px}
  .sy-game .icon {width:28px;height:28px}
  .sy-game .digits,.sy-game .line {font-size:14px}
  .sy-game .result {padding:18px}
}
@media(max-height:690px) {
  .sy-game .head {height:44px}
  .sy-game .ticker {height:40px}
  .sy-game .panel {padding:8px}
  .sy-game .commands button {min-height:56px}
  .sy-game .vitals {margin-bottom:9px}
  .sy-game .vitals .name {display:none}
  .sy-game .foe {top:2%; padding:2px 3px 4px}
  .sy-game .bubble {padding:5px 3px}
}
`;

const clamp = (x, low, high) => Math.min(high, Math.max(low, x));
const sessions = new WeakMap();

function animate(el, frames, duration) {
  return el.animate?.(frames, { duration, easing: 'ease-out' });
}

// One mount owns its timers, keyboard shortcuts and frame loop. Replacing a
// game or detaching its host must never resolve a stale story branch.
function mount(container, title, subtitle, badge, icon, audio, onComplete) {
  sessions.get(container)?.();
  const root = document.createElement('div');
  root.className = 'sy-game';
  root.innerHTML = `<style>${styles}</style><section class="cab" aria-label="${title}">
    <div class="head"><canvas class="icon"></canvas><span class="title">${title}</span>
      <span class="en">${subtitle}</span><div class="stripes"></div><div class="badge">${badge}</div></div>
    <div class="field"><canvas class="world" aria-hidden="true"></canvas></div>
    <div class="ticker" role="status"><span></span><strong class="warn"></strong></div>
    <div class="panel"></div></section>`;
  container.replaceChildren(root);
  const $ = selector => root.querySelector(selector);
  drawIcon($('.head canvas'), icon);
  const cab = $('.cab'), field = $('.field'), panel = $('.panel'), world = $('.world');
  const ctx = world.getContext('2d');
  const controller = new AbortController();
  const timers = new Set();
  let raf, ended = false, closed = false;
  const active = () => !closed && root.isConnected && root.parentNode === container;
  // The result screen has no RAF. Also handle removal while it awaits input.
  const observer = typeof MutationObserver === 'function'
    ? new MutationObserver(() => { if (!active()) close(); }) : null;
  for (let node = container; node && observer; node = node.parentNode || node.host) {
    observer.observe(node, { childList: true });
  }
  const listen = (node, type, fn, capture = false) =>
    node.addEventListener(type, fn, { signal: controller.signal, capture });
  function close() {
    if (closed) return;
    closed = true;
    observer?.disconnect();
    if (!ended) audio?.stopBGM?.();
    cancelAnimationFrame(raf);
    controller.abort();
    for (const timer of timers) clearTimeout(timer);
    sessions.delete(container);
    root.remove();
  }
  sessions.set(container, close);
  function later(ms, fn) {
    const timer = setTimeout(() => {
      timers.delete(timer);
      if (active() && !ended) fn();
    }, ms);
    timers.add(timer);
  }
  function loop(draw) {
    function frame(now) {
      if (!active()) return close();
      const width = field.clientWidth, height = field.clientHeight;
      if (width && height) {
        // Keep pixels square as the aspect ratio changes (including rotation).
        const scale = Math.max(1, Math.min(width / 260, height / 188));
        const w = Math.round(width / scale), h = Math.round(height / scale);
        if (world.width !== w || world.height !== h) {
          world.width = w;
          world.height = h;
          ctx.imageSmoothingEnabled = false;
        }
        draw(ctx, w, h, now);
      }
      if (!ended && !closed) raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
  }
  function keys(fn) {
    listen(window, 'keydown', event => {
      if (!active() || event.altKey || event.metaKey || event.ctrlKey) return;
      const key = event.key;
      if (ended) {
        if (key !== 'Enter' && key !== ' ') return;
        if (!event.repeat) $('.result button').click();
      } else if (!fn(key, event.repeat)) return;
      event.stopPropagation();
      event.preventDefault();
    }, true);
  }
  function result(payload, en, heading, detail, summary, art = '') {
    if (ended || closed) return;
    ended = true;
    audio?.stopBGM?.();
    cancelAnimationFrame(raf);
    panel.inert = true;
    $('.qa')?.remove();
    const layer = document.createElement('div');
    layer.className = 'curtain';
    layer.innerHTML = `<div class="result" role="dialog" aria-modal="true" aria-label="${heading}">
      <div class="en">★ ${en} ★</div><h2>${heading}</h2>${art}<p></p>
      <div class="summary">${summary}</div><button type="button" class="rose">继续剧情 →</button></div>`;
    cab.append(layer);
    $('.result p').textContent = detail;
    animate($('.result'), [{transform:'translateY(22px) scale(.9)',opacity:0}, {transform:'none',opacity:1}], 220);
    const next = $('.result button');
    next.focus({preventScroll:true});
    listen(next, 'click', () => {
      if (!active()) return;
      close();
      onComplete?.(payload);
    });
  }
  function message(text, warn = '') {
    $('.ticker span').textContent = text;
    $('.warn').textContent = warn;
  }
  function pop(parent, text, x, y, color) {
    const el = document.createElement('div');
    el.className = 'pop';
    el.style.cssText = `left:${x}%;top:${y}%;color:${color || ''}`;
    el.textContent = text;
    parent.append(el);
    const anim = animate(el, [
      {transform:'translate(-50%,0) scale(.65)'},
      {transform:'translate(-50%,-62%) scale(1.17)', offset:.24},
      {transform:'translate(-50%,-95%)',opacity:1,offset:.73},
      {transform:'translate(-50%,-130%)',opacity:0}
    ], 750);
    if (anim) anim.onfinish = () => el.remove();
    else later(750, () => el.remove());
  }
  function shortcut(fn) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'qa';
    btn.textContent = '快速结算';
    listen(btn, 'click', fn);
    cab.append(btn);
  }
  return { $, cab, field, panel, listen, keys, loop, later, close, message, pop, result, shortcut,
    sfx: id => audio?.playSFX?.(id) };
}

// Integer spans give silhouettes clean steps even at the smallest scale.
function pixels(ctx) {
  function box(c, x, y, w, h) {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function line(c, x, y, u, v, thickness = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(u-x), Math.abs(v-y))));
    ctx.fillStyle = c;
    for (let i = 0; i <= n; i++) {
      ctx.fillRect(Math.round(x+(u-x)*i/n), Math.round(y+(v-y)*i/n), thickness, thickness);
    }
  }
  function oval(c, x, y, rx, ry) {
    for (let i = -ry; i <= ry; i++) {
      const r = Math.round(rx * Math.sqrt(1 - (i/(ry+.3))**2));
      box(c, x-r, y+i, 2*r+1, 1);
    }
  }
  function poly(c, ...points) {
    const ys = points.filter((_, i) => i % 2);
    const bottom = Math.max(...ys);
    for (let y = Math.min(...ys); y < bottom; y++) {
      const cuts = [];
      for (let i = 0, j = points.length-2; i < points.length; j=i, i+=2) {
        const a = points[i+1], b = points[j+1];
        if ((a <= y) !== (b <= y)) {
          cuts.push(Math.round(points[i]+(y-a)*(points[j]-points[i])/(b-a)));
        }
      }
      cuts.sort((a,b) => a-b);
      for (let i = 0; i < cuts.length; i+=2) box(c, cuts[i], y, cuts[i+1]-cuts[i], 1);
    }
  }
  return { box, line, oval, poly };
}
function bitmap(w, h, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  paint(pixels(ctx), ctx);
  return canvas;
}

const ink = '#1b1536', paper = '#fff9df', gold = '#ffda51';
function drawIcon(canvas, type) {
  canvas.width = canvas.height = 20;
  const { box:b, line:l, poly:p, oval:o } = pixels(canvas.getContext('2d'));
  switch (type) {
    case 'attack':
      p(ink, 1,14, 3,7, 7,3, 10,3, 12,1, 16,2, 19,7, 18,12, 12,17, 6,19);
      p('#ff8844', 3,13, 4,8, 10,5, 14,3, 17,7, 16,12, 10,16, 6,17);
      for (let i=0;i<3;i++) {
        b(ink,5+i*4,6-i,5,5); b('#ffc46c',5+i*4,5-i,4,5); b(paper,5+i*4,5-i,3,2);
      }
      l(ink,6,12,9,10,2); b('#ffe191',4,9,5,3); l('#d94e42',9,14,15,10);
      break;
    case 'star':
      p(ink,10,0,13,6,20,7,15,12,16,19,10,16,3,19,5,12,0,7,7,6);
      p(gold,10,2,12,7,18,8,13,11,15,17,10,14,5,17,6,11,2,8,8,7);
      p('#ff8d37',10,9,14,16,10,14,6,16); l(paper,8,9,10,5,2);
      b(paper,1,2,3,1);b(paper,2,1,1,3);b(paper,17,14,1,3);b(paper,16,15,3,1);
      break;
    case 'shield':
      p(ink,1,4,10,0,19,4,18,13,10,20,2,13);
      p(paper,3,5,10,2,17,5,16,12,10,18,4,12);
      p('#62dfff',5,6,10,4,15,6,14,11,10,16,6,11);
      p('#3071d1',10,4,15,6,14,11,10,16);
      b(paper,9,6,2,7);b(paper,7,8,6,2);
      break;
    case 'wing':
      p(ink,1,17,3,8,8,4,20,1,18,7,16,8,16,11,9,16);
      p(paper,3,15,5,9,8,6,18,3,16,6,10,9,15,8,13,11,8,12,11,13);
      l('#82f4ff',4,14,10,8);l(gold,12,16,18,13,2); b(gold,1,5,3,2);
      break;
    case 'heart':
      p(ink,0,5,4,1,8,1,10,4,12,1,16,1,20,5,20,10,10,19,0,10);
      p('#ee355a',2,5,4,3,8,3,10,6,12,3,16,3,18,5,18,9,10,17,2,9);
      b('#ff8493',3,5,5,4);b(paper,4,4,3,2);l('#ff95af',5,10,9,14);
      break;
    case 'flag':
      l(ink,3,2,3,18,3);l(paper,4,2,4,18); b(ink,5,2,14,11);
      for(let i=0;i<4;i++) for(let j=0;j<3;j++) if((i+j)%2===0)b(paper,6+i*3,3+j*3,3,3);
      b(gold,3,0,3,3); break;
    case 'swords':
      for (let i=0;i<2;i++) {
        const ctx = canvas.getContext('2d');
        ctx.translate(20,0); ctx.scale(-1,1);
        l(ink,3,3,15,15,4);l('#db7950',4,4,15,15,2);
        p(ink,1,1,7,2,14,10,10,14,2,7);
        p('#6adcff',2,2,6,3,13,11,11,13,3,6);l(paper,3,3,11,11);
        l(ink,9,15,15,9,3);l(gold,9,15,15,9,2);b(gold,16,16,3,3);
      }
      break;
  }
}

// Two super-deformed fighters. The pompadours, coats and fists are separate
// colour planes, drawn once, then blitted for each idle or attack pose.
function punk(boss) {
  return bitmap(84,108, ({box:b,line:l,poly:p,oval:o}) => {
    const skin='#ffb277', light='#ffda96', shade='#c45c4c', black='#18142f';
    const jacket = boss ? '#363864' : '#10878d', edge = boss ? '#686fa0' : '#42e3c7';
    const dark = boss ? '#26254c' : '#14526b', shoe = boss ? '#534469' : '#eb4156';
    // Coat tails, wide trousers and high tops.
    if (boss) {
      p(ink,18,48,64,48,73,77,83,91,58,88,42,77,12,93,0,92,12,73);
      p('#9c254e',18,52,61,52,78,88,52,79,36,78,4,90);
      l(gold,7,87,19,57);l(gold,65,58,76,85);
    }
    p(ink,21,62,60,62,72,79,68,97,50,98,41,79,34,96,14,97,10,80);
    p(dark,24,65,58,65,69,79,65,94,53,94,41,75,30,94,17,94,13,80);
    p(jacket,23,68,37,70,20,83,29,81,19,90,15,80);
    p(jacket,50,71,58,67,67,80,63,91,56,89,63,85,54,82,61,81);
    l(edge,15,79,23,70,2);l(edge,58,70,65,79,2);
    for (const x of [8,49]) {
      const toe = x===8 ? x : x+19;
      b(ink,x+5,92,18,12);b(ink,x,98,27,8);b(ink,x+2,96,23,8);
      b(shoe,x+7,94,14,8);b(shoe,x+2,99,23,4);b(paper,x+2,102,23,2);
      b(paper,toe+2,98,5,4);b(gold,x+10,96,8,2);
    }
    p(ink,12,44,29,38,53,38,69,43,60,71,20,71);
    p(jacket,16,46,31,40,55,41,65,46,58,68,23,68);
    p(paper,28,43,56,44,50,66,33,66);
    if (!boss) for (let i=0;i<3;i++) b('#eb4657',33,50+5*i,17,2);
    p(dark,19,43,12,35,30,41,35,68,24,64);
    p(dark,65,43,72,34,53,40,48,68,61,64);
    l(edge,15,38,26,43,2);l(edge,67,38,57,43,2);
    b(ink,23,65,36,6);b(boss?'#d93354':'#f8823b',25,65,32,3);
    b(gold,36,64,10,6);b(ink,38,66,6,2);
    for (const y of [51,56,61]) b(gold,53,y,2,2);
    if (boss) {
      p(shade,32,44,51,44,40,56);p(skin,34,45,48,45,41,53);
      l(gold,26,44,35,59,2);l(gold,36,59,52,45,2);b('#ffb236',35,58,5,4);
    }
    // Rolled sleeves and clenched knuckles.
    for(let side=0;side<2;side++) {
      const x=side?66:17, y=side?(boss?62:51):(boss?50:61);
      o(ink,x,54,14,13);o(jacket,x,54,11,10);o(edge,x,51,10,6);o(jacket,x,54,10,7);
      const f=x+(side?2:-2);
      b(ink,f-10,y-6,21,14);b(ink,f-7,y-9,15,19);b(shade,f-8,y-5,17,12);
      b(skin,f-6,y-7,13,12);b(light,f-6,y-6,12,4);
      for (const dx of [-4,0,4]) b(shade,f+dx,y-6,1,5);
      const thumb=f+(side?-8:1);
      b(ink,thumb,y-2,8,6);b(skin,thumb,y-1,7,4);b(light,thumb,y-1,6,2);
    }
    // Face, ears, sideburns and chin.
    o(ink,41,29,23,19);o(ink,20,33,5,6);o(ink,62,33,5,6);
    o(skin,20,33,3,4);o(skin,62,33,3,4);
    o(shade,41,29,20,17);o(skin,41,29,19,15);o(light,40,30,16,12);
    p(black,19,30,18,13,61,12,63,33,57,29,54,16,29,20,25,34);
    b(gold,18,37,3,4);b(paper,18,37,2,2);
    if(boss) {
      // Comically serious stare, plaster and protruding underbite.
      o(paper,32,29,6,4);o(paper,49,29,6,4);
      b(ink,34,28,3,5);b(ink,45,28,3,5);
      l(ink,25,23,37,28,3);l(ink,43,28,55,22,3);
      l(shade,39,34,42,33,2);l('#fe865b',26,34,31,35,2);
      p(ink,31,40,34,36,47,35,51,41,43,40,34,41);
      b(paper,35,37,12,2);b(ink,39,38,1,2);b(ink,44,37,1,2);
      l(paper,52,37,56,33,2);b(shade,54,35,1,1);
      // Swept golden ducktail with a shaded rolled fringe.
      p(ink,17,24,14,12,24,14,25,6,36,8,55,1,71,3,75,11,72,19,61,25,53,19,33,22);
      p('#db5e30',18,21,17,15,27,17,29,9,36,12,57,3,69,5,73,11,69,18,61,22,55,16,31,20);
      p('#ffac34',21,19,36,14,53,5,68,5,72,10,66,17,60,19,55,14,35,18);
      l(gold,27,16,53,6,3);l('#fff8af',41,11,54,6,2);
      o(gold,63,11,7,6);o('#cc522e',63,12,5,4);o('#ffae32',64,11,3,3);b(shade,62,11,3,2);
      l(paper,58,6,65,6,2);
    } else {
      // Mirrored shades, a lopsided grin and a candy-coloured quiff.
      b(ink,22,25,38,4);o(ink,32,29,8,6);o(ink,50,29,8,6);
      for(const x of [26,44]) {
        b('#553774',x,27,11,4);l('#71ebfa',x+2,31,x+6,27,2);b(paper,x+8,27,2,2);
      }
      p(ink,32,37,51,35,47,42,40,44,35,42);l(paper,35,38,47,36,2);b('#fc526c',40,41,6,2);
      p(ink,17,25,12,16,20,17,15,8,28,12,27,4,39,8,58,0,71,5,70,14,57,22,39,19);
      p('#a5235f',19,22,16,19,25,20,21,12,33,16,31,8,38,12,58,3,68,6,67,13,56,20,40,16);
      p('#fa4378',24,20,39,13,57,4,66,6,60,15,44,14);l('#ff9b92',40,13,56,5,3);
      l(paper,50,9,57,6,2);l('#ff8ab7',61,13,66,8,2);
    }
  });
}

function supporter() {
  return bitmap(92,108,({box:b,oval:o,line:l,poly:p})=>{
    const hair='#372755', shine='#6e4782', skin='#ffc696', blush='#f78985', pink='#ec3267';
    o(ink,47,42,33,39);o(hair,47,42,31,36);
    p(ink,14,42,79,36,87,83,92,93,58,90,16,98,2,92,10,84);
    p(hair,16,42,77,36,85,85,89,91,55,87,19,96,7,91,13,83);
    p(ink,6,108,14,81,36,69,54,70,80,81,89,108);
    p(paper,9,108,16,82,36,72,55,73,78,83,86,108);
    p('#47518c',16,83,36,71,55,72,77,83,47,101,40,101);
    l(paper,22,83,42,96,2);l(paper,47,96,69,82,2);
    p(skin,33,69,55,69,52,79,44,90,36,79);
    p(ink,27,91,44,96,60,91,57,107,44,103,28,108);
    p(pink,29,94,44,98,57,94,55,104,44,101,30,105);
    b('#ff8391',40,96,8,6);b(pink,41,99,6,4);
    o(ink,44,45,27,30);o(skin,44,45,25,28);o('#ffe2b8',43,46,24,25);
    for (const x of [32,53]) {
      o(paper,x,48,6,8);o(ink,x,48,5,8);o('#7752a4',x,50,4,5);o(ink,x,47,3,5);
      b('#c591dc',x-2,52,4,2);b('#fff',x-3,42,4,5);b('#fff',x+2,49,2,2);
      l(ink,x-5,42,x+4,40,2);l(hair,x-4,36,x+3,35);
      o('#ffab98',x+(x<40?-4:5),57,5,2);
    }
    p(ink,37,59,49,59,47,65,43,68,39,65);b(blush,40,62,6,3);b(skin,41,55,2,1);
    p(hair,16,40,19,21,42,9,67,16,73,43,60,34,63,43,48,31,50,39,37,26,34,36,31,31,21,44,23,36);
    p(shine,18,28,25,15,41,9,60,13,70,26,53,19,54,23,38,17,28,25,28,21);
    for(const x of [24,30,34,50,54,59])l('#b47db6',x,19,x+2,16,2);
    p(hair,67,31,73,44,69,78,62,88,64,69);
    l(shine,71,43,68,70,2);l(shine,18,43,16,69,2);
    for(const [x,y] of [[65,29],[71,29],[69,24],[68,33],[74,34]])o('#ff83a4',x,y,4,4);
    o(gold,69,30,3,3);
    for(const x of [18,70]){
      o(ink,x,78,9,11);o(skin,x,78,7,9);o('#ffe2b8',x,76,6,6);
      l(blush,x-4,73,x-4,77);l(blush,x,72,x,76);
      b(ink,x-10,84,21,12);b('#5669b3',x-8,86,17,10);b(paper,x-8,89,17,2);
      b(ink,x-11,96,23,12);b(paper,x-9,96,19,12);
    }
    p(pink,1,28,4,25,7,28,10,25,14,27,14,31,7,37,1,31);b(paper,3,27,2,2);
  });
}

// Seeded scenery stays still when the viewport is resized.
function randomSource(seed) {
  return max => {
    seed = (Math.imul(1664525,seed) + 1013904223) >>> 0;
    return Math.floor(seed / 4294967296 * max);
  };
}
function sky(ctx, w, h, colors) {
  const fill = ctx.createLinearGradient(0,0,0,h);
  colors.forEach((color,i)=>fill.addColorStop(i/(colors.length-1),color));
  ctx.fillStyle = fill;
  ctx.fillRect(0,0,w,h);
}
function coast(w,h) {
  return bitmap(w,h,({box:b,oval:o,line:l,poly:p},ctx)=>{
    const rand=randomSource(96);
    const horizon=Math.round(h*.54), x=Math.round(w*.363), ground=Math.round(h*.77);
    sky(ctx,w,horizon,['#625bb3','#de76a0','#ffa06e','#ffde8c']);
    o('#ffcb74',x,horizon-16,30,30);o('#fff3ab',x,horizon-16,25,25);
    for(let i=0;i<29;i++){
      const u=rand(w), y=rand(horizon-13);
      const c=y<horizon*.42?'#ab6198':'#ff9b81';
      b(c,u-28,y,55,2);b(c,u-15,y-3,34,5);b(c,u-9,y-5,19,2);
      b('#ffc182',u-18,y+2,46,1);b('#ffd490',u+32,y+2,13,1);
    }
    for(let i=0;i<5;i++)b('#ff9f68',x-26,horizon-15+i*4,52,1);
    b('#554386',0,horizon,w,ground-horizon);
    for(let i=0;i<ground-horizon;i++){
      b(i<9?'#b26896':i<20?'#795e9f':'#5261a1',0,horizon+i,w,1);
      const spread=i+14;
      b(i%3?'#ffbc78':'#ffec97',x-rand(spread),horizon+i,rand(spread)+spread/2,1);
      for(let j=0;j<w/18;j++)b(['#f49498','#c183b9','#fcac91','#665290'][rand(4)],rand(w),horizon+i,rand(14)+2,1);
    }
    p('#96558e',0,horizon-32,35,horizon-19,57,horizon-18,x-14,horizon+1,0,horizon+1);
    p('#804986',w,horizon-32,w*.73,horizon-23,w*.55,horizon+1,w,horizon+1);
    for(let i=0;i<54;i++){
      const u=rand(w);
      if (Math.abs(u-x)<w*.23) continue;
      const y=horizon-rand(14)-2;
      b('#503f79',u,y,rand(14)+4,horizon-y+2);
      for(let j=0;j<3;j++)b('#ffb48d',u+rand(7),y+rand(horizon-y),2,1);
    }
    // Island lighthouse and a distant fishing boat.
    const t=Math.round(.665*w);
    p('#4e376c',t-28,horizon+3,t-7,horizon-6,t+14,horizon-5,t+26,horizon+3);
    p('#fbc090',t-5,horizon-5,t-3,horizon-28,t+3,horizon-28,t+5,horizon-5);
    b('#9f4466',t-4,horizon-19,9,6);b('#573461',t-5,horizon-29,11,3);
    b('#573461',t-4,horizon-36,9,7);b('#ffe591',t-2,horizon-35,5,6);
    p('#573461',t-6,horizon-36,t,horizon-42,t+6,horizon-36);
    b('#674575',x+26,horizon+9,19,2);b('#674575',x+33,horizon-7,1,17);
    p('#ffdfae',x+34,horizon-6,x+42,horizon+7,x+34,horizon+7);
    // Seafront paving and railings.
    b('#6b537b',0,ground,w,h-ground);
    for(let i=0;i<w;i+=32){
      b('#352e5d',i,ground-20,4,22);b('#f69082',i,ground-19,1,17);
      l('#443b6b',i,ground+3,i+(i-x)*.28,h);
    }
    for (const y of [ground-20,ground-10]){b('#352e5d',0,y,w,3);b('#fa9582',0,y,w,1)}
    for(const y of [ground+2,ground+10,ground+27,ground+51]){b('#493963',0,y,w,2);b('#a37191',0,y+2,w,1)}
    for(let i=0;i<w;i+=3)b('#d9848a',i,ground+4+rand(h-ground),rand(8),1);
    // Palm leaves have stepped edges and gaps between the leaflets.
    for(const dir of [1,-1]){
      const base=dir===1?0:w-1, u=base+dir*16, y=Math.round(h*.19);
      const c='#332453';
      p(c,base,ground+3,base,ground-62,u,y,u+dir*4,y,base+dir*8,ground+3);
      for(const [dx,dy,bend] of [[37,-29,7],[51,-3,11],[48,25,17],[22,40,9],[-21,35,12],[-29,-6,10]]){
        for(let i=0;i<24;i++){
          const a=i/24;
          const px=u+dir*dx*a, py=y+dy*a-bend*4*a*(1-a);
          l(c,px,py,px-dir*2,py+Math.sin(a*Math.PI)*8,2);
        }
      }
    }
  });
}

function shake(el) {
  animate(el, [0,-6,6,-4,3,-2,0].map(x=>({transform:`translateX(${x}px)`})), 250);
}

function paintBattle({$, loop}, foes) {
  let bg;
  const actors = foes.map((_, i) => punk(i === 1));
  loop((ctx,w,h,now)=>{
    if (bg?.width !== w || bg.height !== h) {
      bg = coast(w,h);
      foes[0].x = w/h < 1.75 ? 17 : 20;
      foes.forEach((foe,i)=> { $(`.foe-${i}`).style.left = foe.x+'%'; });
    }
    ctx.drawImage(bg,0,0);
    const { box, line, oval } = pixels(ctx);
    // A few lazy gulls and the dancing reflection on the water.
    for (let i=0;i<3;i++) {
      const x = Math.round((w*.35 + now*.006 + i*15) % (w+10))-5;
      const y = Math.floor(h*.25) + (i===1 ? 1 : 8);
      const flap = Math.round(Math.sin(now*.005+i)*2);
      line('#5a345e',x-4,y-flap,x,y);line('#5a345e',x,y,x+4,y-flap);
    }
    for (let i=0;i<10;i++){
      const x=w*.36+Math.cos(i*53)*15, y=h*.56+i*3;
      if (Math.sin(now*.005+i*32)>.4) box(paper,x,y,3,1);
    }
    foes.forEach((foe,i)=>{
      const hit = (now-foe.hit)/350, leap = (now-foe.leap)/380;
      if (foe.hp<=0 && hit>=1) return;
      const lunge = leap<1 ? Math.sin(leap*Math.PI) : 0;
      const size = Math.min(h*(i ? .655 : .555),w*(i ? .405 : .35)) * (1+lunge*.12);
      const x = Math.round(w*foe.x/100), foot = Math.round(h*(i ? .89 : .93)+lunge*5);
      const height = Math.round(size+Math.sin(now*.006+i*3)*1.4);
      const width = Math.round(size*84/108);
      oval('#34234ea6',x,foot,Math.round(width*.51),5);
      const wobble = hit<1 ? Math.round(Math.sin(hit*27)*(1-hit)*9) : 0;
      ctx.save();
      if (!foe.hp) ctx.globalAlpha = clamp(1-hit,0,1);
      ctx.drawImage(actors[i], x-Math.floor(width/2)+wobble,foot-height,width,height);
      ctx.restore();
      if (hit<.8) {
        for(let j=0;j<12;j++){
          const a=j*.524, r=hit*width*.78;
          const dx=Math.cos(a),dy=Math.sin(a), y=foot-height*.56;
          line(j%2?gold:paper,x+dx*r,y+dy*r,x+dx*(r+11),y+dy*(r+11),2);
        }
      }
    });
  });
}

export function launchDelinquentBattle({
  container, playerName, stats = {}, heroine, spriteUrl, audio, onComplete, autoTest = false
}) {
  const game = mount(container,'海岸遭遇战','COAST BATTLE','回合 <b>01</b>','swords',audio,onComplete);
  const { $, field, panel, sfx, later, message, pop } = game;
  const sports=stats.sports||10, guts=stats.guts||10;
  const maxHP = Math.round(100 + sports*.6 + guts*.5);
  const dodgeRate = clamp(Math.round(45+((stats.charm||10)+sports)*.34),45,93);
  const strength = Math.round(19+Math.min(28,sports*.22+guts*.1));
  let hp=maxHP, charge=0, turns=0, busy=false;
  const foes = [
    { name:'海岸暴走小混混', max:66, x:20, moves:['拖鞋飞踢','沙雕头槌','暴走咸鱼掌'] },
    { name:'不良番长', max:124, x:51, moves:['飞机头顶撞','墨镜回旋拳','海啸铁拳'] }
  ];
  foes.forEach((foe,i)=>{
    Object.assign(foe,{hp:foe.max,hit:-1000,leap:-1000});
    field.insertAdjacentHTML('beforeend', `<div class="foe foe-${i}"><span>${foe.name}</span>
      <div class="bar"><i></i></div></div>`);
  });
  field.insertAdjacentHTML('beforeend', `<div class="cheer">
    <div class="bubble" aria-live="polite"></div><div class="girl clip"></div></div>`);
  const cheer = $('.cheer'), bubble = $('.bubble');
  $('.girl').textContent = (typeof heroine==='string'?heroine:heroine?.name) || '应援团';
  function fallback() {
    const portrait = supporter();
    portrait.className = 'portrait';
    cheer.prepend(portrait);
  }
  if (spriteUrl) {
    const img = document.createElement('img');
    img.alt = $('.girl').textContent;
    img.draggable = false;
    img.onerror = () => { img.remove(); fallback(); };
    img.src = spriteUrl;
    cheer.prepend(img);
  } else fallback();

  const commands = [
    ['attack','正面出击','蓄力 +35',''],
    ['star','星樱必杀技','全体 · 消耗 60','rose'],
    ['shield','架势防御','减伤回血 · +50','jade'],
    ['wing','潇洒闪避',`闪避反击 ${dodgeRate}%`,'iris']
  ];
  panel.innerHTML = `<div class="vitals">
    <div class="name"><canvas class="icon"></canvas><span class="clip"></span></div>
    <div class="meter hp"><div class="line">HP <span class="digits"></span></div><div class="bar"><i></i></div></div>
    <div class="meter power"><div class="line">CHARGE <span class="digits"></span></div><div class="bar"><i></i></div></div>
    </div><div class="commands">${commands.map(([,name,desc,color],i)=>
      `<button type="button" class="${color}" aria-keyshortcuts="${i+1}"><canvas class="icon"></canvas>
        <span>${name}<small>${desc}</small></span><kbd>${i+1}</kbd></button>`).join('')}</div>`;
  $('.name span').textContent = playerName || '你';
  drawIcon($('.name canvas'),'heart');
  const buttons = [...panel.querySelectorAll('button')];
  const special = buttons[1];
  const target = () => foes.find(foe=>foe.hp>0);
  function update() {
    $('.badge b').textContent = String(turns+(busy?0:1)).padStart(2,'0');
    $('.commands').setAttribute('aria-busy',String(busy));
    for (const [selector,value,max] of [['.hp',hp,maxHP],['.power',charge,100]]) {
      $(selector+' .digits').textContent = value+' / '+max;
      $(selector+' i').style.width = 100*value/max+'%';
    }
    $('.hp i').style.background = hp<maxHP*.3 ? '#ff566e' : '';
    special.disabled = charge<60;
    special.classList.toggle('ready',charge>=60);
    foes.forEach((foe,i)=>{
      const label = $('.foe-'+i);
      label.querySelector('i').style.width = 100*foe.hp/foe.max+'%';
      label.classList.toggle('out',!foe.hp);
      label.querySelector('span').textContent = foe.hp ? foe.name : '击退！';
    });
  }
  function say(text) {
    bubble.textContent = text;
    animate(cheer,[{transform:'translateY(0)'},{transform:'translateY(-6px)'},{transform:'translateY(0)'}],320);
  }
  function strike(foe, amount, crit=false) {
    foe.hp = Math.max(0,foe.hp-amount);
    foe.hit = performance.now();
    pop(field,(crit?'暴击 ':'')+'−'+amount,foe.x,55);
  }
  function finish() {
    const won = hp>0;
    sfx(won?'victory':'stat_down');
    game.result({won,hpRemaining:hp,turns}, won?'VICTORY':'DEFEAT', won?'战斗胜利！':'惜败…',
      won?'两人鞠了一躬，扶着飞机头溜走了。':'她握住你的手，陪你去保健室。',
      `${turns} 回合　 ·　 HP ${hp} / ${maxHP}`);
  }
  function flash() {
    const light = document.createElement('div');
    light.className='flash';
    field.append(light);
    animate(light,[{opacity:0},{opacity:.95,offset:.28},{opacity:0}],440);
    later(440,()=>light.remove());
    for(let i=0;i<22;i++){
      const spark = document.createElement('span');
      spark.className='flash';
      spark.textContent=i%3?'✦':'★';
      spark.style.cssText=`inset:auto;left:${(i*37)%96}%;top:${(i*61)%90}%;color:${i%2?'white':gold};
        font-size:${16+i%5*6}px;background:none;text-shadow:2px 2px #fa46a4`;
      field.append(spark);
      animate(spark,[{transform:'translate(-45px,80px) scale(.2)'},{opacity:1,offset:.48},
        {transform:'translate(50px,-80px) rotate(100deg)',opacity:0}],700);
      later(700,()=>spark.remove());
    }
  }
  function nextTurn() {
    if (!hp || !target()) return finish();
    busy=false;
    update();
    const warning = (turns+1)%3===0;
    $('.warn').textContent = warning ? '⚠ 本回合重击' : charge>=60 ? '★ 必杀就绪' : '选择指令';
    if (warning) say('小心！要出重拳了！');
  }
  function enemyMove(guard, evade) {
    const foe=target();
    if (!foe) return finish();
    const heavy=turns%3===0;
    const move=foe.moves[heavy?2:turns%2];
    foe.leap=performance.now();
    if (evade && Math.random()*100<dodgeRate) {
      sfx('hit');
      strike(foe,Math.round(strength*1.55));
      charge=Math.min(100,charge+20);
      message('闪过'+move+'，漂亮的反击！');
      say('哇！好帅！');
    } else {
      const raw=(foe===foes[1]?19:15)+(heavy?13:0);
      const damage=guard?Math.ceil(raw/2):raw;
      hp=Math.max(0,hp-damage);
      message((evade?'没躲开！':'')+move+(guard?' · 成功格挡！':'！')+' HP −'+damage);
      sfx('stat_down');
      pop($('.hp'),'−'+damage,50,0,'#ff8396');
      shake(panel);
      say(hp===0?'撑住！我在这里！':guard?'稳稳接住了！':hp<35?'别硬撑啊…':'没事吧？加油！');
    }
    update();
    later(530,nextTurn);
  }
  function act(index) {
    if (busy || !target() || !hp) return;
    if (index===1 && charge<60) {
      say('再攒一点蓄力！');
      shake($('.power'));
      return;
    }
    audio?.unlock?.();
    busy=true;
    turns++;
    const foe=target();
    const btn=buttons[index];
    btn.classList.add('pressed');
    later(130,()=>btn.classList.remove('pressed'));
    if (index===0) {
      const crit=Math.random()<.14;
      charge=Math.min(100,charge+35);
      strike(foe, Math.round(strength*(crit?1.5:1)),crit);
      message(foe.hp?'正面出击！击中了'+foe.name+'！':foe.name+'抱头逃跑了！');
      say(crit?'正中要害！太棒啦！':'打得好！');
      sfx('hit');
    } else if (index===1) {
      charge-=60;
      message('星樱必杀技 · 樱吹雪连击！');
      say('这就是…星樱之力！');
      sfx('special');
      later(300,()=>{
        flash();
        for (const enemy of foes) if (enemy.hp) strike(enemy,Math.round(strength*2.65+9));
        update();
      });
    } else if (index===2) {
      charge=Math.min(100,charge+50);
      const heal=Math.min(6,maxHP-hp);
      hp+=heal;
      if(heal) pop($('.hp'),'+'+heal,50,0,'#72ffbe');
      say('深呼吸，稳住！');
      message('架势防御！伤害减半，蓄力 +50。');
    } else {
      say('看准时机哦！');
      message('潇洒闪避！等待反击时机…');
    }
    update();
    later(index===1?1050:560,()=>enemyMove(index===2,index===3));
  }

  buttons.forEach((btn,i)=>{
    drawIcon(btn.querySelector('canvas'),commands[i][0]);
    btn.onclick=()=>act(i);
  });
  game.keys((key,repeat)=>{
    if (/^[1-4]$/.test(key)) {
      if (!repeat) act(Number(key)-1);
    } else if (key.startsWith('Arrow')) {
      let i=Math.max(0,buttons.indexOf(document.activeElement));
      const cols=buttons[2].offsetTop===buttons[0].offsetTop?4:2;
      const delta=({ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1})[key];
      const step=cols===2 && (key==='ArrowUp'||key==='ArrowDown') ? delta*2 : delta;
      do i=(i+step+4)%4; while (buttons[i].disabled && Math.abs(step)===1);
      if(!buttons[i].disabled) buttons[i].focus({preventScroll:true});
    } else if (key==='Enter'||key===' ') {
      if (!repeat) act(Math.max(0,buttons.indexOf(document.activeElement)));
    } else return false;
    return true;
  });
  if (autoTest) game.shortcut(()=>{
    turns=Math.max(1,turns);
    foes.forEach(foe=>{foe.hp=0;});
    finish();
  });
  audio?.playBGM?.('battle');
  paintBattle(game,foes);
  update();
  say('加油！我相信你！');
  message('「喂！这片海滩归我们晒太阳！」','选择指令');
  return game.close;
}

// ---- Sports festival -----------------------------------------------------

function stadium(w,h) {
  const rand=randomSource(100);
  const length=w+190;
  const skyLayer=bitmap(length,h,({box:b,oval:o,line:l},ctx)=>{
    sky(ctx,length,h,['#2383de','#54cbf4','#cbf8fa']);
    for(let i=0;i<length;i+=19){
      const y=rand(h*.4)+10;
      o('#b5edf9',i,y,24,6);o('#b5edf9',i+9,y-5,10,9);
      o('#fffef2',i,y-3,21,5);o('#fffef2',i+9,y-7,9,8);
      b('#fffef2',i-40,y,39,2);
    }
    for(let i=0;i<length;i+=8) {
      o('#6fb9c1',i,h-25,17,rand(18)+19);
      o('#42a791',i,h-19,13,rand(18)+17);
    }
    // School windows, roof rail and the central clock tower.
    for(let x=8;x<length;x+=244){
      const y=h-55;
      b('#596f9b',x,y,188,43);b('#ffedc2',x+2,y+2,184,41);
      for(let j=0;j<3;j++){
        for(let i=5;i<184;i+=14){
          b('#5479a6',x+i,y+5+j*13,11,9);b('#97d8e9',x+i,y+7+j*13,10,6);
          b('#518cb5',x+i+6,y+6+j*13,1,8);
        }
        b('#c0847a',x,y+14+j*13,188,2);
      }
      for(let i=0;i<188;i+=7)b('#537993',x+i,y-5,1,5);
      b('#537993',x,y-6,185,1);b('#df7358',x-2,y-1,192,3);
      b('#ad5e57',x+80,y-18,26,60);b('#ffbd82',x+81,y-18,22,60);
      b('#844b60',x+77,y-20,32,4);b('#fff3ce',x+78,y-19,30,1);
      o('#51486d',x+92,y-4,9,9);o(paper,x+92,y-4,7,7);
      l(ink,x+92,y-4,x+92,y-9);l(ink,x+92,y-4,x+96,y-2);
      for(let i=0;i<3;i++)b('#8c555e',x+84+6*i,y+9,4,21);
    }
    for(let i=0;i<length;i+=8){
      const y=h-23-rand(9);
      o('#197c79',i,y,11,14);o('#4fc268',i-3,y-4,10,10);o('#97dc5b',i-4,y-8,8,5);
    }
  });
  const crowd=bitmap(200,36,({box:b,oval:o,line:l})=>{
    b('#396183',0,9,200,27);
    const teams=['#ee315a','#ffcc38','#2d68c5','#fcf7e0','#52cbda'];
    for(let j=0;j<3;j++)for(let i=-3;i<205;i+=8){
      const x=i+rand(3), y=j*7+rand(3)+5, shirt=teams[rand(5)];
      b(shirt,x-3,y+3,7,6);
      if (rand(2)) l('#ffc392',x-3,y+4,x-6,y-1,2);
      o('#352c51',x,y,3,3);b('#ffc392',x-2,y,5,3);b('#352c51',x-1,y-1,2,1);
      b(teams[rand(5)],x-3,y-1,7,1);
    }
    b('#fcfae7',0,24,200,9);b('#ffcf98',0,31,200,2);b('#218867',0,33,200,3);
    b('#92de44',0,33,200,1);
    for(let i=0;i<200;i+=10)b('#a6b0c0',i,26,1,6);
    for(let i=2;i<200;i+=50) {
      b(teams[(i-2)/50],i,24,36,7);
      for(let j=0;j<4;j++){
        l(paper,i+3+j*7,29,i+7+j*7,25,2);
        l(paper,i+4+j*7,29,i+8+j*7,25,2);
      }
    }
  });
  return (ctx,distance,now)=>{
    ctx.drawImage(skyLayer, -Math.floor(distance*1.6),0);
    const {box:b,line:l,poly:p}=pixels(ctx);
    // Continuously tiled bleachers and waving team flags.
    const offset=Math.floor(distance*4)%200;
    for (let x=-offset;x<w+200;x+=200) {
      for (let i=12;i<200;i+=40) {
        const y=h-43+(i%3)*2;
        b('#3a436c',x+i,y-5,1,22);
        b(i%3?'#f73d57':'#305dd7',x+i+1,y-5,10+Math.sin(now*.012+i),7);
        b('#fff2c1',x+i+4,y-3,3,3);
      }
      ctx.drawImage(crowd,x,h-36);
    }
    // Pennants across the top stay above the action.
    const colors=['#ff4963','#ffdc44','#5354c5','#ffffff','#35daaa'];
    const sag=x=>Math.round(3+Math.sin(x/w*Math.PI)*h*.14);
    for(let i=-5;i<w;i+=15) {
      const y=sag(i), end=sag(i+15);
      l('#2d4775',i,y,i+15,end);
      p(colors[(i+5)/15%5],i+1,y+1,i+13,end+1,i+6+Math.round(2*Math.sin(i+now*.004)),y+12);
    }
  };
}

const uniforms = [
  ['#2f73d7','#243c88','#392347'],
  ['#f23351','#a0184c','#251a3d'],
  ['#ffa622','#b84a34','#6a352e']
];

// Eight frames per stride. Each limb has two joints and swings opposite
// its counterpart. Draw the far limbs first for a readable side silhouette.
function runner(lane,phase) {
  const [color,shadow,hair]=uniforms[lane];
  const skin='#ffbc7c', dark='#cc6953';
  return bitmap(52,48,({box:b,oval:o,line:l,poly:p})=>{
    const ready=phase===null;
    const swing=Math.cos(phase), rise=Math.round(2*swing*swing);
    const hip=28-rise;
    function limb(a,knee,end,fill,width) {
      for(const [c,d] of [[ink,width+2],[fill,width]]){
        const t=Math.floor(d/2);
        l(c,a[0]-t,a[1]-t,knee[0]-t,knee[1]-t,d);
        l(c,knee[0]-t,knee[1]-t,end[0]-t,end[1]-t,d);
      }
    }
    function leg(side){
      const stride=side*swing, lift=Math.max(0,side*Math.sin(phase));
      const knee=[24+stride*9+lift*4,hip+10-5*Math.max(0,stride)-4*lift];
      const foot=[21+stride*14-lift*8,44-5*Math.abs(stride)-9*lift];
      limb([23,hip],knee,foot,side===1?skin:dark,4);
      l(side===1?color:shadow,20,hip-2,knee[0]-stride*3-3,knee[1]-4,6);
      const [x,y]=foot.map(Math.round);
      b(ink,x-3,y-3,7,6);b(ink,x-3,y,11,4);b(paper,x-2,y-2,5,3);
      b(color,x-2,y,8,2);b(paper,x-2,y+2,9,1);
    }
    function arm(side) {
      const hand=side*swing, x=28+hand*9;
      const elbow=[x-2,hip-6+3*(1-Math.abs(hand))];
      const fist=[x+hand*5+4,hip-10-5*hand];
      limb([28,hip-10],elbow,fist,side===1?skin:dark,3);
      o(ink,...fist,3,3);o(side===1?skin:dark,...fist,2,2);
    }
    if (ready) {
      // Hands on the line, front knee folded under the chest.
      limb([13,27],[14,35],[4,43],dark,4);
      limb([28,26],[34,34],[36,44],dark,3);
      limb([13,26],[24,33],[15,44],skin,4);
      for (const x of [1,12]) {
        b(ink,x,40,7,7);b(paper,x+2,41,4,5);b(color,x+1,44,6,2);
      }
      p(ink,7,31,10,22,23,20,33,24,29,33,19,34);
      p(color,8,30,11,24,21,22,29,24,24,32,18,33);
      p(paper,17,24,24,22,31,26,27,31,16,30);
      b(ink,20,25,2,4);
      limb([27,27],[27,36],[31,44],skin,3);
      b(ink,29,44,7,3);b(skin,30,44,5,2);
    } else {
      leg(-1); arm(1); leg(1);
      p(ink,17,hip,24,hip-14,35,hip-13,30,hip+2);
      p(color,19,hip-2,25,hip-12,33,hip-11,29,hip);
      p(paper,21,hip-3,25,hip-11,32,hip-10,29,hip-3);
      b(ink,26,hip-8,2,4);b(color,19,hip-2,10,3);
      arm(-1);
    }
    const y=ready?18:hip-18;
    // Eyes, hair, windblown headband and tails.
    o(ink,32,y,9,8);o(skin,33,y,7,7);
    b(skin,39,y+1,3,2);b(ink,37,y,2,3);b(ink,38,y+4,3,1);
    p(hair,24,y+3,19,y-4,24,y-4,21,y-9,28,y-7,33,y-10,42,y-6,39,y-2,31,y,27,y+5);
    b(hair,28,y-8,9,4);b('#86647b',26,y-6,6,2);
    b(color,23,y-3,18,3);b(paper,26,y-3,11,1);
    const flick=Math.round(Math.sin(phase)*2);
    l(color,22,y-3,11,y-5+flick,3);l(color,12,y-5+flick,5,y-2,2);
    l(color,21,y-2,11,y+2+flick,2);
    o(dark,29,y+2,2,2);b(skin,29,y+1,2,2);
  });
}

function raceArtist(field) {
  const sprites=uniforms.map((_,i)=>Array.from({length:8},(_,j)=>runner(i,j*Math.PI/4)));
  const crouching=uniforms.map((_,i)=>runner(i,null));
  const rand=randomSource(7);
  const confetti=Array.from({length:105},()=>[rand(1000)/1000,rand(1000)/1000,rand(80)+40]);
  let stands, size;
  const tag=document.createElement('div');
  tag.className='runner-tag';
  tag.textContent='1P';
  field.append(tag);
  return (ctx,w,h,now,race)=>{
    const {distances,finishTime,elapsed,speed,started}=race;
    const track=Math.floor(h*.45), lane=(h-track)/3;
    if (size!==w+'x'+h) {
      size=w+'x'+h;
      stands=stadium(w,track);
    }
    const ppm=w/36; // lateral pixels per metre
    const camera=clamp(distances[1]-3,0,84)+Math.max(0,distances[1]-100)*.65;
    const at=metres=>Math.round(.27*w+(metres-camera)*ppm);
    const {box:b,oval:o,line:l}=pixels(ctx);
    stands(ctx,camera,now);
    b('#db6251',0,track,w,h-track);
    for(let i=0;i<3;i++){
      const y=Math.round(track+i*lane);
      b(['#ce554b','#e87053','#cf594f'][i],0,y,w,Math.ceil(lane));
      b('#ffe9ba',0,y,w,2);b('#ab4451',0,y+2,w,1);
      for(let m=0;m<=120;m+=2){
        const x=at(m)+i*3;
        if (x<-30||x>w) continue;
        b('#f38963',x,y+lane*.89,5,1);
        if (m%10===0) b('#ffd092',x,y,2,7);
        if (m%10===6) {
          for(const dx of [0,5]) {
            l('#ffffff36',x+dx,y+lane/2-4,x+dx+4,y+lane/2,2);
            l('#ffffff36',x+dx,y+lane/2+4,x+dx+4,y+lane/2,2);
          }
        }
      }
      if(at(0)>-40){
        ctx.fillStyle=paper;
        ctx.font='italic bold 16px monospace';
        ctx.fillText(i+1,at(0)-43,y+lane*.75);
      }
    }
    for (const m of [0,100]) {
      const x=at(m);
      if(x<-10 || x>w) continue;
      b(paper,x-2,track,5,h-track);
      if(m===100) {
        for (let y=track;y<h;y+=4) b(ink,x-2+(y-track)%8/2,y,3,4);
        b(ink,x-2,track-24,4,26);b(paper,x-1,track-23,2,24);
        b(ink,x-21,track-35,43,13);
        ctx.font='bold 11px monospace';ctx.fillStyle=gold;ctx.fillText('GOAL',x-13,track-25);
      }
    }
    const first=Math.max(...distances);
    const tape=at(100);
    if (tape<w && first<100) {
      b('#a21842',tape-1,track-11,4,h-track+12);b('#ff2851',tape,track-11,2,h-track+12);
    }
    distances.forEach((d,i)=>{
      const height=Math.round(lane*.97), width=Math.round(height*1.2);
      const x=at(d)-(started?0:Math.round(width*.15)), y=Math.round(track+lane*(i+.94));
      const pose=started ? sprites[i][Math.floor(d*2.5+i*3)%8] : crouching[i];
      o('#7c354e99',x,y,Math.round(height*.4),2);
      if(i===1) {
        tag.style.left=100*(x-width*.48)/w+'%';
        tag.style.top=100*(y-height*.68)/h+'%';
        if(speed>10.4) for (let j=0;j<6;j++){
          const trail=x-width*.32-(now*.12+j*34)%27;
          b(j%2?gold:paper,trail-9,y-5-j*5,6+j*2,1);
        }
      }
      ctx.drawImage(pose, x-Math.floor(width*.54),y-height,width,height);
      if(started) {
        for(let j=0;j<4;j++){
          const s=(now*.005+j*.25)%1;
          b('#ffcb91',x-8-s*22,y-2-5*s,3-s*2,2-s);
        }
      }
    });
    if(first>=100) {
      const tail=Math.min(16,(first-100)*7);
      l('#ff214c',tape,track-10,tape+tail,track+8,3);
      l('#ff214c',tape,h,tape+tail,h-14,3);
    }
    // The crowd tosses paper at the start and showers the finishers.
    const party=finishTime ? elapsed-finishTime+.24 : elapsed;
    confetti.forEach(([x,y,drift],i)=>{
      if(!finishTime && i%3) return;
      const pos=(y+party*drift/h)%1;
      if(!finishTime && pos>.48) return;
      b([gold,'#ff4b7d',paper,'#5efcf4','#8354ec'][i%5],x*w+Math.sin(now*.003+i)*8,
        pos*h,2+Math.sin(now*.016+i),2);
    });
  };
}

const dashStyles = `
.sy-game .runner-tag {
  position:absolute; transform:translate(-100%,-50%); color:white; background:#d21e48; border:2px solid white;
  font:900 italic 15px monospace; padding:1px 6px; border-radius:5px; box-shadow:2px 2px #611633;
}
.sy-game .runner-tag:after {content:""; position:absolute; right:-8px; top:5px;
  border:5px solid transparent; border-left-color:white; border-right:0}
.sy-game .call {
  position:absolute; left:50%; top:22%; transform:translate(-50%,-50%) skew(-9deg);
  font:1000 clamp(32px,6cqw,62px)/1 system-ui,sans-serif; color:var(--gold);
  text-shadow:0 4px #e45947,0 8px var(--ink); paint-order:stroke fill;
  -webkit-text-stroke:7px #1d1c4c; white-space:nowrap; pointer-events:none
}
.sy-game .call.bad {color:#ff9069}
.sy-game .combo {font-size:18px; color:var(--gold)}
.sy-game .readout {gap:16px; font-size:17px; margin:0 2px 14px}
.sy-game .readout .name {flex:1; max-width:none; font-size:18px}
.sy-game .readout .name b {font-size:14px; background:#dd3356; padding:3px 8px; border-radius:4px;white-space:nowrap}
.sy-game .readout .digits {color:#acf8ff; font-size:19px}
.sy-game .place {color:var(--gold); font-size:19px; white-space:nowrap}
.sy-game .dash-controls {display:grid;grid-template-columns:1.65fr 1fr; align-items:center;gap:25px;
  padding:3px 0 6px}
.sy-game .heat {background:linear-gradient(to right,#21baca 35%,#ffca32 35% 55%,#ec8541 55% 86%,#e63550 86%);
  height:32px; border:3px solid var(--ink);border-radius:4px;position:relative;
  box-shadow:0 2px #6467a4,inset 0 4px #ffffff66,inset 0 -4px #1f12402e}
.sy-game .heat:before {content:""; position:absolute;inset:0;
  background:repeating-linear-gradient(90deg,#07062a44 0 2px,transparent 2px 2.5%)}
.sy-game .perfect {position:absolute;left:35%;width:20%;top:-4px;bottom:-4px;
  border:2px solid #fff8be; box-shadow:0 0 10px #ffe774; text-align:center; color:#71371c;
  background:#ffe76a96;line-height:29px;font-size:16px}
.sy-game .needle {position:absolute; width:7px;top:-9px;bottom:-9px;transform:translateX(-50%);
  box-shadow:0 0 0 2px #0b0d26; background:white; border-radius:2px}
.sy-game .needle:after {content:"";position:absolute;left:-6px;top:-7px;border:9px solid transparent;
  border-top:12px solid white}
.sy-game .rhythm {padding:0 6px}
.sy-game .zones {display:flex; justify-content:space-between; margin-top:13px; color:#7cf3ff; font-size:14px}
.sy-game .zones b:nth-child(2) {color:#ffde74;margin-right:10%}
.sy-game .zones b:last-child {color:#ff8192}
.sy-game button.dash {
  --top:#ffdd53;--base:#ffb524;--edge:#b95535; font-size:clamp(20px,2.55cqw,26px);
  color:#42213b; text-shadow:0 2px #fff6b3; font-style:italic; min-height:78px
}
.sy-game .dash kbd {font-size:15px; text-shadow:none; background:#5a2c3a; font-style:normal}
.sy-game .podium {display:flex; gap:4px; align-items:end; justify-content:center;
  height:150px; margin:10px auto 18px; border-bottom:3px solid #191837}
.sy-game .podium div {width:31%;max-width:110px;min-width:0}
.sy-game .podium .clip {display:block; color:#e7ecff; font-size:15px; padding:5px 0}
.sy-game .podium .mine .clip {color:#ffe867}
.sy-game .podium b {display:block; border:2px solid #141336; border-bottom:0;
  background:#9eaede; box-shadow:inset 0 4px #ffffff77; font-size:26px; padding:7px; height:59px}
.sy-game .podium div:nth-child(2) b {height:81px;background:#faaf30}
.sy-game .podium div:nth-child(3) b {height:46px;background:#c47859}
.sy-game .podium canvas {width:46px; height:42px; margin:auto}
@container (max-width:720px) {
  .sy-game .readout {gap:10px; justify-content:space-between; margin-bottom:21px}
  .sy-game .readout .digits,.sy-game .readout .name,.sy-game .place {font-size:16px}
  .sy-game .readout .name {gap:5px}
  .sy-game .dash-controls {grid-template-columns:1fr; gap:15px}
  .sy-game button.dash {font-size:24px}
  .sy-game .combo {font-size:15px}
  .sy-game .runner-tag {font-size:12px;padding:1px 4px}
}
@container (max-width:425px) {
  .sy-game .pace {display:none}
  .sy-game .readout .digits {font-size:15px}
  .sy-game .combo {font-size:13px}
  .sy-game .result .summary {font-size:15px}
}
@media(max-height:690px) {
  .sy-game button.dash {min-height:58px}
  .sy-game .dash-controls {gap:8px}
  .sy-game .readout {margin-bottom:12px}
}
`;

// Integrate the decaying speed boost between input timestamps. The same tap
// sequence travels the same distance at 30, 60 or 120 Hz.
function sprint(stats, year) {
  const fitness=clamp(((stats.sports||10)*.7+(stats.guts||10)*.3)/100,0,1);
  const recovery=56+fitness*9, base=10+.28*fitness, decay=2.45;
  const difficulty=(year-1)*.045;
  const rivals=[9.36-difficulty,9.74-difficulty];
  let bonus=0, penalty=0;
  const race={
    started:false, elapsed:0, distances:[0,0,0], speed:0, heat:0,
    combo:0, best:0, hits:0, finishTime:0, rank:2,
    advance(seconds) {
      const t=clamp(seconds,this.elapsed,10), dt=t-this.elapsed;
      const slowed=Math.min(dt,penalty);
      this.heat=Math.max(0,this.heat-recovery*(dt-slowed*.76));
      penalty-=slowed;
      const active=Math.min(dt,bonus/decay);
      const metres=dt*base+active*(bonus-decay*active/2);
      const previous=this.distances[1];
      bonus=Math.max(0,bonus-dt*decay);
      this.distances[1]+=metres;
      this.speed=base+bonus;
      // One rival starts fast, the other has a stronger finishing kick.
      rivals.forEach((time,i)=>{
        const fraction=t/time;
        this.distances[2*i]=100*fraction+(i?1.8:-1.5)*Math.sin(Math.min(1,fraction)*Math.PI);
      });
      if (!this.finishTime) {
        if (this.distances[1]>=100 || t===10) {
          this.finishTime=this.elapsed+dt*clamp((100-previous)/metres,0,1);
          this.rank=1+rivals.filter(time=>time<this.finishTime).length;
        } else {
          this.rank=1+Number(this.distances[0]>this.distances[1])+Number(this.distances[2]>this.distances[1]);
        }
      }
      this.elapsed=t;
    },
    tap() {
      if (this.finishTime || penalty>0) return;
      if (this.heat>=35 && this.heat<=55) {
        this.hits++;
        this.best=Math.max(this.best,++this.combo);
        bonus=1.66+fitness*.24+Math.min(5,this.combo)*.025;
        this.heat=80;
        return 'perfect';
      }
      this.combo=0;
      if (this.heat>55) {
        this.heat=100;
        penalty=.5;
        bonus=0;
        return 'hot';
      }
      this.heat=73;
      bonus=.78+fitness*.17;
      return 'push';
    }
  };
  return race;
}

export function launchSportsDash({
  container, playerName, stats = {}, year = 1, audio, onComplete, autoTest = false
}) {
  const grade=clamp(Math.round(Number(year)||1),1,3);
  const game=mount(container,'体育祭 · 100米','RHYTHM DASH','<b>0.00</b> s','flag',audio,onComplete);
  const { $, field, panel, message, sfx } = game;
  const name=playerName || '你';
  const race=sprint(stats,grade);
  panel.innerHTML=`<style>${dashStyles}</style>
    <div class="readout"><div class="name"><b>${grade}年级</b><span class="clip"></span></div>
      <span class="pace digits"></span><span class="distance digits"></span><span class="place"></span></div>
    <div class="dash-controls">
      <div class="rhythm"><div class="heat"><span class="perfect">★</span><div class="needle"></div></div>
        <div class="zones"><b>恢复</b><b>黄金节拍</b><b>过热</b></div></div>
      <button class="dash" type="button" aria-keyshortcuts="Space"><canvas class="icon"></canvas>
        冲刺加速！<kbd>(Space)</kbd></button>
    </div>`;
  $('.name span').textContent=name;
  $('.warn').classList.add('combo');
  field.insertAdjacentHTML('beforeend','<div class="call"></div>');
  const draw=raceArtist(field);
  const button=$('.dash'), call=$('.call'), needle=$('.needle');
  const clock=$('.badge b'), pace=$('.pace'), distance=$('.distance'), place=$('.place');
  drawIcon($('.dash canvas'),'wing');
  let start=performance.now()+2100;
  let flashUntil=0, finished=false;
  function announce(text,ms,bad=false) {
    call.textContent=text;
    call.classList.toggle('bad',bad);
    call.hidden=false;
    animate(call,[{scale:1.28,opacity:.2},{scale:1,opacity:1}],130);
    flashUntil=performance.now()+ms;
  }
  function readout() {
    needle.style.left=race.heat+'%';
    const seconds=race.finishTime||race.elapsed;
    clock.textContent=seconds.toFixed(2);
    pace.textContent=race.speed.toFixed(1)+' m/s';
    distance.textContent=Math.min(100,Math.floor(race.distances[1]))+' / 100 m';
    place.textContent=race.started?`第${race.rank}名`:'就位';
  }
  function complete() {
    if (finished) return;
    finished=true;
    const {rank,hits,best,finishTime}=race;
    const score=Math.round((10-finishTime)*1000)+hits*100+best*30;
    if (rank===1) sfx('victory');
    else sfx('stat_up');
    const steps=[2,1,3].map(n=>`<div class="${n===rank?'mine':''}">
      <canvas width="52" height="48"></canvas><span class="clip"></span><b>${n}</b></div>`).join('');
    game.result({rank,score,finishTime:Number(finishTime.toFixed(2))},'100M FINISH',`第${rank}名`,
      `黄金节拍 ${hits} 次　最高连击 ×${best}`,`${finishTime.toFixed(2)} 秒　 ·　 ${score} 分`,
      `<div class="podium">${steps}</div>`);
    const lanes=[0,2];
    lanes.splice(rank-1,0,1);
    [2,1,3].forEach((n,i)=>{
      const lane=lanes[n-1];
      const step=$(`.podium div:nth-child(${i+1})`);
      step.querySelector('span').textContent=['蓝组',name,'黄组'][lane];
      step.querySelector('canvas').getContext('2d').drawImage(runner(lane,0),0,0);
    });
  }
  function advance(now) {
    if (!race.started) {
      if(now<start) {
        const count=String(Math.min(3,Math.ceil((start-now)/700)));
        if(call.textContent!==count) announce(count,700);
        return;
      }
      race.started=true;
      sfx('whistle');
      announce('GO!',420);
      message('按下冲刺，等指针回到金色区再按！','×0');
    }
    const running=!race.finishTime;
    race.advance((now-start)/1000);
    if (race.finishTime && running) {
      button.disabled=true;
      announce('FINISH!',1200);
      message('冲线成功！',`最高连击 ×${race.best}`);
    }
    readout();
    if(now>=flashUntil) call.hidden=true;
  }
  function push() {
    if (finished || race.finishTime) return;
    const now=performance.now();
    audio?.unlock?.();
    start=Math.min(start,now);
    advance(now);
    const grade=race.tap();
    if(!grade) return;
    if(grade==='perfect') {
      sfx('stat_up');
      announce('PERFECT!',370);
      message('正中黄金节拍！保持节奏！',`连击 ×${race.combo}`);
    } else if(grade==='hot') {
      announce('过热！',550,true);
      message('太急啦！等指针退回金色区。','×0');
    } else {
      announce('DASH!',310);
      message('加速！在指针退回金色区时再按。','×0');
    }
    readout();
    animate(button,[{translate:'0 4px'},{translate:'0 0'}],100);
  }
  // Judge on contact. Click remains available to assistive technology.
  game.listen(button,'pointerdown',event=>{
    if(event.isPrimary && event.button===0) push();
  });
  game.listen(button,'click',event=>{ if(!event.detail) push(); });
  game.keys((key,repeat)=>{
    if(key!==' ' && key!=='Enter') return false;
    if(!repeat) push();
    return true;
  });
  if (autoTest) game.shortcut(()=>{
    race.advance(10);
    complete();
  });
  audio?.playBGM?.('festival');
  message('按下冲刺！指针回到金色区时再按。','×0');
  readout();
  game.loop((ctx,w,h,now)=>{
    advance(now);
    draw(ctx,w,h,now,race);
    if (race.elapsed>=10) complete();
  });
  return game.close;
}

// ---- Real-time games -----------------------------------------------------

const arcadeStyles = `
.sy-game .arc {width:min(100%,928px)}
.sy-game .arc.starlight_shooter {width:min(100%,664px)}
.sy-game .arc .title {white-space:nowrap}
.sy-game .arc .field, .sy-game .pads button {touch-action:none}
.sy-game .arc:not(.cultural_rhythm) .field {cursor:crosshair}
.sy-game .arc .badge b {display:inline-block;min-width:5ch;text-align:right}
.sy-game .arc .panel {padding:10px 14px 16px}
.sy-game .scoreline {display:flex;align-items:center;gap:14px;height:32px;margin:0 0 9px;color:#c9ddff}
.sy-game .scoreline .clip {flex:1}
.sy-game .scoreline strong {color:#fff1a1;white-space:nowrap}
.sy-game .scoreline .digits {min-width:45px;text-align:right;color:var(--ice)}
.sy-game .pads {display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:10px}
.sy-game .pads button {min-height:68px}
.sy-game .arc .ticker span {min-width:0}
.sy-game .arc .warn {color:#ffe681}
.sy-game .arc .bubble {font-size:clamp(13px,1.8cqw,17px)}
.sy-game .arc .cheer {width:21%;bottom:7%;height:87%}
.sy-game .arc .girl {bottom:-4%;font-size:clamp(12px,1.7cqw,16px)}
.sy-game .arc .cheer img,.sy-game .arc .portrait {max-height:64%}
.sy-game .arc .cheer.mini {position:relative;width:32px;flex:none;height:32px;bottom:0;
  border:2px solid #ffe99d;border-radius:50%;overflow:hidden;background:#9581cc}
.sy-game .mini :is(img,canvas){object-fit:cover;object-position:top;max-height:none!important;height:100%}
.sy-game .arc .banner {position:absolute;top:7%;left:50%;transform:translateX(-50%);
  padding:6px 16px;border:2px solid white;border-radius:6px;box-shadow:2px 3px #19144280;
  background:#ae2854ed;color:#fff;font-size:clamp(16px,2.3cqw,23px);white-space:nowrap;pointer-events:none}
.sy-game .arc .banner.safe {background:#08797aee}
.sy-game .arc .bar {width:26%;height:17px}
.sy-game .arc .bar i {background:#4be2d3;transition:none}
.sy-game .arc .bar.low i {background:#ff6a6c}
.sy-game .cultural_rhythm .pads {width:78%;gap:5px}
.sy-game .cultural_rhythm .panel {padding-inline:5px;position:relative}
.sy-game .cultural_rhythm .scoreline {padding:0 6px}
.sy-game .cultural_rhythm .pads button {font:bold 28px monospace}
.sy-game .cultural_rhythm .pads button.pressed {filter:brightness(1.5)}
.sy-game .arc .sticker {position:absolute;bottom:20px;right:0;width:21%;
  text-align:center;color:#ffe578;line-height:1.4;font:bold 16px monospace}
.sy-game .arc .sticker b {font-size:28px;display:block}
.sy-game .arc .start {position:absolute;left:39%;top:46%;transform:translate(-50%,-50%);
  min-height:60px;padding:10px 20px;white-space:nowrap}
.sy-game .arc .start:hover,.sy-game .arc .start:active {transform:translate(-50%,-50%)}
.sy-game .arc .pop {font-size:clamp(20px,3.5cqw,34px)}
@container (max-width:720px) {
  .sy-game .arc:not(.cultural_rhythm) .panel {padding-inline:8px}
  .sy-game .arc .scoreline {gap:8px;font-size:14px}
  .sy-game .arc .pads {gap:6px}
  .sy-game .arc .pads button {padding:4px;gap:4px}
  .sy-game .arc .pads .icon {width:27px;height:27px}
  .sy-game .arc button kbd {display:none}
  .sy-game .arc .bubble {left:-9%;font-size:14px;width:108%;padding:7px 3px}
  .sy-game .arc .girl {padding:3px 1px}
}
@container (max-width:420px) {
  .sy-game .arc .pads .icon {display:none}
  .sy-game .arc .badge {font-size:12px;padding-inline:6px}
  .sy-game .arc .badge b {font-size:16px}
  .sy-game .arc .ticker {font-size:13px}
  .sy-game .arc .stripes {margin:0}
  .sy-game .arc .scoreline {font-size:13px;gap:4px}
  .sy-game .arc .bar {width:20%}
  .sy-game .arc .sticker {font-size:13px}
  .sy-game .arc .start {padding:6px 10px}
}
@media(max-height:690px) {
  .sy-game .arc .panel {padding-block:4px 10px}
  .sy-game .arc .pads button {min-height:48px}
  .sy-game .arc .scoreline {margin:0;height:29px}
}
`;

function portrait(game, {heroine, spriteUrl}, mini) {
  const name = (typeof heroine === 'string' ? heroine : heroine?.name) || '应援团';
  const cheer = document.createElement('div');
  cheer.className = mini ? 'cheer mini' : 'cheer';
  cheer.title = name;
  const fallback = supporter();
  fallback.className = 'portrait';
  cheer.append(fallback);
  if (spriteUrl) {
    const img = document.createElement('img');
    img.alt = name;
    img.draggable = false;
    game.listen(img, 'load', () => fallback.replaceWith(img));
    img.src = spriteUrl;
  }
  if (mini) game.$('.scoreline').prepend(cheer);
  else {
    cheer.insertAdjacentHTML('beforeend','<div class="bubble"></div><div class="girl clip"></div>');
    game.field.append(cheer);
    game.$('.girl').textContent = name;
  }
  return cheer;
}

function setText(el, value) {
  if (el.textContent !== String(value)) el.textContent = value;
}

// A pad and its shortcut share one action. Each finger owns its own hold so
// releasing another contact cannot cancel a dodge, a chord or a sleep pose.
function arcade(options, id, icon, track, pads) {
  const { container, audio, playerName, onComplete, autoTest } = options;
  const { name, subtitle } = MINIGAME_CATALOG.find(item => item.id === id);
  const game = mount(container, name, subtitle, 'SCORE <b>00000</b>', icon, audio, onComplete);
  const { $, cab, field, panel, listen } = game;
  cab.classList.add('arc', id);
  panel.innerHTML = `<style>${arcadeStyles}</style>
    <div class="scoreline"><span class="clip"></span><strong></strong><span class="digits"></span></div>
    <div class="pads">${pads.map(([key, label, color, art, hint]) =>
      `<button type="button" class="${color}" aria-keyshortcuts="${key === ' ' ? 'Space' : key}">
        ${art ? '<canvas class="icon"></canvas>' : ''}<span>${label}${hint ? `<small>${hint}</small>` : ''}</span>
        ${key !== label.toLowerCase() ? `<kbd>${key === ' ' ? 'Space' : key === 'arrowdown' ? '↓' : key.toUpperCase()}</kbd>` : ''}
      </button>`).join('')}</div>`;
  $('.scoreline .clip').textContent = '1P · ' + (playerName || '你');
  const score = $('.badge b'), detail = $('.scoreline strong'), clock = $('.scoreline .digits');
  const buttons = [...panel.querySelectorAll('button')];
  const held = new Map();
  let finished = false;
  const down = key => [...held.values()].includes(key);
  const visual = () => buttons.forEach((btn, i) => btn.classList.toggle('pressed', down(pads[i][0])));
  function press(token, key) {
    if (finished || held.has(token)) return;
    audio?.unlock?.();
    held.set(token, key);
    visual();
    game.action?.(key);
  }
  function release(token) {
    if (held.delete(token)) visual();
  }
  function reset() {
    held.clear();
    visual();
    game.cancel?.();
  }
  listen(window, 'blur', reset);
  listen(document, 'visibilitychange', reset);
  game.keys((key, repeat) => {
    key = key.toLowerCase();
    if (key === 'enter') {
      const index = buttons.indexOf(document.activeElement);
      if (index < 0 && game.start) {
        if (!repeat) game.start();
        return true;
      }
      if (!repeat) press('enter', pads[Math.max(index, 0)][0]);
    } else {
      if (!pads.some(p => p[0] === key) && !game.moves?.includes(key)) return false;
      if (!repeat) press(key, key);
    }
    return true;
  });
  listen(window, 'keyup', e => release(e.key.toLowerCase()), true);
  buttons.forEach((btn, i) => {
    const [key,,, art] = pads[i];
    if (art) drawIcon(btn.querySelector('canvas'), art);
    listen(btn, 'pointerdown', e => {
      if (e.button !== 0 || finished) return;
      e.preventDefault();
      if (e.isTrusted) btn.setPointerCapture?.(e.pointerId);
      press(e.pointerId, key);
    });
    listen(btn, 'lostpointercapture', e => release(e.pointerId));
    listen(btn, 'click', e => {
      if (e.detail) return;
      press('click', key);
      release('click');
    });
  });
  for (const event of ['pointerup','pointercancel']) listen(window, event, e => release(e.pointerId), true);
  const surface = $('.world');
  function point(e) {
    const r = surface.getBoundingClientRect();
    return [clamp((e.clientX-r.left)/r.width, 0, 1), clamp((e.clientY-r.top)/r.height, 0, 1)];
  }
  listen(surface, 'pointerdown', e => {
    if (finished || e.button !== 0 || !e.isPrimary) return;
    e.preventDefault();
    if (e.isTrusted) surface.setPointerCapture?.(e.pointerId);
    audio?.unlock?.();
    game.touch?.(...point(e), true, e);
  });
  listen(surface, 'pointermove', e => {
    if (!finished && e.isPrimary) game.touch?.(...point(e), false, e);
  });
  const banner = document.createElement('div');
  banner.className = 'banner';
  banner.hidden = true;
  field.append(banner);
  function announce(text, safe = false) {
    banner.hidden = !text;
    banner.classList.toggle('safe', safe);
    setText(banner, text);
  }
  function hud(points, stats, seconds) {
    setText(score, String(points).padStart(5,'0'));
    setText(detail, stats);
    setText(clock, Math.max(0, Math.ceil(seconds)) + ' s');
    clock.style.color = seconds < 6 ? '#ff9499' : '';
  }
  function finish(payload, title, detail) {
    if (finished) return;
    finished = true;
    reset();
    game.sfx(payload.rank === 1 ? 'victory' : 'stat_up');
    game.result(payload, 'RANK ' + payload.rank, title, detail, `第 ${payload.rank} 名　 ·　 ${payload.score} 分`);
  }
  if (autoTest) game.shortcut(() => game.end());
  if (track) audio?.playBGM?.(track);
  return Object.assign(game, { buttons, down, announce, hud, finish });
}

const movementKeys = ['arrowleft','arrowright','arrowup','arrowdown','w','a','s','d'];
function direction(down) {
  const dx = Number(down('arrowright') || down('d')) - Number(down('arrowleft') || down('a'));
  const dy = Number(down('arrowdown') || down('s')) - Number(down('arrowup') || down('w'));
  const length = Math.hypot(dx, dy) || 1;
  return [dx/length, dy/length];
}

function background(paint) {
  let layer;
  return (ctx,w,h) => {
    if (layer?.width !== w || layer.height !== h) {
      layer = bitmap(w,h,(pen,c) => paint(pen,c,w,h));
    }
    ctx.drawImage(layer,0,0);
  };
}

function glint({box}, x, y, radius, color = paper) {
  box(color, x-radius, y, radius*2+1, 1);
  box(color, x, y-radius, 1, radius*2+1);
}

function blossom({oval}, x, y, radius, color, center) {
  for (let i=0; i<5; i++) {
    const a=i*Math.PI*0.4;
    oval(color, x+Math.sin(a)*radius, y-Math.cos(a)*radius, Math.ceil(radius*.72), Math.ceil(radius*.72));
  }
  oval(center, x, y, Math.ceil(radius*.48), Math.ceil(radius*.48));
}

function iconStamp(type) {
  const canvas = document.createElement('canvas');
  drawIcon(canvas,type);
  return (ctx,x,y,size) => ctx.drawImage(canvas,Math.round(x-size/2),Math.round(y-size/2),size,size);
}

// ---- Kyoto • sliding screens, tatami and three very awake roommates -------

function inn({ box:b, oval:o, line:l, poly:p }, ctx, w, h) {
  const rand = randomSource(401), sill = Math.floor(h*.48);
  sky(ctx,w,sill,['#27255c','#66528e','#ef9e9f']);
  const moon = Math.floor(w*.25);
  o('#fee5de30',moon,35,27,27);
  o('#fff0b8',moon,35,16,16);
  o('#f9cfa9',moon+6,32,4,3);
  for (let i=0;i<60;i++) b('#fff5db',rand(w),rand(sill),1,1);
  // The pagoda and lanterns beyond the open half of the shoji.
  const x=w*.12;
  l(ink,x,sill-73,x,sill);
  for (let j=0;j<4;j++) {
    const y=sill-53+j*13, width=13+j*4;
    b('#50305b',x-width/2,y,width,16);
    for(let i=0;i<4;i++) b('#ffbd76',x-width/2+i*width/4+1,y+4,2,5);
    p('#28234d',x-width,y+2,x-width*.59,y,x,y-9,x+width*.59,y,x+width,y+2,x+width*.8,y+4,x-width*.8,y+4);
    l('#b26d81',x-width,y+2,x+width,y+2);
  }
  for(let i=0;i<w*.42;i+=3) o(i%2?'#48406d':'#312853',i,sill-3,7,rand(16)+4);
  b('#4c2842',w*.35,0,w,sill);
  const door = Math.floor((w*.65-6)/3);
  for (let j=0;j<3;j++) {
    const u = Math.round(w*.35+4)+j*door;
    b('#bf6e4c',u,0,door-2,sill);
    b('#723646',u+1,0,door-3,sill);
    for(let a=0;a<4;a++) for(let k=0;k<5;k++) {
      b(['#f39d69','#ffc07b','#ffde9b','#ffcf8f','#ffb476'][k],
        u+3+a*(door-5)/4,8+k*(sill-12)/5,Math.floor((door-5)/4)-1,Math.floor((sill-12)/5)-2);
    }
    b('#4a2740',u+6,sill*.6,4,10);
  }
  b('#4c2338',0,0,w,9);b('#aa5950',0,7,w,1);
  for(const u of [w*.035,w*.943]) {
    b(ink,u,6,2,14); o('#89354a',u,28,10,13); o('#f45945',u,28,9,12);
    o('#ffb04c',u,28,6,10);
    for(let i=19;i<40;i+=4) b('#da5145',u-8,i,17,1);
    for(const y of [15,39]) b(ink,u-6,y,13,3);
    l(gold,u,42,u,48,2);
  }
  b('#5e3044',0,sill,w,7); b('#d47c50',0,sill+2,w,2);
  b('#eed088',0,sill+7,w,h);
  for(let y=sill+8;y<h;y+=3) {
    b('#d2ad6c',0,y,w,1);
    for(let u=0;u<w;u+=7) b('#fce2a0',u,y-1,4,1);
  }
  for (let i=-3;i<=3;i++) {
    const u=w*(.5+i*.135);
    l('#396565',u,sill+7,w*(.5+i*.35),h,4);
    l('#91ad74',u,sill+7,w*(.5+i*.35),h);
  }
  for(const y of [h*.63,h*.82]) {
    b('#5e724d',0,y,w,3);b('#bbb66b',0,y,w,1);
  }
}

function pillow(pen,x,y,r) {
  const {box:b,oval:o,line:l}=pen;
  const height=Math.round(r*.56);
  for(const [color,edge] of [[ink,0],['#a89acb',2],[paper,3]]) {
    b(color,x-r+edge,y-height+edge,r*2+1-edge*2,height*2+1-edge*2);
    o(color,x,y-(edge===3?1:0),r+1-edge,height+2-edge);
  }
  l('#eba5b7',x-r+3,y-height+2,x-r+4,y+height-2);
  l('#eba5b7',x+r-3,y-height+2,x+r-4,y+height-2);
  b('#fff',x-4,y-3,6,2);
}

function roommate(i) {
  return bitmap(48,49,({box:b,oval:o,line:l,poly:p})=>{
    const hair=['#523252','#813b39','#292746'][i], robe=['#387a91','#6576cb','#a04c74'][i];
    const skin='#ffca95';
    p(ink,3,48,6,35,17,28,31,28,42,35,45,48);
    p(robe,5,48,8,36,18,30,30,30,40,36,43,48);
    l(paper,15,31,25,44,3);l(paper,31,31,19,47,3);
    for(const u of [5,38]){o(ink,u,37,5,6);o(skin,u,37,4,4)}
    o(ink,24,19,17,15);o(hair,24,18,16,14);o(skin,24,21,14,12);
    if(i===1) p(hair,8,16,2,7,13,9,10,1,22,6,30,0,31,7,43,5,39,18);
    if(i===0) o(hair,14,13,10,9);
    p(hair,8,20,10,10,21,6,37,8,40,22,32,15,32,19,24,13,19,18,17,14);
    b('#b07170',14,9,8,2);b('#b07170',24,8,4,2);
    if(i===1){b('#ff604b',7,11,34,4);b(paper,14,11,17,3);b('#e13851',20,11,4,3)}
    for (const u of [18,30]) {
      if (i===2) {o(ink,u,22,6,5);o('#edf3ff',u,22,5,4)}
      b(ink,u-1,20,3,5);b(paper,u,20,1,2);b('#ff8a7e',u-3,26,5,2);
    }
    b(ink,21,27,6,3);b('#ef6e73',22,29,4,2);
  });
}

export function launchPillowFight(options) {
  const game = arcade(options, 'pillow_fight', 'star', 'theme_kenta', [
    [' ', '扔枕头', 'rose', 'attack'], ['arrowdown','躲闪','jade','shield'], ['s','装睡！','iris','heart','按住不放']
  ]);
  const {field, buttons, down, sfx, pop, message, hud, announce} = game;
  const actors = [0,1,2].map(roommate), room=background(inn);
  const grade = clamp(Number(options.year)||2,1,3);
  const flight = .31 - clamp(options.stats?.sports||0,0,100)*.0007;
  const turns = [1,0,2,1,2,0,1,0,1,2,0,2];
  const checks = [6.2,15.4,24.1];
  const length=30, start=performance.now()/1000;
  const beds = [.18,.5,.82], names=['同学甲','健太','同学乙'];
  let t=0, hits=0, caughtCount=0, score=0, target=1, nextTarget=1.55, turn=0;
  let throwAt=-1, incoming=null, nextAttack=2, stunned=0, shot=null, cleared=false;
  let visit=0, caught=false, warned=false, lastHit=-2, status='';
  const asleep = () => down('s');
  const duck = () => down('arrowdown');
  function say(text, warn) {
    if (status !== text+warn) { message(text,warn); status=text+warn; }
  }
  function toss(index) {
    if (asleep() || duck() || shot || t < stunned || t < throwAt+.45 || warned) return;
    throwAt=t;
    shot={index,at:t,turn};
    sfx('pillow_whoosh');
  }
  game.action = key => { if(key===' ') toss(target); };
  game.touch = (x,y,tap) => { if(tap) toss(Math.floor(clamp(x*3,0,2))); };
  game.end = () => {
    const rank = score>=1550 && caughtCount===0 ? 1 : score>=720 ? 2 : 3;
    game.finish({rank,score,hits,caughtCount},rank===1?'夜战达人！':'熄灯啦！',`命中 ${hits} 次　查房被抓 ${caughtCount} 次`);
  };
  function advance() {
    const phase=t-(checks[visit] ?? Infinity);
    if (phase>=0 && !warned) {
      warned=true;
      incoming=shot=null;
      buttons[1].classList.remove('ready');
      sfx('teacher_alert');
    }
    if (warned) {
      const sweeping=phase>=1.18;
      if (sweeping && phase<2.92 && !asleep() && !caught) {
        caught=true;
        caughtCount++;
        score=Math.max(0,score-260);
        sfx('note_miss');
        shake(field);
        pop(field,'被抓了！',50,56,'#ff8899');
      }
      announce(caught?'!　老师发现了你':asleep()?'Zzz…　保持按住':'!　查房！按住装睡', asleep() && !caught);
      say('老师离开前不要松手！',sweeping?'查房中':'脚步声…');
      buttons[2].classList.add('ready');
      if(phase>=2.92) {
        if(!caught) {score+=120;pop(field,'瞒过老师 +120',50,55);sfx('bell_pickup')}
        visit++;
        warned=caught=false;
        buttons[2].classList.remove('ready');
        nextAttack=t+1.34;
        nextTarget=t;
      }
      return;
    }
    if (shot && t-shot.at>=flight) {
      if (!cleared && shot.index===target && shot.turn===turn) {
        const points=target===1?150:100;
        hits++;
        score+=points;
        lastHit=t;
        cleared=true;
        pop(field,'+'+points,beds[target]*100,38);
        sfx('pillow_bonk');
      } else pop(field,'躲开了',beds[shot.index]*100,44,'#ffefdc');
      shot=null;
    }
    if (t>=nextTarget) {
      target=turns[++turn%turns.length];
      cleared=false;
      nextTarget=t+1.44-grade*.07-(t/length)*.25;
    }
    if (t>=nextAttack && !incoming && (checks[visit] ?? length)-t>1) {
      incoming={at:t,source:(target+1)%3};
      sfx('pillow_whoosh');
    }
    if (incoming && t-incoming.at>=.91) {
      if (duck() && !asleep()) {
        score+=65;
        sfx('stat_up');
        pop(field,'闪避 +65',50,77);
      } else {
        stunned=t+.67;
        score=Math.max(0,score-75);
        shake(field);
        sfx('pillow_bonk');
        pop(field,'被击中！',50,78,'#ff9292');
      }
      nextAttack=t+2.25-t/length*.65;
      incoming=null;
    }
    buttons[1].classList.toggle('ready',!!incoming);
    announce(incoming?'飞枕！按住躲闪 ↓':t<stunned?'晕乎乎…':'', duck());
    say(incoming?'按住躲闪，等枕头飞过！':'点冒头的同学或按空格，查房时按住装睡。',
      incoming?'↓ 躲闪':cleared?'命中！':names[target]);
  }
  game.loop((ctx,w,h,now)=>{
    t=Math.max(0,now/1000-start);
    advance();
    hud(score,`命中 ${hits}　被抓 ${caughtCount}`,length-t);
    room(ctx,w,h);
    const pen=pixels(ctx), {box:b,oval:o,poly:p,line:l}=pen;
    if (warned) {
      const phase=t-checks[visit], u=clamp((phase-1.18)/1.74,0,1);
      const x=w*(.93-u*.51), y=h*.29;
      o('#532844ce',x,y,12,15); b('#532844ce',x-13,y+12,27,h*.48-y-12);
      b(ink,x-15,y-8,29,6); b('#ffc65d',x-10,y-6,7,2); b('#ffc65d',x+2,y-6,7,2);
      const spot=w*(.05+.9*u);
      if(phase>1.18){
        p('#ffffa67d',x,y+19,spot-w*.16,h,spot+w*.16,h);
        o('#fff7ae88',spot,h*.86,Math.round(w*.11),12);
      }
      o('#fff6cc',x,y+19,5,5);
      o('#da1c41',x+16,y-13,9,11); b(paper,x+15,y-21,3,9);b(paper,x+15,y-10,3,3);
    }
    beds.forEach((pos,i)=>{
      const x=w*pos, y=h*(i===1 ? .555 : .65), active=i===target && !cleared && !warned;
      const lift=active ? 42+Math.sin(t*7)*2 : !warned && target===i && t-lastHit<.26 ? 25 : 9;
      o('#64375075',x,y+17,35,5);
      const top=Math.round(y-lift), visible=Math.round(y)-top+2;
      ctx.drawImage(actors[i],0,0,48,visible,Math.round(x-24),top,48,visible);
      b(ink,x-34,y,69,21);b(['#398ca9','#6873c9','#b94b73'][i],x-32,y+2,65,17);
      b(paper,x-32,y+2,65,5);b('#e0b0bb',x-32,y+7,65,2);
      for (let j=-2;j<=2;j++) glint(pen,x+j*12,y+14,2);
      if(active){
        const marker=y-lift-10;
        p(ink,x-10,marker,x+10,marker,x,marker+9);
        p(gold,x-7,marker+1,x+7,marker+1,x,marker+7);
        // The gold strip shows how long there's still time to land a throw.
        b(ink,x-27,y+3,55,3);
        b(gold,x-26,y+4,53*clamp((nextTarget-t-flight)/1.1,0,1),1);
        pillow(pen,x+17,y-4,10);
      }
      if(!warned && i===target && t-lastHit<.31 && cleared) {
        for(let j=0;j<10;j++){
          const a=j*.628,r=(t-lastHit)*110;
          l(paper,x+Math.sin(a)*r,y-23+Math.cos(a)*r,x+Math.sin(a)*(r+7),y-23+Math.cos(a)*(r+7),2);
        }
      }
    });
    const x=w/2, y=h*.91;
    b(ink,x-52,y-5,105,38);b('#cf5165',x-50,y-3,101,34);b(paper,x-50,y,101,7);
    if(asleep()||duck()){
      pillow(pen,x,y-5,21);
      if(asleep()) {
        for(let j=0;j<3;j++) {
          const u=x+16+j*10, v=y-18-j*8+Math.sin(t*4+j)*2;
          b(ink,u,v,7,2);l(ink,u+5,v+1,u,v+7,2);b(ink,u,v+7,7,2);
        }
      }
    }else if (!shot) {
      pillow(pen,x,y-13,26);
      for (const dx of [-23,23]) {o(ink,x+dx,y-6,7,7);o('#ffbe94',x+dx,y-6,5,5)}
    }
    if (shot) {
      const f=clamp((t-shot.at)/flight,0,1);
      pillow(pen,x+(w*beds[shot.index]-x)*f,y-(y-h*.46)*f-32*Math.sin(f*Math.PI),Math.round(21-9*f));
    }
    if (incoming) {
      const f=(t-incoming.at)/.91,u=w*beds[incoming.source];
      pillow(pen,u+(x-u)*f,h*(.53+.32*f)-30*Math.sin(f*Math.PI),Math.round(10+21*f));
    }
    if(t>=length) game.end();
  });
  return game.close;
}

// ---- Starlight • cloud garden above the city ------------------------------

function skyShip(boss) {
  return bitmap(62,42,(pen)=>{
    const {box:b,oval:o,line:l,poly:p}=pen;
    for(const side of [-1,1]) {
      const x=n=>31+side*n;
      p(ink,x(3),12,x(24),23,x(28),16,x(30),29,x(26),32,x(6),28);
      p(boss?'#f594ac':paper,x(5),15,x(24),25,x(28),21,x(28),28,x(26),30,x(5),26);
      l('#9684d0',x(8),22,x(26),28,2);
      b(ink,x(15)-4,17,9,16); b('#ed4568',x(15)-3,18,7,13);
      b('#ffac91',x(15)-2,20,4,3);b(gold,x(15)-2,29,5,2);
      p(ink,x(2),28,x(13),33,x(13),38,x(3),37);
      p('#ec4b89',x(2),30,x(11),34,x(11),36,x(3),35);
    }
    o(ink,31,20,10,19);o(boss?'#7549a3':paper,31,20,8,17);
    o('#dc3566',31,9,6,6);b('#ffcbab',29,5,3,2);
    o(ink,31,19,7,8);o('#2273a7',31,19,6,7);o('#5be1ea',31,17,5,5);
    b(paper,28,14,4,2);b(paper,27,16,2,2);
    if (boss) {
      for(let i=0;i<7;i++) {
        const x=7+i*8,y=13+Math.abs(3-i)*2;
        blossom(pen,x,y,4,'#832e69',gold);blossom(pen,x,y,3,i%2?'#ff8499':'#ffce94',paper);
      }
      o(ink,31,22,13,9);o('#912962',31,22,12,8);
      for(const u of [24,34]) {
        b('#ff6958',u,20,5,6);b('#ffe873',u,21,5,4);
      }
      l(ink,22,17,29,20,2);l(ink,38,17,31,20,2);
      b('#ffb34e',27,28,9,3);
    } else blossom(pen,31,31,2,'#ff7b97',gold);
  });
}

function cotton(pen,x,y,r,shade,light) {
  const {oval:o,box:b}=pen;
  o(shade,x,y,r*2,r);
  o(light,x-r,y-2,r,r-1);o(light,x+r,y-2,r,r-1);o(light,x,y-r+1,r+1,r);
  b(light,x-r,y-4,r*2,7);
}

function chime({box:b,oval:o,line:l},x,y) {
  o(ink,x,y-8,3,3);o(gold,x,y-8,2,2);o(ink,x,y+6,3,3);o(gold,x,y+6,2,2);
  o(ink,x,y,7,7);o('#f39729',x,y,6,6);o(gold,x-1,y-1,5,5);
  b(ink,x-9,y+3,19,4);b('#ffdf62',x-8,y+4,17,2);
  l('#fff',x-4,y,x-2,y-4,2);b('#ffaa34',x+3,y-3,2,6);
}

export function launchStarlightShooter(options) {
  const game=arcade(options,'starlight_shooter','wing','theme_natsuki',[
    [' ','星光爆发','rose','star','收集 3 枚铃铛充能']
  ]);
  const {field,buttons,down,message,announce,hud,pop,sfx}=game;
  const cheer=portrait(game,options,true);
  game.moves=movementKeys;
  const plane=skyShip(false), flagship=skyShip(true), star=iconStamp('star');
  const terrain=background(({box:b,oval:o,poly:p},ctx,w,h)=>{
    sky(ctx,w,h,['#5f77d9','#75cdef','#ffd4bc','#ef92ac']);
    const rand=randomSource(18);
    o('#fff3b366',w*.78,h*.62,42,42);o('#ffefba',w*.78,h*.62,36,36);
    for(let j=0;j<2;j++) {
      for(let x=-4;x<w;x+=9) {
        const y=h-rand(34)-18+j*17;
        const color=j?'#8071b5':'#ba92c7';
        b(color,x,y,10,h-y);
        if(rand(5)===1) p(color,x,y,x+5,y-17,x+10,y);
        for(let u=2;u<=7;u+=4)for(let k=y+3;k<h;k+=5) if(rand(3)) b('#ffd1bc',x+u,k,2,2);
      }
    }
  });
  // Positions are fractions of the field. Resize never teleports a bullet
  // relative to the pilot, and collisions use the actual sprite radii.
  const pilot={x:.5,y:.81};
  const maxHP=65;
  const boss={x:.5,y:-.2,hp:maxHP};
  const lasers=[], drops=[], clouds=[], hazards=[], sparks=[];
  const route=[.5,.26,.71,.38,.57,.19,.82,.51,.33,.66,.46,.24,.72];
  const length=40, start=performance.now()/1000;
  const fireInterval=.158-clamp(options.stats?.sports||0,0,100)*.00019;
  let t=0, nextLaser=.12, nextCloud=.2, nextMeteor=2.3, nextVolley=24.6, volley=0;
  let width=260, height=260, score=0, bellsCollected=0, charge=0, power=1;
  let hearts=5, shield=1, flash=-1, bossHit=-1, defeated=0, wave=0, stage=-1;
  const distance=(a,b)=>Math.hypot((a.x-b.x)*width,(a.y-b.y)*height);
  function burst(obj,color) {
    for(let i=0;i<12;i++) {
      const a=i*Math.PI/6, v=25+Math.random()*40;
      sparks.push({x:obj.x,y:obj.y,dx:Math.cos(a)*v,dy:Math.sin(a)*v,life:.46,color});
    }
  }
  function hurtBoss(amount) {
    if(t<23 || defeated) return;
    boss.hp=Math.max(0,boss.hp-amount);
    bossHit=t;
    if (!boss.hp) {
      defeated=t;
      score+=1800;
      hazards.length=0;
      burst(boss,gold);burst(boss,'#fff');burst(boss,'#f54865');
      sfx('special');
      announce('花冠巨舰击破！',true);
    }
  }
  function breakCloud(obj) {
    obj.dead=true;
    burst(obj,paper);
    score+=50;
    drops.push({x:obj.x,y:obj.y,at:t});
    sfx('click');
  }
  game.action=key=>{
    if(key!==' ' || charge<3 || defeated) return;
    charge=0;flash=t;
    shield=t+1.3;
    for (const rock of hazards) burst(rock,gold);
    score+=hazards.length*50;
    hazards.length=0;
    for(const cloud of clouds) breakCloud(cloud);
    clouds.length=0;
    hurtBoss(12);
    sfx('special');
  };
  game.touch=(x,y,tap,e)=>{
    if (!tap && !(e.buttons&1)) return;
    pilot.x=clamp(x,.055,.945);
    pilot.y=clamp(y-(e.pointerType==='touch' ? .09 : 0),.12,.93);
  };
  game.end=()=>{
    const rank=defeated?1:score>=1250?2:3;
    game.finish({rank,score,bellsCollected},defeated?'天空放晴了！':hearts?'航程结束':'紧急返航',`金铃 ×${bellsCollected}　击破巨舰 ${defeated?'成功':'未完成'}`);
  };
  function advance(dt) {
    if (defeated) return;
    const [dx,dy]=direction(down);
    pilot.x=clamp(pilot.x+dx*dt*.85,.055,.945);
    pilot.y=clamp(pilot.y+dy*dt*.85,.12,.93);
    if (t>=nextLaser) {
      for (let j=1-power;j<power;j+=2) lasers.push({x:pilot.x+j*.031,y:pilot.y-.037,dx:j*.045});
      nextLaser=t+fireInterval;
      sfx('laser');
    }
    if(t<25 && t>=nextCloud) {
      const x=route[wave++%route.length];
      clouds.push({x,base:x,y:-.06,at:t});
      nextCloud=t+(t<10?1.68:1.34);
    }
    if (t<22 && t>=nextMeteor) {
      hazards.push({x:.1+Math.random()*.8,y:-.05,dx:Math.random()*.18-.09,dy:.28+t*.006});
      nextMeteor=t+(t<10?1.15:.71);
    }
    if(t>=23) {
      boss.x=.5+.31*Math.sin((t-23)*1.45);
      boss.y=Math.min(.21,(t-23)*.33-.14)+.021*Math.sin(t*3);
      if(t>=nextVolley) {
        // Aimed at the position at launch. The red seeds never home in flight.
        const y=boss.y+.072, dy=.33+.04*(volley%3);
        const aim=clamp((pilot.x-boss.x)*dy/Math.max(.22,pilot.y-y),-.55,.55);
        for(let j=-1;j<=1;j++) hazards.push({
          x:boss.x+j*.042,y,dx:j===0 ? aim : j*.19+(volley%2 ? .05 : -.05),dy,seed:true
        });
        volley++;
        nextVolley=t+(boss.hp<maxHP*.4 ? .94 : 1.3);
      }
    }
    for(const c of clouds) {
      c.x=c.base+Math.sin((t-c.at)*3)*.061;
      c.y=(t-c.at)*.23-.06;
    }
    for (const obj of [...lasers,...hazards]) {
      obj.y+=dt*(obj.dy??-1.31);
      obj.x+=dt*obj.dx;
      if (obj.dy && !obj.seed && (obj.x<.03 || obj.x>.97)) obj.dx*=-1;
    }
    for(const beam of lasers) {
      const cloud=clouds.find(c=>!c.dead && distance(c,beam)<19);
      const rock=hazards.find(r=>!r.dead && !r.seed && distance(r,beam)<13);
      if (cloud) breakCloud(cloud);
      else if (rock) { rock.dead=true;score+=65;burst(rock,'#ff91c9'); }
      else if (t>=23 && !defeated && Math.abs(beam.x-boss.x)*width<22 && Math.abs(beam.y-boss.y)*height<17) {
        hurtBoss(1);
        score+=15;
      } else continue;
      beam.dead=true;
    }
    for (const d of drops) {
      const near=distance(pilot,d)<33;
      if(near) {
        d.x+=(pilot.x-d.x)*Math.min(1,dt*7);
        d.y+=(pilot.y-d.y)*Math.min(1,dt*7);
      } else d.y+=dt*.31;
      if(distance(d,pilot)<21) {
        d.dead=true;
        bellsCollected++;
        power=Math.min(3,power+1);
        charge=Math.min(3,charge+1);
        score+=200;burst(pilot,gold);
        sfx('bell_pickup');
        pop(field,power===2?'双星！':'+200',clamp(d.x*100,14,86),d.y*100);
        animate(cheer,[{scale:1},{scale:1.25},{scale:1}],280);
      }
    }
    for (const rock of hazards) {
      if(rock.dead || t<shield || distance(pilot,rock)>(rock.seed?11:14)) continue;
      rock.dead=true;
      shield=t+1.65;
      hearts--;power=Math.max(1,power-1);
      shake(field);sfx('hit');burst(pilot,'#ff5678');
    }
    for(const list of [clouds,drops,hazards,lasers]) {
      for(let i=list.length-1;i>=0;i--) {
        if(list[i].dead || list[i].y>1.1 || list[i].y<-.14) list.splice(i,1);
      }
    }
  }
  game.loop((ctx,w,h,now)=>{
    width=w;height=h;
    const elapsed=Math.max(0,now/1000-start), dt=clamp(elapsed-t,0,.08);
    t=elapsed;
    // Short substeps prevent fast beams from passing through small targets.
    for(let left=dt;left>0;left-=.016) advance(Math.min(.016,left));
    const section = t>=23 ? 3 : t>=21 ? 2 : t>=10 ? 1 : 0;
    if (section!==stage) {
      stage=section;
      announce(stage===2?'!　花冠巨舰接近':'');
      if(stage===2) sfx('teacher_alert');
      message(['拖动或用方向键 / WASD，击破铃云接金铃。','击碎樱花陨石，接铃强化星束！','留好能量，准备迎战！','瞄准巨舰，躲开红色弹幕！'][stage],stage===3?'BOSS':'AUTO');
    }
    hud(score,`${'♥'.repeat(hearts)}　金铃 ×${bellsCollected}`,length-t);
    buttons[0].classList.toggle('ready',charge===3);
    setText(buttons[0].querySelector('small'),charge===3?'已充满 · 清屏！':`${'◆'.repeat(charge)}${'◇'.repeat(3-charge)}　火力 Lv.${power}`);
    terrain(ctx,w,h);
    const pen=pixels(ctx), {box:b,oval:o,line:l}=pen;
    for(let i=0;i<16;i++){
      const x=(i*71)%w, y=(i*53+t*(i%2?26:17))%(h+50)-25;
      if (i%3===0) cotton(pen,x,y,12,'#e3d7f9','#fff4e9');
      else glint(pen,x,y,2);
    }
    for (const beam of lasers) {
      const x=beam.x*w,y=beam.y*h;
      b('#7464e9',x-2,y,5,12);b('#7cf5ff',x-1,y,3,11);b('#fff',x,y,1,8);
      glint(pen,x,y,3,gold);
    }
    for(const c of clouds) {
      const x=c.x*w,y=c.y*h;
      cotton(pen,x,y,10,'#8367ae','#8367ae');
      cotton(pen,x,y,9,'#fac6de',paper);
      chime(pen,x,y-3);
    }
    for(const d of drops) {
      const x=d.x*w,y=d.y*h;
      o('#fff8b675',x,y,14,14);chime(pen,x,y);glint(pen,x+10,y-6,Math.round(2+Math.sin(t*17)));
    }
    if(t>=23 && !defeated) {
      const x=Math.round(boss.x*w),y=Math.round(boss.y*h);
      ctx.drawImage(flagship,x-39,y-26,78,52);
      if(t-bossHit<.083) glint(pen,x,y,14);
      b(ink,w*.18,4,w*.64,7);b('#ff5875',w*.18+2,6,(w*.64-4)*boss.hp/maxHP,3);
    }
    for(const rock of hazards) {
      const x=rock.x*w,y=rock.y*h;
      if(rock.seed) {
        o(ink,x,y,6,6);o('#e23251',x,y,5,5);o('#ffcb78',x-1,y-1,3,3);b('#fff',x-2,y-2,2,2);
      } else {
        l('#ffc3da',x-3,y,x-rock.dx*70,y-22,4);
        blossom(pen,x,y,6,'#94325c',ink);blossom(pen,x,y,5,'#ff5f95',gold);
      }
    }
    const x=Math.round(pilot.x*w),y=Math.round(pilot.y*h);
    if(t<shield) o('#cffeff77',x,y,19,19);
    for(const offset of [-8,8]) {
      o('#ff9a4a',x+offset,y+9,3,5+Math.round(Math.sin(t*45)*2));
      o('#fff6a8',x+offset,y+8,1,5);
    }
    ctx.drawImage(plane,x-17,y-12,34,24);
    if(t-flash<.34) {
      b('#fff5cf77',0,0,w,h);
      for(let i=0;i<10;i++)star(ctx,x+Math.cos(i*.628)*(t-flash)*w*2,y+Math.sin(i*.628)*(t-flash)*h*2,18);
    }
    for(let i=sparks.length-1;i>=0;i--) {
      const s=sparks[i];s.life-=dt;s.x+=s.dx*dt/w;s.y+=s.dy*dt/h;
      if(s.life<=0) sparks.splice(i,1);
      else glint(pen,s.x*w,s.y*h,Math.ceil(s.life*5),s.color);
    }
    if(t>=length || hearts<=0 || defeated && t-defeated>1) game.end();
  });
  return game.close;
}

// ---- Cultural festival • four lanes, sixteen measures ---------------------

const laneColors=['#ff82a1','#56e2ef','#c399ff','#ffcf58'];
function auditorium({box:b,oval:o,line:l,poly:p},ctx,w,h) {
  sky(ctx,w,h,['#302459','#532d87','#dd6595','#38194d']);
  const edge=Math.round(w*.78), floor=Math.round(h*.87);
  for(let x=0;x<w;x+=10) {
    b('#a92c66',x,0,6,h*.24);
    b('#fd6b87',x,0,2,h*.24);
    o('#ffcb71',x,h*.24,5,4);
    o('#b53b73',x,h*.24-3,5,4);
  }
  for (let i=0;i<4;i++) {
    const x=edge*(i+.5)/4;
    b('#27204f',i*edge/4,0,Math.ceil(edge/4),h);
    b(i%2?'#453575':'#563979',i*edge/4+2,0,Math.ceil(edge/4)-3,h);
    p(laneColors[i]+'28',x-5,8,x+5,8,x+edge/8,h,x-edge/8,h);
    l(laneColors[i],edge*i/4,0,edge*i/4,h);
    for(let j=0;j<4;j++) {
      b(ink,x-12+j*7,3,6,8);b(laneColors[i],x-11+j*7,5,4,5);b(paper,x-11+j*7,6,3,2);
    }
  }
  b(ink,edge,0,4,h);
  for(let y=3;y<h;y+=9) b(y%2?gold:'#ff81ac',edge+1,y,2,4);
  b('#192047',edge+4,floor,w,h-floor);
  for(let x=edge+6;x<w;x+=9) {
    o(ink,x,floor-2,5,6);
    l(laneColors[x%4],x-2,floor,x+1,floor-10,2);
  }
  // The audience sees a row of four wedge monitors below the judge line.
  for(let i=0;i<4;i++){
    const x=(i+.5)*edge/4;
    b(ink,x-15,h*.9,30,h*.1);
    o('#4e5986',x,h*.97,8,8);o(ink,x,h*.97,6,6);o('#7075a6',x,h*.97,3,3);
  }
}

// Eight slots per bar. The opening brass phrase is the count-in. The second
// half answers the melody with offbeats, then resolves on the final A.
const festivalChart = [
  '........', 'd.f.j.k.', 'df.jk.f.', 'j.d..fjk',
  'k.jfd.f.', 'd.j.k.jf', 'jf.dfjk.', 'j...d.f.',
  'k.jfd.dj', 'f.jdk..j', 'dfj.kfj.', 'k.j..dfj',
  'k.jfd.j.', 'djk.f.jd', 'f.jkd..f', 'dfjk..k.'
];

export function launchCulturalRhythm(options) {
  const game=arcade(options,'cultural_rhythm','heart',null,[
    ['d','D','rose'],['f','F','jade'],['j','J','iris'],['k','K','']
  ]);
  const { audio }=options;
  const { $,field,panel,buttons,hud,message,pop,sfx }=game;
  const cheer=portrait(game,options,false);
  const bubble=$('.bubble'), stage=background(auditorium), star=iconStamp('star');
  const bpm=audio?.BGM_CATALOG?.find(item=>item.id==='festival')?.bpm || 128;
  const step=30/bpm, duration=festivalChart.length*8*step;
  const travel=step*6;
  const notes=[];
  [...festivalChart.join('')].forEach((key,i)=>{
    if (key!=='.') notes.push({key,lane:'dfjk'.indexOf(key),at:i*step,star:i%4===0});
  });
  const windowGood=.151+clamp(options.stats?.art||0,0,100)*.00016;
  const flashes=[-1,-1,-1,-1];
  const grade=clamp(Number(options.year)||1,1,3);
  const startButton=document.createElement('button');
  startButton.type='button';
  startButton.className='start rose';
  startButton.textContent='▶ 开演 · Enter';
  field.append(startButton);
  panel.insertAdjacentHTML('beforeend','<div class="sticker"><b>0</b>COMBO</div>');
  const streak=$('.sticker b');
  let score=0,combo=0,maxCombo=0,perfect=0,good=0,extra=0,cursor=0;
  let started=null,lastJudge=-1,lastMiss=-1;
  const time=()=>started===null?0:(audio?.getTrackTime?.() ?? (performance.now()-started)/1000);
  bubble.textContent='一起唱吧！';
  message(`${grade} 年级 · 点击开演或按任一琴键开始。`,bpm+' BPM');
  game.start=()=>{
    if(started!==null) return;
    audio?.unlock?.();
    audio?.stopBGM?.();
    audio?.playBGM?.('festival');
    started=performance.now();
    startButton.remove();
    message('落在亮线上时按下 D / F / J / K。','准备！');
  };
  game.listen(startButton,'click',game.start);
  function judge(mark,lane,t) {
    const miss=mark==='MISS', precise=mark==='PERFECT';
    lastJudge=t;
    if(miss) {
      combo=0;
      if(t-lastMiss>.15) sfx('note_miss');
      lastMiss=t;
      setText(bubble,'跟着鼓点！');
    } else {
      if(precise) perfect++; else good++;
      maxCombo=Math.max(maxCombo,++combo);
      score+=(precise?120:70)+Math.min(30,combo);
      flashes[lane]=t;
      sfx(precise?'note_perfect':'click');
      if(combo===1 || combo%5===0) {
        animate(cheer,[{translate:'0 0'},{translate:'0 -10px'},{translate:'0 0'}],240);
        setText(bubble,combo<5?'好耶！':combo<15?'好厉害！':combo+' 连击！');
      }
    }
    setText(streak,combo);
    setText($('.warn'),mark);
    if (t>=time()-.18) pop(field,mark,39,55,miss?'#ff8696':precise?gold:'#76f5ff');
  }
  function expire(t) {
    while(cursor<notes.length && notes[cursor].at<t-windowGood) {
      const note=notes[cursor++];
      judge('MISS',note.lane,note.at+windowGood);
    }
  }
  game.action=key=>{
    if(started===null) return game.start();
    const t=time();
    expire(t);
    if(t<notes[0].at-windowGood || cursor>=notes.length) return;
    const note=notes[cursor], delta=Math.abs(t-note.at);
    if (note.key===key && delta<=windowGood) {
      cursor++;
      judge(delta<=.075?'PERFECT':'GOOD',note.lane,t);
    } else {
      extra++;
      score=Math.max(0,score-25);
      judge('MISS','dfjk'.indexOf(key),t);
    }
  };
  game.end=()=>{
    const accuracy=Math.round(1000*(perfect+.7*good)/(notes.length+extra))/10;
    const rank=accuracy>=85?1:accuracy>=52?2:3;
    game.finish({rank,score,maxCombo,accuracy},perfect===notes.length && !extra?'全曲完美！':'演出结束！',
      `PERFECT ${perfect}　GOOD ${good}　MISS ${notes.length-perfect-good+extra}`+
      `　最高连击 ${maxCombo}　准确率 ${accuracy}%`);
  };
  game.loop((ctx,w,h)=>{
    const t=time(), beat=t/(step*2);
    if(started!==null) expire(t);
    if (t-lastJudge>.45 && started!==null) {
      setText($('.warn'),beat<4?`倒数 ${Math.ceil(4-beat)}`:'×'+combo);
    }
    hud(score,`PERFECT ${perfect}　最高 ×${maxCombo}`,duration-t);
    stage(ctx,w,h);
    const pen=pixels(ctx),{box:b,line:l,oval:o}=pen;
    const edge=Math.round(w*.78), hit=Math.floor(h*.82), laneWidth=edge/4;
    const pulse=(Math.cos(beat*2*Math.PI)+1)/2;
    for(let i=0;i<14;i++) {
      const x=edge+8+i*17%(w-edge-10), y=(h+i*47-t*21%h)%h;
      glint(pen,x,y,i%3===0?2:1,i%2?gold:paper);
    }
    for(let i=0;i<4;i++){
      const x=(i+.5)*laneWidth, color=laneColors[i];
      const lit=t-flashes[i]<.16 || buttons[i].classList.contains('pressed');
      if(lit) b(color+'85',i*laneWidth+2,0,laneWidth-3,hit);
      b(ink,x-laneWidth*.46,hit-9,laneWidth*.92,19);
      b(lit?paper:color,x-laneWidth*.43,hit-7,laneWidth*.86,15);
      b('#482756',x-laneWidth*.4,hit-5,laneWidth*.8,11);
      if(lit) for(let k=0;k<5;k++) glint(pen,x-16+k*8,hit-12-Math.sin(k*.8)*15,2);
      for(let k=0;k<4;k++) {
        const u=x-12+k*7;
        const height=2+Math.round(pulse*4+4*(1+Math.sin(t*11+k+i)));
        b(color,u,h-height,4,height);b('#fff',u,h-height,4,1);
      }
    }
    // Draw the quarter-note grid and notes using the same time origin.
    const yAt=at=>hit+(t-at)*hit/travel;
    for(let i=Math.floor(beat);i<=beat+3;i++) b('#f9ecff59',0,yAt(i*step*2),edge,1);
    b('#fffce1',0,hit,edge,2);
    for(let k=cursor;k<notes.length;k++) {
      const note=notes[k], y=yAt(note.at);
      if(y< -14) break;
      const x=(note.lane+.5)*laneWidth, color=laneColors[note.lane];
      const half=Math.min(24,Math.round(laneWidth*.37));
      b(ink,x-half,y-6,half*2,14);b(color,x-half+2,y-4,half*2-4,9);
      b(paper,x-half+2,y-4,half*2-4,2);
      if(note.star) star(ctx,x,y,22);
      else {
        blossom(pen,x,y,6,'#80286d',ink);
        blossom(pen,x,y,5,'#ffbfdc',gold);
        glint(pen,x-3,y-3,2);
      }
    }
    for(let i=0;i<8;i++) {
      const x=(i+.5)*edge/8;
      l(laneColors[i%4],x,h-7,x+Math.sin(beat*3.14+i)*6,h-15,2);
      o(ink,x,h,6,6);
    }
    if (started!==null && t>=duration) game.end();
  });
  return game.close;
}

// ---- Ennichi • kingyo-sukui ----------------------------------------------

function tub({box:b,line:l,oval:o,poly:p},ctx,w,h) {
  const rand=randomSource(77);
  sky(ctx,w,h,['#154e84','#217fa3','#37b9bd','#126590']);
  for(let i=0;i<110;i++) {
    const x=rand(w),y=rand(h);
    o(i%2?'#85fad31c':'#10246814',x,y,rand(27)+4,rand(8)+2);
    b('#bcffea36',x+5,y,rand(18)+2,1);
  }
  // Staves, knots, brass corner plates and two dark bands under the lip.
  for (let j=0;j<2;j++) {
    const x=j?w-14:0, y=j?h-14:0;
    b('#3e2a46',x,0,14,h);b('#3e2a46',0,y,w,14);
    for(let i=0;i<h;i+=39) {
      b('#bc6441',x+2,i,10,37);b('#fcb764',x+3,i,7,35);
      l('#cf794f',x+5,i+4,x+7,i+26);b('#ffe190',x+4,i,1,25);
    }
    for(let i=0;i<w;i+=45) {
      b('#ad573d',i,y+1,44,12);b('#f5a85e',i,y+2,44,8);
      b('#ffdc87',i,y+2,44,2);b('#c78a54',i+rand(11),y+7,21,1);
      o('#dc7a43',i+30,y+6,4,1);
    }
    for(const u of [5,w-26]) {
      b(ink,u,y+1,21,12);b('#b18b61',u+1,y+2,19,9);b('#ffe289',u+1,y+2,19,3);
      for(const off of [5,15]) {o('#865041',u+off,y+7,2,2);b(gold,u+off-1,y+6,2,1)}
    }
  }
  b('#112f6488',14,14,w-28,6);b('#0b4668aa',14,15,4,h-30);
  b('#dcffcd99',14,h-16,w-28,2);
  for (const side of [0,1]) {
    const x=side?w-22:22,y=side?h-19:20;
    for(let i=0;i<6;i++) {
      const sign=side?-1:1, u=x+sign*rand(31),v=y+sign*rand(19);
      o('#095971',u,v,10,6);o('#46b58c',u,v-2,10,6);
      p('#8ddb91',u-10,v-2,u,v-3,u+3,v-8,u+8,v-5,u+3,v-1);
    }
    const petal = {oval:o};
    blossom(petal,x,y,5,'#f894ad',gold);
    blossom(petal,x,y-2,3,'#ffdde1',gold);
  }
}

const fishPalette = [
  ['#8d2748','#f94345','#ff9476','#ffd09e'],
  ['#502944','#fff2ca','#ff693f','#faf6e7'],
  ['#99522b','#ffbd23','#ffea67','#fffebb']
];
function goldfish(kind,frame) {
  return bitmap(43,30,({box:b,oval:o,line:l,poly:p})=>{
    const [edge,body,fin,light]=fishPalette[kind];
    const tail=Math.round(Math.sin(frame*Math.PI/4)*4);
    const end=kind===1?0:4;
    p(edge,19,16,end,4+tail,end+4,15+tail,end,26+tail,20,18);
    p(fin,18,16,end+2,7+tail,end+6,15+tail,end+2,23+tail,19,17);
    l(light,14,15,end+3,9+tail);l(light,14,18,end+3,21+tail);
    for(const d of [1,-1]) {
      p(edge,24,15,15,15+d*13,23,15+d*10,29,15+d*6);
      p(fin,24,15,17,15+d*11,24,15+d*8,28,15+d*6);
    }
    o(edge,26,15,13,8);o(body,26,15,12,7);
    o(fin,30,14,8,6);o(body,29,14,7,5);
    p(fin,15,15,22,10,30,14,21,13);
    if(kind===1) {
      o('#f34e32',30,13,4,4);o('#fa762a',21,19,4,3);
      o(ink,25,11,3,2);o(ink,31,19,3,2);b(ink,17,14,3,2);
    } else {
      for(let j=0;j<3;j++) l(fin,21+j*3,14,19+j*3,17);
    }
    l(light,21,10,28,10,2);
    b(light,27,12,4,2);b(light,16,14,3,1);
    for (const y of [10,20]) {
      o(edge,34,y,3,3);o(light,34,y,2,2);o(ink,35,y,1,2);b('#fff',34,y-1,1,1);
    }
    b(edge,38,14,3,3);b(light,38,14,2,1);
  });
}

export function launchGoldfishScoop(options) {
  const game=arcade(options,'goldfish_scoop','heart','theme_yukari',[
    [' ','捞金鱼','rose','star','对准鱼身 · 轻轻提网']
  ]);
  const {field,down,message,hud,announce,pop,sfx,$}=game;
  game.moves=movementKeys;
  const cheer=portrait(game,options,true);
  const tank=background(tub);
  const sprites=fishPalette.map((_,kind)=>Array.from({length:8},(_,i)=>goldfish(kind,i)));
  const start=performance.now()/1000, length=35;
  const net={x:.5,y:.5,r:19+clamp(options.stats?.art||0,0,100)*.026};
  const fish=[],ripples=[];
  let t=0,width=260,height=260,points=0,fishCaught=0,goldenKoi=0,wet=100;
  let lastScoop=-1,tornAt=null,pointer=null,submerged=0,nextKoi=4,koiAlertUntil=0;
  const label=$('.scoreline .clip');
  label.insertAdjacentHTML('afterend','<div class="bar"><i></i></div>');
  const bar=$('.bar'),fill=bar.querySelector('i');
  message('拖动松手或点鱼，方向键移动、空格捞。','慢游时省纸');
  function addFish(kind,delay=0) {
    const angle=Math.random()*Math.PI*2;
    fish.push({kind,x:.16+Math.random()*.68,y:.19+Math.random()*.62,angle,heading:angle,
      phase:Math.random()*6,visible:t+delay,turn:t+.4+Math.random()*2,fast:0});
  }
  for (let i=0;i<9;i++) addFish(i%3===0?1:0);
  function move(x,y) {
    net.x=clamp(x,24/width,1-24/width);
    net.y=clamp(y,24/height,1-24/height);
  }
  function wear(cost) {
    wet=Math.max(0,wet-cost);
    if (!wet) {
      tornAt=t;
      sfx('poi_tear');
      announce('纸网破了！');
    }
  }
  function scoop() {
    if (tornAt!==null || t-lastScoop<.52) return;
    lastScoop=t;
    ripples.push({x:net.x,y:net.y,at:t});
    sfx('splash');
    let closest=null, distance=net.r;
    for (const f of fish) {
      if(t<f.visible) continue;
      const d=Math.hypot((net.x-f.x)*width,(net.y-f.y)*height);
      if(d<=distance) {closest=f;distance=d}
      else if(d<60) {f.heading=Math.atan2((f.y-net.y)*height,(f.x-net.x)*width);f.fast=t+.61}
    }
    let cost=19;
    if (closest) {
      const f=closest,k=f.kind;
      fishCaught++;
      if (k===2) goldenKoi++;
      cost=[6,8,10][k]+(t<f.fast?5:0);
      const gain=[100,180,450][k]+(distance<net.r*.48?40:0);
      points+=gain;
      pop(field,(['红金鱼','三色尾','金锦鲤'][k])+' +'+gain,clamp(f.x*100,22,78),Math.max(32,f.y*100),k===2?gold:paper);
      sfx(k===2?'koi_catch':'bell_pickup');
      animate(cheer,[{scale:1},{scale:1.32},{scale:1}],230);
      fish.splice(fish.indexOf(f),1);
      if(k!==2) addFish(k,1.1);
    } else {
      pop(field,'漏网 −19%',clamp(net.x*100,18,82),Math.max(28,net.y*100),'#ffb4aa');
      shake(bar);
    }
    wear(cost);
  }
  game.action=key=>{if(key===' ') scoop()};
  game.touch=(x,y,tap,e)=>{
    if(tornAt!==null) return;
    if (tap) {
      pointer=e.pointerId;
      submerged=t;
    }
    if (e.pointerType==='mouse' || pointer===e.pointerId) move(x,y);
  };
  game.cancel=()=>{pointer=null};
  game.listen($('.world'),'pointerup',e=>{
    if(pointer!==e.pointerId) return;
    pointer=null;
    scoop();
  });
  for(const event of ['pointercancel','lostpointercapture']) game.listen($('.world'),event,game.cancel);
  game.end=()=>{
    const rank=points>=1650?1:points>=750?2:3;
    game.finish({rank,score:points,fishCaught,goldenKoi},rank===1?'金鱼名人！':'夏夜的战利品',`捞到 ${fishCaught} 尾　金色锦鲤 ${goldenKoi} 尾`);
  };
  function swim(f,dt) {
    if(t>=f.turn){
      f.heading=f.angle+(Math.random()-.5)*3.8;
      f.turn=t+1+Math.random()*1.6;
      f.fast=t+.26+f.kind*.09;
    }
    const angle=f.heading-f.angle;
    f.angle+=Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(1,dt*6);
    const speed=(t<f.fast?85:19)+f.kind*6;
    f.x+=Math.cos(f.angle)*speed*dt/width;
    f.y+=Math.sin(f.angle)*speed*dt/height;
    if(f.x*width<32 || f.x*width>width-32) {
      f.angle=f.heading=Math.PI-f.angle;
      f.x=clamp(f.x,32/width,1-32/width);
    }
    if(f.y*height<32 || f.y*height>height-32) {
      f.angle=f.heading=-f.angle;
      f.y=clamp(f.y,32/height,1-32/height);
    }
    f.phase+=dt*speed*.49;
  }
  game.loop((ctx,w,h,now)=>{
    width=w;height=h;
    const elapsed=Math.max(0,now/1000-start),dt=clamp(elapsed-t,0,.08);
    t=elapsed;
    if(t>=nextKoi && tornAt===null) {
      addFish(2);
      nextKoi=t+10.5;
      koiAlertUntil=t+1.25;
      sfx('sakura_chime');
    }
    if(tornAt===null) {
      const [dx,dy]=direction(down);
      move(net.x+dx*dt*171/w,net.y+dy*dt*171/h);
      if(pointer!==null && t-submerged>.45) wear(dt*6);
      if(wet) announce(t<koiAlertUntil?'★　金色锦鲤出现！':wet<20?'纸网快破了！':'',wet>=20);
    }
    hud(points,`${fishCaught} 尾　金鲤 ${goldenKoi}`,length-t);
    setText(label,`纸网 ${Math.ceil(wet)}%`);
    fill.style.width=wet+'%';
    bar.classList.toggle('low',wet<25);
    tank(ctx,w,h);
    const pen=pixels(ctx),{box:b,oval:o,line:l,poly:p}=pen;
    for(let i=0;i<36;i++){
      const x=18+(i*79)%(w-36)+Math.sin(t*1.4+i)*3,y=19+(i*53)%(h-39);
      if(i%6===1) {
        const a=Math.round(4+Math.sin(t*2+i)*3);
        o('#ffd37733',x,y,a,4);b('#ffdc9b9e',x-a,y,2*a,1);
      }else l('#aefff99a',x-3,y,x+Math.sin(t*3+i)*5+3,y);
    }
    for(let i=fish.length-1;i>=0;i--) {
      const f=fish[i];
      if(t<f.visible) continue;
      if(f.kind===2 && t-f.visible>6.8) {fish.splice(i,1);continue}
      swim(f,dt);
      const x=Math.round(f.x*w),y=Math.round(f.y*h);
      if(f.kind===2) {
        o('#ffeb7855',x,y,23,15);
        for(let j=0;j<5;j++) glint(pen,x+Math.sin(t*3+j*5)*19,y+Math.cos(t*3+j*5)*18,j%3+1,gold);
      }
      o('#132b5d5c',x+3,y+5,13,7);
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(f.angle);
      if(f.kind===2) ctx.scale(1.16,1.16);
      ctx.drawImage(sprites[f.kind][Math.floor(f.phase)%8],-26,-15);
      if(t<f.fast) {
        b('#b9fbff',-26,-7,6,1);b('#b9fbff',-23,5,7,1);b(paper,-21,1,3,1);
      }
      ctx.restore();
    }
    for(let i=ripples.length-1;i>=0;i--){
      const r=ripples[i],age=t-r.at;
      if(age>.55){ripples.splice(i,1);continue}
      for(let k=0;k<42;k++){
        const a=k*Math.PI/21,radius=15+age*60;
        b(age<.32?'#d8ffed':'#b4e9f599',r.x*w+Math.sin(a)*radius,r.y*h+Math.cos(a)*radius*.85,3,1);
      }
    }
    const lift=Math.max(0,1-(t-lastScoop)*2);
    const x=Math.round(net.x*w), y=Math.round(net.y*h-lift*8),r=Math.round(net.r);
    l(ink,x+9,y+10,x+42,y+59,7);
    l('#fa5655',x+11,y+11,x+44,y+59,4);
    l('#ffba86',x+11,y+12,x+44,y+59);
    // Thin translucent paper lets the player see the fish under the hoop.
    ctx.save();
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.strokeStyle=ink;ctx.lineWidth=5;ctx.stroke();
    ctx.strokeStyle=wet<25?'#e23142':'#ff8e61';ctx.lineWidth=3;ctx.stroke();
    ctx.fillStyle=pointer!==null?'#fff8e54d':'#fff8e579';ctx.fill();
    ctx.restore();
    l('#fcffed',x-15,y-12,x-10,y-16,2);
    if (wet<45) l('#a46561',x-16,y+8,x-9,y+5);
    if (wet<25) l('#a46561',x-9,y+5,x-5,y+10);
    if(!wet) p('#176b91',x-17,y+8,x-4,y+1,x-9,y-8,x+5,y-2,x+17,y-11,x+3,y+11);
    else glint(pen,x,y,3,'#77383a');
    if (t>=length || tornAt!==null && t-tornAt>.82) game.end();
  });
  return game.close;
}
