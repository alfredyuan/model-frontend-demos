import * as T from 'three';

const V = T.Vector3, PI = Math.PI, TAU = PI*2;
const R = .54, axle = .94, crank = .241, footZ = .34;
const up = new V(0,1,0), white = 0xfff9e8;
const mat = (color, metalness=0, roughness=.65) => new T.MeshStandardMaterial({color,metalness,roughness});
const mint = mat(0x0dd0bd,.18,.27), enamel = mat(0x148494,.21,.33);
const nickel = mat(0xe0e6db,.58,.27), brass = mat(0xffb238,.53,.26);
const iron = mat(0x233349,.32), tire = mat(0x172337), leather = mat(0x9e4327);
const ivory = mat(white), feather = mat(0xfffdf2), pale = mat(0xd3e4eb);
const navy = mat(0x163253), red = mat(0xf33433), ruby = mat(0xb8182b);
const orange = mat(0xff891c), yellow = mat(0xffba22), leg = mat(0xf5811d);
const pupil = mat(0x091827,0,.15), iris=mat(0x165770), blush=mat(0xffaa7f);
const glint = new T.MeshBasicMaterial({color:0xffffff});
const sphere = new T.SphereGeometry(1,36,24), bead = new T.SphereGeometry(1,14,10), box = new T.BoxGeometry();
const rod = new T.CylinderGeometry(1,1,1,12), linkY = new V();
const at = (parent,obj,x=0,y=0,z=0) => {
  parent.add(obj);
  obj.position.set(x,y,z);
  return obj;
};
const group = (parent,...p) => at(parent,new T.Group(),...p);
function mesh(parent, geo, material, ...p) {
  const o = at(parent,new T.Mesh(geo,material),...p);
  o.castShadow = o.receiveShadow = true;
  return o;
}
function oval(parent,m,x,y,z,a,b=a,c=a) {
  const o=mesh(parent,Math.max(a,b,c)>.177?sphere:bead,m,x,y,z);
  o.scale.set(a,b,c);
  return o;
}
function block(parent,m,x,y,z,a,b,c) {
  const o=mesh(parent,box,m,x,y,z);
  o.scale.set(a,b,c);
  return o;
}
function link(o,a,b,r) {
  linkY.subVectors(b,a);
  o.position.addVectors(a,b).multiplyScalar(.5);
  o.scale.set(r,linkY.length(),r);
  o.quaternion.setFromUnitVectors(up,linkY.normalize());
}
function bar(parent,m,a,b,r) {
  const o=mesh(parent,rod,m);
  link(o,new V(...a),new V(...b),r);
  return o;
}
function curve(parent,m,r,points,steps=24) {
  const path=new T.CatmullRomCurve3(points.map(p=>new V(...p)));
  return mesh(parent,new T.TubeGeometry(path,steps,r,9,false),m);
}
function ring(parent,m,x,y,z,r,tube,arc=TAU) {
  return mesh(parent,new T.TorusGeometry(r,tube,tube>.03?14:8,r>.3?72:32,arc),m,x,y,z);
}

// Batch only the rigid children of a joint. Moving parts (pedals, jaw, wings,
// etc.) keep independent local transforms, and fabric keeps its dynamic buffer.
function pack(parent) {
  const bins=new Map();
  for(const obj of parent.children) {
    if(!obj.isMesh || obj.isInstancedMesh || !obj.frustumCulled) continue;
    const {geometry,material}=obj;
    const key=`${geometry.id}/${material.metalness}/${material.roughness}/${material.side}`;
    if(!bins.has(key)) bins.set(key,[]);
    bins.get(key).push(obj);
  }
  for(const items of bins.values()) {
    if(items.length<2) continue;
    const {geometry,material}=items[0];
    const base=material.clone();
    base.color.set(0xffffff);
    const instances=new T.InstancedMesh(geometry,base,items.length);
    instances.castShadow=instances.receiveShadow=true;
    items.forEach((obj,i)=>{
      obj.updateMatrix();
      instances.setMatrixAt(i,obj.matrix);
      instances.setColorAt(i,obj.material.color);
      parent.remove(obj);
    });
    parent.add(instances);
  }
}

