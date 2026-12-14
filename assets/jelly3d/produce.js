import {T,group,mesh,box,ell,rod,cyl,torus,path,canvas,texture,rng,soft,vec,batch,PI,TAU,clamp,mix,sin,cos} from '../probox3d/kit.js';
import {finish} from '../probox3d/motors.js';
const random=rng(776);
function rind(tint){
 const map=texture(canvas(512,384,(c,w,h)=>{
  const grad=c.createLinearGradient(0,0,0,h);
  ['#916121',tint,'#a9c432','#829221','#433816'].forEach((v,j)=>grad.addColorStop(j/4,v));c.fillStyle=grad;c.fillRect(0,0,w,h);
  for(let i=0;i<4200;i++){
   const x=random()*w,y=random()*h;
   c.strokeStyle=i%2?'#4728021b':'#fefe8c1e';c.lineWidth=.5+random()*2;
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+5,y+40,x+random()*10-5,y+random()*180);c.stroke()
  }
  for(let i=0;i<105;i++){
   const x=random()*w,y=random()*h;
   for(let k=0;k<12;k++){
    c.fillStyle=k%4?'#4e270d88':'#f8da8080';c.fillRect(x+random()*7,y+random()*12,random()*3,.4+random()*3)
   }
  }
  for(let i=0;i<24;i++){
   c.strokeStyle='#64432088';c.lineWidth=1.4;c.beginPath();const x=random()*w,y=random()*h;c.moveTo(x,y);c.lineTo(x+random()*30,y-14);c.stroke();
  }
 }),true);
 return new T.MeshPhongMaterial({map,bumpMap:map,bumpScale:.0007,specular:0x3e381e,shininess:18,side:T.DoubleSide})
}
const coats=['#ceda42','#a6bc33','#edc433'].map(rind),white='#fff1cd',flesh='#fff9eb',milk=new T.MeshPhongMaterial({color:'#e5d690',specular:0xffffff,shininess:75});
function hull(rows,n=44,shape=1){
 const g=new T.LatheGeometry(rows.map(([y,r])=>new T.Vector2(r,y)),n),p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const a=TAU*Math.floor(i/rows.length)/n,y=p.getY(i);
  const f=1+shape*(.038*cos(a*3+.2)+.009*sin(9*a+y*4)+.005*cos(21*a));
  p.setXYZ(i,p.getX(i)*f+.043*y,y,p.getZ(i)*f*.965)
 }
 g.computeVertexNormals();return g
}
const lower=[[-.123,.001],[-.119,.044],[-.106,.073],[-.077,.103],[-.036,.122],[.008,.126],[.05,.117],[.081,.1],[.097,.087]],top=[[.097,.087],[.118,.062],[.136,.038],[.148,.012],[.148,.001]],whole=hull([...lower,...top.slice(1)],22);
export function stock(p,x,y,z,k){
 const g=group(p,x,y,z);g.rotation.set(random()*2.7,k*2.442,random()-.5);
 mesh(g,whole,coats[k%3]);cyl(g,.006,.149,0,.007,.021,.011,'#6e4920',7);
 for(let n=0;n<3;n++)ell(g,.022*cos(TAU*n/3),.14,.022*sin(TAU*n/3),.013,.013,.024,'#786525',7).rotation.y=PI/2-TAU*n/3;
 return g
}
export function counterTools(world){
 const fruit=group(world),base=group(fruit),cap=group(fruit),inside=group(fruit);
 const uncut=mesh(fruit,hull([...lower,...top.slice(1)],64),coats[0]);
 const opened=mesh(base,hull(lower,64),coats[0]),lid=mesh(cap,hull(top,64),coats[0]);
 cyl(cap,.003,.149,0,.009,.027,.014,'#716028',9);
 for(let i=0;i<4;i++)ell(cap,.024*cos(i*PI/2),.139,.024*sin(i*PI/2),.016,.012,.029,'#827525',9).rotation.y=PI/2-i*PI/2;
 const underside=cyl(cap,.004,.097,0,.087,.087,.002,white,48);
 // Annular layers leave the open mouth and its inner wall visible at every angle.
 const shell=new T.MeshPhongMaterial({color:white,side:T.DoubleSide});
 mesh(inside,hull([[.097,.087],[.099,.074],[.1,.061],[.096,.055],[.073,.052],[.043,.048]],64),shell);
 const pulp=mesh(inside,hull([[.096,.055],[.096,.048],[.085,.046],[.058,.041],[.036,.004]],48),new T.MeshPhongMaterial({color:flesh,shininess:20,side:T.DoubleSide}));
 const juice=cyl(inside,.004,.086,0,.046,.045,.002,milk,40);
 for(let i=0;i<100;i++){const a=i*2.4,r=.06+random()*.023;rod(inside,[.004+cos(a)*r,.1,sin(a)*r*.93],[.004+cos(a)*(r+.004),.1,sin(a)*(r+.004)*.93],.00042,'#dfc799',.00015,4)}
 batch(inside,[pulp,juice]);
 const cup=group(world),bag=group(world),spoon=group(world),slice=group(world);
 const plastic=new T.MeshPhongMaterial({color:'#e7ffff',transparent:true,opacity:.32,side:T.DoubleSide,depthWrite:false,specular:0xffffff,shininess:80});
 const silver=finish('#e9e9d9',.62,74,0xffffff);
 cyl(cup,0,.074,0,.047,.034,.148,plastic,40,true);
 for(let i=0;i<5;i++)torus(cup,0,i===4?.148:.016+i*.005,0,i===4?.047:.036+i*.00045,i===4?.002:.0007,'#d6eddb',40).rotation.x=PI/2;
 const drink=group(cup);cyl(drink,0,.065,0,.044,.033,.13,milk,40);
 const straw=group(cup);rod(straw,[.01,.013,0],[-.026,.206,0],.004,'#ff4f25');rod(straw,[-.026,.206,0],[-.066,.225,0],.004,'#ff4f25');
 const sheet=mesh(bag,hull([[0,.024],[.012,.056],[.055,.05],[.093,.048],[.121,.052],[.137,.055],[.152,.061]],32),plastic.clone());
 sheet.material.opacity=.52;sheet.scale.z=.65;
 const pts=sheet.geometry.attributes.position;
 for(let i=0;i<pts.count;i++){pts.setX(i,pts.getX(i)+.004*cos(3*i));pts.setY(i,pts.getY(i)+.006*sin(i*1.73))}sheet.geometry.computeVertexNormals();
 const pieces=group(bag);
 for(let i=0;i<9;i++)ell(pieces,random()*.034-.017,.018+i*.007,random()*.02-.01,.033,.008,.021,i%2?white:flesh,11).rotation.z=random()-.5;
 const tie=group(bag);torus(tie,0,.137,0,.019,.004,'#e14f24').rotation.x=PI/2;
 ell(spoon,0,0,0,.024,.005,.034,silver,20);
 rod(spoon,[.002,0,.021],[.103,.06,.174],.004,silver,.009);
 for(let i=0;i<3;i++)ell(slice,.004*i,.01+.008*i,0,.024,.007,.025,flesh,16).rotation.y=i;
 spoon.add(slice);
 const stream=cyl(world,0,0,0,.007,.004,1,new T.MeshPhongMaterial({color:'#ffffd8',transparent:true,opacity:.8}),12);
 const drops=Array.from({length:16},()=>ell(world,0,0,0,.003,.006,.003,'#fff3c3',7));
 const shadow=soft(world,.12,.993,.46,.33,.29,.72),cupShade=soft(world,.408,.957,.47,.132,.114,.55),bagShade=soft(world,.566,.958,.44,.167,.12,.41),lidShade=soft(world,-.123,.957,.233,.238,.21,.46);
 const fish=vec(.12,1.113,.46),glass=vec(.408,.956,.47),sack=vec(.565,.957,.44);
 const flat=sheet.geometry.attributes.position.array.slice();
 const v=vec(),w=vec(),up=vec(0,1,0);
 function show({home,lift,carry,opening,pour,scoop,pack,serve,jelly,quiet}){
  const high=home.clone().add(vec(.01,.29,.36));
  fruit.position.copy(home).lerp(high,lift).lerp(fish,carry);fruit.position.y+=.17*sin(carry*PI);
  const angle=1.78*sin(PI*clamp(pour*1.05))**.62;
  fruit.position.y+=.258*sin(PI*pour)**.6;fruit.position.x+=.16*sin(PI*pour);
  fruit.rotation.z=-angle;fruit.rotation.x=.25*sin(carry*PI);
  shadow.visible=carry>.89;
  uncut.visible=opening===0;inside.visible=opened.visible=lid.visible=underside.visible=opening>0;
  // After separation the cap stays on the worktop while the fruit tips to pour.
  if(opening>0){
   if(cap.parent!==world)world.add(cap);
   cap.position.copy(fish).add(vec(-.243*opening,.154*sin(PI*opening)-.252*opening,-.227*opening))
  }else{
   if(cap.parent!==fruit)fruit.add(cap);
   cap.position.set(0,0,0)
  }
  cap.rotation.z=.43*sin(PI*opening);
  lidShade.visible=opening>.94;cupShade.visible=serve<.1;bagShade.visible=jelly&&opening>0&&serve<.1;
  for(let i=0;i<drops.length;i++){
   const t=opening,a=2.4*i,d=drops[i];d.visible=!quiet&&t>0&&t<1;
   d.position.set(.12+(.09+i*.006)*cos(a)*t,1.21+sin(PI*t)*(.03+(i%4)*.025)-.23*t*t,.46+.22*sin(a)*t)
  }
  const fill=clamp((pour-.26)/.48);juice.visible=fill<.8;juice.position.y=.087-.04*fill;
  cup.position.copy(glass).lerp(vec(.408,1.086,.081),serve);cup.position.y+=.091*sin(PI*serve);
  drink.visible=fill>0;drink.scale.y=Math.max(.01,fill);straw.visible=pour>=.95;
  stream.visible=fill>0&&fill<1;
  if(stream.visible){
   v.set(.05,.094,0).applyQuaternion(fruit.quaternion).add(fruit.position);
   w.copy(glass);w.y+=fill*.13;
   stream.position.lerpVectors(v,w,.5);stream.scale.y=v.distanceTo(w);stream.quaternion.setFromUnitVectors(up,w.sub(v).normalize())
  }
  bag.visible=jelly&&opening>0;bag.position.copy(sack).lerp(vec(.692,1.068,.076),serve);bag.position.y+=.087*sin(PI*serve);
  if(sheet.userData.last!==pack){
   sheet.userData.last=pack;
   for(let j=0;j<pts.count;j++){
    const factor=1-pack*[0,0,0,.09,.39,.69,.37][j%7];
    pts.setX(j,flat[j*3]*factor);pts.setZ(j,flat[j*3+2]*factor)
   }
   pts.needsUpdate=true;sheet.geometry.computeVertexNormals()
  }
  pieces.visible=scoop>.88;tie.visible=pack>.85;
  spoon.visible=jelly&&scoop>0&&scoop<1;
  spoon.position.set(.12+.445*clamp((scoop-.37)/.52),1.196+.18*(1-clamp(scoop*4))+.136*sin(PI*clamp((scoop-.38)/.58))-.059*clamp((scoop-.68)/.26),.46);
  spoon.rotation.z=-1.5*clamp((scoop-.73)/.16);slice.visible=scoop>.34&&scoop<.87;pulp.scale.y=1-.49*clamp((scoop-.29)/.18)
 }
 return {show,fruit,cup,bag}
}
