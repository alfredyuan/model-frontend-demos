import * as T from '../vendor/three.module.js';
import {TAU, halo, paint, randomStream} from './arena.js';

const V=(...v)=>new T.Vector3(...v);
const clamp=T.MathUtils.clamp;
const additive={blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false};
const positionAttribute=n=>new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage);

class Trail {
  constructor(scene,noise){
    this.samples=[];
    const g=new T.BufferGeometry();
    this.p=positionAttribute(96);
    this.uv=new T.BufferAttribute(new Float32Array(192),2);
    g.setAttribute('position',this.p);
    g.setAttribute('uv',this.uv);
    const triangles=[];
    for(let i=0;i<94;i+=2)triangles.push(i,i+1,i+2,i+2,i+1,i+3);
    g.setIndex(triangles);
    const mat=new T.ShaderMaterial({
      ...additive,side:T.DoubleSide,uniforms:{flame:{value:0},noiseMap:{value:noise},time:{value:0}},
      vertexShader:`
        varying vec2 coord;
        void main(){
          coord=uv;
          gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec2 coord;
        uniform float flame,time;
        uniform sampler2D noiseMap;
        void main(){
          float v=coord.y;
          float u=coord.x;
          float n=texture2D(noiseMap,vec2(v*1.84,u*2.63-time*1.6)).r;
          float sparks=texture2D(noiseMap,vec2(v*8.,u*1.3-time)).r;
          float edge=exp(-abs(v-.93)*39.)*1.26+exp(-abs(v-.78)*90.)*.4;
          float taper=1.-smoothstep(.018,1.,u);
          float broad=v*(.29+.62*n)*taper;
          vec3 shade=mix(vec3(.47,.79,1.),vec3(1.,.45,.092),min(flame,1.));
          shade=mix(shade,vec3(1.,.063,.013),max(flame-1.,0.));
          vec3 light=mix(vec3(.96,.99,1.),vec3(1.,.53,.16),max(flame-1.,0.));
          float fade=smoothstep(.0,.06,v)*(1.-smoothstep(.92,1.,v));
          gl_FragColor=vec4((shade*broad*(1.3+sparks)+light*edge)*fade,taper);
        }`
    });
    this.mesh=new T.Mesh(g,mat);
    this.mesh.frustumCulled=false;
    this.mesh.renderOrder=4;
    this.mesh.visible=false;
    scene.add(this.mesh);
  }
  update(dt,actor,hot,color){
    const list=this.samples;
    const life=color===2 ? 0.238:.168;
    for(const s of list)s.age+=dt;
    while(list.length && list[list.length-1].age>life)list.pop();
    if(hot){
      if(list[0] && list[0].age>dt*1.8)list.length=0;
      const tip=actor.tipPos.clone();
      const base=actor.basePos.clone();
      tip.lerp(base,-.125);
      if(color>0)base.lerp(tip,-.35);
      list.unshift({tip,base,age:0});
      if(list.length>48)list.pop();
    }
    this.mesh.visible=list.length>1;
    if(!this.mesh.visible)return;
    list.forEach(({base,tip,age},i)=>{
      this.p.setXYZ(2*i,base.x,base.y,base.z);this.p.setXYZ(2*i+1,tip.x,tip.y,tip.z);
      this.uv.setXY(2*i,age/life,0);this.uv.setXY(2*i+1,age/life,1);
    });
    this.mesh.geometry.setDrawRange(0,(list.length-1)*6);
    this.mesh.material.uniforms.flame.value=color;
    this.mesh.material.uniforms.time.value+=dt;
    this.p.needsUpdate=this.uv.needsUpdate=true;
  }
}

