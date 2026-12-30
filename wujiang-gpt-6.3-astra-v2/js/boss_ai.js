import * as T from '../vendor/three.module.js';

// Each beat owns one damage token. Wind-up, active frames and recovery are
// independent from the render frame rate. A delayed follow-up gets a new token.
function beat(at,until,kind,damage,range,arc=0,wind=0,red=false){
  return {at,until,kind,damage,range,arc,wind,red};
}
export const MOVES={
  sweep:{title:'横扫千军',length:1.78,beats:[beat(.72,1.037,'fan',24,3.71,210)]},
  split:{title:'霸王劈山',length:2.09,beats:[beat(.88,1.116,'slam',33,3.84,56,0,true)]},
  pierce:{title:'破阵突刺',length:1.61,beats:[beat(.62,.969,'thrust',28,3.79,0,0,true)]},
  double:{title:'回马二连斩',length:2.24,beats:[
    beat(.57,.84,'fan',19,3.54,172),beat(1.39,1.68,'fan',25,3.72,194,.84)
  ]},
  stomp:{title:'霸王震岳',length:1.48,beats:[beat(.61,.64,'pulse',23,4.74,360,0,true)]},
  inferno:{title:'烈焰三连斩',length:2.97,beats:[
    beat(.48,.726,'fan',18,3.87,209,0,true),beat(.938,1.177,'fan',18,3.75,202,.726,true),
    beat(1.75,2.016,'slam',36,4.4,66,1.177,true)
  ]},
  leap:{title:'焚天坠岳',length:2.33,beats:[beat(.99,1.228,'slam',38,4.66,71,0,true)]},
  crescent:{title:'赤月戟气',length:1.88,beats:[beat(.79,1.091,'wave',27,19,0,0,true)]}
};

const durations={stagger:2.5,deflect:.59,transform:2.2};
export class Overlord {
  constructor(actor){
    this.actor=actor;
    this.root=actor.root;
    this.pos=this.root.position;
    this.maxHp=1200;
    this.reset();
  }

  reset(){
    this.pos.set(0,0,0);
    this.root.rotation.y=-.52;
    this.hp=this.maxHp;
    this.phase=1;
    this.posture=0;
    this.speed=0;
    this.flash=0;
    this.closeTime=0;
    this.last='';
    this.idleTime=1.36;
    this.armor=0;
    this.sinceHit=0;
    this.turn=0;this.demoTurn=[0,0];
    this.enter('idle');
  }

  enter(name){
    this.action=name;
    this.move=MOVES[name] || null;
    this.time=0;
    this.length=this.move?.length || durations[name] || 0;
    this.beats=this.move?.beats.map(b=>({...b,started:false,landed:false,grounded:false})) || [];
    this.warning=0;
    this.redWarning=false;
    this.speed=0;
    if(this.move) {
      this.turn++;
      this.last=name;
    }
  }

  choose(distance){
    // Telegraph the first exchange consistently. Later choices have weights
    // by distance, phase and the player's time spent under the polearm.
    if(this.closeTime>2.47 && this.last!=='stomp')return 'stomp';
    if(!this.turn && distance<5)return 'sweep';
    let bag;
    if(distance>5.3)bag=this.phase===2?['crescent','leap','crescent','pierce']:['pierce'];
    else if(distance>3.56)bag=this.phase===2?['leap','pierce','crescent','inferno']:['pierce','sweep','split'];
    else bag=this.phase===2?['inferno','leap','inferno','double','sweep','split']:['sweep','split','double','double','pierce'];
    const next=bag.filter(name=>name!==this.last);
    return next[Math.floor(Math.random()*next.length)] || bag[0];
  }

  turnTo(target,dt,rate){
    const angle=Math.atan2(target.x-this.pos.x,target.z-this.pos.z);
    const delta=angle-this.root.rotation.y;
    this.root.rotation.y+=T.MathUtils.clamp(Math.atan2(Math.sin(delta),Math.cos(delta)),-rate*dt,rate*dt);
  }

