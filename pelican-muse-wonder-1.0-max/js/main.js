import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createWorld } from './world.js';
import { createRider, WHEEL_R } from './rider.js';
import { createFX } from './fx.js';

/* ---------- renderer / scene / camera (names kept top-level for test hooks) ---------- */
const app = document.getElementById('app');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xf8c99a, 38, 105);

const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 400);
camera.position.set(3.9, 2.05, 5.35);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0.95, 0);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 2.4;
controls.maxDistance = 24;
controls.maxPolarAngle = 1.52;
controls.minPolarAngle = 0.12;
controls.enablePan = false;

/* ---------- lights ---------- */
const sunLight = new THREE.DirectionalLight(0xffb35c, 2.4);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.left = -16; sunLight.shadow.camera.right = 16;
sunLight.shadow.camera.top = 16; sunLight.shadow.camera.bottom = -10;
sunLight.shadow.camera.near = 2; sunLight.shadow.camera.far = 90;
sunLight.shadow.bias = -0.0006;
sunLight.shadow.radius = 3;
scene.add(sunLight); scene.add(sunLight.target);
const hemi = new THREE.HemisphereLight(0xffc9a0, 0x6fae72, 0.65);
scene.add(hemi);
scene.add(new THREE.AmbientLight(0xffffff, 0.26));

/* ---------- world / rider / fx ---------- */
const world = createWorld(scene);
const rider = createRider(scene);
const fx = createFX(scene);

/* ---------- day / night presets ---------- */
function makeEnv(p) {
  return {
    skyTop: new THREE.Color(p.skyTop), skyBottom: new THREE.Color(p.skyBottom),
    fog: new THREE.Color(p.fog), sunColor: new THREE.Color(p.sunColor),
    sunDir: new THREE.Vector3(...p.sunDir).normalize(),
    hemiSky: new THREE.Color(p.hemiSky), hemiGround: new THREE.Color(p.hemiGround),
    oceanDeep: new THREE.Color(p.oceanDeep), oceanShallow: new THREE.Color(p.oceanShallow),
    cloudColor: new THREE.Color(p.cloudColor),
    sunIntensity: p.sunIntensity, hemiIntensity: p.hemiIntensity,
    night: p.night, sunset: p.sunset, lamp: p.lamp, beam: p.beam, star: p.star, exposure: p.exposure,
  };
}
const MODES = [
  { name: '晴朗海风', icon: '☀️', preset: { skyTop: 0x2a8fe8, skyBottom: 0xcfefff, fog: 0xcfe9f2, sunColor: 0xfff0b8, sunDir: [-0.35, 0.78, -0.55], hemiSky: 0xbfe6ff, hemiGround: 0x8ed08a, oceanDeep: 0x0b5fa5, oceanShallow: 0x3cc9e2, cloudColor: 0xffffff, sunIntensity: 2.9, hemiIntensity: 1.0, night: 0, sunset: 0.12, lamp: 0, beam: 0.1, star: 0, exposure: 1.05 } },
  { name: '加州日落', icon: '🌅', preset: { skyTop: 0x5b8ee6, skyBottom: 0xffb37a, fog: 0xf8c99a, sunColor: 0xff9a3c, sunDir: [-0.82, 0.42, -0.42], hemiSky: 0xffc9a0, hemiGround: 0x6fae72, oceanDeep: 0x144f86, oceanShallow: 0x3b9bbd, cloudColor: 0xffe4c4, sunIntensity: 2.5, hemiIntensity: 0.82, night: 0.08, sunset: 1, lamp: 0.55, beam: 0.38, star: 0.06, exposure: 1.1 } },
  { name: '星空夜航', icon: '🌙', preset: { skyTop: 0x050d24, skyBottom: 0x173a66, fog: 0x10263f, sunColor: 0x9db8ff, sunDir: [0.42, 0.62, -0.55], hemiSky: 0x3a5a8c, hemiGround: 0x1d3328, oceanDeep: 0x06273f, oceanShallow: 0x0e4d6e, cloudColor: 0x93a9cc, sunIntensity: 0.55, hemiIntensity: 0.38, night: 1, sunset: 0, lamp: 1, beam: 1, star: 1, exposure: 0.92 } },
];
let modeIdx = 1; // sunset by default
const env = makeEnv(MODES[1].preset);
let envTarget = makeEnv(MODES[1].preset);

/* ---------- camera views ---------- */
const CAMERAS = [
  { name: '经典视角', pos: new THREE.Vector3(3.9, 2.05, 5.35), target: new THREE.Vector3(0, 0.95, 0) },
  { name: '侧面明信片', pos: new THREE.Vector3(0.15, 1.55, 8.6), target: new THREE.Vector3(0, 0.95, 0) },
  { name: '车头特写', pos: new THREE.Vector3(2.75, 1.45, 3.15), target: new THREE.Vector3(0.25, 1.05, 0) },
  { name: '环绕航拍', pos: new THREE.Vector3(-6.5, 5.6, -6.5), target: new THREE.Vector3(0, 0.8, 0), orbit: true },
];
let camIdx = 0;
let camBlend = 1;
const camFrom = camera.position.clone(), camTargetFrom = controls.target.clone();
let userHolding = false;
controls.addEventListener('start', () => { userHolding = true; camBlend = 1; });
controls.addEventListener('end', () => { userHolding = false; });