// Batched tapered sparks. The head and tail are advanced in world space so
// camera movement during hit-stop preserves their direction and length.
class Streaks {
  constructor(scene,count,hot){
    this.count=count;
    this.alive=[];
    this.obj=new T.Object3D();
    const geometry=new T.OctahedronGeometry(1);
    const mat=new T.MeshBasicMaterial(hot?{...additive,vertexColors:false,fog:false}:{color:0xffffff});
    this.mesh=new T.InstancedMesh(geometry,mat,count);
    this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    this.mesh.frustumCulled=false;this.mesh.count=0;
    this.hot=hot;
    scene.add(this.mesh);
  }
  emit(pos,v,life,color,width,drag,gravity,stretch=1){
    if(this.alive.length===this.count)this.alive.shift();
    this.alive.push({p:pos.clone(),v,life,ttl:life,color:new T.Color(color),width,drag,gravity,stretch});
  }
  update(dt){
    const o=this.obj,up=V(0,1,0),dir=V(),c=new T.Color();
    let active=0;
    for(const particle of this.alive){
      const {p,v,life,width,drag,gravity,stretch}=particle;
      particle.ttl-=dt;
      if(particle.ttl<=0)continue;
      p.addScaledVector(v,dt);v.multiplyScalar(Math.exp(-drag*dt));v.y-=gravity*dt;
      if(p.y<.012) {
        p.y=.012;v.y=Math.abs(v.y)*.32;v.x*=.57;v.z*=.57;
        if(!this.hot)particle.ttl=Math.min(particle.ttl,.18);
      }
      const n=particle.ttl/life;
      o.position.copy(p);
      const s=width*Math.min(1,n*3.6);
      o.quaternion.setFromUnitVectors(up,dir.copy(v).normalize());
      o.scale.set(s,Math.max(s,v.length()*.0145*stretch*n),s);
      o.updateMatrix();
      this.mesh.setMatrixAt(active,o.matrix);
      c.copy(particle.color);
      if(this.hot)c.multiplyScalar(1.42*n+.19);
      this.mesh.setColorAt(active,c);
      this.alive[active++]=particle;
    }
    this.alive.length=this.mesh.count=active;
    this.mesh.instanceMatrix.needsUpdate=true;
    if(active)this.mesh.instanceColor.needsUpdate=true;
  }
}

function snowfall(scene){
  const r=randomStream(578);
  const n=1890;
  const geo=new T.BufferGeometry(),attr=positionAttribute(n);
  for(let i=0;i<n;i++)attr.setXYZ(i,(r()-.5)*32,r()*11,(r()-.5)*32);
  geo.setAttribute('position',attr);
  const mat=new T.ShaderMaterial({
    ...additive,
    uniforms:{time:{value:0},rage:{value:0}},
    vertexShader:`
      uniform float time,rage;
      varying vec4 tint;
      varying float hot;
      void main(){
        float a=fract(sin(position.x*3763.172)*471.324);
        float b=fract(cos(position.z*76.154)*664.145);
        hot=step(.697-.45*rage,a);
        vec3 p=position;
        p.x+=time*(.35+.74*b+rage*.54)+.39*sin(position.y+time*1.73);
        p.z+=.6*sin(time+a*71.);
        p.xz=mod(p.xz-cameraPosition.xz+16.,32.)-16.+cameraPosition.xz;
        p.y=mod(p.y+time*(.35+b)*mix(-.67,1.2,hot),11.);
        vec4 mv=viewMatrix*vec4(p,1.);
        float d=max(.46,-mv.z);
        float blink=.63+.34*sin(p.x*4.51+time*2.+p.z);
        tint=vec4(mix(vec3(.66,.78,.89),vec3(1.,.32,.056),hot),blink*smoothstep(.62,2.,d));
        gl_Position=projectionMatrix*mv;
        gl_PointSize=min(16.,(10.+14.*b+hot*24.)/d);
      }`,
    fragmentShader:`
      varying vec4 tint;
      varying float hot;
      void main(){
        vec2 p=gl_PointCoord-.5;
        p.y+=p.x*.46;
        p.y*=1.+hot*.85;
        gl_FragColor=vec4(tint.rgb,tint.a*exp(-dot(p,p)*12.));
      }`
  });
  const points=new T.Points(geo,mat);points.frustumCulled=false;scene.add(points);
  return mat.uniforms;
}

