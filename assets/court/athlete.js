// Court footwork and swings, using the relay game’s articulated athlete geometry.
import {T,PI,TAU,group,mesh,vec,cyl,profile,box,ell,rod,path,plane,torus,ink,print,flag,soft,batch,clamp,mix,ramp,sin,cos,max,min,abs,sqrt} from '../probox3d/kit.js';
import {head} from '../probox3d/people.js';
const kits=[
 {vest:'#ffcc12',trim:'#057047',edge:'#171b21',tight:'#0b1b23',shoe:'#adff22',band:'#046b3d',baton:'#ffdc55'},
 {vest:'#f95639',trim:'#151842',edge:'#fcfffe',tight:'#14234c',shoe:'#ffe657',band:'#092342',baton:'#007f9f'},
 {vest:'#ff3c66',trim:'#5c1140',edge:'#ffc04c',tight:'#420d32',shoe:'#fff5d0',band:'#420d32',baton:'#f84166'}
];
const skin=['#7c4028','#995437','#65351f','#a55a33','#8a4726','#67351f'],ivory='#fffbed',sole='#112132';
const minus=vec(0,-1,0),axis=vec(),pair=[-1,1];
function limb(p,rings,col,n=12){
 return profile(p,rings.map(([d,x,z,dz=0,dx=0])=>[-d,x,z??x,dz,dx]).reverse(),col,n)
}
function fit(o,a,b,base){
 axis.subVectors(b,a);const len=max(.001,axis.length());
 o.position.copy(a);o.quaternion.setFromUnitVectors(minus,axis.multiplyScalar(1/len));o.scale.y=len/base
}
function joint(base,end,mid,ab,bc,front){
 const dy=end.y-base.y,dz=end.z-base.z,dx=(end.x-base.x)/2;
 const a=sqrt(max(.00001,ab*ab-dx*dx)),b=sqrt(max(.00001,bc*bc-dx*dx));
 let d=sqrt(dy*dy+dz*dz)||.001;
 const y=dy/d,z=dz/d;
 d=clamp(d,abs(a-b)+.001,a+b-.0002);
 end.y=base.y+y*d;end.z=base.z+z*d;
 const along=(a*a-b*b+d*d)/(2*d),height=sqrt(max(0,a*a-along*along))*front;
 return mid.set(base.x+dx,base.y+along*y+height*z,base.z+along*z-height*y)
}
function lower(parent,k,c,s,female,num){
 const thigh=group(parent),shin=group(parent),shoe=group(parent);
 const w=female?.905:1;
 limb(thigh,[[0,.072,.081],[.058,.09,.106],[.14,.09,.106],[.22,.082,.099,.007],[.34,.064,.078,.006],[.414,.051,.057],[.455,.05,.052]],c);
 limb(thigh,[[.002,.079,.088],[.066,.093,.111],[.145,.092,.109],[.211,.086,.107,.006],[.247,.081,.105,.008]],k.tight);
 limb(thigh,[[.227,.085,.107,.007],[.247,.083,.105,.008]],k.trim);
 path(thigh,[[.081*s,.016,0],[.096*s,-.092,0],[.085*s,-.219,.006]],.008,k.vest,5,false,5);
 if(s===-1){
  plane(thigh,-.111,-.156,.013,.112,.083,ink('hip'+num,128,92,(a,w,h)=>{
   a.fillStyle='#fffbee';a.fillRect(0,0,w,h);print(a,String(num),w/2,h*.45,81,'#101c25',w*.86)
  }),-PI/2)
 }
 ell(shin,0,-.016,.01,.051,.059,.056,c,10);
 limb(shin,[[.012,.045,.05],[.091,.053,.069,-.019],[.144,.056,.073,-.028],[.186,.052,.063,-.027],[.257,.036,.046,-.017],[.363,.025,.033,-.006],[.437,.029,.036],[.461,.029,.031]],c);
 limb(shin,[[.338,.03,.039,-.007],[.409,.031,.038,-.003],[.461,.034,.039,.003]],ivory);
 limb(shin,[[.341,.032,.04,-.007],[.367,.031,.04,-.006]],k.trim);
 for(const m of [thigh,shin])m.scale.x=w;
 profile(shoe,[[-.092,.042,.124,.061],[-.083,.052,.137,.067],[-.06,.052,.14,.07]],ivory,14,.82);
 profile(shoe,[[-.063,.049,.141,.072],[-.042,.049,.132,.069],[-.017,.046,.085,.026],[.011,.042,.057,-.004],[.023,.038,.047,-.006]],k.shoe,15,.89);
 for(const side of pair){
  path(shoe,[[.043*side,-.015,-.041],[.051*side,-.049,.045],[.039*side,-.049,.147]],.007,k.edge,5,false,5);
  for(const z of [.122,.162])cyl(shoe,side*.029,-.095,z,.008,.004,.009,sole,5)
 }
 for(let j=0;j<3;j++)rod(shoe,[-.034,-.003-j*.012,.039+j*.023],[.034,-.003-j*.012,.039+j*.023],.004,ivory,.004,5);
 const shadow=soft(parent,0,.007,0,.238,.483,.58,'#431a14');
 return {thigh:batch(thigh),shin:batch(shin),shoe:batch(shoe),shadow,s,hip:vec(),knee:vec(),ankle:vec()}
}
function upper(parent,k,c,s){
 const arm=group(parent),fore=group(parent),hand=group(parent);
 ell(arm,0,-.024,0,.069,.081,.078,c,11);
 limb(arm,[[.03,.06,.061],[.092,.062,.069,.002],[.164,.054,.062,.008],[.232,.043,.052],[.302,.036,.041]],c);
 ell(fore,0,0,0,.038,.039,.039,c,9);
 limb(fore,[[0,.035,.036],[.056,.043,.044],[.095,.039,.045],[.173,.03,.035],[.253,.023,.026],[.27,.024,.029]],c);
 if(s<0){
  limb(fore,[[.208,.03,.033],[.231,.029,.031]],k.vest);
  limb(fore,[[.235,.028,.03],[.249,.027,.03]],k.edge)
 }
 ell(hand,0,-.032,.003,.03,.053,.04,c);
 for(let j=0;j<4;j++)ell(hand,-s*.006,-.059,-.019+j*.015,.026,.031,.011,c,7);
 ell(hand,-s*.016,-.039,.031,.025,.025,.017,c,8);
 return {a:batch(arm),b:batch(fore),hand:batch(hand),s,shoulder:vec(),elbow:vec(),wrist:vec()}
}
function kit(parent,k,c,id,team,sex){
 const torso=group(parent),bw=sex?.903:1;
 profile(torso,[[-.064,.109,.107],[-.019,.16,.129],[.061,.147,.108],[.084,.137,.101]],k.tight,17,.89);
 profile(torso,[[.037,.151,.111],[.104,.134,.101],[.21,.145,.105],[.31,.184,.128,.013],[.368,.192,.122,.019],[.413,.193,.095],[.448,.14,.077],[.455,.077,.058]],k.vest,20,.925);
 profile(torso,[[.066,.148,.109],[.09,.145,.107]],k.trim,17);
 for(const side of pair){
  path(torso,[[.144*side,.085,0],[.148*side,.218,0],[.186*side,.314,.008],[.186*side,.389,.02]],.019,k.trim,6,false,8);
  path(torso,[[.138*side,.096,.027],[.145*side,.217,.031],[.183*side,.318,.041]],.008,k.edge,5,false,5);
  rod(torso,[side*.177,.382,.039],[side*.136,.417,.047],.041,k.vest,.044)
 }
 const bib=ink('bib'+team+id,248,176,(a,w,h)=>{
  a.fillStyle=ivory;a.fillRect(0,0,w,h);a.fillStyle=k.trim;a.fillRect(0,0,w,47);
  print(a,['KINGSTON','EAST','WEST'][team],123,19,41,ivory,219);print(a,String(team?8:24),124,96,129,'#111b25',228)
 });
 plane(torso,0,.264,.133,.195,.136,bib,0,-.21);
 plane(torso,0,.272,-.124,.195,.136,bib,PI,-.078);
 if(!team)plane(torso,-.069,.37,.134,.079,.039,ink('chest-flag',128,64,(a,w,h)=>flag(a,0,0,w,h)));
 torso.scale.x=bw;
 cyl(torso,0,.472,0,.059,.067,.108,c,12);
 torus(torso,0,.439,.008,.071,.01,k.trim,16).rotation.x=PI*.5;
 return batch(torso)
}
export function athlete(team){
 const id=team?1:0,i=(id+team*2)%6,skinTone=skin[i],female=[1,3,5].includes(i),k=kits[team];
 const root=group();root.rotation.y=PI/2;
 const trunk=kit(root,k,skinTone,id,team,female);
 const face=head(root,{female,skin:skinTone,hair:'#1c1619',lip:'#76372c',style:['fade','puff','fade','braids','locks','puff'][i]},true);
 const band=group(face);cyl(band,0,.145,0,.096,.097,.029,k.band,20).scale.z*=1.145;
 plane(band,0,.146,.112,.043,.022,ink('runner-stripe'+team,67,30,(a,w,h)=>{a.fillStyle=k.vest;a.fillRect(0,0,w,h)}));
 const arms=pair.map(s=>upper(root,k,skinTone,s)),legs=pair.map(s=>lower(root,k,skinTone,s,female,2+team));
 soft(root,0,.004,0,1,1.49,.29,'#461e27');

 const paddle=group(root),trim='#efff9b';
 cyl(paddle,0,0,0,.018,.018,.2,'#112733',12);
 for(let i=0;i<7;i++)torus(paddle,0,-.07+.021*i,0,.0184,.0024,'#65777c',10,4).rotation.x=PI/2;
 const blade=cyl(paddle,0,.211,0,.124,.124,.023,'#132433',24);
 blade.rotation.x=PI/2;blade.scale.z*=1.32;
 for(const j of pair){
  const face=cyl(paddle,0,.211,j*.013,.11,.11,.004,team?'#74e2cf':trim,24);
  face.rotation.x=PI/2;face.scale.z*=1.32;
  ell(paddle,0,.23,j*.016,.072,.098,.003,k.tight,12)
 }
 batch(paddle);
 const side=team?1:-1;
 root.rotation.y=team?0:PI;root.scale.setScalar(3.38);
 let distance=0,lastX=0,lastZ=0;
 function pose(x,z,now,dt,hit,quiet){
  const dx=x-lastX,dz=z-lastZ,dist=Math.hypot(dx,dz),moving=clamp(dist/Math.max(.01,dt)/12);
  lastX=x;lastZ=z;distance+=Math.min(.9,dist);
  const step=distance*1.44,shift=clamp(dx*side/Math.max(dt,.01)/14,-1,1);
  const h=.84+.036*moving*Math.abs(cos(step))+(quiet?0:.009*sin(now*.004))-.042*hit;
  root.position.set(x,.04,z);
  trunk.position.set(0,h,0);trunk.rotation.set(.24+moving*.09,.17-.75*hit+shift*.25,-shift*.16,'YXZ');
  face.position.set(0,.48,.026).applyQuaternion(trunk.quaternion).add(trunk.position);
  face.rotation.set(.012,.02+shift*.2,0);
  for(const l of legs){
   const {hip,ankle,knee,s}=l;
   hip.set(s*.094,h,0);
   ankle.set(s*.242+shift*.102*sin(step)*s,.098+.142*Math.max(0,s*cos(step))*moving,s*(.079+moving*.21*sin(step)));
   joint(hip,ankle,knee,.447,.456,1);fit(l.thigh,hip,knee,.455);fit(l.shin,knee,ankle,.461);
   l.shoe.position.copy(ankle);l.shoe.rotation.set(0,s*.2,0);l.shadow.position.set(ankle.x,.008,ankle.z+.042);
  }
  for(const a of arms){
   const {shoulder,elbow,wrist,s}=a;
   shoulder.set(.183*s,.386,0).applyQuaternion(trunk.quaternion).add(trunk.position);
   wrist.set(s*(s<0?.39-.24*hit:.28),h+(s<0?.224+.196*hit:.245-.12*hit),s<0?.431+.147*hit:.356-.225*hit);
   joint(shoulder,wrist,elbow,.306,.273,-1);
   fit(a.a,shoulder,elbow,.302);fit(a.b,elbow,wrist,.27);
   a.hand.position.copy(wrist);a.hand.rotation.x=-1.54;
   if(s<0){paddle.position.copy(wrist);paddle.position.z+=.05;paddle.rotation.set(.23,.5-hit,.91+.52*hit,'YXZ')}
  }
 }
 return {root,pose};
}
