import {T,group,vec,mesh,plane,box,ell,PI,rng,rod,path,canvas,texture,batch} from '../probox3d/kit.js';

// Small branch sprays layered in 3D. Stagger light and shade within the
// leaves themselves, rather than lighting a whole plane as one flat leaf.
function spray(kind){
 const rand=rng(903+kind);
 const map=texture(canvas(512,512,c=>{
  const pos=[];
  for(let k=0;k<57;k++){
   const a=rand()*PI*2,d=Math.sqrt(rand())*181,x=248+Math.cos(a)*d,y=218+Math.sin(a)*d*.82;
   c.strokeStyle='rgba(48,36,16,.8)';c.lineWidth=1.9;
   c.beginPath();c.moveTo(244,256);c.quadraticCurveTo(x,y-55,x,y);c.stroke();
   for(let j=0;j<15;j++)pos.push([x+rand()*56-28,y+rand()*64-32,j/14*2.85+.108+rand()*.44,18+rand()*48]);
  }
  for(const [x,y,angle,len] of pos){
   c.save();c.translate(x,y);c.rotate(angle);c.scale(len,len);
   const shade=rand(),lit=shade*.56+.47-y/820;
   c.fillStyle='hsl('+(74+rand()*27)+' 47% '+(13+lit*22)+'%)';
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.57,-.252,1,.11);c.quadraticCurveTo(.64,.24,0,0);c.fill();
   c.fillStyle='hsl('+(73+rand()*19)+' 58% '+(14+lit*33)+'%)';
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.55,-.225,1,.11);c.quadraticCurveTo(.7,-.03,0,0);c.fill();
   if(kind===2&&rand()>.74){
    c.fillStyle=rand()<.36?'#ff9e37':rand()<.55?'#da421b':'#b43913';
    for(let i=0;i<7;i++){c.beginPath();c.arc(.6+rand()*.39,rand()*.34-.23,.056+.05*rand(),0,2*PI);c.fill()}
   }
   c.restore();
  }
 }),false,2);
 return new T.MeshLambertMaterial({map,side:T.DoubleSide,emissiveMap:map,emissive:0x636d47,alphaTest:.43});
}

