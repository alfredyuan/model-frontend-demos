// Coastal open world: painterly sky, animated ocean, scrolling seaside boardwalk,
// low-poly meadows, trees, flowers, a striped lighthouse, sailboats, gulls and clouds.
import * as THREE from 'three';
import {
  TAU,
  clamp,
  lerp,
  smoothstep,
  wrapCentered,
  makeRandom,
  randRange,
  makeCanvasTexture,
  mergeParts,
  createTaperedTube,
  makeMatrix,
  makeInstanced,
} from './utils.js';

const SPAN = 220;
const HALF = SPAN / 2;
const ROAD_HALF = 3.75;
const POST_SPACING = 3.6;
const LAMP_SPACING = 13.0;
const DASH_SPACING = 3.0;
const WOOD_TILE = 2.4;
const GRASS_TILE = 10.0;
const ISLAND_POS = new THREE.Vector3(-55, 0, -68);
// The visible moon sits low over the bay even while the cool key light comes
// from a little higher up (keeps the night scene readable and well modelled).
const MOON_VISUAL_DIR = new THREE.Vector3(-0.86, 0.14, -0.49).normalize();

// ---------------------------------------------------------------------------
// Palettes & smooth transitions
// ---------------------------------------------------------------------------
const COLOR_KEYS = [
  'skyTop',
  'skyMid',
  'skyHorizon',
  'skyBottom',
  'skyGlow',
  'sunDisc',
  'sunGlow',
  'moonDisc',
  'moonGlow',
  'sunLight',
  'hemiSky',
  'hemiGround',
  'fillColor',
  'cloud',
  'cloudEmissive',
  'oceanDeep',
  'oceanMid',
  'oceanShallow',
  'oceanHorizon',
  'oceanFoam',
  'oceanSpec',
  'beamColor',
  'lanternColor',
  'farHaze',
];
const NUMBER_KEYS = [
  'skyGlowStrength',
  'sunOpacity',
  'moonOpacity',
  'starOpacity',
  'sunIntensity',
  'hemiIntensity',
  'fillIntensity',
  'oceanGlitter',
  'waveAmp',
  'beamOpacity',
  'lampOpacity',
  'headlight',
  'lanternOpacity',
  'exposure',
  'cloudOpacity',
];

const PALETTE_SRC = {
  day: {
    skyTop: '#1674cf',
    skyMid: '#62bdf2',
    skyHorizon: '#cdefff',
    skyBottom: '#8cd9e8',
    skyGlow: '#fff1c2',
    sunDisc: '#fff8dc',
    sunGlow: '#ffe6a0',
    moonDisc: '#eef4ff',
    moonGlow: '#9bb8ff',
    sunLight: '#fff1d2',
    hemiSky: '#d7efff',
    hemiGround: '#8b9b62',
    fillColor: '#e6f5ff',
    cloud: '#ffffff',
    cloudEmissive: '#8aa8c4',
    oceanDeep: '#0b5c91',
    oceanMid: '#188fc2',
    oceanShallow: '#54d8d0',
    oceanHorizon: '#c4ebf8',
    oceanFoam: '#f9feff',
    oceanSpec: '#fff8e2',
    beamColor: '#ffe2a6',
    lanternColor: '#ffe1a3',
    farHaze: '#7fb2cd',
    sunDir: [-0.72, 0.56, -0.64],
    moonDir: [-0.8, 0.42, -0.62],
    skyGlowStrength: 0.22,
    sunOpacity: 1,
    moonOpacity: 0,
    starOpacity: 0,
    sunIntensity: 2.65,
    hemiIntensity: 1.3,
    fillIntensity: 0.82,
    oceanGlitter: 0.95,
    waveAmp: 1.0,
    beamOpacity: 0,
    lampOpacity: 0,
    headlight: 0,
    lanternOpacity: 0,
    exposure: 1.06,
    cloudOpacity: 0.97,
  },
  sunset: {
    skyTop: '#232572',
    skyMid: '#d14f83',
    skyHorizon: '#ffbd68',
    skyBottom: '#e47c60',
    skyGlow: '#ffd27a',
    sunDisc: '#ffeaa4',
    sunGlow: '#ff9842',
    moonDisc: '#eef4ff',
    moonGlow: '#9bb8ff',
    sunLight: '#ffb26a',
    hemiSky: '#ffd2b5',
    hemiGround: '#6d5d7a',
    fillColor: '#ffd2b8',
    cloud: '#ffe2cc',
    cloudEmissive: '#de6e74',
    oceanDeep: '#1b2874',
    oceanMid: '#643d93',
    oceanShallow: '#3fa9bb',
    oceanHorizon: '#ff9f72',
    oceanFoam: '#fff7e9',
    oceanSpec: '#ffd17c',
    beamColor: '#ffd88c',
    lanternColor: '#ffd38a',
    farHaze: '#b45e80',
    sunDir: [-0.789, 0.085, -0.614],
    moonDir: [-0.78, 0.4, -0.62],
    skyGlowStrength: 1.02,
    sunOpacity: 1,
    moonOpacity: 0,
    starOpacity: 0.12,
    sunIntensity: 2.55,
    hemiIntensity: 1.12,
    fillIntensity: 1.18,
    oceanGlitter: 2.9,
    waveAmp: 1.08,
    beamOpacity: 0.34,
    lampOpacity: 0.82,
    headlight: 0.55,
    lanternOpacity: 0.82,
    exposure: 1.08,
    cloudOpacity: 0.97,
  },
  night: {
    skyTop: '#03071c',
    skyMid: '#0a1c46',
    skyHorizon: '#12335b',
    skyBottom: '#0b2645',
    skyGlow: '#6f93d6',
    sunDisc: '#ffca8a',
    sunGlow: '#ff9c5a',
    moonDisc: '#eef4ff',
    moonGlow: '#8eb0ff',
    sunLight: '#9dbdff',
    hemiSky: '#5579bd',
    hemiGround: '#1a2140',
    fillColor: '#6b8cd1',
    cloud: '#5a70a2',
    cloudEmissive: '#33498a',
    oceanDeep: '#03102a',
    oceanMid: '#0a2a55',
    oceanShallow: '#15557d',
    oceanHorizon: '#1a4678',
    oceanFoam: '#b9d8ef',
    oceanSpec: '#c3dcff',
    beamColor: '#ffe1a1',
    lanternColor: '#ffd58e',
    farHaze: '#0e294c',
    sunDir: [-0.8, -0.18, -0.6],
    moonDir: [-0.76, 0.36, -0.64],
    skyGlowStrength: 0.32,
    sunOpacity: 0,
    moonOpacity: 1,
    starOpacity: 1,
    sunIntensity: 1.45,
    hemiIntensity: 0.86,
    fillIntensity: 0.38,
    oceanGlitter: 0.62,
    waveAmp: 1.0,
    beamOpacity: 0.92,
    lampOpacity: 1.0,
    headlight: 1.0,
    lanternOpacity: 1.0,
    exposure: 0.96,
    cloudOpacity: 0.9,
  },
};

function compilePalette(src) {
  const out = {};
  for (const key of COLOR_KEYS) out[key] = new THREE.Color(src[key]);
  for (const key of NUMBER_KEYS) out[key] = src[key];
  out.sunDir = new THREE.Vector3(...src.sunDir).normalize();
  out.moonDir = new THREE.Vector3(...src.moonDir).normalize();
  return out;
}

const PALETTES = {
  day: compilePalette(PALETTE_SRC.day),
  sunset: compilePalette(PALETTE_SRC.sunset),
  night: compilePalette(PALETTE_SRC.night),
};

function clonePalette(src) {
  const out = {};
  for (const key of COLOR_KEYS) out[key] = src[key].clone();
  for (const key of NUMBER_KEYS) out[key] = src[key];
  out.sunDir = src.sunDir.clone();
  out.moonDir = src.moonDir.clone();
  return out;
}

// ---------------------------------------------------------------------------
// Procedural canvas textures
// ---------------------------------------------------------------------------
function makeGlowTexture() {
  return makeCanvasTexture(
    128,
    128,
    (ctx, w, h) => {
      const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.15, 'rgba(255,255,255,0.95)');
      g.addColorStop(0.42, 'rgba(255,255,255,0.38)');
      g.addColorStop(0.75, 'rgba(255,255,255,0.08)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    },
    { repeat: false }
  );
}

function makeWoodTexture() {
  return makeCanvasTexture(512, 512, (ctx, w, h) => {
    const rng = makeRandom(9041);
    const tones = ['#c58a56', '#d39a63', '#b77b4b', '#cc915c'];
    const plank = w / 4;
    for (let p = 0; p < 4; p++) {
      const x = p * plank;
      ctx.fillStyle = tones[p % tones.length];
      ctx.fillRect(x, 0, plank, h);
      // Soft width-wise colour variation.
      const grad = ctx.createLinearGradient(x, 0, x + plank, 0);
      grad.addColorStop(0, 'rgba(60,30,10,0.16)');
      grad.addColorStop(0.12, 'rgba(255,225,180,0.10)');
      grad.addColorStop(0.5, 'rgba(255,235,200,0.02)');
      grad.addColorStop(0.9, 'rgba(70,35,12,0.08)');
      grad.addColorStop(1, 'rgba(40,20,8,0.24)');
      ctx.fillStyle = grad;
      ctx.fillRect(x, 0, plank, h);
      // Long wood grain running along the plank.
      for (let i = 0; i < 22; i++) {
        const gx = x + 8 + rng() * (plank - 16);
        const amp = 2 + rng() * 5;
        const phase = rng() * TAU;
        ctx.strokeStyle = rng() > 0.42 ? 'rgba(92,52,24,0.16)' : 'rgba(255,226,180,0.14)';
        ctx.lineWidth = 0.8 + rng() * 1.6;
        ctx.beginPath();
        for (let y = 0; y <= h; y += 16) {
          const gx2 = gx + Math.sin(y * 0.017 + phase) * amp + Math.sin(y * 0.05 + phase * 2) * 1.4;
          if (y === 0) ctx.moveTo(gx2, y);
          else ctx.lineTo(gx2, y);
        }
        ctx.stroke();
      }
      // A couple of knots.
      for (let k = 0; k < 2; k++) {
        const kx = x + 26 + rng() * (plank - 52);
        const ky = 50 + rng() * (h - 100);
        ctx.strokeStyle = 'rgba(88,48,24,0.30)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(kx, ky, 3 + rng() * 3, 9 + rng() * 7, 0.2, 0, TAU);
        ctx.stroke();
      }
      // Butt joints.
      const joints = [h * (0.24 + rng() * 0.14), h * (0.64 + rng() * 0.16)];
      for (const jy of joints) {
        ctx.fillStyle = 'rgba(60,32,16,0.34)';
        ctx.fillRect(x, jy, plank, 2.2);
        ctx.fillStyle = 'rgba(255,225,185,0.10)';
        ctx.fillRect(x, jy + 2.2, plank, 1.5);
        for (const nx of [x + 17, x + plank - 17]) {
          ctx.fillStyle = 'rgba(48,36,32,0.55)';
          ctx.beginPath();
          ctx.arc(nx, jy + 11, 2.4, 0, TAU);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(nx, jy - 10, 2.4, 0, TAU);
          ctx.fill();
        }
      }
      // Joist nails at both road edges.
      for (const ny of [16, h - 16]) {
        for (const nx of [x + 18, x + plank - 18]) {
          ctx.fillStyle = 'rgba(46,34,30,0.58)';
          ctx.beginPath();
          ctx.arc(nx, ny, 2.8, 0, TAU);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,235,205,0.25)';
          ctx.beginPath();
          ctx.arc(nx - 0.8, ny - 0.8, 1.1, 0, TAU);
          ctx.fill();
        }
      }
      // Deep seam between planks.
      ctx.fillStyle = 'rgba(52,27,13,0.72)';
      ctx.fillRect(x, 0, 3, h);
      ctx.fillStyle = 'rgba(255,225,185,0.16)';
      ctx.fillRect(x + 3, 0, 2, h);
    }
  });
}

