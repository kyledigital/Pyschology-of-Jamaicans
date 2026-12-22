// Drive a compressed arcade route. All timing, costs, patrols and limits are fiction.
(() => {
'use strict';
const $=id=>document.getElementById(id),stage=$('stage'),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const routes={
 north:{name:'North–South',via:'Caymanas to Mammee Bay',flavour:'Hill climb',time:65,
  path:'M6 36 Q36 41 42 29 T65 21 Q84 33 91 18 T111 9 L137 5',
  stops:['Caymanas','Angels','Linstead','Unity Valley','Lydford','Mammee Bay'],
  events:[[350,100],[645,60,1],[1040,110],[1450,90],[1770,60,1]]},
 t1:{name:'T1',via:'Mandela Highway to May Pen',flavour:'Cane country',time:72,
  path:'M138 12 Q120 8 110 13 L90 26 Q82 34 67 27 T39 26 L25 34 L6 34',
  stops:['Mandela Highway','Spanish Town','Vineyards','Old Harbour','Sandy Bay','May Pen'],
  events:[[405,110],[735,70,1],[1180,120],[1640,100],[2090,60,1]]},
 t2:{name:'T2',via:'Kingston to Portmore',flavour:'Harbour sprint',time:40,
  path:'M136 6 L116 11 Q107 12 94 19 L47 35 Q36 40 24 36 L6 28',
  stops:['Marcus Garvey Dr','Causeway','Portmore Plaza','Portmore'],
  events:[[340,100],[715,90],[1010,60,1]]}
};
const draw=window.makeTollScene(stage.querySelector('canvas')),pad=[$('left'),$('right')],presses=new Map();
const intro=$('summary').innerHTML,title=$('title').innerHTML;
let moving=window.islandMotion.current(),last=0,clock=0,best=0,s,ctx,voice,amp,filter,air,selected,route,trace,length,blip;
const text=(id,value)=>{if($(id).textContent!==String(value))$(id).textContent=value};
const get=key=>{try{return localStorage.getItem(key)}catch{return null}};
function save(key,val){try{localStorage.setItem(key,val)}catch{}}
const key=()=> 'island-toll-best-v2-'+selected;
let audioOn=get('island-rally-sound')!=='off';
function syncSound(){$('audio').setAttribute('aria-pressed',String(audioOn));text('audio',audioOn?'Sound on':'Sound off')}
syncSound();
$('audio').onclick=()=>{audioOn=!audioOn;syncSound();save('island-rally-sound',audioOn?'on':'off');engine()};
function audioStart(){
 try{
  if(!ctx)ctx=new AudioContext();if(ctx.state==='suspended')ctx.resume();if(voice)return;
  amp=ctx.createGain();amp.gain.value=0;amp.connect(ctx.destination);
  filter=ctx.createBiquadFilter();filter.type='lowpass';filter.Q.value=.7;filter.connect(amp);
  voice=ctx.createOscillator();voice.type='sawtooth';voice.connect(filter);voice.start();
  const buf=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate),ch=buf.getChannelData(0);
  for(let i=0;i<ch.length;i++)ch[i]=Math.random()*2-1;
  const noise=ctx.createBufferSource();noise.buffer=buf;noise.loop=true;
  air=ctx.createGain();air.gain.value=0;noise.connect(air).connect(filter);noise.start();
 }catch{}
}
function engine(){
 if(!voice)return;
 const t=ctx.currentTime,live=audioOn&&s.state==='play',v=s.speed;
 const rpm=40+v*.42+(v%53)*.72;
 amp.gain.setTargetAtTime(live?(s.gas?.055:.031):0,t,.035);
 filter.frequency.setTargetAtTime(140+v*2.5+(s.gas?110:0),t,.07);
 voice.frequency.setTargetAtTime(rpm,t,.05);air.gain.setTargetAtTime(v*v/20000,t,.09)
}
function sound(notes,kind='triangle'){
 if(!audioOn||ctx?.state!=='running')return;
 notes.forEach((f,i)=>{
  const osc=ctx.createOscillator(),vol=ctx.createGain(),t=ctx.currentTime+i*.085;
  osc.type=kind;osc.frequency.value=f;osc.connect(vol).connect(ctx.destination);
  vol.gain.setValueAtTime(.0001,t);vol.gain.exponentialRampToValueAtTime(.065,t+.012);vol.gain.exponentialRampToValueAtTime(.0001,t+.155);
  osc.start(t);osc.stop(t+.165)
 })
}
function select(id){
 selected=id;route=routes[id];best=Number(get(key()))||0;
 for(const btn of document.querySelectorAll('[data-course]'))btn.setAttribute('aria-pressed',String(btn.dataset.course===id));
 const finish=route.events.at(-1)[0];
 text('via',route.via);text('distance',route.flavour+' · '+route.time+'s · '+(finish/1000).toFixed(2)+' km');
 for(const el of [$('track'),$('trace')]){
  el.innerHTML='<path fill="none" stroke="#2e897f" stroke-width="8" d="'+route.path+'"/><path fill="none" stroke="#ffefbe" stroke-width="3" d="'+route.path+'"/>';
  trace=el.firstChild;length=trace.getTotalLength();
  const mark=(at,r,col)=>{
   const pos=trace.getPointAtLength(at*length),dot=document.createElementNS(trace.namespaceURI,'circle');
   dot.setAttribute('cx',pos.x);dot.setAttribute('cy',pos.y);dot.setAttribute('r',r);dot.setAttribute('fill',col);dot.setAttribute('stroke','#241931');dot.setAttribute('stroke-width','1.4');el.append(dot);return dot
  };
  mark(0,4.8,'#61ffbc');for(const [z,,gate] of route.events)mark(z/finish,gate?5:3.6,gate?'#ffcd37':'#f9eac9');
  if(el===$('trace'))blip=mark(0,5.5,'#ff5e48')
 }
 reset();mode('ready')
}
function reset(){
 const items=route.events.map(([z,limit,gate],i)=>({z,limit,gate:!!gate,town:route.stops[i+1]}));
 window.YardLegends?.begin();s={gateFines:0,course:selected,route,items,finish:items.at(-1).z,index:0,dist:0,secs:route.time,speed:91,cash:1600,tickets:0,passed:0,perfect:0,flash:0,hit:0,glow:0,brake:false,gas:false,stop:0,pull:0,accel:0,state:'ready'};
 $('order').hidden=true;text('feedback','');$('title').innerHTML=title;text('series','Island Arcade / Jamaica');$('summary').innerHTML=intro;
}
function feedback(msg,time=1.45){text('feedback',msg);s.flash=time}
function progress(){
 const item=s.items[s.index];if(!item)return;
 const v=Math.round(s.speed),fast=v>item.limit,left=Math.max(1,Math.ceil(item.z-s.dist));
 $('progress').firstElementChild.style.transform='scaleX('+clamp(s.dist/s.finish)+')';
 const pt=trace.getPointAtLength(length*clamp(s.dist/s.finish));blip.setAttribute('cx',pt.x);blip.setAttribute('cy',pt.y);
 $('rev').style.setProperty('--power',v/210);
 text('gauge',v+' km/h');text('target',item.limit);text('money','J$'+s.cash);text('remaining',Math.ceil(s.secs)+'s');
 if($('place').dataset.i!==selected+s.index){
  $('place').dataset.i=selected+s.index;
  $('place').innerHTML='<small>'+route.name+'</small>'+item.town
 }
 const order=item.flag&&!s.stop;
 $('order').hidden=!order;
 $('gauge').classList.toggle('hot',fast);$('sign').classList.toggle('hot',fast||!!order);
 const instruction=fast?'Brake':v<item.limit-12?'Speed up':'Hold steady';
 const kind=item.gate?'Toll · J$100':'Speed check';
 const msg=s.stop?'Pulled over · −J$150':order?'Clocked at '+item.reading+' km/h · '+left+' m':item.reading?'Clear · '+item.town:kind+' · '+(item.gate?left:Math.max(1,left-122))+' m · '+instruction;
 text('sign',msg);
 text('announce',order?'Stop now. Hold the brake or pass for a 650 dollar penalty.':s.stop?'Stopped. Ticket issued.':item.reading?'Clear':kind+' at '+item.limit+' kilometres per hour. '+instruction);
}
function report(win){
 const total=win?s.cash+Math.floor(s.secs)*12:0,record=total>best;
 best=Math.max(total,best);save(key(),best);
 text('series',(record?'New best':'Run over')+' / '+route.stops.at(-1)+' / J$'+total);
 $('title').innerHTML=win?'Toll <em>paid!</em>':s.cash<0?'Flat <em>broke!</em>':'Time <em>up!</em>';
 $('summary').innerHTML=s.tickets+' ticket'+(s.tickets===1?'':'s')+' · '+s.passed+' ignored stops · '+s.perfect+' perfect<br>'+(win?'J$'+s.cash+' left + J$'+Math.floor(s.secs)*12+' time bonus':s.cash<0?'Your fines cost more than the trip.':'Try a little more gas between tolls.');
 sound(win?[392,494,587,784]:[300,210,130]);mode('end')
  if(win)window.YardLegends?.finish(selected,total,[s.perfect,s.tickets,s.passed,s.gateFines,Math.floor(s.secs)],'summary');
  window.LearnAnalytics?.finish();window.YardFinale?.("toll",win?2:0);
}
function step(dt){
 const held=[...presses.values()],item=s.items[s.index];
 s.brake=held.includes(0);s.gas=!s.brake&&held.includes(1);
 s.secs=Math.max(0,s.secs-dt);
 s.hit=Math.max(0,s.hit-dt);s.glow=Math.max(0,s.glow-dt);
 if(!s.secs)return report(false);
 s.pull+=((s.stop>0||item.flag&&s.brake?1:0)-s.pull)*Math.min(1,dt*3.8);
 if(s.stop>0){
  s.stop=Math.max(0,s.stop-dt);s.speed=0;
  if(!s.stop){s.speed=47;s.accel=.9;s.dist=item.z+.1;s.index++;feedback('Back on the road');sound([350,495])}
  return progress()
 }
 s.accel=Math.max(0,s.accel-dt);
 const a=s.brake?(item.flag?-124:-85):s.gas?(77-s.speed*.205):s.accel?42:0;
 s.speed=clamp(s.speed+dt*a,item.flag?0:28,210);
 if(s.speed>0&&s.speed<28&&!s.brake)s.speed=28;
 s.dist+=dt*s.speed/3.6;
 const left=item.z-s.dist,v=Math.round(s.speed);
 if((s.flash-=dt)<=0)text('feedback',item.flag?'Stop or pass':item.reading?'Clear!':'Aim for '+(item.limit-12)+'–'+item.limit);
 if(!item.gate&&!item.reading&&left<=122){
  item.reading=v;item.flag=v>item.limit;
  if(item.flag){item.walk=0;s.hit=.38;feedback('Pull over!',1.3);sound([620,380,620],'square')}
  else if(v>=item.limit-12){s.perfect++;s.cash+=150;s.glow=.42;feedback('Perfect +J$150');sound([494,740,988])}
  else {feedback('Clear');sound([385])}
 }
 if(item.flag){
  item.walk+=dt;
  if(!v&&left>0){
   item.stopped=true;s.speed=0;s.stop=1.1;s.tickets++;s.cash-=150;feedback('Ticket −J$150');sound([270,210]);
   if(s.cash<0)return report(false)
  }
 }
 if(left<=0){
  if(item.gate){
   s.cash-=100;
   if(v>item.limit){s.gateFines++;s.cash-=200;s.tickets++;s.hit=.4;feedback('Toll + fine −J$300',1.9);sound([260,180])}
   else if(v>=item.limit-12){s.cash+=150;s.perfect++;s.glow=.42;feedback('Perfect · net +J$50',1.8);sound([490,740,990])}
   else{feedback('Toll −J$100');sound([350])}
  }else if(item.flag){
   s.passed++;s.tickets++;s.cash-=650;s.hit=.52;feedback('Drove past −J$650',2);sound([255,188,120],'sawtooth')
  }
  s.index++;
  if(s.cash<0)return report(false);
  if(s.index===s.items.length)return report(true)
 }
 progress()
}
function mode(state){
 s.state=stage.dataset.state=state;
 const playing=state==='play';
 presses.clear();pad.forEach(p=>p.classList.remove('held'));s.brake=s.gas=false;
 $('poster').hidden=$('bottom').hidden=playing;
 $('dash').hidden=$('pad').hidden=!playing;
 $('again').hidden=state!=='pause'&&state!=='end';
 $('choose').hidden=state!=='ready';
 text('again',state==='end'?'Routes':'Restart');text('best','Best · J$'+best);
 if(state==='pause'){
  text('series',route.via);
  $('title').innerHTML='Pit <em>stop</em>';
  $('summary').innerHTML='Flagged down? Hold brake until you stop. Pay J$150.<br>Drive past for J$650. Perfect speed earns J$150.';
 }
 text('go',state==='pause'?'Resume':state==='end'?'Play again':'Start engine');
 if(playing){progress();$('pause').focus({preventScroll:true})}
 else if(state!=='ready')$('go').focus({preventScroll:true});
 engine();paint()
}
function start(){
 audioStart();
 if(s.state!=='pause'){reset();window.LearnAnalytics?.start();feedback('Ready. Set. Go!',.88)}
 last=performance.now();mode('play');sound([330,495])
}
function pause(){if(s.state==='play')mode('pause')}
function down(key,dir){
 if(s.state!=='play'||presses.has(key))return;
 presses.set(key,dir);pad[dir].classList.add('held')
}
function up(key){
 presses.delete(key);pad.forEach((el,i)=>el.classList.toggle('held',[...presses.values()].includes(i)))
}
$('go').onclick=start;$('again').onclick=()=>{if(s.state==='end'){select(selected);document.querySelector('[data-course="'+selected+'"]').focus()}else{s.state='ready';start()}};$('pause').onclick=pause;
for(const b of document.querySelectorAll('[data-course]'))b.onclick=()=>{select(b.dataset.course);try{history.replaceState(null,'','?route='+selected)}catch{}};
const codes={ArrowLeft:0,KeyA:0,ArrowRight:1,KeyD:1,ArrowDown:0,ArrowUp:1};
window.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||e.target.closest('#arcade-nav'))return;
 if(e.code==='Escape'||e.code==='KeyP'){
  if(e.repeat)return;
  if(s.state==='pause')start();else pause()
 }else if(s.state==='play' && codes[e.code]!=null){
  e.preventDefault();down(e.code,codes[e.code])
 }else if(e.code==='Space'&&!e.repeat&&s.state!=='play'&&e.target===document.body){e.preventDefault();start()}
});
window.addEventListener('keyup',e=>up(e.code));
stage.addEventListener('pointerdown',e=>{
 if(s.state!=='play'||e.button!==0||e.target.closest('#pause,#audio,a'))return;
 const i=pad.indexOf(e.target.closest('button'));
 const dir=i===-1?Number(e.clientX>stage.getBoundingClientRect().left+stage.clientWidth/2):i;
 e.preventDefault();stage.setPointerCapture(e.pointerId);down(e.pointerId,dir)
});
// Slide across the road to switch pedals. The narrow middle strip coasts.
stage.addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse'||!stage.hasPointerCapture(e.pointerId)||s.state!=='play')return;
 const b=stage.getBoundingClientRect(),x=(e.clientX-b.left)/b.width;
 const next=x<.445?0:x>.555?1:null;
 if(next===presses.get(e.pointerId))return;
 up(e.pointerId);if(next!==null)down(e.pointerId,next)
});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(ev,e=>up(e.pointerId));
window.addEventListener('resize',()=>{for(const key of presses.keys())if(typeof key==='number')up(key)});
pad.forEach((btn,i)=>btn.onclick=e=>{
 if(e.detail===0){const token=Symbol();down(token,i);setTimeout(()=>up(token),180)}
});
for(const ev of ['blur','arcadepause','pagehide'])window.addEventListener(ev,pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('arcademotion',e=>{moving=e.detail.enabled;paint()});
function paint(){draw(s,clock,moving)}
function loop(now){
 const dt=clamp((now-last)/1000,0,.10);last=now;
 if(!document.hidden&&(s.state==='play'||(s.state==='ready'&&moving))){
  if(moving)clock+=dt;
  if(s.state==='play'){step(dt);engine()}
  paint()
 }
 requestAnimationFrame(loop)
}
const preset=new URL(location.href).searchParams.get('route');
select(Object.hasOwn(routes,preset)?preset:'north');
if(matchMedia('(pointer:coarse)').matches)text('hint','Hold left to brake, right for gas. Lift to coast.');
window.addEventListener('resize',paint);document.fonts.ready.then(paint);
requestAnimationFrame(loop)
})();
