(()=>{
 'use strict';
 const scene=relayScene(document.getElementById('track'));
 let s,auto=false;
 const {$,tone,sheet,paused}=playDay({name:'Baton Dash',running:()=>s.started&&!s.finished,tick,reset,focus:()=>$('left').focus()});
 const legs=4,length=60,total=length*legs;
 const clamp=(v,a,b)=>Math.min(Math.max(a,v),b);
 function set(id,str){if($(id).textContent!==str)$(id).textContent=str}
 function reset(){window.YardLegends?.begin();
  s={started:false,finished:false,time:0,leg:1,pos:0,rem:length,rivals:[0,0],left:true,pace:0,delay:0,streak:0,best:0,passes:[],boost:0,note:'',until:0,passed:false,tail:0,drag:0};
  $('auto').disabled=false;$('auto').setAttribute('aria-pressed',auto);
  $('auto').textContent=auto?'Auto on':'Auto off';$('pause').disabled=true;
  update();scene(s,false)
 }
 function finish(){
  s.finished=true;$('pause').disabled=true;
  const clean=s.passes.filter(p=>p>0).length;
  window.YardLegends?.finish(auto?'auto':'manual',Math.round(s.time*100),[Math.round(s.time*100),s.passes],'copy');
  window.YardFinale?.("baton-dash",3-rank());
  const headline=['Gold for the yard!','Silver today','Bronze today'][rank()-1];
  tone(rank()===1?850:425,.32);
  sheet('Baton Dash · '+(auto?'Auto stride':'Manual stride'),headline,
  `<div class="row">Team time <b>${s.time.toFixed(2)} s</b></div><div class="row">Clean passes <b>${clean} / 3</b></div><div class="row">Perfect passes <b>${s.passes.filter(p=>p===2).length} / 3</b></div>`+
  (auto?'':`<div class="row">Best streak <b>${s.best}</b></div>`)+
  `<p>${clean<3?'Go for Pass as soon as the marker enters gold.':rank()===1?'Four runners. Three passes. One winning team.':'Try to keep your rhythm through the last leg.'}</p>`,true)
 }
 function feedback(note,sec=.85){s.note=note;s.until=s.time+sec}
 function rank(){return 1+s.rivals.filter(p=>p>s.pos).length}
 function passing(){return s.leg<legs&&s.rem<=12&&!s.passed}
 // Judge cadence from the two input events. Animation frames can be
 // delayed while a phone warms up the renderer or rotates its screen.
 // Avoid charging more than one unpainted simulation frame for a stall.
 function beatAge(stamp){
  if(s.beat==null)return s.delay;
  const wallTime=(stamp-s.beat)/1000;
  return Math.min(wallTime,Math.max(.52,s.delay+.08))
 }
 function step(left,stamp=performance.now()){
  if(paused()||s.finished||passing()||s.passed)return;
  if(!s.started){
   s.started=true;window.LearnAnalytics?.start(auto?'auto':'manual');s.left=!left;s.pace=4.9;s.delay=0;
   $('pause').disabled=false;$('auto').disabled=true;feedback('And they’re off!');tone(530);
  }else{
   const interval=beatAge(stamp);
   if(auto||interval<.095)return;
   const good=interval>=.235&&interval<=.52,correct=left===s.left;
   if(!correct){s.streak=0;s.pace=Math.max(4,s.pace-.35);feedback('Switch feet');tone(120);return}
   if(good){
    s.streak++;s.best=Math.max(s.best,s.streak);
    s.pace=Math.min(10.5,s.pace+1.02);
    feedback(s.streak%8===0?'Flying!':s.streak>=4?'Sweet rhythm!':'Good stride');
    tone(left?362:420,.075)
   }else{
    s.streak=0;s.pace=clamp(s.pace+(interval<.235?-.36:.08),4,8.1);
    feedback(interval<.235?'Too quick':'Pick it up');tone(150)
   }
   s.left=!left;s.delay=0
  }
  s.beat=stamp;update()
 }
 function pass(){
  if(!passing()||s.finished||paused())return;
  const exact=s.rem>=3&&s.rem<=9;s.passed=true;
  s.passes.push(exact?2:1);feedback(exact?'Perfect pass!':'Baton safe',1.5);
  tone(exact?810:565,.27);update()
 }
 function tick(dt,motion){
  if(!s.started){if(motion||s.motion!==motion||$('track').clientWidth!==s.view)scene(s,motion);s.motion=motion;s.view=$('track').clientWidth;return}
  if(s.finished)return;
  s.time+=dt;s.delay+=dt;s.tail=Math.max(0,s.tail-dt);
  s.boost=Math.max(0,s.boost-dt);s.drag=Math.max(0,s.drag-dt);
  if(auto)s.pace=Math.min(8.36,s.pace+dt*5.3);
  else if(!passing()&&!s.passed)s.pace=Math.max(4,s.pace-dt*(s.delay>.6?3.9:.96));
  const speed=s.drag?2.3:s.pace+(s.boost?1.55:0);
  s.pos=Math.min(total,s.pos+speed*dt);
  [8.13,8.49].forEach((v,i)=>{s.rivals[i]+=dt*(v+Math.sin(s.time*1.6+i*3)*.56)*(s.time<1?.54+s.time*.46:1)});
  s.rem=s.leg*length-s.pos;
  if(s.rem<=0&&s.leg<legs){
   if(!s.passed){
    s.passes.push(0);s.drag=1.22;feedback('Late handoff',1.4);tone(113,.28)
   }else if(s.passes.at(-1)===2)s.boost=2.2;
   s.tail=1;s.passed=false;s.leg++;s.rem+=length;s.delay=0;s.beat=null;
  }
  update();scene(s,motion);
  if(s.pos>=total)finish()
 }
 function update(){
  const change=passing(),idle=!s.started,next=s.left?'left':'right';
  const label=idle?(auto?'Tap start to run':'Tap left to start'):s.passed||s.until>s.time&&!change?s.note:change?'Pass the baton!':auto?'Steady pace':s.leg===legs?'Bring it home!':'Keep the beat';
  set('call',label);set('event',idle?'4 × 60 m · Yellow team':change?'Exchange zone':'Leg '+s.leg+' · Yellow team');
  set('distance',Math.ceil(s.rem)+(s.leg===4?' m left':' m'));
  set('value0',s.leg+' / 4');set('value1',s.time.toFixed(1)+'s');set('value2',idle?'–':['1st','2nd','3rd'][rank()-1]);
  const touch=(document.documentElement.dataset.input|| (matchMedia('(pointer: coarse)').matches?'touch':'keys'))==='touch';
  const cue=change?(touch?'Tap the track on gold to pass.':'Tap Pass now. Gold earns a boost.'):s.passed?'Handoff set. Get ready.':auto?'You handle the three passes.':idle?(touch?'Tap each side of the track in turn.':'Alternate left and right. Tap on gold.'):'Tap '+next+' when white meets gold.';
  set('advice',cue);
  set('streak',change||auto?s.passes.filter(p=>p).length+' / 3 passes':s.streak+' in a row');
  $('zone').style.inset=change?'0 25%':'0 35% 0 29.375%';
  $('meter').style.opacity=auto&&!change?.38:1;
  $('pulse').style.left=(100*clamp(change?1-s.rem/12:auto?(s.time*1.5)%1:beatAge(performance.now())/.8,0,1))+'%';
  ['pink','aqua','ours'].forEach((id,i)=>{$(id).style.width=100*clamp((i===2?s.pos:s.rivals[i])/total,0,1)+'%'});
  for(const id of ['left','right','pass']){
   const b=$(id),primary=change?id==='pass':id===next&&(!auto||idle)&&!s.passed;
   b.classList.toggle('next',primary);
   if(id!=='pass'){
    const str=(auto&&idle?(id==='left'?'Start':'Run'):id)+' ';
    if(b.firstChild.textContent!==str)b.firstChild.textContent=str
   }
   b.disabled=id==='pass'?!change:change||s.passed||(auto&&!idle)
  }
 }
 function bind(id,fn){
  const b=$(id);
  b.addEventListener('pointerdown',e=>{if(e.button===0&&!b.disabled){e.preventDefault();fn(e.timeStamp)}});
  b.addEventListener('click',e=>{if(!e.detail&&!b.disabled)fn()})
 }
 bind('left',time=>step(true,time));bind('right',time=>step(false,time));bind('pass',pass);
 document.querySelector('dialog')?.addEventListener('close',()=>{s.beat=null});
 // While strides are locked for an exchange, the entire track is Pass.
 $('track').addEventListener('pointerdown',e=>{
  if(paused()||e.button!==0||e.pointerType==='mouse'||s.finished)return;
  e.preventDefault();
  const b=$('track').getBoundingClientRect(),x=(e.clientX-b.left)/b.width;
  const action=passing()?'pass':x<.5?'left':'right';
  if($(action).disabled)return;
  if(action==='pass')pass();else step(action==='left',e.timeStamp)
 });
 $('auto').onclick=()=>{auto=!auto;reset()};
 document.addEventListener('keydown',e=>{
  if(paused()||e.repeat||e.metaKey||e.ctrlKey||e.altKey)return;
  const k=e.key.toLowerCase();
  if(k==='a'||k==='arrowleft'){e.preventDefault();step(true,e.timeStamp)}
  if(k==='d'||k==='arrowright'){e.preventDefault();step(false,e.timeStamp)}
  if(k===' '&&s.started&&(!e.target.closest('button,a')||e.target.classList.contains('runner')||passing())){e.preventDefault();pass()}
 });
 reset()
})();
