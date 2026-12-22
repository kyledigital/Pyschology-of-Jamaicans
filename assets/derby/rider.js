import {T,group,ell,rod,round,torus,profile,plane,ink,flag,batch,PI,clamp,sin,cos} from '../probox3d/kit.js';

// Seated rider. Steering grips move with the front bogie while the rider leans independently.
export function racer(body){
 const teal='#076158',forest='#053a39',yellow='#ffbc18',seam='#ee9223',inkBlack='#182326',pants='#212936',skin='#844528';
 const pelvis=group(body,0,.431,.297),trunk=group(pelvis),sides=[-1,1],arms=[];
 const head=group(trunk,0,.644,-.033);
 ell(pelvis,0,-.014,0,.205,.115,.17,pants,18);
 for(const s of sides){
  rod(pelvis,[s*.101,0,0],[s*.162,.102,-.34],.098,pants,.085,16);
  ell(pelvis,s*.162,.102,-.34,.084,.083,.086,pants,16);
  rod(pelvis,[s*.162,.10,-.34],[s*.16,-.093,-.542],.079,pants,.046,15);
  round(pelvis,s*.16,-.103,-.558,.13,.108,.23,.038,inkBlack);
  round(pelvis,s*.16,-.143,-.558,.134,.036,.242,.015,'#e3dfca');
 }
 profile(trunk,[[0,.178,.128],[.07,.179,.135],[.16,.161,.131],[.29,.179,.135,-.01],[.42,.215,.133,-.017],[.48,.218,.108,-.017],[.529,.114,.095,-.02]],teal,24,.86);
 profile(trunk,[[.04,.186,.14],[.066,.185,.141],[.088,.18,.14]],forest,20,.85);
 profile(trunk,[[.086,.18,.14],[.098,.177,.14]],yellow,20,.85);
 for(const s of sides){
  rod(trunk,[s*.06,.505,.065],[s*.213,.443,.042],.022,yellow,.037,12);
  rod(trunk,[s*.173,.091,.016],[s*.211,.414,.011],.013,forest,.021,12);
 }
 rod(trunk,[0,.449,-.023],[0,.61,-.033],.081,skin,.078,16);
 torus(trunk,0,.517,-.016,.101,.015,yellow,22).rotation.x=PI*.5;
 const bib=ink('derby-bib',256,256,(c,w,h)=>{
  c.fillStyle='#054442';c.fillRect(0,0,w,h);
  c.fillStyle='#ffca3a';c.textAlign='center';c.font='bold 39px Arial';c.fillText('JAMAICA',128,49,232);
  c.fillStyle='#fff3d4';c.font='900 192px Arial';c.fillText('07',128,219,226);
  c.fillStyle='#ffca3a';c.fillRect(14,237,228,7)
 });
 plane(trunk,0,.313,.127,.256,.254,bib,0,.09);
 // A vented, two-tone bicycle helmet, with a fabric strap and a reflective band.
 ell(head,0,-.006,0,.112,.137,.115,skin,24);
 ell(head,0,-.025,.04,.115,.108,.104,inkBlack,18);
 // Chin band, cheekbones and wraparound road glasses below the sun visor.
 ell(head,0,-.059,-.078,.09,.088,.057,skin,16);
 ell(head,0,-.055,-.13,.02,.024,.019,'#a15b36',10);
 ell(head,0,-.093,-.127,.032,.006,.006,'#4a241c',10);
 const lens=new T.MeshPhongMaterial({color:'#082634',specular:'#60c8cf',shininess:47});
 for(const s of sides){
  ell(head,s*.049,-.019,-.113,.064,.037,.029,inkBlack,14).rotation.y=-s*.35;
  ell(head,s*.049,-.019,-.117,.057,.031,.03,lens,14).rotation.y=-s*.35;
  rod(head,[s*.089,0,-.115],[s*.124,.008,0],.008,inkBlack)
 }
 rod(head,[-.028,-.015,-.135],[.028,-.015,-.135],.008,inkBlack);
 const lacquer=new T.MeshPhongMaterial({color:yellow,shininess:49,specular:'#856b48'});
 ell(head,0,.044,0,.143,.128,.168,inkBlack,28);
 ell(head,0,.066,-.008,.148,.119,.175,lacquer,28);
 ell(head,0,.027,-.128,.137,.024,.132,inkBlack,20);
 ell(head,0,.034,-.13,.142,.021,.135,lacquer,16);
 for(const s of sides){
  ell(head,s*.111,-.015,0,.024,.04,.023,skin,12);
  rod(head,[s*.131,.019,.053],[s*.102,-.076,-.021],.009,inkBlack);
  ell(head,s*.06,.164,-.018,.017,.012,.091,forest,15).rotation.z=-s*.37;
  ell(head,s*.11,.105,.096,.012,.019,.047,inkBlack,14).rotation.y=s*.59;
  ell(head,s*.105,.051,.097,.012,.014,.047,seam,10).rotation.y=s*.59;
 }
 for(const s of sides){
  for(let j=0;j<3;j++){
   const theta=.52+.26*j;
   ell(head,s*.142*sin(theta),.097,.155*cos(theta),.013,.029,.022,forest,11).rotation.y=s*theta
  }
  rod(trunk,[s*.08,.497,.079],[s*.184,.461,.066],.006,forest)
 }
 ell(head,0,.055,.154,.08,.03,.015,forest,20);
 plane(head,0,.055,.173,.072,.036,ink('rider-flag',128,64,c=>flag(c,0,0,128,64)));
 for(const s of sides){
  const sleeve=group(body),forearm=group(body);
  // Both arm segments use unit length along Y so the hands stay on the moving levers.
  ell(sleeve,0,0,0,.083,.22,.082,teal,16);
  rod(sleeve,[0,0,0],[0,.73,0],.085,teal,.063,16);
  rod(sleeve,[0,.58,0],[0,.69,0],.067,yellow,.066,16);
  rod(sleeve,[0,.7,0],[0,1,0],.061,skin,.057,15);
  ell(forearm,0,0,0,.057,.185,.057,skin,13);
  rod(forearm,[0,0,0],[0,1,0],.056,skin,.036,15);
  batch(sleeve);batch(forearm);
  arms.push({s,sleeve,forearm,shoulder:new T.Vector3(),elbow:new T.Vector3(),wrist:new T.Vector3()});
 }
 batch(pelvis,[trunk]);batch(trunk,[head]);batch(head);
 const up=new T.Vector3(0,1,0),dir=new T.Vector3();
 function connect(g,a,b){
  dir.subVectors(b,a);g.position.copy(a);g.scale.y=dir.length();g.quaternion.setFromUnitVectors(up,dir.normalize())
 }
 return (run,controls,cockpit,quiet,load)=>{
  pelvis.visible=!cockpit;
  if(cockpit){arms.forEach(a=>a.sleeve.visible=a.forearm.visible=false);return}
  const turn=quiet?0:clamp(load*.127+run.steer*.12,-.31,.31);
  trunk.rotation.set(-.177-run.v*.0065+run.brake*.17,-turn*.29,-turn,'ZXY');
  head.rotation.set(.08+run.v*.005,-turn*.79,turn*.53);
  trunk.updateMatrix();
  for(let j=0;j<arms.length;j++){
   const {s,sleeve,forearm,shoulder,elbow,wrist}=arms[j],{lever,hand}=controls[j];
   sleeve.visible=forearm.visible=true;
   shoulder.set(.197*s,.443,-.018).applyMatrix4(trunk.matrix).add(pelvis.position);
   lever.updateMatrix();wrist.copy(hand.position).applyMatrix4(lever.matrix);wrist.z+=.046;
   elbow.lerpVectors(shoulder,wrist,.47);elbow.x+=s*.092;elbow.y-=.128;elbow.z+=.059;
   connect(sleeve,shoulder,elbow);connect(forearm,elbow,wrist)
  }
 }
}
