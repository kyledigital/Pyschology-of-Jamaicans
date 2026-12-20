import {hillside} from './hillside.js';
import {T,group,mesh,box,plane,soft,geometry,batch,vec,label,ink,print,checkers,flag,PI,TAU,clamp,mix,sin,cos,rng,rod,shadow} from '../probox3d/kit.js';
import {palm,spreading,plant} from '../probox3d/greenery.js';
import {house,stall,utility} from '../probox3d/shops.js';
import {lighting} from '../probox3d/horizon.js';
import {track,finish,bends,grade,curve} from './course.js';
import {buildCart} from './cart.js';
const rnd=rng(22384),terra='#658241',cream='#fff6d6',gold='#ffb923',dark='#132832',teal='#095949';
function place(root,obj,d,x,up=0,rot=0,size=1){
 const p=track(d,x);root.add(obj);obj.position.set(p.x,p.y+up,p.z);obj.rotation.y=-p.yaw+rot;obj.scale.setScalar(size);return obj;
}
function paving(root){
 const loader=new T.TextureLoader();
 const tile=(name,color,grain=.7)=>{
  const map=loader.load('/assets/jelly3d/'+name+'.webp');
  map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
  return new T.MeshLambertMaterial({color,map,side:T.DoubleSide})
 };
 const road=tile('asphalt','#a4adbd'),grass=tile('leaves','#acbf79'),stone=tile('gravel','#c1ad89');
 function strip(l,r,leftH,rightH,m,repeat=8){
  const a=[],index=[],uv=[];
  for(let d=-16;d<=finish+60;d+=1){
   for(const x of [l,r]){
    const p=track(d,x),ht=x===l?leftH:rightH;
    a.push(p.x,p.y+(typeof ht==='function'?ht(d):ht),p.z);
    uv.push((x-l)/repeat,d/repeat);
   }
   if(d>-16){const j=a.length/3-4;index.push(j,j+1,j+2,j+2,j+1,j+3)}
  }
  mesh(root,geometry(a,index,uv),m).castShadow=false
 }
 road.map.anisotropy=8;
 strip(-4.65,4.65,0,0,road,8.1);
 // Faded tyre bands, patches and tar stains follow distance along the road.
 const wear=new T.CanvasTexture((()=>{
  const c=document.createElement('canvas');c.width=512;c.height=1024;const g=c.getContext('2d');
  const grad=g.createLinearGradient(0,0,512,0);
  for(const [p,a] of [[0,.56],[.06,.18],[.13,.26],[.22,.065],[.33,.09],[.37,.18],[.43,.09],[.51,.18],[.59,.17],[.65,.29],[.73,.12],[.82,.07],[.89,.25],[.956,.18],[1,.46]])grad.addColorStop(p,'rgba(15,21,34,'+a+')');
  g.fillStyle=grad;g.fillRect(0,0,512,1024);
  const r=rng(2343);
  for(let i=0;i<840;i++){
   g.fillStyle=r()>.71?'#39262015':'#1422330e';
   g.fillRect(r()*512,r()*950,1+2*r(),r()*70)
  }
  for(let i=0;i<2800;i++){
   const x=r()**2*33,y=r()*1024;
   g.fillStyle=r()<.6?'#16172370':'#d8c18d60';g.fillRect(r()<.5?x:512-x,y,1+3*r(),r()*5)
  }
  return c
 })());
 wear.colorSpace=T.SRGBColorSpace;wear.wrapT=T.RepeatWrapping;wear.repeat.y=.34;
 strip(-4.65,4.65,.003,.003,new T.MeshBasicMaterial({map:wear,transparent:true,opacity:.89,depthWrite:false}),9.3);

 strip(-10,-4.6,-.62,-.01,grass);strip(-29,-10,d=>-4+1.7*sin(d*.08),-.62,grass);
 strip(4.6,7,-.01,.14,stone);strip(7,34,.14,d=>3.6+3.2*sin(d*.057),grass);
 for(const s of [-1,1]){
  strip(4.22*s-.043,4.22*s+.043,.012,.012,'#fae6af');
 }
 const shade=group(root);
 for(let i=-2;i<=finish+35;i+=5){
  const mark=place(shade,group(),i,0,.016);
  mark.rotation.x=-Math.atan(grade(i));
  box(mark,0,0,0,.088,.003,1.77,'#ded3ae');
 }
 batch(shade);
}
function signage(scene){
 const sign=group(scene),chev=[-1,1].map(s=>ink('turn'+s,128,150,(a,w,h)=>{
  a.fillStyle=gold;a.fillRect(0,0,w,h);
  a.fillStyle=dark;a.translate(w/2,h/2);a.scale(s,1);a.beginPath();
  for(const [x,y] of [[-51,-70],[-3,-70],[51,0],[-3,70],[-51,70],[4,0]])a.lineTo(x,y);a.fill();
 }));
 for(const [a,b,k] of bends){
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
  const top=place(sign,group(),d,0),over=d===finish;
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
  const tape=plane(top,0,.026,0,8.8,.49,ink('finish',760,42,(a,w,h)=>checkers(a,0,0,w,h,36)),0,-PI/2-Math.atan(grade(d)));
 }
 batch(sign)
}
function blocks(scene){
 const chunks=[];
 for(let i=-1;i<21;i++){
  const root=group(scene),roadside=group(root),start=i*32;
  chunks.push({root,start});
  for(let ix=0;ix<8;ix++){
   const d=start+ix*4+2;
   if(d<0)continue;
   const barrier=place(roadside,group(),d,-4.61);
   barrier.rotation.x=-Math.atan(grade(d));
   box(barrier,0,.225,0,.29,.72,4.08,(ix%2)?'#e5ad34':'#e8dda9');
   box(barrier,0,.595,0,.306,.041,4.08,'#e6dfc6');
   box(barrier,0,.108,0,.325,.29,4.1,'#82776a');
   if(ix%2===0)box(barrier,.033,.643,1.48,.13,.075,.047,'!#ff9352');
   const kerb=place(roadside,group(),d,4.57);
   kerb.rotation.x=-Math.atan(grade(d));
   box(kerb,0,.087,0,.26,.2,4.1,'#d6cbab');
   if((i%4===1||i%4===2)&&d>0){
    box(kerb,.44,1,0,.62,2.32,4.34,'#756452');
    for(let j=0;j<6;j++){
     for(let k=0;k<5;k++)box(kerb,.096+rnd()*.035,.153+j*.364,k*.81-1.98+j%2*.36,.12,.341,.79,['#a5927b','#8a7c6e','#806d5d','#897c77','#9a856a'][Math.floor(5*rnd())])
    }
    box(kerb,.38,2.22,0,.77,.153,4.21,'#cbb292')
   }
  }
  batch(roadside);
  if(start<0)continue;
  for(let side of [-1,1]){
   const right=side===1,wall=right&&(i%4===1||i%4===2),drop=right?0:-.27;
   for(let n=0;n<3;n++){
    const d=start+4+10*n+(right?3:0);
    const near=wall?2.07:drop;
    place(root,n===1||i%3===0?palm((i+n)%3):spreading((i+n)%3),d,side*(9.32+2.1*rnd()),near,rnd()*6,1.15+rnd()*.57);
    place(root,plant((n+i)%3),d+1,side*6.54,near,rnd()*5,1.6+rnd()*.9);
   }
   if(!right&&i%4===2)continue;
   place(root,house((i+(right?2:0))%5,false),start+17,side*(11.6+rnd()*3),wall?2.25:right?.14:-1.15,-side*1.5,.94);
   place(root,spreading(i%3),start+6,side*17,right?1:-2,0,1.87);
   if(!wall&&i%3===0)place(root,stall(i%2),start+3,side*7.6,right?.11:-.33,-side*1.08,1.14);
  }
  place(root,utility(false,false),start+7,-6.4,-.62);
  for(const y of [7.3,8.06]){
   for(let j=0;j<4;j++){
    const a=track(start+7+j*8,-6.4),b=track(start+15+j*8,-6.4);
    rod(root,[a.x,a.y+y-.61*sin(j*PI/4),a.z],[b.x,b.y+y-.61*sin((j+1)*PI/4),b.z],.017,'#37332d',.017,4)
   }
  }
 }
 return d=>{for(const c of chunks)c.root.visible=c.start>d-44&&c.start<d+111}
}
export function trackView(mount){
 const small=matchMedia('(max-width:800px)').matches;
 const renderer=new T.WebGLRenderer({antialias:!small,powerPreference:'high-performance',alpha:false});
 renderer.setPixelRatio(Math.min(devicePixelRatio,small?1.44:1.38));mount.replaceChildren(renderer.domElement);
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(59,1,.035,490),sun=lighting(scene,renderer,small);
 sun.change({id:'hills',no:4},false);scene.fog.density=.0146;sun.sun.color.set('#ffe3be');sun.sun.intensity=2.58;sun.skyFill.intensity=1.74;scene.fog.color.set('#b1c8cf');
 const cart=buildCart(scene);
 paving(scene);signage(scene);const visible=blocks(scene),animate=hillside(scene,place);
 const start=group(scene);
 place(start,stall(1),-2,4.02,0,-.79,1.55);
 place(start,palm(1),-2,-6,-.4,1,1.2);
 place(start,stall(0),-4,-3.76,-.08,2.31,1.08);
 place(start,stall(1),-6,-1.22,-.06,2.73,1.09);
 const apron=place(start,group(),-5,-2.2,-.13);apron.rotation.x=-Math.atan(grade(-5));box(apron,0,0,0,6,.23,4.33,'#797469');
 place(start,house(1,false),-6,-7,-.28,2.17,.82);
 place(start,spreading(2),-7.5,-3.64,-.10,1,1.3);
 place(start,palm(2),-8.8,-1.15,-.13,1,1.54);
 place(start,plant(1),-1.3,-4.88,-.12,1,1.26);
 place(start,plant(2),-2.6,-5.2,-.16,1,1.66);

 const market=place(scene,group(),finish+5,-2.91,0,1.55);
 market.add(stall(1));
 place(scene,stall(0),finish+9,-3.5,0,1.8,1.2);
 place(scene,spreading(1),finish+9,-7,.16,0,1.51);
 place(scene,house(2,false),finish+14,-3.5,.05,2.23);
 const rim=new T.DirectionalLight('#ffdfb7',.58);rim.position.set(4,8,-7);scene.add(rim);

 place(start,spreading(2),-3,6,0,1,1.34);
 place(start,house(1,false),-8,6.8,0,-.35);
 const spot=group(start,0,0,-9);
 for(let k=0;k<18;k++)plane(spot,k*.54-4.5,4.2-.5*sin(k*PI/17),0,.54,.29,[gold,teal,cream][k%3]);
 for(let i of [-1,1])box(spot,i*4.7,2,0,.082,4.63,.082,'#49392b');
 let w=0,h=0,portrait=false,slow=0,prev=0,pass=0,lag=0;
 let tail=0,look=0,distance=0;
 const back=new T.Vector3();

 function resize(){
  w=mount.clientWidth;h=mount.clientHeight;
  cam.aspect=w/Math.max(1,h);portrait=cam.aspect<1;renderer.setSize(w,h,false)
 }
 resize();
 function draw(r,status,quiet,t,cockpit=false){
  const dt=Math.max(0,Math.min(.25,(t-prev)*.001));
  if(w!==mount.clientWidth||h!==mount.clientHeight)resize();
  const running=status==='race'&&prev&&t-prev<400;
  if(running&&slow<6)slow=t-prev>52?slow+1:Math.max(0,slow-1);
  if(slow===6){
   slow=7;
   renderer.setPixelRatio(Math.min(renderer.getPixelRatio(),small?1.05:.82));
   sun.sun.shadow.autoUpdate=false;sun.sun.shadow.mapSize.setScalar(640);
   sun.sun.shadow.map?.dispose();sun.sun.shadow.map=null;
  }
  if(running&&slow===7){lag=lag*.83+(t-prev)*.17;if(lag>98)slow=14}
  if(slow===14){
   slow=15;
   renderer.setPixelRatio(Math.min(.85,590/w));
   renderer.shadowMap.enabled=false;
  }
  sun.sun.shadow.needsUpdate=slow<=6||pass++%3===0||status!=='race';
  prev=t;
  const p=track(r.d,r.x),g=Math.atan(grade(r.d)),inside=status!=='ready'&&status!=='end';
  start.visible=r.d<20;visible(r.d);animate(r.d,t*.001,quiet);
  const cartRoot=cart.base;
  const v=r.v/23,load=clamp((curve(r.d)*r.v*r.v)*.137,-1,1),drift=clamp(Math.atan2(r.slide,r.v),-.25,.25);
  cartRoot.position.set(p.x,p.y+.003,p.z);
  cartRoot.rotation.set(-g,-p.yaw-r.steer*.07-drift*.56,0,'YXZ');
  cart.pose(r,quiet,inside,cockpit,load);
  if(inside&&!cockpit){
   // The lens follows the loaded axle. Camera lag is measured in seconds, never frames.
   const reset=r.d<distance||r.d<.1,follow=1-Math.exp(-dt*6.6);
   const ahead=track(r.d+8).yaw-p.yaw;
   const side=quiet?0:(portrait?.62:1)*clamp(.34+.73*Math.exp(-r.time*.76)+ahead*4.05-r.slide*.16,-1.14,1.28);
   tail=reset?side:tail+(side-tail)*follow;
   look=reset?0:look+(ahead*.48+r.steer*.028+drift*.18-look)*follow;
   const compact=w/h>2.04,far=(portrait?3.73:4.08)+(quiet?0:.40*v-.22*r.brake);
   const height=(portrait?1.69:1.51)+far*grade(r.d)+(quiet?0:.25*v-.064*r.brake+.012*sin(t*.05)*r.impact);
   const shift=clamp(tail,-4.0-r.x,4.0-r.x);
   const yaw=p.yaw+look;
   back.set(p.x-far*sin(yaw)+shift*cos(yaw),p.y+height,p.z+far*cos(yaw)+shift*sin(yaw));
   cam.position.copy(back);
   cam.fov=(portrait?61:compact?54:49)+(quiet?0:5.1*v);
   const pitch=Math.atan2(height,Math.hypot(far-.95,shift))-Math.atan((compact?.48:portrait?.53:.584)*Math.tan(cam.fov*PI/360));
   cam.rotation.set(-pitch,-yaw+Math.atan2(shift,far+1.06),quiet?0:-load*.016-r.steer*.009,'YXZ');
   distance=r.d;
  }else if(inside){
   const dx=(quiet?0:.031*r.steer),vibration=quiet?0:.004*sin(r.d*3.7)+.016*sin(t*.047)*r.impact;
   const head=cartRoot.localToWorld(vec(dx,1.098+vibration,portrait?.594:.528));cam.position.copy(head);
   cam.fov=(portrait?87:62)+(quiet?0:r.v*.30);

   const yaw=p.yaw+curve(r.d)*1.6+r.steer*.055;
   cam.rotation.set(-g-(portrait?.162:.143)-r.brake*.044,-yaw,quiet?0:-r.steer*.031-r.slide*.017+vibration,'YXZ');
  }else{

   const orbit=quiet?0:sin(t*.00055)*.14;
   cam.position.copy(cartRoot.localToWorld(vec((portrait?2.44:1.93)+orbit,portrait?1.48:1.31,portrait?-3.10:-2.29)));
   cam.fov=portrait?62:54;
   cam.lookAt(cartRoot.localToWorld(vec(0,portrait?.55:.54,-.045)));
  }
  cam.updateProjectionMatrix();
  sun.position(cam,cartRoot,t*.001,true,quiet);
  renderer.render(scene,cam)
 }
 return draw;
}
