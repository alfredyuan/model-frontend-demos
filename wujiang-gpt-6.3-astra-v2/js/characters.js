import * as T from '../vendor/three.module.js';
import {TAU, paint, randomStream, halo} from './arena.js';

const V=(...xyz)=>new T.Vector3(...xyz);
const down=V(0,-1,0), up=V(0,1,0);
const clamp=T.MathUtils.clamp, mix=T.MathUtils.lerp;
const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
const rad=Math.PI/180;

// RGB, metallic response, polish. Colour and finish are stored per vertex,
// which lets all the inlay, scales and rivets on one bone share a draw call.
const inlay=[0xb88b49,.8,-.85], obsidian=[0x151820,.85,.84], iron=[0x424c54,.92,.76];
const steel=[0x252b2e,.89,.81], black=[0x101720,.68,.48],
  blue=[0x414644,.78,.74], silver=[0x8899a4,.92,.97],
  gold=[0xb58143,.85,.86], lightGold=[0xe5be73,.9,.91],
  bronze=[0x74502a,.79,.55], leather=[0x291915,.17,.34],
  linen=[0x172631,.06,.26], red=[0x931618,.1,.38],
  cord=[0x5e1710,.23,.49], skin=[0x965742,.02,.18],
  lips=[0x763125,.05,.3], hair=[0x110e10,.05,.32],
  eye=[0xff8323,0,2], gem=[0xb8150b,.65,.98],
  edge=[0xcce5fa,.92,1.2];

function etchingMap(){
  const r=randomStream(39);
  return paint(512,512,(c,w,h)=>{
    const im=c.createImageData(w,h);
    for(let i=0;i<w*h;i++){
      im.data.set([98+r()*60,104+r()*51,75+r()*154,255],i*4);
    }
    c.putImageData(im,0,0);
    for(let i=0;i<780;i++){
      const x=r()*w,y=r()*h;
      c.strokeStyle=i%2?'#70cbccad':'#a02c4099';
      c.lineWidth=.33+r()*.99;
      c.beginPath();c.moveTo(x,y);c.lineTo(x+3+r()*7,y+r()*45);c.stroke();
    }
  },false);
}

const armourVS=`
attribute vec3 pigment;
attribute vec2 finish;
varying vec3 vColor,vP,vN,vLocal;
varying vec2 vFinish;
void main(){
  vColor=pigment;
  vFinish=finish;
  vLocal=position;
  vP=(modelMatrix*vec4(position,1.)).xyz;
  vN=normalize((vec4(normalMatrix*normal,0.)*viewMatrix).xyz);
  gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
}`;

