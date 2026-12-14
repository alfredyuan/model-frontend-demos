// Application orchestration: renderer, lighting cycle, camera choreography,
// OrbitControls, HUD, playable interactions and the main animation loop.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createWorld } from './world.js';
import { createRider } from './rider.js';
import { createFX } from './fx.js';
import { clamp, damp, easeInOutCubic } from './utils.js';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
const BASE_SPEED = 4.7; // metres / second at 1× (≈ 16.9 km/h)
const VIEWS = [
  {
    id: 'classic',
    short: '经典',
    full: '经典三分之四',
    az: 1.12,
    azPortrait: 0.88,
    phi: 1.39,
    phiPortrait: 1.4,
    r: 7.7,
    rPortrait: 8.9,
    target: [0.28, 1.62, 0],
    targetPortrait: [0.28, 1.62, 0],
  },
  {
    id: 'side',
    short: '侧面',
    full: '侧面明信片',
    az: 0.12,
    azPortrait: 0.07,
    phi: 1.44,
    phiPortrait: 1.44,
    r: 9.1,
    rPortrait: 10.8,
    target: [0.3, 1.58, 0],
  },
  {
    id: 'close',
    short: '特写',
    full: '车头特写',
    az: 1.2,
    azPortrait: 1.0,
    phi: 1.44,
    phiPortrait: 1.43,
    r: 4.75,
    rPortrait: 5.7,
    target: [0.55, 2.0, 0],
  },
  {
    id: 'aerial',
    short: '航拍',
    full: '环绕航拍',
    az: 0.93,
    azPortrait: 0.74,
    phi: 1.25,
    phiPortrait: 1.22,
    r: 10.6,
    rPortrait: 12.8,
    target: [0.05, 1.72, -1.8],
    targetPortrait: [0.05, 1.75, -1.5],
  },
];
const TIME_ORDER = ['sunset', 'day', 'night'];
const TIME_META = {
  sunset: { label: '日落', toast: '加州日落 · 金色时刻' },
  day: { label: '晴朗', toast: '晴朗海风 · 出发！' },
  night: { label: '星夜', toast: '星空夜航 · 灯塔亮了' },
};
const REAR_X_LOCAL = -0.72;
const FRONT_X_LOCAL = 0.68;

// ---------------------------------------------------------------------------
// DOM
// ---------------------------------------------------------------------------
const canvas = document.getElementById('scene-canvas');
const loading = document.getElementById('loading');
const toastEl = document.getElementById('toast');
const statSpeed = document.getElementById('stat-speed');
const statDistance = document.getElementById('stat-distance');
const statDistanceUnit = document.getElementById('stat-distance-unit');
const statFish = document.getElementById('stat-fish');
const fishStatCard = document.getElementById('stat-fish-card');
const speedRange = document.getElementById('speed-range');
const speedValue = document.getElementById('speed-value');
const btnPause = document.getElementById('btn-pause');
const labelPause = document.getElementById('label-pause');
const btnBell = document.getElementById('btn-bell');
const btnJump = document.getElementById('btn-jump');
const btnFeed = document.getElementById('btn-feed');
const btnTime = document.getElementById('btn-time');
const labelTime = document.getElementById('label-time');
const btnCamera = document.getElementById('btn-camera');
const labelCamera = document.getElementById('label-camera');
const btnSound = document.getElementById('btn-sound');
const labelSound = document.getElementById('label-sound');

// ---------------------------------------------------------------------------
// Renderer, scene, camera, controls
// ---------------------------------------------------------------------------
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: false,
  powerPreference: 'high-performance',
});
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(44, 1, 0.08, 1400);

function isPortraitLayout() {
  return window.innerWidth / Math.max(1, window.innerHeight) < 0.78;
}

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.075;
controls.enablePan = false;
controls.rotateSpeed = 0.55;
controls.zoomSpeed = 0.78;
controls.minDistance = 3.8;
controls.maxDistance = 18.5;
controls.minPolarAngle = 0.26;
controls.maxPolarAngle = Math.PI * 0.487;
controls.touches.ONE = THREE.TOUCH.ROTATE;
controls.touches.TWO = THREE.TOUCH.DOLLY_ROTATE;

// ---------------------------------------------------------------------------
// Runtime state
// ---------------------------------------------------------------------------
let speedMult = 1.2;
let paused = false;
let soundOn = true;
let currentSpeed = BASE_SPEED * speedMult;
let distance = 0;
let fishCaught = 0;
let timeIndex = 0; // sunset (default)
let viewIndex = 0;
let userOrbited = false;
let viewTween = null;
let toastTimer = 0;
let dustTimer = 0;
let lastFrameTime = performance.now();
let elapsed = 0;
let started = false;

