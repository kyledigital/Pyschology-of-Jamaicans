/* Original 1990s club coupe. A short deck, a raked backlight and narrow
   fenders keep the whole three-lane play space visible on a narrow phone. */
import {T,PI,TAU,sin,cos,group,vec,box,quad,plane,round,torus,path,rod,ink,print,flag,checkers,soft,glow,batch} from './kit.js';
import {finish,arch,sidePanel,vanWheel} from './motors.js';
import {occupant} from './people.js';
const rubber='#141823',shell='#26232b',steel='#8d9097',shadow='#0b0d13',sides=[-1,1],t=.297,d=1.278;
const chrome=finish('#dfdfdd',.61,24,0xffffff);
const glass=finish('#142e42',.31,62,0x818692,{side:T.DoubleSide,transparent:true,opacity:.65,forceSinglePass:true,depthWrite:false});
const frosted=finish('#c9dfeb',.36,56,0xf3ecdd);
function emblem(rescue){
 return ink('crew'+rescue,768,96,(a,w,h)=>{
  a.fillStyle=rescue?'#09222a':'#1b1310';a.fillRect(0,0,w,h);
  const accent=rescue?'#53ffdb':'#ffc422';
  checkers(a,0,5,152,86,6,accent,'#15151d');checkers(a,w-152,5,152,86,6,accent,'#15151d');
  print(a,rescue?'RIM RESCUE':'ISLAND MOTOR CLUB',w/2,45,87,'#fff6e9',w-350)
 },true)
}
function licence(rescue){
 return ink('civilian-plate'+rescue,512,152,(a,w,h)=>{
  a.fillStyle='#d6c7ac';a.fillRect(0,0,w,h);
  a.fillStyle='#fffff3';a.fillRect(5,6,w-10,h-12);
  print(a,rescue?'IRIE  876':'876  JA',256,75,131,'#111729',434,'ANInk',990);
  for(const x of [21,491]){a.beginPath();a.arc(x,76,6,0,TAU);a.fill()}
 },true)
}
export function coupe(rescue=false){
 const root=group(),shellGroup=group(root),p=shellGroup,wheels=[],glints=[];
 const color=rescue?'#17bfba':'#ffb315';
 const paint=finish(color,.101,56,0xcedcd7,{side:T.DoubleSide});
 const rearLight=new T.MeshBasicMaterial({color:'#a00d1f'});
 const line=rescue?'#ff584e':'#fff4da';
 const stripe=rescue?'#073650':'#1a242b';
 const body=[[2.13,.231],[2.124,.836],[1.568,.88],[.67,.852],[-1.165,.793],[-2.033,.719],[-2.072,.232]];
 for(const s of [-1,1]){
  const pts=[...body];
  for(const z of [-d,d]){
   pts.push([z-.404,.228]);
   for(let j=0;j<=30;j++){
    const u=PI+.18-j*(PI+.36)/30;
    pts.push([z+.365*cos(u),t+.373*sin(u)])
   }
   pts.push([z+.403,.228]);arch(p,s,z,paint);
   const pivot=group(root,s*.746,t,z),wheel=vanWheel(s);pivot.add(wheel);wheels.push({pivot,wheel,s,z});
   soft(root,s*.75,.01,z,.478,.816,.85)
  }
  sidePanel(p,s,pts,paint);
  round(p,s*.857,.281,0,.043,.073,1.717,.013,paint);
  box(p,.862*s,.418,0,.022,.053,1.774,rubber);
  box(p,.861*s,.431,0,.025,.007,1.78,steel);
  const q=(y,z,w=.845)=>[s*w,y,z];
  const verts=[q(.829,-1.005),q(.852,1.457),q(1.297,.717,.659),q(1.298,-.271,.645)];
  quad(p,verts,glass,s>0);
  path(p,verts,.031,rubber,7,true,4);
  for(const [a,b,size] of [[verts[0],verts[3],.034],[q(.841,.328),q(1.291,.328,.671),.049],[verts[2],verts[1],.061]]){
   rod(p,a,b,size,a===verts[0]?paint:shell)
  }
  quad(p,[q(.847,1.127),q(.872,1.594),q(1.311,.743,.659),q(1.282,.564,.667)],paint,s>0);
  round(p,s*.85,.705,.225,.044,.043,.173,.014,rubber);
  box(p,.875*s,.719,.223,.012,.012,.132,steel);
  for(const z of [-.856,.364])rod(p,q(.254,z,.856),q(.816,z,.856),.004,shell,.004,4);
  round(p,.873*s,.899,-.726,.173,.061,.061,.023,rubber);
  round(p,.957*s,.926,-.72,.186,.112,.136,.044,paint);
  round(p,.95*s,.927,-.65,.16,.085,.009,.004,chrome,1);
  quad(p,[q(.705,-1.98,.855),q(.748,2.08,.855),q(.777,2.08,.855),q(.734,-1.98,.855)],stripe,s>0);
  for(let i=0;i<3;i++){
   const strut=box(p,s*.858,.58,.47+.108*i,.009,.234,.057,i===1?line:stripe);strut.rotation.x=.48
  }
 }
 box(p,0,.314,0,1.353,.176,3.983,rubber);
 box(p,0,.72,.054,1.654,.158,2.164,shadow);
 round(p,0,1.302,.209,1.357,.075,1.067,.037,paint);
 round(p,0,1.324,.2,1.244,.054,1.015,.026,paint);
 for(const s of sides){
  rod(p,[s*.58,1.35,-.251],[s*.596,1.347,.666],.006,shell);
  rod(p,[s*.83,.82,-1.048],[s*.644,1.307,-.292],.041,paint);
  rod(p,[s*.834,.866,1.555],[s*.662,1.304,.727],.057,paint)
 }
 function pane(front){
  const a=front?.801:.869,b=1.297,z=front?-1.061:1.551,f=front?-.292:.721;
  const corners=[[-.798,a,z],[.798,a,z],[.638,b,f],[-.638,b,f]];
  quad(p,corners,glass,front);
  if(!front){
   const point=(s,u,o=.008)=>[s*(.798-.16*u),a+(b-a)*u+o,z+(f-z)*u+o*.625];
   for(let j=1;j<13;j++)rod(p,point(-.99,j/14),point(.99,j/14),.00154,'#704732',.00154,4);
   quad(p,[point(-1,.829),point(1,.829),point(1,.976),point(-1,.976)],emblem(rescue));
   quad(p,[point(.56,.157),point(.817,.157),point(.817,.297),point(.56,.297)],ink('decal',176,96,(a,w,h)=>flag(a,0,0,w,h),true));
  }
 }
 pane(false);pane(true);
 for(const s of sides){
  round(p,s*.369,.769,.249,.508,.544,.17,.08,'#1a2130');
  round(p,s*.369,1.094,.251,.256,.198,.14,.056,rubber)
 }
 const driver=occupant(rescue?0:3,true);driver.position.set(.364,.521,.085);driver.rotation.y=PI;p.add(driver);
 torus(p,.375,.798,-.342,.151,.016,shadow).rotation.x=.352;
 // Nose, air dam, stainless trim, two headlamps on each side.
 round(p,0,.464,-1.78,1.59,.454,.613,.044,paint);
 round(p,0,.73,-1.53,1.66,.076,1.064,.036,paint).rotation.x=-.071;
 round(p,0,.312,-2.062,1.722,.235,.141,.042,paint);
 round(p,0,.387,-2.112,1.687,.071,.079,.032,rubber);
 box(p,0,.279,-2.139,.827,.077,.021,shadow);
 box(p,0,.558,-2.084,.714,.187,.047,shell);
 for(let i=0;i<4;i++)box(p,0,.488+i*.04,-2.117,.712,.015,.017,steel);
 for(const s of sides){
  round(p,.589*s,.548,-2.09,.462,.174,.043,.019,rubber);
  round(p,.55*s,.548,-2.116,.33,.14,.029,.014,frosted);
  round(p,.765*s,.548,-2.116,.088,.14,.029,.014,'#ffa526');
  box(p,.634*s,.294,-2.138,.142,.058,.021,'!#ffffcd')
 }
 plane(p,0,.372,-2.163,.43,.122,licence(rescue),PI);
 // Short trunk with a raised wing, recessed plate and separate brake lenses.
 round(p,0,.573,1.862,1.68,.568,.576,.051,paint);
 round(p,0,.864,1.807,1.625,.056,.661,.026,paint).rotation.x=.035;
 for(const s of sides){
  const z=1.935;
  round(p,s*.608,.935,z,.058,.128,.19,.013,stripe,1).rotation.x=.25;
  round(p,s*.783,.994,z,.058,.102,.28,.028,paint)
 }
 round(p,0,.999,1.937,1.648,.069,.269,.029,paint).rotation.x=-.094;
 round(p,0,.97,2.042,.488,.041,.025,.008,shell);
 box(p,0,.973,2.061,.433,.023,.011,rearLight);
 round(p,0,.639,2.144,1.67,.267,.062,.022,rubber);
 round(p,0,.639,2.176,.526,.168,.017,.008,shadow);
 plane(p,0,.64,2.19,.472,.136,licence(rescue));
 for(const s of sides){
  round(p,s*.559,.64,2.177,.507,.204,.023,.011,'#5f1322');
  for(const i of [-1,1]){
   const x=s*(.56+i*.123);
   round(p,x,.68,2.19,.227,.107,.033,.013,rearLight);
   round(p,x,.577,2.19,.227,.059,.031,.01,i<0?frosted:'#ff9527');
   for(const y of [.553,.594,.665,.699])box(p,x,y,2.211,.228,.004,.004,'#50232d');
   glints.push(glow(root,x,.669,2.251,.763,'#ff1a11',.41,.417));
  }
  round(p,s*.85,.645,2.033,.027,.167,.16,.012,rearLight);
  box(p,s*.607,.441,2.181,.238,.035,.01,rearLight)
 }
 round(p,0,.33,2.132,1.773,.244,.196,.066,paint);
 round(p,0,.391,2.145,1.789,.094,.206,.042,rubber);
 round(p,0,.409,2.24,1.68,.012,.021,.006,steel);
 round(p,0,.188,2.129,1.589,.052,.132,.025,shell);
 for(let i=0;i<6;i++)box(p,-.541+.19*i,.188,2.115,.027,.078,.187,shadow);
 for(const x of [.517,.636]){
  rod(p,[x,.159,1.93],[x,.159,2.261],.06,chrome,.061,18);
  rod(p,[x,.159,2.26],[x,.159,2.263],.049,shadow,.049,18)
 }
 rod(p,[-.659,.9,1.809],[-.704,1.542,2.042],.006,rubber,.002);
 soft(root,0,.015,.048,2.426,5.24,.78,'#12091e',5);
 soft(root,0,.017,.048,2.011,4.752,.64,'#12091e',6);
 batch(p);
 function update(z,steer,lean,brake,pitch,bounce,motion){
  p.rotation.set(pitch,0,lean);p.position.y=bounce;
  for(const v of wheels){
   v.wheel.rotation.x=motion?-z/t:0;
   v.pivot.rotation.y=v.z<0?-steer*.29:0
  }
  for(const q of glints)q.visible=brake;
  rearLight.color.set(brake?'#ff4438':'#b4111f')
 }
 return {root,update}
}
