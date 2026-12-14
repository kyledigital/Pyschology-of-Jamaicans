import {T,PI,TAU,abs,min,max,sin,cos,rng,pick,vec,group,mesh,box,ell,cyl,rod,plane,canvas,texture,ink,label,print,flag,batch,glow,shadow,soft} from './kit.js';
import {palm} from './greenery.js';
const chalk='#fff5c7',black='#101d2b',ochre='#ffcf24',jade='#026a57';
const wood='#db9465',dark='#382d48',pipe='#6d7684';
const width=1.35;
function oval(scene){
 const base=group(scene),rnd=rng(247);
 const rubber=texture(canvas(1024,512,(a,w,h)=>{
  const image=a.createImageData(w,h),p=image.data;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const x=(j*w+i)*4,edge=abs(j/h-.5);
   const f=rnd()*.19+.86+.09*edge+.014*sin(j/11)-.06*(rnd()<.17);
   p[x]=235*f;p[x+1]=87*f;p[x+2]=57*f;p[x+3]=255
  }
  a.putImageData(image,0,0);
  a.fillStyle='#fbedce';a.fillRect(0,0,w,18);
  for(let i=0;i<120;i++){
   a.fillStyle='#35182012';a.fillRect(rnd()*w,rnd()*h,18+rnd()*86,1+rnd()*2)
  }
  a.fillStyle='#ffe9c4';a.fillRect(8,h-55,18,55)
 }),true,8);
 rubber.repeat.set(112,7);
 const surface=new T.MeshLambertMaterial({map:rubber});
 plane(base,119,-.013,0,302,width*7,surface,0,-PI/2);
 box(base,119,-.118,0,338,.186,126,'#529848');
 for(let i=-2;i<=2;i++){
  const y=i*width;
  for(const start of [0,60,120,180,240]){
   const x=start===0?start-.14:start;
   plane(base,x,.001,y,.079,width,'!'+chalk,0,-PI/2);
   if(start===0){
    const index=3-i;
    const mat=ink('lane-'+i,256,256,(a,w,h)=>print(a,String(index),w/2,99,230,'#fff4d4',194),true,true);
    plane(base,-1.26,.005,y,.742,.881,mat,Math.PI*.5,-PI/2)
   }
   if(start>0&&start<240){
    plane(base,start-12,.001,y,.064,width,'!'+ochre,0,-PI/2);
    for(const side of [-1,1])for(let j=0;j<12;j++)plane(base,start-j-.5,.005,y+side*.563,.671,.097,'!'+ochre,0,-PI/2)
   }
  }
 }
 for(let i=1;i<4;i++){
  const mark=mesh(base,new T.PlaneGeometry(12,1.17),new T.MeshBasicMaterial({transparent:true,opacity:.2,color:'#ffdd75',depthWrite:false}));
  mark.rotation.x=-PI/2;mark.position.set(60*i-6,.002,width)
 }
 for(const i of [1,2,3,4]){
  const x=i*60,o=group(base,x,0,-4.15);
  for(const d of [-1,1])cyl(o,d*.654,.644,0,.024,.024,1.28,pipe,6);
  box(o,0,1,0,1.53,.607,.081,black);
  plane(o,0,1,.046,1.5,.575,label(i===4?'FINISH':'LEG '+(i+1),black,ochre,2.8,true));
  if(i===4){
   for(let j=0;j<28;j++)for(let k=0;k<3;k++)plane(base,x+k*.292+.187,.01,-4.196+j*.31,.29,.317,(j+k)%2?'!'+chalk:black,0,-PI/2)
  }
 }
 batch(base);return base
}
function stand(){
 const g=group(),r=rng(669);
 // Terraced bleachers. Draw the seats and spectators once per 24 metre stand.
 const coat=['#eee2d6','#149890','#f7573c','#ffe446','#1c4251','#f7a21e','#2c555f','#edf1ce'];
 const skin=['#774329','#9f552a','#5e341e','#55291b','#b0704e'];
 for(let i=0;i<7;i++){
  const z=-.795*i,h=.314*i+.197;
  box(g,0,h-.257,z,24,.462,1,pipe);
  box(g,0,h-.14,z+.47,24,.15,.055,black);
  for(let j=0;j<40;j++){
   if(j===14||j===15||r()<.194)continue;
   const x=-11.63+j*.592+r()*.11,y=h+r()*.135,colour=pick(r,coat);
   cyl(g,x,y+.193,z,.195,.156,.419,colour,7).scale.z*=.71;
   ell(g,x,y+.521,z,.102,.127,.096,pick(r,skin),6,4);
   if(r()>.24)cyl(g,x,y+.604,z,.091,.114,.085,r()>.83?colour:'#211825',6);
   if(r()<.17)rod(g,[x-.12,y+.316,z],[x-.264,y+.672,z+.12],.039,colour,.034,5)
  }
 }
 box(g,0,.449,.842,24,1,.161,'#15283a');
 box(g,0,.971,.842,24,.079,.203,ochre);
 for(let j=0;j<8;j++){
  const x=-11+j*3;
  rod(g,[x,0,.84],[x,1.378,.84],.023,pipe,.023,5)
 }
 box(g,0,1.377,.84,24,.046,.046,pipe);
 for(let j=-2;j<3;j++){
  const text=['YARD STRONG','KINGSTON','GO YARD!','ONE ISLAND','TRACK CLUB'][j+2];
  plane(g,4.75*j,.48,.948,4.61,.742,label(text,j%2?black:jade,j%2?ochre:chalk,6,true))
 }
 return shadow(batch(g),false,false)
}
function tower(){
 const g=group();
 for(const s of [-1,1]){
  rod(g,[.497*s,0,0],[.37*s,10.623,0],.053,pipe,.043,7);
  for(let j=0;j<8;j++)rod(g,[.424*s,j*1.17,0],[-.424*s,(j+1)*1.17,0],.021,pipe,.021,5)
 }
 box(g,0,10.75,0,3.96,2.073,.37,dark);
 for(let j=-3;j<=3;j++)for(let i=-1;i<=1;i++){
  const x=.541*j,y=10.74+i*.619;
  box(g,x,y,.223,.414,.472,.114,'!#fffad8')
 }
 glow(g,0,10.95,.33,10.37,'#fff4c9',.75,5.56);
 return shadow(batch(g),false,false)
}
export function stadium(scene){
 const track=oval(scene),post=tower(),crowd=stand(),set=group(scene),blocks=[];
 const flagMap=ink('meet-flag',256,128,(a,w,h)=>flag(a,0,0,w,h));
 const rd=rng(602);
 for(let i=-3;i<14;i++){
  const o=group(scene,i*24,0,-14.83),local=group(o);
  blocks.push(o);o.add(crowd.clone());
  if(i%2===0){
   box(local,0,5.596,-2.39,24,.157,6.88,'#25394e');
   box(local,0,5.54,1.054,24,.28,.106,jade);
   box(local,0,5.38,.998,24,.09,.141,ochre);
   for(let x=-10;x<=11;x+=4){
    rod(local,[x,0,-5.5],[x,5.5,-5.5],.078,pipe,.078,7);
    rod(local,[x,4.03,-5.5],[x,5.462,.685],.055,pipe,.05,5);
    box(local,x,5.339,-1.381,.12,.13,4.1,'!#fff8d2')
   }
  }else{
   const t=post.clone();o.add(t);t.position.set(3.407,0,-5.1);
   for(const j of [-9,-3,8.57]){
    const tree=palm(Math.floor(rd()*4));o.add(tree);tree.position.set(j,0,-6.99);
    tree.scale.setScalar(.947+rd()*.354)
   }
  }
  for(const x of [-8,1,8]){
   const p=group(local,x,0,-.6);cyl(p,0,2.46,0,.019,.033,4.9,pipe,6);
   const mat=x===1?flagMap:label('876',x<0?jade:ochre,x<0?chalk:black,2,true);
   plane(p,.645,4.4,0,1.287,.676,mat)
  }
  for(const x of [-10,-7,-4,-1,2,5,8,11])box(local,x,.032,-9.34,1.98,.077,.317,jade);
  box(local,0,.011,3.09,24,.091,.269,'#d8c6a3');
  box(local,0,.009,9.548,24,.088,.187,chalk);
  shadow(batch(local),false,false)
 }
 return x=>{
  for(const o of blocks)o.visible=abs(x-o.position.x)<78
 }
}
