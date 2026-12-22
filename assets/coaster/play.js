import {garage} from './garage.js';
import {route,start,racing} from './run.js';
import {commands,step,result} from './course.mjs';
let moves=[],remainder=0;
import {rooms,paints} from './rooms.js';
let room,contest,kit;
import {world} from './world.js';
import {routeMap} from './minimap.js';
const $=id=>document.getElementById(id),body=document.body,quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
let state='start',r=start(beep),last=0,now=0,render,view=false,muted=true,ac,hum,gain;
const keys=[...document.querySelectorAll('[data-key]')];
function beep(type){
 if(muted||!ac)return;
 const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;
 o.frequency.value=({boost:213,throw:154,guard:629,warning:997,coin:773,door:440,thud:81,ding:524})[type]||392;
 o.frequency.exponentialRampToValueAtTime(type==='thud'?38:o.frequency.value*1.5,t+.13);
 g.gain.setValueAtTime(.065,t);g.gain.exponentialRampToValueAtTime(.0001,t+.27);
 o.connect(g).connect(ac.destination);o.start();o.stop(t+.3)
}
$('audio').onclick=()=>{
 if(!ac){ac=new AudioContext();hum=ac.createOscillator();hum.type='triangle';gain=ac.createGain();gain.gain.value=0;hum.connect(gain).connect(ac.destination);hum.start()}
 muted=!muted;ac.resume();$('audio').textContent=muted?'Sound off':'Sound on';$('audio').setAttribute('aria-pressed',!muted);beep('ding')
};
const smallScreen=()=>matchMedia('(pointer: coarse)').matches;
const markers=[],drawMap=racing?routeMap($('course-map'),route.id,paints):null;
if(racing){
 body.dataset.race='true';document.title=(route.id==='hills'?'Country Dash':'Beach Dash')+' · Handcart Derby | Learn Jamaica';$('friends').hidden=false;
 for(const colour of ['#3f80ef','#ff6344','#ffcd43']){
  const mark=document.createElement('i');mark.className='racer';mark.style.background=colour;
  markers.push(mark);$('track').append(mark)
 }
 $('label').textContent='HANDCART DERBY  /  10 BENDS + 2 JUMPS';
 $('name').innerHTML=route.id==='hills'?'Country <i>Dash</i>':'Beach <i>Dash</i>';
 $('route').textContent=route.id==='hills'?'Manchester · 1.21 km':'North Coast · 1.39 km';
 $('blurb').textContent=(smallScreen()?'Hold Gas. Swipe to steer. ':'Hold W for gas. Steer with A and D. ')+'Cut inside for a boost. '+(smallScreen()?'Tap Fling to fire.':'F flings coconuts. Space uses items.');
 $('fire').hidden=$('fruit').hidden=false;
}else for(const stop of r.events.slice(0,2)){
 const i=document.createElement('i');i.style.left=stop.z/r.end*100+'%';$('track').append(i)
}
document.querySelector('[data-id="'+route.id+'"]').setAttribute('aria-current','page');
function key(k,on){
 if(state!=='drive')return;
 if(contest)room.key(k,on);
 else if(!r.done){moves.push([r.steps,commands.indexOf(k),+on]);r.key(k,on)}
 keys.find(b=>b.dataset.key===k)?.classList.toggle('on',on)
}
const input=TaxiInput({field:$('drive'),keys,driving:()=>state==='drive',begin:()=>{},command:key,hint:()=>{}});
function change(mode){
 input.reset();if(mode==='pause')key('reset',true);r.release();keys.forEach(k=>k.classList.remove('on'));
 state=body.dataset.state=mode;
 if(kit&&!r.online)r.look=kit.look;
 $('course-map').hidden=!racing||mode!=='drive';
 $('pit').hidden=mode!=='room';if(mode!=='drive'&&gain)gain.gain.value=0;
 $('launch').hidden=mode!=='start';$('result').hidden=!['done','pause'].includes(mode);
 for(const id of ['pause','camera','hud'])$(id).hidden=mode!=='drive';
 if(mode==='pause'||mode==='done'){
  if(gain)gain.gain.value=0;
  const pause=mode==='pause',time=(Math.round(r.elapsed*100)/100).toFixed(2),won=r.z>=r.end;
  const merit=result(r);
  if(!pause)window.LearnAnalytics?.finish();if(!pause&&won)window.YardLegends?.finish(route.id,merit,[r.steps,moves],'routes');
  const bestKey='lj-coaster-v2-'+route.id;
  let best=0;try{best=+localStorage.getItem(bestKey)||0;
   if(!pause&&won&&(!best||(racing?+time<best:merit>best))){best=racing?+time:merit;localStorage.setItem(bestKey,best)}
  }catch{}
  $('result-label').textContent=pause?'TIME OUT':!won?'TIME’S UP':racing?'FINISH LINE':'RED HILLS ROAD';
  document.querySelector('#result h2').textContent=pause?'On pause':racing?(won?['1st place','2nd place','3rd place'][r.place-1]:'Try again'):merit+' points';
  document.querySelector('#result p').textContent=pause?(matchMedia('(pointer: coarse)').matches?'Swipe or tap the arrows to steer. Hold Gas to accelerate. ':'A / D to steer, ↓ to brake, ↑ for gas. ')+(racing?'Fling (F) fires a coconut. Tap the item (Space) to use it. Nanny’s Guard protects for 6 s. Steer inside bends and land jumps for boosts.':'Tap Brake at a gold stop in the left lane.'):(racing?time+' s · '+r.shots+(r.shots===1?' hit · ':' hits · ')+r.carves+' drift boosts · '+r.jumps+' jumps'+' · '+(best?'Best '+best.toFixed(2)+' s':'Beat the clock'):(r.seats/2)+' of 2 stops · '+r.seats+' aboard · '+r.smooth+'% comfort · '+time+' s'+(best?' · Best '+best:''));
  $('again').textContent=pause?'Resume':'Run again';$('again').focus()
 }
}
function begin(){
 if(state!=='pause'){r=start(beep);remainder=0;moves=[];window.YardLegends?.begin();window.LearnAnalytics?.start()}
 last=performance.now();change('drive');beep('ding')
}
$('again').onclick=$('go').onclick=begin;$('pause').onclick=()=>contest?room.requestLeave():change('pause');
$('routes').href=location.href;
$('camera').onclick=()=>{view=!view;$('camera').textContent=view?'Wide':'Close'};

