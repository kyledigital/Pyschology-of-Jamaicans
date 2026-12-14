import {T,PI,TAU,abs,max,min,clamp,sin,cos,sqrt,rng,group,mesh,geometry,round,rod,box,plane,ell,cyl,torus,surface,quad,path,print,checkers,flag,ink,label,soft,glow,shadow,batch,canvas} from './kit.js';
import {occupant} from './people.js';

const black='#151921',trim='#232733',tyre='#1a1b21',dark='#0a111a',gasket='#0d1216',red='#921f16',sil='#abb8c2',cream='#e6ebdb';
const TA=.297, axle=1.276, sides=[-1,1];
let env;
function reflection(){
 if(env)return env;
 const rnd=rng(9140);
 const sides=Array.from({length:6},(_,idx)=>canvas(256,256,(a,w,h)=>{
  const sky=a.createLinearGradient(0,0,0,h);
  [[0,'#327db4'],[.28,'#99cdf9'],[.41,'#ffffe3'],[.52,'#c6e9ff'],[.57,'#767777'],[.78,'#5d5a58'],[1,'#383439']].forEach(([k,v])=>sky.addColorStop(k,v));
  a.fillStyle=idx===2?'#438bc5':idx===3?'#333946':sky;a.fillRect(0,0,w,h);
  if(idx===2||idx===3)return;
  for(let i=0;i<22;i++){
   const x=rnd()*w,y=80+rnd()*46;
   a.fillStyle=['#172f40','#283b4b','#30483e','#f8c478','#a46c57','#f8e5cd'][i%6];a.fillRect(x,y,8+24*rnd(),151-y);
   a.fillStyle='#161c24';a.fillRect(x,y+3,17,2);a.fillRect(x+5,y+8,11,6)
  }
  for(let i=0;i<3;i++){
   const x=rnd()*w,y=rnd()*30+39;
   a.strokeStyle='#293742';a.lineWidth=3;a.beginPath();a.moveTo(x,133);a.lineTo(x+1,y);a.stroke();
   a.lineWidth=.85;for(let k=0;k<3;k++){a.beginPath();a.moveTo(0,y+4*k);a.quadraticCurveTo(163,y+39+k*3,256,y+4*k);a.stroke()}
   for(let k=0;k<16;k++){a.fillStyle=i===1?'#325645':'#192e33';a.beginPath();a.ellipse(x,y,26*rnd()+7,2.5,k*2,0,TAU);a.fill()}
  }
  a.fillStyle='#fff';a.fillRect(0,96,46,3)
 }));
 env=new T.CubeTexture(sides);env.colorSpace=T.SRGBColorSpace;env.needsUpdate=true;return env
}
export function finish(color,reflectivity,shine=40,spec=0x61636a,options={}){
 return new T.MeshPhongMaterial({color,envMap:reflection(),combine:T.MixOperation,reflectivity,specular:spec,shininess:shine,...options})
}
const chrome=finish('#d3dce3',.60,52,0xffffff),alloy=finish('#bfc5cc',.26,28,0x9b9ea6);
const smoked=finish('#192c3a',.21,50,0xbacbe3,{side:T.DoubleSide});
const windowGlass=finish('#284456',.46,57,0x98accb,{transparent:true,opacity:.51,depthWrite:false,side:T.DoubleSide,forceSinglePass:true});
const head=finish('#d5e2ec',.26,35,0xffffff,{side:T.DoubleSide});
const carbon=finish('#1f2327',.039,14,0x373e42);
const tail=finish('#bf1820',.058,30,0xefe8ea);
const accent=finish('#ff9c2b',.045,30,0xefe8ea);
const checker=ink('side-livery',1024,64,(a,w,h)=>{
 a.fillStyle='#14181d';a.fillRect(0,0,w,h);
 checkers(a,0,5,w,h-10,38,'#f0f1e9','#10121b')
});
const mirror=finish('#718ca2',.83,88);
const plate=(id)=>ink('plate'+id,480,136,(a,w,h)=>{
 a.fillStyle='#f0c8b0';a.fillRect(0,0,w,h);a.fillStyle='#ae1022';a.fillRect(4,4,w-8,h-8);
 print(a,id,w/2,62,118,'#fff9e9',385,'ANInk',950);
 for(const i of [21,459]){a.fillStyle='#261e21';a.beginPath();a.arc(i,68,6,0,TAU);a.fill()}
},true);
function badge(g,z,y,back){
 const s=back?1:-1;
 ell(g,0,y,z,.067,.045,.017,gasket,18);
 const o=torus(g,0,y,z+s*.012,.044,.006,chrome,28);o.scale.x*=1.48;
 for(let i of sides)rod(g,[.032*i,y+.018,z+s*.026],[0,y-.019,z+s*.026],.006,chrome)
}
function plates(g,y,z,id){
 const s=Math.sign(z);
 round(g,0,y,z,.512,.159,.023,.016,black);
 plane(g,0,y,z+s*.014,.49,.136,plate(id),z>0?0:PI)
}
export function vanWheel(sign){
 const w=group();w.name='Wheel';
 const rim=group(w);rim.rotation.y=PI/2*sign;
 const t=torus(rim,0,0,0,.229,.068,tyre,36,10);t.scale.z*=1.4;
 cyl(rim,0,0,0,.27,.27,.133,black,36).rotation.x=PI/2;
 for(const z of [-.046,-.017,.017,.046])torus(rim,0,0,z,.287,.003,gasket,40);
 for(let i=0;i<28;i++){
  const a=TAU*i/28;
  const pad=box(rim,.29*cos(a),.29*sin(a),0,.008,.026,.112,'#202026');pad.rotation.z=a;pad.rotation.x=.19
 }
 torus(rim,0,0,.088,.232,.004,'#34363c',40);
 torus(rim,0,0,.084,.204,.006,'#090b12',32);
 cyl(rim,0,0,.073,.194,.194,.027,chrome,34).rotation.x=PI/2;
 cyl(rim,0,0,.087,.18,.18,.012,dark,32).rotation.x=PI/2;
 cyl(rim,0,0,.093,.142,.142,.008,'#737576',24).rotation.x=PI/2;
 torus(rim,0,0,.104,.174,.012,alloy,40);
 for(let k=0;k<7;k++){
  const spoke=group(rim);spoke.rotation.z=TAU*k/7;
  for(const s of sides)rod(spoke,[s*.009,.042,.107],[s*.038,.171,.096],.015,alloy,.008,7);
 }
 cyl(rim,0,0,.103,.055,.056,.026,alloy,14).rotation.x=PI/2;
 for(let j=0;j<5;j++)cyl(rim,.036*cos(j*TAU/5),.036*sin(j*TAU/5),.118,.008,.008,.01,black,6).rotation.x=PI/2;
 cyl(rim,0,0,.119,.019,.019,.008,chrome,12).rotation.x=PI/2;
 return batch(w)
}
export function arch(g,s,z,coat){
 const levels=[[-.005,.325],[.018,.339],[.017,.353],[0,.383],[-.01,.409]];
 const rings=levels.map(([x,r])=>Array.from({length:27},(_,i)=>{
  const a=-.168+i*(PI+.336)/26;
  return [s*(.845+x),TA+sin(a)*r,z+cos(a)*r]
 }));
 surface(g,rings,coat,s<0);
 const ring=levels[0];
 const outer=rings[0];
 surface(g,[outer,outer.map(pt=>[s*.674,pt[1],pt[2]])],black,s>0);
 path(g,outer,.0095,gasket,6,false,36);
 const edge=Array.from({length:29},(_,i)=>{
  const a=-.167+i*(PI+.334)/28;return [s*.864,TA+.354*sin(a),z+.354*cos(a)]
 });
 path(g,edge,.0025,coat,4,false,26)
}
// Closed side panels with genuine circular wheel cut-outs.
export function sidePanel(p,s,pts,m,offset=0){
 const shape=new T.Shape(pts.map(([z,y])=>new T.Vector2(z,y)));
 const g=new T.ExtrudeGeometry(shape,{depth:.039,bevelEnabled:true,bevelSegments:2,bevelSize:.005,bevelThickness:.003});
 const o=mesh(p,g,m,s*(.846+offset),0,0);
 o.rotation.y=-s*PI/2;o.scale.x=s;return o
}
function sideTrim(p,s,z1,z2,y=.806){
 const x=.856*s;
 const verts=[[x,y-.048,z1],[x,y-.048,z2],[x,y+.048,z2],[x,y+.048,z1]];
 quad(p,verts,checker,s>0,[0,0,(z2-z1)/1.68,0,(z2-z1)/1.68,1,0,1]);
}
checker.map.wrapS=T.RepeatWrapping;
function handles(g,s,z){
 ell(g,.852*s,.703,z,.009,.036,.093,'#6f7981');
 round(g,.87*s,.711,z,.035,.034,.164,.013,carbon,1);
 box(g,s*.889,.721,z,.003,.003,.124,sil)
}
function mirrorShell(g,s){
 rod(g,[s*.815,.944,-.928],[s*.967,1.028,-.88],.041,black,.032);
 const a=group(g,s*.973,1.06,-.868);a.rotation.y=s*.31;
 round(a,0,0,0,.222,.142,.131,.05,carbon,3);
 round(a,0,.006,.066,.186,.109,.009,.004,mirror,1);
 box(a,0,.009,-.067,.15,.01,.008,'#667680')
}
function makeCab(g,door,s,coat){
 const fixed=s===1?g:door;
 // Body panels run along z. Join at the rocker, belt line and pillars.
 const cut=(mid,lo,hi)=>Array.from({length:21},(_,i)=>{
  const a=lo+(hi-lo)*i/20;return [mid+.345*cos(a),TA+.345*sin(a)]
 });
 const frontCut=cut(-axle,PI+.13,-.13),backCut=cut(axle,PI+.13,-.13);
 sidePanel(g,s,[[-2.022,.288],...frontCut,[-.907,.237],[.177,.237],[.177,.92],[-1.19,.915],[-2.015,.79]],coat);
 sidePanel(fixed,s,[[.198,.24],[.918,.24],...backCut.slice(0,11),[1.281,.925],[.198,.925]],coat);
 sidePanel(g,s,[[1.302,.655],...backCut.slice(11),[2.032,.29],[2.032,.915],[1.302,.915]],coat);
 round(g,s*.803,.242,.002,.109,.062,1.792,.021,coat,1);
 box(g,s*.841,.263,0,.025,.025,1.789,trim);
 arch(g,s,-axle,coat);arch(g,s,axle,coat);
 // Door seams and lower panel creases.
 for(const [a,b,target] of [[-.907,.165,g],[.202,1.26,fixed],[1.312,1.892,g]]){
  sideTrim(target,s,a,b);
  box(target,.85*s,.906,(a+b)/2,.014,.018,b-a,trim);
  box(target,.851*s,.882,(a+b)/2,.009,.012,b-a,coat)
 }
 sideTrim(g,s,-1.458,-.915);
 for(const [a,b,target] of [[-.872,.166,g],[.21,.923,fixed]]){
  round(target,.851*s,.436,(a+b)/2,.025,.058,b-a,.01,carbon,1);
  box(target,s*.864,.451,(a+b)/2,.003,.007,b-a-.016,'#42454a')
 }
 path(g,[[s*.853,.916,-1.085],[s*.854,.737,-1.043],[s*.853,.59,-.924],[s*.853,.262,-.873]],.004,'#414952');
 rod(g,[s*.85,.245,.185],[s*.85,.915,.185],.006,trim);
 handles(g,s,.056);handles(fixed,s,1.118);mirrorShell(g,s);
 // Sloping window frames.
 const pt=(z,y,x=.818-(y-.93)*.205)=>[s*x,y,z];
 function windowPart(target,pane,bars,glazed=true){
  if(glazed){const o=quad(target,pane,windowGlass,s>0);o.renderOrder=2}
  for(let i=0;i<4;i++)rod(target,pane[i],pane[(i+1)%4],bars[i],gasket,bars[i],8)
 }
 windowPart(g,[pt(-1.022,.945),pt(.132,.945),pt(.132,1.455),pt(-.406,1.455)],[.019,.032,.026,.04],false);
 // Front side window rolled down. A small triangle and a strip of glass at the sill remain.
 quad(g,[pt(-1.009,.947),pt(-.817,.947),pt(-.801,1.09),pt(-.817,1.09)],windowGlass,s>0);
 quad(g,[pt(-.992,.941),pt(.102,.941),pt(.102,.991),pt(-.943,.991)],windowGlass,s>0);
 windowPart(fixed,[pt(.24,.945),pt(1.238,.945),pt(1.215,1.455),pt(.24,1.455)],[.028,.029,.027,.029]);
 windowPart(g,[pt(1.327,.945),pt(1.93,.961),pt(1.798,1.447),pt(1.311,1.455)],[.025,.029,.026,.028]);
 // B- and D-pillars with narrow body-coloured rain gutter.
 quad(g,[pt(.125,.922),pt(.218,.922),pt(.218,1.484),pt(.125,1.484)],carbon,s>0);
 quad(g,[pt(1.239,.924),pt(1.331,.924),pt(1.324,1.492),pt(1.214,1.492)],coat,s>0);
 quad(g,[pt(1.879,.906),pt(2.04,.915),pt(1.916,1.468),pt(1.772,1.469)],coat,s>0);
 rod(g,pt(-1.138,.918),pt(-.416,1.486),.046,coat,.048,10);
 rod(g,pt(-.414,1.483),pt(1.823,1.483),.035,coat,.037,10);
 if(s===-1){
  // The rear panel's origin moves to the hinge once the assembly is complete.
  box(fixed,s*.796,.612,.717,.052,.52,1.026,trim);
  round(fixed,s*.761,.68,.728,.057,.052,.46,.022,black,1);
  box(g,s*.751,.249,.59,.135,.038,.825,trim)
 }
}
function nose(g,coat,lamps,plateID){
 // A rolled bonnet and separate pressed metal fenders.
 const rows=[[-2.064,.822,.788],[-2.013,.846,.816],[-1.95,.852,.827],[-1.5,.851,.883],[-1.198,.839,.91],[-1.083,.81,.914]].map(([z,w,h])=>
  [[-1,-.04,.053],[-.98,-.009,.025],[-.91,0,.003],[-.755,.004,0],[-.68,.018,0],[-.43,.021,0],[0,.025,-.009],[.43,.021,0],[.68,.018,0],[.755,.004,0],[.91,0,.003],[.98,-.009,.025],[1,-.04,.053]].map(([u,v,t])=>[u*w,h+v,z+t]));
 surface(g,rows,coat,true);
 const grille=group(g);
 round(grille,0,.671,-2.026,1.647,.27,.113,.052,coat,2);
 round(grille,0,.69,-2.097,.789,.219,.04,.018,chrome);
 round(grille,0,.683,-2.111,.751,.19,.038,.017,dark);
 for(let i=0;i<6;i++)box(grille,0,.619+i*.026,-2.132,.735,.011,.018,i===4?chrome:'#414b54');
 badge(grille,-2.135,.704,false);
 // Bumper and fog lamps.
 round(g,0,.396,-1.893,1.733,.297,.478,.094,coat,3);
 round(g,0,.493,-1.992,1.734,.128,.344,.036,carbon,2);
 round(g,0,.343,-2.119,.956,.13,.051,.023,gasket);
 for(let k=0;k<3;k++)box(g,0,.303+k*.038,-2.149,.918,.012,.011,'#39434b');
 round(g,0,.248,-1.953,1.655,.047,.386,.023,trim,1);
 plates(g,.444,-2.183,plateID);
 for(const s of sides){
  const l=group(g,.598*s,.685,-2.04);l.rotation.y=-.16*s;
  round(l,0,0,0,.427,.213,.133,.043,trim,2);
  round(l,0,.001,-.018,.405,.19,.119,.034,head,2);
  for(const k of [-1,1]){
   const x=s*(k<0?-.097:.034);
   ell(l,x,0,-.08,.064,.069,.016,chrome,15);
   ell(l,x,.002,-.09,.048,.044,.009,lamps,18);
   torus(l,x,0,-.092,.049,.005,cream,24)
  }
  round(l,.149*s,0,-.038,.069,.161,.098,.018,accent,1);
  for(let k=0;k<4;k++)box(l,.149*s,-.063+k*.038,-.09,.061,.006,.003,'#ffc754');
  round(g,.655*s,.352,-2.115,.225,.139,.047,.023,carbon,2);
  ell(g,.669*s,.35,-2.148,.047,.046,.009,head,16);
  torus(g,.669*s,.35,-2.153,.052,.006,trim);
  path(g,[[.39*s,.801,-2.079],[.589*s,.801,-2.071],[.781*s,.797,-2.019],[.813*s,.82,-1.839],[.818*s,.907,-1.156]],.004,trim,4);
 }
 box(g,0,.799,-2.092,.796,.014,.016,carbon);
 // Bonnet rear edge, footwell, laminated screen and wipers.
 box(g,0,.59,-1.235,1.594,.417,1.296,dark);
 round(g,0,.885,-1.101,1.599,.062,.145,.021,black);
 const glass=quad(g,[[-.795,.925,-1.122],[.795,.925,-1.122],[.686,1.49,-.404],[-.686,1.49,-.404]],windowGlass,true);
 glass.renderOrder=3;
 for(const s of sides){
  rod(g,[.392*s,.938,-1.118],[.395*s+.285,.979,-1.071],.01,black);
  rod(g,[.391*s-.229,.973,-1.079],[.391*s+.306,.98,-1.07],.012,gasket)
 }
}
function rear(g,coat,stop,plateID){
 round(g,0,.513,1.772,1.638,.466,.57,.083,coat);
 round(g,0,.758,1.991,1.639,.374,.148,.051,coat);
 round(g,0,.4,1.952,1.732,.262,.324,.067,coat);
 round(g,0,.468,1.991,1.741,.103,.287,.037,carbon);
 round(g,0,.259,1.928,1.66,.055,.39,.024,black,1);
 const glass=quad(g,[[-.694,.946,2.071],[.694,.946,2.071],[.631,1.463,1.925],[-.631,1.463,1.925]],windowGlass);
 glass.renderOrder=3;
 for(let i=0;i<7;i++)box(g,0,1.02+i*.052,2.053-i*.01484,1.26,.002,.002,'#34343c');
 for(const s of sides){
  rod(g,[s*.726,.886,2.037],[s*.658,1.483,1.915],.069,coat,.052,12);
  rod(g,[s*.699,.94,2.077],[s*.642,1.471,1.925],.023,trim);
  const l=group(g,s*.756,.759,2.028);
  round(l,0,0,0,.163,.498,.124,.032,gasket);
  round(l,0,.14,.029,.148,.193,.114,.021,tail);
  round(l,0,.007,.04,.146,.061,.101,.012,accent,1);
  round(l,0,-.069,.046,.146,.075,.094,.012,head,1);
  round(l,0,-.166,.038,.147,.111,.107,.012,tail);
  round(l,0,.132,.089,.112,.118,.011,.004,stop,1);
  for(let i=0;i<5;i++)box(l,0,.084+i*.024,.097,.115,.004,.002,red);
  box(g,s*.658,.698,2.07,.008,.431,.005,gasket);
  round(g,s*.686,.321,2.11,.118,.022,.009,.004,red,1);
  box(g,s*.751,.223,1.641,.174,.186,.046,black)
 }
 rod(g,[-.692,.927,2.067],[.692,.927,2.067],.023,trim);
 box(g,0,1.46,1.927,1.31,.048,.054,trim);
 round(g,0,1.503,1.91,1.424,.05,.098,.021,coat);
 box(g,0,1.443,1.96,.429,.029,.01,stop);
 rod(g,[.299,.923,2.09],[.099,.986,2.078],.012,gasket);
 rod(g,[-.232,.997,2.071],[.293,.973,2.078],.01,black);
 badge(g,2.078,.849,true);
 round(g,0,.638,2.073,.597,.19,.016,.008,'#737779',1);
 plates(g,.638,2.089,plateID);
 round(g,0,.767,2.091,.592,.036,.019,.009,chrome,1);
 round(g,0,.747,2.097,.136,.028,.016,.007,black,1);
 plane(g,-.461,.801,2.076,.276,.052,label('PROBOX','','#242930',5.2,true));
 plane(g,.473,.794,2.076,.227,.069,ink('taxi-flag',256,76,(a,w,h)=>{flag(a,0,0,w,h)},true));
 cyl(g,.573,.206,2.054,.042,.042,.201,alloy,14).rotation.x=PI/2;
 cyl(g,.573,.206,2.157,.034,.034,.004,dark,14).rotation.x=PI/2;
}
function roofLight(g){
 const lamp=group(g,0,1.557,-.058);
 round(lamp,0,.01,0,.618,.035,.231,.015,black);
 round(lamp,0,.093,0,.581,.166,.196,.038,'!#ffb91f',3);
 const face=ink('taxi',512,140,(a,w,h)=>{
   a.fillStyle='#ffd32a';a.fillRect(0,0,w,h);
   checkers(a,0,38,89,62,3,'#ffd32a','#161619');checkers(a,w-89,38,89,62,3,'#ffd32a','#161619');
   print(a,'TAXI',256,65,143,'#121518',311,'ANInk',1000)
 },true);
 for(const s of sides)plane(lamp,0,.094,s*.099,.527,.136,face,s===1?0:PI)
}
const seatedLooks=new Map();
function fillSeat(seat,type,driver=false){
 const key=type+(driver?10:0);
 if(seat.userData.look===key)return;
 if(!seatedLooks.has(key)){
  const person=occupant(type,driver);
  shadow(person,false,false);
  seatedLooks.set(key,person)
 }
 seat.clear();seat.add(seatedLooks.get(key).clone());seat.userData.look=key
}
function inside(cab,passengers){
 box(cab,0,.241,.07,1.51,.139,2.41,dark);
 box(cab,0,.66,-.879,1.516,.412,.337,gasket);
 round(cab,0,.893,-.937,1.614,.066,.305,.022,carbon);
 for(const s of sides){
  round(cab,s*.384,.515,.018,.525,.132,.491,.058,black,1);
  round(cab,s*.384,.775,.241,.486,.526,.134,.065,'#222732').rotation.x=.13;
  round(cab,s*.384,1.132,.281,.289,.216,.132,.053,'#202331');
  for(const i of sides)rod(cab,[s*.384+i*.074,.998,.246],[s*.384+i*.074,1.089,.253],.008,chrome);
 }
 round(cab,0,.533,.873,1.36,.14,.433,.058,black,1);
 round(cab,0,.764,1.112,1.39,.486,.123,.045,trim,1);
 box(cab,0,1.401,-.452,.261,.075,.052,black);
 box(cab,0,1.404,-.423,.237,.054,.008,mirror);
 const wheel=group(cab,.384,.864,-.523);
 wheel.rotation.x=-.426;
 torus(wheel,0,0,0,.165,.016,black,28);ell(wheel,0,0,0,.073,.054,.035,trim);
 for(const a of [0,PI,-PI/2])rod(wheel,[0,0,0],[.165*cos(a),.165*sin(a),0],.02,black,.015);
 rod(cab,[.384,.86,-.524],[.384,.702,-.829],.042,trim);
 // Adults facing forward, including the driver on the right.
 const places=[[.384,0,3],[-.384,0,2],[.412,.847,5],[0,.847,4],[-.416,.847,0]];
 for(let i=0;i<places.length;i++){
  const [x,z,type]=places[i],seat=group(cab,x,.594,z);
  seat.rotation.y=PI;fillSeat(seat,type,i===0);passengers.push(seat)
 }
}
export function probox(){
 const root=group(),cab=group(root),swing=group(cab,-.829,0,.193),door=group(swing,.829,0,-.193);
 const coat=finish('#fff9ef',.117,73,0x909aa9,{side:T.DoubleSide});
 const stop=new T.MeshBasicMaterial({color:0xad1420}),lamps=new T.MeshBasicMaterial({color:0xfff3d2});
 const wheels=[],passengers=[],brakes=[],lights=[];
 const plateGroup=group(cab);
 let id='PP 876';
 for(const s of sides){
  makeCab(cab,door,s,coat);
  for(const z of [-axle,axle]){
   const pivot=group(root,s*.756,TA,z),wheel=vanWheel(s);
   pivot.add(wheel);wheels.push({wheel,pivot,z,s});
   soft(root,s*.755,.017,z,.425,.721,.78,'#110d23',3)
  }
  brakes.push(glow(cab,s*.757,.898,2.165,.685,'#ff2517',.74));
  lights.push(glow(cab,s*.593,.683,-2.19,.73,'#ffdf94',.6));
  const splash=soft(root,s*.557,.023,-3.6,1.92,4.9,.24,'#ffdd96');splash.material=splash.material.clone();
  splash.material.blending=T.AdditiveBlending;lights.push(splash);
 }
 box(cab,0,.322,.09,1.38,.208,3.881,black);
 for(const z of [-axle,axle])box(cab,0,.428,z,1.466,.36,.807,dark);
 round(cab,0,1.504,.735,1.43,.073,2.382,.036,coat,2);
 round(cab,0,1.512,.735,1.361,.079,2.296,.038,coat,2);
 for(const s of sides)rod(cab,[s*.59,1.54,-.389],[s*.59,1.54,1.824],.007,carbon);
 roofLight(cab);
 nose(cab,coat,lamps,id);rear(cab,coat,stop,id);
 // Keep plate labels replaceable when the garage changes the active car.
 const labels=[];cab.traverse(o=>{if(o.material===plate(id))labels.push(o)});
 for(const o of labels)plateGroup.add(o);
 inside(cab,passengers);
 soft(root,0,.016,.08,2.62,5.26,.75,'#150f23',4);
 soft(root,0,.018,.08,1.97,4.62,.65,'#0b0711',5);
 batch(door);batch(cab,[swing,...passengers,plateGroup,...lights,...brakes]);
 function design({paint,plate:code}){
  coat.color.set(paint);
  if(code!==id){id=code;for(const o of labels)o.material=plate(code)}
 }
 function pose({spin=0,steer=0,pitch=0,lean=0,lift=0,kick=0,open=0,brake=false,dusk=false,count=3,riders}={}){
  swing.rotation.y=-1.16*open;
  cab.position.y=lift;cab.rotation.x=pitch;cab.rotation.z=lean;
  for(const {wheel,pivot,z,s} of wheels){
   pivot.rotation.y=z<0?steer:0;
   pivot.position.y=TA+.003+(z<0&&s===-1?kick:0);
   wheel.rotation.x=-spin/TA
  }
  stop.color.set(brake?0xff4831:dusk?0xed231b:0xac131b);
  for(const b of brakes)b.visible=brake;
  for(const l of lights)l.visible=dusk;
  for(let i=0;i<passengers.length;i++){
   const seat=passengers[i];seat.visible=i<=count;
   if(i&&seat.visible&&riders?.[i-1]!==undefined)fillSeat(seat,riders[i-1])
  }
  lamps.color.set(dusk?0xffffed:0xe4efff)
 }
 return {root,cab,design,pose}
}
