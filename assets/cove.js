// The geography, costs, fish population and risks in this simulation are invented.
(()=>{
'use strict';
const $=id=>document.getElementById(id),act=$('action'),land=$('land'),modal=$('modal');
const crew=[...document.querySelectorAll('[data-mode]')], grounds=[...document.querySelectorAll('[data-site]')];
const money=n=>(n<0?'−':'')+'J$'+Math.abs(n).toLocaleString('en-US'), bound=(n,a,b)=>Math.max(a,Math.min(b,n));
const line=(a,b)=>`<div class="line"><span>${a}</span><b>${b}</b></div>`;
const names=['Pearl · Almond Bay','Dre · Sunday crew','Captain Fitz · Big Tings'];
const places=['Almond Bay','Fish sanctuary','Blue water','Far edge'];
const species=['Red snapper','Silver jack','Yellowtail','Blue marlin'];
const stories=[
 '<b>Three days to take home J$6,500.</b> Pearl needs groceries and school fare. Fuel comes out first. Tomorrow, the village votes on its only boat ramp.',
 '<b>No bills. No clock.</b> Dre brought a rod, a folding chair and a very flexible definition of “back by lunch”. Return every fish and beat your best length.',
 '<b>Tag two blue marlin in five casts.</b> Fitz has a yacht, a fighting chair and three clients who already told their friends they caught one.'
];
let g,held=false,input=null,clock=0,last=0,motion=true,sound,allowClose=false;
// Uniform game-space: changing the viewport or rotating a phone must not
// change casting range or difficulty. Metres belong to this simulation.
const span=480,unit=12,dtMax=1/120;
const range=(min,max)=>min+(max-min)*Math.random();
const ease=(value,target,rate,dt)=>value+(target-value)*(1-Math.exp(-rate*dt));
const landing=()=>g.mode===1?.23:.305;
const flow=(depth,t)=>(g.storm?11:g.zone===2?6:4)*Math.cos(t*.74+depth*.012+g.day);
const distance=(a,b)=>Math.hypot((a.x-b.x)*span,a.y-b.y);
const arcFor=x=>Math.min(48,11+60*Math.abs(x-landing()));
// Signed broadside projection: a fish briefly faces the camera when
// changing course. Keep the mouth fixed to the hook during a turn.
function steer(f,target,dt){
 const facing=f.dir*(f.turn??1),step=dt*9;
 const side=facing+bound(target-facing,-step,step);
 f.dir=side<0?-1:1;f.turn=Math.max(.07,Math.abs(side))
}
function restLine(){
 g.lineOut=0;g.energy=1;g.surge=0;g.lineSlack=0;g.reeling=false;
 g.jumpSpeed=0;g.progress=0;g.rodLoad=0;g.airborne=false;g.target=null;g.lure=null
}
function ping(freq,dur=.12){
 if(!sound||sound.state!=='running')return;
 const o=sound.createOscillator(),v=sound.createGain(),t=sound.currentTime;
 o.type='triangle';o.frequency.value=freq;o.connect(v).connect(sound.destination);
 v.gain.setValueAtTime(.09,t);v.gain.exponentialRampToValueAtTime(.0001,t+dur);o.start(t);o.stop(t+dur)
}
// A short filtered noise burst makes the ratchet and water audible without audio files.
let noise;
function burstSound(duration,frequency,level){
 if(!sound||sound.state!=='running')return;
 if(!noise){
  noise=sound.createBuffer(1,Math.ceil(sound.sampleRate*.44),sound.sampleRate);
  const data=noise.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=2*Math.random()-1
 }
 const n=sound.createBufferSource(),eq=sound.createBiquadFilter(),vol=sound.createGain(),start=sound.currentTime;
 n.buffer=noise;eq.type='bandpass';eq.Q.value=.88;eq.frequency.value=frequency;
 eq.frequency.exponentialRampToValueAtTime(frequency*.45,start+duration);
 n.connect(eq).connect(vol).connect(sound.destination);
 vol.gain.setValueAtTime(0,start);vol.gain.linearRampToValueAtTime(level,start+.004);vol.gain.exponentialRampToValueAtTime(.0001,start+duration);
 n.start(start);n.stop(start+duration)
}
$('audio').onclick=()=>{
 if(sound){sound.close();sound=null}
 else{const AC=window.AudioContext||window.webkitAudioContext;if(!AC){$('audio').textContent='No audio';return}sound=new AC();sound.resume();ping(550)}
 $('audio').textContent=sound?'Sound on':'Sound off';$('audio').setAttribute('aria-pressed',!!sound)
};
islandMotion.bind($('motion'),on=>{motion=on;$('motion').textContent=on?'Motion on':'Motion off';$('motion').setAttribute('aria-pressed',on)});
function populate(){
 const deep=g.zone===2,n=g.mode===2?3:deep?5:g.zone===1?12:Math.max(3,Math.floor(g.reef/11));
 g.fish=Array.from({length:n},(_,i)=>({
   kind:g.mode===2?3:deep?1+i%2:i%3,
   x:.13+.74*i/(n-1),y:27+(i*41)%91,dir:i%2?1:-1,
   size:g.mode===2?1.77+Math.random()*.44:(deep?1.18:.76)+Math.random()*.52,
   p:Math.random()*6.28,speed:range(13,20),pitch:0
 }))
}
function update(){
 const {mode:m,zone:z,phase,day,casts}=g,menu=phase==='menu',idle=phase==='idle';
 $('welcome').hidden=!menu;$('meters').hidden=$('helm').hidden=menu;
 $('sea').classList.toggle('fishable',!menu&&phase!=='done'&&z!==1);
 $('nameplate').hidden=!menu;$('pause').disabled=menu;
 $('place').textContent=places[z];$('date').textContent=menu?'Choose your crew':m===1?'Free play':(m===0?'Day '+day+' · ':'')+casts+(casts===1?' cast':' casts');
 $('chart').hidden=m!==0;
 grounds.forEach((b,i)=>{b.disabled=!idle||z===i;b.setAttribute('aria-pressed',i===z)});
 $('metric').textContent=['Home / $6,500','Best length','Tagged'][m];$('earn').textContent=[money(g.bank+g.sale-g.bill),g.best+' cm',g.count+' / 2'][m];
 $('costTag').textContent=['Trip cost','Released','Best length'][m];$('cost').textContent=[money(g.bill),g.count,g.best+' cm'][m];
 $('health').textContent=g.reef+'%';
 act.disabled=!['idle','fight','bite','power','sink'].includes(phase);
 land.disabled=!idle;land.textContent=['Go home','Finish','Dock'][m];
 $('scene').classList.toggle('aim',idle&&z!==1);
 $('help').textContent=menu?'Touch · Mouse · Keyboard':z===1?'Nursery · No fishing':matchMedia('(any-pointer:coarse)').matches?'Drag to aim · Tap to strike · Hold to reel':'Space to fish · Esc to pause'
 $('sea').setAttribute('aria-label',z===1?'Mangrove fish sanctuary with a protected turtle. Choose Help reef to tend the nursery.':(z===2?'Open water at sunset. ':m===1?'A pier above the reef. ':'A Jamaican fishing village above a reef. ')+'Use Cast below to aim by power, or tap the water to cast.')
}
function message(title,copy,action,tip=''){
 $('prompt').textContent=title;$('message').textContent=copy;act.textContent=action;
 $('tip').hidden=!tip;$('tip').textContent=tip
}
function gauge(on=false,fight=false){
 $('gauge').hidden=!on;$('gauge').classList.toggle('fight',fight);$('mark').hidden=!fight;
 $('bar').style.width='0%'
}
function clearHold(){input=null;held=false;if(g)g.reeling=false;act.classList.remove('held')}
function sheet(tag,title,html,buttons,canClose=false){
 clearHold();allowClose=canClose;
 $('kicker').textContent=tag;$('heading').textContent=title;$('body').innerHTML=html;
 $('buttons').replaceChildren(...buttons.map(([label,fn])=>{
  const b=document.createElement('button');b.textContent=label;
  b.onclick=()=>{modal.close();if(fn)fn()};return b
 }));
 modal.showModal();modal.scrollTop=0;$('buttons').firstChild.focus({preventScroll:true})
}
modal.oncancel=e=>{if(!allowClose)e.preventDefault()};
function select(mode){
 clearHold();
 window.YardLegends?.begin();g={days:[],mode,phase:'menu',day:1,casts:mode===2?5:3,zone:mode===2?2:0,bank:0,bill:500,sale:0,count:0,best:0,access:'',reef:82,storm:false,spray:[],power:.5,strain:0,hook:null,travel:0};
 crew.forEach((b,i)=>b.setAttribute('aria-pressed',mode===i));$('story').innerHTML=stories[mode];$('nameplate').textContent=names[mode];
 $('start').textContent=['Start shift','Grab rod','Set sail'][mode];
 $('tip').hidden=true;restLine();populate();update();CoveArt.render(g,clock)
}
function menu(){select(g.mode);crew[g.mode].focus()}
function idle(note=''){
 clearHold();restLine();g.phase='idle';g.hook=null;g.strain=0;g.showAim=true;g.power=.48;gauge();update();
 if(g.zone===1)message('Nursery · Rods away',g.reef===100?'Reef restored. Choose another location to fish.':'Give one cast to reef care. The turtle is protected.','Help reef',note||'No take · +14 reef points');
 else message(g.mode===2?'Find the marlin':g.zone===2?'Bigger fish, stronger pulls':'Aim at a fish','Hold Cast, then let go. Or tap the water above a fish.','Cast',note||(g.reef<50?'The shoal is thinning':g.storm?'Squall · Expect a hard fight':''));
 if(g.zone===1&&g.reef===100){act.disabled=true;grounds[0].focus({preventScroll:true})}
 else act.focus({preventScroll:true})
}
function begin(){select(g.mode);window.LearnAnalytics?.start();idle();ping(392)}
crew.forEach((b,i)=>{
 const original=b.querySelector('canvas'), photo=new Image(72,72);
 CoveArt.drawFace(original,i);
 photo.className='crew-portrait';photo.alt='';
 photo.onload=()=>original.replaceWith(photo);
 photo.src='/assets/images/cast/'+['pearl','dre','fitz'][i]+'.webp';
 b.onclick=()=>select(i)
});
$('start').onclick=begin;
const endButtons=[['Play again',begin],['Change crew',menu]];
function wrap(){
  if(g.mode||g.days.length===3)window.YardLegends?.finish(['work','release','marlin'][g.mode],g.mode?g.best:g.bank,g.mode?[g.best,g.count]:[...g.days,Number(g.access==='detour')],'body');
  window.LearnAnalytics?.finish();window.YardFinale?.("fishing",g.mode?(g.count>=2?2:g.count?1:0):g.bank>=6500?2:0);
 if(g.mode){sheet(names[g.mode],g.mode===1?'Back for lunch':g.count>=2?'Club champions':'Back at the dock',
 line(g.mode===1?'Fish released':'Marlin tagged',g.count)+line('Longest fish',g.best+' cm')+'<p>Every fish went back in the water.</p>',endButtons);return}
 const success=g.bank>=6500;
 sheet('Almond Bay · 3 days',success?'School fare sorted':money(6500-g.bank)+' short',
 line('Taken home',money(g.bank))+line('Reef · started at 82%',g.reef+'%')+
 (g.access==='ramp'?'<p>The co-op kept the lane open for J$500. The ice seller stayed. That left you J$400 better off than taking the offer.</p>':
 '<p>J$900 compensation covered only one of two J$900 detours. Keeping the shared ramp would have saved J$400 over this trip.</p>')+
 (g.reef<50?'<p>The shallows are quieter. Try leaving some fish or helping the nursery.</p>':''),endButtons)
}
function tomorrow(){
 g.day++;g.casts=3;g.bill=500+(g.access==='detour'?900:0);g.sale=0;g.zone=0;g.storm=false;populate();
 idle(g.access==='ramp'?'Co-op ramp open':'Gate closed · +J$900 detour')
}
function vote(){
 sheet('Day 2 · A resort wants the landing','Who gets the beach?',
 '<p>“They say we can still walk in. How am I going to walk in with a boat?” <b>Roy, next boat over</b></p><p>A new fence would shut the boat lane and move the ice stall. Pearl has the deciding vote.</p>'+line('Keep the co-op ramp','Pay J$500 once')+line('Take the offer','Get J$900 now')+'<p>With the gate shut, hauling the boat to another beach costs J$900 each day for two days.</p>',
 [['Keep ramp',()=>{g.access='ramp';g.bank-=500;tomorrow()}],['Take offer',()=>{g.access='detour';g.bank+=900;tomorrow()}]])
}
function dock(){
 clearHold();g.phase='done';g.hook=null;g.strain=0;gauge();update();
 message('Back at the dock','Today’s fishing is over.','Docked');
 if(g.mode){wrap();return}
 const net=g.sale-g.bill;
 sheet('Day '+g.day+' · Fish market',money(net)+' for home',line('Fish sold',money(g.sale))+line('Fuel & ice','−'+money(g.bill-(g.access==='detour'?900:0)))+(g.access==='detour'?line('Haul around fence','−J$900'):'')+line('Household so far',money(g.bank+net))+'<p>Three-day target · J$6,500</p>',
 [[['Village vote','Day 3','See outcome'][g.day-1],()=>{g.days.push(net);g.bank+=net;if(g.day===1)vote();else if(g.day===2)tomorrow();else wrap()}]])
}
land.onclick=()=>{if(g.mode===1)wrap();else sheet('Return to shore','Finish early?',`<p>You have ${g.casts} unused ${g.casts===1?'cast':'casts'}. Docking gives them up.</p>`,[['Keep fishing'],['Dock now',dock]],true)};
function next(note){
 clearHold();g.hook=null;gauge();g.strain=0;
 if(g.mode!==1)g.casts--;
 if((g.mode===2&&g.count>=2)||g.casts===0){dock();return}
 populate();idle(note)
}
function splash(){
 const big=g.phase==='fight';
 burstSound(big?.43:.23,big?1480:2200,big?.48:.3);
 if(!motion)return;
 g.wash={age:0,x:g.lure.x,big};
 for(let i=0;i<(big?38:12);i++)g.spray.push({x:g.lure.x,y:0,vx:(Math.random()-.5)*(big?.25:.16),vy:-32-Math.random()*(big?78:43)})
}
function caught(){
 g.phase='landed';clearHold();ping(784,.35);gauge();
 const f=g.hook,cm=Math.round(f.size*(g.mode===2?129:38)),value=Math.round(f.size*(g.zone===2?39:[26,19,23][f.kind]))*50;
 const title=species[f.kind]+' · '+cm+' cm',pic='<canvas id="catchpic" width="180" height="60" aria-hidden="true"></canvas>';
 const release=()=>{g.count++;g.best=Math.max(cm,g.best);next('Back in the sea · '+cm+' cm')};
 if(g.mode)sheet(names[g.mode],title,pic+'<p>'+(cm>g.best?'A new personal best!':'Best so far · '+g.best+' cm')+'</p>',[[g.mode===2?'Tag & release':'Release',release]]);
 else sheet('Day '+g.day+' · Landed',title,pic+line('Market offer',money(value))+line('Reef if sold',g.zone===2?'No change':g.reef+'% to '+(g.reef-7)+'%'),
 [['Sell for '+money(value),()=>{g.sale+=value;if(!g.zone)g.reef-=7;next('Sold · +'+money(value))}],['Release',release]]);
 CoveArt.catchPic($('catchpic'),f.kind)
}
function travel(z){
 const price=z===2?1100:z===1?150:0;
 function go(){
  g.zone=z;g.bill+=price;g.storm=z===2&&g.day===2;g.phase=z===3?'incident':'travel';g.travel=0;
  populate();update();message(z===3?'Signal lost':'Under way',places[z],'At sea')
 }
 if(z===3)sheet('Fictional conflict · Final choice','Cross the line?', '<p>A warning comes over the radio. A U.S. air strike beyond the line will destroy your boat and end the trip. The crew can turn back now.</p>',[['Stay here'],['Cross anyway',go]],true);
 else if(price)sheet('Fuel · '+places[z],z===1?'Give the reef a break?':'Run offshore?',z===1?'<p>J$150 to reach the nursery. No fishing here. Spend a cast restoring coral or look around and leave.</p>':'<p>Larger fish sell for more. They pull harder too. Every run out costs J$1,100, even if you come back empty.</p>'+(g.day===2?'<p>A squall is building today.</p>':''),[['Go · '+money(price),go],['Stay here']],true);
 else go()
}
grounds.forEach((b,i)=>b.onclick=()=>travel(i));
function cast(x){
 clearHold();g.phase='flying';g.flight=0;g.castX=bound(x,.34,.92);g.precise=false;g.safeCast=false;gauge();update();
 if(g.zone===0&&g.turtle&&Math.abs(g.turtle.x-g.castX)<.071){
  g.castX=bound(g.turtle.x+(g.turtle.x>.7?-.125:.125),.34,.92);g.safeCast=true
 }
 const tip=g.tip||{x:landing()*(g.width||span),y:90};
 g.flightStart={x:tip.x/(g.width||$('sea').width),y:tip.y-137};
 g.lure={...g.flightStart};
 // y(u)=y0(1-u)-4h*u*(1-u) has a constant downward acceleration.
 g.arc=arcFor(g.castX);g.duration=Math.sqrt(8*g.arc/518);
 g.age=0;g.vy=0;g.vx=0;
 message('Line out','Watch the float for a bite.','Wait');ping(290)
}
function drift(dt){
 const l=g.lure;
 g.vx=ease(g.vx,flow(l.y,g.age),3.2,dt);
 if(g.zone===0&&g.turtle){
  const off=l.x-g.turtle.x;
  if(Math.abs(off)<.074&&Math.abs(l.y-g.turtle.y)<52){
   g.vx+=(off>=0?1:-1)*155*dt;g.safeCast=true
  }
 }
 l.x=bound(l.x+g.vx*dt/span,.325,.927);
 g.lineOut=Math.hypot((l.x-landing())*span,l.y+15)/unit
}
function settle(manual){
 // A fish must actually intercept the bait; shallow and deep casts
 // attract different fish, and a clean placement earns a calmer fight.
 const d=f=>distance(f,g.lure);
 g.target=g.fish.reduce((a,b)=>d(a)<d(b)?a:b);
 g.precise=manual&&d(g.target)<33;
 g.target.vx=g.target.dir*g.target.speed;g.target.vy=0;
 g.target.aim=g.target.x<=g.lure.x||g.lure.x>.8?1:-1;
 g.target.notice=g.precise?.13:range(.24,.47);
 g.age=0;g.phase='wait';update();gauge();
 message(g.precise?'Clean cast · easier pull':'Wait for the dip','Tap Strike when the float dips.','Wait',g.safeCast?'Line moved clear of a protected turtle':'')
}
function approach(dt){
 const f=g.target,l=g.lure;
 drift(dt);
 g.vy=ease(g.vy,0,16,dt);l.y=Math.min(118,l.y+g.vy*dt);
 const reach=(f.kind===3?49:35)*f.size*(typeof CoveLife==='undefined'?.45:CoveLife.mouth(f.kind));
 const dx=(l.x-f.x-f.aim*reach/(g.width||span))*span,dy=l.y-f.y,d=Math.hypot(dx,dy);
 const active=g.age>f.notice;
 if(active){
  const rate=Math.min(165,34+d*1.2+g.age*8)/Math.max(1,d);
  f.vx=ease(f.vx,dx*rate,10,dt);f.vy=ease(f.vy,dy*rate,10,dt);
  steer(f,f.aim,dt);
  const pitch=bound(Math.atan2(f.vy,Math.abs(f.vx)),-.55,.55);
  f.pitch=ease(f.pitch,pitch*bound((d-5)/46,0,1),13,dt);
  f.speed=Math.hypot(f.vx,f.vy)
 }
 f.x+=f.vx*dt/span;f.y+=f.vy*dt;
 if(active&&d<4&&f.dir===f.aim&&f.turn>.95){
  g.phase='bite';g.hook=f;g.age=0;g.nibble={...l};f.pitch=0;f.speed=0;ping(880,.32);update();
  message('Fish on!','Tap Strike. Then hold to reel.','Strike','Strike now!');act.focus({preventScroll:true})
 }
}
function hook(){
 const f=g.hook;
 g.phase='fight';g.age=0;g.strain=.22;g.progress=0;g.slip=0;g.red=0;g.warn='';g.reeling=true;
 const distanceToRod=Math.hypot((g.lure.x-landing())*span,g.lure.y+15);
 g.rig={
  vx:24,vy:8,rest:distanceToRod-4,start:Math.max(distanceToRod,33),spool:0,
  energy:1,next:range(.50,.90),duration:0,angle:0,
  force:(g.mode===2?1.41:g.zone===2?1.06:1)*(1+.18*(f.size-(g.mode===2?2:1)))*(g.storm?1.12:1)*(g.precise?.83:1),
  jump:g.mode===2?'ready':'none'
 };
 g.lineOut=g.rig.rest/unit;
 update();gauge(true,true);ping(470)
}
function press(id){
 if(input!==null||aim||modal.open||act.disabled)return;
 if(g.phase==='sink'){settle(true);return}
 if(g.phase==='idle'&&g.zone===1){g.reef=Math.min(100,g.reef+14);next('Nursery tended · Reef '+g.reef+'%');return}
 held=true;input=id;act.classList.add('held');
 if(g.phase==='idle'){
  g.phase='power';g.age=0;g.power=0;update();gauge(true);message('Choose distance','Release over a fish.','Release')
 }else if(g.phase==='bite'){
  hook()
 }
}
function release(id,cancel=false){
 if(input!==id)return;
 clearHold();if(g.phase==='power'){if(cancel)idle();else cast(.34+.58*(g.age<.14?.5:g.power))}
}
act.onpointerdown=e=>{if(e.button!==0||input!==null||aim)return;act.setPointerCapture(e.pointerId);press(e.pointerId)};
act.onpointerup=e=>release(e.pointerId);act.onpointercancel=e=>release(e.pointerId,true);
act.onlostpointercapture=e=>release(e.pointerId,true);act.oncontextmenu=e=>e.preventDefault();
act.onclick=e=>{if(!e.detail){press('tap');release('tap')}};
const sea=$('sea'),marker=document.createElement('i');
marker.id='cast-aim';marker.hidden=true;marker.setAttribute('aria-hidden','true');sea.after(marker);
let aim=null;
function aimAt(e){
 const rect=sea.getBoundingClientRect();
 aim.x=bound((e.clientX-rect.left)/rect.width,.34,.92);
 marker.style.left=aim.x*100+'%'
}
sea.addEventListener('pointerdown',e=>{
 if(e.button!==0||modal.open||aim||input!==null||g.zone===1)return;
 const b=sea.getBoundingClientRect();
 if(g.phase==='idle'&&e.clientY>b.top+b.height*.39){
  e.preventDefault();sea.setPointerCapture(e.pointerId);
  aim={id:e.pointerId,x:0};aimAt(e);marker.hidden=false
 }else if(['bite','fight','sink'].includes(g.phase)){
  e.preventDefault();sea.setPointerCapture(e.pointerId);press(e.pointerId)
 }
});
sea.addEventListener('pointermove',e=>{if(aim?.id===e.pointerId)aimAt(e)});
for(const name of ['pointerup','pointercancel','lostpointercapture'])sea.addEventListener(name,e=>{
 const cancelled=e.type!=='pointerup';
 if(aim?.id===e.pointerId){
  const b=sea.getBoundingClientRect();aimAt(e);const {x}=aim;aim=null;marker.hidden=true;
  if(!cancelled&&e.clientY>=b.top+b.height*.34&&e.clientY<=b.bottom+14&&g.phase==='idle'&&g.zone!==1&&!modal.open)cast(x)
 }else release(e.pointerId,cancelled)
});
function dropAim(){marker.hidden=true;aim=null}
for(const k of ['blur','resize','pagehide'])window.addEventListener(k,dropAim);
modal.addEventListener('close',dropAim);
function pause(){
 dropAim();
 if(modal.open||g.phase==='menu'||g.phase==='incident')return;
 if(g.phase==='power')idle();
 sheet(names[g.mode],'Take a breather','<p>The boat and the clock will wait.</p>',[['Resume'],['Change crew',menu]],true)
}
$('guide').onclick=()=>sheet('Almond Bay · Field notes','How to fish',$('notes').innerHTML,[['Back to game']],true);
$('pause').onclick=pause;
window.addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
document.addEventListener('keydown',e=>{
 if(modal.open||g.phase==='menu')return;
 if(e.code==='Escape'){e.preventDefault();pause();return}
 if((e.code==='Space'&&(!e.target.closest('button,a')||e.target===act))||(e.key==='Enter'&&e.target===act)){
  e.preventDefault();if(!e.repeat)press(e.code)
 }
});
document.addEventListener('keyup',e=>release(e.code));
function lost(reason){
 ping(115,.24);clearHold();
 if(g.casts===1&&g.mode!==1)sheet('Last cast',reason,'<p>That fish got away.</p>',[['Return to shore',()=>next()]]);
 else next(reason)
}
// Integrate the fish and spool separately. The line can only pull. Its
// stretch plus radial damping generates force, which then acts back on the
// fish. Positive spool speed means the angler is taking line in.
function simulate(dt){
 const r=g.rig,l=g.lure,f=g.hook,easy=g.mode===1,marlin=g.mode===2;
 const dx=(l.x-landing())*span,dy=l.y+15;
 const d=Math.max(1,Math.hypot(dx,dy)),nx=dx/d,ny=dy/d;
 if(g.age>=r.next&&r.energy>.18){
  r.startRun=g.age;r.duration=range(.83,1.37)*(marlin?1.16:1);
  r.angle=range(-.9,.87);
  r.next=g.age+r.duration+range(.77,1.55);
  if(r.jump==='ready'&&motion&&d>62){r.jump='rising';r.jumpEnd=g.age+1.4}
 }
 const running=r.duration&&g.age<r.startRun+r.duration;
 const burst=running?Math.sin(Math.PI*(g.age-r.startRun)/r.duration):0;
 g.surge=burst*r.energy;
 r.energy=bound(r.energy-dt*(.037+.088*g.strain+.065*burst)*(marlin?.68:1),0,1);
 g.energy=r.energy;
 const payout=g.strain>.08?13+90*g.strain:3;
 const desired=held?(easy?90:marlin?55:84):-payout;
 r.spool=ease(r.spool,desired,held?7:14,dt);
 r.rest=bound(r.rest-r.spool*dt,8,325);
 const radial=r.vx*nx+r.vy*ny;
 const stretch=d-r.rest;
 const force=stretch<=0?0:bound(40*stretch+4*(radial+r.spool),0,1320);
 const drag=4.45,swim=126*(.42+r.energy*.58)+g.surge*520;
 const thrust=r.force*swim*(easy?.65:1);
 const theta=Math.atan2(ny,nx)+burst*r.angle+.3*Math.sin(g.age*3+f.p);
 let ax=Math.cos(theta)*thrust-drag*(r.vx-flow(l.y,g.age));
 let ay=Math.sin(theta)*thrust-drag*r.vy+60*Math.sin(g.age*4+f.p);
 if(r.jump==='rising'){
  ay=-840-4.4*r.vy;
  if(g.age>r.jumpEnd)r.jump='done'
 }else if(r.jump==='air'){
  ax=-r.vx*.4; ay=435;
 }
 r.vx+=dt*(ax-nx*force);r.vy+=dt*(ay-ny*force);
 l.x+=r.vx*dt/span;l.y+=r.vy*dt;
 if(l.x<landing()){l.x=landing();r.vx=Math.abs(r.vx)*.22}
 if(l.x>.941){l.x=.941;r.vx=-Math.abs(r.vx)*.3}
 if(l.y>122){l.y=122;r.vy=-Math.abs(r.vy)*.42}
 if(r.jump==='rising'&&l.y<=1){
  r.jump='air';r.vy=bound(r.vy,-168,-136);r.vx=Math.max(17,r.vx*.36);
  splash();ping(610)
 }else if(r.jump==='air'&&l.y>=0){
  // A marlin regains thrust on re-entry. Spooling flat out through
  // this second run is the main risk in tag-and-release mode.
  r.jump='done';r.vy*=.392;r.vx*=.7;splash();ping(160);
  r.startRun=g.age;r.duration=1.32;r.angle=range(.13,.48);r.next=g.age+range(2.1,2.6)
 }else if(r.jump!=='air'&&l.y<1){l.y=1;r.vy=Math.abs(r.vy)*.2}
 g.airborne=r.jump==='air';g.jumpSpeed=r.vy;
 f.x=l.x;f.y=l.y;f.speed=Math.hypot(r.vx,r.vy);
 steer(f,Math.abs(r.vx)>16?Math.sign(r.vx):f.dir,dt);
 f.pitch=ease(f.pitch,bound(Math.atan2(r.vy,Math.abs(r.vx)+15),-1.03,.96),8,dt);
 g.strain=bound(ease(g.strain,force/(easy?1240:824),10,dt),0,1);
 g.lineSlack=bound(-stretch,0,70);g.lineOut=r.rest/unit;g.reeling=held;
 g.red=g.strain>.955?g.red+dt:Math.max(0,g.red-dt*2);
 g.slip=!held&&!g.airborne&&g.strain<.12?g.slip+dt:0;
 g.progress=bound((r.start-d)/(r.start-24),0,.99);
 if(g.red>.41)return 'snap';
 if(g.slip>(easy?11:3.5))return 'slack';
 if(d<24&&l.y<9&&held&&r.rest<23&&!g.airborne)return 'landed';
}
function fight(dt){
 const event=simulate(dt);
 if(event==='snap'){lost('Line snapped · Ease off sooner');return}
 if(event==='slack'){lost('Slack line · Reel sooner');return}
 if(event==='landed'){caught();return}
 if(sound&&Math.abs(g.rig.spool)>20&&g.age>=(g.rig.clickAt||0)){
  burstSound(.034,held?2800:3720,held?.11:.065);
  g.rig.clickAt=g.age+5/Math.abs(g.rig.spool)
 }
 const warn=g.strain>.74?'Ease off!':g.slip>1?'Slack line!':g.airborne?'Marlin jumping!':held?'Keep it steady':'Hold to reel';
 if(warn!==g.warn){
  g.warn=warn;message(warn,'Reel in short pulls. Let go before red.','Reel',warn==='Ease off!'?'Release the reel':warn==='Slack line!'?'Reel now':'');
  if(g.strain>.74)ping(145)
 }
 const label='Reel '+Math.round(g.progress*100)+'%';if(act.textContent!==label)act.textContent=label;
 $('bar').style.width=(g.strain*100)+'%';
}
function frame(dt){
 const phase=g.phase;
 if(motion){
  clock+=dt;
  for(const f of g.fish)if(g.hook!==f&&!(phase==='wait'&&g.target===f)){
   const vx=f.speed*(1+.2*Math.sin(clock*2.1+f.p)),vy=4*Math.sin(1.28*clock+f.p);
   steer(f,f.x<.075?1:f.x>.88?-1:f.dir,dt);
   f.x+=f.dir*f.turn*dt*vx/span;f.y+=vy*dt;f.pitch=Math.atan2(vy,vx)
  }
  for(const p of g.spray){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*210}
  if(g.spray.length)g.spray=g.spray.filter(p=>p.y<=0)
  if(g.wash&&(g.wash.age+=dt)>1.12)g.wash=null
 }else{g.spray=[];g.wash=null}
 if(phase==='travel'||phase==='incident'){
  g.travel+=dt;
  if(phase==='travel'&&g.travel>(motion?.85:.1))idle();
  if(phase==='incident'&&g.travel>1.4){

  window.LearnAnalytics?.finish();window.YardFinale?.("boat",1);g.phase='done';sheet('Fictional ending · Far edge','The boat is lost','<p>A U.S. air strike sinks Pearl’s boat. A passing crew brings everyone home. Today’s catch and the family’s way to earn are gone.</p>'+line('Previously taken home',money(g.bank)),endButtons)
  }
  return
 }
 g.age=(g.age||0)+dt;
 if(phase==='power'||phase==='idle'){
  if(phase==='power'){
   g.power=.5-.5*Math.cos(g.age*2.83);
   $('bar').style.width=(g.power*100)+'%'
  }
  g.castX=.34+.58*g.power;g.arc=arcFor(g.castX)
 }else if(phase==='flying'){
  const u=g.flight=Math.min(1,g.age/g.duration),s=g.flightStart;
  g.lure.x=s.x+(g.castX-s.x)*u;g.lure.y=(s.y-4*g.arc*u)*(1-u);
  g.lineOut=distance(g.lure,s)/unit;
  if(u>=1){
   g.phase='sink';g.age=0;g.vx=(g.castX-s.x)*span*.07;g.vy=24;
   splash();ping(190);update();
   message('Match the depth','Tap Level beside a fish for an easier pull. Or wait.','Level',g.safeCast?'Line moved clear of a protected turtle':'');
   act.focus({preventScroll:true})
  }
 }else if(phase==='sink'){
  g.vy+=dt*(258-.052*g.vy*Math.abs(g.vy));
  g.lure.y=Math.min(116,g.lure.y+g.vy*dt);drift(dt);
  if(g.lure.y>=116||g.fish.some(f=>distance(g.lure,f)<13))settle(false)
 }else if(phase==='wait')approach(dt);
 else if(phase==='bite'){
  g.lure.x=g.nibble.x+Math.sin(g.age*6)*.006;g.lure.y=g.nibble.y+Math.min(4,g.age*19)+2*Math.sin(g.age*7);
  if(g.age>(g.mode===1?9:motion?2.6:4))lost('Missed bite · Strike when the float dips')
 }else if(phase==='fight')fight(dt)
}
let rest=0;
function loop(now){
 const dt=Math.min(.15,(now-last)*.001);last=now;
 g.animate=motion;
 if(!modal.open&&!document.hidden){
  rest+=dt;
  while(rest>=dtMax&&!modal.open){frame(dtMax);rest-=dtMax}
 }else rest=0;
 if(!document.hidden)CoveArt.render(g,clock);
 requestAnimationFrame(loop)
}
select(0);requestAnimationFrame(loop)
})();
