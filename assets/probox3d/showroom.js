/* The fleet's paint, plates and equipment are previewed with the actual
   drivable rig. The garage shares the game's WebGL context and has no loop. */
import {T,PI,TAU,group,box,cyl,torus,plane,soft,ink,label,batch,print,checkers,clamp,round} from './kit.js';
import {probox} from './motors.js';

function workshop(scene){
 const set=group(scene),iron='#17272f',blue='#215769',silver='#819495',paint='#ffa80c';
 const floor=ink('bay-floor',1024,1024,(c,w,h)=>{
  for(let i=0;i<14;i++)for(let j=0;j<14;j++){
   const a=w/14;c.fillStyle=(i+j)%2?'#303e4a':'#3a4957';c.fillRect(i*a,j*a,a+1,a+1)
  }
  c.strokeStyle='#ffbc2c';c.lineWidth=9;c.beginPath();c.arc(w/2,h/2,239,0,TAU);c.stroke();
  c.strokeStyle='#c1e5cb';c.lineWidth=3;c.beginPath();c.arc(w/2,h/2,251,0,TAU);c.stroke();
  c.setLineDash([15,25]);c.lineWidth=6;c.beginPath();c.arc(w/2,h/2,302,0,TAU);c.stroke()
 });
 plane(set,0,-.004,0,12,12,floor,0,-PI/2);
 box(set,0,2,-4.4,14,5,.23,blue);
 box(set,0,.545,-4.15,13,1.09,.212,iron);
 box(set,0,1.161,-4.15,13,.147,.212,paint);
 box(set,0,1.284,-4.15,13,.049,.212,'#dfdfc8');
 for(let i=0;i<39;i++)box(set,0,i*.103+.04,-3.931,5.77,.093,.135,i%2?'#435e66':'#40565c');
 const stripes=ink('bay-safety',128,512,(a,w,h)=>{
  a.fillStyle='#151926';a.fillRect(0,0,w,h);a.fillStyle='#ffaf17';
  for(let j=0;j<6;j++){const y=j*110;a.beginPath();a.moveTo(0,y);a.lineTo(w,y-99);a.lineTo(w,y-38);a.lineTo(0,y+61);a.fill()}
 });
 for(const s of [-1,1]){
  box(set,s*2.96,1.945,-3.81,.322,4.12,.446,iron);
  plane(set,s*2.96,.572,-3.58,.331,1.148,stripes);
  box(set,s*2.96,2.31,-3.58,.063,2.03,.048,'!#fff7c7');
  box(set,s*3.987,2.125,-3.98,1.36,1.14,.055,'#172b36');
  for(let k=0;k<4;k++)box(set,s*3.987,1.764+k*.256,-3.93,1.24,.194,.07,'!#adeeda');
  box(set,s*2.818,3.52,-.961,.077,.075,4.74,'!#fff6d2');
 }
 for(let j=0;j<3;j++){
  const tyre=torus(set,-3.691,.126+j*.231,-2.79,.295,.111,'#12181a',26,7);
  tyre.rotation.x=PI/2
 }
 round(set,3.661,.629,-2.776,1.19,1.011,.671,.04,'#d13720');
 for(let j=0;j<5;j++){
  box(set,3.661,.321+j*.17,-2.428,1.14,.125,.048,'#b62416');
  box(set,3.661,.36+j*.17,-2.383,.834,.021,.03,silver)
 }
 for(const s of [-1,1])cyl(set,3.661+s*.418,.084,-2.516,.089,.089,.068,iron,12).rotation.x=PI/2;
 box(set,3.661,1.17,-2.776,1.25,.085,.713,iron);
 const panel=ink('workshop',1024,146,(a,w,h)=>{
  a.fillStyle='#101f27';a.fillRect(0,0,w,h);
  checkers(a,30,32,152,82,4);checkers(a,w-182,32,152,82,4);
  print(a,'ROUTE TAXI WORKS',512,64,114,'#ffeaba',593)
 },true);
 plane(set,0,2.64,-3.65,3.976,.57,panel);
 batch(set);
 const key=new T.DirectionalLight(0xfff0c8,2.37),rim=new T.DirectionalLight(0x9fdfff,1.5);
 key.position.set(2,5,4);rim.position.set(-4,2,-3);
 scene.add(new T.HemisphereLight(0xfffaff,0xaec8db,1.83),key,rim);
}

export function displayBay(renderer){
 let ready,angle=-2.19,pending,garage,rig,cam,target,bytes,temp,ctx,image;
 function init(){
  garage=new T.Scene();garage.background=new T.Color('#25373f');
  cam=new T.PerspectiveCamera(28.8,2,.08,25);cam.position.set(0,2.47,6.268);cam.lookAt(0,.774,0);
  rig=probox();garage.add(rig.root);workshop(garage);
  target=new T.WebGLRenderTarget(800,400,{samples:2,colorSpace:T.SRGBColorSpace});
  bytes=new Uint8Array(800*400*4);temp=document.createElement('canvas');temp.width=800;temp.height=400;
  ctx=temp.getContext('2d');image=new ImageData(new Uint8ClampedArray(bytes.buffer),800,400);
  ready=true
 }
 function draw(element){
  pending=0;if(!element.isConnected)return;
  const previous=renderer.getRenderTarget();
  try{
   rig.root.rotation.y=angle;
   renderer.setRenderTarget(target);renderer.render(garage,cam);
   renderer.readRenderTargetPixels(target,0,0,800,400,bytes)
  }finally{renderer.setRenderTarget(previous)}
  ctx.putImageData(image,0,0);
  const c=element.getContext('2d');c.save();c.translate(0,element.height);c.scale(1,-1);
  c.drawImage(temp,0,0,element.width,element.height);c.restore();
  const n=Math.round((angle/TAU*360+3600)%360);
  element.setAttribute('aria-valuenow',String(n));element.setAttribute('aria-valuetext',n+' degrees')
 }
 return (el,item)=>{
  if(!ready)init();
  if(pending)cancelAnimationFrame(pending);
  el.width=800;el.height=400;el.classList.add('turntable');
  el.tabIndex=0;el.setAttribute('role','slider');
  el.setAttribute('aria-label','Turn '+item.name+' · '+item.plate+'. Drag or use left and right keys.');
  el.setAttribute('aria-valuemin','0');el.setAttribute('aria-valuemax','360');
  rig.design(item);rig.pose({count:-1,steer:-.184});
  draw(el);
  const note=document.createElement('span');note.className='tg-orbit';note.textContent='Drag to turn';note.ariaHidden='true';el.after(note);
  let drag;
  const turn=value=>{angle=value%TAU;if(!pending)pending=requestAnimationFrame(()=>draw(el))};
  el.onpointerdown=e=>{
   if(e.button!==0||drag)return;
   e.preventDefault();el.setPointerCapture(e.pointerId);drag={x:e.clientX,id:e.pointerId,a:angle}
  };
  el.onpointermove=e=>{if(drag?.id===e.pointerId)turn(drag.a+(e.clientX-drag.x)*TAU*.81/el.clientWidth)};
  el.onlostpointercapture=el.onpointercancel=el.onpointerup=e=>{if(drag?.id===e.pointerId)drag=null};
  el.onkeydown=e=>{
   const step=e.shiftKey?PI/4:PI/12;
   const n={ArrowRight:angle+step,ArrowLeft:angle-step,ArrowUp:angle+step,ArrowDown:angle-step,Home:0,End:TAU-.018}[e.key];
   if(n===undefined)return;e.preventDefault();e.stopPropagation();turn(n)
  };
  el.oncontextmenu=e=>e.preventDefault();
  return true
 }
}
