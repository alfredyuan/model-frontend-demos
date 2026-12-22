import * as THREE from 'three';
import { V, rng, clamp, lerp, smooth, Baker, TRS, between, canvasTexture, loft } from './utils.js';

export const L = 120;                  // 一个路段的长度；三段首尾相接循环播放
export const SEA_Y = -0.55;
const K = Math.PI * 2 / L;
export const shoreZ = (x) => -10.2 + 1.3 * Math.sin(K * 2 * x) + 0.6 * Math.sin(K * 5 * x + 1);
const I = new THREE.Matrix4();

/** 地形高度（x 方向以 L 为周期） */
export function groundY(x, z) {
  if (z < -2.6) {
    const t = (-2.6 - z) / (-2.6 - shoreZ(x));
    const dune = 0.10 * Math.sin(K * 9 * x + z) * smooth(0, 0.25, t) * (1 - smooth(0.4, 0.8, t));
    return SEA_Y * Math.pow(t, 1.4) + dune;
  }
  if (z > 2.2) {
    const k = smooth(2.2, 5, z);
    const bump = 0.10 * Math.sin(K * 7 * x + z * 0.8) + 0.07 * Math.sin(K * 13 * x - z * 0.5);
    const hill = smooth(15, 62, z) * (8 + 4.5 * Math.sin(K * 2 * x + 0.6) + 2.4 * Math.sin(K * 5 * x + z * 0.06));
    return k * bump + hill;
  }
  return 0;
}

export class World {
  constructor(scene, { mobile }) {
    this.scene = scene; this.time = { value: 0 }; this.night = { value: 0 }; this.dist = { value: 0 };
    this.chunks = [-1, 0, 1].map(() => { const g = new THREE.Group(); scene.add(g); return g; });
    this.buildTerrain(); this.buildRoad(); this.buildProps(mobile); this.buildSea(); this.buildFar(); this.buildGulls(); this.buildDolphins(); this.buildParticles(mobile);
  }
  each(fn) { for (const c of this.chunks) c.add(fn()); }

  buildTerrain() {
    const zs = [-30, -22, -17, -14.5, -13, -12, -11.2, -10.4, -9.6, -8.8, -8, -7, -6, -5, -4, -3.2, -2.6, 2.2, 2.8, 3.6, 4.6, 6, 8, 10.5, 13.5, 17, 21, 26, 32, 39, 47, 56, 66, 78, 92], NX = 100;
    const pos = [], col = [], idx = [], c = new THREE.Color(), r = rng(3);
    const sand = new THREE.Color(0xf2d9a4), wet = new THREE.Color(0xb9945f), under = new THREE.Color(0x9db58c), g1 = new THREE.Color(0x86b84f), g2 = new THREE.Color(0x5f9a45), g3 = new THREE.Color(0xc7c765);
    for (let j = 0; j < zs.length; j++) for (let i = 0; i <= NX; i++) {
      const x = (i / NX - 0.5) * L, z = zs[j]; pos.push(x, groundY(x, z), z);
      const n = r() * 0.08;
      if (z <= -2.6) { const d = shoreZ(x) - z; c.copy(sand).lerp(wet, smooth(-2.1, -0.4, d) * 0.8).lerp(under, smooth(0, 4, d)); } else {
        const m = 0.5 + 0.5 * Math.sin(K * 4 * x + z * 0.35) * Math.cos(K * 6 * x - z * 0.21);
        c.copy(g1).lerp(g2, m).lerp(g3, smooth(0.6, 1, Math.sin(K * 3 * x + z * 0.13)) * 0.45 + (z < 2.7 ? 0.45 : 0));
      }
      c.multiplyScalar(0.96 + n); col.push(c.r, c.g, c.b);
    }
    for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    // 路段接缝处法线取平均，避免明暗断线
    const n = g.attributes.normal;
    for (let j = 0; j < zs.length; j++) { const a = j * (NX + 1), b = a + NX, v = V(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, envMapIntensity: 0.5 });
    this.each(() => { const m = new THREE.Mesh(g, mat); m.receiveShadow = true; return m; });
  }