// The flame sheet follows the actual cutting edge. Its transverse axis
// turns towards the camera, so it stays visible throughout an overhead chop.
function bladeFire(scene,arena){
  const mat=new T.ShaderMaterial({
    ...additive,side:T.DoubleSide,
    uniforms:{...arena.common,start:{value:V()},end:{value:V()}},
    vertexShader:`
      uniform vec3 start,end;
      varying vec2 st;
      void main(){
        st=uv;
        vec3 axis=normalize(end-start);
        vec3 p=mix(start,end,uv.y*1.47-.18);
        vec3 across=normalize(cross(axis,cameraPosition-p));
        p+=across*(uv.x-.5)*1.48;
        p.y+=.15*uv.y;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      uniform sampler2D noiseMap;
      uniform float time,rage;
      varying vec2 st;
      void main(){
        vec2 p=st*vec2(1.59,.83)-vec2(.16*time,1.26*time);
        float heat=texture2D(noiseMap,p).r;
        float detail=texture2D(noiseMap,p*2.4-heat*.12).r;
        float fire=1.-abs(st.x-.5)*2.-abs(st.y-.45)*1.62;
        float mask=fire+.53*(heat-.5)+.32*(detail-.5);
        vec3 flame=mix(vec3(.97,.013,.003),vec3(1.,.36,.038),smoothstep(.38,.91,mask));
        float tongues=smoothstep(.17,.28,mask)*(.19+heat)*.82;
        gl_FragColor=vec4(flame,(tongues+.24*smoothstep(-.24,.34,fire))*rage);
      }`
  });
  const mesh=new T.Mesh(new T.PlaneGeometry(1,1,3,6),mat);
  mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh);
  return mesh;
}

