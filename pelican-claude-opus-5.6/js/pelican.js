import * as THREE from 'three';
import { V, clamp, lerp, smooth, damp, Baker, TRS, between, canvasTexture, loft, loftGeometry, updateLoft, spine, ik, rng } from './utils.js';
import { fishBaker } from './bike.js';

const I = new THREE.Matrix4();
const WHITE = new THREE.Color(0xfffdf8), CREAM = new THREE.Color(0xffe9c4), BLUSH = new THREE.Color(0xffc9b0);
const ORANGE = 0xf58a1f;
const HEAD0 = V(0.36, 2.91, 0);
const UPPER = 0.44, FORE = 0.46, THIGH = 0.60, SHIN = 0.66;

export function buildPelican() {
  const root = new THREE.Group();
  const mesh = (parent, geo, mat, m) => {
    const o = new THREE.Mesh(geo, mat); o.castShadow = o.receiveShadow = true;
    if (m) o.applyMatrix4(m); parent.add(o); return o;
  };

  /* 羽毛质感：鳞片状凹凸 */
  const plume = canvasTexture(256, 256, (c, w, h) => {
    c.fillStyle = '#808080'; c.fillRect(0, 0, w, h);
    const s = 32;
    for (let x = w / s + 1; x >= -1; x--) for (let y = -1; y <= h / s; y++) {
      const cx = x * s, cy = (y + (((x % 2) + 2) % 2) / 2) * s + s / 2;
      const g = c.createRadialGradient(cx, cy, 4, cx, cy, s * 0.72);
      g.addColorStop(0, '#8c8c8c'); g.addColorStop(0.8, '#b8b8b8'); g.addColorStop(1, '#5c5c5c');
      c.fillStyle = g; c.beginPath(); c.arc(cx, cy, s * 0.72, 0, 7); c.fill();
    }
  }, { repeat: [7, 4], srgb: false });
  const skin = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, bumpMap: plume, bumpScale: 0.5 });
  const white = new THREE.MeshStandardMaterial({ color: WHITE, roughness: 0.82 });
  const vc = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 });

  /* 身体 + 脖子 + 头：同一张连续曲面，每帧按姿态重算 */
  const bodyG = loftGeometry(64, 28), nCol = bodyG.attributes.position.count;
  const colArr = new Float32Array(nCol * 3), cc = new THREE.Color();
  for (let i = 0; i < nCol; i++) {
    const u = bodyG.attributes.uv.getX(i), v = bodyG.attributes.uv.getY(i), under = 0.5 - 0.5 * Math.cos(v * Math.PI * 2);
    cc.copy(WHITE).lerp(CREAM, under * 0.45 * smooth(0.1, 0.35, u) * (1 - smooth(0.6, 0.8, u)))
      .lerp(CREAM, (1 - under) * 0.75 * smooth(0.6, 0.7, u)).lerp(BLUSH, smooth(0.90, 0.99, u) * 0.6);
    colArr.set([cc.r, cc.g, cc.b], i * 3);
  }
  bodyG.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
  const body = mesh(root, bodyG, skin); body.frustumCulled = false;
  const pts = [
    [-1.00, 1.66, 0, .015, .03], [-0.90, 1.69, 0, .08, .12], [-0.70, 1.755, 0, .205, .235], [-0.42, 1.80, 0, .325, .335],
    [-0.12, 1.88, 0, .345, .345], [0.11, 2.02, 0, .275, .275], [0.24, 2.21, 0, .175, .175], [0.26, 2.41, 0, .118, .118],
    [0.21, 2.61, 0, .098, .098], [0.245, 2.80, 0, .112, .105], [0.35, 2.915, 0, .145, .132], [0.48, 2.915, 0, .115, .108], [0.58, 2.88, 0, .045, .06],
  ];
  const live = pts.map((p) => p.slice());

  /* 尾羽 */
  const featherG = featherGeometry();
  const tail = new Baker();
  for (let i = 0; i < 9; i++) {
    const a = (i - 4) * 0.17;
    tail.add(featherG, TRS([-0.86, 1.70 - Math.abs(i - 4) * 0.008, (i - 4) * 0.022], [0, Math.PI + a, -0.10 - (i % 2) * 0.05], [0.42 - Math.abs(i - 4) * 0.02, 1, 1.25]), i % 2 ? 0xf3efe6 : 0xffffff);
  }
  const tailM = mesh(root, tail.build(), vc);

  /* ---------- 头 ---------- */
  const head = new THREE.Group(); head.rotation.order = 'YZX'; root.add(head);
  const bill = new THREE.Group(); head.add(bill);
  const yellow = new THREE.Color(0xffb52e), pink = new THREE.Color(0xff8a5c), red = new THREE.Color(0xe2491d);
  const billMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.36 });
  const billCol = (x, y, z, c) => c.copy(yellow).lerp(pink, 0.65 * smooth(0.35, 0.05, x) + 0.35 * Math.max(0, 1 - Math.abs(z) * 40) * (y > -0.05 ? 1 : 0)).lerp(red, smooth(0.90, 1.0, x));
  const ub = new Baker();
  ub.add(loft([[0.08, 0.0, 0, .075, .085], [0.22, -0.018, 0, .052, .068], [0.42, -0.052, 0, .030, .050], [0.65, -0.088, 0, .022, .052], [0.85, -0.118, 0, .021, .056], [0.97, -0.140, 0, .021, .038], [1.02, -0.170, 0, .018, .020], [1.025, -0.205, 0, .006, .008]], 48, 18), I, billCol);
  mesh(bill, ub.build(), billMat);

  // 下喙 + 喉囊
  const jaw = new THREE.Group(); jaw.position.set(0.09, -0.036, 0); head.add(jaw);
  const LEN = 0.90, wAt = (u) => lerp(0.082, 0.046, smooth(0, 0.45, u)) * (1 - smooth(0.93, 1.03, u) * 0.85), topY = (u) => -0.018 - 0.128 * u * LEN;
  const rim = new Baker();
  for (const s of [1, -1]) rim.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 12 }, (_, i) => V(i / 11 * LEN, topY(i / 11), s * wAt(i / 11)))), 36, 0.0115, 7), I, (x, y, z, c) => billCol(x + 0.05, -1, 1, c));
  mesh(jaw, rim.build(), billMat);
  const PU = 30, PV = 16, pouchG = new THREE.PlaneGeometry(1, 1, PU, PV);
  { // 三角面朝外
    const idx = pouchG.index.array; for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; }
  }
  const pouchCol = new Float32Array((PU + 1) * (PV + 1) * 3);
  const pouchMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, side: THREE.DoubleSide, emissive: 0xff6a1a, emissiveIntensity: 0.10 });
  const pouch = mesh(jaw, pouchG, pouchMat); pouch.frustumCulled = false;
  for (let j = 0; j <= PV; j++) for (let i = 0; i <= PU; i++) {
    const k = (j * (PU + 1) + i) * 3, a = j / PV * Math.PI, vein = 0.5 + 0.5 * Math.sin(a * 13 + Math.sin(i * 0.5) * 0.9);
    cc.set(0xffa733).lerp(pink, 0.55 * smooth(12, 0, i) + 0.12 * vein * Math.sin(a)); pouchCol.set([cc.r, cc.g, cc.b], k);
  }
  pouchG.setAttribute('color', new THREE.BufferAttribute(pouchCol, 3));
  const shapePouch = (full, wob) => {
    const p = pouchG.attributes.position.array;
    for (let j = 0; j <= PV; j++) for (let i = 0; i <= PU; i++) {
      const u = i / PU, a = j / PV * Math.PI, k = (j * (PU + 1) + i) * 3, sn = Math.sin(a);
      const prof = Math.pow(1 - u, 0.75) * (0.55 + 1.5 * u) * 1.05;
      const d = (0.105 + full * 0.19) * prof * (1 + wob * Math.sin(u * 7 + 1)) + 0.004;
      const w = wAt(u) * (1 + full * 0.75 * sn * smooth(0.95, 0.4, u));
      p[k] = u * LEN - 0.03 * sn * (1 - u); p[k + 1] = topY(u) - d * Math.pow(sn, 0.8); p[k + 2] = Math.cos(a) * w;
    }
    pouchG.attributes.position.needsUpdate = true; pouchG.computeVertexNormals();
  };
  mesh(jaw, loft([[0.0, -0.035, 0, .012, .06], [0.25, -0.055, 0, .012, .045], [0.5, -0.082, 0, .009, .028], [0.7, -0.11, 0, .004, .01]], 16, 10), new THREE.MeshStandardMaterial({ color: 0xc8483a, roughness: 0.5 })); // 舌头

  // 眼睛：裸皮眼周 + 眼珠 + 高光 + 眼睑
  const face = new Baker(), ball = new THREE.SphereGeometry(1, 20, 14);
  const lids = [];
  for (const s of [1, -1]) {
    face.add(ball, TRS([0.082, 0.020, 0.088 * s], [0, 0.30 * s, -0.30], [0.092, 0.062, 0.040]), 0xffb277);
    face.add(ball, TRS([0.066, 0.036, 0.112 * s], [0, 0.2 * s, 0], [0.045, 0.045, 0.028]), 0xfffbea);
    face.add(ball, TRS([0.075, 0.037, 0.128 * s], [0, 0.24 * s, 0], [0.031, 0.033, 0.0155]), 0x15100e);
    face.add(ball, TRS([0.087, 0.050, 0.1400 * s], [0, 0, 0], 0.0085), 0xffffff);
    const lid = mesh(head, ball, new THREE.MeshStandardMaterial({ color: 0xffbd86, roughness: 0.7 }), TRS([0.069, 0.037, 0.116 * s], [0, 0.2 * s, 0], [0.050, 0.050, 0.034]));
    lids.push(lid);
  }
  const faceM = mesh(head, face.build(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25 })); faceM.castShadow = false;

  // 头顶的呆毛
  const crest = new THREE.Group(); crest.position.set(-0.085, 0.09, 0); head.add(crest);
  const cg = new Baker();
  for (let i = 0; i < 7; i++) cg.add(featherG, TRS([0.015 * (i % 3), -0.018 * i + 0.03, ((i % 3) - 1) * 0.022], [((i % 3) - 1) * 0.5, Math.PI, -0.75 + i * 0.17], [0.22 - i * 0.012, 0.8, 0.38]), i % 2 ? CREAM : WHITE);
  mesh(crest, cg.build(), vc);

  /* ---------- 海魂条纹围巾 ---------- */
  const navy = new THREE.Color(0x1d3b6e), cloth = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide });
  const stripe = (t) => (t % 1 < 0.5 ? navy : WHITE);
  const wrap = new Baker(), wrapG = new THREE.TorusGeometry(0.135, 0.047, 14, 48);
  wrap.add(wrapG, TRS([0, 0, 0], [Math.PI / 2, 0, 0], [1, 1, 1.15]), (x, y, z, c) => c.copy(stripe(z * 30 + 10.2)));
  wrap.add(ball, TRS([-0.12, -0.02, 0.09], [0, 0, 0], [0.055, 0.05, 0.05]), navy);
  const scarf = mesh(root, wrap.build(), cloth);
  const SN = 26, SW = 5, ribbons = [0, 1].map(() => {
    const g = new THREE.PlaneGeometry(1, 1, SN, SW), c = new Float32Array((SN + 1) * (SW + 1) * 3);
    for (let j = 0; j <= SW; j++) for (let i = 0; i <= SN; i++) { const q = stripe(i / SN * 6.5 + 0.02); c.set([q.r, q.g, q.b], (j * (SN + 1) + i) * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    const m = mesh(root, g, cloth); m.frustumCulled = false; return m;
  });

  /* ---------- 腿与蹼足 ---------- */
  const legMat = new THREE.MeshStandardMaterial({ color: ORANGE, roughness: 0.5 });
  const shinG = new THREE.CylinderGeometry(1.15, 0.95, 1, 12), footG = footGeometry();
  const legs = [1, -1].map((s) => ({
    s, hip: V(-0.18, 1.62, 0.185 * s), knee: V(), ankle: V(),
    thigh: mesh(root, loft([[0, -0.52, 0, .10, .10], [0, -0.40, 0, .135, .125], [0, -0.12, 0, .125, .11], [0, 0.20, 0, .085, .078], [0, 0.42, 0, .055, .052], [0, 0.52, 0, .03, .03]], 20, 16), white),
    shin: mesh(root, shinG, legMat), knob: mesh(root, ball, legMat), foot: mesh(root, footG, legMat),
  }));
  for (const l of legs) { l.knob.scale.setScalar(0.042); l.shin.matrixAutoUpdate = l.thigh.matrixAutoUpdate = false; }

  /* ---------- 翅膀：两段骨骼 + 每侧 34 根实例化羽毛 ---------- */
  const defs = [], charcoal = new THREE.Color(0x2b2e38), grey = new THREE.Color(0xd3dbe2);
  for (let i = 0; i < 5; i++) defs.push({ kind: 't', f: i / 4 });
  for (let i = 0; i < 9; i++) defs.push({ kind: 's', f: i / 8 });
  for (let i = 0; i < 9; i++) defs.push({ kind: 'p', f: i / 8 });
  for (let i = 0; i < 11; i++) defs.push({ kind: 'c', f: i / 10 });
  const wingMat = new THREE.MeshStandardMaterial({ roughness: 0.78, side: THREE.DoubleSide });
  const feathers = new THREE.InstancedMesh(featherG, wingMat, defs.length * 2);
  feathers.castShadow = feathers.receiveShadow = true; feathers.frustumCulled = false; root.add(feathers);
  const wings = [1, -1].map((s, w) => {
    defs.forEach((d, i) => feathers.setColorAt(w * defs.length + i, d.kind === 'p' ? charcoal : d.kind === 's' ? cc.copy(WHITE).lerp(grey, 1) : d.kind === 'c' ? WHITE : cc.copy(WHITE).lerp(grey, 0.3)));
    const armG = loftGeometry(18, 14), arm = mesh(root, armG, white); arm.frustumCulled = false;
    const hand = new Baker();
    for (let i = 0; i < 4; i++) hand.add(ball, TRS([0.045 - i * 0.03, 0.012, 0], [0, 0, 0], [0.019, 0.034, 0.036]), i % 2 ? 0xfffdf8 : 0xf1ede4);
    hand.add(ball, TRS([0.0, 0.028, 0], [0, 0, 0], [0.062, 0.024, 0.036]), WHITE);
    return { s, armG, sh: V(), el: V(), wr: V(), hand: mesh(root, hand.build(), vc) };
  });

  /* ---------- 状态与逐帧更新 ---------- */
  const st = { yaw: 0, pitch: 0, open: 0, full: 0, blink: 0, nextBlink: 2, spread: 0, gulps: [], happy: 0 };
  const r = rng(99), X = V(), Y = V(), Z = V(), P = V(), dF = V(), dS = V(), nF = V(), nS = V(), pole = V(), T = V(), hv = V();
  const m4 = new THREE.Matrix4(), scl = new THREE.Matrix4(), q = new THREE.Quaternion(), ee = new THREE.Euler();
  const mouth = V();

  function placeFeather(idx, base, dir, nor, len, wid) {
    X.copy(dir).normalize(); Y.copy(nor).addScaledVector(X, -nor.dot(X)).normalize(); Z.crossVectors(X, Y);
    m4.makeBasis(X, Y, Z).setPosition(base); scl.makeScale(len, 1, wid); feathers.setMatrixAt(idx, m4.multiply(scl));
  }

  const api = {
    root, st, mouth, head,
    /** 鱼入口：喉囊鼓起，随后沿脖子咽下 */
    swallow() { st.gulps.push(0); },
    blinkHappy() { st.happy = 1.1; },
    /**
     * @param o.pedals/o.grips 车架坐标系下的脚踏与把手位置；o.look 目标 {yaw,pitch}；
     *          o.open 张嘴 0..1；o.spread 展翅 0..1；o.flap 扇翅相位；o.wind 风速；o.bob 上下起伏
     */
    update(dt, time, o) {
      st.yaw = damp(st.yaw, o.look.yaw, 6, dt); st.pitch = damp(st.pitch, o.look.pitch, 6, dt);
      st.open = damp(st.open, o.open, 14, dt); st.spread = o.spread;
      let full = 0; st.gulps = st.gulps.filter((g) => g < 2.1);
      st.gulps = st.gulps.map((g) => { full = Math.max(full, smooth(0, 0.12, g) * (1 - smooth(0.75, 1.15, g))); return g + dt; });
      st.full = damp(st.full, full, 12, dt);
      const chew = st.full * Math.sin(time * 17) * 0.5;

      /* 头颈 */
      const hx = HEAD0.x - Math.max(0, st.pitch) * 0.10 + o.wind * 0.004, hy = HEAD0.y + o.bob * 0.6 + chew * 0.012 - st.spread * 0.10, hz = -Math.sin(st.yaw) * 0.10;
      head.position.set(hx + st.spread * 0.10, hy, hz);
      head.rotation.set(Math.sin(time * 0.9) * 0.03 - o.lean * 0.7, st.yaw, st.pitch + chew * 0.05);
      head.updateMatrix();
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = live[i], k = smooth(4, 9.5, i);
        if (i >= 9) { hv.set(a[0] - HEAD0.x, a[1] - HEAD0.y, 0).applyMatrix4(head.matrix); b[0] = hv.x; b[1] = hv.y; b[2] = hv.z; if (i === 9) { b[0] = lerp(a[0] + head.position.x - HEAD0.x, b[0], 0.7); b[2] *= 0.8; } } else {
          b[0] = a[0] + k * (head.position.x - HEAD0.x); b[1] = a[1] + o.bob * smooth(0, 5, i) * 0.6 + k * (hy - HEAD0.y - o.bob * 0.6); b[2] = k * hz;
        }
        const breathe = 1 + 0.012 * Math.sin(time * 2.1) * (i > 1 && i < 6 ? 1 : 0);
        b[3] = a[3] * breathe; b[4] = a[4] * breathe;
        for (const g of st.gulps) { const c = lerp(9.4, 4.5, (g - 0.95) / 0.95), w = Math.exp(-((i - c) ** 2) * 1.1) * (g > 0.9 ? smooth(0.9, 1.05, g) : 0); b[3] += w * 0.075; b[4] += w * 0.075; }
      }
      updateLoft(bodyG, spine(live));
      jaw.rotation.z = -st.open * 0.62 - st.full * 0.05; bill.rotation.z = st.open * 0.16;
      shapePouch(clamp(st.full + st.open * 0.38), 0.05 * Math.sin(time * 9) * (0.4 + st.full + st.spread));
      mouth.set(0.42, -0.10 - st.open * 0.10, 0).applyMatrix4(head.matrix);

      /* 眨眼 */
      st.nextBlink -= dt; if (st.nextBlink < 0) { st.nextBlink = r.range(1.6, 4.5); st.blink = 0.16; }
      st.blink = Math.max(0, st.blink - dt); st.happy = Math.max(0, st.happy - dt);
      const shut = st.happy > 0 ? 1 : st.blink > 0 ? Math.sin(st.blink / 0.16 * Math.PI) : 0;
      for (const l of lids) { l.visible = shut > 0.1; l.scale.y = 0.050 * lerp(0.3, 1, shut); l.position.y = 0.037 + 0.030 * (1 - shut); }
      crest.rotation.z = -0.12 * Math.min(1, o.wind / 6) + Math.sin(time * 7) * 0.05 * (0.5 + o.wind * 0.12);
      tailM.rotation.z = 0; tailM.position.y = Math.sin(time * 3) * 0.004;

      /* 围巾 */
      scarf.position.set((live[6][0] + live[7][0]) / 2 + 0.012, (live[6][1] + live[7][1]) / 2 + 0.03, (live[6][2] + live[7][2]) / 2);
      scarf.rotation.z = 0.02;
      const gust = clamp(o.wind / 7, 0.12, 1.15);
      ribbons.forEach((m, n) => {
        const p = m.geometry.attributes.position.array, L = n ? 0.62 : 0.80;
        let x = scarf.position.x - 0.13, y = scarf.position.y + 0.02 - n * 0.02, z = 0.10;
        for (let i = 0; i <= SN; i++) {
          const u = i / SN, ph = time * (5 + gust * 7) - u * 7 - n * 1.7;
          const ang = -lerp(1.2, -0.10 + n * 0.20, gust) + Math.sin(ph) * 0.55 * u + (o.vy || 0) * -0.18 * u;
          x -= Math.cos(ang) * L / SN; y += Math.sin(ang) * L / SN; z += (0.10 * Math.cos(ph * 0.8 + n) * u + 0.16) * L / SN * 1.4;
          const w = lerp(0.055, 0.085, u);
          for (let j = 0; j <= SW; j++) {
            const v = j / SW - 0.5, k = (j * (SN + 1) + i) * 3;
            p[k] = x + Math.sin(ang) * v * w * 1.3; p[k + 1] = y + Math.cos(ang) * v * w * 2; p[k + 2] = z + Math.sin(ph * 0.7 + v * 2) * 0.022 * u;
          }
        }
        m.geometry.attributes.position.needsUpdate = true; m.geometry.computeVertexNormals();
      });

      /* 腿：脚踏带着脚，膝盖由 IK 求出 */
      legs.forEach((l, i) => {
        const ped = o.pedals[i], pitch = -0.10 + 0.20 * Math.sin(o.crank + (i ? Math.PI : 0) + 0.6);
        l.hip.y = 1.62 + o.bob * 0.5;
        l.foot.position.set(-0.095, 0.078, 0).applyAxisAngle(Z.set(0, 0, 1), pitch).add(ped); l.foot.position.z = l.s * 0.19; l.foot.rotation.z = pitch;
        l.ankle.copy(l.foot.position);
        ik(l.hip, l.ankle, THIGH, SHIN, pole.set(1, 0.25, 0.10 * l.s), l.knee);
        T.subVectors(l.knee, l.hip); const len = T.length();
        l.thigh.matrix.compose(P.copy(l.hip).addScaledVector(T, 0.5), q.setFromUnitVectors(Y.set(0, 1, 0), T.normalize()), hv.set(1, len, 1));
        between(l.knee, l.ankle, 0.025, l.shin.matrix); l.knob.position.copy(l.knee);
      });

      /* 翅膀：握把姿态 ↔ 展翅姿态 */
      const sp = st.spread;
      wings.forEach((w, wi) => {
        const s = w.s, flap = Math.sin(o.flap);
        w.sh.set(0.03, 2.03 + o.bob * 0.6, 0.235 * s);
        T.set(-0.10, 0.20 + flap * 0.44, s * (0.82 - Math.abs(flap) * 0.09)).add(w.sh);
        w.wr.copy(o.grips[wi]).lerp(T, sp); w.wr.y += Math.sin(sp * Math.PI) * 0.12;
        pole.set(lerp(-0.75, 0.30, sp), lerp(-0.30, 0.70, sp), lerp(0.75, 0.0, sp) * s).normalize();
        ik(w.sh, w.wr, UPPER, FORE, pole, w.el);
        const a = w.sh, e = w.el, b = w.wr;
        const inx = lerp(-0.10, -0.03, sp), g = lerp(1, 0.62, sp);
        updateLoft(w.armG, spine([[a.x + inx, a.y - 0.03, a.z - 0.12 * s, .06, .06], [a.x, a.y, a.z, .125 * g, .10 * g], [lerp(a.x, e.x, .55), lerp(a.y, e.y, .55), lerp(a.z, e.z, .55), .095 * g, .075 * g], [e.x, e.y, e.z, .075 * g, .062 * g], [lerp(e.x, b.x, .5), lerp(e.y, b.y, .5), lerp(e.z, b.z, .5), .058, .045], [b.x, b.y, b.z, .036, .032], [b.x + (b.x - e.x) * 0.03, b.y + (b.y - e.y) * 0.03, b.z, .012, .012]]));
        w.hand.position.copy(b); w.hand.rotation.set(0, 0, 0.05 * (1 - sp)); w.hand.visible = sp < 0.5;
        X.subVectors(b, a).normalize();                              // 展向
        nS.crossVectors(X, hv.set(-1, 0, 0)).multiplyScalar(s).normalize(); if (nS.y < 0) nS.negate();
        nF.set(-0.12, 0.35, s).normalize();
        const flut = Math.sin(time * 13) * 0.02 * clamp(o.wind / 8);
        defs.forEach((d, i) => {
          const f = d.f, id = wi * defs.length + i; let len, wid, lift;
          if (d.kind === 't') {        // 肩部三级飞羽
            P.lerpVectors(a, e, lerp(0.05, 0.95, f)); dF.set(-1, -0.42 - f * 0.12, 0.10 * s); dS.set(-1, -0.05, s * 0.04 * f);
            len = lerp(lerp(0.46, 0.52, f), 0.46, sp); wid = 1.7; lift = 0.004 * i;
          } else if (d.kind === 's') { // 次级飞羽
            P.lerpVectors(e, b, f); T.lerpVectors(e, b, f * 0.62); P.lerpVectors(T, P, sp);
            dF.set(-1, -0.42 + f * 0.05, 0.05 * s); dS.set(-1, -0.03, s * lerp(0.05, 0.45, f));
            len = lerp(lerp(0.62, 0.34, f), 0.52, sp); wid = 1.55; lift = -0.006 - 0.002 * i;
          } else if (d.kind === 'p') { // 黑色初级飞羽：收拢时叠在翼尖，展开时扇形张开
            T.lerpVectors(e, b, f * 0.18); P.copy(b).lerp(e, 0.06 * (1 - f)); P.lerpVectors(T, P, sp);
            const a2 = lerp(0.48, 1.42, f); dF.set(-1, -0.30 - f * 0.16, -0.02 * s); dS.set(-Math.cos(a2), 0.06 + flap * -0.10 * f, Math.sin(a2) * s);
            len = lerp(lerp(0.80, 0.64, f), lerp(0.60, 0.72, f), sp); wid = 1.25; lift = -0.020 - 0.0018 * (i - 14);
          } else {                     // 覆羽
            f < 0.4 ? P.lerpVectors(a, e, f / 0.4) : P.lerpVectors(e, b, (f - 0.4) / 0.6 * lerp(0.75, 1, sp));
            dF.set(-1, -0.50, 0.12 * s); dS.set(-1, -0.02, s * 0.35 * f); len = lerp(lerp(0.34, 0.22, f), 0.30, sp); wid = 1.7; lift = 0.035 + 0.002 * i;
          }
          dF.normalize().lerp(dS.normalize(), sp); dF.y += flut * (i % 3 - 1);
          Y.copy(nF).lerp(nS, sp).normalize(); P.addScaledVector(Y, lift);
          placeFeather(id, P, dF, T.copy(Y), len, wid);
        });
      });
      feathers.instanceMatrix.needsUpdate = true;
    },
  };
  return api;
}

