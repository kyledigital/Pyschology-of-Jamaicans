/* Original sprint rigs. Local +Z is down the straight. The ankle trajectory
   sets toe strike, contact, push-off and recovery. Knees and elbows are solved
   from fixed upper/lower limb lengths at every step. */
import {T,PI,TAU,group,mesh,vec,cyl,profile,box,ell,rod,path,plane,torus,ink,print,flag,soft,batch,clamp,mix,ramp,sin,cos,max,min,abs,sqrt} from './kit.js';
import {head} from './people.js';
const kits=[
 {vest:'#ffcc12',trim:'#057047',edge:'#171b21',tight:'#0b1b23',shoe:'#adff22',band:'#046b3d',baton:'#ffdc55'},
 {vest:'#16ccde',trim:'#151842',edge:'#fcfffe',tight:'#14234c',shoe:'#ff6f32',band:'#092342',baton:'#007f9f'},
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
  print(a,['KINGSTON','EAST','WEST'][team],123,19,41,ivory,219);print(a,String(100*(team+1)+id+1),124,96,129,'#111b25',228)
 });
 plane(torso,0,.264,.133,.195,.136,bib,0,-.21);
 plane(torso,0,.272,-.124,.195,.136,bib,PI,-.078);
 if(!team)plane(torso,-.069,.37,.134,.079,.039,ink('chest-flag',128,64,(a,w,h)=>flag(a,0,0,w,h)));
 torso.scale.x=bw;
 cyl(torso,0,.472,0,.059,.067,.108,c,12);
 torus(torso,0,.439,.008,.071,.01,k.trim,16).rotation.x=PI*.5;
 return batch(torso)
}
// [fraction of gait, ankle height, forward reach, shoe pitch]
const cycle=[[0,.099,.264,0],[.062,.095,.035,0],[.14,.11,-.243,.095],[.218,.232,-.507,1.01],[.302,.48,-.603,1.22],[.426,.731,-.439,.997],[.545,.704,-.16,.631],[.664,.562,.219,.33],[.775,.495,.532,.066],[.849,.379,.601,-.172],[.932,.201,.466,-.061]];
function gait(t,j){
 let i=0;while(i+1<cycle.length&&cycle[i+1][0]<=t)i++;
 const n=cycle.length,k=cycle[i],b=cycle[(i+1)%n],u=(t-k[0])/((b[0]||1)-k[0]);
 const p=cycle[(i+n-1)%n][j],q=k[j],r=b[j],s=cycle[(i+2)%n][j];
 return .5*((2*q)+(r-p)*u+(2*p-5*q+4*r-s)*u*u+(3*q-3*r+s-p)*u*u*u)
}
export function sprinter(team,id){
 const i=(id+team*2)%6,skinTone=skin[i],female=[1,3,5].includes(i),k=kits[team];
 const root=group();root.rotation.y=PI/2;
 const trunk=kit(root,k,skinTone,id,team,female);
 const face=head(root,{female,skin:skinTone,hair:'#1c1619',lip:'#76372c',style:['fade','puff','fade','braids','locks','puff'][i]},true);
 const band=group(face);cyl(band,0,.145,0,.096,.097,.029,k.band,20).scale.z*=1.145;
 plane(band,0,.146,.112,.043,.022,ink('runner-stripe'+team,67,30,(a,w,h)=>{a.fillStyle=k.vest;a.fillRect(0,0,w,h)}));
 const arms=pair.map(s=>upper(root,k,skinTone,s)),legs=pair.map(s=>lower(root,k,skinTone,s,female,2+team));
 soft(root,0,.004,0,1,1.49,.29,'#461e27');
 const chest=vec(),look=vec(),hand=vec();
 function pose(distance,pace,which,stretch=0,receive=0,ready=0,t=0,calm=false){
  const t0=calm?.715:((distance/4.032+i*.203)%1+1)%1;
  const high=ramp(pace,3,9.1),sway=sin(TAU*t0),bob=(.5-.5*cos(TAU*(t0-.06)*2));
  const h=mix(.889+bob*(.065+.032*high),.784+.008*sin(t*2.2+i),ready);
  const lean=mix(.175+.065*high+.09*stretch,.559+.026*sin(t*1.93),ready);
  const shoulderWidth=female?.165:.185;
  trunk.position.set(0,h,0);trunk.rotation.set(lean,-.213*sway*(1-ready),.029*sin(t0*TAU),'YXZ');
  chest.set(0,.396,0).applyQuaternion(trunk.quaternion).add(trunk.position);
  look.set(0,.481,.033).applyQuaternion(trunk.quaternion).add(trunk.position);
  face.position.copy(look);face.rotation.set(.022+lean*.169,.037*sway-.37*receive,0);
  for(const l of legs){
   const {hip,ankle,knee,s}=l;
   const u=(t0+(s>0?.5:0))%1;
   const angle=mix(gait(u,3),s<0?0:.79,ready);
   const plant=.095*cos(angle)+max(.185*sin(angle),-.063*sin(angle));
   const rise=max(.097,gait(u,1)),reach=gait(u,2);
   hip.set(s*.093,h,.012*s*sway);
   ankle.set(s*.059,max(plant,mix(.097+(rise-.097)*(.74+high*.26),s<0?.096:.209,ready)),mix(reach*(.772+.228*high),s<0?.229:-.584,ready));
   joint(hip,ankle,knee,.447,.456,1);
   fit(l.thigh,hip,knee,.455);fit(l.shin,knee,ankle,.461);
   l.shoe.position.copy(ankle);l.shoe.rotation.set(angle,s*.045,0);
   l.shadow.position.set(ankle.x,.007,ankle.z+.052);
   l.shadow.visible=ankle.y<.36
  }
  for(const a of arms){
   const {shoulder,elbow,wrist,s}=a;
   shoulder.set(shoulderWidth*s,.394,0).applyQuaternion(trunk.quaternion).add(trunk.position);
   const cycle=(t0+(s<0?.5:0))%1,sw=cos((cycle-.21)*TAU);
   const alpha=mix(-.313+1.055*sw,s>0?.812:-1.39,ready);
   const beta=alpha+1.43+.268*sw;
   elbow.set(s*.242,shoulder.y-.299*cos(alpha),shoulder.z+.299*sin(alpha));
   wrist.set(s*(.175-.074*sw),elbow.y-.249*cos(beta),elbow.z+.249*sin(beta));
   if(s===which&&(stretch||receive)){
    const w=max(stretch,receive);
    wrist.lerp(axis.set(s*.195,1.235,stretch?.621:-.469),w);
    joint(shoulder,wrist,elbow,.306,.273,-1)
   }
   fit(a.a,shoulder,elbow,.302);fit(a.b,elbow,wrist,.27);
   a.hand.position.copy(wrist);a.hand.rotation.x=-beta;
   if(s===which)hand.set(0,-.05,.009).applyQuaternion(a.hand.quaternion).add(wrist)
  }
  return hand
 }
 return {root,pose,k}
}
export function baton(parent,team){
 const g=group(parent),k=kits[team];
 cyl(g,0,0,0,.018,.018,.296,k.baton,14);
 for(const s of pair){
  cyl(g,0,.128*s,0,.019,.019,.018,ivory,14);
  cyl(g,0,.099*s,0,.0184,.0184,.01,k.edge,14)
 }
 return batch(g)
}
