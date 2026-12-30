import * as T from '../vendor/three.module.js';
import {Overlord} from './boss_ai.js';

const {clamp,lerp,smoothstep}=T.MathUtils;
const V=(...args)=>new T.Vector3(...args);
const heading=yaw=>V(Math.sin(yaw),0,Math.cos(yaw));
const rightOf=yaw=>V(-Math.cos(yaw),0,Math.sin(yaw));
const yawTo=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
function angleDelta(a,b){
  return Math.atan2(Math.sin(b-a),Math.cos(b-a));
}

const attacks={
  light1:{duration:.47,cost:14,from:.106,to:.304,damage:45,posture:10,range:2.36,lunge:.52},
  light2:{duration:.46,cost:14,from:.09,to:.295,damage:52,posture:12,range:2.43,lunge:.53},
  light3:{duration:.685,cost:18,from:.177,to:.414,damage:72,posture:16,range:2.64,lunge:.72},
  heavy:{duration:1.04,cost:31,from:.427,to:.717,damage:107,posture:29,range:2.89,lunge:1.35}
};
const durations={roll:.59,drink:.956,parry:.335,hit:.369,knees:1.06,finish:1.36};
const ARENA_RADIUS=22;

// Distance from a vertical body capsule to a sample on the continuous
// cutting edge. Check the ruled surface swept since the previous pose.
function sweptEdge(actor,target,height,radius) {
  const a=V(),b=V(),p=V(),edge=V(),d=V();
  const segments=Math.max(1,Math.ceil(actor.lastTip.distanceTo(actor.tipPos)/.135));
  for(let i=0;i<=segments;i++){
    a.lerpVectors(actor.lastBase,actor.basePos,i/segments);
    b.lerpVectors(actor.lastTip,actor.tipPos,i/segments);
    edge.subVectors(b,a);
    const l=Math.max(.00001,edge.x*edge.x+edge.z*edge.z);
    d.subVectors(target,a);
    const u=clamp((edge.x*d.x+edge.z*d.z)/l,0,1);
    p.copy(a).addScaledVector(edge,u);
    const dy=p.y-clamp(p.y,.23,height);
    if((p.x-target.x)**2+(p.z-target.z)**2+dy*dy<=radius*radius)return true;
  }
  return false;
}

class Swordsman {
  constructor(actor){
    this.actor=actor;
    this.root=actor.root;
    this.pos=this.root.position;
    this.maxHp=100;
    this.reset();
  }
  reset(){
    this.hp=this.maxHp;
    this.stamina=100;
    this.posture=0;
    this.flasks=3;
    this.pos.set(-1.82,0,3.15);
    this.root.rotation.y=Math.PI-.52;
    this.speed=0;
    this.combo=0;this.repel=0;
    this.comboTimer=0;
    this.cooldown=0;
    this.flash=0;
    this.invulnerable=0;
    this.parryWindow=0;
    this.blockDelay=0;
    this.direction=V();
    this.velocity=V();
    this.enter('idle');
  }
  enter(action){
    this.action=action;this.time=0;
    this.attack=attacks[action] || null;
    this.length=this.attack?.duration || durations[action] || Infinity;
    this.hit=false;
    this.started=false;
    this.speed=0;
    this.parryWindow=action==='block' && this.blockDelay<=0 ? 0.22:0;
    if(this.parryWindow)this.blockDelay=.319;
    if(action==='roll')this.invulnerable=.32;
  }
}

