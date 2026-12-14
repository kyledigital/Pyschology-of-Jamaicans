/* Original articulated figures. Local +Z is forward. Distances, foot plants and
   bends use metre units, independent of the refresh rate. */
import {T,group,mesh,box,ell,rod,cyl,profile,torus,round,quad,plane,label,batch,soft,ink,print,flag,vec,path,PI,TAU,abs,max,min,clamp,sin,cos,sqrt,mix,ramp} from './kit.js';
const looks=[
 {female:true,skin:'#955135',lip:'#8c3030',blouse:'#ffae17',pants:'#1c4466',sneaker:'#fff0c8',hair:'#241c22',style:'puff',scale:1.005},
 {skin:'#743a25',lip:'#642e27',blouse:'#00a27f',pants:'#182438',sneaker:'#d6e4ed',hair:'#151219',style:'fade',scale:1.065},
 {female:true,skin:'#b86842',lip:'#a9232a',blouse:'#e94831',pants:'#f4e0ab',sneaker:'#fffaf1',hair:'#20151c',style:'braids',scale:.983},
 {skin:'#75442d',lip:'#602b25',blouse:'#e8ece5',pants:'#232431',sneaker:'#55382c',hair:'#1a1213',style:'cap',scale:1.049},
 {skin:'#9f5a39',lip:'#883a29',blouse:'#3983be',pants:'#b38b4e',sneaker:'#eee1b1',hair:'#291e19',style:'locks',scale:1.03},
 {female:true,skin:'#673420',lip:'#913027',blouse:'#03a7ac',pants:'#211f34',sneaker:'#f7e9cf',hair:'#201619',style:'wrap',scale:.963}
];
const pair=[-1,1],gold='#f4ad30',inkBlack='#141621',ivory='#fff8dd',watch='#302f29';
export function head(p,L,detail){
 const {skin,lip,hair,female,style}=L,neck=group(p),face=group(neck,0,.1,.015);
 face.scale.setScalar(female?1.02:1.045);
 // Jaw to crown. Keep the chin projected past the neck.
 profile(face,[[-.118,.022,.033,.047],[-.108,.045,.051,.034],[-.084,.065,.076,.016],[-.054,.073,.089,.004],[-.026,.08,.094,-.001],[.013,.081,.094,-.004],[.062,.082,.092,-.005],[.092,.067,.084,-.005],[.116,.042,.057],[.127,.006,.018]],skin,detail?21:11,.89);
 for(const s of pair){
  ell(face,s*.081,-.018,.001,.015,.027,.014,skin,9);
  if(female){
   ell(face,s*.087,-.038,.01,.007,.008,.007,gold,7);
   torus(face,s*.091,-.065,.011,.024,.0038,gold,13,5).rotation.y=.37*s
  }
  const eye=group(face,s*.034,.001,.086);eye.rotation.y=s*.31;
  ell(eye,0,0,0,.019,.007,.005,'#eed8bb',9);
  ell(eye,-s*.001,.0005,.004,.0068,.0065,.003,'#341d14',8);
  ell(eye,-s*.001,.001,.0062,.0043,.005,.002,inkBlack,7);
  if(detail){
   ell(eye,.001,.003,.008,.0017,.0017,.001,ivory,6);
   path(eye,[[-.018,0,.003],[0,.006,.006],[.018,0,.003]],.0018,inkBlack,4,false,5)
  }
  path(eye,[[-s*.019,.014,.002],[s*.004,.02,.003],[s*.022,.016,.002]],female?.003:.0049,hair,5,false,4);
  ell(face,.017*s,-.038,.091,.009,.006,.008,skin,7);
  if(!female){
   ell(face,s*.016,-.06,.09,.019,.006,.004,hair,7).rotation.z=-s*.24;
   if(style==='cap'||style==='fade'){
    rod(face,[s*.075,-.026,.033],[s*.056,-.084,.055],.007,hair,.01);
    rod(face,[s*.056,-.084,.055],[s*.019,-.108,.074],.01,hair,.014)
   }
  }
 }
 ell(face,0,-.019,.094,.012,.028,.011,skin,9);
 ell(face,0,-.034,.104,.016,.012,.013,skin,9);
 ell(face,0,-.074,.092,.021,.007,.006,lip,9);
 ell(face,0,-.067,.092,.026,.005,.006,lip,10);
 path(face,[[-.026,-.065,.091],[0,-.07,.098],[.026,-.065,.091]],.0016,'#361925',4,false,5);
 if(!female)ell(face,0,-.103,.077,.029,.016,.012,hair,9);
 if(style==='cap'){
  ell(face,0,.073,-.012,.096,.071,.11,L.marshal?'#1c2439':'#193a30',14);
  ell(face,0,.052,.093,.089,.011,.094,L.marshal?'#0d1632':'#1d4637',14).rotation.x=.1;
  plane(face,0,.09,.098,.068,.031,ink('cap',100,50,(a,w,h)=>flag(a,0,0,w,h)),0,-.12);
  for(const s of pair){ell(face,s*.037,.003,.095,.035,.024,.013,inkBlack,10).rotation.y=s*.22}
  rod(face,[-.022,.004,.109],[.022,.004,.109],.004,'#3e2d21')
 }else if(style==='wrap'){
  ell(face,0,.075,-.027,.106,.104,.128,'#e3492b',14);
  for(let j=0;j<3;j++)torus(face,0,.081+j*.027,0,.09-j*.007,.015,j%2?gold:'#ce3523',17).rotation.x=PI/2-.24;
  for(const s of pair)ell(face,.035*s,.138,.045,.037,.079,.043,'#ffb11f',9).rotation.z=-s*.53
 }else{
  ell(face,0,.068,-.018,.09,.078,.106,hair,13);
  if(style==='puff'){
   ell(face,0,.022,-.039,.088,.101,.077,hair,13);
   ell(face,0,.16,-.043,.098,.101,.097,hair,13);
   for(let i=0;i<22;i++){
    const a=2.4*i,b=Math.acos(2*(i+.5)/22-1);
    ell(face,.091*sin(a)*sin(b),.163+.088*cos(b),-.039+.088*cos(a)*sin(b),.032,.038,.035,hair,7)
   }
   torus(face,0,.103,-.025,.078,.01,'#f9c429',17).rotation.x=PI/2-.29;
   for(const s of pair)path(face,[[s*.073,.056,.051],[s*.078,.018,.043],[s*.069,-.006,.059]],.004,hair,4)
  }else if(style==='braids'||style==='locks'){
   const n=style==='locks'?12:18;
   for(let i=0;i<n;i++){
    const a=.884+i*(TAU-1.768)/(n-1),x=.091*sin(a),z=.107*cos(a);
    const length=(female?.276:.163)+.034*sin(i*4);
    path(face,[[x*.43,.109,-.019],[x,.066,z],[x*1.11,-length*.36,z-.017],[x*1.19,-length,z+.028]],female?.011:.016,hair,5,false,7);
    if(female&&i%4===1)ell(face,x*1.17,-length+.02,z+.016,.012,.018,.012,gold,6)
   }
  }else{
   for(let i=0;i<18;i++)ell(face,.069*cos(i*2.4),.102+.01*cos(3.1*i),.076*sin(i*2.4),.026,.028,.026,hair,7);
   ell(face,0,.119,-.005,.071,.048,.078,hair,10)
  }
 }
 return batch(neck)
}
function torso(p,L,detail){
 const f=L.female,{blouse,skin}=L;
 const w=f?.17:.201;
 profile(p,[[.01,.118,.082],[.046,f?.147:.176,.105],[.152,f?.111:.157,.087],[.232,.145,.107,.014],[.296,w,.113,.015],[.35,w+.002,.085],[.387,.124,.066],[.394,.06,.054]],blouse,16,.87);
 profile(p,[[.349,.061,.058,.003],[.4,.051,.048],[.475,.053,.052,.004]],skin,12);
 if(f){
  // Neckline and hems
  path(p,[[-.083,.386,.042],[-.061,.356,.079],[0,.329,.117],[.064,.358,.078],[.084,.387,.041]],.006,skin,6);
  path(p,[[-.071,.386,.049],[-.056,.359,.085],[0,.319,.122],[.053,.36,.087],[.074,.386,.049]],.0025,gold,4);
  ell(p,0,.317,.124,.007,.011,.004,gold,8);
  if(L.style==='puff'&&detail){
   path(p,[[-.15,.365,-.07],[-.13,.386,.021],[-.081,.32,.119],[.016,.237,.129],[.117,.153,.078],[.171,.061,.039]],.014,'#492535',6);
   const bag=group(p,.164,.084,.034);bag.rotation.z=.14;
   round(bag,0,0,0,.118,.153,.203,.029,'#b7432b',2);
   round(bag,.059,.018,0,.019,.078,.192,.009,'#da6943',1);
   box(bag,.072,-.005,0,.006,.027,.043,gold)
  }
 }else{
  for(const s of pair){
   quad(p,[[s*.02,.316,.13],[s*.106,.367,.07],[s*.058,.41,.054],[s*.012,.351,.105]],L.style==='fade'?gold:blouse,s<0);
   if(L.style==='fade'){
    rod(p,[.063*s,.392,-.02],[.194*s,.369,-.013],.013,gold);
    for(let i=0;i<2;i++)rod(p,[s*(.13+i*.022),.09,.066],[s*(.136+i*.022),.311,.093],.007,i?gold:'#143547')
   }
  }
  if(L.style==='fade'){
   plane(p,-.086,.294,.125,.072,.039,ink('chest',120,60,(a,w,h)=>flag(a,0,0,w,h)),0,.03);
   plane(p,0,.234,.128,.11,.123,label('10','','#ffda56',1,true))
  }
  if(L.style==='cap')for(let j=0;j<3;j++)ell(p,0,.292-j*.05,.128-j*.005,.006,.006,.006,trimGray,6)
 }
}
const trimGray='#636260';
export function occupant(index,driver=false){
 const L=looks[index],p=group();
 torso(p,L,false);
 const face=head(p,L,false);face.position.set(0,.455,.018);face.rotation.y=driver?.02:(index%2?-.19:.14);
 ell(p,0,.033,0,.157,.074,.113,L.pants,9);
 for(const s of pair){
  const hand=[s*.147,.291,.381],a=[s*.184,.321,0],elbow=[s*.207,.151,.15];
  rod(p,a,elbow,.065,L.blouse,.041);
  const wrist=driver?hand:[s*.079,.114,.307];
  rod(p,elbow,wrist,.043,L.skin,.03);ell(p,...wrist,.038,.032,.051,L.skin,8);
  rod(p,[s*.086,.024,-.017],[s*.094,.02,.375],.083,L.pants,.063);
  rod(p,[s*.094,.02,.375],[s*.088,-.273,.443],.061,L.pants,.041);
  ell(p,s*.088,-.27,.467,.049,.047,.082,L.sneaker,8)
 }
 return batch(p)
}
function segment(g,rings,col,n=10){
 // Y below the joint, elliptical limb profiles.
 return profile(g,rings.map(([y,w,d,z,x])=>[-y,w,d??w,z,x]).reverse(),col,n)
}
function arm(L,s){
 const {skin,blouse}=L,a=group(),b=group();
 ell(a,0,0,0,.058,.057,.06,L.female?skin:blouse,10);
 segment(a,[[0,.054],[.066,.056],[.143,.05],[.25,.037],[.284,.035]],skin);
 if(!L.female||L.style==='braids'){
  segment(a,[[-.022,.051],[.021,.068],[.125,.065],[.148,.065]],blouse,12);
  if(L.style==='fade')cyl(a,0,-.14,0,.066,.066,.014,gold)
 }
 ell(b,0,0,0,.036,.038,.037,skin,9);
 segment(b,[[0,.035],[.045,.044],[.13,.038],[.201,.026],[.234,.026]],skin);
 if(s===1){cyl(b,0,-.201,0,.033,.032,.024,L.female?gold:watch,10);if(!L.female)ell(b,s*.032,-.199,0,.008,.02,.021,silvery,8)}
 ell(b,0,-.264,.002,.024,.054,.042,skin,9).rotation.x=-.13;
 ell(b,-s*.012,-.262,.039,.015,.036,.014,skin,7).rotation.x=-.45;
 for(let i=0;i<4;i++){
  const z=.027-i*.017;
  rod(b,[0,-.29,z],[-s*.01,-.34+.004*abs(i-1),z+.006],.0093,skin,.007,6)
 }
 return {up:batch(a),low:batch(b)}
}
const silvery='#dfe5e6';
function leg(L,s){
 const a=group(),b=group(),foot=group(),{pants,sneaker}=L;
 segment(a,[[-.059,.066,.081],[.022,.093,.107],[.138,.086,.092],[.301,.065,.07],[.396,.055,.066],[.416,.054,.059]],pants,12);
 ell(b,0,0,0,.056,.065,.065,pants,10);
 segment(b,[[0,.055,.064],[.084,.059,.069,-.014],[.169,.057,.061,-.02],[.277,.042,.044,-.012],[.361,.038,.04],[.386,.045,.046]],pants);
 rod(b,[s*.048,-.04,-.015],[s*.038,-.34,-.011],.0037,L.female?'#365572':'#33384a',.0034,4);
 ell(foot,0,-.044,.04,.055,.052,.124,sneaker,11);
 round(foot,0,-.083,.044,.112,.029,.235,.014,'#c7bea9',1);
 round(foot,0,-.073,.046,.113,.018,.235,.008,ivory,1);
 for(let i=0;i<3;i++)box(foot,0,-.007-i*.004,.061+i*.016,.075,.003,.006,ivory);
 return {a:batch(a),b:batch(b),foot:batch(foot)}
}
const down=vec(0,-1,0),d=vec();
function point(part,a,b,len){
 d.subVectors(b,a);part.position.copy(a);part.scale.y=d.length()/len;
 part.quaternion.setFromUnitVectors(down,d.normalize())
}
// Feet trace a planted stance and a raised return. Solve both leg bones for
// the ankle so stride length remains the same at different frame intervals.
function poseLeg(parts,s,hipY,phase,walk,crouch){
 const f=phase+(s<0?PI:0),hip=vec(.093*s,hipY,0);
 const u=(f/TAU%1+1)%1;
 const travel=u<.5?1-u*4:-cos(TAU*(u-.5));
 const lift=u<.5?0:sin((u-.5)*TAU);
 const ankle=vec(s*(.112+.019*crouch),.098+.117*lift*walk,.06*s*(1-walk)+.243*travel*walk-.122*crouch);
 const delta=ankle.clone().sub(hip),dist=min(.818,delta.length());
 const a=.417,b=.405,l=(a*a-b*b+dist*dist)/(2*dist);
 const fwd=vec(0,delta.z,-delta.y).normalize();
 const knee=hip.clone().addScaledVector(delta.normalize(),l).addScaledVector(fwd,sqrt(max(0,a*a-l*l)));
 point(parts.a,hip,knee,a);point(parts.b,knee,ankle,b);
 parts.foot.position.copy(ankle);parts.foot.rotation.x=walk*lift*.46;parts.foot.rotation.y=s*.14
}
export function rider(index,marshal=false){
 const L=marshal?{...looks[3],marshal:true,pants:'#19264a',sneaker:'#171823',blouse:'#f2f2e5'}:looks[index%looks.length],root=group(),upper=group(root),trunk=group(upper);
 const hips=group(root),arms=[],legs=[];
 root.name=['Tash','Ricardo','Shan','Marlon','Neville','Bev'][index%6];
 root.scale.setScalar(L.scale);
 const face=head(upper,L,true);face.position.set(0,.443,.011);
 torso(trunk,L,true);
 if(marshal){
  profile(trunk,[[.066,.191,.115],[.15,.163,.112],[.265,.199,.132,.008],[.336,.201,.118],[.376,.144,.088]],'#cdf43a',16,.76);
  for(const s of pair){
   quad(trunk,[[s*.079,.127,.126],[s*.121,.127,.107],[s*.156,.355,.091],[s*.113,.371,.098]],'!#e3e7e9',s<0);
   rod(trunk,[s*.066,.376,0],[s*.19,.352,-.01],.028,'#253150')
  }
  profile(trunk,[[.093,.186,.121],[.13,.176,.119]],'!#e9edef',16,.76);
  plane(trunk,0,.247,.151,.197,.057,label('TRAFFIC','#15254d','#fbfff7',3.5,true));
  profile(trunk,[[.028,.186,.12],[.069,.186,.117]],inkBlack,16,.76)
 }
 batch(trunk);
 profile(hips,[[-.061,.136,.101,-.026],[-.006,.166,.117,-.019],[.069,.148,.101],[.094,.134,.092]],L.pants,14,.91);
 profile(hips,[[.075,.15,.104],[.093,.145,.101]],L.female?'#643c33':'#241e13',13);box(hips,0,.084,.105,.041,.024,.009,gold);
 batch(hips);
 const blob=soft(root,0,.017,.02,.72,.46,.69);
 for(const s of pair){
  const a=arm(L,s),l=leg(L,s);arms.push(a);legs.push(l);
  upper.add(a.up,a.low);root.add(l.a,l.b,l.foot)
 }
 const paddle=marshal?group(upper):null;
 if(paddle){
  rod(paddle,[0,-.127,0],[0,.276,0],.018,'#242d49');
  for(const [j,color] of ['#271c24','!#fffbe4','!#ce211c'].entries()){
   const disc=cyl(paddle,0,.404,.016*j,.288-.022*j,.288-.022*j,.021,color,8);
   disc.rotation.set(PI*.5,PI/8,0);
  }
  plane(paddle,0,.408,.048,.407,.177,label('STOP','','#fff8df',2.3,true));batch(paddle)
 }
 function pose(t,{walk=0,distance=0,wave=0,crouch=0,look=0,bag=0}={}){
  const phase=TAU*distance/(1.21*L.scale),breath=sin(t*2.16+index*1.131),sway=sin(t*.85+index);
  const hipY=.899-.029*walk*abs(cos(phase))-.316*crouch+.003*breath;
  hips.position.y=hipY;upper.position.y=hipY+.016+.003*breath;
  upper.rotation.set(.06*walk+.82*crouch,.129*sin(phase)*walk-.12*sway*(1-walk),.024*sway-.071*wave);
  upper.position.z=.018*crouch;
  face.rotation.set(.037*breath+.11*crouch,look+.13*sin(t*.73),-.046*sway);
  for(let j=0;j<2;j++){
   const s=pair[j],a=arms[j],swing=cos(phase)*walk*s;
   const active=s===(marshal?1:-1)?wave:0,side=L.female?.16:.189;
   const shoulder=vec(s*side,.323,0),elbow=vec(s*(side+.052+.16*active+.021*bag),.065+.328*active,.017-.142*swing+.033*breath+.083*active);
   const wrist=vec(s*(side+.033+.186*active+.054*cos(t*7)*active),-.16+.035*abs(swing)+.782*active+.16*crouch,.104-.25*swing+.147*active+.137*crouch);
   if(s===1&&L.style==='puff'){elbow.x+=.049;wrist.x+=.071}
   if(marshal&&s===1){
    elbow.set(.258+.166*active,.069+.284*active,.051+.068*active);
    wrist.set(.29+.27*active,-.139+.697*active,.151+.032*active);
    paddle.position.copy(wrist);paddle.rotation.z=-1.25+active*1.178
   }
   point(a.up,shoulder,elbow,.278);point(a.low,elbow,wrist,.235);
   poseLeg(legs[j],s,hipY,phase,walk,crouch)
  }
  blob.visible=crouch<.78
 }
 pose(0);return {root,pose}
}
