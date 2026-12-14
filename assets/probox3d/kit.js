/* Metres. +Y is up, -Z is down the route. Fixed detail is batched once, moving
   joints and the road are modelled independently. All art is made in this folder. */
import * as T from './vendor/three.module.js';
export {T};
export const {sin,cos,PI,abs,max,min,sqrt,pow,atan2}=Math,TAU=PI*2;
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
export const ease=x=>(x=clamp(x),x*x*(3-2*x)),ramp=(x,a,b)=>ease((x-a)/(b-a));
export const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
export const pick=(rnd,list)=>list[Math.floor(rnd()*list.length)];
export const vec=(...p)=>new T.Vector3(...p);
export function group(parent,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);if(parent)parent.add(g);return g
}
const geometries=new Map(),solids=new Map(),flatColors=new Map();
const memo=(k,fn)=>{if(!geometries.has(k))geometries.set(k,fn());return geometries.get(k)};
const cube=memo('box',()=>new T.BoxGeometry()),panel=memo('quad',()=>new T.PlaneGeometry());
const axisY=vec(0,1,0),dir=vec();
export function mat(c){
 if(c?.isMaterial)return c;
 if(!solids.has(c)){
  const basic=typeof c==='string'&&c[0]==='!';
  const m=basic?new T.MeshBasicMaterial({color:c.slice(1)}):new T.MeshLambertMaterial({color:c});
  m.userData.palette=basic?'basic':'matte';solids.set(c,m)
 }
 return solids.get(c)
}
export function mesh(p,geometry,c,x=0,y=0,z=0){
 const o=new T.Mesh(geometry,mat(c));o.position.set(x,y,z);
 o.castShadow=o.receiveShadow=!o.material.transparent&&!o.material.isMeshBasicMaterial;
 if(p)p.add(o);return o
}
export function box(p,x,y,z,w,h,d,col){
 const o=mesh(p,cube,col,x,y,z);o.scale.set(w,h,d);return o
}
export function plane(p,x,y,z,w,h,col,ry=0,rx=0){
 const o=mesh(p,panel,col,x,y,z);o.scale.set(w,h,1);o.rotation.set(rx,ry,0,'YXZ');o.castShadow=false;return o
}
export function ell(p,x,y,z,w,h,d,col,n=12,v=0){
 v=v||Math.max(5,Math.floor(n*.64));
 const geo=memo('e'+n+'-'+v,()=>new T.SphereGeometry(1,n,v));
 const o=mesh(p,geo,col,x,y,z);o.scale.set(w,h,d);return o
}
export function low(p,x,y,z,w,h,d,col,n=0){
 const geo=memo('l'+n,()=>new T.IcosahedronGeometry(1,n));
 const o=mesh(p,geo,col,x,y,z);o.scale.set(w,h,d);return o
}
export function cyl(p,x,y,z,t,b,h,col,n=12,open=false){
 const ratio=t/b;
 const geo=memo('c'+n+'-'+ratio.toFixed(3)+open,()=>new T.CylinderGeometry(ratio,1,1,n,1,open));
 const o=mesh(p,geo,col,x,y,z);o.scale.set(b,h,b);return o
}
export function rod(p,a,b,r,c,end=r,n=9){
 dir.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const len=dir.length();
 const o=cyl(p,(b[0]+a[0])/2,(b[1]+a[1])/2,(b[2]+a[2])/2,end,r,len||.0001,c,n);
 if(len)o.quaternion.setFromUnitVectors(axisY,dir.multiplyScalar(1/len));return o
}
export function torus(p,x,y,z,r,t,c,n=24,k=6){
 const geo=memo('t'+n+'-'+k+'-'+(t/r).toFixed(4),()=>new T.TorusGeometry(1,t/r,k,n));
 const o=mesh(p,geo,c,x,y,z);o.scale.setScalar(r);return o
}
export function path(p,pts,r,col,n=6,closed=false,steps){
 const line=new T.CatmullRomCurve3(pts.map(pt=>vec(...pt)),closed);
 const geo=new T.TubeGeometry(line,steps||pts.length*3,r,n,closed);
 return mesh(p,geo,col)
}
// Rounded boxes are divided at the fillet only. Flat surfaces keep a constant normal.
export function round(p,x,y,z,w,h,d,r,c,steps=2){
 r=Math.max(.00001,Math.min(w*.498,h*.498,d*.498,r));
 const key='r'+[w,h,d,r,steps].map(n=>n.toFixed(4)).join('/');
 const geo=memo(key,()=>{
  const s=steps*2+1,g=new T.BoxGeometry(1,1,1,s,s,s),pos=g.attributes.position,norm=g.attributes.normal;
  const inner=vec(w/2-r,h/2-r,d/2-r);
  const v=vec(),bn=vec(),bnorm=vec();
  for(let i=0;i<pos.count;i++){
   v.fromBufferAttribute(pos,i);bn.copy(v).multiplyScalar(s);
   for(const a of ['x','y','z'])bn[a]=Math.sign(bn[a])*Math.max(0,(Math.abs(bn[a])-1)/(s-1));
   bnorm.copy(bn).normalize();
   for(const a of ['x','y','z'])v[a]=inner[a]*Math.sign(v[a])+r*bnorm[a];
   pos.setXYZ(i,v.x,v.y,v.z);norm.setXYZ(i,bnorm.x,bnorm.y,bnorm.z)
  }
  return g
 });
 return mesh(p,geo,c,x,y,z)
}
export function geometry(pos,index,uv,norm,color){
 const g=new T.BufferGeometry();
 for(const [name,a,size] of [['position',pos,3],['uv',uv,2],['normal',norm,3],['color',color,3]])
  if(a)g.setAttribute(name,new T.Float32BufferAttribute(a,size));
 if(index)g.setIndex(index);
 if(!norm)g.computeVertexNormals();
 return g
}
// The four corners go around the edge. Default UV begins at the bottom left.
export function quad(p,pts,c,flip=false,uv){
 return mesh(p,geometry(pts.flat(),flip?[0,2,1,0,3,2]:[0,1,2,0,2,3],uv||[0,0,1,0,1,1,0,1]),c)
}
export function surface(p,rows,c,flip=false,close=false){
 const n=rows[0].length,pos=[],idx=[],uv=[];
 rows.forEach((row,j)=>row.forEach((pt,i)=>{
  pos.push(...pt);uv.push(i/(n-1),j/(rows.length-1));
  if(j+1<rows.length&&(i+1<n||close)){
   const v=j*n+i,w=j*n+(i+1)%n;
   if(flip)idx.push(v,v+n,w,w,v+n,w+n);else idx.push(v,w,v+n,w,w+n,v+n)
  }
 }));
 return mesh(p,geometry(pos,idx,uv),c)
}
// Section through a solid at each height [y, half-width, half-depth, centre z, centre x].
export function profile(p,levels,c,n=14,expo=1){
 const section=([y,w,d,z=0,x=0])=>Array.from({length:n},(_,i)=>{
  const a=i*TAU/n,k=v=>Math.sign(v)*pow(abs(v),expo);
  return [x+w*k(sin(a)),y,z+d*k(cos(a))]
 });
 const start=levels[0],end=levels.at(-1);
 const rows=[[start[0],.00001,.00001,start[3],start[4]],...levels,[end[0],.00001,.00001,end[3],end[4]]].map(section);
 return surface(p,rows,c,false,true)
}
export function canvas(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 paint?.(c.getContext('2d'),w,h);return c
}
export function texture(c,repeat=false,anisotropy=4){
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
 if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;
 t.anisotropy=anisotropy;return t
}
export function print(c,msg,x,y,size,ink,room,font='ANHead',weight=900){
 c.fillStyle=ink;c.font=weight+' '+size+'px '+font+',sans-serif';c.textAlign='center';c.textBaseline='middle';
 c.fillText(msg,x,y,room)
}
const signs=new Map();
export function ink(key,w,h,fn,unlit=false,mask=false){
 if(!signs.has(key)){
  const m=new (unlit?T.MeshBasicMaterial:T.MeshLambertMaterial)({map:texture(canvas(w,h,fn)),alphaTest:mask?.38:0});
  signs.set(key,m)
 }
 return signs.get(key)
}
export function label(msg,bg,fg,ratio=4,lit=false){
 const w=512,h=Math.round(w/ratio);
 return ink('t'+msg+fg+bg+ratio+lit,w,h,(a,w,h)=>{
  if(bg){a.fillStyle=bg;a.fillRect(0,0,w,h)}
  print(a,msg,w*.5,h*.47,h*.94,fg,w*.93)
 },lit,!bg)
}
export function flag(a,x,y,w,h){
 a.fillStyle='#0b1718';a.fillRect(x,y,w,h);a.fillStyle='#109055';
 a.beginPath();a.moveTo(x,y);a.lineTo(x+w/2,y+h/2);a.lineTo(x+w,y);a.closePath();a.fill();
 a.beginPath();a.moveTo(x,y+h);a.lineTo(x+w/2,y+h/2);a.lineTo(x+w,y+h);a.closePath();a.fill();
 a.save();a.beginPath();a.rect(x,y,w,h);a.clip();a.strokeStyle='#ffcd29';a.lineWidth=h*.145;
 a.beginPath();a.moveTo(x,y);a.lineTo(x+w,y+h);a.moveTo(x+w,y);a.lineTo(x,y+h);a.stroke();a.restore()
}
export function checkers(a,x,y,w,h,n,bg='#fcf7dd',fg='#121e23'){
 const row=h/2;a.fillStyle=bg;a.fillRect(x,y,w,h);a.fillStyle=fg;
 for(let j=0;j<n;j++)a.fillRect(x+w*j/n,y+row*(j%2),w/n+.12,row)
}
export function soft(p,x,y,z,w,h,alpha=.59,c='#170e20',shape=2){
 const key='shade'+alpha+c+shape;
 if(!signs.has(key)){
  const tex=texture(canvas(96,96,(a,s)=>{
   const img=a.createImageData(s,s);
   for(let j=0;j<s;j++)for(let i=0;i<s;i++){
    const u=abs((i+.5)*2/s-1),v=abs((j+.5)*2/s-1);
    const d=pow(pow(u,shape)+pow(v,shape),1/shape);
    img.data.set([255,255,255,Math.round(255*(1-ramp(d,.25,1)))],(i+j*s)*4)
   }
   a.putImageData(img,0,0)
  }));
  signs.set(key,new T.MeshBasicMaterial({map:tex,opacity:alpha,color:c,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
 }
 const o=plane(p,x,y,z,w,h,signs.get(key),0,-PI/2);o.renderOrder=1;return o
}
export function glow(p,x,y,z,r,c,alpha=.35,h=r){
 const k='glow'+c+alpha;
 if(!signs.has(k)){
  const map=texture(canvas(64,64,a=>{
   const g=a.createRadialGradient(32,32,0,32,32,32);
   for(const [u,opacity] of [[0,1],[.12,.56],[.38,.13],[.76,.025],[1,0]])g.addColorStop(u,'rgba(255,255,255,'+opacity+')');
   a.fillStyle=g;a.fillRect(0,0,64,64)
  }));
  signs.set(k,new T.SpriteMaterial({color:c,map,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:alpha}))
 }
 const s=new T.Sprite(signs.get(k));s.scale.set(r,h,1);s.position.set(x,y,z);p.add(s);return s
}
// Combine material-compatible surfaces in object space. This keeps a detailed block
// of buildings or a moving wheel at one draw call per finish, independent of colour.
const rel=new T.Matrix4(),nm=new T.Matrix3(),q=vec(),rgb=vec();
export function batch(root,exclude=[]){
 const skip=new Set(exclude),buckets=new Map();
 root.updateWorldMatrix(true,true);const inv=root.matrixWorld.clone().invert();
 function collect(o){
  if(skip.has(o)||!o.visible)return;
  const m=o.material;
  if(o.isMesh&&m&&!Array.isArray(m)&&!m.transparent&&!o.isInstancedMesh&&o.geometry.attributes.normal){
   const key=m.userData.palette||m.id;
   if(!buckets.has(key))buckets.set(key,[]);
   buckets.get(key).push(o)
  }
  o.children.forEach(collect)
 }
 collect(root);
 for(const [key,items] of buckets){
  if(items.length<2)continue;
  const pal=typeof key==='string';
  let vs=0,ns=0;
  for(const o of items){const g=o.geometry;vs+=g.attributes.position.count;ns+=g.index?.count||g.attributes.position.count}
  const pos=new Float32Array(3*vs),norm=new Float32Array(3*vs),col=pal?new Float32Array(3*vs):null,uv=pal?null:new Float32Array(2*vs),idx=vs>65534?new Uint32Array(ns):new Uint16Array(ns);
  let v=0,k=0;
  for(const o of items){
   const g=o.geometry,m=o.material,{position:p,normal:n,color:vc,uv:tex}=g.attributes;
   rel.multiplyMatrices(inv,o.matrixWorld);nm.getNormalMatrix(rel);
   const neg=rel.determinant()<0;
   for(let i=0,len=g.index?.count||p.count;i<len;i+=3){
    const a=g.index?g.index.getX(i):i,b=g.index?g.index.getX(i+1):i+1,d=g.index?g.index.getX(i+2):i+2;
    idx[k++]=v+a;idx[k++]=v+(neg?d:b);idx[k++]=v+(neg?b:d)
   }
   for(let i=0;i<p.count;i++,v++){
    q.fromBufferAttribute(p,i).applyMatrix4(rel).toArray(pos,v*3);
    q.fromBufferAttribute(n,i).applyNormalMatrix(nm).toArray(norm,v*3);
    if(pal){
     rgb.set(m.color.r,m.color.g,m.color.b);
     if(vc){rgb.x*=vc.getX(i);rgb.y*=vc.getY(i);rgb.z*=vc.getZ(i)}
     rgb.toArray(col,v*3)
    }else if(tex){uv[2*v]=tex.getX(i);uv[2*v+1]=tex.getY(i)}
   }
   o.removeFromParent()
  }
  let material=items[0].material;
  if(pal){
   if(!flatColors.has(key)){
    const M=key==='basic'?T.MeshBasicMaterial:T.MeshLambertMaterial;
    const m=new M({vertexColors:true});m.userData.palette=key;flatColors.set(key,m)
   }
   material=flatColors.get(key)
  }
  const g=new T.BufferGeometry();
  for(const [name,data,sz] of [['position',pos,3],['normal',norm,3],['uv',uv,2],['color',col,3]])if(data)g.setAttribute(name,new T.BufferAttribute(data,sz));
  g.setIndex(new T.BufferAttribute(idx,1));g.userData.packed=true;
  const o=mesh(root,g,material);o.castShadow=items.some(e=>e.castShadow);o.receiveShadow=items.some(e=>e.receiveShadow)
 }
 function prune(g){for(const n of [...g.children])if(!skip.has(n)&&n.isGroup){prune(n);if(!n.children.length)g.remove(n)}}
 prune(root);return root
}
export function shadow(p,cast,receive=true){p.traverse(o=>{if(o.isMesh){o.castShadow=cast&&!o.material.transparent;o.receiveShadow=receive}});return p}