export class Duel {
  constructor({hero,enemy,fx,arena,audio,camera}){
    this.player=new Swordsman(hero);
    this.boss=new Overlord(enemy);
    this.fx=fx;this.arena=arena;this.audio=audio;
    this.camera=new ChaseCamera(camera);
    this.reset();
    this.state='title';
    this.player.root.visible=false;
    this.boss.root.rotation.y=-.38;
    this.boss.enter('cover');
  }
  reset(auto=false){
    this.state='battle';
    this.player.reset();this.boss.reset();
    this.player.root.visible=true;
    this.fx.clear();
    this.stats={time:0,parries:0,ripostes:0,hits:0,rolls:0,blocks:0,drinks:0};
    this.lock=true;this.auto=auto;
    this.move={x:0,y:0};this.held=false;
    this.buffer=null;this.phaseTime=0;this.rage=0;
    this.waves=[];this.hitstop=0;this.damageTint=0;
    this.shout='';this.shoutTime=0;
    this.endTime=0;this.execution=false;
    this.idleStep=0;this.demoGuard=0;this.demoAttack=0;this.demoDodge=0;
    this.camera.reset();
    this.audio.phase=1;
    this.player.actor.pose(this.player,0,0,true);
    this.boss.actor.pose(this.boss,0,0,true);
  }
  distance(){return this.player.pos.distanceTo(this.boss.pos);}
  message(text,time=.87){this.shout=text;this.shoutTime=time;}
  advance(fighter,amount){
    fighter.pos.addScaledVector(heading(fighter.root.rotation.y),amount);
  }
  space(){
    const p=this.player,b=this.boss;
    for(const [a,other] of [[p,b],[b,p]]){
      if(a.pos.length()>ARENA_RADIUS)a.pos.setLength(ARENA_RADIUS);
      const delta=V().subVectors(a.pos,other.pos),d=delta.length();
      const min=this.execution?1.06:1.23;
      if(d<min && d>0)a.pos.addScaledVector(delta,(min-d)/d);
      // Only solid props near the playable surface block footwork.
      for(const lamp of this.arena.lamps){
        delta.subVectors(a.pos,lamp.position);delta.y=0;
        const distance=delta.length(),radius=a===p ? 0.68:.84;
        if(distance<radius && distance>0)a.pos.addScaledVector(delta,(radius-distance)/distance);
      }
      if(a.pos.length()>ARENA_RADIUS)a.pos.setLength(ARENA_RADIUS);
    }
  }
  steer(x,y){this.move.x=x;this.move.y=y;}
  movement(){
    const a=this.lock?yawTo(this.player.pos,this.boss.pos):this.camera.yaw;
    const dir=heading(a).multiplyScalar(this.move.y).addScaledVector(rightOf(a),this.move.x);
    if(dir.lengthSq()>1)dir.normalize();
    return dir;
  }
  toggleLock(){
    this.lock=!this.lock;
    if(!this.lock)this.camera.yaw=this.camera.angle;
  }
  press(action) {
    if(this.state!=='battle'||this.boss.action==='transform'||this.execution)return;
    if(action==='lock'){this.toggleLock();return;}
    if(action==='block')this.held=true;
    this.buffer={action,ttl:.21};
    this.useInput();
  }
  release(){this.held=false;}
  useInput(){
    const p=this.player,b=this.boss;
    if(!this.buffer)return;
    const {action}=this.buffer;
    const recovery=p.attack && p.time>p.attack.to+.034;
    const free=['idle','block'].includes(p.action) || recovery ||
      (p.action==='parry' && p.time>.12) || (p.action==='roll' && p.time>.486);
    if(!free)return;
    if(action==='block' && p.action==='block') {this.buffer=null;return;}
    const attack=action==='light'||action==='heavy';
    if(attack && b.action==='stagger' && this.distance()<2.85){
      this.buffer=null;
      this.riposte();
      return;
    }
    const combo=action==='light'?(p.comboTimer>0?p.combo%3+1:1):0;
    const name=combo?'light'+combo:action;
    const cost=attacks[name]?.cost ?? (action==='roll'?23:0);
    if(p.stamina<cost)return;
    if(name==='drink'){
      if(!p.flasks){this.message('酒 已 尽');this.buffer=null;return;}
      this.audio.play('drink');
    }
    if(name==='roll'){
      const dir=this.movement();
      p.direction.copy(dir.lengthSq()>.04?dir.normalize():heading(p.root.rotation.y));
      p.root.rotation.y=Math.atan2(p.direction.x,p.direction.z);
      this.stats.rolls++;
      this.audio.play('roll');
      this.arena.ripple(p.pos);this.fx.splash(p.pos,.65);
    } else if(this.lock)p.root.rotation.y=yawTo(p.pos,b.pos);
    if(attack){p.combo=combo;p.comboTimer=.85;}
    p.stamina-=cost;
    if(cost)p.cooldown=.59;
    p.enter(name);
    this.buffer=null;
  }

