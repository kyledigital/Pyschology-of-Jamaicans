import {T,V,PI,TAU,clamp,cos,sin,materials,load,mesh,mat,group,drawTex} from './grove.js';
import {actorData} from './walker.js';
import {district} from './district.js';
import {neighbour} from './neighbours.js';
const stopRange=1.8;
export async function build({view,marker,stick,key,set,status,fail}){
 const mobile=matchMedia('(pointer: coarse), (max-width: 760px)').matches;
 const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');
 const context=canvas.getContext('webgl2',{alpha:false,antialias:true});
 if(!context)throw Error('No WebGL2');
 const renderer=new T.WebGLRenderer({canvas,context});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();paused=true;canvas.hidden=true;fail()});
 const names='bark boards timber gravel leaves iris skin1 brow fabric1'.split(' ');
 const [data,...maps]=await Promise.all([actorData(),...names.map(load)]);
 const tex=Object.fromEntries(names.map((k,i)=>[k,maps[i]]));
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(53,1,.045,156);
 const kit=materials(tex),world=district(scene,kit,tex,set),late=set==='estate'||set==='print';
 const sun=new T.DirectionalLight(late?0xffc486:0xffedce,late?2.42:2.25);
 sun.position.set(11,late?10:15,-8);sun.castShadow=true;scene.add(sun,sun.target);
 scene.add(new T.HemisphereLight(0xfff8ee,0xf4b294,1.54));
 const fill=new T.DirectionalLight(0xb3e7ff,.57);fill.position.set(-6,4,8);scene.add(fill);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 // On slow GPUs bake the architectural shadows once. Feet keep moving contact shadows.
 const size=mobile?1024:1536;sun.shadow.mapSize.set(size,size);
 Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20,near:.1,far:54});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0003;sun.shadow.normalBias=.023;
 const cast=(i,x,z,angle)=>{
   const a=neighbour(scene,kit,tex,data,i,set);a.base.position.set(x,0,z);a.base.rotation.y=angle;
   const contact=mesh(a.base,new T.PlaneGeometry(1.34,.84),world.shade,0,.015,.045);contact.rotation.x=-PI/2;contact.castShadow=false;
   return a
 };
 const player=cast(0,set==='wharf'?-1.68:0,9.5,PI),pos=player.base.position,march=key==='bogle';
 const track=document.querySelectorAll('#crew i'),paceText=document.getElementById('paceText');
 let united=false;
 const crowd=march?[cast(1,-1.42,8.55,PI),cast(2,1.44,8.64,PI)]:[cast(1,-3.48,4.66,1.6),cast(2,3.47,-3.1,-1.57),cast(3,-1.53,-12.82,.27)];
 const beacon=group(scene);
 for(const r of [.84,.99]){
   const disk=mesh(beacon,new T.RingGeometry(r-.053,r,48),new T.MeshBasicMaterial({color:0xffdf53,side:T.DoubleSide}),0,.052,0);
   disk.rotation.x=-PI/2;disk.castShadow=false;
 }
 const shade=drawTex(128,128,c=>{const g=c.createRadialGradient(64,64,2,64,64,64);g.addColorStop(0,'#ffcc52b0');g.addColorStop(1,'#ffda5f00');c.fillStyle=g;c.fillRect(0,0,128,128)});
 const disk=mesh(beacon,new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}),0,.048,0);disk.rotation.x=-PI/2;disk.castShadow=false;
 const map={};let w=0,H=0,paused=true,viewOne=false,quiet=false,leg=-1,time=0,last=0,yaw=0,tilt=.18;
 let walk=false,handle=0,joyId=null,lookId=null,lastX=0,lastY=0,stickX=0,stickZ=0,range=100,waiting=false,goal;
 let dirty=true,idle=0,slow=0,lowPower=false;
 function lighter(){
   lowPower=true;
   for(const a of [player,...crowd])a.base.traverse(m=>m.castShadow=false);
   renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
   resize()
 }
 const resize=()=>{
   dirty=true;
   w=view.clientWidth;H=view.clientHeight;
   const scale=Math.min(mobile?1.6:1.4,devicePixelRatio,Math.sqrt((lowPower?350000:mobile?880000:1800000)/(w*H)));
   renderer.setSize(Math.round(w*scale),Math.round(H*scale),false);camera.aspect=w/H;
   camera.fov=viewOne?69:w<H?64:H<450?61:51;camera.updateProjectionMatrix()
 };
 view.prepend(canvas);resize();new ResizeObserver(resize).observe(view);
 const moveCodes=['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
 window.addEventListener('keydown',e=>{if(!paused&&moveCodes.includes(e.code)&&!e.altKey&&!e.ctrlKey){e.preventDefault();map[e.code]=1;walk=false}});
 window.addEventListener('keyup',e=>delete map[e.code]);
 function resetStick(){
   stickX=stickZ=0;joyId=null;stick.firstElementChild.style.transform='translate(0,0)'
 }
 function clear(){resetStick();lookId=null;walk=false;for(const k of moveCodes)delete map[k]}
 window.addEventListener('blur',clear);
 function steer(e){
   if(joyId!==e.pointerId)return;
   const b=stick.getBoundingClientRect(),x=e.clientX-b.x-b.width/2,z=e.clientY-b.y-b.height/2;
   const r=b.width*.35,L=Math.max(r,Math.hypot(x,z));stickX=x/L;stickZ=z/L;
   stick.firstElementChild.style.transform='translate('+stickX*r+'px,'+stickZ*r+'px)'
 }
 stick.onpointerdown=e=>{if(paused)return;walk=false;joyId=e.pointerId;stick.setPointerCapture(joyId);steer(e)};
 stick.onpointermove=steer;stick.onlostpointercapture=stick.onpointerup=stick.onpointercancel=e=>{if(e.pointerId===joyId)resetStick()};
 canvas.onpointerdown=e=>{if(paused)return;lastX=e.clientX;lastY=e.clientY;lookId=e.pointerId;canvas.setPointerCapture(lookId)};
 canvas.onpointermove=e=>{
   if(lookId!==e.pointerId||paused)return;
   dirty=true;
   yaw-=(e.clientX-lastX)*.005;tilt=clamp(tilt+(e.clientY-lastY)*.003,-.15,.55);lastX=e.clientX;lastY=e.clientY
 };
 canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{if(lookId===e.pointerId)lookId=null};
 const blocked=(x,z)=>world.blocks.some(([X,Z,W,D])=>Math.abs(X-x)<W&&Math.abs(Z-z)<D)||(!march&&crowd.some(a=>Math.hypot(x-a.base.position.x,z-a.base.position.z)<.58));
 const approach=(a,b,t)=>a+Math.atan2(sin(b-a),cos(b-a))*Math.min(1,t);
 const move=(actor,x,z,dist,dt,limit)=>{
   const p=actor.base.position,len=Math.hypot(x,z);let step=0;
   if(len>.0001){
     const a=p.x,b=p.z,nx=clamp(a+x/len*dist,-4.39,4.39),nz=clamp(b+z/len*dist,-14,11.35);
     if(!limit||!blocked(nx,b))p.x=nx;
     if(!limit||!blocked(p.x,nz))p.z=nz;
     step=Math.hypot(a-p.x,b-p.z);
     actor.base.rotation.y=approach(actor.base.rotation.y,Math.atan2(x,z),dt*12)
   }
   actor.step(dt,step,time,quiet);return step
 };
 const temp=V(0,0,0),vec=V(0,0,0);
 function frame(now){
   if(paused)return;
   const still=!walk&&joyId===null&&lookId===null&&!Object.keys(map).length;
   if(still&&!dirty&&!waiting&&idle>1.3&&(quiet||lowPower||now-last<80)){handle=requestAnimationFrame(frame);return}
   const dt=clamp((now-last)/1000,.001,.23);
   if(!lowPower&&now-last>72&&++slow>3)lighter();
   if(!still)idle=0;else idle+=dt;
   dirty=false;time+=dt;last=now;
   let x=stickX+(map.KeyD||0)-(map.KeyA||0),z=stickZ+(map.KeyS||map.ArrowDown||0)-(map.KeyW||map.ArrowUp||0);
   yaw+=((map.ArrowRight||0)-(map.ArrowLeft||0))*dt*1.85;
   const inStep=march&&(leg===2||leg===1&&united);
   let dx=x*cos(yaw)-z*sin(yaw),dz=z*cos(yaw)+x*sin(yaw),speed=(inStep?1.86:3.58)*Math.min(1,Math.hypot(x,z));
   if(walk){
     // Take the inside of the street when the player starts behind a stall.
     dx=goal[0]-pos.x;dz=goal[1]-pos.z;
     if(Math.abs(pos.x)>2.75&&Math.abs(dz)>2){dx=-pos.x;dz=0}
     speed=inStep?1.86:3.34;
     if(lookId===null)yaw=approach(yaw,Math.atan2(dx,-dz),dt*3.45)
   }
   const moved=move(player,dx,dz,speed*dt,dt,true);
   range=Math.hypot(goal[0]-pos.x,goal[1]-pos.z);
   if(range<1.15||walk&&moved<.0001)walk=false;
   waiting=false;let behind=false;
   for(const [i,person] of crowd.entries()){
     if(!march){person.step(dt,0,time,quiet);continue}
     const side=i?1:-1,a=person.base.position;
     const tx=clamp(pos.x+side*1.12,-3.3,3.3),tz=clamp(pos.z+(leg===0?-.55:.72+i*.23),-12.68,10.9);
     const X=tx-a.x,Z=tz-a.z,r=Math.hypot(X,Z);
     if(r>.105)move(person,X,Z,Math.min(r,(i?2.14:2.52)*dt),dt,false);
     else {person.step(dt,0,time,quiet);person.base.rotation.y=approach(person.base.rotation.y,PI,dt*5)}
     if(range<stopRange&&r>.55)waiting=true
     if(leg===1){
       track[i*2].classList.toggle('behind',r>.82);
       if(r>.82)behind=true;
     }
   }
   if(march&&leg===1){
     const line=united?(behind?'Catching up…':'In step · Speed up'):(behind?'Slow down for them':'Walk together');
     if(paceText.textContent!==line)paceText.textContent=line;
   }
   status(range,waiting,walk);
   const length=viewOne?0:w<H?3.92:4.08;
   const y=viewOne?1.61:1.21+length*sin(tilt+.148);
   camera.position.set(pos.x-length*sin(yaw)*cos(tilt),y,pos.z+length*cos(yaw)*cos(tilt));
   // Pull the chase camera in before a building or the back wall.
   const outside=Math.max(Math.abs(camera.position.x)-5,-14.6-camera.position.z);
   if(outside>0)camera.position.lerp(temp.set(pos.x,2.2,pos.z),Math.min(.98,outside/length+.12));
   if(viewOne){camera.rotation.order='YXZ';camera.rotation.set(-tilt,-yaw,0)}
   else camera.lookAt(temp.set(pos.x,1.26,pos.z));
   camera.updateMatrixWorld();
   vec.set(goal[0],1.64,goal[1]);temp.copy(vec).applyMatrix4(camera.matrixWorldInverse);vec.project(camera);
   if(temp.z>0)vec.x=temp.x<0?-2:2;
   const bound=w<600?Math.min(.42*H,188):Math.min(.39*H,260);
   marker.style.left=clamp((vec.x+1)*w*.5,32,w-32)+'px';
   marker.style.top=clamp((1-vec.y)*H*.5,H<420?85:bound,H-102)+'px';
   beacon.visible=range>=stopRange;
   if(!quiet&&world.waves)world.waves.material.map.offset.y=time*.02;
   renderer.render(scene,camera);
   handle=requestAnimationFrame(frame)
 }
 function pause(){paused=true;cancelAnimationFrame(handle);clear()}
 return {
   pause,ready:()=>range<stopRange&&!waiting,
   go(i,reduced){
     pause();quiet=reduced;
     if(i!==leg){
       if(i>leg+1){pos.set(0,0,world.stops[i-1][1]+1.32);for(const a of crowd)if(march)a.base.position.copy(pos)}
       leg=i;goal=world.stops[i];
       yaw=clamp(Math.atan2(goal[0]-pos.x,pos.z-goal[1]),-.24,.24);
       if(!i)yaw=set==='wharf'?.19:w<H?-.115:0;
       tilt=viewOne?.09:.18;beacon.position.set(goal[0],0,goal[1])
     }
     dirty=true;idle=0;paused=false;last=performance.now();frame(last)
   },
   walk(){walk=!walk;status(range,waiting,walk)},
   setPace(on){united=on;dirty=true},
   camera(){viewOne=!viewOne;player.base.visible=!viewOne;tilt=viewOne?.09:.18;resize();return viewOne}
 }
}
