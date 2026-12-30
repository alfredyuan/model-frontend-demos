import * as T from '../vendor/three.module.js';
import {Arena, randomStream} from './arena.js';
import {Warrior} from './characters.js';
import {Duel} from './combat.js';
import {MOVES} from './boss_ai.js';
import {Effects} from './vfx.js';
import {RiverScore} from './audio.js';

const $=id=>document.getElementById(id);
const errors=[];
window.addEventListener('error',e=>errors.push(e.message || 'resource'));
window.addEventListener('unhandledrejection',e=>errors.push(String(e.reason)));

// Original brush lettering. Stroke knots specify x, y and pressure. Scattered
// bristles give the trailing edge dry ink without requiring an installed font.
function letterTitle(){
  const canvas=$('calligraphy'),c=canvas.getContext('2d'),r=randomStream(202);
  const glyphs=[
    [
      [[54,1,2],[57,8,15],[48,16,8],[33,23,.2]],
      [[28,26,1],[41,24,6],[65,17,7],[70,20,13],[64,30,9],[56,43,12],[46,37,.4]],
      [[24,20,1],[27,28,10],[22,48,9],[19,57,12],[35,54,7],[76,47,7],[83,52,14],[76,72,10],[66,92,15],[50,81,1],[46,77,.1]],
      [[1,76,.2],[9,76,9],[27,71,8],[58,65,6],[66,65,.1]]
    ],[
      [[11,12,.2],[23,17,10],[27,25,9],[15,24,.1]],
      [[2,36,.1],[13,39,11],[20,44,4],[11,46,.2]],
      [[3,68,.1],[13,73,9],[18,85,14],[21,68,7],[38,36,.1]],
      [[35,31,.1],[46,32,8],[73,24,7],[90,22,.3]],
      [[60,30,5],[63,34,13],[56,68,9],[53,74,1]],
      [[24,80,.1],[35,80,10],[52,75,7],[82,71,9],[97,72,6],[101,75,.1]]
    ],[
      [[3,25,.1],[13,25,8],[34,18,6],[45,18,.3]],
      [[23,25,7],[23,31,10],[13,50,5],[3,61,.2]],
      [[17,45,3],[36,39,8],[33,48,9],[22,71,8],[4,89,1]],
      [[9,54,.4],[20,58,8],[25,65,1]],
      [[39,38,.2],[46,38,6],[75,26,6],[88,24,.1]],
      [[35,55,.2],[47,54,7],[82,41,7],[96,40,.1]],
      [[48,4,.2],[56,11,13],[58,32,9],[65,60,10],[77,78,11],[93,88,14],[96,64,.3]],
      [[78,49,.2],[81,54,10],[67,69,8],[48,81,5],[28,86,.2]],
      [[69,7,.3],[81,11,10],[84,18,3],[74,17,.3]]
    ],[
      [[23,11,.1],[30,22,11],[28,48,9],[21,71,7],[3,96,.2]],
      [[29,19,.5],[45,16,6],[70,10,9],[76,15,13],[74,41,9],[74,80,10],[69,94,14],[49,80,.2]],
      [[29,42,.2],[37,43,8],[58,36,6],[65,36,.2]],
      [[24,62,.2],[35,63,8],[55,56,7],[64,56,.2]]
    ]
  ];
  const scale=4.18;
  c.setTransform(scale,0,0,scale,19,35);
  for(const [index,strokes] of glyphs.entries()){
    c.save();c.translate([7,102,207,320][index],[6,3,1,-1][index]);
    c.transform(1,-.054,-.092,1.05,0,0);
    for(const stroke of strokes){
      const spline=new T.CatmullRomCurve3(stroke.map(pt=>new T.Vector3(...pt)),false,'catmullrom',.32);
      const samples=spline.getPoints(74);
      // A cut brush turns with the stroke while retaining its chisel angle.
      const nib=samples.map((p,i)=>{
        const tangent=samples[Math.min(74,i+2)].clone().sub(samples[Math.max(0,i-2)]);
        const a=Math.atan2(tangent.y,tangent.x);
        return {x:Math.sin(a),y:-Math.cos(a)};
      });
      for(let j=0;j<100;j++){
        const side=(j/99-.5),seed=r()*5;
        const split=Math.abs(side)>.358;
        const start=split?Math.floor(r()*7):0, end=split?74-Math.floor(r()*15):74;
        c.beginPath();
        c.lineCap='round';
        c.lineWidth=split ? 0.16+r()*.43:.39+r()*.71;
        c.strokeStyle='rgba(255,255,255,'+(.46+.54*r())+')';
        for(let i=start;i<=end;i++) {
          const point=samples[i], pressure=Math.max(.06,point.z);
          const d=side*pressure*(split?1.15:1.045);
          const wiggle=(r()-.5)*.35+.31*Math.sin(i*.39+seed);
          const x=point.x+d*(nib[i].x+.45)+wiggle*.52;
          const y=point.y+d*(nib[i].y-.21)+wiggle*.48;
          if(i===start || (split && r()<.13))c.moveTo(x,y);
          else c.lineTo(x,y);
        }
        c.stroke();
      }
    }
    c.restore();
  }
  c.resetTransform();
  const ink=c.getImageData(0,0,canvas.width,canvas.height);
  for(let i=0;i<ink.data.length;i+=4){
    if(!ink.data[i+3])continue;
    const y=i/4/canvas.width/canvas.height;
    const tooth=(r()-.46)*21-12*Math.sin(i*.000043)**2;
    ink.data[i]=265-14*y+tooth;
    ink.data[i+1]=254-44*y+tooth;
    ink.data[i+2]=222-71*y+tooth;
    if(r()<.021)ink.data[i+3]*=.36;
  }
  c.putImageData(ink,0,0);
}
letterTitle();

