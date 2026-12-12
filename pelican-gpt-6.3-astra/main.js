import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const canvas = document.querySelector('#scene');
const loading = document.querySelector('#loading');
const rideToggle = document.querySelector('#ride-toggle');

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x193b4b, 8, 22);

const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
camera.position.set(4.8, 3.05, 7.4);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.16;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = .065;
controls.enablePan = false;
controls.minDistance = 4.9;
controls.maxDistance = 10;
controls.minPolarAngle = Math.PI * .25;
controls.maxPolarAngle = Math.PI * .56;
controls.target.set(0, .68, 0);

const palette = {
  ink: new THREE.MeshStandardMaterial({ color: 0xf3efe2, roughness: .65, metalness: .02 }),
  feather: new THREE.MeshStandardMaterial({ color: 0xe4e3d7, roughness: .73 }),
  shadowFeather: new THREE.MeshStandardMaterial({ color: 0x718c8b, roughness: .8 }),
  charcoal: new THREE.MeshStandardMaterial({ color: 0x152633, roughness: .45, metalness: .3 }),
  black: new THREE.MeshStandardMaterial({ color: 0x07121c, roughness: .3, metalness: .25 }),
  bill: new THREE.MeshStandardMaterial({ color: 0xf3a353, roughness: .48, metalness: .05 }),
  pouch: new THREE.MeshStandardMaterial({ color: 0xe68162, roughness: .6 }),
  blush: new THREE.MeshStandardMaterial({ color: 0xe89670, roughness: .65 }),
  bike: new THREE.MeshStandardMaterial({ color: 0x167b7a, roughness: .29, metalness: .66 }),
  bikeLight: new THREE.MeshStandardMaterial({ color: 0x59d3bf, roughness: .24, metalness: .54 }),
  rim: new THREE.MeshStandardMaterial({ color: 0xd6d8cf, roughness: .28, metalness: .83 }),
  tire: new THREE.MeshStandardMaterial({ color: 0x10242d, roughness: .77, metalness: .05 }),
  pedal: new THREE.MeshStandardMaterial({ color: 0xed9a4c, roughness: .38, metalness: .25 }),
  coral: new THREE.MeshStandardMaterial({ color: 0xf07d5b, roughness: .47 }),
  ground: new THREE.MeshStandardMaterial({ color: 0x295e63, roughness: .88, metalness: 0 }),
  road: new THREE.MeshStandardMaterial({ color: 0x183c4c, roughness: .93 }),
  dune: new THREE.MeshStandardMaterial({ color: 0x345d66, roughness: 1 }),
  mountain: new THREE.MeshStandardMaterial({ color: 0x244958, roughness: 1 }),
};

const hemi = new THREE.HemisphereLight(0xffe1bc, 0x0d2536, 2.05);
scene.add(hemi);
const key = new THREE.DirectionalLight(0xffc78e, 4.25);
key.position.set(-4.5, 8, 5.5);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.left = -5;
key.shadow.camera.right = 5;
key.shadow.camera.top = 6;
key.shadow.camera.bottom = -3;
key.shadow.bias = -.0003;
scene.add(key);
const rimLight = new THREE.DirectionalLight(0x55d7cf, 2.1);
rimLight.position.set(5, 3, -4);
scene.add(rimLight);

const root = new THREE.Group();
root.position.y = .01;
scene.add(root);

function mesh(geometry, material, name = '') {
  const object = new THREE.Mesh(geometry, material);
  object.name = name;
  object.castShadow = true;
  object.receiveShadow = true;
  return object;
}
function ellipsoid(material, position, scale, segments = 24) {
  const object = mesh(new THREE.SphereGeometry(1, segments, Math.max(12, Math.floor(segments * .7))), material);
  object.position.set(...position);
  object.scale.set(...scale);
  return object;
}
function tube(a, b, radius, material, radialSegments = 12) {
  const start = new THREE.Vector3(...a);
  const end = new THREE.Vector3(...b);
  const direction = end.clone().sub(start);
  const object = mesh(new THREE.CylinderGeometry(radius, radius * .96, direction.length(), radialSegments), material);
  object.position.copy(start).add(end).multiplyScalar(.5);
  object.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  return object;
}
function tubeCurve(points, radius, material, segments = 20) {
  const curve = new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)));
  return mesh(new THREE.TubeGeometry(curve, segments, radius, 12, false), material);
}
function addBox(parent, size, position, material, rotation = [0, 0, 0]) {
  const object = mesh(new THREE.BoxGeometry(...size), material);
  object.position.set(...position);
  object.rotation.set(...rotation);
  parent.add(object);
  return object;
}
function addFeather(parent, position, scale, rotation, material = palette.ink) {
  const object = mesh(new THREE.ConeGeometry(.22, 1, 5), material);
  object.position.set(...position);
  object.scale.set(...scale);
  object.rotation.set(...rotation);
  parent.add(object);
  return object;
}