export class Effects {
  constructor(scene,arena){
    this.scene=scene;this.arena=arena;
    this.r=randomStream(241);
    this.ash=snowfall(scene);
    this.sparks=new Streaks(scene,1060,true);
    this.debris=new Streaks(scene,220,false);
    this.trails=[new Trail(scene,arena.noise),new Trail(scene,arena.noise)];
    this.flashes=[];this.waves=[];this.ghosts=[];
    this.blur=new T.MeshBasicMaterial({color:0x9bb6c7,transparent:true,opacity:.137,depthWrite:false,blending:T.AdditiveBlending});
    this.warn=halo(scene,arena.glow,0xffad33,1);
    this.fire=halo(scene,arena.glow,0xff2405,1.39);
    this.blaze=bladeFire(scene,arena);
    this.motes=Array.from({length:9},()=>halo(scene,arena.glow,0xff3104,.47));
    this.flareTexture=paint(512,64,(c,w,h)=>{
      const g=c.createRadialGradient(0,0,0,0,0,1);
      g.addColorStop(0,'#fff');g.addColorStop(.11,'#ffedaaac');
      g.addColorStop(.46,'#ff862744');g.addColorStop(1,'#ff240000');
      c.translate(w/2,h/2);c.scale(w/2,h/2);c.fillStyle=g;c.fillRect(-1,-1,2,2);
    });
    this.lastGhost=-1;
  }
  clear(){
    for(const f of [...this.flashes,...this.ghosts,...this.waves])this.dispose(f);
    this.ghosts=[];this.waves=[];this.flashes=[];
    for(const trail of this.trails){trail.samples.length=0;trail.mesh.visible=false;}
    this.warn.material.opacity=this.fire.material.opacity=0;
    this.blaze.visible=false;
    this.motes.forEach(m=>m.visible=false);
    this.sparks.alive.length=this.debris.alive.length=0;
    this.sparks.mesh.count=this.debris.mesh.count=0;
    this.lastGhost=-1;
  }
  dispose(f){
    f.mesh.removeFromParent();
    if(f.ghost){f.material.dispose();return;}
    f.mesh.traverse(child=>{
      if(!child.isSprite)child.geometry?.dispose();
      child.material?.dispose();
    });
  }
  pulse(pos,color,size,life,streak=false){
    const mesh=halo(this.scene,streak?this.flareTexture:this.arena.glow,color,size,...pos.toArray(),1);
    if(streak)mesh.scale.y=size*.043;
    this.flashes.push({mesh,life,ttl:life});
  }
  impact(pos,type){
    const r=this.r,parry=type==='parry',blood=type==='blood';
    const count=parry?274:blood?51:61;
    for(let i=0;i<count;i++){
      const a=r()*TAU,v=(.087+r()*.913)*(parry?14.6:7.84);
      const velocity=V(Math.cos(a)*v,Math.sin(a)*v*.78+1.8,(r()-.5)*v);
      if(blood && i<33) {
        this.debris.emit(pos,velocity,.37+r()*.34,i%3?0x720408:0xbb1a0c,.016+r()*.023,2.4,13.3,1.3);
      }else{
        this.sparks.emit(pos,velocity,.18+r()*.64,i%4===0?0xfff4c2:i%3?0xff8016:0xff3f06,.0027+r()*.009,2.07,8.19,1.24);
      }
    }
    this.pulse(pos,blood?0xe42706:0xff9831,parry?3.27:1.26,.27);
    this.pulse(pos,0xffe7b0,parry?1.53:.62,.16);
    if(parry){
      this.pulse(pos,0xffdb87,6.47,.39,true);
      this.ring(pos,0xffbd53,1.96,.34,true);
    }
  }
  ring(pos,color,size,life,upright=false){
    const geom=new T.RingGeometry(upright ? 0.983:.93,1,84,1);
    const mat=new T.MeshBasicMaterial({...additive,color,side:T.DoubleSide});
    const mesh=new T.Mesh(geom,mat);
    mesh.position.copy(pos);
    if(!upright){mesh.rotation.x=-Math.PI/2;mesh.position.y=.053;}
    this.scene.add(mesh);
    this.flashes.push({mesh,life,ttl:life,size,upright});
  }
  shatter(pos,rage,burst=false){
    const r=this.r;
    const where=pos.clone();where.y=.19;
    const hot=rage>.18;
    for(let i=0;i<(burst?340:112);i++){
      const a=r()*TAU;
      const velocity=V(Math.cos(a),r()*(burst?1.7:.78),Math.sin(a)).multiplyScalar(2+r()*(burst?10:6));
      if(i%4===0)this.debris.emit(where,velocity,1.16,i%3?0x463a30:0x312422,.024+r()*.076,1.6,16,.26);
      else this.sparks.emit(where,velocity,.49+r()*.67,i%3?0xff5206:0xffb547,.009+r()*.014,1.46,5,1);
    }
    this.ring(pos,hot?0xff3810:0xe6c38b,burst?10:4.65,burst ? 0.87:.555);
    this.ring(pos,hot?0xff942a:0xffdfaa,burst?8:3.9,burst ? 0.794:.52);
    this.pulse(where,hot?0xff2904:0xff972a,burst?9:4,.58);
  }
  heal(pos){
    for(let i=0;i<116;i++){
      const a=this.r()*TAU;
      const p=pos.clone().add(V(.45*Math.sin(a),this.r(),.45*Math.cos(a)));
      this.sparks.emit(p,V(-Math.cos(a)*.33,1+this.r()*1.94,Math.sin(a)*.33),.42+this.r()*.68,0xffbe3b,.011,.31,.66,1.7);
    }
    this.pulse(pos.clone().add(V(0,1.03,0)),0xffac35,2.7,.71);
  }
  crescent(wave){
    const p=[],indices=[],colors=[];
    for(let j=0;j<=60;j++){
      const u=j/30-1,x=u*3.15,k=1-u*u;
      for(let i=0;i<4;i++){
        p.push(x,1.07+u*.53+Math.sin(i*1.9)*.13*k,-.097*x*x-i*.37*k);
        colors.push(...[[2,.82,.31],[1,.046,.015],[.51,.009,.004],[0,0,0]][i]);
        const n=p.length/3-1;
        if(i&&j)indices.push(n-5,n-4,n,n,n-1,n-5);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);
    const mesh=new T.Mesh(g,new T.MeshBasicMaterial({...additive,side:T.DoubleSide,vertexColors:true}));
    mesh.rotation.y=wave.yaw;
    this.scene.add(mesh);this.waves.push({mesh,wave});
  }
  ghost(actor,t){
    if(t<this.lastGhost)this.lastGhost=-1;
    if(t-this.lastGhost<.084 || t>.485)return;
    this.lastGhost=t;
    const mesh=new T.Group();
    const material=this.blur.clone();
    actor.root.traverseVisible(m=>{
      if(!m.isMesh)return;
      const echo=new T.Mesh(m.geometry,material);
      echo.matrixAutoUpdate=false;echo.matrix.copy(m.matrixWorld);mesh.add(echo);
    });
    this.scene.add(mesh);
    this.ghosts.push({mesh,material,ttl:.19,ghost:true});
  }
  update(dt,game){
    const p=game.player,b=game.boss;
    const t=this.ash.time.value+=dt;
    this.ash.rage.value=game.rage;
    const hot=p.attack && p.time>p.attack.from-.024 && p.time<p.attack.to;
    this.trails[0].update(dt,p.actor,hot||p.action==='parry'||game.execution,0);
    const bossHot=b.beats.some(beat=>beat.started && b.time<beat.until);
    this.trails[1].update(dt,b.actor,bossHot,b.phase===2?2:1);
    this.warn.position.copy(b.actor.tipPos);
    this.warn.material.color.setHex(b.redWarning?0xff2006:0xffb236);
    this.warn.material.opacity=b.warning*1.34;
    this.warn.scale.setScalar(1.15+b.warning*.99);
    this.fire.position.copy(b.actor.tipPos).lerp(b.actor.basePos,.37);
    this.fire.material.opacity=game.rage*.76;
    this.blaze.visible=game.rage>.026;
    this.blaze.material.uniforms.start.value.copy(b.actor.basePos);
    this.blaze.material.uniforms.end.value.copy(b.actor.tipPos);
    for(const [i,m] of this.motes.entries()){
      m.visible=game.rage>0;
      m.position.copy(b.actor.basePos).lerp(b.actor.tipPos,i/8);
      m.scale.setScalar(.43+.22*Math.cos(i*4.3+t*27));
      m.material.opacity=game.rage*(.66+this.r()*.46);
    }
    if(this.r()<dt*11){
      const pos=game.camera.cam.position.clone().add(V(this.r()*12-6,.1+this.r()*3.7,-3.2-this.r()*3.6));
      this.sparks.emit(pos,V(.81+this.r()*1.48,this.r()*.74+.17,.082),1.18,0xff7321,.006+.003*this.r(),.28,.1,.91);
    }
    if(game.rage>.08 || b.warning>.45){
      for(let i=0;i<Math.ceil(dt*(game.rage*182+52));i++){
        const pos=b.actor.basePos.clone().lerp(b.actor.tipPos,this.r());
        const v=V(this.r()*1.37-.52,this.r()*2+.4,this.r()-.5);
        this.sparks.emit(pos,v,.16+this.r()*.536,game.rage?0xff3202:0xff982a,.006+this.r()*.016,.58,.12,1.67);
      }
    }
    this.flashes=this.flashes.filter(f=>{
      f.ttl-=dt;
      const k=f.ttl/f.life;
      if(k<=0){this.dispose(f);return false;}
      if(f.size){
        f.mesh.scale.setScalar(Math.max(.001,1-k)*f.size);
        if(f.upright)f.mesh.quaternion.copy(game.camera.cam.quaternion);
      }
      f.mesh.material.opacity=k*(f.size ? 0.79:1.61);
      return true;
    });
    this.ghosts=this.ghosts.filter(f=>{
      f.ttl-=dt;
      if(f.ttl<=0){this.dispose(f);return false;}
      f.material.opacity=f.ttl*.33;return true;
    });
    this.waves=this.waves.filter(f=>{
      const w=f.wave;
      if(w.spent){this.dispose(f);return false;}
      f.mesh.position.copy(w.origin).addScaledVector(w.front,w.radius);
      const pt=f.mesh.localToWorld(V(this.r()*5.7-2.85,1.03,-.38));
      this.sparks.emit(pt,V(this.r()-.5,this.r()*2,0),.263,0xff2203,.025,.6,0);
      return true;
    });
    this.sparks.update(dt);this.debris.update(dt);
  }
}
