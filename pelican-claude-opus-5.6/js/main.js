import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { V, clamp, lerp, damp, smooth } from './utils.js';
import { Sky, MOODS } from './sky.js';
import { buildBike, R, fishBaker } from './bike.js';
import { buildPelican, buildCrab } from './pelican.js';
import { World, SEA_Y, groundY } from './world.js';
import * as sfx from './audio.js';

const $ = (id) => document.getElementById(id);
const fatal = (msg) => { const f = $('fatal'); f.hidden = false; f.querySelector('p').textContent = msg; };
const canvas = $('scene');
const mobile = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 600;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch (e) {
  fatal('当前浏览器无法启用 WebGL，请换用新版 Chrome 或 Edge 打开。'); throw e;
}
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); fatal('显卡暂时中断了渲染，请刷新页面。'); });
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 1200);
const sky = new Sky(scene, renderer, { mobile });
const world = new World(scene, { mobile });
const bike = buildBike(), pelican = buildPelican(), crab = buildCrab();
const rider = new THREE.Group(); scene.add(rider);
crab.root.position.set(-1.02, 1.252, 0); crab.root.rotation.y = -0.5;
rider.add(bike.root, pelican.root, crab.root);
scene.traverse((o) => { if (o.isMesh && o.material.envMapIntensity !== undefined && !o.material.metalness) o.material.envMapIntensity *= 0.55; });

/* ---------- 镜头 ---------- */
const controls = new OrbitControls(camera, canvas);
Object.assign(controls, { enableDamping: true, dampingFactor: 0.07, enablePan: false, rotateSpeed: 0.75, minDistance: 1.8, maxDistance: 17, minPolarAngle: 0.25, maxPolarAngle: 1.66 });
const deg = Math.PI / 180, MID = V(0.08, 1.56, 0);
const VIEWS = [
  { name: '主视角', az: 27, el: 5 },
  { name: '正侧面', az: 0, el: 3 },
  { name: '迎面', az: 66, el: 1 },
  { name: '大头照', az: 38, el: 3, at: V(0.52, 2.62, 0), half: [0.85, 0.72] },
  { name: '跟车', az: -118, el: 15, k: 1.1 },
  { name: '远眺', az: 16, el: 20, k: 1.75 },
];
let view = 0, tween = null, touched = false, drift = 0;
const target = MID.clone();
function pose(v) {
  const vt = Math.tan(camera.fov * deg / 2), ht = vt * camera.aspect, a = v.az * deg;
  const free = 1 - (dockPx * 0.9 + 40) / innerHeight;                     // 扣掉控制条占用的高度
  const w = v.half ? v.half[0] : Math.abs(Math.cos(a)) * 1.42 + Math.abs(Math.sin(a)) * 0.62 + 0.12, h = v.half ? v.half[1] : 1.72;
  const d = (Math.max(w / ht, h / (vt * free)) + (v.half ? 0.3 : Math.abs(Math.sin(a)) * 1.1)) * (v.k || 1), e = v.el * deg, at = v.at || MID;
  return { at: at.clone(), pos: V(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(Math.min(d, 16.5)).add(at) };
}
const sph = (p, c) => new THREE.Spherical().setFromVector3(p.clone().sub(c));
function goto(i, dur = 1.5) {
  view = (i + VIEWS.length) % VIEWS.length; $('cam').textContent = VIEWS[view].name;
  const to = pose(VIEWS[view]), a = sph(camera.position, target), b = sph(to.pos, to.at);
  let dth = b.theta - a.theta; dth = Math.atan2(Math.sin(dth), Math.cos(dth));
  tween = { t: 0, dur, a, b, dth, c0: target.clone(), c1: to.at };
}
controls.addEventListener('start', () => { tween = null; touched = true; hideHint(); });

let dockPx = 150, dpr = Math.min(devicePixelRatio || 1, 2);
function resize() {
  const w = innerWidth, h = innerHeight;
  dockPx = innerHeight - document.querySelector('.dock').getBoundingClientRect().top;
  document.documentElement.style.setProperty('--dock', dockPx + 'px');
  renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.fov = w < h ? 46 : 36;
  camera.setViewOffset(w, h, 0, dockPx * 0.42, w, h);                      // 主角居中于控制条以上的区域
  camera.updateProjectionMatrix();
}
let lastW = 0;
addEventListener('resize', () => { resize(); if (innerWidth !== lastW) { lastW = innerWidth; if (!touched || tween) { goto(view, 0.4); } } });
resize(); lastW = innerWidth;
{ const p = pose(VIEWS[0]); camera.position.copy(p.pos); if (!calm) { camera.position.set(9.5, 4.4, 8.5); goto(0, 3.2); } }

/* ---------- 状态 ---------- */
const S = { speed: 5.5, want: 5.5, dist: 0, y: 0, vy: 0, spread: 0, flap: 0, squash: 0, sv: 0, fish: 0, joy: 0, ring: 0, idleFish: 4 };
const fishMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.22, metalness: 0.15 });
const fishGeo = [0x6fa9c9, 0xf08a5a, 0x7cc0a0].map((c) => fishBaker(c).build()), flying = [];