// Sun, distant layered islands, and a low-poly boardwalk give the object a grounded setting.
const sun = mesh(new THREE.CircleGeometry(1.17, 48), new THREE.MeshBasicMaterial({ color: 0xf4b278, transparent: true, opacity: .82 }));
sun.position.set(3.8, 4.5, -7.1);
sun.lookAt(camera.position);
scene.add(sun);
const sunHalo = mesh(new THREE.RingGeometry(1.27, 1.43, 48), new THREE.MeshBasicMaterial({ color: 0xf3c48f, transparent: true, opacity: .25, side: THREE.DoubleSide }));
sunHalo.position.copy(sun.position);
sunHalo.lookAt(camera.position);
scene.add(sunHalo);

function mountain(x, y, z, sx, sy, sz, color) {
  const object = mesh(new THREE.ConeGeometry(1, 1, 5), color);
  object.position.set(x, y, z);
  object.scale.set(sx, sy, sz);
  object.rotation.y = .25;
  scene.add(object);
}
mountain(-4.4, .6, -5.3, 3.2, 2.3, 1, palette.mountain);
mountain(-1.5, .3, -5.8, 2.5, 1.35, .8, palette.dune);
mountain(2.5, .65, -5.3, 3.4, 2.15, 1.1, palette.mountain);
mountain(6.0, .05, -5.9, 2.5, 1.3, .8, palette.dune);

const ground = mesh(new THREE.PlaneGeometry(30, 24), palette.ground);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -1.37;
ground.position.z = -1.1;
ground.receiveShadow = true;
scene.add(ground);
const boardwalk = mesh(new THREE.PlaneGeometry(30, 2.4), palette.road);
boardwalk.rotation.x = -Math.PI / 2;
boardwalk.position.set(0, -1.345, .25);
boardwalk.receiveShadow = true;
scene.add(boardwalk);
for (let i = -8; i <= 8; i += 1) {
  const dash = mesh(new THREE.PlaneGeometry(.08, 1.2), new THREE.MeshBasicMaterial({ color: 0x4a8580, transparent: true, opacity: .42 }));
  dash.rotation.x = -Math.PI / 2;
  dash.position.set(i * 1.9, -1.33, .25);
  scene.add(dash);
}
const shadowDisc = mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshBasicMaterial({ color: 0x091b25, transparent: true, opacity: .28, depthWrite: false }));
shadowDisc.rotation.x = -Math.PI / 2;
shadowDisc.position.set(0, -1.352, .1);
shadowDisc.scale.set(3.3, .72, 1);
scene.add(shadowDisc);

// Bicycle assembly, with the wheel plane kept facing the viewer for readable spokes.
const bicycle = new THREE.Group();
root.add(bicycle);
const wheelGroups = [];
const wheelRadius = .85;
function createWheel(x, z = .04) {
  const wheel = new THREE.Group();
  wheel.position.set(x, -.48, z);
  const tire = mesh(new THREE.TorusGeometry(wheelRadius, .095, 14, 56), palette.tire, 'rubber tire');
  const rim = mesh(new THREE.TorusGeometry(wheelRadius - .105, .027, 8, 56), palette.rim, 'metal rim');
  const rimInner = mesh(new THREE.TorusGeometry(wheelRadius - .195, .012, 6, 56), palette.bikeLight, 'accent rim');
  wheel.add(tire, rim, rimInner);
  const hub = mesh(new THREE.CylinderGeometry(.065, .065, .22, 12), palette.rim, 'hub');
  hub.rotation.x = Math.PI / 2;
  wheel.add(hub);
  for (let i = 0; i < 16; i += 1) {
    const angle = (i / 16) * Math.PI * 2;
    const spoke = tube([0, 0, 0], [Math.cos(angle) * (wheelRadius - .17), Math.sin(angle) * (wheelRadius - .17), 0], .012, palette.rim, 6);
    spoke.castShadow = false;
    wheel.add(spoke);
  }
  wheelGroups.push(wheel);
  bicycle.add(wheel);
  return wheel;
}
createWheel(-1.72);
createWheel(1.72, .01);

