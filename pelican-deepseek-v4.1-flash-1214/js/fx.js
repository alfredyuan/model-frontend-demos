// Special effects: particle pools (dust, splash, sparkles), the flying fish
// tossed to the pelican, and a fully procedural Web Audio soundscape.
import * as THREE from 'three';
import { clamp, lerp, smoothstep, makeRandom, mergeParts, X_AXIS, TAU } from './utils.js';

// ---------------------------------------------------------------------------
// GPU point-sprite particle pool
// ---------------------------------------------------------------------------
const SOFT_VERT = /* glsl */ `
  attribute float aSize;
  attribute vec4 aColor;
  uniform float uPixelScale;
  varying vec4 vColor;
  void main() {
    vColor = aColor;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp(aSize * uPixelScale / max(0.2, -mv.z), 1.0, 190.0);
    gl_Position = projectionMatrix * mv;
  }
`;
const SOFT_FRAG = /* glsl */ `
  varying vec4 vColor;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = 1.0 - smoothstep(0.08, 0.5, d);
    a *= a;
    if (a < 0.004) discard;
    gl_FragColor = vec4(vColor.rgb, vColor.a * a);
    #include <colorspace_fragment>
  }
`;
const STAR_FRAG = /* glsl */ `
  varying vec4 vColor;
  void main() {
    vec2 p = (gl_PointCoord - 0.5) * 2.0;
    float d = length(p);
    float soft = pow(max(0.0, 1.0 - d), 2.6);
    float star = pow(max(0.0, 1.0 - abs(p.x) * 5.0), 2.0) * pow(max(0.0, 1.0 - abs(p.y) * 1.15), 1.2);
    star += pow(max(0.0, 1.0 - abs(p.y) * 5.0), 2.0) * pow(max(0.0, 1.0 - abs(p.x) * 1.15), 1.2);
    float a = clamp(soft * 0.85 + star * 0.95, 0.0, 1.0) * vColor.a;
    if (a < 0.004) discard;
    gl_FragColor = vec4(vColor.rgb * (0.9 + star * 0.8), a);
    #include <colorspace_fragment>
  }
`;

class ParticlePool {
  constructor(scene, { capacity = 240, additive = false, star = false } = {}) {
    this.capacity = capacity;
    this.particles = [];
    this.positions = new Float32Array(capacity * 3);
    this.colors = new Float32Array(capacity * 4);
    this.sizes = new Float32Array(capacity);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(this.colors, 4));
    geo.setAttribute('aSize', new THREE.BufferAttribute(this.sizes, 1));
    geo.setDrawRange(0, 0);
    this.material = new THREE.ShaderMaterial({
      uniforms: { uPixelScale: { value: 1200 } },
      vertexShader: SOFT_VERT,
      fragmentShader: star ? STAR_FRAG : SOFT_FRAG,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      fog: false,
      toneMapped: false,
    });
    this.points = new THREE.Points(geo, this.material);
    this.points.frustumCulled = false;
    this.points.renderOrder = additive ? 6 : 5;
    scene.add(this.points);
    this.geometry = geo;
  }

  spawn(p) {
    if (this.particles.length >= this.capacity) this.particles.shift();
    this.particles.push(p);
  }

  setPixelScale(v) {
    this.material.uniforms.uPixelScale.value = v;
  }

  update(dt) {
    const list = this.particles;
    let write = 0;
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      p.age += dt;
      if (p.age >= p.life) continue;
      const t = p.age / p.life;
      const dragF = Math.exp(-p.drag * dt);
      p.vx *= dragF;
      p.vz *= dragF;
      p.vy += p.gravity * dt;
      if (p.wind) p.vx += p.wind * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      if (p.floor !== undefined && p.y < p.floor) {
        p.y = p.floor;
        p.vy *= -0.25;
        p.vx *= 0.7;
        p.vz *= 0.7;
      }
      const sizeEase = 1 - Math.pow(1 - t, 2);
      const alpha = p.alpha * Math.pow(1 - t, p.fadePower ?? 1.25) * (p.fadeIn ? smoothstep(0, 0.12, t) : 1);
      this.positions[write * 3] = p.x;
      this.positions[write * 3 + 1] = p.y;
      this.positions[write * 3 + 2] = p.z;
      this.colors[write * 4] = p.r;
      this.colors[write * 4 + 1] = p.g;
      this.colors[write * 4 + 2] = p.b;
      this.colors[write * 4 + 3] = alpha;
      this.sizes[write] = lerp(p.s0, p.s1, sizeEase) * (p.sizeCurve ? Math.sin(Math.min(1, t * 1.4) * Math.PI * 0.5) : 1);
      list[write] = p;
      write++;
    }
    list.length = write;
    this.geometry.setDrawRange(0, write);
    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.aColor.needsUpdate = true;
    this.geometry.attributes.aSize.needsUpdate = true;
  }
}

