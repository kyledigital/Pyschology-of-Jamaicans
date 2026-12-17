import {createWorld} from './scene.js';
import {vec,mix,clamp,ramp,sin,PI} from '../probox3d/kit.js';

const $=id=>document.getElementById(id),action=$('action'),pause=$('pause'),practice=$('practice');
const store='jelly-king-3d-best';
const support=$('shift-support');
function dismissSupport(){
 if(!support||support.hidden)return;
 const focused=support.contains(document.activeElement);
 support.hidden=true;
 if(focused)action.focus({preventScroll:true})
}
support?.querySelector('button')?.addEventListener('click',dismissSupport);
addEventListener('pagehide',dismissSupport);
async function offerSupport(){
 if(!support||free||remaining!==0||!navigator.onLine)return;
 try{
  const {claimVisit}=await import('../finds/visits.js');
  if(mode==='done'&&!free&&remaining===0&&claimVisit())support.hidden=false
 }catch{} // The game still works if the optional guide is offline.
}
let lite=matchMedia('(pointer:coarse), (max-width:800px)').matches,quiet=!islandMotion.current(),best=0;
try{best=Number(localStorage.getItem(store))||0}catch{}
let world;
try{
 await document.fonts.ready;
 world=await createWorld($('view'),lite);
}catch(e){
 $('result').textContent='3D unavailable';$('summary').textContent='Please open this game in a browser with WebGL 2 enabled.';console.error(e);throw e
}
const {scene,cam,renderer,tools,people,home}=world;
const shots={
 intro:[[.93,1.47,3.45],[-.41,1.145,-.2],2.59,3.29],
 crate:[[-.56,1.598,.942],[-1.01,1.163,-.589],1.14,1.15],
 board:[[.269,1.572,1.188],[.18,1.079,.46],.56,.78],
 cup:[[.59,1.546,1.038],[.284,1.17,.45],.52,.685],
 bag:[[.327,1.63,1.065],[.325,1.119,.442],.514,.735],
 guest:[[.32,1.418,1.385],[.54,1.385,-.2],1.02,.87]
};
let camera='intro',lastCam=camera,panStart=0,panTime=0,clock=0,prev=performance.now(),realLast=prev,painted=-999;
const t={home,lift:0,carry:0,opening:0,pour:0,scoop:0,pack:0,serve:0,jelly:false,quiet};
let mode='ready',stage='intro',free=false,score=0,served=0,missed=0,streak=0,remaining=60,patience=1,limit=1,sequence=0,prompts=0,anim=null,tipEnd=0,bonus=false;
const txt=(id,s)=>{const o=$(id);if(o.textContent!==String(s))o.textContent=s};
const feedback=s=>txt('feedback',s);
const pad=n=>String(n).padStart(2,'0');
const frame=(a,b,x)=>a.map((v,i)=>mix(v,b[i],x));
function focus(id,duration=.56){
 lastCam=camera;camera=id;panStart=clock;panTime=quiet?0:duration;
}
function lens(){
 const a=shots[lastCam],b=shots[camera],x=panTime?ramp(clock,panStart,panStart+panTime):1;
 const eye=vec(...frame(a[0],b[0],x)),target=vec(...frame(a[1],b[1],x));
 const h=Math.max(mix(a[2],b[2],x),mix(a[3],b[3],x)/cam.aspect);
 cam.position.copy(eye);cam.lookAt(target);cam.fov=360/PI*Math.atan(h*.5/eye.distanceTo(target));cam.updateProjectionMatrix()
}
function draw(){
 lens();tools.show(t);
 const p=people[+t.jelly];for(const guest of people)guest.root.visible=guest===p;
 const hello=stage==='intro'&&!quiet?.74*(.5+.5*sin(clock*2.75)):0;
 const take=ramp(t.serve,0,.58),nod=.19*sin(PI*ramp(t.serve,.54,.98));
 p.pose(quiet?0:clock,{look:-.04,wave:hello,take,nod});
 renderer.shadowMap.autoUpdate=!!anim;
 renderer.shadowMap.needsUpdate=!!anim||dirty;
 dirty=false;
 renderer.render(scene,cam);
}
function quality(){
 txt('quality',lite?'3D · Lite':'3D · High');$('quality').setAttribute('aria-pressed',String(!lite));
 dirty=true;world.resize(lite);draw()
}
$('quality').onclick=()=>{lite=!lite;quality()};
let dirty=true;
new ResizeObserver(quality).observe($('view'));
window.addEventListener('arcademotion',e=>{quiet=t.quiet=!e.detail.enabled;draw()});
function gauge(){
 txt('time',free?'Free':Math.ceil(remaining)+'s');txt('score',score);txt('streak',streak);txt('best','Best '+best);
 const pc=clamp(patience/limit);
 $('line').firstChild.style.transform='scaleX('+pc+')';$('line').firstChild.style.background=pc<.3?'#c53721':'#267447';
 $('line').setAttribute('aria-valuenow',Math.ceil(pc*100));$('line').hidden=free||mode!=='play';
 $('timing').hidden=mode!=='play'||stage!=='chop'||!!anim;
 if(!$('timing').hidden)$('cursor').style.left=(100*needle())+'%';
 $('bonus').hidden=clock>tipEnd||mode!=='play'||!$('bonus').textContent;
}
function toast(s,sec=.73){tipEnd=clock+sec;txt('bonus',s)}
function choose(step,button,msg){
 stage=step;txt('action',button);action.disabled=false;feedback(msg);prompts=clock;dirty=true;gauge()
}
function nextOrder(initial=false){
 t.jelly=sequence%2===1;Object.assign(t,{lift:0,carry:0,opening:0,pour:0,scoop:0,pack:0,serve:0});
 limit=patience=Math.max(2.45,6.2-Math.max(0,served-1)*.27);
 txt('order','Order '+pad(sequence+1)+(free?' · Practice':''));txt('request',t.jelly?'Water + jelly':'Water only');
 focus('intro',.3);if(initial)lastCam='intro';
 choose('van','Go to van',t.jelly?'“Water and the jelly in a bag, please.”':'“Just the coconut water, please.”')
}
function start(practiceMode){
 window.LearnAnalytics?.record("game_start", {mode:practiceMode?"practice":"timed"});
 mode='play';free=practiceMode;anim=null;tipEnd=0;sequence=served=missed=score=streak=0;remaining=60;
 practice.hidden=true;pause.disabled=false;$('overlay').hidden=true;txt('pause','Pause');
 if(support)support.hidden=true;
 nextOrder(true);prev=realLast=performance.now();action.focus({preventScroll:true});draw()
}
function transition(duration,animate,after){
 anim={time:clock,seconds:quiet?Math.min(.32,duration):duration,animate,after};
 action.disabled=true;gauge()
}
function needle(){
 const f=(clock-prompts)/(quiet?2.4:1.65)%1;
 return 1-Math.abs(2*f-1)
}
function act(){
 if(mode==='ready'||mode==='done')return start(false);
 if(mode==='pause')return togglePause();
 if(anim)return;
 switch(stage){
  case 'van':
   focus('crate');transition(.56,()=>{},()=>choose('select','Pick up coconut','Pick the green jelly at the front.'));break;
  case 'select':
   transition(.49,x=>t.lift=x,()=>choose('lift','Bring to counter','Fresh from the crate.'));break;
  case 'lift':
   focus('board',.86);transition(.86,x=>t.carry=x,()=>choose('chop','Chop','Time the gold zone for +25.'));break;
  case 'chop':
   bonus=needle()>=.29&&needle()<=.71;
   if(bonus)toast('One chop · +25');else toast('Opened');
   transition(.62,x=>t.opening=x,()=>choose('open','Pour water','Fill the cup.'));break;
  case 'open':
   focus('cup',.46);transition(1.24,x=>t.pour=x,()=>{
    if(t.jelly){focus('bag');choose('poured','Scoop jelly','Save the soft jelly for the bag.')}
    else choose('packed','Hand over','Water only. Ready to go.')
   });break;
  case 'poured':
   transition(1.12,x=>t.scoop=x,()=>choose('scooped','Bag the jelly','Close up the bag.'));break;
  case 'scooped':
   transition(.36,x=>t.pack=x,()=>choose('packed','Hand over','One cup and one bag.'));break;
  case 'packed':
   focus('guest',.62);
   transition(1.06,x=>t.serve=ramp(x,.17,.88),()=>{
    served++;streak++;sequence++;
    const points=100+25*bonus+(streak%3===0?50:0);
    score+=points;toast('+'+points+(streak%3===0?' · Streak!':' · Served'),1.21);
    feedback(t.jelly?'“Respect. Got both!”':'“Nice and cold. Thanks!”');
    transition(1.0,()=>{},()=>nextOrder());
    if(quiet)anim.seconds=.96
   });break;
 }
}
function finish(){
 window.LearnAnalytics?.record('game_finish',{mode:free?'practice':'timed',end:remaining===0?'timeout':'manual'});
 mode='done';anim=null;
 txt('practice','Practice');
 if(!free&&score>best){best=score;try{localStorage.setItem(store,String(best))}catch{}}
 txt('kicker',free?'Practice · Unranked':served>=5?'Crown earned!':'Shift complete');
 txt('result',score+' points');txt('summary',served+' served · '+missed+' missed · Best '+best);
 offerSupport();
 $('overlay').hidden=false;pause.disabled=true;practice.hidden=false;txt('pause','Pause');
 choose('end','Play again',free?'Practice scores stay out of your best.':'Ready for another shift?');
 action.focus({preventScroll:true})
}
function togglePause(){
 if(mode==='play'){
  mode='pause';txt('pause','Resume');txt('result','On a break');txt('kicker','Jelly King');txt('summary','Your order is waiting.');
  $('overlay').hidden=false;practice.hidden=false;txt('practice','End shift');
  action.dataset.saved=action.textContent;txt('action','Resume');action.disabled=false
 }else if(mode==='pause'){
  mode='play';txt('pause','Pause');$('overlay').hidden=true;practice.hidden=true;
  txt('action',action.dataset.saved);action.disabled=!!anim;prev=realLast=performance.now()
 }
 gauge()
}
action.onclick=act;pause.onclick=togglePause;
practice.onclick=()=>{if(mode==='pause'){txt('practice','Practice');finish()}else start(true)};
addEventListener('keydown',e=>{
 if(e.repeat||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.key==='Escape'){if(mode==='done')dismissSupport();else togglePause()}
 if((e.code==='Space'||e.code==='Enter')&&!e.target.closest('a,button')){e.preventDefault();act()}
});
for(const ev of ['pagehide','blur'])addEventListener(ev,()=>{if(mode==='play')togglePause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')togglePause()});
function loop(ms){
 requestAnimationFrame(loop);
 const dt=clamp((ms-prev)/1000,0,.5);prev=ms;
 if(mode==='pause'||mode==='done'||document.hidden)return;
 clock+=dt;
 if(mode==='play'){
  if(!free)remaining=Math.max(0,remaining-Math.max(0,ms-realLast)/1000);
  realLast=ms;
  if(!remaining)return finish();
  if(anim){
   const k=clamp((clock-anim.time)/anim.seconds);
   anim.animate(ramp(k,0,1));
   if(k>=1){const end=anim.after;anim=null;end()}
  }else if(!free){
   patience-=dt;
   if(patience<=0){
    missed++;sequence++;score=Math.max(0,score-25);streak=0;toast('Order missed · −25');nextOrder()
   }
  }
  gauge()
 }
 const movement=!!anim||clock-panStart<panTime+.05;
 if(dirty||ms-painted>=(movement?lite?31:15:quiet?Infinity:67)){painted=ms;draw()}
}
$('overlay').hidden=true;practice.hidden=false;quality();
choose('intro','Start shift','Serve five for a crown. Watch the order slip.');
prev=performance.now();requestAnimationFrame(loop)
