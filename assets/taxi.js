(()=>{
 'use strict';
 const $=id=>document.getElementById(id),field=$('race'),scene=TaxiScene(field);
 const {min,max,ceil,round}=Math;
 const keys=[...document.querySelectorAll('[data-key]')],shifts=[...document.querySelectorAll('[data-shift]')];
 const quiet=()=>document.documentElement.classList.contains('quiet');
 let run,mode='ready',shift='day',timer=0,last=0,acc=0,t=0,audio,sound=true;
 let route=TaxiRoutes.all[0],runID;
 try{route=TaxiRoutes.all.find(r=>r.id===localStorage.getItem('taxi-route'))||route}catch{}
 const pressed=new Set(),lit=new Map();
 const money=value=>(value<0?'−':'')+'J$'+Math.abs(value).toLocaleString('en-US');
 function write(el,v){if(el.textContent!==String(v))el.textContent=v}
 function enableAudio(){
  if(!sound)return;
  try{if(!audio)audio=new AudioContext();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}
 }
 function note(freq,delay,duration,level=.055,type='sine',end=freq){
  if(!audio||audio.state!=='running'||!sound)return;
  const src=audio.createOscillator(),g=audio.createGain(),start=audio.currentTime+delay;
  src.type=type;src.frequency.value=freq;src.frequency.exponentialRampToValueAtTime(end,start+duration);
  g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(level,start+.009);g.gain.exponentialRampToValueAtTime(.0001,start+duration);
  src.connect(g);g.connect(audio.destination);src.start(start);src.stop(start+duration+.01)
 }
 function fx(kind){
  if(kind==='ticket'){note(680,0,.23,.065,'triangle',435);note(560,.22,.28,.065,'triangle',285)}
  if(kind==='siren'){note(490,0,.24,.046,'triangle',820);note(820,.23,.23,.04,'triangle',490)}
  if(kind==='bump'){note(108,0,.13,.12,'triangle',38);note(96,.095,.12,.085,'triangle',40)}
  if(kind==='combo')for(const [i,n] of [660,830,990].entries())note(n,i*.075,.18,.048)
  if(kind==='clear'){note(550,0,.16);note(740,.12,.21)}
  if(kind==='horn')for(let d of [0,.175])for(let f of [390,490])note(f,d,.19,.044,'square',f*.98);
  if(kind==='pump')for(let i=0;i<4;i++)note(250+i*76,i*.115,.135,.05,'triangle');
  if(kind==='on'){note(120,0,.14,.15,'triangle',48);note(610,.14,.18)}
  if(kind==='coin'){note(830,0,.15);note(1240,.065,.35)}
  if(kind==='link'||kind==='start')note(75,0,.72,.084,'triangle',245);
  if(kind==='slow')note(185,0,.3,.04,'triangle',55);
  if(kind==='win')for(let [i,f] of [392,494,587,784].entries())note(f,i*.1,.35,.12,'triangle')
 }
 function call(who,msg){
  write($('name'),who);write($('call'),msg)
 }
 let messageUntil=0;
 function signal({who,msg,tip,fx:s}){
  if(s)fx(s);
  // One fixed line for the radio. Keep routine traffic chatter out of the way.
  if(!msg||s==='warning'||s==='slow'&&who==='Traffic'||!s&&who!=='Traffic')return;
  const brief={
   ticket:tip+' · '+run.tickets.at(-1)?.speed+' km/h',
   clear:'Clear · No ticket',
   on:run.bill?'J$1,000 · Get change at pump':tip,
   horn:'Make way!',coin:tip+(msg.includes('credit')?' · 1 on credit':' · Fares'),
   link:'Link road · Free boost',pump:'Fuel + change · −J$210',slow:'Low fuel · Right for gas'
  };
  if(run.elapsed<messageUntil&&(!s||s==='horn'))return;
  call(who,brief[s]||(who==='Traffic'?'Lane blocked':msg));
  messageUntil=run.elapsed+(s==='ticket'?3:1.8)
 }
 function tip(stick){
  call('Steer',stick?'Drag the stick · Centre brakes':'Tap sides to steer · Centre brakes')
 }
 const names={pick:'Left · Pick up',gas:'Right · Gas',stop:'One stop',link:'Right · Link',finish:'Finish'};
 const colors={pick:'#ffd039',gas:'#69e4df',link:'#8de893',stop:'#ffeece',finish:'#ffd039'};
 const info=$('guide');
 function status(){
  const r=run;
  write($('cash'),money(r.net));write($('load'),r.seats+'/4');
  [...$('seats').children].forEach((e,i)=>{
   const name=i<r.seats?'lit'+(i===r.seats-1&&r.bill?' bill':''):'';
   if(e.className!==name)e.className=name
  });
  write($('tank'),ceil(r.gas)+'%');
  $('fuel').style.width=r.gas.toFixed(1)+'%';
  $('fuel').style.background=r.gas<18?'#ff7853':r.gas<35?'#ffcd37':'#69e4df';
  write($('speed'),r.kph);
  const ch=r.check;
  const near=mode==='race'&&!!ch&&ch.z-r.z<125;
  $('checkpoint').hidden=!near;
  $('message').hidden=near;
  if(near){
   write($('limit'),ch.limit);
   write($('patrol'),(r.limiter?'Limiter on':r.kph>ch.limit?'Police · Brake':'Police')+' · '+ceil(ch.z-r.z)+' m');
   $('checkpoint').classList.toggle('slow',r.kph>ch.limit)
  }
  $('speed').classList.toggle('hot',near&&r.kph>ch.limit);
  const finish=r.end,pc=(d)=>min(99.1,max(.9,100*d/finish)).toFixed(2)+'%';
  $('track').style.setProperty('--run',pc(r.z));
  $('you').style.left=pc(r.z);$('flash').style.left=pc(r.flash);
  const ahead=r.z>=r.flash;
  write($('rank'),(r.done?r.won:ahead)?'1st':'2nd');write($('ahead'),r.flash===finish?'Flash won':Math.abs(r.z-r.flash)<.5?'Even':(ahead?'+':'−')+round(Math.abs(r.z-r.flash))+' m');
  write($('left'),ceil(finish-r.z)+' m left');
  write($('hornKey'),r.cool>0?ceil(r.cool)+'s':'Space');
  const e=r.event;
  if(e){
   info.style.background=colors[e.type];
   write(info.firstElementChild,e.type==='gas'&&r.bill?'Right · Gas + change':names[e.type]);
   write(info.lastElementChild,ceil(e.z-r.z)+' m')
  }
  if(!near&&r.elapsed>=messageUntil){
   const hazard=r.holes[r.holeIndex];
   if(hazard&&hazard.z-r.z<54&&hazard.lane===r.lane)call('Road','Pothole ahead · Switch lanes');
   else if(r.gas<=15)call('Fuel','Low fuel · Right for gas');
   else if(r.bill)call('Rider','J$1,000 · Get change at pump');
   else if(r.stuck>1)call('Traffic','Horn for a gap');
   else if(r.holeIndex===0)call('Driver','Dodge 3 potholes for J$150');
   else call('Dodge',r.streak+'/3 dodged · Win J$150')
  }
  keys.forEach(b=>b.classList.toggle('active',pressed.has(b.dataset.key)||lit.get(b.dataset.key)>r.elapsed));
 }
 function render(){
  scene.render(run,mode,t,quiet());
  $('speedlines').hidden=mode!=='race'||quiet()||!run?.boosting||run.speed<21||run.hold>0;
  document.body.classList.toggle('show-zones',mode==='race'&&!inputs.stick()&&run?.elapsed<2.7)
 }
 function frame(time){
  timer=0;
  const dt=last?min(.1,(time-last)/1000):0;
  if(mode==='ready'&&dt<1/36&&last){schedule();return}
  last=time;t+=dt;
  if(mode==='race'){
   // Slow only the short boarding shot. The race, fuel and Flash share a clock.
   acc+=dt*(quiet()?1:scene.boardingPace(run));
   while(acc>=1/60&&!run.done){
    run.step(1/60);acc-=1/60;
   }
   status();render();
   if(run.done){finish();return}
  }else if(mode==='ready')render();
  schedule()
 }
 function schedule(){
  if(!timer&&!document.hidden&&!document.querySelector('dialog[open]')&&(mode==='race'||(mode==='ready'&&!quiet())))timer=requestAnimationFrame(frame)
 }
 function release(){
  inputs.reset();pressed.clear();lit.clear();run?.release();keys.forEach(b=>b.classList.remove('active'))
 }
 function show(state){
  mode=state;document.body.dataset.mode=state;release();last=0;acc=0;
  field.tabIndex=mode==='race'?0:-1;
  $('controls').inert=mode!=='race';
  $('intro').hidden=mode!=='ready';$('raceInfo').hidden=mode!=='race';$('panel').hidden=mode==='race'||mode==='ready';
  $('pause').disabled=mode!=='race';
  for(const b of [...keys,...document.querySelectorAll('[data-pad]')])b.disabled=mode==='pause'||mode==='over';
  $('stick').inert=mode==='pause'||mode==='over';
  if(mode!=='race'){$('checkpoint').hidden=true;$('message').hidden=false;$('speedlines').hidden=true}
  if(mode==='race'){
   status();field.focus({preventScroll:true})
  }
  if(mode==='pause'||mode==='over')$('panel').scrollTop=0;
  if(mode==='race'||mode==='ready'){render();schedule()}
 }
 function wallet(){
  write($('bank'),money(TaxiGarage.balance()));
  write($('runStats'),TaxiGarage.active().plate+'  /  '+TaxiGarage.count()+' '+(TaxiGarage.count()===1?'TAXI':'TAXIS')+'  /  '+(route.length/1000).toFixed(1)+' KM');
  if(mode==='ready'&&run){run.taxi=TaxiGarage.active();render()}
 }
 function ready(s){
  shift=s;
  run=new TaxiRun(shift,signal,Date.now(),route,TaxiGarage.active());
  for(const a of shifts)a.setAttribute('aria-pressed',String(a.dataset.shift===shift));
  $('which').dataset.route=route.id;
  write($('which'),route.name);
  write($('ruleFare'),'On this run, each rider pays '+money(route.fare)+' by day or '+money(route.fare+50)+' in rush hour.');
  write($('routeName'),route.from+' to '+route.to);
  write($('trip'),(route.length/1000).toFixed(1)+' KM · '+money(run.fare)+' / rider');
  wallet();
  tip(inputs.stick());
  write($('hornKey'),'Space');show('ready')
 }
 function start(){
  if(!scene.loaded())return;
  runID=crypto.randomUUID?.()||String(Date.now())+'-'+Math.random();
  window.YardLegends?.begin();window.LearnAnalytics?.start();enableAudio();fx('start');run=new TaxiRun(shift,signal,Date.now(),route,TaxiGarage.active());messageUntil=4;
  call('Stand','“One and ready!” Left for fares.');
  show('race')
 }
 function panel(title,top,html,action){
  write($('head'),title);write($('outcome'),top);$('summary').innerHTML=html;write($('again'),action);
  $('fleet').hidden=mode!=='over';
  const frame=$('panel');
  frame.scrollTop=0;
  const hidden=$('again').getBoundingClientRect().bottom>frame.getBoundingClientRect().bottom;
  $(hidden?'head':'again').focus({preventScroll:true})
 }
 function pause(){
  if(mode!=='race')return;
  show('pause');
  panel('Hold on, driver!',money(run.net)+' · '+ceil(run.end-run.z)+' m left',
   `<p><b>${run.route.from} / ${run.route.to}</b></p><p>Left for fares. Right for gas and shortcuts. Brake at speed checks.</p><p>Tickets ${run.tickets.length} · Fines ${money(run.fines)}</p>`,'Resume')
 }
 function finish(){
  const r=run;
  show('over');write($('hornKey'),'Space');
  if(!r.stalled)window.YardLegends?.finish(route.id+'-'+shift,r.net,[r.fares,r.loads,r.bonus,r.dodgePay,r.clean,r.paid,r.fines],'summary');
  window.LearnAnalytics?.finish();window.YardFinale?.("taxi",r.stalled?0:r.won?2:1);fx(r.won?'win':'slow');
  const key='taxi-best-'+shift+(route.id==='kingston'?'':'-'+route.id);
  const settlement=r.stalled?null:TaxiGarage.settle(runID,r.net);
  let best=null;
  try{
   const saved=localStorage.getItem(key);
   if(saved!==null)best=Number(saved);
   if(!r.stalled&&(best===null||r.net>best)){best=r.net;localStorage.setItem(key,String(best))}
  }catch{}
  const row=(key,val)=>`<div><span>${key}</span><b>${val}</b></div>`;
  const content=row('Paid riders × '+(r.dropped-r.owed)+(r.owed?' · '+r.owed+' on credit':''),money(r.fares))+
    row('Full loads × '+r.loads,money(r.loads*100))+(r.dodgePay?row('Dodge bonus × '+r.dodgePay/150,money(r.dodgePay)):'')+row('Fuel stops × '+r.pumps,money(-r.paid))+
    (r.tickets.length?r.tickets.map(t=>row('Ticket · '+t.speed+' in a '+t.limit,money(-t.amount))).join(''):row('Clean shift',money(r.clean)))+
    row('Race bonus',money(r.bonus))+
    (settlement&&settlement.fleet?row('Other drivers',money(settlement.fleet)):'')+
    `<div><b>${r.stalled?'Shift lost':'Banked'}</b><strong>${money(settlement?.credited??0)}</strong></div>`+
    row(TaxiGarage.saved()?'Wallet at finish':'Wallet at finish · session only',money(TaxiGarage.balance()))+

    (best!==null?'<small>Best completed shift · '+money(best)+'</small>':'');
  panel(r.stalled?'Tank dry!':r.won?'Reach first!':'Flash beat you', route.name+' · '+(r.rush?'Rush hour':'Day shift')+' · '+r.elapsed.toFixed(1)+' seconds',content,'Race again');
  call('Driver',r.stalled?'Try the blue pump on the right and save boost for clear road.':r.won?'“A we run di route!” Can you bring home more?':'Try the green link road and save a boost for the finish.')
 }
 function command(key,down){
  if(!down){pressed.delete(key);if(key==='boost'||key==='brake')run[key]=false;return}
  if(mode==='ready')start();
  if(mode!=='race'||pressed.has(key))return;
  pressed.add(key);lit.set(key,run.elapsed+.135);
  if(key==='brake'||key==='boost'){
   run[key]=true;
   if(key==='boost')fx('start');
   else run.pedal()
  }
  else if(key==='horn')run.horn();
  else run.turn(key==='left'?-1:1)
 }
 const inputs=TaxiInput({field,keys,command,driving:()=>mode==='race',begin:()=>{if(mode==='ready')start()},hint:use=>{
   if(mode==='race')messageUntil=run.elapsed+2.5;
   if(mode==='race'||mode==='ready')tip(use)
 }});
 const map={arrowleft:'left',a:'left',arrowright:'right',d:'right',arrowdown:'brake',s:'brake',arrowup:'boost',w:'boost',' ':'horn',h:'horn'};
 document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||e.defaultPrevented)return;
  if(e.ctrlKey||e.altKey||e.metaKey||e.target.closest?.('#arcade-nav,details'))return;
  const key=e.key.toLowerCase();
  if(key==='p'||key==='escape'){
   if(!e.repeat){if(mode==='pause')show('race');else pause()}
   return
  }
  if(mode==='pause'||mode==='over')return;
  if(key==='c'&&mode==='race'&&!$('camera').hidden){if(!e.repeat)$('camera').click();return}
  if(key===' '&&e.target.closest?.('button,a'))return;
  if(!map[key])return;
  e.preventDefault();if(!e.repeat)inputs.press(key,map[key])
 });
 document.addEventListener('keyup',e=>inputs.release(e.key.toLowerCase()));
 function openGarage(){
  enableAudio();fx('on');TaxiGarage.open()
 }
 $('garageBtn').onclick=openGarage;
 $('fleet').onclick=openGarage;
 $('routeBtn').onclick=()=>{
  enableAudio();fx('on');
  TaxiRoutes.open(route.id,chosen=>{
   route=chosen;
   try{localStorage.setItem('taxi-route',route.id)}catch{}
   ready(shift);fx('clear')
  })
 };
 document.addEventListener('close',()=>{
  last=0;if(mode==='ready'){wallet();schedule()}
 },true);
 $('start').onclick=start;
 $('again').onclick=()=>{enableAudio();if(mode==='pause')show('race');else start()};
 $('pause').onclick=pause;
 $('back').onclick=()=>{ready(shift);$('start').focus({preventScroll:true})};
 $('sound').onclick=()=>{
  sound=!sound;$('sound').setAttribute('aria-pressed',String(sound));write($('sound').querySelector('span'),sound?'Sound on':'Sound off');
  if(sound){enableAudio();fx('coin')}else audio?.suspend().catch(()=>{});
  if(mode==='race')field.focus({preventScroll:true})
 };
 shifts.forEach(b=>b.onclick=()=>ready(b.dataset.shift));
 $('rules').ontoggle=()=>{if($('rules').open)pause()};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else{last=0;schedule()}});
 window.addEventListener('blur',pause);
 window.addEventListener('arcadepause',pause);
 window.addEventListener('arcademotion',()=>{last=0;render();schedule()});
 new ResizeObserver(()=>{scene.resize();render()}).observe(field);
 document.fonts.ready.then(()=>{scene.reset();render()});
 TaxiGarage.init(TaxiRoutes.all,why=>{
  if(why!=='settle'&&why!=='sync')fx('coin');
  wallet()
 });
 inputs.init();scene.resize();ready(shift)
})();