const rearHub = [-1.72, -.48, .02];
const frontHub = [1.72, -.48, .02];
const crank = [-.16, -.47, .15];
const seatTop = [-.66, .53, .04];
const headTop = [.78, .45, .03];
const headBottom = [.92, -.27, .03];
const frameTubes = [
  [rearHub, crank], [crank, seatTop], [seatTop, rearHub], [crank, headBottom],
  [seatTop, headTop], [headTop, headBottom], [headBottom, frontHub], [crank, frontHub],
];
frameTubes.forEach(([a, b], i) => bicycle.add(tube(a, b, i === 5 ? .065 : .057, i === 5 ? palette.bikeLight : palette.bike, 12)));
// Rear stays and a compact seatpost keep the triangular frame visually legible.
bicycle.add(tube([-1.72, -.48, -.12], [-.66, .53, -.12], .026, palette.bikeLight, 8));
bicycle.add(tube([-.66, .53, .04], [-.66, .88, .04], .045, palette.charcoal, 10));
const saddle = ellipsoid(palette.black, [-.66, .9, .04], [.33, .075, .13], 16);
bicycle.add(saddle);
// Handlebar stem and a soft rectangular grip.
bicycle.add(tube([.78, .45, .03], [.93, .82, .03], .045, palette.bike, 10));
bicycle.add(tube([.93, .82, .03], [1.15, .82, .03], .035, palette.charcoal, 10));
bicycle.add(tube([1.15, .82, .03], [1.25, .68, .03], .03, palette.charcoal, 10));
bicycle.add(tube([1.25, .68, .03], [1.18, .57, .03], .03, palette.charcoal, 10));
// Chain ring, crank arms and pedals.
const crankRing = mesh(new THREE.TorusGeometry(.23, .028, 8, 28), palette.rim, 'chain ring');
crankRing.position.set(...crank);
crankRing.rotation.x = 0;
bicycle.add(crankRing);
const crankArmA = tube([crank[0], crank[1], crank[2] + .04], [.10, -.16, .19], .025, palette.rim, 8);
const crankArmB = tube([crank[0], crank[1], crank[2] - .04], [-.39, -.76, -.01], .025, palette.rim, 8);
bicycle.add(crankArmA, crankArmB);
const pedalA = addBox(bicycle, [.22, .045, .09], [.19, -.16, .19], palette.pedal, [0, 0, -.35]);
const pedalB = addBox(bicycle, [.22, .045, .09], [-.39, -.76, -.01], palette.pedal, [0, 0, .45]);
const crankPivot = mesh(new THREE.CylinderGeometry(.07, .07, .27, 12), palette.rim);
crankPivot.position.set(...crank); crankPivot.rotation.x = Math.PI / 2; bicycle.add(crankPivot);
// Small headlamp and a rear reflector create focal highlights.
const lamp = mesh(new THREE.SphereGeometry(.09, 16, 10), new THREE.MeshStandardMaterial({ color: 0xfff4c7, emissive: 0xffad53, emissiveIntensity: 2.8, roughness: .18 }), 'headlamp');
lamp.position.set(1.03, .58, .1); bicycle.add(lamp);
const reflector = mesh(new THREE.BoxGeometry(.1, .13, .06), new THREE.MeshStandardMaterial({ color: 0xf07f61, emissive: 0x8d2c23, emissiveIntensity: 1.6 }), 'rear reflector');
reflector.position.set(-1.82, .1, .04); bicycle.add(reflector);

