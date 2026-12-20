import {T,group,batch,soft,vec} from '../probox3d/kit.js';
import {palm as tree,plant,spreading} from '../probox3d/greenery.js';
import {house,stall} from '../probox3d/shops.js';
import {lighting} from '../probox3d/horizon.js';
import {athlete} from './athlete.js';
export const mountIslandCourt=(mount)=>{
const compact=mount.clientWidth<720;
const renderer=new T.WebGLRenderer({antialias:!compact,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,compact?1.45:1.4));renderer.shadowMap.enabled=true;mount.replaceChildren(renderer.domElement);
const sc=new T.Scene();sc.background=new T.Color('#a9cfbf');sc.fog=new T.FogExp2('#b8cdb2',.006);
const cam=new T.PerspectiveCamera(37,1,.1,500), ray=new T.Raycaster(), groundPlane=new T.Plane(new T.Vector3(0,1,0),0), point=new T.Vector3();let view="player";
const tex=(paint,w=512,h=w)=>{const q=document.createElement('canvas');q.width=w;q.height=h;paint(q.getContext('2d'),w,h);const t=new T.CanvasTexture(q);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t};
let seed=216241;const rand=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
const concrete=tex((a,w,h)=>{a.fillStyle='#aaa89d';a.fillRect(0,0,w,h);for(let i=0;i<16000;i++){const v=Math.floor(110+rand()*75);a.fillStyle='rgba('+v+','+v+','+v+',.32)';a.fillRect(rand()*w,rand()*h,rand()*3+1,rand()*2+1)}for(let i=0;i<120;i++){a.fillStyle=rand()>.5?'#c8c4b31a':'#64584114';a.beginPath();a.ellipse(rand()*w,rand()*h,20+rand()*130,4+rand()*22,rand()*6,0,7);a.fill()}});
const mat=(c,extra={})=>new T.MeshLambertMaterial({color:c,...extra});
const unit=new T.BoxGeometry(1,1,1);
function mesh(g,m,x,y,z,root=sc,shadow=true){const q=new T.Mesh(g,m);q.position.set(x,y,z);if(shadow){q.castShadow=true;q.receiveShadow=true}root.add(q);return q}
function box(x,y,z,w,h,d,m,root=sc,shadow=true){const q=mesh(unit,m,x,y,z,root,shadow);q.scale.set(w,h,d);return q}
function orb(x,y,z,w,h,d,m,root=sc,n=1){const q=mesh(new T.IcosahedronGeometry(1,n),m,x,y,z,root);q.scale.set(w,h,d);return q}
const ground=mat('#77a95c'),paint=mat('#42ad8f',{map:concrete}),blue=mat('#2688b7',{map:concrete}),area=mat('#6da27a',{map:concrete}),white=mat('#f0eddc'),metal=mat('#314f43',{}),roof=mat('#8a4233'),cream=mat('#e8c38f'),slate=mat('#24404a'),teal=mat('#3f7869'),gold=mat('#f0b742'),brick=mat('#99725d');
box(0,-.34,0,242,.55,250,ground,sc,false).receiveShadow=true;
box(0,-.11,0,34,.15,78,area,sc,false).receiveShadow=true;
box(0,-.025,0,20,.04,44,blue,sc,false).receiveShadow=true;
box(0,.004,0,19.94,.022,14.04,paint,sc,false).receiveShadow=true;
for(const z of [-22,-7,7,22])box(0,.025,z,20,.012,.145,white,sc,false);
for(const x of [-10,10])box(x,.025,0,.145,.012,44,white,sc,false);
for(const z of [-14.5,14.5])box(0,.026,z,.145,.012,15,white,sc,false);
box(-17,-.015,0,.45,.1,56,cream);box(17,-.015,0,.45,.1,56,cream);
const netTex=tex((a,w,h)=>{a.clearRect(0,0,w,h);a.strokeStyle='#192f2f';a.lineWidth=1.3;for(let x=0;x<w;x+=8){a.beginPath();a.moveTo(x,0);a.lineTo(x,h);a.stroke()}for(let y=0;y<h;y+=8){a.beginPath();a.moveTo(0,y);a.lineTo(w,y);a.stroke()}},512,112);
const netMat=new T.MeshLambertMaterial({map:netTex,transparent:true,alphaTest:.20,side:T.DoubleSide});
mesh(new T.PlaneGeometry(20.85,2.81),netMat,0,1.435,0,sc,false);
box(0,2.91,0,20.88,.12,.105,white);box(0,.13,0,20.88,.045,.055,metal);
for(const x of [-10.65,10.65]){box(x,1.58,0,.22,3.16,.22,metal);box(x,.12,0,.44,.24,.44,metal)}
const fenceMat=netMat.clone(); fenceMat.opacity=.46;
function fence(x,z,d,yaw){const group=new T.Group();group.position.set(x,0,z);group.rotation.y=yaw;sc.add(group);mesh(new T.PlaneGeometry(d,7.2),fenceMat,0,3.85,0,group,false);for(let a=-d/2;a<=d/2+.2;a+=d/Math.ceil(d/8)){box(a,3.85,0,.14,7.7,.14,metal,group)}box(0,7.44,0,d,.085,.09,metal,group);box(0,.45,0,d,.085,.09,metal,group)}
fence(0,-28,34,0);fence(-17,0,56,Math.PI/2);fence(17,0,56,Math.PI/2);
function printPlane(words,x,y,z,w,h,fg,bg,rot=0){const t=tex((a,W,H)=>{a.fillStyle=bg;a.fillRect(0,0,W,H);a.strokeStyle=fg;a.lineWidth=4;a.strokeRect(7,7,W-14,H-14);a.fillStyle=fg;a.textAlign='center';a.textBaseline='middle';a.font='900 61px Display,Impact,sans-serif';a.fillText(words,W/2,H/2,W-22)},460,104);const o=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,side:T.DoubleSide}),x,y,z,sc,false);o.rotation.y=rot;return o}
printPlane('THE COMMUNITY COURT',0,5.2,-27.86,15,3,'#fff0b8','#173c31');
printPlane('LEARN JAMAICA',-13.5,2,-27.89,6.3,1.45,'#203a2d','#efba47');
function pavilion(x,z){box(x,1.25,z,13,2.5,7,cream);box(x,2.53,z,13.6,.21,7.7,white);for(let n=-5;n<=5;n+=2.5){box(x+n,4,z+3.3,.23,3.1,.23,teal);box(x+n,4,z-3.25,.23,3.1,.23,teal);box(x+n,1.24,z+3.52,1.15,1.35,.07,slate)}
const a=box(x,5.75,z+1.9,14,.27,4.26,roof),b=box(x,5.75,z-1.9,14,.27,4.26,roof);a.rotation.x=.29;b.rotation.x=-.29;box(x,6.35,z,14.1,.18,.32,roof);
for(let j=0;j<28;j++){let q=x-6.75+j*.5;const e=box(q,5.9,z+1.9,.033,.035,4.08,brick);e.rotation.x=.29;const f=box(q,5.9,z-1.9,.033,.035,4.08,brick);f.rotation.x=-.29}
for(let j=-1;j<=1;j++){box(x+j*3.2,3.56,z+2.65,2.05,.18,.42,brick);box(x+j*3.2,3.16,z+2.65,.11,.8,.11,metal)}}
pavilion(21,-37);
for(const x of [-20,22])for(const z of [-24,22]){box(x,8,z,.24,16,.24,metal);box(x,15.7,z,2.45,.14,.13,metal);for(let j=-1;j<=1;j++){box(x+j*.76,15.55,z,.64,.36,.43,slate);box(x+j*.76,15.53,z+.221,.49,.23,.025,white)}}
for(const x of [-14,-11,11]){box(x,.86,-25,2.5,.18,.76,brick);box(x,1.52,-25.4,2.5,.22,.14,brick);for(let j of [-1,1])box(x+j,.43,-25,.15,.86,.53,metal)}