// ---------------------------------------------------------------------------
// Flying fish
// ---------------------------------------------------------------------------
function buildFlyingFishGeometry() {
  const body = mergeParts(
    [
      { geo: new THREE.SphereGeometry(1, 16, 12), scale: [0.135, 0.047, 0.03], color: '#b3cbdd' },
      { geo: new THREE.SphereGeometry(1, 12, 8), scale: [0.105, 0.028, 0.026], position: [-0.012, -0.018, 0], color: '#f4faff' },
      { geo: new THREE.SphereGeometry(1, 12, 8), scale: [0.095, 0.016, 0.022], position: [-0.004, 0.033, 0], color: '#587a9b' },
      {
        geo: new THREE.ConeGeometry(0.042, 0.085, 3),
        rotation: [0, 0, Math.PI / 2],
        scale: [1, 1, 0.25],
        position: [-0.02, 0.057, 0],
        color: '#6c90b4',
      },
      {
        geo: new THREE.ConeGeometry(0.032, 0.065, 3),
        rotation: [0, 0, Math.PI / 2],
        scale: [1, 1, 0.25],
        position: [-0.02, -0.052, 0],
        color: '#82a2c0',
      },
      {
        geo: new THREE.BoxGeometry(0.075, 0.012, 0.036),
        position: [0.045, 0.0, 0.03],
        rotation: [0.5, 0.2, 0.1],
        color: '#6b8caf',
      },
      {
        geo: new THREE.BoxGeometry(0.075, 0.012, 0.036),
        position: [0.045, 0.0, -0.03],
        rotation: [-0.5, -0.2, 0.1],
        color: '#6b8caf',
      },
    ],
    { vertexColors: true }
  );
  const tail = mergeParts(
    [
      {
        geo: new THREE.ConeGeometry(0.062, 0.125, 4),
        rotation: [0, 0, Math.PI / 2],
        scale: [1, 1, 0.22],
        position: [-0.065, 0.0, 0],
        color: '#587b9e',
      },
    ],
    { vertexColors: true }
  );
  return { body, tail };
}

// ---------------------------------------------------------------------------
// Web Audio procedural soundscape
// ---------------------------------------------------------------------------
export class AudioEngine {
  constructor() {
    this.enabled = true;
    this.ctx = null;
    this.master = null;
    this.noiseBuffer = null;
    this.ambientStarted = false;
  }

  get supported() {
    return typeof window !== 'undefined' && !!(window.AudioContext || window.webkitAudioContext);
  }

  unlock() {
    if (!this.enabled || !this.supported) return;
    if (!this.ctx) this._init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  _init() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    try {
      this.ctx = new Ctx();
    } catch (err) {
      this.ctx = null;
      return;
    }
    this.master = this.ctx.createGain();
    this.master.gain.value = this.enabled ? 0.9 : 0.0001;
    this.master.connect(this.ctx.destination);
    this._buildAmbient();
  }

