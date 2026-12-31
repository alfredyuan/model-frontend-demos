import * as THREE from 'three';
import { makeFish } from './rider.js';

/* ================= Web Audio: all sounds synthesized, no files ================= */
function createAudio() {
  let ctx = null, master = null, ambientGain = null;
  let enabled = true;
  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = enabled ? 0.9 : 0;
      master.connect(ctx.destination);
      startAmbient();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return true;
  }
  function startAmbient() {
    // looping filtered noise = sea wind / waves, slowly breathing
    const len = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let v = 0;
    for (let i = 0; i < len; i++) { v = v * 0.98 + (Math.random() * 2 - 1) * 0.25; d[i] = v * 1.6; }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 420; filt.Q.value = 0.4;
    ambientGain = ctx.createGain(); ambientGain.gain.value = 0.045;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.025;
    lfo.connect(lfoGain); lfoGain.connect(ambientGain.gain);
    src.connect(filt); filt.connect(ambientGain); ambientGain.connect(master);
    src.start(); lfo.start();
  }
  function tone(freq, freqEnd, dur, type, vol, delay = 0) {
    if (!ensure()) return;
    const t0 = ctx.currentTime + delay;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (freqEnd) o.frequency.exponentialRampToValueAtTime(Math.max(freqEnd, 1), t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(master);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }
  return {
    ensure,
    get enabled() { return enabled; },
    toggle() {
      enabled = !enabled;
      if (enabled) { ensure(); if (master) master.gain.setTargetAtTime(0.9, ctx.currentTime, 0.1); }
      else if (master && ctx) master.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
      return enabled;
    },
    bell() {
      tone(2093, null, 0.7, 'sine', 0.22);
      tone(2637, null, 0.55, 'triangle', 0.14);
      tone(3520, null, 0.3, 'sine', 0.06);
      tone(2093, null, 0.5, 'sine', 0.12, 0.14);
      tone(3136, null, 0.4, 'triangle', 0.08, 0.14);
    },
    honk() { // pelican call
      tone(480, 190, 0.28, 'sawtooth', 0.10);
      tone(720, 300, 0.22, 'square', 0.045);
      tone(520, 210, 0.24, 'sawtooth', 0.08, 0.17);
    },
    gulp() {
      tone(650, 130, 0.20, 'sine', 0.22);
      tone(320, 90, 0.22, 'triangle', 0.14, 0.05);
    },
    whoosh() {
      tone(300, 950, 0.32, 'sine', 0.06);
      tone(520, 1400, 0.28, 'triangle', 0.035);
    },
    splash() {
      tone(900, 240, 0.18, 'sine', 0.07);
      tone(1300, 420, 0.14, 'triangle', 0.05, 0.04);
    },
  };
}

