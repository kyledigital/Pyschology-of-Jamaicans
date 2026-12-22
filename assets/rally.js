(()=>{
'use strict';
const $=id=>document.getElementById(id), stage=$('stage'), road=document.body.dataset.game==='potholes';
const lesson=road&&new URLSearchParams(location.search).get('lesson')==='1';
if(lesson){
 document.body.classList.add('academy');
 document.title='Pothole Dash · Learn Academy';
 $('series').textContent='Learn Academy / Lime Walk';
 $('title').innerHTML='Pothole <em>Dash</em>';
 $('summary').innerHTML='Five gaps. Keep your passengers comfortable.<br>Steer early. Only switch when you need to.';
 $('switch-road').href='potholes.html';$('switch-road').textContent='Full game';
 $('gauge').previousElementSibling.textContent='Clear';
 $('target').previousElementSibling.textContent='Smooth';
 $('remaining').previousElementSibling.textContent='Gaps';
 $('road-options').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
   $('road-options').hidden=true;
   $('road-answer').hidden=false;
   $('reason').textContent=(i===1?'Right! ':'It’s the municipal corporation. ')+'The local authority looks after parochial roads. The NWA maintains main roads. Check the road class first.';
   $('reason').focus();
  window.YardFinale?.("potholes-lesson",i===1?2:0);
   window.YardReply?.show($('reason'),i===1,'road',{brief:true,finale:!!window.YardFinale});
 });
 $('replay').onclick=()=>{window.YardReply?.clear();$('lesson').hidden=true;$('audio').hidden=false;start()};
}
function askRoad(){
 mode('end');
 $('audio').hidden=true;
 $('poster').hidden=$('bottom').hidden=true;
 $('road-options').hidden=false;$('road-answer').hidden=true;
 $('ride-score').textContent=s.points+' / 500 points · '+s.perfect+' smooth passes · '+s.combo+' clear';
 $('lesson').hidden=false;
 $('road-options').firstElementChild.focus();
}
const saveKey=lesson?'academy-dash-v1':'island-'+document.body.dataset.game+'-best-v1', clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const intro=$('summary').innerHTML, series=$('series').textContent, title=$('title').innerHTML;
const draw=window.makeRallyScene(stage.querySelector('canvas'),road);
const checkpoints=[ [124,70], [288,90], [392,40], [523,80], [663,60], [775,40] ].map(([z,limit],i)=>({z,limit,gate:i%3===2}));
const pad=[$('left'),$('right')], presses=new Map();
let moving=window.islandMotion.current(),last=0,clock=0,best=0,s,ctx;
try{best=Number(localStorage.getItem(saveKey))||0}catch{}
function text(id,value){if($(id).textContent!==String(value))$(id).textContent=String(value)}
let audioOn=true;
try{audioOn=localStorage.getItem('island-rally-sound')!=='off'}catch{}
function syncSound(){
 $('audio').setAttribute('aria-pressed',String(audioOn));text('audio',audioOn?'Sound on':'Sound off')
}
syncSound();
$('audio').onclick=()=>{
 audioOn=!audioOn;syncSound();
 try{localStorage.setItem('island-rally-sound',audioOn?'on':'off')}catch{}
};
function sound(notes,kind='triangle'){
 if(!audioOn)return;
 if(!ctx||ctx.state!=='running')return;
 notes.forEach((f,i)=>{
  const osc=ctx.createOscillator(),vol=ctx.createGain(),t=ctx.currentTime+i*.082;
  osc.type=kind;osc.frequency.value=f;osc.connect(vol).connect(ctx.destination);
  vol.gain.setValueAtTime(.0001,t);vol.gain.exponentialRampToValueAtTime(.065,t+.01);vol.gain.exponentialRampToValueAtTime(.0001,t+.16);
  osc.start(t);osc.stop(t+.17)
 })
}
function makeRows(){
 if(lesson)return [-1,-1,0,1,0].map((lane,i)=>({z:42+i*36,bad:[-1,0,1].filter(x=>x!==lane),repair:null}));
 let lane=0;
 const r=[];
 for(let i=0;i<26;i++){
  let open=lane===0?(Math.random()<.5?-1:1):0;
  if(i>1 && i%5===2)open=lane;
  const bad=i<3||i%4===3?[i===0?0:(open===lane?(lane===0?-1:0):lane)]:[-1,0,1].filter(l=>l!==open);
  const repair=i%5===2?open:null;
  r.push({z:52+i*31,bad,repair});lane=open;
 }
 return r
}
function reset(){
 window.YardLegends?.begin();s={log:[],road,shifts:0,changed:-99,lastLane:0,dist:0,clock:0,limit:70,secs:56,cash:500,speed:road?60:55,combo:0,tyres:3,points:0,perfect:0,tickets:0,hit:0,x:0,lane:0,steer:0,brake:false,index:0,flash:0,glow:0,items:road?makeRows():checkpoints,finish:lesson?186:road?52+25*31:775};
}
function feedback(msg,time=1.4){text('feedback',msg);s.flash=time}
function progress(){
 $('progress').firstElementChild.style.transform='scaleX('+clamp(s.dist/s.finish,0,1)+')';
 if(road){
  text('gauge',lesson?s.combo:s.tyres+'/3');text('target',lesson?s.perfect:'×'+s.combo);text('money',s.points);text('remaining',s.index+'/'+s.items.length);
  const row=s.items[s.index];
  if(row){
   const available=[-1,0,1].filter(i=>!row.bad.includes(i)).map(i=>['left','middle','right'][i+1]);
   text('sign',row.repair!=null?'Spanner · '+['Left','Middle','Right'][row.repair+1]:'Clear · '+available.join(' or '));
   text('announce','Clear on the '+available.join(' or '));
  }
 }else{
  const next=s.items[s.index],v=Math.round(s.speed);
  text('gauge',v+' km/h');text('target',next?.limit??40);text('money','J$'+s.cash);text('remaining',Math.ceil(s.secs)+'s');
  if(next){
   const fast=v>next.limit;
   $('gauge').classList.toggle('hot',fast);$('sign').classList.toggle('hot',fast);
   text('sign',(next.gate?'Toll plaza':'Police check')+' · '+Math.max(1,Math.ceil(next.z-s.dist))+' m · '+(fast?'Brake':v<next.limit-10?'Speed up':'Hold steady'));
   text('announce',(next.gate?'Toll booth':'Police check')+' at '+next.limit+' kilometres per hour. '+(fast?'Brake':v<next.limit-10?'Speed up':'Hold steady'));
  }
 }
}
function report(win){
 const total=road?s.points:(win?s.cash+Math.floor(s.secs)*10:0);
 const record=total>best;
 best=Math.max(total,best);
 try{localStorage.setItem(saveKey,String(best))}catch{}
 text('series',(record?'New best':'Run over')+'  /  '+(road?total+' points':'J$'+total));
 $('title').innerHTML=win?(road?'Rims <em>intact!</em>':'Toll <em>paid!</em>'):(road?'Flat <em>tyre!</em>':(s.cash<0?'Broke <em>again!</em>':'Time <em>up!</em>'));
 $('summary').innerHTML=road?s.index+' of 26 stretches · '+s.tyres+' tyres left<br>'+(win?'Your mechanic just cancelled lunch.':'The road has claimed another rim.'):
  s.tickets+' ticket'+(s.tickets===1?'':'s')+' · '+s.perfect+' perfect checks'+(win?' · J$'+Math.floor(s.secs)*10+' time bonus':'')+'<br>'+(win?(s.tickets?'That was an expensive shortcut.':'Clean licence. Keep the change.'):(s.cash<0?'The fines ate your lunch money.':'You could have taken the old road.'));
 if(lesson){askRoad();return}
  if(road&&!lesson)window.YardLegends?.finish('',s.points,s.log,'summary');
  window.LearnAnalytics?.finish();window.YardFinale?.("potholes",win?2:0);sound(win?[392,494,587,784]:[300,210,130]);mode('end');
}
function step(dt){
 const l=[...presses.values()].includes(0),r=[...presses.values()].includes(1);
 s.brake=!road&&l;
 if(road){
  const delta=s.lane-s.x;
  s.x+=clamp(delta,-dt*6.5,dt*6.5);s.steer+=(clamp(delta*1.5,-1,1)-s.steer)*Math.min(1,dt*15);
  s.speed=lesson?54:60+s.index*1.55;
 }else{
  s.secs=Math.max(0,s.secs-dt);
  s.speed=clamp(s.speed+(l?-48:r?34:0)*dt,18,122);
 }
 s.dist+=s.speed/3.6*dt;
 s.hit=Math.max(0,s.hit-dt);s.glow=Math.max(0,s.glow-dt);
 if((s.flash-=dt)<=0)text('feedback',lesson?'Keep it smooth':road?'Dodge the holes':'Aim for '+(s.items[s.index].limit-10)+'–'+s.items[s.index].limit);
 const item=s.items[s.index];
 if(s.dist>=item.z){
  s.index++;
  if(road){
   if(lesson){
    const clear=!item.bad.some(x=>Math.abs(s.x-x)<.55);
    const calm=clear&&s.shifts===Math.abs(s.lane-s.lastLane)&&item.z-s.changed>8;
    if(clear){s.combo++;s.points+=calm?100:50;if(calm)s.perfect++}
    s.lastLane=s.lane;s.shifts=0;
    feedback(calm?'Smooth +100':clear?'Clear +50':'Bump · steer early',1.2);
    if(moving){s.glow=calm?.32:0;s.hit=clear?0:.25}
    sound(calm?[420,630]:clear?[360]:[108]);
   }else if(item.bad.some(x=>Math.abs(s.x-x)<.55)){
    s.log.push(0);s.tyres--; s.combo=0;s.hit=.4;feedback('Brap! Tyre gone',.85);sound([96,60],'sawtooth')
   }else{
    s.combo++;
    let add=50+Math.min(10,s.combo)*10;
    let message='';
    if(item.repair!==null&&Math.abs(s.x-item.repair)<.55){
     if(s.tyres===3){add+=150;message='Spanner'}else{s.tyres++;message='Tyre fixed'}
     sound([540,800]);s.glow=.35
    }else sound([300+Math.min(s.combo,10)*28]);
    s.log.push(message?2:1);s.points+=add;feedback(message+' +'+add,.8)
   }
   if(!s.tyres)return report(false);
  }else{
   const speed=Math.round(s.speed);
   if(item.gate)s.cash-=50;
   const fee=item.gate?' · J$50 toll':'';
   if(speed>item.limit){
    s.tickets++;s.cash-=120;s.hit=.5;feedback('Ticket −J$120'+fee,2.1);sound([276,179],'sawtooth')
   }else if(speed>=item.limit-10){
    s.perfect++;s.cash+=100;s.glow=.42;feedback('Perfect +J$100'+fee,2.1);sound([494,740,988])
   }else{
    feedback('Clear'+fee,1.6);sound([330])
   }
  }
  if(!road&&s.cash<0)return report(false);
  if(s.index===s.items.length)return report(true);
 }
 if(!road&&s.secs===0)return report(false);
 progress();
}
function mode(state){
 s.state=stage.dataset.state=state;
 const playing=state==='play';
 presses.clear();pad.forEach(p=>p.classList.remove('held'));s.brake=false;
 $('poster').hidden=$('bottom').hidden=playing;
 $('dash').hidden=$('pad').hidden=!playing;
 $('again').hidden=state!=='pause';
 text('best','Best · '+(road?best+' pts':'J$'+best));
 if(state==='pause'){
  text('series',series);
  $('title').innerHTML='Pit <em>stop</em>';
  $('summary').innerHTML=intro;
 }else if(state==='ready'){
  $('title').innerHTML=title;
 }
 text('go',state==='pause'?'Resume':state==='end'?'Play again':'Start engine');
 if(playing){progress();$('pause').focus({preventScroll:true})}
 else if(state!=='ready')$('go').focus({preventScroll:true});
 paint();
}
function start(){
 try{ctx=ctx||new AudioContext();if(ctx.state==='suspended')ctx.resume()}catch{}
 if(s.state!=='pause'){reset();window.LearnAnalytics?.start();feedback(lesson?'One tap per lane':road?'Keep your tyres':'Aim for 60–70',1.2)}
 last=performance.now();mode('play');sound([330,495])
}
function pause(){if(s.state==='play')mode('pause')}
function down(key,dir){
 if(s.state!=='play'||presses.has(key))return;
 presses.set(key,dir);pad[dir].classList.add('held');
 if(road){
  const lane=clamp(s.lane+(dir?1:-1),-1,1);
  if(lesson&&lane!==s.lane){s.shifts++;s.changed=s.dist}
  s.lane=lane;
 }
}
function up(key){
 presses.delete(key);
 pad.forEach((el,i)=>el.classList.toggle('held',[...presses.values()].includes(i)));
}
$('go').onclick=start;$('again').onclick=()=>{s.state='ready';start()};$('pause').onclick=pause;
const codes={ArrowLeft:0,KeyA:0,ArrowRight:1,KeyD:1,...(road?{}:{ArrowDown:0,ArrowUp:1})};
window.addEventListener('keydown',e=>{
 if(lesson&&!$('lesson').hidden)return;
 if(e.altKey||e.metaKey||e.ctrlKey||e.target.closest('#arcade-nav'))return;
 if(e.code==='Escape'||e.code==='KeyP'){
  if(e.repeat)return;
  if(s.state==='pause')start();else pause();
 }else if(s.state==='play' && codes[e.code]!=null){
  e.preventDefault();down(e.code,codes[e.code])
 }else if(e.code==='Space'&&!e.repeat&&s.state!=='play'&&e.target===document.body){e.preventDefault();start()}
});
window.addEventListener('keyup',e=>up(e.code));
const drags=new Map();
stage.addEventListener('pointerdown',e=>{
 if(s.state!=='play'||e.button!==0||e.target.closest('#dash,#audio,a'))return;
 const i=pad.indexOf(e.target.closest('button'));
 const dir=i===-1?Number(e.clientX>stage.getBoundingClientRect().left+stage.clientWidth/2):i;
 e.preventDefault();stage.setPointerCapture(e.pointerId);
 if(i===-1&&e.pointerType!=='mouse'&&road)drags.set(e.pointerId,{x:e.clientX,y:e.clientY,tap:dir});
 else down(e.pointerId,dir)
});
stage.addEventListener('pointermove',e=>{
 const p=drags.get(e.pointerId);if(!p||s.state!=='play')return;
 const dx=e.clientX-p.x;
 if(Math.abs(dx)<Math.min(85,Math.max(34,stage.clientWidth*.112))||Math.abs(dx)<Math.abs(e.clientY-p.y))return;
 up(e.pointerId);down(e.pointerId,dx<0?0:1);
 p.tap=null;p.x=e.clientX;p.y=e.clientY
});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(ev,e=>{
 const p=drags.get(e.pointerId);
 if(ev==='pointerup'&&p?.tap!=null&&s.state==='play')down(e.pointerId,p.tap);
 drags.delete(e.pointerId);up(e.pointerId)
});
window.addEventListener('resize',()=>{drags.clear();for(const key of presses.keys())if(typeof key==='number')up(key)});
pad.forEach((btn,i)=>btn.onclick=e=>{
 if(e.detail===0){const token=Symbol();down(token,i);setTimeout(()=>up(token),road?80:160)}
});
for(const ev of ['blur','arcadepause','pagehide'])window.addEventListener(ev,pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('arcademotion',e=>{moving=e.detail.enabled;paint()});
function paint(){draw(s,clock,moving)}
function loop(now){
 let dt=clamp((now-last)/1000,0,.10);last=now;
 if(!document.hidden&&(s.state==='play'||(s.state==='ready'&&moving))){
  if(moving)clock+=dt;
  if(s.state==='play')step(dt);
  paint()
 }
 requestAnimationFrame(loop)
}
reset();mode('ready');
if(matchMedia('(any-pointer:coarse)').matches)text('hint',road?'Tap either side or swipe to steer.':'Hold left to brake, right for gas. Lift to coast.');
window.addEventListener('resize',paint);document.fonts.ready.then(paint);
requestAnimationFrame(loop)
})();
