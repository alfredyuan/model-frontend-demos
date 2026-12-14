// Shared math, procedural geometry and canvas-texture helpers.
// Everything in this project is generated at runtime – no external assets.
import * as THREE from 'three';

export const TAU = Math.PI * 2;
export const ROAD_Y = 0.045;

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (current, target, lambda, dt) =>
  current + (target - current) * (1 - Math.exp(-lambda * dt));
export const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
export const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
export const wrap = (v, span) => ((v % span) + span) % span;
export const wrapCentered = (v, span) => wrap(v + span / 2, span) - span / 2;

// Deterministic pseudo random generator so scenes look the same every load.
export function makeRandom(seed = 1337) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function randRange(rng, a, b) {
  return a + (b - a) * rng();
}

export function makeCanvasTexture(width, height, draw, options = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  draw(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = options.anisotropy ?? 8;
  if (options.repeat !== false) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  if (options.repeat) tex.repeat.set(options.repeat[0], options.repeat[1]);
  if (options.offset) tex.offset.set(options.offset[0], options.offset[1]);
  tex.needsUpdate = true;
  return tex;
}

const _m4 = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();

export function makeMatrix(position, rotation, scale) {
  _p.set(position?.[0] ?? 0, position?.[1] ?? 0, position?.[2] ?? 0);
  _e.set(rotation?.[0] ?? 0, rotation?.[1] ?? 0, rotation?.[2] ?? 0);
  _q.setFromEuler(_e);
  if (typeof scale === 'number') _s.setScalar(scale);
  else _s.set(scale?.[0] ?? 1, scale?.[1] ?? 1, scale?.[2] ?? 1);
  return new THREE.Matrix4().compose(_p, _q, _s);
}

/**
 * Merge a list of parts into one non-indexed BufferGeometry.
 * Each part: { geo, matrix? | position/rotation/scale, color? }
 * Vertex colours are optional and let a whole tree/patch render in one draw call.
 */
export function mergeParts(parts, { vertexColors = false } = {}) {
  const positions = [];
  const normals = [];
  const colors = [];
  const tmpColor = new THREE.Color();

  for (const part of parts) {
    const source = part.geo;
    let g = source.index ? source.toNonIndexed() : source.clone();
    const matrix = part.matrix
      ? part.matrix
      : makeMatrix(part.position, part.rotation, part.scale ?? 1);
    g.applyMatrix4(matrix);
    if (!g.attributes.normal) g.computeVertexNormals();
    const pos = g.attributes.position.array;
    const nor = g.attributes.normal.array;
    for (let i = 0; i < pos.length; i++) positions.push(pos[i]);
    for (let i = 0; i < nor.length; i++) normals.push(nor[i]);
    if (vertexColors) {
      const count = g.attributes.position.count;
      if (part.color == null && g.attributes.color) {
        // Keep a pre-authored gradient (e.g. palm fronds, tapered trunks).
        const existing = g.attributes.color.array;
        for (let i = 0; i < existing.length; i++) colors.push(existing[i]);
      } else {
        tmpColor.set(part.color ?? 0xffffff);
        for (let i = 0; i < count; i++) {
          colors.push(tmpColor.r, tmpColor.g, tmpColor.b);
        }
      }
    }
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  if (vertexColors) merged.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  merged.computeBoundingSphere();
  return merged;
}

/** Soft lens/feather geometry: root at x=0, tip at x=1, with cream→tipColour gradient. */
export function createFeatherGeometry({
  tipColor = 0x52687f,
  baseColor = 0xfffaf0,
  width = 0.13,
  thick = 0.022,
  bleedStart = 0.58,
  rings = 10,
  radial = 8,
} = {}) {
  const base = new THREE.Color(baseColor);
  const tip = new THREE.Color(tipColor);
  const positions = [];
  const colors = [];
  const indices = [];
  const c = new THREE.Color();

  for (let i = 0; i <= rings; i++) {
    const t = i / rings;
    // Pointed root and tip with a full middle: reads clearly as a feather.
    const raw = Math.pow(Math.max(0, t), 0.36) * Math.pow(Math.max(0, 1 - t), 0.82);
    const profile = Math.min(1, raw / 0.484);
    const w = width * Math.max(0.025, profile);
    const th = thick * Math.max(0.08, profile);
    const x = t;
    c.copy(base).lerp(tip, smoothstep(bleedStart, 1.0, t));
    for (let j = 0; j < radial; j++) {
      const a = (j / radial) * TAU;
      positions.push(x, Math.sin(a) * th, Math.cos(a) * w);
      colors.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * radial + j;
      const b = i * radial + ((j + 1) % radial);
      const d = (i + 1) * radial + j;
      const e = (i + 1) * radial + ((j + 1) % radial);
      indices.push(a, d, b, b, d, e);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Smooth organic tube with per-control-point elliptical radii [inPlane, lateral].
 * Optionally paints a gradient along its length using vertex colours.
 */
export function createTaperedTube({
  points,
  radii,
  tubular = 28,
  radial = 12,
  colors = null,
  closed = false,
  tension = 0.5,
}) {
  const curve = new THREE.CatmullRomCurve3(
    points.map((p) => (p.isVector3 ? p : new THREE.Vector3(p[0], p[1], p[2] ?? 0))),
    closed,
    'catmullrom',
    tension
  );
  const frames = curve.computeFrenetFrames(tubular, closed);
  const pos = [];
  const col = [];
  const uv = [];
  const idx = [];
  const colorObjs = colors ? colors.map((hex) => new THREE.Color(hex)) : null;
  const tmp = new THREE.Color();

  for (let i = 0; i <= tubular; i++) {
    const t = i / tubular;
    const p = curve.getPointAt(t);
    const f = t * (radii.length - 1);
    const r0 = Math.floor(f);
    const r1 = Math.min(radii.length - 1, r0 + 1);
    const rt = f - r0;
    const rx = lerp(radii[r0][0], radii[r1][0], rt);
    const ry = lerp(radii[r0][1], radii[r1][1], rt);
    const N = frames.normals[i];
    const B = frames.binormals[i];

    if (colorObjs) {
      const cf = t * (colorObjs.length - 1);
      const c0 = Math.floor(cf);
      const c1 = Math.min(colorObjs.length - 1, c0 + 1);
      tmp.copy(colorObjs[c0]).lerp(colorObjs[c1], cf - c0);
    }

    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * TAU;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      pos.push(
        p.x + N.x * ca * rx + B.x * sa * ry,
        p.y + N.y * ca * rx + B.y * sa * ry,
        p.z + N.z * ca * rx + B.z * sa * ry
      );
      uv.push(t, j / radial);
      if (colorObjs) col.push(tmp.r, tmp.g, tmp.b);
    }
  }

  for (let i = 0; i < tubular; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j;
      const b = a + radial + 1;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  if (colorObjs) geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

/** A flat ribbon that can be animated each frame (flag, scarf tails). */
export function createRibbonGrid({ length = 1, height = 0.2, segX = 10, segY = 2, taper = 0.5 } = {}) {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array((segX + 1) * (segY + 1) * 3);
  const uvs = new Float32Array((segX + 1) * (segY + 1) * 2);
  const indices = [];
  let ptr = 0;
  let uvPtr = 0;
  for (let i = 0; i <= segX; i++) {
    const u = i / segX;
    for (let j = 0; j <= segY; j++) {
      const v = j / segY - 0.5;
      positions[ptr++] = -u * length;
      positions[ptr++] = v * height * (1 - taper * u);
      positions[ptr++] = 0;
      uvs[uvPtr++] = u;
      uvs[uvPtr++] = j / segY;
    }
  }
  for (let i = 0; i < segX; i++) {
    for (let j = 0; j < segY; j++) {
      const a = i * (segY + 1) + j;
      const b = a + 1;
      const c = a + (segY + 1);
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

/** Make a 2-bone IK chain. Writes elbow/knee and end positions into out vectors. */
export function solveTwoBone(root, target, l1, l2, pole, outJoint, outEnd) {
  const dir = _p.copy(target).sub(root);
  let dist = dir.length();
  if (dist < 1e-5) {
    dir.set(0.001, -1, 0);
    dist = 0.001;
  } else {
    dir.multiplyScalar(1 / dist);
  }
  const minDist = Math.abs(l1 - l2) + 0.002;
  const maxDist = l1 + l2 - 0.002;
  const clamped = clamp(dist, minDist, maxDist);
  const a = (l1 * l1 - l2 * l2 + clamped * clamped) / (2 * clamped);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  // Project the pole hint onto the plane perpendicular to the root→target axis.
  const side = _s.copy(pole).addScaledVector(dir, -pole.dot(dir));
  if (side.lengthSq() < 1e-6) side.set(1, 0, 0);
  side.normalize();
  outJoint.copy(root).addScaledVector(dir, a).addScaledVector(side, h);
  outEnd.copy(root).addScaledVector(dir, clamped);
  return { joint: outJoint, end: outEnd, clamped };
}

export function setShadow(obj, cast = true, receive = true) {
  obj.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = cast;
      o.receiveShadow = receive;
    }
  });
  return obj;
}

/** Simple instanced mesh helper: one geometry+material, matrices updated per frame. */
export function makeInstanced(geometry, material, count) {
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  mesh.frustumCulled = false;
  return mesh;
}

export const X_AXIS = new THREE.Vector3(1, 0, 0);
export const Y_AXIS = new THREE.Vector3(0, 1, 0);
export const Z_AXIS = new THREE.Vector3(0, 0, 1);
