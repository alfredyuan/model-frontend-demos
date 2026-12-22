import * as THREE from 'three';
import { V, rng, lerp, Baker, TRS } from './utils.js';

const C = (h) => new THREE.Color(h);

/** 四种天色。所有字段都会在切换时平滑插值。 */
export const MOODS = [
  { name: '晴日', top: C(0x0a62c9), hor: C(0x9fe3f7), glow: C(0xfff4d8), sun: C(0xfff0d2), sunI: 3.1, dir: V(0.45, 0.78, 0.55),
    hemiSky: C(0xd8f0ff), hemiGnd: C(0xd9c79a), hemiI: 1.0, fill: 0.25, deep: C(0x0a5f8f), shallow: C(0x45c9bd), cloud: C(0xffffff), cloudLo: C(0xb9d6e6), night: 0, disc: 0.6, exposure: 0.95 },
  { name: '黄昏', top: C(0x2c4796), hor: C(0xff9d62), glow: C(0xff8a3c), sun: C(0xffb070), sunI: 3.2, dir: V(-0.555, 0.10, -0.83),
    hemiSky: C(0xffd9c4), hemiGnd: C(0xc79a86), hemiI: 1.25, fill: 1.15, deep: C(0x1d3f73), shallow: C(0x4f9fa6), cloud: C(0xffc3a0), cloudLo: C(0xa8708c), night: 0.12, disc: 1, exposure: 0.98 },
  { name: '夜晚', top: C(0x071233), hor: C(0x2c4a78), glow: C(0x9fc0ff), sun: C(0xaec8ff), sunI: 1.5, dir: V(-0.56, 0.15, -0.82),
    hemiSky: C(0x7f9fe0), hemiGnd: C(0x3b4468), hemiI: 0.95, fill: 0.75, deep: C(0x07203f), shallow: C(0x1c5a70), cloud: C(0x52699c), cloudLo: C(0x1d2b52), night: 1, disc: 0.9, exposure: 1.05 },
  { name: '清晨', top: C(0x4f93da), hor: C(0xffcdb4), glow: C(0xffc7a0), sun: C(0xffe0bd), sunI: 2.7, dir: V(0.75, 0.34, 0.42),
    hemiSky: C(0xeadfff), hemiGnd: C(0xd9bfa8), hemiI: 1.1, fill: 0.3, deep: C(0x3a7ea6), shallow: C(0x86d3c8), cloud: C(0xfff1ea), cloudLo: C(0xd3b6cb), night: 0, disc: 0.8, exposure: 0.95 },
];

const cloneMood = (m) => Object.fromEntries(Object.entries(m).map(([k, v]) => [k, v && v.clone ? v.clone() : v]));