// Cross-sections [x, bottom, top, half-width] give the bill, pouch, and fish
// continuous curved silhouettes even when the camera is directly in front.
function loft(parent,m,sections) {
  const path = new T.CatmullRomCurve3(sections.map(([x,a,b])=>new V(x,a,b)));
  const width = new T.CatmullRomCurve3(sections.map(([x,,,w])=>new V(x,w,0)));
  const geo = new T.BufferGeometry(), pos=[], indices=[];
  const slices=44, around=24;
  for(let i=0;i<=slices;i++) {
    const {x,y:a,z:b}=path.getPoint(i/slices);
    const w=width.getPoint(i/slices).y;
    for(let j=0;j<around;j++) {
      const t=j*TAU/around;
      pos.push(x,(a+b+(b-a)*Math.cos(t))*.5,w*Math.sin(t));
      if(i===slices) continue;
      const k=i*around+j, l=i*around+(j+1)%around;
      indices.push(k,l,k+around,l,l+around,k+around);
    }
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  return mesh(parent,geo,m);
}

function wheel(parent,x) {
  const g=group(parent,x,R);
  ring(g,tire,0,0,0,R-.052,.052);
  ring(g,nickel,0,0,0,.464,.016);
  ring(g,iron,0,0,0,.45,.007);
  for(const s of [-1,1]) {
    ring(g,ivory,0,0,s*.042,.475,.0125);
    ring(g,brass,0,0,s*.03,.464,.006);
    bar(g,nickel,[0,0,s*.036],[0,0,s*.049],.056);
    oval(g,brass,0,0,s*.085,.031,.031,.022);
  }
  bar(g,iron,[0,0,-.081],[0,0,.081],.037);
  const wire=[];
  for(let i=0;i<36;i++) {
    const t=TAU*i/36, a=t+(i%2?.36:-.36), s=i%4<2?1:-1;
    wire.push(Math.cos(a)*.047,Math.sin(a)*.047,s*.046,Math.cos(t)*.454,Math.sin(t)*.454,s*.005);
  }
  const spokes = new T.BufferGeometry();
  spokes.setAttribute('position',new T.Float32BufferAttribute(wire,3));
  g.add(new T.LineSegments(spokes,new T.LineBasicMaterial({color:0xd3dfde,transparent:true,opacity:.92})));
  for(const side of [-1,1]) {
    block(g,brass,0,.372*side,0,.092,.032,.026);
    block(g,ivory,0,.372*side,.014,.075,.017,.004);
  }
  // The guards and their stays are fixed to the forks, not to the spinning hub.
  const angle = x<0 ? .54 : .88, arc = x<0 ? 2.62 : 2.36;
  const fender = ring(parent,mint,x,R,0,.6,.052,arc);
  fender.rotation.z=angle;
  fender.geometry.scale(1,1,1.52);
  for(const s of [-1,1]) {
    const lip=ring(parent,brass,x,R,s*.074,.591,.008,arc);
    lip.rotation.z=angle;
    const t=x<0 ? 2.88 : .97;
    bar(parent,nickel,[x,R,s*.08],[x+.589*Math.cos(t),R+.589*Math.sin(t),s*.068],.011);
  }
  pack(g);
  return g;
}

const fishBlue = mat(0x168caa,.26,.34), fishSilver=mat(0xdaeff0,.35,.26);
export function makeFish(parent) {
  const g=group(parent);
  oval(g,fishSilver,0,0,0,.236,.094,.071);
  oval(g,fishBlue,-.018,.035,0,.208,.069,.067);
  for(const s of [-1,1]) {
    oval(g,yellow,-.237,s*.044,0,.1,.04,.028).rotation.z=-s*.59;
    oval(g,fishBlue,-.055,-.02,s*.063,.07,.03,.016).rotation.z=.42;
    oval(g,ivory,.149,.018,s*.053,.035);
    oval(g,pupil,.155,.02,s*.078,.023,.023,.011);
    oval(g,glint,.163,.029,s*.088,.007);
  }
  pack(g);
  return g;
}

function basket(parent) {
  const b=group(parent,1.213,1.443);
  const cane=mat(0xe09342), straw=mat(0xffc36b), wicker=mat(0xb96227);
  const bowl=mesh(b,new T.CylinderGeometry(.344,.254,.408,32,1,true),wicker);
  bowl.material.side=T.DoubleSide;
  bowl.scale.x=.84;
  bar(b,wicker,[0,-.21,0],[0,-.19,0],.254).scale.x=.21;
  for(let i=0;i<12;i++) {
    const radius=.26+.008*i;
    const hoop=ring(b,i%3?cane:straw,0,-.19+.035*i,0,radius,.017);
    hoop.rotation.x=PI/2;
    hoop.scale.x=.84;
  }
  for(let i=0;i<28;i++) {
    const t=i*TAU/28, x=.84*Math.cos(t), z=Math.sin(t);
    bar(b,i%2?straw:cane,[x*.269,-.208,z*.269],[x*.365,.209,z*.365],.012);
  }
  const rim=ring(b,straw,0,.211,0,.354,.028);
  rim.rotation.x=PI/2;rim.scale.x=.84;
  for(const s of [-1,1]) {
    bar(parent,nickel,[axle,R,s*.085],[1.32,1.23,s*.115],.014);
    bar(parent,leather,[.805,1.48,s*.115],[1.059,1.48,s*.115],.034);
  }
  const fish = [];
  for(let i=0;i<3;i++) {
    const f=makeFish(b);
    f.position.set([.088,-.099,.02][i],.25,(i-1)*.153);
    f.rotation.z=[1.08,2.05,.83][i];
    f.rotation.y=[-.48,.38,-.48][i];
    f.scale.setScalar([.85,.86,.77][i]);
    fish.push(f);
  }
  pack(b);
  return fish;
}

// Fabric strip with a rigid leading edge; only the downstream vertices flutter.
function ribbon(parent, m, start, length, width, drop, flag=false) {
  const geo=new T.PlaneGeometry(1,1,24,1);
  const pos=geo.attributes.position;
  const fabric=mat(0xffffff);
  fabric.side=T.DoubleSide;
  fabric.vertexColors=true;
  const colors=[];
  for(let j=0;j<2;j++) for(let i=0;i<=24;i++) {
    const stripe=flag?i===5||i===6:i===18||i===21;
    colors.push(...(stripe?ivory:m).color.toArray());
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const cloth=mesh(parent,geo,fabric,...start);
  cloth.frustumCulled=false;
  return phase => {
    for(let j=0;j<2;j++) for(let i=0;i<=24;i++) {
      const u=i/24, wave=Math.sin(phase-7*u);
      const w=width*(flag?1-u:1-.32*u);
      pos.setXYZ(j*25+i,-length*u,
        w*(.5-j)+u*(wave*(flag?.026:.068)-drop),u*(.083*Math.cos(phase-6*u)+.046));
    }
    pos.needsUpdate=true;geo.computeVertexNormals();
  };
}

function bike(parent) {
  const wheels=[wheel(parent,-axle),wheel(parent,axle)];
  const bb=[-.12,.56,0], saddle=[-.417,1.38,0], head=[.72,1.429,0];
  bar(parent,mint,bb,saddle,.049);
  bar(parent,mint,[.814,1.127,0],head,.062);
  curve(parent,mint,.045,[bb,[.227,.68,0],[.58,.99,0],[.795,1.178,0]]);
  curve(parent,mint,.042,[[-.39,1.273,0],[-.114,1.168,0],[.355,1.242,0],[.743,1.345,0]]);
  curve(parent,ivory,.012,[[-.385,1.22,0],[-.114,1.115,0],[.355,1.19,0],[.743,1.293,0]]);
  for(const s of [-1,1]) {
    const hub=[-axle,R,s*.086];
    bar(parent,mint,hub,[-.38,1.263,s*.026],.026);
    bar(parent,mint,hub,[-.12,.56,s*.07],.029);
    curve(parent,enamel,.033,[[.793,1.195,s*.033],[.819,1.135,s*.095],[.893,.7,s*.093],[axle,R,s*.089]]);
    bar(parent,nickel,hub,[-1.222,1.238,s*.112],.015);
    bar(parent,nickel,hub,[-.703,1.238,s*.112],.015);
    bar(parent,nickel,[-1.42,1.244,s*.111],[-.42,1.244,s*.111],.021);
  }
  for(let j=0;j<5;j++) block(parent,leather,-1.359+j*.143,1.25,0,.122,.042,.267);
  oval(parent,red,-1.448,1.227,0,.038,.052,.071);
  bar(parent,nickel,[-1.327,1.232,-.086],[-1.591,2.352,-.086],.014);
  oval(parent,brass,-1.591,2.352,-.086,.036);
  const flag=ribbon(parent,red,[-1.557,2.149,-.086],.538,.312,.083,true);
  bar(parent,nickel,[-.396,1.304,0],[-.455,1.46,0],.034);
  bar(parent,brass,[-.38,1.266,0],[-.398,1.321,0],.058);
  oval(parent,iron,-.465,1.444,0,.258,.065,.164);
  oval(parent,leather,-.43,1.5,0,.318,.083,.187);
  for(const s of [-1,1]) for(let i=0;i<3;i++) oval(parent,brass,-.584+i*.096,1.488,s*.173,.012);
  bar(parent,nickel,[.779,1.238,0],[.681,1.585,0],.036);
  bar(parent,brass,[.706,1.45,0],[.72,1.394,0],.073);
  curve(parent,nickel,.026,[[.564,1.667,-.433],[.74,1.653,-.34],[.785,1.6,-.225],
    [.677,1.57,0],[.785,1.6,.225],[.74,1.653,.34],[.564,1.667,.433]]);
  for(const s of [-1,1]) {
    bar(parent,leather,[.734,1.653,s*.343],[.505,1.675,s*.467],.047);
    oval(parent,brass,.505,1.675,s*.467,.048);
    curve(parent,iron,.008,[[.738,1.651,s*.34],[.938,1.52,s*.294],[.96,1.329,s*.207],[.815,1.19,s*.06]]);
  }
  const bell=group(parent,.723,1.687,.296);
  bar(bell,iron,[0,-.048,0],[0,.06,0],.019);
  oval(bell,brass,0,.057,0,.082,.065,.082);
  oval(bell,iron,0,.115,0,.019);
  // Brass dynamo headlamp, aimed at the road in bicycle coordinates.
  const lamp=group(parent,1.527,1.388);
  oval(lamp,enamel,0,0,0,.118,.106,.106);
  const glass=mat(0xffe698);
  glass.emissive.set(0xffbc4d);
  oval(lamp,glass,.077,0,0,.048,.09,.09);
  ring(lamp,brass,.074,0,0,.092,.013).rotation.y=PI/2;
  const spot=at(lamp,new T.SpotLight(0xffdc83,0,7,.415,.72,1.5),.14,0,0);
  spot.target=group(lamp,3.2,-1.44,0);

  // Axle and transmission: drive side is +Z, inside the crank and outside stays.
  const drive=group(parent,...bb);
  bar(drive,nickel,[0,0,-.194],[0,0,.194],.044);
  ring(drive,brass,0,0,.14,.157,.017);
  for(let i=0;i<5;i++) {
    const a=i*TAU/5;
    bar(drive,nickel,[0,0,.14],[.153*Math.sin(a),.153*Math.cos(a),.14],.017);
  }
  ring(parent,iron,-axle,R,.14,.068,.015);
  for(const s of [-1,1]) {
    bar(parent,iron,[-axle,R+.077*s,.14],[-.12,.56+.17*s,.14],.011);
    bar(drive,nickel,[0,0,s*.189],[s*crank,0,s*.189],.026);
    bar(drive,iron,[s*crank,0,s*.186],[s*crank,0,s*.34],.019);
  }
  const fish=basket(parent);
  pack(parent);pack(drive);pack(bell);
  return ({distance,phase,t,ringTime,light}) => {
    for(const w of wheels) w.rotation.z=-distance/R;
    drive.rotation.z=phase;
    bell.rotation.z=Math.sin(ringTime*53)*Math.max(0,1-ringTime*1.6)*.47;
    glass.emissiveIntensity=.14+light*3.6;
    spot.intensity=light*11;
    const flutter=t*3+distance*1.65;
    flag(flutter);
    fish.forEach((f,i) => {f.position.y=.245+.026*Math.sin(distance*3.7+i)+.017*i;});
  };
}

function head(parent) {
  const g=group(parent,.046,3.095,0);
  oval(g,feather,0,0,0,.5,.472,.464);
  oval(g,ivory,-.1,-.126,0,.439,.367,.43);
  // Cheeks, eyes and lids are mirrored about the sagittal plane.
  const eyes=[];
  for(const s of [-1,1]) {
    oval(g,feather,.117,-.111,s*.259,.26,.202,.182);
    oval(g,blush,.128,-.115,s*.433,.089,.045,.013).rotation.y=s*.26;
    const eye=group(g,.247,.066,s*.348);
    eye.rotation.y=s>0?.49:PI-.49;
    oval(eye,ivory,0,0,0,.154,.181,.069);
    const irisGroup=group(eye,.019*s,0,.022);
    oval(irisGroup,iris,0,0,.022,.119,.142,.046);
    oval(irisGroup,pupil,.011*s,.005,.04,.1,.124,.051);
    oval(irisGroup,glint,.043*s,.061,.084,.036);
    oval(irisGroup,glint,-.034*s,-.04,.087,.016);
    curve(eye,navy,.013,[[-.108,.089,.04],[-.047,.141,.046],[.038,.144,.04],[.113,.088,.034]],12);
    curve(eye,navy,.019,[[-.086,.191,-.022],[-.016,.221,-.025],[.077,.207,-.032]],12);
    pack(irisGroup);
    eyes.push(eye);
  }
  // A smiling seam and a curved lower mandible hinged just under the eyes.
  const bill=group(g,.283,-.08,0);
  const jaw=group(bill);
  loft(jaw,orange,[
    [-.114,-.056,-.055,.005],[.056,-.257,.016,.244],[.32,-.389,-.012,.265],
    [.66,-.357,-.034,.216],[.998,-.204,-.049,.124],[1.211,-.093,-.071,.021],[1.23,-.086,-.085,.001]
  ]);
  const mouth=mat(0x822b26);
  loft(jaw,mouth,[
    [-.04,.014,.019,.001],[.105,.001,.046,.252],[.405,-.043,.01,.252],
    [.779,-.067,-.021,.187],[1.184,-.085,-.073,.024],[1.208,-.085,-.084,.001]
  ]);
  oval(jaw,red,.399,-.012,0,.281,.048,.149);
  loft(bill,yellow,[
    [-.024,.062,.064,.002],[.102,.042,.179,.248],[.298,.019,.166,.258],
    [.732,-.028,.098,.187],[1.075,-.056,.032,.099],[1.205,-.091,.004,.052],
    [1.245,-.113,-.055,.032],[1.229,-.127,-.124,.002]
  ]);
  for(const s of [-1,1]) {
    oval(bill,leather,.329,.118,s*.242,.047,.017,.009).rotation.y=s*.15;
    curve(jaw,mouth,.013,[[.018,.081,s*.195],[.108,.042,s*.25],[.325,.005,s*.258],
      [.695,-.023,s*.201],[1.014,-.056,s*.125],[1.184,-.076,s*.038]]);
  }
  // Soft-crowned sailor's cap, rolled band, peak, and a brass anchor badge.
  const hat=group(g,-.066,.363,0);
  hat.rotation.z=.135;
  oval(hat,navy,.136,.013,0,.419,.048,.375).rotation.z=-.085;
  oval(hat,navy,0,.05,0,.378,.119,.373);
  oval(hat,ivory,-.029,.161,0,.434,.151,.411);
  oval(hat,feather,-.062,.198,0,.385,.129,.365);
  ring(hat,brass,0,.091,0,.372,.015).rotation.x=PI/2;
  oval(hat,red,-.069,.329,0,.055,.034,.055);
  const badge=group(hat,.282,.148,.251);
  badge.rotation.y=.84;
  oval(badge,navy,0,0,0,.117,.113,.036);
  ring(badge,brass,0,.057,.037,.019,.008);
  bar(badge,brass,[0,-.061,.038],[0,.042,.038],.01);
  bar(badge,brass,[-.039,.015,.04],[.039,.015,.04],.009);
  curve(badge,brass,.011,[[-.068,-.022,.032],[0,-.061,.04],[.068,-.022,.032]],10);
  const catchPoint=group(bill,.674,-.187,0);
  pack(g);pack(hat);
  return {catchPoint, animate(t, ringTime, open, lift) {
    const blink=Math.pow(Math.max(0,Math.cos(t*2.24+.87)),145);
    for(const eye of eyes) eye.scale.y=1-.944*blink;
    g.rotation.y=-.092-.68*Math.sin(PI*Math.min(1,ringTime/1.24));
    g.rotation.z=.034*Math.sin(t*2.36)+.18*open+.09*lift;
    jaw.rotation.z=-.54*open;
    jaw.scale.y=1+.27*open;
  }};
}

// Solve in the pedal's plane: hip, knee, ankle all have exactly the same Z.
// The positive perpendicular is the forward knee branch, not the rear elbow.
const upperLen=.651, lowerLen=.644;
export function solveKnee(hip,ankle,knee) {
  const dx=ankle.x-hip.x, dy=ankle.y-hip.y;
  const d=Math.hypot(dx,dy);
  const along=(upperLen**2-lowerLen**2+d*d)/(2*d);
  const height=Math.sqrt(Math.max(0,upperLen**2-along**2));
  return knee.set(hip.x+(dx*along-dy*height)/d,hip.y+(dy*along+dx*height)/d,hip.z);
}

function makeLeg(parent,s) {
  const thigh=mesh(parent,rod,leg), shin=mesh(parent,rod,orange);
  const joint=oval(parent,leg,0,0,0,.072);
  const cuff=oval(parent,ivory,0,0,0,.132,.179,.107);
  const boot=group(parent);
  block(boot,iron,0,0,0,.227,.05,.235);
  for(const f of [-1,1]) block(boot,brass,0,0,f*.119,.157,.029,.01);
  // Flat webbing contacts the pedal at local y=.025, even through a jump.
  oval(boot,orange,-.012,.074,0,.163,.049,.098);
  oval(boot,orange,-.092,.116,0,.071,.079,.068);
  for(let i=-1;i<=1;i++) {
    oval(boot,yellow,.092,.063,i*.066,.126,.038,.044).rotation.y=-i*.21;
  }
  pack(boot);
  const hip=new V(),ankle=new V();
  return (phase,bob) => {
    const x=-.12+s*crank*Math.cos(phase), y=.56+s*crank*Math.sin(phase);
    boot.position.set(x,y,s*footZ);
    hip.set(-.359,1.64+bob,s*footZ);
    ankle.set(x-.092,y+.116,s*footZ);
    solveKnee(hip,ankle,joint.position);
    link(thigh,hip,joint.position,.071);
    link(shin,joint.position,ankle,.058);
    cuff.position.copy(hip);
    cuff.quaternion.copy(thigh.quaternion);
  };
}

function wing(parent,s) {
  const g=group(parent);
  // Local X follows shoulder -> grip. Overlapping primary feathers curl around it.
  oval(g,pale,.414,-.029,0,.57,.202,.123).rotation.z=.038;
  oval(g,feather,.295,.043,.021*s,.472,.232,.153);
  for(let i=0;i<4;i++) {
    const o=oval(g,i===3?pale:ivory,.553-i*.073,.07-i*.079,s*.091,.372,.069,.079);
    o.rotation.z=.005+i*.062;
  }
  for(let i=0;i<3;i++) {
    oval(g,i===2?enamel:navy,.885-i*.033,.05-i*.066,s*.04,.151,.057,.094).rotation.z=.025+i*.096;
  }
  pack(g);
  const shoulder=new V(),end=new V(),dir=new V(),axis=new V(1,0,0);
  return (t,lift,bob) => {
    shoulder.set(-.409,2.073+bob,s*.411);
    end.set(.593,1.667,s*.418);
    end.lerp(dir.set(-.082,2.37+.31*Math.sin(t*18),s*1.49),lift);
    dir.subVectors(end,shoulder);
    g.position.copy(shoulder);
    g.scale.x=dir.length();
    g.quaternion.setFromUnitVectors(axis,dir.normalize());
  };
}

function pelican(parent) {
  const torso=group(parent);
  oval(torso,ivory,-.459,1.976,0,.681,.514,.487).rotation.z=.12;
  oval(torso,feather,-.239,2.012,0,.529,.472,.446);
  for(let i=-2;i<=2;i++) {
    const tail=oval(torso,Math.abs(i)===2?navy:pale,-1.017,2.028-i*i*.015,i*.107,.428,.103,.128);
    tail.rotation.z=-.315;
    tail.rotation.y=.12*i;
  }
  curve(torso,ivory,.231,[[-.041,2.03,0],[-.048,2.284,0],[-.203,2.589,0],[-.153,2.845,0],[.026,3.094,0]]);
  oval(torso,feather,-.045,2.217,0,.302,.338,.324);
  const face=head(torso);
  const scarf=group(torso,-.159,2.51,0);
  scarf.rotation.z=-.197;
  for(const y of [-.05,.024,.078]) {
    const band=ring(scarf,y<0?ruby:red,0,y,0,.288,.061);
    band.rotation.x=PI/2;
    band.scale.x=1.08;
  }
  oval(scarf,red,-.305,.037,.146,.131,.119,.121);
  const scarfA=ribbon(torso,red,[-.464,2.622,.16],1.012,.194,-.047);
  const scarfB=ribbon(torso,ruby,[-.464,2.592,.125],.76,.168,.134);
  const legs=[makeLeg(parent,1),makeLeg(parent,-1)];
  const wings=[wing(parent,1),wing(parent,-1)];
  pack(torso);
  return {catchPoint:face.catchPoint, animate({t,phase,distance,ringTime,open,lift}) {
    const bob=.014*Math.sin(phase*2)+.01*Math.sin(t*2.6);
    torso.position.y=bob;
    face.animate(t,ringTime,open,lift);
    scarfA(t*3+distance*1.72);scarfB(t*3+distance*1.72+1.2);
    for(const move of legs) move(phase,bob);
    for(const move of wings) move(t,lift,bob);
  }};
}

export function createRider(scene) {
  // Pivot about the rear contact patch. The entire linkage stays in a common frame.
  const pivot=group(scene,-axle,0,0), frame=group(pivot,axle,0,0);
  const bicycle=bike(frame), rider=pelican(frame);
  const contact=new T.Mesh(new T.PlaneGeometry(3.6,1.4),new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{grounded:{value:1}},
    vertexShader:`varying vec2 p;
      void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;uniform float grounded;
      void main(){
        vec2 v=vec2(abs(p.x)-.94,p.y);
        float wheel=exp(-dot(v*v,vec2(34.,210.)));
        float body=exp(-dot(p*p,vec2(1.4,12.)));
        gl_FragColor=vec4(.21,.09,.08,grounded*(.51*wheel+.23*body));
      }`
  }));
  contact.rotation.x=-PI/2;
  contact.position.y=.003;
  scene.add(contact);
  return {
    catchPoint:rider.catchPoint,
    update(state) {
      const phase=-2.23-state.distance/(R*2.39);
      const pose={...state,phase};
      pivot.position.y=state.lift*.53;
      pivot.rotation.z=state.lift*.155;
      contact.material.uniforms.grounded.value=1-state.lift;
      bicycle(pose);rider.animate(pose);
    }
  };
}
