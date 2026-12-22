import {mountIslandCourt} from "./court.js";
import {soundKit} from "../club/sound.js";
function proj(x,z,h=0){let q=(z+26)/52,f=.52+.76*q;return [410+x*15*f,117+q*302-h*15*f]}
function poly(col,pts){c.fillStyle=col;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}
function floor(col,x,z,X,Z){poly(col,[proj(x,z),proj(X,z),proj(X,Z),proj(x,Z)])}
function line(col,w,a,b){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()}
function oval(x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
function person(i,px,t,near){let z=footZ[i],q=(z+26)/52,[x,y]=proj(px,z),f=.52+.76*q,shirt=i?'#bd512f':'#f7cb57';oval(x,y,12*f,4*f,'#14322950');line('#e9ded0',5*f,[x-5*f,y-13*f],[x-8*f,y]);line('#e9ded0',5*f,[x+5*f,y-13*f],[x+8*f,y]);line('#223951',14*f,[x,y-20*f],[x,y-12*f]);line(shirt,16*f,[x,y-39*f],[x,y-21*f]);line('#955734',5*f,[x+5*f,y-34*f],[x+15*f,y-29*f]);oval(x+18*f,y-30*f,6*f,9*f,'#26483a');oval(x,y-47*f,6.5*f,7.7*f,'#9b6042');oval(x-1*f,y-51*f,6.6*f,3*f,'#2b3231')}
function scene(){const gr=c.createLinearGradient(0,0,0,180);gr.addColorStop(0,'#a7d4cd');gr.addColorStop(1,'#f6db9b');c.fillStyle=gr;c.fillRect(0,0,820,455);
 poly('#839b6a',[[0,101],[91,50],[180,82],[253,58],[321,94],[429,42],[544,91],[640,57],[820,98],[820,158],[0,158]]);
 poly('#526f4d',[[0,123],[90,101],[145,118],[238,86],[309,107],[374,104],[463,110],[534,91],[649,113],[746,89],[820,113],[820,166],[0,166]]);
 c.fillStyle='#af9f69';c.fillRect(0,146,820,309);
 for(let i=0;i<1700;i++){const x=(i*131)%820,y=146+(i*67)%309;c.fillStyle=i%3?'#ded09e25':'#6e68452f';c.fillRect(x,y,1+i%3,1)}
 c.fillStyle='#ead6a2';c.fillRect(115,97,100,44);poly('#a04832',[[107,99],[135,80],[201,80],[220,99]]);c.fillStyle='#335b58';for(let i=0;i<3;i++)c.fillRect(128+i*22,108,11,12);
 for(let i=0;i<6;i++)for(let j=0;j<3;j++)oval(615+i*33,101+j*11+(i%3)*4,18,15,['#50784d','#699047','#83a54d'][(i+j)%3]);
 for(let i=0;i<21;i++){let x=i*41;line('#36554988',1,[x,115],[x,164]);if(i%3===0)line('#294d47',3,[x,111],[x,164])}
 for(let i=0;i<5;i++)line('#33575180',1,[0,119+i*10],[820,119+i*10]);
 floor('#536d51',-15,-25,15,25);floor('#477965',-10,-22,10,22);floor('#647f59',-10,-7,10,7);
 for(let i=0;i<1200;i++){const [x,y]=proj(-10+(i*137%1000)*.02,-22+(i*117%1000)*.044);c.fillStyle=i%2?'#eee6b325':'#243d2920';c.fillRect(x,y,1,1)}
 if(!moving&&!stopped){let q=fromRight(server),z=origin(server);floor('#8a9d59',Math.min(0,-q*10),Math.min(-z/Math.abs(z)*7,-z/Math.abs(z)*22),Math.max(0,-q*10),Math.max(-z/Math.abs(z)*7,-z/Math.abs(z)*22))}
 for(const z of [-22,-7,7,22])line('#fff3d3',1.8,proj(-10,z),proj(10,z));for(const x of [-10,10])line('#fff3d3',2,proj(x,-22),proj(x,22));
 line('#fff3d3',1.7,proj(0,-22),proj(0,-7));line('#fff3d3',1.7,proj(0,7),proj(0,22));
 let a=proj(-10.5,0),b=proj(10.5,0),A=proj(-10.5,0,2.85),B=proj(10.5,0,2.85);
 person(1,hands[1],now);
 poly('#233c3955',[a,b,B,A]);for(let i=-10;i<=10;i++)line('#24483f80',.8,proj(i,0),proj(i,0,2.85));line('#f4e7c3',3,A,B);line('#233e39',4,a,A);line('#233e39',4,b,B);
 person(0,hands[0],now);
 let {x,z,h}=ballPosition();
 let shadow=proj(x,z);oval(shadow[0],shadow[1],5.5,2.9,'#263b3380');let pos=proj(x,z,Math.max(0,h));oval(pos[0],pos[1],4.3,4.3,'#f5f782');
}

const $=id=>document.getElementById(id),stage=document.querySelector('.court-stage'),cv=$('court'),c=cv.getContext('2d');
const mode=$('mode'),aim=$('aim'),kit=$('kitchen'),manual=$('footwork'),button=$('hit'),match=$('match');
const sound=soundKit($('sound')),clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v)),opposite=i=>1-i,sign=i=>i?-1:1;
let court;
try{court=mountIslandCourt($('court3d'))}catch(error){console.warn('Low graphics court',error);$('court3d').hidden=true;cv.hidden=false;$('camera').disabled=true}
const label=i=>mode.value==='local'?'Player '+(i+1):i?'Computer':'You';
const human=i=>i===0||mode.value==='local',coach=()=>mode.value==='learn';
const text=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v};
const say=v=>text('call',v),origin=i=>sign(i)*23.35;
const fromRight=i=>sign(i)*(scores[i]%2?-1:1);
let scores,server,now=0,exchange,stopped,moving,target,servingAt,best,paused=false,prev=0,gesture=null,swingLock=0,tipUntil=0,verdict='',turn=0;
const hands=[0,0],footZ=[0,0],steps=[null,null],lockedUntil=[0,0],observed=[0,0];
function score(){
 text('score',label(0)+' '+scores[0]+'   /   '+scores[1]+' '+label(1));
 text('server',stopped?'Final':label(server)+(label(server)==='You'?' serve':' serves'));
}
function ready(){
 moving=null;target=server;exchange=0;
 for(let i=0;i<2;i++){
  hands[i]=fromRight(server)*(i===server?5:-5);footZ[i]=i===server?origin(i):sign(i)*20;
  steps[i]=null;lockedUntil[i]=0;observed[i]=0;
 }
 servingAt=now+1280;button.disabled=paused||stopped||!human(target);score();
}
function reset(){
 window.YardLegends?.begin();cancelGesture();server=0;scores=[0,0];stopped=false;best=0;turn=0;verdict='';tipUntil=0;kit.checked=false;aim.value=0;
 $('finish').hidden=true;pause(false);ready();swingLock=0;
 say('Serve into the gold box. The first shot on each side must bounce.');
 text('mode-tip',mode.value==='local'?'Same device only. Take turns on the same screen, both flicking up. The gold label shows who hits next.':coach()?'In Coach, your feet follow the ball unless you move them. Aim for the gold ring and wait for Swing now.':'The computer covers the open court. Mix a short drop with a deep drive to pull it off balance.');
}
function point(i,why){
 const scored=i===server;
 if(scored)scores[i]++;else server=i;
 stopped=scores[i]>=11&&scores[i]-scores[1-i]>=2;
 const won=label(i)+(label(i)==='You'?' win':' wins');
 verdict=why+' '+(stopped?won+'!':scored?'Point · '+label(i)+'.':'Side out · '+label(i)+' to serve.');
 sound.play(stopped?'win':scored?'point':'fault');say(verdict);ready();swingLock=now+510;
 if(stopped){
  $('finish').hidden=false;text('champ',won);text('record',scores.join(' – ')+'  ·  Longest rally '+best);$('again').focus({preventScroll:true});
  if(i===0&&mode.value==='cpu')window.YardLegends?.finish('',best,[...scores,best],'record');
  window.LearnAnalytics?.finish();window.YardFinale?.('pickleball',i===0||mode.value==='local'?2:0);
 }
}
const phase=()=>moving?Math.max(0,(now-moving.t)/moving.dur):0;
function ballPosition(){
 if(!moving)return {x:hands[server]-sign(server)*.94,z:origin(server)-sign(server)*.84,h:2.7};
 const b=moving,p=phase(),u=Math.min(1,p),r=Math.max(p-1,0);
 return {x:b.x+(b.tx-b.x)*u+(b.tx-b.x)*r*.19,
 z:b.z+(b.tz-b.z)*u+Math.sign(b.tz)*r*8.5,
 h:Math.max(0,b.startH*(1-u)+b.height*u*(1-u)+r*41*(.46-r))};
}
function flight(i,tx,tz,kind,power,serve=false){
 const {x,z,h}=ballPosition(),speed=coach()?1.22:mode.value==='local'?1.17:1;
 const dur=(kind==='lob'?1540:kind==='drop'?1200:serve?1250-power*285:1330-power*465)*speed;
 // Set an arc high enough to clear the net even on a short crosscourt drop.
 const u=clamp(Math.abs(z)/(Math.abs(z)+Math.abs(tz)),.08,.92);
 const height=Math.max(kind==='lob'?34:kind==='drop'?16:13,(3.27-h*(1-u))/(u*(1-u)));
 moving={x,z,tx,tz,startH:h,height,from:i,kind,power,dur,t:now,serve,bounced:false,volley:false};
 target=1-i;turn++;observed[target]=now+(human(target)?0:coach()?125:178+Math.random()*148);
 if(!manual.checked&&lockedUntil[target]<now)steps[target]=null;
 if(!human(target))moving.volley=exchange>=2&&kind!=='lob'&&Math.abs(footZ[target])>7.6&&Math.random()<.24;
 best=Math.max(best,exchange+1);
 swingLock=now+90;sound.play('hit');
}
function withinReach(i,loc){
 const reach=!human(i)?3.5:coach()?5.4:4.35;
 return Math.abs(loc.h)<=6.35&&Math.hypot(hands[i]-loc.x,(footZ[i]-loc.z)*.68)<=reach
}
function strike(g){
 if(paused||stopped||now<swingLock)return;
 const i=moving?target:server,p=phase(),cpu=!human(i);
 if(!moving){
  const s=fromRight(i),pow=g?.power??.66,dir=g?.x??(cpu?0:+aim.value);
  // The server always begins behind the correct baseline and aims into the diagonal service box.
  window.LearnAnalytics?.start(mode.value==='local'?'local':'solo');flight(i,-s*clamp(5-s*dir*.42,1.1,8.9),-sign(i)*(11+pow*8.6),'serve',pow,true);
  say('Diagonal serve · let the ball bounce on the receiving side.');return
 }
 const b=moving,loc=ballPosition(),before=p<1;
 if(p<.63){if(!cpu)say('Still travelling. Wait for the ball to reach you.');return}
 if(p>=1.46)return point(b.from,'Two bounces.');
 if(before&&exchange<2)return point(b.from,'Two-bounce fault. Wait for the bounce on both opening shots.');
 if(before&&Math.abs(footZ[i])<=7.32)return point(b.from,'Kitchen fault. Let it bounce when you’re on or inside the line.');
 if(!withinReach(i,loc)){
  if(cpu)return;
  if(before||p<1.12){say('Out of reach. Move towards the ring and swing again.');return}
  return point(b.from,'Out of reach. Follow the landing ring.');
 }
 if(before)lockedUntil[i]=now+320;
 const sweet=before?Math.abs(p-.87)<.095:Math.abs(p-1.205)<.112;
 const kind=cpu?(exchange>1&&Math.abs(footZ[0])<10?'lob':exchange>1&&turn%4===0?'drop':'drive'):(g?.kind||$('shot').value);
 const pow=cpu?(coach()?.42:.60+Math.random()*.34):g?.power??.65;
 let x=cpu?(coach()?Math.sin(turn*1.89)*5.8:(hands[0]>0?-1:1)*(4.3+Math.random()*3.9)):(g?.x??+aim.value);
 if(!sweet&&!cpu)x*=.76;
 const depth=kind==='lob'?19.6:kind==='drop'?4.5+pow*2.1:10.4+pow*9.35;
 exchange++;flight(i,x,-sign(i)*depth,kind,pow);
 say(exchange===1?'Good return. The serving side must also let it bounce.':exchange===2?'Both bounces in. You can volley outside the kitchen.':(before?'Volley':kind==='drive'?'Drive':kind==='drop'?'Soft drop':'Lob')+' · '+(sweet?'Clean contact.':'Try meeting the next one a little earlier.'));
}
function active(){return human(target)?target:0}
function goal(i,x,z){
 if(stopped||paused)return;
 if(!moving){const s=fromRight(server)*(i===server?1:-1);hands[i]=s*clamp(s*x,1.4,8.7);return}
 steps[i]={x:clamp(x,-10.9,10.9),z:sign(i)*clamp(sign(i)*z,2.4,23.7)};
 // Positioning overrides assistance until the next incoming ball.
}
function move(dt){
 for(let i=0;i<2;i++){
  if(!moving)continue;
  const b=moving,cpu=!human(i),receiving=target===i,step=steps[i];
  let x=hands[i],z=footZ[i];
  if(step){x=step.x;z=step.z}
  else if(!cpu&&kit.checked){x=receiving?b.tx:x;z=sign(i)*5.75}
  else if(cpu||!manual.checked){
   if(receiving&&now>=observed[i]){
    x=b.tx;z=sign(i)*(b.volley?clamp(Math.abs(b.tz)-3,8.3,18):Math.min(23.4,Math.abs(b.tz)+2.45))
   }else if(!receiving){x=0;z=sign(i)*(exchange?13.45:18.9)}
  }
  let delta=Math.hypot(x-hands[i],z-footZ[i]);
  const k=Math.min(1,dt*(cpu?(coach()?16.8:12.6):coach()?25:20)/Math.max(.01,delta));
  hands[i]+=(x-hands[i])*k;footZ[i]+=(z-footZ[i])*k;
  if(lockedUntil[i]>now&&Math.abs(footZ[i])<=7.32){point(1-i,'Kitchen fault. Your follow-through entered the zone.');return}
 }
}
function pause(value){
 paused=!!value;prev=0;cancelGesture();text('pause',paused?'Resume':'Pause');
 button.disabled=paused||stopped||!human(target);
 if(paused){text('phase','Paused');$('phase').classList.remove('hot')}
}
const indicator=$('swipe-ink'),thumb=$('thumb'),ink=indicator.parentElement;
function callout(msg){text('shot-tip',msg);$('shot-tip').hidden=false;tipUntil=now+680}
function cancelGesture(){if(gesture)clearTimeout(gesture.timer);gesture=null;ink.style.visibility='hidden'}
function chooseMove(g,x,y,tap=false){
 const i=g.player;
 if(tap&&court){
  const spot=court.pick(x,y);
  if(spot&&spot.z*sign(i)>0&&Math.abs(spot.x)<16){goal(i,spot.x,spot.z);return}
 }
 const dx=(x-g.x)*28/g.w,dy=(y-g.y)*39/g.h;
 if($('camera').value==='side')goal(i,g.px+dy,g.pz-dx);
 else goal(i,g.px+dx,g.pz+dy);
}
function shotFor(g,x,y,stamp){
 const dx=x-g.x,dy=g.y-y,len=Math.hypot(dx,dy),duration=Math.max(54,stamp-g.stamp);
 const f=clamp(len/Math.min(235,g.h*.42),0,1),speed=len/duration;
 const power=clamp(f*.57+Math.min(1,speed/1.26)*.43,.05,1);
 const kind=f>.69&&speed<1.12?'lob':f<.34&&speed<.86?'drop':'drive';
 return {kind,power,x:clamp(dx/Math.max(22,len)*14,-9.2,9.2)};
}
stage.addEventListener('pointerdown',e=>{
 if(e.button!==0||gesture||paused||stopped||e.target.closest('button'))return;
 sound.unlock();const r=stage.getBoundingClientRect(),i=active();
 const g=gesture={id:e.pointerId,x:e.clientX,y:e.clientY,left:r.left,top:r.top,w:r.width,h:r.height,stamp:e.timeStamp,player:i,px:hands[i],pz:footZ[i],turn};
 stage.setPointerCapture(e.pointerId);
 g.timer=setTimeout(()=>{if(gesture===g&&!g.kind){g.held=true;callout('Move · drag now')}},210);
 indicator.setAttribute('x1',g.x-r.left);indicator.setAttribute('y1',g.y-r.top);
});
stage.addEventListener('pointermove',e=>{
 const g=gesture;if(!g||g.id!==e.pointerId)return;
 const x=e.clientX,y=e.clientY,dx=x-g.x,dy=g.y-y;
 if(!g.kind&&Math.hypot(dx,dy)>10)g.kind=dy>Math.abs(dx)*.55&&e.timeStamp-g.stamp<210?'hit':'move';
 if(!g.kind)return;
 if(g.kind==='move'){chooseMove(g,x,y);callout('Moving');indicator.style.stroke='#65ffdd'}
 else{const shot=shotFor(g,x,y,e.timeStamp);callout((moving?shot.kind:'Serve')+' · '+Math.round(shot.power*100)+'%');indicator.style.stroke='#ffcb3a'}
 ink.style.visibility='visible';indicator.setAttribute('x2',x-g.left);indicator.setAttribute('y2',y-g.top);thumb.setAttribute('cx',x-g.left);thumb.setAttribute('cy',y-g.top)
});
stage.addEventListener('pointerup',e=>{
 const g=gesture;if(!g||g.id!==e.pointerId)return;
 cancelGesture();
 const x=e.clientX,y=e.clientY,dy=g.y-y;
 if(g.kind==='move'){chooseMove(g,x,y);return}
 if(g.held&&!g.kind)return;
 if(!g.kind&&Math.hypot(x-g.x,dy)<14){chooseMove(g,x,y,true);return}
 if(dy<22||g.turn!==turn||!human(target))return;
 const shot=shotFor(g,x,y,e.timeStamp);callout((moving?shot.kind:'Serve')+' · '+Math.round(shot.power*100)+'%');strike(shot)
});
for(const name of ['pointercancel','lostpointercapture'])stage.addEventListener(name,e=>{if(gesture?.id===e.pointerId)cancelGesture()});
$('camera').onchange=()=>{cancelGesture();court?.changeView($('camera').value);stage.focus({preventScroll:true})};
function wide(on){
 match.classList.toggle('full-court',on);document.body.classList.toggle('lock-court',on);$('expand').setAttribute('aria-pressed',on);
 text('expand',on?'Exit full screen':'Full screen');
 document.querySelector('main header').inert=on;document.querySelector('aside').inert=on;$('arcade-nav').inert=on;
}
$('expand').onclick=()=>wide(!match.classList.contains('full-court'));
button.onclick=()=>{sound.unlock();if(human(target))strike()};
$('pause').onclick=()=>pause(!paused);mode.onchange=reset;
$('reset').onclick=$('again').onclick=()=>{reset();stage.focus()};
kit.onchange=()=>{steps[active()]=null};
manual.onchange=()=>steps.fill(null);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&moving)pause(true)});
addEventListener('keydown',e=>{
 if(e.key==='Escape'){wide(false);return}
 if(e.target.closest('input,select,a,summary,button'))return;
 if(e.code==='KeyP'&&!e.repeat){pause(!paused);return}
 const i=active(),directions={ArrowLeft:[-1,0],KeyA:[-1,0],KeyD:[1,0],ArrowRight:[1,0],KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1]};
 if(directions[e.code]){
  e.preventDefault();const [x,z]=directions[e.code];goal(i,(steps[i]?.x??hands[i])+x*1.5,(steps[i]?.z??footZ[i])+z*1.55);return;
 }
 if(!e.repeat&&(e.code==='Space'||(mode.value==='local'&&e.code===(i?'Enter':'KeyF')))){
  e.preventDefault();button.click()
 }
});
function frame(t){
 const dt=prev?clamp(t-prev,0,82):0;prev=t;requestAnimationFrame(frame);
 if(paused)return;
 now+=dt;move(dt/1000);
 if(!moving&&!human(server)&&!stopped&&now>servingAt)strike();
 if(moving){
  const p=phase();
  if(p>=1&&!moving.bounced){moving.bounced=true;sound.play('bounce')}
  if(p>=1.46)point(moving.from,'Two bounces.');
  else if(!human(target)&&p>=(moving.volley?.875:1.16))strike();
 }
 const b=moving,p=phase(),must=exchange<2,near=Math.abs(footZ[target])<=7.32,waiting=must||near;
 const loc=ballPosition();
 const hot=b&&human(target)&&p>=(waiting?1:.77)&&withinReach(target,loc);
 const name=mode.value==='local'?label(target)+' · ':'';
 const prompt=stopped?'Match complete':!b?(human(server)?'Swipe up to serve':'Computer serving'):!human(target)?'In play':hot?'Swing now':p>=1?'Move closer':waiting?'Wait for bounce':'Get ready';
 text('phase',name+prompt);
 text('rally','Rally '+(b?exchange+1:0));
 text('timing',stopped?'Play again for a fresh match.':!b?'Hold & drag to move · Flick up to hit':hot?'Aim left or right · Flick up now':!human(target)?'Recover towards the centre':p>=1?'Move to the ring':must?'Let it bounce first':near?'Kitchen · Wait for a bounce':'Volley or play the bounce');
 button.disabled=paused||stopped||!human(target);text('hit',b?'Swing':'Serve');
 $('bar').style.width=(b?Math.min(100,p*100):0)+'%';$('bar').classList.toggle('ready',!!hot);$('phase').classList.toggle('hot',!!hot);
 if(now>tipUntil)$('shot-tip').hidden=true;
 const {x,z,h}=loc;
 if(court)court({now,x,z,h,x0:hands[0],x1:hands[1],z0:footZ[0],z1:footZ[1],moving:!!b,server,side:fromRight(server),from:b?.from,toss:p,aimx:b?.tx??x,aimz:b?.tz??z,step:steps[active()],quiet:!window.islandMotion.current()});
 else scene();
}
reset();requestAnimationFrame(frame);