// Dry brush pressure, ink breaks and varying bristle lengths are shared
// by the warning glyph, the combat callout and the title's red silk wash.
function brushwork(){
  const r=randomStream(152),c=$('danger').getContext('2d');
  c.setTransform(2.83,-.16,-.27,2.91,31,24);
  const paths=[
    [[38,1,1],[39,7,13],[29,20,8],[8,34,.1]],
    [[33,16,1],[43,16,7],[63,10,8],[68,13,13],[59,24,6],[50,33,.1]],
    [[23,33,.2],[34,35,8],[63,29,6],[86,25,8],[97,28,.1]],
    [[25,33,4],[27,42,12],[18,67,7],[1,85,.1]],
    [[37,49,.1],[47,48,8],[66,43,9],[71,46,11],[64,64,9],[54,59,.1]],
    [[36,47,.2],[39,52,11],[35,79,11],[43,87,10],[71,86,11],[86,81,14],[86,63,.1]]
  ];
  for(const knots of paths){
    const points=new T.CatmullRomCurve3(knots.map(k=>new T.Vector3(...k)),false,'catmullrom',.39).getPoints(64);
    for(let i=0;i<45;i++){
      c.beginPath();const w=i/44-.5;
      c.lineWidth=.28+r()*.68;
      c.strokeStyle=i%4?'#ff4229':'#ff9780';
      for(let j=0;j<=64;j++){
        const p=points[j],d=points[Math.min(64,j+1)].clone().sub(points[Math.max(j-1,0)]);
        const a=Math.atan2(d.y,d.x);
        const x=p.x+(Math.sin(a)+.21)*w*p.z+r()*.45,y=p.y-Math.cos(a)*w*p.z;
        if(!j||r()<.065)c.moveTo(x,y);else c.lineTo(x,y);
      }
      c.stroke();
    }
  }
  const wash=document.createElement('canvas');
  wash.width=900;wash.height=150;
  const ink=wash.getContext('2d');
  for(let i=0;i<1680;i++){
    ink.strokeStyle='rgba(255,255,255,'+(.07+r()*.31)+')';
    const y=9+131*r(),s=Math.abs(y-75);
    ink.lineWidth=.3+r()*1.83;
    ink.beginPath();ink.moveTo(4+r()*153+s*.99,y+4);
    ink.quadraticCurveTo(260+r()*360,y-7*r(),900-r()*174-s*.63,y-3+r()*7);
    ink.stroke();
  }
  document.documentElement.style.setProperty('--ink','url('+wash.toDataURL()+')');
}
brushwork();