  heroTick(dt){
    const p=this.player,b=this.boss;
    p.time+=dt;
    for(const prop of ['comboTimer','cooldown','invulnerable','parryWindow','blockDelay'])
      p[prop]=Math.max(0,p[prop]-dt);
    p.flash=Math.max(0,p.flash-dt*3.7);
    const blocking=p.action==='block';
    if(!p.cooldown && !p.attack && p.action!=='roll'){
      p.stamina=Math.min(100,p.stamina+dt*(blocking?10:28));
      p.posture=Math.max(0,p.posture-dt*(blocking?5:23));
    }
    if(p.time>=p.length || (blocking && !this.held && p.time>.22)) {
      if(p.action==='knees')p.posture=0;
      p.enter('idle');
    }
    if(this.buffer) {
      this.buffer.ttl-=dt;
      if(this.buffer.ttl<=0)this.buffer=null;
      else this.useInput();
    }
    if(p.action==='idle' && this.held){
      p.enter('block');
      p.parryWindow=0;
    }
    if(p.action==='block'||p.action==='idle') {
      const dir=this.movement();
      const speed=p.action==='block'?1.61:4.27;
      p.velocity.lerp(dir.multiplyScalar(speed),1-Math.exp(-22*dt));
      p.pos.addScaledVector(p.velocity,dt);
      p.speed=p.velocity.length()/4.27;
      if(this.lock)p.root.rotation.y=yawTo(p.pos,b.pos);
      else if(p.speed>.04)p.root.rotation.y=Math.atan2(p.velocity.x,p.velocity.z);
      this.idleStep+=p.speed*dt;
      if(this.idleStep>.287){
        this.idleStep=0;
        this.arena.ripple(p.pos,.72);this.audio.play('step');
      }
    } else {
      p.velocity.set(0,0,0);
      if(p.action==='roll'){
        p.pos.addScaledVector(p.direction,dt*9.47*Math.sin(Math.PI*clamp((p.time+.07)/.604,0,1)));
        this.fx.ghost(p.actor,p.time);
        if(p.time>=.454&&!p.hit){
          p.hit=true;this.fx.splash(p.pos);this.arena.ripple(p.pos,1.32);
          this.audio.play('splash');
        }
      }else if(p.action==='drink' && p.time>=.472 && !p.hit) {
        p.hp=Math.min(p.maxHp,p.hp+45);p.flasks--;p.hit=true;this.stats.drinks++;
        this.fx.heal(p.pos);
      }else if(p.attack){
        const attack=p.attack;
        if(this.lock && p.time<attack.from)p.root.rotation.y=yawTo(p.pos,b.pos);
        const step=clamp((p.time-attack.from+.127)/.264,0,1);
        if(step>0 && step<1 && this.distance()>1.35)this.advance(p,dt*attack.lunge*6*step*(1-step)/.264);
        if(p.time>=attack.from && !p.started){p.started=true;this.audio.play(p.action==='heavy'?'heavy':'sword');}
      }
    }
  }

