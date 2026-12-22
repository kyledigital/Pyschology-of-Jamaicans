import {buildCart} from '../derby/cart.js';
import {T,group,ell,rod,round,profile,torus,plane,ink,batch,flag,path,vec,clamp,PI,TAU} from '../probox3d/kit.js';

// A rider changes the silhouette, never the collision model or the steering.
const crew=[
 {name:'PEPPER',skin:'#914728',palm:'#ba6841',cap:'#ffbf0e',shirt:'#08725d',trim:'#ffcc23',dark:'#023a34',width:1,height:1},
 {name:'BREEZE',skin:'#713821',palm:'#994f32',cap:'#1fdace',shirt:'#2349bf',trim:'#56f4de',dark:'#13274c',width:.89,height:1.01},
 {name:'BIG JUICE',skin:'#ad5b31',palm:'#d98053',cap:'#ff5820',shirt:'#363b46',trim:'#ff7129',dark:'#1a202b',width:1.15,height:1.045},
 {name:'FLASH',skin:'#803c24',palm:'#af5e41',cap:'#ee2478',shirt:'#6c228e',trim:'#ff9cc0',dark:'#41154e',width:.93,height:.96}
];
const sides=[-1,1],charcoal='#181922',ivory='#ffefcf',hair='#20171c';

function bib(p,i){
 const {name,dark,trim}=crew[i];
 const shirt=ink('handcart-kit-'+i,256,256,(c,w,h)=>{
  c.fillStyle=dark;c.fillRect(0,0,w,h);
  c.strokeStyle=trim;c.lineWidth=9;c.strokeRect(6,6,w-12,h-12);
  c.fillStyle=ivory;c.textAlign='center';c.font='900 66px ANHead, sans-serif';c.fillText(name,128,79,222);
  flag(c,40,113,176,95)
 });
 plane(p,0,.314,.132,.253,.243,shirt,0,.09)
}

function face(p,i){
 const {skin,palm,trim}=crew[i],woman=i===1||i===3,elder=i===2;
 const w=elder?1.064:woman?.958:1;
 const face=group(p);face.scale.x=w;
 // Rounded jaw with a separate chin, raised cheekbones, nostrils and smile.
 profile(face,[[-.131,.041,.049,-.047],[-.11,.079,.085,-.034],
  [-.066,.106,.105,-.022],[-.021,.118,.124,-.009],[.054,.117,.123],[.117,.086,.089]],skin,22,.86);
 ell(face,0,-.085,-.11,.057,.042,.029,skin,16);
 ell(face,0,-.034,-.13,.017,.034,.015,skin,14);
 ell(face,0,-.049,-.139,.022,.014,.016,palm,14);
 for(const s of sides){
  ell(face,.112*s,-.031,-.005,.023,.038,.025,skin);
  ell(face,.126*s,-.031,-.008,.012,.022,.014,palm);
  ell(face,.058*s,-.052,-.101,.045,.034,.026,skin,16);
  ell(face,.017*s,-.053,-.135,.012,.009,.01,skin);
  ell(face,.013*s,-.055,-.142,.006,.003,.004,'#431e19');
  if(woman)torus(face,s*.126,-.08,-.008,.022,.0044,'#ffcd43',16).rotation.y=s*1.16;
  const eye=group(face,.05*s,-.022,-.125);eye.rotation.y=-s*.35;
  ell(eye,0,0,0,.027,.012,.006,ivory,14);
  ell(eye,-.003*s,0,-.005,.011,.011,.004,'#371d12');
  ell(eye,-.003*s,0,-.008,.007,.009,.003,'#17161a');
  ell(eye,-.006*s,.003,-.011,.003,.003,.0015,'!#fff9dd',7);
  path(eye,[[-.025*s,0,-.005],[0,.012,-.005],[.024*s,.005,-.004],[.03*s,.006,0]],.0029,hair);
  path(eye,[[-.026*s,.023,-.003],[.012*s,i===3?.041:.032,0],[.032*s,.025,0]],.006,hair);
 }
 const smile=woman?'#9d3333':'#59271e';
 path(face,[[-.041,-.073,-.129],[0,-.087,-.14],[.041,-.071,-.129]],.008,smile);
 path(face,[[-.029,-.076,-.136],[0,-.081,-.143],[.033,-.074,-.135]],.0048,ivory);
 if(!woman){
  const beard=elder?'#443632':hair;
  for(const s of sides){
   path(face,[[s*.109,-.031,-.036],[s*.096,-.081,-.068],[s*.058,-.116,-.096],[0,-.127,-.098]],elder?.031:.02,beard,8);
   path(face,[[s*.002,-.066,-.144],[s*.028,-.065,-.137],[s*.047,-.076,-.126]],.006,beard);
   if(elder)path(face,[[s*.127,-.052,-.041],[s*.107,-.089,-.095],[s*.05,-.141,-.111]],.007,'#bab1a1')
  }
  ell(face,0,elder?-.137:-.123,-.118,.053,elder?.042:.022,.028,elder?'#918275':hair)
 }
 // Two riders wear tinted wraparound goggles, two have open-face lids.
 if(i===1||elder){
  for(const s of sides){
   const g=group(face,s*.057,-.019,-.134);
   g.rotation.y=-s*.465;g.rotation.z=s*(elder?-.02:.16);
   round(g,0,0,0,.107,.057,.023,.01,elder?charcoal:trim);
   round(g,0,0,-.009,.098,.047,.013,.006,elder?'#572611':'#0a405b');
   rod(g,[-.021,-.014,-.016],[.011,.018,-.016],.0027,elder?'#ffc562':'#59e7fa');
   rod(face,[s*.105,-.011,-.11],[s*.128,-.019,.014],.01,charcoal)
  }
  rod(face,[-.018,-.014,-.152],[.018,-.014,-.152],.006,charcoal)
 }
}