const canvas=$('world');
const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false});
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.04;
renderer.outputColorSpace=T.SRGBColorSpace;
renderer.debug.onShaderError=(gl,program,vertex,fragment)=>{
  const log=[gl.getProgramInfoLog(program),gl.getShaderInfoLog(vertex),gl.getShaderInfoLog(fragment)].join(' ');
  errors.push(log);console.error(log);
};
const camera=new T.PerspectiveCamera(42,innerWidth/innerHeight,.043,224);
const scene=new T.Scene();
const arena=new Arena(scene);
const enemy=new Warrior(true,arena),hero=new Warrior(false,arena);
scene.add(hero.root,enemy.root);
const fx=new Effects(scene,arena),audio=new RiverScore();
const duel=new Duel({hero,enemy,fx,audio,arena,camera});
const {player,boss}=duel;
const dtMax=1/90;
let clock=0,manual=false,paused=false,still=false;
let lastTime=performance.now(),fps=0,count=0,fpsSince=lastTime,frame=0;
const scale=Math.min(devicePixelRatio,2);
let forceReflection=true,previousScreen='';
const keys=new Set(),stick={x:0,y:0};
const clamp=T.MathUtils.clamp;

function resize(){
  camera.aspect=innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(scale);
  renderer.setSize(innerWidth,innerHeight,false);
  arena.target.setSize(Math.round(innerWidth*.55),Math.round(innerHeight*.55));
  forceReflection=true;
  if(duel.state==='title')duel.camera.title(clock);
  else duel.camera.follow(duel,0,true);
}
resize();
window.addEventListener('resize',resize);
function clearInput(){
  keys.clear();stick.x=stick.y=0;
  $('stick').firstElementChild.style.transform='';
  duel.release();duel.steer(0,0);duel.buffer=null;
  document.querySelectorAll('#touch .down').forEach(el=>el.classList.remove('down'));
}
function guide(open){
  manual=open;
  $('guide').setAttribute('aria-expanded',String(open));
  $('manual').hidden=!open;
  clearInput();
}
function screen(){
  if(previousScreen===duel.state)return;
  previousScreen=duel.state;
  document.body.classList.remove('cinema','execution');
  document.body.dataset.screen=duel.state;
  // A fading title or defeat button must relinquish hit testing immediately.
  $('ending').inert=!['victory','death'].includes(duel.state);
  $('cover').inert=duel.state!=='title';
  $('hud').inert=duel.state!=='battle';
  if(duel.state==='death'||duel.state==='victory'){
    $('ending').querySelector('h2').textContent=duel.state==='death'?'力竭身陨':'霸王伏诛';
    const time=Math.floor(duel.stats.time);
    $('elapsed').textContent=String(Math.floor(time/60)).padStart(2,'0')+':'+String(time%60).padStart(2,'0');
    $('parries').textContent=duel.stats.parries;
    $('executions').textContent=duel.stats.ripostes;
    clearInput();
  }
  $('demo').firstElementChild.nextElementSibling.textContent=duel.auto && duel.state==='battle'?'接管战斗':'演武演示';
}
function startBattle(auto=false,pan=false){
  const title=duel.state==='title';
  guide(false);still=false;paused=false;
  duel.reset(auto);
  if(title && pan)duel.camera.startPan();
  else duel.camera.follow(duel,0,true);
  forceReflection=true;previousScreen='';
  lastTime=performance.now();
  screen();hud();
}
function startFromClick(auto=false){
  audio.unlock();audio.play('draw');
  startBattle(auto,true);
}
function takeControl(){
  still=false;
  if(duel.auto){
    duel.auto=false;clearInput();
    previousScreen='';screen();
  }
}
$('start').onclick=()=>startFromClick();
$('retry').onclick=()=>startFromClick();
$('guide').onclick=()=>guide(!manual);
$('close').onclick=()=>guide(false);
$('demo').onclick=()=>{
  if(duel.auto && duel.state==='battle'){takeControl();guide(false);}
  else startFromClick(true);
};
$('audio').onclick=()=>{
  const enabled=audio.toggle();
  $('audio').setAttribute('aria-pressed',String(enabled));
  $('audio').querySelector('use').setAttribute('href',enabled?'#sound':'#silent');
  if(enabled)audio.play('draw');
};
function action(name){
  if(manual||duel.state!=='battle')return;
  takeControl();
  audio.unlock();
  duel.press(name);
}
$('drink').onclick=()=>action('drink');