  heroContact(){
    const p=this.player,b=this.boss,attack=p.attack;
    if(!attack||p.hit||p.time<attack.from||p.time>attack.to||b.action==='transform')return;
    if(b.action==='leap' && b.time>.56 && b.time<.94 && p.actor.tipPos.y<1.63)return;
    const angle=Math.abs(angleDelta(p.root.rotation.y,yawTo(p.pos,b.pos)));
    const distance=this.distance();
    const stab=p.action==='heavy';
    const overlaps=sweptEdge(p.actor,b.pos,2.94,.59);
    const reach=distance<attack.range && angle<(stab ? 0.36:1.32);
    const u=(p.time-attack.from)/(attack.to-attack.from);
    if(!overlaps && !(reach && u>=.43 && u<.61))return;
    p.hit=true;this.stats.hits++;
    const where=b.pos.clone().addScaledVector(heading(p.root.rotation.y),-.45);where.y=1.37;
    this.fx.impact(where,'blood');
    this.audio.play('cut');
    this.camera.shake(stab ? 0.068:.033,p.root.rotation.y);
    this.hitstop=stab ? 0.075:.039;
    b.receive(this,attack.damage,attack.posture);
  }

  swing(boss,beat){
    this.audio.play(beat.kind==='slam'?'heavy':'pole');
    if(beat.kind==='pulse')this.wave('pulse',boss.pos,beat,8.6);
  }
  wave(type,origin,beat,speed) {
    const yaw=this.boss.root.rotation.y;
    const wave={type,origin:origin.clone(),yaw,front:heading(yaw),speed,radius:0,beat,spent:false};
    this.waves.push(wave);
    if(type==='wave'){
      this.fx.crescent(wave);this.audio.play('wave');
    } else {
      this.fx.shatter(origin,this.rage);
      this.camera.shake(.094,yaw);this.audio.play('crash');
      this.arena.ripple(origin,2);
    }
  }
  bossContact(){
    const b=this.boss,p=this.player;
    if(!b.move)return;
    for(const beat of b.beats){
      if(!beat.started||beat.landed||b.time>beat.until)continue;
      const u=(b.time-beat.at)/(beat.until-beat.at);
      const kind=beat.kind;
      if(kind==='pulse')continue;
      if(kind==='wave'){
        if(u>.465&&!beat.grounded){
          beat.grounded=true;
          this.wave('wave',b.pos,beat,12.36);
        }
        continue;
      }
      if(kind==='slam' && !beat.grounded && u>.633){
        beat.grounded=true;
        const origin=b.pos.clone().addScaledVector(heading(b.root.rotation.y),2.29);
        this.wave('pulse',origin,beat,b.phase===2?9.32:7.53);
      }
      const delta=angleDelta(b.root.rotation.y,yawTo(b.pos,p.pos));
      const distance=this.distance();
      const fan=kind==='fan',line=kind==='thrust';
      const lane=line ? Math.cos(delta)>0 && Math.abs(Math.sin(delta)*distance)<.77 :
        Math.abs(delta)<beat.arc*Math.PI/360;
      if(!lane || distance>beat.range)continue;
      const dir=b.beats.indexOf(beat)===1?-1:1;
      const offset=(u-.5)*beat.arc*Math.PI/180*dir;
      const close=fan?Math.abs(delta-offset)<.25+.23/distance:
        line ? u>.334 : u>.59;
      if(!close && !sweptEdge(b.actor,p.pos,1.78,.41))continue;
      this.incoming(beat,b.pos);
      if(!b.move)return;
    }
  }
  updateWaves(dt){
    for(const wave of this.waves){
      if(wave.spent)continue;
      wave.radius+=wave.speed*dt;
      const delta=V().subVectors(this.player.pos,wave.origin);
      const arc=wave.type==='wave';
      const lateral=Math.abs(delta.dot(rightOf(wave.yaw)));
      const dist=arc?delta.dot(wave.front)+lateral*lateral*.097:delta.length();
      if(Math.abs(dist-wave.radius)<.47 && (!arc || lateral<3.15) && !wave.beat.landed){
        this.incoming(wave.beat,wave.origin);
        if(arc)wave.spent=true;
      }
      if(wave.radius>wave.beat.range)wave.spent=true;
    }
    this.waves=this.waves.filter(w=>!w.spent);
  }
  incoming(beat,origin){
    const p=this.player,b=this.boss;
    beat.landed=true;
    if(p.invulnerable>0||this.execution||b.action==='transform'||this.state!=='battle')return;
    const angle=yawTo(p.pos,origin);
    const frontal=Math.abs(angleDelta(p.root.rotation.y,angle))<1.76 || origin.distanceTo(p.pos)<.74;
    const where=p.pos.clone().addScaledVector(heading(p.root.rotation.y),.83);
    where.y=1.44;
    if(p.action==='block'){
      const edge=p.actor.basePos.clone().lerp(p.actor.tipPos,.687);
      where.copy(edge);
      if(beat.kind==='fan'){
        where.lerp(b.actor.basePos.clone().lerp(b.actor.tipPos,.46),.17);
        where.y+=.038;
      }
    }
    if(p.action==='block' && frontal){
      if(p.parryWindow>0){
        this.stats.parries++;
        if(b.move)this.message(b.move.title,.41);
        this.hitstop=.085;
        p.enter('parry');p.stamina=Math.min(100,p.stamina+17);
        p.invulnerable=.136;
        this.audio.play('parry');this.fx.impact(where,'parry',heading(angle));
        this.camera.shake(.054,angle+1.41);
        b.receive(this,0,37,true);
        return;
      }
      p.posture=Math.min(100,p.posture+beat.damage*1.39);
      p.stamina=Math.max(0,p.stamina-beat.damage*.94);p.cooldown=.74;
      this.stats.blocks++;
      this.audio.play('block');this.fx.impact(where,'block');this.camera.shake(.039,angle);
      if(p.stamina>0 && p.posture<100){
        this.advance(p,-.244);this.hitstop=.043;
        return;
      }
      p.enter('knees');this.message('架势崩溃');
    }else p.enter('hit');
    p.hp=Math.max(0,p.hp-beat.damage);
    p.flash=.26;p.invulnerable=.31;
    this.damageTint=.6;
    this.audio.play('hurt');this.fx.impact(where,'blood');
    this.camera.shake(.104,angle);this.hitstop=.065;
    p.pos.addScaledVector(heading(angle),-.375);
    if(!p.hp)this.end('death');
  }
  breakGuard(){
    this.audio.play('break');
    this.fx.impact(this.boss.actor.target.getWorldPosition(V()),'block');
    this.camera.shake(.108,0);
    this.message('架势已破　·　近身处决',2.5);
  }
  riposte(){
    this.execution=true;this.shoutTime=0;this.player.comboTimer=0;
    const p=this.player,b=this.boss;
    p.enter('finish');b.enter('executed');
    p.root.rotation.y=yawTo(p.pos,b.pos);b.root.rotation.y=p.root.rotation.y+Math.PI;
    this.runIn=p.pos.clone();
    this.strikePoint=b.pos.clone().addScaledVector(heading(p.root.rotation.y),-1.61);
    this.stats.ripostes++;
    this.audio.play('heavy');
  }
  finisher(dt){
    const p=this.player,b=this.boss;
    p.time+=dt;
    p.pos.lerpVectors(this.runIn,this.strikePoint,smoothstep(p.time,0,.411));
    if(p.time>.47 && !p.hit){
      p.hit=true;
      this.hitstop=.145;this.camera.shake(.092,1.3);
      const pt=b.actor.target.getWorldPosition(V());
      this.fx.impact(pt,'parry',heading(p.root.rotation.y));this.fx.impact(pt,'blood');this.fx.shatter(b.pos,1);
      this.audio.play('execute');
      b.hp=Math.max(0,b.hp-285);
      if(b.hp===0){this.end('victory');return;}
    }
    if(p.time>=p.length){
      this.execution=false;p.enter('idle');b.enter('idle');
      b.idleTime=.54;b.armor=1.4;b.posture=0;
      if(b.hp<=b.maxHp*.5 && b.phase===1)this.transform();
    }
  }
  transform(){
    const b=this.boss;
    if(b.phase===2||this.state!=='battle')return;
    b.phase=2;b.posture=0;b.enter('transform');this.audio.phase=2;
    this.buffer=null;this.held=false;this.shoutTime=0;
    this.waves.forEach(w=>w.spent=true);this.waves=[];
    this.phaseTime=0;this.player.comboTimer=0;this.player.velocity.set(0,0,0);this.player.enter('idle');
    this.audio.play('transform');
  }
  end(state){
    this.state=state;this.endTime=0;this.hitstop=0;
    this.execution=false;this.buffer=null;this.held=false;
    const lost=state==='death';
    const dead=lost?this.player:this.boss;
    dead.hp=0;dead.enter('dead');
    (lost?this.boss:this.player).enter('idle');
    this.audio.play(lost?'death':'victory');
    this.waves.forEach(w=>w.spent=true);this.waves=[];
  }