function throwFish(from) {
  if (flying.length >= 5) return;
  const m = new THREE.Mesh(fishGeo[Math.random() * 3 | 0], fishMat); m.castShadow = true; m.scale.setScalar(1.15);
  const a = from || V(5.2 + Math.random() * 1.5, SEA_Y, -12.5 - Math.random() * 2);
  scene.add(m); flying.push({ m, a, t: 0, dur: 1.25 + a.length() * 0.018 });
  world.burst(a, 18, { up: 4, size: 0.075, spread: 1.3 }); sfx.splash(); S.idleFish = 16;
}
function jump() {
  if (S.y > 1.9) return;
  if (S.y < 0.02) world.burst(V(-0.8, 0.05, 0), 8, { color: 0xe9d6b0, up: 1.1, size: 0.05, life: 0.6 });
  S.vy = S.y < 0.02 ? 3.9 : 3.1; S.y = Math.max(S.y, 0.021); S.flap = Math.PI * 0.5; S.joy = 1; sfx.flap();
}
function ring() { S.ring = 1; S.joy = 1; world.scare = 1; pelican.blinkHappy(); sfx.bell(); }
function nextMood() { $('mood').textContent = sky.set(sky.index + 1); }

/* ---------- 输入 ---------- */
const hideHint = () => $('hint').classList.add('off');
setTimeout(hideHint, 9000);
const actions = { 'b-fish': () => throwFish(), 'b-jump': jump, 'b-bell': ring, 'b-mood': nextMood, 'b-cam': () => { touched = true; goto(view + 1); } };
for (const id in actions) $(id).addEventListener('click', () => { sfx.unlock(); hideHint(); actions[id](); });
const keys = { KeyF: 'b-fish', Space: 'b-jump', KeyB: 'b-bell', KeyT: 'b-mood', KeyC: 'b-cam' };
addEventListener('keydown', (e) => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !keys[e.code]) return; if (e.code === 'Space' && e.target.tagName === 'BUTTON') return; e.preventDefault(); sfx.unlock(); actions[keys[e.code]](); });
const slider = $('speed'), showSpeed = () => { S.want = +slider.value; $('kmh').textContent = `${Math.round(S.want * 3.6)} km/h`; slider.style.setProperty('--v', `${(S.want - 2) * 10}%`); };
slider.addEventListener('input', showSpeed); showSpeed();