const actions={KeyJ:'light',KeyK:'heavy',KeyL:'block',KeyR:'drink',KeyH:'drink',Space:'roll',Tab:'lock',KeyQ:'lock'};
const movement=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
document.addEventListener('keydown',event=>{
  if(event.metaKey||event.ctrlKey||event.altKey)return;
  const code=event.code;
  if(code==='Escape'){guide(!manual);return;}
  if(manual)return;
  if(duel.state!=='battle'){
    if(code==='Enter'&&!event.repeat){
      event.preventDefault();startFromClick();
    }
    return;
  }
  if(actions[code]||movement.includes(code)) {
    event.preventDefault();
    if(event.repeat)return;
    takeControl();keys.add(code);
    updateStick();
    if(actions[code])action(actions[code]);
  }
});
document.addEventListener('keyup',event=>{
  keys.delete(event.code);
  if(event.code==='KeyL')duel.release();
});
function updateStick(){
  if(duel.auto)return;
  const pressed=(a,b)=>Number(keys.has(a)||keys.has(b));
  const x=stick.x+pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft');
  const y=stick.y+pressed('KeyW','ArrowUp')-pressed('KeyS','ArrowDown');
  duel.steer(x,y);
}
window.addEventListener('blur',clearInput);
document.addEventListener('visibilitychange',()=>{clearInput();lastTime=performance.now();});
window.addEventListener('contextmenu',e=>e.preventDefault());

let drag=null;
canvas.addEventListener('pointerdown',e=>{
  if(manual){guide(false);return;}
  if(duel.state!=='battle')return;
  canvas.setPointerCapture(e.pointerId);
  if(e.button===2){action('block');return;}
  if(!duel.lock)drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
  else if(e.button===0&&e.pointerType==='mouse')action(e.shiftKey?'heavy':'light');
});
canvas.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(Math.abs(dx)+Math.abs(dy)>3 || drag.moved){
    duel.camera.yaw-=dx*.005;
    duel.camera.pitch=clamp(duel.camera.pitch+dy*.003,-.31,.37);
    drag={id:drag.id,x:e.clientX,y:e.clientY,moved:true};
  }
});
canvas.addEventListener('pointerup',e=>{
  if(e.button===2)duel.release();
  if(drag?.id===e.pointerId){
    if(!drag.moved&&e.pointerType==='mouse')action(e.shiftKey?'heavy':'light');
    drag=null;
  }
});
canvas.addEventListener('pointercancel',()=>{drag=null;duel.release();});
for(const btn of document.querySelectorAll('#touch button')){
  btn.addEventListener('pointerdown',e=>{
    e.preventDefault();
    btn.setPointerCapture(e.pointerId);
    btn.classList.add('down');
    updateStick();action(btn.dataset.action);
  });
  btn.addEventListener('lostpointercapture',()=>{
    btn.classList.remove('down');
    if(btn.dataset.action==='block')duel.release();
  });
}
let stickId=null;
function moveStick(e){
  if(e.pointerId!==stickId)return;
  const rect=$('stick').getBoundingClientRect();
  const x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2;
  const radius=rect.width*.32,amount=Math.max(radius,Math.hypot(x,y));
  stick.x=x/amount;stick.y=-y/amount;
  $('stick').firstElementChild.style.transform='translate('+stick.x*radius+'px,'+(-stick.y*radius)+'px)';
  updateStick();
}
$('stick').addEventListener('pointerdown',e=>{
  takeControl();stickId=e.pointerId;
  $('stick').setPointerCapture(stickId);moveStick(e);
});
$('stick').addEventListener('pointermove',moveStick);
$('stick').addEventListener('lostpointercapture',()=>{
  stickId=null;stick.x=stick.y=0;$('stick').firstElementChild.style.transform='';updateStick();
});

