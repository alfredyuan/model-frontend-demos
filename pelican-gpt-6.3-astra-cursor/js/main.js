import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {createWorld} from './world.js';
import {createRider} from './rider.js';
import {createAudio,createEffects} from './fx.js';

const $=id=>document.getElementById(id);
const canvas=$('view');
const scene=new T.Scene(), camera=new T.PerspectiveCamera(36,1,.075,240);
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
scene.fog=new T.FogExp2(0xffcb99,.016);
const hemi=new T.HemisphereLight(), key=new T.DirectionalLight(), rim=new T.DirectionalLight();
scene.add(hemi,key,rim);
key.position.set(4.7,6.6,4.5);
key.castShadow=true;
const mobile=matchMedia('(pointer:coarse)').matches;
key.shadow.mapSize.setScalar(mobile?1024:1536);
Object.assign(key.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.1,far:21});
key.shadow.camera.updateProjectionMatrix();
key.shadow.bias=-.00034;
key.shadow.normalBias=.012;
rim.position.set(-4,2,-5.4);
const look=[
  [0xfff5de,0xbce4ff,0xffd4ae,0xfff9d3,0xa7d9ec,2.12,1.68,.84],
  [0xffe6c3,0xfff5fd,0xf9c3c0,0xffb94b,0xffbfac,2.02,1.64,2.25],
  [0xc2d3ff,0xa3bbff,0xc28baf,0x96e4ff,0x505389,1.48,.91,2.04]
].map(row=>row.map((v,i)=>i<5?new T.Color(v):v));
const weights=[0,1,0], tmp=new T.Color();
let timeMode=1;
function lighting(dt) {
  weights.forEach((v,i)=>{weights[i]=T.MathUtils.damp(v,Number(timeMode===i),3.25,dt);});
  [key.color,hemi.color,hemi.groundColor,rim.color,scene.fog.color].forEach((c,i)=>{
    c.setRGB(0,0,0);
    weights.forEach((w,k)=>c.add(tmp.copy(look[k][i]).multiplyScalar(w)));
  });
  [key,hemi,rim].forEach((l,i)=>{l.intensity=weights.reduce((sum,w,k)=>sum+w*look[k][i+5],0);});
}
const world=createWorld(scene), rider=createRider(scene);
const fx=createEffects(scene,rider.catchPoint), sound=createAudio();

const controls=new OrbitControls(camera,canvas);
controls.enablePan=false;
controls.enableDamping=true;
controls.dampingFactor=.095;
controls.rotateSpeed=.53;
controls.zoomSpeed=.78;
controls.minDistance=3.55;
controls.maxDistance=13.2;
controls.maxPolarAngle=Math.PI*.524;
controls.minPolarAngle=.105;
controls.touches.TWO=T.TOUCH.DOLLY_ROTATE;
const cameraNames=['经典三分之四','侧面明信片','车头特写','环绕航拍'];
let shot=0, narrow=0, transition, orbiting=false, followY=0;
const offset=new T.Vector3(), spherical=new T.Spherical();
function moveCamera(instant=false) {
  // Fit both the height of the bird and the width of the pennant-to-bill span.
  const presets=[
    [.39,.104,9.25,0,1.79-.23*narrow],
    [0,.075,9.55,-.106,1.78-.23*narrow],
    [.94,.109,5.66,.354,2.26-.12*narrow],
    [.68,.49,11.4,0,1.42]
  ];
  const [az,elev,r,x,y]=presets[shot];
  const from=controls.target.clone();
  const start=new T.Spherical().setFromVector3(offset.subVectors(camera.position,from));
  from.y-=followY;
  const turn=Math.atan2(Math.sin(az-start.theta),Math.cos(az-start.theta));
  transition={t:instant?1:0,start,from,to:new T.Vector3(x,y,0),turn,r,phi:Math.PI/2-elev};
  orbiting=shot===3;
}
controls.addEventListener('start',()=>{transition=null;orbiting=false;});
function updateCamera(dt,lift,paused) {
  controls.target.y-=followY;
  camera.position.y-=followY;
  if(transition) {
    const q=transition;
    q.t=Math.min(1,q.t+dt/1.05);
    const a=T.MathUtils.smootherstep(q.t,0,1);
    spherical.set(T.MathUtils.lerp(q.start.radius,q.r,a),T.MathUtils.lerp(q.start.phi,q.phi,a),q.start.theta+q.turn*a);
    controls.target.lerpVectors(q.from,q.to,a);
    camera.position.setFromSpherical(spherical).add(controls.target);
    if(q.t>=1) transition=null;
  } else if(orbiting&&!paused) {
    spherical.setFromVector3(offset.subVectors(camera.position,controls.target));
    spherical.theta+=dt*.24;
    camera.position.setFromSpherical(spherical).add(controls.target);
  }
  followY=lift*.57;
  controls.target.y+=followY;
  camera.position.y+=followY;
  controls.update();
}
function resize() {
  const w=canvas.clientWidth,h=canvas.clientHeight;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  renderer.setSize(w,h,false);
  camera.aspect=w/h;
  // Reserve room for the actual controls, including Android landscape insets.
  const available=document.querySelector('.dock').getBoundingClientRect().top/h;
  const fit=Math.max(1,.78/camera.aspect,.335/Math.max(.19,available-.49));
  camera.fov=2*T.MathUtils.radToDeg(Math.atan(Math.tan(Math.PI/10)*fit));
  camera.updateProjectionMatrix();
  narrow=1-T.MathUtils.smoothstep(camera.aspect,.62,1.38);
  moveCamera(true);
}
window.addEventListener('resize',resize);
resize();

