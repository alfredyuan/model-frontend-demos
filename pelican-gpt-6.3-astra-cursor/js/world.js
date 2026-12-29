import * as T from 'three';

const TAU = 2 * Math.PI, V = T.Vector3;
const color = hex => new T.Color(hex);
const group = parent => { const g = new T.Group(); parent.add(g); return g; };
function randomSource(seed) {
  return () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
}

// All scenery uses the same sun vector and the same linear-light palette.
const palettes = [
  ['#309ade', '#88dcff', '#fff7de', '#fffac2', '#197dbb', '#24c8cb', '#fffedf'],
  ['#53adde', '#ff9e8b', '#ffe295', '#ff962e', '#257fad', '#13bdc2', '#ffbf46'],
  ['#0b1545', '#323d88', '#997fc2', '#adcaff', '#151f55', '#176184', '#bbe2ff']
].map(row => row.map(color));

function atmosphere(scene) {
  const uniforms = {
    zenith: {}, middle: {}, horizon: {}, glow: {}, deep: {}, surf: {}, glitter: {},
    sun: {value: new V()}, night: {value: 0}, time: {value: 0}, travel: {value: 0}
  };
  const keys = ['zenith', 'middle', 'horizon', 'glow', 'deep', 'surf', 'glitter'];
  for (const k of keys) uniforms[k].value = color(0);
  const common = `
    uniform vec3 zenith, middle, horizon, glow, sun, deep, surf, glitter;
    uniform float night, time, travel;
    varying vec3 p;
    float hash(vec2 a) {
      vec3 q = fract(a.xyx * vec3(.1031, .1030, .0973));
      q += dot(q, q.yzx + 33.33);
      return fract((q.x+q.y)*q.z);
    }
    float noise(vec2 a) {
      vec2 i=floor(a), f=fract(a);
      f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                 mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
  `;
  const sky = new T.Mesh(new T.SphereGeometry(175, 48, 32), new T.ShaderMaterial({
    uniforms, side: T.BackSide, depthWrite: false,
    vertexShader: `
      varying vec3 p;
      void main() {
        p=position;
        gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
      }`,
    fragmentShader: common + `
      void main() {
        vec3 ray=normalize(p);
        float h=max(ray.y,0.);
        vec3 col=mix(horizon,middle,smoothstep(0.,.135,h));
        col=mix(col,zenith,smoothstep(.069,.205,h));
        float d=distance(ray,sun);
        float radius=mix(.048,.032,night);
        col=mix(col,glow,exp(-d*5.)*.58);
        float theta=atan(ray.y-sun.y,ray.x-sun.x);
        float rays=.5+.28*cos(theta*23.)+.22*sin(theta*37.);
        col+=glow*(.87*exp(-d*11.)+.68*exp(-abs(d-radius)*65.));
        col+=vec3(1.,.8,.46)*rays*.14*exp(-d*4.)*(1.-night);
        col=mix(col,mix(vec3(1.42,1.22,.67),vec3(.9,.98,1.),night),
                1.-smoothstep(radius-.001,radius+.001,d));
        if(night>.001 && h>.013) {
          vec2 uv=vec2(atan(ray.z,ray.x),asin(ray.y))*68.;
          vec2 cell=floor(uv);
          float id=hash(cell);
          vec2 delta=fract(uv)-.18-.64*vec2(hash(cell+1.2),hash(cell+4.7));
          float star=1.-smoothstep(0.,.065+id*.052,length(delta));
          col+=night*step(.81,id)*star*(.8+.3*sin(time*2.+id*232.))*smoothstep(.01,.09,h);
        }
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  }));
  sky.frustumCulled = false;
  sky.renderOrder = -5;
  scene.add(sky);

  const waterGeo = new T.PlaneGeometry(248, 234, 156, 106);
  waterGeo.rotateX(-Math.PI / 2);
  waterGeo.translate(0, -.68, -88);
  const ocean = new T.Mesh(waterGeo, new T.ShaderMaterial({
    uniforms,
    vertexShader: `
      varying vec3 p;
      uniform float time, travel;
      void main() {
        p=position;
        p.y+=.061*sin(p.z*1.8+time*1.7+sin(p.x*.76+travel))+
             .032*cos(p.x*1.92+p.z*2.4-time*1.65);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader: common + `
      void main() {
        vec3 ray=normalize(p-cameraPosition);
        float dist=length(p-cameraPosition);
        vec2 uv=vec2(p.x+.36*travel,p.z);
        vec2 q=vec2(dot(uv,vec2(.919,-.394)), dot(uv,vec2(.394,.919)));
        float n=noise(q*vec2(.65,3.3)+vec2(time*.25,time*.68));
        float sw=noise(q*vec2(1.8,12.)+vec2(-.2,time*1.6)+n*.85);
        float wave=n*.48+sw*.52;
        float line=abs(sin(q.y*5.6+time*1.7+n*4.+sin(q.x*2.)));
        vec3 col=mix(surf,deep,smoothstep(5.,38.,dist)+.25*(wave-.53));
        col=mix(col,horizon,.28*smoothstep(14.,59.,dist));
        col*=.82+wave*.36;
        float a=distance(normalize(ray.xz),normalize(sun.xz));
        a=abs(a+(n-.5)*.19+(sw-.5)*.1);
        float w=.068+max(0.,-ray.y)*.27;
        float path=exp(-a/w);
        float sparks=smoothstep(.57,.7,wave+.04*line);
        col=mix(col,glitter,path*(.51+.56*wave));
        col+=glitter*path*(sparks*1.84+smoothstep(.83,.98,sw));
        col+=mix(vec3(.6,.98,1.),glitter,night)*(.62-.44*night)*
             smoothstep(.73,.84,wave)*smoothstep(.03,.055,-ray.y);
        float shore=-p.z+.18*sin(uv.x*2.+time)+.28*sin(uv.x*.95-time*.8)+.16*n;
        float foam=1.-smoothstep(.025,.16,abs(fract(shore*.7+time*.17)-.48));
        col=mix(col,mix(vec3(.84,1.,1.),surf,night*.7),
             (1.-smoothstep(1.9,5.7,shore))*(.21+.58*foam+.17*n));
        vec2 grid=q*vec2(.89,1.82);
        vec2 cell=floor(grid);
        float seed=hash(cell);
        vec2 star=abs(fract(grid)-.5)*vec2(1.,.29);
        float flare=1.-smoothstep(.009,.032,min(star.x,star.y)*1.9+max(star.x,star.y)*.28);
        float twinkle=smoothstep(.5,1.,sin(seed*98.+time*2.3));
        col+=glitter*flare*step(.89,seed)*twinkle*1.8;
        col=mix(col,horizon,smoothstep(48.,106.,dist));
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  }));
  scene.add(ocean);
  const tint = color(0);
  return (t, distance, weights, narrow) => {
    keys.forEach((k, i) => {
      const c = uniforms[k].value.setRGB(0, 0, 0);
      weights.forEach((v, j) => c.add(tint.copy(palettes[j][i]).multiplyScalar(v)));
    });
    const az = -.10 - .166 * narrow;
    uniforms.sun.value.set(Math.sin(az), .071 + .077 * weights[0] + .034 * weights[2] + .046 * narrow, -Math.cos(az)).normalize();
    uniforms.night.value = weights[2];
    uniforms.time.value = t;
    uniforms.travel.value = distance * .32;
  };
}

// One draw per primitive type, including the hundreds of flowers and tree crowns.
const shapes = {
  cube: new T.BoxGeometry(), rock: new T.DodecahedronGeometry(1, 0),
  ball: new T.SphereGeometry(1, 16, 10), cone: new T.ConeGeometry(1, 1, 9),
  cylinder: new T.CylinderGeometry(1, 1, 1, 12), taper: new T.CylinderGeometry(.78, 1, 1, 16)
};
const up = new V(0, 1, 0);
const paint = new T.MeshStandardMaterial({roughness: .84});
function batch(parent, shadows = false, material = paint) {
  const bins = new Map(), temp = new T.Object3D();
  function put(shape, tint, x, y, z, w, h, d, rz = 0, ry = 0, rx = 0) {
    temp.position.set(x, y, z);
    temp.scale.set(w, h, d);
    if (rz.isQuaternion) temp.quaternion.copy(rz);
    else temp.rotation.set(rx, ry, rz);
    temp.updateMatrix();
    if (!bins.has(shape)) bins.set(shape, []);
    bins.get(shape).push([temp.matrix.clone(), color(tint)]);
  }
  function beam(tint, a, b, r) {
    const dir = new V(...b).sub(new V(...a));
    const mid = new V(...a).addScaledVector(dir, .5);
    const h = dir.length();
    put('cylinder', tint, ...mid, r, h, r, new T.Quaternion().setFromUnitVectors(up, dir.normalize()));
  }
  function build() {
    for (const [s, transforms] of bins) {
      const mesh = new T.InstancedMesh(shapes[s], material, transforms.length);
      transforms.forEach(([m, c], i) => {mesh.setMatrixAt(i, m); mesh.setColorAt(i, c);});
      mesh.castShadow = mesh.receiveShadow = shadows;
      parent.add(mesh);
    }
    bins.clear();
  }
  return {put, beam, build};
}

function planks() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1024;
  const ctx = canvas.getContext('2d'), rand = randomSource(33);
  ctx.fillStyle = '#844c35';
  ctx.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 16; i++) {
    const x = 64 * i;
    ctx.fillStyle = ['#e9a667','#efb477','#eeb174','#dfa064','#edac70'][Math.floor(rand()*5)];
    ctx.fillRect(x + .9, 0, 62.2, 1024);
    ctx.fillStyle = '#ffda9c';
    ctx.fillRect(x + 1, 0, 1.6, 1024);
    for (let n = 0; n < 32; n++) {
      ctx.beginPath();
      const a = x + 4 + 56*rand(), b = -100 + 1100*rand();
      ctx.moveTo(a,b);
      ctx.bezierCurveTo(a+rand()*6-3, b+50, a-3, b+125, a, b+50+rand()*240);
      ctx.strokeStyle = rand() < .5 ? '#91462932' : '#ffebb52e';
      ctx.lineWidth = .5+rand()*2;
      ctx.stroke();
    }
    for (const y of [25, 999, 182, 842]) {
      ctx.fillStyle = '#774532';
      ctx.beginPath(); ctx.arc(x+32, y, 2.9, 0, TAU); ctx.fill();
    }
    if (rand() < .65) {
      const a=x+14+rand()*32,b=40+rand()*940;
      for (const r of [1.5,4,7]) {
        ctx.beginPath();ctx.ellipse(a,b,r,r*4.1,0,0,TAU);
        ctx.strokeStyle='#b3583248';ctx.stroke();
      }
    }
  }
  for (const y of [114, 898]) {
    ctx.fillStyle = '#fff0bcca';
    ctx.fillRect(0, y, 1024, 12);
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = T.RepeatWrapping;
  map.repeat.x = 24;
  map.anisotropy = 8;
  return map;
}

function pine(b, x, y, z, h, seed) {
  const r = h * (.21 + .04 * seed);
  b.put('cylinder', 0x734333, x,y+h*.25,z, r*.18,h*.54,r*.18);
  for (let i = 0; i < 3; i++) {
    const size = r*(1-.19*i);
    const green = seed < .5 ? [0x15565b,0x167267,0x309373] : [0x18716a,0x32956b,0x6cb24b];
    b.put('cone',green[i],x,y+h*(.46+i*.18),z,size,h*.47,size,0,i);
  }
}
function flowers(b,x,y,z,s,rand) {
  const petals = [0xfff6da,0xff5451,0xffba23,0xff9175][Math.floor(rand()*4)];
  for(let i=0;i<5;i++) {
    const a=i*TAU/5;
    b.put('rock',petals,x+.067*s*Math.sin(a),y+.064*s*Math.cos(a),z,.048*s,.067*s,.043*s,-a);
  }
  b.put('rock',0xffa21d,x,y,z+.037*s,.052*s,.052*s,.052*s);
}

function causeway(scene, lamps) {
  const map = planks();
  const deck = new T.Mesh(new T.PlaneGeometry(120, 5), new T.MeshStandardMaterial({map}));
  deck.rotation.x = -Math.PI/2;
  deck.receiveShadow = true;
  scene.add(deck);
  const still = batch(scene, true);
  for(const z of [-2.42,2.42]) {
    still.put('cube',0x864929,0,-.18,z,120,.34,.17);
    still.put('cube',0xbc7342,0,.043,z,120,.085,.16);
  }
  still.put('cube',0xf3c884,0,-.63,5.2,120,.62,7);
  still.build();
  const track = group(scene), rail = batch(track, true), lights = batch(track, false, lamps);
  const rand = randomSource(417);
  const length = 32;
  for(let i=0; i<10; i++) {
    const x = i*3.2-16, z=-2.29;
    rail.put('cylinder',0x98542f,x,-.013,z,.094,1.51,.094);
    rail.put('cylinder',0xffd88f,x,.746,z,.098,.036,.098);
    for(const y of [.52,.59,.65]) rail.put('cylinder',0xefbd78,x,y,z,.103,.042,.103);
    for (let j=0;j<12;j++) {
      const rope = u => [x+u*3.2,.585-.228*Math.sin(u*Math.PI),z];
      rail.beam(0xffcf86,rope(j/12),rope((j+1)/12),.024);
    }
    rail.put('cylinder',0x76442e,x,-.44,2.26,.1,.92,.1);
    if(i%5 === 0) {
      const X=x+3.91;
      const iron=0x184557, gold=0xe99739;
      rail.put('cylinder',iron,X,1.48,z,.051,3.06,.051);
      rail.put('taper',iron,X,.31,z,.136,.62,.136);
      for(const y of [.12,.62,2.77,2.94]) rail.put('cylinder',gold,X,y,z,.078,.065,.078);
      rail.put('cylinder',iron,X,2.985,z,.218,.078,.218);
      lights.put('taper',0xfff0b5,X,3.23,z,.198,.437,.198);
      for(const j of [-1,1]) for(const k of [-1,1])
        rail.beam(iron,[X+.14*j,3,z+.14*k],[X+.116*j,3.46,z+.116*k],.017);
      rail.put('cone',iron,X,3.56,z,.306,.26,.306);
      rail.put('ball',gold,X,3.72,z,.061,.091,.061);
    }
  }
  rail.build(); lights.build();

  const banks = batch(track);
  for(let i=0;i<16;i++) {
    const x=i*2-16;
    banks.put('rock',0x639e47,x,-.28,5.4,2.5,.68+rand()*.24,3.1);
    banks.put('rock',0x77ae4c,x,0,12.5,4,.74+rand()*.54,6.35);
    banks.put('rock',0x61975a,x,0,20.5,5,2+rand()*3,6.8);
    pine(banks,x,1.2,17+rand()*3,2+rand()*4,rand());
    pine(banks,x+.7,.78,14.5+rand()*2,1.2+rand()*2.3,rand());
    for(let j=0;j<4;j++) {
      const X=x+rand()*2, Z=2.71+rand()*1.7;
      const h=rand()*.45+.12;
      banks.put('rock',rand()<.5?0x4a9547:0x96c53d,X,.035,Z,.51,h,.53,0,rand());
      if(j%2===0) flowers(banks,X,h+.13,Z,.74+rand()*.69,rand);
      for(const sign of [-1,1]) banks.put('rock',0x6bae39,X+sign*.09,h,Z,.059,.19,.08,-sign*.64);
    }
    banks.put('rock',0x705e64,x,-.64,-2.85-rand()*.45,.42+rand()*.55,.52*rand(),.55,0,rand());
  }
  for(let i=0;i<55;i++) {
    const x=-16+rand()*32,z=2.64+rand()*.39,h=.18+rand()*.27;
    banks.put('rock',i%2?0x3e9348:0x76b737,x,h*.29,z,.28,h*.82,.27);
    for(const s of [-1,1]) {
      banks.put('rock',s>0?0xace049:0x5ea436,x+s*.101,h*.89,z,.051,.171,.066,-s*.76);
    }
    if(i%3!==0) flowers(banks,x,h+.127,z+.036,.82+rand()*.51,rand);
  }
  banks.build();
  const chunks = [-2,-1,0,1,2].map(i => {
    const piece = i===0 ? track : track.clone();
    scene.add(piece);
    return piece;
  });
  return distance => {
    map.offset.x = (distance % 5) / 5;
    const dx = distance % length;
    chunks.forEach((c,i) => { c.position.x = (i-2)*length-dx; });
  };
}

function headlands(scene) {
  const hills=group(scene), b=batch(hills), rand=randomSource(727);
  for(let i=0;i<38;i++) {
    const x = -90+5*i;
    const h = (.7+rand()*5)*T.MathUtils.smoothstep(Math.abs(x+2),7,32);
    b.put('rock',i%2 ? 0x806197:0x525f92,x,-2,-58-rand()*12,7,h+2,6,0,rand());
    b.put('rock',0x546c86,x,0,31,8,h*1.6,9);
  }
  for (const side of [-1,1]) {
    for(let i=0;i<20;i++) {
      const x=side*(13+i*2.55),z=-6.4-rand()*2;
      const h=Math.min(4,.47+.48*i)+rand()*.59;
      b.put('rock',i%2?0x926956:0x715868,x,-.81,z,3.4,1+h,4.1,.08,rand());
      b.put('rock',i%2?0x51a745:0x87bf3b,x,h-.37,z,3.4,.85,3.98,0,rand());
      for(let j=0;j<4;j++) pine(b,x+rand()*2,h+.13,z+rand()*4-2,(.65+rand()*2.9)*(i===0?.56:1),rand());
    }
  }
  const shoreRand=randomSource(185);
  for(let i=0;i<75;i++) {
    const x=-10.6-shoreRand()*9, z=-3.3-shoreRand()*2;
    const y=.69+(-x-10.6)*.225+shoreRand()*.22;
    const r=shoreRand()*.45+.19;
    b.put('rock',[0x287653,0x589e39,0x73bb32,0xb7d745][i%4],x,y,z,r*1.52,r,r*1.21,0,shoreRand());
    if(i%2===1) flowers(b,x,y+r*.91,z+r*.22,1.21,shoreRand);
    if(i%3===0) b.put('rock',i%2?0x76545a:0x554659,x,-.51,z+1.2,r*1.6,r*1.4,r);
  }
  for(let i=0;i<24;i++) {
    const x=-11.38+shoreRand()*2.1, z=-6.6+shoreRand()*1.52;
    const y=1.08+shoreRand()*.24;
    b.put('rock',[0x3f9947,0x73be41,0x93c838][i%3],x,y-.24,z,.34,.39,.35);
    if(i%2===0) flowers(b,x,y+.14,z,.99+shoreRand()*.52,shoreRand);
  }
  for(let i=0;i<12;i++) {
    const x=4.8+i*2;
    b.put('rock',0x496c88,x,-1.46,-34+rand()*3,4.1,1.21+i*.24+rand()*.64,2.2,0,rand());
    pine(b,x,-.53+i*.235,-34,1.02+rand()*.89,rand());
  }
  b.build();
  return distance => {hills.position.x=-.82*Math.sin(distance*.052);};
}

function lighthouse(scene, lamps) {
  const island = group(scene), b=batch(island), rand=randomSource(481);
  const red=0xe73727, cream=0xfff5dc, blue=0x193e50;
  b.put('rock',0x705468,0,-.5,0,3.2,1.05,2.48);
  b.put('rock',0x87b349,0,.12,0,2.91,.62,2.34);
  for(let i=0;i<39;i++) {
    const a=i*TAU/39, r=2.4+rand()*.85;
    b.put('rock',[0x895852,0x564859,0x986e61][i%3],r*Math.sin(a),-.48,r*.73*Math.cos(a),
      .36+rand()*.6,rand()*.81+.18,.4+rand()*.4,.2,rand());
  }
  for(const x of [-2,-1.71,-1.35,1.84,2.1]) pine(b,x,.56,-.36,.87+rand()*.93,rand());
  b.put('cube',cream,1.04,.92,.06,1.19,.68,.87);
  for(const s of [-1,1]) b.put('cube',red,1.04,1.38,.06+s*.25,1.39,.13,.68,0,0,s*.55);
  for(const x of [.68,1.02,1.37]) b.put('cube',blue,x,.96,.503,.155,.24,.032);
  b.put('cube',cream,1.32,1.53,-.13,.16,.58,.16);
  b.put('cube',red,1.32,1.83,-.13,.2,.07,.2);
  for(let i=0;i<26;i++) {
    const a=TAU*i/26;
    b.put('rock',i%2?0x4b9343:0x98c445,2.32*Math.cos(a),.369+rand()*.12,1.69*Math.sin(a),.34,.14+rand()*.19,.3);
  }
  for(const s of [-1,1]) b.put('cube',cream,.46*s,.905,.338,.105,.53,.14);
  // Tapered stripe sections share radii at every joint.
  for(let i=0;i<5;i++) {
    const geo = new T.CylinderGeometry(.57-(i+1)*.042,.57-i*.042,.625,24);
    const tower = new T.Mesh(geo,new T.MeshStandardMaterial({color:i%2?red:cream}));
    tower.position.y=.9525+i*.625;
    island.add(tower);
    if(!(i%2)) b.put('cube',blue,0,.95+i*.625,.562-i*.042,.14,.29,.05);
  }
  b.put('cylinder',blue,0,3.78,0,.56,.11,.56);
  for(let i=0;i<12;i++) {
    const a=i*TAU/12;
    b.put('cylinder',blue,.51*Math.cos(a),3.96,.51*Math.sin(a),.017,.3,.017);
    b.beam(blue,[.51*Math.cos(a),4.09,.51*Math.sin(a)],[.51*Math.cos(a+TAU/12),4.09,.51*Math.sin(a+TAU/12)],.017);
    if(i%3===0) b.put('cylinder',blue,.32*Math.cos(a),4.13,.32*Math.sin(a),.036,.67,.036);
  }
  b.put('cylinder',blue,0,4.45,0,.415,.065,.415);
  b.put('cone',red,0,4.66,0,.51,.42,.51);
  b.put('cylinder',blue,0,4.955,0,.029,.35,.029);
  b.put('ball',red,0,5.15,0,.067,.067,.067);
  b.build();
  const glass = new T.Mesh(new T.CylinderGeometry(.31,.31,.57,20),lamps);
  glass.position.y=4.13;island.add(glass);
  const rotor=group(island);rotor.position.y=4.16;
  const beamGeo = new T.ConeGeometry(1.36,9,26,1,true);
  beamGeo.translate(0,-4.5,0);beamGeo.rotateZ(Math.PI/2);
  const beamLight = new T.ShaderMaterial({
    transparent:true, depthWrite:false, side:T.DoubleSide, blending:T.AdditiveBlending,
    uniforms:{power:{value:0}},
    vertexShader:`varying float k;void main(){k=position.x/9.;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying float k;uniform float power;
      void main(){gl_FragColor=vec4(1.,.72,.32,power*pow(max(1.-k,0.),1.45));}`
  });
  rotor.add(new T.Mesh(beamGeo,beamLight));
  const halo=new T.Mesh(new T.PlaneGeometry(2.52,2.52),new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:beamLight.uniforms,
    vertexShader:`varying vec2 p;
      void main(){p=uv-.5;
        vec4 origin=modelViewMatrix*vec4(0.,0.,0.,1.);
        origin.xyz+=vec3(position.xy,.42);gl_Position=projectionMatrix*origin;}`,
    fragmentShader:`varying vec2 p;uniform float power;
      void main(){float f=max(0.,1.-2.*length(p));
        gl_FragColor=vec4(1.,.58,.12,power*2.4*f*f);}`
  }));
  rotor.add(halo);
  const lens=new T.Mesh(new T.SphereGeometry(.117,12,8),new T.MeshBasicMaterial({color:0xfff8c6}));
  lens.position.x=.311;rotor.add(lens);
  island.rotation.y=.48;
  return (t,weights,narrow) => {
    island.position.set(-11.6+2.12*narrow,0,-11.3);
    island.scale.setScalar(1-.19*narrow);
    rotor.rotation.y=-t*.84-.34;
    beamLight.uniforms.power.value=.18*weights[1]+.49*weights[2];
  };
}

function lifeAtSea(scene) {
  const boats=[], birds=[], clouds=[], rand=randomSource(152);
  for(const [i,c] of [0xff5941,0xffb11b,0x38c5cb].entries()) {
    const g=group(scene), b=batch(g);
    b.put('rock',0x263d56,0,.06,0,1,.16,.35);
    b.put('rock',0xfff1ce,0,.15,0,1.02,.092,.36);
    b.put('cylinder',0x794637,0,1.1,0,.022,2.2,.022);
    b.put('cube',c,.14,2.13,0,.28,.144,.018);
    b.build();
    for(const s of [-1,1]) {
      const sail = new T.BufferGeometry();
      sail.setAttribute('position',new T.Float32BufferAttribute([
        s*.055,.37,0,s*.85,.37,0,s*.055,s>0?1.66:2.03,0
      ],3));
      sail.computeVertexNormals();
      g.add(new T.Mesh(sail,new T.MeshStandardMaterial({color:s>0?c:0xfff5dc, side:T.DoubleSide})));
    }
    boats.push(g);
  }
  for(let i=0;i<8;i++) {
    const g=group(scene);
    const feather = new T.MeshBasicMaterial({color:0x44465a,side:T.DoubleSide,fog:true});
    for(const s of [-1,1]) {
      const wing = new T.BufferGeometry();
      wing.setAttribute('position',new T.Float32BufferAttribute([
        0,0,0, s*.28,.17,0, s*.3,.09,.06,
        0,0,0, s*.3,.09,.06, 0,-.067,.09,
        s*.28,.17,0, s*.64,.075,0, s*.3,.09,.06
      ],3));
      g.add(new T.Mesh(wing,feather));
    }
    g.scale.setScalar(.4+.55*rand());
    birds.push(g);
  }
  const cloudMat = new T.ShaderMaterial({
    uniforms:{top:{value:color(0)},base:{value:color(0)}},
    vertexShader:`varying float h;
      void main(){
        h=position.y;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`varying float h;
      uniform vec3 top,base;
      void main(){
        gl_FragColor=vec4(mix(base,top,smoothstep(-.66,.85,h)),1.);
        #include <colorspace_fragment>
      }`
  });
  for(let i=0;i<22;i++) {
    const a=i*TAU/22;
    const g = group(scene), b = batch(g,false,cloudMat);
    const radius=43+rand()*15;
    g.position.set(Math.sin(a)*radius,5.9+rand()*8,Math.cos(a)*radius);
    if(i===11) g.position.y+=3.8;
    if(i===13) g.position.x-=5.3;
    g.rotation.y=a;
    const s=.55+rand()*.79;
    g.scale.set(s,s,s);
    for(let j=-4;j<=4;j++) {
      const size=(1-Math.abs(j)/6)*(.84+rand()*1.48);
      b.put('ball',0xffffff,j*1.4,size*.56,rand(),1.95,size,1.37);
    }
    b.put('ball',0xffffff,0,0,0,7.2,.38,1.4);
    b.build(); clouds.push([g,g.position.x]);
  }
  const tops = [0xfffcf0,0xffe9c8,0x7f86b1].map(color);
  const bases = [0xc7eaf5,0xf19b88,0x414477].map(color);
  const tmp = color(0);
  return (t,narrow,weights) => {
    for(const [key,colors] of [['top',tops],['base',bases]]) {
      const c=cloudMat.uniforms[key].value.setRGB(0,0,0);
      weights.forEach((w,i)=>c.add(tmp.copy(colors[i]).multiplyScalar(w)));
    }
    boats.forEach((boat,i) => {
      const x=[1.72,-4.75,-15.8][i], z=[-11,-26,-26][i];
      boat.position.set(x-[1.98,.18,-3][i]*narrow+.39*Math.sin(.18*t+i),-.644+.06*Math.sin(1.7*t+i),z);
      boat.rotation.set(.062*Math.sin(t*1.6+i),-.21+.26*i,.067*Math.cos(t*1.32+i));
      boat.scale.setScalar([1.03,.85,.7][i]-.23*narrow);
    });
    birds.forEach((bird,i) => {
      const a=t*.18+i*1.8;
      bird.position.set(-8+Math.cos(a)*11,5.76+1.4*Math.sin(i*7.5)+.35*Math.cos(a*2),-15+Math.sin(a)*5);
      bird.rotation.z=.25*Math.sin(a);
      bird.rotation.y=.42*Math.cos(a);
      bird.children[0].rotation.z=-.3*Math.sin(t*3+i);
      bird.children[1].rotation.z=.3*Math.sin(t*3+i);
    });
    clouds.forEach(([g,x],i) => {g.position.x=x+Math.sin(t*.041+i)*3.5;});
  };
}

export function createWorld(scene) {
  const lamps = new T.MeshStandardMaterial({color:0xffedd2, emissive:0xffb132});
  const sky = atmosphere(scene), roll = causeway(scene,lamps), coast = headlands(scene);
  const island = lighthouse(scene,lamps), animate = lifeAtSea(scene);
  return function updateWorld(t, distance, weights, narrow) {
    lamps.emissiveIntensity=.24+weights[1]*1.25+weights[2]*2.8;
    sky(t,distance,weights,narrow);
    roll(distance); coast(distance);
    island(t,weights,narrow); animate(t,narrow,weights);
  };
}
