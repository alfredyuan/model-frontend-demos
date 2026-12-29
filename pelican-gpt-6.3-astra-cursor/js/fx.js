import * as T from 'three';
import {makeFish} from './rider.js';

export function createEffects(scene,catchPoint) {
  const fish=makeFish(scene), end=new T.Vector3();
  fish.visible=false;
  const pool=Array.from({length:80},()=>({p:new T.Vector3(),v:new T.Vector3(),life:0}));
  const grains=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
    new T.MeshBasicMaterial({transparent:true,opacity:.74,depthWrite:false}),pool.length);
  grains.frustumCulled=false;
  const tmp=new T.Object3D(), shade=new T.Color();
  scene.add(grains);
  let next=0, trail=0;
  function burst(x,y,z,count,spark=false) {
    for(let i=0;i<count;i++) {
      const p=pool[next];
      next=(next+1)%pool.length;
      p.p.set(x,y,z+(Math.random()-.5)*.195);
      p.v.set((Math.random()-.54)*(spark?2:1.25),.5+Math.random()*(count>1?1.55:.52),Math.random()-.5);
      p.life=p.duration=.32+Math.random()*.34;
      p.size=(.015+Math.random()*.039)*(count>1?1:.58);
      p.color=spark ? (i%2?0xffc82c:0xffffe4) : (i%2?0xffe5af:0xfff7d5);
      p.spark=spark;
    }
  }
  return {
    land() {
      for(const x of [-.94,.94]) burst(x,.049,0,16);
    },
    update(dt, speed, lift, progress, caught) {
      fish.visible=progress>=0 && progress<1;
      if(fish.visible||caught) {
        catchPoint.getWorldPosition(end);
        const u=Math.min(1,progress);
        // Clear the tip before turning inward. The moving target already includes
        // head turns, bobbing, and the bicycle's jump transform.
        const arc=Math.min(1,u/.81), swallow=T.MathUtils.smoothstep(u,.77,1);
        fish.position.copy(end);
        fish.position.x+=.79*(1-swallow)+.52*(1-arc);
        fish.position.z+=.87*(1-arc)+.14*(1-swallow);
        fish.position.y+=(1-arc)*(-.94+4.25*arc)+.094*(1-swallow);
        fish.rotation.set(0,-.48,Math.PI+(-.98+arc*1.93)*(1-swallow));
        fish.scale.setScalar(1.06*(1-T.MathUtils.smoothstep(u,.82,1)));
        if(caught) burst(end.x,end.y,end.z,18,true);
      }
      trail+=dt*speed*2.6;
      if(lift===0) for(let i=0;i<Math.floor(trail);i++) burst(-1.01,.034,0,1);
      trail%=1;
      let active=0;
      for(const p of pool) {
        if(p.life<=0) continue;
        p.life-=dt;
        p.v.y-=dt*3.6;
        p.p.addScaledVector(p.v,dt);
        p.p.x-=speed*dt*(p.spark ? .12 : .51);
        if(p.p.y<0||p.life<=0) {p.life=0;continue;}
        tmp.position.copy(p.p);
        tmp.scale.setScalar(p.size*p.life/p.duration);
        tmp.updateMatrix();
        grains.setMatrixAt(active,tmp.matrix);
        grains.setColorAt(active++,shade.set(p.color));
      }
      grains.count=active;
      grains.instanceMatrix.needsUpdate=true;
      if(active) grains.instanceColor.needsUpdate=true;
    }
  };
}

// The audio graph is only constructed after a user gesture. Ocean swells are
// filtered, looped noise with two independent slow gain modulators.
export function createAudio() {
  let ctx, master, wind, enabled=true, paused=false;
  function unlock() {
    if(!enabled) return;
    if(ctx) {
      if(ctx.state==='suspended') ctx.resume();
      return;
    }
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio) return;
    ctx=new Audio();
    master=ctx.createGain(); master.connect(ctx.destination);
    master.gain.value=paused?0:.46;
    const noise=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate);
    const data=noise.getChannelData(0);
    for(let i=0;i<data.length;i++) data[i]=Math.random()*2-1;
    for(const [hz,amount,cycle] of [[460,.37,.154],[1390,.093,.231]]) {
      const source=ctx.createBufferSource(), filter=ctx.createBiquadFilter();
      const tide=ctx.createGain(), lfo=ctx.createOscillator(), depth=ctx.createGain();
      source.buffer=noise;source.loop=true;
      filter.type='lowpass';filter.frequency.value=hz;filter.Q.value=.15;
      tide.gain.value=amount;depth.gain.value=amount*.61;
      lfo.frequency.value=cycle;
      lfo.connect(depth).connect(tide.gain);
      source.connect(filter).connect(tide).connect(master);
      source.start();lfo.start();
      wind=filter;
    }
  }
  function volume() {
    if(ctx) master.gain.setTargetAtTime(enabled&&!paused ? .46 : 0,ctx.currentTime,.055);
  }
  function note(hz,to,level,length,delay=0,type='sine') {
    if(!ctx||!enabled||paused) return;
    const osc=ctx.createOscillator(), env=ctx.createGain(), start=ctx.currentTime+delay;
    osc.type=type;
    osc.frequency.setValueAtTime(hz,start);
    osc.frequency.exponentialRampToValueAtTime(to,start+length);
    env.gain.setValueAtTime(.0001,start);
    env.gain.exponentialRampToValueAtTime(level,start+.009);
    env.gain.exponentialRampToValueAtTime(.0001,start+length);
    osc.connect(env).connect(master);
    osc.start(start);osc.stop(start+length+.015);
  }
  return {
    unlock,
    toggle() {enabled=!enabled;unlock();volume();return enabled;},
    pause(value) {paused=value;volume();},
    speed(v) {if(wind) wind.frequency.setTargetAtTime(750+v*170,ctx.currentTime,.18);},
    bell() {
      for(const delay of [0,.15]) for(const [freq,gain,len] of [[1260,.42,1.42],[1885,.2,.74],[3330,.135,.48],[4970,.06,.24]]) {
        note(freq,freq*.998,gain,len,delay);
      }
    },
    call() {
      // Short nasal, descending call with a small second formant.
      note(323,172,.17,.29,0,'triangle');
      note(645,346,.073,.28,.008,'triangle');
      note(952,513,.028,.18,.015);
    },
    jump() {note(229,720,.21,.38);},
    land() {note(138,38,.26,.23,0,'triangle');},
    toss() {note(410,1180,.11,.41);},
    gulp() {
      note(243,137,.31,.26,0,'triangle');
      note(435,267,.17,.26,.035,'triangle');
      note(783,784,.18,.31,.175);
      note(1046,1047,.16,.36,.25);
    }
  };
}