function meter(id,amount){
  $(id).style.transform='scaleX('+clamp(amount,0,1).toFixed(4)+')';
}
function hud(){
  screen();
  $('damage').style.opacity=duel.damageTint;
  if(duel.state!=='battle')return;
  for(const id of ['hp','hpLoss'])meter(id,player.hp/player.maxHp);
  for(const id of ['bossHp','bossLoss'])meter(id,boss.hp/boss.maxHp);
  meter('stamina',player.stamina/100);
  meter('posture',boss.posture/100);
  meter('strain',player.posture/100);
  $('strain').parentElement.style.opacity=player.posture?1:0;
  if($('flasks').textContent!==String(player.flasks))$('flasks').textContent=player.flasks;
  const casting=boss.action==='transform';
  const open=boss.action==='stagger';
  document.body.classList.toggle('cinema',casting);
  document.body.classList.toggle('execution',duel.execution);
  $('posture').parentElement.classList.toggle('critical',boss.posture>=82);
  $('measures').dataset.left=player.flasks;
  const danger=boss.redWarning&&boss.beats.some(beat=>beat.red&&boss.time>=beat.wind&&boss.time<beat.at);
  $('danger').classList.toggle('show',danger);
  const q=boss.actor.target.getWorldPosition(new T.Vector3()).project(camera);
  if(danger){
    const nearCenter=Math.abs(q.x)<.28;
    $('danger').style.left=nearCenter?(q.x>=0?'37%':'63%'):'50%';
  }
  $('reticle').style.display=(duel.lock||open)&&!duel.execution&&!casting&&q.z<1&&q.z>-1?'block':'none';
  $('reticle').classList.toggle('open',open);
  $('reticle').style.left=(q.x*.5+.5)*100+'%';
  $('reticle').style.top=(.5-q.y*.5)*100+'%';
  const move=boss.move && boss.beats.some(beat=>!beat.landed&&beat.until>boss.time);
  const msg=duel.shoutTime>0?duel.shout:move?boss.move.title:'';
  if($('cue').textContent!==msg)$('cue').textContent=msg;
  $('cue').style.opacity=msg && !casting && !duel.execution?'1':'0';
  const crop=casting?Math.min(1,boss.time*3.6,(2.2-boss.time)*3.6):0;
  $('cinematic').style.opacity=Math.max(0,2*crop-1);
  $('letterbox').style.setProperty('--crop',crop);
  const toggle=$('touch').querySelector('[data-action="lock"]');
  toggle.classList.toggle('locked',duel.lock);
}

function simulate(dt){
  updateStick();
  if(duel.state==='title'){
    clock+=dt;duel.update(dt,clock);duel.camera.title(clock);
  } else {
    const steps=Math.max(1,Math.ceil(dt/dtMax));
    for(let i=0;i<steps;i++){
      clock+=dt/steps;
      duel.update(dt/steps,clock,i===steps-1);
    }
    duel.camera.follow(duel,dt);
  }
  arena.update(clock,dt,duel.rage,hero,enemy);
}
function draw(){
  camera.updateMatrixWorld(true);
  arena.clearSight(camera.position,hero.root,enemy.root);
  // Half resolution reflections are amortized over two display frames.
  if(forceReflection || frame%2===0){
    arena.reflect(renderer,camera);forceReflection=false;
  }else arena.sky.position.copy(camera.position);
  renderer.render(scene,camera);frame++;
  hud();
}
function loop(now){
  const dt=clamp((now-lastTime)/1000,.00001,.1);
  lastTime=now;
  if(!paused&&!manual&&!still&&!document.hidden){
    simulate(dt);
    audio.tick(duel.state==='battle');
    draw();
    count++;
    if(now-fpsSince>=1000){
      fps=Math.round(1000*count/(now-fpsSince));count=0;fpsSince=now;
    }
  } else if(forceReflection)draw();
  requestAnimationFrame(loop);
}