const light=lighting(sc,renderer,mount.clientWidth<700);
light.change({id:'hills',no:3},false);
sc.fog.density=.0052;
light.sun.intensity=2.78;light.skyFill.intensity=2.22;
light.sun.shadow.normalBias=.037;
const landscape=group(sc),sideTrees=group(sc);
function place(o,x,z,size,angle=0){(x>17?sideTrees:landscape).add(o);o.position.set(x,0,z);o.scale.setScalar(size);o.rotation.y=angle;}
for(let j=0;j<12;j++){
 const x=(j-5.5)*10.4;
 place(j%3===0?tree(j%3):spreading(j%3),x,-50-rand()*8,1.95+rand()*1.3,j);
 if(j%3!==1)place(plant(j%3),x,-31-rand()*3,3.3,j);
}
for(const x of [-1,1]){
 for(let j=0;j<5;j++)place(j%2?spreading(j%3):tree(j%3),x*(22+rand()*9),-31+j*13,2.5+rand()*.65,j);
 for(let j=0;j<10;j++)place(plant(j%3),x*(18+rand()*2),-26+j*5,2.1+rand(),j);
 place(house(x===1?1:3,false),x*35,2,2.4,-x*1.52)
}
place(house(2,false),-19,-41,2.1,.26);
place(stall(1),-7,-34,2.6);
place(stall(0),8,-35,2.45);
landscape.traverse(o=>{if(o.isMesh&&Math.abs(o.parent.position.z)>37)o.castShadow=false});
const who=[athlete(0),athlete(1)];who.forEach(v=>sc.add(v.root));
const lettering=tex((a,W,H)=>{a.fillStyle='#b6d9bb';a.textAlign='center';a.font='900 94px Display,Impact';a.fillText('ISLAND    /    PICKLEBALL',W/2,H*.76,W-22)},896,132);
const stencil=mesh(new T.PlaneGeometry(11,1.72),new T.MeshBasicMaterial({map:lettering,transparent:true,opacity:.63,depthWrite:false}),0,.02,27,sc,false);stencil.rotation.x=-Math.PI/2;
const ballTex=tex((a,W,H)=>{a.fillStyle='#ecf348';a.fillRect(0,0,W,H);for(let x=16;x<W;x+=32)for(let y=16;y<H;y+=31){a.fillStyle='#78862c';a.beginPath();a.ellipse(x+(y%2)*7,y,5,4,0,0,7);a.fill();a.strokeStyle='#f9ff9d';a.lineWidth=1.4;a.stroke()}},180,100);
const ball=mesh(new T.SphereGeometry(.215,18,12),mat('#f4ff6b',{map:ballTex,emissive:'#b5bc30',emissiveIntensity:.6}),0,2,16);
const ring=mesh(new T.RingGeometry(.38,.45,30),new T.MeshBasicMaterial({color:'#f6f193',transparent:true,opacity:.77,side:T.DoubleSide}),0,.047,0,sc,false);ring.rotation.x=-Math.PI/2;
const tracer=[];for(let i=0;i<10;i++)tracer.push(mesh(new T.SphereGeometry(.14,8,5),new T.MeshBasicMaterial({color:'#ffef63',transparent:true,opacity:.4*(1-i/10),depthWrite:false}),0,0,0,sc,false));
// One high contrast service target, mirrored on side out or an odd score.
const boxMark=group(sc);
const serviceGold=new T.MeshBasicMaterial({color:'#ffda43'});
box(0,0,0,9.8,.014,14.82,new T.MeshBasicMaterial({color:'#efb52b',transparent:true,opacity:.43,depthWrite:false}),boxMark,false);
for(const dir of [-1,1]){
 box(4.68*dir,.024,0,.19,.02,14.28,serviceGold,boxMark,false);
 box(0,.024,7.14*dir,9.53,.02,.19,serviceGold,boxMark,false);
}
const targetCircle=mesh(new T.RingGeometry(1.27,1.48,48),serviceGold,0,.04,0,boxMark,false);
targetCircle.rotation.x=-Math.PI/2;
box(0,.045,0,.43,.02,.43,serviceGold,boxMark,false);

