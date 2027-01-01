import {breadfruitBend} from './bend.js';
import {mountCamera,exposure,dust} from './lens.js';
import {hillside} from './hillside.js';
import {T,group,box,plane,batch,label,ink,print,checkers,flag,PI,clamp,sin,cos,rod} from '../probox3d/kit.js';
import {stall} from '../probox3d/shops.js';
import {coast} from './coast.js';
import {paving,place,bank,point,ripple,finishBoards} from './surface.js';
import {blocks} from './districts.js';
import {finish,bends,grade,curve} from './course.js';
import {buildCart} from './cart.js';
const cream='#fff6d6',gold='#ffb923',dark='#132832',teal='#095949';
function signage(scene){
 const sign=group(scene),chev=[-1,1].map(s=>ink('turn'+s,128,150,(a,w,h)=>{
  a.fillStyle=gold;a.fillRect(0,0,w,h);
  a.fillStyle=dark;a.translate(w/2,h/2);a.scale(s,1);a.beginPath();
  for(const [x,y] of [[-51,-70],[-3,-70],[51,0],[-3,70],[-51,70],[4,0]])a.lineTo(x,y);a.fill();
 }));
 for(const [a,,k] of bends){
  const s=Math.sign(k);
  for(let j=0;j<4;j++){
   const p=place(sign,group(),a+6+j*9,-s*4.72,0,s*.27);
   box(p,0,1,0,.052,2,.052,dark);
   plane(p,0,1.67,.04,.75,.94,chev[+(s===1)]);
  }
 }
 for(const [d,str] of [[123,'ZINC ROOF'],[214,'HIGH VIEW'],[348,'THE CUT'],[469,'ORANGE GROVE']]){
  const g=place(sign,group(),d,-5,0,.42);
  box(g,0,1,0,.07,2,.07,'#635347');plane(g,0,2.14,0,2.25,.62,label(str,teal,cream,3.8));
 }
 for(const d of [finish,finish*.33,finish*.66]){
  const top=place(sign,group(),d,0),over=d===finish;top.rotation.order='YXZ';top.rotation.z=bank(d);
  for(const s of [-1,1]){
   box(top,s*4.71,2,0,.145,4.35,.15,dark);
   box(top,s*4.71,1.4,0,.34,2.4,.34,gold);
  }
  box(top,0,4.14,0,9.62,.2,.22,dark);
  plane(top,0,4,.14,9.6,1.23,ink('gate'+d,1024,144,(a,w,h)=>{
   a.fillStyle=dark;a.fillRect(0,0,w,h);
   checkers(a,0,0,w,32,64);print(a,over?'FINISH  /  CITRUS RIDGE':d<300?'SPLIT  01':'SPLIT  02',w/2,80,87,gold,w*.68);
   for(let i of [0,1])flag(a,i?w-148:32,57,117,59);
  }));
  plane(top,0,.026,0,8.8,.49,ink('finish',760,42,(a,w,h)=>checkers(a,0,0,w,h,36)),0,-PI/2-Math.atan(grade(d)));
 }
 batch(sign)
}
export function trackView(mount){
 const small=matchMedia('(max-width:840px), (pointer:coarse)').matches;
 const renderer=new T.WebGLRenderer({antialias:!small,powerPreference:'high-performance',alpha:false});
 renderer.setPixelRatio(Math.min(devicePixelRatio,small?1.44:1.38));mount.replaceChildren(renderer.domElement);
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(59,1,.092,1650),sun=coast(scene,renderer,small);
 const cart=buildCart(scene,undefined,{finishBoards,ripple,curve});
 const setRoadRange=paving(scene);signage(scene);const visible=blocks(scene,small),animate=hillside(scene,place),bend=breadfruitBend(scene,small);
 const start=group(scene);
 // Removable spectator fencing and the last marshal stand beyond the timing line.
 const finishArea=group(scene);
 for(let k=0;k<7;k++){
  const pad=place(finishArea,group(),finish+34,(k-3)*1.34);
  box(pad,0,.43,0,1.32,.86,.55,k%2?teal:gold);
  box(pad,0,.855,0,1.32,.086,.56,cream)
 }
 for(const side of [-1,1]){
  for(let j=0;j<4;j++){
   const sign=place(finishArea,group(),finish+2+j*4.6,side*4.92,0,-side*.43);
   box(sign,0,1.65,0,.058,3.52,.063,dark);
   plane(sign,0,2.73,.04,.66,1.39,ink('pitflag'+j%2,128,256,(a,w,h)=>{
    a.fillStyle=j%2?teal:gold;a.fillRect(0,0,w,h);checkers(a,0,0,w,48,8);
    a.translate(64,151);a.rotate(-PI/2);print(a,'RIDGE',0,0,51,j%2?cream:dark,177)
   }))
  }
 }
 batch(finishArea);
 // Leave the finish chute open, with the market on both shoulders.
 for(const s of [-1,1]){
  const market=place(finishArea,group(),finish+9,s*7,-.04);
  market.rotation.order='YXZ';market.rotation.x=-Math.atan(grade(finish+9));
  box(market,0,-.61,0,4.96,1.3,16,'#95765a');
  for(let j=0;j<3;j++){
   const shop=stall((s+j+1)%2);shop.rotation.y=-s*1.41;
   shop.position.set(0,.07,j*4-4);shop.scale.setScalar(1.25);market.add(shop)
  }
  batch(market)
 }
 const spot=group(start,0,0,-9);
 for(let k=0;k<18;k++){
  const y=4.2-.5*sin(k*PI/17),x=k*.53-4.5;
  plane(spot,x,y,0,.49,.39,[gold,teal,cream][k%3]).rotation.z=-.16*cos(k*PI/17);
  if(k)rod(spot,[x-.53,4.39-.5*sin((k-1)*PI/17),0],[x,y+.19,0],.021,dark)
 }
 for(let i of [-1,1])box(spot,i*4.7,2,0,.082,4.63,.082,'#49392b');
 batch(spot);
 const lens=mountCamera(cam),expose=exposure(renderer,small),trail=dust(scene,small);
 let w=0,h=0,prev=0,frames=0,average=16,tier=0;
 function resize(){
  w=mount.clientWidth;h=mount.clientHeight;
  cam.aspect=w/Math.max(1,h);renderer.setSize(w,h,false)
 }
 resize();
 function draw(r,status,quiet,t,cockpit=false){
  const dt=Math.max(0,Math.min(.16,(t-prev)*.001));
  if(w!==mount.clientWidth||h!==mount.clientHeight)resize();
  if(status==='race'&&dt>0){
   average+=.078*(dt*1000-average);
   if(++frames>=48&&tier<2&&average>(tier?35:29)){
    frames=0;tier++;
    renderer.setPixelRatio(Math.min(renderer.getPixelRatio(),tier===1?(small?1.03:.88):Math.max(.55,Math.min(.86,800/w))));
    const sh=sun.sun.shadow;sh.mapSize.setScalar(tier===2?512:small?768:1024);
    sh.map?.dispose();sh.map=null;sh.needsUpdate=true
   }
  }
  prev=t;
  const p=point(r.d,r.x),g=Math.atan(grade(r.d)),inside=status!=='ready'&&status!=='end';
  setRoadRange(r.d);start.visible=r.d<20;finishArea.visible=r.d>460;visible(r.d,tier);animate(r.d,t*.001,quiet);bend(r.d,t*.001,quiet,tier);
  const cartRoot=cart.base;
  const v=r.v/23,load=clamp((curve(r.d)*r.v*r.v)*.137,-1,1),drift=clamp(Math.atan2(r.slide,r.v),-.25,.25);
  cartRoot.position.set(p.x,p.y+.003+(quiet?0:ripple(r.d)),p.z);
  cartRoot.rotation.set(-g,-p.yaw-r.steer*.07-drift*.56,bank(r.d),'YXZ');
  cart.pose(r,quiet,true,inside&&cockpit,load);
  lens(cartRoot,p,r,dt,t,inside,cockpit,load,drift,quiet,small);
  trail(r,inside&&!quiet&&!cockpit,dt,load);
  cam.updateProjectionMatrix();
  sun.frame(cam,r.d,t*.001,quiet);
  renderer.render(scene,cam);
  if(!tier&&inside&&!quiet)expose(clamp((v-.46)/.54));
 }
 return draw;
}
