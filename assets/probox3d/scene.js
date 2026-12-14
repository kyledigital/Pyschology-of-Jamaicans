import {T,PI,TAU,sin,cos,max,min,abs,clamp,mix,ease,ramp,group,vec,box,ell,mesh,plane,soft,print,label,ink,glow} from './kit.js';
import {lighting} from './horizon.js';
import {track,laneWidth} from './road.js';
import {villages} from './shops.js';
import {traffic} from './traffic.js';
import {probox} from './motors.js';
import {rider} from './people.js';
import {displayBay} from './showroom.js';

const yawForward=vec(0,1,0),temp=vec(),focus=vec(),eye=vec(),dest=vec(),up=vec(0,1,0);
const identity=(r,stop,i)=>(r.events.indexOf(stop)*2+i)%6;
function crossing(progress,n,i){
 const spacing=n>1?.46/(n-1):0;
 return clamp((progress-i*spacing)/(n>1?.421:.88))
}
function players(scene,place){
 const cast=Array.from({length:6},(_,i)=>rider(i));
 for(const person of cast)scene.add(person.root);
 function animate(run,time,quiet,menu){
  for(const person of cast)person.root.visible=false;
  const t=quiet?.42:time;
  if(menu){
   for(const [j,x,z,yaw] of [[0,-.523,-2.834,-2.65],[1,-1.088,-3.307,-2.61]]){
    const person=cast[j];person.root.visible=true;
    place(person.root,z,x,.011);person.root.rotateY(yaw);
    person.pose(t+j,{look:.08+.27*sin(t*.75),wave:j===0?.09+.11*cos(t*1.24):.03})
   }
   return
  }
  const last=run.events[run.next-1];
  const boarding=last?.type==='pick'&&run.hold>0;
  const missed=last?.type==='pick'&&!boarding&&run.z-last.z<6&&run.seats===0;
  const next=boarding||missed?last:run.events.slice(run.next).find(a=>a.type==='pick');
  if(!next||next.z-run.z>85)return;
  const gap=next.z-run.z,loading=boarding?1-run.hold/.44:0;
  for(let i=0;i<next.n;i++){
   const index=identity(run,next,i);
   const person=cast[index],o=person.root;
   const getIn=boarding&&i<run.boarding;
   const frac=getIn?crossing(loading,run.boarding,i):0;
   if(frac>.965)continue;
   const stride=ramp(frac,0,.937),duck=ramp(frac,.28,.565);
   const lateral=-5.849-i*.147,offset=-1.182-i*.666;
   const l=mix(lateral,run.x*laneWidth-.652,stride),s=next.z+mix(offset,-.754,stride);
   const foot=mix(.153,.019,ramp(stride,0,.325))+.173*ramp(stride,.704,.988);
   o.visible=true;
   place(o,s,l,foot);
   o.rotateY(.576+ramp(14-gap,0,14)*.51+stride*.573);
   const wave=!quiet&&!boarding&&i===0?.92*ramp(76-gap,0,24)*ramp(gap,1,8):0;
   person.pose(t+i,{walk:sin(PI*frac)*(1-.38*duck),distance:stride*(1.83+i*.29),wave,crouch:duck,look:boarding?.117:-.124});
  }
 }
 return animate
}
function snapshotCamera(cam,x,y){
 // Off-axis projection keeps the bodywork in proportion in the poster view.
 cam.updateProjectionMatrix();
 cam.projectionMatrix.elements[8]=x;cam.projectionMatrix.elements[9]=y;
 cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
}
export function world(canvas){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,depth:true,powerPreference:'high-performance',stencil:false});
 if(!gl)throw Error('WebGL 2 unavailable');
 const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:false});
 renderer.setClearColor(0x5fbbd4);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(51,1,.095,672);
 const sky=lighting(scene,renderer,matchMedia('(max-width: 800px)').matches);
 const road=track(scene),town=villages(scene,road),flow=traffic(scene,road.place);
 const car=probox();scene.add(car.root);
 const cast=players(scene,road.place);
 const pose=group(),rear=new T.PerspectiveCamera(22,3.6,.24,675);
 const glass=document.createElement('span');
 glass.id='taxiMirror';glass.setAttribute('aria-hidden','true');glass.hidden=true;
 document.getElementById('raceInfo')?.append(glass);
 let width=0,height=0,ar=1,scale=1,lastRun,angle=0,view='chase',mirrorRect;
 let appearance,quality='auto',smooth=0,slow=0,lastDraw=0,fast=0,riders=[],factor=1;
 function resize(force=false){
  const bounds=canvas.getBoundingClientRect();if(!bounds.width||!bounds.height)return;
  if(!force&&width===bounds.width&&height===bounds.height)return;
  width=bounds.width;height=bounds.height;ar=width/height;camera.aspect=ar;
  const cap=quality==='high'?2810000:quality==='eco'?649000:1620000;
  mirrorRect=null;
  scale=min(devicePixelRatio||1,ar<.91?2:1.35,sqrtCap(cap))*(quality==='auto'?factor:1);
  function sqrtCap(n){return Math.sqrt(n/(width*height))}
  renderer.setSize(Math.max(1,Math.round(width*scale)),Math.max(1,Math.round(height*scale)),false);
 }
 // Keep the HUD at native resolution. Only the world can step down, and
 // only after a sustained run of slow frames, never from loading or a pause.
 function budget(now,driving){
  const ms=now-lastDraw;lastDraw=driving?now:0;
  if(!driving||ms<6||ms>210||quality!=='auto')return;
  smooth=smooth?.88*smooth+.12*ms:ms;
  slow=smooth>31?slow+1:0;fast=smooth<19.2?fast+1:0;
  const next=slow>28?max(.645,factor*.81):fast>270?min(1,factor*1.12):factor;
  if(next!==factor){factor=next;slow=fast=smooth=0;resize(true)}
 }
 function rearView(){
  if(!mirrorRect){
   const box=glass.getBoundingClientRect();
   if(!box.width||!box.height)return;
   mirrorRect=[box.x,height-box.bottom,box.width,box.height].map(n=>Math.round(n*scale));
   rear.aspect=box.width/box.height;rear.updateProjectionMatrix()
  }
  rear.position.set(0,1.45,2.26).applyQuaternion(car.root.quaternion).add(car.root.position);
  rear.lookAt(temp.set(0,.99,15.2).applyQuaternion(car.root.quaternion).add(car.root.position));
  renderer.setScissorTest(true);renderer.setViewport(...mirrorRect);renderer.setScissor(...mirrorRect);
  renderer.shadowMap.autoUpdate=false;
  car.root.visible=false;
  renderer.render(scene,rear);
  car.root.visible=true;renderer.shadowMap.autoUpdate=true;
  renderer.setScissorTest(false);renderer.setViewport(0,0,canvas.width,canvas.height)
 }
 function menuCam(t,quiet){
  const vertical=ar<.97,wide=ar>2.018;
  const shift=vertical?0:wide?.302:.331;
  const Y=vertical?.025:wide?.085:.122;
  const j=quiet?0:sin(.323*t)*.045;
  const a=-2.536+j+angle;
  const d=vertical?6.31:5.652;
  const size=vertical?.864:min(.555,1.052/ar);
  const f=2*Math.atan((4.472/size)/(ar*2*d))*180/PI;
  const h=vertical?1.41:1.119;
  eye.set(d*sin(a),h+(quiet?0:.057*sin(.31*t)),d*cos(a));
  focus.set(0,.813,-.103);
  return {f,offsetX:-shift,offsetY:Y}
 }
 function chase(r,t,quiet){
  const mobile=ar<.97,high=view==='high';
  const s=r.z,e=r.event,previous=r.events[r.next-1];
  const loading=r.hold>0&&previous?.type==='pick',inBay=loading&&r.boarding>0;
  const speed=clamp(r.speed/27);
  const incoming=e?.type==='pick'&&r.lane===-1&&r.seats<4&&abs(r.x+1)<.17&&r.speed<14?ramp(11-e.z+s,0,11):0;
  const startVisit=mobile?.475:.29;
  const visit=quiet?0:inBay?(startVisit+(1-startVisit)*ramp(.44-r.hold,0,.11))*ramp(r.hold,0,.119):startVisit*incoming;
  const lift=quiet?0:r.impact*.19*sin(40*r.impact);
  const boost=!quiet&&r.boosting?ramp(r.speed,16,30):0;
  const d=(high?10.1:mobile?8.535:7.77)+speed*.362;
  const eyeY=high?6.483:mobile?3.951:3.071,targetY=mobile?.248:.743;
  const ahead=high?9:mobile?6:7.84;
  const center=(quiet?r.x:r.follow)*laneWidth;
  temp.set(center,eyeY+lift,d);
  dest.set(r.x*laneWidth*.878,targetY,-ahead);
  let fov=(mobile?(high?69:62):high?53:ar>2.16?52:49)+speed*(quiet?0:3)+boost*3;
  if(view==='bonnet'){
   const yaw=clamp(Math.atan2(r.vx*laneWidth,max(14,r.speed)),-.271,.271);
   temp.set(r.x*laneWidth+.21+.775*yaw,1.303+lift,-.807);
   dest.set(r.x*laneWidth+.21+yaw*10,.428,-15);
   fov=mobile?79:65+boost*3
  }
  if(visit>0&&view!=='bonnet'){
   temp.lerp(vec(-6.769,mobile?2.5:1.739,mobile?4.897:4.433),visit);
   dest.lerp(vec(-4.278,.874,.285),visit);
   fov=mix(fov,mobile?62:48,visit)
  }
  let offX=0,offY=mobile?.024:.003;
  const enter=quiet?1:ramp(r.elapsed,.016,1.195);
  if(enter<1){
   const {f,offsetX,offsetY}=menuCam(t,quiet);
   const d0=Math.hypot(eye.x,eye.z);
   const angle0=Math.atan2(eye.x,eye.z),angle1=Math.atan2(temp.x,temp.z);
   const path=angle0+Math.atan2(sin(angle1-angle0),cos(angle1-angle0))*enter;
   const dist=mix(d0,Math.hypot(temp.x,temp.z),enter);
   temp.set(dist*sin(path),mix(eye.y,temp.y,enter)+.726*sin(enter*PI),dist*cos(path));
   dest.lerp(focus,1-enter);
   fov=mix(f,fov,enter);offX=mix(offsetX,offX,enter);offY=mix(offsetY,offY,enter)
  }
  eye.copy(temp);focus.copy(dest);
  return {f:fov,offsetX:offX,offsetY:offY}
 }
 function render(r,mode,t,quiet){
  if(!r)return;
  if(!width)resize(true);
  const home=mode==='ready',now=performance.now();
  budget(now,mode==='race'&&r.elapsed>1.35);
  const mirror=!!r.pursuit&&!home&&mode==='race'&&glass.isConnected;
  if(glass.hidden===mirror){mirrorRect=null;glass.hidden=!mirror}
  if(lastRun!==r){
   road.build(r);sky.change(r.route,r.rush);lastRun=r;riders=[2,5,4];
  }
  if(r.taxi!==appearance){car.design(r.taxi);appearance=r.taxi}
  road.display(r.z,home);
  town.render(r,home,mirror);
  road.place(pose,r.z,0,.014);
  const config=home?menuCam(t,quiet):chase(r,t,quiet);
  eye.applyQuaternion(pose.quaternion).add(pose.position);
  focus.applyQuaternion(pose.quaternion).add(pose.position);
  camera.position.copy(eye);camera.fov=config.f;camera.lookAt(focus);
  snapshotCamera(camera,config.offsetX,config.offsetY);
  const x=home?0:r.x*laneWidth;
  road.place(car.root,r.z,x,.02);
  const angleAt=Math.atan2(r.vx*laneWidth,max(14,r.speed));
  car.root.rotateY(home?0:-clamp(angleAt,-.271,.271));
  const impact=quiet?0:r.impact/.42;
  const stopped=r.hold>0&&r.boarding>0,progress=stopped?1-r.hold/.44:0;
  const pickup=r.events[r.next-1];
  if(!r.seats)riders=[];
  if(pickup?.type==='pick'&&riders.length<r.seats){
   const count=r.seats-riders.length;
   for(let j=0;j<count;j++)riders.push(identity(r,pickup,j))
  }
  let waiting=0;
  if(stopped)for(let i=0;i<r.boarding;i++)if(crossing(progress,r.boarding,i)<=.965)waiting++;
  const lean=quiet?0:r.roll+.083*impact*sin(r.impact*23);
  const rise=quiet?0:sin(r.z*.64)*.004+sin(t*5.21)*.0016+impact*.073*sin(r.impact*29);
  car.pose({
   pitch:quiet?0:r.pitch-.042*impact*sin(r.impact*21),lean,lift:rise,
   spin:r.z,steer:home?.18:clamp(-angleAt*.763-r.road(r.z).curve*2.4,-.32,.32),
   kick:-.096*impact*sin(PI*impact),open:stopped?ramp(progress,0,.24)*ramp(progress,1,.83):0,
   count:r.seats-waiting,riders,
   brake:r.braking||r.hold>0||r.brake,dusk:r.rush
  });
  flow.render(r,home,quiet,t,mirror);cast(r,t,quiet,home);
  sky.position(camera,car.root,t,home||stopped,quiet);
  renderer.render(scene,camera);
  if(mirror)rearView()
 }
 return {render,resize,setCamera(v){view=v},showroom:displayBay(renderer),rotate(v){angle=clamp(v,-.63,.789)},quality(v){quality=v;resize(true)},stats(){return {...renderer.info.render,...renderer.info.memory,width,height,scale,ar}},reset(){}}
}
