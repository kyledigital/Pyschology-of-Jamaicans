import {T,PI,group,ell,rod,torus,plane,label,batch,mix} from '../probox3d/kit.js';

export function medallion(g,kind){
 if(kind==='Guard'){
  // Gold mountain badge inside the shield ring.
  ell(g,0,0,0,.463,.486,.08,'#043c41');
  torus(g,0,0,.07,.454,.026,'!#ffe780',32);
  for(const x of [-.16,.12]){
   const tip=x>0?.24:.12;
   for(const s of [-1,1])rod(g,[x+s*.163,-.124,.12],[x,tip,.12],.043,'!#ffd14b');
  }
  rod(g,[-.28,-.202,.1],[.28,-.202,.1],.025,'!#84ffcf');
 }else{
  for(let j=0;j<5;j++){
   const a=j*2*PI/5;
   ell(g,Math.sin(a)*.17,-.039,Math.cos(a)*.17,.184,.22,.18,j%2?'#ff4823':'#ee280b').rotation.z=Math.sin(a)*.4;
  }
  ell(g,0,.144,0,.143,.066,.15,'#226529');
  rod(g,[0,.136,0],[-.115,.41,0],.047,'#64b430',.022)
 }
 plane(g,0,.905,0,2.03,.391,label(kind==='Guard'?'NANNY’S GUARD':'SCOTCH BONNET','#053e40','#ffe794',5,true));
}

export function effects(scene,r,place,quiet){
 const pads=r.pads.map(p=>{
  const g=group(scene);place(g,p.z,p.x*3.38,.05);
  for(let j=-1;j<=1;j++)for(const s of [-1,1])
   rod(g,[s*.96,0,j*.97+.32],[0,0,j*.97-.32],.109,j===0?'!#fff1a3':'!#06d5c0');
  batch(g);return g
 });
 const guard=group(scene),halo=new T.MeshBasicMaterial({color:0xffdb56,transparent:true,opacity:.151,depthWrite:false});
 const globe=ell(guard,0,.74,0,1.13,1.18,1.87,halo,24);
 const band=new T.MeshBasicMaterial({color:0xffd055});
 for(const y of [.26,1.04]){
  const ring=torus(guard,0,y,0,1,.026,band,44);ring.rotation.x=PI/2;ring.scale.y=1.68
 }
 const spark=group(guard);
 for(let i=0;i<10;i++){
  const x=Math.cos(i*PI/5)*1.1,z=Math.sin(i*PI/5)*1.75;
  ell(spark,x,.94+.47*Math.cos(i*2),z,.042,.104,.042,'!#ffeb86')
 }
 const mango=group(scene);
 ell(mango,0,0,0,.276,.371,.28,'#ffa524').rotation.z=.34;
 ell(mango,.123,.163,0,.173,.223,.255,'#ed5018');
 ell(mango,.165,.384,0,.18,.048,.092,'#6abd3a').rotation.z=.18;
 const bull=group(scene);
 torus(bull,0,0,0,.911,.071,'!#ff462b',24).rotation.x=PI/2;
 for(const s of [-1,1])rod(bull,[s*.48,0,-.48],[-s*.48,0,.48],.06,'!#fff0b9');
 const second=ell(scene,0,0,0,.31,.35,.31,'#80b323');
 return (r,t)=>{
  r.pads.forEach((p,i)=>pads[i].visible=p.z-r.z<118&&p.z>r.z-6);
  guard.visible=!!(r.guard||r.shield);
  if(guard.visible){
   place(guard,r.z,r.x*3.38,.03+r.air);globe.material.color.set(r.guard?'#ffd33e':'#31f7ed');
   band.color.set(r.guard?'#ffe371':'#4dffd7');
   spark.visible=!!r.guard;spark.position.y=quiet?0:Math.sin(t*6)*.16
  }
  bull.visible=!!r.alert;mango.visible=!!r.alert&&r.alert.left<1.55;
  if(r.alert){
   const {source,left,lane}=r.alert,u=Math.max(0,1-left/1.55);
   place(bull,r.z+Math.min(7,left*5),lane*3.38,.105);
   const from=Math.max(-2,Math.min(20,source.z-r.z));
   place(mango,r.z+(1-u)*from,mix(source.x,lane,u)*3.38,1.1+2.12*Math.sin(PI*u));
  }
  second.visible=!!r.shot?.volley;
  if(second.visible){
   const o=r.others.find(o=>o!==r.shot.target),u=r.shot.time/.68;
   place(second,mix(r.z+1,o.z,u),mix(r.x,o.x,u)*3.38,1+2.5*Math.sin(PI*u))
  }
 }
}