  // True hyperarmour during the transformation and execution. Otherwise HP
  // damage always goes through, but a normal cut never cancels a wind-up.
  receive(game,damage,posture,parried=false){
    if(['transform','dead','executed'].includes(this.action))return;
    this.hp=Math.max(0,this.hp-damage);
    this.sinceHit=0;
    this.flash=.31;
    if(this.hp<=0){game.end('victory');return;}
    if(this.hp<=this.maxHp*.5 && this.phase===1){game.transform();return;}
    if(this.action==='stagger')return;
    if(this.armor<=0)this.posture=Math.min(100,this.posture+posture);
    if(this.posture>=100){
      this.enter('stagger');
      game.breakGuard();
    } else if(parried && this.armor<=0){
      this.enter('deflect');
    }
  }

  update(dt,game){
    this.time+=dt;
    this.sinceHit+=dt;
    this.armor=Math.max(0,this.armor-dt);
    this.flash=Math.max(0,this.flash-dt*2.3);
    const distance=game.distance();
    const target=game.player.pos;
    if(this.action==='dead'||this.action==='executed')return;
    if(this.action==='transform') {
      if(this.time>=this.length) {
        this.enter('idle');
        this.idleTime=.51;this.armor=.45;
      }
      return;
    }
    if(this.action==='stagger'||this.action==='deflect'){
      if(this.time>=this.length){
        if(this.action==='stagger'){
          this.armor=1.38;
          this.posture=0;
        }
        this.enter('idle');this.idleTime=.24;
      }
      return;
    }
    if(this.sinceHit>3.3)this.posture=Math.max(0,this.posture-dt*5.1);
    this.closeTime=distance<2.37?this.closeTime+dt:Math.max(0,this.closeTime-dt*1.55);
    if(this.action==='idle') {
      this.turnTo(target,dt,3.8);
      this.idleTime-=dt;
      if(this.idleTime<=0 && (distance<5.85 || this.phase===2 || this.idleTime<-.69)){
        // Vary the exhibition's opening rhythm, then return to the
        // distance-sensitive bag. All contacts still use the normal beats.
        const opening=this.phase===1?['sweep','split','pierce','double','stomp']:['inferno','leap','crescent','double'];
        const next=game.auto?opening[this.demoTurn[this.phase-1]++]:null;
        this.enter(next||this.choose(distance));
        if(this.action==='stomp')this.closeTime=0;
        return;
      }
      if(distance>3.27 && this.idleTime<.83){
        this.speed=distance>5?1:.55;
        game.advance(this,this.speed*dt*(distance>5?4.37:1.76));
      }else this.speed=0;
      return;
    }
    if(!this.move)return;
    if(this.time>this.length) {
      this.enter('idle');this.idleTime=this.phase===2 ? 0.22:.45;
      return;
    }
    const next=this.beats.find(b=>this.time<=b.until);
    this.warning=0;
    if(!next)return;
    const t=this.time;
    if(t<next.at-.11)this.turnTo(target,dt,this.action==='leap'?2.3:3.18);
    if(t>=next.wind && t<=next.until) {
      const fraction=Math.min(1,(t-next.wind)/(next.at-next.wind));
      this.warning=(.13+.87*fraction*fraction)*Math.min(1,(next.until-t)*12);
      this.redWarning=next.red;
    }
    if(this.action==='leap' && t>.411 && t<1.08 && distance>1.78)game.advance(this,dt*9.27);
    if(t<next.at)return;
    if(!next.started){
      next.started=true;
      game.swing(this,next);
    }
    if(next.kind==='thrust' && t<next.at+.244)game.advance(this,dt*13.87);
    if(next.kind==='fan' && t<next.at+.17 && distance>2)game.advance(this,dt*2.15);
    if(next.kind==='slam' && distance>2.2)game.advance(this,dt*3.6);
  }
}