/* ================= particles + flying fish ================= */
const MAX = 420;
export function createFX(scene) {
  const audio = createAudio();

  const pos = new Float32Array(MAX * 3);
  const col = new Float32Array(MAX * 3);
  for (let i = 0; i < MAX; i++) pos[i * 3 + 1] = -50;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const points = new THREE.Points(geo, new THREE.PointsMaterial({
    size: 0.085, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false, sizeAttenuation: true,
  }));
  points.frustumCulled = false; points.castShadow = false;
  scene.add(points);

  const parts = Array.from({ length: MAX }, () => ({ life: 0, max: 1, vx: 0, vy: 0, vz: 0, grav: 0, drag: 1 }));
  let cursor = 0;
  const cTmp = new THREE.Color();
  function spawn(x, y, z, vx, vy, vz, life, colorHex, grav = -1.2) {
    const p = parts[cursor], i = cursor;
    cursor = (cursor + 1) % MAX;
    p.life = life; p.max = life; p.vx = vx; p.vy = vy; p.vz = vz; p.grav = grav;
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
    cTmp.set(colorHex);
    col[i * 3] = cTmp.r; col[i * 3 + 1] = cTmp.g; col[i * 3 + 2] = cTmp.b;
  }
  function burst(origin, n, colors, spread = 1, up = 1.4) {
    for (let i = 0; i < n; i++) {
      spawn(
        origin.x + (Math.random() - 0.5) * 0.25, origin.y + Math.random() * 0.08, origin.z + (Math.random() - 0.5) * 0.25,
        (Math.random() - 0.7) * spread, Math.random() * up, (Math.random() - 0.5) * spread,
        0.45 + Math.random() * 0.55, colors[i % colors.length], -2.4
      );
    }
  }

  /* flying fish (feed) */
  const fish = makeFish(1.25, 0xdff3fa);
  fish.visible = false;
  scene.add(fish);
  let feed = null;
  function startFeed(getTarget, onCatch) {
    if (feed) return false;
    const target = getTarget();
    // thrown in from the front-left of frame, arcing to the beak
    feed = {
      t: 0, dur: 0.95, getTarget, onCatch,
      start: new THREE.Vector3(target.x - 3.4, target.y + 1.5, target.z + 2.2),
      ctrl: new THREE.Vector3(target.x - 1.4, target.y + 2.1, target.z + 1.0),
    };
    fish.visible = true;
    audio.ensure();
    return true;
  }

  let dustAcc = 0;
  function update(dt, opts = {}) {
    // particles
    for (let i = 0; i < MAX; i++) {
      const p = parts[i];
      if (p.life <= 0) continue;
      p.life -= dt;
      if (p.life <= 0) { pos[i * 3 + 1] = -50; continue; }
      p.vy += p.grav * dt;
      p.vx *= (1 - 0.6 * dt); p.vz *= (1 - 0.6 * dt);
      pos[i * 3] += p.vx * dt; pos[i * 3 + 1] += p.vy * dt; pos[i * 3 + 2] += p.vz * dt;
      if (pos[i * 3 + 1] < 0.02) { pos[i * 3 + 1] = 0.02; p.vy *= -0.25; }
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.color.needsUpdate = true;

    // continuous wheel dust / road sparkle while riding
    if (opts.moving && opts.speedNorm > 0.15) {
      dustAcc += dt * (5 + opts.speedNorm * 13);
      while (dustAcc > 1) {
        dustAcc -= 1;
        const rear = Math.random() > 0.3;
        spawn(
          (rear ? -0.62 : 0.5) + (Math.random() - 0.5) * 0.1, 0.07, (Math.random() - 0.5) * 0.16,
          -0.5 - Math.random() * 0.7, 0.35 + Math.random() * 0.6, (Math.random() - 0.5) * 0.4,
          0.4 + Math.random() * 0.4, rear ? 0xd9c49a : 0xcfd8dc, -0.9
        );
      }
      // occasional sea-spray sparkle near the shore side
      if (Math.random() < dt * 2.2) {
        spawn(-0.4 + Math.random() * 1.2, 0.12, -1.8 - Math.random(), 0, 0.8 + Math.random(), 0.4,
          0.5, 0xbfefff, -2.0);
      }
    }

    // flying fish along a quadratic bezier to the (moving) beak
    if (feed) {
      feed.t += dt / feed.dur;
      const t = Math.min(feed.t, 1);
      const target = feed.getTarget();
      const a = feed.start.clone().lerp(feed.ctrl, t);
      const b = feed.ctrl.clone().lerp(target, t);
      const p = a.lerp(b, t);
      const prev = fish.position.clone();
      fish.position.copy(p);
      if (prev.lengthSq() > 0) {
        const vel = p.clone().sub(prev);
        if (vel.lengthSq() > 0.00001) fish.rotation.y = Math.atan2(-vel.z, vel.x);
        fish.rotation.z = Math.atan2(vel.y, Math.hypot(vel.x, vel.z)) * 0.7;
      }
      fish.rotation.x += dt * 6 * (1 - t);
      if (Math.random() < 0.7) spawn(p.x, p.y, p.z, 0, 0.1, 0, 0.3, 0xbfefff, -0.4);
      if (feed.t >= 1) {
        const cb = feed.onCatch;
        fish.visible = false; feed = null;
        burst(target, 10, [0xffffff, 0xbfefff, 0xffd9a0], 0.8, 0.9);
        if (cb) cb();
      }
    }
  }

  return {
    audio, update, startFeed,
    isFeeding: () => !!feed,
    feedProgress: () => (feed ? Math.min(feed.t, 1) : 0),
    burstLanding(pos) { burst(pos, 26, [0xe6cf9f, 0xcbb27f, 0xffffff], 1.7, 1.7); },
    burstCatch(pos) { burst(pos, 12, [0xffffff, 0xffd9a0], 0.9, 1.0); },
  };
}
