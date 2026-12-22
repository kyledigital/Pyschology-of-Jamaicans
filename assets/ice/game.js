import {rink,bend,line,length} from './track.js?v=ice-graphics-1';
import {connectOnline} from './online.js?v=platform-share-1';
import {makeRivalView} from './rival-view.js';
import {newRun,stepRace,HZ,MAX_TICKS,PUSH_TICKS} from './physics.mjs';
import {mountResult,setupChallenge,challengeSummary} from './share.js?v=platform-share-1';
const $=id=>document.getElementById(id), limit=(x,a,b)=>Math.max(a,Math.min(x,b));
const s={clock:0,quiet:!window.islandMotion.current()},held=new Map();
let prev=0,draw,old,best,paused,flash=0,dirty=true,onlinePush=false,onlineKeyNudge=0;
let fixedRun=null,fixedClock=0,runTarget=null;
const challenge=setupChallenge();
const key='ja-ice-1';
try{best=Number(localStorage.getItem(key))||0}catch{}
if(best)$('best').textContent='Your best  /  '+best.toFixed(2)+' s';
function reset(){
 Object.assign(s,{dist:0,x:0,v:0,tilt:0,speed:0,time:0,hits:0,taps:0,cool:0,split:0,peak:0});
 flash=0;$('note').textContent='';held.clear();hud()
}
function mode(m){
 s.mode=m;$('stage').dataset.phase=m;
 $('poster').hidden=$('intro').hidden=m!=='ready';
 $('race').hidden=m!=='push'&&m!=='run';
 $('pushzone').hidden=m!=='push';$('steer').hidden=m!=='run';
 $('over').hidden=m!=='paused'&&m!=='done';$('resume').hidden=m!=='paused';
 $('retry').textContent=m==='paused'?'Restart':'Race again';
 dirty=true;onlinePush=false;onlineKeyNudge=0;held.clear();buttons()
}
function start(){window.YardLegends?.begin();window.LearnAnalytics?.start();s.sectors=[];
 runTarget=challenge?.();
 $('ice-solo-share').replaceChildren();
 if(runTarget?.fixed){
  fixedRun=newRun();fixedClock=0;enterFixed(fixedRun);
  $('ice-race-leave').textContent='Leave challenge';
  return;
 }
 reset();mode('push');tap();$('push').focus({preventScroll:true})
}
function tap(){
 if(s.mode!=='push')return;
 if(online.active||fixedRun){onlinePush=true;return;}
 s.taps=Math.min(7,s.taps+1);s.speed=2+s.taps*1.09;
 $('push').textContent=s.taps===7?'Full power!':'Push  ·  '+s.taps+' / 7'
}
function hud(){
 $('time').textContent=s.time.toFixed(2);$('hits').textContent=s.hits;$('speed').textContent=Math.round(s.speed*3.6);$('distance').value=s.dist
}
function note(txt,duration=1){$('note').textContent=txt;flash=s.time+duration}
function pause(){
 if(online.active||fixedRun||!['push','run'].includes(s.mode))return;
 paused=s.mode;mode('paused');$('label').textContent='Jamaica Bobsled';$('result').textContent='Paused';
 $('report').textContent='Push with Space. Steer with A and D, the arrow keys or the two pads.';
 $('resume').focus({preventScroll:true})
}
function resume(){prev=performance.now();mode(paused)}
function finish(){
 old=best;best=best?Math.min(best,s.time):s.time;
 try{localStorage.setItem(key,String(best))}catch{}

  const cs=Math.round(s.time*100),[one,two]=s.sectors;
  window.YardLegends?.finish('',cs,[one,two-one,cs-two],'report');
  window.YardFinale?.("bobsled",old&&s.time<old?2:s.hits?0:1);mode('done');$('label').textContent=old&&s.time<old?'New personal best':'Finish  /  Jamaica';
 $('result').textContent=s.time.toFixed(2)+' s';
 $('report').textContent='Best '+best.toFixed(2)+' s · Peak '+Math.round(s.peak*3.6)+' km/h · '+(s.hits?s.hits+' wall hit'+(s.hits===1?'':'s'):'Clean run');
 const ms=Math.round(s.time*1000);
 const comparison=challengeSummary(runTarget?.cs,Math.round(ms/10));
 if(comparison)$('report').textContent+=' · '+comparison;
 mountResult($('ice-solo-share'),{ms});
 $('retry').focus({preventScroll:true})
}
function finishFixed(){window.LearnAnalytics?.finish();
 const run=fixedRun;
 fixedRun=null;mode('done');
 $('label').textContent='Fixed-rule challenge';
 const ms=Math.round(run.time*1000);
 $('result').textContent=run.done?(ms/1000).toFixed(2)+' s':'Run unfinished';
 $('report').textContent=run.done?challengeSummary(runTarget?.cs,Math.round(ms/10))+' This replay is not a leaderboard score.':'You reached the race time limit.';
 if(run.done)mountResult($('ice-solo-share'),{ms,fixed:true});
 $('retry').focus({preventScroll:true});
}
function buttons(){
 for(const [id,sign] of [['left',-1],['right',1]])$(id).classList.toggle('held',[...held.values()].includes(sign))
}
function tick(dt){
 s.time+=dt;
 if(s.mode==='push'){
  if(s.time<2.65)note('Launch in '+(2.65-s.time).toFixed(1)+' s');
  else{mode('run');note('Hold left or right',1.65)}
 }else{
  const keys=[...held.values()],axis=Number(keys.includes(1))-Number(keys.includes(-1));
  const grip=Math.max(0,1-Math.abs(s.x-line(s.dist))*.61);
  const force=-bend(s.dist)*s.speed*s.speed*.0076;
  s.tilt+=(axis-s.tilt)*(1-Math.exp(-dt*9));
  s.v+=(axis*16+force-s.v*4.4-s.x*.63)*dt;
  s.x+=s.v*dt;
  s.speed+=dt*(3.05+grip*1.76-.00294*s.speed*s.speed-Math.abs(s.v)*.15);
  s.cool-=dt;
  if(Math.abs(s.x)>=2.68){
   s.x=Math.sign(s.x)*2.64;s.v=-Math.sign(s.x)*2.1;
   if(s.cool<=0){s.cool=1.22;s.hits++;s.speed=Math.max(6,s.speed*.78);note('Wall hit  ·  Speed lost',.95)}
  }
 }
 s.peak=Math.max(s.peak,s.speed);s.dist+=dt*s.speed;
 if(s.dist>=[380,766][s.split]){s.sectors.push(Math.round(s.time*100));note('Split '+(++s.split)+'  /  '+s.time.toFixed(2)+' s',1.6);}
 if(flash<s.time)$('note').textContent='';
 if(s.dist>=length){s.dist=length;finish()}
}
function frame(now){
 const dt=limit((now-prev)*.001,0,.35);prev=now;
 online.frame();
 rivalView.frame(now);
 if(fixedRun){
  fixedClock+=dt;
  while(fixedRun.tick<Math.floor(fixedClock*HZ)&&!fixedRun.done&&fixedRun.tick<MAX_TICKS)stepRace(fixedRun,inputMask());
  updateFixed(fixedRun,fixedRun.tick<PUSH_TICKS);
  if(fixedRun.done||fixedRun.tick>=MAX_TICKS)finishFixed();
 }
 if(!online.active&&!fixedRun&&(s.mode==='run'||s.mode==='push')){
  for(let rest=dt;rest>0&&s.mode!=='done';rest-=1/120)tick(Math.min(rest,1/120));
  hud();dirty=true
 }
 if(!s.quiet&&!['paused','done'].includes(s.mode)){s.clock+=dt;dirty=true}
 if(dirty){draw(s,dt);dirty=false}
 requestAnimationFrame(frame)
}
for(const [id,dir] of [['left',-1],['right',1]]){
 const b=$(id);
 b.onpointerdown=e=>{if(s.mode==='run'){b.setPointerCapture(e.pointerId);held.set(e.pointerId,dir);buttons()}};
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{held.delete(e.pointerId);buttons()};
 b.oncontextmenu=e=>e.preventDefault();
 b.onclick=e=>{if(e.detail===0&&s.mode==='run'){if(online.active||fixedRun)onlineKeyNudge=dir;else s.v=dir*3.8;}}
}
$('start').onclick=$('retry').onclick=start;$('push').onclick=tap;
$('resume').onclick=resume;$('pause').onclick=pause;
const mapping={ArrowLeft:-1,ArrowRight:1,KeyA:-1,KeyD:1};
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.code==='Escape'&&!e.repeat){s.mode==='paused'?resume():pause();return}
 if(s.mode==='run'&&mapping[e.code]){e.preventDefault();held.set(e.code,mapping[e.code]);buttons()}
 if(s.mode==='push'&&e.code==='Space'&&(e.target===$('push')||e.target===document.body)){e.preventDefault();if(!e.repeat)tap()}
});
window.addEventListener('keyup',e=>{held.delete(e.code);buttons()});
function release(){
 if(online.active||fixedRun){held.clear();onlinePush=false;onlineKeyNudge=0;buttons();}
 else pause();
}
window.addEventListener('blur',release);
document.addEventListener('visibilitychange',()=>{if(document.hidden)release()});
window.addEventListener('arcademotion',e=>{s.quiet=!e.detail.enabled;dirty=true});
window.addEventListener('resize',()=>dirty=true);
function enterFixed(initial){
  reset();onlinePush=false;onlineKeyNudge=0;Object.assign(s,initial);mode('push');$('pause').hidden=true;$('ice-race-leave').hidden=false;
  $('push').textContent='Push · 1 / 7';
  $('push').focus({preventScroll:true});
}
function inputMask(){
  const keys=[...held.values()];
  const mask=(keys.includes(-1)||onlineKeyNudge===-1?1:0)|(keys.includes(1)||onlineKeyNudge===1?2:0)|(onlinePush?4:0);
  onlinePush=false;onlineKeyNudge=0;return mask;
}
function updateFixed(run,pushing){
  const wasPush=s.mode==='push';
  const hit=run.hits>s.hits;
  Object.assign(s,run);
  if(wasPush&&!pushing){mode('run');note('Hold left or right',1.65);$('left').focus({preventScroll:true});}
  else if(pushing){
   $('push').textContent=run.taps===7?'Full power!':'Push · '+run.taps+' / 7';
   note('Launch in '+Math.max(0,2.65-run.time).toFixed(1)+' s');
  }
  else if(hit)note('Wall hit · Speed lost',.95);
  if(flash<s.time)$('note').textContent='';
  hud();dirty=true;
}
const rivalView=makeRivalView(()=>{dirty=true;});
const online=connectOnline({
 enter(initial){window.LearnAnalytics?.reset();window.LearnAnalytics?.start('duo');$('ice-race-leave').textContent='Leave';enterFixed(initial);rivalView.begin();},
 rival:sample=>rivalView.update(sample),
 rivalEnd:()=>rivalView.end(),
 mask:inputMask,
 update:updateFixed,
 complete(){window.LearnAnalytics?.finish();rivalView.end();mode('online-results');},
 exit(){rivalView.end();fixedRun=null;reset();mode('ready');$('pause').hidden=false;$('ice-race-leave').hidden=true;}
});
reset();mode('ready');
try{
 await document.fonts.load('900 32px ANHead');draw=await rink($('world'));
 draw(s,0);$('start').disabled=false;$('start').textContent=challenge?.()?'Race the target':'Start push';
 online.ready();requestAnimationFrame(frame)
}catch(e){console.error(e);$('start').textContent='3D unavailable';$('intro').querySelector('p').textContent='Open in a browser with WebGL 2 enabled and reload.'}