function makeSandTexture() {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    const rng = makeRandom(311);
    ctx.fillStyle = '#eccb9c';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1200; i++) {
      const x = rng() * w;
      const y = rng() * h;
      const r = 0.4 + rng() * 1.8;
      ctx.fillStyle = rng() > 0.52 ? 'rgba(180,135,85,0.24)' : 'rgba(255,244,214,0.36)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
    }
    // A few tiny shells & pebbles.
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = rng() > 0.5 ? 'rgba(255,247,236,0.8)' : 'rgba(115,110,112,0.55)';
      ctx.beginPath();
      ctx.ellipse(rng() * w, rng() * h, 1.5 + rng() * 2.4, 1 + rng() * 1.6, rng() * 3, 0, TAU);
      ctx.fill();
    }
  });
}

function makeGrassTexture() {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    const rng = makeRandom(8823);
    ctx.fillStyle = '#7fbd56';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      const x = rng() * w;
      const y = rng() * h;
      const r = 18 + rng() * 42;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      const warm = rng() > 0.48;
      g.addColorStop(0, warm ? 'rgba(168,208,102,0.24)' : 'rgba(72,137,77,0.22)');
      g.addColorStop(1, 'rgba(127,189,86,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < 520; i++) {
      const x = rng() * w;
      const y = rng() * h;
      ctx.strokeStyle = rng() > 0.5 ? 'rgba(190,224,120,0.34)' : 'rgba(58,126,70,0.34)';
      ctx.lineWidth = 1 + rng() * 1.2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rng() - 0.5) * 5, y - 3 - rng() * 6);
      ctx.stroke();
    }
    // Tiny wildflower speckles make the meadow feel alive.
    for (let i = 0; i < 34; i++) {
      const colors = ['#ffe17a', '#ff9fb8', '#fff5e6', '#ffbd73'];
      ctx.fillStyle = colors[Math.floor(rng() * colors.length)];
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.arc(rng() * w, rng() * h, 1.2 + rng() * 1.4, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  });
}

// ---------------------------------------------------------------------------
// Shaders
// ---------------------------------------------------------------------------
const SKY_VERT = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SKY_FRAG = /* glsl */ `
  uniform vec3 uTop;
  uniform vec3 uMid;
  uniform vec3 uHorizon;
  uniform vec3 uBottom;
  uniform vec3 uGlowColor;
  uniform vec3 uGlowDir;
  uniform float uGlowStrength;
  varying vec3 vDir;

  void main() {
    vec3 d = normalize(vDir);
    float h = d.y;
    vec3 col;
    if (h >= 0.0) {
      float t1 = smoothstep(0.0, 0.085, h);
      float t2 = smoothstep(0.018, 0.2, h);
      col = mix(uHorizon, uMid, t1);
      col = mix(col, uTop, t2);
    } else {
      col = mix(uHorizon, uBottom, smoothstep(0.0, 0.24, -h));
    }
    float sd = max(dot(d, normalize(uGlowDir)), 0.0);
    float horizonBand = exp(-max(h, 0.0) * 5.5);
    float halo = pow(sd, 4.0) * 0.3 + pow(sd, 26.0) * 0.5 + pow(sd, 210.0) * 0.85;
    col += uGlowColor * halo * uGlowStrength * (0.35 + 0.65 * horizonBand);
    // Light dithering hides 8-bit banding in the long gradients.
    float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    col += (n - 0.5) / 255.0;
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

const ORB_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const ORB_FRAG = /* glsl */ `
  uniform vec3 uDisc;
  uniform vec3 uGlow;
  uniform float uOpacity;
  uniform float uIsMoon;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    float disc = 1.0 - smoothstep(0.196, 0.208, r);
    float halo = exp(-r * 3.4) * 0.42 + exp(-r * 8.0) * 0.26 + exp(-r * 20.0) * 0.2;
    halo *= 1.0 - disc;
    if (uIsMoon > 0.5) {
      float c1 = 1.0 - smoothstep(0.035, 0.06, length(p - vec2(-0.06, 0.045)));
      float c2 = 1.0 - smoothstep(0.02, 0.042, length(p - vec2(0.055, -0.045)));
      float c3 = 1.0 - smoothstep(0.015, 0.032, length(p - vec2(0.025, 0.08)));
      float c4 = 1.0 - smoothstep(0.012, 0.028, length(p - vec2(-0.085, -0.07)));
      vec3 moon = mix(uDisc, uGlow * 0.86, clamp(c1 + c2 + c3 + c4, 0.0, 1.0) * 0.62);
      float shade = 0.92 + 0.08 * (1.0 - smoothstep(0.0, 0.2, length(p - vec2(0.06, 0.05))));
      gl_FragColor = vec4(moon * shade, disc * uOpacity);
    } else {
      float rim = smoothstep(0.165, 0.208, r);
      vec3 col = mix(uDisc * 1.08, uGlow, rim * 0.66);
      float a = (disc + halo) * uOpacity;
      gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
    }
    #include <colorspace_fragment>
  }
`;

const STAR_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute float aSpeed;
  uniform float uTime;
  uniform float uOpacity;
  uniform float uPixelRatio;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float tw = 0.72 + 0.28 * sin(uTime * aSpeed + aPhase);
    gl_PointSize = aSize * uPixelRatio * (0.72 + 0.45 * tw);
    vAlpha = uOpacity * (0.55 + 0.45 * tw);
  }
`;

const STAR_FRAG = /* glsl */ `
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.04, d);
    if (a < 0.01) discard;
    gl_FragColor = vec4(vec3(1.0, 0.96, 0.86), a * vAlpha);
    #include <colorspace_fragment>
  }
`;

