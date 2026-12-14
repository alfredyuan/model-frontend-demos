// Star of the show: a vintage seaside bicycle and a charming 3D pelican rider.
// Bike, pedalling IK, wing poses, scarf, flag, basket fish and facial animation
// are all procedural and driven by the live riding speed / distance.
import * as THREE from 'three';
import {
  TAU,
  ROAD_Y,
  clamp,
  lerp,
  damp,
  smoothstep,
  makeRandom,
  makeCanvasTexture,
  mergeParts,
  createFeatherGeometry,
  createTaperedTube,
  createRibbonGrid,
  solveTwoBone,
  X_AXIS,
  Y_AXIS,
  Z_AXIS,
} from './utils.js';

// ---------------------------------------------------------------------------
// Rig constants (bike-local metres; +X is forward, +Y is up, +Z is drive side)
// ---------------------------------------------------------------------------
const WHEEL_R = 0.44;
const REAR_X = -0.68;
const FRONT_X = 0.68;
const AXLE_Y = 0.44;
const BB = new THREE.Vector3(-0.07, 0.45, 0);
const CRANK_LEN = 0.15;
const CRANK_Z = 0.155;
const PEDAL_Z = 0.21;
const PEDAL_HALF = 0.011;
const CRANK_RATIO = 0.455;
const FOOT_ANKLE_Y = 0.065;
const THIGH_L = 0.5;
const SHIN_L = 0.54;
const HIP_R = new THREE.Vector3(-0.19, 1.335, 0.185);
const HIP_L = new THREE.Vector3(-0.19, 1.335, -0.185);
const GRIP_R = new THREE.Vector3(0.305, 1.283, 0.337);
const GRIP_L = new THREE.Vector3(0.305, 1.283, -0.337);
const SHOULDER_R = new THREE.Vector3(0.06, 1.835, 0.252);
const SHOULDER_L = new THREE.Vector3(0.06, 1.835, -0.252);
const WING_UPPER = 0.33;
const WING_FORE = 0.36;
const HEAD_PIVOT = new THREE.Vector3(0.245, 2.42, 0);

// ---------------------------------------------------------------------------
// Canvas textures
// ---------------------------------------------------------------------------
function makeWickerTexture() {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#c9995d';
    ctx.fillRect(0, 0, w, h);
    const colW = 32;
    const rowH = 21;
    for (let row = 0; row < h / rowH + 1; row++) {
      for (let col = 0; col < w / colW; col++) {
        const x = col * colW;
        const y = row * rowH;
        const even = (row + col) % 2 === 0;
        const g = ctx.createLinearGradient(0, y, 0, y + rowH);
        if (even) {
          g.addColorStop(0, '#e3b97e');
          g.addColorStop(0.45, '#cf9f63');
          g.addColorStop(1, '#a87745');
        } else {
          g.addColorStop(0, '#b5834d');
          g.addColorStop(0.55, '#d3a468');
          g.addColorStop(1, '#e9c188');
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.roundRect(x + 1.5, y + 2, colW - 3, rowH - 4, 5);
        ctx.fill();
        ctx.strokeStyle = 'rgba(100,62,30,0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x + 4, y + rowH / 2);
        ctx.lineTo(x + colW - 4, y + rowH / 2);
        ctx.stroke();
      }
    }
    // Vertical stakes peeking between the woven rows.
    for (let col = 0; col <= w / colW; col++) {
      const x = col * colW;
      ctx.fillStyle = 'rgba(112,74,40,0.46)';
      ctx.fillRect(x - 2.2, 0, 4.4, h);
      ctx.fillStyle = 'rgba(255,228,180,0.22)';
      ctx.fillRect(x - 2.2, 0, 1.3, h);
    }
  });
}

function makeFlagTexture() {
  return makeCanvasTexture(
    256,
    128,
    (ctx, w, h) => {
      ctx.fillStyle = '#ff5a45';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#fff2d8';
      ctx.fillRect(0, h * 0.62, w, h * 0.16);
      // Cheerful sun emblem.
      ctx.save();
      ctx.translate(66, 38);
      ctx.fillStyle = '#ffe17a';
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#ffe17a';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 23, Math.sin(a) * 23);
        ctx.lineTo(Math.cos(a) * 31, Math.sin(a) * 31);
        ctx.stroke();
      }
      ctx.restore();
      // Tail stripe accent.
      ctx.fillStyle = '#1c9ba1';
      ctx.beginPath();
      ctx.moveTo(w * 0.78, 0);
      ctx.lineTo(w, 0);
      ctx.lineTo(w, h);
      ctx.lineTo(w * 0.66, h);
      ctx.closePath();
      ctx.fill();
    },
    { repeat: false }
  );
}

function makeGlowTexture() {
  return makeCanvasTexture(
    128,
    128,
    (ctx, w, h) => {
      const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.18, 'rgba(255,255,255,0.9)');
      g.addColorStop(0.5, 'rgba(255,255,255,0.3)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    },
    { repeat: false }
  );
}

// ---------------------------------------------------------------------------
// Geometry helpers
// ---------------------------------------------------------------------------
function tubeMesh(a, b, radius, material, radialSegments = 8) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, radialSegments), material);
  mesh.position.copy(a).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(Y_AXIS, dir.normalize());
  return mesh;
}

function curveTube(points, radius, material, tubular = 20, radial = 8) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(p[0], p[1], p[2] ?? 0)));
  const geo = new THREE.TubeGeometry(curve, tubular, radius, radial, false);
  return new THREE.Mesh(geo, material);
}

function makeFenderGeometry(a0, a1) {
  const shape = new THREE.Shape();
  const ro = 0.48;
  const ri = 0.456;
  const steps = 24;
  for (let i = 0; i <= steps; i++) {
    const a = lerp(a0, a1, i / steps);
    const x = Math.cos(a) * ro;
    const y = Math.sin(a) * ro;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  for (let i = steps; i >= 0; i--) {
    const a = lerp(a0, a1, i / steps);
    shape.lineTo(Math.cos(a) * ri, Math.sin(a) * ri);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.095,
    bevelEnabled: true,
    bevelSize: 0.006,
    bevelThickness: 0.006,
    bevelSegments: 2,
    curveSegments: 1,
  });
  geo.translate(0, 0, -0.0475);
  return geo;
}

function makeGearGeometry(teeth, rRoot, rTip, thickness, holeR) {
  const shape = new THREE.Shape();
  const count = teeth * 2;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * TAU;
    const r = i % 2 === 0 ? rTip : rRoot;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 0, holeR, 0, TAU, true);
  shape.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false, curveSegments: 1 });
  geo.translate(0, 0, -thickness / 2);
  return geo;
}

function makeSpringGeometry(radius, height, coils, tubeR) {
  const pts = [];
  const n = coils * 12;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = t * coils * TAU;
    pts.push(new THREE.Vector3(Math.cos(a) * radius, t * height, Math.sin(a) * radius));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, n, tubeR, 5, false);
}

function makeFootGeometry() {
  const s = new THREE.Shape();
  s.moveTo(-0.065, -0.045);
  s.quadraticCurveTo(-0.085, 0.0, -0.065, 0.045);
  s.quadraticCurveTo(-0.03, 0.072, 0.04, 0.082);
  // Outer toe
  s.quadraticCurveTo(0.13, 0.108, 0.198, 0.108);
  s.quadraticCurveTo(0.222, 0.095, 0.2, 0.062);
  // Webbing valley 1
  s.quadraticCurveTo(0.184, 0.042, 0.166, 0.042);
  // Middle toe
  s.quadraticCurveTo(0.18, 0.02, 0.216, 0.012);
  s.quadraticCurveTo(0.232, 0.0, 0.216, -0.012);
  // Webbing valley 2
  s.quadraticCurveTo(0.18, -0.02, 0.166, -0.042);
  // Inner toe
  s.quadraticCurveTo(0.184, -0.042, 0.2, -0.062);
  s.quadraticCurveTo(0.222, -0.095, 0.198, -0.108);
  s.quadraticCurveTo(0.13, -0.108, 0.04, -0.082);
  s.quadraticCurveTo(-0.03, -0.072, -0.065, -0.045);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.021,
    bevelEnabled: true,
    bevelSize: 0.006,
    bevelThickness: 0.006,
    bevelSegments: 2,
    curveSegments: 6,
  });
  geo.rotateX(-Math.PI / 2); // flat in XZ, extruded upwards
  geo.computeBoundingBox();
  geo.translate(0, -geo.boundingBox.min.y, 0);
  return geo;
}

