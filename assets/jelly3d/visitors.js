import {T,group,mesh,soft,vec,torus,path,ell,batch,PI} from '../probox3d/kit.js';
const local=n=>new URL(n,import.meta.url);
const textureLoader=new T.TextureLoader();
export const maps={};
async function load(n){
 const t=await textureLoader.loadAsync(local(n+'.webp').href);
 if(!n.startsWith('fold'))t.colorSpace=T.SRGBColorSpace;
 t.anisotropy=4;maps[n]=t;
 if(n==='coast'&&matchMedia('(pointer:coarse), (max-width:800px)').matches){
  const small=document.createElement('canvas');small.width=2048;small.height=1024;
  small.getContext('2d').drawImage(t.image,0,0,2048,1024);t.image=small;t.needsUpdate=true
 }
}
const names='asphalt bark boards brow coast curl0 curl1 fabric0 fabric1 fold0 fold1 gravel iris lash leaves skin0 skin1 timber'.split(' ');
const get=async(n,type)=>{const r=await fetch(local(n));if(!r.ok)throw Error(n);return r[type]()};
export async function loadStand(){
 const [,one,two]=await Promise.all([Promise.all(names.map(load)),...[0,1].map(i=>Promise.all([get('visitor'+i+'.bin','arrayBuffer'),get('visitor'+i+'.json','json')]))]);
 return [one,two].map(([b,meta],i)=>visitor(i,b,meta))
}
function visitor(i,buffer,meta){
 const root=group(),parts=[];
 let off=0;
 const material=(map,c,spec,shine,extras={})=>new T.MeshPhongMaterial({map:maps[map],color:c,specular:spec,shininess:shine,...extras});
 const mats={
  skin:material('skin'+i,0xfff8f6,0x282022,20),
  shirt:material('fabric'+i,i?0x61918b:0xefa83f,0x131312,8,{normalMap:maps['fold'+i],normalScale:new T.Vector2(.95,.95),side:T.DoubleSide}),
  hair:material('curl'+i,0x614337,0x171413,12,{alphaTest:.3,side:T.DoubleSide}),
  eyes:material('iris',0xfffff4,0x998475,47),
  brow:material('brow',0x392121,0x080808,4,{alphaTest:.21,side:T.DoubleSide}),
  lash:material('lash',0x231817,0x060606,5,{alphaTest:.3,side:T.DoubleSide})
 };
 for(const [kind,n,indexCount] of meta){
  const a=new Int16Array(buffer,off,n*20);off+=n*40;
  const geo=new T.BufferGeometry();
  function field(k,width=3){
   const out=new Float32Array(n*width);
   for(let v=0;v<n;v++)for(let j=0;j<width;j++)out[v*width+j]=a[v*20+k+j]/14000;
   return new T.BufferAttribute(out,width)
  }
  geo.setIndex(new T.BufferAttribute(new Uint16Array(buffer,off,indexCount),1));off+=indexCount*2;
  geo.setAttribute('position',field(0));geo.setAttribute('normal',field(9));geo.setAttribute('uv',field(18,2));
  geo.morphAttributes.position=[field(3),field(6)];
  geo.morphAttributes.normal=[field(12),field(15)];
  const m=mesh(root,geo,mats[kind]);parts.push(m);
  if(kind==='lash'||kind==='hair'||kind==='brow')m.castShadow=false;
  if(kind==='shirt'){
   const pos=geo.attributes.position,colors=[];
   for(let v=0;v<n;v++){
    const y=pos.getY(v),x=pos.getX(v),height=i?1.473:1.383;
    const c=new T.Color(y<(i?1.01:.939)?0x344659:0xffffff);
    if(y>1.07)c.multiplyScalar(.9+.08*Math.sin(y*59+x*5)*Math.min(1,Math.abs(x)*8)+.018*Math.cos(y*202-x*91));
    if(y<(i?1.01:.939))c.r*=.47;
    colors.push(c.r,c.g,c.b)
   }
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));m.material.vertexColors=true
  }
 }
 const ear=group(root,0,i?1.525:1.416,0);
 if(i){
  const cap=group(ear,0,.169,.052);cap.rotation.y=-.095;
  const canvas=new T.MeshPhongMaterial({color:0x202633,shininess:7,specular:0x1b1812,side:T.DoubleSide});
  const g=new T.SphereGeometry(1,36,20,0,2*PI,0,PI*.52);
  const dome=mesh(cap,g,canvas);dome.scale.set(.087,.101,.109);
  for(let m=0;m<6;m++){
   const angle=m*PI/3;
   path(cap,Array.from({length:9},(_,l)=>[.087*Math.sin(l*.196)*Math.sin(angle),.101*Math.cos(l*.196),.109*Math.sin(l*.196)*Math.cos(angle)]),.00083,'#404352',4)
  }
  const visor=ell(cap,0,.003,.103,.081,.004,.082,canvas,40);
  visor.geometry=visor.geometry.clone();
  const v=visor.geometry.attributes.position;
  for(let k=0;k<v.count;k++)v.setY(k,v.getY(k)-4.1*v.getX(k)**2);
  visor.geometry.computeVertexNormals();visor.rotation.x=.067;
  ell(cap,0,.102,0,.008,.004,.008,canvas);
  batch(cap)
 }
 if(!i)for(const s of [-1,1])torus(ear,.077*s,.096,.052,.018,.00168,new T.MeshPhongMaterial({color:0xcf9949,specular:0xffd68a,shininess:40})).rotation.y=s*.54;
 soft(root,0,.012,0,.9,.69,.63);
 return {root,pose(time,{wave,nod,take}){
  const idle=Math.sin(time*1.95+i)*Math.min(1,time)*(1-take);
  root.rotation.y=-.068*(1-take)+idle*.017;
  root.rotation.z=.008*idle;
  root.position.y=.003*idle;
  const tip=nod/.185+.13*(1-take)+.08*wave;
  for(const m of parts){m.morphTargetInfluences[0]=take;m.morphTargetInfluences[1]=tip}
  ear.rotation.x=tip*.185
 }}
}