const SKY_FRAG = /* glsl */`
  precision highp float;
  uniform vec3 uTop, uHor, uGlow, uSunDir; uniform float uDisc, uNight;
  varying vec3 vDir;
  void main() {
    vec3 d = normalize(vDir);
    float h = max(d.y, 0.0);
    vec3 col = mix(uHor, uTop, pow(smoothstep(0.0, 0.75, h), 0.62));
    float s = max(dot(d, uSunDir), 0.0);
    float low = 1.0 - smoothstep(0.0, 0.6, h);
    col += uGlow * (pow(s, 6.0) * 0.20 * (0.4 + low) + pow(s, 48.0) * 0.45) * mix(1.0, 0.45, uNight) * uDisc;
    float r = mix(0.99925, 0.9994, uNight);
    float disc = smoothstep(r, r + 0.00025, s);
    vec3 dc = mix(vec3(1.0, 0.70, 0.30) * 2.6, vec3(0.95, 0.97, 1.0) * 1.5, uNight);
    // 月面的浅色海
    dc *= 1.0 - uNight * 0.28 * smoothstep(0.35, 0.7, sin(d.x * 160.0) * sin(d.y * 210.0 + 1.0) * 0.5 + 0.5);
    col = mix(col, dc, disc * uDisc);
    col = mix(col, uHor * 0.62, 1.0 - smoothstep(-0.25, 0.0, d.y));
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

/** three 的雾在色调映射之后才混入，这里用同一条 ACES 曲线先算好，雾色才能和天际线严丝合缝 */
function aces(c, exposure, out) {
  const r = c.r * exposure / 0.6, g = c.g * exposure / 0.6, b = c.b * exposure / 0.6;
  const fit = (v) => (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.4329510) + 0.238081);
  const x = fit(0.59719 * r + 0.35458 * g + 0.04823 * b), y = fit(0.07600 * r + 0.90834 * g + 0.01566 * b), z = fit(0.02840 * r + 0.13383 * g + 0.83777 * b);
  const k = (v) => Math.min(1, Math.max(0, v));
  return out.setRGB(k(1.60475 * x - 0.53108 * y - 0.07367 * z), k(-0.10208 * x + 1.10813 * y - 0.00605 * z), k(-0.00327 * x - 0.07276 * y + 1.07602 * z));
}

export class Sky {
  constructor(scene, renderer, { mobile }) {
    this.scene = scene; this.renderer = renderer;
    this.index = 0; this.cur = cloneMood(MOODS[0]); this.from = cloneMood(MOODS[0]); this.t = 1;
    this.uniforms = {
      uTop: { value: this.cur.top }, uHor: { value: this.cur.hor }, uGlow: { value: this.cur.glow },
      uSunDir: { value: V() }, uDisc: { value: 1 }, uNight: { value: 0 },
    };
    const mat = new THREE.ShaderMaterial({
      uniforms: this.uniforms, side: THREE.BackSide, depthWrite: false, fog: false, fragmentShader: SKY_FRAG,
      vertexShader: 'varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 20), mat);
    this.dome.renderOrder = -10; this.dome.frustumCulled = false;
    scene.add(this.dome);

    // 环境反射贴图由同一片天空烘焙而来，车漆和电镀件会跟着天色变
    this.envScene = new THREE.Scene();
    this.envScene.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), mat));
    this.pmrem = new THREE.PMREMGenerator(renderer);

    this.hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1);
    this.sun = new THREE.DirectionalLight(0xffffff, 3);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.setScalar(mobile ? 1024 : 2048);
    Object.assign(this.sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 50 });
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.025; this.sun.shadow.radius = 4;
    this.fill = new THREE.DirectionalLight(0xfff2e6, 0.3); // 跟随镜头的柔和补光，逆光时也看得清主角
    scene.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target);
    this.fill.target.position.set(0, 1.5, 0); this.sun.target.position.set(0, 1.2, 0);
    scene.fog = new THREE.Fog(0xffffff, 28, 122);

    this.buildStars(); this.buildClouds();
    this.apply(); this.bakeEnv();
  }

  buildStars() {
    const r = rng(7), p = [], c = [];
    for (let i = 0; i < 1500; i++) {
      const y = Math.pow(r(), 0.8) * 0.95 + 0.03, a = r() * Math.PI * 2, q = Math.sqrt(1 - y * y);
      p.push(q * Math.cos(a) * 470, y * 470, q * Math.sin(a) * 470);
      const b = Math.pow(r(), 3) * 0.9 + 0.25, w = r();
      c.push(b * lerp(0.8, 1, w), b * 0.92, b * lerp(1, 0.8, w));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    this.stars = new THREE.Points(g, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
    this.stars.renderOrder = -9;
    this.scene.add(this.stars);
  }

  buildClouds() {
    this.cloudUniforms = { uLit: { value: this.cur.cloud }, uLow: { value: this.cur.cloudLo }, uHor: { value: this.cur.hor }, uSunDir: this.uniforms.uSunDir };
    const mat = new THREE.ShaderMaterial({
      uniforms: this.cloudUniforms, fog: false,
      vertexShader: 'varying vec3 vN; varying float vH; void main(){ vN = normalize(mat3(modelMatrix)*normal); vec4 w = modelMatrix*vec4(position,1.0); vH = w.y; gl_Position = projectionMatrix*viewMatrix*w; }',
      fragmentShader: `precision highp float; uniform vec3 uLit,uLow,uHor,uSunDir; varying vec3 vN; varying float vH;
        void main(){ vec3 n = normalize(vN); float l = clamp(n.y*0.55+0.45 + dot(n,uSunDir)*0.35, 0.0, 1.0);
          vec3 c = mix(uLow, uLit, smoothstep(0.1,0.95,l)); c = mix(uHor, c, smoothstep(4.0, 60.0, vH)*0.45+0.5);
          gl_FragColor = vec4(c,1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    const r = rng(21), ball = new THREE.IcosahedronGeometry(1, 3);
    const shapes = [0, 1, 2].map(() => {
      const b = new Baker(), n = 7 + Math.floor(r() * 4);
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1) * 2 - 1, s = (1 - u * u * 0.75) * r.range(0.75, 1.1);
        b.add(ball, TRS([u * 3 + r.range(-0.2, 0.2), s * 0.45, r.range(-0.6, 0.6)], [0, r() * 3, 0], [s * 1.05, s * 0.8, s]), 0xffffff);
      }
      return b.build();
    });
    this.clouds = [];
    for (let i = 0; i < 17; i++) {
      const m = new THREE.Mesh(shapes[i % 3], mat);
      const a = i / 17 * Math.PI * 2 + r.range(-0.12, 0.12), R = r.range(200, 300);
      m.position.set(Math.cos(a) * R, r.range(38, 110), Math.sin(a) * R);
      m.rotation.y = Math.PI / 2 - a; m.scale.setScalar(r.range(6, 13));
      this.scene.add(m); this.clouds.push(m);
    }
  }

  bakeEnv() {
    const rt = this.pmrem.fromScene(this.envScene, 0, 0.1, 100);
    this.scene.environment = rt.texture;
    this.rt?.dispose(); this.rt = rt;
  }

  set(i, instant = false) {
    this.index = (i + MOODS.length) % MOODS.length;
    this.from = cloneMood(this.cur); this.t = instant ? 0.999 : 0; this.baked = 0;
    return MOODS[this.index].name;
  }

  apply() {
    const c = this.cur, d = this.uniforms.uSunDir.value.copy(c.dir).normalize();
    this.uniforms.uDisc.value = c.disc; this.uniforms.uNight.value = c.night;
    this.sun.position.copy(d).multiplyScalar(22).add(this.sun.target.position);
    // 太阳很低时阴影会拖得极长，把投影光稍微抬高一点
    this.sun.position.y = Math.max(this.sun.position.y, 9);
    this.sun.color.copy(c.sun); this.sun.intensity = c.sunI;
    this.hemi.color.copy(c.hemiSky); this.hemi.groundColor.copy(c.hemiGnd); this.hemi.intensity = c.hemiI;
    this.fill.intensity = c.fill;
    aces(c.hor, c.exposure, this.scene.fog.color);
    this.stars.material.opacity = c.night; this.stars.visible = c.night > 0.02;
    this.renderer.toneMappingExposure = c.exposure;
  }

  update(dt, camera) {
    this.dome.position.copy(camera.position); this.stars.position.copy(camera.position);
    this.stars.rotation.y += dt * 0.004;
    this.fill.position.copy(camera.position); this.fill.position.y += 1.5;
    for (const m of this.clouds) { m.position.x -= dt * 0.9; if (m.position.x < -300) m.position.x += 600; }
    if (this.t >= 1) return;
    this.t = Math.min(1, this.t + dt / 2.2);
    const k = this.t * this.t * (3 - 2 * this.t), a = this.from, b = MOODS[this.index], c = this.cur;
    for (const key in c) {
      if (c[key]?.isColor) c[key].lerpColors(a[key], b[key], k);
      else if (c[key]?.isVector3) c[key].lerpVectors(a[key], b[key], k);
      else if (typeof c[key] === 'number') c[key] = lerp(a[key], b[key], k);
    }
    this.apply();
    const step = this.t >= 1 ? 3 : this.t > 0.66 ? 2 : this.t > 0.33 ? 1 : 0;
    if (step > this.baked) { this.baked = step; this.bakeEnv(); }
  }
}
