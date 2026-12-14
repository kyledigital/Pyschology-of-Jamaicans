import {T,group,mesh,ell,rod,box,low,cyl,ink,profile,geometry,batch,shadow,rng,sin,cos,PI,TAU,clamp,max,min,vec,pick} from './kit.js';
const collection=new Map();
function saved(key,build){
 if(!collection.has(key))collection.set(key,build());
 return collection.get(key).clone()
}
// A frond has a curved 3D rib, upper and lower blade surfaces and individual
// tapered pinnae cut into its alpha mask. Its silhouette works at street level.
function leafTexture(seed){
 const m=ink('pinnae'+seed,512,224,(a,w,h)=>{
  const rnd=rng(seed+487);
  const tones=[['#234d2a','#3d7136','#598d39','#5f9948'],['#365322','#7a963a','#608636','#7aab46'],['#2c5734','#1f6035','#468143','#56873b']][seed];
  for(let s of [-1,1]){
   for(let i=0;i<66;i++){
    const u=i/66,t=.055+.866*u,x=t*w;
    const ext=(.28+.69*sin(pow3(u)*PI))*(.83+.25*rnd());
    const y=112+s*(ext*110),reach=(1-u)*w*(.065+.099*rnd());
    const dx=(1-u)*30;
    a.fillStyle=pick(rnd,tones);a.beginPath();a.moveTo(x,112+s);
    a.quadraticCurveTo(x+dx,112+s*53*ext,x+reach,y);
    a.quadraticCurveTo(x+dx+8,112+s*44*ext,x+13,112-s*2);a.fill()
   }
  }
  a.strokeStyle='#a4a141';a.lineWidth=3;a.beginPath();a.moveTo(3,113);a.lineTo(w,113);a.stroke();
  function pow3(x){return Math.pow(x,.72)}
 },false,true);
 m.side=T.DoubleSide;m.alphaTest=.41;return m
}
export function palm(index=0){
 return saved('palm'+index,()=>{
  const root=group(),rnd=rng(786+index*139);
  const drift=-.82+rnd()*2.33,angle=TAU*rnd(),height=5.25+2.2*rnd();
  const center=u=>[drift*u*u*cos(angle),u*height-.17,drift*u*u*sin(angle)];
  const levels=[];
  for(let i=0;i<=26;i++){
   const u=i/26,pt=center(u),r=.104+.066*(1-u)+.131*Math.exp(-u*15)+.015*sin(i*6.1);
   levels.push([pt[1],r,r,pt[2],pt[0]]);
   if(i&&i<26){
    const last=center(u-.009);
    rod(root,last,pt,r*1.062,'#685b42',r*1.03,7)
   }
  }
  profile(root,levels,'#89755a',8);
  const crown=group(root,...center(1));
  for(let j=0;j<9;j++){
   const a=TAU*j/9;ell(crown,.215*cos(a),-.066-.16*rnd(),.216*sin(a),.145,.203,.14,j%3?'#8e8429':'#604e24',7)
  }
  for(let i=0;i<19;i++){
   const pos=[],uv=[],idx=[];
   const theta=i*2.39996,down=i/18,tall=1.04-down*1.32,reach=2.42+rnd()*1.22,thick=.443+rnd()*.223;
   const dx=cos(theta),dz=sin(theta),shiver=.4*rnd()-.18;
   const n=9;
   for(let j=0;j<=n;j++){
    const u=j/n,y=reach*(tall*u-(.44+.2*rnd()*.17)*u*u),d=reach*(.71+down*.33)*u;
    const spread=thick*(.37+sin(PI*u)*.8);
    for(let k=-1;k<=1;k++){
     const off=k*spread+shiver*u*u;
     pos.push(dx*d-dz*off,y-.31*Math.abs(k)*spread+shiver*u*k,dz*d+dx*off);
     uv.push(u,.5+.5*k)
    }
    if(j>0)for(let a=0;a<2;a++){
     const q=j*3+a;
     idx.push(q-3,q,q-2,q-2,q,q+1)
    }
   }
   const o=mesh(crown,geometry(pos,idx,uv),leafTexture(i%3));o.castShadow=true;
   if(i%2===0)rod(crown,[0,0,0],[dx*reach*.218,reach*(tall*.291-.042),dz*reach*.218],.045,'#656c27',.023,5)
  }
  return batch(root)
 })
}
function leaves(c,n){
 const m=ink('leaves'+n,256,256,(a,w,h)=>{
  const r=rng(n*14+4);
  const colors=[['#294c26','#427133','#6d922c','#679c3c'],['#1b502b','#155a32','#3b8444','#548636'],['#914226','#ff5b21','#be301d','#e74712']][n];
  for(let j=0;j<150;j++){
   const rad=Math.sqrt(r())*103,t=r()*TAU;
   a.fillStyle=pick(r,colors);a.beginPath();a.ellipse(128+rad*cos(t),128+rad*sin(t),12+r()*14,8+r()*12,t,0,TAU);a.fill()
  }
 },false,true);
 m.side=T.DoubleSide;m.alphaTest=.4;return m
}
export function spreading(index=0){
 return saved('leaf-tree'+index,()=>{
  const o=group(),r=rng(323*index+435),wide=index%2===0,flower=index===2;
  const h=wide?4.5:3.3;
  rod(o,[0,-.42,0],[.18,h*.62,.031],.26,'#5e5140',.177,8);
  for(let n=0;n<10;n++){
   const a=TAU*r(),l=r()*(wide?3.19:1.65),x=cos(a)*l,z=sin(a)*l,y=h+r()*1.15-.185*l,w=.85+r()*.78;
   rod(o,[.123,1.81+r()*.8,0],[x,y,z],.118,'#67573d',.038,6);
   low(o,x,y-.24,z,w,.87,w*.913,wide?'#35552b':'#2a602b',0);
   for(let j=0;j<4;j++){
    const t=j*PI/2+a,v=.63*w;
    const g=mesh(o,new T.PlaneGeometry(w*2.18,w*1.87),leaves(o,flower&&n%3===0?2:(j+n)%2),x+v*sin(t),y+.018,z+v*cos(t));
    g.rotation.set(-.42+r()*.25,t,r()*.61,'YXZ');g.castShadow=false
   }
  }
  return batch(o)
 })
}
export function plant(index=0){
 return saved('plant'+index,()=>{
  const o=group(),r=rng(19+index*56);
  for(let i=0;i<13;i++){
   const a=i*2.399,e=1.23*r()+.46,rad=.215+r()*.564;
   const w=.071+r()*.124,pts=[],uv=[],idx=[];
   for(let j=0;j<=5;j++){
    const u=j/5,side=w*(1.055-u*u),l=rad*u,y=e*u*(1-.64*u)+.18*sin(PI*u);
    for(let k=-1;k<=1;k++){
     pts.push(l*cos(a)+k*side*sin(a),y-.078*absval(k),l*sin(a)-k*side*cos(a));uv.push(.5+.5*k,u)
    }
    if(j)for(let k=j*3;k<j*3+2;k++)idx.push(k-3,k-2,k,k-2,k+1,k)
   }
   const mat=pick(r,['#538836','#2e8134','#80a631','#a8bc4b']);
   mesh(o,geometry(pts,idx,uv),mat)
  }
  function absval(x){return Math.abs(x)}
  if(index===2)for(let i=0;i<5;i++){
   const x=r()*.47-.2,z=r()*.4-.2;rod(o,[0,0,0],[x,.87,z],.016,'#638435',.013,4);ell(o,x,.902,z,.073,.15,.055,'#f46533',6).rotation.z=r()-.48
  }
  return batch(o)
 })
}
