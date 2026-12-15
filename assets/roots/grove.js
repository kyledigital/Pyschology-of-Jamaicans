import * as T from '../probox3d/vendor/three.module.js';
export {T};
export const {cos,sin,PI,sqrt,pow,abs,max,min}=Math,TAU=PI*2;
export const clamp=(x,a,b)=>min(b,max(a,x)), V=(x,y,z)=>new T.Vector3(x,y,z);
let seed=21;
export const rng=()=>((seed=seed*16807%2147483647)/2147483647);
export function group(p,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);p?.add(g);return g
}
export function load(key){
 const url=new URL(key.startsWith('.')?key:'../jelly3d/'+key+'.webp',import.meta.url);
 return new T.TextureLoader().loadAsync(url.href).then(tex=>texSetup(tex))
}
function texSetup(t){
 t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t
}
export function drawTex(n,m,draw){
 const c=document.createElement('canvas');c.width=n;c.height=m;
 draw(c.getContext('2d'),n,m);return texSetup(new T.CanvasTexture(c))
}
export const mat=(color,map=null,params={})=>new T.MeshLambertMaterial({map,color,side:T.DoubleSide,...params});
export function mesh(p,g,m,x=0,y=0,z=0){
 const o=new T.Mesh(g,typeof m==='number'?mat(m):m);
 o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o
}
export function ell(p,x,y,z,a,b,c,m,n=12){
 const e=mesh(p,new T.SphereGeometry(1,n,max(5,n*.62|0)),m,x,y,z);e.scale.set(a,b,c);return e
}
export function rod(p,a,b,r,m,R=r,n=8){
 const v=V(...a),t=V(...b),u=t.clone().sub(v);
 const e=mesh(p,new T.CylinderGeometry(R,r,u.length(),n),m);
 e.position.copy(v.lerp(t,.5));e.quaternion.setFromUnitVectors(V(0,1,0),u.normalize());return e
}
export function ring(p,x,y,z,r,s,m,n=28){
 const e=mesh(p,new T.TorusGeometry(r,s,6,n),m,x,y,z);e.rotation.x=PI*.5;return e
}
export function surface(p,w,h,fn,m,repeat=1,ry=1){
 const v=[],uv=[],ix=[];
 for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
  const a=i/w,b=j/h;v.push(...fn(a,b));uv.push(a*repeat,b*ry);
  if(i*j){const k=(w+1)*j+i;ix.push(k-w-2,k-1,k,k,k-w-1,k-w-2)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return mesh(p,g,m)
}
// Merge static detail by texture, baking tint and transforms once.
export function batch(root){
 root.updateWorldMatrix(true,true);
 const inv=root.matrixWorld.clone().invert(),data=new Map(),base=new Set(),mats=new Set();
 root.traverse(o=>{
  if(!o.isMesh)return;
  const m=o.material,key=(m.map?.uuid||'solid')+'_'+o.castShadow;
  if(!data.has(key))data.set(key,{pos:[],uv:[],normal:[],color:[],ix:[],m,cast:o.castShadow});
  const b=data.get(key),g=o.geometry.clone(),count=b.pos.length/3;
  g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));
  const a=g.attributes;
  for(let i=0;i<a.position.count;i++){
   b.pos.push(a.position.getX(i),a.position.getY(i),a.position.getZ(i));
   b.normal.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));
   b.uv.push(a.uv.getX(i),a.uv.getY(i));b.color.push(m.color.r,m.color.g,m.color.b);
  }
  for(let i=0;i<(g.index?.count||a.position.count);i++)b.ix.push((g.index?g.index.getX(i):i)+count);
  g.dispose();base.add(o.geometry);mats.add(m)
 });
 root.clear();
 for(const b of data.values()){
  const g=new T.BufferGeometry();
  for(const [k,d,n] of [['position',b.pos,3],['color',b.color,3],['uv',b.uv,2],['normal',b.normal,3]])g.setAttribute(k,new T.Float32BufferAttribute(d,n));
  g.setIndex(b.ix);const m=b.m.clone();m.vertexColors=true;m.color.set(0xffffff);
  mesh(root,g,m).castShadow=b.cast;
 }
 base.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());return root
}
function clay(c,w,h){
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#622f1b');g.addColorStop(.46,'#c47748');g.addColorStop(.87,'#cd8157');g.addColorStop(1,'#9a4822');
 c.fillStyle=g;c.fillRect(0,0,w,h);
 for(let i=0;i<13000;i++){
  c.fillStyle=i%2?'#441e122c':'#fff2bc34';c.fillRect(rng()*w,rng()*h,1.5,.5+rng()*1.3)
 }
}
function fibre(c,w,h,roof){
 c.fillStyle=roof?'#846031':'#a76b43';c.fillRect(0,0,w,h);
 for(let i=0;i<14000;i++){
  const x=rng()*w,y=rng()*h;
  c.strokeStyle=(roof?['#35190856','#7c491d77','#efbc6888','#ffe49b66']:['#76351555','#fff0c947','#4d261f59'])[i%(roof?4:3)];
  c.lineWidth=rng()*2+.3;c.beginPath();c.moveTo(x,y);
  c.lineTo(x+5*rng()-2.5,y+rng()*h*.48);c.stroke()
 }
 if(roof)for(let i=0;i<4;i++){
  const y=i*h/4;const g=c.createLinearGradient(0,y,0,y+h/4);
  g.addColorStop(0,'#2013079a');g.addColorStop(.35,'#25130433');g.addColorStop(1,'#fff8af1c');
  c.fillStyle=g;c.fillRect(0,y,w,h/4)
 }
}
export function fabric(c,w,h){
 c.fillStyle='#ebd09c';c.fillRect(0,0,w,h);
 for(let i=0;i<w;i+=3){c.fillStyle=i%2?'#6d410c44':'#fffde069';c.fillRect(i,0,1,h);c.fillRect(0,i,w,1)}
 for(const y of [6,h-51]){
  c.fillStyle='#993e1d';c.fillRect(0,y,w,43);c.fillStyle='#351e15';c.fillRect(0,y+6,w,31);
  for(let x=0;x<=w;x+=32){
   c.save();c.translate(x,y+22);c.rotate(.785);c.fillStyle='#ebc37b';c.fillRect(-9,-9,18,18);c.fillStyle='#9f4321';c.fillRect(-4,-4,8,8);c.restore()
  }
 }
}
export function materials(tex){
 const fronds=drawTex(512,256,(c,w,h)=>{
  for(let i=0;i<58;i++)for(const s of [-1,1]){
   const x=i*7.9,len=115*pow(sin(PI*(i+1)/60),.55)*(.58+rng()*.42);
   c.fillStyle=['#547027','#78912e','#b1b443','#6f8f3b','#8aab47'][i%5];c.beginPath();c.moveTo(x,128);
   c.quadraticCurveTo(x+13,128+s*len*.78,x+len*.54,128+s*len);
   c.quadraticCurveTo(x+22,128+s*len*.68,x+12,128);c.fill()
  }
  c.fillStyle='#b9b65b';c.fillRect(0,126,496,4)
 });
 const broad=drawTex(128,256,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#436223');g.addColorStop(.5,'#97b83c');g.addColorStop(1,'#213823');c.fillStyle=g;
  c.beginPath();c.moveTo(64,0);c.bezierCurveTo(138,58,130,187,64,256);c.bezierCurveTo(-6,192,-20,50,64,0);c.fill();c.clip();
  for(let j=0;j<255;j+=3){c.strokeStyle=j%2?'#ffd75b6e':'#33331155';c.beginPath();c.moveTo(0,j-38);c.lineTo(64,j);c.lineTo(w,j-38);c.stroke()}
  c.fillStyle='#c8bb66';c.fillRect(63,0,2,256)
 });
 const smoke=drawTex(128,128,c=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'white');g.addColorStop(.55,'#ffffff69');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)});
 return {smoke,fronds,broad,bark:mat(0xe3c798,tex.bark),wood:mat(0xcf9366,tex.timber),fiber:mat(0xffffff,drawTex(512,512,(...a)=>fibre(...a,true))),reed:mat(0x96512e),line:mat(0xc2955d),clay:mat(0xffc1a1,drawTex(256,256,clay)),fabric:mat(0xffffff,drawTex(512,256,fabric)),rock:mat(0xc6bbaa,tex.gravel),earth:mat(0xad7643,tex.leaves)}
}
export function pot(p,m,x=0,y=0,z=0,merge=true){
 const g=group(p,x,y,z);
 const path=[[.001,.012],[.10,.01],[.147,.044],[.166,.135],[.146,.204],[.089,.251],[.091,.278],[.111,.29],[.088,.292],[.074,.264],[.067,.237],[.002,.165]];
 mesh(g,new T.LatheGeometry(path.map(q=>new T.Vector2(...q)),32),m.clay);
 for(const h of [.19,.202,.21])ring(g,0,h,0,.154-(h-.19)*.54,.004,0x58281a);
 ring(g,0,.289,0,.101,.01,0x6e3219);
 return merge?batch(g):g
}