/** 单根羽毛：沿 +X 长 1，中间略拱 */
function featherGeometry() {
  const N = 12, M = 4, g = new THREE.PlaneGeometry(1, 1, N, M), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + 0.5, v = -p.getY(i) * 2;
    const w = 0.056 * Math.pow(Math.sin(Math.PI * Math.pow(clamp(u * 0.93 + 0.055), 0.72)), 0.6);
    p.setXYZ(i, u, 0.013 * (1 - v * v) * Math.sin(Math.PI * u) + 0.012 * Math.sin(u * 2.6), v * w);
  }
  g.computeVertexNormals(); return g;
}

/** 三趾蹼足：原点在脚踝 */
function footGeometry() {
  const b = new Baker(), web = [], tips = [[0.215, -0.115], [0.255, 0], [0.215, 0.115]];
  const s = new THREE.Shape(); s.moveTo(-0.01, -0.022); s.lineTo(tips[0][0], tips[0][1]);
  s.quadraticCurveTo(0.20, -0.05, tips[1][0], tips[1][1]); s.quadraticCurveTo(0.20, 0.05, tips[2][0], tips[2][1]); s.lineTo(-0.01, 0.022);
  b.add(new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.003, bevelSegments: 2 }), TRS([0, -0.052, 0], [Math.PI / 2, 0, 0]), 0xffffff);
  for (const t of tips) b.add(loft([[-0.01, -0.03, 0, .02, .02], [t[0] * 0.5, -0.048, t[1] * 0.5, .014, .014], [t[0], -0.056, t[1], .012, .014], [t[0] + 0.02, -0.062, t[1] * 1.08, .003, .003]], 10, 8), I, 0xffffff);
  b.add(loft([[0.005, 0.02, 0, .026, .026], [-0.01, -0.03, 0, .026, .024], [-0.06, -0.058, 0, .004, .006]], 8, 8), I, 0xffffff);
  return b.build();
}

