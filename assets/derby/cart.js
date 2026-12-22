import {racer} from './rider.js';
import {T,group,mesh,box,round,ell,cyl,rod,torus,soft,batch,profile,plane,texture,canvas,rng,label,ink,flag,PI,TAU,clamp,sin,cos} from '../probox3d/kit.js';
const rnd=rng(731);
const sides=[-1,1],steel='#64605a',iron='#322d29',grip='#1c1b1b';
const finish=(color,map=null,shininess=14,specular='#35312b')=>new T.MeshPhongMaterial({map,color,shininess,specular});
function wood(tone,wear){
 const t=texture(canvas(512,192,(a,w,h)=>{
  a.fillStyle=tone;a.fillRect(0,0,w,h);
  for(let j=0;j<5000;j++){
   a.fillStyle=rnd()<.5?'#fff9a52c':'#21131547';
   a.fillRect(w*rnd(),h*rnd(),5+90*rnd()**3,rnd()*1.72);
  }
  for(let j=0;j<13;j++){
   a.fillStyle='#39201362';a.beginPath();a.ellipse(w*rnd(),h*rnd(),4+rnd()*11,rnd()*3.5,0,0,TAU);a.fill();
  }
  for(let i=0;i<wear;i++){
   const x=rnd()*w,y=(rnd()>.5?h:0)+(rnd()-.5)*(rnd()>.22?18:355);
   for(let j=0;j<22;j++){
    a.fillStyle=['#ab7452','#603e29','#593924','#88562e','#321f18'][Math.floor(rnd()*5)];
    a.fillRect(x+rnd()*25,y+rnd()*6,1+rnd()*11,1+rnd()*1.9)
   }
  }
  a.fillStyle='#fff3c545';a.fillRect(0,0,w,4);a.fillStyle='#1b11125a';a.fillRect(0,h-6,w,6);
 }));
 return finish('#fff9ed',t,10,'#20170f');
}
function fruitSkin(){
 const t=texture(canvas(256,128,(a,w,h)=>{
  a.fillStyle='#ff8a06';a.fillRect(0,0,w,h);
  for(let i=0;i<6700;i++){a.fillStyle=rnd()>.5?'#fff68054':'#a9360955';a.fillRect(rnd()*w,rnd()*h,1.5,1.35)}
 }),true);
 const m=finish('#ffedc3',t,28,'#60401b');m.bumpMap=t;m.bumpScale=.0008;return m;
}
export function buildCart(scene,createRider=racer,ridge=null){
 const base=group(scene),body=group(base),bed=group(body),crate=group(body,0,.367,-.67);
 const jade=wood('#21766a',285),gold=wood('#d6a025',182),pine=wood('#ac7547',83),dark=wood('#553c2d',40);
 // Optional finish and suspension belong to Citrus Ridge only. Handcart keeps its kit.
 if(ridge)ridge.finishBoards(jade,gold,pine,dark);
 const bolt=finish('#887e68',null,24,'#998573');
 let axleDistance=0,twist=0,lean=0,dip=0;
 const wheels=[],arms=[],rubber=finish('#262120'),orange=fruitSkin();
 soft(base,0,.021,.141,1.78,3.23,.97,'#0e1019',4);
 soft(base,.174,.024,.189,1.82,3.23,.61,'#141521',6);
 const nose=group(base,0,.18,-.73),rear=group(base,0,.18,.938);
 for(const axle of [nose,rear]){
  cyl(axle,0,0,0,.037,.037,1.163,iron,16).rotation.z=PI/2;
  box(axle,0,.014,0,.757,.053,.137,steel);
  cyl(axle,0,.028,0,.05,.05,.081,bolt,10);
  for(const side of sides){
   box(axle,side*.381,.01,0,.048,.089,.16,iron);
   soft(axle,side*.54,-.163,0,.294,.515,.95,'#0d111b',3);
  }
 }
 for(const side of sides)rod(bed,[side*.423,.218,-.376],[side*.43,.17,-.72],.014,steel);

 for(let j=0;j<6;j++)box(bed,-.362+j*.145,.244,-.08,.143,.055,1.93,dark);
 for(const i of sides){
  box(bed,i*.4,.199,-.095,.071,.077,1.97,iron);
  for(let n=0;n<3;n++){
   const y=.324+n*.095;
   box(bed,i*.442,y,.13,1.522,.094,.041,n===1?gold:jade).rotation.y=PI/2;
   for(let z of [-.53,.062,.77]){
    cyl(bed,i*.466,y,z,.011,.011,.009,bolt,8).rotation.z=PI*.5;
    cyl(bed,i*.42,y,z,.011,.011,.009,bolt,8).rotation.z=PI*.5;
   }
  }
  box(bed,i*.441,.574,.13,1.543,.04,.056,jade).rotation.y=PI/2;
  for(let n=0;n<3;n++)box(bed,i*.44,.33+n*.065,-.835,.41,.062,.04,jade).rotation.y=PI/2;
  box(bed,i*.438,.53,-.622,.032,.031,.077,steel);
  for(const axle of [nose,rear]){
   const tire=group(axle,i*.554,0,0);
   cyl(tire,0,0,0,.175,.175,.103,rubber,28).rotation.z=PI/2;
   for(let n=0;n<32;n++){let a=n*TAU/32;box(tire,0,.175*cos(a),.175*sin(a),.103,.012,.016,grip).rotation.x=a}
   torus(tire,i*.047,0,0,.13,.027,rubber,28).rotation.y=PI/2;
   cyl(tire,i*.056,0,0,.111,.111,.013,iron,24).rotation.z=PI/2;
   torus(tire,i*.065,0,0,.084,.009,steel).rotation.y=PI/2;
   cyl(tire,i*.084,0,0,.039,.039,.06,bolt,10).rotation.z=PI/2;
   for(let j=0;j<5;j++)cyl(tire,i*.07,.06*sin(j*TAU/5),.06*cos(j*TAU/5),.009,.009,.009,bolt,6).rotation.z=PI/2;
   for(let j=0;j<5;j++){
    const a=j*TAU/5;rod(tire,[i*.063,0,0],[i*.062,.084*sin(a),.084*cos(a)],.01,steel,.007,7)
   }
   torus(tire,i*.059,0,0,.11,.006,gold,24).rotation.y=PI/2;
   box(tire,0,.181,0,.065,.004,.012,'#938770');
   if(ridge){
    // Twin tread bands, rolled sidewall, stamped steel hub and a valve stem.
    for(const side of sides){
     cyl(tire,side*.031,0,0,.177,.177,.029,'#17191a',32).rotation.z=PI/2;
     torus(tire,i*(.071+.002*side),0,0,.127+side*.007,.002,'#59524a',32,5).rotation.y=PI/2
    }
    for(let k=0;k<5;k++){
     const angle=(k+.5)*TAU/5;
     cyl(tire,i*.066,.061*cos(angle),.061*sin(angle),.014,.014,.01,'#121616',9).rotation.z=PI/2
    }
    cyl(tire,i*.114,0,0,.024,.024,.012,iron,6).rotation.z=PI/2;
    rod(tire,[i*.064,.075,0],[i*.086,.068,0],.006,'#373330',.005,7);
    tire.userData.side=i
   }
   batch(tire);wheels.push(tire)
  }
 }
 for(let z of [-.73,.645])cyl(bed,0,.18,z,.037,.037,1,iron,16).rotation.z=PI/2;
 for(const z of [-1.046,-.421,.883]){
  for(let n=0;n<(z===.883?4:3);n++){
   const y=.306+.092*n;
   box(bed,0,y,z,.864,.091,.045,n===0||n===2?jade:gold);
   for(const i of sides)cyl(bed,i*.366,y,z,.012,.012,.061,bolt,10).rotation.x=PI/2;
  }
 }
 box(bed,0,.244,-1.07,.964,.073,.042,steel);
 for(let j=0;j<4;j++)box(bed,-.237+.157*j,.557,.612,.152,.43,.051,dark).rotation.x=.24;
 round(bed,0,.775,.664,.644,.059,.085,.023,pine);
 for(let j=0;j<3;j++)box(bed,0,.307,.224+j*.1,.703,.061,.099,pine);
 for(const i of sides){
  for(const k of sides)box(crate,i*.322,.125,k*.219,.034,.235,.03,dark);
  for(let n=0;n<3;n++){
   const y=.05+n*.085;
   box(crate,0,y,i*.235,.69,.065,.022,pine);
   box(crate,i*.341,y,0,.477,.065,.024,pine).rotation.y=PI/2;
   for(const k of sides)cyl(crate,k*.315,y,i*.248,.006,.006,.006,iron,8).rotation.x=PI*.5;
  }
 }
 box(crate,0,.006,0,.67,.047,.48,dark);
 for(let j=0;j<3;j++)for(let i=-2;i<=2;i++)for(let h=0;h<2;h++){
  const g=group(crate,i*.127+(rnd()-.5)*.013,.112+h*.123+rnd()*.019,(j-1)*.133);
  const r=.061+rnd()*.009;
  ell(g,0,0,0,r,r*.94,r,orange,14);ell(g,0,r*.935,0,.009,.003,.006,'#4b5522',7);
  if(h&&rnd()>.6)ell(g,.013,r*.957,0,.026,.004,.012,'#5e8831',8).rotation.z=.27;
 }
 const strap=finish('#f7b725',texture(canvas(128,256,(a,w,h)=>{
  a.fillStyle='#fff2c8';a.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=3){a.fillStyle='#6c390838';a.fillRect(0,y,w,1)}
  for(let x=7;x<=122;x+=114){a.fillStyle='#904118';for(let y=0;y<h;y+=9)a.fillRect(x,y,3,6)}
 })));
 for(const side of sides){
  for(let i=0;i<3;i++){
   const z=.722-i*.578;
   box(bed,side*.465,.299,z,.012,.192,.057,steel);
   for(const h of [.252,.339])cyl(bed,side*.478,h,z,.012,.012,.016,bolt,6).rotation.z=PI/2;
  }
  box(bed,side*.451,.223,.122,.03,.049,1.52,iron);
  cyl(bed,side*.333,.536,.852,.018,.018,.042,bolt,10).rotation.x=PI/2;
  for(let n=0;n<3;n++){const x=(n-1)*.225;
   cyl(bed,x,.762,.619,.012,.012,.017,bolt,8).rotation.x=PI/2;
  }
 }
 soft(bed,0,.349,-.66,.89,.626,.69,'#21140b',6);
 for(let j=0;j<3;j++)for(let i=-2;i<=2;i++)soft(crate,i*.127,.269,(j-1)*.13,.156,.18,.34,'#6d2205',2);
 box(crate,0,.318,0,.058,.011,.542,strap);
 for(const i of sides){
  box(crate,0,.157,i*.266,.058,.322,.012,strap);
  round(crate,0,.214,i*.277,.071,.051,.015,.006,steel);
  box(crate,0,.215,i*.287,.05,.022,.009,strap);
 }
 // The rear carrier sits over the back axle. Both packs of fruit use the same slatted construction.
 const cargo=group(body,0,.374,1.114);
 for(const i of sides){
  rod(bed,[i*.413,.205,.656],[i*.413,.332,1.34],.023,iron);
  box(bed,i*.413,.36,1.098,.043,.054,.59,steel);
  box(bed,i*.433,.39,1.1,.045,.081,.574,jade);
  for(const z of [.909,1.341])box(cargo,i*.407,.146,z-1.114,.039,.292,.037,dark);
  for(let j=0;j<3;j++){
   box(cargo,0,.056+.092*j,i*.226,.847,.074,.025,pine);
   box(cargo,i*.431,.056+.092*j,0,.457,.073,.021,pine).rotation.y=PI*.5;
   for(const s of sides)cyl(cargo,s*.402,.053+.092*j,i*.241,.008,.008,.01,iron,9).rotation.x=PI*.5
  }
  const x=i*.246;
  if(ridge){
   const strapTop=group(cargo,x,.382,0);
   box(strapTop,0,.003,0,.044,.013,.314,strap);
   for(const s of sides){
    box(strapTop,0,-.039,s*.211,.044,.013,.14,strap).rotation.x=s*.68;
    box(strapTop,0,-.053,s*.246,.053,.019,.025,iron);
   }
  }else box(cargo,x,.401,0,.044,.013,.524,strap);
  for(const s of sides){
   box(cargo,x,ridge?.16:.205,s*.256,.044,ridge?.323:.405,.013,strap);
   round(cargo,x,.129,s*.266,.061,.066,.018,.006,bolt);
   box(cargo,x,.13,s*.278,.042,.041,.009,grip);
  }
 }
 box(cargo,0,.01,0,.835,.047,.456,dark);
 box(cargo,0,.214,0,.805,.035,.418,dark);
 for(let i=0;i<6;i++)for(let j=0;j<3;j++){
  const x=(i-2.5)*.133,z=.135*(j-1),h=.289+rnd()*.037;
  const radius=.067+rnd()*.005;
  ell(cargo,x,h,z,radius,.067,radius,orange,14);
  ell(cargo,x,h+.066,z,.008,.004,.008,'#775010',7);
  if(rnd()>.62)ell(cargo,x-.023,h+.068,z,.035,.007,.016,'#477126',10).rotation.z=-.28;
 }
 box(bed,0,.318,1.351,.945,.121,.053,jade);
 for(const i of sides){
  box(bed,i*.388,.313,1.383,.087,.06,.022,'#532721');
  box(bed,i*.388,.313,1.396,.067,.044,.006,'!#ff4c18');
  cyl(bed,i*.29,.318,1.385,.016,.016,.015,bolt,8).rotation.x=PI*.5;
 }
 const plate=ink('ridge-tag',576,186,(c,w,h)=>{
  c.fillStyle='#102b2c';c.fillRect(0,0,w,h);
  c.strokeStyle='#faf2d6';c.lineWidth=9;c.strokeRect(8,8,w-16,h-16);
  flag(c,29,56,143,72);c.fillStyle='#ffcc46';c.textAlign='center';c.font='900 125px Arial';c.fillText('JA 07',365,139,342);
 });
 const tagBoard=plane(cargo,0,.15,.246,.376,.125,plate);
 if(ridge){
  for(const s of sides){
   // Weathered corner irons, rear crate tied into the chassis and a hand brake linkage.
   for(const end of [-.62,.88]){
    box(bed,s*.466,.43,end,.029,.327,.061,iron);
    for(const h of [.295,.559])cyl(bed,s*.483,h,end,.013,.013,.015,bolt,6).rotation.z=PI/2
   }
   for(const end of sides){
    box(cargo,s*.421,.141,end*.236,.041,.266,.035,steel);
    for(const h of [.061,.225])cyl(cargo,s*.418,h,end*.258,.008,.008,.015,bolt,6).rotation.x=PI/2
   }
   rod(bed,[s*.419,.199,.34],[s*.429,.367,1.327],.026,steel,.027,8);
   rod(bed,[s*.384,.179,-.33],[s*.392,.153,.94],.008,'#261f18',.009,6);
   box(bed,s*.392,.222,.917,.068,.162,.25,iron)
  }
 }
 batch(cargo);batch(crate);batch(bed);
 const denim=finish('#545052'),skin=finish('#92492a',null,13,'#3d2416'),palm=finish('#a65a38');
 const poseDriver=createRider(body,skin,palm);
 const driver=group(body);
 for(const side of sides){
  const leg=ell(driver,side*.167,.434,-.007,.116,.118,.254,denim,20);leg.rotation.x=-.35;
  const lever=group(body,side*.322,.318,-.285);
  cyl(lever,0,.16,0,.014,.018,.354,steel);
  cyl(lever,0,.34,0,.027,.026,.207,grip,16);
  for(let i=0;i<13;i++)torus(lever,0,.26+.014*i,0,.027,.0026,'#403833',18,4).rotation.x=PI/2;
  const hand=group(lever,0,.354,0);
  ell(hand,side*.029,0,.021,.048,.063,.055,skin,19).rotation.x=.23;
  for(let j=0;j<4;j++){
   let y=.039-.027*j;
   ell(hand,0,y,-.028,.044,.014,.019,palm,13).rotation.z=-.08*side;
   ell(hand,side*.04,y,-.008,.018,.016,.036,skin,13).rotation.y=.34*side;
   ell(hand,-side*.027,y,-.014,.014,.014,.024,palm,13)
  }
  ell(hand,0,.018,.044,.045,.021,.022,palm,15).rotation.z=side*.47;
  ell(hand,-side*.03,.032,.033,.018,.018,.023,palm,12);
  const fore=rod(hand,[side*.03,-.009,.052],[side*.13,-.153,.454],.04,skin,.078,18);
  if(side<0){const cuff=rod(hand,[side*.045,-.031,.119],[side*.056,-.045,.153],.053,'#215549',.055,16);
   rod(hand,[side*.05,-.04,.14],[side*.051,-.041,.145],.056,'#ffca35',.056,16)}
  batch(hand,[fore]);batch(lever,[hand]);arms.push({lever,side,hand,fore});
 }
 return {base,paintParts:{jade,gold,bed,cargo,tagBoard,strap},pose(r,quiet,inside,cockpit,load){
  driver.visible=inside&&cockpit;
  const jiggle=quiet?0:(sin(r.d*4.3)+sin(r.d*1.47)*.6)*.003*r.v/14;
  body.rotation.z=quiet?0:.049*load+clamp(r.slide*.013,-.048,.048)+jiggle;
  body.rotation.x=-r.brake*.047+jiggle;
  body.position.y=jiggle+.002*r.brake;
  crate.rotation.x=cargo.rotation.x=quiet?0:r.impact*.043*sin(r.time*38)+jiggle*.9;
  cargo.rotation.z=quiet?0:.012*load;
  if(ridge){
   // A solid front bogie and flex in the loaded timber bed. Wheel travel is
   // measured along each side of the bend, independent of rendering cadence.
   const delta=r.d-axleDistance,fresh=delta<0||delta>6||r.d===0;
   const k=fresh?1:1-Math.exp(-18*delta/r.v);
   axleDistance=r.d;
   twist=fresh?0:twist+delta*ridge.curve(r.d);
   lean+=(load-lean)*k;dip+=(r.brake-dip)*k;
   const heave=quiet?0:(ridge.ripple(r.d-.95)+ridge.ripple(r.d+.77))*.49+jiggle*.38;
   body.position.y=heave-.006*dip;
   body.rotation.z=quiet?0:.043*lean+clamp(r.slide*.013,-.029,.029)+heave;
   body.rotation.x=-dip*.043+heave*.69;
   cargo.rotation.z=quiet?0:.009*lean;
   for(const tire of wheels)tire.rotation.x=-(r.d-tire.userData.side*twist*.55)/.18;
  }else for(const tire of wheels)tire.rotation.x=-r.d/.18;
  nose.rotation.y=-r.steer*.225;
  for(const {lever,side,hand,fore} of arms){
   lever.rotation.x=-.17+side*r.steer*.22+r.brake*.19;
   hand.visible=inside;fore.visible=cockpit
  }
  poseDriver(r,arms,cockpit||!inside,quiet,load);
 }};
}