const armourFS=`
uniform float time, rage, flash, warn, boss, weapon, phase;
uniform vec3 lamps[5];
uniform sampler2D scratches,noiseMap;
varying vec3 vColor,vP,vN,vLocal;
varying vec2 vFinish;
vec3 illuminate(vec3 L, vec3 C, vec3 N, vec3 V, vec3 base, float metal, float shine) {
  float nl=max(0.,dot(N,L));
  vec3 H=normalize(V+L);
  float nh=max(dot(N,H),0.);
  float spec=pow(nh,12.)*.13+pow(nh,25.+shine*145.)*(.31+1.1*shine);
  vec3 f0=mix(vec3(.046),base*.92,metal);
  return (base*nl*(1.-metal*.49)+f0*spec*3.6)*C;
}
void main(){
  vec2 uv=(vLocal.xy+vLocal.z*vec2(.68,.31))*2.7;
  vec3 micro=texture2D(scratches,uv).rgb;
  float stain=texture2D(noiseMap,uv*1.6).r;
  float metal=vFinish.x;
  float patina=texture2D(noiseMap,uv*.51).r;
  float shine=abs(vFinish.y)*(.27+.76*micro.b)*(.79+.31*patina);
  float gilt=smoothstep(.026,.24,vColor.r-vColor.b)*metal;
  float seam=1.-step(0.,vFinish.y);
  vec3 N=normalize(vN+vec3(micro.rg-.5,0.)*metal*1.17);
  if(!gl_FrontFacing)N=-N;
  vec3 V=normalize(cameraPosition-vP);
  float fres=pow(1.-max(0.,dot(N,V)),3.);
  vec3 base=vColor*(.24+.69*stain+.35*micro.b)*(.51+.78*patina);
  vec3 col=base*(vec3(.26,.32,.43)+N.y*.23);
  col+=illuminate(normalize(vec3(-.6,.72,.46)),vec3(.74,.69,.60),N,V,base,metal,shine);
  col+=illuminate(normalize(vec3(.83,.47,-.33)),vec3(.43,.89,1.38),N,V,base,metal,shine);
  col+=illuminate(normalize(vec3(.07,.41,-1.)),vec3(2.4,.46,.19)*(1.+rage),N,V,base,metal,shine);
  col+=illuminate(normalize(vec3(-.52,.29,-.79)),vec3(.24,.51,.71),N,V,base,metal,shine);
  vec3 R=reflect(-V,N);
  // Two wide bands of sky reflection and a warm strip from the shore.
  float env=.19+.56*max(R.y,0.)+.92*exp(-abs(R.y-.23)*11.);
  col+=.44*metal*base*env*mix(vec3(.67,.88,1.1),vec3(1.13,.75,.42),max(R.x,0.));
  col+=metal*vec3(.07,.086,.10)*pow(max(R.y,0.),5.)*shine;
  for(int i=0;i<5;i++){
    vec3 d=lamps[i]-vP;
    col+=illuminate(normalize(d),vec3(2.45,.73,.21)/(1.+dot(d,d)*.41),N,V,base,metal,shine);
  }
  vec3 rim=mix(vec3(.20,.62,1.),vec3(1.48,.31,.076),smoothstep(-.21,.64,-N.z+N.x*.64));
  float glancing=pow(1.-clamp(dot(N,V),0.,1.),5.);
  vec3 ice=vec3(.41,.78,.97);
  float skyLine=exp(-abs(R.y-.22)*22.)+.5*exp(-abs(R.y-.67)*12.);
  col+=mix(ice,vec3(1.,.57,.2),gilt)*metal*shine*skyLine*(.085+.23*gilt);
  col+=mix(ice,rim,.36+boss*.64)*(.26*fres+glancing*.67*metal)*(1.+.26*rage);
  col+=vec3(.54,.26,.043)*gilt*shine*(.12+fres);
  float breath=.7+.3*sin(5.*time+vLocal.y*22.);
  col+=boss*rage*(vec3(.49,.046,.002)*glancing+vec3(1.87,.028,.002)*seam*(breath+.18));
  col+=vec3(2.6,.058,.001)*step(1.9,vFinish.y)*(.44+3.*rage);
  col+=step(1.12,vFinish.y)*(1.-step(1.9,vFinish.y))*vec3(.19,.28,.39);
  float blade=smoothstep(.52,1.1,vLocal.y)*weapon;
  float lava=texture2D(noiseMap,uv*vec2(1.3,.58)-vec2(.03,.21)*time).r;
  float veins=1.-smoothstep(.016,.067,abs(lava-.46));
  col+=blade*warn*vec3(1.73,.73-.66*phase,.014)*(.3+.7*stain);
  col+=weapon*boss*rage*vec3(1.92,.074,.004)*(.036+blade*.31+veins*(.76+breath));
  col*=1.-.3*gilt;
  col*=1.-.22*seam*(1.-rage);
  col+=vec3(.55,.101,.025)*flash*(.19+.81*fres);
  col*=.87+.19*smoothstep(.19,.67,stain);
  col+=vec3(.048,.016,.004)*metal*smoothstep(.72,.96,stain);
  col*=.67+.33*smoothstep(.02,.95,vP.y);
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

function bone(parent,name,x=0,y=0,z=0) {
  const part=new T.Group();part.name=name;
  part.position.set(x,y,z);
  parent.add(part);
  return part;
}

// Small geometry builder. Pack the decorative detail once, with correct
// normal transforms even on nonuniformly scaled and mirrored volumes.
class Armour {
  constructor(node){
    this.node=node;
    this.pos=[];this.nor=[];this.col=[];this.materials=[];this.idx=[];
  }
  add(g,finish,x=0,y=0,z=0,rot=null) {
    if(rot)g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot)));
    g.translate(x,y,z);
    const color=new T.Color(finish[0]), first=this.pos.length/3;
    const p=g.attributes.position,n=g.attributes.normal;
    for(let i=0;i<p.count;i++){
      this.pos.push(p.getX(i),p.getY(i),p.getZ(i));
      this.nor.push(n.getX(i),n.getY(i),n.getZ(i));
      this.col.push(color.r,color.g,color.b);
      this.materials.push(finish[1],finish[2]);
    }
    if(g.index) for(const index of g.index.array) this.idx.push(first+index);
    else for(let i=0;i<p.count;i++)this.idx.push(i+first);
    g.dispose();
  }
  ball(m,x,y,z,w,h=w,d=w,rot=null,seg=12) {
    this.add(new T.SphereGeometry(1,seg,Math.max(5,seg/2|0)).scale(w,h,d),m,x,y,z,rot);
  }
  rivet(m,x,y,z,r=.007){
    this.add(new T.IcosahedronGeometry(r,0),m,x,y,z);
  }
  box(m,x,y,z,w,h,d,rot=null){
    this.add(new T.BoxGeometry(w,h,d),m,x,y,z,rot);
  }
  rod(m,a,b,r,top=r,n=10){
    const start=V(...a),delta=V(...b).sub(start);
    const q=new T.Quaternion().setFromUnitVectors(up,delta.clone().normalize());
    const mid=start.addScaledVector(delta,.5);
    this.add(new T.CylinderGeometry(top,r,delta.length(),n).applyQuaternion(q),m,mid.x,mid.y,mid.z);
  }
  curl(m,r,points,n=12,sides=5){
    this.add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),n,r,sides,false),m);
  }
  // A curved cuirass, greave or helm. Rows run bottom to top, each described
  // by y, half width, depth, z offset, centre drop and lateral offset.
  shell(m,rows,start=-Math.PI,end=Math.PI,segments=22){
    const verts=[],idx=[];
    for(let j=0;j<rows.length;j++){
      const [Y,W,D,Z=0,drop=0,X=0]=rows[j];
      for(let i=0;i<=segments;i++){
        const a=mix(start,end,i/segments),c=Math.cos(a);
        const k=verts.length/3;
        verts.push(X+W*Math.sin(a),Y-drop*c*c,Z+D*c);
        if(j&&i) {
          const l=k-segments-1;
          idx.push(l-1,l,k-1,k-1,l,k);
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(idx);
    geo.computeVertexNormals();
    this.add(geo,m);
  }
  // A raised ridge between two sharpened bevels. Used for blades, helmet
  // flanges, eyebrows, beard locks, fluted pauldrons and the beast masks.
  ridge(m,outline,peak){
    const points=[];
    for(let i=0;i<outline.length;i++)points.push(...outline[i],...outline[(i+1)%outline.length],...peak);
    const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3));
    g.computeVertexNormals();
    this.add(g,m);
  }
  finish(mat){
    const g=new T.BufferGeometry();
    for(const [key,buffer,size] of [['position',this.pos,3],['normal',this.nor,3],['pigment',this.col,3],['finish',this.materials,2]])
      g.setAttribute(key,new T.Float32BufferAttribute(buffer,size));
    g.setIndex(this.idx);g.computeBoundingBox();
    const mesh=new T.Mesh(g,mat);
    mesh.name=this.node.name+' · 甲';
    this.node.add(mesh);
    return mesh;
  }
}

function beast(g,x,y,z,size,trim){
  const pt=(a,b,c)=>[x+a*size,y+b*size,z+c*size];
  g.ball(bronze,x,y,z,.83*size,.74*size,.41*size);
  for(const s of [-1,1]){
    const p=(a,b,c)=>pt(a*s,b,c);
    g.ridge(trim,[p(.02,.38,.35),p(.61,.67,.03),p(.97,.87,-.14),p(.76,.23,.27),p(.26,.07,.43)],p(.45,.42,.54));
    g.ball(black,...p(.33,.04,.42),size*.29,size*.18,size*.14,[0,0,s*.32],8);
    g.ball(eye,...p(.31,.065,.54),size*.158,size*.073,size*.072);
    g.curl(trim,size*.055,[p(.13,-.14,.52),p(.69,.04,.37),p(.72,-.21,.28),p(.46,-.43,.35)],7);
    g.rod(lightGold,p(.28,-.28,.58),p(.36,-.63,.71),.129*size,.079*size,9);
    g.rod(lightGold,p(.36,-.63,.71),p(.24,-.94,.66),.081*size,.001,9);
    g.curl(gold,size*.061,[p(.13,.27,.57),p(.59,.49,.38),p(.89,.84,.18),p(.78,1.1,.12)],9);
    g.curl(inlay,size*.039,[p(.28,-.28,.53),p(.62,-.17,.5),p(.84,.13,.24),p(.69,.22,.29),p(.64,.09,.32)],11);
    for(let j=0;j<3;j++){
      const y=.16-j*.23;
      g.ridge(j===1?gold:bronze,[p(.58,y+.12,.26),p(1.09,y+.37,-.32),p(.87,y-.16,.051),p(.62,y-.13,.31)],p(.76,y,.35));
    }
    g.ridge(bronze,[p(.57,-.28,.37),p(.94,-.09,.01),p(.67,-.84,.09),p(.43,-.52,.27)],p(.64,-.44,.34));
  }
  g.ridge(lightGold,[pt(0,.64,.4),pt(.18,.12,.48),pt(0,-.42,.69),pt(-.18,.12,.48)],pt(0,.16,.71));
  g.ball(gold,...pt(0,-.27,.51),size*.34,size*.154,size*.16);
  for(const s of [-1,1])g.ball(black,...pt(s*.16,-.29,.663),size*.081,size*.059,size*.03);
}

function headgear(g,boss,trim) {
  // Jaw, cheekbones, bridge, nose, mouth and the shaded eye sockets.
  g.shell(skin,[[-.123,.038,.054,.036],[-.098,.075,.087,.025],[-.039,.102,.103,.014],
    [.004,.111,.105,.01],[.041,.109,.107,.008],[.11,.089,.076],[.137,.012,.012]]);
  g.ridge(skin,[[0,.043,.12],[.022,-.043,.123],[0,-.052,.143],[-.022,-.043,.123]],[0,-.033,.16]);
  g.ball(lips,0,-.075,.118,.044,.009,.009);
  for(const s of [-1,1]) {
    g.ball(hair,.049*s,.002,.113,.044,.013,.011,[0,0,.19*s]);
    g.ball(boss?eye:silver,.043*s,.002,.125,.026,.004,.005,[0,0,.17*s]);
    
    g.ball(hair,.052*s,.014,.118,.052,.013,.013,[0,0,.31*s]);
    g.ridge(skin,[[s*.026,-.017,.119],[s*.098,-.002,.079],[s*.072,-.068,.096]],[s*.064,-.026,.118]);
    if(boss){
      g.curl([0x2a1917,.01,.25],.005,[[s*.014,.016,.134],[s*.046,.032,.131],[s*.09,.049,.099]]);
      g.curl(hair,.012,[[0,-.053,.14],[s*.035,-.057,.128],[s*.069,-.08,.119],[s*.097,-.108,.117]]);
      for(let i=0;i<4;i++) {
        const x=s*(.04+i*.016);
        g.ridge(hair,[[x,-.062,.111],[x+s*.015,-.025,.078],[x+s*.022,-.174+i*.009,.12]], [x,-.108,.127]);
      }
    }
  }
  if(boss) {
    g.ball(hair,0,-.121,.086,.076,.046,.076);
    for(let i=-8;i<=8;i++){
      const x=i*.008;
      g.ridge(i%2?hair:[0x251a17,.04,.31],[[x-.012,-.085,.127],[x+.012,-.082,.119],[x*1.17+.019,-.281+Math.abs(x)*1.4+.011*Math.cos(i*6.9),.217]],[x,-.137,.173]);
    }
  } else {
    g.shell(black,[[-.129,.06,.064,.047],[-.049,.103,.131,.014,.016],[-.012,.11,.122,.013]],-1.67,1.67);
    for(let i=-2;i<=2;i++)g.rod(blue,[i*.026,-.03,.14-Math.abs(i)*.006],[i*.017,-.106,.122],.005,.003);
  }
  // Rear lames flare over the nape.
  for(let i=0;i<4;i++){
    const y=-.15+i*.05,w=.175-i*.012;
    g.shell(i%2?steel:black,[[y,w,w,.002,.019],[y+.052,w-.016,w-.017,0,.02]],1.06,TAU-1.06);
    g.shell(trim,[[y,w+.001,w+.001,0,.02],[y+.006,w,w,0,.02]],1.06,TAU-1.06);
  }
  g.shell(black,[[.023,.136,.144],[.076,.138,.147],[.128,.116,.132],[.161,.069,.081],[.174,.014,.02]]);
  for(let i=0;i<12;i++){
    const a=i*TAU/12;
    g.curl(i%3===0?trim:blue,.0045,[[.139*Math.sin(a),.064,.15*Math.cos(a)],
      [.121*Math.sin(a),.122,.134*Math.cos(a)],[.067*Math.sin(a),.164,.083*Math.cos(a)],[0,.171,0]],8);
  }
  g.shell(trim,[[.045,.145,.166,0,.014],[.058,.143,.158,0,.014],[.071,.14,.151,0,.014]]);
  for(let i=0;i<20;i++){
    const a=i*TAU/20;
    g.rivet(lightGold,.145*Math.sin(a),.055-.014*Math.cos(a)**2,.164*Math.cos(a),.0055);
  }
  for(const s of [-1,1]){
    const p=(x,y,z)=>[s*x,y,z];
    g.ridge(steel,[p(.093,.043,.094),p(.141,.055,.035),p(.148,-.11,.056),p(.092,-.135,.109)],p(.125,-.036,.117));
    g.curl(trim,.005,[p(.094,.045,.104),p(.103,-.036,.12),p(.092,-.135,.108)]);
    g.ball(trim,...p(.138,.024,.011),.016,.043,.042);
    g.ball(black,...p(.15,.024,.011),.011,.031,.031);
    if(!boss)continue;
    // Overlapping pinions sweep back along the temple.
    for(let i=0;i<4;i++){
      const b=.147+i*.024,z=.051-i*.043,y=.302-.022*i;
      g.ridge(i%2?gold:bronze,[p(.086,.053,.105-i*.032),p(b-.034,y-.085,z+.044),p(b+.021,y,z-.071),p(b+.009,.138-i*.014,z-.012),p(.125,.066,.056-i*.034)],p(b,.153-i*.01,z+.033));
      g.curl(lightGold,.0032,[p(.112,.074,.119-i*.037),p(b,.151-i*.012,z+.034),p(b+.021,y,z-.071)],9);
    }
    g.ridge(gold,[p(.008,.061,.155),p(.094,.131,.127),p(.188,.248,.006),p(.143,.086,.073),p(.074,.044,.14)],p(.097,.1,.15));
    g.curl(lightGold,.006,[p(.018,.069,.167),p(.113,.133,.125),p(.185,.24,.015)]);
    g.ridge(black,[p(.032,.078,.159),p(.086,.097,.151),p(.15,.188,.068)],p(.094,.117,.145));
  }
  g.ridge(trim,[[-.032,.063,.161],[0,.014,.178],[.032,.063,.161],[0,boss ? 0.215:.124,.117]],[0,.085,.188]);
  g.ball(gem,0,.071,.188,.013,.021,.007);
  g.rod(trim,[0,.143,0],[0,.205,0],.047,.03);
  g.ball(red,0,.212,0,.058,.041,.058);
}

function body(g,boss,trim) {
  const W=boss ? 0.248:.215, D=boss ? 0.163:.142;
  g.shell(linen,[[-.234,W*.74,.101],[-.101,W,.137],[.05,W*1.03,D],[.119,.126,.106]]);
  g.rod(skin,[0,.068,0],[0,.201,0],.089,.084);
  for(let j=0;j<5;j++){
    const y=j*.054-.21,w=W*(.819+j*.048),d=D*(.86+j*.052);
    g.shell(j%2?steel:black,[[y,w,d,0,.051],[y+.049,w+.009,d+.008,0,.044],[y+.062,w,d,0,.044]]);
    for(let k=0;k<22;k++){
      const a=k*TAU/22,c=Math.cos(a),s=Math.sin(a);
      g.rod(blue,[s*w,y-c*c*.051,c*d],[s*(w+.009),y+.047-c*c*.044,c*(d+.008)],.0035);
      g.rivet(j%2?bronze:trim,s*(w+.004),y+.019-.051*c*c,c*(d+.005),.005);
    }
    g.shell(j===0?trim:bronze,[[y,w+.003,d+.003,0,.053],[y+.006,w+.003,d+.003,0,.053]]);
  }
  g.shell(steel,[[.002,W+.003,D+.015,0,.069],[.065,W,D+.014],[.104,W*.71,D*.82]]);
  g.shell(trim,[[-.007,W+.009,D+.023,0,.067],[.003,W+.009,D+.025,0,.067],[.012,W+.006,D+.019,0,.067]]);
  for(const s of [-1,1]){
    g.curl(trim,.012,[[s*.204,.074,.068],[s*.17,.048,.129],[s*.07,.023,D+.024],[0,-.012,D+.033]]);
    g.curl(leather,.021,[[s*.174,.04,.139],[s*.16,.104,.054],[s*.15,.074,-.114],[s*.026,-.14,-.149]]);
    for(let k=0;k<4;k++) {
      const z=D+.021-.005*k, x=k*.022*s;
      g.curl(boss?gold:blue,.004,[[x,-.129,z],[x+s*.051,-.089,z-.016],[x+s*.098,-.066,z-.034],[x+s*.068,-.11,z-.019]],8);
    }
    g.ball(trim,.173*s,.063,.133,.039,.04,.021);
    g.ball(boss?gem:black,.173*s,.063,.154,.02,.02,.01);
  }
  if(boss){
    for(const s of [-1,1]){
      const x=.126*s;
      g.ball(steel,x,-.043,.157,.123,.108,.049,[0,.43*s,0],20);
      for(const [r,mat] of [[.101,gold],[.087,bronze],[.061,inlay]]){
        g.add(new T.TorusGeometry(r,.005,6,24),mat,x,-.04,.191,[0,s*.33,0]);
      }
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4;
        const at=(r,u,z)=>[x+r*Math.cos(u),-.04+r*Math.sin(u),z-.32*s*r*Math.cos(u)];
        g.ridge(i%2?bronze:gold,[at(.025,a,.21),at(.053,a+.41,.206),at(.085,a,.197),at(.053,a-.41,.202)],at(.048,a,.222));
        g.rivet(lightGold,...at(.096,a,.202),.006);
      }
      g.ball(lightGold,x,-.04,.211,.019,.021,.006);
    }
    beast(g,0,-.023,.218,.071,lightGold);
  }
  else g.rod(leather,[-.18,.1,.108],[.162,-.193,.117],.027);
  for(let i=0;i<3;i++){
    g.add(new T.TorusGeometry(.121+i*.009,.029,8,26).scale(1.17,1,.91),boss?(i===0?red:cord):linen,0,.13-i*.021,0,[1.46,.12*i,0]);
  }
}

function hipsArmour(g,boss,trim){
  const w=boss ? 0.213:.161;
  g.ball(leather,0,.016,0,w,.115,.129);
  g.shell(boss?cord:linen,[[-.137,w+.086,.203],[-.1,w+.054,.195],[.04,w+.011,.155]]);
  // The hem is scalloped. Each hanging plate has a bevel, a raised spine
  // and cord holes, with staggered openings over the leading thigh.
  for(let k=0;k<10;k++){
    const a=k*TAU/10,centre=k%5===0;
    if(k===1||k===9)continue;
    const hem=centre?.121:k%2?.012:.063;
    for(let j=0;j<5;j++){
      const y=.056-(j+1)*(.056+hem*.19),w0=w+.053+j*.023,d=.177+j*.033;
      const point=(angle,H,r)=>[Math.sin(angle)*(w0+r),H,Math.cos(angle)*(d+r)];
      const half=centre?.326:.305-j*.008;
      g.shell(j%2?obsidian:steel,[[y,w0,d],[y+.014,w0+.002,d+.002],[y+.082,w0-.026,d-.03]],a-half,a+half,7);
      g.shell(j===4?trim:inlay,[[y,w0+.003,d+.003],[y+(j===4?.012:.005),w0+.006,d+.006]],a-half,a+half,7);
      for(const sign of [-1,1]){
        const b=a+sign*half;
        g.rod(bronze,point(b,y,0),point(b,y+.073,-.021),.004,.004,5);
        for(const i of [.37,.8])g.rivet(trim,...point(a+sign*half*i,y+.026,.002),.0061);
      }
      if(boss||centre){
        const q=u=>point(a+u,y+.021,.008);
        g.ridge(centre?gold:bronze,[q(-.19),point(a,y+.047,0),q(.19),point(a,y+.003,.008)],point(a,y+.023,.016));
      }
    }
  }
  g.shell(leather,[[.002,w+.03,.176],[.106,w+.012,.157]]);
  for(const y of [.008,.088])g.shell(trim,[[y,w+.034,.176],[y+.007,w+.036,.178]]);
  for(let i=-8;i<=8;i++){
    const a=i*TAU/17;
    g.shell(i%2?bronze:obsidian,[[.016,w+.035,.18],[.078,w+.035,.18]],a-.16,a+.16,5);
    g.add(new T.TorusGeometry(.021,.004,5,10),trim,Math.sin(a)*(w+.032),.048,Math.cos(a)*.18,[0,a,0]);
    g.rivet(gold,Math.sin(a)*(w+.037),.048,Math.cos(a)*.183,.009);
  }
  g.shell(boss?red:cord,[[.082,w+.017,.158],[.116,w+.015,.156],[.132,w+.01,.15]]);
  beast(g,0,.048,.19,boss?.084:.056,trim);
  if(!boss) {
    g.curl(cord,.009,[[-.15,.088,-.128],[-.221,.044,-.181],[-.234,-.01,-.185]]);
  }
}

function pauldron(g,s,boss,trim) {
  const w=boss ? 0.198:.122;
  const dx=s*(boss?.079:.051);
  g.ball(black,dx,0,0,w,.128,w*.96);
  for(let i=0;i<3;i++){
    const h=-.162+i*.077, r=w+.027-i*.015;
    g.shell(i%2?black:steel,[[h,r,r*.92,0,.034,dx],[h+.07,r-.016,r*.86,0,.016,dx],[h+.094,r-.046,r*.77,0,0,dx]]);
    g.shell(trim,[[h,r+.002,r*.93,0,.034,dx],[h+.009,r+.003,r*.94,0,.034,dx]]);
    for(let j=0;j<13;j++){
      const a=j*TAU/13;
      g.rivet(trim,dx+r*Math.sin(a),h+.026-.029*Math.cos(a)**2,r*.93*Math.cos(a));
    }
  }
  g.shell(blue,[[.017,w,w,0,0,dx],[.079,w*.9,w*.89,0,0,dx],[.131,w*.34,w*.35,0,0,dx],[.133,.001,.001,0,0,dx]]);
  for(let j=0;j<3;j++){
    const z=(j-1)*.072;
    const tip=[dx+s*w*1.24,.134+.043*(1-Math.abs(j-1)),z];
    g.ridge(boss?gold:steel,[[dx,.103,z],[dx+s*w*.69,.063,z-.057],tip,[dx+s*w*.9,.043,z+.044]], [dx+s*w*.74,.112,z]);
  }
  if(boss){
    beast(g,dx,.014,.18,.166,lightGold);
    for(let i=0;i<3;i++){
      const y=-.143+.073*i;
      for(const side of [-1,1]){
        const points=[0,.38,.72,1.05,1.43,1.74].map((a,j)=>[dx+s*(.225-i*.015)*Math.sin(a),y+.026*Math.sin(j*2),side*(.209-i*.013)*Math.cos(a)]);
        g.curl(inlay,.006,points,16);
      }
    }
  }
  else {
    g.curl(trim,.006,[[dx,.014,.134],[dx+s*.086,.076,.073],[dx+s*.105,.092,0],[dx+s*.086,.076,-.073],[dx,.014,-.134]]);
    g.ball(bronze,dx,-.017,-.134,.036,.036,.011);
  }
}

function limbs(part,boss,s,mat,trim) {
  let g=new Armour(part.shoulder);
  pauldron(g,s,boss,trim);g.finish(mat);
  g=new Armour(part.upper);
  g.shell(linen,[[-.31,.068,.071],[-.21,.092,.091,.009],[-.151,.105,.099],[-.04,.09,.081],[0,.063,.061]]);
  for(let i=0;i<3;i++){
    const y=-.192-i*.043,r=.111-i*.006;
    g.shell(i%2?leather:steel,[[y,r,r],[y+.057,r-.011,r-.006]]);
    g.shell(bronze,[[y,r+.002,r+.002],[y+.007,r+.002,r+.002]]);
  }
  g.ball(steel,0,-.3,0,.087,.088,.087);
  g.finish(mat);
  g=new Armour(part.fore);
  g.shell(leather,[[-.298,.053,.053],[-.19,.067,.072],[-.071,.089,.089],[.019,.059,.062]]);
  for(let i=0;i<4;i++) {
    const y=-.251+i*.055,r=.065+.012*i;
    g.shell(i%2?obsidian:steel,[[y,r-.004,r-.004],[y+.049,r+.004,r+.005],[y+.061,r-.008,r-.008]]);
    g.shell(i===0||i===3?trim:inlay,[[y,r,r],[y+.009,r+.003,r+.003]]);
    for(let j=0;j<8;j++)g.rivet(bronze,Math.sin(j*.785)*r,y+.021,Math.cos(j*.785)*r,.006);
  }
  for(let i=0;i<4;i++){
    const fn=(x,y,z)=>[x*Math.cos(i*1.571)+z*Math.sin(i*1.571),y,z*Math.cos(i*1.571)-x*Math.sin(i*1.571)];
    g.ridge(boss?bronze:iron,[fn(0,.006,.099),fn(.038,-.087,.089),fn(0,-.24,.073),fn(-.038,-.087,.089)],fn(0,-.082,.123));
    g.curl(trim,.004,[fn(0,0,.101),fn(0,-.082,.125),fn(0,-.226,.079)],6);
  }
  g.ball(leather,0,-.286,0,.061,.072,.058);
  for(let i=0;i<4;i++){
    g.ball(i%2?steel:black,0,-.25-i*.024,.032,.061,.016,.041);
    g.ball(blue,s*.041,-.252-i*.024,.031,.026,.014,.032);
  }
  g.ball(leather,-s*.04,-.278,.042,.025,.048,.029,[.28,0,s*.49]);
  g.finish(mat);
  g=new Armour(part.thigh);
  const f=boss?1.09:.93;
  // Independently hinged thigh guards follow the femur even in a deep lunge.
  for(let j=0;j<5;j++){
    const w=f*(.149-j*.004),y=-.273+j*.047;
    const l=s*.35-1.03,r=l+2.06;
    g.shell(j%2?black:steel,[[y,w,w+.026,0,.024],[y+.049,w-.004,w+.016],[y+.071,w-.016,w+.007]],l,r,10);
    g.shell(j%2?inlay:trim,[[y,w+.003,w+.03,0,.024],[y+.008,w+.005,w+.031,0,.024]],l,r,10);
    for(let i=0;i<6;i++){
      const a=l+.131+i*.352;
      g.rivet(trim,Math.sin(a)*w,y+.024-.023*Math.cos(a)**2,Math.cos(a)*(w+.026),.006);
    }
  }
  g.shell(linen,[[-.46,.076,.079],[-.359,.093*f,.087*f,.013],[-.199,.123*f,.119*f,-.003],[-.09,.133*f,.126*f],[-.03,.119*f,.116*f],[.025,.089,.097]]);
  for(let i=0;i<4;i++){
    const y=-.234-i*.053,w=(.129-i*.008)*f;
    g.shell(i%2?obsidian:steel,[[y,w,w+.012,.008,.025],[y+.022,w,w+.01,.008,.017],[y+.066,w+.002,w+.008,.004,.021]]);
    g.shell(i%3?inlay:trim,[[y,w+.002,w+.014,.008,.026],[y+.006,w+.003,w+.015,.008,.025]]);
    for(let j=-2;j<=2;j++)g.rivet(bronze,w*Math.sin(j*.56),y+.011,.011+(w+.011)*Math.cos(j*.56),.005);
  }
  g.finish(mat);
  g=new Armour(part.shin);
  g.ball(leather,0,-.014,0,.093*f,.098,.092*f);
  g.shell(black,[[-.469,.062,.067],[-.345,.073,.075,-.002],[-.213,.094*f,.099*f,-.015],[-.133,.095*f,.096*f,-.008],[-.048,.078,.081]]);
  // Convex, fluted greaves with calf straps and a separate knee boss.
  for(let i=0;i<4;i++){
    const y=-.394+i*.082,w=(.082+i*.009)*f;
    g.shell(i%2?steel:obsidian,[[y,w-.006,w,0,.014],[y+.048,w,w+.001],[y+.092,w-.001,w-.004]],-2.3,2.3,16);
    g.shell(i%3?bronze:trim,[[y,w-.005,w+.004,0,.013],[y+.01,w-.002,w+.005,0,.014]]);
    for(const side of [-1,1])g.rivet(trim,side*w*.81,y+.023,w*.64,.006);
  }
  for(const side of [-1,1]){
    g.ridge(iron,[[0,-.097,.124],[side*.068,-.135,.086],[side*.031,-.34,.081],[0,-.421,.086]],[side*.014,-.213,.128]);
    g.curl(bronze,.005,[[side*.073,-.093,.083],[side*.052,-.231,.099],[side*.029,-.373,.082]],8);
  }
  g.rod(trim,[0,-.107,.133],[0,-.384,.095],.011,.002);
  const ring=[[0,.096,.093],[-.097,.021,.068],[-.081,-.058,.09],[0,-.147,.127],[.081,-.058,.09],[.097,.021,.068],[0,.096,.093]];
  g.ridge(blue,ring.slice(1),[0,-.016,.152]);
  g.curl(trim,.007,ring,18);
  if(boss)beast(g,0,-.014,.132,.061,gold);
  else g.ridge(bronze,[[0,.055,.127],[.042,-.006,.13],[0,-.103,.142],[-.042,-.006,.13]],[0,-.016,.158]);
  g.finish(mat);
  g=new Armour(part.foot);
  // Layered hide sole, curved toe cap and articulated instep.
  g.shell(leather,[[-.0995,.081,.141,.051],[-.093,.091,.158,.054],[-.063,.094,.16,.054],[-.036,.089,.157,.055],[.01,.081,.121,.022],[.052,.067,.079,-.004]]);
  g.shell(bronze,[[-.083,.093,.16,.056],[-.076,.094,.162,.055]]);
  g.shell(steel,[[-.075,.091,.111,.114],[-.047,.094,.124,.115],[-.014,.085,.108,.116],[.009,.066,.077,.115],[.014,.008,.018,.124]]);
  for(let j=0;j<3;j++){
    const y=-.021+j*.029,z=.061-j*.027;
    g.shell(j===2?obsidian:blue,[[y,.091,.124,z,.011],[y+.032,.081,.113,z-.016]]);
    g.shell(j===2?trim:bronze,[[y-.007,.092,.125,z,.011],[y,.093,.125,z,.011]]);
  }
  g.ridge(trim,[[0,.022,.125],[.036,-.009,.19],[0,.009,.243],[-.036,-.009,.19]],[0,.024,.195]);
  g.finish(mat);
}

function weapon(g,boss) {
  if(!boss) {
    g.rod(leather,[0,-.214,0],[0,.112,0],.024);
    for(let i=0;i<11;i++)g.rod(bronze,[0,-.177+i*.025,0],[0,-.17+i*.025,0],.025);
    g.add(new T.TorusGeometry(.052,.012,8,24),gold,0,-.25,0);
    g.ball(gold,0,.102,0,.112,.028,.041);
    g.ball(black,0,.101,.034,.031,.023,.012);
    g.ball(bronze,0,-.191,0,.04,.022,.029);
    for(const s of [-1,1]) {
      const poly=[[0,.112,0],[s*.047,.115,0],[s*.026,1.096,0],[0,1.26,0]];
      g.ridge(s===1?edge:silver,poly,[0,.735,.022]);
      g.ridge(s===1?silver:edge,poly.slice().reverse(),[0,.735,-.022]);
    }
    for(const s of [-1,1]){
      g.ridge(steel,[[0,.167,s*.022],[.012,.18,s*.021],[0,1.073,s*.012],[-.012,.18,s*.021]],[0,.671,s*.026]);
      g.rod(iron,[0,.159,s*.022],[0,1.107,s*.016],.004,.001);
      g.curl(lightGold,.009,[[0,.122,0],[s*.075,.106,0],[s*.116,.126,0],[s*.095,.148,0],[s*.072,.126,0]],12);
      g.add(new T.TorusGeometry(.039,.005,7,18),bronze,0,-.25,s*.008);
    }
    for(let i=0;i<3;i++) g.rod(gold,[0,.119+i*.016,0],[0,.13+i*.016,0],.046-i*.003);
    return;
  }
  // Total length in model units is 3.4 / 1.65. The shaft, crescent axe,
  // counter hook and spear point are all children of the same grip.
  const bottom=-.685, tip=bottom+3.4/1.65;
  g.rod(black,[0,bottom+.06,0],[0,.94,0],.025,.024,14);
  for(let i=0;i<39;i++){
    const y=-.61+i*.038;
    g.rod(i%5===0?gold:bronze,[0,y,0],[0,y+.007,0],.027);
  }
  for(let i=0;i<4;i++){
    const thread=Array.from({length:61},(_,j)=>[.025*Math.sin(i*1.571+j*.74),-.585+j*.022,.025*Math.cos(i*1.571+j*.74)]);
    g.curl(i%2?inlay:gold,.0027,thread,101,4);
  }
  for(const y of [-.626,-.422,.131,.457,.689,.81,.903]){
    g.rod(gold,[0,y,0],[0,y+.049,0],.034,.03,12);
    g.rod(lightGold,[0,y+.016,0],[0,y+.023,0],.037);
  }
  g.rod(lightGold,[0,bottom,0],[0,-.61,0],.002,.045);
  g.rod(bronze,[0,.747,0],[0,1.08,0],.043,.021);
  for(const s of [-1,1]){
    const point=[[0,.92,0],[s*.071,1.027,0],[s*.046,1.175,0],[0,tip,0]];
    g.ridge(s>0?silver:edge,point,[0,1.115,.035]);
    g.ridge(s>0?edge:silver,point.slice().reverse(),[0,1.115,-.035]);
    g.curl(gold,.011,[[0,.841,.04],[s*.059,.98,.037],[0,1.174,.027]]);
    const k=s<0?1:.73;
    const p=(x,y,z=0)=>[x*s*k,.924+(y-.924)*k,z];
    const outer=[],inner=[],inset=[];
    for(let i=0;i<=22;i++){
      const a=i/22,t=Math.sin(a*Math.PI),y=.568+.645*a;
      outer.push(p(.101+t*.155,y));
      inner.push(p(.101+t*.104,y,.021*t));
      inset.push(p(.101+t*.047,y,.029*t));
      if(i){
        const q=i-1;
        for(const [from,to,mat] of [[outer,inner,edge],[inner,inset,obsidian]]){
          const band=[from[q],from[i],to[i],to[q]];
          g.ridge(mat,band,band.reduce((a,b)=>a.map((x,j)=>x+b[j]*.25),[0,0,.001]));
        }
      }
    }
    g.curl(lightGold,.005,inner,24);
    g.curl(gold,.008,inset,24);
    g.ridge(blue,[p(.017,.988),p(.17,.972),p(.16,.825),p(.015,.813)],p(.098,.907,.038));
    for(const z of [-.026,.034]){
      g.curl(gold,.012,[p(.009,.773,z),p(.172,.891,z),p(.115,.947,z),p(.061,.894,z),p(.103,.883,z)],19);
      g.curl(lightGold,.006,[p(.03,.961,z),p(.128,1.01,z),p(.12,1.108,z)]);
    }
  }
  beast(g,0,.892,.045,.064,lightGold);
}

function brocade(boss){
  const r=randomStream(459);
  return paint(512,640,(c,w,h)=>{
    c.fillStyle=boss?'#88101a':'#101e29';
    c.fillRect(0,0,w,h);
    const grad=c.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'#08021438');grad.addColorStop(.2,'#19040c0d');grad.addColorStop(1,'#12000bd4');
    c.fillStyle=grad;c.fillRect(0,0,w,h);
    for(let i=0;i<w;i+=3){
      c.fillStyle=i%2?'#ffcab210':'#17060913';c.fillRect(i,0,1,h);
    }
    c.strokeStyle=boss?'#e09c43a1':'#a2a89d9c';
    for(const offset of [15,24,37]){
      c.lineWidth=offset===24?6:2;
      c.strokeRect(offset,0,w-offset*2,h-offset);
    }
    for(const s of [-1,1]){
      c.save();c.translate(256,190);c.scale(s,1);
      c.lineWidth=3;
      for(let j=0;j<4;j++){
        c.beginPath();c.moveTo(0,111-j*10);
        c.bezierCurveTo(134,54-j*16,4,-45,146,-113+j*12);
        c.bezierCurveTo(22,-77,-16,104,106,31);
        c.stroke();
      }
      c.restore();
    }
    c.beginPath();c.arc(256,182,117,0,TAU);c.stroke();
    c.fillStyle='#000';c.globalCompositeOperation='destination-out';
    for(let i=0;i<90;i++){
      const x=r()*w;
      c.beginPath();c.moveTo(x,h);
      c.lineTo(x+21*r(),h-r()**3*135);c.lineTo(x+21*r(),h);c.fill();
    }
    for(let i=0;i<150;i++) c.fillRect(r()*w,h-5-r()*135,r()*7,r()*20);
  });
}

// Tapered silk strands. Verlet integration is performed in world space so
// a reversal of the shaft or the head imparts momentum to the tassel.
function silk(node,shaft,side){
  const count=14, step=shaft?.029:.053;
  const geo=new T.PlaneGeometry(1,1,1,count),attr=geo.attributes.position;
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:side%2?0xad0e16:0x710810,emissive:0x310104,side:T.DoubleSide,roughness:.68}));
  node.add(mesh);mesh.frustumCulled=false;
  const points=Array.from({length:count+1},()=>V()),last=points.map(()=>V());
  const anchor=V(side*.014,shaft?.767:.214,shaft?.028:0);
  const v=V(),q=V(),inv=new T.Matrix4();
  function animate(t,speed,drop,tuck,fallen,dt,reset){
    const matrix=node.matrixWorld,scale=node.parent.getWorldScale(v).x;
    inv.copy(matrix).invert();
    const length=step*scale;
    points[0].copy(anchor).applyMatrix4(matrix);
    for(let i=1;i<=count;i++){
      const p=points[i];
      if(reset||!dt||p.distanceTo(points[0])>length*count*2.1){
        p.copy(points[0]).addScaledVector(v.set(.65,shaft?-.74:.15,-.57),length*i);
        last[i].copy(p);
      }
      const phase=t*5.4-i*.32+side*.82;
      v.subVectors(p,last[i]).multiplyScalar(Math.exp(-6*dt));
      last[i].copy(p);
      p.add(v).addScaledVector(q.set((shaft?4:17)+Math.cos(phase)*5,(shaft?-16:8-i*1.74)+4*Math.sin(phase),-3+side*1.8),dt*dt);
    }
    for(let j=0;j<4;j++)for(let i=1;i<=count;i++){
      const p=points[i],prev=points[i-1];
      v.subVectors(p,prev);
      v.multiplyScalar(1-length/Math.max(.00001,v.length()));
      if(i>1&&j<3){prev.addScaledVector(v,.4);v.multiplyScalar(.6)}
      p.sub(v);p.y=Math.max(.039,p.y);
    }
    for(let i=0;i<=count;i++){
      const width=(shaft?.015:.02)*(1-i/count*.96);
      q.copy(points[i]).applyMatrix4(inv);
      const a=i*.25+t*2+side;
      for(let j=0;j<=1;j++){
        const w=width*(j?1:-1);
        attr.setXYZ(i*2+j,q.x+w*Math.cos(a),q.y+w*Math.sin(a),q.z+w*.88);
      }
    }
    attr.needsUpdate=true;geo.computeVertexNormals();
  }
  animate.mesh=mesh;animate.inertial=true;
  return animate;
}

function cloth(node,boss,kind,side=1){
  const tail=kind==='tail',cape=kind==='cape'||tail, feather=kind==='feather';
  const w=tail?9:cape?54:6,h=cape?36:32;
  const geo=new T.PlaneGeometry(1,1,w,h);
  const mat=new T.MeshStandardMaterial({
    side:T.DoubleSide,roughness:.76,alphaTest:.49,
    map:cape?brocade(boss):null,color:cape?0xffffff:feather?0x4a1a14:0xc91414,
    emissive:cape?(boss?0x2d0103:0x00040b):0x220001
  });
  const mesh=new T.Mesh(geo,mat);
  node.add(mesh);
  const p=geo.attributes.position;
  mesh.frustumCulled=false;
  const animate=(t,speed,drop,tuck,fallen)=>{
    const gust=Math.sin(t*1.43)*.073+speed*.29;
    for(let j=0;j<=h;j++) {
      const v=j/h,k=v**1.56;
      const wave=Math.sin(t*3.14-v*7+side*.36);
      for(let i=0;i<=w;i++) {
        const u=i/w*2-1;
        let x,y,z;
        if(cape){
          const fold=Math.cos(u*14+1.6*v+wave*.56)+.46*Math.sin(u*27-v*4+t*1.3);
          const width=boss ? 0.258+v*.44:.188+v*.12;
          x=u*width+v*v*(boss ? 0.564+gust+.16*wave:.23+gust*.51+.081*wave);
          y=.103-v*((boss?1.34:1.014)-drop*.68)+k*(.155*u*u+.09*wave+.18*speed+.066*fold+(boss ? 0.045*u:.033*u));
          z=-.118-.28*Math.sin(v*2.44)-k*(.34+gust+.109*wave)+(.029+.034*v)*fold;
          y+=v**5*(.093*Math.sin(u*22+side)+.052*Math.cos(u*42)+.094*Math.sin(u*9));
          z-=.12*Math.sin(v*4+u*3-t*2)*v;
          if(tail){
            x=x*.48+side*(.117+v*.2)+k*(boss?.386:.169);
            y+=k*(.096*side+.073*Math.sin(v*9+t*3.7));
            z-=.073+.108*v+.08*v*Math.sin(t*3+side);
          }
        }else if(feather){
          const l=side===1?1:.86;
          x=side*(.026+.16*v)+.53*k+u*.031*(1.-v*.86);
          y=.182+l*(v*1.28-v*v*1.23)+wave*k*.054;
          z=-.012-.94*v+u*.023+.06*k*wave;
        }else {
          const l=boss?1:.58;
          x=side*(.016+v*.097)+k*(.73+gust+.136*wave)*l+u*(.062-.056*v);
          y=.191+l*(.196*Math.sin(v*4.8)-.22*v+.087*k*wave)+Math.sin(u*3.14)*.009;
          z=-v*l*(.81+.1*wave)+u*.023;
        }
        if(cape){
          x*=1.-.69*tuck;
          y*=1.-.57*tuck;
          z-=.089*tuck;
          x+=v*.087*Math.sin(3*v+t*1.4);
          y+=k*(.017*Math.cos(u*49.)+.043*Math.sin(27.*u));
          z+=fallen*v*1.99;
        } else {
          y*=1.-.52*tuck;z*=1.-.47*tuck;
        }
        p.setXYZ(j*(w+1)+i,x,y,z);
      }
    }
    p.needsUpdate=true;geo.computeVertexNormals();
  };
  animate.mesh=mesh;
  return animate;
}

// Pose keys in seconds. Columns after time are grip XYZ, weapon azimuth,
// elevation, torso twist, lean, pelvis drop, and off-hand support weight.
// An unwrapped azimuth makes the angular direction of every cut explicit.
const rest=[-.494,1.015,.334,-75,51,-25,.108,.073,0];
const cover=[-.51,1.007,.334,-100,73,-27,.089,.038,0];
const ready=[-.463,.989,.341,-58,25,14,.227,.092,0];
const raised=[-.205,1.875,.142,-8,136,-12,-.16,.029,1];
const slam=[-.19,.719,.612,3,-29,22,.49,.215,1];
const wind=[-.76,1.45,-.152,-115,16,-65,-.051,.154,0];
const pass=[-.122,1.15,.694,0,-6,5,.18,.129,.35];
const end=[.291,1.068,.506,115,-7,71,.302,.175,0];
const back=[.166,1.332,.523,111,22,56,.12,.131,.38];
const pull=[-.47,.94,-.15,-3,5,-59,.248,.159,.84];
const thrust=[-.14,1.028,.773,1,2,34,.33,.145,0];
const guard=[-.08,1.148,.564,-38,44,23,.19,.118,.76];
const keys={
  sweep:[[0,rest],[.47,wind],[.72,wind],[.879,pass],[1.037,end],[1.24,[.235,1.059,.494,127,-9,58,.26,.136,0]],[1.78,rest]],
  split:[[0,rest],[.54,raised],[.88,raised],[1.04,slam],[1.42,[-.22,.666,.71,12,-24,25,.53,.236,1]],[2.09,rest]],
  pierce:[[0,rest],[.35,pull],[.62,pull],[.795,thrust],[1.013,thrust],[1.61,rest]],
  double:[[0,rest],[.38,[-.59,1.63,.02,-93,49,-44,0,.07,0]],[.57,wind],[.7,pass],[.84,[.154,.743,.49,107,-15,58,.38,.207,.41]],[1.39,[.175,.795,.408,101,-18,57,.39,.242,.33]],[1.51,pass],[1.68,[-.629,1.582,.105,-113,37,-45,-.098,.03,0]],[2.24,rest]],
  stomp:[[0,rest],[.36,[-.684,1.49,.06,-95,42,-15,-.13,0,0]],[.51,wind],[.625,[-.510,.749,.37,-92,46,-5,.282,.248,0]],[.966,ready],[1.48,rest]],
  inferno:[[0,rest],[.36,wind],[.48,wind],[.606,pass],[.726,end],[.938,back],[1.045,pass],[1.177,wind],[1.75,raised],[1.918,slam],[2.24,slam],[2.97,rest]],
  leap:[[0,rest],[.32,pull],[.65,raised],[.99,raised],[1.17,slam],[1.54,slam],[2.33,rest]],
  crescent:[[0,rest],[.52,wind],[.79,wind],[.932,pass],[1.091,end],[1.38,back],[1.88,rest]],
  light1:[[0,ready],[.092,[-.55,1.59,.02,-87,45,-43,.02,.01,0]],[.19,pass],[.293,[.18,.847,.46,94,-19,49,.335,.131,0]],[.47,ready]],
  light2:[[0,ready],[.087,back],[.18,pass],[.291,wind],[.46,ready]],
  light3:[[0,ready],[.161,[-.606,.705,.17,-88,-24,-36,.37,.235,0]],[.267,pass],[.395,[.16,1.623,.34,95,45,51,-.083,.01,0]],[.685,ready]],
  heavy:[[0,ready],[.237,pull],[.406,pull],[.553,thrust],[.682,thrust],[1.04,ready]],
  block:[[0,ready],[.068,guard],[.215,guard],[.283,[-.123,1.228,.539,83,55,32,.21,.105,.36]]],
  parry:[[0,guard],[.105,[-.673,1.535,.212,-60,68,-37,-.05,.047,0]],[.335,ready]],
  drink:[[0,ready],[.284,[-.48,.903,.34,-85,-16,4,-.05,.048,0]],[.621,[-.48,.91,.34,-85,-13,4,-.1,.048,0]],[.956,ready]],
  hit:[[0,ready],[.083,[-.642,1.227,.04,-91,28,-37,-.22,.154,0]],[.369,ready]],
  deflect:[[0,pass],[.142,[-.647,1.453,.126,-87,25,-39,-.209,.106,0]],[.59,rest]],
  stagger:[[0,rest],[.286,[-.41,.54,.39,-63,34,8,.458,.408,0]]],
  knees:[[0,ready],[.34,[-.447,.482,.382,-58,19,10,.51,.414,0]]],
  dead:[[0,ready],[.457,[-.45,.429,.29,-59,6,18,.64,.421,0]],[1.47,[-.464,.14,.484,-63,2,14,1.286,.767,0]]],
  finish:[[0,ready],[.227,pull],[.47,[-.14,1.207,.778,1,12,34,.24,.102,0]],[.78,[-.145,1.23,.773,1,12,33,.23,.109,0]],[.989,wind],[1.36,ready]],
  transform:[[0,rest],[.56,[-.246,1.162,.431,-37,51,40,.43,.27,1]],[.927,[-.673,1.586,.04,-90,41,-27,-.12,.035,0]],[1.49,[-.721,1.61,.14,-99,47,-23,-.192,.02,0]],[2.2,rest]],
  roll:[[0,ready],[.093,[-.375,1.082,.32,-84,12,32,.39,.208,0]],[.431,[-.378,1.109,.317,-84,19,32,.39,.21,0]],[.59,ready]]
};

function interpolate(frames,t) {
  let k=1;
  while(k<frames.length-1 && frames[k][0]<t)k++;
  const [a,start]=frames[k-1], [b,end]=frames[k];
  const u=smooth((t-a)/(b-a));
  return start.map((value,i)=>mix(value,end[i],u));
}

// Solve both hinges in the parent joint's coordinate frame. The pole vector
// fixes the knee/elbow plane so it cannot flip when an extremity straightens.
function solve(parent,upper,lower,goal,hint,a,b){
  const d=parent.worldToLocal(goal).sub(upper.position);
  const distance=clamp(d.length(),Math.abs(a-b)+.0001,a+b-.0001);
  d.normalize();
  const along=(distance*distance+a*a-b*b)/(2*distance);
  hint.addScaledVector(d,-hint.dot(d)).normalize();
  const joint=d.clone().multiplyScalar(along).addScaledVector(hint,Math.sqrt(Math.max(0,a*a-along*along)));
  const second=d.multiplyScalar(distance).sub(joint);
  upper.quaternion.setFromUnitVectors(down,joint.normalize());
  lower.quaternion.setFromUnitVectors(down,second.normalize()).premultiply(upper.quaternion.clone().invert());
}

export class Warrior {
  constructor(boss,arena){
    this.isBoss=boss;
    this.scale=boss?1.65:1;
    this.root=new T.Group();
    this.root.name=boss?'项羽':'汉军死士';
    this.root.scale.setScalar(this.scale);
    const trim=boss?gold:[0xb39968,.78,.76];
    const shared={...arena.common,scratches:{value:etchingMap()},
      lamps:{value:arena.lamps.map(lamp=>lamp.position)},boss:{value:Number(boss)},
      warn:{value:0},flash:{value:0},phase:{value:0}};
    const material=weapon=>new T.ShaderMaterial({vertexShader:armourVS,fragmentShader:armourFS,uniforms:{...shared,weapon:{value:weapon}},side:T.DoubleSide});
    this.mat=material(0);this.bladeMat=material(1);this.uniforms=shared;
    const hips=this.hips=bone(this.root,'hips',0,.944,0);
    const spine=this.spine=bone(hips,'spine',0,.182,0);
    const chest=this.chest=bone(spine,'chest',0,.298,0);
    const head=this.head=bone(chest,'head',0,.264,.058);
    let g=new Armour(hips);hipsArmour(g,boss,trim);g.finish(this.mat);
    g=new Armour(spine);
    g.ball(leather,0,-.019,0,.189,.185,.133);
    for(let i=0;i<4;i++){
      const w=(boss ? 0.218:.19)-i*.006,d=.154-.003*i,y=.072-i*.042;
      g.shell(i%2?black:steel,[[y-.056,w-.013,d-.009,0,.015],[y,w,d,0,.015]]);
      g.shell(bronze,[[y-.009,w+.001,d+.003,0,.015],[y,w+.002,d+.003,0,.015]]);
      for(let j=0;j<16;j++){
        const a=j*TAU/16;
        g.rivet(trim,Math.sin(a)*w,y-.026-.015*Math.cos(a)**2,Math.cos(a)*d,.005);
      }
    }
    g.finish(this.mat);
    g=new Armour(chest);body(g,boss,trim);g.finish(this.mat);
    g=new Armour(head);headgear(g,boss,trim);g.finish(this.mat);
    if(boss){
      this.eyes=[-1,1].map(s=>halo(head,arena.glow,0xff2706,.139,s*.046,.002,.132));
    }
    this.sides=[];
    for(const s of [-1,1]){
      const suffix=s===1?'L':'R';
      const shoulder=bone(chest,suffix+' shoulder',s*(boss ? 0.262:.232),.026,0);
      const upper=bone(shoulder,suffix+' upperArm'),fore=bone(upper,suffix+' forearm',0,-.30,0);
      const hand=bone(fore,s===-1?'weaponMount':'offHand',0,-.292,0);
      const hip=bone(hips,suffix+' hip',s*.121,0,0);
      const thigh=bone(hip,suffix+' thigh'),shin=bone(thigh,suffix+' shin',0,-.46,0);
      const foot=bone(shin,suffix+' foot',0,-.44,0);
      const part={s,shoulder,upper,fore,hand,hip,thigh,shin,foot};
      limbs(part,boss,s,this.mat,trim);
      this.sides.push(part);
    }
    this.mount=this.sides[0].hand;
    g=new Armour(this.mount);weapon(g,boss);this.blade=g.finish(this.bladeMat);
    this.tip=bone(this.mount,'tip',0,boss?1.376:1.259,0);
    this.edgeBase=bone(this.mount,'edgeBase',0,boss ? 0.633:.195,0);
    this.target=bone(this.chest,'focus',0,0,.188);
    this.gourd=bone(this.sides[1].hand,'楚地烈酒',0,0,.046);
    g=new Armour(this.gourd);
    g.ball(cord,0,.068,0,.054,.065,.054);g.ball(leather,0,.011,0,.038,.04,.038);
    g.add(new T.TorusGeometry(.038,.007,6,13),gold,0,.025,0,[1.57,0,0]);
    g.add(new T.TorusGeometry(.054,.004,6,18),bronze,0,.07,0,[1.57,0,0]);
    g.rod(gold,[0,-.051,0],[0,-.018,0],.018);g.finish(this.mat);
    this.gourd.visible=false;
    this.cloth=[cloth(chest,boss,'cape'),cloth(head,boss,'plume'),cloth(head,boss,'plume',-1)];
    this.cloth.push(cloth(chest,boss,'tail',-1),cloth(chest,boss,'tail',1));
    if(boss){
      this.cloth.push(cloth(head,true,'feather'),cloth(head,true,'feather',-1));
      for(let i=-2;i<=2;i++)this.cloth.push(silk(this.mount,true,i),silk(head,false,i));
    }else{
      this.flask=bone(hips,'酒葫芦',-.228,-.055,-.192);
      const bottle=new T.Mesh(this.gourd.children[0].geometry,this.mat);
      bottle.rotation.z=Math.PI-.35;bottle.scale.setScalar(1.15);
      this.flask.add(bottle);
    }
    this.stride=0;this.oldPose=null;this.blend=1;
    this.lastTip=V();this.lastBase=V();this.tipPos=V();this.basePos=V();
    this.pose({action:'idle',time:0},0,0,true);
  }

  position(){return this.root.position;}
  pose(state,t,dt,reset=false,display=true){
    const {action,time,speed=0,warning=0,redWarning=false,flash=0}=state;
    const boss=this.isBoss;
    if(boss){
      for(const light of this.eyes)light.material.opacity=.19+this.uniforms.rage.value*1.16;
    }
    const moving=Math.min(1,speed);
    const idle=action==='cover'?cover:boss?rest:ready;
    const breath=Math.sin(t*(boss?1.85:2.66));
    const gait=this.stride+=dt*speed*(boss?5.9:9.3);
    let pose=keys[action]?interpolate(keys[action],time):idle.slice();
    if(!boss && action==='idle' && state.repel){
      pose[4]-=state.repel*42;pose[5]-=state.repel*31;
    }
    if(action!==this.previous && !reset){
      this.blend=0;this.oldPose=this.lastPose;
    }
    this.previous=action;
    this.blend=reset?1:Math.min(1,this.blend+dt*13);
    if(this.blend<1 && this.oldPose)pose=pose.map((k,i)=>mix(this.oldPose[i],k,smooth(this.blend)));
    this.lastPose=pose;
    const [x,y,z,yaw,lift,twist,lean,drop,support]=pose;
    const howl=action==='transform'?Math.sin(Math.PI*clamp((time-.67)/1.26,0,1)):0;
    const roll=action==='roll'?smooth((time-.026)/.492):0;
    const tuck=Math.sin(roll*Math.PI);
    const fallen=action==='dead'?smooth((time-.44)/.98):0;
    const kneel=smooth((drop-.266)/.143);
    const leap=action==='leap'?Math.sin(clamp((time-.32)/.85,0,1)*Math.PI)*.88:0;
    const recoil=Math.sin(gait*2)*moving;
    this.uniforms.warn.value=warning;
    this.uniforms.flash.value=flash;
    this.uniforms.phase.value=Number(redWarning);
    this.gourd.visible=action==='drink' && time>.119 && time<.826;
    if(this.flask){
      this.flask.visible=!this.gourd.visible;
      this.flask.rotation.x=.21*Math.sin(t*3)+moving*.32*Math.sin(gait);
    }
    const root=this.root;
    const baseHeight=.927-drop+leap+.008*breath+.016*recoil;
    this.hips.position.set(.023*moving*Math.cos(gait),baseHeight-.19*tuck+.135*fallen,0);
    this.hips.rotation.set(roll*TAU,twist*rad*.22,0,'YXZ');
    this.spine.rotation.set(lean*.56+breath*.013+.024*fallen+.41*tuck,twist*rad*.28,.036*Math.sin(gait)*moving);
    this.chest.rotation.set(lean*.44,twist*rad*.5,Math.sin(gait)*moving*.036);
    this.head.rotation.set(-lean*.61+.108-.39*howl+.42*kneel+.69*tuck+(action==='drink'?-.38:0),-twist*rad*.79+Math.sin(t*.86)*.037,.027*Math.sin(t*.95));
    // During a somersault the shoulders and crown become the support
    // points. Lift the pivot by the clearance of their actual transformed
    // vertices, then solve the legs relative to that moving pivot.
    if(tuck>.001||fallen>0){
      root.updateMatrixWorld(true);
      const floor=lowestPoint([this.hips,this.chest,this.head,...this.sides.map(side=>side.shoulder)]);
      this.hips.position.y+=Math.max(0,.018-floor)/this.scale;
    }
    const world=point=>root.localToWorld(point);
    const modelQ=root.getWorldQuaternion(new T.Quaternion());
    const walk=state.velocity && moving>0
      ? state.velocity.clone().applyQuaternion(modelQ.clone().invert()).normalize()
      : V(0,0,1);
    for(const {hip,thigh,shin,foot,s} of this.sides) {
      const step=Math.sin(gait)*s;
      const toe=step*moving*.235, high=Math.max(0,Math.cos(gait)*s)*.095*moving;
      const stomp=action==='stomp'&&s>0 ? 0.38*Math.sin(Math.PI*clamp(time/.61,0,1)):0;
      const cutting=state.attack||state.move;
      const stride=cutting?Math.max(0,Math.sin(twist*rad))*.158:0;
      const neutralZ=s*(boss ? .206:.111)+toe*walk.z+s*stride;
      const fz=mix(mix(neutralZ,s<0?-.41:.374,kneel),-.83+(.018*s),fallen);
      const hipPos=root.worldToLocal(hip.getWorldPosition(V()));
      const fx=s*((boss ? .274:.251)+.071*drop)+toe*walk.x*.57;
      const fy=.1+high+stomp+leap;
      const reach=.899**2-(hipPos.y-fy)**2-(hipPos.x-fx)**2;
      const freedom=Math.sqrt(Math.max(.0001,reach));
      const ground=V(fx,fy,hipPos.z+clamp(fz-hipPos.z,-freedom,freedom));
      if(s<0 && kneel>.01 && fallen<1){
        const height=.231;
        const dz=Math.sqrt(Math.max(.001,.46**2-(hipPos.y-height)**2-.08**2));
        ground.lerp(V(hipPos.x-.08,.169,hipPos.z+dz-Math.sqrt(.44**2-(height-.169)**2)),kneel*(1-smooth(fallen*1.84)));
      }
      if(roll>0&&roll<1) {
        const local=V(s*.192,-.25,.364).applyQuaternion(this.hips.quaternion).add(this.hips.position);
        ground.lerp(local,smooth(tuck*2.8));ground.y=Math.max(.102,ground.y);
      }
      solve(hip,thigh,shin,world(ground),V(s*(.29+fallen),.36*kneel,1).lerp(V(-.07,-.45,.63),s<0?kneel*(1-smooth(fallen*3.7)):0),.46,.44);
      foot.quaternion.copy(shin.getWorldQuaternion(new T.Quaternion()).invert()).multiply(modelQ);
      foot.rotateY(s*.24+walk.x*moving*.26);
      if(s<0)foot.rotateX(.313*kneel*(1-smooth(fallen*1.84)));
    }
    const bodyPoint=p=>{
      p.y+=leap;
      if(roll>0 && roll<1){
        p.sub(V(0,.928-drop,0)).applyAxisAngle(V(1,0,0),roll*TAU).add(this.hips.position);
        p.y=Math.max(.1,p.y);
      }
      return p;
    };
    const grip=bodyPoint(V(x,y+breath*.014+moving*.034*Math.sin(gait)+(boss ? 0.118:0)*fallen,z));
    const bearing=yaw*rad, pitch=(lift+.9*breath)*rad;
    const axis=V(Math.sin(bearing)*Math.cos(pitch),Math.sin(pitch),Math.cos(bearing)*Math.cos(pitch));
    if(roll)axis.applyAxisAngle(V(1,0,0),roll*TAU);
    const free=bodyPoint(V(boss ? 0.444:.324,.946-drop+.036*breath,.243-.166*stepWave(gait,moving)));
    if(this.gourd.visible)free.set(.082,1.61,.211);
    if(action==='transform' && time>.72)free.lerp(V(.756,1.117,.225),smooth((time-.72)/.21));

    const [right,left]=this.sides;
    for(const arm of this.sides){
      const {s,shoulder,upper,fore}=arm;
      shoulder.rotation.z=s*Math.max(0,(s<0?grip.y:free.y)-1.18)*.47;
      if(s>0 && support>0){
        // Pick the second grip from the interval of the moving shaft that
        // actually intersects the reach sphere of the off-hand shoulder.
        const pivot=root.worldToLocal(right.hand.getWorldPosition(V()));
        const delta=root.worldToLocal(shoulder.getWorldPosition(V())).sub(pivot);
        const along=delta.dot(axis);
        const reach=Math.sqrt(Math.max(0,.59**2-delta.lengthSq()+along**2));
        const target=boss?(lift>84?-.226:.339):-.102;
        const distance=clamp(clamp(target,along-reach,along+reach),boss?-.44:-.163,boss ? 0.561:.057);
        free.lerp(pivot.addScaledVector(axis,distance),support);
      }
      solve(shoulder,upper,fore,world((s<0?grip:free).clone()),V(s*.74,-.89,-.71),.3,.292);
    }
    const gripHeight=this.mount.getWorldPosition(V()).y/this.scale;
    const maxPitch=(gripHeight-.058)/(boss ? 0.685:.295);
    const minPitch=(.055-gripHeight)/(boss?1.377:1.26);
    const limit=clamp(axis.y,minPitch,maxPitch);
    if(limit!==axis.y){
      axis.y=0;axis.setLength(Math.sqrt(Math.max(.00001,1-limit*limit)));axis.y=limit;
    }
    const orient=new T.Quaternion().setFromUnitVectors(up,axis);
    this.mount.quaternion.copy(right.fore.getWorldQuaternion(new T.Quaternion()).invert()).multiply(modelQ).multiply(orient);
    left.hand.quaternion.copy(left.fore.getWorldQuaternion(new T.Quaternion()).invert()).multiply(modelQ);
    this.gourd.rotation.x=-.01-.9*Math.sin(time*3.2);
    root.updateMatrixWorld(true);
    // Integrate silk at the simulation rate. The large decorative cloth
    // meshes only need one deformation and normal pass per displayed frame.
    for(const deform of this.cloth){
      if(!display && !deform.inertial)continue;
      deform(t,moving,drop,tuck,fallen,dt,reset);
      floorFabric(deform.mesh);
    }
    this.lastTip.copy(this.tipPos);this.lastBase.copy(this.basePos);
    this.tip.getWorldPosition(this.tipPos);this.edgeBase.getWorldPosition(this.basePos);
    if(reset){this.lastTip.copy(this.tipPos);this.lastBase.copy(this.basePos);}
  }
}

function lowestPoint(parts){
  let low=Infinity;
  for(const part of parts){
    const object=part.children.find(child=>child.isMesh);
    const m=object.matrixWorld.elements,coords=object.geometry.attributes.position.array;
    for(let i=0;i<coords.length;i+=3){
      low=Math.min(low,m[1]*coords[i]+m[5]*coords[i+1]+m[9]*coords[i+2]+m[13]);
    }
  }
  return low;
}

// A unilateral ground constraint for simulated cloth, in world coordinates.
function floorFabric(mesh){
  const p=mesh.geometry.attributes.position,m=mesh.matrixWorld.elements;
  const inverseScaleSq=1/(m[1]**2+m[5]**2+m[9]**2);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const height=m[1]*x+m[5]*y+m[9]*z+m[13];
    if(height>.019)continue;
    const fix=(.019-height)*inverseScaleSq;
    p.setXYZ(i,x+m[1]*fix,y+m[5]*fix,z+m[9]*fix);
  }
}
function stepWave(t,speed){return Math.sin(t)*speed;}