// Pelican rider.
const pelican = new THREE.Group();
pelican.position.set(-.05, 0, .1);
root.add(pelican);
// Tail feathers peek beyond the back of the body.
addFeather(pelican, [-.72, .53, -.04], [.42, .85, .18], [0, 0, -.72], palette.feather);
addFeather(pelican, [-.84, .67, .12], [.34, .75, .16], [0, .05, -.92], palette.shadowFeather);
const body = ellipsoid(palette.ink, [-.15, .83, .02], [.72, 1.02, .53], 28); pelican.add(body);
const belly = ellipsoid(new THREE.MeshStandardMaterial({ color: 0xf7d9ad, roughness: .73 }), [.13, .54, .47], [.42, .65, .12], 22); belly.rotation.z = -.13; pelican.add(belly);
// Neck follows a broad, slightly forward S curve.
pelican.add(tubeCurve([[-.13, 1.28, .02], [-.23, 1.55, .03], [-.13, 1.86, .04], [.02, 2.13, .04]], .29, palette.ink, 24));
pelican.add(tubeCurve([[-.03, 1.33, .28], [-.10, 1.62, .28], [-.01, 1.86, .27], [.12, 2.13, .25]], .13, palette.shadowFeather, 20));
const head = ellipsoid(palette.ink, [.04, 2.26, .05], [.52, .47, .47], 26); pelican.add(head);
const cheek = ellipsoid(new THREE.MeshStandardMaterial({ color: 0xd3d8ce, roughness: .76 }), [.04, 2.16, .36], [.32, .27, .14], 18); pelican.add(cheek);
// Head tufts.
addFeather(pelican, [-.26, 2.61, .02], [.15, .47, .15], [0, 0, -.38], palette.shadowFeather);
addFeather(pelican, [-.08, 2.67, .04], [.14, .55, .14], [0, 0, -.15], palette.ink);
addFeather(pelican, [.1, 2.62, .03], [.13, .42, .14], [0, 0, .22], palette.feather);
// A broad, flattened extruded silhouette makes the bill read as a pelican bill.
const billShape = new THREE.Shape();
billShape.moveTo(0, .16); billShape.lineTo(.47, .14); billShape.lineTo(1.02, .025); billShape.lineTo(.88, -.08); billShape.lineTo(.35, -.16); billShape.lineTo(.04, -.06); billShape.closePath();
const bill = mesh(new THREE.ExtrudeGeometry(billShape, { depth: .32, bevelEnabled: true, bevelSegments: 2, bevelSize: .035, bevelThickness: .035 }), palette.bill, 'upper bill');
bill.position.set(.24, 2.25, -.16); bill.castShadow = true; pelican.add(bill);
const pouch = ellipsoid(palette.pouch, [.72, 2.03, .03], [.57, .26, .29], 22); pouch.rotation.z = -.08; pelican.add(pouch);
const pouchEdge = tubeCurve([[.28, 2.16, .32], [.66, 2.09, .36], [1.02, 2.02, .31]], .018, palette.coral, 12); pelican.add(pouchEdge);
const mouth = addBox(pelican, [.74, .018, .02], [.65, 2.21, .332], palette.charcoal, [0, 0, -.1]);
// Eye, eye ring, and nostrils sit on the camera-facing side.
const eyeRing = ellipsoid(palette.ink, [.23, 2.42, .42], [.13, .14, .055], 18); pelican.add(eyeRing);
const eye = ellipsoid(palette.black, [.24, 2.43, .47], [.06, .075, .025], 18); pelican.add(eye);
const eyeGlint = ellipsoid(new THREE.MeshBasicMaterial({ color: 0xffffff }), [.22, 2.465, .493], [.015, .018, .008], 10); pelican.add(eyeGlint);
const nostril = ellipsoid(palette.black, [.48, 2.38, .39], [.035, .022, .018], 10); pelican.add(nostril);
const nostril2 = ellipsoid(palette.black, [.48, 2.38, -.23], [.035, .022, .018], 10); pelican.add(nostril2);