const tempVec = new THREE.Vector3();
const tempVec2 = new THREE.Vector3();

// ---------------------------------------------------------------------------
// FX, rider, world
// ---------------------------------------------------------------------------
const fx = createFX(scene);
const audio = fx.audio;

function handleLanding() {
  // Landing dust kicked up by both tyres + a soft thump.
  rider.getWheelWorldPosition(REAR_X_LOCAL, tempVec);
  fx.spawnDust(tempVec, 18, 1.25, { alpha: 0.64, size: 1.4 });
  rider.getWheelWorldPosition(FRONT_X_LOCAL, tempVec);
  fx.spawnDust(tempVec, 16, 1.15, { alpha: 0.6, size: 1.35 });
  audio.thud();
}

const rider = createRider(scene, { onLand: handleLanding });

const world = createWorld(scene, renderer, {
  onPuddlePass: () => {
    if (currentSpeed < 0.7) return;
    rider.getWheelWorldPosition(FRONT_X_LOCAL, tempVec);
    fx.spawnSplash(tempVec, 24);
    audio.splash();
  },
});

// ---------------------------------------------------------------------------
// Camera presets & smooth transitions
// ---------------------------------------------------------------------------
function computePreset(view) {
  const portrait = isPortraitLayout();
  const az = portrait && view.azPortrait !== undefined ? view.azPortrait : view.az;
  const phi = portrait && view.phiPortrait !== undefined ? view.phiPortrait : view.phi;
  const radius = portrait ? view.rPortrait : view.r;
  const target = new THREE.Vector3(...(portrait && view.targetPortrait ? view.targetPortrait : view.target));
  const position = new THREE.Vector3(
    target.x + Math.sin(az) * Math.sin(phi) * radius,
    target.y + Math.cos(phi) * radius,
    target.z + Math.cos(az) * Math.sin(phi) * radius
  );
  return { position, target, portrait };
}

function applyViewInstant(view) {
  const preset = computePreset(view);
  camera.position.copy(preset.position);
  controls.target.copy(preset.target);
  camera.lookAt(controls.target);
  controls.update();
}

function updateFov() {
  const next = isPortraitLayout() ? 50 : 44;
  if (camera.fov !== next) {
    camera.fov = next;
    camera.updateProjectionMatrix();
  }
}

function beginViewTween(view) {
  const preset = computePreset(view);
  viewTween = {
    fromPos: camera.position.clone(),
    fromTarget: controls.target.clone(),
    toPos: preset.position,
    toTarget: preset.target,
    t: 0,
    dur: 1.12,
  };
  controls.enabled = false;
}

function switchView() {
  viewIndex = (viewIndex + 1) % VIEWS.length;
  const view = VIEWS[viewIndex];
  userOrbited = false;
  beginViewTween(view);
  labelCamera.textContent = view.short;
  btnCamera.title = `切换视角（当前：${view.full}） · 快捷键 C`;
  btnCamera.setAttribute('aria-label', `切换视角，当前${view.full}`);
  showToast(`视角 · ${view.full}`);
}

controls.addEventListener('start', () => {
  userOrbited = true;
  viewTween = null;
  controls.enabled = true;
});

function updateCameraTween(dt) {
  if (!viewTween) return;
  viewTween.t += dt / viewTween.dur;
  const t = clamp(viewTween.t, 0, 1);
  const e = easeInOutCubic(t);
  camera.position.lerpVectors(viewTween.fromPos, viewTween.toPos, e);
  controls.target.lerpVectors(viewTween.fromTarget, viewTween.toTarget, e);
  camera.lookAt(controls.target);
  if (t >= 1) {
    viewTween = null;
    controls.enabled = true;
    controls.update();
  }
}

// ---------------------------------------------------------------------------
// HUD & feedback
// ---------------------------------------------------------------------------
let lastSpeedText = '';
let lastDistanceText = '';
let lastDistanceUnit = 'm';
let lastFish = -1;

function updateHud() {
  const kmh = currentSpeed * 3.6;
  const speedText = kmh.toFixed(1);
  if (speedText !== lastSpeedText) {
    statSpeed.textContent = speedText;
    lastSpeedText = speedText;
  }
  let distText;
  let distUnit;
  if (distance < 1000) {
    distText = String(Math.floor(distance));
    distUnit = 'm';
  } else {
    distText = (distance / 1000).toFixed(2);
    distUnit = 'km';
  }
  if (distText !== lastDistanceText) {
    statDistance.textContent = distText;
    lastDistanceText = distText;
  }
  if (distUnit !== lastDistanceUnit) {
    statDistanceUnit.textContent = distUnit;
    lastDistanceUnit = distUnit;
  }
  if (fishCaught !== lastFish) {
    statFish.textContent = String(fishCaught);
    lastFish = fishCaught;
  }
}

