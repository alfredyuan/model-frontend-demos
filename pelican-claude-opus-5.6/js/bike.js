import * as THREE from 'three';
import { V, Baker, TRS, between, canvasTexture, loft, rng } from './utils.js';

export const R = 0.55;                 // 车轮半径（米）
const REAR = V(-0.80, R, 0), FRONT = V(0.84, R, 0), BB = V(-0.12, 0.50, 0);
const SEAT = V(-0.36, 1.17, 0), HEAD = V(0.50, 1.32, 0), CROWN = V(0.565, 1.10, 0);
const CRANK = 0.18, RING = 0.125, COG = 0.052, CHAIN_Z = 0.075;
const cyl = new THREE.CylinderGeometry(1, 1, 1, 10);
const tube = (pts, r, seg = 20, rs = 10) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, rs);
const I = new THREE.Matrix4();

export function buildBike() {
  const root = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({ color: 0xd8321f, roughness: 0.38, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.12 });
  const chrome = new THREE.MeshStandardMaterial({ color: 0xdfe5e8, roughness: 0.22, metalness: 1 });
  const vc = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 });
  const add = (parent, geo, mat, m) => {
    const o = new THREE.Mesh(geo, mat); o.castShadow = true; o.receiveShadow = true;
    if (m) o.applyMatrix4(m); parent.add(o); return o;
  };

  /* 车架：烘成一个网格 */
  const f = new Baker(), W = 0xffffff;
  f.add(tube([HEAD.clone().add(V(-0.01, -0.05, 0)), V(0.12, 1.06, 0), V(-0.16, 0.86, 0), V(-0.27, 0.9, 0)], 0.026, 28), I, W); // 弯上管
  f.add(tube([CROWN.clone().add(V(-0.01, 0.02, 0)), V(0.27, 0.72, 0), BB], 0.032, 24), I, W);
  f.add(cyl, between(BB, SEAT, 0.029), W);
  f.add(cyl, between(CROWN.clone().add(V(0.008, -0.03, 0)), HEAD.clone().add(V(-0.008, 0.03, 0)), 0.042), W);
  f.add(cyl, TRS([BB.x, BB.y, 0], [Math.PI / 2, 0, 0], [0.045, 0.13, 0.045]), W);
  for (const s of [1, -1]) {
    f.add(tube([BB.clone().setZ(0.03 * s), V(-0.4, 0.5, 0.06 * s), REAR.clone().setZ(0.075 * s)], 0.015), I, W);
    f.add(tube([V(-0.33, 1.08, 0.02 * s), V(-0.55, 0.86, 0.062 * s), REAR.clone().setZ(0.075 * s)], 0.014), I, W);
  }
  const fender = (a0, a1) => loft(Array.from({ length: 13 }, (_, i) => {  // 挡泥板：薄片沿圆弧扫掠
    const a = a1 + (a0 - a1) * i / 12, q = R + 0.045, end = i === 0 || i === 12;
    return [Math.cos(a) * q, Math.sin(a) * q, 0, end ? 0.004 : 0.011, end ? 0.03 : 0.062];
  }), 48, 12);
  f.add(fender(0.62, 3.0), TRS([REAR.x, REAR.y, 0]), W);
  add(root, f.build(), paint);

  /* 座管、鞍座、货架、尾灯 */
  const acc = new Baker(), LEATHER = 0x8a4f28;
  acc.add(cyl, between(SEAT, V(-0.40, 1.36, 0), 0.02), 0xcfd6da);
  acc.add(loft([[-0.68, 1.385, 0, 0.02, 0.05], [-0.62, 1.40, 0, 0.05, 0.15], [-0.48, 1.40, 0, 0.055, 0.16], [-0.32, 1.40, 0, 0.045, 0.075], [-0.17, 1.40, 0, 0.035, 0.04], [-0.12, 1.39, 0, 0.012, 0.02]], 24, 16), I, LEATHER);
  for (const s of [1, -1]) {
    const spring = new THREE.CatmullRomCurve3(Array.from({ length: 41 }, (_, i) => V(-0.56 + Math.cos(i * 0.785) * 0.026, 1.27 + i * 0.0025, s * 0.09 + Math.sin(i * 0.785) * 0.026)));
    acc.add(new THREE.TubeGeometry(spring, 80, 0.006, 5), I, 0xcfd6da);
    acc.add(cyl, between(V(-0.39, 1.27, 0), V(-0.56, 1.27, 0.09 * s), 0.009), 0xcfd6da);
    acc.add(tube([V(-1.22, 1.23, 0.10 * s), V(-0.9, 1.235, 0.10 * s), V(-0.5, 1.22, 0.09 * s), V(-0.36, 1.13, 0.02 * s)], 0.011), I, 0xcfd6da);
    acc.add(cyl, between(V(-0.95, 1.23, 0.10 * s), REAR.clone().setZ(0.09 * s), 0.008), 0xcfd6da);
  }
  for (let i = 0; i < 5; i++) acc.add(new THREE.BoxGeometry(0.70, 0.016, 0.034), TRS([-0.87, 1.245, -0.09 + i * 0.045]), i % 2 ? 0xc48a4d : 0xd29c5e);
  acc.add(new THREE.BoxGeometry(0.03, 0.05, 0.08), TRS([-1.235, 1.20, 0]), 0xff2a1a);
  add(root, acc.build(), vc);

  /* 车轮：外胎白边 + 金属圈 + 28 根切向辐条 */
  const rubber = new Baker();
  rubber.add(new THREE.TorusGeometry(R - 0.042, 0.042, 12, 56), I, (x, y, z, c) => {
    const d = Math.hypot(x, y); c.set(Math.abs(z) > 0.022 && d < R - 0.028 ? 0xf3e6c8 : 0x23262b);
  });
  const rubberG = rubber.build(), metal = new Baker();
  metal.add(new THREE.TorusGeometry(R - 0.092, 0.019, 8, 56), I, W);
  metal.add(cyl, TRS([0, 0, 0], [Math.PI / 2, 0, 0], [0.028, 0.15, 0.028]), W);
  const spoke = new THREE.CylinderGeometry(1, 1, 1, 4);
  for (let i = 0; i < 28; i++) {
    const a = i / 28 * Math.PI * 2, s = i % 2 ? 1 : -1, b = a + (i % 4 < 2 ? 1 : -1) * 0.9;
    metal.add(spoke, between(V(Math.cos(b) * 0.032, Math.sin(b) * 0.032, s * 0.052), V(Math.cos(a) * (R - 0.1), Math.sin(a) * (R - 0.1), 0), 0.0032), W);
  }
  const metalG = metal.build();
  const reflector = new THREE.BoxGeometry(0.075, 0.03, 0.018);
  const wheel = (parent, p) => {
    const g = new THREE.Group(); g.position.copy(p); parent.add(g);
    add(g, rubberG, vc); add(g, metalG, chrome);
    const m = new THREE.MeshStandardMaterial({ color: 0xffa21a, emissive: 0xff8a00, emissiveIntensity: 0.35, roughness: 0.3 });
    for (const k of [0, 1]) add(g, reflector, m, TRS([Math.cos(k * Math.PI + 0.35) * 0.3, Math.sin(k * Math.PI + 0.35) * 0.3, 0], [0, 0, k * Math.PI + 0.35 + Math.PI / 2]));
    return g;
  };
  const rearWheel = wheel(root, REAR);

  /* 转向总成：以头管为轴 */
  const steer = new THREE.Group(); root.add(steer);
  const frontWheel = wheel(steer, FRONT);
  const sp = new Baker();
  for (const s of [1, -1]) sp.add(tube([CROWN.clone().add(V(0.01, -0.01, 0.03 * s)), V(0.60, 0.98, 0.072 * s), V(0.70, 0.76, 0.075 * s), FRONT.clone().setZ(0.075 * s)], 0.017), I, W);
  sp.add(new THREE.BoxGeometry(0.07, 0.035, 0.17), TRS([0.585, 1.06, 0], [0, 0, -0.29]), W);
  sp.add(fender(0.18, 2.35), TRS([FRONT.x, FRONT.y, 0]), W);
  add(steer, sp.build(), paint);
  const bars = new Baker(), half = [V(0.475, 1.47, 0), V(0.54, 1.50, 0.12), V(0.53, 1.555, 0.27), V(0.40, 1.555, 0.38), V(0.24, 1.53, 0.40)];
  const barCurve = new THREE.CatmullRomCurve3([...half.slice(1).reverse().map((p) => p.clone().setZ(-p.z)), ...half]);
  bars.add(new THREE.TubeGeometry(barCurve, 60, 0.0145, 8), I, W);
  bars.add(cyl, between(HEAD, V(0.475, 1.47, 0), 0.018), W);
  add(steer, bars.build(), chrome);
  const misc = new Baker();
  for (const s of [1, -1]) misc.add(tube([V(0.385, 1.555, 0.385 * s), V(0.31, 1.545, 0.398 * s), V(0.225, 1.527, 0.40 * s)], 0.024, 10), I, LEATHER);
  add(steer, misc.build(), vc);
  // 铃铛
  const bell = add(steer, new THREE.SphereGeometry(0.042, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xf2c14a, metalness: 1, roughness: 0.18 }), TRS([0.545, 1.555, 0.20]));
  // 车灯
  const lampMat = new THREE.MeshStandardMaterial({ color: 0xfff6d8, emissive: 0xffe2a0, emissiveIntensity: 0 });
  add(steer, new THREE.CylinderGeometry(0.058, 0.03, 0.10, 18), chrome, TRS([0.70, 1.17, 0], [0, 0, -Math.PI / 2 - 0.1]));
  add(steer, new THREE.SphereGeometry(0.052, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), lampMat, TRS([0.748, 1.165, 0], [0, 0, -Math.PI / 2 - 0.1], [1, 0.45, 1]));
  const spot = new THREE.SpotLight(0xffe2ab, 0, 16, 0.42, 0.7, 1.4);
  spot.position.set(0.78, 1.16, 0); spot.target.position.set(6, 0, 0); steer.add(spot, spot.target);
  const beamTex = canvasTexture(8, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fff'); g.addColorStop(0.35, '#555'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xffdf9e, alphaMap: beamTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.85, 4.2, 28, 1, true).translate(0, -2.1, 0), beamMat);
  beam.position.set(0.77, 1.16, 0); beam.rotation.z = Math.PI / 2 - 0.13; steer.add(beam);

  /* 藤编车筐：花和今天的鱼 */
  const wicker = canvasTexture(256, 64, (c, w, h) => {
    c.fillStyle = '#7b4a22'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 32; x++) {
      const up = (x + y) % 2; c.fillStyle = up ? '#dba765' : '#b9803f';
      c.beginPath(); c.roundRect(x * 8 + 0.5, y * 8 + (up ? 0.5 : 2), 7.5, up ? 7 : 4.5, 2); c.fill();
    }
  }, { repeat: [2, 1] });
  const wickerMat = new THREE.MeshStandardMaterial({ map: wicker, roughness: 0.85, side: THREE.DoubleSide });
  const basket = new THREE.Group(); basket.position.set(0.80, 1.42, 0); steer.add(basket);
  add(basket, new THREE.CylinderGeometry(0.20, 0.155, 0.24, 28, 1, true), wickerMat, TRS([0, 0, 0], [0, 0, 0], [0.92, 1, 1.18]));
  add(basket, new THREE.CircleGeometry(0.155, 20), wickerMat, TRS([0, -0.118, 0], [-Math.PI / 2, 0, 0], [0.92, 1.18, 1]));
  const bk = new Baker();
  bk.add(new THREE.TorusGeometry(0.20, 0.016, 8, 32), TRS([0, 0.12, 0], [Math.PI / 2, 0, 0], [0.92, 1.18, 1]), 0xa86f35);
  const petal = new THREE.SphereGeometry(1, 8, 6), r = rng(5);
  for (let i = 0; i < 9; i++) {
    const a = r() * 6.28, d = r.range(0.03, 0.14), p = V(Math.cos(a) * d - 0.02, r.range(0.15, 0.25), Math.sin(a) * d * 1.1 + 0.04), col = r.pick([0xffffff, 0xffc93c, 0xff8fa8, 0xffffff]);
    bk.add(cyl, between(V(p.x * 0.4, -0.1, p.z * 0.4), p, 0.005), 0x3f8a3f);
    const tilt = TRS([p.x, p.y, p.z], [r.range(-0.6, 0.6), 0, r.range(-0.6, 0.6)]);
    for (let k = 0; k < 7; k++) { const b = k / 7 * 6.28; bk.add(petal, tilt.clone().multiply(TRS([Math.cos(b) * 0.032, 0, Math.sin(b) * 0.032], [0, -b, 0], [0.024, 0.006, 0.013])), col); }
    bk.add(petal, tilt.clone().multiply(TRS([0, 0.004, 0], [0, 0, 0], [0.015, 0.01, 0.015])), 0xf2a51a);
  }
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; bk.add(petal, TRS([Math.cos(a) * 0.13, 0.13, Math.sin(a) * 0.15], [0.5 * Math.sin(a), -a, 0.5], [0.075, 0.008, 0.026]), 0x4f9d4a); }
  bk.stamp(fishBaker(), TRS([0.09, 0.14, -0.10], [0.3, 0.4, -1.9], 0.75)).stamp(fishBaker(0xf08a5a), TRS([0.02, 0.15, -0.15], [-0.2, 0.2, -1.35], 0.7));
  add(basket, bk.build(), vc);

  /* 牙盘、曲柄、脚踏、链条 */
  const crank = new THREE.Group(); crank.position.copy(BB); root.add(crank);
  const cm = new Baker();
  cm.add(new THREE.TorusGeometry(RING, 0.010, 6, 40), TRS([0, 0, CHAIN_Z]), W);
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283; cm.add(cyl, between(V(0, 0, CHAIN_Z), V(Math.cos(a) * RING, Math.sin(a) * RING, CHAIN_Z), 0.009), W); }
  for (let i = 0; i < 32; i++) { const a = i / 32 * 6.283; cm.add(new THREE.BoxGeometry(0.012, 0.010, 0.006), TRS([Math.cos(a) * (RING + 0.013), Math.sin(a) * (RING + 0.013), CHAIN_Z], [0, 0, a]), W); }
  for (const s of [1, -1]) cm.add(cyl, between(V(0, 0, 0.10 * s), V(0, -CRANK * s, 0.115 * s), 0.014), W).add(cyl, between(V(0, 0, 0.06 * s), V(0, 0, 0.115 * s), 0.022), W).add(cyl, between(V(0, -CRANK * s, 0.10 * s), V(0, -CRANK * s, 0.25 * s), 0.008), W);
  add(crank, cm.build(), chrome);
  const pedG = new Baker();
  pedG.add(new THREE.BoxGeometry(0.11, 0.022, 0.10), I, 0x2a2d33).add(new THREE.BoxGeometry(0.012, 0.018, 0.08), TRS([0.058, 0, 0]), 0xffa21a).add(new THREE.BoxGeometry(0.012, 0.018, 0.08), TRS([-0.058, 0, 0]), 0xffa21a);
  const pg = pedG.build(), pedals = [1, -1].map((s) => { const m = add(crank, pg, vc); m.position.set(0, -CRANK * s, 0.19 * s); return m; });
  add(root, new THREE.TorusGeometry(COG, 0.009, 6, 20), chrome, TRS([REAR.x, REAR.y, CHAIN_Z]));

  // 链条：两圆外公切线构成的闭合路径
  const N = 84, chain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.021, 0.013, 0.012), new THREE.MeshStandardMaterial({ color: 0x6d7278, metalness: 0.9, roughness: 0.4 }), N);
  chain.castShadow = true; chain.frustumCulled = false; root.add(chain);
  const dx = BB.x - REAR.x, dy = BB.y - REAR.y, D = Math.hypot(dx, dy), th = Math.atan2(dy, dx), al = Math.acos((RING - COG) / D);
  const at = (c, rad, a) => [c.x + Math.cos(a) * rad, c.y + Math.sin(a) * rad];
  const top = th + Math.PI - al, bot = th + Math.PI + al, run = Math.sqrt(D * D - (RING - COG) ** 2);
  // 牙盘包角（经前侧）、后飞包角（经后侧）
  const arcF = Math.PI * 2 - 2 * al, arcR = 2 * al, total = run * 2 + arcF * RING + arcR * COG;
  const chainAt = (s) => {
    s = ((s % total) + total) % total;
    if (s < run) { const a = at(REAR, COG, top), b = at(BB, RING, top), t = s / run; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0])]; }
    s -= run; if (s < arcF * RING) { const a = top - s / RING; return [...at(BB, RING, a), a - Math.PI / 2]; }
    s -= arcF * RING; if (s < run) { const a = at(BB, RING, bot), b = at(REAR, COG, bot), t = s / run; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0])]; }
    s -= run; const a = bot - s / COG; return [...at(REAR, COG, a), a - Math.PI / 2];
  };

  const axis = HEAD.clone().sub(CROWN).normalize(), tmp = V(), mm = new THREE.Matrix4();
  const grips = [V(0.31, 1.575, 0.398), V(0.31, 1.575, -0.398)];
  const api = {
    root, steer, bell, pedalPos: [V(), V()], gripPos: [V(), V()],
    /** wheelA: 车轮转角；crankA: 曲柄转角；steerA: 转把角度 */
    update(wheelA, crankA, steerA, night) {
      rearWheel.rotation.z = -wheelA; frontWheel.rotation.z = -wheelA;
      crank.rotation.z = -crankA;
      steer.quaternion.setFromAxisAngle(axis, steerA);
      steer.position.copy(HEAD).sub(tmp.copy(HEAD).applyQuaternion(steer.quaternion));
      steer.updateMatrix(); crank.updateMatrix();
      for (const i of [0, 1]) {
        pedals[i].rotation.z = crankA;
        api.pedalPos[i].copy(pedals[i].position).applyMatrix4(crank.matrix);
        api.gripPos[i].copy(grips[i]).applyMatrix4(steer.matrix);
      }
      for (let i = 0; i < N; i++) { const [x, y, a] = chainAt(i / N * total + crankA * RING); chain.setMatrixAt(i, mm.makeRotationZ(a).setPosition(x, y, CHAIN_Z)); }
      chain.instanceMatrix.needsUpdate = true;
      lampMat.emissiveIntensity = night * 3; spot.intensity = night * 38; beamMat.opacity = night * 0.28; beam.visible = night > 0.05;
    },
  };
  return api;
}