/* ---------- ride state ---------- */
let paused = false;
let distance = 0;
let caught = 0;
let speedFactor = 1;
let crankAngle = 0.6;
let wheelAngle = 0;
let elapsed = 0;
let jumpT = -1;
let bellTimer = 0;
let catchTimer = 0;
let honkTimer = 0;
let flapAmt = 0;
let lookYaw = 0;

/* ---------- UI ---------- */
const $ = id => document.getElementById(id);
const els = {
  velocity: $('velocity'), distance: $('distance'), unit: $('unit'), caught: $('caught'),
  speed: $('speed'), speedVal: $('speedVal'), pause: $('pause'), modePill: $('modePill'), toast: $('toast'),
};
function updateModePill() {
  els.modePill.textContent = `${MODES[modeIdx].icon} ${MODES[modeIdx].name} · ${CAMERAS[camIdx].name}`;
}
updateModePill();
setTimeout(() => els.toast.classList.add('hide'), 7000);

els.speed.addEventListener('input', () => {
  speedFactor = parseFloat(els.speed.value);
  els.speedVal.textContent = speedFactor.toFixed(speedFactor < 1 ? 2 : 1).replace(/0$/, '') + '×';
  els.speedVal.textContent = `${Number(speedFactor.toFixed(2))}×`;
});
els.pause.addEventListener('click', () => {
  paused = !paused;
  els.pause.textContent = paused ? '▶ 继续' : '⏸ 暂停';
  els.pause.classList.toggle('active', paused);
  fx.audio.ensure();
});
$('bell').addEventListener('click', () => {
  fx.audio.ensure(); fx.audio.bell();
  bellTimer = 0.9; honkTimer = 0.55;
});
$('jump').addEventListener('click', () => {
  if (jumpT >= 0 || paused) return;
  jumpT = 0; fx.audio.ensure(); fx.audio.whoosh();
});
$('feed').addEventListener('click', () => {
  fx.audio.ensure();
  fx.startFeed(() => rider.beakWorld.clone(), () => {
    caught += 1;
    els.caught.textContent = String(caught);
    catchTimer = 1.1;
    fx.audio.gulp();
    setTimeout(() => fx.audio.honk(), 180);
  });
});
$('time').addEventListener('click', () => {
  modeIdx = (modeIdx + 1) % MODES.length;
  envTarget = makeEnv(MODES[modeIdx].preset);
  $('time').textContent = `${MODES[modeIdx].icon} 昼夜`;
  updateModePill();
  fx.audio.ensure();
});
$('camera').addEventListener('click', () => {
  camIdx = (camIdx + 1) % CAMERAS.length;
  camFrom.copy(camera.position);
  camTargetFrom.copy(controls.target);
  camBlend = 0;
  updateModePill();
});
$('sound').addEventListener('click', (e) => {
  const on = fx.audio.toggle();
  e.currentTarget.textContent = on ? '🔊 音效' : '🔇 静音';
  e.currentTarget.classList.toggle('active', !on);
});
window.addEventListener('pointerdown', () => fx.audio.ensure(), { passive: true });
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && e.target === document.body) { e.preventDefault(); els.pause.click(); }
  if (e.key === 'b') $('bell').click();
  if (e.key === 'f') $('feed').click();
  if (e.key === 'j') $('jump').click();
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
});