  _makeNoise(seconds = 3) {
    const ctx = this.ctx;
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    // Slightly pinkish noise is much gentler than raw white noise.
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.22;
    }
    return buffer;
  }

  _lfo(targetParam, frequency, depth, offset = 0) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = frequency;
    const gain = ctx.createGain();
    gain.gain.value = depth;
    osc.connect(gain);
    gain.connect(targetParam);
    osc.start(ctx.currentTime + offset);
  }

  _buildAmbient() {
    if (this.ambientStarted) return;
    this.ambientStarted = true;
    const ctx = this.ctx;
    this.noiseBuffer = this._makeNoise(3.2);

    const makeSource = () => {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      src.start();
      return src;
    };

    // Low rolling surf.
    const surfSrc = makeSource();
    const surfLP = ctx.createBiquadFilter();
    surfLP.type = 'lowpass';
    surfLP.frequency.value = 520;
    surfLP.Q.value = 0.35;
    const surfHP = ctx.createBiquadFilter();
    surfHP.type = 'highpass';
    surfHP.frequency.value = 85;
    const surfGain = ctx.createGain();
    surfGain.gain.value = 0.24;
    surfSrc.connect(surfHP);
    surfHP.connect(surfLP);
    surfLP.connect(surfGain);
    surfGain.connect(this.master);
    this._lfo(surfGain.gain, 0.11, 0.13, 0.0);
    this._lfo(surfLP.frequency, 0.09, 190, 0.4);

    // Foamy hiss washing in and out with a phase offset.
    const hissSrc = makeSource();
    const hissBP = ctx.createBiquadFilter();
    hissBP.type = 'bandpass';
    hissBP.frequency.value = 1700;
    hissBP.Q.value = 0.55;
    const hissGain = ctx.createGain();
    hissGain.gain.value = 0.065;
    hissSrc.connect(hissBP);
    hissBP.connect(hissGain);
    hissGain.connect(this.master);
    this._lfo(hissGain.gain, 0.13, 0.052, 1.3);
    this._lfo(hissBP.frequency, 0.1, 480, 1.3);

    // Soft sea breeze.
    const windSrc = makeSource();
    const windBP = ctx.createBiquadFilter();
    windBP.type = 'bandpass';
    windBP.frequency.value = 720;
    windBP.Q.value = 0.8;
    const windGain = ctx.createGain();
    windGain.gain.value = 0.045;
    windSrc.connect(windBP);
    windBP.connect(windGain);
    windGain.connect(this.master);
    this._lfo(windGain.gain, 0.07, 0.022, 0.6);
    this._lfo(windBP.frequency, 0.06, 180, 0.6);
  }

  setEnabled(on) {
    this.enabled = !!on;
    if (this.enabled) this.unlock();
    if (this.ctx && this.master) {
      const now = this.ctx.currentTime;
      const g = this.master.gain;
      g.cancelScheduledValues(now);
      g.setValueAtTime(Math.max(0.0001, g.value), now);
      g.exponentialRampToValueAtTime(this.enabled ? 0.9 : 0.0001, now + 0.22);
    }
    return this.enabled;
  }

  _ready() {
    // Never create/resume an AudioContext from an ambient game event: browsers
    // only allow that after a genuine user gesture (handled in unlock()).
    if (!this.enabled || !this.ctx) return null;
    return this.ctx.currentTime;
  }

  _env(gainNode, t0, attack, hold, decay, peak) {
    const g = gainNode.gain;
    g.setValueAtTime(0.0001, t0);
    g.linearRampToValueAtTime(peak, t0 + attack);
    g.setValueAtTime(peak, t0 + attack + hold);
    g.exponentialRampToValueAtTime(0.0001, t0 + attack + hold + decay);
  }

  bell() {
    const t = this._ready();
    if (t === null) return;
    const ctx = this.ctx;
    const strike = (t0, pitch, level) => {
      const partials = [
        [1.0, 0.22, 0.62],
        [2.02, 0.11, 0.48],
        [2.76, 0.085, 0.38],
        [4.11, 0.055, 0.3],
        [5.43, 0.035, 0.24],
        [6.85, 0.02, 0.18],
      ];
      for (const [ratio, amp, decay] of partials) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = 2090 * pitch * ratio;
        const g = ctx.createGain();
        this._env(g, t0, 0.004, 0.0, decay, amp * level);
        osc.connect(g);
        g.connect(this.master);
        osc.start(t0);
        osc.stop(t0 + decay + 0.08);
      }
      // Tiny metallic click.
      const click = ctx.createOscillator();
      click.type = 'square';
      click.frequency.value = 4200 * pitch;
      const cg = ctx.createGain();
      this._env(cg, t0, 0.002, 0.0, 0.045, 0.035 * level);
      click.connect(cg);
      cg.connect(this.master);
      click.start(t0);
      click.stop(t0 + 0.08);
    };
    strike(t, 1.0, 1.0);
    strike(t + 0.135, 1.006, 0.86);
    strike(t + 0.27, 1.0, 0.5);
  }

  squawk({ pitch = 1, delay = 0, volume = 0.13 } = {}) {
    const t = this._ready();
    if (t === null) return;
    const ctx = this.ctx;
    const t0 = t + delay;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(430 * pitch, t0);
    osc.frequency.exponentialRampToValueAtTime(640 * pitch, t0 + 0.07);
    osc.frequency.exponentialRampToValueAtTime(330 * pitch, t0 + 0.21);
    osc.frequency.exponentialRampToValueAtTime(390 * pitch, t0 + 0.3);
    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(860 * pitch, t0);
    osc2.frequency.exponentialRampToValueAtTime(600 * pitch, t0 + 0.24);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1150 * pitch, t0);
    filter.Q.value = 2.2;
    filter.frequency.linearRampToValueAtTime(1650 * pitch, t0 + 0.08);
    filter.frequency.linearRampToValueAtTime(900 * pitch, t0 + 0.3);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(volume, t0 + 0.025);
    g.gain.setValueAtTime(volume * 0.9, t0 + 0.16);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.34);
    const g2 = ctx.createGain();
    g2.gain.value = 0.22;
    const mix = ctx.createGain();
    osc.connect(filter);
    osc2.connect(g2);
    g2.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    // A little throat vibrato.
    const vib = ctx.createOscillator();
    vib.frequency.value = 26;
    const vibGain = ctx.createGain();
    vibGain.gain.value = 14 * pitch;
    vib.connect(vibGain);
    vibGain.connect(osc.frequency);
    osc.start(t0);
    osc2.start(t0);
    vib.start(t0);
    osc.stop(t0 + 0.38);
    osc2.stop(t0 + 0.38);
    vib.stop(t0 + 0.38);
  }

  gulp() {
    const t = this._ready();
    if (t === null) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(210, t);
    osc.frequency.exponentialRampToValueAtTime(70, t + 0.19);
    const g = ctx.createGain();
    this._env(g, t, 0.01, 0.01, 0.2, 0.28);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.3);
    // Soft wet pop.
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 650;
    const ng = ctx.createGain();
    this._env(ng, t + 0.02, 0.008, 0.0, 0.12, 0.13);
    src.connect(f);
    f.connect(ng);
    ng.connect(this.master);
    src.start(t + 0.02);
    src.stop(t + 0.2);
  }

  whoosh() {
    const t = this._ready();
    if (t === null) return;
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 0.9;
    f.frequency.setValueAtTime(320, t);
    f.frequency.exponentialRampToValueAtTime(1500, t + 0.16);
    f.frequency.exponentialRampToValueAtTime(480, t + 0.4);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.22, t + 0.07);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
    src.connect(f);
    f.connect(g);
    g.connect(this.master);
    src.start(t);
    src.stop(t + 0.45);
  }

  thud() {
    const t = this._ready();
    if (t === null) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(96, t);
    osc.frequency.exponentialRampToValueAtTime(44, t + 0.2);
    const g = ctx.createGain();
    this._env(g, t, 0.008, 0.01, 0.24, 0.32);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.3);
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 320;
    const ng = ctx.createGain();
    this._env(ng, t, 0.004, 0.0, 0.11, 0.16);
    src.connect(f);
    f.connect(ng);
    ng.connect(this.master);
    src.start(t);
    src.stop(t + 0.2);
  }

  splash() {
    const t = this._ready();
    if (t === null) return;
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 950;
    f.Q.value = 0.5;
    const g = ctx.createGain();
    this._env(g, t, 0.012, 0.02, 0.26, 0.2);
    src.connect(f);
    f.connect(g);
    g.connect(this.master);
    src.start(t);
    src.stop(t + 0.32);
    // Two tiny bright droplets.
    for (let i = 0; i < 2; i++) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      const start = t + 0.03 + i * 0.055;
      osc.frequency.setValueAtTime(760 + i * 240, start);
      osc.frequency.exponentialRampToValueAtTime(1280 + i * 260, start + 0.07);
      const dg = ctx.createGain();
      this._env(dg, start, 0.004, 0.0, 0.07, 0.045);
      osc.connect(dg);
      dg.connect(this.master);
      osc.start(start);
      osc.stop(start + 0.12);
    }
  }
}

