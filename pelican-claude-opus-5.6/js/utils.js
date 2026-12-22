import * as THREE from 'three';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** 与帧率无关的指数趋近 */
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));

/** 可复现的伪随机数（保证每次打开的风景一致） */
export function rng(seed) {
  let s = seed >>> 0;
  const f = () => {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.range = (a, b) => a + (b - a) * f();
  f.pick = (arr) => arr[Math.floor(f() * arr.length)];
  return f;
}

export function canvasTexture(w, h, draw, { repeat, srgb = true } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  t.anisotropy = 8;
  return t;
}

/* ---------- 放样曲面：沿一条脊线扫过椭圆截面，羽毛/喙/身体都用它 ---------- */

const _t = V(), _s = V(), _n = V(), _p = V(), _q = V();

export function loftGeometry(nu, nv) {
  const g = new THREE.BufferGeometry();
  const count = (nu + 1) * (nv + 1);
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  const uv = new Float32Array(count * 2), idx = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const k = i * (nv + 1) + j;
    uv[k * 2] = i / nu; uv[k * 2 + 1] = j / nv;
    if (i < nu && j < nv) idx.push(k, k + 1, k + nv + 1, k + 1, k + nv + 2, k + nv + 1);
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.userData = { nu, nv };
  return g;
}

/** sample(u, out) 写入 out.p(中心) 与 out.ry / out.rz(两个半径) */
export function updateLoft(g, sample) {
  const { nu, nv } = g.userData;
  const pos = g.attributes.position.array;
  const out = { p: V(), ry: 0, rz: 0 }, e = 0.004;
  for (let i = 0; i <= nu; i++) {
    const u = i / nu;
    sample(Math.max(0, u - e), out); _p.copy(out.p);
    sample(Math.min(1, u + e), out); _t.copy(out.p).sub(_p).normalize();
    sample(u, out);
    _s.set(0, 0, 1).addScaledVector(_t, -_t.z).normalize();
    _n.crossVectors(_s, _t);
    for (let j = 0; j <= nv; j++) {
      const a = (j / nv) * Math.PI * 2, c = Math.cos(a) * out.ry, s = Math.sin(a) * out.rz;
      const k = (i * (nv + 1) + j) * 3;
      pos[k] = out.p.x + _n.x * c + _s.x * s;
      pos[k + 1] = out.p.y + _n.y * c + _s.y * s;
      pos[k + 2] = out.p.z + _n.z * c + _s.z * s;
    }
  }
  g.attributes.position.needsUpdate = true;
  g.computeVertexNormals();
  // 缝合首尾两列法线，消除接缝
  const nor = g.attributes.normal.array;
  for (let i = 0; i <= nu; i++) {
    const a = i * (nv + 1) * 3, b = a + nv * 3;
    _q.set(nor[a] + nor[b], nor[a + 1] + nor[b + 1], nor[a + 2] + nor[b + 2]).normalize();
    nor[a] = nor[b] = _q.x; nor[a + 1] = nor[b + 1] = _q.y; nor[a + 2] = nor[b + 2] = _q.z;
  }
  return g;
}

const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

/** pts: [[x,y,z,ry,rz], ...] → updateLoft 用的采样函数（Catmull-Rom） */
export function spine(pts) {
  const n = pts.length - 1;
  return (u, out) => {
    const f = clamp(u) * n, i = Math.min(n - 1, Math.floor(f)), t = f - i;
    const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(n, i + 2)];
    out.p.set(cr(a[0], b[0], c[0], d[0], t), cr(a[1], b[1], c[1], d[1], t), cr(a[2], b[2], c[2], d[2], t));
    out.ry = Math.max(0.002, cr(a[3], b[3], c[3], d[3], t));
    out.rz = Math.max(0.002, cr(a[4], b[4], c[4], d[4], t));
  };
}
export const loft = (pts, nu = 24, nv = 16) => updateLoft(loftGeometry(nu, nv), spine(pts));

/* ---------- 把许多小零件烘焙成一个带顶点色的网格，手机上只花一次 draw call ---------- */

const _m = new THREE.Matrix4(), _e = new THREE.Euler(), _quat = new THREE.Quaternion(), _nm = new THREE.Matrix3();
export const TRS = (p = [0, 0, 0], r = [0, 0, 0], s = 1) =>
  new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),
    Array.isArray(s) ? V(...s) : V(s, s, s));

export class Baker {
  constructor() { this.pos = []; this.nor = []; this.col = []; this.sway = []; }
  /** color 可以是颜色值，或 (x,y,z,THREE.Color)=>void（局部坐标）；sway 可以是数值或 (x,y,z)=>number */
  add(geo, matrix, color, sway = 0) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    const p = g.attributes.position, n = g.attributes.normal, c = new THREE.Color(), v = V(), w = V();
    if (typeof color !== 'function') c.set(color);
    _nm.getNormalMatrix(matrix);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      if (typeof color === 'function') color(v.x, v.y, v.z, c);
      this.sway.push(typeof sway === 'function' ? sway(v.x, v.y, v.z) : sway);
      w.fromBufferAttribute(n, i).applyMatrix3(_nm).normalize();
      v.applyMatrix4(matrix);
      this.pos.push(v.x, v.y, v.z); this.nor.push(w.x, w.y, w.z); this.col.push(c.r, c.g, c.b);
    }
    return this;
  }
  /** 把另一个 Baker 的内容按矩阵盖章进来 */
  stamp(b, matrix, tint) {
    _nm.getNormalMatrix(matrix);
    const v = V(), t = tint ? new THREE.Color(tint) : null;
    for (let i = 0; i < b.pos.length; i += 3) {
      v.set(b.pos[i], b.pos[i + 1], b.pos[i + 2]).applyMatrix4(matrix); this.pos.push(v.x, v.y, v.z);
      v.set(b.nor[i], b.nor[i + 1], b.nor[i + 2]).applyMatrix3(_nm).normalize(); this.nor.push(v.x, v.y, v.z);
      this.col.push(b.col[i] * (t ? t.r : 1), b.col[i + 1] * (t ? t.g : 1), b.col[i + 2] * (t ? t.b : 1));
      this.sway.push(b.sway[i / 3]);
    }
    return this;
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('sway', new THREE.Float32BufferAttribute(this.sway, 1));
    return g;
  }
}

/** 两点之间的圆柱矩阵（圆柱默认高 1、沿 Y） */
const UP = V(0, 1, 0);
export function between(a, b, r = 1, out = new THREE.Matrix4()) {
  const d = V().subVectors(b, a), len = d.length();
  _quat.setFromUnitVectors(UP, d.divideScalar(len || 1));
  return out.compose(V().addVectors(a, b).multiplyScalar(0.5), _quat, V(r, len, r));
}

/** 两段骨骼 IK：返回中间关节位置 */
export function ik(a, target, l1, l2, pole, out) {
  const d = _p.subVectors(target, a);
  const len = clamp(d.length(), 0.05, l1 + l2 - 0.002);
  d.normalize();
  const x = (l1 * l1 - l2 * l2 + len * len) / (2 * len);
  const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  _q.copy(pole).addScaledVector(d, -pole.dot(d)).normalize();
  return out.copy(a).addScaledVector(d, x).addScaledVector(_q, h);
}
