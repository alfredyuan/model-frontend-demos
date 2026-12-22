/** 全部音效由 WebAudio 现场合成，不加载音频文件；首次触摸后才会创建。 */
let ctx, master;
function ac() {
  if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A(); master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination); }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(f0, f1, t0, dur, vol, type = 'sine') {
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol, f0, f1) {
  const n = ctx.sampleRate * dur | 0, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 1.6;
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime;
  s.buffer = b; f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.value = vol;
  s.connect(f).connect(g).connect(master); s.start();
}
export const unlock = () => { ac(); };
const play = (fn) => () => { if (ctx && ctx.state !== 'closed') fn(); };
export const bell = play(() => { for (const t of [0, 0.16]) { tone(2093, 2085, t, 0.9, 0.30); tone(4405, 4390, t, 0.45, 0.13); tone(6700, 6690, t, 0.18, 0.06); } });
export const splash = play(() => noise(0.55, 0.55, 1800, 500));
export const flap = play(() => noise(0.24, 0.6, 260, 700));
export const land = play(() => { tone(130, 55, 0, 0.18, 0.5); noise(0.12, 0.25, 500, 200); });
export const gulp = play(() => { tone(190, 420, 0, 0.10, 0.4); tone(330, 120, 0.85, 0.20, 0.45); });