const ray = new THREE.Raycaster(), seaPlane = new THREE.Plane(V(0, 1, 0), -SEA_Y), hit = V(), down = { id: -1, x: 0, y: 0, t: 0, multi: false }, active = new Set();
canvas.addEventListener('pointerdown', (e) => { active.add(e.pointerId); if (active.size > 1) down.multi = true; else Object.assign(down, { x: e.clientX, y: e.clientY, t: performance.now(), multi: false }); });
const release = (e) => active.delete(e.pointerId);
canvas.addEventListener('pointercancel', release);
canvas.addEventListener('pointerup', (e) => {
  release(e); sfx.unlock();
  if (down.multi || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 9 || performance.now() - down.t > 400) return;
  ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camera);
  const on = (x, y, q) => ray.ray.intersectsSphere(new THREE.Sphere(V(x, y + S.y, 0), q));
  if (on(-0.3, 1.85, 0.62) || on(0.25, 2.5, 0.4) || on(0.8, 2.75, 0.35) || on(0, 0.9, 0.8)) return jump();
  if (ray.ray.intersectPlane(seaPlane, hit) && hit.z < -11) { hit.z = Math.max(hit.z, -26); hit.x = clamp(hit.x, -14, 14); throwFish(hit.clone()); }
});

/* ---------- 主循环 ---------- */
const mouthW = V(), headW = V(), tmp = V(), tan = V(), look = { yaw: 0, pitch: 0 };
const clock = new THREE.Clock(); let time = 0, slow = 0, frames = 0, acc = 0, hudT = 0;

function step(dt) {
  time += dt;
  S.speed = damp(S.speed, S.want, 1.6, dt); S.dist += S.speed * dt;
  const wheelA = S.dist / R, crankA = wheelA / 2.3;

  /* 腾空物理：重力调小，让滑翔更舒展 */
  const air = S.y > 0.02;
  if (air) {
    S.vy -= 5.4 * dt; S.y += S.vy * dt; S.flap += dt * (S.vy > 0 ? 13 : 5);
    if (S.y <= 0.02) { S.y = 0; S.sv = Math.max(S.vy, -4.5) * 0.42; S.vy = 0; world.burst(V(-0.8, 0.05, 0), 9, { color: 0xe9d6b0, up: 1.3, size: 0.05, life: 0.6 }); world.burst(V(0.84, 0.05, 0), 7, { color: 0xe9d6b0, up: 1.1, size: 0.045, life: 0.6 }); sfx.land(); }
  }
  S.spread = damp(S.spread, air && (S.vy > 0 || S.y > 0.45) ? 1 : 0, S.vy > 0 ? 13 : 9, dt); if (S.spread < 0.002) S.spread = 0;
  S.sv += (-S.squash * 170 - S.sv * 13) * dt; S.squash += S.sv * dt;
  S.joy = Math.max(0, S.joy - dt * 0.5); S.ring = Math.max(0, S.ring - dt * 1.4);

  const eff = clamp(S.speed / 7, 0.4, 1.3), lean = Math.sin(crankA) * 0.022 * eff + Math.sin(time * 0.7) * 0.016;
  rider.position.set(0, S.y, Math.sin(time * 0.45) * 0.10);
  rider.rotation.set(lean, Math.cos(time * 0.45) * -0.012, clamp(S.vy * 0.05, -0.12, 0.2) * smooth(0, 0.3, S.y));
  bike.update(wheelA, crankA, Math.sin(time * 0.7 + 0.6) * 0.045 * (1 - S.spread), sky.cur.night);
  bike.bell.rotation.x = Math.sin(time * 70) * 0.18 * S.ring;

  /* 飞鱼与视线 */
  rider.updateMatrixWorld(true);
  mouthW.copy(pelican.mouth); rider.localToWorld(mouthW); rider.localToWorld(headW.copy(pelican.head.position));
  look.yaw = Math.sin(time * 0.37) * 0.13 + Math.sin(time * 0.83) * 0.07; look.pitch = Math.sin(time * 0.6) * 0.04 + (air ? 0.10 : 0); let open = air ? 0.35 : 0;
  for (let i = flying.length - 1; i >= 0; i--) {
    const f = flying[i], px = f.m.position; f.t += dt; const k = f.t / f.dur;
    if (k >= 1) { scene.remove(f.m); flying.splice(i, 1); pelican.swallow(); S.joy = 1; $('fish').textContent = ++S.fish; sfx.gulp(); continue; }
    tmp.copy(px); px.lerpVectors(f.a, mouthW, k); px.y += 2.5 * 4 * k * (1 - k) * (1 - 0.25 * k);
    if (f.t > dt * 1.5) { tan.subVectors(px, tmp).normalize(); f.m.quaternion.setFromUnitVectors(tmp.set(1, 0, 0), tan); f.m.rotateX(Math.sin(f.t * 16) * 0.5); }
    f.m.scale.setScalar(1.15 * lerp(1, 0.62, smooth(0.8, 1, k)));
    if (i === 0) { tmp.subVectors(px, headW); look.yaw = clamp(Math.atan2(-tmp.z, tmp.x), -1.0, 1.0) * smooth(0, 0.2, k) * (1 - 0.45 * smooth(0.75, 1, k)); look.pitch = clamp(Math.atan2(tmp.y, Math.hypot(tmp.x, tmp.z)), -0.2, 0.62) + 0.06; open = smooth(0.35, 0.65, k); }
  }
  S.idleFish -= dt; if (S.idleFish < 0) throwFish();

  pelican.update(dt, time, { look, open, spread: S.spread, flap: S.flap, wind: S.speed, bob: Math.sin(crankA * 2) * 0.014 * eff + clamp(S.squash, -0.12, 0.12), lean, pedals: bike.pedalPos, grips: bike.gripPos, crank: crankA, vy: S.vy });
  crab.update(time, S.joy);
  sky.update(dt, camera);
  world.update(dt, time, S.dist, S.speed, sky.cur);
}