function helmet(p,i){
 const {cap,trim,dark}=crew[i],gloss=new T.MeshPhongMaterial({color:cap,shininess:38,specular:'#987963'});
 ell(p,0,-.019,.062,.127,.104,.111,hair,16);
 profile(p,[[.013,.149,.172,.006],[.031,.161,.185,.006],[.057,.158,.177,.006]],charcoal,26);
 profile(p,[[.038,.164,.187,.006],[.067,.164,.191,.006],[.105,.155,.182,.006],[.138,.137,.159,.006],[.169,.098,.112,.006],[.187,.058,.066,.006],[.194,.013,.016,.006]],gloss,28);
 // Shorter track visor on the goggle helmets. The other two have peaks.
 const reach=[.135,.087,.103,.119][i];
 ell(p,0,.041,-.129,.152,.019,reach,charcoal,18);
 ell(p,0,.049,-.132,.152,.017,reach,gloss,18);
 for(const s of sides){
  path(p,[[s*.138,.02,.061],[s*.123,-.048,.016],[s*.08,-.104,-.044]],.009,charcoal);
  ell(p,s*.148,.023,.016,.017,.034,.042,dark);
  ell(p,s*.161,.025,.016,.008,.019,.02,trim);
  // Pinstripes and a pair of dark ventilation ports.
  const stripe=[];
  for(let j=0;j<=13;j++){
   const a=.17+j*2.91/13,l=s*(i===1?.072:i===2?.056:i===3?.096:.044);
   const r=Math.sqrt(1-(l/.164)**2);
   stripe.push([l,.069+.125*r*Math.sin(a),.006+.191*r*Math.cos(a)])
  }
  path(p,stripe,i===2?.014:.009,i===3?ivory:dark,6,false,16);
  ell(p,s*.145,.105,.059,.008,.009,.037,dark,12).rotation.set(.14,-s*.29,s*.32)
 }
 ell(p,0,.059,.185,.071,.032,.014,charcoal,14);
 plane(p,0,.059,.201,.082,.041,ink('handcart-hat-flag',128,64,c=>flag(c,0,0,128,64)));
 if(i===0){
  // Gold ridge runs down the crown.
  ell(p,0,.184,0,.015,.017,.087,gloss,16);
 }else if(i===1){
  torus(p,.045,.012,.152,.064,.021,'#f44786',15);
  const puff=group(p,.132,-.006,.252);
  puff.scale.setScalar(.825);
  ell(puff,0,0,0,.127,.129,.127,hair,12);
  for(let j=0;j<14;j++){
   const a=j*2.4,d=j/14*.198-.096,r=Math.sqrt(.012-d*d);
   ell(puff,Math.cos(a)*r,Math.sin(a)*r,d,.066,.068,.069,j%3?hair:'#301c22',9)
  }
 }else if(i===2){
  for(let j=-4;j<=4;j++){
   const x=.029*j,b=.153-.004*j*j,y=-.187+.006*j*j;
   path(p,[[x,-.003,b],[x*1.14,-.092,b+.01],[x*1.25,y,b+.046]],.017,j%3?hair:'#49342a');
   if(j%3===1)rod(p,[x*1.25,y,b+.046],[x*1.25,y+.026,b+.039],.019,trim)
  }
 }else{
  for(const s of sides){
   for(let j=0;j<9;j++){
    const x=s*(.085+.012*j+.01*(j%2)),y=-.013-.029*j,z=.123+j*.012;
    ell(p,x,y,z,.034-.0016*j,.037,.028,j%2?'#352328':hair,9);
    if(j>=7)rod(p,[x,y-.011,z],[x,y+.011,z],.022,j===7?trim:'#f8c037')
   }
  }
 }
}

