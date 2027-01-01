import {T,group,ell,rod,round,torus,profile,surface,ink,flag,batch,PI,clamp,sin,cos} from '../probox3d/kit.js';

// Form the garment in metres. The print follows the shoulder blades and
// folds at the waist, so the lettering never floats off a tilted rider.
function jersey(trunk){
 const weave=ink('ridge-jersey',512,256,c=>{
  const dye=c.createLinearGradient(0,0,0,256);
  for(const [k,col] of [[0,'#187768'],[.38,'#087063'],[.82,'#05534a'],[1,'#052f32']])dye.addColorStop(k,col);
  c.fillStyle=dye;c.fillRect(0,0,512,256);
  for(const side of [-1,1]){
   c.save();c.translate(256,0);c.scale(side,1);
   // Sloping raglan panel with a narrow contrast seam.
   c.fillStyle='#043d3b';c.beginPath();c.moveTo(48,0);c.lineTo(190,0);
   c.lineTo(169,240);c.lineTo(81,240);c.quadraticCurveTo(130,78,48,0);c.fill();
   c.strokeStyle='#ffc528';c.lineWidth=5;c.beginPath();c.moveTo(37,0);
   c.quadraticCurveTo(86,36,94,94);c.lineTo(105,56);c.lineTo(64,0);c.fillStyle='#ffc528';c.fill();
   c.beginPath();c.moveTo(94,156);c.lineTo(84,215);c.stroke();
   c.restore();
  }
  c.textAlign='center';c.fillStyle='#ffcc38';c.font='900 23px Arial';
  c.fillText('JAMAICA',256,44,113);
  c.font='900 92px Arial';c.fillStyle='#fdf4d5';c.fillText('07',256,118,110);
  c.fillStyle='#063732';c.fillRect(0,218,512,38);
  c.fillStyle='#edb327';c.fillRect(0,214,512,4);
  c.fillStyle='rgba(255,255,220,.065)';
  for(let i=0;i<256;i+=3)c.fillRect(0,i,512,1);
  c.fillStyle='rgba(2,19,21,.08)';
  for(let i=0;i<512;i+=3)c.fillRect(i,0,1,256);
 });
 const material=new T.MeshStandardMaterial({map:weave.map,roughness:.91});
 const seams=[
  [0,.166,.127],[.052,.185,.142],[.075,.18,.137],[.086,.184,.142],
  [.099,.172,.132],[.121,.185,.143],[.143,.165,.131],[.175,.17,.13],
  [.217,.164,.131],[.26,.177,.14],[.31,.184,.139],[.38,.201,.137],
  [.432,.216,.132],[.466,.214,.12],[.49,.188,.105],[.528,.097,.087]
 ];
 const rows=seams.map(([y,w,d])=>Array.from({length:33},(_,i)=>{
  const a=(i-16)*PI/16,side=sin(a),back=cos(a),waist=clamp(1-Math.abs(y-.14)*6);
  const fold=waist*(.011*sin(4*a+y*22)+.005*sin(7*a-y*25));
  const crease=.004*sin(7*a+y*5)*sin(y*PI/.528);
  const round=v=>Math.sign(v)*Math.abs(v)**.88;
  return [(w+crease)*round(side),y+fold,(d+crease)*round(back)-.023*clamp((y-.19)*3)];
 }));
 const shirt=surface(trunk,rows,material);
 const uv=shirt.geometry.attributes.uv;
 seams.forEach(([y],j)=>{for(let i=0;i<=32;i++)uv.setY(33*j+i,y/.528)});
}

// One lacquered shell. The grooves are modelled into the crown and line
// up with the vents. UVs run over the head from the nape to the visor.
function helmet(head){
 const paint=ink('ridge-shell',512,256,c=>{
  const band=c.createLinearGradient(0,0,512,0);
  for(const [t,col] of [[0,'#e68a10'],[.32,'#ffc226'],[.5,'#ffda49'],[.68,'#ffc226'],[1,'#e68a10']])band.addColorStop(t,col);
  c.fillStyle=band;c.fillRect(0,0,512,256);
  c.fillStyle='#092d2b';c.fillRect(0,246,512,10);
  for(const s of [-1,1]){
   c.fillStyle='#076053';c.fillRect(256+s*65-7,0,14,256);
   for(const x of [65,123]){
    for(const y of [80,165]){
     c.beginPath();c.ellipse(256+s*x,y,10,30,0,0,PI*2);
     c.fillStyle='#142527';c.fill();c.lineWidth=2;c.strokeStyle='#917320';c.stroke();
    }
   }
  }
  c.fillStyle='#122627';c.fillRect(210,199,92,42);
  flag(c,214,202,84,36);
 });
 const shell=new T.MeshStandardMaterial({map:paint.map,roughness:.36,metalness:.09});
 const rows=Array.from({length:17},(_,j)=>Array.from({length:33},(_,i)=>{
  const a=(i-16)*PI/32,arc=PI*j/16;
  const slot=[4,8].includes(Math.abs(i-16))&&((j>=4&&j<=6)||(j>=9&&j<=12));
  const r=cos(a)*(slot?.93:1);
  return [.149*sin(a),.038+.143*r*sin(arc),-.008+.184*r*cos(arc)];
 }));
 surface(head,rows,shell);
}