function showToast(text, duration = 1900) {
  toastEl.textContent = text;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), duration);
}

function bumpFishCard() {
  fishStatCard.classList.remove('bump');
  // Force a reflow so the CSS animation restarts even on rapid catches.
  void fishStatCard.offsetWidth;
  fishStatCard.classList.add('bump');
}

function setSpeedMultiplier(value) {
  speedMult = clamp(parseFloat(value) || 1, 0.4, 2.5);
  speedValue.textContent = `${speedMult.toFixed(1)}×`;
  const pct = ((speedMult - 0.4) / (2.5 - 0.4)) * 100;
  speedRange.style.setProperty('--fill', `${pct}%`);
}

function togglePause() {
  paused = !paused;
  if (paused) currentSpeed = 0;
  updateHud();
  btnPause.setAttribute('aria-pressed', String(paused));
  document.body.classList.toggle('is-paused', paused);
  labelPause.textContent = paused ? '继续' : '暂停';
  btnPause.title = `${paused ? '继续骑行' : '暂停骑行'}（空格）`;
  showToast(paused ? '已暂停 · 吹吹海风' : '继续出发！');
}

function ringBell() {
  audio.unlock();
  rider.ringBell();
  audio.bell();
  rider.getBellWorldPosition(tempVec);
  fx.spawnSparkles(tempVec, 9, [
    [1.0, 0.84, 0.38],
    [1.0, 0.95, 0.68],
    [0.55, 0.92, 0.93],
  ]);
  showToast('叮铃——鹈鹕回头看了看你');
}

function doJump() {
  audio.unlock();
  if (!rider.jump()) return;
  audio.whoosh();
  showToast('起飞！展开翅膀保持平衡');
}

function feedFish() {
  audio.unlock();
  const flightTime = 1.05;
  rider.anticipateFeed(flightTime);
  fx.throwFish(
    camera,
    (out) => rider.getMouthWorldPosition(out),
    (mouthPos) => {
      fishCaught += 1;
      updateHud();
      bumpFishCard();
      rider.catchFish();
      fx.spawnSparkles(mouthPos, 18);
      audio.gulp();
      audio.squawk({ pitch: 1.08, delay: 0.12, volume: 0.11 });
      showToast(`接住啦！小鱼 +1 · 已接 ${fishCaught} 条`, 1700);
    }
  );
}

function cycleTime() {
  timeIndex = (timeIndex + 1) % TIME_ORDER.length;
  const mode = TIME_ORDER[timeIndex];
  world.setTimeMode(mode);
  document.body.dataset.time = mode;
  const meta = TIME_META[mode];
  labelTime.textContent = meta.label;
  btnTime.title = `切换昼夜（当前：${meta.toast.split(' · ')[0]}） · 快捷键 T`;
  btnTime.setAttribute('aria-label', `切换昼夜，当前${meta.label}`);
  showToast(meta.toast);
}

function toggleSound() {
  soundOn = !soundOn;
  audio.setEnabled(soundOn);
  btnSound.setAttribute('aria-pressed', String(soundOn));
  labelSound.textContent = soundOn ? '音效' : '静音';
  btnSound.title = `${soundOn ? '关闭' : '开启'}音效（M）`;
  showToast(soundOn ? '海风、浪声与车铃已开启' : '音效已关闭', 1500);
}

// ---------------------------------------------------------------------------
// UI bindings
// ---------------------------------------------------------------------------
speedRange.addEventListener('input', (e) => setSpeedMultiplier(e.target.value));
btnPause.addEventListener('click', togglePause);
btnBell.addEventListener('click', ringBell);
btnJump.addEventListener('click', doJump);
btnFeed.addEventListener('click', feedFish);
btnTime.addEventListener('click', cycleTime);
btnCamera.addEventListener('click', switchView);
btnSound.addEventListener('click', toggleSound);

// Browsers grant audio playback after a completed tap/click or key press.
// Unlocking on release works for mouse, touch and keyboard alike.
window.addEventListener(
  'pointerup',
  (e) => {
    if (e.isTrusted) audio.unlock();
  },
  { passive: true }
);
window.addEventListener(
  'touchend',
  (e) => {
    if (e.isTrusted) audio.unlock();
  },
  { passive: true }
);
window.addEventListener('keydown', (e) => {
  if (e.isTrusted) audio.unlock();
});