// ---------------------------------------------------------------------------
// createFX
// ---------------------------------------------------------------------------
export function createFX(scene) {
  const softPool = new ParticlePool(scene, { capacity: 320, additive: false, star: false });
  const glowPool = new ParticlePool(scene, { capacity: 140, additive: true, star: true });
  const audio = new AudioEngine();
  const rng = makeRandom(91023);

  const fishMeta = buildFlyingFishGeometry();
  const fishMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    metalness: 0.66,
    roughness: 0.2,
    emissive: 0x182330,
    emissiveIntensity: 0.25,
  });
  const fishEyeMat = new THREE.MeshStandardMaterial({ color: 0x0c0f14, roughness: 0.1 });
  const fishTailMat = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.5, roughness: 0.3 });

  const flights = [];
  const _m = new THREE.Vector3();
  const _m2 = new THREE.Vector3();
  const _q = new THREE.Quaternion();
  const _spin = new THREE.Quaternion();
  const _dir = new THREE.Vector3();
  const _bez = new THREE.Vector3();
  const _tan = new THREE.Vector3();

  function createFlyingFishMesh() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(fishMeta.body, fishMat);
    body.castShadow = true;
    g.add(body);
    const tail = new THREE.Mesh(fishMeta.tail, fishTailMat);
    tail.position.x = -0.09;
    g.add(tail);
    for (const z of [-0.026, 0.026]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 6), fishEyeMat);
      eye.position.set(0.095, 0.014, z);
      g.add(eye);
    }
    return { group: g, tail };
  }

  function spawnDust(pos, count = 8, power = 1, opts = {}) {
    const sizeScale = opts.size ?? 1;
    const alpha = opts.alpha ?? 0.42;
    for (let i = 0; i < count; i++) {
      const a = rng() * TAU;
      const tone = 0.88 + rng() * 0.12;
      softPool.spawn({
        x: pos.x + (rng() - 0.5) * 0.34,
        y: pos.y + 0.02 + rng() * 0.12,
        z: pos.z + (rng() - 0.5) * 0.32,
        vx: -0.5 - rng() * 0.8 * power + Math.cos(a) * 0.3,
        vy: 0.32 + rng() * 0.8 * power,
        vz: Math.sin(a) * 0.45,
        age: 0,
        life: 0.5 + rng() * 0.5,
        s0: (0.13 + rng() * 0.1) * sizeScale,
        s1: (0.46 + rng() * 0.34) * sizeScale,
        r: 0.98 * tone,
        g: 0.86 * tone,
        b: 0.68 * tone,
        alpha,
        drag: 2.1,
        gravity: -0.26,
        fadePower: 1.15,
        fadeIn: true,
      });
    }
  }

  function spawnSplash(pos, count = 22) {
    for (let i = 0; i < count; i++) {
      const spread = (rng() - 0.5) * 2.2;
      const white = rng() > 0.55;
      softPool.spawn({
        x: pos.x + (rng() - 0.5) * 0.22,
        y: pos.y + 0.02 + rng() * 0.05,
        z: pos.z + (rng() - 0.5) * 0.14,
        vx: -0.9 - rng() * 1.5 + Math.cos(i * 2.4) * 0.45,
        vy: 1.1 + rng() * 2.2,
        vz: spread * 1.1,
        age: 0,
        life: 0.42 + rng() * 0.34,
        s0: 0.035 + rng() * 0.045,
        s1: 0.018 + rng() * 0.02,
        r: white ? 0.95 : 0.62,
        g: white ? 0.99 : 0.86,
        b: white ? 1.0 : 0.96,
        alpha: 0.88,
        drag: 0.3,
        gravity: -7.2,
        floor: pos.y - 0.03,
        fadePower: 0.85,
      });
    }
  }

  function spawnSparkles(pos, count = 14, palette = null) {
    const colors = palette || [
      [1.0, 0.85, 0.42],
      [1.0, 0.95, 0.72],
      [1.0, 0.62, 0.42],
      [0.58, 0.93, 0.95],
    ];
    for (let i = 0; i < count; i++) {
      const c = colors[Math.floor(rng() * colors.length)];
      const a = rng() * TAU;
      const up = 0.3 + rng() * 1.35;
      const out = 0.35 + rng() * 1.0;
      glowPool.spawn({
        x: pos.x + (rng() - 0.5) * 0.12,
        y: pos.y + (rng() - 0.5) * 0.12,
        z: pos.z + (rng() - 0.5) * 0.12,
        vx: Math.cos(a) * out - 0.35,
        vy: up,
        vz: Math.sin(a) * out * 0.7,
        age: 0,
        life: 0.55 + rng() * 0.55,
        s0: 0.12 + rng() * 0.12,
        s1: 0.025,
        r: c[0],
        g: c[1],
        b: c[2],
        alpha: 0.95,
        drag: 1.8,
        gravity: -1.5,
        fadePower: 1.5,
        fadeIn: true,
        sizeCurve: true,
      });
    }
  }

  function throwFish(camera, getTarget, onCatch) {
    const mesh = createFlyingFishMesh();
    mesh.group.scale.setScalar(1.35);
    // Start from a friendly lower-corner toss in view space.
    camera.updateMatrixWorld();
    const fwd = new THREE.Vector3();
    camera.getWorldDirection(fwd);
    const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
    const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
    const start = camera.position
      .clone()
      .addScaledVector(fwd, 3.3)
      .addScaledVector(right, 1.25)
      .addScaledVector(up, -0.78);
    const target0 = getTarget(new THREE.Vector3());
    const side = right.clone().multiplyScalar(0.6);
    scene.add(mesh.group);
    flights.push({
      mesh,
      start,
      side,
      up,
      right,
      getTarget,
      onCatch,
      p: 0,
      duration: 1.05,
      phase: 'fly',
      absorb: 0,
      age: 0,
      seed: rng() * 10,
    });
  }

  function updateFlights(dt, time) {
    for (let i = flights.length - 1; i >= 0; i--) {
      const f = flights[i];
      f.age += dt;
      const target = f.getTarget(_m2);
      if (f.phase === 'fly') {
        f.p = Math.min(1, f.p + dt / f.duration);
        // Ease in slightly so the toss feels weighty, then let it accelerate.
        const p = f.p < 0.2 ? 0.4 * (f.p * f.p) / 0.2 + 0.6 * 0 : f.p;
        // Smooth quadratic Bézier with a lively apex.
        const px = lerp(f.start.x, target.x, p);
        _bez.set(px, 0, 0);
        const baseX = lerp(f.start.x, target.x, p);
        const baseY = lerp(f.start.y, target.y, p);
        const baseZ = lerp(f.start.z, target.z, p);
        const apex = 1.15 + 0.3 * Math.sin(p * Math.PI);
        _bez.set(
          baseX + f.side.x * Math.sin(p * Math.PI) * 0.55,
          baseY + Math.sin(p * Math.PI) * apex,
          baseZ + f.side.z * Math.sin(p * Math.PI) * 0.55
        );
        // Tangent from the analytic derivative of the arc.
        const dx = (target.x - f.start.x) + f.side.x * Math.cos(p * Math.PI) * 0.55 * Math.PI;
        const dy = target.y - f.start.y + Math.cos(p * Math.PI) * apex * Math.PI;
        const dz = (target.z - f.start.z) + f.side.z * Math.cos(p * Math.PI) * 0.55 * Math.PI;
        _tan.set(dx, dy, dz).normalize();
        f.mesh.group.position.copy(_bez);
        _q.setFromUnitVectors(X_AXIS, _tan);
        _spin.setFromAxisAngle(_tan, Math.sin(f.age * 9 + f.seed) * 0.45 + (1 - p) * 0.2);
        f.mesh.group.quaternion.copy(_spin).multiply(_q);
        f.mesh.tail.rotation.y = Math.sin(time * 26 + f.seed) * 0.7;
        f.mesh.tail.rotation.z = Math.sin(time * 19 + f.seed * 2.0) * 0.22;
        if (f.p >= 1) {
          f.phase = 'absorb';
          f.absorb = 0;
          if (typeof f.onCatch === 'function') f.onCatch(_m.copy(target));
        }
      } else {
        f.absorb += dt;
        const t = clamp(f.absorb / 0.14, 0, 1);
        f.mesh.group.position.copy(target);
        f.mesh.group.scale.setScalar(1.35 * (1 - t));
        f.mesh.group.rotation.x += dt * 12;
        if (t >= 1) {
          scene.remove(f.mesh.group);
          flights.splice(i, 1);
        }
      }
    }
  }

  function updateProjection(camera, renderer) {
    const height = renderer.domElement.height || 800;
    const projY = camera.projectionMatrix.elements[5];
    const scale = height * 0.5 * projY;
    softPool.setPixelScale(scale);
    glowPool.setPixelScale(scale);
  }

  function update(dt, time, camera, renderer) {
    if (camera && renderer) updateProjection(camera, renderer);
    softPool.update(dt);
    glowPool.update(dt);
    updateFlights(dt, time);
  }

  return {
    update,
    updateProjection,
    spawnDust,
    spawnSplash,
    spawnSparkles,
    throwFish,
    audio,
    get activeFlights() {
      return flights.length;
    },
  };
}
