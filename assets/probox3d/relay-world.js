import {T,TAU,PI,group,vec,clamp,mix,sin,cos,ramp,abs,min,max} from './kit.js';
import {lighting} from './horizon.js';
import {stadium} from './stadium.js';
import {sprinter,baton} from './sprinters.js';
const exchange=60;
function team(scene,i,lane){
 const cast=Array.from({length:i?2:4},(_,j)=>sprinter(i,j));
 const stick=baton(scene,i);cast.forEach(a=>scene.add(a.root));
 const a=vec(),b=vec();
 function pose(actor,x,pace,hand,give,take,ready,t,calm){
  const athlete=cast[actor%cast.length];
  athlete.root.visible=true;athlete.root.position.set(x,0,lane+.192*hand);
  const point=athlete.pose(x,pace,hand,give,take,ready,t,calm);
  return point.applyQuaternion(athlete.root.quaternion).add(athlete.root.position)
 }
 return (s,t,motion)=>{
  const x=i?s.rivals[i-1]:s.pos;
  cast.forEach(o=>o.root.visible=false);
  stick.visible=abs(x-s.pos)<27;
  if(!stick.visible)return;
  const leg=Math.min(3,Math.floor(x/exchange)),hand=leg%2?-1:1;
  const rem=exchange*(leg+1)-x;
  const out=x-exchange*leg;
  const speed=i?8.1:s.pace,late=!i&&s.passes.at(-1)===0;
  const changing=rem<14&&leg<3,departed=leg>0&&out<12;
  const start=motion?ramp(x,0,1.9):+!!s.started;
  const give=changing?ramp(rem,5.7,1.721):0;
  const grab=departed?1-ramp(out,.318,2.14):0;
  const fade=leg>0?1-ramp(out,.18,2.77):0;
  // The two runners meet on opposite sides of their lane. During transfer
  // the ends of the baton remain in the two outstretched hands.
  const shift=(fade-give)*.614-(1-start)*(.43+i*.06);
  a.copy(pose(leg,x+shift,speed,hand,give,grab,1-start,t,!motion));
  let pass=0;
  if(changing){
   // A stationary teammate accelerates over five metres. The integral of
   // their speed makes position continuous, including at the exchange line.
   const d=clamp(rem-2,0,10),ready=ramp(d,3.4,10);
   const position=x+.614+d*d/20+max(0,rem-12);
   b.copy(pose(leg+1,position,speed*(1-d/10),-hand,0,give,ready,t,!motion));
   pass=ramp(rem,1.98,0)
  }else if(departed){
   b.copy(pose(leg-1,x-.614-out*min(.94,.129*out),speed,-hand,grab,0,0,t,!motion));
   pass=1-ramp(out,0,1.289)
  }
  stick.position.copy(a);
  if(pass>0)stick.position.lerp(b,.5*pass);
  stick.rotation.set(0,0,mix(-1.164+.23*sin(x*TAU/4.032),-PI/2,max(give,grab)));
  if(late&&departed&&out<2)stick.rotation.z+=.22*sin(PI*out/2)
 }
}
export function create(canvas){
 const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:'high-performance'});
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(39,1,.05,672);
 const sky=lighting(scene,renderer,true);sky.change({id:'meet',no:27},true);
 sky.skyFill.color.set('#e5eeff');sky.skyFill.intensity=1.84;
 const key=new T.DirectionalLight(0xfff3db,1.431);key.position.set(3,3,4);scene.add(key);
 const dock=stadium(scene),players=[team(scene,0,1.35),team(scene,1,0),team(scene,2,-1.35)];
 const focus=group(),target=vec();
 let width=0,height=0,last=0;
 return (s,motion)=>{
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  if(width!==w||height!==h){
   width=w;height=h;
   const d=min(devicePixelRatio||1,2,Math.sqrt(1032000/(w*h)));
   renderer.setSize(Math.round(w*d),Math.round(h*d),false);
   cam.aspect=w/h
  }
  const now=performance.now();
  if(!s.started&&motion&&last&&now-last<31)return;
  last=now;
  const t=s.started?s.time:motion?now*.001:0;
  const x=s.pos,r=cam.aspect;
  const dynamism=motion&&s.started?ramp(x,0,4.32):0;
  const exchange=s.leg===4?0:ramp(s.rem,16,7);
  const pass=motion?max(exchange,ramp(s.tail,.44,1)):0;
  const mobile=r<1.39,slender=max(0,.92-r);
  const ahead=mix(mobile?3.65:3.574,mobile?3.136:2.719,dynamism);
  const swing=motion?.171*sin(t*.971):0;
  const zoom=mix(mobile?5.108:4.643,mobile?5.226:4.356,dynamism)+.924*pass+3.2*slender;
  const y=mix(1.934,1.392,dynamism)+pass*.34;
  cam.position.set(x+ahead+swing,y,zoom);
  target.set(x+mix(mobile?-.69:.04,mobile?-.157:.962,dynamism)-.25*pass,.872,0);
  cam.fov=mobile?40.6:r>3?39.5:36.78;
  cam.lookAt(target);cam.updateProjectionMatrix();
  cam.projectionMatrix.elements[9]=mobile?.13:.067;
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  dock(x);for(const fn of players)fn(s,t,motion);
  focus.position.set(x,0,.3);sky.position(cam,focus,t,true,!motion);
  renderer.render(scene,cam)
 }
}
