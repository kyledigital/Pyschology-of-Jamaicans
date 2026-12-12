(()=>{
 'use strict';
 const $=id=>document.getElementById(id),field=$('race'),scene=TaxiScene(field);
 const {min,max,ceil,round}=Math;
 const keys=[...document.querySelectorAll('[data-key]')],shifts=[...document.querySelectorAll('[data-shift]')];
 const quiet=()=>document.documentElement.classList.contains('quiet');
 let run,mode='ready',shift='day',timer=0,last=0,acc=0,t=0,drag=null,fxTime=0,audio,sound=true;
 let route=TaxiRoutes.all[0],runID;
 try{route=TaxiRoutes.all.find(r=>r.id===localStorage.getItem('taxi-route'))||route}catch{}
 const pressed=new Set();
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
  if(kind==='warning'){note(440,0,.11);note(440,.16,.11)}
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
 function signal({who,msg,tip,fx:s}){
  if(msg)call(who,msg);
  if(tip){fxTime=run.elapsed+(s==='ticket'?2.4:1.22);$('payout').classList.toggle('fine',s==='ticket');write($('payout'),tip)}
  if(s)fx(s)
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
  const near=!!ch&&ch.z-r.z<125;
  $('checkpoint').hidden=!near;
  if(near){
   write($('limit'),ch.limit);
   write($('patrol'),(r.limiter?'Limiter on':r.kph>ch.limit?'Brake':'Police')+' · '+ceil(ch.z-r.z)+' m');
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
  if(r.elapsed>=fxTime)write($('payout'),'');
  keys.forEach(b=>b.classList.toggle('active',pressed.has(b.dataset.key)));
 }
 function render(){scene.render(run,mode,t,quiet(),run.elapsed<fxTime)}
 function frame(time){
  timer=0;
  const dt=last?min(.1,(time-last)/1000):0;
  if(mode==='ready'&&dt<1/36&&last){schedule();return}
  last=time;t+=dt;
  if(mode==='race'){
   acc+=dt;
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
  pressed.clear();run?.release();drag=null;keys.forEach(b=>b.classList.remove('active'))
 }
 function show(state){
  mode=state;release();last=0;acc=0;
  $('intro').hidden=mode!=='ready';$('raceInfo').hidden=mode!=='race';$('panel').hidden=mode==='race'||mode==='ready';
  $('pause').disabled=mode!=='race';
  for(const b of keys)b.disabled=mode==='pause'||mode==='over';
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
  write($('which'),route.name);
  write($('ruleFare'),'On this run, each rider pays '+money(route.fare)+' by day or '+money(route.fare+50)+' in rush hour.');
  write($('routeName'),route.from+'  /  '+route.to);
  wallet();
  call('Loader',run.rush?'“'+route.to+'!” Heavier traffic. '+money(run.fare)+' a head.':'“One and ready!” Left for the last rider. '+money(run.fare)+' a head.');
  fxTime=0;write($('hornKey'),'Space');show('ready')
 }
 function start(){
  runID=crypto.randomUUID?.()||String(Date.now())+'-'+Math.random();
  enableAudio();fx('start');run=new TaxiRun(shift,signal,Date.now(),route,TaxiGarage.active());fxTime=0;write($('payout'),'');
  call('Stand','“One and ready!” Left lane for your fourth rider.');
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
  show('over');write($('hornKey'),'Space');fx(r.won?'win':'slow');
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
    row('Full loads × '+r.loads,money(r.loads*100))+row('Fuel stops × '+r.pumps,money(-r.paid))+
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
  pressed.add(key);
  if(key==='brake'||key==='boost'){
   run[key]=true;
   if(key==='boost')fx('start');
   else if(run.check&&run.check.z-run.z<125)run.limiter=true
  }
  else if(key==='horn')run.horn();
  else run.turn(key==='left'?-1:1)
 }
 for(const b of keys){
  const k=b.dataset.key;
  b.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();b.setPointerCapture(e.pointerId);command(k,true)};
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>command(k,false);
  b.onclick=e=>{if(!e.detail){command(k,true);command(k,false)}}
 }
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
  if(key===' '&&e.target.closest?.('button,a'))return;
  if(!map[key])return;
  e.preventDefault();if(!e.repeat)command(map[key],true)
 });
 document.addEventListener('keyup',e=>{const k=map[e.key.toLowerCase()];if(k)command(k,false)});
 field.onpointerdown=e=>{if(mode!=='race')return;drag=e.clientX;field.setPointerCapture(e.pointerId)};
 field.onpointermove=e=>{
  if(drag===null)return;
  if(Math.abs(e.clientX-drag)>field.clientWidth*.15){run.turn(Math.sign(e.clientX-drag));drag=e.clientX}
 };
 field.onlostpointercapture=()=>{drag=null};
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
  sound=!sound;$('sound').setAttribute('aria-pressed',String(sound));write($('sound'),sound?'Sound on':'Sound off');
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
 scene.resize();ready(shift)
})();
