// Original low-poly wooden sailing ship. The fittings suggest a period, not a reconstruction.
import * as T from '../probox3d/vendor/three.module.js';
export function makeCaravel(){
 const group=new T.Group(), entries=new Map();
 let seed=937;
 const rand=()=> (seed=(seed*16807)%2147483647)/2147483647;
 const mat=color=>new T.MeshStandardMaterial({color,roughness:.87,side:T.DoubleSide});
 const rope=mat(0x332421),wood=mat(0x4d2615),trim=mat(0xbd8749),stripe=mat(0x183433),seal=mat(0x8b3321),edge=mat(0xffe1a7),seam=mat(0xab865d);
 function canvasTexture(kind){
  const c=document.createElement('canvas');c.width=512;c.height=256;const ctx=c.getContext('2d');
  ctx.fillStyle=kind==='sail'?'#f6e5c0':'#b57841';ctx.fillRect(0,0,512,256);
  if(kind==='sail'){
   for(let i=0;i<512;i+=32){
    ctx.fillStyle='rgba(120,73,42,'+(.04+rand()*.1)+')';ctx.fillRect(i,0,32,256);
    ctx.fillStyle='#896b4761';ctx.fillRect(i,0,1.5,256);ctx.fillStyle='#fffbe578';ctx.fillRect(i+2,0,1.5,256)
   }
   for(let i=0;i<12000;i++){ctx.fillStyle=i%3?'#80502112':'#fff8db26';ctx.fillRect(rand()*512,rand()*256,rand()*2,rand()*1.8)}
   [16,99,230].forEach(j=>{ctx.fillStyle='#9c7c596c';ctx.fillRect(0,j,512,1.8)});
  }else{
   for(let j=0;j<256;j+=16){
    ctx.fillStyle='rgba(49,25,12,'+(.05+rand()*.31)+')';ctx.fillRect(0,j,512,16);ctx.fillStyle='#3f231a';ctx.fillRect(0,j,512,1.9);
    ctx.fillRect(20+rand()*480,j,1,16);
   }
   for(let i=0;i<2500;i++){ctx.fillStyle=i%3?'#310e0c22':'#f4d18e32';ctx.fillRect(rand()*512,rand()*256,rand()*60,rand()*1.4)}
  }
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;return tex
 }
 const planks=mat(0xffffff),cloth=mat(0xffffff);planks.map=canvasTexture('deck');cloth.map=canvasTexture('sail');
 // Batch all static geometry by material, with local UVs retained.
 function add(g,m){
  if(g.index){const old=g;g=g.toNonIndexed();old.dispose()}
  if(!entries.has(m))entries.set(m,{p:[],n:[],uv:[]});
  const b=entries.get(m);b.p.push(...g.attributes.position.array);b.n.push(...g.attributes.normal.array);b.uv.push(...g.attributes.uv.array);g.dispose()
 }
 function stick(a,b,r,m,end=r){
  const v=new T.Vector3(...a),t=new T.Vector3(...b),axis=t.clone().sub(v);
  const g=new T.CylinderGeometry(end,r,axis.length(),r>.022?9:5);
  const center=t.add(v).multiplyScalar(.5);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize())).translate(...center.toArray());add(g,m)
 }
 function box(x,y,z,w,h,d,m){add(new T.BoxGeometry(w,h,d).translate(x,y,z),m)}
 function grid(n,h,fn,m){
  const pts=[],uv=[],indices=[];
  for(let j=0;j<=h;j++)for(let i=0;i<=n;i++){
   const u=i/n,v=j/h;pts.push(...fn(u,v));uv.push(u,1-v);
   if(i*j){const a=j*(n+1)+i;indices.push(a-n-2,a-n-1,a,a,a-1,a-n-2)}
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();add(geo,m)
 }
 function chain(fn,n,r,m){let prev=fn(0);for(let i=1;i<=n;i++){const at=fn(i/n);stick(prev,at,r,m);prev=at}}
 const width=t=>.705*Math.pow(Math.max(.0001,Math.sin(t*2.72)),.73)+.029;
 const rim=t=>.53+.19*Math.pow(2*t-1,2)+.28*Math.pow(t,7),z=t=>-2.42+4.55*t;
 const shell=(t,v,sign)=>[sign*width(t)*(.35+.66*Math.sin(v*1.86)), -.46+(rim(t)+.46)*v,z(t)+(.5-t)*.63*(1-v)];
 for(const sign of [-1,1]){
  grid(31,9,(u,v)=>shell(u,v,sign),planks);
  for(const [v,m,r] of [[.5,wood,.046],[.73,wood,.048],[.86,trim,.022],[1,wood,.055]])chain(t=>shell(t,v,sign),25,r,m);
  for(const [i,m] of [[.04,stripe],[.16,trim]])chain(t=>[sign*width(t)*.985,rim(t)+i,z(t)],25,.026,m);
  for(let i=0;i<=20;i++){
   const t=i/20;stick(shell(t,1,sign),[sign*width(t)*.985,rim(t)+.16,z(t)],.018,wood)
  }
 }
 grid(28,3,(u,v)=>[width(u)*(v*2-1)*.99,rim(u)-.018,z(u)],planks);
 grid(1,9,(u,v)=>[(2*u-1)*shell(1,v,1)[0],shell(1,v,1)[1],shell(1,v,1)[2]],planks);
 // Raised stern and forecastle.
 box(0,1,1.57,.95,.35,.98,planks);box(0,1.18,1.57,1.18,.058,1.12,planks);
 for(const x of [-.55,.55]){
  box(x,1.255,1.57,.055,.18,1.12,stripe);box(x,1.36,1.57,.065,.035,1.14,trim);
  for(let i=0;i<5;i++)box(x,1.27,1.1+.24*i,.06,.19,.032,wood);
 }
 box(0,1.25,2.092,1.17,.22,.065,stripe);box(0,1.37,2.092,1.21,.04,.075,trim);
 for(const x of [-.32,0,.32]){
  box(x,.96,2.08,.21,.19,.041,wood);box(x,.96,2.105,.15,.13,.012,trim);
  box(x,.96,2.12,.013,.14,.02,wood);box(x,.96,2.12,.16,.012,.02,wood)
 }
 stick([0,.56,-1.45],[0,1.29,-3.58],.05,wood,.028);
 stick([0,.075,-2.16],[0,1,-2.48],.06,wood);
 box(0,.65,.46,.61,.1,.5,wood);for(let i=0;i<7;i++)box(-.27+.09*i,.72,.46,.035,.04,.48,trim);
 const rig=(z0,top,low,span,tilt)=>{
  stick([0,.5,z0],[0,top+.35,z0],.062,wood,.032);
  const pole=(x,y)=>[x,y,z0+tilt*x];
  const panel=(u,v)=>{const x=(u-.5)*span*(1+.14*v-.085*Math.sin(v*Math.PI));return [x,top-v*(top-low)+.165*v*Math.sin(u*Math.PI),z0+tilt*x-.29*Math.sin(v*Math.PI)*(1+.55*Math.sin(u*Math.PI))-.018*Math.cos(u*76)*Math.sin(v*Math.PI)]};
  grid(34,14,panel,cloth);
  stick(pole(-span*.59,top+.01),pole(span*.59,top+.01),.033,wood);
  chain(u=>panel(u,1),16,.011,seam);
  for(const s of [-1,1]){
   chain(v=>panel(s<0?0:1,v),12,.0095,seam);
   stick([0,top+.3,z0],pole(s*span*.57,top+.02),.007,rope);
   stick(pole(s*span*.57,top),[s*.52,.82,z0+.82],.008,rope);
   stick(panel(s<0?0:1,1),[s*.56,.79,z0+.62],.009,rope);
   for(let i=0;i<4;i++)stick([0,top-.01,z0+.03],[s*.66,.6,z0+.12+i*.18],.008,rope);
   for(let i=0;i<14;i++){
    const t=.045+i*.052;
    stick([s*.66*(1-t),.6+t*(top-.6),z0+.12*(1-t)],[s*.66*(1-t),.6+t*(top-.6),z0+.66*(1-t)],.007,rope)
   }
  }
  for(let i=0;i<=12;i++){const p=panel(i/12,0);stick(p,[p[0],top+.062,p[2]],.011,edge)}
 };
 rig(-1.42,2.69,1.21,1.62,-.16);rig(-.125,3.44,1.32,2.29,-.19);
 stick([0,3.65,-.125],[0,2.97,-1.42],.011,rope);stick([0,2.98,-1.42],[0,1.29,-3.58],.011,rope);
 // Aft rails, belaying points and coiled lines.
 for(const s of [-1,1]){
  stick([s*.41,1.2,1.93],[s*.41,1.52,1.93],.031,wood);
  stick([s*.41,1.48,1.93],[0,2.72,1.44],.008,rope);
  stick([s*.54,1.37,1.27],[0,3.54,-.125],.009,rope);
  stick([s*.5,.69,-.81],[s*.5,.9,-.81],.037,wood);
  for(let j=0;j<3;j++)add(new T.TorusGeometry(.115+.019*j,.012,4,21).rotateX(Math.PI/2).translate(s*.29,1.219,1.57),seam);
  for(let j=1;j<5;j++)box(s*.55,1.24,1.07+.233*j,.065,.03,.16,wood);
 }
 for(let i=0;i<7;i++)box(-.51+.17*i,1.26,2.133,.038,.205,.034,wood);
 for(let i=0;i<6;i++)box(-.426+.17*i,1.27,2.134,.075,.054,.02,trim);
 box(0,.42,2.067,.12,.83,.15,wood);
 box(0,.32,2.214,.074,.64,.16,planks);
 for(let j=0;j<3;j++)box(0,.13+.17*j,2.18,.139,.043,.22,rope);
 // Small topsail and aft triangular sail.
 stick([0,3.44,-.125],[0,4.45,-.125],.027,wood,.017);
 stick([-.61,4.16,-.07],[.61,4.16,-.18],.018,wood);
 grid(12,9,(u,v)=>[(u-.5)*(1.1+.34*v),4.15-.54*v,-.13-.075*(u-.5)-.12*Math.sin(v*Math.PI)],cloth);
 stick([0,1.17,1.44],[0,2.74,1.44],.044,wood,.022);
 stick([-.47,1.5,1.02],[.62,2.95,1.92],.022,wood);
 grid(12,12,(u,v)=>[-.41+1.01*u+.12*v*u,1.51+1.37*u*(1-v),1.08+.82*u-.22*Math.sin(v*Math.PI)*u],cloth);
 grid(12,2,(u,v)=>[u*.79,4.4-.19*v*(1-u)-.08*u+.03*Math.sin(8*u),-.125+u*.29],seal);
 for(const [m,b] of entries){
  const g=new T.BufferGeometry();for(const [k,data,n] of [['position',b.p,3],['normal',b.n,3],['uv',b.uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(data,n));
  const mesh=new T.Mesh(g,m);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh)
 }
 return group;
}