  // Demonstration uses the same input buffer, stamina, distance and timing
  // checks as a human player. No HP writes or forced hits in the spectator AI.
  demo(dt){
    const b=this.boss,p=this.player,d=this.distance();
    if(b.action==='transform'||this.execution)return;
    this.demoGuard-=dt;this.demoAttack-=dt;this.demoDodge-=dt;
    const upcoming=b.beats.find(beat=>!beat.landed && b.time<beat.until);
    let eta=upcoming?upcoming.at-b.time+(upcoming.kind==='pulse'?d/8.6:upcoming.kind==='wave'?d/12+.13:.12):99;
    for(const w of this.waves)if(!w.beat.landed)eta=Math.min(eta,(w.origin.distanceTo(p.pos)-w.radius-.44)/w.speed);
    this.steer(0,d>2.23?1:0);
    if(this.demoGuard<=0)this.release();
    if(b.action==='stagger'){
      if(d<2.79 && b.time>.43)this.press('light');
      return;
    }
    // Circle after the first deflection. Commit to a charged counter on
    // the first thrust, accepting the risk of trading before healing.
    if(b.phase===1 && b.turn===1 && this.stats.parries){
      this.steer(.22,d<2.92?-.42:0);return;
    }
    if(b.phase===1 && b.turn===2 && (b.action==='idle'||b.time>1.1)){
      this.steer(-.5,d<2.73?-.43:0);return;
    }
    if(b.phase===1 && b.action==='pierce' && b.turn===3 && b.time<.91){
      if(b.time>.38 && p.action==='idle')this.press('heavy');
      return;
    }
    if(this.demoDodge>0 || p.action==='roll')return;
    const slam=upcoming?.kind==='slam';
    if((slam || upcoming?.kind==='pulse') && eta<(slam?.058:.15) && eta>-.11 && p.stamina>=23){
      this.steer(slam?.78:.2,slam?.45:-.49);
      this.press('roll');this.demoDodge=.47;
    }else if(!slam && eta<=.128 && eta>-.13 && this.demoGuard<=0){
      this.demoGuard=.252;this.press('block');
    }else if(eta>.52 && this.demoAttack<=0 && p.action==='idle'){
      if(p.hp<=76 && p.flasks>0 && eta>.77)this.press('drink');
      else if(d<2.7 && p.stamina>=(slam?41:16)){
        this.press(eta>1.08 && p.stamina>=53 && b.action!=='idle'?'heavy':'light');
        this.demoAttack=.362;
      }
    }
  }
  update(dt,t,display=true) {
    const b=this.boss,p=this.player;
    // Consume exactly the frozen time, preserving the remainder of a tick.
    const frozen=Math.min(dt,this.hitstop);
    this.hitstop-=frozen;
    dt-=frozen;
    if(dt<=0)return;
    if(this.execution && p.time>.31 && p.time<.73)dt*=.46;
    this.damageTint=Math.max(0,this.damageTint-dt*1.93);
    this.shoutTime=Math.max(0,this.shoutTime-dt);
    if(this.state==='battle'){
      this.stats.time+=dt;
      if(this.auto)this.demo(dt);
      if(this.execution)this.finisher(dt);
      else {
        if(b.action==='transform'){
          const prev=this.phaseTime;
          this.phaseTime+=dt;
          this.rage=smoothstep(this.phaseTime,0,1.75);
          if(prev<.79 && this.phaseTime>=.79) {
            this.fx.shatter(b.pos,1,true);
            this.camera.shake(.096,.24);this.audio.play('roar');
          }
          if(this.distance()<3.1){
            const away=p.pos.clone().sub(b.pos).normalize();
            p.pos.addScaledVector(away,dt*2.9);
          }
        }else this.heroTick(dt);
        b.update(dt,this);
      }
      this.space();
    }else if(this.state!=='title'){
      this.endTime+=dt;p.time+=dt;b.time+=dt;
      p.flash=Math.max(0,p.flash-3*dt);b.flash=Math.max(0,b.flash-3*dt);
    }
    p.repel=b.action==='transform'?smoothstep(b.time,0,.76)*(1-smoothstep(b.time,1.56,2.2)):0;
    p.actor.pose(p,t,dt,false,display);
    b.actor.pose(b.action==='executed'?{action:'stagger',time:1}:b,t,dt,false,display);
    if(this.state==='battle' && !this.execution){
      this.heroContact();
      if(this.state==='battle')this.bossContact();
      this.updateWaves(dt);
    }
    this.fx.update(dt,this);
  }
}

