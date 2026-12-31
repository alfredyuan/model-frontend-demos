import * as THREE from 'three';

/* ---------- small helpers ---------- */
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
function std(color, opts = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0.02, ...opts });
}
function mesh(geo, mat, x = 0, y = 0, z = 0, parent = null) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
}
function tubeBetween(a, b, r, mat, parent, seg = 8) {
  const dir = V3(b.x - a.x, b.y - a.y, b.z - a.z);
  const len = dir.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), mat);
  m.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  m.quaternion.setFromUnitVectors(V3(0, 1, 0), dir.clone().normalize());
  m.castShadow = true;
  if (parent) parent.add(m);
  return m;
}
function canvasTex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const rnd = (a, b) => a + Math.random() * (b - a);

/* grass height: depends only on z so scrolling props stay grounded */
export function hillH(z) {
  if (z <= 3.4) return 0;
  const t = Math.min(1, (z - 3.4) / 24);
  return t * t * 5.2;
}

/* ---------- prop builders ---------- */
function makePine(s = 1) {
  const g = new THREE.Group();
  const trunk = std(0x8a5a34);
  mesh(new THREE.CylinderGeometry(0.09 * s, 0.14 * s, 0.9 * s, 7), trunk, 0, 0.45 * s, 0, g);
  const greens = [0x2e9e5b, 0x35b567, 0x27894e];
  for (let i = 0; i < 3; i++) {
    const r = (1.05 - i * 0.24) * s, y = (1.05 + i * 0.62) * s;
    mesh(new THREE.ConeGeometry(r, 1.25 * s, 8), std(greens[i % 3]), 0, y, 0, g);
  }
  return g;
}
function makePalm(s = 1) {
  const g = new THREE.Group();
  const trunkMat = std(0xa67c4e);
  let p = V3(0, 0, 0);
  for (let i = 0; i < 4; i++) {
    const n = V3(i * 0.14 * s, (i + 1) * 0.55 * s, 0);
    tubeBetween(p, n, 0.09 * s, trunkMat, g);
    p = n;
  }
  const leafMat = std(0x3fbf6f, { side: THREE.DoubleSide });
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const dx = Math.sin(a), dz = Math.cos(a);
    const leaf = mesh(new THREE.SphereGeometry(1, 9, 6), leafMat, p.x + dx * 0.62 * s, p.y + 0.02 * s, p.z + dz * 0.62 * s, g);
    leaf.scale.set(0.72 * s, 0.07 * s, 0.20 * s);
    leaf.rotation.set(0, Math.atan2(-dz, dx), -0.38);
  }
  mesh(new THREE.SphereGeometry(0.13 * s, 8, 6), std(0x7a4a22), p.x, p.y - 0.16 * s, p.z, g);
  return g;
}
function makeBush(s = 1) {
  const g = new THREE.Group();
  const cols = [0x46b96a, 0x57c878, 0x389e58];
  for (let i = 0; i < 4; i++) {
    const m = mesh(new THREE.SphereGeometry(rnd(0.28, 0.45) * s, 8, 6), std(cols[i % 3]),
      rnd(-0.35, 0.35) * s, rnd(0.18, 0.4) * s, rnd(-0.3, 0.3) * s, g);
    m.scale.y = 0.75;
  }
  return g;
}
function makeFlowers(s = 1) {
  const g = new THREE.Group();
  const cols = [0xff5d8f, 0xffc93c, 0xff7a59, 0xb388ff, 0xffffff, 0xff8fab];
  const stem = std(0x3d9e57);
  for (let i = 0; i < 9; i++) {
    const x = rnd(-0.7, 0.7) * s, z = rnd(-0.5, 0.5) * s, h = rnd(0.22, 0.42) * s;
    mesh(new THREE.CylinderGeometry(0.015 * s, 0.015 * s, h, 5), stem, x, h / 2, z, g);
    const f = mesh(new THREE.SphereGeometry(0.075 * s, 7, 6), std(cols[i % cols.length], { emissive: cols[i % cols.length], emissiveIntensity: 0.25 }), x, h + 0.05 * s, z, g);
    f.scale.y = 0.7;
  }
  return g;
}
function makeRock(s = 1) {
  const g = new THREE.Group();
  const m = mesh(new THREE.DodecahedronGeometry(0.5 * s, 0), std(0x8d99a6, { roughness: 1, flatShading: true }), 0, 0.22 * s, 0, g);
  m.scale.set(1.25, 0.7, 0.95); m.rotation.y = rnd(0, 3);
  const m2 = mesh(new THREE.DodecahedronGeometry(0.3 * s, 0), std(0x7d8b99, { flatShading: true }), 0.45 * s, 0.12 * s, 0.2 * s, g);
  m2.scale.y = 0.6;
  return g;
}

