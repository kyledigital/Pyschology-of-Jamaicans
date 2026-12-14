/* A stylised highway with three distinct skylines. Coordinates and traffic
   are scenery for compressed courses, unrelated to observed road conditions. */
import {T,PI,TAU,sin,cos,abs,max,min,rng,mix,group,mesh,box,rod,cyl,round,plane,soft,label,ink,vec,batch,geometry} from './kit.js';
import {plant,palm,spreading} from './greenery.js';
import {vehicle} from './traffic.js';
const iron='#596970',rail='#adb6ba',gold='!#ffd04a',cream='!#fff5db';
const flora=new Map();
function grove(type,key){
 const id=type+key;
 if(!flora.has(id)){
  const g=group(),r=rng(key*807+42);
  for(let j=0;j<(type==='palm'?2:4);j++){
   const p=type==='palm'?palm((key+j)%3):spreading((key+j)%3);
   p.rotation.y=r()*TAU;p.scale.setScalar(.716+r()*.558);
   p.position.set(r()*4-.5,-.38,j*(type==='palm'?7:4.76)-1.1);g.add(p)
  }
  const f=plant(key%3);f.position.set(.73,0,1);g.add(f);
  flora.set(id,batch(g))
 }
 return flora.get(id).clone()
}
function cane(key){
 const id='sugar'+key;
 if(!flora.has(id)){
  const r=rng(18721+key),pos=[],colors=[],idx=[],g=group();
  for(let i=0;i<660;i++){
   const x=r()*11.61,z=r()*23-12,h=1.233+r()*1.578;
   const c=new T.Color(i%3===1?'#cacf50':i%3===2?'#98b845':'#568244');
   const p=pos.length/3,dl=.17+r()*.26;
   pos.push(x,-.1,z,x+dl,-.1,z+.11,x+h*.43,h,z+.53);
   idx.push(p,p+1,p+2);
   for(const f of [.42,.61,1.19])colors.push(f*c.r,f*c.g,f*c.b)
  }
  const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,flatShading:true});
  mesh(g,geometry(pos,idx,null,null,colors),mat).castShadow=false;flora.set(id,g)
 }
 return flora.get(id).clone()
}
function crane(x,z){
 const g=group();
 const base=group(g,x,-2.61,z),beam='#d76032';
 for(const s of [-1,1]){
  box(base,s*1.84,5.35,0,.58,10.7,.53,beam);
  rod(base,[s*1.85,9.25,0],[-s*1.84,5.73,0],.096,beam)
 }
 box(base,2.86,10.6,0,17.2,.51,.69,beam);
 box(base,-2.83,10.61,0,3.25,1.373,1.367,'#e4c996');
 box(base,.18,12.436,0,.295,4.52,.325,beam);
 for(const k of [-5.03,4,10.244])rod(base,[.18,14.624,0],[k,10.665,0],.043,'#504249');
 box(base,4.15,8.41,0,.051,4.601,.051,iron);
 box(base,4.15,6.092,0,3.204,1.667,1.776,'#2b645d');return g
}
function lamppost(parent,s){
 cyl(parent,0,3.347,0,.054,.137,6.81,iron,8);
 rod(parent,[0,6.68,0],[s*1.03,7.454,0],.052,iron);
 rod(parent,[s*1.03,7.454,0],[s*2.06,7.454,0],.046,iron);
 round(parent,s*2.155,7.422,0,1.076,.178,.305,.062,iron,1);
 box(parent,s*2.155,7.325,0,.945,.017,.253,'!#ffea9c')
}
const flowKinds=['car','van','car','truck','car','car'];
export function highway(scene,road){
 const blocks=new Map(),root=group(scene);
 const lanes=Array.from({length:9},(_,i)=>{
  const o=vehicle(flowKinds[i%6],i+4);root.add(o);return {i,o}
 });
 let previous='';
 function block(i,course){
  const r=rng(1338+i*21929),g=group(root),local=group(g),z=48*i;
  const coast=course==='t2',plain=course==='t1';
  function set(o,s,x,h=0,yaw=0,scale=1){
   road.place(o,s,x,h);o.rotateY(yaw);o.scale.setScalar(scale);g.add(o)
  }
  const anchor=(s,x,h=0)=>{const o=group(local);road.place(o,s,x,h);return o};
  for(let j=0;j<8;j++){
   const s=z+j*6;
   for(const sign of [-1,1]){
    const x=sign<0?-6.229:12.553;
    const p=anchor(s,x);
    box(p,0,.36,0,.12,.81,.151,iron);
    const a=road.point(s,x,.617),b=road.point(s+6,x,.617);
    rod(local,a,b,.106,rail,.106,6);
    rod(local,road.point(s,x,.438),road.point(s+6,x,.438),.054,iron,.054,6);
    box(p,-.101*sign,.69,.117,.113,.174,.139,cream);
    if(coast)rod(local,road.point(s,x,.05),road.point(s+6,x,.05),.162,'#b7aa9b',.162,6)
   }
   box(anchor(s+2,2.88),0,.599,0,.102,.113,.149,gold)
  }
  if(!plain||i%2===0){
   for(const s of [z,z+24])lamppost(anchor(s,3.167),-1)
  }
  if(coast){
   if(i%3===0){
    local.add(crane(...[road.point(z+29,-53)[0],-(z+29)]));
    const dock=anchor(z,-58,-4.267);
    box(dock,0,.228,0,22,2.03,71,'#9c9087');
    for(let n=0;n<13;n++)box(dock,-2,1.57+r(),n*4.25-25,7.36,2.81,3.78,['#b44532','#3b8791','#df9f36'][n%3])
   }
   for(let n=0;n<5;n++){
    const h=3.68+r()*12.4;
    const apartment=anchor(z+n*9,63+r()*14,-4.07);
    box(apartment,0,h*.5,0,10,h,6+r()*4,['#f3ca9d','#b2b8c6','#dfad7f'][n%3]);
    for(let j=0;j<h-2;j+=2.21)box(apartment,-5.04,j+1.84,0,.061,.628,4.8,'#687985')
   }
  }else for(const side of [-1,1]){
   const edge=side===1?12.68:-6.38;
   for(let j=0;j<2;j++){
    const x=edge+side*(2.47+r()*1.82),s=z+24*j;
    if(plain)set(cane((j+Math.abs(i))%2),s+12,edge+side*3,.012,side===1?0:PI,.998);
    if(!plain||r()>.434)set(grove(plain||r()<.28?'palm':'tree',Math.floor(r()*3)),s+(side>0?1:20),x,-.17,side<0?PI:0,plain?.77:1.08);
    if(!plain){
     const far=grove('tree',j);
     set(far,s+(side>0?5:24),edge+side*(15+r()*3),3.147,side<0?PI:0,1.235)
    }
    if(plain&&r()<.256){
     const factory=anchor(s,edge+side*26);
     box(factory,0,2,0,10,4,12,'#ede0a8');
     box(factory,0,4.2,0,10.5,.41,13,'#c46639');
     cyl(factory,4,5.572,1,.51,.745,11.147,'#ae5b3e')
    }
   }
  }
  if(i!==0&&i%2===0){
   const marker=anchor(z+16,-6.576);
   cyl(marker,0,1.347,0,.051,.074,2.83,iron,8);
   box(marker,0,2.293,.019,1.68,1.268,.098,'#ede8cf');
   plane(marker,0,2.294,.076,1.56,1.153,label(coast?'T2':plain?'T1':'N–S','#00605b','#fff2ce',1.4,true))
  }
  batch(local);g.userData.dynamic=local;return g
 }
 function release(g){root.remove(g);g.userData.dynamic.traverse(o=>{if(o.geometry?.userData.packed)o.geometry.dispose()})}
 return(s,t,motion,menu)=>{
  if(previous!==s.course){blocks.forEach(release);blocks.clear();previous=s.course}
  const n=Math.floor(s.dist/48);
  for(const [id,g] of blocks)if(id<n-1||id>n+4){release(g);blocks.delete(id)}
  for(let i=n-1;i<=n+4;i++)if(!blocks.has(i))blocks.set(i,block(i,s.course));
  // Cars travelling the other way have a separate carriageway. They
  // never enter the player's lane, and have no bearing on the score.
  for(const {i,o} of lanes){
   const speed=18+i%4*2.17;
   const delta=((1973+i*50.2-(motion?t*speed:0)-s.dist)%444+444)%444-26;
   o.visible=delta<192&&delta>-14;
   if(o.visible){
    road.place(o,s.dist+delta,i%3===1?6.35:9.74,.016);o.rotateY(PI)
   }
  }
 }
}