window.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const tag = e.target && e.target.tagName;
  if ((e.code === 'Space' || e.code === 'Enter') && (tag === 'BUTTON' || tag === 'INPUT' || tag === 'TEXTAREA')) {
    return;
  }
  switch (e.code) {
    case 'Space':
      e.preventDefault();
      togglePause();
      break;
    case 'KeyB':
      ringBell();
      break;
    case 'KeyJ':
      doJump();
      break;
    case 'KeyF':
      feedFish();
      break;
    case 'KeyT':
      cycleTime();
      break;
    case 'KeyC':
      switchView();
      break;
    case 'KeyM':
      toggleSound();
      break;
    default:
      break;
  }
});

// On narrow screens, don't let OrbitControls swallow UI gestures.
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

// ---------------------------------------------------------------------------
// Resize
// ---------------------------------------------------------------------------
function onResize() {
  const w = window.innerWidth;
  const h = Math.max(1, window.innerHeight);
  camera.aspect = w / h;
  updateFov();
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(w, h, false);
  fx.updateProjection(camera, renderer);
  if (viewTween) {
    const preset = computePreset(VIEWS[viewIndex]);
    viewTween.toPos.copy(preset.position);
    viewTween.toTarget.copy(preset.target);
  } else if (!userOrbited && started) {
    applyViewInstant(VIEWS[viewIndex]);
  }
}
window.addEventListener('resize', onResize);
window.addEventListener('orientationchange', () => setTimeout(onResize, 120));

// Initial layout & camera.
updateFov();
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, Math.max(1, window.innerHeight), false);
if (window.innerWidth < 760 && window.innerWidth / window.innerHeight >= 0.78) {
  // Small tablets in landscape don't need the heavier shadow map, but keep it crisp.
  world.sunLight.shadow.mapSize.set(1536, 1536);
  world.sunLight.shadow.map?.dispose();
  world.sunLight.shadow.map = null;
}
applyViewInstant(VIEWS[0]);
setSpeedMultiplier(speedMult);
labelCamera.textContent = VIEWS[0].short;
labelCamera.setAttribute('aria-label', `切换视角，当前${VIEWS[0].full}`);
btnCamera.title = `切换视角（当前：${VIEWS[0].full}） · 快捷键 C`;
btnCamera.setAttribute('aria-label', `切换视角，当前${VIEWS[0].full}`);
btnSound.setAttribute('aria-pressed', 'true');
document.body.dataset.time = 'sunset';
updateHud();

// ---------------------------------------------------------------------------
// Main loop
// ---------------------------------------------------------------------------
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
  lastFrameTime = now;
  elapsed += dt;

  // Pause freezes the whole ride immediately; resuming spins back up smoothly.
  if (paused) {
    currentSpeed = 0;
  } else {
    const targetSpeed = BASE_SPEED * speedMult;
    currentSpeed = damp(currentSpeed, targetSpeed, 3.2, dt);
    if (Math.abs(currentSpeed - targetSpeed) < 0.001) currentSpeed = targetSpeed;
  }
  const ds = currentSpeed * dt;
  distance += ds;

  // World & rider simulation (distance drives wheels, crank, IK and scenery).
  world.update(dt, elapsed, distance, currentSpeed, camera);
  rider.update(dt, elapsed, { speed: currentSpeed, distance });
  rider.setHeadlight(world.state.headlight);

  // Continuous fine dust from the rear tyre, scaled by speed.
  if (currentSpeed > 1.5 && !rider.isJumping()) {
    dustTimer -= dt;
    if (dustTimer <= 0) {
      dustTimer = 0.085 + Math.random() * 0.055;
      rider.getWheelWorldPosition(REAR_X_LOCAL, tempVec);
      fx.spawnDust(tempVec, currentSpeed > 6.5 ? 2 : 1, 0.5 + currentSpeed * 0.055, { alpha: 0.3, size: 0.8 });
    }
  } else {
    dustTimer = Math.min(dustTimer, 0.04);
  }

  // Camera choreography + user orbit control.
  updateCameraTween(dt);
  if (!viewTween) controls.update();
  fx.update(dt, elapsed, camera, renderer);
  updateHud();

  renderer.render(scene, camera);

  if (!started) {
    started = true;
    requestAnimationFrame(() => {
      loading.classList.add('is-hidden');
      document.body.classList.add('is-ready');
      setTimeout(() => loading.remove(), 900);
    });
  }
}

// Aspect fix before first frame.
camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
camera.updateProjectionMatrix();
applyViewInstant(VIEWS[0]);
requestAnimationFrame((t) => {
  lastFrameTime = t;
  frame(t);
});
