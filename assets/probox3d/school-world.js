/* Coast road lesson. Every stop line, crossing and interval comes directly
   from the lesson controller. The opposing side and the bay are scenery. */
import {T,PI,TAU,sin,cos,abs,max,min,ramp,mix,rng,clamp,group,mesh,vec,box,plane,label,rod,cyl,torus,ell,round,quad,geometry,ink,print,checkers,glow,batch} from './kit.js';
import {lighting} from './horizon.js';
import {track} from './road.js';
import {palm,spreading,plant} from './greenery.js';
import {stall,facade,house,tower,utility} from './shops.js';
import {rider} from './people.js';
import {vehicle} from './traffic.js';
const cream='#fff8e8',gold='#ffbf28',navy='#162536',dark='#131824',steel='#69757a',white='!#fff6dc';
const sides=[-1,1];
function pole(){
 const g=group();cyl(g,0,1.111,-.078,.043,.057,2.23,steel,9);
 return g
}
function sign(speed){
 const g=pole(),stop=!speed;
 for(const [i,tone] of [dark,stop?white:'!#ce2820',stop?'!#d7281e':white].entries()){
  const r=(stop?.61:.549)-i*(i===1?.023:.066);
  cyl(g,0,2.088,.013*i,r,r,.022,tone,stop?8:32).rotation.set(PI*.5,stop?PI/8:0,0);
 }
 plane(g,0,2.088,.044,stop?.827:.597,stop?.351:.523,label(String(speed||'STOP'),'',stop?'#fffefa':'#121720',stop?2.3:1.21,true));
 return batch(g)
}
function crossing(){
 const g=pole();
 box(g,0,2.266,0,.98,.98,.049,cream);
 plane(g,0,2.266,.03,.915,.915,ink('zebra-sign',192,192,(a,w,h)=>{
  a.fillStyle='#16528e';a.fillRect(0,0,w,h);
  a.fillStyle='#fff6da';a.beginPath();a.moveTo(96,9);a.lineTo(184,166);a.lineTo(8,166);a.closePath();a.fill();
  a.fillStyle='#182034';a.beginPath();a.arc(102,70,11,0,TAU);a.fill();
  a.beginPath();a.moveTo(98,85);a.lineTo(90,116);a.lineTo(80,129);a.lineTo(66,139);
  a.moveTo(91,116);a.lineTo(112,138);a.moveTo(73,110);a.lineTo(97,89);a.lineTo(116,110);
  a.lineWidth=11;a.lineCap='round';a.strokeStyle='#182034';a.stroke();
  for(const x of [44,68,92,116,140])a.fillRect(x-7,150,14,7)
 },true));
 return batch(g)
}
function lights(){
 const root=pole(),bulbs=[];
 box(root,0,2.534,0,.717,1.872,.192,gold);
 round(root,0,2.534,.066,.634,1.768,.227,.102,navy);
 for(let j=0;j<3;j++){
  const y=3.093-j*.56;
  torus(root,0,y,.194,.205,.037,'#101622');
  const m=new T.MeshBasicMaterial({color:'#382f33'});bulbs.push(m);
  ell(root,0,y,.195,.185,.185,.026,m,23);
  round(root,0,y+.211,.231,.413,.056,.194,.023,steel)
 }
 const a=glow(root,0,3.093,.287,1.06,'#ff4029',.438),b=glow(root,0,1.973,.287,1.054,'#4dffa8',.432);
 batch(root);
 return {root,set:(go)=>{
  bulbs[0].color.set(go?'#4b2729':'#ff3229');bulbs[2].color.set(go?'#37ff89':'#21392d');
  a.visible=!go;b.visible=go
 }}
}
function lesson(scene,road,s){
 const {place,patch,paving,terrain}=road;
 const chunks=[],signals=[],roadMat=paving('street').clone(),paint=new T.MeshLambertMaterial({color:'#fff9de',side:T.DoubleSide});
 const sideStreet=new T.MeshLambertMaterial({color:'#55545a',side:T.DoubleSide});
 const farSide=group(scene);
 const placeObj=(parent,p,z,x,y=.01,yaw=0,size=1)=>{
  place(p,z,x,y);p.rotateY(yaw);p.scale.setScalar(size);parent.add(p);return p
 };
 function addSegment(z0,z1,i){
  const p=group(scene),rnd=rng(i*61827+78);chunks.push([p,z0,z1]);
  const withLine=(za,zb,xa,xb,mat=paint,h=.016)=>patch(p,za,zb,xa,xb,h,h,mat,2,.86);
  patch(p,z0,z1,-4.571,4.571,0,0,roadMat,11,1.16);
  patch(p,z0,z1,-4.552,-6.51,.014,.04,terrain.curb,2,1.154);
  patch(p,z0,z1,-6.51,-26,.032,.032,terrain.verge,12,1.51);
  patch(p,z0,z1,4.56,6.042,0,-.32,terrain.verge,4,1.154);
  patch(p,z0,z1,6.042,7.83,-.32,-6.1,terrain.earth,4,1.154);
  patch(p,z0,z1,3.676,4.56,0,.016,terrain.curb,1.42,1.154);
  const isTurn=z=>s.stops.some((st,i)=>i!==1&&z>st.z-.4&&z<st.z+10);
  const crossing=z=>z>196&&z<204;
  patch(p,z0,z1,-26,-50,.025,9.33,terrain.verge,9,3.72,false,1.24);
  for(let z=z0;z<z1;z++){
   if(isTurn(z))continue;
   if(!crossing(z)&&(z%6<3||s.stops.some(st=>st.z-z<19&&st.z-z>0)))withLine(z,z+1,-.062,.062);
   for(const sign of sides)withLine(z,z+1,sign*3.459,sign*3.571);
   if(z%5===0){
    const obj=group();box(obj,0,.372,0,.135,.754,.125,cream);
    box(obj,0,.565,0,.142,.173,.146,navy);box(obj,0,.567,.083,.124,.06,.019,'!#ffc827');
    placeObj(p,obj,z,4.071)
   }
  }
  for(let j=0;j<3;j++){
   const z=z0+j*14+6;
   if(s.stops.some(st=>z>st.z-8&&z<st.z+15))continue;
   const shop=(i*2+j+21)%10;
   if(i%4===1&&j===1)placeObj(p,tower(),z,-8.316,.037,.14,.706);
   else if(j===0||i===2||i===5||rnd()>.64)placeObj(p,facade(shop,false),z,-8.441,.028,PI/2,.909);
   else placeObj(p,house(shop%5,false),z,-9.879,.02,PI/2,.86);
   const tree=(j!==1?palm(j):spreading(i%3));
   placeObj(p,tree,z-4.785,-5.674,.062,PI*rnd(),.804+rnd()*.15);
   if((i+j)%4===1)placeObj(p,stall(j%2),z+3.692,-5.486,.039,1.197,.716);
   if(j===0)placeObj(p,utility(true,false),z+2.757,-4.856,.009,0,.951);
   if(i%2!==0||j===2)placeObj(p,palm((i+1)%3),z-1.23,5.157,-.213,TAU*rnd(),.731+rnd()*.23);
   placeObj(p,plant(j%3),z+3.067,5.143,-.41,.18,.866)
  }
  batch(p)
 }
 for(let i=0;i<13;i++)addSegment(-12+42*i,30+42*i,i);
 const fixed=group(scene);
 for(const [i,z] of [5,126,232,337].entries())placeObj(fixed,sign(i===1?30:50),z,-4.161,.019,.091);
 for(const [i,st] of s.stops.entries()){
  const z=st.z;
  patch(fixed,z,z+.322,-3.49,0,.054,.054,paint,1,.53);
  if(i===1){
   placeObj(fixed,crossing(),z+1.221,-4.172);
   patch(fixed,z+3.134,z+7.719,-3.457,3.457,.028,.028,sideStreet,1,.867);
   for(let j=0;j<6;j++)patch(fixed,z+3.201,z+7.51,-3.351+1.2*j,-2.72+1.2*j,.046,.046,paint,1,.522);
   for(const dz of [3.198,7.46])patch(fixed,z+dz,z+dz+.17,-3.471,3.471,.044,.044,paint,1,.233)
  }else{
   const branch=group();
   box(branch,0,-.034,0,31,.174,8.159,sideStreet);
   // A short landing at the water side gives the side road somewhere
   // to go and keeps the van from appearing to drive out over the bay.
   box(branch,10.39,-2.654,.21,12.24,5.292,12.384,'#b6aca1');
   box(branch,16.13,.303,.17,.204,.692,11.916,cream);
   for(const dir of sides){
    box(branch,10.897,.086,dir*4.23,10.316,.236,.426,'#d4ccad');
    for(const x of [7.41,12.64]){
     cyl(branch,x,.424,dir*4.23,.098,.125,.829,'#31444a');
     cyl(branch,x,.69,dir*4.23,.11,.11,.135,gold)
    }
   }
   for(const n of [-1,1])for(let k=0;k<6;k++)box(branch,n*(4.598+2*k),.058,.072,.901,.009,.149,cream);
   placeObj(fixed,branch,z+5,0,.01);
   placeObj(fixed,stall(i%2),z+11.83,-6.542,.042,1.091,.827);
   placeObj(fixed,palm(i%3),z+11.17,6.176,.022,.062,.93);
   placeObj(fixed,palm(0),z-1.47,-8.183,.014,.399,.914);
   if(i===0)placeObj(fixed,sign(0),z+1.218,-4.181);
   else for(const [s,x] of [[z+.725,-4.058],[z+9.26,3.876]]){
    const signal=lights();placeObj(scene,signal.root,s,x,.041);signals.push(signal)
   }
  }
 }
 for(let j=0;j<12;j++)patch(fixed,s.finish+(j%2)*.53,s.finish+.53+(j%2)*.53,-3.45+j*.575,-2.875+j*.575,.032,.032,paint,.586,.53);
 batch(fixed);
 // Sailing boats in the bay, sufficiently far from the two side streets.
 for(let i=0;i<8;i++){
  const o=group(farSide,24+i%3*10,-4.027,-i*65-11);
  round(o,0,.342,0,2.46,1.332,7.622,.616,i%2?'#087777':'#faf4d2');
  rod(o,[0,0,0],[0,9.44,0],.067,cream);
  for(const a of sides)quad(o,[[0,1.21,.144*a],[0,1.21,3.585*a],[0,1.34,3.587*a],[0,9.072,.144*a]],a<0?cream:gold,a<0);
  o.rotation.y=.59
 }
 batch(farSide);
 const walker=rider(0),van=vehicle('van',2);scene.add(walker.root,van);
 const cars=Array.from({length:5},(_,i)=>{
  const car=vehicle(i%2?'car':'van',3*i);scene.add(car);return car
 });
 function update(state,calm){
  const {d,wait,idx,stops,wet,effects}=state;
  for(const [p,a,b] of chunks)p.visible=d-a>-144&&b-d>-15;
  for(const lamp of signals)lamp.set(idx>2);
  roadMat.color.set(wet?'#797d95':'#ffffff');
  walker.root.visible=d>96&&d<203;
  const walk=idx===1?clamp(wait/stops[1].delay):idx>1?1:0;
  const stride=mix(-3.766,3.893,walk),onFoot=walk>0&&walk<1;
  if(walker.root.visible){
   place(walker.root,stops[1].z+5.45,stride,.064);
   walker.root.rotateY(onFoot?PI/2:idx>1?PI*.67:.547);
   walker.pose(effects,{distance:calm?.11:stride+3.766,walk:onFoot?(calm?.35:1):0,look:onFoot?-.225:.119})
  }
  van.visible=idx!==1&&!!wait&&idx<3;
  if(van.visible){
   place(van,stops[idx].z+4.441,-10+20*wait/stops[idx].delay,.093);van.rotateY(-PI/2)
  }
  for(let j=0;j<cars.length;j++){
   const pos=75+j*144-effects*7,car=cars[j];
   car.visible=!calm&&pos>d-3&&pos<d+94&&!stops.some(st=>abs(st.z-pos)<13||d>st.z-24&&pos>st.z&&d<st.z+8);
   if(car.visible){place(car,pos,1.779,.019);car.rotateY(PI)}
  }
 }
 return update
}