/** 后座上的乘客：一只兴奋的小螃蟹 */
export function buildCrab() {
  const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45 }), ball = new THREE.SphereGeometry(1, 16, 12);
  const b = new Baker(), RED = 0xef5a3c;
  b.add(ball, TRS([0, 0.075, 0], [0, 0, 0], [0.082, 0.058, 0.11]), (x, y, z, c) => c.set(RED).lerp(BLUSH, clamp(-y) * 0.8));
  for (const s of [1, -1]) {
    for (let i = 0; i < 3; i++) b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-0.045 + i * 0.04, 0.07, 0.08 * s), V(-0.055 + i * 0.05, 0.095, 0.145 * s), V(-0.06 + i * 0.055, 0.008, 0.175 * s)]), 8, 0.009, 6), I, 0xd8482e);
    b.add(new THREE.CylinderGeometry(0.007, 0.007, 0.06, 6), TRS([0.045, 0.145, 0.034 * s]), RED);
    b.add(ball, TRS([0.045, 0.182, 0.034 * s], [0, 0, 0], 0.024), 0xffffff); b.add(ball, TRS([0.062, 0.184, 0.037 * s], [0, 0, 0], 0.012), 0x111111);
  }
  const m = new THREE.Mesh(b.build(), mat); m.castShadow = true; g.add(m);
  const cb = new Baker();
  cb.add(new THREE.CylinderGeometry(0.012, 0.012, 0.09, 6), TRS([0, 0.045, 0]), 0xd8482e);
  cb.add(new THREE.TorusGeometry(0.032, 0.017, 8, 18, 5.0), TRS([0, 0.12, 0], [0, 0, 1.57 + 0.64]), RED);
  const cg = cb.build();
  const claws = [1, -1].map((s) => { const c = new THREE.Mesh(cg, mat); c.castShadow = true; c.position.set(0.05, 0.09, 0.10 * s); g.add(c); return c; });
  return { root: g, update(t, joy) { claws.forEach((c, i) => { const s = i ? -1 : 1; c.rotation.x = s * (0.45 + Math.sin(t * (5 + joy * 9) + i * 1.3) * (0.22 + joy * 0.3)); }); m.position.y = Math.abs(Math.sin(t * 5)) * 0.012 * (1 + joy * 3); } };
}

export { fishBaker };