const OCEAN_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uWaveAmp;
  varying vec3 vWorldPos;
  varying vec3 vNormalW;
  varying float vWave;

  float waveHeight(vec2 p, float t) {
    float h = sin(p.x * 0.16 + t * 0.85) * 0.18;
    h += sin(p.y * 0.21 - t * 0.65 + p.x * 0.05) * 0.16;
    h += sin((p.x + p.y) * 0.38 + t * 1.25) * 0.075;
    h += sin(p.x * 0.72 - p.y * 0.6 + t * 1.8) * 0.035;
    return h;
  }

  void main() {
    vec3 p = position;
    vec4 baseWorld = modelMatrix * vec4(p, 1.0);
    float shoreFade = smoothstep(-16.0, -6.0, baseWorld.z);
    float amp = uWaveAmp * (0.35 + 0.65 * shoreFade);
    float h = waveHeight(baseWorld.xz, uTime) * amp;
    p.y += h;
    vec4 wp = modelMatrix * vec4(p, 1.0);

    float e = 0.35;
    float hL = waveHeight(wp.xz - vec2(e, 0.0), uTime) * amp;
    float hR = waveHeight(wp.xz + vec2(e, 0.0), uTime) * amp;
    float hD = waveHeight(wp.xz - vec2(0.0, e), uTime) * amp;
    float hU = waveHeight(wp.xz + vec2(0.0, e), uTime) * amp;
    vNormalW = normalize(vec3(hL - hR, 2.0 * e, hD - hU));
    vWorldPos = wp.xyz;
    vWave = h;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const OCEAN_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uDeep;
  uniform vec3 uMid;
  uniform vec3 uShallow;
  uniform vec3 uHorizon;
  uniform vec3 uFoam;
  uniform vec3 uSpec;
  uniform vec3 uFogColor;
  uniform vec3 uSunDir;
  uniform float uGlitter;
  uniform float uFogNear;
  uniform float uFogFar;
  varying vec3 vWorldPos;
  varying vec3 vNormalW;
  varying float vWave;

  void main() {
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 N = normalize(vNormalW);
    vec2 q = vWorldPos.xz;

    // Fine grazing ripples that break the sun reflection into sparkling flecks.
    float r1 = sin(q.x * 1.7 + q.y * 0.9 + uTime * 1.9 + sin(q.y * 0.6 + uTime * 0.4) * 1.3);
    float r2 = cos(q.y * 2.3 - q.x * 0.6 - uTime * 1.5 + sin(q.x * 0.5) * 1.1);
    float r3 = sin((q.x - q.y) * 3.1 + uTime * 2.6);
    N = normalize(N + vec3(r1 * 0.105 + r3 * 0.035, 0.0, r2 * 0.105 + r3 * 0.035));

    float ndv = max(dot(N, V), 0.0);
    float fres = pow(1.0 - ndv, 4.0);
    fres = mix(0.035, 0.95, fres);

    vec3 water = mix(uShallow, uMid, smoothstep(-9.5, -29.0, vWorldPos.z));
    water = mix(water, uDeep, smoothstep(-25.0, -86.0, vWorldPos.z));
    // Subtle faceted depth cue from the low-poly swell.
    water *= 0.92 + 0.13 * smoothstep(-0.32, 0.36, vWave);

    vec3 col = mix(water, uHorizon, clamp(fres * 0.72 + 0.025, 0.0, 0.84));

    vec3 L = normalize(uSunDir);
    vec3 H = normalize(L + V);
    float nh = max(dot(N, H), 0.0);
    float spec = pow(nh, 240.0) * 4.4 + pow(nh, 46.0) * 0.36 + pow(nh, 11.0) * 0.065;

    // Long golden path when looking toward the sun / moon.
    vec2 Lh = normalize(L.xz + vec2(0.0001));
    vec2 Vh = normalize(-V.xz + vec2(0.0001));
    float pathAlign = pow(max(dot(Lh, Vh), 0.0), 5.0);
    spec *= uGlitter * (0.55 + 1.6 * pathAlign);
    col += uSpec * spec;

    // Extra bright glints from micro facets.
    vec3 N2 = normalize(N + vec3(r3 * 0.22, 0.0, r1 * 0.2));
    float glint = pow(max(dot(N2, normalize(H + vec3(r3 * 0.12, 0.04, r1 * 0.12))), 0.0), 420.0);
    col += uSpec * glint * 2.1 * uGlitter * (0.35 + pathAlign);

    // Scattered tiny whitecaps on swell crests (kept away from the shore).
    float crest = smoothstep(0.3, 0.56, vWave + r3 * 0.07) * (1.0 - smoothstep(-24.0, -11.0, vWorldPos.z)) * 0.09;
    col = mix(col, uFoam, crest);

    // Crisp soft foam bands lapping toward the beach.
    float shore = smoothstep(-10.5, -6.2, vWorldPos.z);
    float waveLine = sin(vWorldPos.x * 0.46 + uTime * 1.2 + sin(vWorldPos.z * 1.8 + uTime * 0.4) * 1.5);
    float foamBand = smoothstep(0.62, 0.92, shore * 1.08 + waveLine * 0.14 - 0.15);
    float fadeFront = 1.0 - smoothstep(-6.85, -5.55, vWorldPos.z);
    float foam = foamBand * fadeFront;
    float line2 = 1.0 - smoothstep(0.0, 0.055, abs(shore - 0.58 + sin(vWorldPos.x * 0.37 - uTime * 0.85) * 0.04));
    foam = max(foam, line2 * 0.38 * fadeFront * smoothstep(-10.5, -9.0, vWorldPos.z));
    col = mix(col, uFoam, foam * 0.9);

    float dist = length(cameraPosition - vWorldPos);
    float fogF = smoothstep(uFogNear, uFogFar, dist);
    col = mix(col, uFogColor, fogF);

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

const FOAM_VERT = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    p.z += sin(p.x * 0.16 + uTime * 0.75) * 0.42;
    p.y += sin(p.x * 0.55 + uTime * 1.45) * 0.035;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const FOAM_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uFoam;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    float edge = smoothstep(0.0, 0.22, vUv.y) * (1.0 - smoothstep(0.72, 1.0, vUv.y));
    float n = sin(vUv.x * 120.0 + uTime * 1.05 + sin(vUv.x * 24.0) * 2.4 + sin(vUv.y * 8.0 + uTime * 0.5) * 1.7);
    float lace = smoothstep(0.08, 0.72, 0.55 + n * 0.28 + sin(vUv.y * 11.0 - uTime * 0.95 + vUv.x * 21.0) * 0.2);
    float a = lace * edge * uOpacity;
    if (a < 0.01) discard;
    gl_FragColor = vec4(uFoam, a);
    #include <colorspace_fragment>
  }
`;

const BEAM_VERT = /* glsl */ `
  varying vec3 vLocal;
  varying vec3 vNormalV;
  varying vec3 vViewDir;
  void main() {
    vLocal = position;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormalV = normalize(normalMatrix * normal);
    vViewDir = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;
const BEAM_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec3 vLocal;
  varying vec3 vNormalV;
  varying vec3 vViewDir;
  void main() {
    float t = clamp(vLocal.x / 30.0, 0.0, 1.0);
    float fade = pow(1.0 - t, 1.65);
    float rim = pow(1.0 - abs(dot(normalize(vNormalV), normalize(vViewDir))), 1.4);
    float a = uOpacity * fade * (0.14 + 0.86 * rim);
    gl_FragColor = vec4(uColor * (1.05 + 0.5 * rim), a);
    #include <colorspace_fragment>
  }
`;

// ---------------------------------------------------------------------------
// Low-poly asset builders (all return geometries with vertex colours)
// ---------------------------------------------------------------------------
const _icoCache = {};
function icoGeo(detail = 0) {
  if (!_icoCache[detail]) _icoCache[detail] = new THREE.IcosahedronGeometry(1, detail);
  return _icoCache[detail];
}

function makePineGeometry(seed) {
  const rng = makeRandom(seed);
  const parts = [];
  const trunkH = 1.5 + rng() * 0.35;
  parts.push({
    geo: new THREE.CylinderGeometry(0.13, 0.19, trunkH, 6),
    position: [0, trunkH / 2, 0],
    color: '#7a4e35',
  });
  const layers = 4;
  let y = trunkH * 0.72;
  let radius = 1.12 + rng() * 0.2;
  let height = 1.55 + rng() * 0.15;
  const greens = ['#2f7c58', '#378c5c', '#449c61', '#57af6a'];
  for (let i = 0; i < layers; i++) {
    parts.push({
      geo: new THREE.ConeGeometry(radius, height, 7, 1),
      position: [(rng() - 0.5) * 0.08, y + height / 2, (rng() - 0.5) * 0.08],
      rotation: [0, rng() * TAU, 0],
      color: greens[i],
    });
    y += height * 0.48;
    radius *= 0.77;
    height *= 0.86;
  }
  // Tiny bright leader tip.
  parts.push({
    geo: new THREE.ConeGeometry(0.2, 0.65, 5),
    position: [0, y + 0.42, 0],
    color: '#78c67a',
  });
  return mergeParts(parts, { vertexColors: true });
}

function makeCypressGeometry(seed) {
  const rng = makeRandom(seed);
  const parts = [];
  parts.push({
    geo: new THREE.CylinderGeometry(0.14, 0.24, 1.7, 6),
    position: [0, 0.85, 0],
    color: '#77523b',
  });
  const blobs = [
    [0, 2.15, 0, 1.35, 0.95, 1.25, '#3f8556'],
    [0.55, 2.75, 0.18, 1.0, 0.85, 0.95, '#4b9860'],
    [-0.55, 2.6, -0.2, 0.95, 0.82, 0.9, '#357a52'],
    [0.08, 3.35, -0.08, 0.78, 0.7, 0.74, '#62ab6b'],
    [-0.15, 3.85, 0.1, 0.52, 0.55, 0.52, '#79be77'],
  ];
  for (const [x, y, z, sx, sy, sz, color] of blobs) {
    parts.push({
      geo: icoGeo(0),
      position: [x + (rng() - 0.5) * 0.2, y, z + (rng() - 0.5) * 0.2],
      rotation: [rng() * 2, rng() * 3, rng() * 2],
      scale: [sx, sy, sz],
      color,
    });
  }
  return mergeParts(parts, { vertexColors: true });
}

function makePalmLeafGeometry(baseColor, midColor, tipColor) {
  const segU = 7;
  const positions = [];
  const colors = [];
  const indices = [];
  const c0 = new THREE.Color(baseColor);
  const c1 = new THREE.Color(midColor);
  const c2 = new THREE.Color(tipColor);
  const c = new THREE.Color();
  for (let i = 0; i <= segU; i++) {
    const u = i / segU;
    const width = 0.25 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.82)), 0.7) + 0.015;
    const arch = Math.sin(u * Math.PI * 0.55) * 0.3 - u * u * 0.34;
    c.copy(c0).lerp(c1, smoothstep(0.0, 0.55, u)).lerp(c2, smoothstep(0.55, 1.0, u));
    for (const side of [-1, 1]) {
      positions.push(u, arch - width * 0.34, side * width);
      colors.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < segU; i++) {
    const a = i * 2;
    indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function makePalmGeometry(seed) {
  const rng = makeRandom(seed);
  const parts = [];
  const bend = (rng() - 0.5) * 0.7;
  const height = 4.0 + rng() * 0.55;
  const trunkPts = [
    [0, 0, 0],
    [bend * 0.2, height * 0.22, 0],
    [bend * 0.5, height * 0.48, 0],
    [bend * 0.9, height * 0.74, 0],
    [bend * 1.25, height, 0],
  ];
  const trunk = createTaperedTube({
    points: trunkPts,
    radii: [
      [0.21, 0.21],
      [0.18, 0.18],
      [0.15, 0.15],
      [0.13, 0.13],
      [0.115, 0.115],
    ],
    tubular: 10,
    radial: 6,
    colors: ['#7d5e42', '#a1815e', '#8f6f51', '#a88965', '#927353'],
  });
  parts.push({ geo: trunk, position: [0, 0, 0] });
  // Trunk ring scars.
  for (let i = 1; i < 5; i++) {
    const t = i / 5;
    const x = bend * 0.2 + bend * 1.05 * t * t;
    const y = height * t;
    parts.push({
      geo: new THREE.TorusGeometry(0.185 - t * 0.055, 0.022, 4, 8),
      position: [x, y, 0],
      rotation: [Math.PI / 2, 0, 0],
      color: '#6d5037',
    });
  }
  const crown = new THREE.Vector3(bend * 1.25, height, 0);
  // Coconuts under the fronds.
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + 0.5;
    parts.push({
      geo: icoGeo(0),
      position: [crown.x + Math.cos(a) * 0.2, crown.y - 0.18, Math.sin(a) * 0.2],
      scale: [0.13, 0.15, 0.13],
      color: '#6e4a2f',
    });
  }
  const leafBase = makePalmLeafGeometry('#2f8052', '#48a05e', '#86c96f');
  const leafCount = 9;
  for (let i = 0; i < leafCount; i++) {
    const az = (i / leafCount) * TAU + rng() * 0.3;
    const tilt = -0.12 + (i % 2) * 0.14 + (rng() - 0.5) * 0.12;
    const len = 1.85 + rng() * 0.55;
    const rot = new THREE.Matrix4().makeRotationY(az);
    const tiltM = new THREE.Matrix4().makeRotationZ(tilt);
    const scaleM = new THREE.Matrix4().makeScale(len, 1.0, 1.15);
    const posM = new THREE.Matrix4().makeTranslation(crown.x, crown.y + 0.08, crown.z);
    parts.push({
      geo: leafBase,
      matrix: posM.multiply(rot).multiply(tiltM).multiply(scaleM),
    });
  }
  return mergeParts(parts, { vertexColors: true });
}

function makeBushGeometry(seed) {
  const rng = makeRandom(seed);
  const parts = [];
  const greens = ['#3c8a58', '#4b9b62', '#62ad6b', '#327a53'];
  const count = 4 + Math.floor(rng() * 2);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * TAU + rng();
    const r = i === 0 ? 0 : 0.45 + rng() * 0.25;
    const s = i === 0 ? 0.72 : 0.5 + rng() * 0.2;
    parts.push({
      geo: icoGeo(1),
      position: [Math.cos(a) * r, 0.38 + rng() * 0.2, Math.sin(a) * r * 0.8],
      rotation: [rng() * 2, rng() * 3, rng() * 2],
      scale: [s, s * 0.78, s],
      color: greens[i % greens.length],
    });
  }
  // A few berries / blossoms.
  for (let i = 0; i < 4; i++) {
    const a = rng() * TAU;
    parts.push({
      geo: icoGeo(0),
      position: [Math.cos(a) * 0.55, 0.55 + rng() * 0.35, Math.sin(a) * 0.45],
      scale: 0.075,
      color: rng() > 0.5 ? '#ff8ab0' : '#ffe079',
    });
  }
  return mergeParts(parts, { vertexColors: true });
}

function makeRockGeometry(seed, baseColor = '#8b7f7c') {
  const rng = makeRandom(seed);
  const geo = new THREE.IcosahedronGeometry(1, 1);
  const pos = geo.attributes.position;
  const colors = [];
  const base = new THREE.Color(baseColor);
  const light = base.clone().offsetHSL(0.01, -0.05, 0.13);
  const dark = base.clone().offsetHSL(-0.01, 0.02, -0.09);
  const tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n = 0.82 + 0.28 * Math.sin(x * 5.1 + seed) * Math.cos(z * 4.3 + y * 3.2);
    pos.setXYZ(i, x * n, y * n, z * n);
    tmp.copy(base).lerp(y > 0.15 ? light : dark, clamp(Math.abs(y) * 0.55 + rng() * 0.15, 0, 1));
    colors.push(tmp.r, tmp.g, tmp.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return geo;
}

function makeFlowerPatchGeometry(seed) {
  const rng = makeRandom(seed);
  const parts = [];
  const palette = ['#ff7da5', '#ffd34f', '#ff8d5e', '#fff6e8', '#b596ff', '#ff5d6c', '#ffb64d'];
  const count = 10 + Math.floor(rng() * 5);
  const stemGeo = new THREE.CylinderGeometry(0.012, 0.016, 1, 4);
  const headGeo = new THREE.IcosahedronGeometry(1, 0);
  for (let i = 0; i < count; i++) {
    const a = rng() * TAU;
    const r = Math.sqrt(rng()) * 0.82;
    const x = Math.cos(a) * r * 1.25;
    const z = Math.sin(a) * r * 0.72;
    const h = 0.24 + rng() * 0.26;
    const color = palette[Math.floor(rng() * palette.length)];
    parts.push({
      geo: stemGeo,
      position: [x, h / 2, z],
      rotation: [(rng() - 0.5) * 0.25, 0, (rng() - 0.5) * 0.25],
      scale: [1, h, 1],
      color: '#4d8f49',
    });
    const petalCount = 5;
    const tilt = (rng() - 0.5) * 0.45;
    for (let p = 0; p < petalCount; p++) {
      const pa = (p / petalCount) * TAU + rng() * 0.2;
      parts.push({
        geo: headGeo,
        position: [x + Math.cos(pa) * 0.062, h + 0.02 + Math.sin(pa) * 0.062 * Math.abs(Math.sin(tilt + 0.8)), z + Math.sin(pa) * 0.062 * 0.85],
        rotation: [rng(), rng(), rng()],
        scale: [0.058, 0.03, 0.058],
        color,
      });
    }
    parts.push({
      geo: headGeo,
      position: [x, h + 0.055, z],
      rotation: [rng(), rng(), rng()],
      scale: 0.038,
      color: '#ffcf3f',
    });
  }
  return mergeParts(parts, { vertexColors: true });
}

function makeHillChunkGeometry(seed) {
  const rng = makeRandom(seed);
  const parts = [];
  const colors = ['#7dbb58', '#69aa54', '#8fc661', '#5d9d53'];
  const dome = new THREE.SphereGeometry(1, 11, 6, 0, TAU, 0, Math.PI / 2);
  for (let i = 0; i < 4; i++) {
    const x = -11 + i * 7.2 + (rng() - 0.5) * 3;
    const z = 19 + rng() * 11 + (i % 2) * 3;
    const sx = 8 + rng() * 4.5;
    const sy = 2.6 + rng() * 2.2;
    const sz = 7 + rng() * 4;
    parts.push({
      geo: dome,
      position: [x, -0.25 + (rng() - 0.5) * 0.3, z],
      rotation: [0, rng() * TAU, 0],
      scale: [sx, sy, sz],
      color: colors[i % colors.length],
    });
  }
  // Smaller foreground hummocks.
  for (let i = 0; i < 2; i++) {
    parts.push({
      geo: dome,
      position: [-6 + i * 11 + rng() * 2, -0.18, 16.2 + rng() * 2.4],
      rotation: [0, rng() * TAU, 0],
      scale: [5.0 + rng() * 1.8, 1.2 + rng() * 0.7, 4.4 + rng() * 1.4],
      color: colors[(i + 1) % colors.length],
    });
  }
  return mergeParts(parts, { vertexColors: true });
}

function makeLeftHeadlandGeometry(pines) {
  const rng = makeRandom(5519);
  const parts = [];
  const dome = new THREE.SphereGeometry(1, 12, 7, 0, TAU, 0, Math.PI / 2);

  // Jagged cliffs dropping into the sea.
  const cliffCols = ['#8f7264', '#7c665e', '#a17d69', '#6d5d5b'];
  const cliffSpecs = [
    [-24, -1.5, 2, 16, 8.5, 12, 0],
    [0, -2.0, 0, 20, 10.5, 14, 1],
    [24, -1.2, 1, 15, 7.8, 12, 2],
    [-36, -0.5, -2, 11, 6.5, 10, 3],
    [37, -0.8, 2, 10, 6.2, 9, 0],
  ];
  for (const [x, y, z, sx, sy, sz, c] of cliffSpecs) {
    parts.push({
      geo: dome,
      position: [x, y, z],
      rotation: [0, rng() * TAU, 0],
      scale: [sx, sy, sz],
      color: cliffCols[c],
    });
  }
  // Lush rolling tops.
  const hillCols = ['#5d9f59', '#70b465', '#4f9055', '#84c06a'];
  const hillSpecs = [
    [-22, 6.4, 4, 19, 6.8, 14, 0],
    [6, 7.2, 5, 21, 7.6, 15, 1],
    [27, 6.0, 6, 15, 5.8, 12, 2],
    [-34, 5.0, 2, 10, 4.2, 10, 3],
    [38, 4.6, 6, 9, 3.8, 9, 1],
  ];
  for (const [x, y, z, sx, sy, sz, c] of hillSpecs) {
    parts.push({
      geo: dome,
      position: [x, y, z],
      rotation: [0, rng() * TAU, 0],
      scale: [sx, sy, sz],
      color: hillCols[c],
    });
  }
  // Sandy cove tucked on the right flank.
  parts.push({
    geo: dome,
    position: [35, -1.0, -4, ],
    rotation: [0, 0.3, 0],
    scale: [9, 2.0, 5],
    color: '#e7c695',
  });

  // Pine forest merged straight into the headland geometry.
  const spots = [
    [-30, 9.6, 4, 1.35],
    [-22, 11.8, 7, 1.5],
    [-14, 11.0, 3, 1.3],
    [-6, 12.8, 8, 1.55],
    [2, 13.4, 5, 1.45],
    [10, 12.6, 9, 1.5],
    [17, 11.4, 5, 1.35],
    [24, 10.2, 8, 1.3],
    [31, 8.7, 7, 1.2],
    [-38, 7.7, 3, 1.15],
    [38, 7.2, 5, 1.1],
    [-11, 12.4, 11, 1.4],
    [7, 13.2, 12, 1.55],
    [20, 10.4, 11, 1.35],
    [-26, 10.2, 11, 1.25],
  ];
  for (let i = 0; i < spots.length; i++) {
    const [x, y, z, s] = spots[i];
    const geo = pines[i % pines.length];
    parts.push({
      geo,
      position: [x + (rng() - 0.5) * 2, y, z],
      rotation: [0, rng() * TAU, 0],
      scale: s,
    });
  }
  // Low bushes & rocks to break the silhouette.
  for (let i = 0; i < 14; i++) {
    const x = -38 + rng() * 78;
    const z = 2 + rng() * 14;
    const y = 6.2 + rng() * 5.2;
    parts.push({
      geo: icoGeo(1),
      position: [x, y, z],
      rotation: [rng(), rng() * 3, rng()],
      scale: [1.2 + rng() * 1.2, 0.85 + rng() * 0.7, 1.1 + rng() * 1.1],
      color: ['#4c9558', '#62aa63', '#3e8452'][i % 3],
    });
  }
  for (let i = 0; i < 10; i++) {
    parts.push({
      geo: icoGeo(1),
      position: [-44 + i * 9.5 + rng() * 3, -1.5 + rng() * 1.2, -13 + rng() * 4],
      rotation: [rng(), rng() * 3, rng()],
      scale: [2.6 + rng() * 2.2, 1.8 + rng() * 1.8, 2.0 + rng() * 1.8],
      color: cliffCols[i % cliffCols.length],
    });
  }
  return mergeParts(parts, { vertexColors: true });
}

function makeMarkerTexture() {
  return makeCanvasTexture(
    128,
    256,
    (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = '#fff2d8';
      ctx.fillStyle = '#fff2d8';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      // Double chevron pointing forward along the lane.
      for (let i = 0; i < 2; i++) {
        const x = 38 + i * 44;
        ctx.lineWidth = 13;
        ctx.beginPath();
        ctx.moveTo(x, 56);
        ctx.lineTo(x + 36, 128);
        ctx.lineTo(x, 200);
        ctx.stroke();
      }
    },
    { repeat: false, anisotropy: 4 }
  );
}

// ---------------------------------------------------------------------------
// createWorld
// ---------------------------------------------------------------------------
export function createWorld(scene, renderer, options = {}) {
  const cur = clonePalette(PALETTES.sunset);
  let target = PALETTES.sunset;
  let mode = 'sunset';
  const scrollItems = [];
  const treeMeshes = [];
  const puddles = [];
  const dummy = new THREE.Object3D();
  const tmpVec = new THREE.Vector3();
  const glowTexture = makeGlowTexture();
  const rng = makeRandom(77031);

  scene.background = cur.skyHorizon.clone();
  scene.fog = new THREE.Fog(cur.skyHorizon.clone(), 58, 320);

  // -------------------------------------------------------------------------
  // Lights
  // -------------------------------------------------------------------------
  const hemi = new THREE.HemisphereLight(cur.hemiSky, cur.hemiGround, cur.hemiIntensity);
  scene.add(hemi);

  const sunLight = new THREE.DirectionalLight(cur.sunLight, cur.sunIntensity);
  sunLight.castShadow = true;
  const shadowSize = window.innerWidth < 760 ? 1024 : 2048;
  sunLight.shadow.mapSize.set(shadowSize, shadowSize);
  sunLight.shadow.camera.left = -8.5;
  sunLight.shadow.camera.right = 8.5;
  sunLight.shadow.camera.top = 8.5;
  sunLight.shadow.camera.bottom = -8.5;
  sunLight.shadow.camera.near = 0.5;
  sunLight.shadow.camera.far = 48;
  sunLight.shadow.bias = -0.00035;
  sunLight.shadow.normalBias = 0.025;
  sunLight.shadow.radius = 2.2;
  sunLight.target.position.set(0, 1.1, 0);
  scene.add(sunLight);
  scene.add(sunLight.target);

  const fillLight = new THREE.DirectionalLight(cur.fillColor, cur.fillIntensity);
  fillLight.position.set(6.5, 7.5, 9.0);
  scene.add(fillLight);

  // -------------------------------------------------------------------------
  // Sky dome, stars, sun and moon
  // -------------------------------------------------------------------------
  const skyGroup = new THREE.Group();
  scene.add(skyGroup);

  const skyUniforms = {
    uTop: { value: cur.skyTop.clone() },
    uMid: { value: cur.skyMid.clone() },
    uHorizon: { value: cur.skyHorizon.clone() },
    uBottom: { value: cur.skyBottom.clone() },
    uGlowColor: { value: cur.skyGlow.clone() },
    uGlowDir: { value: cur.sunDir.clone() },
    uGlowStrength: { value: cur.skyGlowStrength },
  };
  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    vertexShader: SKY_VERT,
    fragmentShader: SKY_FRAG,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    toneMapped: false,
  });
  const skyMesh = new THREE.Mesh(new THREE.SphereGeometry(540, 40, 26), skyMat);
  skyMesh.renderOrder = -10;
  skyMesh.frustumCulled = false;
  skyGroup.add(skyMesh);

  // Stars
  const starCount = 720;
  const starPos = new Float32Array(starCount * 3);
  const starSize = new Float32Array(starCount);
  const starPhase = new Float32Array(starCount);
  const starSpeed = new Float32Array(starCount);
  const starRng = makeRandom(40404);
  for (let i = 0; i < starCount; i++) {
    const az = starRng() * TAU;
    const y = 0.04 + Math.pow(starRng(), 0.72) * 0.96;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const rad = 500;
    starPos[i * 3] = Math.cos(az) * r * rad;
    starPos[i * 3 + 1] = y * rad;
    starPos[i * 3 + 2] = Math.sin(az) * r * rad;
    starSize[i] = 1.0 + Math.pow(starRng(), 3.0) * 2.8;
    starPhase[i] = starRng() * TAU;
    starSpeed[i] = 0.7 + starRng() * 2.2;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSize, 1));
  starGeo.setAttribute('aPhase', new THREE.BufferAttribute(starPhase, 1));
  starGeo.setAttribute('aSpeed', new THREE.BufferAttribute(starSpeed, 1));
  const starMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: cur.starOpacity },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
    },
    vertexShader: STAR_VERT,
    fragmentShader: STAR_FRAG,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
    fog: false,
    toneMapped: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  stars.frustumCulled = false;
  stars.renderOrder = -9;
  skyGroup.add(stars);

  function makeOrb(isMoon) {
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uDisc: { value: new THREE.Color(0xffffff) },
        uGlow: { value: new THREE.Color(0xffaa55) },
        uOpacity: { value: 1 },
        uIsMoon: { value: isMoon ? 1 : 0 },
      },
      vertexShader: ORB_VERT,
      fragmentShader: ORB_FRAG,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      fog: false,
      toneMapped: false,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    mesh.renderOrder = 2;
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  }
  const sunOrb = makeOrb(false);
  const moonOrb = makeOrb(true);
  const SUN_SCALE = 86;
  const MOON_SCALE = 60;
  sunOrb.scale.setScalar(SUN_SCALE);
  moonOrb.scale.setScalar(MOON_SCALE);

  // -------------------------------------------------------------------------
  // Clouds (slow low-poly puffs)
  // -------------------------------------------------------------------------
  const cloudMat = new THREE.MeshStandardMaterial({
    color: cur.cloud.clone(),
    emissive: cur.cloudEmissive.clone(),
    emissiveIntensity: 0.52,
    roughness: 1,
    metalness: 0,
    flatShading: true,
    transparent: true,
    opacity: cur.cloudOpacity,
    fog: false,
  });
  const clouds = [];
  const cloudRng = makeRandom(7021);
  const cloudSpecs = [
    [-153, 28, -72, 1.1, 0.8],
    [-152, 29, -35, 0.85, 0.55],
    [-96, 19, -92, 0.95, 0.75],
    [-36, 50, -150, 1.35, 0.72],
    [10, 38, -124, 1.55, 0.88],
    [62, 47, -150, 1.4, 0.64],
    [102, 30, -108, 1.15, 0.9],
    [144, 44, -178, 1.5, 0.62],
    [-18, 60, -194, 1.9, 0.55],
    [68, 24, -96, 0.9, 0.86],
    [-45, 37, 110, 1.35, 0.62],
    [55, 44, 125, 1.5, 0.55],
  ];
  for (let ci = 0; ci < cloudSpecs.length; ci++) {
    const [bx, y, z, scale, speed] = cloudSpecs[ci];
    // Merge each cloud's puffs into a single draw call.
    const group = new THREE.Group();
    const puffCount = 5 + Math.floor(cloudRng() * 3);
    const puffs = [];
    for (let p = 0; p < puffCount; p++) {
      const t = p / (puffCount - 1) - 0.5;
      const s = 2.3 + (1 - Math.abs(t) * 1.3) * 2.0 + cloudRng() * 0.8;
      puffs.push({
        geo: icoGeo(1),
        position: [
          t * 11 + (cloudRng() - 0.5) * 1.6,
          (cloudRng() - 0.3) * 1.6 + Math.cos(t * Math.PI) * 1.0,
          (cloudRng() - 0.5) * 2.8,
        ],
        rotation: [cloudRng() * 3, cloudRng() * 3, cloudRng() * 3],
        scale: [s * 1.28, s * 0.74, s],
      });
    }
    const puffMesh = new THREE.Mesh(mergeParts(puffs, { vertexColors: false }), cloudMat);
    group.add(puffMesh);
    group.position.set(bx, y, z);
    group.scale.setScalar(scale);
    scene.add(group);
    clouds.push({ group, baseX: bx, speed, y, z });
  }

  // -------------------------------------------------------------------------
  // Ocean + shore foam
  // -------------------------------------------------------------------------
  const oceanUniforms = {
    uTime: { value: 0 },
    uWaveAmp: { value: cur.waveAmp },
    uDeep: { value: cur.oceanDeep.clone() },
    uMid: { value: cur.oceanMid.clone() },
    uShallow: { value: cur.oceanShallow.clone() },
    uHorizon: { value: cur.oceanHorizon.clone() },
    uFoam: { value: cur.oceanFoam.clone() },
    uSpec: { value: cur.oceanSpec.clone() },
    uFogColor: { value: cur.skyHorizon.clone() },
    uSunDir: { value: cur.sunDir.clone() },
    uGlitter: { value: cur.oceanGlitter },
    uFogNear: { value: 58 },
    uFogFar: { value: 320 },
  };
  const oceanGeo = new THREE.PlaneGeometry(900, 430, 150, 96);
  oceanGeo.rotateX(-Math.PI / 2);
  const oceanMat = new THREE.ShaderMaterial({
    uniforms: oceanUniforms,
    vertexShader: OCEAN_VERT,
    fragmentShader: OCEAN_FRAG,
    fog: false,
    toneMapped: false,
  });
  const ocean = new THREE.Mesh(oceanGeo, oceanMat);
  ocean.position.set(0, -0.06, -5.72 - 215);
  ocean.frustumCulled = false;
  scene.add(ocean);

  const foamUniforms = {
    uTime: { value: 0 },
    uFoam: { value: cur.oceanFoam.clone() },
    uOpacity: { value: 0.88 },
  };
  const foamGeo = new THREE.PlaneGeometry(700, 2.5, 130, 4);
  foamGeo.rotateX(-Math.PI / 2);
  const foamMat = new THREE.ShaderMaterial({
    uniforms: foamUniforms,
    vertexShader: FOAM_VERT,
    fragmentShader: FOAM_FRAG,
    transparent: true,
    depthWrite: false,
    fog: false,
    toneMapped: false,
  });
  const foamMesh = new THREE.Mesh(foamGeo, foamMat);
  foamMesh.position.set(0, 0.032, -6.82);
  foamMesh.renderOrder = 1;
  scene.add(foamMesh);

  // -------------------------------------------------------------------------
  // Environment root
  // -------------------------------------------------------------------------
  const env = new THREE.Group();
  scene.add(env);

  // ---- Boardwalk / road ----
  const woodTex = makeWoodTexture();
  woodTex.repeat.set(700 / WOOD_TILE, 1);
  woodTex.offset.x = 0;
  const roadMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    roughness: 0.82,
    metalness: 0.0,
    color: 0xffffff,
  });
  const roadGeo = new THREE.PlaneGeometry(700, ROAD_HALF * 2, 1, 1);
  roadGeo.rotateX(-Math.PI / 2);
  const road = new THREE.Mesh(roadGeo, roadMat);
  road.position.set(0, 0.038, 0);
  road.receiveShadow = true;
  env.add(road);

  // Edge beams and ocean-side fascia.
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x7a4d30, roughness: 0.82 });
  const edgeOcean = new THREE.Mesh(new THREE.BoxGeometry(700, 0.13, 0.2), darkWoodMat);
  edgeOcean.position.set(0, 0.005, -ROAD_HALF - 0.02);
  env.add(edgeOcean);
  const edgeLand = new THREE.Mesh(new THREE.BoxGeometry(700, 0.09, 0.18), darkWoodMat);
  edgeLand.position.set(0, 0.012, ROAD_HALF + 0.02);
  env.add(edgeLand);
  const fascia = new THREE.Mesh(new THREE.BoxGeometry(700, 0.38, 0.12), new THREE.MeshStandardMaterial({ color: 0x6a422a, roughness: 0.86 }));
  fascia.position.set(0, -0.17, -ROAD_HALF - 0.2);
  env.add(fascia);

  // Painted cream edge lines.
  const laneMat = new THREE.MeshStandardMaterial({ color: 0xfff0d2, roughness: 0.7, metalness: 0.0 });
  for (const z of [-2.86, 2.86]) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(700, 0.008, 0.095), laneMat);
    line.position.set(0, 0.047, z);
    line.receiveShadow = true;
    env.add(line);
  }

  // Center dashes (one instanced mesh, looping with distance).
  const dashCount = Math.floor(SPAN / DASH_SPACING);
  const dashBases = new Float32Array(dashCount);
  for (let i = 0; i < dashCount; i++) dashBases[i] = -HALF + i * DASH_SPACING + 0.4;
  const dashMesh = makeInstanced(new THREE.BoxGeometry(1.15, 0.008, 0.12), laneMat, dashCount);
  dashMesh.receiveShadow = true;
  env.add(dashMesh);

  // Chevron lane markers that scroll with the scenery.
  const markerTex = makeMarkerTexture();
  const markerMat = new THREE.MeshBasicMaterial({
    map: markerTex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    toneMapped: false,
  });
  const markerGeo = new THREE.PlaneGeometry(0.72, 1.45);
  markerGeo.rotateX(-Math.PI / 2);
  for (let i = 0; i < 7; i++) {
    const m = new THREE.Mesh(markerGeo, markerMat);
    m.position.y = 0.052;
    m.position.z = (i % 2 === 0 ? 1 : -1) * 1.45;
    env.add(m);
    addScroll(m, -HALF + 9 + i * 31.5);
  }

  // Beach sand strip.
  const sandTex = makeSandTexture();
  sandTex.repeat.set(700 / 6, 1);
  const sandMat = new THREE.MeshStandardMaterial({ map: sandTex, roughness: 0.95, metalness: 0 });
  const sandGeo = new THREE.PlaneGeometry(700, 2.95);
  sandGeo.rotateX(-Math.PI / 2);
  const sand = new THREE.Mesh(sandGeo, sandMat);
  sand.position.set(0, 0.012, -5.12);
  sand.receiveShadow = true;
  env.add(sand);

  // Grass meadow + sandy shoulder.
  const grassTex = makeGrassTexture();
  grassTex.repeat.set(700 / GRASS_TILE, 84 / 12);
  const grassMat = new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.95, metalness: 0 });
  const grassGeo = new THREE.PlaneGeometry(700, 86);
  grassGeo.rotateX(-Math.PI / 2);
  const grass = new THREE.Mesh(grassGeo, grassMat);
  grass.position.set(0, 0.01, ROAD_HALF + 0.1 + 43);
  grass.receiveShadow = true;
  env.add(grass);

  const shoulderMat = new THREE.MeshStandardMaterial({ color: 0xe6c592, roughness: 0.95 });
  const shoulder = new THREE.Mesh(new THREE.PlaneGeometry(700, 0.72), shoulderMat);
  shoulder.rotation.x = -Math.PI / 2;
  shoulder.position.set(0, 0.022, ROAD_HALF + 0.38);
  shoulder.receiveShadow = true;
  env.add(shoulder);

  // ---- Shared low-poly materials ----
  const lowPolyMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.88,
    metalness: 0,
    flatShading: true,
  });
  const palmMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.82,
    metalness: 0,
    flatShading: true,
    side: THREE.DoubleSide,
  });
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0xd9b98a, roughness: 0.92 });

  // ---- Rope fence (instanced posts + sagging ropes) ----
  const postCount = Math.ceil(SPAN / POST_SPACING);
  const postBases = new Float32Array(postCount);
  for (let i = 0; i < postCount; i++) postBases[i] = -HALF + i * POST_SPACING + 0.8;
  const postGeo = mergeParts(
    [
      { geo: new THREE.CylinderGeometry(0.062, 0.082, 0.84, 8), position: [0, 0.42, 0], color: '#7e5539' },
      { geo: new THREE.SphereGeometry(0.088, 10, 6), position: [0, 0.86, 0], color: '#926746' },
      { geo: new THREE.TorusGeometry(0.074, 0.015, 5, 10), position: [0, 0.64, 0], rotation: [Math.PI / 2, 0, 0], color: '#5d3e2a' },
      { geo: new THREE.TorusGeometry(0.086, 0.018, 5, 10), position: [0, 0.11, 0], rotation: [Math.PI / 2, 0, 0], color: '#5a3a26' },
    ],
    { vertexColors: true }
  );
  const postMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, flatShading: true });
  const postMesh = makeInstanced(postGeo, postMat, postCount);
  postMesh.castShadow = true;
  postMesh.receiveShadow = true;
  env.add(postMesh);

  const ropeGeo = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.7, 0),
      new THREE.Vector3(POST_SPACING * 0.3, 0.58, 0),
      new THREE.Vector3(POST_SPACING * 0.68, 0.58, 0),
      new THREE.Vector3(POST_SPACING, 0.7, 0),
    ]),
    14,
    0.018,
    5,
    false
  );
  const ropeMesh = makeInstanced(ropeGeo, ropeMat, postCount);
  ropeMesh.castShadow = true;
  env.add(ropeMesh);

  // ---- Vintage seaside lamps ----
  const lampBases = [];
  for (let x = -HALF + 4.5; x < HALF; x += LAMP_SPACING) lampBases.push(x);
  const lampMetalMat = new THREE.MeshStandardMaterial({ color: 0x214c50, roughness: 0.4, metalness: 0.62 });
  const lampGlassMat = new THREE.MeshStandardMaterial({
    color: 0xffe6b0,
    emissive: 0xffb85e,
    emissiveIntensity: 0.2,
    roughness: 0.22,
    metalness: 0.0,
  });
  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 3.05, 0),
    new THREE.Vector3(0, 3.46, -0.08),
    new THREE.Vector3(0, 3.58, -0.4),
    new THREE.Vector3(0, 3.42, -0.72),
    new THREE.Vector3(0, 3.22, -0.74),
  ]);
  const lampGeo = mergeParts([
    { geo: new THREE.CylinderGeometry(0.19, 0.24, 0.14, 10), position: [0, 0.07, 0] },
    { geo: new THREE.CylinderGeometry(0.12, 0.16, 0.22, 10), position: [0, 0.25, 0] },
    { geo: new THREE.CylinderGeometry(0.05, 0.07, 2.72, 8), position: [0, 1.72, 0] },
    { geo: new THREE.TorusGeometry(0.078, 0.028, 6, 12), position: [0, 0.46, 0], rotation: [Math.PI / 2, 0, 0] },
    { geo: new THREE.TorusGeometry(0.062, 0.022, 6, 12), position: [0, 2.88, 0], rotation: [Math.PI / 2, 0, 0] },
    { geo: new THREE.TubeGeometry(armCurve, 16, 0.042, 6, false) },
    { geo: new THREE.ConeGeometry(0.24, 0.16, 10, 1, true), position: [0, 3.14, -0.74] },
    { geo: new THREE.CylinderGeometry(0.075, 0.095, 0.05, 10), position: [0, 3.23, -0.74] },
    { geo: new THREE.CylinderGeometry(0.06, 0.16, 0.1, 10), position: [0, 3.01, -0.74] },
    { geo: new THREE.OctahedronGeometry(0.055, 0), position: [0, 2.93, -0.74] },
  ]);
  const lampGlassGeo = new THREE.CylinderGeometry(0.105, 0.135, 0.23, 10);
  const lampGlowMat = new THREE.SpriteMaterial({
    map: glowTexture,
    color: 0xffcf7e,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: true,
    fog: false,
    toneMapped: false,
  });
  const poles = [];
  for (let i = 0; i < lampBases.length; i++) {
    const g = new THREE.Group();
    const pole = new THREE.Mesh(lampGeo, lampMetalMat);
    pole.castShadow = true;
    g.add(pole);
    const glass = new THREE.Mesh(lampGlassGeo, lampGlassMat);
    glass.position.set(0, 3.08, -0.74);
    g.add(glass);
    const glow = new THREE.Sprite(lampGlowMat);
    glow.position.set(0, 3.08, -0.74);
    glow.scale.set(2.1, 2.1, 1);
    g.add(glow);
    g.position.set(0, 0.03, 5.3);
    env.add(g);
    addScroll(g, lampBases[i]);
    poles.push(g);
  }

  // ---- Puddles (trigger little splashes when the front wheel crosses) ----
  const puddleMat = new THREE.MeshStandardMaterial({
    color: 0x8fd6e8,
    emissive: 0x2a657d,
    emissiveIntensity: 0.3,
    roughness: 0.05,
    metalness: 0.25,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
  });
  const puddleGeo = new THREE.CircleGeometry(1, 22);
  puddleGeo.rotateX(-Math.PI / 2);
  const puddleBases = [9, 27, 49, 73, 101, -18, -58, -92];
  puddleBases.forEach((bx, i) => {
    const p = new THREE.Mesh(puddleGeo, puddleMat);
    p.position.set(0, 0.05, i % 2 === 0 ? -0.08 : 0.09);
    p.scale.set(0.72 + (i % 3) * 0.14, 1, 0.27 + (i % 2) * 0.05);
    p.renderOrder = 0;
    env.add(p);
    const item = addScroll(p, bx);
    item.puddle = true;
    puddles.push(item);
  });

  // ---- Vegetation ----
  const pineGeos = [makePineGeometry(11), makePineGeometry(29), makePineGeometry(47), makePineGeometry(83)];
  const cypressGeos = [makeCypressGeometry(101), makeCypressGeometry(202)];
  const palmGeos = [makePalmGeometry(301), makePalmGeometry(407)];
  const bushGeos = [makeBushGeometry(501), makeBushGeometry(502), makeBushGeometry(503)];
  const flowerGeos = [11, 22, 33, 44, 55, 66].map((s) => makeFlowerPatchGeometry(s));
  const rockGeos = [
    makeRockGeometry(701, '#8c807c'),
    makeRockGeometry(702, '#a08676'),
    makeRockGeometry(703, '#7c7a82'),
  ];

  function addTree(geo, baseX, z, scale, rotY, material) {
    const m = new THREE.Mesh(geo, material);
    m.position.set(0, 0.03, z);
    m.rotation.y = rotY;
    m.scale.setScalar(scale);
    m.castShadow = true;
    m.receiveShadow = true;
    env.add(m);
    addScroll(m, baseX);
    treeMeshes.push(m);
    return m;
  }

  // Hand-placed foreground palms & pines along the road edge.
  const heroSpecs = [
    ['palm', -22, 6.6, 1.02],
    ['palm', -47, 7.3, 0.94],
    ['palm', -76, 6.3, 1.06],
    ['palm', -102, 7.0, 0.9],
    ['palm', -132, 6.7, 0.98],
    ['pine', -34, 7.6, 1.0],
    ['pine', -62, 8.4, 1.12],
    ['cypress', -88, 9.1, 1.05],
  ];
  for (const [kind, bx, z, s] of heroSpecs) {
    if (kind === 'palm') addTree(palmGeos[Math.abs(Math.round(bx)) % palmGeos.length], bx, z, s, rng() * TAU, palmMat);
    else if (kind === 'pine') addTree(pineGeos[Math.abs(Math.round(bx)) % pineGeos.length], bx, z, s, rng() * TAU, lowPolyMat);
    else addTree(cypressGeos[0], bx, z, s, rng() * TAU, lowPolyMat);
  }

  // Organic mid-ground palms, pines, cypresses.
  for (let i = 0; i < 10; i++) {
    const bx = -HALF + 9 + i * (SPAN / 10) + randRange(rng, -4, 4);
    addTree(palmGeos[i % palmGeos.length], bx, randRange(rng, 7.0, 14.0), randRange(rng, 0.82, 1.12), rng() * TAU, palmMat);
  }
  for (let i = 0; i < 20; i++) {
    const bx = -HALF + 4 + i * (SPAN / 20) + randRange(rng, -3.5, 3.5);
    const farRow = i % 2 === 0;
    const z = farRow ? randRange(rng, 16, 34) : randRange(rng, 9.5, 15);
    const sc = farRow ? randRange(rng, 1.12, 1.55) : randRange(rng, 0.86, 1.18);
    addTree(pineGeos[(i + 1) % pineGeos.length], bx, z, sc, rng() * TAU, lowPolyMat);
  }
  for (let i = 0; i < 8; i++) {
    const bx = -HALF + 14 + i * (SPAN / 8) + randRange(rng, -5, 5);
    addTree(cypressGeos[i % cypressGeos.length], bx, randRange(rng, 9.5, 24), randRange(rng, 0.85, 1.2), rng() * TAU, lowPolyMat);
  }
  for (let i = 0; i < 30; i++) {
    const bx = -HALF + rng() * SPAN;
    const z = i % 4 === 0 ? randRange(rng, 16, 30) : randRange(rng, 4.7, 10.5);
    const m = new THREE.Mesh(bushGeos[i % bushGeos.length], lowPolyMat);
    m.position.set(0, 0.03, z);
    m.rotation.y = rng() * TAU;
    m.scale.setScalar(randRange(rng, 0.65, 1.25));
    m.castShadow = true;
    m.receiveShadow = true;
    env.add(m);
    addScroll(m, bx);
  }
  for (let i = 0; i < 30; i++) {
    const bx = -HALF + 4 + i * (SPAN / 30) + randRange(rng, -2.6, 2.6);
    const z = randRange(rng, 4.55, 9.4);
    const m = new THREE.Mesh(flowerGeos[i % flowerGeos.length], lowPolyMat);
    m.position.set(0, 0.035, z);
    m.rotation.y = rng() * TAU;
    m.scale.setScalar(randRange(rng, 0.8, 1.3));
    env.add(m);
    addScroll(m, bx);
  }

  // Shore rocks and sea stacks (one draw call each).
  for (let i = 0; i < 26; i++) {
    const bx = -HALF + 4 + i * (SPAN / 26) + randRange(rng, -3, 3);
    const big = i % 5 === 0;
    const z = big ? randRange(rng, -13.5, -8.5) : randRange(rng, -6.5, -4.45);
    const m = new THREE.Mesh(rockGeos[i % rockGeos.length], lowPolyMat);
    const sx = big ? randRange(rng, 1.1, 1.9) : randRange(rng, 0.28, 0.62);
    const sy = big ? randRange(rng, 1.4, 2.5) : randRange(rng, 0.3, 0.62);
    const sz = big ? randRange(rng, 0.9, 1.6) : randRange(rng, 0.3, 0.58);
    m.position.set(0, big ? -0.15 : 0.03, z);
    m.scale.set(sx, sy, sz);
    m.rotation.y = rng() * TAU;
    m.castShadow = true;
    m.receiveShadow = true;
    env.add(m);
    addScroll(m, bx);
  }

  // ---- Rolling hill chunks ----
  const hillChunkCount = 10;
  for (let i = 0; i < hillChunkCount; i++) {
    const geo = makeHillChunkGeometry(900 + i * 17);
    const m = new THREE.Mesh(geo, lowPolyMat);
    m.position.y = 0.0;
    m.receiveShadow = false;
    env.add(m);
    addScroll(m, -HALF + i * 22 + 11);
  }

  // -------------------------------------------------------------------------
  // Distant left headland (static, hazy, pine-covered). Gives the default
  // three-quarter camera a lush green wall on the left side of the sunset.
  // -------------------------------------------------------------------------
  const headlandGeo = makeLeftHeadlandGeometry(pineGeos);
  const headland = new THREE.Mesh(headlandGeo, lowPolyMat);
  headland.position.set(-112, -0.25, -34);
  headland.rotation.y = 0.16;
  scene.add(headland);

  // Far hazy islands for horizon depth.
  const farLandMat = new THREE.MeshBasicMaterial({ color: cur.farHaze.clone(), fog: true });
  const farLandGeos = [
    mergeParts(
      [
        { geo: new THREE.SphereGeometry(1, 10, 6, 0, TAU, 0, Math.PI / 2), position: [0, 0, 0], scale: [58, 16, 24] },
        { geo: new THREE.SphereGeometry(1, 10, 6, 0, TAU, 0, Math.PI / 2), position: [46, 0, 5], scale: [38, 12, 20] },
        { geo: new THREE.SphereGeometry(1, 10, 6, 0, TAU, 0, Math.PI / 2), position: [-44, 0, 2], scale: [34, 9, 18] },
      ],
      { vertexColors: false }
    ),
    mergeParts(
      [
        { geo: new THREE.SphereGeometry(1, 10, 6, 0, TAU, 0, Math.PI / 2), position: [0, 0, 0], scale: [52, 20, 22] },
        { geo: new THREE.SphereGeometry(1, 10, 6, 0, TAU, 0, Math.PI / 2), position: [-40, 0, 5], scale: [36, 13, 18] },
      ],
      { vertexColors: false }
    ),
  ];
  const farIslandA = new THREE.Mesh(farLandGeos[0], farLandMat);
  farIslandA.position.set(-232, -0.4, -144);
  farIslandA.rotation.y = 0.25;
  scene.add(farIslandA);
  const farIslandB = new THREE.Mesh(farLandGeos[1], farLandMat);
  farIslandB.position.set(-128, -0.4, -232);
  farIslandB.rotation.y = -0.15;
  scene.add(farIslandB);

  // -------------------------------------------------------------------------
  // Mainland headland + striped lighthouse on a small island
  // -------------------------------------------------------------------------
  const islandGroup = new THREE.Group();
  islandGroup.position.copy(ISLAND_POS);
  scene.add(islandGroup);

  const islandParts = [];
  const domeGeo = new THREE.SphereGeometry(1, 11, 6, 0, TAU, 0, Math.PI / 2);
  islandParts.push(
    { geo: domeGeo, position: [0, -0.55, 0], rotation: [0, 0.3, 0], scale: [10.8, 5.0, 8.8], color: '#8d6d5d' },
    { geo: domeGeo, position: [-5.4, -0.6, 1.8], rotation: [0, 1.2, 0], scale: [6.8, 3.8, 6.2], color: '#76635d' },
    { geo: domeGeo, position: [5.0, -0.6, 2.4], rotation: [0, 2.1, 0], scale: [5.8, 3.4, 5.2], color: '#9a7763' },
    { geo: domeGeo, position: [-1.5, 1.7, 0.2], rotation: [0, 0.7, 0], scale: [9.2, 2.6, 7.4], color: '#5f9d5a' },
    { geo: domeGeo, position: [-5.0, 1.3, 2.2], rotation: [0, 1.7, 0], scale: [4.4, 1.6, 3.9], color: '#6eb065' },
    { geo: domeGeo, position: [4.6, 1.1, 2.5], rotation: [0, 0.2, 0], scale: [3.9, 1.4, 3.5], color: '#4f8f56' }
  );
  // Coastal rocks and small pines on the island.
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * TAU + 0.3;
    islandParts.push({
      geo: icoGeo(1),
      position: [Math.cos(a) * (9.6 + (i % 3) * 0.8), -0.5, Math.sin(a) * (7.7 + (i % 2) * 0.8)],
      rotation: [rng() * 2, rng() * 3, rng() * 2],
      scale: [1.2 + rng() * 1.5, 0.9 + rng() * 0.9, 1.0 + rng() * 1.2],
      color: ['#82695f', '#957565', '#6f615e'][i % 3],
    });
  }
  const islandTrees = [
    [-6.0, 2.7, 1.5, 0.72],
    [5.3, 2.35, 1.5, 0.64],
    [-2.6, 3.6, 3.1, 0.6],
    [3.9, 2.4, 4.2, 0.56],
    [-7.6, 2.0, 3.6, 0.58],
  ];
  for (let i = 0; i < islandTrees.length; i++) {
    const [x, y, z, s] = islandTrees[i];
    islandParts.push({
      geo: pineGeos[i % pineGeos.length],
      position: [x, y, z],
      rotation: [0, rng() * TAU, 0],
      scale: s,
    });
  }
  const islandMesh = new THREE.Mesh(mergeParts(islandParts, { vertexColors: true }), lowPolyMat);
  islandGroup.add(islandMesh);

  // Lighthouse tower.
  const lighthouse = new THREE.Group();
  lighthouse.position.set(0, 3.95, 0);
  islandGroup.add(lighthouse);
  const towerParts = [
    { geo: new THREE.CylinderGeometry(1.5, 1.75, 0.55, 10), position: [0, 0.275, 0], color: '#91796a' },
  ];
  const bandH = 1.2;
  for (let i = 0; i < 6; i++) {
    const r0 = lerp(1.14, 0.72, i / 6);
    const r1 = lerp(1.14, 0.72, (i + 1) / 6);
    towerParts.push({
      geo: new THREE.CylinderGeometry(r1, r0, bandH, 22, 1, false),
      position: [0, 0.55 + bandH * i + bandH / 2, 0],
      color: i % 2 === 0 ? '#fff2dc' : '#e5523f',
    });
  }
  const deckY = 0.55 + bandH * 6;
  towerParts.push(
    { geo: new THREE.CylinderGeometry(1.08, 1.02, 0.18, 18), position: [0, deckY + 0.09, 0], color: '#254450' },
    { geo: new THREE.TorusGeometry(1.0, 0.055, 6, 22), position: [0, deckY + 0.58, 0], rotation: [Math.PI / 2, 0, 0], color: '#f3e3c8' }
  );
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    towerParts.push({
      geo: new THREE.CylinderGeometry(0.035, 0.035, 0.56, 5),
      position: [Math.cos(a) * 1.0, deckY + 0.31, Math.sin(a) * 1.0],
      color: '#f3e3c8',
    });
  }
  const lanternY = deckY + 0.18 + 0.46;
  towerParts.push(
    { geo: new THREE.CylinderGeometry(0.63, 0.63, 0.12, 16), position: [0, deckY + 0.24, 0], color: '#254450' },
    { geo: new THREE.ConeGeometry(0.88, 0.78, 18, 1, false), position: [0, lanternY + 0.46 + 0.39, 0], color: '#d94b3c' },
    { geo: new THREE.SphereGeometry(0.12, 10, 8), position: [0, lanternY + 0.46 + 0.86, 0], color: '#f1c063' },
    { geo: new THREE.ConeGeometry(0.08, 0.36, 8), position: [0, lanternY + 0.46 + 1.08, 0], color: '#f1c063' }
  );
  // Lantern mullions.
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    towerParts.push({
      geo: new THREE.BoxGeometry(0.055, 0.9, 0.055),
      position: [Math.cos(a) * 0.6, lanternY, Math.sin(a) * 0.6],
      color: '#254450',
    });
  }
  const towerMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.05 });
  const towerMesh = new THREE.Mesh(mergeParts(towerParts, { vertexColors: true }), towerMat);
  lighthouse.add(towerMesh);

  const lanternMat = new THREE.MeshStandardMaterial({
    color: 0xffe9b8,
    emissive: 0xffb85c,
    emissiveIntensity: 0.2,
    roughness: 0.18,
    transparent: true,
    opacity: 0.9,
  });
  const lanternMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.88, 16), lanternMat);
  lanternMesh.position.set(0, lanternY, 0);
  lighthouse.add(lanternMesh);

  // Rotating volumetric beams.
  const beamGeo = new THREE.ConeGeometry(3.1, 30, 24, 1, true);
  beamGeo.translate(0, -15, 0);
  beamGeo.rotateZ(Math.PI / 2);
  const beamMat = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: cur.beamColor.clone() }, uOpacity: { value: cur.beamOpacity } },
    vertexShader: BEAM_VERT,
    fragmentShader: BEAM_FRAG,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    fog: false,
    toneMapped: false,
  });
  const beamGroup = new THREE.Group();
  beamGroup.position.set(0, lanternY, 0);
  const beamA = new THREE.Mesh(beamGeo, beamMat);
  const beamB = new THREE.Mesh(beamGeo, beamMat);
  beamB.rotation.y = Math.PI;
  beamA.renderOrder = 3;
  beamB.renderOrder = 3;
  beamGroup.add(beamA, beamB);
  lighthouse.add(beamGroup);

  const lanternGlowMat = new THREE.SpriteMaterial({
    map: glowTexture,
    color: 0xffd48d,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: true,
    fog: false,
    toneMapped: false,
  });
  const lanternGlow = new THREE.Sprite(lanternGlowMat);
  lanternGlow.position.set(0, lanternY, 0);
  lanternGlow.scale.set(7.5, 7.5, 1);
  lighthouse.add(lanternGlow);

  const lanternLight = new THREE.PointLight(0xffc57a, 0, 42, 2);
  lanternLight.position.set(0, lanternY, 0);
  lighthouse.add(lanternLight);

  // -------------------------------------------------------------------------
  // Sailboats
  // -------------------------------------------------------------------------
  const boats = [];
  function makeSailboat({ hull, mainSail, jib, trim, stripe }) {
    const g = new THREE.Group();
    // Hull from a side profile extruded across the beam.
    const hullShape = new THREE.Shape();
    hullShape.moveTo(-2.0, 0.55);
    hullShape.quadraticCurveTo(-1.85, 0.02, -1.25, -0.22);
    hullShape.quadraticCurveTo(0.0, -0.38, 1.25, -0.2);
    hullShape.quadraticCurveTo(1.95, 0.03, 2.45, 0.68);
    hullShape.lineTo(1.2, 0.6);
    hullShape.lineTo(-1.2, 0.6);
    hullShape.closePath();
    const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
      depth: 0.95,
      bevelEnabled: true,
      bevelSize: 0.08,
      bevelThickness: 0.08,
      bevelSegments: 2,
      curveSegments: 6,
    });
    hullGeo.translate(0, 0, -0.475);
    const hullMat = new THREE.MeshStandardMaterial({ color: hull, roughness: 0.55, metalness: 0.05, flatShading: true });
    const hullMesh = new THREE.Mesh(hullGeo, hullMat);
    g.add(hullMesh);
    // Deck / gunwale.
    const deck = new THREE.Mesh(
      new THREE.BoxGeometry(3.15, 0.08, 0.86),
      new THREE.MeshStandardMaterial({ color: trim, roughness: 0.7 })
    );
    deck.position.set(-0.05, 0.6, 0);
    g.add(deck);
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 0.3, 0.55),
      new THREE.MeshStandardMaterial({ color: trim, roughness: 0.7 })
    );
    cabin.position.set(-0.55, 0.78, 0);
    g.add(cabin);

    // Mast & boom.
    const mastMat = new THREE.MeshStandardMaterial({ color: 0x8b603f, roughness: 0.7 });
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 4.25, 7), mastMat);
    mast.position.set(0.25, 2.72, 0);
    g.add(mast);
    const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.35, 6), mastMat);
    boom.rotation.z = Math.PI / 2 - 0.08;
    boom.position.set(-0.86, 1.42, 0);
    g.add(boom);

    // Curved sails (double sided).
    function sailGeometry(pts, bulge) {
      const [a, b, c, mid] = pts;
      const positions = [a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, mid.x, mid.y, mid.z];
      // Add a second ring of vertices so the sail has a soft billow.
      const abm = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5).lerp(mid, 0.55);
      abm.z += bulge;
      const acm = new THREE.Vector3().addVectors(a, c).multiplyScalar(0.5).lerp(mid, 0.45);
      acm.z += bulge;
      const bcm = new THREE.Vector3().addVectors(b, c).multiplyScalar(0.5).lerp(mid, 0.45);
      bcm.z += bulge;
      const p = [
        a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z,
        abm.x, abm.y, abm.z, acm.x, acm.y, acm.z, bcm.x, bcm.y, bcm.z,
      ];
      const idx = [0, 1, 3, 0, 3, 4, 1, 2, 5, 1, 5, 3, 2, 0, 4, 2, 4, 5, 3, 5, 4];
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      return geo;
    }
    const mainGeo = sailGeometry(
      [
        new THREE.Vector3(0.3, 4.65, 0),
        new THREE.Vector3(0.34, 1.5, 0),
        new THREE.Vector3(-1.85, 1.52, 0),
        new THREE.Vector3(-0.55, 2.85, -0.36),
      ],
      0.16
    );
    const sailMat = new THREE.MeshStandardMaterial({
      color: mainSail,
      roughness: 0.85,
      side: THREE.DoubleSide,
      flatShading: false,
    });
    const mainMesh = new THREE.Mesh(mainGeo, sailMat);
    g.add(mainMesh);
    const jibGeo = sailGeometry(
      [
        new THREE.Vector3(0.28, 4.25, 0),
        new THREE.Vector3(0.35, 1.25, 0),
        new THREE.Vector3(2.1, 0.9, 0),
        new THREE.Vector3(0.9, 2.25, -0.28),
      ],
      0.12
    );
    const jibMat = new THREE.MeshStandardMaterial({
      color: jib,
      roughness: 0.85,
      side: THREE.DoubleSide,
    });
    g.add(new THREE.Mesh(jibGeo, jibMat));
    // Sail stripe.
    const stripeGeo = new THREE.PlaneGeometry(1.7, 0.2);
    const stripeMat = new THREE.MeshStandardMaterial({ color: stripe, roughness: 0.8, side: THREE.DoubleSide });
    const stripeMesh = new THREE.Mesh(stripeGeo, stripeMat);
    stripeMesh.position.set(-0.75, 2.3, -0.19);
    stripeMesh.rotation.z = -0.02;
    g.add(stripeMesh);
    // Pennant at the mast top.
    const flagShape = new THREE.Shape();
    flagShape.moveTo(0, 0.16);
    flagShape.lineTo(-0.62, 0.02);
    flagShape.lineTo(0, -0.14);
    flagShape.closePath();
    const pennant = new THREE.Mesh(
      new THREE.ShapeGeometry(flagShape),
      new THREE.MeshStandardMaterial({ color: stripe, roughness: 0.8, side: THREE.DoubleSide })
    );
    pennant.position.set(0.26, 4.84, 0);
    g.add(pennant);
    return g;
  }

  const boatSpecs = [
    { pos: [-32, -27], scale: 1.02, rotY: 0.22, hull: '#e65b4a', mainSail: '#fff0d4', jib: '#ffc659', trim: '#f6e0bc', stripe: '#1d9aa4', phase: 0.3 },
    { pos: [-36, -56], scale: 1.28, rotY: -0.28, hull: '#1b93a1', mainSail: '#fff1d8', jib: '#f26b52', trim: '#f5deb7', stripe: '#f6b84a', phase: 1.9 },
    { pos: [-55, -38], scale: 1.06, rotY: 0.12, hull: '#f0b647', mainSail: '#fff5e4', jib: '#39a6ae', trim: '#f8e7c6', stripe: '#e95743', phase: 3.2 },
  ];
  const boatMats = [];
  for (const spec of boatSpecs) {
    const boat = makeSailboat(spec);
    boat.scale.setScalar(spec.scale);
    boat.rotation.y = spec.rotY;
    boat.position.set(spec.pos[0], -0.02, spec.pos[1]);
    boat.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = false;
        if (o.material && o.material.isMeshStandardMaterial) {
          o.material.fog = true;
          boatMats.push(o.material);
        }
      }
    });
    scene.add(boat);
    boats.push({ group: boat, baseY: -0.02, phase: spec.phase, rotY: spec.rotY });
  }

  // -------------------------------------------------------------------------
  // Gulls
  // -------------------------------------------------------------------------
  const gulls = [];
  const gullWhite = new THREE.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.8, flatShading: true });
  const gullGrey = new THREE.MeshStandardMaterial({ color: 0x8fa1b3, roughness: 0.8, flatShading: true });
  const gullDark = new THREE.MeshStandardMaterial({ color: 0x3e4a58, roughness: 0.8, flatShading: true });
  const gullBeak = new THREE.MeshStandardMaterial({ color: 0xffa63c, roughness: 0.6 });
  function makeGull() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), gullWhite);
    body.scale.set(0.42, 0.16, 0.17);
    g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), gullWhite);
    head.position.set(0.4, 0.08, 0);
    g.add(head);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.16, 5), gullBeak);
    beak.rotation.z = -Math.PI / 2;
    beak.position.set(0.56, 0.06, 0);
    g.add(beak);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.34, 4), gullGrey);
    tail.rotation.z = Math.PI / 2;
    tail.scale.z = 1.6;
    tail.position.set(-0.45, 0.01, 0);
    g.add(tail);
    const wingGeo = new THREE.BufferGeometry();
    const wp = new Float32Array([0.16, 0, 0, -0.18, 0, 0, 0.02, 0.04, 0.72, -0.24, 0.02, 0.5]);
    wingGeo.setAttribute('position', new THREE.BufferAttribute(wp, 3));
    wingGeo.setIndex([0, 1, 2, 1, 3, 2]);
    wingGeo.computeVertexNormals();
    const wingR = new THREE.Mesh(wingGeo, gullWhite);
    const wingL = new THREE.Mesh(wingGeo, gullWhite);
    wingL.scale.z = -1;
    const tipR = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.3, 4), gullDark);
    tipR.rotation.z = -Math.PI / 2;
    tipR.position.set(-0.08, 0.02, 0.78);
    const tipL = tipR.clone();
    tipL.position.z = -0.78;
    const wingRPivot = new THREE.Group();
    const wingLPivot = new THREE.Group();
    wingRPivot.add(wingR, tipR);
    wingLPivot.add(wingL, tipL);
    g.add(wingRPivot, wingLPivot);
    g.scale.setScalar(1.25);
    return { group: g, wingR: wingRPivot, wingL: wingLPivot };
  }
  const gullSpecs = [
    { c: [-16, 9.2, -22], rx: 14, rz: 8, speed: 0.24, phase: 0.2, yAmp: 1.1 },
    { c: [-30, 11.5, -32], rx: 18, rz: 10, speed: -0.19, phase: 2.1, yAmp: 1.6 },
    { c: [-2, 8.2, -16], rx: 10, rz: 6, speed: 0.3, phase: 4.0, yAmp: 0.8 },
    { c: [-58, 13.5, -44], rx: 20, rz: 9, speed: 0.16, phase: 5.3, yAmp: 1.4 },
  ];
  for (const spec of gullSpecs) {
    const gull = makeGull();
    scene.add(gull.group);
    gulls.push({ ...gull, ...spec });
  }

  // -------------------------------------------------------------------------
  // Scrolling helpers
  // -------------------------------------------------------------------------
  function addScroll(obj, baseX) {
    const item = { obj, baseX };
    obj.position.x = wrapCentered(baseX, SPAN);
    scrollItems.push(item);
    return item;
  }

  function updateInstances(mesh, bases, distance, y, z) {
    for (let i = 0; i < bases.length; i++) {
      dummy.position.set(wrapCentered(bases[i] - distance, SPAN), y, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }

  // -------------------------------------------------------------------------
  // API
  // -------------------------------------------------------------------------
  const worldState = {
    mode: 'sunset',
    headlight: cur.headlight,
    night: 0,
    lampOpacity: cur.lampOpacity,
  };

  function setTimeMode(nextMode) {
    if (!PALETTES[nextMode] || nextMode === mode) return;
    mode = nextMode;
    target = PALETTES[nextMode];
    worldState.mode = mode;
  }

  function applyPalette(dt) {
    const k = 1 - Math.exp(-dt * 1.9);
    for (const key of COLOR_KEYS) cur[key].lerp(target[key], k);
    for (const key of NUMBER_KEYS) cur[key] = lerp(cur[key], target[key], k);
    cur.sunDir.lerp(target.sunDir, k).normalize();
    cur.moonDir.lerp(target.moonDir, k).normalize();

    // Derived visible light direction (sun by day/sunset, moon by night).
    const wSun = cur.sunOpacity;
    const wMoon = cur.moonOpacity;
    tmpVec
      .copy(cur.sunDir)
      .multiplyScalar(wSun)
      .addScaledVector(cur.moonDir, wMoon);
    if (tmpVec.lengthSq() < 1e-5) tmpVec.copy(cur.sunDir);
    tmpVec.normalize();

    // Sky
    skyUniforms.uTop.value.copy(cur.skyTop);
    skyUniforms.uMid.value.copy(cur.skyMid);
    skyUniforms.uHorizon.value.copy(cur.skyHorizon);
    skyUniforms.uBottom.value.copy(cur.skyBottom);
    skyUniforms.uGlowColor.value.copy(cur.skyGlow);
    skyUniforms.uGlowDir.value.copy(tmpVec);
    skyUniforms.uGlowStrength.value = cur.skyGlowStrength;
    starMat.uniforms.uOpacity.value = cur.starOpacity;

    // Fog & background
    scene.fog.color.copy(cur.skyHorizon);
    scene.background.copy(cur.skyHorizon);

    // Lights
    hemi.color.copy(cur.hemiSky);
    hemi.groundColor.copy(cur.hemiGround);
    hemi.intensity = cur.hemiIntensity;
    sunLight.color.copy(cur.sunLight);
    sunLight.intensity = cur.sunIntensity;
    fillLight.color.copy(cur.fillColor);
    fillLight.intensity = cur.fillIntensity;
    sunLight.position.copy(sunLight.target.position).addScaledVector(tmpVec, 32);
    renderer.toneMappingExposure = cur.exposure;

    // Ocean, foam, sun/moon & far haze
    oceanUniforms.uDeep.value.copy(cur.oceanDeep);
    oceanUniforms.uMid.value.copy(cur.oceanMid);
    oceanUniforms.uShallow.value.copy(cur.oceanShallow);
    oceanUniforms.uHorizon.value.copy(cur.oceanHorizon);
    oceanUniforms.uFoam.value.copy(cur.oceanFoam);
    oceanUniforms.uSpec.value.copy(cur.oceanSpec);
    oceanUniforms.uFogColor.value.copy(cur.skyHorizon);
    oceanUniforms.uSunDir.value.copy(tmpVec);
    oceanUniforms.uGlitter.value = cur.oceanGlitter;
    oceanUniforms.uWaveAmp.value = cur.waveAmp;
    foamUniforms.uFoam.value.copy(cur.oceanFoam);
    farLandMat.color.copy(cur.farHaze);

    sunOrb.material.uniforms.uDisc.value.copy(cur.sunDisc);
    sunOrb.material.uniforms.uGlow.value.copy(cur.sunGlow);
    sunOrb.material.uniforms.uOpacity.value = cur.sunOpacity;
    moonOrb.material.uniforms.uDisc.value.copy(cur.moonDisc);
    moonOrb.material.uniforms.uGlow.value.copy(cur.moonGlow);
    moonOrb.material.uniforms.uOpacity.value = cur.moonOpacity;

    // Clouds & glow materials
    cloudMat.color.copy(cur.cloud);
    cloudMat.emissive.copy(cur.cloudEmissive);
    cloudMat.opacity = cur.cloudOpacity;
    lampGlowMat.opacity = cur.lampOpacity * 0.92;
    lampGlowMat.color.setRGB(1.0, 0.8, 0.48);
    lampGlassMat.emissiveIntensity = 0.18 + cur.lampOpacity * 2.6;
    lanternGlowMat.opacity = cur.lanternOpacity * 0.9;
    lanternMat.emissiveIntensity = 0.2 + cur.lanternOpacity * 2.8;
    lanternLight.intensity = cur.lanternOpacity * 95;
    beamMat.uniforms.uColor.value.copy(cur.beamColor);
    beamMat.uniforms.uOpacity.value = cur.beamOpacity;

    worldState.headlight = cur.headlight;
    worldState.night = cur.moonOpacity;
    worldState.lampOpacity = cur.lampOpacity;
  }

  function update(dt, time, distance, speed, camera) {
    applyPalette(dt);

    // Timed shaders.
    starMat.uniforms.uTime.value = time;
    starMat.uniforms.uPixelRatio.value = Math.min(window.devicePixelRatio || 1, 2);
    oceanUniforms.uTime.value = time;
    foamUniforms.uTime.value = time;
    foamUniforms.uOpacity.value = 0.74 + 0.07 * Math.sin(time * 0.6);

    // Sky follows the viewer so the horizon is always seamless.
    skyGroup.position.copy(camera.position);
    sunOrb.position.copy(camera.position).addScaledVector(cur.sunDir, 360);
    sunOrb.quaternion.copy(camera.quaternion);
    moonOrb.position.copy(camera.position).addScaledVector(MOON_VISUAL_DIR, 360);
    moonOrb.quaternion.copy(camera.quaternion);
    // Push the sun/moon a hair beyond the ocean fog so they sit on the horizon plane.
    skyGroup.position.y = camera.position.y;

    // Ocean foam ribbon breathes with the swell.
    foamMesh.position.z = -6.82 + Math.sin(time * 0.55) * 0.2;

    // Scrolling ground textures.
    woodTex.offset.x = (distance / WOOD_TILE) % 1;
    sandTex.offset.x = (distance / 6) % 1;
    grassTex.offset.x = (distance / GRASS_TILE) % 1;

    // Cloud drift.
    for (const c of clouds) {
      c.group.position.x = wrapCentered(c.baseX + time * c.speed, 330);
    }

    // Rolling scenery.
    for (const item of scrollItems) {
      const prev = item.obj.position.x;
      const x = wrapCentered(item.baseX - distance, SPAN);
      item.obj.position.x = x;
      if (item.puddle && x < 0.76 && prev >= 0.76 && prev < 20) {
        if (typeof options.onPuddlePass === 'function') options.onPuddlePass(item);
      }
    }
    // Camera-friendly occlusion culling: never let a lamp post or tree trunk
    // photobomb the rider from between the camera and the action. Objects that
    // drift into that narrow corridor are quietly hidden and restored later.
    const camX = camera.position.x;
    const camZ = camera.position.z;
    const cvx = -camX;
    const cvz = -camZ;
    const clen2 = Math.max(0.001, cvx * cvx + cvz * cvz);
    const blocksView = (px, pz, halfWidth, startFrac, endFrac) => {
      const dx = px - camX;
      const dz = pz - camZ;
      const along = (dx * cvx + dz * cvz) / clen2;
      if (along < startFrac || along > endFrac) return false;
      const cx = camX + cvx * along;
      const cz = camZ + cvz * along;
      return (px - cx) * (px - cx) + (pz - cz) * (pz - cz) < halfWidth * halfWidth;
    };
    for (const pole of poles) {
      const dx = pole.position.x - camX;
      const dz = pole.position.z - camZ;
      pole.visible = dx * dx + dz * dz > 56.0 && !blocksView(pole.position.x, pole.position.z, 1.55, -0.02, 0.94);
    }
    for (const tree of treeMeshes) {
      tree.visible = !blocksView(tree.position.x, tree.position.z, 1.45, 0.02, 0.9);
    }
    updateInstances(dashMesh, dashBases, distance, 0.048, 0);
    updateInstances(postMesh, postBases, distance, 0.025, -4.2);
    // Ropes start slightly on top of each post and droop to the next one.
    for (let i = 0; i < postCount; i++) {
      dummy.position.set(wrapCentered(postBases[i] - distance, SPAN), 0.025, -4.2);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      ropeMesh.setMatrixAt(i, dummy.matrix);
    }
    ropeMesh.instanceMatrix.needsUpdate = true;

    // Lighthouse beam sweep.
    beamGroup.rotation.y = time * 0.47 + 0.4;

    // Sailboats bob on the swell.
    for (const b of boats) {
      const ph = b.phase;
      b.group.position.y = b.baseY + Math.sin(time * 0.75 + ph) * 0.16;
      b.group.rotation.z = Math.sin(time * 0.62 + ph) * 0.055;
      b.group.rotation.x = Math.sin(time * 0.5 + ph * 1.3) * 0.036;
      b.group.rotation.y = b.rotY + Math.sin(time * 0.18 + ph) * 0.025;
    }

    // Gulls wheel and flap lazily over the bay.
    for (const g of gulls) {
      const a = time * g.speed + g.phase;
      const x = g.c[0] + Math.cos(a) * g.rx;
      const z = g.c[2] + Math.sin(a) * g.rz;
      const y = g.c[1] + Math.sin(a * 1.7 + g.phase) * g.yAmp;
      g.group.position.set(x, y, z);
      // Travel direction is the tangent of the ellipse.
      const vx = -Math.sin(a) * g.rx * g.speed;
      const vz = Math.cos(a) * g.rz * g.speed;
      const heading = Math.atan2(-vz, vx);
      g.group.rotation.y = heading;
      g.group.rotation.z = Math.sin(a * 1.3) * 0.12;
      const flap = Math.sin(time * 4.6 + g.phase * 2.0);
      const glide = 0.35 + 0.3 * Math.sin(time * 0.7 + g.phase);
      const flapAmt = 0.28 + 0.42 * Math.max(0, glide) + 0.22 * flap;
      g.wingR.rotation.x = -flapAmt;
      g.wingL.rotation.x = flapAmt;
    }
  }

  function snapPalette() {
    for (const key of COLOR_KEYS) cur[key].copy(target[key]);
    for (const key of NUMBER_KEYS) cur[key] = target[key];
    cur.sunDir.copy(target.sunDir);
    cur.moonDir.copy(target.moonDir);
    applyPalette(1);
  }

  return {
    update,
    setTimeMode,
    snapPalette,
    state: worldState,
    getMode: () => mode,
    sunLight,
    hemi,
  };
}