  buildRoad() {
    const map = canvasTexture(1024, 512, (c, w, h) => {
      const r = rng(8); c.fillStyle = '#8d8a8c'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) { const v = 105 + r() * 75 | 0; c.fillStyle = `rgba(${v},${v - 2},${v},.5)`; c.fillRect(r() * w, r() * h, 2, 2); }
      // 珊瑚色自行车道
      const y0 = h * 0.26, y1 = h * 0.80; c.fillStyle = 'rgba(205,98,74,.86)'; c.fillRect(0, y0, w, y1 - y0);
      for (let i = 0; i < 6000; i++) { c.fillStyle = r() > 0.5 ? 'rgba(255,190,160,.16)' : 'rgba(90,30,20,.14)'; c.fillRect(r() * w, y0 + r() * (y1 - y0), 2, 2); }
      c.fillStyle = '#fbf3df'; c.fillRect(0, y0 - 6, w, 11); c.fillRect(0, y1 - 5, w, 11);
      c.fillStyle = 'rgba(251,243,223,.9)'; for (let i = 0; i < 2; i++) c.fillRect(i * w / 2 + 90, h * 0.655, 250, 10);
    }, { repeat: [L / 8, 1] });
    const mat = new THREE.MeshStandardMaterial({ map, roughness: 0.92, envMapIntensity: 0.5 });
    const g = new THREE.PlaneGeometry(L, 4.4).rotateX(-Math.PI / 2);
    // 地面涂装：自行车标志
    const sign = canvasTexture(256, 256, (c) => {
      c.strokeStyle = c.fillStyle = '#fff6e2'; c.lineWidth = 13; c.lineCap = c.lineJoin = 'round';
      const o = (x, y, q) => { c.beginPath(); c.arc(x, y, q, 0, 7); c.stroke(); };
      o(64, 160, 40); o(192, 160, 40);
      c.beginPath(); c.moveTo(64, 160); c.lineTo(100, 100); c.lineTo(166, 100); c.lineTo(122, 160); c.closePath(); c.stroke();
      c.beginPath(); c.moveTo(122, 160); c.lineTo(92, 82); c.moveTo(76, 80); c.lineTo(108, 80); c.moveTo(192, 160); c.lineTo(160, 72); c.lineTo(186, 66); c.stroke();
    });
    const sm = new THREE.MeshStandardMaterial({ map: sign, transparent: true, opacity: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, roughness: 0.9 });
    const sg = new THREE.PlaneGeometry(1.5, 1.5).rotateX(-Math.PI / 2);
    this.each(() => {
      const o = new THREE.Group(), m = new THREE.Mesh(g, mat); m.position.set(0, 0.012, -0.2); m.receiveShadow = true; o.add(m);
      for (const x of [-40, 0, 40]) { const s = new THREE.Mesh(sg, sm); s.position.set(x + 7, 0.018, -0.35); s.receiveShadow = true; o.add(s); }
      return o;
    });
  }

  buildProps(mobile) {
    // 道具按 20m 切片，画面和阴影都只处理看得见的几片
    const slices = Array.from({ length: 6 }, () => new Baker()), at = (m) => slices[clamp(Math.floor((m.elements[12] + L / 2) / 20), 0, 5)];
    const out = { add: (g, m, c, s) => at(m).add(g, m, c, s), stamp: (b, m, t) => at(m).stamp(b, m, t) };
    const r = rng(42), W = 0xffffff;
    const ball = new THREE.IcosahedronGeometry(1, 2), rock = new THREE.IcosahedronGeometry(1, 1), cyl = new THREE.CylinderGeometry(1, 1, 1, 8), box = new THREE.BoxGeometry(1, 1, 1), cone = new THREE.ConeGeometry(1, 1, 10);
    const put = (b, x, z, ry = 0, s = 1, dy = 0, tint) => out.stamp(b, TRS([x, groundY(x, z) + dy, z], [0, ry, 0], s), tint);

    /* 棕榈 */
    const palms = [0, 1, 2].map((k) => {
      const b = new Baker(), H = 4.6 + k * 0.8, bend = 0.7 + k * 0.35;
      const at = (t) => V(bend * t * t, H * t, 0), sway = (y) => Math.pow(clamp(y / H), 2) * 0.16;
      const N = 15; for (let i = 0; i < N; i++) { const a = at(i / N), c = at((i + 1) / N); b.add(new THREE.CylinderGeometry(1.0, 0.78, 1, 8), between(a, c, lerp(0.17, 0.10, i / N)), i % 2 ? 0xa5784a : 0x8d6239, sway(a.y)); }
      const top = at(1);
      for (let i = 0; i < 11; i++) {
        const a = i / 11 * 6.283 + k, len = r.range(1.9, 2.4), droop = r.range(0.9, 1.5), g = new THREE.PlaneGeometry(1, 1, 12, 2), p = g.attributes.position;
        for (let q = 0; q < p.count; q++) { const u = p.getX(q) + 0.5, v = p.getY(q) * 2, w = 0.34 * Math.sin(Math.PI * Math.pow(u * 0.97 + 0.015, 0.7)); p.setXYZ(q, u * len, 0.55 * Math.sin(u * 2.2) - droop * u * u * 1.15 - Math.abs(v) * w * 0.7, v * w); }
        g.computeVertexNormals(); const m = TRS([top.x, top.y, top.z], [0, a, 0]); const gi = g.toNonIndexed();
        // 双面叶片：正反各烘一份
        const back = gi.clone(), bp = back.attributes.position, bn = back.attributes.normal;
        for (let q = 0; q < bp.count; q += 3) { const t = [bp.getX(q), bp.getY(q), bp.getZ(q)], n = [bn.getX(q), bn.getY(q), bn.getZ(q)]; bp.setXYZ(q, bp.getX(q + 1), bp.getY(q + 1), bp.getZ(q + 1)); bn.setXYZ(q, bn.getX(q + 1), bn.getY(q + 1), bn.getZ(q + 1)); bp.setXYZ(q + 1, ...t); bn.setXYZ(q + 1, ...n); }
        for (let q = 0; q < bn.count; q++) bn.setXYZ(q, -bn.getX(q), -bn.getY(q), -bn.getZ(q));
        const c = (x, y, z, cc) => cc.set(0x3f9443).lerp(new THREE.Color(0xa5c94e), clamp(x / len) * 0.6);
        b.add(gi, m, c, (x) => 0.16 + x * 0.09); b.add(back, m, c, (x) => 0.16 + x * 0.09);
      }
      for (let i = 0; i < 4; i++) b.add(ball, TRS([top.x + Math.cos(i * 1.7) * 0.16, top.y - 0.16, Math.sin(i * 1.7) * 0.16], [0, 0, 0], 0.115), 0x7a4b25, 0.16);
      return b;
    });
    for (const [x, z, k] of [[-52, -5.2, 0], [-49.5, -6.4, 2], [-27, -5.6, 1], [-8, -6.2, 0], [-5.6, -5.0, 2], [17, -5.8, 1], [38, -5.0, 0], [41, -6.6, 1], [55, -5.5, 2], [-40, 13, 1], [-12, 15, 2], [8, 13.5, 0], [30, 14, 1], [48, 16, 2]]) put(palms[k], x, z, r() * 6.28, r.range(0.9, 1.1));

    /* 沿海木桩与绳索 */
    const post = new Baker(); post.add(new THREE.CylinderGeometry(0.055, 0.065, 0.62, 8), TRS([0, 0.31, 0]), 0xe9dcc0).add(new THREE.CylinderGeometry(0.058, 0.058, 0.09, 8), TRS([0, 0.56, 0]), 0x2b5f8a).add(ball, TRS([0, 0.62, 0], [0, 0, 0], [0.055, 0.03, 0.055]), 0x2b5f8a);
    const rope = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 1, 2, 3, 4].map((i) => V(i * 0.625, 0.47 - 0.16 * Math.sin(i / 4 * Math.PI), 0))), 12, 0.014, 5);
    for (let x = -L / 2; x < L / 2; x += 2.5) { out.stamp(post, TRS([x, 0, -2.52])); out.add(rope, TRS([x, 0, -2.52]), 0xc9a673); }
    for (let x = -L / 2 + 0.5; x < L / 2; x += 1) out.add(box, TRS([x, 0.03, 2.08], [0, 0, 0], [0.96, 0.09, 0.15]), (Math.floor(x) % 2 ? 0xdcd3c1 : 0xcbbfa9));

    /* 路灯 */
    this.lampX = [-50, -30, -10, 10, 30, 50];
    for (const x of this.lampX) {
      out.add(cyl, TRS([x, 0.10, -2.85], [0, 0, 0], [0.09, 0.2, 0.09]), 0x20444f).add(cyl, TRS([x, 1.75, -2.85], [0, 0, 0], [0.035, 3.3, 0.035]), 0x27525e);
      out.add(new THREE.TorusGeometry(0.32, 0.022, 6, 16, Math.PI / 2), TRS([x, 3.38, -2.53], [0, Math.PI / 2, 0]), 0x27525e);
      out.add(cone, TRS([x, 3.68, -2.44], [0, 0, 0], [0.2, 0.15, 0.2]), 0x27525e).add(ball, TRS([x, 3.55, -2.44], [0, 0, 0], 0.095), 0xfff1c9);
    }

    /* 沙滩：阳伞、躺椅、冲浪板、沙堡、礁石、彩色更衣屋 */
    const umb = (c1, c2) => {
      const b = new Baker(); b.add(cyl, TRS([0, 1.05, 0], [0, 0, 0], [0.025, 2.1, 0.025]), 0xf4ead6);
      for (let i = 0; i < 10; i++) b.add(new THREE.SphereGeometry(1.25, 3, 6, i / 10 * 6.283, 0.6284, 0, 1.12), TRS([0, 0.95, 0], [0, 0, 0], [1, 0.92, 1]), i % 2 ? c1 : c2);
      for (let i = 0; i < 10; i++) { const g = new THREE.SphereGeometry(1.24, 3, 6, i / 10 * 6.283, 0.6284, 0, 1.12).toNonIndexed(), p = g.attributes.position, n = g.attributes.normal; for (let q = 0; q < p.count; q += 3) { const a = [p.getX(q), p.getY(q), p.getZ(q)]; p.setXYZ(q, p.getX(q + 1), p.getY(q + 1), p.getZ(q + 1)); p.setXYZ(q + 1, ...a); } for (let q = 0; q < n.count; q++) n.setXYZ(q, -n.getX(q), -n.getY(q), -n.getZ(q)); b.add(g, TRS([0, 0.95, 0], [0, 0, 0], [1, 0.92, 1]), i % 2 ? c1 : c2); }
      return b;
    };
    const lounger = new Baker(); lounger.add(box, TRS([0.2, 0.28, 0], [0, 0, 0], [1.1, 0.06, 0.55]), W).add(box, TRS([-0.6, 0.48, 0], [0, 0, -0.75], [0.7, 0.06, 0.55]), W);
    for (const [x, z] of [[0.65, 0.22], [0.65, -0.22], [-0.3, 0.22], [-0.3, -0.22]]) lounger.add(cyl, TRS([x, 0.13, z], [0, 0, 0], [0.025, 0.28, 0.025]), 0xc99a62);
    const cols = [[0xe8503a, 0xfff4e0], [0x2f7fb8, 0xfff4e0], [0xf4b63a, 0xfff4e0], [0x3aa08f, 0xfff4e0]];
    [[-44, -7], [-34, -6.6], [-18, -7.4], [2.5, -7.2], [10, -6.4], [26, -7.3], [33, -6.7], [49, -7.2]].forEach(([x, z], i) => { put(umb(...cols[i % 4]), x, z, r() * 3, 1, -0.1); put(lounger, x + 0.9, z + 0.5, r.range(1.2, 1.9), 1, 0, cols[(i + 1) % 4][0]); });
    const board = (c1) => { const b = new Baker(); b.add(ball, TRS([0, 0.95, 0], [0, 0, 0.12], [0.27, 1.1, 0.045]), (x, y, z, c) => c.set(Math.abs(x) < 0.13 ? 0xfff6e4 : c1)); return b; };
    [[-22, -4.6], [-21.3, -4.7], [-20.6, -4.55], [21, -4.6], [21.8, -4.7]].forEach(([x, z], i) => put(board([0x2aa3a0, 0xf0663f, 0xf3b73c][i % 3]), x, z, r.range(-0.3, 0.3)));
    const castle = new Baker(), SAND = 0xe0bd7d; castle.add(cyl, TRS([0, 0.14, 0], [0, 0, 0], [0.42, 0.28, 0.42]), SAND);
    for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785, x = Math.cos(a) * 0.4, z = Math.sin(a) * 0.4; castle.add(cyl, TRS([x, 0.23, z], [0, 0, 0], [0.13, 0.46, 0.13]), SAND).add(cone, TRS([x, 0.55, z], [0, 0, 0], [0.15, 0.2, 0.15]), 0xc99a5a); }
    castle.add(cyl, TRS([0, 0.4, 0], [0, 0, 0], [0.18, 0.4, 0.18]), SAND).add(cone, TRS([0, 0.72, 0], [0, 0, 0], [0.21, 0.26, 0.21]), 0xc99a5a).add(cyl, TRS([0, 1.0, 0], [0, 0, 0], [0.008, 0.36, 0.008]), 0x6b4a2a).add(box, TRS([0.1, 1.12, 0], [0, 0, 0], [0.2, 0.11, 0.01]), 0xe8503a);
    for (const [x, z] of [[-13.5, -4.7], [13.5, -5.2], [45, -4.8]]) put(castle, x, z, r() * 3);
    const hut = (c1, c2) => {
      const b = new Baker(); b.add(box, TRS([0, 0.95, 0], [0, 0, 0], [1.5, 1.5, 1.4]), (x, y, z, c) => c.set(c1));
      for (let i = 0; i < 5; i++) b.add(box, TRS([-0.6 + i * 0.3, 0.95, 0.705], [0, 0, 0], [0.15, 1.5, 0.02]), c2);
      b.add(box, TRS([0, 0.82, 0.725], [0, 0, 0], [0.62, 1.22, 0.03]), 0xfff8e8).add(ball, TRS([0.2, 0.8, 0.76], [0, 0, 0], 0.035), 0xd49a2a);
      const g = new THREE.CylinderGeometry(1, 1, 1, 3); b.add(g, TRS([0, 1.93, 0], [Math.PI / 2, 0, 0], [1.0, 1.6, 0.46]).multiply(TRS([0, 0, 0], [0, Math.PI, 0])), 0xfff4e0);
      for (const s of [1, -1]) b.add(box, TRS([0.44 * s, 2.02, 0], [0, 0, -0.68 * s], [1.2, 0.07, 1.75]), c2);
      for (const [x, z] of [[-.6, .6], [.6, .6], [-.6, -.6], [.6, -.6]]) b.add(cyl, TRS([x, 0.05, z], [0, 0, 0], [0.05, 0.5, 0.05]), 0x8d6239);
      return b;
    };
    [[-24.6, 0], [-22.4, 1], [-20.2, 2], [-18, 3]].forEach(([x, k]) => put(hut(cols[k][0], [0xffe3d2, 0xdceefa, 0xfff0c8, 0xd9f2e6][k]), x, 9.2, Math.PI, 1, 0.1));
    const rocks = new Baker(); for (let i = 0; i < 6; i++) { const s = r.range(0.25, 0.75); rocks.add(rock, TRS([r.range(-1.2, 1.2), s * 0.25, r.range(-0.8, 0.8)], [r() * 3, r() * 3, 0], [s, s * r.range(0.6, 0.9), s]), new THREE.Color(0x7c7f86).lerp(new THREE.Color(0xb7a48e), r())); }
    for (const x of [-56, -30, -1, 22, 44]) put(rocks, x, shoreZ(x) + r.range(-0.8, 0.5), r() * 6, r.range(0.8, 1.4));

    /* 草丛与野花 */
    const petal = new THREE.OctahedronGeometry(1, 0), blade = new THREE.ConeGeometry(0.018, 1, 3, 1, true).translate(0, 0.5, 0), flowers = [0xffffff, 0xffd447, 0xff7d8c, 0xb58cff, 0xff9d4a];
    const n = mobile ? 700 : 1100;
    for (let i = 0; i < n; i++) {
      const x = r.range(-L / 2, L / 2), beach = r() < 0.14, z = beach ? r.range(-4.3, -2.9) : 2.35 + Math.pow(r(), 2.2) * 9, y = groundY(x, z), h = r.range(0.16, 0.36), green = beach ? 0xb7ad5c : r.pick([0x6fae45, 0x8cc152, 0x4f9340]);
      for (let k = 0; k < 4; k++) out.add(blade, TRS([x + r.range(-0.06, 0.06), y - 0.02, z + r.range(-0.06, 0.06)], [r.range(-0.4, 0.4), 0, r.range(-0.4, 0.4)], [1, h * r.range(0.7, 1.1), 1]), green, (px, py) => py * 0.05);
      if (!beach && r() < 0.42) { const c = r.pick(flowers), fx = x + 0.05, fh = h * 1.15; out.add(blade, TRS([fx, y, z], [0, 0, 0], [0.5, fh, 0.5]), 0x4f9340); for (let k = 0; k < 5; k++) { const a = k * 1.2566; out.add(petal, TRS([fx + Math.cos(a) * 0.032, y + fh, z + Math.sin(a) * 0.032], [0.3, -a, 0], [0.028, 0.009, 0.019]), c, 0.03); } out.add(petal, TRS([fx, y + fh + 0.008, z], [0, 0, 0], 0.016), 0xe39a1c, 0.03); }
    }

    /* 内陆：圆树与红瓦小屋 */
    const tree = [0, 1].map((k) => { const b = new Baker(); b.add(cyl, TRS([0, 0.7, 0], [0, 0, 0], [0.13, 1.5, 0.13]), 0x7a5533); for (const [x, y, z, s] of [[0, 2.0, 0, 1.0], [0.6, 1.65, 0.2, 0.7], [-0.55, 1.75, -0.2, 0.72], [0.1, 2.65, 0.1, 0.65]]) b.add(ball, TRS([x, y, z], [0, 0, 0], s), (px, py, pz, c) => c.set(k ? 0x3f8a4a : 0x6aa646).multiplyScalar(0.78 + 0.28 * (py * 0.5 + 0.5)), 0.03); return b; });
    for (let i = 0; i < 46; i++) { const z = 15 + Math.pow(r(), 1.2) * 50; put(tree[i % 2], r.range(-L / 2, L / 2), z, r() * 6, r.range(0.9, 1.9)); }
    const house = new Baker(); house.add(box, TRS([0, 1, 0], [0, 0, 0], [3.4, 2.4, 2.6]), 0xfff6e6).add(box, TRS([0.9, 0.7, -1.32], [0, 0, 0], [0.7, 1.5, 0.06]), 0x2f7fb8);
    for (const s of [1, -1]) house.add(box, TRS([0, 2.62, 0.72 * s], [0.62 * s, 0, 0], [3.8, 0.12, 1.85]), 0xd9603b).add(box, TRS([-0.8 + (s - 1) * 0.0, 1.25, -1.32], [0, 0, 0], [0.7, 0.7, 0.05]), 0xffe3a0);
    house.add(box, TRS([-1.1, 3.1, 0.5], [0, 0, 0], [0.4, 1, 0.4]), 0xf0dcc0);
    for (const [x, z] of [[-46, 24], [-6, 27], [2, 32], [22, 23], [27, 30], [52, 28]]) put(house, x, z, r.range(-0.4, 0.4), 1.15);

    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, envMapIntensity: 0.6 });
    mat.onBeforeCompile = (s) => {
      s.uniforms.uTime = this.time;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float sway; uniform float uTime;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n float ph = uTime*1.5 + position.x*0.35 + position.z*0.6; transformed.x += sway*(sin(ph)+0.4*sin(ph*2.3)-0.5); transformed.z += sway*0.5*cos(ph*0.8);');
    };
    for (const s of slices) { const g = s.build(); this.each(() => { const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; }); }

    /* 夜里的灯光：光晕精灵 + 地面光斑 */
    const soft = this.soft = canvasTexture(128, 128, (c) => { const q = c.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(0.25, 'rgba(255,255,255,.45)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 128, 128); });
    const o = { map: soft, color: 0xffc873, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false };
    this.haloMat = new THREE.SpriteMaterial(o); this.poolMat = new THREE.MeshBasicMaterial({ ...o, polygonOffset: true, polygonOffsetFactor: -3 });
    const pg = new THREE.PlaneGeometry(5.5, 4.2).rotateX(-Math.PI / 2);
    this.lights = this.chunks.map((c) => { const grp = new THREE.Group(); for (const x of this.lampX) { const h = new THREE.Sprite(this.haloMat); h.position.set(x, 3.55, -2.44); h.scale.setScalar(1.7); const p = new THREE.Mesh(pg, this.poolMat); p.position.set(x, 0.025, -0.6); grp.add(h, p); } c.add(grp); return grp; });
  }

  buildSea() {
    this.seaU = { uTime: this.time, uDist: { value: 0 }, uDeep: { value: new THREE.Color() }, uShallow: { value: new THREE.Color() }, uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uSun: { value: new THREE.Color() }, uSunDir: { value: V() }, uNight: this.night };
    const mat = new THREE.ShaderMaterial({
      uniforms: this.seaU, transparent: true, fog: false,
      vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
      fragmentShader: /* glsl */`
        precision highp float;
        uniform float uTime,uDist,uNight; uniform vec3 uDeep,uShallow,uTop,uHor,uSun,uSunDir; varying vec3 vW;
        float hash(vec2 p){ vec3 q = fract(vec3(p.xyx)*0.1031); q += dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
        float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
        float waves(vec2 p){ float t=uTime; return noise(p*0.45+vec2(t*0.22,t*0.35))*1.0 + noise(p*1.15+vec2(-t*0.35,t*0.5))*0.45 + noise(p*2.9+vec2(t*0.7,t*0.6))*0.18; }
        void main(){
          vec2 p = vec2(vW.x+uDist, vW.z);
          float k = ${K.toFixed(8)};
          float d = (-10.2 + 1.3*sin(k*2.0*p.x) + 0.6*sin(k*5.0*p.x+1.0)) - p.y;   // 离岸距离
          vec3 toCam = cameraPosition - vW; float dist = length(toCam); vec3 v = toCam/dist;
          float e = 0.06 + dist*0.004;
          float h0 = waves(p), hx = waves(p+vec2(e,0.0)), hz = waves(p+vec2(0.0,e));
          float amp = 0.34/(1.0+dist*0.012);
          vec3 n = normalize(vec3(-(hx-h0)/e*amp, 1.0, -(hz-h0)/e*amp));
          vec3 body = mix(uShallow, uDeep, smoothstep(0.5, 24.0, d + (h0-0.8)*5.0));
          body *= 0.86 + 0.26*h0;
          float fr = 0.03 + 0.72*pow(1.0-max(dot(n,v),0.0), 4.0);
          vec3 r = reflect(-v,n); vec3 sky = mix(uHor,uTop,smoothstep(0.0,0.6,abs(r.y)));
          vec3 col = mix(body, sky, fr);
          float s = max(dot(r,uSunDir),0.0);
          col += uSun*(pow(s,220.0)*3.2 + pow(s,28.0)*0.22)*smoothstep(0.0,3.0,d);
          // 拍岸的浪花
          float nn = noise(p*0.8+uTime*0.1), sw = 0.75*sin(uTime*0.75 + noise(vec2(p.x*0.16,uTime*0.08))*5.0);
          float edge = d + 0.5 + sw;
          float lace = smoothstep(0.35,0.75,noise(p*3.4+vec2(uTime*0.15,-uTime*0.3))+0.35*nn);
          float foam = smoothstep(0.0,0.12,edge)*(1.0-smoothstep(0.12,0.55+nn*0.6,edge));
          foam = max(foam, lace*(1.0-smoothstep(0.4,2.8,edge))*0.75);
          float roll = sin(d*0.95 + uTime*0.8 + nn*2.2 + 2.0*noise(vec2(p.x*0.13,3.0)));
          foam = max(foam, smoothstep(0.90,0.995,roll)*smoothstep(1.0,2.5,d)*(1.0-smoothstep(7.0,12.0,d))*(0.45+0.55*lace));
          foam = max(foam, smoothstep(1.30,1.48,h0)*0.35*smoothstep(8.0,20.0,d)*(1.0-smoothstep(50.0,120.0,dist)));
          vec3 fc = mix(uHor*0.55+0.5, uHor*1.1+0.05, uNight);
          col = mix(col, fc, clamp(foam,0.0,1.0)*0.92);
          col = mix(col, uHor, 1.0-exp(-pow(dist/260.0,1.6)));
          float a = smoothstep(-0.02,0.10,edge)*mix(0.62,1.0,smoothstep(0.0,4.0,d));
          a = max(a, foam);
          gl_FragColor = vec4(col, a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    const g = new THREE.PlaneGeometry(900, 440).rotateX(-Math.PI / 2);
    this.sea = new THREE.Mesh(g, mat); this.sea.position.set(0, SEA_Y, -8 - 220 + 2); this.sea.renderOrder = -1; this.scene.add(this.sea);
  }

  buildFar() {
    const r = rng(77), rock = new THREE.IcosahedronGeometry(1, 3), mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, envMapIntensity: 0.5, flatShading: true });
    this.far = [];
    const isle = (w, h, seed) => {
      const b = new Baker(), q = rng(seed);
      for (let i = 0; i < 6; i++) { const u = i / 5 * 2 - 1, s = (1 - u * u * 0.6) * q.range(0.7, 1.1); b.add(rock, TRS([u * w * 0.7, -0.5, q.range(-2, 2)], [0, q() * 3, 0], [w * 0.36 * s, h * s, w * 0.24 * s]), (x, y, z, c) => c.set(y > 0.42 + 0.12 * Math.sin(x * 9 + i) ? 0x4f8f55 : y > 0.14 ? 0x9a8a78 : 0xe5cf9f)); }
      return b;
    };
    const place = (b, x, z, f, span) => { const m = new THREE.Mesh(b.build(), mat); m.position.set(x, SEA_Y, z); this.scene.add(m); this.far.push({ m, x, f, span }); return m; };
    // 灯塔岬
    const lh = isle(15, 4.4, 4), cyl = (a, b) => new THREE.CylinderGeometry(a, b, 1, 20);
    for (let i = 0; i < 5; i++) lh.add(cyl(lerp(1.15, 0.85, (i + 1) / 5), lerp(1.15, 0.85, i / 5)), TRS([0, 4.6 + i * 1.7, 0], [0, 0, 0], [1, 1.7, 1]), i % 2 ? 0xfff8ee : 0xd8402c);
    lh.add(cyl(1.2, 1.2), TRS([0, 12.3, 0], [0, 0, 0], [1, 0.25, 1]), 0x2b3b46).add(cyl(0.6, 0.6), TRS([0, 13, 0], [0, 0, 0], [1, 1.2, 1]), 0xffe9a8).add(new THREE.ConeGeometry(1, 1, 20), TRS([0, 14.1, 0], [0, 0, 0], [0.95, 1, 0.95]), 0xd8402c);
    const house = place(lh, -34, -78, 0.10, 360);
    const beamTex = canvasTexture(8, 128, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fff'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    this.beamMat = new THREE.MeshBasicMaterial({ color: 0xffe6a6, alphaMap: beamTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
    this.beam = new THREE.Group(); this.beam.position.y = 13; house.add(this.beam);
    for (const s of [1, -1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 4.5, 70, 20, 1, true).translate(0, -35, 0), this.beamMat); c.rotation.z = s * Math.PI / 2; this.beam.add(c); }
    this.lhGlow = new THREE.Sprite(this.haloMat); this.lhGlow.scale.setScalar(9); this.lhGlow.position.y = 13; house.add(this.lhGlow);
    place(isle(26, 9, 11), 46, -98, 0.08, 360); place(isle(12, 4, 12), 100, -84, 0.10, 360); place(isle(32, 12, 13), -120, -108, 0.07, 360); place(isle(9, 3, 15), 160, -80, 0.10, 360);

    // 帆船
    const boat = (c1, c2) => {
      const b = new Baker(), tri = (pts) => { const s = new THREE.Shape(); s.moveTo(...pts[0]); s.lineTo(...pts[1]); s.lineTo(...pts[2]); return new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }); };
      b.add(loft([[-1.6, 0.35, 0, .28, .45], [-0.6, 0.25, 0, .42, .62], [0.6, 0.28, 0, .40, .52], [1.9, 0.52, 0, .05, .04]], 16, 12), I, (x, y, z, c) => c.set(y > 0.32 ? 0xfff8ec : c1));
      b.add(new THREE.CylinderGeometry(0.035, 0.05, 4.6, 6), TRS([0.1, 2.8, 0]), 0x9a6b3c).add(tri([[0, 0.9], [-1.7, 0.95], [0, 4.9]]), TRS([0.02, 0, 0], [0, 0.18, 0]), 0xfffaf0).add(tri([[0.25, 0.85], [1.75, 0.8], [0.2, 4.4]]), TRS([0, 0, 0], [0, 0.12, 0]), c2);
      return b;
    };
    this.boats = [[-20, -40, 0xd8402c, 0xf2a03a], [24, -52, 0x24527e, 0xe8604a], [70, -36, 0x2c8577, 0xffd36a], [-75, -58, 0x24527e, 0xfffaf0]].map(([x, z, a, b], i) => { const m = place(boat(a, b), x, z, 0.22, 240); m.scale.setScalar(1.15); m.userData.p = i * 1.9; return m; });
  }

  buildGulls() {
    const body = loft([[-0.34, 0, 0, .008, .05], [-0.2, 0, 0, .04, .05], [0, 0, 0, .075, .07], [0.16, 0.03, 0, .055, .05], [0.24, 0.045, 0, .045, .042], [0.30, 0.035, 0, .015, .014], [0.37, 0.025, 0, .004, .004]], 20, 10);
    const bm = new Baker().add(body, I, (x, y, z, c) => c.set(x > 0.29 ? 0xf2a01f : 0xffffff)).build();
    const wing = new THREE.PlaneGeometry(0.62, 1, 6, 1), p = wing.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 0.62 + 0.5, v = p.getY(i); const ch = 0.17 * (1 - u * u * 0.75); p.setXYZ(i, v * ch - u * u * 0.16 + 0.03, 0.09 * Math.sin(u * 3.0), u * 0.62); }
    wing.computeVertexNormals(); const wg = new Baker().add(wing, I, (x, y, z, c) => c.set(z > 0.5 ? 0x2d3440 : 0xc3cdd6)).build();
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide }), r = rng(31);
    this.gulls = Array.from({ length: 6 }, (_, i) => {
      const g = new THREE.Group(), a = new THREE.Mesh(wg, mat), b = new THREE.Mesh(wg, mat); b.scale.z = -1; g.add(new THREE.Mesh(bm, mat), a, b); g.scale.setScalar(r.range(1.0, 1.35)); this.scene.add(g);
      return { g, a, b, p: r() * 10, R: r.range(4, 8), y: r.range(4.6, 7.2), cx: r.range(-6, 5), cz: r.range(-17, -10), w: r.range(0.22, 0.36) * (i % 2 ? 1 : -1) };
    });
    this.scare = 0;
  }

  buildDolphins() {
    const b = new Baker();
    b.add(loft([[-1.0, 0, 0, .03, .03], [-0.7, 0.0, 0, .09, .07], [-0.2, 0.03, 0, .22, .19], [0.3, 0.02, 0, .235, .20], [0.65, -0.01, 0, .15, .14], [0.82, -0.05, 0, .055, .055], [1.0, -0.075, 0, .025, .03]], 30, 16), I, (x, y, z, c) => c.set(0x4d6f8c).lerp(new THREE.Color(0xe8f0f2), smooth(0.02, -0.12, y)));
    const fin = (s) => loft(s, 10, 8);
    b.add(fin([[0.12, 0.18, 0, .16, .02], [-0.04, 0.34, 0, .09, .015], [-0.16, 0.42, 0, .01, .004]]), I, 0x44637e);
    for (const s of [1, -1]) b.add(fin([[0.35, -0.10, 0.14 * s, .08, .03], [0.2, -0.26, 0.32 * s, .05, .02], [0.08, -0.32, 0.4 * s, .006, .006]]), I, 0x44637e).add(new THREE.SphereGeometry(1, 10, 6), TRS([-1.08, 0, 0.17 * s], [0, 0.6 * s, 0], [0.11, 0.02, 0.21]), 0x44637e);
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25 }), g = b.build();
    this.dolphins = [0, 1].map((i) => { const m = new THREE.Mesh(g, mat); m.visible = false; m.scale.setScalar(1.25 - i * 0.2); this.scene.add(m); return m; });
    this.dolT = -5;
  }

  buildParticles(mobile) {
    // 通用粒子池：水花 / 尘土 / 爱心
    this.pool = []; this.N = 160;
    this.pm = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ roughness: 0.35, transparent: true, opacity: 0.9 }), this.N);
    this.pm.frustumCulled = false; this.pm.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.scene.add(this.pm);
    const z = new THREE.Matrix4().makeScale(0, 0, 0), w = new THREE.Color(1, 1, 1); for (let i = 0; i < this.N; i++) { this.pm.setMatrixAt(i, z); this.pm.setColorAt(i, w); }
    // 空气里的花瓣（夜里变成萤火虫）
    const n = mobile ? 50 : 80, r = rng(13), p = new Float32Array(n * 3); this.motes = [];
    for (let i = 0; i < n; i++) this.motes.push({ x: r.range(-14, 14), y: r.range(0.2, 4.5), z: r.range(-7, 5), p: r() * 9, v: r.range(0.7, 1.2) });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    this.moteMat = new THREE.PointsMaterial({ map: this.soft, size: 0.09, transparent: true, depthWrite: false, color: 0xffffff, opacity: 0.8 });
    this.motePts = new THREE.Points(g, this.moteMat); this.motePts.frustumCulled = false; this.scene.add(this.motePts);
  }
  burst(p, n, { color = 0xffffff, up = 3, spread = 1.2, size = 0.05, life = 0.9, g = 9.8 } = {}) {
    for (let i = 0; i < n; i++) { if (this.pool.length >= this.N) this.pool.shift(); const a = Math.random() * 6.283, s = Math.random() * spread; this.pool.push({ p: p.clone(), v: V(Math.cos(a) * s, up * (0.4 + Math.random() * 0.7), Math.sin(a) * s), t: 0, life: life * (0.6 + Math.random() * 0.6), size: size * (0.5 + Math.random()), g, c: new THREE.Color(color) }); }
  }

  update(dt, t, dist, speed, sky) {
    this.time.value = t % 3600; this.night.value = sky.night;
    const off = ((dist % L) + L) % L; this.chunks.forEach((c, i) => { c.position.x = (i - 1) * L - off + (off > L / 2 ? L : 0); });
    // 海面覆盖 ±450m，波纹坐标按 6000m（= 50 段）回绕，避免手机浮点精度抖动
    const u = this.seaU; u.uDist.value = dist % (L * 50);
    u.uDeep.value.copy(sky.deep); u.uShallow.value.copy(sky.shallow); u.uTop.value.copy(sky.top); u.uHor.value.copy(sky.hor); u.uSun.value.copy(sky.sun); u.uSunDir.value.copy(sky.dir).normalize();
    for (const f of this.far) f.m.position.x = ((f.x - dist * f.f + f.span / 2) % f.span + f.span) % f.span - f.span / 2;
    for (const b of this.boats) { b.rotation.x = Math.sin(t * 0.9 + b.userData.p) * 0.06; b.rotation.z = Math.sin(t * 0.7 + b.userData.p) * 0.04; b.position.y = SEA_Y - 0.1 + Math.sin(t + b.userData.p) * 0.08; }
    this.beam.rotation.y = t * 0.55; this.beamMat.opacity = sky.night * 0.30; this.beam.visible = sky.night > 0.05;
    this.haloMat.opacity = sky.night * 0.9; this.poolMat.opacity = sky.night * 0.34; for (const g of this.lights) g.visible = sky.night > 0.05; this.lhGlow.visible = sky.night > 0.05;

    this.scare = Math.max(0, this.scare - dt * 0.35);
    for (const g of this.gulls) {
      g.p += dt * g.w * (1 + this.scare * 3); const a = g.p, up = this.scare * 2.5;
      g.g.position.set(g.cx + Math.cos(a) * g.R, g.y + up + Math.sin(a * 2.3) * 0.5, g.cz + Math.sin(a) * g.R * 0.6);
      g.g.rotation.y = -a - Math.sign(g.w) * Math.PI / 2; g.g.rotation.x = Math.sign(g.w) * -0.3;
      const fl = Math.sin(t * (7 + this.scare * 9) + g.cx) * (0.25 + 0.35 * Math.max(this.scare, Math.sin(a * 3 + g.cz) * 0.5 + 0.5)); g.a.rotation.x = -fl; g.b.rotation.x = fl;
    }
    // 海豚：每隔十几秒跃出海面
    this.dolT += dt; if (this.dolT > 13) this.dolT = 0;
    this.dolphins.forEach((m, i) => {
      const k = (this.dolT - i * 0.35) / 1.5, on = k > 0 && k < 1;
      if (on !== m.visible) { m.visible = on; const p = V(on ? -4 + i * 1.6 : m.position.x, SEA_Y, -21 - i * 1.6); this.burst(p, 16, { up: 3.4, size: 0.10, spread: 1.6 }); }
      if (on) { const h = 2.5; m.position.set(-4 + i * 1.6 + k * 6, SEA_Y - 0.6 + h * 4 * k * (1 - k), -21 - i * 1.6); m.rotation.z = Math.atan2(h * 4 * (1 - 2 * k), 6); }
    });

    const m = new THREE.Matrix4();
    for (let i = this.pool.length - 1; i >= 0; i--) { const q = this.pool[i]; q.t += dt; if (q.t > q.life) { this.pool.splice(i, 1); continue; } q.v.y -= q.g * dt; q.p.addScaledVector(q.v, dt); q.p.x -= speed * dt * 0.8; }
    for (let i = 0; i < this.N; i++) { const q = this.pool[i], s = q ? q.size * Math.sin(Math.min(1, (1 - q.t / q.life) * 1.6) * 1.57) : 0; m.makeScale(s, s, s); if (q) { m.setPosition(q.p); this.pm.setColorAt(i, q.c); } this.pm.setMatrixAt(i, m); }
    this.pm.instanceMatrix.needsUpdate = true; this.pm.instanceColor.needsUpdate = true; this.pm.visible = this.pool.length > 0;

    const a = this.motePts.geometry.attributes.position.array, nt = sky.night;
    this.motes.forEach((q, i) => { q.x -= (speed * lerp(1, 0.75, nt) + 0.4) * q.v * dt; if (q.x < -14) q.x += 28; a[i * 3] = q.x + Math.sin(t * 0.8 + q.p) * 0.3; a[i * 3 + 1] = q.y + Math.sin(t * 1.3 + q.p * 2) * 0.25; a[i * 3 + 2] = q.z + Math.cos(t * 0.7 + q.p) * 0.4; });
    this.motePts.geometry.attributes.position.needsUpdate = true;
    this.moteMat.color.setRGB(1, lerp(0.97, 1, nt), lerp(0.92, 0.35, nt)); this.moteMat.opacity = nt > 0.5 ? 0.65 + 0.3 * Math.sin(t * 3) : 0.7; this.moteMat.size = lerp(0.055, 0.13, nt);
  }
}
