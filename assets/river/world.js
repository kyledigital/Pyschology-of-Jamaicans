import {T,PI,vec,group,low,batch,sin,clamp} from '../probox3d/kit.js';
import {buildRaft} from './crew.js';
import {rainforest} from './banks.js';
import {water} from './water.js';
import {stand,hoop} from './stops.js';
import {treatment} from './spa.js';
export function makeWorld(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(45,1,.027,133),at=vec();
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 renderer.shadowMap.autoUpdate=false;
 const daylight=new T.HemisphereLight(0xfff9f5,0xbee5fa,1.67);
 const light=new T.DirectionalLight(0xffe4b8,2.46);light.position.set(-4,8,3);
 light.castShadow=true;
 Object.assign(light.shadow.camera,{left:-4.25,right:4.25,top:4.25,bottom:-4.25,near:.3,far:20});
 light.shadow.camera.updateProjectionMatrix();light.shadow.mapSize.set(1024,1024);light.shadow.normalBias=.009;light.shadow.bias=-.00024;light.shadow.radius=2;
 const rim=new T.DirectionalLight(0xffebc1,1.24);rim.position.set(2,4,-7);
 scene.add(light,rim,daylight);
 scene.background=new T.Color('#68caff');scene.fog=new T.FogExp2(0xb5ebfc,.026);
 const {raft,captainHead,ladyHead,legs}=buildRaft(scene);
 const updateScene=rainforest(scene),mirror=water(scene,renderer),stall=stand(scene);
 stall.p.position.z=.82;
 const rings=Array.from({length:4},()=>hoop(scene)),hands=treatment(scene);
 const wake=group(scene);
 for(let i=0;i<2;i++)for(let j=0;j<14;j++){
  const z=1.47-j*.286;
  low(wake,(i?1:-1)*(1.07+j*.023),.018,z,.012+j*.002,.022,.093,'!#cdfff3')
 }
 batch(wake);
 let dirty=true,w=0,h=0,mode='',lastChalk='';
 const clip=(x,y,z)=>{const q=vec(x,y,z).project(cam);return {x:w*(q.x+1)/2,y:h*(1-q.y)/2}};
 let frame=0;
 function resize(){
  w=innerWidth;h=innerHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt(1300000/(w*h))));
  renderer.setSize(w,h,false);cam.aspect=w/h;dirty=true
 }
 resize();
 function render(s){
  if(w!==innerWidth||h!==innerHeight)resize();
  const {phase,t,dist=0,offset=0,jolt=0}=s,wide=w/h>=1.05;
  const ride=phase==='river',spa=phase==='spa',bar=phase==='shop',photo=phase==='photo',menu=phase==='menu'||phase==='finish';
  const changed=phase!==mode;mode=phase;
  let framing=0;
  const drift=menu?sin(t*.3)*.036:0;
  if(changed||dirty||frame++%4===0){renderer.shadowMap.needsUpdate=true;light.position.x=-4+(ride?offset:0);light.target.position.x=ride?offset:0;light.target.updateMatrixWorld()}
  if(changed&&!spa){lastChalk='';for(const leg of legs){leg.rub.fill(0);leg.tex.needsUpdate=true}}
  raft.position.set(ride?offset:0,spa?0:.018*sin(t*2.4),0);
  raft.rotation.set(ride?-.016+jolt*.087:0,ride?PI-s.velocity*.033:drift,spa?0:ride?s.velocity*.008+sin(t*23)*.055*jolt:.006*sin(t*1.92));
  captainHead.rotation.y=ride?sin(t*.94)*.28:-.17+sin(t*.82)*.112;
  ladyHead.rotation.y=bar?-.01:-.228+sin(t*1.26)*.101;ladyHead.rotation.z=.081+.042*sin(t*1.66);
  stall.p.visible=bar;
  wake.visible=ride;wake.position.x=offset;wake.position.z=sin(t*5.7)*.19;
  const near=ride?s.gates.filter(v=>!v.done&&v.d-dist<32):[];
  for(let i=0;i<rings.length;i++){
   const pair=near[i];
   const {p,token,rock}=rings[i];p.visible=rock.visible=!!pair;
   if(pair){
    p.position.set(pair.x,0,dist-pair.d);rock.position.set(pair.rock,0,dist-pair.d);
    token.rotation.y=.38*sin(t*3.4);token.position.y=.71+.12*sin(t*3)
   }
  }
  hands(s);updateScene(ride?dist:-6.5,t);
  if(spa){
   cam.position.set(.182,1.74,2.004);at.set(.182,.486,1.171);
   cam.fov=wide?50:Math.max(55,Math.min(89,2*Math.atan(.349/cam.aspect)*180/PI));
   const pattern=s.paste.flat().join('');
   if(lastChalk!==pattern){
    legs.forEach(({rub,tex},i)=>{
     for(let k=0;k<32;k++)rub[k*4]=s.paste[i][Math.floor(k/2)]*255;
     tex.needsUpdate=true
    });lastChalk=pattern
   }
  }else if(bar){
   cam.position.set(0,2.74,6.71);at.set(0,1.14,2.28);cam.fov=wide?51:2*Math.atan(.481/cam.aspect)*180/PI;
   stall.platters.forEach((p,i)=>p.position.y=.46+(s.picked===i?s.pop*.3:0))
  }else if(ride){
   const zoom=clamp((cam.aspect-.42)/.72);
   cam.position.set(offset*.74,6.8-zoom,7.86-zoom);at.set(offset*.72,0,-4.92);cam.fov=wide?57:Math.min(83,2*Math.atan(.389/cam.aspect)*180/PI+2)
  }else{
   cam.position.set(-2.07+drift,2.055,4.24);
   at.set(.044,1.14,.08);
   cam.fov=wide?35:Math.max(35,2*Math.atan(.291/cam.aspect)*180/PI);
   if(wide&&menu)framing=-.196;
   if(photo){
    cam.position.set(-1.877,2.302,4.037);at.y=1.23;
    const frame=Math.min(cam.aspect*.86,wide&&h<=620?.65:.72);
    cam.fov=2*Math.atan(.352/frame)*180/PI;
    framing=-s.sway*frame/cam.aspect
   }
  }
  cam.lookAt(at);cam.updateProjectionMatrix();cam.projectionMatrix.elements[8]=framing*2;cam.updateMatrixWorld();
  mirror(cam,at,t,dist,changed||dirty||ride||photo);renderer.render(scene,cam);dirty=false
 }
 function snapshot(frameSize){
  // Redraw the exact viewfinder at export resolution, independent of phone pixel density.
  const ratio=renderer.getPixelRatio(),view=cam.projectionMatrix.clone();
  const lens=cam.projectionMatrix.elements;
  try{
   lens[0]*=w/frameSize;lens[8]*=w/frameSize;lens[5]*=h/frameSize;
   renderer.setPixelRatio(1);renderer.setSize(960,960,false);
   renderer.render(scene,cam);
   const still=document.createElement('canvas');still.width=still.height=960;
   still.getContext('2d').drawImage(canvas,0,0);return still
  }finally{
   cam.projectionMatrix.copy(view);renderer.setSize(w,h,false);renderer.setPixelRatio(ratio);dirty=true
  }
 }
 return {render,snapshot,canvas,clip,ankle:(i,u)=>clip(legs[i].x,.735-.286*Math.min(u*1.29,1),.836+u*.72),plate:i=>clip((i-1)*1.111,.51,2.954)}
}
