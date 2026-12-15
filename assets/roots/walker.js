import {T,group,mesh,mat,ring,ell,surface,clamp,cos,sin,abs,PI,TAU,V,pot} from './grove.js';
export async function actorData(){
 return Promise.all(['walker.bin','walker.json'].map(async f=>{
  const r=await fetch(new URL(f,import.meta.url));if(!r.ok)throw Error(f);return f.endsWith('bin')?r.arrayBuffer():r.json()
 }))
}
export function walker(stage,kit,tex,data){
 const [buf,meta]=data,base=group(stage),g=group(base),skin=mat(0x915030);
 const materials={
  face:mat(0xfff8ef,tex.skin1,{emissive:0x241108}),limbs:skin,hair:mat(0x231613),brow:mat(0x231714,tex.brow,{alphaTest:.3}),eyes:mat(0xe0c8ae,tex.iris),cloth:mat(0xd9994e)
 };
 // The leg pivots and shoulder heights follow the fitted adult mesh.
 const bones=[];
 function bone(parent,x,y,z){
  const b=new T.Bone();b.position.set(x,y,z);parent.add(b);bones.push(b);return b
 }
 const root=bone(g,0,0,0),spine=bone(root,0,1.03,0),head=bone(spine,0,.49,.025);
 for(const s of [1,-1]){
  const hip=bone(root,s*.102,.94,.015);
  const knee=bone(hip,s*.004,-.40,.012);
  bone(knee,s*.004,-.465,-.009);
  bone(spine,s*.19,.395,0)
 }
 g.updateMatrixWorld(true);
 const sk=new T.Skeleton(bones),parts=[];
 let offset=0;
 for(const [kind,count,len] of meta){
  const a=new Int16Array(buf,offset,count*8);offset+=count*16;
  const geo=new T.BufferGeometry();
  const field=(k,n)=>{const out=new Float32Array(count*n);for(let i=0;i<count;i++)for(let h=0;h<n;h++)out[i*n+h]=a[i*8+k+h]/14000;return new T.BufferAttribute(out,n)};
  geo.setIndex(new T.BufferAttribute(new Uint16Array(buf,offset,len),1));offset+=len*2;
  const rest=field(0,3);geo.setAttribute('position',rest);geo.setAttribute('uv',field(6,2));
  if(['limbs','cloth'].includes(kind))geo.morphAttributes.position=[field(3,3)];
  geo.computeVertexNormals();
  const joints=[],weights=[];
  for(let i=0;i<count;i++){
   const y=rest.getY(i),x=rest.getX(i),q=x>0?3:7;
   const set=(a,b,t)=>{const u=clamp(t,0,1);joints.push(a,b,0,0);weights.push(1-u,u,0,0)};
   if(kind==='limbs'&&y<.74){
    if(y<.26)set(q+1,q+2,(.17-y)/.13);
    else set(q,q+1,(.61-y)/.15)
   }else if(kind==='limbs'||kind==='cloth')set(1,q+3,(abs(x)-.163)/.081);
   else set(1,2,(y-1.49)/.088)
  }
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4));geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
  const part=new T.SkinnedMesh(geo,materials[kind]);part.frustumCulled=false;part.castShadow=true;part.receiveShadow=true;
  g.add(part);part.bind(sk);if(part.morphTargetInfluences)parts.push(part)
 }
 // Woven wrap with a folded hem and dyed borders. Original costume for a fictional player.
 const wrap=surface(g,64,12,(u,v)=>{
  const a=u*TAU,d=.185+.093*(1-v)+(.005+.008*(1-v))*cos(15*a);
  return [d*sin(a),.627+.485*v+.012*sin(4*a)*(1-v),.025+d*.81*cos(a)]
 },kit.fabric,2);
 surface(g,48,6,(u,v)=>[.199*sin(u*TAU),1.015+.103*v+.006*cos(u*TAU),.022+.168*cos(u*TAU)],kit.fabric,2);
 const belt=ring(g,0,1.067,.018,.195,.014,0x803b23);belt.scale.y=.82;
 const beads=group(spine,0,.472,.03);
 for(let i=0;i<36;i++){
  const a=i*TAU/36;ell(beads,sin(a)*.112,-.034-.088*cos(a),.129*cos(a),.011,.012,.011,i%3?0xb26329:0xe4c995,6)
 }
 const cup=pot(spine,kit,0,-.01,.466);cup.scale.setScalar(.91);
 const water=ell(spine,0,.244,.466,.076,.008,.076,0x62a398);
 const held=group(spine,0,.106,.475);ell(held,0,0,0,.198,.024,.197,0xdeaa5a,28);
 const shawl=surface(spine,12,28,(u,v)=>{
  const a=TAU*v;
  return [-.152*cos(a)+.091*(u-.5),.267+.206*cos(a)+.02*(u-.5),.016+.167*sin(a)]
 },kit.fabric);
 shawl.castShadow=false;
 // Cast, full-body footsteps. One stride is about 1.65 m.
 let phase=0,weight=0,carry=0;
 function pose(dt,distance,time,item,acting,quiet){
  weight+=((distance>.00001?1:0)-weight)*Math.min(1,dt*13);
  carry+=((item?1:0)-carry)*Math.min(1,dt*18);
  phase+=distance*TAU/1.65;
  const walk=sin(phase)*weight;
  for(const q of [3,7]){
   const s=q===3?1:-1,knee=Math.max(0,-cos(phase)*s)*weight*.67;
   bones[q].rotation.x=-s*walk*.43-knee*.35-acting*.37;
   bones[q+1].rotation.x=knee+acting*.72;
   bones[q+2].rotation.x=-knee*.52-acting*.35;
   bones[q+3].rotation.x=s*walk*.42*(1-carry)+acting*.66;
  }
  g.position.y=.013+abs(walk)*.028-acting*.078+(quiet?0:.003*sin(time*2.6));
  spine.rotation.x=(quiet?0:.014*sin(time*2.8))+.053*weight+acting*.49;
  spine.rotation.y=-walk*.086;head.rotation.x=.041+acting*.21;
  wrap.scale.z=1+.22*abs(walk);wrap.rotation.y=.09*walk;
  cup.visible=item==='empty'||item==='full';water.visible=item==='full';held.visible=item==='bread';
  for(const b of parts)b.morphTargetInfluences[0]=carry;
 }
 return {base,pose,sk}
}