class ChaseCamera {
  constructor(camera){this.cam=camera;this.aim=V();this.reset();}
  reset(){
    this.angle=Math.PI+.031;this.yaw=this.angle;
    this.force=0;this.shakeAngle=0;this.pitch=0;
    this.blend=0;this.initial=null;
  }
  shake(power,angle){
    this.force=Math.max(power,this.force);this.shakeAngle=angle;
  }
  startPan(){
    this.initial={pos:this.cam.position.clone(),rot:this.cam.quaternion.clone(),fov:this.cam.fov};
    this.blend=1;
  }
  title(t){
    const c=this.cam,portrait=c.aspect<.88;
    const pan=Math.sin(t*.154);
    const tight=1-smoothstep(c.aspect,.375,.585);
    if(portrait){
      c.fov=46+6.8*tight;c.position.set(-.6+pan*.49,1.38,6.43);
      c.lookAt(-.13-.16*tight,1.66,0);
    }else{
      c.fov=36+Math.max(0,1.56-c.aspect)*8;
      c.position.set(-.79+.66*pan,1.64+Math.sin(t*.29)*.057,5.74+.21*Math.cos(.21*t));
      c.lookAt(-.91*c.aspect,2.093,0);
    }
    c.updateProjectionMatrix();
  }
  follow(game,dt,instant=false) {
    const p=game.player,b=game.boss,c=this.cam;
    const narrow=1-smoothstep(c.aspect,.63,1.29), dist=game.distance();
    const focus=game.execution?Math.sin(Math.PI*clamp(p.time/1.36,0,1)):
      b.action==='transform' ? 0.67*Math.sin(Math.PI*b.time/2.2):0;
    const offset=lerp(.586,.353,narrow)+.415*(1-smoothstep(dist,1.4,3.55))+.23*focus;
    const desired=game.lock?yawTo(p.pos,b.pos)+offset:this.yaw;
    const k=instant?1:1-Math.exp(-dt*8.7);
    this.angle+=angleDelta(this.angle,desired)*k;
    const view=heading(this.angle),side=rightOf(this.angle);
    const base=lerp(4.68,5.42,narrow)+.42*(1-smoothstep(dist,1.55,3.5));
    const distance=base-focus*.96;
    const lateral=game.lock?Math.min(lerp(1.23,.583,narrow),dist*Math.sin(offset)*.51):.57;
    const pos=p.pos.clone().addScaledVector(view,-distance).addScaledVector(side,lateral);
    pos.y=1.91+.237*narrow-focus*.09;
    const pitch=lerp(.116,.163,narrow)+.036*focus+(game.lock?0:this.pitch);
    const overhead=b.beats.find(beat=>beat.kind==='slam' && b.time<beat.until);
    const raised=game.lock&&overhead?smoothstep(b.time,overhead.wind,overhead.at-.19)*
      (1-smoothstep(b.time,overhead.at,overhead.until)):0;
    const target=pos.clone().addScaledVector(view,6);
    target.y-=6*pitch-.313*raised;
    if(game.lock && b.action==='leap'){
      target.y+=.46*Math.sin(Math.PI*clamp((b.time-.24)/1.04,0,1));
    }
    // Both shots blend in camera space around a moving world-space focal
    // point. The regular follow camera keeps tracking underneath the cut.
    const roar=b.action==='transform'?smoothstep(b.time,0,.77)*(1-smoothstep(b.time,1.61,2.2)):0;
    const execute=game.execution?smoothstep(p.time,0,.38)*(1-smoothstep(p.time,.85,1.36)):0;
    const zoom=roar+execute;
    if(zoom){
      const yaw=yawTo(p.pos,b.pos);
      const dolly=heading(yaw+(roar?.685:1.16));
      const center=b.pos.clone();
      if(execute)center.lerp(p.pos,.43);
      center.y=roar?2.57:1.275;
      const eye=center.clone().addScaledVector(dolly,roar?-4.83:-4.14);
      eye.y=roar?1.43:1.346;
      if(roar)center.addScaledVector(rightOf(yaw+.685),-.18);
      pos.lerp(eye,zoom);target.lerp(center,zoom);
    }
    if(instant || this.initial){
      c.position.copy(pos);
      this.aim.copy(target);
    }else{
      c.position.lerp(pos,1-Math.exp(-dt*15.4));
      this.aim.lerp(target,1-Math.exp(-dt*16));
    }
    this.force*=Math.exp(-dt*12.5);
    c.position.x+=Math.sin(this.shakeAngle+1.06)*this.force*Math.sin(game.stats.time*108);
    c.position.y+=this.force*Math.cos(game.stats.time*145);
    c.position.z+=Math.cos(this.shakeAngle)*this.force*Math.sin(game.stats.time*136);
    const tight=1-smoothstep(c.aspect,.36,.59);
    // Track the jump and widen slightly on tall phones, keeping the floor
    // stable while the polearm crosses the edges of the portrait viewport.
    const leap=b.action==='leap'?Math.sin(Math.PI*clamp((b.time-.24)/1.04,0,1)):0;
    const extra=lerp(45,56.2,narrow)+tight*7.1+leap*11+raised*(3.9+2.2*(1-smoothstep(dist,1.7,3.41)))-execute*6+roar*lerp(.6,6,narrow);
    c.fov=(instant||this.initial)?extra:lerp(c.fov,extra,1-Math.exp(-dt*15));
    c.lookAt(this.aim);
    c.rotateZ(.053*execute-.019*roar);
    if(this.initial){
      this.blend=Math.max(0,this.blend-dt/1.12);
      const mix=smoothstep(this.blend,0,1);
      c.position.lerp(this.initial.pos,mix);
      c.quaternion.slerp(this.initial.rot,mix);
      c.fov=lerp(c.fov,this.initial.fov,mix);
      if(!this.blend)this.initial=null;
    }
    c.updateProjectionMatrix();
  }
}
