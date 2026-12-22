import {T,TAU,PI,group,mesh,geometry,canvas,texture,rng,sin,cos,pow,abs,max,min,mix,clamp,ramp,box,rod,plane,ink,checkers,print,quad,label,soft,cyl,batch,vec,shadow} from './kit.js';
const {sqrt}=Math;
export const laneWidth=3.38,edge=5.475;
const surfaces=new Map();
function aged(a,w,h,seed,level){
 const r=rng(seed),buffer=a.getImageData(0,0,w,h),data=buffer.data;
 for(let i=0;i<data.length;i+=4){
  const n=(r()+r()-.973)*level;
  data[i]+=n;data[i+1]+=n;data[i+2]+=n
 }
 a.putImageData(buffer,0,0)
}
function paving(key){
 if(surfaces.has(key))return surfaces.get(key);
 const n=['road','express','street'].includes(key)?1024:512;
 const r=rng(2013);
 const tile=texture(canvas(n,n,(a,w,h)=>{
  const road=key==='road'||key==='express'||key==='street',green=key==='verge',express=key==='express'||key==='street';
  a.fillStyle=road?'#555257':green?'#779a44':'#c9bcac';a.fillRect(0,0,w,h);
  for(let j=0;j<420;j++){
   const x=r()*w,y=r()*h,k=3+r()*67;
   a.fillStyle=r()>.48?'rgba(37,24,18,.035)':'rgba(255,226,188,.029)';
   a.beginPath();a.ellipse(x,y,k*.58,k*1.42,.04*r(),0,TAU);a.fill()
  }
  if(road){
   for(const lane of (express?[-.5,.5]:[-1,0,1])){
    for(const side of [-1,1]){
     const x=(.5+(lane*laneWidth+side*.818)/(express?9.14:2*edge))*w;
     const g=a.createLinearGradient(x-62,0,x+62,0);
     [[0,0],[.43,.14],[.63,.15],[1,0]].forEach(([u,f])=>g.addColorStop(u,'rgba(16,22,31,'+f+')'));
     a.fillStyle=g;a.fillRect(x-62,0,124,w);
     for(let i=0;i<76;i++){
      a.fillStyle=r()<.5?'rgba(157,133,111,.052)':'rgba(15,17,20,.049)';
      a.fillRect(x-30+r()*60,r()*h,1+r()*3,15+r()*104)
     }
    }
   }
   for(let i=0;i<15;i++){
    const x=r()*w,y=r()*h;let px=x,py=y;
    a.beginPath();a.moveTo(px,py);for(let k=0;k<22;k++){px+=r()*11-4;py+=r()*7-1;a.lineTo(px,py)}
    a.strokeStyle='#26242686';a.lineWidth=.75+r()*1.87;a.stroke()
   }
   for(const s of [-1,1]){
    const x=(.5+s*(express?0:1.69)/(2*edge))*w;
    const margin=(.5+s*(express?3.51/9.14:5.07/(2*edge)))*w;
    if(key!=='street'){
     a.fillStyle='#e2d4b5';a.fillRect(x-6,0,12,332);
     a.fillStyle=express&&s<0?'#ede8d2':'#f5bb51';a.fillRect(margin-7,0,14,w)
    }
    a.fillStyle='#98877399';a.fillRect(s===1?w-16:0,0,16,h);
    for(let i=0;i<810;i++){a.fillStyle='rgba(81,75,74,.37)';a.fillRect((i%2?x:margin)+r()*16-8,h*r(),r()*3,1+r()*4)}
   }
  }else if(!green){
   for(let j=0;j<2;j++){
    a.fillStyle='#927c6c';a.fillRect(j*256,0,3,h);a.fillRect(0,j*256,w,3);
    a.fillStyle='#d8c9ad';a.fillRect(j*256+3,0,3,h);a.fillRect(0,j*256+3,w,3)
   }
  }else{
   for(let i=0;i<3500;i++){a.fillStyle=r()>.5?'#598651':'#a7b045';a.fillRect(w*r(),h*r(),r()*9,1+r()*6)}
  }
  aged(a,w,h,7642,road?44:32)
 }),true,8);
 const m=new T.MeshLambertMaterial({map:tile,side:T.DoubleSide});surfaces.set(key,m);return m
}
const terrain={
 road:paving('road'),verge:paving('verge'),curb:paving('curb'),
 white:new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),
 earth:new T.MeshLambertMaterial({color:'#8d7155',side:T.DoubleSide,flatShading:true})
};
export function track(scene,divided=false,projection=null){
 const root=group(scene),hazards=group(root),chunks=group(root);
 let curve,route;
 function point(s,l=0,extra=0){
  if(projection)return projection.point(s,l,extra);
  const a=curve(s),cos=1/sqrt(1+a.dx*a.dx);
  return [a.x+l*cos,a.y+extra,-s+cos*l*a.dx]
 }
 function place(o,s,l=0,extra=0){
  if(projection)return projection.place(o,s,l,extra);
  const a=curve(s),cos=1/sqrt(1+a.dx*a.dx);
  o.position.set(a.x+l*cos,a.y+extra,-s+cos*l*a.dx);
  o.rotation.set(Math.atan(a.dy*cos),-Math.atan(a.dx),0,'YXZ');return o
 }
 function patch(parent,z0,z1,x0,x1,y0,y1,mat,repeat=1,block=2.4,paint=false,drop=0){
  const pos=[],uv=[],idx=[],colour=[];
  const n=Math.ceil((z1-z0)/block),A=new T.Color('#f1dfbb'),B=new T.Color('#322d2f'),red=new T.Color('#bb412c');
  for(let i=0;i<n;i++){
   const z=z0+(z1-z0)*i/n,next=z0+(z1-z0)*(i+1)/n,k=pos.length/3;
   const c=i%2?A:route==='kingston'?B:red;
   for(const s of [z,next]){
    const y=drop?y1-abs(sin(s*.231)+cos(s*.56))*drop:y1;
    pos.push(...point(s,x0,y0),...point(s,x1,y));
    uv.push(0,s/repeat,1,s/repeat);
    if(paint)colour.push(c.r,c.g,c.b,c.r,c.g,c.b)
   }
   idx.push(k,k+1,k+2,k+2,k+1,k+3)
  }
  const geom=geometry(pos,idx,uv,null,paint?colour:null);
  geom.userData.road=true;
  const o=mesh(parent,geom,mat);
  o.castShadow=false;o.receiveShadow=true;
  return o
 }
 function segment(start){
  const ribbon=group(chunks),end=start+90;
  ribbon.userData.s=start;
  if(divided){
   // Two carriageways, with a raised concrete centre divider.
   const t=paving('express');
   patch(ribbon,start,end,-6.26,2.88,0,0,t,12,1.5);
   patch(ribbon,start,end,12.62,3.48,0,0,t,12,1.5);
   patch(ribbon,start,end,2.83,2.958,0,.682,terrain.curb,.92,1.5);
   patch(ribbon,start,end,2.958,3.39,.682,.682,terrain.curb,.92,1.5);
   patch(ribbon,start,end,3.39,3.54,.682,0,terrain.curb,.92,1.5);
   for(const dir of [-1,1]){
    const e=dir===-1?-6.26:12.62;
    const sea=route==='coast';
    patch(ribbon,start,end,e,e+dir*.575,0,-.079,terrain.curb,1.56,1.5);
    if(sea){
     patch(ribbon,start,end,e+dir*.575,e+dir*.584,-.075,-5.45,terrain.curb,5,1.5)
    }else{
     patch(ribbon,start,end,e+dir*.575,e+dir*7,-.079,0,terrain.verge,9,1.5);
     const high=route==='hills';
     patch(ribbon,start,end,e+dir*7,e+dir*21,0,high?6.63:.5,terrain.verge,12,3,false,high?1.68:.38);
     patch(ribbon,start,end,e+dir*21,e+dir*60,high?6.63:.5,high?12:.5,terrain.verge,16,5,false,1.12)
    }
   }
   return
  }
  patch(ribbon,start,end,-edge,edge,0,0,terrain.road,10.5,1.5);
  for(const sign of [-1,1]){
   const sea=(route==='west'?sign>0:sign<0)&&['east','west','coast'].includes(route);
   const side=sign*edge,curb=side+sign*.23;
   patch(ribbon,start,end,side,side,-.047,.139,terrain.white,1,1.5,true);
   patch(ribbon,start,end,side,curb,.139,.139,terrain.white,1,1.5,true);
   const width=sea?1.78:2.53;
   patch(ribbon,start,end,curb,curb+width*sign,.137,.137,terrain.curb,width,1.5);
   if(sea){
    patch(ribbon,start,end,curb+width*sign,sign*11,.132,-.68,terrain.verge,4,3,false,.27);
    patch(ribbon,start,end,sign*11,sign*14,-.61,-13,terrain.earth,1,2,false,1)
   }else{
    patch(ribbon,start,end,curb+width*sign,sign*17,.136,.088,terrain.verge,8,3);
    patch(ribbon,start,end,sign*17,sign*63,.081,route==='hills'?13:-1.2,terrain.verge,13,4,false,1.37)
   }
  }
 }
 function clear(){
  chunks.traverse(o=>{if(o.geometry?.userData.road)o.geometry.dispose()});chunks.clear();hazards.clear()
 }
 function build(run){
  curve=run.road;
  if(run.route.id==='lessons'){route=run.route.id;return}
  if(route!==run.route.id){
   clear();route=run.route.id;
   for(let z=-90;z<run.end+245;z+=90)segment(z)
  }else hazards.clear();
  for(const a of run.events){
   const marker=zone(a.type,run.route);place(marker,a.z,a.lane*laneWidth,.018);
   marker.userData.s=a.z;hazards.add(marker)
  }
  for(const c of run.checks){
   const marker=checkpoint(c.limit);place(marker,c.z,0,.017);
   marker.userData.s=c.z;hazards.add(marker)
  }
  for(const h of run.holes){
   const o=pit();place(o,h.z,h.lane*laneWidth,.022);o.userData.s=h.z;hazards.add(o)
  }
 }
 function display(s,menu){
  for(const obj of chunks.children)obj.visible=obj.userData.s-s<(menu?85:238)&&obj.userData.s-s> -177;
  for(const obj of hazards.children)obj.visible=!menu&&obj.userData.s-s<176&&obj.userData.s-s> -75
 }
 return {place,point,build,display,root,patch,terrain,paving}
}
export function pit(){
 const g=group();
 const m=ink('pothole',384,256,(a,w,h)=>{
  const rnd=rng(154);
  a.translate(w/2,h/2);
  for(let i=0;i<22;i++){
   let x=0,y=0;a.beginPath();a.moveTo(0,0);
   const angle=TAU*rnd();
   for(let j=0;j<14;j++){x+=13*cos(angle)+17*(rnd()-.5);y+=10*sin(angle)+15*(rnd()-.5);a.lineTo(x,y)}
   a.strokeStyle='#242127';a.lineWidth=rnd()*3;a.stroke();
  }
  const ring=Array.from({length:46},(_,i)=>{const a=i*TAU/46;return [cos(a)*(103+rnd()*40),sin(a)*(61+rnd()*34)]});
  for(const [s,y,c] of [[1.11,0,'#87705d'],[1.02,1,'#373039'],[.94,7,'#170f18'],[.82,18,'#282533']]){
   a.beginPath();for(const p of ring)a.lineTo(p[0]*s,p[1]*s+y);a.closePath();a.fillStyle=c;a.fill()
  }
  for(let i=0;i<74;i++){
   const angle=rnd()*TAU,rad=1+rnd()*.46;a.fillStyle=['#746668','#38343c','#a9987d'][i%3];
   a.fillRect(114*cos(angle)*rad,81*sin(angle)*rad,2+5*rnd(),1+rnd()*5)
  }
 },false,true);
 plane(g,0,0,0,2.386,2.428,m,0,-PI/2);
 // Worn amber warning paint — a game cue, never a real road marking.
 for(const s of [-1,1])for(let i=0;i<3;i++){
  const stripe=box(g,s*1.08,.007,.7-i*.62,.19,.012,.31,'!#ff9035');stripe.rotation.y=-.34
 }
 return batch(g)
}
const signs={pick:['PICK UP','#ffca22','#1c2122'],stop:['ONE STOP','#ffeccb','#193c3d'],gas:['GAS','#39e6e6','#1e2641'],link:['LINK ROAD','#8bf296','#152e27'],finish:['FINISH','#ffc632','#16181b']};
function petrol(p){
 const g=group(p,3.36,.127,-.28);
 for(const k of [-1,1])box(g,1.11,1.49,k*2.99,.286,3.1,.286,'#127980');
 box(g,.803,3.19,0,4.27,.451,9.27,'#04a3b4');
 box(g,.799,3.047,0,4.293,.082,9.291,'!#faf2d0');
 box(g,.8,2.96,0,4.3,.067,9.293,'#065b67');
 for(const k of [-1,1]){
  const pump=group(g,-.187,0,k*1.74);
  box(pump,0,.722,0,.65,1.45,.97,'#f7f4e9');box(pump,0,.369,0,.706,.722,1.055,'#057e91');
  box(pump,-.325,1.139,0,.074,.44,.68,'#153843');
  plane(pump,-.367,1.183,0,.572,.266,label('J$210','#103641','#5bf5ec',2,true),-PI/2);
  for(const i of [-1,1])rod(pump,[-.1,1.421,.478],[-.181+i*.105,.288,.627],.031,'#1d2021');
  box(pump,0,1.472,0,.74,.066,1.066,'#157c88')
 }
 plane(g,.79,3.197,4.642,3.47,.352,label('ISLAND  •  GAS','#177184','#fff4d7',8,true));
}
function zone(type,route){
 const p=group(),[word,bg,fg]=signs[type],left=type==='pick',side=left?-1:1;
 if(type==='finish'){
  for(const s of [-1,1])box(p,5.86*s,2.89,0,.267,5.77,.348,fg);
  const board=ink('finish-banner',1024,128,(a,w,h)=>{
   a.fillStyle=bg;a.fillRect(0,0,w,h);
   for(const i of [0,716])checkers(a,i,0,308,h,5);
   print(a,'FINISH',512,56,127,fg,354)
  },true);
  plane(p,0,5.522,.05,11.94,1.47,board);
  plane(p,0,0,0,10.88,1.14,ink('finish-line',1024,120,(a,w,h)=>checkers(a,0,0,w,h,19)),0,-PI/2);
 }else if(type==='stop'){
  const g=group(p,-5.963,.139,.13);
  box(g,0,1.382,0,.098,2.759,.095,'#525350');
  box(g,0,2.341,0,1.657,.6,.091,fg);
  plane(g,0,2.341,.051,1.571,.501,label(word,bg,fg,3,true))
 }else{
  const marker=ink('lane-'+word,384,512,(a,w,h)=>{
   a.fillStyle=bg;a.fillRect(0,0,w,h);
   a.fillStyle=fg;a.fillRect(12,12,w-24,h-24);
   a.fillStyle=bg;a.fillRect(19,19,w-38,h-38);
   const parts=word.split(' ');
   parts.forEach((v,i)=>print(a,v,192,parts.length===1?243:144+199*i,parts.length===1?284:213,fg,310))
  });
  plane(p,0,.004,3.08,2.721,5.347,marker,0,-PI/2);
  for(const s of [-1,1]){
   for(let i=0;i<6;i++)box(p,1.437*s,0,6.714+i*2.191,.105,.012,1.43,'!'+bg)
  }
  if(type==='gas')petrol(p);
  const pole=group(p,side*2.924,.125,-2.034);
  rod(pole,[0,0,0],[0,3.614,0],.056,'#555957');
  box(pole,0,3.1,0,2.33,.858,.09,fg);
  plane(pole,0,3.1,.048,2.227,.756,label(word,bg,fg,2.84,true));
  if(left){
   box(pole,-.043,2.367,0,1.672,.53,.094,'#121d27');
   plane(pole,-.043,2.367,.054,1.6,.488,label(route.to.toUpperCase(),'#122837','#fff2c2',3,true))
  }
 }
 return batch(p)
}
function checkpoint(limit){
 const p=group();
 for(const s of [-1,1]){
  const post=group(p,5.952*s,.119,0);
  cyl(post,0,1.207,0,.056,.066,2.47,'#626564');
  const m=ink('kph'+limit,192,192,(a,w,h)=>{
   a.translate(96,96);
   for(const [rad,col] of [[96,'#fff'],[93,'#b92c27'],[77,'#fff9e4']]){
    a.fillStyle=col;a.beginPath();a.arc(0,0,rad,0,TAU);a.fill()
   }
   print(a,String(limit),0,-10,129,'#1a2023',136);
   print(a,'km/h',0,44,27,'#1a2023',83,'ANInk')
  },true,true);
  plane(post,0,2.548,0,1.259,1.259,m);
  plane(post,0,1.53,.062,1.363,.455,label('SPEED CHECK','#233d64','#fffceb',3.3,true));
  for(let j=0;j<4;j++){
   const cone=group(post,-s*.86,0,-6+j*3);
   box(cone,0,-.081,0,.35,.075,.35,'#181a21');
   cyl(cone,0,.192,0,.028,.175,.466,'#f3561f',10);
   cyl(cone,0,.23,0,.077,.112,.112,'!#fff2ce',10)
  }
 }
 return batch(p)
}
