import {occupant} from '../probox3d/people.js';
import {T,group} from '../probox3d/kit.js';
import {box,ell,plane,ink,texture,canvas,rod,geometry,mesh,batch,rng,PI,sin,cos,print} from '../probox3d/kit.js';
import {surface,point,place,slope} from './surface.js';
import {loadRoadKit} from './road-kit.js';

const gold='#ffcb44',paper='#fff0c1',inkGreen='#0b3c37';
const kitURL=new URL('./wayside.glb',import.meta.url);
function wear(c,w,h,n){
 const r=rng(44);
 for(let i=0;i<n;i++){
  c.fillStyle=r()<.5?'#35180338':'#fff6d433';
  c.fillRect(r()*w,r()*h,.5+r()*r()*9,r()*2+.4)
 }
}
function shopSign(){
 return ink('woodfire',1024,200,(c,w,h)=>{
  c.fillStyle=inkGreen;c.fillRect(0,0,w,h);
  c.strokeStyle=gold;c.lineWidth=5;c.strokeRect(6,6,w-12,h-12);
  for(const x of [40,984]){
   c.beginPath();c.arc(x,98,14,0,PI*2);c.fillStyle=gold;c.fill();
  }
  print(c,'ROAST BREADFRUIT',512,103,144,paper,864);
  wear(c,w,h,12000)
 })
}
// One connected lobed blade per leaf. Branch rosettes have highlights on
// the midribs, darker crowns and translucent yellow-green tips.
function leafCard(){
 const mat=ink('breadfruit-leaf',256,384,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,w,0);
  g.addColorStop(0,'#f5fa9c');g.addColorStop(.489,'#a9c967');g.addColorStop(.506,'#dce883');g.addColorStop(.545,'#849e43');g.addColorStop(1,'#c8df62');
  const r=rng(724);
  c.fillStyle=g;c.beginPath();c.moveTo(128,360);
  for(const [x,y] of [[55,349],[13,281],[76,299],[11,196],[79,218],[32,100],[97,144],[59,54],[109,88],[128,0],[149,90],[202,48],[165,143],[226,100],[175,218],[249,197],[177,297],[241,281],[195,344],[128,363]])c.lineTo(x,y);
  c.closePath();c.fill();c.save();c.clip();
  for(let j=1;j<=60;j++){
   const y=j*6;c.strokeStyle='rgba(43,68,14,'+(.05+.18*r())+')';c.lineWidth=1+r()*3;
   c.beginPath();c.moveTo(8,y-60);c.lineTo(128,y);c.lineTo(248,y-60);c.stroke();
  }
  wear(c,w,h,2500);c.restore();c.strokeStyle='#e1da77';c.lineWidth=5;
  c.beginPath();c.moveTo(128,h);c.lineTo(128,28);c.stroke();
 },false,true);
 return new T.MeshLambertMaterial({map:mat.map,vertexColors:true,alphaTest:.42,side:T.DoubleSide,emissive:'#12250e'});
}
function breadfruit(mat,small){
 const r=rng(4402),tree=group(),wood=new T.MeshStandardMaterial({map:surface('bark'),roughness:.95,color:'#b4aa96'});
 const pos=[],uv=[],cols=[],idx=[],norm=[];
 function branch(a,b,ra,rb){rod(tree,a,b,ra,wood,rb,7)}
 branch([0,-2.3,0],[.21,2.85,.25],.42,.23);
 for(let i=0;i<7;i++){
  const a=i*2.4;branch([cos(a)*.89,-.36,sin(a)*.89],[.05,1.48,.1],.149,.076)
 }
 for(let i=0;i<9;i++){
  const a=i*2.4+r()*.46,L=2.4+r()*1.55,Y=3.06+r()*2.31;
  const w=L*(.25+r()*.22),y=1.69+r()*1.09;
  const mid=[.21+cos(a)*w,Y-.56,.25+sin(a)*w];
  const joint=[.12+cos(a+.24)*w*.42,(y+mid[1])*.48,.15+sin(a+.24)*w*.42];
  branch([.21*y/2.85,y,.25*y/2.85],joint,.144,.101);
  branch(joint,mid,.109,.073);
  for(let j=0;j<5;j++){
   const b=a+(r()-.5)*.88,l=j===4?L*.45:L*(.6+r()*.44),h=Y+r()*1.54+(j===4?.93:0);
   const x=cos(b)*l,z=sin(b)*l;
   branch(mid,[x,h,z],.067,.027);
   if((i+j)%4===0){
    branch([x,h,z],[x,h-.34,z],.016,.011);
    ell(tree,x,h-.43,z,.124,.144,.124,'#9dba39',7)
   }
   for(let k=0;k<(small?12:18);k++){
    const v=k*2.4+r()*.52,A=.84+r()*.86,W=A*(.224+r()*.168),lift=(r()-.54)*1.26;
    const bright=.44+r()*.68+(h-4)*.069;
    const off=pos.length/3;
    for(let u=0;u<=2;u++){
     const t=u*.5;
     for(const s of [-1,1]){
      const dx=cos(v)*A*t+s*sin(v)*W,dz=sin(v)*A*t-s*cos(v)*W;
      pos.push(x+dx,h+(lift-.25*t)*t+sin(v)*s*.124,z+dz);uv.push(s===1?1:0,t);
      const tone=bright*(.54+.51*t);
      cols.push(tone*.59,tone,tone*.65);norm.push(.44*cos(v),.84,.44*sin(v))
     }
     if(u){const m=off+u*2;idx.push(m-2,m,m-1,m-1,m,m+1)}
    }
   }
  }
 }
 batch(tree);mesh(tree,geometry(pos,idx,uv,norm,cols),mat);
 return tree;
}
function coolShade(){
 const map=texture(canvas(256,256,(c,w,h)=>{
  const g=c.createRadialGradient(128,128,10,128,128,127);
  g.addColorStop(0,'#14141def');g.addColorStop(.63,'#170c17ad');g.addColorStop(1,'#07121b00');
  c.fillStyle=g;c.fillRect(0,0,w,h);
 }));
 return new T.MeshBasicMaterial({map,transparent:true,opacity:.81,depthWrite:false});
}
function smoke(g){
 const mist=new T.SpriteMaterial({map:texture(canvas(128,128,c=>{
  const w=c.createRadialGradient(64,64,0,64,64,62);
  w.addColorStop(0,'#fff8e6c8');w.addColorStop(.47,'#ffeedd63');w.addColorStop(1,'#fff3d800');
  c.fillStyle=w;c.fillRect(0,0,128,128);
 })),transparent:true,depthWrite:false,opacity:.19});
 const wisps=Array.from({length:6},()=>{const o=new T.Sprite(mist);g.add(o);return o});
 return (t,quiet)=>{
  for(const [i,s] of wisps.entries()){
   const f=((quiet?0:t*.47)+i/wisps.length)%1;
   s.position.set(1.67+.26*f+.064*sin(f*8),1.64+f*.93,1.5+.63*f);
   const w=.08+.42*f;s.scale.set(w,w*1.55,1);s.visible=!quiet;
  }
 }
}
// A locally painted, weathered retaining wall follows the actual curve of
// the course. Individual corner stones and the concrete cap remain visible.
function paintWall(parent){
 const m=ink('bend-paint',2048,256,(c,w,h)=>{
  c.fillStyle='#1a7367';c.fillRect(0,0,w,h);
  c.fillStyle=gold;c.beginPath();c.arc(1142,207,196,0,2*PI);c.fill();
  for(const [y,color] of [[130,'#428c7c'],[191,'#245044']]){
   c.fillStyle=color;c.beginPath();c.moveTo(0,h);
   for(let x=0;x<=w+60;x+=60)c.lineTo(x,y+34*sin(x*.023)+14*sin(x*.048));
   c.lineTo(w,h);c.fill()
  }
  c.fillStyle=inkGreen;c.fillRect(280,40,1370,178);
  print(c,'BREADFRUIT',705,136,161,paper,773);
  print(c,'BEND',1353,136,161,gold,466);
  for(let side of [-1,1]){
   const x=side<0?118:1893;
   for(let j=-1;j<=1;j++){
    c.fillStyle='#96bb46';c.beginPath();c.ellipse(x+j*90,62,75,31,j*.6,0,PI*2);c.fill()
   }
   c.fillStyle='#c4cf41';c.beginPath();c.arc(x,151,86,0,2*PI);c.fill();
   for(let i=-4;i<5;i++)for(let j=-4;j<5;j++)if(i*i+j*j<20){c.fillStyle='#8aa137';c.beginPath();c.arc(x+17*i,151+17*j,5,0,2*PI);c.fill()}
  }
  wear(c,w,h,33000);
 });
 m.transparent=true;m.opacity=.92;m.depthWrite=false;m.side=T.DoubleSide;
 const pos=[],uv=[],idx=[];
 for(let j=0;j<=24;j++){
  const p=point(48+j*.5,4.54);
  for(const y of [.38,1.91]){pos.push(p.x,p.y+y,p.z);uv.push(1-j/24,y<1?0:1)}
  if(j){const i=j*2;idx.push(i-2,i,i-1,i-1,i,i+1)}
 }
 const obj=mesh(parent,geometry(pos,idx,uv),m);obj.receiveShadow=true;
}
function screen(root){
 const fence=group(root);
 const r=rng(927),tints=['#358b84','#1c7771','#469786','#e69751','#32776b'];
 for(let j=0;j<51;j++){
  const d=5.48+j*.245,up=1.56+r()*.11,board=slope(place(fence,group(),d,5.94),d,5.94);
  box(board,0,up*.44,0,.082,up,.233,tints[j===8||j===22?3:j%3]);
  for(const y of [.33,1.19])box(board,-.069,y,0,.071,.086,.246,'#b37c4a')
 }
 batch(fence)
}
export function breadfruitBend(scene,small){
 const strip=group(scene),front=group(strip),grove=group(strip),shade=coolShade(),trees=breadfruit(leafCard(),small);
 screen(front);paintWall(grove);
 for(const [d,x,size,yaw] of [[9,7.28,.86,.36],[32,-6.96,1.17,1.8],[42,7.46,1.21,4.45],[64,6.52,1.35,.77],[80,-7.45,1.19,.97]]){
  const y=x<0?-.24:d>32?2.19:0;
  const crown=place(d<22?front:grove,trees.clone(),d,x,y,yaw,size);
  crown.name="Canopy";crown.userData.at=d;
  crown.rotation.z=sin(d)*.146;crown.scale.y*=1+.18*cos(d);
 }
 // Square sill sits level on a pier foundation, veranda faces uphill.
 const site=place(front,group(),25.6,7.65,.30,-.823);
 const ground=slope(place(front,group(),25.6,7.42,.12),25.6,7.42);
 plane(ground,0,0,0,6.25,8.22,shade,0,-PI/2);
 const waft=smoke(site);
 let ready=false;
 // The parked phone camera faces the sea. Upload the stall's buffers and
 // materials once there so they don't compile during the first steering input.
 const warm=[];
 loadRoadKit(kitURL,{Wood:surface('timber')}).then(shop=>{
  site.add(shop);
  const vendor=occupant(0);vendor.position.set(-.32,.94,.48);vendor.rotation.y=-.25;site.add(vendor);
  plane(site,0,2.785,2.046,3.81,.73,shopSign());
  site.traverse(obj=>{if((obj.isMesh||obj.isSprite)&&obj.frustumCulled){obj.frustumCulled=false;warm.push(obj)}});
  ready=true
 }).catch(()=>{site.visible=false});
 return (d,t,quiet,tier)=>{
  if(warm.length&&d>0){for(const obj of warm)obj.frustumCulled=true;warm.length=0}
  strip.visible=d<100;
  if(!strip.visible)return;
  front.visible=d<36;grove.visible=d<91;
  for(const tree of grove.children)if(tree.name==="Canopy"){
   const distance=tree.userData.at-d;tree.visible=distance> -10;
   if(tree.visible)for(const part of tree.children)part.castShadow=distance<(small?25:35);
  }
  if(ready&&front.visible)waft(t,quiet||tier>0);
 }
}
