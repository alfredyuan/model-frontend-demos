// Wujiang ferry. All distances in metres, the playable surface is y = 0.
import * as T from '../vendor/three.module.js';

export const TAU = Math.PI * 2;
export function randomStream(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function paint(w, h, draw, srgb = true) {
  const image = document.createElement('canvas');
  image.width = w;
  image.height = h;
  draw(image.getContext('2d'), w, h);
  const tex = new T.CanvasTexture(image);
  if (srgb) tex.colorSpace = T.SRGBColorSpace;
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

// Periodic, octave-weighted value noise. R is terrain height, GB encode
// the surface gradient. Sampling this texture also gives clouds fine detail.
export function makeNoise(size = 512) {
  const rnd = randomStream(824);
  const grid = new Float32Array(size * size);
  const ease = x => x * x * (3 - 2 * x);
  let weight = 0.55;
  for (let n = 4; n <= size; n *= 2) {
    const layer = Float32Array.from({length: n*n}, rnd);
    for (let y = 0; y < size; y++) {
      const fy = y*n/size, j = Math.floor(fy), v = ease(fy-j);
      for (let x = 0; x < size; x++) {
        const fx = x*n/size, i = Math.floor(fx), u = ease(fx-i);
        const a = j*n+i, b = ((j+1)%n)*n+i, next = i === n-1 ? 1-n : 1;
        const top = layer[a] * (1-u) + layer[a+next]*u;
        const bot = layer[b] * (1-u) + layer[b+next]*u;
        grid[y*size+x] += (top * (1-v) + bot*v - .5) * weight;
      }
    }
    weight *= .695;
  }
  const bytes = new Uint8ClampedArray(size*size*4);
  for (let i = 0; i < grid.length; i++) {
    bytes[4*i] = 128 + grid[i]*422;
    bytes[4*i+1] = 128 + (grid[i] - grid[i%size ? i-1 : i+size-1])*3050;
    bytes[4*i+2] = 128 + (grid[i] - grid[(i+grid.length-size)%grid.length])*3050;
    bytes[4*i+3] = rnd()*255;
  }
  const map = new T.DataTexture(new Uint8Array(bytes.buffer), size, size);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

function paving() {
  const r = randomStream(330);
  return paint(2048,2048,(g,w,h) => {
    g.fillStyle = '#211f20';
    g.fillRect(0,0,w,h);
    function line(x,y,xx,yy,steps,depth) {
      for(let i=1;i<=steps;i++) {
        const t=i/steps, d=i===steps?0:depth;
        g.lineTo(x+(xx-x)*t+(r()-.5)*d, y+(yy-y)*t+(r()-.5)*d);
      }
    }
    for(let j=0;j<10;j++) {
      let x=-j%2*115;
      while(x<w) {
        const y=Math.round(j*h/10)+2, dy=Math.round(h/10)-4;
        const dx=Math.floor(203+r()*245);
        const light=96+Math.round(r()*48);
        g.fillStyle='rgb('+light+','+(light-3)+','+(light-6)+')';
        g.beginPath();
        g.moveTo(x+12,y);
        line(x+12,y,x+dx-13,y,42,5);
        line(x+dx-5,y+7,x+dx-4,y+dy-6,21,5);
        line(x+dx-12,y+dy,x+9,y+dy,39,6);
        line(x+5,y+dy-6,x+4,y+9,23,6);
        g.closePath();
        g.fill();
        g.lineWidth=2;
        g.strokeStyle='rgba(240,230,195,.48)';
        g.stroke();
        for(let k=0;k<4;k++) {
          const cx=x+r()*dx, cy=y+(k%2)*dy;
          g.strokeStyle='rgba(20,16,9,.6)';
          g.lineWidth=.6+r()*2;
          g.beginPath();
          g.moveTo(cx,cy);
          line(cx,cy,cx+100*r()-50,cy+(k%2?-1:1)*(6+r()*72),13,9);
          g.stroke();
        }
        x+=dx;
      }
    }
    for(let i=0;i<55000;i++){
      const x=r()*w,y=r()*h;
      g.fillStyle=r()>.35?'rgba(22,16,15,.21)':'rgba(244,222,184,.32)';
      g.fillRect(x,y,r()*6,r()*3);
    }
    // Pack stone luminance, roughness and height into one linear texture.
    // Abraded edges and pits are rougher than the wet polished faces.
    const pixels=g.getImageData(0,0,w,h),data=pixels.data;
    for(let i=0;i<data.length;i+=4){
      const h=data[i],sand=(r()-.5)*18;
      data[i]=h+sand;
      data[i+1]=202-h*.65+sand*1.8;
      data[i+2]=h*.87+16+sand*.47;
    }
    g.putImageData(pixels,0,0);
  },false);
}

const skyVS = `
varying vec3 ray;
void main(){
  ray=position;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  gl_Position.z=gl_Position.w;
}`;

// Sky and water are graded directly into display space. The opaque props and
// actors use the renderer's ACES output transform.
const skyFS = `
uniform float time, rage;
uniform sampler2D noiseMap;
uniform vec3 moon;
varying vec3 ray;
float n(vec2 p){return texture2D(noiseMap,p).r;}
void main(){
  vec3 v=normalize(ray);
  float h=max(v.y,0.);
  float a=length(v-moon);
  vec2 p=v.xy/(.33+abs(v.z));
  p.x+=v.z*.29;
  float halo=exp(-5.35*a);
  vec3 horizon=mix(vec3(.3,.53,.65),vec3(.46,.23,.23),rage);
  vec3 color=mix(vec3(.019,.054,.086),horizon,exp(-h*7.1));
  color += vec3(.068,.127,.17)*exp(-abs(h-.175)*6.);
  color=mix(color,vec3(.86,.205,.106),halo*(.74+.43*rage));
  color+=vec3(.33,.097,.058)*exp(-abs(a-.117)*17.)*(1.+rage*.39);
  float radius=.112+rage*.007;
  float m=a/radius;
  vec2 sphere=(v.xy-moon.xy)*vec2(6.2,5.7);
  sphere/=1.35+sqrt(max(0.,1.-m*m));
  float rock=n(sphere*.71)*.37+n(sphere*2.5)*.29+n(sphere*6.)*.16+n(sphere*17.)*.1+n(sphere*45.)*.08;
  vec3 lunar=mix(vec3(.83,.125,.055),vec3(1.18,.534,.264),smoothstep(.19,.73,rock-v.y*.32));
  lunar*=mix(vec3(1.,.97,.95),vec3(1.12,.56,.46),rage);
  lunar+=vec3(.18,.127,.083)*pow(min(m,1.),5.);
  lunar+=vec3(.36,.26,.15)*smoothstep(.985,1.,m);
  color=mix(color,lunar,1.-smoothstep(.995,1.006,m));
  // Sheared banks of fast low mist, with a second much higher cloud deck.
  vec2 q=p*vec2(1.38,4.1)+vec2(-time*.004,0.);
  float w=n(q*.65+vec2(.1,.4));
  q.y+=.14*w;
  float detail=n(q*3.4+time*.002)*.17+n(q*8.5)*.11+n(q*18.)*.055;
  float cloud=n(q)*.43+w*.235+detail;
  float density=smoothstep(.415,.812,cloud+.18*smoothstep(.18,.45,h));
  float veil=mix(1.,.29,1.-smoothstep(.64,1.42,m));
  vec3 shade=mix(vec3(.012,.034,.055),vec3(.41,.064,.051),halo*.77+rage*.18);
  color=mix(color,shade,density*veil*.96);
  vec2 low=p*vec2(1.36,17.)+vec2(-time*.0024,.48);
  float streak=n(low)*.68+n(low*2.9)*.22+n(low*7.8)*.10;
  color=mix(color,shade,smoothstep(.49,.74,streak)*(.25+.67*(1.-smoothstep(.044,.18,h))));
  color+=vec3(.19,.081,.042)*exp(-a*5.)*smoothstep(.38,.56,streak)*(1.-density);
  color=mix(color,horizon*vec3(.94,.87,.86),.61*exp(-h*42.));
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
  gl_FragColor=vec4(color+(.5-grain)*.023,1.);
}`;

const groundVS = `
uniform mat4 reflectedVP;
varying vec3 world;
varying vec4 refl;
void main(){
  world=(modelMatrix*vec4(position,1.)).xyz;
  refl=reflectedVP*vec4(world,1.);
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`;
const groundFS = `
varying vec3 world;
varying vec4 refl;
uniform sampler2D mirror, noiseMap, slabs;
uniform float time,rage;
uniform vec3 moon;
uniform vec3 lamps[5];
uniform vec2 actors[2];
uniform vec3 soles[4];
uniform vec4 wakes[8];
float n(vec2 v){return texture2D(noiseMap,v).r;}
float stone(vec2 p){return texture2D(slabs,p).b;}
float contact(vec2 d,float size){
  d/=size;
  float blob=exp(-dot(d,d)*2.);
  d.y-=.57;
  return blob+.49*exp(-d.x*d.x*2.-d.y*d.y*.31);
}
void main(){
  vec2 p=world.xz;
  vec3 eye=normalize(cameraPosition-world);
  float dist=length(cameraPosition-world);
  float t=time*.16;
  vec2 q=p*.115;
  float dirt=n(q*.31)*.53+n(q*.83)*.28+n(q*2.1)*.13+n(q*7.)*.06;
  float wet=1.-smoothstep(.386,.473,dirt+.032*n(p*.36));
  wet=max(wet,.8*smoothstep(.57,.7,n(q*1.45)+.08*n(p*.5)));
  float shore=smoothstep(-1.2,1.7,-p.y-2.3+4.5*(dirt-.43))+smoothstep(15.,19.,length(p)+dirt*6.);
  shore=min(1.,shore);
  float pool=max(shore,wet*.9);
  vec2 uv=p/7.8+.0037*texture2D(noiseMap,p*.25).gb;
  vec3 channels=texture2D(slabs,uv).rgb;
  float slab=channels.b;
  float rough=mix(channels.g,.136,pool);
  float paved=smoothstep(.28,.59,dirt+.268-.028*length(p));
  vec2 crack=vec2(slab-stone(uv-vec2(.001,0.)),slab-stone(uv-vec2(0.,.001)));
  vec2 sand=texture2D(noiseMap,p*.37).gb-.5;
  vec2 small=texture2D(noiseMap,p*1.32).gb-.5;
  vec2 wave=texture2D(noiseMap,p*vec2(.033,.16)+vec2(.02*t,.043*t)).gb-.5;
  wave+=.64*(texture2D(noiseMap,p*vec2(.073,.316)-vec2(.043*t,.09*t)).gb-.5);
  float chop=n(p*vec2(.23,1.17)+t*.12);
  wave.y+=(chop-.5)*.40;
  float foam=0.;
  for(int i=0;i<8;i++){
    vec2 d=p-wakes[i].xy;
    float radius=length(d)-wakes[i].z;
    float crest=wakes[i].w*exp(-abs(radius)*9.);
    wave+=crest*sin(radius*35.)*d*.21;
    foam+=crest*.13;
  }
  vec2 slope=mix((.58*sand+.44*small)*(.64+rough)+crack*1.25*paved,wave*vec2(.43,.54),pool);
  vec3 normal=normalize(vec3(-slope.x,1.,-slope.y));
  vec3 R=reflect(-eye,normal);
  vec2 coord=refl.xy/refl.w*.5+.5;
  vec2 rippled=coord+vec2(slope.x,-slope.y*1.52)*(.079+.032*pool)*clamp(7./dist,.08,1.);
  vec3 reflection=pow(max(vec3(0.),texture2D(mirror,clamp(rippled,.002,.998)).rgb),vec3(.67));
  float fres=pow(1.-clamp(eye.y,0.,1.),3.);
  float rock=mix(dirt,channels.r*1.16,paved)+.35*small.x+.27*sand.y;
  vec3 base=mix(vec3(.031,.039,.045),vec3(.243,.276,.308),rock);
  base*=vec3(.51,.69,.81)+.22*dirt+.44*slope.y;
  base*=mix(1.,smoothstep(.065,.36,slab),paved*.68);
  base=mix(base,vec3(.038,.10,.137)+wave.y*.09,shore);
  vec3 light=vec3(0.);
  vec3 halfV=normalize(moon+eye);
  float highlight=max(dot(normal,halfV),0.);
  float alignment=abs(normalize(-eye.xz).x-moon.x)+smoothstep(-.5,.4,-eye.z);
  float beam=exp(-alignment*10.);
  float glint=pow(highlight,mix(185.,62.,rough))+.26*pow(highlight,21.);
  light+=vec3(1.,.235,.107)*(.38+rage*.31)*(glint*.62+beam*(.09+max(0.,wave.y)*2.1))*(.34+pool);
  light+=vec3(.36,.57,.72)*pow(max(0.,dot(normal,normalize(eye+vec3(-.43,.44,-.96)))),65.)*.36;
  for(int i=0;i<5;i++){
    vec3 d=lamps[i]-world;
    float att=1./(1.+.43*dot(d,d));
    float spec=pow(max(0.,dot(normal,normalize(normalize(d)+eye))),mix(116.,32.,rough));
    light+=vec3(1.,.39,.079)*att*(.23+spec*4.6)*(.9+.1*sin(time*9.+d.x));
  }
  float reflectivity=clamp(.063+fres*.41+pool*.4,0.,.87);
  vec3 color=mix(base,reflection,reflectivity)+light;
  color+=vec3(.32,.40,.44)*(foam+(1.-smoothstep(.0,.22,abs(shore-.53)))*smoothstep(.47,.77,chop)*.48);
  float shadow=contact(p-actors[0],.62)+contact(p-actors[1],.95);
  for(int i=0;i<4;i++){
    vec2 d=(p-soles[i].xz)/(i<2?.208:.31);
    shadow+=1.37*exp(-dot(d,d)*1.42-max(0.,soles[i].y-.171)*13.);
  }
  color*=1.-min(.91,shadow*.69);
  color=color/(1.+max(color-.76,vec3(0.))*.85);
  color=mix(color,mix(vec3(.35,.42,.49),vec3(.70,.27,.21),rage),smoothstep(21.,142.,dist)*.84);
  gl_FragColor=vec4(color,1.);
}`;

function flagTexture(){
  const rand=randomStream(666);
  return paint(384,710,(c,w,h)=>{
    c.fillStyle='#16151a';
    c.fillRect(0,0,w,h);
    c.strokeStyle='#bc853e';
    for(const d of [12,21,35]){
      c.lineWidth=d===21?8:3;
      c.strokeRect(d,d,w-2*d,h-2*d);
    }
    c.beginPath();
    c.arc(w/2,285,139,0,TAU);
    c.stroke();
    c.fillStyle='#ffcf80';
    c.save();
    c.translate(w/2,297);
    c.transform(1,-.11,-.07,1.16,0,0);
    c.font='900 229px STKaiti, KaiTi, Songti SC, serif';
    c.textAlign='center';
    for(let i=0;i<26;i++){
      c.globalAlpha=.08;
      c.fillText('楚',rand()*5-2,79+rand()*4);
    }
    c.globalAlpha=.86;c.fillText('楚',0,79);
    c.restore();
    for(let i=0;i<33;i++){
      c.beginPath();
      c.moveTo(36+i*9.5,72);
      c.lineTo(41+i*9.5,90);
      c.lineTo(46+i*9.5,72);
      c.stroke();
    }
    for(let i=0;i<1450;i++){
      const x=rand()*w,y=rand()*h;
      c.fillStyle=i%3?'#0c070b26':'#8774531c';
      c.fillRect(x,y,rand()*4,rand()*140);
    }
    c.fillStyle='#000';c.globalCompositeOperation='destination-out';
    for(let i=0;i<2300;i++) c.fillRect(rand()*w,rand()*h,rand()*3,rand()*6);
    for(let i=0;i<66;i++){
      const x=rand()*w;
      c.beginPath();
      c.moveTo(x,h);
      c.lineTo(x+rand()*30,h-rand()**2*241);
      c.lineTo(x+rand()*24,h);
      c.fill();
    }
    for(let i=0;i<53;i++){
      c.fillRect(w-rand()**3*70,rand()*h,80,rand()*11);
    }
  });
}

export function softGlow() {
  return paint(128,128,g=>{
    const grad=g.createRadialGradient(64,64,0,64,64,64);
    for(const [r,a] of [[0,1],[.08,.8],[.23,.35],[.54,.088],[1,0]])
      grad.addColorStop(r,'rgba(255,255,255,'+a+')');
    g.fillStyle=grad;
    g.fillRect(0,0,128,128);
  });
}

export function halo(parent,tex,color,size,x=0,y=0,z=0,opacity=.7) {
  const sprite=new T.Sprite(new T.SpriteMaterial({
    map:tex, color, opacity, transparent:true, depthWrite:false,
    blending:T.AdditiveBlending, toneMapped:false, fog:false
  }));
  sprite.scale.setScalar(size);
  sprite.position.set(x,y,z);
  parent.add(sprite);
  return sprite;
}

export class Arena {
  constructor(scene) {
    this.scene=scene;
    this.rnd=randomStream(202);
    this.noise=makeNoise();
    this.glow=softGlow();
    this.time={value:0};
    this.rage={value:0};
    this.moon={value:new T.Vector3(.147,.141,-1).normalize()};
    this.common={time:this.time, rage:this.rage, moon:this.moon,noiseMap:{value:this.noise}};
    this.dynamic=[];
    this.lamps=[];
    this.obstacles=[];
    this.banks=new T.Group();
    scene.add(this.banks);
    this.iron=new T.MeshStandardMaterial({color:0x322e2d,metalness:.45,roughness:.44});
    this.brass=new T.MeshStandardMaterial({color:0xb8813c,metalness:.63,roughness:.39});
    this.wood=new T.MeshStandardMaterial({map:paint(128,512,(c,w,h)=>{
      c.fillStyle='#57362a'; c.fillRect(0,0,w,h);
      for(let i=0;i<460;i++) {
        c.fillStyle=this.rnd()>.5?'#24161151':'#df97512b';
        c.fillRect(this.rnd()*w,this.rnd()*h,1,this.rnd()*250);
      }
    })});
    this.light();
    this.makeHorizon();
    this.rnd=randomStream(962);
    this.makeBanks();
    this.reeds();
    this.makeGround();
  }

  light(){
    this.scene.fog=new T.FogExp2(0x83919d,.021);
    this.scene.add(new T.HemisphereLight(0xc5e5ff,0x9f695f,1.36));
    this.sun=new T.DirectionalLight(0xff774c,3.25);
    this.sun.position.set(3,5,-9);
    this.scene.add(this.sun);
    const key=new T.DirectionalLight(0xffdfb4,2.05);
    key.position.set(-5,8,4);
    this.scene.add(key);
    const rim=new T.DirectionalLight(0x81beff,2.38);
    rim.position.set(6,3,-3);
    this.scene.add(rim);
  }

  // Keep the view corridor open when a fighter retreats past a prop.
  clearSight(camera,hero,boss){
    function occludes(pos,goal,radius){
      const dx=goal.x-camera.x,dz=goal.z-camera.z;
      const u=((pos.x-camera.x)*dx+(pos.z-camera.z)*dz)/(dx*dx+dz*dz+.0001);
      if(u<-.035 || u>1.05)return false;
      return Math.hypot(camera.x+u*dx-pos.x,camera.z+u*dz-pos.z)<radius;
    }
    for(const {mesh,radius} of this.obstacles){
      mesh.visible=!(hero.visible && (occludes(mesh.position,hero.position,radius)||
        occludes(mesh.position,boss.position,radius)));
    }
  }

  makeGround(){
    this.mirrorCamera=new T.PerspectiveCamera();
    this.reflectedVP=new T.Matrix4();
    this.target=new T.WebGLRenderTarget(640,400,{depthBuffer:true});
    this.target.texture.colorSpace=T.SRGBColorSpace;
    this.wakes=Array.from({length:8},()=>new T.Vector4(0,0,0,0));
    this.wakeIndex=0;
    this.actors=[new T.Vector2(),new T.Vector2()];
    this.soles=Array.from({length:4},()=>new T.Vector3());
    const shader=new T.ShaderMaterial({
      uniforms:{...this.common, slabs:{value:paving()},mirror:{value:this.target.texture},
        reflectedVP:{value:this.reflectedVP},lamps:{value:this.lamps.map(l=>l.position)},
        actors:{value:this.actors},soles:{value:this.soles},wakes:{value:this.wakes}},
      vertexShader:groundVS,fragmentShader:groundFS
    });
    this.floor=new T.Mesh(new T.CircleGeometry(166,128),shader);
    this.floor.rotateX(-Math.PI/2);
    this.scene.add(this.floor);
  }

  ripple(pos,power=1){
    this.wakes[this.wakeIndex++ % this.wakes.length].set(pos.x,pos.z,.08,power);
  }

  reflect(renderer,camera){
    // Mirror the complete view basis. The reflected projection is also used
    // for lookup, so camera roll and portrait aspect ratios are preserved.
    const cam=this.mirrorCamera;
    cam.projectionMatrix.copy(camera.projectionMatrix);
    cam.position.copy(camera.position);
    cam.position.y*=-1;
    const dir=camera.getWorldDirection(new T.Vector3());
    dir.y*=-1;
    cam.up.set(0,1,0).applyQuaternion(camera.quaternion);
    cam.up.y*=-1;
    cam.lookAt(dir.add(cam.position));
    cam.updateMatrixWorld();
    this.reflectedVP.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
    this.sky.position.copy(cam.position);
    this.floor.visible=false;
    renderer.setRenderTarget(this.target);
    renderer.render(this.scene,cam);
    renderer.setRenderTarget(null);
    this.sky.position.copy(camera.position);
    this.floor.visible=true;
  }

  obj(parent,g,m,x,y,z) {
    const o=new T.Mesh(g,m);
    o.position.set(x,y,z); parent.add(o);
    return o;
  }

  // Bake static decoration by material. Keep independently animated props
  // out of the batch and preserve each prop's own culling volume.
  batch(parent){
    const groups=new Map();
    for(const child of parent.children.slice()){
      if(!child.isMesh)continue;
      child.updateMatrix();
      const g=child.geometry.index?child.geometry.toNonIndexed():child.geometry.clone();
      g.applyMatrix4(child.matrix);
      const material=child.material;
      if(!groups.has(material))groups.set(material,{position:[],normal:[],uv:[]});
      const attributes=groups.get(material);
      for(const key in attributes)attributes[key].push(...g.attributes[key].array);
      parent.remove(child);
      g.dispose();child.geometry.dispose();
    }
    for(const [material,attrs] of groups){
      const geometry=new T.BufferGeometry();
      for(const key in attrs)geometry.setAttribute(key,new T.Float32BufferAttribute(attrs[key],key==='uv'?2:3));
      this.obj(parent,geometry,material,0,0,0);
    }
  }

  pole(parent,a,b,r,mat,r2=r,n=9){
    const d=new T.Vector3(...b).sub(new T.Vector3(...a));
    const mesh=this.obj(parent,new T.CylinderGeometry(r2,r,d.length(),n),mat,...a);
    mesh.position.addScaledVector(d,.5);
    mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());
    return mesh;
  }

  makeHorizon(){
    const r=this.rnd;
    this.sky=new T.Mesh(new T.SphereGeometry(190,52,32),new T.ShaderMaterial({
      uniforms:this.common,side:T.BackSide,depthWrite:false,
      vertexShader:skyVS,fragmentShader:skyFS
    }));
    this.sky.renderOrder=-1000;
    this.sky.frustumCulled=false;
    this.scene.add(this.sky);
    // Layered ink-wash ridges. Midpoint displacement keeps the summit line
    // craggy even when viewed at narrow fields of view.
    for(let ring=0;ring<4;ring++) {
      const N=2048, heights=new Float32Array(N+1);
      for(let step=N/2;step>=1;step/=2)
        for(let i=step;i<N;i+=2*step)
          heights[i]=(heights[i-step]+heights[i+step])*.5+(r()-.5)*Math.pow(step/N,.67);
      const verts=[],colors=[],idx=[];
      const radius=147-ring*29;
      for(let j=0;j<=N;j++){
        const a=TAU*j/N;
        const valley=.047+.147*(1-Math.exp(-Math.pow(Math.sin(a-.09+ring*.038)*3.8,2)));
        const ridge=Math.sin(41*a+Math.cos(a*9)*1.7)+.5*Math.cos(a*111+ring*5)+.28*Math.sin(a*209);
        const h=(valley+.048*Math.sin(a*12+ring*5)+heights[j]*.48+.016*ridge+.003*r())*(.85-ring*.145);
        const height=radius*Math.max(.008,h);
        const top=new T.Color([0x345268,0x203c52,0x112337,0x071422][ring]);
        const base=new T.Color([0x86a4b0,0x73a1b2,0x547b8b,0x39576d][ring]);
        const blush=new T.Color(0xbc6058);
        for(let row=0;row<3;row++){
          const c=top.clone().lerp(base,row===0?1:row===1 ? 0.31:0);
          c.lerp(blush,Math.exp(-Math.abs(Math.sin(a-.134))*6)*(.47-.13*ring));
          c.multiplyScalar(.95+.03*Math.cos(a*119+ring)+.06*r());
          const dist=radius+row*3;
          verts.push(Math.sin(a)*dist,row===0?-1:row===1?height*.32:height,-Math.cos(a)*dist);
          colors.push(c.r,c.g,c.b);
          if(j&&row) {
            const k=j*3+row;
            idx.push(k-4,k-1,k,k-4,k,k-3);
          }
        }
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      geo.setIndex(idx);
      this.obj(this.scene,geo,new T.ShaderMaterial({
        uniforms:this.common,side:T.DoubleSide,vertexColors:true,
        vertexShader:`
          varying vec3 pigment,coord;
          void main(){
            pigment=color;coord=position;
            gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          }`,
        fragmentShader:`
          uniform sampler2D noiseMap;
          uniform float rage,time;
          varying vec3 pigment,coord;
          void main(){
            vec2 p=vec2(coord.x+.56*coord.z,coord.y);
            float peak=texture2D(noiseMap,p*.043).r;
            float ridges=texture2D(noiseMap,p*.18+peak*.15).r;
            float ink=texture2D(noiseMap,p*.59).r;
            float haze=texture2D(noiseMap,p*vec2(.016,.116)-vec2(time*.012,0.)).r;
            vec3 c=pigment*(.55+peak*.41+ridges*.31+.13*ink);
            c=mix(c,vec3(.46,.49,.54),.19*smoothstep(.33,.84,haze)*exp(-coord.y*.14));
            c=mix(c,c*vec3(1.41,.69,.65),rage*.71);
            gl_FragColor=vec4(c,1.);
            #include <colorspace_fragment>
          }`
      }),0,0,0);
    }
    this.farBank();
    // Migrating ravens, drawn as two articulated pinions against the moon.
    const flock=new T.BufferGeometry();
    const wings=new T.BufferAttribute(new Float32Array(21*18),3);
    flock.setAttribute('position',wings);
    const birds=this.obj(this.scene,flock,new T.MeshBasicMaterial({
      side:T.DoubleSide,color:0x22191e,fog:false,toneMapped:false
    }),0,0,0);
    birds.frustumCulled=false;
    this.dynamic.push(t=>{
      for(let i=0;i<21;i++){
        const x=(t*.82+Math.sin(i*76)*6+i*.26+20)%46-25;
        const y=6.8+Math.sin(i*4.1)*1.12+Math.sin(i*11.45+t*.51)*.56;
        const z=-30-Math.cos(i*65.57)*5;
        const k=.31+.093*Math.sin(i*177);
        const flap=Math.sin(i*33+t*5.6)*.43;
        for(let j=0;j<2;j++){
          const s=j?1:-1,id=i*6+j*3;
          wings.setXYZ(id,x,y,z);
          wings.setXYZ(id+1,x+s*k*.46,y+k*(.23+flap*.45),z-.1);
          wings.setXYZ(id+2,x+s*k,y+k*flap,z);
        }
      }
      wings.needsUpdate=true;
    });
  }

  farBank(){
    const r=this.rnd;
    const boat=new T.Group();
    boat.position.set(9.69,.058,-21.7);
    boat.scale.setScalar(1.13);
    this.scene.add(boat);
    const timber=new T.MeshBasicMaterial({color:0x201619,fog:false});
    const bamboo=new T.MeshBasicMaterial({color:0x785238,fog:false});
    const tar=new T.MeshBasicMaterial({color:0xffffff,fog:false,side:T.DoubleSide,
      map:paint(384,192,(g,w,h)=>{
        const grad=g.createLinearGradient(0,0,0,h);
        grad.addColorStop(0,'#080b10');grad.addColorStop(.55,'#35424b');grad.addColorStop(1,'#100f16');
        g.fillStyle=grad;g.fillRect(0,0,w,h);
        for(let y=0;y<h;y+=5){
          g.fillStyle='#04070683';g.fillRect(0,y,w,2);
        }
      })
    });
    const edge=x=>.336+.42*(x/3.04)**4;
    const beam=x=>.695*(1-(x/3.13)**4);
    // Built one strake at a time, tapering to the two raised stems.
    for(const side of [-1,1]){
      for(let j=0;j<24;j++){
        const x=-3+j*.25,y=x+.25;
        for(let k=0;k<4;k++){
          const pt=u=>[u,edge(u)-.145*k,side*beam(u)*(1-.14*k)];
          this.pole(boat,pt(x),pt(y),k===0?.038:.091,k===0?bamboo:timber);
        }
      }
      this.pole(boat,[side*2.51,.16,0],[side*3.16,.79,0],.086,timber,.056);
    }
    const arch=(x,angle)=>{
      const arc=Math.sin(angle),crown=Math.cos((x+.47)*1.46);
      return [x+.114*Math.sin(x*3.7)*arc,.422+(.884+.094*crown)*arc,.774*Math.cos(angle)];
    };
    const canvas=new T.PlaneGeometry(1,1,12,30),p=canvas.attributes.position;
    for(let i=0;i<p.count;i++)p.setXYZ(i,...arch((i%13)*.192-1.63,Math.floor(i/13)*Math.PI/30));
    this.obj(boat,canvas,tar,0,0,0);
    for(let i=0;i<7;i++)for(let j=0;j<16;j++){
      const pt=j=>arch(i*.384-1.63,j*Math.PI/16);
      this.pole(boat,pt(j),pt(j+1),.028,i%3?timber:bamboo,.028,6);
    }
    for(const a of [.15,.4,1.24,2.39])this.pole(boat,arch(-1.65,a),arch(.705,a),.021,timber);
    this.pole(boat,[1.89,.29,0],[1.72,2.19,0],.041,timber,.032);
    this.pole(boat,[1.47,2.01,0],[2.48,2.17,0],.033,timber,.023);
    this.pole(boat,[-1.73,.46,.56],[-3.31,.025,.664],.04,bamboo);
    this.pole(boat,[-2.48,.248,.62],[-3.49,-.012,.68],.073,timber,.105);
    this.pole(boat,[-2.82,.24,0],[-2.06,1.78,.017],.031,timber,.022);
    for(const x of [-1.64,.677]){
      this.pole(boat,[x,.322,.69],[x,.76,.69],.032,bamboo);
      this.pole(boat,[x,.328,-.69],[x,.78,-.69],.032,bamboo);
      this.pole(boat,[x,.67,-.73],[x,.67,.73],.023,timber);
    }
    for(const z of [-.49,.49]){
      this.pole(boat,[1.72,1.76,0],[2.53,.59,z],.011,bamboo);
      this.pole(boat,[-2.36,1.25,0],[-1.71,.44,z],.013,bamboo);
    }
    this.batch(boat);
    const lantern=new T.Group();boat.add(lantern);
    lantern.position.set(2.32,2.15,0);
    this.pole(lantern,[0,0,0],[0,-.74,0],.013,timber);
    this.obj(lantern,new T.SphereGeometry(.138,16,9),new T.MeshBasicMaterial({color:0xffdb87,fog:false,toneMapped:false}),0,-.49,0).scale.y=1.39;
    for(const y of [-.676,-.308])this.obj(lantern,new T.CylinderGeometry(.094,.091,.064,12),timber,0,y,0);
    const glow=halo(lantern,this.glow,0xff7d26,2.14,0,-.484,.022);
    halo(lantern,this.glow,0xffb02a,.74,0,-.493,.064);
    this.dynamic.push(t=>{
      boat.position.y=.073+.031*Math.sin(t*1.37);
      boat.rotation.set(.031*Math.cos(t*1.2),-.69+.041*Math.cos(t*.31),.014*Math.sin(t*1.9));
      lantern.rotation.z=.096*Math.sin(t*2.4);
      glow.material.opacity=.84+.13*Math.sin(t*11);
    });

    const torchPos=[], torches=[];
    for(let i=0;i<518;i++){
      const a=r()*TAU,d=38+r()*19;
      const x=Math.sin(a)*d,z=-Math.cos(a)*d;
      if (Math.abs(x)<6 && z<0) continue;
      const y=.56+r()*1.36+Math.sin(a*19)*.33;
      torchPos.push(x,y,z);
      torches.push(.9+r()*.1,.16+r()*.35,.06);
    }
    const lights=new T.BufferGeometry();
    lights.setAttribute('position',new T.Float32BufferAttribute(torchPos,3));
    lights.setAttribute('color',new T.Float32BufferAttribute(torches,3));
    for(const size of [.52,1.83]){
      this.scene.add(new T.Points(lights,new T.PointsMaterial({
        vertexColors:true,map:this.glow,size,depthWrite:false,blending:T.AdditiveBlending,
        fog:false,transparent:true,opacity:size>1 ? 0.45:1,toneMapped:false
      })));
    }

    // Cold mist drifts in layers at different speeds, with noisy fading edges.
    const mist=new T.ShaderMaterial({
      uniforms:this.common,transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,
      vertexShader:`
        varying vec2 st;
        varying vec3 P;
        void main(){
          st=uv;P=(modelMatrix*vec4(position,1.)).xyz;
          gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
        }`,
      fragmentShader:`
        varying vec2 st;
        varying vec3 P;
        uniform float time,rage;
        uniform sampler2D noiseMap;
        void main(){
          vec2 p=vec2(P.x+.47*P.z,P.y)*vec2(.033,.26);
          float large=texture2D(noiseMap,p-vec2(time*.021,0.)).r;
          float small=texture2D(noiseMap,p*2.43+large*.16-vec2(time*.039,.0)).r;
          float fog=smoothstep(.14,.87,.7*large+.3*small);
          float edge=sin(3.14159*st.x)*sin(3.14159*st.y);
          float depth=smoothstep(3.,13.,distance(P,cameraPosition));
          vec3 tint=mix(vec3(.49,.67,.774),vec3(.91,.376,.22),rage*.61);
          gl_FragColor=vec4(tint,edge*edge*fog*depth*.39);
        }`
    });
    for(let i=0;i<42;i++){
      const a=i*2.4,d=i<15?7+r()*8:24+r()*24;
      const m=this.obj(this.scene,new T.PlaneGeometry(d*(.84+r()),d*.1+r()*1.37),mist,Math.sin(a)*d,.31+r()*d*.046,Math.cos(a)*d);
      m.rotation.y=a;
      const x=m.position.x;
      this.dynamic.push(t=>m.position.x=x+Math.sin(t*.107+a)*3.2);
    }
  }

  reeds(){
    const r=this.rnd, count=2620;
    // Model a tuft once, with curved lance leaves, stalk and a pale panicle.
    const verts=[], colors=[],idx=[];
    function strip(points,shade){
      let start=verts.length/3;
      for(let i=0;i<points.length;i++){
        const [x,y,z,w]=points[i];
        verts.push(x-w,y,z,x+w,y,z);
        for(let j=0;j<2;j++) colors.push(...shade[i]);
        const k=start+i*2;
        if(i)idx.push(k-2,k-1,k,k,k-1,k+1);
      }
    }
    const a=[.05,.078,.088],b=[.28,.246,.172],c=[.71,.54,.32],d=[1.,.813,.56];
    strip([[0,0,0,.009],[.01,.52,0,.007],[.09,1,0,.005],[.15,1.27,0,.002]],[a,b,b,c]);
    strip([[.085,.96,0,.007],[.099,1.045,0,.028],[.134,1.18,0,.019],[.181,1.31,0,.001]],[b,c,d,d]);
    for(let j=0;j<6;j++){
      const t=j/6,x=.09+t*.065,y=1+t*.21,s=j%2?-1:1;
      strip([[x,y,0,.002],[x+.022+s*.021,y+.06,.006,.012],[x+.09+s*.067,y+.11,.011,0]],[c,d,c]);
    }
    for(let i=0;i<5;i++){
      const s=i%2?1:-1, h=.075+i*.096,f=1-i*.073;
      strip([[0,h,0,.009],[s*.08*f,h+.2,.01,.023],[s*.24*f,h+.34,.055,.013],[s*.35*f,h+.31+.1*r(),.085,0]],[a,b,b,c]);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.setIndex(idx);
    this.grassActors=[new T.Vector2(),new T.Vector2()];
    const mat=new T.ShaderMaterial({
      side:T.DoubleSide,vertexColors:true,uniforms:{...this.common,subjects:{value:this.grassActors}},
      vertexShader:`
        uniform float time;
        uniform vec2 subjects[2];
        float sight(vec2 here,vec2 target){
          vec2 ray=target-cameraPosition.xz;
          return length(here-cameraPosition.xz-ray*clamp(dot(here-cameraPosition.xz,ray)/(dot(ray,ray)+.0001),0.,1.));
        }
        varying vec3 shade;
        varying float dist;
        void main(){
          vec4 world=instanceMatrix*vec4(position,1.);
          vec2 foot=instanceMatrix[3].xz;
          float path=min(sight(foot,subjects[0]),sight(foot,subjects[1]));
          world.y*=.13+.87*smoothstep(.62,1.17,path);
          float gust=sin(world.x*.72+world.z*.4+time*1.65)+.44*sin(world.z*1.8+time*2.86);
          world.x+=(gust*.13+.22+.048*sin(time*4.1+foot.x*11.))*position.y*position.y;
          world.z+=.055*gust*position.y;
          dist=distance(cameraPosition,world.xyz);
          shade=color*instanceColor*(.77+.18*gust);
          shade+=vec3(.33,.16,.036)*smoothstep(.8,1.24,position.y)*(.53+.47*sin(foot.x*60.+gust));
          gl_Position=projectionMatrix*viewMatrix*world;
        }`,
      fragmentShader:`
        varying vec3 shade;
        varying float dist;
        void main(){
          if(dist<1.9)discard;
          gl_FragColor=vec4(mix(shade,vec3(.44,.52,.59),smoothstep(9.,37.,dist)*.82),1.);
        }`
    });
    const grass=new T.InstancedMesh(g,mat,count);
    const obj=new T.Object3D();
    for(let i=0;i<count;i++) {
      const angle=r()*4.87-2.435,rad=15+r()*12;
      let x=Math.sin(angle)*rad, z=Math.cos(angle)*rad;
      if(i<1290) {
        const s=i%2?-1:1;
        x=s*(4.4+r()*12);
        z=-5+r()*9+.9*Math.sin(x*1.7);
      }
      if(i<258) {
        const s=i%2?-1:1;
        x=s*(2.98+r()*1.85);
        z=2.7+r()*2.1;
      }
      obj.position.set(x,-.043,z);
      obj.rotation.y=r()*TAU;
      const scale=.36+r()**2*.98;
      obj.scale.set(.46+r()*.47,scale,1);obj.updateMatrix();
      grass.setMatrixAt(i,obj.matrix);
      const value=(.44+r()*.55)*(.5+.38*scale);
      grass.setColorAt(i,new T.Color(value,value*.96,value*.99));
    }
    this.scene.add(grass);
  }

  makeBanks(){
    const r=this.rnd;
    const flagMat=new T.MeshStandardMaterial({map:flagTexture(),color:0xbac4bf,side:T.DoubleSide,alphaTest:.46,roughness:.84});
    for(const [x,z,a,s] of [[-4.72,-1.58,.19,.94],[5.49,-2.46,-.22,.89],[-8,7,.48,.83],[11,9,-.21,.95],[-12,-9,.44,.83],[3,16,-.4,1.2]]){
      const flag=new T.Group();
      this.banks.add(flag);this.obstacles.push({mesh:flag,radius:1.17*s});
      flag.rotation.z=a;flag.rotation.y=.17;
      flag.position.set(x,0,z);flag.scale.setScalar(s);
      this.pole(flag,[0,-.2,0],[0,4.37,0],.066,this.wood,.037);
      this.pole(flag,[-.97,4.14,0],[.97,4.14,0],.038,this.brass);
      this.pole(flag,[0,4.27,0],[0,4.75,0],.106,this.brass,.003);
      const mesh=this.obj(flag,new T.PlaneGeometry(1.59,2.83,19,30),flagMat,0,2.68,.22);
      const p=mesh.geometry.attributes.position;
      const base=p.array.slice();
      this.dynamic.push(t=>{
        for(let i=0;i<p.count;i++){
          const X=base[i*3],Y=base[i*3+1],v=.5-Y/2.83;
          const w=Math.sin(v*8.3+X*3.2-t*3.6+z);
          p.setXYZ(i,X+v*(.63+.28*w),Y+v*.12*w,v*(.186*w+.075*Math.sin(10*X+t*2.4)));
        }
        p.needsUpdate=true;
        mesh.geometry.computeVertexNormals();
      });
      this.flames(flag,.86,1.59,.17,.23);
    }
    for(const [x,z] of [[-3.66,.48],[3.8,-.95],[-8.4,-5.3],[6.5,6.4],[-5.1,9.5]]) this.brazier(x,z);
    for(let i=0;i<25;i++){
      const a=i*2.45,d=5+r()*12,z=Math.cos(a)*d;
      let x=Math.sin(a)*d;
      if(z<0&&x>0&&x<6)x+=5.7;
      if(i%3===0){
        const shield=new T.Group();
        shield.position.set(x,.26,z);
        shield.rotation.set(-.32-r(),r()*2,.24);
        this.banks.add(shield);
        this.obj(shield,new T.CylinderGeometry(.49,.44,.09,16),this.iron,0,0,0).rotation.x=Math.PI*.5;
        this.obj(shield,new T.TorusGeometry(.46,.03,6,25),this.brass,0,0,.04);
        this.obj(shield,new T.SphereGeometry(.138,12,6),this.brass,0,0,.05);
      } else {
        const h=r()*1.48+.51;
        this.pole(this.banks,[x,-.1,z],[x+.5,h,z],.026,this.wood);
        this.pole(this.banks,[x+.5,h,z],[x+.58,h+.28,z],.077,this.brass,.004);
      }
    }
    const rocks=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),this.iron,1580);
    const transform=new T.Object3D();
    for(let i=0;i<rocks.count;i++){
      const a=r()*TAU,d=1+r()*21;
      const scale=i<300 ? 0.09+r()*.51:.012+.088*r()**3;
      transform.position.set(Math.cos(a)*d,-.18*scale,Math.sin(a)*d);
      if(i<300) transform.position.x+=(transform.position.x<0?-1:1)*5;
      transform.scale.set(scale,scale*.36,scale*1.28);
      transform.rotation.set(r()*.45,r()*6,r()*.37);
      transform.updateMatrix();rocks.setMatrixAt(i,transform.matrix);
    }
    this.batch(this.banks);
    this.banks.add(rocks);
  }

  brazier(x,z){
    const pot=new T.Group();pot.position.set(x,0,z);this.banks.add(pot);this.obstacles.push({mesh:pot,radius:.89});
    for(let j=0;j<3;j++){
      const c=Math.cos(TAU*j/3),s=Math.sin(TAU*j/3);
      this.pole(pot,[.34*c,0,.34*s],[.21*c,.96,.21*s],.046,this.brass,.063);
      this.pole(pot,[.34*c,.98,.34*s],[.46*c,1.39,.46*s],.033,this.brass,.004);
    }
    this.obj(pot,new T.CylinderGeometry(.42,.24,.32,14),this.iron,0,.98,0);
    for(const [y,r] of [[.33,.307],[.86,.278],[1.13,.42],[1.055,.379]]){
      this.obj(pot,new T.TorusGeometry(r,.023,6,19),this.brass,0,y,0).rotation.x=Math.PI/2;
    }
    for(let i=0;i<12;i++){
      const a=i*TAU/12;
      this.obj(pot,new T.OctahedronGeometry(.059),this.brass,.355*Math.cos(a),.987,.355*Math.sin(a)).scale.y=1.38;
    }
    for(let j=0;j<3;j++){
      const a=j*TAU/3;
      this.obj(pot,new T.TorusGeometry(.077,.014,5,13),this.brass,.393*Math.cos(a),.955,.393*Math.sin(a)).rotation.y=Math.PI/2-a;
      this.obj(pot,new T.CylinderGeometry(.065,.089,.093,10),this.brass,.334*Math.cos(a),.045,.334*Math.sin(a));
    }
    this.batch(pot);
    this.flames(pot,0,1.17,0,1);
    const lamp=new T.PointLight(0xff7824,12,7,1.65);
    lamp.position.set(x,1.48,z);
    this.scene.add(lamp);
    this.lamps.push(lamp);
  }

  flames(parent,x,y,z,s){
    const r=this.rnd;
    const fire=new T.Group();
    parent.add(fire);
    fire.position.set(x,y,z);fire.scale.setScalar(s);
    const aura=halo(fire,this.glow,0xff5213,3.6,0,.31,0,.66);
    halo(fire,this.glow,0xff7721,1.42,0,.21,0,.8);
    const plume=new T.ShaderMaterial({
      uniforms:this.common,transparent:true,depthWrite:false,side:T.DoubleSide,
      blending:T.AdditiveBlending,
      vertexShader:`
        varying vec2 vUv;
        void main(){
          vUv=uv;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        uniform sampler2D noiseMap;
        uniform float time;
        varying vec2 vUv;
        void main(){
          vec2 st=vUv;
          float a=texture2D(noiseMap,st*vec2(.76,.59)-vec2(time*.11,time*.8)).r;
          float b=texture2D(noiseMap,st*vec2(2.2,1.4)-vec2(time*.16,time*1.2)).r;
          float fire=1.-st.y*1.05-abs(st.x-.47-.14*st.y+.12*(a-.5))*1.9+(a-.57)*.74+(b-.51)*.34;
          vec3 c=mix(vec3(1.,.088,.01),vec3(1.,.68,.19),smoothstep(.02,.62,fire));
          gl_FragColor=vec4(c,smoothstep(.045,.346,fire)*smoothstep(.02,.114,st.y)*.66);
        }`
    });
    for(let j=0;j<3;j++){
      const flame=this.obj(fire,new T.PlaneGeometry(.88-.08*j,1.39-.166*j),plume,.055*j,.513-.071*j,0);
      flame.rotation.y=j*2.11;
      this.dynamic.push(t=>flame.scale.y=.93+.07*Math.sin(t*9+j*1.7+x));
    }
    const p=new T.BufferAttribute(new Float32Array(38*3),3);
    const geo=new T.BufferGeometry().setAttribute('position',p);
    const motes=new T.Points(geo,new T.PointsMaterial({map:this.glow,color:0xff9b37,size:.088,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
    fire.add(motes);
    const seed=Array.from({length:p.count},r);
    this.dynamic.push(t=>{
      aura.material.opacity=.78+.093*Math.sin(t*13+z)+.04*Math.cos(t*31);
      for(let i=0;i<p.count;i++){
        const age=(t*(.29+.49*seed[i])+i*.21)%1;
        p.setXYZ(i,(seed[i]-.5)*.58+age*age*.87+Math.sin(i+age*9)*.13,age*2.35,Math.cos(i)*.3);
      }
      p.needsUpdate=true;
    });
  }

  update(t,dt,rage,player,boss){
    this.time.value=t;this.rage.value=rage;
    this.scene.fog.color.setHex(0x83919d).lerp(new T.Color(0xad524b),rage*.85);
    this.actors[0].set(player.root.visible?player.position().x:999,player.position().z);
    for(const [index,actor] of [player,boss].entries()){
      for(const [i,side] of actor.sides.entries()){
        const point=this.soles[index*2+i];
        side.foot.getWorldPosition(point);
        if(!actor.root.visible)point.y=100;
      }
    }
    this.actors[1].set(boss.position().x,boss.position().z);
    this.grassActors[0].copy(this.actors[0]);this.grassActors[1].copy(this.actors[1]);
    for(const w of this.wakes) {
      w.z+=dt*1.44;w.w=Math.max(0,w.w-dt*1.05);
    }
    this.lamps.forEach((l,i)=>l.intensity=13+2*Math.sin(i+t*12)+1.34*Math.cos(i*7+t*31));
    this.dynamic.forEach(fn=>fn(t));
  }
}
