// A small procedural score and Foley synthesizer. No samples or timers:
// the simulation asks the audio clock to schedule the next musical beat.
export class RiverScore {
  constructor(){
    this.enabled=true;
    this.phase=1;
    this.ctx=null;
  }
  unlock(){
    if(this.ctx){this.ctx.resume();return;}
    const ctx=this.ctx=new AudioContext();
    const master=this.master=ctx.createGain();
    master.gain.value=this.enabled ? 0.66:0;
    const limiter=ctx.createDynamicsCompressor();
    limiter.threshold.value=-15;limiter.ratio.value=5;
    master.connect(limiter).connect(ctx.destination);
    this.echo=ctx.createDelay(.9);
    this.echo.delayTime.value=.243;
    const feedback=ctx.createGain();
    feedback.gain.value=.26;
    this.echo.connect(feedback);
    feedback.connect(master);feedback.connect(this.echo);
    const noise=this.noiseBuffer=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate);
    const data=noise.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    this.breath(238,.146,.117,181);
    this.breath(832,.032,.182,383);
    this.breath(99,.154,.071,63);
    this.beat=0;
    this.next=ctx.currentTime+.12;
    ctx.resume();
  }
  toggle(){
    this.enabled=!this.enabled;
    this.unlock();
    this.master.gain.setTargetAtTime(this.enabled ? 0.66:0,this.ctx.currentTime,.043);
    return this.enabled;
  }
  breath(freq,gain,rate,drift){
    const c=this.ctx;
    const wind=c.createBufferSource();
    wind.buffer=this.noiseBuffer;wind.loop=true;
    const filter=c.createBiquadFilter(),lfo=c.createOscillator(),mod=c.createGain(),level=c.createGain();
    filter.type='lowpass';filter.frequency.value=freq;
    level.gain.value=gain;
    lfo.frequency.value=rate;mod.gain.value=drift;
    lfo.connect(mod).connect(filter.frequency);
    wind.connect(filter).connect(level).connect(this.master);
    lfo.start();wind.start(0,Math.random()*3.7);
  }
  envelope(node,start,length,peak,attack,echo){
    const c=this.ctx,amp=c.createGain();
    amp.gain.setValueAtTime(.0001,start);
    amp.gain.exponentialRampToValueAtTime(peak,start+attack);
    amp.gain.exponentialRampToValueAtTime(.0001,start+length);
    node.connect(amp);amp.connect(this.master);
    if(echo)amp.connect(this.echo);
  }
  tone(freq,end,length,gain,delay=0,type='sine',attack=.004,echo=false){
    const c=this.ctx,start=c.currentTime+delay;
    const osc=c.createOscillator();osc.type=type;
    osc.frequency.setValueAtTime(freq,start);
    osc.frequency.exponentialRampToValueAtTime(end,start+length*.74);
    this.envelope(osc,start,length,gain,attack,echo);
    osc.start(start);osc.stop(start+length+.01);
  }
  noise(freq,end,length,gain,delay=0,q=.91,attack=.01){
    const c=this.ctx,start=c.currentTime+delay;
    const src=c.createBufferSource();src.buffer=this.noiseBuffer;
    const filter=c.createBiquadFilter();filter.type='bandpass';filter.Q.value=q;
    filter.frequency.setValueAtTime(freq,start);
    filter.frequency.exponentialRampToValueAtTime(end,start+length*.81);
    src.connect(filter);
    this.envelope(filter,start,length,gain,attack,false);
    src.start(start,Math.random()*1.5);src.stop(start+length+.01);
  }
  bell(f,d=0,volume=.1){
    for(const [o,g,len] of [[1,1,3.74],[2.01,.44,2.89],[2.72,.23,2.14],[4.11,.124,1.083],[5.97,.09,.575]])
      this.tone(f*o,f*o*.995,len,volume*g,d,'sine',.008,true);
  }
  drum(d=0,volume=.37){
    this.tone(119,36,.55,volume,d);
    this.tone(68,35,.78,volume*.52,d);
    this.noise(480,81,.32,volume*.57,d);
  }
  tick(battle){
    if(!this.ctx || this.ctx.state!=='running')return;
    const time=this.ctx.currentTime;
    if(this.next>time+.08)return;
    const fast=this.phase===2;
    const delay=Math.max(0,this.next-time);
    const i=this.beat++;
    const song=[146.83,164.81,196,220,246.94,293.66,246.94,220,196,164.81,146.83,110];
    if(i%4===0){
      const f=song[(i/4)%song.length];
      this.tone(f*.973,f*1.008,3.21,.072,delay,'sine',.39,true);
      this.tone(f*1.989,f*2,2.8,.021,delay,'triangle',.35,true);
      this.noise(f*3.19,f*3,1.38,.042,delay,7,.19);
    }
    if(i%12===0)this.bell(song[(i/4)%song.length]/2,delay,.074);
    if(battle && (i%4===0 || (fast&&[2,5,7].includes(i%8))))this.drum(delay,i%4===0 ? 0.37:.18);
    if(fast && i%8===7)this.drum(delay+.102,.121);
    this.next=time+delay+(fast ? 0.274:.459);
  }
  play(name){
    if(!this.ctx||!this.enabled)return;
    switch(name){
      case 'draw':this.bell(440,0,.14);this.noise(2700,8900,.72,.21);break;
      case 'sword':this.noise(570,3740,.271,.39,0,.86,.061);this.tone(147,.64*147,.17,.094);break;
      case 'pole':this.noise(172,2166,.396,.51,0,.71,.085);this.tone(112,52,.346,.25);break;
      case 'heavy':this.noise(364,87,.55,.7,0,.66,.093);this.tone(187,42,.38,.26);break;
      case 'wave':this.noise(2600,123,.943,.47,0,1.25,.12);this.bell(147);break;
      case 'parry':
        this.noise(7800,2183,.22,.58);this.drum(0,.56);
        for(const [i,f] of [987,1468,2142,3527,5411,7936].entries())
          this.tone(f,f*.992,2.1-i*.26,.234/(1+i*.34),0,'sine',.001,true);
        break;
      case 'block':this.noise(4017,1527,.18,.37);this.bell(412,0,.095);break;
      case 'cut':this.noise(1960,207,.317,.64);this.drum(0,.41);break;
      case 'hurt':this.noise(1003,84,.371,.76);this.tone(203,39,.48,.34,0,'triangle');break;
      case 'step':this.noise(940,144,.153,.113);break;
      case 'splash':
        this.noise(2110,760,.21,.19,0,.64,.019);
        this.noise(450,92,.3,.23,.014,.54);
        break;
      case 'roll':this.noise(550,140,.671,.45,0,1,.14);break;
      case 'drink':
        for(let i=0;i<4;i++)this.tone(220+i*19,491,.14,.091,.11*i+.16);
        this.bell(588,.5,.053);break;
      case 'break':this.bell(131);this.noise(4376,238,.717,.418);this.drum();break;
      case 'crash':this.noise(639,36,.89,.87);this.drum(0,.81);break;
      case 'execute':
        this.drum(.06,.92);this.tone(87,32,1.39,.71,.046,'triangle',.003,true);
        this.bell(82);this.noise(2430,45,1.46,1);this.tone(98,26,1.94,.94);break;
      case 'transform':this.tone(41,143,1.09,.344,0,'triangle',.58);this.noise(187,1209,1.5,.55,0,1,.71);break;
      case 'roar':
        this.drum(0,.77);
        for(const f of [67,71,123])this.tone(f*1.57,f,1.37,.131,0,'sawtooth',.129,true);
        this.noise(980,81,1.74,.74);break;
      case 'death':this.tone(131,32,3.9,.6);this.bell(73.42,.14,.24);break;
      case 'victory':[147,196,220,294].forEach((f,i)=>this.bell(f,i*.38,.16));break;
    }
  }
}
