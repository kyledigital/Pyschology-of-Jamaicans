import {T,group,mesh,box,geometry,low,rod,batch,shadow,mix,rng,PI,TAU,sin,cos} from '../probox3d/kit.js';
import {palm,plant,spreading} from '../probox3d/greenery.js';
import {house,stall,utility} from '../probox3d/shops.js';
import {verge,wall,slope,point,place,surface} from './surface.js';

const r=rng(517),palmWood=new T.MeshLambertMaterial({map:surface('bark'),color:'#ae8f71'});
// Curved blades and sprays of red ginger. A single mesh per stand, with darkened roots.
function garden(seed,small){
 const seeded=rng(seed+98),points=[],faces=[],colors=[],leaf=new T.Color();
 for(let j=0;j<(small?32:86);j++){
  const x=seeded()*.82,z=seeded()*3.6,a=seeded()*TAU;
  const dx=cos(a),dz=sin(a),l=.16+seeded()*.6,w=.039+seeded()*(small?.112:.068);
  const n=points.length/3;
  const c=leaf.set(['#467925','#83ac20','#15643a','#a9bf26','#06674a','#508c28'][Math.floor(seeded()*6)]);
  for(let i=0;i<=3;i++){
   const u=i/3;
   for(let k=-1;k<=1;k+=2){
    const side=k*w*sin(u*2.94+.19);
    points.push(x+dx*l*u*u-dz*side,l*(1.52*u-u*u)+k*w*.37,z+dz*l*u*u+dx*side);
    colors.push(...c.clone().multiplyScalar(.26+u*.74).toArray())
   }
   const v=n+i*2;
   if(i)faces.push(v-2,v,v-1,v-1,v,v+1)
  }
 }
 const g=group();const blades=new T.MeshLambertMaterial({vertexColors:true});blades.userData.palette="matte";
 for(let i=faces.length-3;i>=0;i-=3)faces.push(faces[i],faces[i+2],faces[i+1]);
 mesh(g,geometry(points,faces,null,points.map((p,i)=>i%3===1?1:0),colors),blades);
 for(let j=0;j<(small?5:9);j++){
  const z=seeded()*3.56,x=r()*.67,y=.37+r()*.53;
  rod(g,[x,0,z],[x-.07,y,z],.014,'#54762b',.009,4);
  for(let i=0;i<4;i++)low(g,x-.075-i*.012,y+i*.046,z+i*.019,.05,.068,.054,i<2?'#bf2524':seed%2?'#ffa926':'#ff5336')
 }
 return shadow(batch(g),false)
}

