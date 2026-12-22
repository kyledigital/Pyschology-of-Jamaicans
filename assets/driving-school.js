(() => {
'use strict';
const $ = id => document.getElementById(id);
const canvas = document.querySelector('canvas'), view = window.makeDrivingView(canvas);
const stops = [
 {z:85, delay:3.2, place:'Market junction', cue:'Stop at the white line.', why:'Wait for traffic to clear.', wait:'Give the van room to pass.'},
 {z:195, delay:4.4, place:'Zebra crossing', cue:'Someone is crossing.', why:'Stop before the crossing.', wait:'Wait until the person is across.'},
 {z:305, delay:3.4, place:'Traffic lights', cue:'Red light. Stop at the line.', why:'Wait for green and a clear exit.', wait:'Red light. Check the exit too.'}
];
const finish=384, markers=stops.map(({z})=>{
 const i=document.createElement('i'); i.style.left=100*z/finish+'%'; $('route').append(i); return i;
});
const buttons=[...document.querySelectorAll('[data-control]')], held = new Map(), down=action=>[...held.values()].includes(action);
const shortcuts = {w:'gas',arrowup:'gas',s:'brake',arrowdown:'brake',' ':'brake',a:'left',arrowleft:'left',d:'right',arrowright:'right'};
let s, wet=false, assist=true, last=0, frame=0, quiet=document.documentElement.classList.contains('quiet');
const limit=()=>s.d>=126 && s.d<232 ? 30 : 50;
const decel=()=>wet ? 3.5 : 5.7;
const braking=()=>s.v*s.v/(2*decel());
const set=(id,text)=>{ if($(id).textContent!==String(text))$(id).textContent=text; };
function instruct(title,detail,tone=''){
 if($('cue').textContent!==title) set('message',title+' '+detail);
 set('cue',title);set('advice',detail);$('drive').dataset.tone=tone;
}
function update(){
 const st=stops[s.idx], left=(st?.z??finish)-s.d;
 const fast=s.v*3.6>limit()+.01;
 set('speed',fast?Math.ceil(s.v*3.6):Math.round(s.v*3.6));set('score',s.score);set('limit',limit());
 $('meter').classList.toggle('over',fast);
 $('progress').style.width=100*s.d/finish+'%';
 markers.forEach((m,i)=>m.classList.toggle('done',i<s.idx));
 set('lesson',st ? `0${s.idx+1} / 03 · ${st.place}` : 'Home stretch');
 set('distance',`${Math.ceil(left)} m to ${st?'line':'finish'}`);
 set('forecast',`Brake distance ${Math.ceil(braking())} m`);
 if(s.mode==='idle') instruct('Hold gas to start. Stay left.',wet?'Wet road. Start braking earlier.':'Stop at the white line. Wait for traffic to clear.');
 else if(s.wait>0){
  const note=s.pushed?'Gas too soon. Wait.':s.missed?'Coach stopped you.':s.points===25?'Spot on. +25':'Good stop. +20';
  instruct(note,st.wait,s.pushed||s.missed?'alert':'good');
 }else if(Math.abs(s.x)>.76) instruct('Drifted to the edge.',s.x>0?'Ease left.':'Ease right.','alert');
 else if(st && s.v===0 && left<=15) instruct('A little closer.', 'Ease forward. Stop within 7 m.');
 else if(st && down('brake') && s.v>0 && left<=braking()+7) instruct('Hold the brake.',st.why);
 else if(st && left<=braking()+s.v*.27+1.6 && s.v>0) instruct('Brake now!', st.why,'alert');
 else if(fast) instruct('Ease off the gas.',`Slow to ${limit()} km/h or less.`,'alert');
 else if(st && left<=braking()+s.v*.56+3 && s.v>0) instruct('Get ready to brake.',st.why);
 else if(s.time<s.clearUntil) instruct(s.idx===3?'Green. Exit clear.':'Clear. Move off.',`${s.points} / 30 points · Hold gas to go.`,'good');
 else if(s.d>95 && s.d<126) instruct('30 km/h zone ahead.', `Slow down in the next ${Math.ceil(126-s.d)} m.`);
 else if(st) instruct(st.cue,st.why);
 else instruct('Drive to the chequered line.', 'Keep left and mind the speed limit.');
 view.render(s);
}
function syncButtons(){buttons.forEach(b=>b.classList.toggle('held',down(b.dataset.control)))}
function stop(){
 cancelAnimationFrame(frame);held.clear();syncButtons();
}
function reset(){
 stop();
 window.YardLegends?.begin();s={mode:'idle',stops,finish,wet,time:0,effects:0,d:0,v:0,x:0,steer:0,idx:0,wait:0,score:0,clean:0,patient:0,speedOK:true,laneOK:true,clearUntil:0};
 $('report').hidden=true; $('pause').disabled=true; set('pause','Pause');
 $('weather').disabled=$('assist').disabled=false;
 update();
}
function report(done){
 stop();s.mode=done?'done':'paused';
 $('pause').disabled=done;set('pause',done?'Pause':'Resume');
 $('continue').hidden=done;

  if(done)window.YardLegends?.finish('',s.score,[s.score-5*(s.patient+Number(s.laneOK)+Number(s.speedOK)),s.patient,Number(s.laneOK),Number(s.speedOK)],'review');
  if(done)window.YardFinale?.("driving",s.score===100?2:s.score>=60?1:0);set('result-label',done?'Coast road · Practice complete':'Driving school');
 set('result',done?`${s.score} / 100 points`:'Paused');
 const tips=[];
 if(s.clean<3)tips.push('Start braking sooner.');
 else if(s.patient<3)tips.push('Wait for the all-clear.');
 else if(s.score<90)tips.push('Aim to stop within 2 m.');
 if(!s.speedOK)tips.push('Watch for speed changes.');
 if(!s.laneOK)tips.push('Steer away from the lane edges.');
 set('review',done?`${s.clean} of 3 stops without help. ${s.patient} of 3 clear starts. ${tips.join(' ')||'Clean drive! Try a wet road or turn lane assist off.'}`:'Resume when ready. Reset to change road conditions.');
 $('report').hidden=false;
 $('report').focus({preventScroll:true});
}
function step(dt){
 const st=stops[s.idx],gas=down('gas');
 s.time+=dt;if(!quiet)s.effects+=dt;
 if(s.wait){
  if(gas && (!s.missed||s.wait>.35))s.pushed=true;
  s.wait+=dt;
  if(s.wait>=st.delay){
   if(!s.pushed){s.points+=5;s.score+=5;s.patient++}
   s.idx++;s.wait=0;s.clearUntil=s.time+2.3;
  }
  return;
 }
 const accel=down('brake')?-decel():gas?3.45-.103*s.v:-.98;
 const v=Math.max(0,Math.min(18,s.v+dt*accel)),ds=(s.v+v)*dt/2;
 s.steer+=((Number(down('right'))-Number(down('left')))-s.steer)*Math.min(1,dt*8);
 s.x+=s.steer*.34*ds-(view.turn(s.d+ds)-view.turn(s.d))*(assist?.65:3.8);
 if(assist&&Math.abs(s.steer)<.1)s.x*=Math.exp(-ds*.24);
 if(Math.abs(s.x)>.84){s.x=Math.sign(s.x)*.84;s.laneOK=false}
 s.d+=ds;s.v=v;
 if(s.v*3.6>limit()+.01)s.speedOK=false;
 if(st && (s.d>=st.z || (!s.v && st.z-s.d<=7))){
  s.missed=s.d>st.z;s.pushed=false;
  s.d=Math.min(st.z,s.d);s.v=0;s.wait=.001;
  if(!s.missed)s.clean++;
  s.points=s.missed?0:st.z-s.d<=2?25:20;s.score+=s.points;
 }
 if(s.d>=finish){
  s.d=finish;s.score+=(s.laneOK?5:0)+(s.speedOK?5:0);report(true);
 }
}
function run(now){
 let t=Math.min(.12,Math.max(0,(now-last)/1000));last=now;
 while(t>0 && s.mode==='driving'){const dt=Math.min(t,1/60);step(dt);t-=dt}
 update();
 if(s.mode==='driving')frame=requestAnimationFrame(run);
}
function drive(){
 window.LearnAnalytics?.start();s.mode='driving';$('report').hidden=true;$('pause').disabled=false;set('pause','Pause');
 $('weather').disabled=$('assist').disabled=true;
 last=performance.now();frame=requestAnimationFrame(run);
}
function pause(){
 if(s.mode==='driving')report(false);
 else if(s.mode==='paused')drive();
}
function press(id,action){
 if($('manual').open||s.mode==='done'||s.mode==='paused')return;
 if(action==='gas'&&s.mode==='idle')drive();
 held.set(id,action);syncButtons();
}
function release(id){held.delete(id);syncButtons()}
// Hold Gas with one thumb. Slide the other across the windscreen to steer,
// or hold the centre to brake. The four labelled pedals remain available.
function onRoad(e){
 const r=canvas.getBoundingClientRect(),u=(e.clientX-r.left)/r.width;
 const action=u<.35?'left':u>.65?'right':'brake';
 if(held.get(e.pointerId)!==action)press(e.pointerId,action)
}
canvas.addEventListener('pointerdown',e=>{
 if(e.button!==0||s.mode!=='driving'||e.pointerType==='mouse')return;
 e.preventDefault();canvas.setPointerCapture(e.pointerId);onRoad(e)
});
canvas.addEventListener('pointermove',e=>{
 if(canvas.hasPointerCapture(e.pointerId)&&held.has(e.pointerId)&&s.mode==='driving')onRoad(e)
});
for(const name of ['pointercancel','pointerup','lostpointercapture'])canvas.addEventListener(name,e=>release(e.pointerId));
window.addEventListener('resize',()=>{for(const k of held.keys())if(typeof k==='number')release(k)});
for(const b of buttons){
 b.onpointerdown=e=>{
  if(e.button!==0)return;
  b.setPointerCapture(e.pointerId); press(e.pointerId,b.dataset.control);
 };
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>release(e.pointerId);
 b.oncontextmenu=e=>e.preventDefault();
 b.onkeydown=e=>{
  if(e.key==='Enter'||e.key===' '){
   e.preventDefault();e.stopPropagation();if(!e.repeat)press(e.code,e.key===' '&&s.mode==='driving'?'brake':b.dataset.control);
  }
 };
}
window.addEventListener('keydown',e=>{
 if($('manual').open||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='Escape'&&!e.repeat){pause();return}
 if(e.key===' '&&e.target.closest('button,a'))return;
 const action=shortcuts[e.key.toLowerCase()];
 if(action){e.preventDefault();if(!e.repeat)press(e.code,action)}
});
window.addEventListener('keyup',e=>release(e.code));
const background=()=>{if(s.mode==='driving')report(false);else stop()};
window.addEventListener('blur',background);
window.addEventListener('pagehide',background);
document.addEventListener('visibilitychange',()=>{if(document.hidden)background()});
window.addEventListener('arcademotion',e=>quiet=!e.detail.enabled);
$('pause').onclick=$('continue').onclick=pause;
$('retry').onclick=$('reset').onclick=reset;
$('weather').onclick=()=>{
 wet=!wet;$('weather').setAttribute('aria-pressed',String(wet));set('weather',wet?'Road · Wet':'Road · Dry');reset()
};
$('assist').onclick=()=>{
 assist=!assist;$('assist').setAttribute('aria-pressed',String(assist));set('assist',assist?'Lane assist on':'Lane assist off');reset()
};
$('rules').onclick=()=>{background();$('manual').showModal()};
reset();
const resize=()=>{view.resize(wet);view.render(s)};
new ResizeObserver(resize).observe(canvas);
document.fonts.ready.then(resize);
})();