function makePouchGeometry() {
  const segU = 30;
  const segV = 20;
  const positions = [];
  const colors = [];
  const indices = [];
  const bright = new THREE.Color('#ffc85a');
  const deep = new THREE.Color('#f47c2f');
  const inside = new THREE.Color('#ffd37a');
  const blush = new THREE.Color('#ff9860');
  const c = new THREE.Color();
  const length = 0.78;

  for (let i = 0; i <= segU; i++) {
    const u = i / segU;
    const x = u * length;
    const topY = -0.004 - 0.016 * Math.pow(u, 1.3);
    let width = 0.075 + 0.062 * Math.pow(Math.sin(Math.PI * u), 0.8) * (1 - 0.15 * u) + 0.012 * (1 - u);
    width *= 1 - 0.55 * smoothstep(0.7, 1.0, u);
    const depth =
      0.018 + 0.235 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.78)), 0.82) + 0.035 * Math.pow(1 - u, 2.0);
    for (let j = 0; j <= segV; j++) {
      const a = (j / segV) * TAU;
      const sa = Math.sin(a);
      const ca = Math.cos(a);
      const yy = topY - depth * (sa >= 0 ? sa : 0.1 * sa);
      const zz = width * ca;
      positions.push(x, yy, zz);
      if (sa >= 0) {
        c.copy(bright).lerp(deep, Math.pow(sa, 1.25));
        // Warmer apricot blush around the lower belly.
        c.lerp(blush, smoothstep(0.58, 1.0, u) * 0.28);
      } else {
        c.copy(inside);
      }
      colors.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < segU; i++) {
    for (let j = 0; j < segV; j++) {
      const a = i * (segV + 1) + j;
      const b = a + segV + 1;
      indices.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function makeScarfRingGeometry(radius, tube) {
  return new THREE.TorusGeometry(radius, tube, 9, 28);
}

// ---------------------------------------------------------------------------
// createRider
// ---------------------------------------------------------------------------
export function createRider(scene, options = {}) {
  const root = new THREE.Group();
  root.position.y = ROAD_Y;
  scene.add(root);

  const onLand = typeof options.onLand === 'function' ? options.onLand : null;

  // Shared materials.
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x159a97, roughness: 0.27, metalness: 0.58 });
  const frameDarkMat = new THREE.MeshStandardMaterial({ color: 0x0e7e82, roughness: 0.33, metalness: 0.52 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe9eef0, roughness: 0.17, metalness: 0.95 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xe2ac52, roughness: 0.26, metalness: 0.86 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xe1e7ea, roughness: 0.2, metalness: 0.96 });
  const spokeMat = new THREE.MeshStandardMaterial({ color: 0xd9e0e4, roughness: 0.24, metalness: 0.95 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x1c1e24, roughness: 0.9, metalness: 0.0 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x3a444c, roughness: 0.42, metalness: 0.72 });
  const chainMat = new THREE.MeshStandardMaterial({ color: 0x4a5159, roughness: 0.36, metalness: 0.86 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xf8e7c4, roughness: 0.42, metalness: 0.18 });
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x6f4328, roughness: 0.55, metalness: 0.03 });
  const leatherLightMat = new THREE.MeshStandardMaterial({ color: 0x8b5a34, roughness: 0.62, metalness: 0.0 });
  const reflectorAmber = new THREE.MeshStandardMaterial({
    color: 0xff8c22,
    emissive: 0xff6b00,
    emissiveIntensity: 0.35,
    roughness: 0.25,
    metalness: 0.1,
  });
  const reflectorWhite = new THREE.MeshStandardMaterial({
    color: 0xfff6df,
    emissive: 0xffe6b0,
    emissiveIntensity: 0.22,
    roughness: 0.28,
    metalness: 0.1,
  });
  const fishMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.26, metalness: 0.58 });
  const eyeBlackMat = new THREE.MeshStandardMaterial({ color: 0x0e1116, roughness: 0.18, metalness: 0.0 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xfffdf5, roughness: 0.24, metalness: 0.0 });
  const irisMat = new THREE.MeshStandardMaterial({
    color: 0xd8892b,
    emissive: 0x6e3600,
    emissiveIntensity: 0.25,
    roughness: 0.3,
    metalness: 0.05,
  });
  const pupilMat = new THREE.MeshStandardMaterial({ color: 0x0b0d12, roughness: 0.1, metalness: 0.0 });
  const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xfffaf0,
    emissive: 0x3c261a,
    emissiveIntensity: 0.2,
    roughness: 0.76,
    metalness: 0.0,
  });
  const bodyShadeMat = new THREE.MeshStandardMaterial({
    color: 0xf7edda,
    emissive: 0x2c1c14,
    emissiveIntensity: 0.15,
    roughness: 0.82,
    metalness: 0.0,
  });
  const featherMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    emissive: 0x1d1410,
    emissiveIntensity: 0.16,
    roughness: 0.82,
    metalness: 0.0,
  });
  const beakMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    emissive: 0x6b2e00,
    emissiveIntensity: 0.32,
    roughness: 0.34,
    metalness: 0.02,
  });
  const pouchMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.4,
    metalness: 0.0,
    side: THREE.DoubleSide,
    emissive: 0x7a3000,
    emissiveIntensity: 0.5,
  });
  const footMat = new THREE.MeshStandardMaterial({ color: 0xff962f, roughness: 0.55, metalness: 0.0 });
  const clawMat = new THREE.MeshStandardMaterial({ color: 0xd97522, roughness: 0.5, metalness: 0.0 });
  const scarfMat = new THREE.MeshStandardMaterial({
    color: 0xf04435,
    emissive: 0x3f0806,
    emissiveIntensity: 0.22,
    roughness: 0.68,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  const scarfDarkMat = new THREE.MeshStandardMaterial({
    color: 0xcf3030,
    emissive: 0x350706,
    emissiveIntensity: 0.2,
    roughness: 0.7,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  const capWhiteMat = new THREE.MeshStandardMaterial({ color: 0xfdf8ec, roughness: 0.62, metalness: 0.0 });
  const capBandMat = new THREE.MeshStandardMaterial({ color: 0x178f94, roughness: 0.52, metalness: 0.08 });
  const capBrimMat = new THREE.MeshStandardMaterial({ color: 0x214b6b, roughness: 0.5, metalness: 0.12 });
  const capBadgeMat = new THREE.MeshStandardMaterial({ color: 0xf1c15d, roughness: 0.25, metalness: 0.85 });

  const wickerTex = makeWickerTexture();
  wickerTex.repeat.set(3, 2);
  const wickerMat = new THREE.MeshStandardMaterial({
    map: wickerTex,
    roughness: 0.88,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  const wickerRimMat = new THREE.MeshStandardMaterial({ color: 0xb37e49, roughness: 0.78 });

  // -------------------------------------------------------------------------
  // WHEELS
  // -------------------------------------------------------------------------
  const spokeGeometry = new THREE.CylinderGeometry(0.0031, 0.0031, 1, 4);
  const tireGeometry = new THREE.TorusGeometry(0.402, 0.038, 12, 48);
  const rimOuterGeo = new THREE.TorusGeometry(0.353, 0.011, 8, 48);
  const rimBandGeo = new THREE.CylinderGeometry(0.353, 0.353, 0.04, 48, 1, true);
  rimBandGeo.rotateX(Math.PI / 2);
  const hubFlangeGeo = new THREE.CylinderGeometry(0.048, 0.048, 0.012, 22);
  hubFlangeGeo.rotateX(Math.PI / 2);
  const hubCoreGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.105, 16);
  hubCoreGeo.rotateX(Math.PI / 2);
  const axleGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.2, 10);
  axleGeo.rotateX(Math.PI / 2);
  const nutGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.02, 6);
  nutGeo.rotateX(Math.PI / 2);
  const reflectorGeo = new THREE.BoxGeometry(0.085, 0.036, 0.02);

  function buildWheel() {
    const wheel = new THREE.Group();
    const tire = new THREE.Mesh(tireGeometry, tireMat);
    tire.castShadow = true;
    wheel.add(tire);

    for (const z of [-0.023, 0.023]) {
      const ring = new THREE.Mesh(rimOuterGeo, rimMat);
      ring.position.z = z;
      ring.castShadow = true;
      wheel.add(ring);
    }
    const band = new THREE.Mesh(rimBandGeo, rimMat);
    band.castShadow = true;
    wheel.add(band);

    // 32 crossed spokes, all endpoints strictly inside the inner rim radius.
    const hubR = 0.036;
    const rimR = 0.342;
    const flangeZ = 0.033;
    const spokes = new THREE.InstancedMesh(spokeGeometry, spokeMat, 32);
    const dummy = new THREE.Object3D();
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const dir = new THREE.Vector3();
    let idx = 0;
    for (const side of [1, -1]) {
      for (let i = 0; i < 16; i++) {
        const hubAngle = (i / 16) * TAU + (side > 0 ? 0 : 0.13);
        const rimAngle = hubAngle + (i % 2 === 0 ? 1 : -1) * (TAU / 16) * 2.35;
        a.set(Math.cos(hubAngle) * hubR, Math.sin(hubAngle) * hubR, side * flangeZ);
        b.set(Math.cos(rimAngle) * rimR, Math.sin(rimAngle) * rimR, side * 0.009);
        dir.subVectors(b, a);
        const len = dir.length();
        dummy.position.copy(a).addScaledVector(dir, 0.5);
        dummy.quaternion.setFromUnitVectors(Y_AXIS, dir.normalize());
        dummy.scale.set(1, len, 1);
        dummy.updateMatrix();
        spokes.setMatrixAt(idx++, dummy.matrix);
      }
    }
    spokes.instanceMatrix.needsUpdate = true;
    spokes.frustumCulled = false;
    wheel.add(spokes);

    for (const z of [-0.034, 0.034]) {
      const flange = new THREE.Mesh(hubFlangeGeo, rimMat);
      flange.position.z = z;
      wheel.add(flange);
    }
    wheel.add(new THREE.Mesh(hubCoreGeo, brassMat));
    wheel.add(new THREE.Mesh(axleGeo, chromeMat));
    for (const z of [-0.072, 0.072]) {
      const nut = new THREE.Mesh(nutGeo, chromeMat);
      nut.position.z = z;
      wheel.add(nut);
    }

    // Reflectors clipped on the spokes (one each side).
    const refR = new THREE.Mesh(reflectorGeo, reflectorAmber);
    refR.position.set(Math.cos(0.55) * 0.235, Math.sin(0.55) * 0.235, 0.05);
    refR.rotation.z = 0.55;
    wheel.add(refR);
    const refL = new THREE.Mesh(reflectorGeo, reflectorWhite);
    refL.position.set(Math.cos(3.7) * 0.235, Math.sin(3.7) * 0.235, -0.05);
    refL.rotation.z = 3.7;
    wheel.add(refL);

    // Small valve stem.
    const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.045, 6), darkMetalMat);
    valve.position.set(Math.cos(1.75) * 0.355, Math.sin(1.75) * 0.355, 0);
    valve.rotation.z = 1.75 + Math.PI / 2;
    wheel.add(valve);

    return wheel;
  }

  const frontWheel = buildWheel();
  frontWheel.position.set(FRONT_X, AXLE_Y, 0);
  root.add(frontWheel);
  const rearWheel = buildWheel();
  rearWheel.position.set(REAR_X, AXLE_Y, 0);
  root.add(rearWheel);

  // Rear cog is fixed to the rear wheel hub (it spins with the wheel).
  const rearCog = new THREE.Mesh(makeGearGeometry(17, 0.042, 0.055, 0.012, 0.017), darkMetalMat);
  rearCog.position.set(0, 0, 0.128);
  rearWheel.add(rearCog);

  // -------------------------------------------------------------------------
  // FENDERS (static, hugging each wheel with a little clearance)
  // -------------------------------------------------------------------------
  const fenderRear = new THREE.Mesh(makeFenderGeometry(0.38, 3.5), creamMat);
  fenderRear.position.set(REAR_X, AXLE_Y, 0);
  fenderRear.castShadow = true;
  root.add(fenderRear);
  const fenderFront = new THREE.Mesh(makeFenderGeometry(-0.42, 2.98), creamMat);
  fenderFront.position.set(FRONT_X, AXLE_Y, 0);
  fenderFront.castShadow = true;
  root.add(fenderFront);

  // Fender stays.
  function addFenderStays(cx, angles) {
    for (const side of [1, -1]) {
      for (const ang of angles) {
        const end = new THREE.Vector3(cx + Math.cos(ang) * 0.466, AXLE_Y + Math.sin(ang) * 0.466, side * 0.056);
        const start = new THREE.Vector3(cx, AXLE_Y, side * 0.07);
        const stay = tubeMesh(start, end, 0.006, chromeMat, 6);
        root.add(stay);
      }
    }
  }
  addFenderStays(REAR_X, [0.95, 2.85]);
  addFenderStays(FRONT_X, [-0.17, 2.6]);

  // Small cream mud-flap on the rear fender.
  const flap = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.13, 0.095), frameDarkMat);
  flap.position.set(REAR_X + Math.cos(3.5) * 0.472, AXLE_Y + Math.sin(3.5) * 0.472 - 0.055, 0);
  flap.rotation.z = -0.25;
  root.add(flap);

  // -------------------------------------------------------------------------
  // FRAME
  // -------------------------------------------------------------------------
  const ST = new THREE.Vector3(-0.33, 1.08, 0);
  const HT_TOP = new THREE.Vector3(0.405, 1.145, 0);
  const HT_BOT = new THREE.Vector3(0.455, 0.905, 0);
  const RA = new THREE.Vector3(REAR_X, AXLE_Y, 0);
  const FA = new THREE.Vector3(FRONT_X, AXLE_Y, 0);

  function frameTube(a, b, r, mat = frameMat) {
    const m = tubeMesh(a, b, r, mat, 10);
    m.castShadow = true;
    root.add(m);
    return m;
  }
  // Main triangle.
  frameTube(ST, HT_TOP, 0.024);
  frameTube(BB, HT_BOT, 0.028);
  frameTube(BB, ST, 0.026);
  // Head tube (slightly beefier).
  frameTube(HT_BOT, HT_TOP, 0.036);
  // Rear triangle (paired stays).
  for (const side of [1, -1]) {
    frameTube(new THREE.Vector3(BB.x, BB.y, side * 0.035), new THREE.Vector3(RA.x, RA.y, side * 0.068), 0.016);
    frameTube(new THREE.Vector3(ST.x, ST.y - 0.02, side * 0.025), new THREE.Vector3(RA.x, RA.y, side * 0.068), 0.014);
    // Rear dropouts.
    const drop = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.014, 8), brassMat);
    drop.rotation.x = Math.PI / 2;
    drop.position.set(RA.x, RA.y, side * 0.071);
    root.add(drop);
  }
  // Brass lugs at the joints.
  const lugPositions = [
    [ST.x, ST.y, 0, 0.04],
    [HT_TOP.x, HT_TOP.y, 0, 0.045],
    [HT_BOT.x, HT_BOT.y, 0, 0.048],
    [BB.x, BB.y, 0, 0.048],
  ];
  for (const [x, y, z, r] of lugPositions) {
    const lug = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 9), brassMat);
    lug.position.set(x, y, z);
    root.add(lug);
  }
  // Tiny brass head badge.
  const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.012, 10), brassMat);
  badge.rotation.z = Math.PI / 2;
  badge.position.set(0.447, 1.02, 0);
  root.add(badge);

  // Fork.
  const forkCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.18, 10), brassMat);
  forkCrown.rotation.x = Math.PI / 2;
  forkCrown.position.set(0.47, 0.88, 0);
  forkCrown.castShadow = true;
  root.add(forkCrown);
  for (const side of [1, -1]) {
    const forkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.465, 0.89, side * 0.062),
      new THREE.Vector3(0.54, 0.72, side * 0.07),
      new THREE.Vector3(0.62, 0.55, side * 0.068),
      new THREE.Vector3(FA.x, FA.y, side * 0.068),
    ]);
    const blade = new THREE.Mesh(new THREE.TubeGeometry(forkCurve, 14, 0.018, 8, false), frameMat);
    blade.castShadow = true;
    root.add(blade);
    const drop = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.012, 8), brassMat);
    drop.rotation.x = Math.PI / 2;
    drop.position.set(FA.x, FA.y, side * 0.071);
    root.add(drop);
  }

  // Headset rings and stem.
  for (const y of [HT_TOP.y - 0.015, HT_BOT.y + 0.015]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.012, 6, 16), brassMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(lerp(HT_BOT.x, HT_TOP.x, (y - HT_BOT.y) / (HT_TOP.y - HT_BOT.y)), y, 0);
    root.add(ring);
  }
  frameTube(new THREE.Vector3(0.405, 1.145, 0), new THREE.Vector3(0.46, 1.292, 0), 0.021, chromeMat);
  const stemCap = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 10), chromeMat);
  stemCap.position.set(0.46, 1.295, 0);
  root.add(stemCap);

  // Swept-back cruiser handlebars.
  const barPointsR = [
    [0.46, 1.288, 0],
    [0.49, 1.292, 0.075],
    [0.495, 1.3, 0.16],
    [0.44, 1.29, 0.26],
    [0.375, 1.279, 0.32],
    [0.3, 1.269, 0.334],
    [0.235, 1.259, 0.34],
  ];
  for (const side of [1, -1]) {
    const pts = barPointsR.map(([x, y, z]) => new THREE.Vector3(x, y, z * side));
    const bar = curveTube(pts, 0.017, chromeMat, 26, 8);
    bar.castShadow = true;
    root.add(bar);
    const gripStart = new THREE.Vector3(0.385, 1.28, 0.318 * side);
    const gripEnd = new THREE.Vector3(0.245, 1.261, 0.338 * side);
    const grip = tubeMesh(gripStart, gripEnd, 0.029, leatherMat, 12);
    grip.castShadow = true;
    root.add(grip);
    // Grip end cap & ribbed rings.
    const capMesh = new THREE.Mesh(new THREE.SphereGeometry(0.033, 10, 7), brassMat);
    capMesh.position.copy(gripEnd);
    root.add(capMesh);
    for (const t of [0.25, 0.5, 0.75]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.006, 5, 14), leatherLightMat);
      ring.position.lerpVectors(gripStart, gripEnd, t);
      ring.quaternion.setFromUnitVectors(Z_AXIS, new THREE.Vector3().subVectors(gripEnd, gripStart).normalize());
      root.add(ring);
    }
  }

  // -------------------------------------------------------------------------
  // DRIVETRAIN: chainring, chain, cranks & pedals
  // -------------------------------------------------------------------------
  const chainringGroup = new THREE.Group();
  chainringGroup.position.copy(BB);
  const chainring = new THREE.Mesh(makeGearGeometry(28, 0.092, 0.108, 0.012, 0.07), brassMat);
  chainring.position.z = 0.125;
  chainring.castShadow = true;
  chainringGroup.add(chainring);
  // Spider arms.
  for (let i = 0; i < 5; i++) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.074, 0.016, 0.014), brassMat);
    const a = (i / 5) * TAU + 0.2;
    arm.position.set(Math.cos(a) * 0.038, Math.sin(a) * 0.038, 0.125);
    arm.rotation.z = a;
    chainringGroup.add(arm);
  }
  const ringHub = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.07, 12), chromeMat);
  ringHub.rotation.x = Math.PI / 2;
  ringHub.position.z = 0.13;
  chainringGroup.add(ringHub);
  root.add(chainringGroup);

  const crankGroup = new THREE.Group();
  crankGroup.position.copy(BB);
  const crankArmR = new THREE.Mesh(new THREE.BoxGeometry(CRANK_LEN, 0.028, 0.022), chromeMat);
  crankArmR.position.set(CRANK_LEN / 2, 0, CRANK_Z);
  crankArmR.castShadow = true;
  crankGroup.add(crankArmR);
  const crankArmL = new THREE.Mesh(new THREE.BoxGeometry(CRANK_LEN, 0.028, 0.022), chromeMat);
  crankArmL.position.set(-CRANK_LEN / 2, 0, -CRANK_Z);
  crankArmL.castShadow = true;
  crankGroup.add(crankArmL);
  // Spindles reach out to the pedal platforms.
  for (const side of [1, -1]) {
    const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.075, 8), chromeMat);
    spindle.rotation.x = Math.PI / 2;
    spindle.position.set(side * CRANK_LEN, 0, side * (CRANK_Z + 0.03));
    crankGroup.add(spindle);
  }
  const crankAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.34, 12), chromeMat);
  crankAxle.rotation.x = Math.PI / 2;
  crankAxle.position.z = 0;
  crankGroup.add(crankAxle);
  root.add(crankGroup);

  // Pedal platforms (kept level by the update loop).
  function buildPedal() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.128, PEDAL_HALF * 2, 0.096), darkMetalMat);
    body.castShadow = true;
    g.add(body);
    for (const x of [-0.067, 0.067]) {
      const ref = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.016, 0.078), reflectorAmber);
      ref.position.set(x, 0, 0);
      g.add(ref);
    }
    const axleCap = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.1, 8), brassMat);
    axleCap.rotation.x = Math.PI / 2;
    g.add(axleCap);
    return g;
  }
  const pedalR = buildPedal();
  const pedalL = buildPedal();
  root.add(pedalR, pedalL);

  // Chain loop + animated links.
  const chainPoints = [
    [BB.x, BB.y + 0.095, 0],
    [lerp(REAR_X, BB.x, 0.55), 0.515, 0],
    [REAR_X + 0.015, REAR_Y_PLUS(0.055), 0],
    [REAR_X - 0.047, AXLE_Y + 0.012, 0],
    [REAR_X - 0.035, AXLE_Y - 0.03, 0],
    [REAR_X + 0.01, AXLE_Y - 0.058, 0],
    [lerp(REAR_X, BB.x, 0.55), 0.375, 0],
    [BB.x, BB.y - 0.095, 0],
    [BB.x + 0.065, BB.y - 0.068, 0],
    [BB.x + 0.108, BB.y, 0],
    [BB.x + 0.065, BB.y + 0.068, 0],
  ];
  function REAR_Y_PLUS(v) {
    return AXLE_Y + v;
  }
  const chainCurve = new THREE.CatmullRomCurve3(
    chainPoints.map((p) => new THREE.Vector3(p[0], p[1], p[2])),
    true,
    'catmullrom',
    0.35
  );
  const chainLength = chainCurve.getLength();
  const chainTube = new THREE.Mesh(new THREE.TubeGeometry(chainCurve, 86, 0.007, 5, true), chainMat);
  chainTube.position.z = 0.13;
  root.add(chainTube);
  const linkCount = 36;
  const chainLinks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.043, 0.017, 0.018), chainMat, linkCount);
  chainLinks.frustumCulled = false;
  root.add(chainLinks);
  const chainDummy = new THREE.Object3D();
  const chainPos = new THREE.Vector3();
  const chainTan = new THREE.Vector3();

  // -------------------------------------------------------------------------
  // SADDLE, SEATPOST & SPRINGS
  // -------------------------------------------------------------------------
  frameTube(new THREE.Vector3(ST.x, ST.y, 0), new THREE.Vector3(-0.35, 1.162, 0), 0.022, chromeMat);
  const saddleGroup = new THREE.Group();
  saddleGroup.position.set(0, 0, 0);
  const saddleMain = new THREE.Mesh(new THREE.SphereGeometry(1, 22, 14), leatherMat);
  saddleMain.scale.set(0.175, 0.046, 0.118);
  saddleMain.position.set(-0.375, 1.197, 0);
  saddleMain.castShadow = true;
  saddleGroup.add(saddleMain);
  const saddleNose = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), leatherMat);
  saddleNose.scale.set(0.14, 0.035, 0.058);
  saddleNose.position.set(-0.19, 1.192, 0);
  saddleNose.rotation.z = -0.06;
  saddleNose.castShadow = true;
  saddleGroup.add(saddleNose);
  // Saddle skirt and brass rivets.
  const saddleSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.172, 0.15, 0.035, 20, 1, true), leatherLightMat);
  saddleSkirt.rotation.y = Math.PI / 2;
  saddleSkirt.scale.set(0.118, 1, 0.052);
  saddleSkirt.position.set(-0.375, 1.168, 0);
  saddleGroup.add(saddleSkirt);
  for (const z of [-0.108, 0.108]) {
    for (let i = 0; i < 4; i++) {
      const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 6), brassMat);
      rivet.position.set(-0.49 + i * 0.062, 1.188 - Math.abs(i - 1.5) * 0.004, z);
      saddleGroup.add(rivet);
    }
  }
  root.add(saddleGroup);
  // Two chrome coil springs under the saddle rear.
  for (const z of [-0.055, 0.055]) {
    const spring = new THREE.Mesh(makeSpringGeometry(0.028, 0.095, 4.5, 0.0075), chromeMat);
    spring.position.set(-0.455, 1.085, z);
    spring.castShadow = true;
    root.add(spring);
  }
  // Small saddle bag tucked under the leather.
  const saddleBag = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), leatherLightMat);
  saddleBag.scale.set(0.09, 0.055, 0.075);
  saddleBag.position.set(-0.5, 1.075, 0);
  saddleBag.castShadow = true;
  root.add(saddleBag);
  const saddleBagStrap = new THREE.Mesh(new THREE.TorusGeometry(0.066, 0.012, 5, 16), brassMat);
  saddleBagStrap.rotation.y = Math.PI / 2;
  saddleBagStrap.scale.set(0.9, 0.62, 1);
  saddleBagStrap.position.set(-0.505, 1.076, 0);
  root.add(saddleBagStrap);

  // -------------------------------------------------------------------------
  // REAR RACK, FLAGPOLE & PENNANT
  // -------------------------------------------------------------------------
  const rackY = 0.958;
  for (const z of [-0.085, 0.085]) {
    root.add(tubeMesh(new THREE.Vector3(-0.89, rackY, z), new THREE.Vector3(-0.45, rackY, z), 0.012, chromeMat, 7));
    root.add(tubeMesh(new THREE.Vector3(REAR_X, AXLE_Y, z * 0.8), new THREE.Vector3(-0.8, rackY, z), 0.011, chromeMat, 7));
    root.add(tubeMesh(new THREE.Vector3(-0.52, rackY, z), new THREE.Vector3(-0.44, 0.86, z * 0.6), 0.011, chromeMat, 7));
  }
  for (const x of [-0.89, -0.74, -0.58, -0.45]) {
    root.add(tubeMesh(new THREE.Vector3(x, rackY, -0.095), new THREE.Vector3(x, rackY, 0.095), 0.011, chromeMat, 7));
  }
  // Brass lantern-ish tail reflector on the rack back.
  const tailReflector = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.028, 12), reflectorAmber);
  tailReflector.rotation.z = Math.PI / 2;
  tailReflector.position.set(-0.915, rackY + 0.015, 0);
  root.add(tailReflector);
  // Flagpole.
  root.add(tubeMesh(new THREE.Vector3(-0.88, rackY, 0), new THREE.Vector3(-0.88, 1.57, 0), 0.014, brassMat, 8));
  const flagFinial = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), brassMat);
  flagFinial.position.set(-0.88, 1.585, 0);
  root.add(flagFinial);

  const flagTex = makeFlagTexture();
  const flagMat = new THREE.MeshStandardMaterial({
    map: flagTex,
    roughness: 0.7,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  const FLAG_LEN = 0.56;
  const FLAG_H = 0.23;
  const flagGeo = createRibbonGrid({ length: FLAG_LEN, height: FLAG_H, segX: 10, segY: 3, taper: 0.46 });
  const flag = new THREE.Mesh(flagGeo, flagMat);
  flag.position.set(-0.88, 1.43, 0);
  flag.castShadow = true;
  flag.frustumCulled = false;
  root.add(flag);
  const flagBase = flagGeo.attributes.position.array.slice();

  // -------------------------------------------------------------------------
  // WICKER BASKET + SILVER FISH
  // -------------------------------------------------------------------------
  const basket = new THREE.Group();
  basket.position.set(0.75, 1.085, 0);
  basket.rotation.z = -0.05;
  root.add(basket);
  const basketBody = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.148, 0.24, 22, 4, true), wickerMat);
  basketBody.castShadow = true;
  basketBody.receiveShadow = true;
  basket.add(basketBody);
  const basketRim = new THREE.Mesh(new THREE.TorusGeometry(0.206, 0.023, 9, 30), wickerRimMat);
  basketRim.rotation.x = Math.PI / 2;
  basketRim.position.y = 0.119;
  basketRim.castShadow = true;
  basket.add(basketRim);
  const basketBottom = new THREE.Mesh(new THREE.CircleGeometry(0.149, 22), wickerRimMat);
  basketBottom.rotation.x = -Math.PI / 2;
  basketBottom.position.y = -0.118;
  basket.add(basketBottom);
  // A thin teal ribbon tied around the basket.
  const basketRibbon = new THREE.Mesh(new THREE.TorusGeometry(0.179, 0.012, 6, 28), capBandMat);
  basketRibbon.rotation.x = Math.PI / 2;
  basketRibbon.position.y = 0.032;
  basket.add(basketRibbon);
  // Mounting struts.
  for (const z of [-0.075, 0.075]) {
    root.add(tubeMesh(new THREE.Vector3(0.485, 0.855, z), new THREE.Vector3(0.675, 0.963, z * 0.85), 0.012, brassMat, 7));
    root.add(tubeMesh(new THREE.Vector3(0.49, 1.29, z * 0.55), new THREE.Vector3(0.58, 1.185, z * 0.9), 0.011, brassMat, 7));
  }

  // Shared silver fish geometry.
  const fishGeo = mergeParts(
    [
      { geo: new THREE.SphereGeometry(1, 14, 10), scale: [0.13, 0.045, 0.028], color: '#a9c1d4' },
      { geo: new THREE.SphereGeometry(1, 12, 8), scale: [0.1, 0.027, 0.025], position: [-0.012, -0.018, 0], color: '#eef6fb' },
      { geo: new THREE.SphereGeometry(1, 10, 6), scale: [0.09, 0.015, 0.02], position: [-0.005, 0.032, 0], color: '#5e7d9a' },
      {
        geo: new THREE.ConeGeometry(0.055, 0.11, 4),
        rotation: [0, 0, Math.PI / 2],
        scale: [1, 1, 0.28],
        position: [-0.15, 0, 0],
        color: '#5c7f9f',
      },
      {
        geo: new THREE.ConeGeometry(0.04, 0.075, 3),
        rotation: [0, 0, Math.PI / 2],
        scale: [1, 1, 0.25],
        position: [-0.02, 0.055, 0],
        color: '#6d8eaf',
      },
      {
        geo: new THREE.ConeGeometry(0.03, 0.06, 3),
        rotation: [0, 0, Math.PI / 2],
        scale: [1, 1, 0.25],
        position: [-0.02, -0.05, 0],
        color: '#7c9ab7',
      },
    ],
    { vertexColors: true }
  );
  const fishEyeGeo = new THREE.SphereGeometry(0.009, 8, 6);
  function makeBasketFish(scale, pos, rot) {
    const f = new THREE.Group();
    const body = new THREE.Mesh(fishGeo, fishMat);
    body.castShadow = true;
    f.add(body);
    for (const z of [-0.023, 0.023]) {
      const eye = new THREE.Mesh(fishEyeGeo, eyeBlackMat);
      eye.position.set(0.098, 0.013, z);
      f.add(eye);
    }
    f.scale.setScalar(scale);
    f.position.copy(pos);
    f.rotation.set(rot[0], rot[1], rot[2]);
    f.userData.basePos = pos.clone();
    f.userData.baseRot = f.rotation.clone();
    f.userData.phase = Math.random() * 0 + (basketFish.length * 1.7 + 0.4);
    basket.add(f);
    basketFish.push(f);
    return f;
  }
  const basketFish = [];
  makeBasketFish(0.98, new THREE.Vector3(-0.045, 0.062, 0.028), [0.1, 0.45, 1.04]);
  makeBasketFish(0.86, new THREE.Vector3(0.06, 0.052, -0.045), [-0.08, -0.55, 0.92]);
  makeBasketFish(0.8, new THREE.Vector3(0.015, 0.068, 0.075), [0.05, 2.7, 1.13]);

  // -------------------------------------------------------------------------
  // BRASS BELL
  // -------------------------------------------------------------------------
  const bellGroup = new THREE.Group();
  bellGroup.position.set(0.486, 1.318, 0.158);
  const bellClamp = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.009, 6, 14), brassMat);
  bellClamp.rotation.x = Math.PI / 2;
  bellClamp.position.y = -0.024;
  bellGroup.add(bellClamp);
  const bellBase = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.016, 14), brassMat);
  bellBase.position.y = -0.008;
  bellGroup.add(bellBase);
  const bellDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.05, 18, 10, 0, TAU, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0xf2bd5c, roughness: 0.2, metalness: 0.9 })
  );
  bellDome.scale.y = 0.86;
  bellDome.position.y = 0.002;
  bellDome.castShadow = true;
  bellGroup.add(bellDome);
  const bellKnob = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), brassMat);
  bellKnob.position.y = 0.052;
  bellGroup.add(bellKnob);
  const bellLever = new THREE.Mesh(new THREE.BoxGeometry(0.064, 0.014, 0.016), brassMat);
  bellLever.position.set(-0.052, 0.012, 0.022);
  bellLever.rotation.y = 0.45;
  bellGroup.add(bellLever);
  const bellLeverTip = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 6), brassMat);
  bellLeverTip.position.set(-0.083, 0.012, 0.036);
  bellGroup.add(bellLeverTip);
  root.add(bellGroup);

  // -------------------------------------------------------------------------
  // HEADLIGHT
  // -------------------------------------------------------------------------
  const headlightGroup = new THREE.Group();
  headlightGroup.position.set(0.625, 0.825, 0);
  root.add(headlightGroup);
  const lampBody = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.062, 0.135, 18), brassMat);
  lampBody.rotation.z = Math.PI / 2;
  lampBody.castShadow = true;
  headlightGroup.add(lampBody);
  const lampBezel = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.012, 8, 24), chromeMat);
  lampBezel.rotation.y = Math.PI / 2;
  lampBezel.position.x = 0.071;
  headlightGroup.add(lampBezel);
  const lampBack = new THREE.Mesh(new THREE.SphereGeometry(0.063, 14, 10), frameMat);
  lampBack.scale.x = 0.55;
  lampBack.position.x = -0.068;
  headlightGroup.add(lampBack);
  const lensMat = new THREE.MeshStandardMaterial({
    color: 0xffe9b8,
    emissive: 0xffc46b,
    emissiveIntensity: 0.2,
    roughness: 0.15,
    metalness: 0.1,
  });
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.058, 22), lensMat);
  lens.rotation.y = Math.PI / 2;
  lens.position.x = 0.075;
  headlightGroup.add(lens);
  // Bracket to the fork crown.
  root.add(tubeMesh(new THREE.Vector3(0.475, 0.875, 0), new THREE.Vector3(0.57, 0.832, 0), 0.014, brassMat, 8));
  const headGlowMat = new THREE.SpriteMaterial({
    map: makeGlowTexture(),
    color: 0xffd28a,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: true,
    fog: false,
    toneMapped: false,
  });
  const headGlow = new THREE.Sprite(headGlowMat);
  headGlow.position.set(0.085, 0, 0);
  headGlow.scale.set(0.95, 0.95, 1);
  headlightGroup.add(headGlow);

  const spotLight = new THREE.SpotLight(0xffd39a, 0, 18, 0.37, 0.82, 1.35);
  spotLight.position.set(0.71, 0.825, 0);
  spotLight.target.position.set(5.2, 0.02, 0);
  root.add(spotLight);
  root.add(spotLight.target);

  // =========================================================================
  // PELICAN RIDER
  // =========================================================================
  // ---- Torso ----
  const pelican = new THREE.Group();
  root.add(pelican);

  // One seamless, hand-shaped body: fuller at the breast, softly tapering to
  // the tail and rising into the S-neck. No stacked-sphere seams.
  const bodyGeo = createTaperedTube({
    points: [
      [-0.56, 1.565, 0],
      [-0.46, 1.555, 0],
      [-0.31, 1.575, 0],
      [-0.12, 1.6, 0],
      [0.06, 1.635, 0],
      [0.22, 1.69, 0],
      [0.32, 1.765, 0],
    ],
    radii: [
      [0.05, 0.06],
      [0.18, 0.175],
      [0.275, 0.252],
      [0.33, 0.288],
      [0.335, 0.282],
      [0.275, 0.238],
      [0.16, 0.162],
    ],
    tubular: 34,
    radial: 20,
  });
  const torso = new THREE.Mesh(bodyGeo, bodyMat);
  torso.castShadow = true;
  torso.receiveShadow = true;
  pelican.add(torso);

  // Soft belly fluff settles onto the leather saddle.
  const underfluff = new THREE.Mesh(new THREE.SphereGeometry(1, 22, 14), bodyShadeMat);
  underfluff.scale.set(0.25, 0.095, 0.215);
  underfluff.position.set(-0.18, 1.3, 0);
  pelican.add(underfluff);

  // ---- Feathers (shared geometries & materials) ----
  const primaryFeatherGeo = createFeatherGeometry({
    tipColor: 0x324b67,
    baseColor: 0xfff9ed,
    width: 0.112,
    thick: 0.014,
    bleedStart: 0.52,
    rings: 10,
    radial: 8,
  });
  const covertFeatherGeo = createFeatherGeometry({
    tipColor: 0x92a7bc,
    baseColor: 0xfffbf2,
    width: 0.12,
    thick: 0.016,
    bleedStart: 0.5,
    rings: 9,
    radial: 8,
  });
  const tailFeatherGeo = createFeatherGeometry({
    tipColor: 0x3d546f,
    baseColor: 0xfff8ea,
    width: 0.115,
    thick: 0.018,
    bleedStart: 0.5,
    rings: 9,
    radial: 8,
  });

  // ---- Tail fan ----
  const tailDefs = [
    { root: [-0.49, 1.43, 0], dir: [-0.9, -0.42, 0], len: 0.5, width: 1.2 },
    { root: [-0.505, 1.5, 0.055], dir: [-0.95, -0.22, 0.09], len: 0.55, width: 1.08 },
    { root: [-0.505, 1.5, -0.055], dir: [-0.95, -0.22, -0.09], len: 0.55, width: 1.08 },
    { root: [-0.495, 1.585, 0.07], dir: [-0.96, 0.02, 0.15], len: 0.48, width: 1.0 },
    { root: [-0.495, 1.585, -0.07], dir: [-0.96, 0.02, -0.15], len: 0.48, width: 1.0 },
    { root: [-0.475, 1.66, 0.035], dir: [-0.93, 0.19, 0.13], len: 0.39, width: 0.9 },
    { root: [-0.475, 1.66, -0.035], dir: [-0.93, 0.19, -0.13], len: 0.39, width: 0.9 },
  ];
  for (const td of tailDefs) {
    const f = new THREE.Mesh(tailFeatherGeo, featherMat);
    const dir = new THREE.Vector3(...td.dir).normalize();
    f.position.set(...td.root);
    f.quaternion.setFromUnitVectors(X_AXIS, dir);
    f.scale.set(td.len, 1, td.width);
    f.castShadow = true;
    pelican.add(f);
  }
  // Soft cream rump feathers at the base of the tail.
  for (const side of [1, -1]) {
    const f = new THREE.Mesh(covertFeatherGeo, featherMat);
    f.position.set(-0.43, 1.465, side * 0.09);
    f.quaternion.setFromUnitVectors(X_AXIS, new THREE.Vector3(-0.85, -0.4, side * 0.28).normalize());
    f.scale.set(0.38, 1.2, 1.05);
    pelican.add(f);
  }

  // ---- S-shaped neck ----
  const neckGeo = createTaperedTube({
    points: [
      [0.095, 1.855, 0],
      [0.295, 1.985, 0],
      [0.292, 2.115, 0],
      [0.172, 2.225, 0],
      [0.178, 2.335, 0],
      [0.245, 2.435, 0],
    ],
    radii: [
      [0.17, 0.16],
      [0.14, 0.13],
      [0.112, 0.105],
      [0.095, 0.09],
      [0.093, 0.088],
      [0.104, 0.099],
    ],
    tubular: 36,
    radial: 18,
  });
  const neck = new THREE.Mesh(neckGeo, bodyMat);
  neck.castShadow = true;
  pelican.add(neck);

  // Soft neck-base ruff feathers.
  for (const side of [1, -1]) {
    const f = new THREE.Mesh(covertFeatherGeo, featherMat);
    f.position.set(0.095, 1.885, side * 0.1);
    f.quaternion.setFromUnitVectors(X_AXIS, new THREE.Vector3(-0.55, -0.78, side * 0.32).normalize());
    f.scale.set(0.3, 1.15, 1.0);
    pelican.add(f);
  }

  // ---- Red scarf wrapped around the neck + two wind-blown tails ----
  const scarfCenter = new THREE.Vector3(0.288, 2.05, 0);
  const scarfTangent = new THREE.Vector3(-0.34, 0.94, 0.02).normalize();
  for (const [radius, tube, offset, mat] of [
    [0.118, 0.033, -0.026, scarfMat],
    [0.126, 0.036, 0.018, scarfDarkMat],
    [0.114, 0.03, 0.055, scarfMat],
  ]) {
    const ring = new THREE.Mesh(makeScarfRingGeometry(radius, tube), mat);
    ring.position.copy(scarfCenter).addScaledVector(scarfTangent, offset);
    ring.quaternion.setFromUnitVectors(Z_AXIS, scarfTangent);
    ring.castShadow = true;
    pelican.add(ring);
  }
  const scarfKnot = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), scarfMat);
  scarfKnot.scale.set(0.078, 0.06, 0.07);
  scarfKnot.position.set(0.16, 2.055, 0.095);
  scarfKnot.rotation.z = 0.4;
  scarfKnot.castShadow = true;
  pelican.add(scarfKnot);
  const scarfKnot2 = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), scarfDarkMat);
  scarfKnot2.scale.set(0.06, 0.048, 0.06);
  scarfKnot2.position.set(0.142, 2.025, 0.125);
  pelican.add(scarfKnot2);

  const SCARF_A_LEN = 0.78;
  const SCARF_A_H = 0.145;
  const scarfAGeo = createRibbonGrid({ length: SCARF_A_LEN, height: SCARF_A_H, segX: 14, segY: 2, taper: 0.34 });
  const scarfA = new THREE.Mesh(scarfAGeo, scarfMat);
  scarfA.position.set(0.158, 2.06, 0.13);
  scarfA.castShadow = true;
  scarfA.frustumCulled = false;
  pelican.add(scarfA);
  const scarfABase = scarfAGeo.attributes.position.array.slice();
  const SCARF_B_LEN = 0.62;
  const SCARF_B_H = 0.12;
  const scarfBGeo = createRibbonGrid({ length: SCARF_B_LEN, height: SCARF_B_H, segX: 12, segY: 2, taper: 0.3 });
  const scarfB = new THREE.Mesh(scarfBGeo, scarfDarkMat);
  scarfB.position.set(0.15, 2.012, 0.155);
  scarfB.castShadow = true;
  scarfB.frustumCulled = false;
  pelican.add(scarfB);
  const scarfBBase = scarfBGeo.attributes.position.array.slice();

  // ---- Head ----
  const headPivot = new THREE.Group();
  headPivot.position.copy(HEAD_PIVOT);
  pelican.add(headPivot);
  const headBasePos = HEAD_PIVOT.clone();

  const head = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), bodyMat);
  head.scale.set(0.178, 0.168, 0.158);
  head.position.set(0.06, 0.11, 0);
  head.castShadow = true;
  headPivot.add(head);

  // A little feather crest peeking out at the back of the cap.
  for (const side of [1, -1]) {
    const crest = new THREE.Mesh(covertFeatherGeo, featherMat);
    crest.position.set(-0.055, 0.2, side * 0.03);
    crest.quaternion.setFromUnitVectors(X_AXIS, new THREE.Vector3(-0.72, 0.42, side * 0.3).normalize());
    crest.scale.set(0.2, 1.0, 0.9);
    headPivot.add(crest);
  }

  // Eyes: white sclera, amber iris, pupil, two highlights, cream eyelids and brows.
  const eyes = [];
  for (const side of [1, -1]) {
    const eyePos = new THREE.Vector3(0.138, 0.168, side * 0.136);
    const dir = new THREE.Vector3(0.5, 0.08, side * 0.86).normalize();
    const eyeGroup = new THREE.Group();
    eyeGroup.position.copy(eyePos);
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.069, 22, 18), whiteMat);
    eyeGroup.add(sclera);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.042, 20, 16), irisMat);
    iris.scale.set(1, 1, 0.4);
    iris.position.copy(dir).multiplyScalar(0.056);
    iris.quaternion.setFromUnitVectors(Z_AXIS, dir);
    eyeGroup.add(iris);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.025, 16, 12), pupilMat);
    pupil.scale.set(1, 1, 0.45);
    pupil.position.copy(dir).multiplyScalar(0.069);
    pupil.quaternion.setFromUnitVectors(Z_AXIS, dir);
    eyeGroup.add(pupil);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.0135, 10, 8), sparkMat);
    hl.position.copy(dir.clone().multiplyScalar(0.078)).add(new THREE.Vector3(0.014, 0.023, 0));
    eyeGroup.add(hl);
    const hl2 = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 8, 6), sparkMat);
    hl2.position.copy(dir.clone().multiplyScalar(0.077)).add(new THREE.Vector3(-0.016, -0.016, 0));
    eyeGroup.add(hl2);
    // Upper eyelid cap; rotates down when blinking.
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.073, 22, 10, 0, TAU, 0, Math.PI / 2), bodyMat);
    eyeGroup.add(lid);
    eyeGroup.userData = { side, lid, dir };
    headPivot.add(eyeGroup);
    eyes.push(eyeGroup);

    // Expressive little brow feather above the eye.
    const brow = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), bodyShadeMat);
    brow.scale.set(0.062, 0.016, 0.034);
    brow.position.set(0.126, 0.25, side * 0.132);
    brow.rotation.x = side * 0.35;
    brow.rotation.z = 0.08;
    headPivot.add(brow);
  }

  // ---- Beak: upper mandible, lower jaw & stretchy gular pouch ----
  const upperBeakGeo = createTaperedTube({
    points: [
      [0.11, 0.055, 0],
      [0.3, 0.077, 0],
      [0.52, 0.073, 0],
      [0.72, 0.058, 0],
      [0.83, 0.032, 0],
      [0.9, -0.012, 0],
      [0.922, -0.075, 0],
      [0.902, -0.102, 0],
    ],
    radii: [
      [0.044, 0.096],
      [0.04, 0.092],
      [0.033, 0.08],
      [0.026, 0.065],
      [0.019, 0.047],
      [0.012, 0.03],
      [0.007, 0.018],
      [0.003, 0.008],
    ],
    colors: ['#ff9c35', '#ffb143', '#ffbd4d', '#ffb94b', '#f39243', '#e86d42', '#dd5543', '#d74c46'],
    tubular: 36,
    radial: 14,
  });
  const upperBeak = new THREE.Mesh(upperBeakGeo, beakMat);
  upperBeak.castShadow = true;
  headPivot.add(upperBeak);

  // Soft ivory feather cuff where the beak meets the face.
  const beakCuff = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), bodyMat);
  beakCuff.scale.set(0.07, 0.078, 0.104);
  beakCuff.position.set(0.12, 0.082, 0);
  headPivot.add(beakCuff);

  const jawGroup = new THREE.Group();
  jawGroup.position.set(0.13, 0.022, 0);
  headPivot.add(jawGroup);
  const lowerBeakGeo = createTaperedTube({
    points: [
      [0.0, -0.004, 0],
      [0.21, -0.006, 0],
      [0.44, -0.006, 0],
      [0.64, -0.012, 0],
      [0.78, -0.024, 0],
    ],
    radii: [
      [0.025, 0.084],
      [0.022, 0.082],
      [0.018, 0.074],
      [0.013, 0.058],
      [0.006, 0.028],
    ],
    colors: ['#ff9d35', '#ffad43', '#ffb84f', '#ffb24c', '#f28c3f'],
    tubular: 26,
    radial: 12,
  });
  const lowerBeak = new THREE.Mesh(lowerBeakGeo, beakMat);
  lowerBeak.castShadow = true;
  jawGroup.add(lowerBeak);

  const pouchGeo = makePouchGeometry();
  const pouch = new THREE.Mesh(pouchGeo, pouchMat);
  pouch.castShadow = true;
  jawGroup.add(pouch);
  pouch.position.y = 0.0;

  // ---- Sailor / cycling cap ----
  const cap = new THREE.Group();
  cap.position.set(0.06, 0.272, 0);
  cap.rotation.z = -0.09;
  headPivot.add(cap);
  const crown = new THREE.Mesh(
    new THREE.SphereGeometry(0.186, 26, 14, 0, TAU, 0, Math.PI / 2),
    capWhiteMat
  );
  crown.scale.set(1.04, 0.44, 1.0);
  crown.position.y = 0.014;
  crown.castShadow = true;
  cap.add(crown);
  const capTop = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), capBandMat);
  capTop.position.y = 0.098;
  cap.add(capTop);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.166, 0.178, 0.064, 26, 1, true), capBandMat);
  band.position.y = -0.002;
  band.castShadow = true;
  cap.add(band);
  // Dark navy brim, cocked up just enough to keep the eyes sparkling.
  const brimShape = new THREE.Shape();
  brimShape.moveTo(0, -0.128);
  brimShape.quadraticCurveTo(0.115, -0.146, 0.2, -0.048);
  brimShape.quadraticCurveTo(0.228, 0.0, 0.2, 0.048);
  brimShape.quadraticCurveTo(0.115, 0.146, 0, 0.128);
  brimShape.closePath();
  const brimGeo = new THREE.ExtrudeGeometry(brimShape, {
    depth: 0.019,
    bevelEnabled: true,
    bevelSize: 0.005,
    bevelThickness: 0.005,
    bevelSegments: 2,
    curveSegments: 8,
  });
  brimGeo.rotateX(-Math.PI / 2);
  brimGeo.translate(0, 0.004, 0);
  const brim = new THREE.Mesh(brimGeo, capBrimMat);
  brim.position.set(0.122, -0.004, 0);
  brim.rotation.z = 0.15;
  brim.castShadow = true;
  cap.add(brim);
  // Gold cap badge with an anchor-like cross bar.
  const badgeDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.014, 16), capBadgeMat);
  badgeDisc.rotation.z = Math.PI / 2;
  badgeDisc.position.set(0.175, 0.006, 0);
  cap.add(badgeDisc);
  const badgeBar = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 0.048), capBrimMat);
  badgeBar.position.set(0.183, 0.006, 0);
  cap.add(badgeBar);
  const badgeDot = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), capWhiteMat);
  badgeDot.position.set(0.184, 0.02, 0);
  cap.add(badgeDot);

  // =========================================================================
  // WINGS (dynamic 2-bone IK with layered trailing feathers)
  // =========================================================================
  const wings = [];
  const upperArmGeo = new THREE.SphereGeometry(1, 20, 14);
  const wingBallGeo = new THREE.SphereGeometry(1, 16, 12);

  function createWing(side) {
    const shoulder = side > 0 ? SHOULDER_R : SHOULDER_L;
    const grip = side > 0 ? GRIP_R : GRIP_L;
    const shoulderBall = new THREE.Mesh(wingBallGeo, bodyMat);
    shoulderBall.position.copy(shoulder);
    shoulderBall.scale.set(0.105, 0.105, 0.096);
    shoulderBall.castShadow = true;
    root.add(shoulderBall);

    const upper = new THREE.Mesh(upperArmGeo, bodyMat);
    upper.castShadow = true;
    root.add(upper);
    const elbowBall = new THREE.Mesh(wingBallGeo, bodyMat);
    elbowBall.castShadow = true;
    root.add(elbowBall);
    const fore = new THREE.Mesh(upperArmGeo, bodyMat);
    fore.castShadow = true;
    root.add(fore);
    const wrist = new THREE.Mesh(wingBallGeo, bodyMat);
    wrist.castShadow = true;
    root.add(wrist);

    const feathers = [];
    // Long primaries rooted along the forearm (root i=0 sits nearest the wrist).
    for (let i = 0; i < 5; i++) {
      const mesh = new THREE.Mesh(primaryFeatherGeo, featherMat);
      mesh.castShadow = true;
      root.add(mesh);
      feathers.push({
        mesh,
        kind: 'primary',
        i,
        t: 0.97 - i * 0.11,
        lenFold: 0.46 - i * 0.028,
        lenSpread: 0.64 - i * 0.03,
        width: 0.98,
        lift: 0.026 + i * 0.011,
      });
    }
    // Shingle-like feathers draped over the upper arm and forearm so the
    // wings read as feathered from every angle.
    for (let i = 0; i < 2; i++) {
      const mesh = new THREE.Mesh(covertFeatherGeo, featherMat);
      mesh.castShadow = true;
      root.add(mesh);
      feathers.push({
        mesh,
        kind: 'armUpper',
        i,
        t: 0.42 + i * 0.34,
        lenFold: 0.27,
        lenSpread: 0.3,
        width: 0.86,
        lift: 0.036 + i * 0.008,
      });
    }
    for (let i = 0; i < 2; i++) {
      const mesh = new THREE.Mesh(covertFeatherGeo, featherMat);
      mesh.castShadow = true;
      root.add(mesh);
      feathers.push({
        mesh,
        kind: 'armFore',
        i,
        t: 0.44 + i * 0.34,
        lenFold: 0.23,
        lenSpread: 0.26,
        width: 0.82,
        lift: 0.04 + i * 0.008,
      });
    }
    // Soft coverts layered over the forearm.
    for (let i = 0; i < 2; i++) {
      const mesh = new THREE.Mesh(covertFeatherGeo, featherMat);
      mesh.castShadow = true;
      root.add(mesh);
      feathers.push({
        mesh,
        kind: 'covert',
        i,
        t: 0.94 - i * 0.2,
        lenFold: 0.25 - i * 0.02,
        lenSpread: 0.34 - i * 0.02,
        width: 0.96,
        lift: 0.058 + i * 0.014,
      });
    }
    // Secondaries rooted near the upper arm / elbow.
    for (let i = 0; i < 2; i++) {
      const mesh = new THREE.Mesh(covertFeatherGeo, featherMat);
      mesh.castShadow = true;
      root.add(mesh);
      feathers.push({
        mesh,
        kind: 'secondary',
        i,
        t: 0.58 + i * 0.32,
        lenFold: 0.31 - i * 0.03,
        lenSpread: 0.43 - i * 0.025,
        width: 1.02,
        lift: 0.018 + i * 0.015,
      });
    }
    // A little white wing-tip tuft curling over the handlebar.
    const tipTuft = new THREE.Mesh(covertFeatherGeo, featherMat);
    tipTuft.castShadow = true;
    root.add(tipTuft);
    feathers.push({
      mesh: tipTuft,
      kind: 'tip',
      i: 0,
      t: 1.02,
      lenFold: 0.12,
      lenSpread: 0.15,
      width: 0.9,
      lift: 0.012,
    });

    return {
      side,
      shoulder: shoulder.clone(),
      grip: grip.clone(),
      upper,
      elbowBall,
      fore,
      wrist,
      feathers,
      elbow: new THREE.Vector3(),
      end: new THREE.Vector3(),
      dirU: new THREE.Vector3(),
      dirF: new THREE.Vector3(),
    };
  }
  wings.push(createWing(1), createWing(-1));

  const _target = new THREE.Vector3();
  const _pole = new THREE.Vector3();
  const _dir = new THREE.Vector3();
  const _armBias = new THREE.Vector3();
  const _dirFold = new THREE.Vector3();
  const _dirSpread = new THREE.Vector3();
  const _root = new THREE.Vector3();
  const _quat = new THREE.Quaternion();

  function poseWing(wing, spread, flap) {
    const side = wing.side;
    // Folded: wrist rests on the grip. Spread: wings open wide and flap.
    _target.copy(wing.grip);
    if (spread > 0.001) {
      _target.x = lerp(_target.x, -0.015 + 0.035 * flap, spread);
      _target.y = lerp(_target.y, 1.99 + 0.165 * flap, spread);
      _target.z = lerp(_target.z, side * (0.815 + 0.02 * flap), spread);
    }
    _pole.set(0.08, -0.95, side * 0.34);
    solveTwoBone(wing.shoulder, _target, WING_UPPER, WING_FORE, _pole, wing.elbow, wing.end);

    // Upper arm.
    _dir.subVectors(wing.elbow, wing.shoulder);
    const lenU = _dir.length();
    wing.dirU.copy(_dir).normalize();
    wing.upper.position.copy(wing.shoulder).addScaledVector(wing.dirU, lenU * 0.5);
    wing.upper.quaternion.setFromUnitVectors(X_AXIS, wing.dirU);
    wing.upper.scale.set(lenU * 0.68, 0.064, 0.076);
    wing.elbowBall.position.copy(wing.elbow);
    wing.elbowBall.scale.set(0.058, 0.058, 0.064);

    // Forearm.
    _dir.subVectors(wing.end, wing.elbow);
    const lenF = _dir.length();
    const dirF = wing.dirF.copy(_dir).normalize();
    wing.fore.position.copy(wing.elbow).addScaledVector(dirF, lenF * 0.5);
    wing.fore.quaternion.setFromUnitVectors(X_AXIS, dirF);
    wing.fore.scale.set(lenF * 0.68, 0.05, 0.062);
    wing.wrist.position.copy(wing.end);
    wing.wrist.scale.set(0.06, 0.058, 0.064);

    for (const f of wing.feathers) {
      const i = f.i;
      if (f.kind === 'armUpper') {
        _root.copy(wing.shoulder).lerp(wing.elbow, f.t);
        _root.y += 0.008;
        _root.z += side * f.lift;
        _dirFold.copy(wing.dirU).add(_armBias.set(-0.38, 0.05, side * 0.12)).normalize();
        _dirSpread.copy(wing.dirU).add(_armBias.set(-0.3, 0.08, side * 0.18)).normalize();
      } else if (f.kind === 'armFore') {
        _root.copy(wing.elbow).lerp(wing.end, f.t);
        _root.y += 0.006;
        _root.z += side * f.lift;
        _dirFold.copy(wing.dirF).add(_armBias.set(-0.42, 0.08, side * 0.12)).normalize();
        _dirSpread.copy(wing.dirF).add(_armBias.set(-0.35, 0.05, side * 0.16)).normalize();
      } else if (f.kind === 'primary') {
        _root.copy(wing.elbow).lerp(wing.end, f.t);
        _root.z += side * f.lift;
        _dirFold.set(-0.95, -0.2 - 0.055 * i, side * (0.14 + 0.035 * i)).normalize();
        _dirSpread.set(-0.4, -0.04 - 0.095 * i, side * (1.0 - 0.055 * i)).normalize();
      } else if (f.kind === 'covert') {
        _root.copy(wing.elbow).lerp(wing.end, f.t);
        _root.x += 0.01;
        _root.z += side * f.lift;
        _dirFold.set(-0.9, -0.3 - 0.05 * i, side * (0.24 + 0.04 * i)).normalize();
        _dirSpread.set(-0.34, -0.14 - 0.085 * i, side * (0.95 - 0.05 * i)).normalize();
      } else if (f.kind === 'secondary') {
        _root.copy(wing.shoulder).lerp(wing.elbow, f.t);
        _root.z += side * f.lift;
        _dirFold.set(-0.86, -0.42 - 0.04 * i, side * (0.2 + 0.04 * i)).normalize();
        _dirSpread.set(-0.46 - 0.03 * i, -0.22 - 0.075 * i, side * (0.86 - 0.035 * i)).normalize();
      } else {
        // Tip tuft curls around the grip / extends past the wrist.
        _root.copy(wing.end);
        _root.z += side * f.lift;
        _root.x += 0.03;
        _dirFold.set(0.55, -0.76, side * 0.16).normalize();
        _dirSpread.set(0.25, -0.72, side * 0.64).normalize();
      }
      _dir.copy(_dirFold).lerp(_dirSpread, spread).normalize();
      const len = lerp(f.lenFold, f.lenSpread, spread);
      f.mesh.position.copy(_root);
      _quat.setFromUnitVectors(X_AXIS, _dir);
      f.mesh.quaternion.copy(_quat);
      f.mesh.scale.set(len, 1, f.width);
    }
  }

  // =========================================================================
  // LEGS (strict two-bone IK; sole pinned to the pedal top at all times)
  // =========================================================================
  const legBallGeo = new THREE.SphereGeometry(1, 18, 14);
  const shinGeo = new THREE.CylinderGeometry(0.028, 0.036, 1, 12);
  const ankleBallGeo = new THREE.SphereGeometry(0.045, 14, 10);
  const footGeo = makeFootGeometry();
  const clawGeo = new THREE.ConeGeometry(0.02, 0.06, 7);

  function createLeg(side) {
    const thigh = new THREE.Mesh(legBallGeo, bodyMat);
    thigh.castShadow = true;
    root.add(thigh);
    const kneeFluff = new THREE.Mesh(legBallGeo, bodyMat);
    kneeFluff.castShadow = true;
    root.add(kneeFluff);
    // A couple of tiny cream feathers behind the knee for a birdy silhouette.
    const kneeFeather = new THREE.Mesh(covertFeatherGeo, featherMat);
    kneeFeather.castShadow = true;
    root.add(kneeFeather);

    const shin = new THREE.Mesh(shinGeo, footMat);
    shin.castShadow = true;
    root.add(shin);

    const ankle = new THREE.Mesh(ankleBallGeo, footMat);
    ankle.castShadow = true;
    root.add(ankle);

    const footPivot = new THREE.Group();
    const footMesh = new THREE.Mesh(footGeo, footMat);
    footMesh.castShadow = true;
    footMesh.receiveShadow = true;
    footPivot.add(footMesh);
    // Darker little claws at the three toe tips.
    for (const [cx, cz] of [
      [0.208, 0.098],
      [0.226, 0.0],
      [0.208, -0.098],
    ]) {
      const claw = new THREE.Mesh(clawGeo, clawMat);
      claw.rotation.z = -Math.PI / 2 - 0.18;
      claw.position.set(cx, 0.022, cz);
      claw.scale.set(1, 1, 0.85);
      footPivot.add(claw);
    }
    // Little ankle cuff blending the orange leg into the webbed foot.
    const cuff = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 9), footMat);
    cuff.scale.set(0.048, 0.055, 0.044);
    cuff.position.set(0.0, FOOT_ANKLE_Y - 0.005, 0);
    footPivot.add(cuff);
    root.add(footPivot);

    return {
      side,
      hip: side > 0 ? HIP_R.clone() : HIP_L.clone(),
      pedal: side > 0 ? pedalR : pedalL,
      footPivot,
      thigh,
      kneeFluff,
      kneeFeather,
      shin,
      ankle,
      knee: new THREE.Vector3(),
      end: new THREE.Vector3(),
      ankleTarget: new THREE.Vector3(),
    };
  }
  const legs = [createLeg(1), createLeg(-1)];
  const _legPole = new THREE.Vector3();
  const _legDir = new THREE.Vector3();
  const _kneeRoot = new THREE.Vector3();

  function poseLeg(leg, pedalPos) {
    const side = leg.side;
    leg.pedal.position.set(pedalPos.x, pedalPos.y, side * PEDAL_Z);
    // Foot pivot sits exactly on the pedal's top surface.
    leg.footPivot.position.set(pedalPos.x, pedalPos.y + PEDAL_HALF, side * PEDAL_Z);
    leg.ankleTarget.set(pedalPos.x, leg.footPivot.position.y + FOOT_ANKLE_Y, side * PEDAL_Z);

    _legPole.set(1.0, 0.06, side * 0.22);
    solveTwoBone(leg.hip, leg.ankleTarget, THIGH_L, SHIN_L, _legPole, leg.knee, leg.end);

    // Thigh (fluffy white drumstick).
    _legDir.subVectors(leg.knee, leg.hip);
    const lenT = _legDir.length();
    leg.thigh.position.copy(leg.hip).addScaledVector(_legDir, 0.5);
    leg.thigh.quaternion.setFromUnitVectors(X_AXIS, _legDir.clone().normalize());
    leg.thigh.scale.set(lenT * 0.57, 0.115, 0.108);
    // Knee cap fluff.
    leg.kneeFluff.position.copy(leg.knee);
    leg.kneeFluff.scale.set(0.082, 0.086, 0.08);
    // Knee feather points back and slightly down.
    _kneeRoot.copy(leg.knee);
    _kneeRoot.x -= 0.03;
    _kneeRoot.z += side * 0.028;
    leg.kneeFeather.position.copy(_kneeRoot);
    leg.kneeFeather.quaternion.setFromUnitVectors(X_AXIS, new THREE.Vector3(-0.86, -0.46, side * 0.24).normalize());
    leg.kneeFeather.scale.set(0.2, 1.0, 0.9);

    // Shin (orange), aligned from knee to the ankle joint.
    _legDir.subVectors(leg.end, leg.knee);
    const lenS = _legDir.length();
    leg.shin.position.copy(leg.knee).addScaledVector(_legDir, 0.5);
    leg.shin.quaternion.setFromUnitVectors(Y_AXIS, _legDir.clone().normalize());
    leg.shin.scale.set(1, lenS, 1);
    leg.ankle.position.copy(leg.end);
  }

  // =========================================================================
  // ANIMATION STATE
  // =========================================================================
  let bellTimer = 0;
  let lookTimer = 0;
  let feedTimer = 0;
  let gulpTimer = 0;
  let blinkTimer = 0.8;
  let mouthOpen = 0;
  let wingSpread = 0;
  let flapPhase = 0;
  let jumpActive = false;
  let jumpTime = 0;
  let jumpP = 0;
  const JUMP_DURATION = 0.96;
  const JUMP_HEIGHT = 0.8;
  let chainPhase = 0;
  let lastDistance = null;

  function ringBell() {
    bellTimer = 0.72;
    lookTimer = 1.45;
  }

  function jump() {
    if (jumpActive) return false;
    jumpActive = true;
    jumpTime = 0;
    jumpP = 0;
    flapPhase = 0;
    return true;
  }

  function anticipateFeed(duration) {
    feedTimer = Math.max(feedTimer, duration + 0.28);
  }

  function catchFish() {
    gulpTimer = 0.85;
    feedTimer = Math.min(feedTimer, 0.06);
    blinkTimer = 0.3;
  }

  function setHeadlight(level) {
    const l = clamp(level, 0, 1);
    spotLight.intensity = l * 85;
    lensMat.emissiveIntensity = 0.16 + l * 3.4;
    headGlowMat.opacity = l * 0.72;
    headlightGroup.visible = true;
  }

  const _mouthWorld = new THREE.Vector3();
  function getMouthWorldPosition(out) {
    headPivot.updateWorldMatrix(true, false);
    out.set(0.66, -0.02, 0);
    return headPivot.localToWorld(out);
  }
  const _bellWorld = new THREE.Vector3();
  function getBellWorldPosition(out) {
    bellGroup.updateWorldMatrix(true, false);
    out.set(0, 0.03, 0);
    return bellGroup.localToWorld(out);
  }
  const _wheelWorld = new THREE.Vector3();
  function getWheelWorldPosition(x, out) {
    root.updateWorldMatrix(true, false);
    out.set(x, 0.035, 0);
    return root.localToWorld(out);
  }

  // Ribbon vertex animation (shared for flag and scarf tails).
  function swayRibbon(mesh, baseArray, length, height, time, phase, wind, droop, amp) {
    const pos = mesh.geometry.attributes.position;
    const arr = pos.array;
    for (let i = 0; i < arr.length; i += 3) {
      const bx = baseArray[i];
      const by = baseArray[i + 1];
      const u = -bx / length; // 0 at anchor, 1 at tip
      const v = by / height + 0.5;
      const speedWave = time * (4.2 + wind * 1.9) - u * (5.4 + wind * 1.2) + phase + v * 1.3;
      const yWave = Math.sin(speedWave) * amp * Math.pow(u, 0.9);
      const yWave2 = Math.sin(speedWave * 1.9 + 1.1) * amp * 0.32 * u;
      arr[i] = bx * (1 - 0.04 * u);
      arr[i + 1] = by - droop * Math.pow(u, 1.55) + yWave + yWave2;
      arr[i + 2] = Math.cos(speedWave * 0.82 + 0.7) * (amp * 0.9 + 0.025) * Math.pow(u, 0.85);
    }
    pos.needsUpdate = true;
    mesh.geometry.computeVertexNormals();
  }

  // -------------------------------------------------------------------------
  // update
  // -------------------------------------------------------------------------
  function update(dt, time, state = {}) {
    const speed = state.speed ?? 0;
    const distance = state.distance ?? 0;
    const normSpeed = clamp(speed / 6.0, 0, 1.5);

    // --- Jump arc -----------------------------------------------------------
    if (jumpActive) {
      jumpTime += dt;
      jumpP = clamp(jumpTime / JUMP_DURATION, 0, 1);
      const arc = 4 * jumpP * (1 - jumpP);
      const pitch = 0.165 * Math.sin(Math.PI * Math.min(1, jumpP * 1.1));
      root.position.y = ROAD_Y + JUMP_HEIGHT * arc + 0.68 * Math.sin(Math.max(0, pitch));
      root.rotation.z = pitch;
      if (jumpP >= 1) {
        jumpActive = false;
        root.position.y = ROAD_Y;
        root.rotation.z = 0;
        if (onLand) onLand();
      }
    } else {
      // Subtle suspension shimmer over the planks.
      root.position.y = ROAD_Y + Math.sin(time * 9.0) * 0.0025 * normSpeed;
      root.rotation.z = 0;
    }

    // --- Wheels, crank & pedals --------------------------------------------
    const wheelRot = -distance / WHEEL_R;
    frontWheel.rotation.z = wheelRot;
    rearWheel.rotation.z = wheelRot;
    const crankRot = wheelRot * CRANK_RATIO;
    crankGroup.rotation.z = crankRot;
    chainringGroup.rotation.z = crankRot;

    // Animated chain links.
    if (lastDistance === null) lastDistance = distance;
    const deltaDist = distance - lastDistance;
    lastDistance = distance;
    chainPhase = (chainPhase - (deltaDist / WHEEL_R) * 0.052 / chainLength) % 1;
    for (let i = 0; i < linkCount; i++) {
      const u = (((i / linkCount + chainPhase) % 1) + 1) % 1;
      chainCurve.getPointAt(u, chainPos);
      chainCurve.getTangentAt(u, chainTan);
      chainDummy.position.set(chainPos.x, chainPos.y, 0.132);
      chainDummy.rotation.set(0, 0, Math.atan2(chainTan.y, chainTan.x));
      chainDummy.scale.set(1, 1, 1);
      chainDummy.updateMatrix();
      chainLinks.setMatrixAt(i, chainDummy.matrix);
    }
    chainLinks.instanceMatrix.needsUpdate = true;

    const cosC = Math.cos(crankRot);
    const sinC = Math.sin(crankRot);
    const pedalRPos = new THREE.Vector3(BB.x + cosC * CRANK_LEN, BB.y + sinC * CRANK_LEN, 0);
    const pedalLPos = new THREE.Vector3(BB.x - cosC * CRANK_LEN, BB.y - sinC * CRANK_LEN, 0);

    // --- Legs: exact IK to the pedals --------------------------------------
    poseLeg(legs[0], pedalRPos);
    poseLeg(legs[1], pedalLPos);

    // --- Bell ring wiggle ---------------------------------------------------
    if (bellTimer > 0) {
      bellTimer = Math.max(0, bellTimer - dt);
      const decay = bellTimer / 0.72;
      const wobble = Math.sin((0.72 - bellTimer) * 58.0) * decay;
      bellGroup.rotation.x = wobble * 0.32;
      bellGroup.rotation.z = Math.sin((0.72 - bellTimer) * 47.0) * decay * 0.22;
      bellLever.rotation.x = wobble * 0.5;
    } else {
      bellGroup.rotation.x = 0;
      bellGroup.rotation.z = 0;
      bellLever.rotation.x = 0;
    }

    // --- Head, eyes and mouth ----------------------------------------------
    let look = 0;
    if (lookTimer > 0) {
      lookTimer = Math.max(0, lookTimer - dt);
      const elapsed = 1.45 - lookTimer;
      look = smoothstep(0, 0.16, elapsed) * (1 - smoothstep(0.95, 1.45, elapsed));
    }
    if (feedTimer > 0) feedTimer = Math.max(0, feedTimer - dt);
    const mouthTarget = feedTimer > 0 ? 1 : 0;
    mouthOpen = damp(mouthOpen, mouthTarget, mouthTarget > mouthOpen ? 9.5 : 16.0, dt);

    let gulp = 0;
    if (gulpTimer > 0) {
      gulpTimer = Math.max(0, gulpTimer - dt);
      const g = 1 - gulpTimer / 0.85;
      gulp = Math.sin(Math.min(1, g * 1.35) * Math.PI) * (1 - g * 0.25);
    }
    // Idle blink cycle plus catch-triggered blink.
    const cycle = (time + 0.35) % 3.6;
    let blink = cycle < 0.15 ? Math.sin((cycle / 0.15) * Math.PI) : 0;
    if (blinkTimer > 0) {
      blinkTimer = Math.max(0, blinkTimer - dt);
      const e = 1 - blinkTimer / 0.3;
      blink = Math.max(blink, Math.sin(clamp(e, 0, 1) * Math.PI));
    }
    for (const eye of eyes) {
      const side = eye.userData.side;
      eye.userData.lid.rotation.x = side * (0.03 + blink * 1.32);
    }

    const nod = Math.sin(time * 1.55) * 0.022;
    const happyNod = gulp * 0.1;
    headPivot.position.set(
      headBasePos.x + gulp * 0.012,
      headBasePos.y + Math.sin(time * 1.55 + 0.4) * 0.007 - gulp * 0.018,
      headBasePos.z
    );
    headPivot.rotation.set(
      -gulp * 0.04,
      -0.66 * look + Math.sin(time * 0.62) * 0.025,
      nod + 0.05 * look + happyNod + gulp * 0.06 - mouthOpen * 0.025
    );

    jawGroup.rotation.z = -mouthOpen * 0.54 - gulp * 0.02;
    const pouchStretch = 1 + gulp * 0.23 + mouthOpen * 0.08;
    pouch.scale.set(1 + mouthOpen * 0.015, pouchStretch, 1 + mouthOpen * 0.06);
    pouch.position.y = gulp * 0.012;

    // --- Wings: spread and flap during a jump ------------------------------
    const spreadTarget = jumpActive && jumpP > 0.04 && jumpP < 0.97 ? 1 : 0;
    wingSpread = damp(wingSpread, spreadTarget, 10.5, dt);
    if (jumpActive) flapPhase += dt * 11.5;
    const flap = Math.sin(flapPhase) * wingSpread;
    poseWing(wings[0], wingSpread, flap);
    poseWing(wings[1], wingSpread, flap);

    // --- Basket fish jiggle -------------------------------------------------
    const jiggle = (0.25 + normSpeed) * (jumpActive ? 2.2 : 1);
    for (const f of basketFish) {
      const ph = f.userData.phase;
      const bp = f.userData.basePos;
      const br = f.userData.baseRot;
      f.position.y = bp.y + Math.abs(Math.sin(time * 9.5 + ph)) * 0.012 * jiggle;
      f.position.x = bp.x + Math.sin(time * 7.0 + ph) * 0.006 * jiggle;
      f.rotation.z = br.z + Math.sin(time * 8.0 + ph) * 0.055 * jiggle;
      f.rotation.y = br.y + Math.sin(time * 5.2 + ph * 1.7) * 0.1 * jiggle;
    }

    // --- Scarf and flag (speed-driven wind) ---------------------------------
    const wind = 0.38 + normSpeed;
    swayRibbon(scarfA, scarfABase, SCARF_A_LEN, SCARF_A_H, time, 0.0, wind, 0.11 + 0.03 * normSpeed, 0.035 + 0.028 * normSpeed);
    swayRibbon(scarfB, scarfBBase, SCARF_B_LEN, SCARF_B_H, time, 1.35, wind, 0.085 + 0.025 * normSpeed, 0.032 + 0.024 * normSpeed);
    swayRibbon(flag, flagBase, FLAG_LEN, FLAG_H, time, 0.4, wind * 1.25, -0.015, 0.036 + 0.03 * normSpeed);
  }

  // Shadows for all major rider parts.
  root.traverse((o) => {
    if (o.isMesh) {
      if (o.material === headGlowMat) return;
      if (o.castShadow === undefined) o.castShadow = true;
    }
  });

  return {
    group: root,
    update,
    ringBell,
    jump,
    anticipateFeed,
    catchFish,
    setHeadlight,
    getMouthWorldPosition,
    getBellWorldPosition,
    getWheelWorldPosition,
    isJumping: () => jumpActive,
    getMouthOpen: () => mouthOpen,
  };
}