function inspect(unit){
  const box=new T.Box3(),vertex=new T.Vector3();
  const shown=unit.root.visible;
  unit.root.visible=true;
  const invalid=[],below={};
  let meshCount=0,vertices=0;
  unit.root.updateMatrixWorld(true);
  unit.root.traverseVisible(o=>{
    if(!o.isMesh)return;
    meshCount++;
    const attr=o.geometry.attributes.position;
    vertices+=attr.count;
    for(let i=0;i<attr.count;i++){
      vertex.fromBufferAttribute(attr,i).applyMatrix4(o.matrixWorld);
      if(!Number.isFinite(vertex.x+vertex.y+vertex.z)){invalid.push(o.name);break;}
      box.expandByPoint(vertex);
      if(vertex.y<-.0001)below[o.name]=Math.min(below[o.name]||0,vertex.y);
    }
  });
  unit.root.visible=shown;
  const v3=v=>({x:v.x,y:v.y,z:v.z});
  return {
    position:v3(unit.pos),hp:unit.hp,maxHp:unit.maxHp,posture:unit.posture,
    action:unit.action,time:unit.time,visibleMeshes:shown?meshCount:0,meshes:meshCount,vertices,
    bounds:{size:v3(box.getSize(new T.Vector3())),min:v3(box.min),max:v3(box.max)},
    below,invalidGeometry:invalid, feet:unit.actor.sides.map(s=>v3(s.foot.getWorldPosition(new T.Vector3()))),
    tip:v3(unit.actor.tipPos)
  };
}
// Kept off the animation path. Verify shared geometry once, including the
// dynamic ribbons, instanced reeds, props and particle attributes.
function validateScene(){
  const seen=new Set(),invalid=[];
  scene.updateMatrixWorld(true);
  scene.traverse(o=>{
    const id=o.name||o.type;
    if(!o.matrixWorld.elements.every(Number.isFinite))invalid.push(id+' matrix');
    for(const buf of [o.instanceMatrix,o.instanceColor]){
      if(buf&&!buf.array.every(Number.isFinite))invalid.push(id+' instances');
    }
    const g=o.geometry;
    if(!g||seen.has(g))return;
    seen.add(g);
    for(const [name,attr] of Object.entries(g.attributes)){
      if(!attr.array.every(Number.isFinite))invalid.push(id+' '+name);
    }
    if(g.index && g.index.array.some(i=>i>=g.attributes.position.count))invalid.push(id+' index');
  });
  return {geometries:seen.size,invalid};
}
function getDiagnostics(){
  return {
    state:duel.state,phase:boss.phase,locked:duel.lock,demo:duel.auto,
    fps,frames:frame,phaseTime:duel.phaseTime,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,
    player:{...inspect(player),stamina:player.stamina,flasks:player.flasks,iframes:player.invulnerable,parry:player.parryWindow},
    boss:inspect(boss),sparkCount:fx.sparks.alive.length,pixelRatio:renderer.getPixelRatio(),executing:duel.execution,rage:duel.rage,stats:{...duel.stats},hitstop:duel.hitstop,
    errorCount:errors.length,errors:errors.slice(),paused:paused||manual||still
  };
}
function advance(seconds,render=true){
  let rest=seconds;
  while(rest>1e-7){
    const dt=Math.min(rest,1/60);simulate(dt);rest-=dt;
  }
  forceReflection=true;
  if(render)draw();
  return getDiagnostics();
}
function setPhase2(){
  if(duel.state!=='battle')startBattle();
  still=false;
  boss.hp=Math.min(boss.hp,boss.maxHp/2);
  duel.transform();
  return getDiagnostics();
}
function triggerParryShowcase(){
  startBattle();
  boss.enter('sweep');
  advance(.747,false);
  duel.press('block');
  advance(.258,false);
  duel.release();
  draw();
  return getDiagnostics();
}
function triggerDeath(){
  if(duel.state!=='battle')startBattle();
  still=false;duel.end('death');screen();return getDiagnostics();
}
function showcase(type){
  if(type==='title'){
    duel.reset(false);
    duel.state='title';duel.player.root.visible=false;
    duel.boss.root.rotation.y=-.38;duel.boss.enter('cover');
    duel.boss.actor.pose(duel.boss,clock,0,true);
    still=false;paused=false;previousScreen='';
    simulate(.001);forceReflection=true;draw();
    return;
  }
  if(type==='parry')triggerParryShowcase();
  else {
    startBattle(type==='demo');
    if(type==='phase2'){
      setPhase2();
      advance(2.23,false);
      boss.posture=57;boss.enter('inferno');
      advance(.456,false);
      duel.press('block');
      advance(.251,false);duel.release();
    }else if(type==='transform'){
      setPhase2();advance(1.15,false);
    }else if(type==='death'||type==='victory'){
      duel.end(type);advance(1.65,false);
    }else if(type==='riposte'){
      player.pos.multiplyScalar(.7);
      boss.receive(duel,0,100);advance(.58,false);duel.press('light');advance(.945,false);
    }else if(type==='danger'){
      boss.enter('split');advance(.67,false);
    }else if(type==='stagger'){
      boss.receive(duel,0,100);advance(.39,false);
    }else if(type==='demo')return;
    else advance(.39,false);
  }
  still=true;
}
window.__GAME__={
  startBattle:()=>{startBattle();return getDiagnostics();},setPhase2,triggerParryShowcase,triggerDeath,getDiagnostics,validateScene,
  pause:(value=true)=>{paused=value;still=false;lastTime=performance.now();},
  move:name=>{
    if(duel.state==='battle' && !duel.execution && Object.hasOwn(MOVES,name))boss.enter(name);
  },
  advance,press:action=>duel.press(action),release:()=>duel.release(),
  demo:()=>startBattle(true),showcase,triggerVictory:()=>duel.end('victory')
};
simulate(.01);
const requested=new URLSearchParams(location.search).get('showcase');
if(requested)showcase(requested);
draw();
document.body.classList.add('ready');
lastTime=fpsSince=performance.now();
requestAnimationFrame(loop);


