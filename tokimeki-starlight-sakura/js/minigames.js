// 《星樱回忆 · 三年之约》 — the two arcade interludes.
// Everything, including the artwork, lives inside the host's overlay.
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
  const listen = (node, type, fn, capture = false) =>
    node.addEventListener(type, fn, { signal: controller.signal, capture });
  function close() {
    if (closed) return;
    closed = true;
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
    next.onclick = () => {
      if (!active()) return;
      close();
      onComplete?.(payload);
    };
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
    btn.onclick = fn;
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
