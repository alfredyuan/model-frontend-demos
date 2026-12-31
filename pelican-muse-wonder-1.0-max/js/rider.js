import * as THREE from 'three';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
function std(color, opts = {}) { return new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0.03, ...opts }); }
function mesh(geo, mat, x = 0, y = 0, z = 0, parent = null) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
}
/* unit cylinder scaled/oriented between two points — used for frame, spokes, limbs */
const UP = V3(0, 1, 0);
function placeBetween(m, a, b, thick = null) {
  const dir = V3(b.x - a.x, b.y - a.y, b.z - a.z);
  const len = Math.max(dir.length(), 0.001);
  m.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  m.quaternion.setFromUnitVectors(UP, dir.normalize());
  if (thick !== null) m.scale.set(thick, len, thick); else m.scale.y = len;
  return m;
}
function tube(a, b, r, mat, parent, seg = 10) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, seg), mat);
  placeBetween(m, a, b, r);
  m.castShadow = true;
  if (parent) parent.add(m);
  return m;
}
/* elongated feather/segment (sphere stretched along direction) */
function placeFeather(m, a, b, thick, flat = 1.5) {
  const dir = V3(b.x - a.x, b.y - a.y, b.z - a.z);
  const len = Math.max(dir.length(), 0.001);
  m.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  m.quaternion.setFromUnitVectors(V3(1, 0, 0), dir.normalize());
  m.scale.set(len / 2, thick, thick * flat);
  return m;
}

export function makeFish(scale = 1, color = 0xcfe8f2) {
  const g = new THREE.Group();
  const mat = std(color, { metalness: 0.55, roughness: 0.3, emissive: 0x5a6d78, emissiveIntensity: 0.45 });
  const body = mesh(new THREE.SphereGeometry(0.09, 10, 8), mat, 0, 0, 0, g);
  body.scale.set(1.9, 0.75, 0.45);
  const tail = mesh(new THREE.ConeGeometry(0.07, 0.13, 6), mat, -0.2, 0, 0, g);
  tail.rotation.z = Math.PI / 2; tail.scale.z = 0.35;
  mesh(new THREE.SphereGeometry(0.018, 6, 5), std(0x14303e), 0.1, 0.025, 0.045, g);
  mesh(new THREE.SphereGeometry(0.018, 6, 5), std(0x14303e), 0.1, 0.025, -0.045, g);
  g.scale.setScalar(scale);
  return g;
}

/* ================= bike dimensions ================= */
export const WHEEL_R = 0.34;
const REAR = V3(-0.55, WHEEL_R, 0), FRONT = V3(0.55, WHEEL_R, 0);
const CRANK = V3(-0.03, 0.40, 0), CRANK_R = 0.165;
const SEAT = V3(-0.24, 0.86, 0);
const HEAD_TOP = V3(0.42, 0.88, 0), HEAD_BOT = V3(0.485, 0.66, 0);
const GRIP_Y = 0.97, GRIP_X = 0.47;

function buildWheel() {
  const w = new THREE.Group();
  const chrome = std(0xd9e2e8, { metalness: 0.9, roughness: 0.22 });
  const tire = mesh(new THREE.TorusGeometry(WHEEL_R, 0.04, 12, 36), std(0x23282c, { roughness: 0.95 }), 0, 0, 0, w);
  // light sidewall stripe
  const stripe = mesh(new THREE.TorusGeometry(WHEEL_R + 0.001, 0.006, 6, 36), std(0xf3e5c3), 0, 0, 0.041, w);
  stripe.castShadow = false;
  mesh(new THREE.TorusGeometry(0.295, 0.015, 8, 32), chrome, 0, 0, 0, w);
  mesh(new THREE.TorusGeometry(0.27, 0.008, 6, 28), chrome, 0, 0, 0, w);
  const hub = mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.1, 12), chrome, 0, 0, 0, w);
  hub.rotation.x = Math.PI / 2;
  // spokes: hub -> inside of rim only (radius 0.288 < rim 0.295), crossed pattern
  const spokeMat = std(0xe8eef2, { metalness: 0.9, roughness: 0.25 });
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const rimP = V3(Math.cos(a) * 0.288, Math.sin(a) * 0.288, 0);
    const cross = a + (i % 2 ? 0.62 : -0.62);
    const hubP = V3(Math.cos(cross) * 0.034, Math.sin(cross) * 0.034, i % 2 ? 0.028 : -0.028);
    tube(hubP, rimP, 0.0035, spokeMat, w, 5);
  }
  const refl = mesh(new THREE.BoxGeometry(0.07, 0.045, 0.02), std(0xff7b2e, { emissive: 0xff6a1a, emissiveIntensity: 0.5 }), 0.19, 0, 0.045, w);
  refl.castShadow = false;
  return w;
}