function makeKit(i){
 const {width:w,height:h,skin,shirt,trim,dark}=crew[i];
 const hips=group(),trunk=group(),head=group(),sleeve=group(),forearm=group();
 ell(hips,0,-.014,0,.204*w,.115,.171,charcoal,15);
 for(const s of sides){
  rod(hips,[s*.101,0,0],[s*.162,.102,-.34],.093,charcoal,.08,12);
  ell(hips,s*.162,.102,-.34,.082,.082,.087,charcoal);
  rod(hips,[s*.162,.10,-.34],[s*.16,-.093,-.542],.079,charcoal,.046,12);
  round(hips,s*.16,-.103,-.558,.13,.108,.23,.038,dark);
  round(hips,s*.16,-.143,-.558,.134,.036,.242,.015,ivory);
 }
 profile(trunk,[[0,.175,.128],[.08,.18,.137],[.16,.16,.13],[.31,.188,.143,-.012],[.427,.215,.135,-.019],[.486,.216,.108,-.017],[.529,.114,.095,-.02]],shirt,22,.86);
 profile(trunk,[[.04,.186,.14],[.087,.184,.142]],dark,20,.85);
 profile(trunk,[[.086,.181,.142],[.098,.177,.14]],trim,20,.85);
 for(const s of sides){
  rod(trunk,[s*.057,.503,.062],[s*.21,.446,.041],.024,trim,.037);
  path(trunk,[[s*.17,.091,.016],[s*.166,.22,.017],[s*.211,.41,.011]],.018,dark);
  path(trunk,[[s*.181,.452,-.099],[s*.073,.396,-.144],[0,.353,-.15]],.02,trim)
 }
 ell(trunk,0,.353,-.15,.019,.018,.02,trim,12);
 rod(trunk,[0,.449,-.023],[0,.61,-.033],.078,skin,.075);
 torus(trunk,0,.517,-.016,.101,.015,trim,22).rotation.x=PI*.5;
 bib(trunk,i);face(head,i);helmet(head,i);
 ell(sleeve,0,0,0,.081,.22,.082,shirt);
 rod(sleeve,[0,0,0],[0,.71,0],.084,shirt,.064,12);
 rod(sleeve,[0,.5,0],[0,.67,0],.072,trim,.068,12);
 rod(sleeve,[0,.7,0],[0,1,0],.061,skin,.056,12);
 ell(forearm,0,0,0,.057,.185,.057,skin);
 rod(forearm,[0,0,0],[0,1,0],.056,skin,.037,12);
 for(const mesh of [hips,trunk,head,sleeve,forearm])batch(mesh);
 trunk.scale.set(w,h,1);
 return {hips,trunk,head,sleeve,forearm}
}

// Bake each of the four kits once. Clones share all their static geometry,
// materials and textures. Each cart keeps its own joint transforms.
const kits=[];
function mount(body,i){
 const {width,height}=crew[i],kit=kits[i]??=makeKit(i);
 const root=group(body),hips=kit.hips.clone(),trunk=kit.trunk.clone(),head=kit.head.clone();
 root.add(hips);hips.position.set(0,.431,.297);hips.add(trunk);trunk.add(head);
 head.position.set(0,.669,-.039);head.scale.set(1/width,1/height,1);
 const arms=sides.map(s=>{
  const sleeve=kit.sleeve.clone(),forearm=kit.forearm.clone();
  root.add(sleeve,forearm);
  return {s,sleeve,forearm,shoulder:vec(),elbow:vec(),wrist:vec()}
 });
 const up=vec(0,1,0),dir=vec();
 function connect(g,a,b){
  dir.subVectors(b,a);g.position.copy(a);g.scale.y=dir.length();g.quaternion.setFromUnitVectors(up,dir.normalize())
 }
 function pose(run,controls,cockpit,quiet,load){
  root.visible=!cockpit;
  if(cockpit)return;
  const turn=quiet?0:clamp(load*.127+run.steer*.12,-.31,.31);
  trunk.rotation.set(-.177-run.v*.0065+run.brake*.17,-turn*.29,-turn,'ZXY');
  const glance=clamp(1-run.v/3)*.48;
  head.rotation.set(.215+run.v*.003,glance-turn*.79,turn*.53);
  trunk.updateMatrix();
  for(let j=0;j<arms.length;j++){
   const {s,sleeve,forearm,shoulder,elbow,wrist}=arms[j],{lever,hand}=controls[j];
   shoulder.set(.197*s,.443,-.018).applyMatrix4(trunk.matrix).add(hips.position);
   lever.updateMatrix();wrist.copy(hand.position).applyMatrix4(lever.matrix);wrist.z+=.046;
   elbow.lerpVectors(shoulder,wrist,.47);elbow.x+=s*.092;elbow.y-=.128;elbow.z+=.059;
   connect(sleeve,shoulder,elbow);connect(forearm,elbow,wrist)
  }
 }
 return {root,pose}
}

export function crewCart(scene){
 let chooseDriver;
 const cart=buildCart(scene,(body,skin,palm)=>{
  const riders=[];
  let current;
  chooseDriver=index=>{
   const i=Number.isInteger(index)&&crew[index]?index:0;
   if(riders[i]&&riders[i]===current)return;
   if(current)current.root.visible=false;
   current=riders[i]??=mount(body,i);
   current.root.visible=true;skin.color.set(crew[i].skin);palm.color.set(crew[i].palm)
  };
  chooseDriver(0);
  return (...args)=>current.pose(...args)
 });
 cart.chooseDriver=chooseDriver;
 return cart
}