function moveCamera(dt) {
  if (tween) {
    tween.t = Math.min(1, tween.t + dt / tween.dur); const q = tween.t, k = q < 0.5 ? 4 * q ** 3 : 1 - (2 - 2 * q) ** 3 / 2, { a, b, dth } = tween;
    target.lerpVectors(tween.c0, tween.c1, k);
    tmp.setFromSphericalCoords(lerp(a.radius, b.radius, k), lerp(a.phi, b.phi, k), a.theta + dth * k); camera.position.copy(target).add(tmp);
    if (q >= 1) { tween = null; drift = 0; }
  } else if (!touched && !calm) {                                           // 没人操作时镜头缓慢摇移
    const before = Math.sin(drift * 0.22); drift += dt; const d = (Math.sin(drift * 0.22) - before) * 0.15;
    tmp.subVectors(camera.position, target).applyAxisAngle(tan.set(0, 1, 0), -d); camera.position.copy(target).add(tmp);
  }
  // 腾空时镜头跟着抬一点
  const lift = S.y * 0.88, was = moveCamera.lift || 0; moveCamera.lift = damp(was, lift, 6, dt); const dl = moveCamera.lift - was;
  camera.position.y += dl; controls.target.copy(target); controls.target.y += moveCamera.lift;
  controls.update();
  const floor = Math.max(SEA_Y, groundY(camera.position.x + S.dist, camera.position.z)) + 0.28; if (camera.position.y < floor) { camera.position.y = floor; camera.lookAt(controls.target); }
}

function frame() {
  const raw = clock.getDelta(), dt = Math.min(raw, 0.05);
  step(dt); moveCamera(dt); renderer.render(scene, camera);
  hudT += dt; if (hudT > 0.25) { hudT = 0; $('km').textContent = (S.dist / 1000).toFixed(2); }
  // 掉帧时逐级降低渲染分辨率，保证手机流畅
  if (raw < 0.25) { frames++; acc += raw; }
  if (acc > 1.5) { const ms = acc / frames * 1000; acc = frames = 0; slow = ms > 24 ? slow + 1 : 0; if (slow >= 2 && dpr > 1) { dpr = Math.max(1, dpr - 0.3); slow = 0; resize(); } }
}
renderer.setAnimationLoop(frame);
