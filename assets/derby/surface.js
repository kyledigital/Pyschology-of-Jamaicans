import {T,group,mesh,box,geometry,batch,clamp,sin,cos,rng,shadow,texture,canvas} from '../probox3d/kit.js';
import {track,curve,grade,finish} from './course.js';
const random=rng(2954),tex=new Map();
export function surface(id){
 if(!tex.has(id)){
  let loaded;const ready=new Promise(resolve=>loaded=resolve);
  const t=new T.TextureLoader().load('/assets/jelly3d/'+id+'.webp',loaded);t.ready=ready;
  t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=id==='asphalt'?8:4;t.colorSpace=T.SRGBColorSpace;tex.set(id,t);
 }
 return tex.get(id);
}
export function finishBoards(...boards){
 boards.forEach((m,i)=>{
  const wood=surface(i<2?'boards':'timber');
  m.bumpMap=wood;m.bumpScale=.0017;m.shininess=7;
  // Keep the existing chipped paint and knots over actual planks.
  wood.ready.then(()=>{
   const panel=m.map.image,c=panel.getContext('2d');
   c.save();c.globalCompositeOperation='overlay';c.globalAlpha=i<2?.6:.87;
   c.drawImage(wood.image,0,0,panel.width,panel.height);
   c.restore();m.map.needsUpdate=true
  })
 })
}
// Camber is a visual skin over the original centreline. Score integration uses course.mjs unchanged.
export const bank=d=>-2.28*curve(d);
export function ripple(d){
 return (.0027*sin(d*3.8)+.0021*sin(d*7)+.002*sin(d*1.6))*(1+.67*sin(d*.55));
}
export const lift=(d,x)=>bank(d)*clamp(x,-5.5,5.5);
export function point(d,x){
 const p=track(d,x);p.y+=lift(d,x);return p
}
export function place(root,obj,d,x,up=0,rot=0,size=1){
 const p=point(d,x);root.add(obj);obj.position.set(p.x,p.y+up,p.z);obj.rotation.y=-p.yaw+rot;obj.scale.setScalar(size);return obj;
}
export function slope(g,d,x=0){
 g.rotation.order='YXZ';g.rotation.x=-Math.atan(grade(d)-.5*(lift(d+1,x)-lift(d-1,x)));g.rotation.z=bank(d);return g
}
export const wall=d=>d>=32&&d<96||d>=160&&d<240||d>=304&&d<390||d>=462&&d<522;
export function paving(scene){
 const spans=[];
 const mat=(map,color,shiny=0)=>new T.MeshPhongMaterial({map:surface(map),color,vertexColors:true,side:T.DoubleSide,specular:shiny?'#37332e':'#090c0b',shininess:shiny||6});
 const road=mat('asphalt','#b1bbca',9),grass=mat('leaves','#88bd44'),stone=mat('gravel','#c2ac86'),rock=mat('gravel','#dcc297');
 // Cross sections carry ambient occlusion at the gutter and faded wheel tracks.
 function ribbon(cross,m,repeat,step=1){
  const pos=[],uv=[],color=[],idx=[];let row=0;
  for(let d=-18;d<=finish+60;d+=step,row++){
   let previous=0,offset=0,prevY=0;
   cross.forEach(([x,h,val=1],i)=>{
    const y=typeof h==='function'?h(d):h;
    const p=point(d,x);
    if(i)offset+=Math.hypot(x-previous,y-prevY);
    previous=x;prevY=y;
    const shade=val*(1+.052*sin(d*.45+x)+.025*sin(d*2));color.push(shade,shade,shade);
    pos.push(p.x,p.y+y,p.z);uv.push(offset/repeat,d/repeat);
    if(row&&i){const a=pos.length/3-1,b=a-cross.length;idx.push(b-1,b,a-1,a-1,b,a)}
   })
  }
  const o=mesh(scene,geometry(pos,idx,uv,null,color),m);o.castShadow=false;
  // A forward-only camera never sees the distant strips of asphalt through the hill.
  // Retain the full silhouette of the landforms.
  if(m!==rock&&m!==grass)spans.push([o.geometry,6*(cross.length-1)]);
 }
 const side=[ [0,0,.84],[.76,0,.94],[1.43,0,.76],[2.35,0,.99],[2.94,0,.82],[3.38,0,.88],[4.19,0,.65],[4.55,0,.27],[4.72,0,.14] ];
 ribbon(side.slice(1).reverse().map(([x,y,k])=>[-x,y,k]).concat(side),road,7.9);
 ribbon([[-8.2,-.58,.45],[-6,-.11,.9],[-4.6,-.018,.38]],grass,3);
 ribbon([[-24,d=>-86-track(d).y,.3],[-19,d=>-24+2.5*sin(d*.4),.85],[-16,d=>-10+sin(d*.24),.7],[-13,d=>-3+sin(d*.32),1],[-8.2,-.58,.65]],rock,3);
 ribbon([[4.56,-.015,.3],[5.3,.08,1],[8,.09,.96],[13,.19,.75],[17,1,.82]],stone,3);
 ribbon([[14,.07,.49],[18,d=>2+sin(d*.08),.75],[22,d=>6+3*sin(d*.082)+sin(d*.6),.94],[28,d=>11+4*cos(d*.084)+sin(d*.34),.91],[35,d=>7+8*cos(d*.037),1],[42,d=>-86-track(d).y,.4]],grass,5,2);
 const paint=color=>new T.MeshLambertMaterial({color,side:T.DoubleSide});
 for(const s of [-1,1]){
  const x=4.16*s;ribbon([[x-.053,.008],[x+.053,.008]],paint('#fff2bf'),2);
  const line=paint('#ffac12');ribbon([[x+.12*s-.026,.008],[x+.12*s+.026,.008]],line,2)
 }
 const marking=group(scene);
 for(let i=-2;i<656;i+=5){
  const mark=slope(place(marking,group(),i,0,.011),i);
  box(mark,0,0,0,.118,.005,1.72,'#f9eace');
  box(mark,0,.009,1.04,.104,.018,.09,'#433f33');
  box(mark,0,.012,1.081,.084,.015,.024,'!#ffe171')
 }
 shadow(batch(marking),false);
 // Utility patches and worn seams are flat decals on the road, always below the tyre contact.
 const marks=new T.MeshLambertMaterial({map:texture(canvas(768,1024,(g,w,h)=>{
  for(let i=0;i<3600;i++){
   const x=random()**2*54;g.fillStyle=random()<.52?'#16141886':'#d5be8e68';
   g.fillRect(random()>.5?x:w-x,random()*h,1+random()*4,random()*5)
  }
  for(let i=0;i<28;i++){
   let x=random()*w,y=random()*h;g.strokeStyle='#19171a77';g.lineWidth=.3+random()*2;g.beginPath();g.moveTo(x,y);
   for(let j=0;j<9;j++){x+=random()*16-7;y+=random()*12;g.lineTo(x,y)}g.stroke()
  }
 }),true),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 ribbon([[-4.46,.002],[0,.002],[4.46,.002]],marks,8.92);
 return d=>{for(const [mesh,row] of spans)mesh.setDrawRange(Math.floor(d)*row,264*row)};
}
// Adjacent stones share a cross-section. Overlapping flat boxes used to
// shimmer on long straights and pull apart on the outside of a bend.
function edging(parent,a,b,x,w,y,h,color){
 const verts=[],idx=[];
 for(const d of [a,b]){
  for(const s of [-1,1]){
   const p=point(d,x+s*w*.5);
   verts.push(p.x,p.y+y,p.z,p.x,p.y+y+h,p.z)
  }
 }
 for(const [i,j,k,l] of [[0,4,5,1],[1,5,7,3],[3,7,6,2],[2,6,4,0],[0,1,3,2],[4,6,7,5]]){
  idx.push(i,k,j,i,l,k)
 }
 const block=geometry(verts,idx).toNonIndexed();block.computeVertexNormals();mesh(parent,block,color)
}
// A cast corrugated steel crash rail follows the grade continuously, down to the reflectors.
export function verge(root,start){
 const bolts='#726f61',anti='#374047',concrete='#ddd1ae';
 const rail=group(root),left=start>=32&&start<548;
 for(let j=0;j<8;j++){
  const d=start+j*4+2;
  if(left){
   const g=slope(place(rail,group(),d,-4.66),d,-4.66);
   for(const z of [-1,1]){
    box(g,-.1,.27,z,.127,1.08,.117,anti);box(g,-.028,.48,z,.105,.4,.065,bolts);
    box(g,.09,.73,z,.09,.16,.049,'#203f34');box(g,.093,.766,z+.027,.075,.085,.024,'!#ffbd19')
   }
   box(g,0,.491,0,.038,.29,4.64,'#9ba9a6');
   for(const y of [.345,.5,.653]){
    box(g,.043,y,0,.083,.052,4.64,y===.345?'#5e7276':'#c8d0c7');
    box(g,.086,y-.028,0,.01,.026,4.64,'#606f73')
   }
   for(const z of [-1,1])box(g,.088,.498,z,.038,.04,.04,'#53534d');
   box(g,0,.062,0,.31,.163,4.64,concrete)
  }else{
   edging(rail,d-2,d+2,-4.65,.34,-.042,.54,j%2?'#f8b228':'#155346');
   edging(rail,d-2,d+2,-4.65,.37,.478,.062,'#ffe9c7');
   edging(rail,d-2,d+2,-4.65,.41,-.012,.116,'#6e6755')
  }
  const curb=slope(place(rail,group(),d,4.58),d,4.58);
  for(let z=0;z<4;z++)edging(rail,d-2+z,d-1+z,4.58,.26,-.032,.208,z%2?'#fff2ce':'#163438');
  if(wall(d)){
   box(curb,.55,.91,0,.86,2.36,4.65,'#585143');
   for(let k=0;k<5;k++)for(let m=0;m<6;m++){
    const x=.139+random()*.064;
    box(curb,x,.315+k*.393,-2.23+m*.828+k%2*.32,.18,.384,.87,brick[Math.floor(random()*3)])
   }
   box(curb,.49,2.133,0,1,.16,4.65,concrete);
   box(curb,.36,2.22,0,.8,.033,4.59,'#7f974a')
  }
 }

 batch(rail)
}
const brick=['#fae8d1','#ebdbc7','#d7d0b8'].map(color=>new T.MeshLambertMaterial({color,map:surface('gravel'),emissive:'#3e382d'}));