// Layered flight feathers on the visible side of the wing.
const wing = new THREE.Group();
wing.position.set(-.3, 1.06, .47); wing.rotation.z = -.21; pelican.add(wing);
const wingBase = ellipsoid(palette.shadowFeather, [0, 0, 0], [.68, .84, .11], 22); wingBase.rotation.z = -.48; wing.add(wingBase);
for (let i = 0; i < 4; i += 1) {
  const feather = addFeather(wing, [.16 + i * .13, -.22 - i * .07, .08], [.31, .84 - i * .08, .1], [0, .03, -.82 - i * .02], i % 2 ? palette.ink : palette.feather);
  feather.rotation.x = -.1;
}
// Far wing is a soft silhouette on the other side.
const farWing = ellipsoid(palette.feather, [-.37, 1.08, -.4], [.58, .72, .13], 20); farWing.rotation.z = -.3; pelican.add(farWing);

// Orange legs reach the pedals, with joints and three visible toes around each pedal.
const legFront = tube([-.15, .19, .29], [-.08, -.15, .25], .072, palette.pedal, 10);
const legFrontLower = tube([-.08, -.15, .25], [.1, -.22, .2], .057, palette.pedal, 10);
const legBack = tube([-.42, .21, -.18], [-.3, -.08, -.16], .068, palette.pedal, 10);
const legBackLower = tube([-.3, -.08, -.16], [-.39, -.7, -.04], .052, palette.pedal, 10);
pelican.add(legFront, legFrontLower, legBack, legBackLower);
const ankleA = ellipsoid(palette.pedal, [.1, -.22, .2], [.09, .09, .09], 12); pelican.add(ankleA);
const ankleB = ellipsoid(palette.pedal, [-.39, -.7, -.04], [.08, .08, .08], 12); pelican.add(ankleB);
function addToes(parent, ankle, direction, zOffset) {
  const [x, y] = ankle;
  for (let i = -1; i <= 1; i += 1) {
    const end = [x + direction * (.2 + Math.abs(i) * .04), y + (i * .045), zOffset + i * .045];
    parent.add(tube([x, y, zOffset], end, .026, palette.pedal, 7));
  }
}
addToes(pelican, [.1, -.22], 1, .2);
addToes(pelican, [-.39, -.7], 1, -.04);

// A few restrained floating motes add depth without competing with the rider.
const motes = new THREE.Group();
scene.add(motes);
for (let i = 0; i < 20; i += 1) {
  const m = mesh(new THREE.SphereGeometry(i % 3 === 0 ? .022 : .012, 8, 6), new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0xf5c790 : 0x8ad7c5, transparent: true, opacity: .55 }));
  m.position.set(-5 + (i * 1.73) % 10, .2 + ((i * 2.11) % 4.3), -2.1 - ((i * .77) % 3.2));
  motes.add(m);
}

const animated = { running: true, phase: 0 };
rideToggle.addEventListener('click', () => {
  animated.running = !animated.running;
  rideToggle.querySelector('.button-icon').textContent = animated.running ? 'Ⅱ' : '▶';
  rideToggle.querySelector('span:last-child').textContent = animated.running ? 'PAUSE RIDE' : 'RESUME RIDE';
});

function resize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.fov = width < 500 ? 48 : (width < 700 ? 43 : 38);
  root.scale.setScalar(width < 500 ? .72 : (width < 700 ? .86 : 1));
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize, { passive: true });
resize();

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), .04);
  if (animated.running) {
    animated.phase += delta;
    const cycle = animated.phase * 2.7;
    wheelGroups.forEach((wheel) => { wheel.rotation.z = -cycle; });
    const pedalAngle = -cycle * 1.08;
    pedalA.rotation.z = pedalAngle;
    pedalB.rotation.z = pedalAngle;
    crankRing.rotation.z = pedalAngle;
    pelican.rotation.z = Math.sin(animated.phase * 2.7) * .012;
    pelican.position.y = Math.sin(animated.phase * 5.4) * .012;
    motes.children.forEach((m, i) => { m.position.y += delta * (.012 + (i % 3) * .008); if (m.position.y > 4.9) m.position.y = .2; });
  }
  controls.update();
  renderer.render(scene, camera);
}
animate();
// The scene is created synchronously, so the handoff from the initial slate
// can happen immediately and remains reliable for static hosting screenshots.
loading.classList.add('is-hidden');