// Crossed clusters use a shared alpha texture. Warped grid vertices give
// the foliage real thickness without lighting every leaf as a separate draw.
export function planting(map){
 const material=new T.MeshLambertMaterial({map,alphaTest:.53,side:T.DoubleSide,color:0x94a887,emissiveMap:map,emissive:0x677656});
 const pieces=Array.from({length:4},(_,j)=>{
  const geo=new T.PlaneGeometry(1,1,7,5),{position:p,uv}=geo.attributes;
  for(let k=0;k<p.count;k++){
   const x=p.getX(k),y=p.getY(k);
   p.setZ(k,(1-4*x*x)*.091+.11*y*y+.036*Math.sin(9*x+3*y));
   uv.setXY(k,(j%2+.021+uv.getX(k)*.958)*.5,(1-Math.floor(j/2)+.027+uv.getY(k)*.947)*.5);
  }
  geo.computeVertexNormals();return geo;
 });
 return function leaves(j,x,y,z,w,h,angle=0){
  const o=mesh(null,pieces[j],material,x,y,z);
  o.scale.set(w,h,Math.min(w,h));o.rotation.y=angle;return o;
 }
}
export function neighbourhood(barkMap,leavesAt){
 const leaves=[0,1,2].map(spray);
 const bark=new T.MeshStandardMaterial({map:barkMap,roughness:1,color:0xa19377});
 const fruit=new T.MeshStandardMaterial({color:0xe39830,roughness:.67});
 const next=rng(1622);
 function tree(index,hero=false){
  const o=group(),r=rng((next()*877777)|0),h=hero?4.8:4.33+r()*1.7;
  const X=.16+r()*.15;
  path(o,[[0,-.32,0],[-.07,1,0],[X,h*.48,.07],[.55,h*.74,0]],.167,bark,9);
  for(let i=0;i<6;i++){
   const a=i*1.047;rod(o,[0,.64,0],[Math.cos(a)*.43,-.063,Math.sin(a)*.43],.085,bark,.125,6)
  }
  for(let k=0;k<(hero?15:8);k++){
   const a=2.399*k,w=(hero?2.8:2.6)*Math.sqrt(r()),x=w*Math.sin(a),z=w*Math.cos(a),y=h+r()*1.63-.47*w;
   const joint=[x*.5+.13,y-.77,z*.59],tip=[x,y,z];
   const fork=[X,h*.36+r()*.84,.062];
   const mid=[(X+joint[0])*.5+.16*Math.cos(a*6),.52*fork[1]+.48*joint[1]-.085,joint[2]*.39];
   rod(o,fork,mid,.094,bark,.077,7);rod(o,mid,joint,.077,bark,.055,6);
   rod(o,joint,tip,.056,bark,.022,6);
   for(let n=0;n<(hero?7:4);n++){
    const ang=n*2.39,w=hero?1.71+r()*.93:3.13;
    const dx=x+Math.sin(ang)*.64,dz=z+Math.cos(ang)*.64;
    const py=y+r()*.84-.22,ph=w*(.78+r()*.33),tilt=r()-.62;
    const sprig=n%3===1?plane(o,dx,py,dz,w,ph,leaves[index===2&&k%3===0?2:n%2],ang,tilt):
      leavesAt(index===2?1:0,dx,py,dz,w,ph,ang);
    if(!sprig.parent){o.add(sprig);sprig.rotation.x=tilt}
    sprig.rotation.z=(r()-.5)*1.4;
    if(hero&&n%2===0)rod(o,tip,[dx,y-.16,dz],.024,bark,.009,5);
   }
   if(hero&&index!==2&&k%2===0)for(let i=0;i<3;i++){
    const f=[x+r()*.38,y-.48-r()*.46,z+r()*.31];
    rod(o,tip,f,.006,'#493f21',.004,4);
    ell(o,...f,.052,.097,.056,fruit,9).rotation.z=r()*.44
   }
  }
  return batch(o);
 }
 return tree;
}
export function galvanize(){
 const r=rng(651);
 const map=texture(canvas(512,768,c=>{
  c.fillStyle='#a99d87';c.fillRect(0,0,512,768);
  for(let i=0;i<512;i++){
   const patina=1-Math.cos(i*PI/16);
   c.fillStyle='hsl(198 8% '+(40+patina*11+r()*6)+'%)';c.fillRect(i,0,1,768);
   if(r()>.79){
    c.fillStyle='rgba(84,42,12,'+(.01+r()*.31)+')';c.fillRect(i,0,1+r()*6,r()*760)
   }
  }
  const fade=c.createLinearGradient(0,0,0,768);fade.addColorStop(0,'#44280960');fade.addColorStop(.07,'#57270a00');fade.addColorStop(.8,'#4533231a');fade.addColorStop(1,'#4c2514aa');
  c.fillStyle=fade;c.fillRect(0,0,512,768);
  for(let k=0;k<24500;k++){
   const x=r()*512,d=Math.pow(r(),4)*305,y=r()>.7?d:768-d;
   c.fillStyle=r()<.5?'#501d0e53':'#cc642430';c.fillRect(x,y,r()*2.7,1+r()*4)
  }
  for(const y of [73,392,686])for(let j=0;j<4;j++){
   c.fillStyle='#452b1b';c.beginPath();c.arc(j*128+16,y,3.4,0,2*PI);c.fill();
   c.fillStyle='#eee5d9';c.fillRect(j*128+14,y-2,3,2)
  }
 }),true);
 map.repeat.set(6,1);
 const zinc=new T.MeshStandardMaterial({map,roughness:.78,metalness:.13,side:T.DoubleSide});
 return function fence(land,side,z){
  const geo=new T.PlaneGeometry(8.2,1.69,384,1),v=geo.attributes.position;
  for(let i=0;i<v.count;i++){
   const j=i%385;
   v.setZ(i,.011*Math.sin(j*PI/2));
   v.setY(i,v.getY(i)+(i<385?.018*Math.sin(j*.13)+.025*Math.floor(j/64)%.034:0))
  }
  geo.computeVertexNormals();mesh(land,geo,zinc,side*5.13,.844,z).rotation.y=-side*PI/2;
 };
}
// A rain channel with old concrete edges, fine grass and stray leaf litter.
export function verge(land,side){
 const r=rng(91+side),p=[],indices=[],rgb=[];
 const grass=['#47632a','#6c8229','#8e963a','#b9a845','#35542d'].map(c=>new T.Color(c));
 for(let i=0;i<320;i++){
  const z=r()*39-31,x=side*(4.86+.17*r()),h=.062+r()**4*.29;
  if(Math.cos(z*.78)>.69)continue;
  for(let k=0;k<7;k++){
   const idx=p.length/3,w=.007+r()*.019,a=r()*6.28,col=grass[k%5];
   p.push(x,0,z-w,x,0,z+w,x+.09*Math.cos(a),h*(.75+.51*r()),z+.129*Math.sin(a));
   indices.push(idx,idx+1,idx+2);
   for(const f of [.29,.29,1])rgb.push(col.r*f,col.g*f,col.b*f)
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(indices);g.computeVertexNormals();
 mesh(land,g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));
 for(let k=0;k<8;k++){
  const z=-25+k*4.61;
  box(land,side*4.62,.15,z,.306,.014,.7,'#30322c');
  for(let j=0;j<9;j++)box(land,side*4.62,.161,z-.313+j*.078,.32,.019,.025,'#655d48')
 }
}