// Seated rider. Steering grips move with the front bogie while the rider leans independently.
export function racer(body){
 const teal='#076158',forest='#053a39',yellow='#ffbc18',inkBlack='#182326',pants='#212936',skin='#92492a';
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
 jersey(trunk);
 rod(trunk,[0,.449,-.023],[0,.61,-.033],.081,skin,.078,16);
 torus(trunk,0,.517,-.016,.101,.015,yellow,22).rotation.x=PI*.5;
 // Broad fabric straps and a recessed, two-tone shell.
 ell(head,0,-.006,0,.112,.137,.115,skin,18);
 ell(head,0,-.025,.04,.115,.108,.104,inkBlack,14);
 // Chin band, cheekbones and wraparound road glasses below the sun visor.
 ell(head,0,-.059,-.078,.09,.088,.057,skin,16);
 ell(head,0,-.055,-.13,.02,.024,.019,'#a15b36',10);
 ell(head,0,-.093,-.127,.032,.006,.006,'#4a241c',10);
 const lens=new T.MeshPhongMaterial({color:'#082634',specular:'#60c8cf',shininess:47});
 for(const s of sides){
  ell(head,s*.049,-.019,-.113,.064,.037,.029,inkBlack,10).rotation.y=-s*.35;
  ell(head,s*.049,-.019,-.117,.057,.031,.03,lens,10).rotation.y=-s*.35;
  rod(head,[s*.089,0,-.115],[s*.124,.008,0],.008,inkBlack)
 }
 rod(head,[-.028,-.015,-.135],[.028,-.015,-.135],.008,inkBlack);
 helmet(head);
 ell(head,0,.034,-.006,.142,.123,.173,inkBlack,18);
 ell(head,0,.026,-.128,.137,.024,.132,inkBlack,14);
 for(const s of sides){
  ell(head,s*.111,-.015,0,.024,.04,.023,skin,10);
  rod(head,[s*.131,.019,.053],[s*.102,-.076,-.021],.009,inkBlack);
 }
 for(const s of sides){
  const sleeve=group(body),forearm=group(body);
  // The long axis is normalised for each segment. Cuffs sit outside the skin.
  profile(sleeve,[[-.21,.018,.019],[-.17,.058,.059],[-.07,.081,.084],
   [.14,.09,.089],[.28,.083,.085],[.45,.072,.077],[.49,.078,.079],
   [.59,.072,.072],[.66,.073,.071]],teal,14);
  rod(sleeve,[0,.60,0],[0,.66,0],.075,yellow,.074,14);
  rod(sleeve,[0,.66,0],[0,.69,0],.074,forest,.073,14);
  rod(sleeve,[0,.67,0],[0,1,0],.062,skin,.049,14);
  ell(forearm,0,0,0,.052,.17,.052,skin,12);
  profile(forearm,[[0,.049,.05],[.14,.056,.057],[.32,.053,.057],
   [.69,.042,.042],[.9,.034,.033],[1,.035,.033]],skin,12);
  batch(sleeve);batch(forearm);
  arms.push({s,sleeve,forearm,shoulder:new T.Vector3(),elbow:new T.Vector3(),wrist:new T.Vector3()});
 }
 batch(pelvis,[trunk]);batch(trunk,[head]);batch(head);
 const up=new T.Vector3(0,1,0),dir=new T.Vector3(),pole=new T.Vector3();
 function connect(g,a,b){
  dir.subVectors(b,a);g.position.copy(a);g.scale.y=dir.length();g.quaternion.setFromUnitVectors(up,dir.normalize())
 }
 let previous=-1,turn=0,look=0,tuck=0;
 return (run,controls,cockpit,quiet,load)=>{
  pelvis.visible=!cockpit;
  if(cockpit){previous=-1;arms.forEach(a=>a.sleeve.visible=a.forearm.visible=false);return}
  // Driver looks through a turn before the larger mass of the trunk follows.
  // Integrate on the race clock so a pause, restart or camera cut never jerks.
  const dt=run.time-previous,reset=quiet||previous<0||dt<0||dt>.32;
  previous=run.time;
  const steer=quiet?0:run.steer;
  turn+=((quiet?0:load*.143+steer*.096)-turn)*(reset?1:1-Math.exp(-dt*8));
  look+=((quiet?0:load*.152+steer*.133)-look)*(reset?1:1-Math.exp(-dt*15));
  tuck+=((.248+.0052*run.v-.083*run.brake)-tuck)*(reset?1:1-Math.exp(-dt*9));
  const road=quiet?0:.0042*sin(run.d*1.9)+.015*run.impact*sin(run.time*21);
  trunk.rotation.set(-tuck+road,-turn*.36,-turn,'ZXY');
  head.rotation.set(tuck*.72-road*.52,-look,turn*.65,'YXZ');
  trunk.updateMatrix();
  for(let j=0;j<arms.length;j++){
   const {s,sleeve,forearm,shoulder,elbow,wrist}=arms[j],{lever,hand}=controls[j];
   sleeve.visible=forearm.visible=true;
   shoulder.set(.195*s,.44,-.022).applyMatrix4(trunk.matrix).add(pelvis.position);
   lever.updateMatrix();
   wrist.set(.028*s,0,.045).add(hand.position).applyMatrix4(lever.matrix);
   // Two-bone reach with an outboard elbow pole. Allow the shoulder to
   // protract under the shirt at maximum extension rather than scaling bones.
   const upper=.334,lower=.304;
   dir.subVectors(wrist,shoulder);
   const distance=dir.length(),reach=Math.min(distance,upper+lower-.002);
   dir.multiplyScalar(1/distance);
   shoulder.addScaledVector(dir,distance-reach);
   const along=(upper*upper-lower*lower+reach*reach)/(2*reach);
   pole.set(s*.55,-.87,.42);
   pole.addScaledVector(dir,-pole.dot(dir)).normalize();
   elbow.copy(shoulder).addScaledVector(dir,along).addScaledVector(pole,Math.sqrt(Math.max(0,upper*upper-along*along)));
   connect(sleeve,shoulder,elbow);connect(forearm,elbow,wrist)
  }
 }
}