function blurred(){
 if(state!=='drive')return;
 if(contest){input.reset();room.key('reset',true)}
 else change('pause')
}
addEventListener('blur',blurred);
document.addEventListener('visibilitychange',()=>{if(document.hidden)blurred()});
for(const ev of ['keyup','keydown'])addEventListener(ev,e=>{
 const on=ev==='keydown';if(e.repeat)return;
 if(on&&['KeyP','Escape'].includes(e.code)){if(state==='drive')$('pause').click();else if(state==='pause')begin();return}
 if(state!=='drive')return;
 const cmd=({KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyW:'boost',ArrowUp:'boost',KeyS:'brake',ArrowDown:'brake',KeyF:'fire',Space:'fruit'})[e.code];
 if(cmd){e.preventDefault();if(on)input.press(e.code,cmd);else input.release(e.code)}
});
function hud(){
 const cue=contest&&r.steps===0?'Hold Gas · '+r.tag+' · '+['Left','Middle','Right'][r.lane+1]:r.cue();if($('cue').textContent!==cue)$('cue').textContent=cue;$('cue').classList.toggle('gold',cue.startsWith('Tap')||!!r.hold||!!r.breakfastBoost);
 body.classList.toggle('turbo',!!r.burst);
 $('speed').firstElementChild.textContent=Math.round(r.speed*3.6);
 $('time').textContent=Math.ceil(90-r.elapsed)+' s';
 $('score').textContent=contest?['1st','2nd','3rd'][contest.place(r)-1]+' / '+contest.drivers.length:racing?['1st','2nd','3rd'][r.others.filter(o=>o.z>r.z).length]+' / 3':r.smooth+'% smooth';
 $('count').textContent=racing?Math.ceil(Math.max(0,r.end-r.z))+' m':r.seats+' aboard';
 $('track').firstElementChild.style.width=100*Math.min(1,r.z/r.end)+'%';
 $('wind').style.opacity=Math.min(1,Math.max(0,(r.speed-14)*.046))*(innerWidth<800?.34:.84);
 if(racing){
  if(!quiet){
   const wind=$('wind');
   const phase=(r.z%13)/13;
   wind.style.setProperty('--dash',1+.43*phase);
   wind.style.setProperty('--tail',1+.43*((phase+.5)%1));
   wind.style.setProperty('--flare',String(r.burst?1:.42));
  }
  drawMap(r);
  const next=$('next-turn');
  next.hidden=!r.guide;
  if(next.textContent!==r.guide)next.textContent=r.guide;
  next.classList.toggle('carve',r.drift>.85);
  markers.forEach((mark,i)=>{
   const o=contest?contest.drivers[i]:r.others[i]||r;
   mark.hidden=!o;
   if(!o)return;
   mark.style.left=Math.min(100,100*o.z/r.end)+'%';
   mark.style.background=paints[contest?i:(i+1)%3];mark.classList.toggle('mine',o===r)
  });
  $('cue').classList.toggle('alert',(!!r.alert||!!r.projectiles?.some(f=>f.to===r.seat))&&!r.guard&&!r.shield);
  $('fire').textContent=r.reload?'Fling · '+Math.ceil(r.reload):'Fling';
  $('fire').disabled=r.reload>0;
  $('fruit').textContent=({Guard:'Guard',Coconut:'Double',Pepper:'Pepper'})[r.throwable]||r.throwable||'No item';$('fruit').disabled=!r.throwable}
 if(gain){gain.gain.value=muted?0:.025;hum.frequency.value=47+r.speed*2.41}
}
function frame(ms){
 let dt=Math.max(0,Math.min(.25,(ms-last)*.001));last=ms;
 if(state==='drive'){
  if(!contest){remainder+=dt;while(remainder>=step&&!r.done){r.tick(step);remainder-=step}}
  hud()
 }
 if(state==='drive'||state==='start'||state==='garage'){
  now+=dt;render(r,state!=='drive',now,dt,view,state==='garage'?kit.preview(dt):null);
  if(!contest&&r.done)change('done')
 }
 requestAnimationFrame(frame)
}
try{
 await Promise.all([document.fonts.load('900 36px ANHead'),document.fonts.load('750 16px ANInk')]);
 render=world($('drive'),r,quiet);
 if(racing){kit=garage(change,quiet);r.look=kit.look}
 frame(performance.now());
 $('go').disabled=false;$('go').textContent=racing?'Solo race':'Start route';
 if(racing){
  room=rooms({route,road:r.road,beep,kit,screen(mode,race){
   change(mode);contest=race;
   if(race)r=race.me;
   else if(mode==='start'){r=start(beep);r.look=kit.look;$('friends').disabled=false}
   last=performance.now()
  }});
  $('friends').disabled=false
 }
}catch(e){console.error(e);$('go').textContent='3D unavailable';$('blurb').textContent='Enable WebGL 2 or open the game in another browser.'}