function terrace(root,d,x,i){
 const g=place(root,group(),d,x,(x<0?-.9:.21)+(wall(d)?2.31:0),-Math.sign(x)*1.52,.97);
 g.add(house(i%5,false));
 box(g,0,-2.82,-2.05,8.17,5.59,7.42,'#726656');
 box(g,0,-.11,-2.05,8.31,.21,7.52,'#d0b79e');
 for(const j of [-1,1])box(g,j*3.48,-1.46,1.69,.5,3,.45,'#afa390')
}
function power(root,d){
 const x=6.36,base=wall(d)?1.57:0,next=wall(d+32)?1.57:0;
 place(root,utility(false,false),d,x,base);
 const pole=place(root,group(),d,x,base);rod(pole,[0,0,0],[0,8.87,0],.15,palmWood,.091,9);
 for(const dx of [-1.08,0,1.08]){
  const a=point(d,x+dx),b=point(d+32,x+dx);
  const pt=t=>[mix(a.x,b.x,t),mix(a.y+base,b.y+next,t)+8.85-.86*sin(PI*t),mix(a.z,b.z,t)];
  for(let i=0;i<8;i++)rod(root,pt(i/8),pt((i+1)/8),.014,'#252827',.014,4)
 }
}
export function blocks(scene,small){
 const sprays=[0,1,2].map(i=>garden(i,small));
 const chunks=[];
 for(let i=0;i<20;i++){
  const start=i*32,root=group(scene),plants=group(root),props=group(root),border=group(root);
  chunks.push({root,start,border});
  verge(root,start);
  if(i<19)power(props,start+4);
  if(i<19){
   terrace(props,i===0?12:start+16,i===0?12.62:wall(start+16)?11.46:10.8,(i*3)%5);
   if([4,12,17].includes(i))terrace(props,start+22,-10,i+2);
   if([3,4,8,12,13,16,17,18].includes(i)){
    for(let j=0;j<2;j++){
     const booth=place(props,group(),start+9+j*4.65,6.94,.21,-1.16,1.26);
     booth.add(stall(j));box(booth,0,-.16,0,2.56,.31,1.41,'#82755a')
    }
   }
  }
  for(let j=0;j<8;j++){
   const d=start+4*j+2,h=wall(d)?2.1:0;
   if(i===0&&j===0)place(plants,palm(0),9,-6.44,-.44,.33,1.26);
   if(h){
    const base=slope(place(props,group(),d,9.6,h),d,6);
    box(base,0,-1.78,0,8.65,3.54,4.48,'#646634');
    box(base,0,-.1,0,8.69,.26,4.5,'#62882a')
   }
   slope(place(border,sprays[(j+i)%3].clone(),d+2,-6.38,-.13,0,1.02),d,-5.5);
   if(h||j>4)place(border,sprays[(j+2*i)%3].clone(),d+1,5.19,h+.09,0,1.14);
   if(h&&j%3!==0){
    const vines=place(border,group(),d,4.59,2.25);
    for(let k=0;k<6;k++){
     const limit=2+Math.floor(r()*6);
     const off=r()*2.8;
     for(let n=0;n<limit;n++)
      low(vines,-.12+r()*.08, .11-n*.122,off+.11*sin(n*.8),.11,.17,.18,n===0?'#95bb30':n%2?'#609e25':'#24742a')
    }
   }
   if(j%2===0)place(border,plant((j/2+i)%2),d,-6.43,-.3,r()*PI,1+r()*.86);
   if(h||j===6)place(border,plant((i+j)%2),d,5.92,h+.08,r()*PI,1.6+r()*.98);
   if(j%2&&(!small||j!==3))place(plants,spreading(j%3),d,17+r()*3,-.09,r()*TAU,1.14+r()*.81)
  }
  for(const j of [0,1,2]){
   const d=start+3+j*11;
   const left=!([1,2,5,7,9,10,13,14,15].includes(i)&&j>0);
   if(left&&(i>0||j!==0)){
    place(plants,palm((j+i)%3),d,-6.66-r()*2.1,-.99,r()*TAU,(.67+r()*.89)*(i%4===1?.77:1));
    if(i>0&&(j===1||i%4===0))place(plants,spreading(i%3),d+2,-10.4,-2.8,r()*5,.85+r()*.48)
   }
   const palmX=8.5+r()*.86,angle=r()*TAU,size=.83+r()*.87;
   if(i!==0||j===0)place(plants,palm((2*j+i)%3),d+1,palmX,wall(d)?1.88:-.06,angle,size);
  }
  for(const d of [start+7,start+29]){
   place(plants,spreading(i%3),d,10.1,wall(d)?2.03:-.09,1.5,1.35);
   if(i%3===2)place(plants,palm(i%3),d,-11.4,-3.3,r()*TAU,1.85)
  }
  batch(props);batch(plants);shadow(batch(border),false);
  // These fixed street blocks only toggle visibility. Batching leaves empty
  // placement groups, all of which would otherwise walk the scene every frame.
  const fixed=[];
  root.updateMatrixWorld(true);
  root.traverse(o=>fixed.push(o));
  for(let j=fixed.length-1;j>=0;j--){
   const o=fixed[j];
   if(o.isGroup&&!o.children.length&&o!==border&&o!==root)o.removeFromParent();
   else o.matrixAutoUpdate=o.matrixWorldAutoUpdate=false;
  }
 }
 return (d,tier)=>{for(const c of chunks){
  const delta=c.start-d;
  c.root.visible=delta>-42&&delta<(tier>1?77:small?104:158);
  c.border.visible=delta<(small?42:66)
 }}
}