/** 小鱼：身体沿 +X，长约 0.4 */
export function fishBaker(tint = 0x8fb9cf) {
  const b = new Baker(), back = new THREE.Color(tint), belly = new THREE.Color(0xf6f4ea);
  b.add(loft([[-0.17, 0, 0, 0.018, 0.01], [-0.10, 0, 0, 0.038, 0.02], [0.02, 0, 0, 0.066, 0.036], [0.13, 0, 0, 0.052, 0.032], [0.20, -0.004, 0, 0.008, 0.008]], 14, 10), I, (x, y, z, c) => c.copy(belly).lerp(back, Math.min(1, Math.max(0, y * 22 + 0.4))));
  const fin = (pts) => { const s = new THREE.Shape(); s.moveTo(...pts[0]); pts.slice(1).forEach((p) => s.lineTo(...p)); return new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: false }); };
  b.add(fin([[-0.15, 0], [-0.27, 0.085], [-0.235, 0], [-0.27, -0.085]]), TRS([0, 0, -0.004]), back);
  b.add(fin([[0.06, 0.05], [-0.05, 0.10], [-0.05, 0.045]]), TRS([0, 0, -0.004]), back);
  for (const s of [1, -1]) b.add(new THREE.SphereGeometry(0.011, 8, 6), TRS([0.135, 0.014, 0.026 * s]), 0x11161c);
  return b;
}