let t=0, distance=0, rate=1, speed=4.5, fishCount=0, paused=false;
let bellAt=-10, jumpAt=-10, tossAt=-10, jumping=false, feeding=false, toastTimer;
const name=['晴朗海风','加州日落','星空夜航'];
function toast(text) {
  const label=$('toast');
  label.textContent=text;
  label.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>label.classList.remove('show'),1450);
}
function icon(id,key) {
  $(id).querySelector('use').setAttribute('href','#'+key);
}
function updateStats() {
  const write=(id,value)=>{
    const el=$(id);
    if(el.textContent!==value) el.textContent=value;
  };
  write('velocity',paused?'0.0':(speed*3.6).toFixed(1));
  write('distance',distance<1000?String(Math.floor(distance)):(distance/1000).toFixed(2));
  write('unit',distance<1000?'m':'km');
  write('caught',String(fishCount));
}
function setPaused(value) {
  paused=value;
  sound.pause(paused);
  $('pause').setAttribute('aria-label',paused?'继续':'暂停');
  icon('pause',paused?'playIcon':'pauseIcon');
  updateStats();
}
$('speed').oninput=event=>{
  rate=Number(event.target.value);
  event.target.style.setProperty('--progress',`${100*(rate-.4)/2.1}%`);
  $('rate').textContent=rate.toFixed(1)+'×';
};
$('pause').onclick=()=>setPaused(!paused);
function action(id,fn) {
  $(id).onclick=()=>{
    if(paused) setPaused(false);
    fn();
  };
}
action('bell',()=>{bellAt=t;sound.bell();});
action('jump',()=>{
  if(jumping) return;
  jumpAt=t;jumping=true;sound.jump();
});
action('feed',()=>{
  if(feeding||t-tossAt<1.22) return;
  tossAt=t;feeding=true;sound.toss();
});
$('time').onclick=()=>{
  timeMode=(timeMode+1)%3;
  $('time').querySelector('span').textContent=['白天','日落','夜晚'][timeMode];
  icon('time',['dayIcon','sunsetIcon','nightIcon'][timeMode]);
  toast(name[timeMode]);
};
$('camera').onclick=()=>{
  shot=(shot+1)%cameraNames.length;moveCamera();toast(cameraNames[shot]);
};
function soundStatus(enabled) {
  $('sound').setAttribute('aria-pressed',String(enabled));
  $('sound').title=enabled?'关闭音效':'打开音效';
  icon('sound',enabled?'soundOn':'soundOff');
}
soundStatus(true);
$('sound').onclick=()=>soundStatus(sound.toggle());
window.addEventListener('pointerdown',sound.unlock,{passive:true});
window.addEventListener('keydown',event=>{
  if(event.repeat||event.altKey||event.ctrlKey||event.metaKey) return;
  sound.unlock();
  const id={Space:'pause',KeyJ:'jump',KeyB:'bell',KeyF:'feed',KeyC:'camera'}[event.code];
  if(!id||(event.code==='Space'&&event.target.tagName==='BUTTON')) return;
  event.preventDefault();$(id).click();
});

let last=performance.now();
function draw(now) {
  const dt=Math.min(.1,Math.max(0,(now-last)/1000));
  last=now;
  const step=paused?0:dt;
  t+=step;
  const v=speed;
  speed=T.MathUtils.damp(speed,4.5*rate,7.5,step);
  distance+=(v+speed)*.5*step;
  const jump=Math.min(1,(t-jumpAt)/1.14), lift=4*jump*(1-jump);
  if(jumping&&jump===1) {jumping=false;fx.land();sound.land();}
  const since=t-tossAt, caught=feeding&&since>=.91;
  if(caught) {
    feeding=false;
    fishCount++;sound.gulp();toast('接住啦！  +1');
  }
  const smooth=T.MathUtils.smoothstep;
  const ringTime=t-bellAt;
  if(ringTime>=.44 && ringTime-step<.44) sound.call();
  const chirp=.48*smooth(ringTime,.38,.48)*(1-smooth(ringTime,.55,.73));
  const open=Math.max(chirp,smooth(since,.19,.65)*(1-smooth(since,.92,1.19)));
  lighting(dt);
  world(t,distance,weights,narrow);
  rider.update({t,distance,lift,open,ringTime,light:weights[2]+.14*weights[1]});
  fx.update(step,speed,lift,feeding||caught?since/.91:-1,caught);
  if(Math.abs(speed-v)>.00001) sound.speed(speed);
  updateStats();
  updateCamera(dt,lift,paused);
  renderer.render(scene,camera);
  requestAnimationFrame(draw);
}
draw(last);
