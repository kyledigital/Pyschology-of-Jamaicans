import {trackView} from './scene.js';
import {step,newRun,clock,bends,finish} from './course.js';
import {soundKit} from './sound.js';
const $=id=>document.getElementById(id),sound=soundKit($('sound')),key='lj-derby-citrus-v1';
const set=(id,val)=>{if($(id).textContent!==val)$(id).textContent=val};
const held=new Map(),keys={KeyA:'left',KeyD:'right',ArrowLeft:'left',ArrowRight:'right',ArrowDown:'brake',Space:'brake'};
let cockpit=false,run=newRun(),status='ready',view,prev=0,carry=0,lastDraw=-Infinity,best=0,quiet=!islandMotion.current(),splits=[],lastNoise=0;
try{best=Number(localStorage.getItem(key))||0}catch{}
function state(name){
 held.clear();drag=null;status=name;$('derby').dataset.state=name;
 $('intro').hidden=$('pit').hidden=name!=='ready';
 $('overlay').hidden=name==='race'||name==='ready';
 $('hud').hidden=$('driving').hidden=name!=='race';
 $('reset').hidden=$('view').hidden=name==='end';
 document.activeElement?.blur();lastDraw=-Infinity;
 if(status!=='race')sound.roll(0,false);
}
let steps=[];
function begin(){if(!view)return;sound.unlock();window.YardLegends?.begin();window.LearnAnalytics?.start();steps=[];run=newRun();splits=[];carry=0;lastNoise=0;prev=0;state('race');sound.play('start');set('announce','Race started. Eight bends to the market.')}
function pause(){
 if(status!=='race')return;
 state('pause');set('outcome','Citrus Ridge');set('run-time','Paused');set('stats',clock(run.time)+' · '+Math.floor(run.d)+' m');set('go','Resume');$('splits').replaceChildren();$('go').focus({preventScroll:true})
}
function resume(){
 sound.unlock();
 if(status==='end')return begin();
 if(status!=='pause')return;
 prev=0;state('race');
}
function done(){
 state('end');const record=!best||run.time<best;
 if(record){best=run.time;try{localStorage.setItem(key,String(best))}catch{}}
 const time=clock(run.time);set('outcome',record?'Personal best · Citrus Ridge':'Finish · Best '+clock(best));set('run-time',time);set('go','Race again');
 set('stats',run.clean+' of 8 clean bends · '+Math.round(run.top*3.6)+' km/h peak');
 set('announce','Finished in '+time);$('splits').replaceChildren();
 for(const [j,t] of [...splits,run.time].entries()){
  const item=document.createElement('b');item.textContent=['Ridge','Grove','Market'][j]+'\n'+clock(t-(splits[j-1]||0));$('splits').append(item)
 }
 sound.play('win');$('go').focus({preventScroll:true});
 window.YardLegends?.finish('',Math.round(run.time*100),steps,'go');
 window.YardFinale?.('pushcart',run.clean>=5?2:1);
}
for(const id of ['left','right','brake']){
 const b=$(id);
 b.addEventListener('pointerdown',e=>{
  if(status!=='race'||e.button!==0)return;e.preventDefault();b.setPointerCapture(e.pointerId);held.set(e.pointerId,id)
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,e=>held.delete(e.pointerId));
 b.addEventListener('click',e=>{if(e.detail===0&&status==='race'){const id2=Symbol();held.set(id2,id);setTimeout(()=>held.delete(id2),270)}});
 b.oncontextmenu=e=>e.preventDefault()
}
// Drag on the road. Relative steering stays held until release. Travel back
// through centre, or reverse by a thumb width, without lifting to re-centre.
let drag=null;
const world=$('world');
world.addEventListener('pointerdown',e=>{
 if(status!=='race'||e.button!==0||drag)return;
 e.preventDefault();world.setPointerCapture(e.pointerId);
 drag={id:e.pointerId,anchor:e.clientX}
});
world.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId||status!=='race')return;
 const width=Math.max(11,Math.min(innerWidth*.036,25)),dx=e.clientX-drag.anchor;
 if(Math.abs(dx)>width){
  held.set(e.pointerId,dx>0?'right':'left');
  if(Math.abs(dx)>width*1.74)drag.anchor=e.clientX-Math.sign(dx)*width*1.74
 }else if(Math.abs(dx)<width*.59)held.delete(e.pointerId)
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])world.addEventListener(type,e=>{
 if(drag?.id===e.pointerId){held.delete(drag.id);drag=null}
});
world.oncontextmenu=e=>e.preventDefault();
addEventListener('keydown',e=>{
 if(e.repeat||e.target.matches('input,select,textarea')||e.target.closest('dialog,[role=dialog]'))return;
 if(e.code==='KeyC'&&status!=='ready'&&status!=='end')switchCamera();
 if(e.code==='KeyR'&&status!=='ready')begin();
 if(e.code==='Escape'||e.code==='KeyP'){if(status==='race')pause();else if(status==='pause')resume()}
 if(e.target.closest('button,a')&&['Enter','Space'].includes(e.code))return;
 if(e.code==='Enter'&&status!=='race'){if(status==='ready')begin();else resume()}
 if(status==='race'&&keys[e.code]){e.preventDefault();held.set(e.code,keys[e.code])}
});
addEventListener('keyup',e=>held.delete(e.code));
addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
addEventListener('arcademotion',e=>{quiet=!e.detail.enabled;lastDraw=-Infinity});
addEventListener('resize',()=>lastDraw=-Infinity);
$('start').onclick=$('reset').onclick=begin;$('go').onclick=resume;$('pause').onclick=pause;
function switchCamera(){
 cockpit=!cockpit;lastDraw=-Infinity;
 $('camera').setAttribute('aria-label',cockpit?'Use chase view':'Use rider view');
 set('view',cockpit?'Use chase view':'Use rider view');
 if(status==='race'&&document.activeElement===$('camera')&&!$('camera').matches(':focus-visible'))$('camera').blur();
 set('announce',cockpit?'Rider view':'Chase view')
}
$('camera').onclick=$('view').onclick=switchCamera;
// After a quick steering flick a browser may consume the next tap as a
// fling stop. Handle HUD taps on release and suppress the compatibility click.
for(const button of [$('camera'),$('pause'),$('sound')]){
 button.addEventListener('touchend',e=>{
  if(status!=='race'||!e.cancelable||e.changedTouches.length!==1)return;
  const {clientX,clientY}=e.changedTouches[0];
  e.preventDefault();
  if(button.contains(document.elementFromPoint(clientX,clientY)))button.click()
 },{passive:false})
}
function display(){
 const b=bends[run.bend],d=run.d;
 const show=b&&b[0]-d<53,turn=show?Math.sign(b[2]):0,until=show?Math.max(0,b[0]-d):finish-d;
 const braking=show&&run.v*run.v*Math.abs(b[2])>6&&d<b[1]-12;
 $('corner').parentNode.classList.toggle('tight',!!braking);
 $('bend').setAttribute('d',turn?'M12 36V22 Q12 12 23 12H34 M25 3L34 12 25 21':'M20 36V4M8 16L20 4 32 16');
 $('bend').parentElement.style.transform=turn<0?'scaleX(-1)':'';
 set('corner',show?(braking?'Brake · ':'')+(turn>0?'Right':'Left'):(b?'To finish':'Finish'));
 set('metres',show&&!until?b[3]:Math.ceil(until)+' m');
 set('clock',clock(run.time));set('speed',Math.round(run.v*3.6)+'');
 $('run').style.width=100*run.d/finish+'%';
 $('alert').hidden=run.time>run.until;set('alert',run.feedback)
}
function tick(t){
 requestAnimationFrame(tick);
 let dt=prev?Math.min(.28,(t-prev)*.001):0;prev=t;
 if(status==='race'){
  const down=new Set(held.values());
  for(const id of ['left','right','brake'])$(id).classList.toggle('down',down.has(id));
  const steering=Number(down.has('right'))-Number(down.has('left'));
  const bumps=run.bumps,clean=run.clean;
  carry+=dt;
  while(carry>=1/120){if(run.d<finish){
    const keys=steering+1+3*Number(down.has('brake'));
    if(steps.at(-1)%6===keys)steps[steps.length-1]+=6;else steps.push(keys+6);
    step(run,steering,down.has('brake'),1/120);
   }carry-=1/120}
  if(run.bumps!==bumps)sound.play('scrape',run);
  if(run.clean!==clean)sound.play('point');
  if(run.d-lastNoise>3.1){lastNoise=run.d;sound.play('clack')}
  sound.roll(run.v/22,down.has('brake'),run);
  if(splits.length<2&&run.d>=finish*(splits.length+1)*.33){splits.push(run.time);run.feedback='Split '+splits.length+' · '+clock(run.time);run.until=run.time+1.4;sound.play('start')}
  display();if(run.d===finish)done();
 }
 if(status!=='race'&&t-lastDraw<(quiet||status==='pause'?500:65))return;
 lastDraw=t;view(run,status,quiet,t,cockpit);
}
if(best)set('best','Best here · '+clock(best)+'   /   606 m');
try{
 await document.fonts.ready;
 view=trackView($('world'));view(run,status,quiet,0);
 $('start').disabled=false;set('start','Start race');requestAnimationFrame(tick)
}catch(err){
 console.error(err);$('start').hidden=true;set('tip','The 3D scene could not start. Try a WebGL 2 browser with graphics acceleration, or return to the Arcade.');
}
