import {T,PI,TAU,group,box,ell,cyl,rod,plane,round,soft,profile,vec,batch,ramp,sin,cos,clamp,mix,ink,label,flag,print} from '../probox3d/kit.js';
import {head} from '../probox3d/people.js';
const black='#141323',cream='#fff1d3',gold='#ffbb23';
export const roster=[
 {name:'Dre Stone',tag:'Stone',home:'Kingston',style:'fade',skin:'#834331',short:'#05848b',trim:'#ffca22',glove:'#009eaa',stat:'All-rounder',speed:1.04,punch:1,regen:1},
 {name:'Levi Flash',tag:'Flash',home:'Portmore',style:'braids',skin:'#af5e38',short:'#8728ac',trim:'#ffd547',glove:'#d22c41',stat:'Quick hands',speed:1.18,punch:.9,regen:1},
 {name:'Omar Duke',tag:'Duke',home:'May Pen',style:'fade',skin:'#5b3027',short:'#be212a',trim:cream,glove:'#e72d1d',stat:'Heavy hitter',speed:.93,punch:1.19,regen:.95},
 {name:'Ryan Lion',tag:'Lion',home:'Montego Bay',style:'locks',skin:'#8f492e',short:'#222439',trim:gold,glove:'#e38e15',stat:'Endurance',speed:1,punch:1.02,regen:1.26}
];
const up=vec(0,1,0),delta=vec();
function align(obj,a,b){
 delta.subVectors(b,a);obj.scale.y=delta.length();obj.position.copy(a);
 obj.quaternion.setFromUnitVectors(up,delta.normalize())
}
function muscle(p,skin,w,type){
 const o=group(p);
 profile(o,[[0,w*.76,w*.78],[.21,w*.95,w],[.36,w,w*1.02],[.64,w*.9,w*.91],[1,w*.58,w*.61]],skin,18);
 if(type==='arm')ell(o,0,.46,.029,w*.86,.299,w*.84,skin);
 if(type==='lower')cyl(o,0,.853,0,.061,.065,.22,cream);
 return batch(o)
}
function glove(p,col){
 const o=group(p);
 const lacquer=new T.MeshPhongMaterial({color:col,specular:0x794844,shininess:18});
 ell(o,0,.024,.02,.112,.121,.132,lacquer,20);
 ell(o,-.063,-.019,.048,.061,.069,.072,lacquer);
 round(o,0,-.071,-.037,.171,.128,.164,.035,black);
 round(o,0,-.09,-.039,.176,.036,.167,.012,cream);
 plane(o,.085,-.047,-.036,.113,.056,ink('glove',128,64,(c,w,h)=>flag(c,0,0,w,h)),PI/2);
 return batch(o)
}
export function model(scene,facing){
 const base=group(scene),fall=group(base),hips=group(fall),torso=group(hips),outfits=[];
 const shadow=soft(base,0,.007,0,1.15,1.98,.76);
 for(const L of roster){
  const {skin,short,trim}=L,body=group(torso),belt=group(hips),gear=group(fall);
  const face=head(body,{...L,lip:'#64282a',hair:'#15131c'},true);
  face.position.set(0,.603,.039);face.scale.setScalar(1.09);
  if(L.tag==='Duke')ell(face,0,.005,.041,.072,.056,.06,black);
  profile(body,[[-.048,.137,.123],[.134,.149,.119],[.224,.17,.118],[.36,.222,.141],[.456,.238,.143],[.509,.213,.115],[.56,.116,.1],[.574,.08,.076]],skin,24);
  rod(body,[0,.5,0],[0,.69,.054],.089,skin,.076);
  for(const side of [-1,1]){
   ell(body,.093*side,.411,.082,.116,.088,.069,skin,16);
   rod(body,[0,.537,0],[.235*side,.46,-.008],.078,skin,.056);
   for(let j=0;j<3;j++)ell(body,.051*side,.306-j*.061,.095-j*.004,.069,.048,.035,skin);
   ell(body,.197*side,.414,-.008,.072,.115,.094,skin)
  }
  profile(belt,[[-.123,.19,.146],[.01,.175,.141],[.103,.16,.13]],short,20);
  profile(belt,[[.03,.179,.145],[.102,.168,.136]],trim,20);
  plane(belt,0,.067,.147,.201,.066,label(L.tag.toUpperCase(),trim,black,3,true));
  const arms=[],legs=[];
  for(const side of [-1,1]){
   const upper=muscle(gear,skin,.08,'arm'),lower=muscle(gear,skin,.069,'lower');
   ell(upper,0,.045,0,.092,.244,.096,skin,15);
   ell(lower,0,.015,0,.059,.168,.062,skin);
   const fist=glove(gear,L.glove);fist.scale.x=-side;
   arms.push({upper,lower,fist,side});
   const thigh=muscle(gear,skin,.093),calf=muscle(gear,skin,.077),shoe=group(gear);
   profile(thigh,[[-.062,.09,.116],[.2,.129,.135],[.58,.112,.128],[.762,.117,.127]],short,16);
   profile(thigh,[[.699,.118,.129],[.776,.119,.13]],trim,16);
   box(thigh,side*.11,.431,0,.027,.589,.066,trim);
   ell(calf,0,0,0,.067,.157,.07,skin);
   cyl(calf,0,.737,0,.068,.062,.4,cream);cyl(calf,0,.587,0,.069,.068,.045,L.glove);
   cyl(calf,0,.909,0,.071,.071,.335,black);
   round(shoe,0,.074,.043,.149,.133,.284,.045,black);
   round(shoe,0,.029,.046,.156,.043,.287,.015,cream);
   for(let j=0;j<4;j++)box(shoe,0,.132,.013+j*.028,.096,.01,.012,trim);
   legs.push({thigh,calf,shoe:batch(shoe),side})
  }
  batch(body,[face]);batch(belt);outfits.push({face,belt,body,gear,arms,legs})
 }
 const pt=(x,y,z)=>vec(x,y,z),axis=vec(0,1,0);
 function pose(p,t,menu,quiet){
  outfits.forEach((o,i)=>o.body.visible=o.belt.visible=o.gear.visible=i===p.id);
  const {face,body,belt,arms,legs}=outfits[p.id];
  base.position.set(p.x,0,p.z);base.rotation.y=menu?-.49:facing*PI/2;
  const down=p.down,hit=p.hurt,guard=p.guard,atk=p.attack;
  const f=atk?clamp(atk.time/atk.total):0,hand=atk?.kind==='cross'?1:-1;
  const swing=atk?ramp(f,.14,.49)*(1-ramp(f,.54,1)):0;
  const wind=atk?sin(clamp(f/.33)*PI):0;
  const bounce=quiet?0:.017*sin(t*6+p.id);
  const walk=sin(t*12)*p.walk;
  const forward=menu?0:.103*swing-.108*hit-.052*guard-.057*wind;
  const dy=.933+bounce-.055*guard-.086*hit-.043*wind;
  fall.rotation.x=-down*1.56;
  fall.position.set(0,down*.166,-down*.04);
  shadow.scale.set(1.15,1.98+down*.47,1);shadow.position.z=-.81*down;
  hips.position.set(0,dy,forward);hips.rotation.y=(.254-.261*hand*swing)*(1-down);
  torso.rotation.set((.093+.145*swing-.29*hit+.049*guard)*(1-down),menu?-.12:.086-.39*swing*hand+.18*wind*hand,.037+.12*hit);
  face.rotation.set(.086+.15*guard-.41*hit,-torso.rotation.y-hips.rotation.y+(menu?.46:0),hit*.2);
  const pivot=pt(0,dy,forward);
  for(const {side:s,upper,lower,fist} of arms){
   const active=s===hand?swing:0;
   const a=pt(s*.232,.46,0).applyEuler(torso.rotation).applyAxisAngle(axis,hips.rotation.y).add(pivot);
   const reach=atk?.kind==='hook'?.578:.713;
   const target=pt(s*(.168-.061*guard),dy+.563+guard*.126-s*.037+bounce,forward+.306-s*.073-.097*guard);
   if(menu){target.y-=.095;target.x+=s*.063;target.z-=.052}
   if(down)target.lerp(pt(s*.504,dy+.326,-.024),down);
   if(s===hand){
    target.z-=wind*.122;
    target.lerp(pt(s*.046,dy+.68,reach+forward),active);
    if(atk?.kind==='hook')target.x+=s*sin(active*PI)*.347
   }
   const dist=a.distanceTo(target),bend=Math.sqrt(Math.max(.002,.323**2-dist**2/4));
   const elbow=a.clone().lerp(target,.5);
   elbow.y-=bend*(atk?.kind==='hook'&&active?.4:.96);
   elbow.x+=s*bend*.43;elbow.z-=.057*(1-active);
   align(upper,a,elbow);align(lower,elbow,target);fist.position.copy(target);
   fist.rotation.set(active*1.025,-s*.209,-s*.3)
  }
  for(const {side:s,thigh,calf,shoe} of legs){
   const a=pt(.096*s,dy,forward-.041*s),foot=pt(.164*s,.122+Math.max(0,s*walk)*.073,-.292*s+walk*s*.108);
   if(down)foot.lerp(pt(.204*s,.105,-.065),down);
   const knee=a.clone().lerp(foot,.51);knee.z+=.114-.063*s+.084*guard+.053*hit;
   knee.x+=s*.031;align(thigh,a,knee);align(calf,knee,foot);shoe.position.set(foot.x,foot.y-.122,foot.z);
   shoe.rotation.y=s*.27
  }
 }
 return {pose,base}
}