export function createRider(scene) {
  const group = new THREE.Group();
  scene.add(group);

  const frameMat = std(0x0f9aa7, { metalness: 0.55, roughness: 0.32 });
  const frame2Mat = std(0xff6b4a, { metalness: 0.4, roughness: 0.38 });
  const chrome = std(0xd9e2e8, { metalness: 0.9, roughness: 0.22 });
  const darkMetal = std(0x3a444c, { metalness: 0.7, roughness: 0.4 });
  const leather = std(0x9a5b33, { roughness: 0.9 });
  const brass = std(0xe8b64c, { metalness: 0.85, roughness: 0.28 });

  /* ===== wheels ===== */
  const wheelF = buildWheel(); wheelF.position.copy(FRONT);
  const wheelR = buildWheel(); wheelR.position.copy(REAR);
  group.add(wheelF, wheelR);

  /* fenders */
  function fender(cx, color) {
    const f = mesh(new THREE.TorusGeometry(0.40, 0.028, 8, 22, 1.85), std(color, { metalness: 0.4, roughness: 0.4 }), cx, WHEEL_R, 0, group);
    f.rotation.z = Math.PI / 2 - 0.925;
    f.scale.z = 1.6;
    return f;
  }
  fender(FRONT.x, 0xff6b4a); fender(REAR.x, 0x0f9aa7);

  /* ===== frame tubes ===== */
  tube(SEAT, HEAD_TOP, 0.028, frameMat, group);                    // top tube
  tube(CRANK, HEAD_BOT, 0.03, frameMat, group);                    // down tube
  tube(CRANK, SEAT, 0.028, frameMat, group);                       // seat tube
  tube(SEAT, REAR, 0.016, frame2Mat, group);                       // seat stay
  tube(CRANK, REAR, 0.016, frame2Mat, group);                      // chain stay
  tube(HEAD_TOP, HEAD_BOT, 0.032, frameMat, group);                // head tube
  tube(HEAD_BOT, FRONT, 0.02, chrome, group);                      // fork (centre)
  tube(V3(HEAD_BOT.x, HEAD_BOT.y, 0.045), V3(FRONT.x, FRONT.y, 0.045), 0.013, chrome, group);
  tube(V3(HEAD_BOT.x, HEAD_BOT.y, -0.045), V3(FRONT.x, FRONT.y, -0.045), 0.013, chrome, group);
  // mirrored stays for depth
  tube(V3(SEAT.x, SEAT.y, 0.04), V3(REAR.x, REAR.y, 0.04), 0.011, frame2Mat, group);
  tube(V3(SEAT.x, SEAT.y, -0.04), V3(REAR.x, REAR.y, -0.04), 0.011, frame2Mat, group);
  tube(CRANK, V3(SEAT.x, SEAT.y + 0.05, 0), 0.02, chrome, group); // seat post
  tube(HEAD_TOP, V3(GRIP_X, GRIP_Y - 0.02, 0), 0.022, chrome, group); // stem

  /* saddle */
  const saddle = mesh(new THREE.SphereGeometry(0.15, 12, 9), leather, SEAT.x - 0.02, SEAT.y + 0.09, 0, group);
  saddle.scale.set(1.45, 0.42, 0.95);
  mesh(new THREE.SphereGeometry(0.045, 8, 6), brass, SEAT.x - 0.2, SEAT.y + 0.06, 0.09, group);
  mesh(new THREE.SphereGeometry(0.045, 8, 6), brass, SEAT.x - 0.2, SEAT.y + 0.06, -0.09, group);

  /* handlebar + grips + bell */
  const barMat = chrome;
  {
    const bar = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.56, 10), barMat, GRIP_X, GRIP_Y, 0, group);
    bar.rotation.x = Math.PI / 2;
    [0.24, -0.24].forEach(z => {
      const grip = mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.13, 10), leather, GRIP_X + 0.015, GRIP_Y, z, group);
      grip.rotation.x = Math.PI / 2;
      const cap = mesh(new THREE.SphereGeometry(0.034, 8, 6), brass, GRIP_X + 0.015, GRIP_Y, z + (z > 0 ? 0.07 : -0.07), group);
    });
  }
  const bellGroup = new THREE.Group();
  bellGroup.position.set(GRIP_X - 0.03, GRIP_Y + 0.045, 0.14);
  group.add(bellGroup);
  mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.02, 10), darkMetal, 0, -0.012, 0, bellGroup);
  const bellDome = mesh(new THREE.SphereGeometry(0.042, 12, 8), brass, 0, 0.008, 0, bellGroup);
  bellDome.scale.y = 0.62;

  /* headlamp */
  const lampGroup = new THREE.Group();
  lampGroup.position.set(0.60, 0.80, 0);
  group.add(lampGroup);
  const lampBody = mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.11, 12), brass, 0, 0, 0, lampGroup);
  lampBody.rotation.z = Math.PI / 2;
  const lensMat = new THREE.MeshStandardMaterial({ color: 0xfff2c0, emissive: 0xffc37a, emissiveIntensity: 0.25, roughness: 0.3 });
  const lens = mesh(new THREE.CircleGeometry(0.05, 14), lensMat, 0.06, 0, 0, lampGroup);
  lens.rotation.y = Math.PI / 2; lens.castShadow = false;
  tube(V3(0.52, 0.72, 0), V3(0.57, 0.79, 0), 0.014, darkMetal, group);
  const headlight = new THREE.SpotLight(0xffc37a, 0, 14, 0.55, 0.65, 1.2);
  headlight.position.set(0.62, 0.80, 0);
  const hlTarget = new THREE.Object3D(); hlTarget.position.set(5.5, 0.05, 0);
  group.add(hlTarget); headlight.target = hlTarget;
  group.add(headlight);

  /* drivetrain */
  const chainring = mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.018, 20), darkMetal, CRANK.x, CRANK.y, 0.055, group);
  chainring.rotation.x = Math.PI / 2;
  const cog = mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.016, 14), darkMetal, REAR.x, REAR.y, 0.055, group);
  cog.rotation.x = Math.PI / 2;
  tube(V3(CRANK.x, CRANK.y + 0.095, 0.055), V3(REAR.x, REAR.y + 0.045, 0.055), 0.011, std(0x22282c), group, 6);
  tube(V3(CRANK.x, CRANK.y - 0.095, 0.055), V3(REAR.x, REAR.y - 0.045, 0.055), 0.011, std(0x22282c), group, 6);
  const crankArmL = tube(CRANK, CRANK, 0.016, darkMetal, group);
  const crankArmR = tube(CRANK, CRANK, 0.016, darkMetal, group);
  const pedalGeo = new THREE.BoxGeometry(0.17, 0.03, 0.11);
  const pedalL = mesh(pedalGeo, darkMetal, 0, 0, 0, group);
  const pedalR = mesh(pedalGeo, darkMetal, 0, 0, 0, group);
  mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), darkMetal, CRANK.x, CRANK.y, 0, group);

  /* basket + fish */
  tube(V3(0.55, 0.62, 0.09), V3(0.70, 0.66, 0.13), 0.012, darkMetal, group);
  tube(V3(0.55, 0.62, -0.09), V3(0.70, 0.66, -0.13), 0.012, darkMetal, group);
  const basket = new THREE.Group(); basket.position.set(0.74, 0.74, 0); group.add(basket);
  {
    const weave = std(0xc68a4a, { side: THREE.DoubleSide, roughness: 1 });
    mesh(new THREE.CylinderGeometry(0.235, 0.165, 0.24, 14, 1, true), weave, 0, 0, 0, basket);
    mesh(new THREE.CylinderGeometry(0.165, 0.165, 0.02, 14), weave, 0, -0.12, 0, basket);
    [0.10, 0.0, -0.10].forEach(y => {
      const ring = mesh(new THREE.TorusGeometry(0.225 - (0.10 - y) * 0.29, 0.012, 6, 18), std(0xa96f38), 0, y, 0, basket);
      ring.rotation.x = Math.PI / 2;
    });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      mesh(new THREE.BoxGeometry(0.025, 0.24, 0.012), std(0xa96f38), Math.cos(a) * 0.20, 0, Math.sin(a) * 0.20, basket).rotation.y = -a;
    }
    const rim = mesh(new THREE.TorusGeometry(0.235, 0.018, 7, 18), std(0xa96f38), 0, 0.12, 0, basket);
    rim.rotation.x = Math.PI / 2;
  }
  const basketFish = [];
  [[-0.07, 0.13, 0.05, 0.5], [0.08, 0.14, -0.04, 2.4], [0.0, 0.16, 0.1, 4.2]].forEach(([x, y, z, ph]) => {
    const f = makeFish(0.85);
    f.position.set(x, y, z); f.rotation.y = ph; f.rotation.z = 0.25;
    f.userData.phase = ph;
    basket.add(f); basketFish.push(f);
  });

  /* rear rack + flag + satchel */
  mesh(new THREE.BoxGeometry(0.42, 0.025, 0.24), chrome, -0.56, 0.66, 0, group);
  tube(V3(-0.42, 0.66, 0.09), V3(REAR.x, REAR.y + 0.05, 0.05), 0.011, chrome, group);
  tube(V3(-0.70, 0.66, 0.09), V3(REAR.x, REAR.y + 0.05, 0.05), 0.011, chrome, group);
  const satchel = mesh(new THREE.BoxGeometry(0.26, 0.19, 0.13), leather, -0.56, 0.78, 0, group);
  satchel.geometry = new THREE.BoxGeometry(0.26, 0.19, 0.13, 2, 2, 2);
  mesh(new THREE.BoxGeometry(0.27, 0.05, 0.14), std(0x7a4525), -0.56, 0.885, 0, group);
  mesh(new THREE.BoxGeometry(0.05, 0.1, 0.02), brass, -0.56, 0.82, 0.075, group);
  tube(V3(-0.76, 0.66, 0), V3(-0.84, 1.28, 0), 0.011, chrome, group);
  const flagGeo = new THREE.PlaneGeometry(0.34, 0.2, 6, 2);
  flagGeo.translate(-0.17, 0, 0);
  const flagBase = flagGeo.attributes.position.array.slice();
  const flag = new THREE.Mesh(flagGeo, std(0xff4757, { side: THREE.DoubleSide }));
  flag.position.set(-0.84, 1.19, 0); flag.castShadow = true;
  group.add(flag);
  const flagStripe = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.07, 6, 1), std(0xffc93c, { side: THREE.DoubleSide }));
  flagStripe.geometry.translate(-0.17, 0, 0);
  const flagStripeBase = flagStripe.geometry.attributes.position.array.slice();
  flagStripe.position.set(-0.84, 1.19, 0.002);
  group.add(flagStripe);

  /* ================= pelican ================= */
  const white = std(0xffffff, { roughness: 0.95 });
  const cream = std(0xfff6e8, { roughness: 0.95 });
  const orange = std(0xff9f1c, { roughness: 0.65 });
  const pouchMat = std(0xffb340, { roughness: 0.7 });

  const bodyG = new THREE.Group(); group.add(bodyG);
  const body = mesh(new THREE.SphereGeometry(0.34, 18, 14), white, -0.14, 1.10, 0, bodyG);
  body.scale.set(1.25, 0.92, 0.86);
  const belly = mesh(new THREE.SphereGeometry(0.27, 14, 12), cream, -0.02, 1.02, 0, bodyG);
  belly.scale.set(1.15, 0.8, 0.78);
  // layered tail feathers
  for (let i = 0; i < 4; i++) {
    const t = mesh(new THREE.ConeGeometry(0.075, 0.42, 6), i % 2 ? cream : white, -0.52 - Math.abs(i - 1.5) * 0.02, 1.22 + (i % 2) * 0.05, (i - 1.5) * 0.09, bodyG);
    t.rotation.z = 2.25; t.scale.z = 0.4;
  }

  /* neck: spheres along an S bezier, rebuilt each frame */
  const neckMeshes = [];
  for (let i = 0; i < 6; i++) {
    const s = mesh(new THREE.SphereGeometry(0.105 - i * 0.006, 10, 8), white, 0, 0, 0, bodyG);
    neckMeshes.push(s);
  }
  const scarfBand = mesh(new THREE.TorusGeometry(0.115, 0.038, 8, 16), std(0xe63946), 0, 0, 0, bodyG);
  const scarfTail = new THREE.Group(); bodyG.add(scarfTail);
  const scarfSegs = [];
  for (let i = 0; i < 3; i++) {
    const seg = mesh(new THREE.BoxGeometry(0.13, 0.07, 0.015), std(0xe63946), -0.07 - i * 0.115, 0, 0, scarfTail);
    scarfSegs.push(seg);
  }
  mesh(new THREE.BoxGeometry(0.12, 0.07, 0.016), std(0xffc93c), -0.44, 0, 0, scarfTail);

  /* head */
  const headG = new THREE.Group(); bodyG.add(headG);
  const skull = mesh(new THREE.SphereGeometry(0.185, 16, 13), white, 0, 0, 0, headG);
  skull.scale.set(1.12, 0.95, 0.88);
  mesh(new THREE.SphereGeometry(0.11, 10, 8), cream, 0.09, -0.09, 0, headG).scale.set(1.2, 0.8, 0.9);
  // crest feather tuft
  for (let i = 0; i < 3; i++) {
    const tuft = mesh(new THREE.ConeGeometry(0.03, 0.16, 5), cream, -0.1 - i * 0.03, 0.18, (i - 1) * 0.035, headG);
    tuft.rotation.z = 0.7 + i * 0.2;
  }
  // big symmetric eyes with eyelids + highlights
  [1, -1].forEach(side => {
    const eyeW = mesh(new THREE.SphereGeometry(0.058, 10, 8), cream, 0.085, 0.045, side * 0.145, headG);
    eyeW.scale.set(0.7, 1, 1);
    const pupil = mesh(new THREE.SphereGeometry(0.037, 10, 8), std(0x14202a, { roughness: 0.25 }), 0.115, 0.05, side * 0.165, headG);
    pupil.castShadow = false;
    const hl = mesh(new THREE.SphereGeometry(0.013, 6, 5), std(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.8 }), 0.128, 0.072, side * 0.185, headG);
    hl.castShadow = false;
    const lid = mesh(new THREE.SphereGeometry(0.062, 10, 6), white, 0.08, 0.085, side * 0.148, headG);
    lid.scale.set(0.65, 0.45, 1);
  });
  // upper beak: tapered, flattened, gently down-curved via two segments
  const beakMat = std(0xffa62b, { roughness: 0.55 });
  const upperBeak = new THREE.Group(); upperBeak.position.set(0.15, 0.01, 0); headG.add(upperBeak);
  const ub1 = mesh(new THREE.CylinderGeometry(0.022, 0.058, 0.42, 10), beakMat, 0.21, 0, 0, upperBeak);
  ub1.rotation.z = Math.PI / 2; ub1.scale.z = 0.52;
  const ub2 = mesh(new THREE.CylinderGeometry(0.008, 0.023, 0.28, 10), beakMat, 0.53, -0.03, 0, upperBeak);
  ub2.rotation.z = Math.PI / 2 + 0.13; ub2.scale.z = 0.5;
  const hook = mesh(new THREE.ConeGeometry(0.017, 0.06, 6), std(0xf28c13), 0.66, -0.075, 0, upperBeak);
  hook.rotation.z = Math.PI;
  // lower beak + pouch (pivot opens)
  const lowerBeak = new THREE.Group(); lowerBeak.position.set(0.13, -0.055, 0); headG.add(lowerBeak);
  const lb = mesh(new THREE.CylinderGeometry(0.01, 0.042, 0.56, 8), std(0xf28c13), 0.28, -0.01, 0, lowerBeak);
  lb.rotation.z = Math.PI / 2; lb.scale.z = 0.45;
  const pouch = mesh(new THREE.SphereGeometry(0.12, 12, 10), pouchMat, 0.26, -0.075, 0, lowerBeak);
  pouch.scale.set(1.5, 0.72, 0.72);

  /* sailor hat */
  const hatG = new THREE.Group(); hatG.position.set(-0.03, 0.165, 0); hatG.rotation.z = -0.14; headG.add(hatG);
  mesh(new THREE.CylinderGeometry(0.21, 0.22, 0.035, 16), std(0xffffff), 0, 0, 0, hatG);
  mesh(new THREE.CylinderGeometry(0.125, 0.145, 0.11, 14), std(0xffffff), 0, 0.07, 0, hatG);
  const hatBand = mesh(new THREE.TorusGeometry(0.145, 0.02, 6, 16), std(0x2a6fb0), 0, 0.028, 0, hatG);
  hatBand.rotation.x = Math.PI / 2;

  /* wings (2-segment feather limbs to grips / flap) */
  function makeWing(side) {
    const g = { side };
    g.upper = mesh(new THREE.SphereGeometry(1, 12, 9), white, 0, 0, 0, bodyG);
    g.fore = mesh(new THREE.SphereGeometry(1, 12, 9), cream, 0, 0, 0, bodyG);
    g.elbow = mesh(new THREE.SphereGeometry(0.085, 9, 7), white, 0, 0, 0, bodyG);
    g.tips = [];
    for (let i = 0; i < 3; i++) {
      const tip = mesh(new THREE.SphereGeometry(1, 10, 7), i % 2 ? cream : white, 0, 0, 0, bodyG);
      g.tips.push(tip);
    }
    return g;
  }
  const wingL = makeWing(1), wingR = makeWing(-1);

  /* legs: thigh + shin + webbed foot (IK each frame) */
  function makeLeg(side) {
    const g = { side };
    g.thigh = mesh(new THREE.SphereGeometry(1, 12, 9), white, 0, 0, 0, bodyG);
    g.shin = mesh(new THREE.CylinderGeometry(1, 1, 1, 9), orange, 0, 0, 0, bodyG);
    g.knee = mesh(new THREE.SphereGeometry(0.07, 9, 7), cream, 0, 0, 0, bodyG);
    g.foot = new THREE.Group(); bodyG.add(g.foot);
    const footMain = mesh(new THREE.SphereGeometry(0.095, 10, 8), orange, 0.05, 0, 0, g.foot);
    footMain.scale.set(1.7, 0.38, 1.15);
    [-0.055, 0, 0.055].forEach((dz, i) => {
      const toe = mesh(new THREE.ConeGeometry(0.032, 0.13, 5), orange, 0.19, 0, dz * 1.4, g.foot);
      toe.rotation.z = -Math.PI / 2; toe.scale.y = 1; toe.scale.z = 0.6;
    });
    return g;
  }
  const legL = makeLeg(1), legR = makeLeg(-1);
  const L1 = 0.43, L2 = 0.47;

  /* two-bone IK: returns knee position, knees bend forward (+X) & slightly out */
  const _dir = new THREE.Vector3(), _bend = new THREE.Vector3(), _perp = new THREE.Vector3();
  function solveKnee(hip, foot, side, out) {
    _dir.subVectors(foot, hip);
    let d = _dir.length();
    d = Math.min(d, (L1 + L2) * 0.995);
    _dir.normalize();
    const cosA = THREE.MathUtils.clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
    const h = L1 * Math.sqrt(Math.max(0, 1 - cosA * cosA));
    _bend.set(1, 0.12, side * 0.35);
    _perp.copy(_bend).addScaledVector(_dir, -_bend.dot(_dir)).normalize();
    out.copy(hip).addScaledVector(_dir, L1 * cosA).addScaledVector(_perp, h);
    return out;
  }

  const _hip = new THREE.Vector3(), _foot = new THREE.Vector3(), _knee = new THREE.Vector3();
  const _sh = new THREE.Vector3(), _tip = new THREE.Vector3(), _el = new THREE.Vector3();
  const beakWorld = new THREE.Vector3();
  let beakOpenCur = 0;

  function updateLeg(leg, crankAngle, sideSign) {
    // pedal: opposite phase for the two sides
    const a = crankAngle + (sideSign > 0 ? 0 : Math.PI);
    _foot.set(CRANK.x + Math.cos(a) * CRANK_R, CRANK.y + Math.sin(a) * CRANK_R, sideSign * 0.15);
    _hip.set(-0.20, 1.04, sideSign * 0.15);
    solveKnee(_hip, _foot, sideSign, _knee);
    placeFeather(leg.thigh, _hip, _knee, 0.105, 1.05);
    leg.knee.position.copy(_knee);
    // shin from knee to ankle (just above pedal)
    const ankle = V3(_foot.x - 0.02, _foot.y + 0.055, _foot.z);
    placeBetween(leg.shin, _knee, ankle, 0.042);
    leg.foot.position.set(_foot.x + 0.01, _foot.y + 0.035, _foot.z);
    leg.foot.rotation.set(0, 0, 0);
    return _foot.clone();
  }

  function updateWing(wing, elapsed, flap, flapPhase) {
    const side = wing.side;
    _sh.set(0.03, 1.20, side * 0.27);
    // grip target
    _tip.set(GRIP_X + 0.01, GRIP_Y, side * 0.24);
    if (flap > 0.001) {
      const flapTip = V3(
        0.05 + Math.sin(flapPhase) * 0.08,
        1.30 + Math.sin(flapPhase * 1.0) * 0.38 * flap,
        side * (0.62 + 0.25 * Math.cos(flapPhase))
      );
      // flap driven by sin passed in flapPhase; blend grip->flap
      _tip.lerp(flapTip, flap);
    }
    _el.lerpVectors(_sh, _tip, 0.5);
    _el.y += 0.17 * (1 - flap * 0.6); _el.x -= 0.07; _el.z += side * 0.06;
    placeFeather(wing.upper, _sh, _el, 0.095, 1.35);
    placeFeather(wing.fore, _el, _tip, 0.07, 1.5);
    wing.elbow.position.copy(_el);
    wing.tips.forEach((tip, i) => {
      const spread = (i - 1) * 0.07;
      const end = V3(_tip.x + 0.14, _tip.y - 0.02 + Math.abs(spread) * -0.3, _tip.z + spread + (flap > 0.1 ? side * 0.05 : 0));
      placeFeather(tip, _tip, end, 0.032, 0.5);
    });
    return _tip;
  }

  /* main update */
  function update(state) {
    const { elapsed, crankAngle, wheelAngle, speedNorm, flap, flapPhase, beak, lookYaw, bellAmt, lamp } = state;
    wheelF.rotation.z = -wheelAngle;
    wheelR.rotation.z = -wheelAngle;
    chainring.rotation.z = -crankAngle; // visually via texture-less disc: rotate a marker? keep arms synced below
    cog.rotation.z = -wheelAngle;

    // pedals + crank arms (feet follow exactly)
    const pedalPosL = updateLeg(legL, crankAngle, 1);
    const pedalPosR = updateLeg(legR, crankAngle, -1);
    placeBetween(crankArmL, V3(CRANK.x, CRANK.y, 0.07), V3(pedalPosL.x, pedalPosL.y, 0.07), 0.016);
    placeBetween(crankArmR, V3(CRANK.x, CRANK.y, -0.07), V3(pedalPosR.x, pedalPosR.y, -0.07), 0.016);
    pedalL.position.set(pedalPosL.x, pedalPosL.y - 0.015, pedalPosL.z);
    pedalR.position.set(pedalPosR.x, pedalPosR.y - 0.015, pedalPosR.z);

    // body bob & sway with pedalling
    const bob = Math.sin(crankAngle * 2) * 0.014 * Math.min(1, speedNorm + 0.3);
    bodyG.position.y = bob;
    bodyG.rotation.z = Math.sin(crankAngle) * 0.018;
    body.position.y = 1.10 + bob * 0.4;

    // wings
    updateWing(wingL, elapsed, flap, flapPhase);
    updateWing(wingR, elapsed, flap, flapPhase + 0.15);

    // neck S-curve + head
    const headPos = V3(
      0.40 + Math.sin(crankAngle * 2) * 0.012,
      1.56 + Math.sin(elapsed * 2.1) * 0.012 + bob,
      Math.sin(elapsed * 0.7) * 0.008
    );
    const p0 = V3(0.10, 1.24 + bob, 0), p1 = V3(0.30, 1.28 + bob, 0), p2 = V3(0.22, 1.50 + bob, 0), p3 = V3(headPos.x - 0.05, headPos.y - 0.04, headPos.z);
    for (let i = 0; i < neckMeshes.length; i++) {
      const t = i / (neckMeshes.length - 1);
      const a = p0.clone().lerp(p1, t), b = p1.clone().lerp(p2, t), c = p2.clone().lerp(p3, t);
      const ab = a.lerp(b, t), bc = b.lerp(c, t);
      const pt = ab.lerp(bc, t);
      neckMeshes[i].position.copy(pt);
      neckMeshes[i].scale.set(1, 1.25, 1);
    }
    scarfBand.position.set(p0.x + 0.06, p0.y + 0.06, 0);
    scarfBand.rotation.set(0.35, 0.3, 0.9);
    scarfTail.position.set(0.02, 1.32 + bob, 0);
    const scarfWave = Math.sin(elapsed * (6 + speedNorm * 7)) * (0.14 + speedNorm * 0.16);
    scarfTail.rotation.y = scarfWave * 0.7;
    scarfTail.rotation.z = -0.55 - speedNorm * 0.2 + Math.sin(elapsed * 5) * 0.08;
    scarfSegs.forEach((s, i) => { s.rotation.y = Math.sin(elapsed * (7 + speedNorm * 6) - i * 0.9) * (0.25 + speedNorm * 0.2); s.position.y = Math.sin(elapsed * 6 - i) * 0.015; });

    headG.position.copy(headPos);
    headG.rotation.y = lookYaw;
    headG.rotation.z = Math.sin(elapsed * 1.8) * 0.03 + lookYaw * -0.15;

    // beak open/close (smooth)
    beakOpenCur += (beak - beakOpenCur) * 0.22;
    lowerBeak.rotation.z = -0.62 * beakOpenCur;
    pouch.scale.set(1.5 + beakOpenCur * 0.4, 0.72 + beakOpenCur * 0.5, 0.72 + beakOpenCur * 0.3);
    pouch.position.y = -0.075 - beakOpenCur * 0.05;

    // bell wobble
    bellGroup.rotation.z = Math.sin(elapsed * 42) * 0.45 * bellAmt;
    bellGroup.rotation.x = Math.cos(elapsed * 37) * 0.3 * bellAmt;

    // basket fish bobbing
    basketFish.forEach((f, i) => {
      f.position.y = 0.13 + (i === 1 ? 0.03 : 0) + Math.sin(elapsed * 5 + f.userData.phase) * 0.012 * (0.5 + speedNorm);
      f.rotation.z = 0.25 + Math.sin(elapsed * 4 + i) * 0.08;
    });
    basket.position.y = 0.74 + Math.sin(crankAngle * 2 + 1) * 0.006;
    basket.rotation.z = Math.sin(elapsed * 3.2) * 0.02;

    // flag wave
    [flag, flagStripe].forEach((fl, fi) => {
      const pos = fl.geometry.attributes.position;
      const base = fi === 0 ? flagBase : flagStripeBase;
      for (let i = 0; i < pos.count; i++) {
        const bx = base[i * 3];
        pos.setZ(i, Math.sin(elapsed * (8 + speedNorm * 8) + bx * 9) * 0.06 * (-bx / 0.34 + 0.2));
        pos.setY(i, base[i * 3 + 1] + Math.sin(elapsed * 6 + bx * 7) * 0.015);
      }
      pos.needsUpdate = true;
    });

    // headlamp
    lensMat.emissiveIntensity = 0.25 + lamp * 3.2;
    headlight.intensity = lamp * 55;

    beakWorld.copy(headPos).add(V3(0.68, -0.03, 0)).add(group.position);
  }

  return { group, update, beakWorld, headlight, lensMat, bellGroup };
}