/* ---------- world ---------- */
export function createWorld(scene) {
  const group = new THREE.Group();
  scene.add(group);
  const scrollers = [];      // objects that stream past the rider
  const addScroll = (obj, x) => { obj.position.x = x; group.add(obj); scrollers.push(obj); return obj; };

  /* ===== sky dome ===== */
  const skyUniforms = {
    uTop: { value: new THREE.Color(0x4a90d9) },
    uBottom: { value: new THREE.Color(0xffc98a) },
    uSunDir: { value: V3(-0.45, 0.28, -0.85).normalize() },
    uSunColor: { value: new THREE.Color(0xffb35c) },
    uNight: { value: 0 },
  };
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(130, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: skyUniforms,
      vertexShader: `varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `
        uniform vec3 uTop,uBottom,uSunColor,uSunDir; uniform float uNight; varying vec3 vP;
        void main(){
          vec3 d=normalize(vP);
          float h=clamp(d.y*2.4+0.38,0.0,1.0);
          vec3 col=mix(uBottom,uTop,pow(h,0.62));
          float s=max(dot(d,normalize(uSunDir)),0.0);
          col+=uSunColor*(pow(s,220.0)*1.2+pow(s,14.0)*0.26)*(1.0-uNight*0.85);
          col=mix(col,col*vec3(0.92,0.96,1.1),uNight*0.25);
          gl_FragColor=vec4(col,1.0);
        }`,
    })
  );
  sky.castShadow = sky.receiveShadow = false;
  group.add(sky);

  /* stars */
  const starGeo = new THREE.BufferGeometry();
  {
    const pts = [];
    for (let i = 0; i < 500; i++) {
      const a = rnd(0, Math.PI * 2), e = rnd(0.06, 1.35), r = 118;
      pts.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r);
    }
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  }
  const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 1.5, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false });
  const stars = new THREE.Points(starGeo, starMat);
  stars.castShadow = stars.receiveShadow = false;
  group.add(stars);

  /* sun & moon discs */
  const sunMat = new THREE.MeshBasicMaterial({ color: 0xffdf8a, transparent: true, opacity: 0.98, fog: false, depthWrite: false });
  const sunDisc = new THREE.Mesh(new THREE.CircleGeometry(2.7, 32), sunMat);
  const sunGlow = new THREE.Mesh(new THREE.CircleGeometry(5.6, 32), new THREE.MeshBasicMaterial({ color: 0xffbe6e, transparent: true, opacity: 0.28, fog: false, depthWrite: false }));
  sunDisc.castShadow = sunGlow.castShadow = false;
  group.add(sunGlow, sunDisc);
  const moonMat = new THREE.MeshBasicMaterial({ color: 0xf2f6ff, transparent: true, opacity: 0, fog: false, depthWrite: false });
  const moon = new THREE.Mesh(new THREE.CircleGeometry(2.6, 32), moonMat);
  moon.position.set(-38, 33, -90); moon.castShadow = false;
  group.add(moon);

  /* clouds */
  const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.94 });
  cloudMat.castShadow = false;
  const clouds = [];
  for (let i = 0; i < 9; i++) {
    const c = new THREE.Group();
    const n = 4 + (i % 3);
    for (let j = 0; j < n; j++) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(rnd(1.1, 2.1), 10, 8), cloudMat);
      m.position.set(j * rnd(1.1, 1.6) - n * 0.7, rnd(-0.3, 0.35), rnd(-0.7, 0.7));
      m.scale.y = 0.48; m.castShadow = false;
      c.add(m);
    }
    c.position.set(rnd(-70, 70), rnd(13, 22), rnd(-42, -12));
    c.userData.speed = rnd(0.25, 0.55);
    group.add(c); clouds.push(c);
  }

  /* ===== ocean ===== */
  const oceanUniforms = {
    uTime: { value: 0 },
    uDeep: { value: new THREE.Color(0x1168a8) },
    uShallow: { value: new THREE.Color(0x3ec6dd) },
    uSun: { value: new THREE.Color(0xffb35c) },
    uNight: { value: 0 }, uSunset: { value: 1 },
  };
  const ocean = new THREE.Mesh(
    new THREE.PlaneGeometry(190, 78, 110, 36),
    new THREE.ShaderMaterial({
      uniforms: oceanUniforms, fog: false, transparent: false,
      vertexShader: `
        uniform float uTime; varying vec3 vW; varying float vWave;
        void main(){
          vec3 p=position;
          float w=sin(p.x*0.32+uTime*1.5)*0.16+sin(p.y*0.42-uTime*1.15)*0.13+sin((p.x+p.y)*0.14+uTime*0.6)*0.1;
          p.z+=w; vWave=w;
          vec4 wp=modelMatrix*vec4(p,1.0); vW=wp.xyz;
          gl_Position=projectionMatrix*viewMatrix*wp;
        }`,
      fragmentShader: `
        uniform vec3 uDeep,uShallow,uSun; uniform float uTime,uNight,uSunset; varying vec3 vW; varying float vWave;
        void main(){
          float depthF=clamp((-vW.z-6.0)/52.0,0.0,1.0);
          vec3 col=mix(uShallow,uDeep,depthF);
          col+=vWave*0.35*vec3(0.35,0.5,0.55);
          float spark=sin(vW.z*3.1+sin(vW.x*0.8+uTime*0.6)*2.4-uTime*1.6);
          float glint=pow(max(spark,0.0),12.0);
          float path=exp(-abs(vW.x+16.0)*0.05);
          col+=uSun*(glint*(0.1+0.38*uSunset)*0.6 + path*glint*0.9*uSunset);
          float foamBand=smoothstep(2.6,0.4,abs(vW.z+6.4)+sin(vW.x*0.9+uTime*1.8)*0.55);
          float foamTex=0.6+0.4*sin(vW.x*2.4+uTime*2.0);
          col=mix(col,vec3(1.0,0.99,0.96),foamBand*foamTex*0.75);
          col=mix(col,col*vec3(0.35,0.5,0.85)+vec3(0.02,0.03,0.08),uNight*0.72);
          gl_FragColor=vec4(col,1.0);
        }`,
    })
  );
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.set(0, 0.02, -45);
  ocean.receiveShadow = true; ocean.castShadow = false;
  group.add(ocean);

  /* ===== ground: sand, road, grass slope ===== */
  const sandTex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#f6d492'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { g.fillStyle = Math.random() > 0.5 ? '#eec67e' : '#ffedbb'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  }, 30, 2);
  const sand = mesh(new THREE.PlaneGeometry(190, 4.4), new THREE.MeshStandardMaterial({ map: sandTex, roughness: 1 }), 0, 0.015, -5.4, group);
  sand.rotation.x = -Math.PI / 2; sand.castShadow = false;

  const roadTex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#54626e'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2200; i++) { g.fillStyle = Math.random() > 0.5 ? '#4b5964' : '#62727f'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    g.fillStyle = '#f4f6f2'; g.fillRect(0, 6, w, 7); g.fillRect(0, h - 13, w, 7);
    g.fillStyle = '#ffd23e'; g.fillRect(0, 20, w, 4); g.fillRect(0, h - 24, w, 4);
  }, 34, 1);
  const road = mesh(new THREE.PlaneGeometry(190, 7), new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.94 }), 0, 0.03, 0, group);
  road.rotation.x = -Math.PI / 2; road.castShadow = false;

  // wooden boardwalk strip on the grass edge
  const woodTex = canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = '#b07a45'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 32) {
      g.fillStyle = '#9c6836'; g.fillRect(x, 0, 3, h);
      g.strokeStyle = 'rgba(90,55,20,.35)';
      for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x + 3, 18 + i * 28); g.bezierCurveTo(x + 14, 14 + i * 28, x + 20, 24 + i * 28, x + 31, 18 + i * 28); g.stroke(); }
    }
  }, 30, 1);
  const walk = mesh(new THREE.PlaneGeometry(190, 1.5), new THREE.MeshStandardMaterial({ map: woodTex, roughness: 1 }), 0, 0.045, 4.25, group);
  walk.rotation.x = -Math.PI / 2; walk.castShadow = false;

  const grassTex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#58b368'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 3200; i++) { g.fillStyle = ['#4aa75e', '#6cc478', '#7fd48a'][i % 3]; g.fillRect(Math.random() * w, Math.random() * h, 3, 2); }
  }, 30, 6);
  const grassGeo = new THREE.PlaneGeometry(190, 30, 48, 18);
  {
    const pos = grassGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i), ly = pos.getY(i);      // plane local: y maps to -z after rotation
      const worldZ = 3.5 - ly;                        // will position accordingly below
      pos.setZ(i, hillH(worldZ) + Math.sin(lx * 0.05) * 0.12 * Math.max(0, (worldZ - 6) / 20));
    }
    grassGeo.computeVertexNormals();
  }
  const grass = mesh(grassGeo, new THREE.MeshStandardMaterial({ map: grassTex, roughness: 1 }), 0, 0, 18.5, group);
  grass.rotation.x = -Math.PI / 2; grass.castShadow = false;
  // grass strip on ocean side beyond sand (low dune)
  const dune = mesh(new THREE.PlaneGeometry(190, 3), std(0x7cc47a), 0, 0.01, 4.6 - 8.2, group);
  dune.rotation.x = -Math.PI / 2; dune.castShadow = false; dune.position.z = -7.6; dune.visible = false;

  /* distant green headlands across the bay */
  const headMat = std(0x4da864, { flatShading: true });
  [[-52, -60, 26, 5.5], [-8, -66, 34, 6.5], [42, -62, 28, 5], [78, -56, 22, 4.5]].forEach(([x, z, sx, sy]) => {
    const m = mesh(new THREE.SphereGeometry(1, 10, 7), headMat, x, -1.2, z, group);
    m.scale.set(sx, sy, 12); m.castShadow = false;
  });

  /* ===== scrolling road dashes ===== */
  const dashMat = std(0xfff6d8, { emissive: 0xfff2b0, emissiveIntensity: 0.12 });
  for (let i = 0; i < 30; i++) {
    const d = mesh(new THREE.BoxGeometry(1.7, 0.025, 0.16), dashMat, 0, 0.055, 0, group);
    d.castShadow = false;
    addScroll(d, -60 + i * 4.1);
  }

  /* ===== scrolling props ===== */
  const lampGlowMat = new THREE.MeshStandardMaterial({ color: 0xffe9b0, emissive: 0xffc45e, emissiveIntensity: 0.4, roughness: 0.4 });
  const lampHeads = [];
  function makeLamp() {
    const g = new THREE.Group();
    const poleMat = std(0x2f6f77, { metalness: 0.5, roughness: 0.4 });
    mesh(new THREE.CylinderGeometry(0.05, 0.07, 2.7, 8), poleMat, 0, 1.35, 0, g);
    mesh(new THREE.SphereGeometry(0.09, 8, 6), std(0xd9a441, { metalness: 0.8, roughness: 0.3 }), 0, 2.72, 0, g);
    const arm = tubeBetween(V3(0, 2.68, 0), V3(0, 2.9, g.userData.armDir || 0.45), 0.035, poleMat, g);
    const head = mesh(new THREE.SphereGeometry(0.17, 12, 10), lampGlowMat, 0, 2.92, (g.userData.armDir || 0.45), g);
    head.castShadow = false;
    lampHeads.push(head);
    const halo = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd98a, transparent: true, opacity: 0, depthWrite: false }));
    halo.position.copy(head.position); halo.castShadow = false;
    g.add(halo); g.userData.halo = halo;
    return g;
  }
  function makePostRope() {
    const g = new THREE.Group();
    const postMat = std(0x9a6a3e);
    mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.62, 7), postMat, -1.5, 0.31, 0, g);
    mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.62, 7), postMat, 1.5, 0.31, 0, g);
    mesh(new THREE.SphereGeometry(0.085, 7, 6), postMat, -1.5, 0.66, 0, g);
    mesh(new THREE.SphereGeometry(0.085, 7, 6), postMat, 1.5, 0.66, 0, g);
    const curve = new THREE.QuadraticBezierCurve3(V3(-1.5, 0.58, 0), V3(0, 0.34, 0), V3(1.5, 0.58, 0));
    const rope = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.028, 6), std(0xf3e3c2));
    rope.castShadow = true; g.add(rope);
    return g;
  }

  const propMakers = [
    () => makePine(rnd(0.85, 1.35)), () => makePalm(rnd(0.8, 1.2)),
    () => makeBush(rnd(0.8, 1.3)), () => makeFlowers(rnd(0.9, 1.3)), () => makeRock(rnd(0.7, 1.2)),
  ];
  for (let i = 0; i < 46; i++) {
    const kind = i % 5;
    const obj = propMakers[kind]();
    const onGrass = kind !== 4 || Math.random() > 0.45;
    const z = onGrass ? rnd(5.2, 13.5) : rnd(-5.1, -4.4);
    obj.position.z = z;
    obj.position.y = onGrass ? hillH(z) : 0.05;
    obj.rotation.y = rnd(0, Math.PI * 2);
    addScroll(obj, -62 + (i / 46) * 124 + rnd(-1.4, 1.4));
  }
  for (let i = 0; i < 9; i++) {
    const lamp = makeLamp(); // sea-side only, so lamps never block the rider
    lamp.position.z = -3.35;
    addScroll(lamp, -60 + i * 14 + rnd(-1, 1));
  }
  for (let i = 0; i < 16; i++) {
    const seg = makePostRope();
    seg.position.z = 3.85; seg.position.y = 0.02;
    addScroll(seg, -60 + i * 7.8);
  }
  // beach palms on the sand — trees that stay in the background of the hero shot
  for (let i = 0; i < 12; i++) {
    const palm = i % 3 === 2 ? makePine(rnd(0.8, 1.05)) : makePalm(rnd(0.85, 1.15));
    palm.position.z = rnd(-5.6, -4.9);
    palm.position.y = 0.02;
    palm.rotation.y = rnd(0, Math.PI * 2);
    addScroll(palm, -62 + i * 10.6 + rnd(-2, 2));
  }
  // beach umbrellas + buckets on the sand (ocean side, colourful)
  const umbCols = [0xff5d5d, 0xffb340, 0x3ec6dd, 0xff7ab8];
  for (let i = 0; i < 6; i++) {
    const g = new THREE.Group();
    tubeBetween(V3(0, 0, 0), V3(0.25, 1.35, 0), 0.03, std(0xf5f0e0), g);
    const top = mesh(new THREE.ConeGeometry(0.95, 0.38, 10), std(umbCols[i % 4], { side: THREE.DoubleSide }), 0.28, 1.45, 0, g);
    mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.24, 8), std(umbCols[(i + 1) % 4]), 0.7, 0.12, 0.35, g);
    g.position.z = rnd(-5.6, -4.6);
    addScroll(g, -58 + i * 20 + rnd(-3, 3));
  }

  /* ===== lighthouse island ===== */
  const island = new THREE.Group();
  island.position.set(-9, 0, -23);
  group.add(island);
  {
    const rock = mesh(new THREE.ConeGeometry(5.2, 3.4, 9), std(0x8d7a68, { flatShading: true }), 0, 0.4, 0, island);
    rock.scale.z = 0.8;
    mesh(new THREE.SphereGeometry(3.1, 10, 7), std(0x69b96f), 0, 1.9, 0, island).scale.y = 0.4;
    const stripeMats = [std(0xf6f2e8), std(0xe8433f)];
    for (let i = 0; i < 5; i++) {
      mesh(new THREE.CylinderGeometry(0.95 - i * 0.07, 1.02 - i * 0.07, 1.05, 14), stripeMats[i % 2], 0, 2.6 + i * 1.05, 0, island);
    }
    mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.14, 14), std(0x264653), 0, 7.92, 0, island);
    mesh(new THREE.CylinderGeometry(1.08, 1.08, 0.14, 14), std(0x264653), 0, 8.42, 0, island);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.5, 6), std(0x264653), Math.cos(a) * 0.92, 8.17, Math.sin(a) * 0.92, island);
    }
    mesh(new THREE.ConeGeometry(1.3, 0.9, 14), std(0xe8433f), 0, 8.9, 0, island);
    // keeper's house
    mesh(new THREE.BoxGeometry(2.2, 1.1, 1.6), std(0xfff4dd), 2.5, 2.2, 0.6, island);
    const roof = mesh(new THREE.ConeGeometry(1.8, 0.8, 4), std(0x3a7ca5), 2.5, 3.15, 0.6, island);
    roof.rotation.y = Math.PI / 4;
  }
  const lighthouseLampMat = new THREE.MeshStandardMaterial({ color: 0xffe9a8, emissive: 0xffb340, emissiveIntensity: 0.6 });
  const lhLamp = mesh(new THREE.SphereGeometry(0.42, 12, 10), lighthouseLampMat, 0, 8.15, 0, island);
  lhLamp.castShadow = false;
  const beamMat = new THREE.ShaderMaterial({
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false,
    uniforms: { uColor: { value: new THREE.Color(1.9, 1.35, 0.7) }, uOpacity: { value: 0 } },
    vertexShader: `varying float vY; void main(){ vY=position.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 uColor; uniform float uOpacity; varying float vY;
      void main(){ float f=clamp(vY/11.0+0.5,0.0,1.0); float a=pow(f,2.2)*uOpacity; gl_FragColor=vec4(uColor,a); }`,
  });
  const beamPivot = new THREE.Group();
  beamPivot.position.set(-9, 8.15, -23);
  group.add(beamPivot);
  [0, Math.PI].forEach(a => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.78, 11, 18, 1, true), beamMat);
    cone.rotation.z = Math.PI / 2;
    cone.position.x = 5.5;
    const holder = new THREE.Group();
    holder.rotation.y = a; holder.add(cone);
    cone.castShadow = false;
    beamPivot.add(holder);
  });

  /* ===== sailboats ===== */
  const boats = [];
  const boatDefs = [
    { x: -9, z: -19, sail: 0xff5d8f, hull: 0xffffff, s: 1.15 },
    { x: 8, z: -25, sail: 0xffc93c, hull: 0x2a9d8f, s: 1.4 },
    { x: 13, z: -15, sail: 0xffffff, hull: 0xe76f51, s: 0.95 },
  ];
  boatDefs.forEach((d, i) => {
    const b = new THREE.Group();
    const hull = mesh(new THREE.CylinderGeometry(0.55, 0.22, 2.6, 8), std(d.hull), 0, 0.32, 0, b);
    hull.rotation.z = Math.PI / 2; hull.scale.set(1, 1, 0.62);
    mesh(new THREE.BoxGeometry(2.2, 0.16, 0.6), std(0x9a6a3e), 0, 0.62, 0, b);
    mesh(new THREE.CylinderGeometry(0.035, 0.045, 2.6, 6), std(0x7a5a34), 0, 1.85, 0, b);
    const sailShape = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0, 2.2), new THREE.Vector2(1.25, 0.25)]);
    const sail = new THREE.Mesh(new THREE.ShapeGeometry(sailShape), std(d.sail, { side: THREE.DoubleSide }));
    sail.position.set(0.06, 0.85, 0); sail.castShadow = true;
    b.add(sail);
    const sail2Shape = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0, 1.7), new THREE.Vector2(-0.95, 0.2)]);
    const sail2 = new THREE.Mesh(new THREE.ShapeGeometry(sail2Shape), std(0xffffff, { side: THREE.DoubleSide }));
    sail2.position.set(-0.06, 0.85, 0); b.add(sail2);
    b.position.set(d.x, 0.1, d.z);
    b.scale.setScalar(d.s);
    b.userData.phase = i * 2.1;
    group.add(b); boats.push(b);
  });

  /* ===== seagulls ===== */
  const gulls = [];
  const gullMat = std(0xffffff, { emissive: 0x777777, emissiveIntensity: 0.35 });
  for (let i = 0; i < 6; i++) {
    const g = new THREE.Group();
    const body = mesh(new THREE.SphereGeometry(0.22, 10, 8), gullMat, 0, 0, 0, g);
    body.scale.set(1.7, 0.85, 0.85);
    mesh(new THREE.SphereGeometry(0.13, 8, 7), gullMat, 0.34, 0.1, 0, g);
    const beak = mesh(new THREE.ConeGeometry(0.045, 0.2, 6), std(0xff9f1c), 0.5, 0.08, 0, g);
    beak.rotation.z = -Math.PI / 2;
    const wingGeo = new THREE.SphereGeometry(1, 10, 6);
    wingGeo.translate(0, 0, 0.5); wingGeo.scale(0.16, 0.035, 0.52);
    const wingMatG = std(0xf4f8fa, { side: THREE.DoubleSide, emissive: 0x555555, emissiveIntensity: 0.3 });
    const wl = new THREE.Group(), wr = new THREE.Group();
    const wlm = new THREE.Mesh(wingGeo, wingMatG); wlm.castShadow = true; wl.add(wlm);
    const wrm = new THREE.Mesh(wingGeo, wingMatG); wrm.castShadow = true; wrm.rotation.y = Math.PI; wr.add(wrm);
    wl.position.set(0, 0.1, 0.08); wr.position.set(0, 0.1, -0.08);
    g.add(wl, wr);
    g.userData = { wl, wr, r: rnd(9, 17), h: rnd(6.5, 10.5), sp: rnd(0.14, 0.24) * (i % 2 ? 1 : -1), ph: rnd(0, 6.28), cx: rnd(-6, 6), cz: rnd(-14, -6) };
    group.add(g); gulls.push(g);
  }

  /* ===== update ===== */
  const sunPosV = new THREE.Vector3();
  function update(dt, scrollSpeed, elapsed, env) {
    // scrolling world
    const move = scrollSpeed * dt;
    for (const o of scrollers) {
      o.position.x -= move;
      if (o.position.x < -64) o.position.x += 128;
    }
    roadTex.offset.x = (roadTex.offset.x + move / (190 / 34)) % 1;
    woodTex.offset.x = (woodTex.offset.x + move / (190 / 30)) % 1;
    grassTex.offset.x = (grassTex.offset.x + move / (190 / 30)) % 1;
    sandTex.offset.x = (sandTex.offset.x + move / (190 / 30)) % 1;

    // sky / celestial
    skyUniforms.uTop.value.copy(env.skyTop);
    skyUniforms.uBottom.value.copy(env.skyBottom);
    skyUniforms.uSunColor.value.copy(env.sunColor);
    skyUniforms.uNight.value = env.night;
    sunPosV.copy(env.sunDir).multiplyScalar(112);
    skyUniforms.uSunDir.value.copy(env.sunDir);
    sunDisc.position.copy(sunPosV); sunGlow.position.copy(sunPosV).z -= 1;
    sunDisc.lookAt(0, 2, 30); sunGlow.lookAt(0, 2, 30);
    sunMat.color.copy(env.sunColor).lerp(new THREE.Color(0xfff3c0), 0.5);
    sunMat.opacity = 1 - env.night;
    sunGlow.material.opacity = 0.35 * (1 - env.night) * (0.5 + env.sunset);
    moonMat.opacity = env.night;
    moon.lookAt(0, 2, 30);
    starMat.opacity = env.star * (0.75 + 0.25 * Math.sin(elapsed * 0.7));
    cloudMat.color.copy(env.cloudColor);
    cloudMat.opacity = 0.94 - env.night * 0.45;

    // ocean
    oceanUniforms.uTime.value = elapsed;
    oceanUniforms.uDeep.value.copy(env.oceanDeep);
    oceanUniforms.uShallow.value.copy(env.oceanShallow);
    oceanUniforms.uSun.value.copy(env.sunColor);
    oceanUniforms.uNight.value = env.night;
    oceanUniforms.uSunset.value = env.sunset;

    // clouds drift (independent gentle motion + slight scroll parallax)
    for (const c of clouds) {
      c.position.x -= dt * (c.userData.speed + scrollSpeed * 0.12);
      if (c.position.x < -78) c.position.x = 78;
    }
    // boats bob
    for (const b of boats) {
      const p = b.userData.phase;
      b.position.y = 0.08 + Math.sin(elapsed * 0.9 + p) * 0.13;
      b.rotation.z = Math.sin(elapsed * 0.7 + p) * 0.055;
      b.rotation.x = Math.sin(elapsed * 0.55 + p * 1.3) * 0.04;
    }
    // gulls circle & flap
    for (const g of gulls) {
      const u = g.userData;
      const a = elapsed * u.sp + u.ph;
      g.position.set(u.cx + Math.cos(a) * u.r, u.h + Math.sin(elapsed * 0.8 + u.ph) * 0.5, u.cz + Math.sin(a) * u.r * 0.55);
      g.rotation.y = -a - (u.sp > 0 ? 0 : Math.PI);
      const flap = Math.sin(elapsed * 9 + u.ph) * 0.65;
      u.wl.rotation.x = flap; u.wr.rotation.x = -flap;
    }
    // lighthouse
    beamPivot.rotation.y = elapsed * 0.55;
    beamMat.uniforms.uOpacity.value = env.beam * 0.6;
    lighthouseLampMat.emissiveIntensity = 0.5 + env.beam * 2.4;
    lampGlowMat.emissiveIntensity = 0.35 + env.lamp * 2.6;
    for (const lamp of scrollers) {
      if (lamp.userData.halo) lamp.userData.halo.material.opacity = env.lamp * 0.18;
    }
  }

  return { group, update, lampGlowMat, lighthouseLampMat, beamMat, oceanUniforms, skyUniforms };
}