const moveRing=mesh(new T.RingGeometry(1.04,1.24,40),new T.MeshBasicMaterial({color:'#7bffef',side:T.DoubleSide}),0,.075,0,sc,false);
moveRing.rotation.x=-Math.PI/2;
const ballShadow=soft(sc,0,.054,0,.87,.73,.74,'#0a2331');
const centre=group(null,0,0,9);
let slow=0,w=0,h=0,history=[],last=0,dirty=true;
let lastDisplay;
function fit(){
 w=mount.clientWidth;h=mount.clientHeight;
 const aspect=w/Math.max(h,1),portrait=aspect<1.17;
 sideTrees.visible=view!=='side';cam.aspect=aspect;cam.near=.1;sc.fog.density=.0034;
 // Frame both baselines even in a tall phone viewport.
 if(view==='side'){
  cam.fov=42;const r=Math.max(47,54/aspect);cam.position.set(r,r*.97,r*.12);cam.lookAt(0,1,0);
  sc.fog.density=.0016;
 }else if(view==='overhead'){
  cam.fov=47;cam.position.set(0,Math.max(62,30/aspect),6);cam.lookAt(0,0,0);
 }else{
  const dist=portrait?43:39;
  cam.position.set(0,portrait?23.5:15.5,dist);
  const close=Math.atan((cam.position.y+.25)/(dist-25)),far=Math.atan((cam.position.y-7)/(dist+26));
  cam.fov=Math.max(37,(close-far)*180/Math.PI+8,Math.atan(11.2/(29*aspect))*360/Math.PI);
  cam.rotation.set(-(close+far)*.5,0,0);
 }
 cam.updateProjectionMatrix();cam.updateMatrixWorld();
 renderer.setSize(w,h,false);dirty=true;if(lastDisplay)renderer.render(sc,cam);
}
const obs=new ResizeObserver(fit);obs.observe(mount);fit();
function draw(frame){
 const samePose=lastDisplay&&lastDisplay.x0===frame.x0&&lastDisplay.x1===frame.x1&&lastDisplay.server===frame.server&&lastDisplay.side===frame.side&&!lastDisplay.moving;
 if(!dirty&&!frame.moving&&samePose&&frame.now-last<(frame.quiet?2000:65))return;
 const {now,x,z,h:height,x0,x1,z0,z1,moving,server,side,from,toss,aimx,aimz,step,quiet}=frame;
 lastDisplay=frame;const dt=(now-last)/1000;last=now;dirty=false;
 if(dt>.073&&moving&&++slow===5){
  renderer.setPixelRatio(Math.min(.86,devicePixelRatio));
  light.sun.shadow.autoUpdate=false;light.sun.shadow.needsUpdate=true;
  who.forEach(a=>a.root.traverse(o=>o.castShadow=false));ball.castShadow=false;
  if(renderer.getContext().getParameter(renderer.getContext().MAX_TEXTURE_SIZE)<8192)renderer.setPixelRatio(.76);
 }
 who[0].pose(x0,z0,now,dt,moving&&from===0?Math.max(0,1-toss*4):0,quiet);
 who[1].pose(x1,z1,now,dt,moving&&from===1?Math.max(0,1-toss*4):0,quiet);
 ball.position.set(x,height+.21,z);ball.rotation.x=now*.018;ball.rotation.y=now*.012;
 ballShadow.position.set(x,.058,z);
 ball.scale.setScalar(Math.min(1.75,Math.max(1,cam.position.distanceTo(ball.position)*.024)));
 ring.visible=moving;ring.position.set(aimx,.052,aimz);
 ring.scale.setScalar(quiet?1:1.75+.42*Math.sin(now*.014));
 moveRing.visible=!!step;if(step)moveRing.position.set(step.x,.066,step.z);
 if(moving&&!quiet){history.unshift(ball.position.clone());if(history.length>11)history.pop()}else history=[];
 tracer.forEach((p,i)=>{p.visible=i+1<history.length;if(p.visible)p.position.copy(history[i+1])});
 targetCircle.scale.setScalar(quiet?1:1+.09*Math.sin(now*.004));
 boxMark.visible=!moving;boxMark.position.set(-side*5,.045,server===0?-14.5:14.5);
 light.position(cam,centre,now*.001,false,quiet);
 renderer.render(sc,cam);
}
draw.changeView=v=>{view=v;mount.dataset.view=v;fit()};
draw.pick=(x,y)=>{const b=renderer.domElement.getBoundingClientRect();ray.setFromCamera({x:((x-b.left)/b.width)*2-1,y:1-((y-b.top)/b.height)*2},cam);return ray.ray.intersectPlane(groundPlane,point)?{x:point.x,z:point.z}:null};
mount.dataset.view=view;
return draw;
}