// A second camera keeps the physical dashboard at a fixed eye distance.
// The needles are tied to the simulated speed. Glass streaks explicitly
// depend on the chosen lesson conditions and the animation preference.
function cockpit(){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(51,1,.04,12);
 const mount=group(scene),steering=group(mount,0,-.215,.073);
 const dials=[];
 const sun=new T.DirectionalLight('#fdf6df',1.96);sun.position.set(-.4,1,1.3);
 scene.add(sun,new T.HemisphereLight('#e3edff','#a7a29f',1.614));
 const plastic='#20202b',seam='#4f4d59';
 round(mount,0,-.183,-.193,4,.321,.303,.087,plastic);
 round(mount,0,-.025,-.23,4,.027,.119,.013,seam);
 round(mount,0,.024,-.284,4,.033,.36,.013,'#ffb51e');
 round(mount,0,.036,-.104,4,.014,.013,.006,dark);
 for(let x=-1;x<=1;x+=.42){
  rod(mount,[x-.16,.024,-.113],[x+.16,.024,-.113],.01,navy)
 }
 round(mount,0,-.041,-.026,.445,.233,.216,.079,plastic);
 for(const i of [-1,1]){
  const x=i*.086,y=-.019;
  const p=group(mount,x,y,.085);
  cyl(p,0,0,0,.079,.079,.019,'#0a1021',32).rotation.x=PI/2;
  torus(p,0,0,.009,.08,.0042,seam,36);
  for(let j=0;j<22;j++){
   const theta=(23-j)*PI/25;
   const n=box(p,.065*cos(theta),.065*sin(theta),.013,.0021,j%3?.006:.012,.002,j>17?'!#ff7742':white);
   n.rotation.z=theta-PI/2
  }
  const hand=group(p,0,0,.015);
  box(hand,0,.025,0,.004,.061,.004,i<0?'!#91ffcc':'!#ff934e');
  dials.push(hand)
 }
 torus(steering,0,0,.096,.248,.025,'#11141c',62,10);
 torus(steering,0,0,.096,.26,.009,'#383941',62);
 const marker=group(steering);
 const stripe=mesh(marker,new T.TorusGeometry(.248,.026,10,5,PI*.03),gold,0,0,.096);
 stripe.rotation.z=PI*.485;
 batch(steering);
 const garnish=group(scene);const droplets=[],r=rng(872);
 const drops=new T.BufferGeometry();
 const lines=[];
 for(let i=0;i<132;i++){droplets.push([r()*2-1,r()*2-1,r()]);lines.push(0,0,0,0,0,0)}
 const buf=new T.Float32BufferAttribute(lines,3);drops.setAttribute('position',buf);
 const rain=new T.LineSegments(drops,new T.LineBasicMaterial({color:'#e6f7ff',transparent:true,opacity:.45,depthTest:false}));
 rain.frustumCulled=false;garnish.add(rain);
 function draw(renderer,ar,s,calm){
  const view=.474*min(1.61,ar);
  cam.aspect=ar;cam.fov=50.694;cam.updateProjectionMatrix();
  mount.position.set(.41*view,-.397,-1.17);
  mount.scale.setScalar(clamp(ar*.92,.575,1.24));
  steering.rotation.z=-s.steer*.566;
  dials.forEach((n,i)=>n.rotation.z=1.37-(s.v/18)*(i?2.19:2.702));
  garnish.visible=s.wet&&!calm;
  if(garnish.visible){
   for(let i=0;i<droplets.length;i++){
    const [xx,yy,k]=droplets[i],t=s.effects;
    const x=(((xx-.43*t)%2+2)%2-1)*ar*.32,y=(((yy-t*(1.66+k))%2+2)%2-1)*.29;
    buf.setXYZ(2*i,x,y,-.534);buf.setXYZ(2*i+1,x-.003,y-.013-.008*k,-.534)
   }
   buf.needsUpdate=true
  }
  renderer.autoClear=false;renderer.clearDepth();renderer.render(scene,cam);renderer.autoClear=true
 }
 return draw
}
export function create(canvas,turn){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});
 if(!gl)throw Error('No 3D context');
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:false,antialias:true});
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(63,1,.05,678);
 const sky=lighting(scene,renderer,true),road=track(scene),dash=cockpit();
 const curve=z=>6.7*sin(z*.038)+2.2*cos(z*.061);
 const path=z=>({x:curve(z),y:0,dx:turn(z),dy:0});
 const eye=vec(),target=vec(),pose=group();
 road.build({route:{id:'lessons'},road:path});sky.change({id:'west',no:18},false);
 let course,wet,width=0,height=0;
 function render(s){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  if(w!==width||h!==height){
   width=w;height=h;
   const d=min(devicePixelRatio||1,2.06,Math.sqrt(1414000/(w*h)));
   renderer.setSize(Math.round(w*d),Math.round(h*d),false);
   cam.aspect=w/h;cam.fov=clamp(2*Math.atan(.881/cam.aspect)*180/PI,56,94);
   cam.updateProjectionMatrix()
  }
  if(!course)course=lesson(scene,road,s);
  if(s.wet!==wet){
   wet=s.wet;
   canvas.style.filter=wet?'saturate(.66) brightness(.891)':'';
   sky.sun.intensity=wet?.938:2.496;
   sky.skyFill.intensity=wet?2.24:1.949;
   sky.skyFill.color.set(wet?'#d2defd':'#e2f0fb');
   scene.fog.density=wet?.0196:.0119;
   scene.fog.color.set(wet?'#aec5d1':'#cce7e7')
  }
  const calm=document.documentElement.classList.contains('quiet');
  course(s,calm);
  const x=-1.47+s.x,z=s.d;
  road.place(pose,z,0);
  eye.set(x,1.62+(calm?0:.0033*sin(z*1.77)),0).applyQuaternion(pose.quaternion).add(pose.position);
  const pitch=cam.aspect<.814?-.173:-.126;
  const horizon=11;
  let yaw=calm?0:s.steer*.051;
  if(!calm&&s.wait&&s.idx<3){
   const t=s.wait/s.stops[s.idx].delay;
   const a=s.idx===1?mix(-3.766,3.893,t):mix(-10,10,t);
   const angle=Math.atan2(a-x,s.stops[s.idx].z+5.45-z);
   yaw+=clamp(angle,-.52,.52)*ramp(t,0,.22)*ramp(t,1,.74)*.75
  }
  target.set(x+yaw*horizon,1.62+horizon*pitch,-horizon).applyQuaternion(pose.quaternion).add(pose.position);
  target.x+=.59*(curve(z+horizon)-curve(z)-horizon*turn(z));
  cam.position.copy(eye);cam.lookAt(target);
  sky.position(cam,pose,s.effects,false,calm);
  renderer.render(scene,cam);
  dash(renderer,cam.aspect,s,calm)
 }
 return render
}
