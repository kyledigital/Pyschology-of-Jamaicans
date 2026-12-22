// Small geometry toolkit. Build the shapes once and bake rigid pieces together.
// Coordinates in metres. A player looks down local +Z.
import * as T from '../probox3d/vendor/three.module.js';
export { T };
export const pi = Math.PI, V = (x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const clamp = x=>Math.max(0,Math.min(1,x));
export const smooth = x=>(x=clamp(x),x*x*(3-2*x));
export const mix = (a,b,t)=>a+(b-a)*t;
export const group = (parent,x=0,y=0,z=0)=>{
  const g=new T.Group(); g.position.set(x,y,z);parent?.add(g);return g;
};
export function seeded(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
export function texture(w,h,paint){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  paint(canvas.getContext('2d'),w,h);
  const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;
  t.anisotropy=4;return t;
}
export const sign=(parent,map,w,h,x,y,z,opacity=false)=>{
  const mat=new T.MeshLambertMaterial({map,transparent:opacity,depthWrite:!opacity,side:T.DoubleSide});
  return mesh(parent,new T.PlaneGeometry(w,h),mat,x,y,z);
};
const materials=new Map();
const material=c=>{
  if(c.isMaterial)return c;
  if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c}));
  return materials.get(c);
};
export function mesh(parent,geometry,c,x=0,y=0,z=0){
  const m=new T.Mesh(geometry,material(c));m.position.set(x,y,z);parent.add(m);return m;
}
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,14,10),small=new T.SphereGeometry(1,8,6);
export function box(p,c,x,y,z,w,h,d){
  const m=mesh(p,cube,c,x,y,z);m.scale.set(w,h,d);return m;
}
export function egg(p,c,x,y,z,rx,ry,rz,detail=false){
  const m=mesh(p,detail?sphere:small,c,x,y,z);m.scale.set(rx,ry,rz);return m;
}
const axis=V(0,1,0),mid=new T.Vector3(),geo=new T.CylinderGeometry(1,1,1,8);
export function rod(p,c,a,b,r){
  const d=V(...b).sub(V(...a)),m=mesh(p,geo,c);
  m.position.copy(mid.set(...a).addScaledVector(d,.5));
  m.scale.set(r,d.length(),r);
  m.quaternion.setFromUnitVectors(axis,d.normalize());return m;
}
export function line(p,c,points,r,segments=12,n=6){
  return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>V(...a))),segments,r,n,false),c);
}
// Contour rings from bottom to top: height, width and depth radii, local Z, local X.
export function form(p,c,rings,n=16){
  const points=[],indices=[],uv=[];
  rings.forEach(([y,w,d=w,z=0,x=0],i)=>{
    for(let j=0;j<n;j++){
      const a=j/n*pi*2,o=i*n+j,next=i*n+(j+1)%n;
      points.push(x+w*Math.sin(a),y,z+d*Math.cos(a));uv.push(j/n,i/(rings.length-1));
      if(i)indices.push(o-n,next-n,o,next-n,next,o);
    }
  });
  for(let j=1,o=(rings.length-1)*n;j<n-1;j++)indices.push(0,j+1,j,o,o+j,o+j+1);
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geom.setIndex(indices);geom.computeVertexNormals();return mesh(p,geom,c);
}
const batchMaterial=new T.MeshLambertMaterial({vertexColors:true});
export function bake(p,shadows=false){
  const positions=[],normals=[],colors=[],indices=[],parts=[],v=V(),normalMatrix=new T.Matrix3();
  p.updateWorldMatrix(true,true);
  const inverse=p.matrixWorld.clone().invert();
  p.traverse(node=>{
    if(!node.isMesh||node.material.map||node.material.vertexColors||node.material.transparent)return;
    const {geometry:g,material:m}=node, {position,normal}=g.attributes;
    const matrix=inverse.clone().multiply(node.matrixWorld);
    normalMatrix.getNormalMatrix(matrix);
    const start=positions.length/3;
    for(let i=0;i<position.count;i++){
      v.fromBufferAttribute(position,i).applyMatrix4(matrix);
      positions.push(v.x,v.y,v.z);
      v.fromBufferAttribute(normal,i).applyNormalMatrix(normalMatrix);
      normals.push(v.x,v.y,v.z);colors.push(m.color.r,m.color.g,m.color.b);
    }
    if(g.index)for(const i of g.index.array)indices.push(i+start);
    else for(let i=0;i<position.count;i++)indices.push(i+start);
    parts.push(node);
  });
  parts.forEach(m=>m.removeFromParent());
  if(!parts.length)return;
  const g=new T.BufferGeometry();
  for(const [name,data] of Object.entries({position:positions,normal:normals,color:colors}))
    g.setAttribute(name,new T.Float32BufferAttribute(data,3));
  g.setIndex(indices);
  const m=mesh(p,g,batchMaterial);
  m.castShadow=shadows;return m;
}
const shade=texture(64,64,c=>{
  const g=c.createRadialGradient(32,32,2,32,32,32);
  g.addColorStop(0,'#fff');g.addColorStop(.5,'#ffffff74');g.addColorStop(1,'#ffffff00');
  c.fillStyle=g;c.fillRect(0,0,64,64);
});
export function shadow(p,x,z,w,d,opacity=.75){
  const m=mesh(p,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({
    color:0x39132a,map:shade,transparent:true,depthWrite:false,opacity
  }),x,.009,z);
  m.rotation.x=-pi/2;return m;
}