/* ---------- main loop (driven by the RAF timestamp for deterministic ticking) ---------- */
let lastT = null;
function loop(tms) {
  requestAnimationFrame(loop);
  if (lastT === null) lastT = tms;
  let rawDt = (tms - lastT) / 1000;
  lastT = tms;
  if (!(rawDt > 0)) rawDt = 0.016;
  const dt = Math.min(rawDt, 0.05);
  const simDt = paused ? 0 : dt;
  elapsed += simDt;

  // environment transition (runs even while paused)
  const k = 1 - Math.exp(-3.2 * dt);
  env.skyTop.lerp(envTarget.skyTop, k); env.skyBottom.lerp(envTarget.skyBottom, k);
  env.fog.lerp(envTarget.fog, k); env.sunColor.lerp(envTarget.sunColor, k);
  env.sunDir.lerp(envTarget.sunDir, k).normalize();
  env.hemiSky.lerp(envTarget.hemiSky, k); env.hemiGround.lerp(envTarget.hemiGround, k);
  env.oceanDeep.lerp(envTarget.oceanDeep, k); env.oceanShallow.lerp(envTarget.oceanShallow, k);
  env.cloudColor.lerp(envTarget.cloudColor, k);
  for (const f of ['sunIntensity', 'hemiIntensity', 'night', 'sunset', 'lamp', 'beam', 'star', 'exposure']) {
    env[f] += (envTarget[f] - env[f]) * k;
  }
  scene.fog.color.copy(env.fog);
  renderer.toneMappingExposure = env.exposure;
  sunLight.color.copy(env.sunColor);
  sunLight.intensity = env.sunIntensity;
  sunLight.position.copy(env.sunDir).multiplyScalar(34).add(new THREE.Vector3(0, 0, 4));
  hemi.color.copy(env.hemiSky); hemi.groundColor.copy(env.hemiGround); hemi.intensity = env.hemiIntensity;

  // ride kinematics
  const visualSpeed = speedFactor * 3.4;                 // m/s in world units
  if (!paused) {
    distance += visualSpeed * simDt;
    crankAngle += simDt * visualSpeed * 0.92;
    wheelAngle += simDt * visualSpeed / WHEEL_R;
  }

  // jump arc
  let jumpY = 0, jumpPitch = 0;
  if (jumpT >= 0) {
    jumpT += simDt / 0.78;
    if (jumpT >= 1) {
      jumpT = -1;
      fx.burstLanding(new THREE.Vector3(-0.2, 0.06, 0));
      fx.audio.splash();
    } else {
      jumpY = 4 * 0.85 * jumpT * (1 - jumpT);
      jumpPitch = Math.sin(jumpT * Math.PI) * 0.17;
    }
  }
  rider.group.position.y = jumpY;
  rider.group.rotation.z = jumpPitch;

  // timers
  if (bellTimer > 0) bellTimer -= simDt;
  if (catchTimer > 0) catchTimer -= simDt;
  if (honkTimer > 0) honkTimer -= simDt;

  // beak logic: open wide as the fish approaches, close on catch
  let beak = 0;
  if (fx.isFeeding()) beak = fx.feedProgress() > 0.2 ? 1 : 0.25;
  else if (catchTimer > 0.55) beak = 0.15;
  else if (honkTimer > 0) beak = 0.55 + Math.sin(elapsed * 26) * 0.2;

  const flapTarget = jumpT >= 0 ? 0.95 : (catchTimer > 0.7 ? 0.35 : 0);
  flapAmt += (flapTarget - flapAmt) * Math.min(1, dt * 9);

  const lookTarget = bellTimer > 0 ? 0.68 : (fx.isFeeding() ? 0.25 : 0);
  lookYaw += (lookTarget - lookYaw) * Math.min(1, dt * 7);

  rider.update({
    elapsed, crankAngle, wheelAngle,
    speedNorm: paused ? 0 : speedFactor,
    flap: flapAmt, flapPhase: elapsed * 13,
    beak, lookYaw,
    bellAmt: Math.max(0, bellTimer / 0.9),
    lamp: env.lamp,
  });

  world.update(simDt, paused ? 0 : visualSpeed, elapsed, env);
  fx.update(simDt, { moving: !paused, speedNorm: speedFactor });

  // camera transitions / aerial orbit
  const camDef = CAMERAS[camIdx];
  if (!userHolding) {
    if (camDef.orbit) {
      const a = elapsed * 0.16 + 2.4;
      const desired = new THREE.Vector3(Math.cos(a) * 8.4, 5.4 + Math.sin(elapsed * 0.3) * 0.5, Math.sin(a) * 8.4);
      camera.position.lerp(desired, 1 - Math.exp(-2.2 * dt));
      controls.target.lerp(camDef.target, 1 - Math.exp(-3 * dt));
    } else if (camBlend < 1) {
      camBlend = Math.min(1, camBlend + dt / 1.05);
      const s = camBlend * camBlend * (3 - 2 * camBlend);
      camera.position.lerpVectors(camFrom, camDef.pos, s);
      controls.target.lerpVectors(camTargetFrom, camDef.target, s);
    }
  }
  controls.update();

  // HUD (real computed values, never hard-coded)
  const kmh = paused ? 0 : visualSpeed * 3.6;
  els.velocity.textContent = kmh.toFixed(1);
  if (distance >= 1000) {
    els.distance.textContent = (distance / 1000).toFixed(2);
    els.unit.textContent = 'km';
  } else {
    els.distance.textContent = String(Math.floor(distance));
    els.unit.textContent = 'm';
  }

  renderer.render(scene, camera);
}
/* one synchronous first frame so the canvas is never blank on load */
rider.update({ elapsed: 0, crankAngle, wheelAngle, speedNorm: speedFactor, flap: 0, flapPhase: 0, beak: 0, lookYaw: 0, bellAmt: 0, lamp: env.lamp });
world.update(0, 0, 0, env);
renderer.render(scene, camera);
requestAnimationFrame(loop);
