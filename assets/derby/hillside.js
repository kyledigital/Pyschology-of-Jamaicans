import {T,group,box,plane,ink,flag,batch,rng,PI,cos,sin,TAU,shadow} from '../probox3d/kit.js';
import {rider} from '../probox3d/people.js';
import {vehicle} from '../probox3d/traffic.js';
import {grade} from './course.js';

// Closed-course detail. Position in metres along the centreline, then offset from the kerb.
export function hillside(scene,place){
 const spectators=[],districts=[],cars=[],r=rng(89);
 const black='#10292d',chalk='#f2ebce',pine='#77614b',green='#086449';
 const banner=ink('pennant',256,128,c=>flag(c,0,0,256,128));
 const roadside=group(scene);
 const rock=ink('limestone',512,256,(c,w,h)=>{
  c.fillStyle='#6f675d';c.fillRect(0,0,w,h);
  for(let j=0;j<4;j++)for(let i=-1;i<5;i++){
   const x=i*128+(j%2)*64,y=j*64;
   c.fillStyle=['#af9c89','#a19883','#b29f88','#aba492','#968876'][Math.floor(r()*5)];c.fillRect(x+1,y+2,126,60);
   c.fillStyle='#fffce040';c.fillRect(x+2,y+2,125,3);
   c.fillStyle='#33261651';c.fillRect(x+1,y+57,125,6)
  }
  for(let i=0;i<12500;i++){
   c.fillStyle=r()<.6?'#241d1d24':'#f1ead235';
   c.fillRect(r()*w,r()*h,r()*5,r()*3);
  }
 });
 const zinc=ink('zinc',512,256,(c,w,h)=>{
  for(let i=0;i<32;i++){
   const x=i*16,g=c.createLinearGradient(x,0,x+16,0);
   g.addColorStop(0,'#565956');g.addColorStop(.33,'#b1bec0');g.addColorStop(.61,'#99aaa9');g.addColorStop(1,'#697879');
   c.fillStyle=g;c.fillRect(x,0,16,h);
   for(let k=0;k<3;k++){
    c.fillStyle='#85482863';c.fillRect(x+r()*6,h,2+6*r(),-(r()**3)*122);
   }
   if(i%4===0)for(let y of [18,216]){c.fillStyle='#333631';c.fillRect(x+4,y,4,5)}
  }
 });
 // Terraced plots above the stone wall, looking out to the lower valley.
 for(let d=0;d<640;d+=32){
  const n=d/32,bank=n%4===1||n%4===2;
  const root=group(scene);districts.push({root,d});
  // Tin roofs below the road break up the valley between the palms.
  if(n%4!==3)for(let j=0;j<5;j++){
   const at=d+3+j*6;
   const cottage=place(root,group(),at,-15-r()*16,-4.3-r()*3,.28+r()*1.47);
   box(cottage,0,.48,0,3.7,2.72,4.62,['#d18959','#76a899','#fff0a6','#dbcdc0'][j%4]);
   const roof=['#b55b44','#38716a','#8a9da7'][j%3];
   for(const s of [-1,1])box(cottage,s*1.014,2.15,0,2.22,.12,5.0,roof).rotation.z=-s*.34;
   for(const x of [-1.08,1.08])box(cottage,x,1.06,2.32,.74,.75,.07,'#2c4447');
   box(cottage,0,.79,2.32,.73,1.41,.06,'#754634')
  }
  for(let j=0;j<4;j++){
   const s=d+4+j*8;
   const verge=place(root,group(),s,bank?5.3:5.93,bank?2.24:.18);
   verge.rotation.x=-Math.atan(grade(s));
   if(bank&&((n===1&&j>0)||n===5||n===13||n===18)){
    box(verge,0,.74,0,.066,1.48,8.16,zinc);
    for(const z of [-3.8,0,3.8])box(verge,-.044,.705,z,.11,1.65,.099,pine);
    box(verge,-.086,.264,0,.05,.063,8.15,pine);
   }else if(!bank&&n%4===3&&j>0){
    for(let i=0;i<10;i++){
     const h=1.12+r()*.12;
     box(verge,0,h*.5,i*.80-3.63,.069,h,.618,i%3?green:'#46897c')
    }
    box(verge,.05,.88,0,.082,.082,8.16,pine);
    box(verge,.05,.33,0,.082,.082,8.16,pine)
   }
   if(n%4===0||n%4===3){
    const verge=place(root,group(),s,4.9,.094);
    verge.rotation.x=-Math.atan(grade(s));
    for(let i=0;i<6;i++)box(verge,-.335,.081,i*1.33-3.33,.31,.206,1.335,i%2?chalk:black)
   }
  }
  // White painted stones and drainage grates mark the inside edge.
  for(const ds of [5,21]){
   const g=place(root,group(),d+ds,4.398,.03);
   g.rotation.x=-Math.atan(grade(d+ds));
   box(g,0,0,0,.293,.026,1.2,black);
   for(let i=0;i<12;i++)box(g,0,.019,i*.101-.57,.302,.013,.028,'#74706b')
  }
  if(n%3!==1){
   const plot=place(root,group(),d+14,-6.86,-.81);
   plot.rotation.x=-Math.atan(grade(d+14));
   box(plot,0,.15,0,4.3,.88,8.7,rock);
   box(plot,0,.586,0,4.46,.086,8.74,'#cca889')
  }
  batch(root);shadow(root,false)
 }
 // Spectators and route vehicles stay beyond the closed course.
 for(const [d,side,count] of [[14,-1,3],[89,1,2],[142,-1,2],[195,-1,3],[266,1,3],[337,-1,2],[397,1,3],[529,-1,3],[589,1,2],[602,-1,3]]){
  const stand=place(roadside,group(),d,side*5.51,.092);
  stand.rotation.x=-Math.atan(grade(d));
  box(stand,0,-.344,0,1.43,.76,6.4,'#bdad94');
  if(side===1){
   for(const z of [-3,0,3])box(stand,-.64,.52,z,.073,.998,.073,black);
   for(const y of [.38,.88])box(stand,-.64,y,0,.079,.058,6.02,green)
  }
  box(stand,0,1.73,-2.8,.053,3.52,.057,black);
  plane(stand,-.545*side,3.02,-2.8,1.05,.53,banner,-.35*side);
  for(let j=0;j<count;j++){
   const viewer=rider((spectators.length*3+1)%8);
   const at=d-1.21+j*1.1;
   place(scene,viewer.root,at,side*(5.5+r()*.37),.14,-side*(1.02+r()*.4),.92+r()*.17);
   spectators.push({...viewer,d:at})
  }
 }
 for(const d of [23,119,279,383,498,565]){
  const lot=place(roadside,group(),d,7.89,.11);
  lot.rotation.x=-Math.atan(grade(d));
  box(lot,0,-.25,0,5.11,.637,7.12,'#b78762');
  box(lot,0,.07,0,5.19,.11,7.31,'#c3b695');
  const car=place(scene,vehicle(d===119||d===383?'car':'van',d%7),d,7.25,.245,d%3===0?.11:PI-.26);
  car.rotation.x=(d%3===0?-1:1)*Math.atan(grade(d));cars.push({car,d});
 }
 batch(roadside);shadow(roadside,false);
 // Broken, moving shade from the verge. It remains legible even on low-power phones.
 const shade=new T.CanvasTexture((()=>{
  const c=document.createElement('canvas');c.width=512;c.height=512;
  const g=c.getContext('2d');
  for(let i=0;i<250;i++){
   const ang=r()*TAU,dist=r()*184,x=256+dist*cos(ang),y=256+dist*sin(ang);
   g.fillStyle='#0b15246d';g.beginPath();g.ellipse(x,y,9+35*r(),4+r()*17,ang,0,TAU);g.fill()
  }
  return c
 })());
 const dapple=new T.MeshBasicMaterial({map:shade,color:'#3e4564',depthWrite:false,transparent:true,opacity:.38,polygonOffset:true,polygonOffsetFactor:-2});
 const pools=group(scene);
 for(let d=8;d<610;d+=10+13*r()){
  const e=place(pools,group(),d,r()>.75?-3.61:3.55,.033);
  e.rotation.x=-Math.atan(grade(d));
  plane(e,0,0,0,4.2+3.55*r(),5.9,dapple,0,-PI/2)
 }
 return (at,t,quiet)=>{
  for(const {root,d} of districts)root.visible=d>at-44&&d<at+76;
  for(const {car,d} of cars)car.visible=d>at-12&&d<at+63;
  for(const s of spectators){
   s.root.visible=s.d>at-8&&s.d<at+39;
   if(s.root.visible)s.pose(quiet?0:t+s.d,{wave:quiet?.26:1,look:.02})
  }
 }
}
