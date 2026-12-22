(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const keys=['ID','Form','Copy','Stamp'];
 const art=[
  '<g transform="rotate(-10 48 40)"><rect x="9" y="16" width="78" height="51" fill="#fff5cf" rx="6"/><path d="M10 29h76V20l-5-4H15l-5 4Z" fill="#297a83"/><circle cx="30" cy="42" r="8" fill="#b6643f"/><path d="M17 59q11-18 25 0Z" fill="#ed7046"/><path d="M51 40h25M51 48h20M51 56h11"/></g>',
  '<g transform="rotate(7 48 40)"><path d="M20 5h39l16 15v54H20Z" fill="#fff5cf"/><path fill="#5bc9ba" d="M59 5v16h16Z"/><path d="M30 19h16M30 31h35M30 40h35M30 49h25"/><path d="M34 60l3 5 9-10" stroke="#b84130" fill="none"/></g>',
  '<path d="M21 29V10h54v19" fill="#fff1c8"/><path d="M7 34l12-14h57l13 14v25H7Z" fill="#ffeeb4"/><path d="M8 34h80M17 27h11M16 47h65v12H16Z" fill="#459594"/><path d="M25 50h45l7 22H19Z" fill="#fffce8"/><path d="M33 57h28M30 64h36"/>',
  '<g transform="rotate(12 48 40)"><path d="M37 52q9-14-2-25Q24 5 48 5t13 22q-11 11-2 25Z" fill="#9b4231"/><path d="M39 16q0-5 8-5" fill="none" stroke="#ffc178"/><path fill="#ffc456" d="M17 51q0-6 8-6h46q8 0 8 6v9H17Z"/><path d="M21 61h54v8H21Z" fill="#40384a"/></g>'
 ];
 const tools=keys.map((name,i)=>{
  const b=document.createElement('button');b.type='button';
  b.setAttribute('aria-keyshortcuts',String(i+1));b.dataset.item=name;
  b.style.setProperty('--tool',['#7de2cb','#ffdb66','#89cdf5','#ff9279'][i]);
  b.innerHTML='<kbd aria-hidden="true">'+(i+1)+'</kbd><svg viewBox="0 0 96 80" stroke="#251d38" stroke-width="3.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+art[i]+'</svg>'+name;
  b.addEventListener('click',()=>play(i));$('tools').append(b);return b;
 });
 const levels=[
  ['Your ID, please.','01'],
  ['A copy of the copy.','022','Before we stamp it.'],
  ['A stamp for that stamp.','133'],
  ['The printer ate it.','1213','We need another form.'],
  ['Proof you were here.','02023','Both sides, please.'],
  ['Last window. Promise.','120233','One last copy for the file.']
 ];
 const key='island-copy-best-v1',limit=35;
 let mode='ready',level=0,index=0,score=0,best=0,time=limit,sequence='01',last=0,frame=0,errors=0,audio;
 try{best=Math.max(0,parseInt(localStorage.getItem(key),10)||0)}catch{}
 $('best').textContent=best;
 function beep(freq,duration=.075,delay=0){
  if($('sound').getAttribute('aria-pressed')==='false')return;
  try{
   audio??=new AudioContext();
   if(audio.state==='suspended')audio.resume().catch(()=>{});
   const wave=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+delay;
   wave.type='triangle';wave.frequency.value=freq;wave.connect(gain).connect(audio.destination);
   gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.14,t+.008);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
   wave.start(t);wave.stop(t+duration+.01);
  }catch{}
 }
 function setMode(next){
  mode=next;$('game').dataset.mode=mode;
  const active=mode==='running'||mode==='ready';
  $('pause').disabled=!['running','paused'].includes(mode);
  $('pause').textContent=mode==='paused'?'Resume':'Pause';
  $('again').hidden=active||mode==='paused';
  tools.forEach(b=>{b.disabled=!active});
 }
 function say(text,good=true){
  $('status').classList.toggle('ok',good);$('status').textContent=text;
 }
 function meter(){
  $('clock').textContent=Math.ceil(time)+'s';
  $('bar').style.transform='scaleX('+(time/limit)+')';
  $('clock').parentElement.classList.toggle('hurry',time<8);
 }
 function stats(){
  $('windows').textContent=level+' / '+levels.length;
  $('score').textContent=score;
  meter();
 }
 function slip(){
  $('slip').replaceChildren(...[...sequence].map((n,i)=>{
   const li=document.createElement('li');li.textContent=keys[n];
   if(i<index){li.className='done';li.setAttribute('aria-label',keys[n]+' done')}
   if(i===index){li.className='next';li.setAttribute('aria-current','step')}
   return li;
  }));
 }
 function windowChange(){
  const [ask,steps,hint]=levels[level];
  // One different last-minute demand on later visits.
  sequence=level>=3?steps.slice(0,-1)+[0,1,2][Math.floor(Math.random()*3)]+steps.slice(-1):steps;
  index=0;
  $('ticket-title').textContent='Window '+(level+1)+' of '+levels.length;
  $('request').textContent=ask;
  $('hint').textContent=hint||'Tap the items from left to right.';
  slip();
 }
 function finish(won){
  window.YardFinale?.("tax",won?2:0);
  cancelAnimationFrame(frame);setMode(won?'won':'lost');
  $('slip').replaceChildren();$('serving').textContent=won?'043':'OUT';
  $('ticket-title').textContent=won?'Receipt issued':'Closed for lunch';
  $('request').textContent=won?'Paid up. Finally!':'Come back at two.';
  const bonus=won?Math.ceil(time)*10:0;
  score+=bonus;
  window.YardLegends?.finish('',score,[level,won?0:index,bonus/10],'hint');
  $('hint').textContent=won?'Two hours in line. '+Math.max(1,Math.ceil(limit-time-errors*3))+' seconds at the desk. Speed bonus +'+bonus+'.':'You cleared '+level+' of 6 windows. Take another number.';
  const record=score>best;
  if(record){best=score;$('best').textContent=best;try{localStorage.setItem(key,String(best))}catch{}}
  say((record?'New best · ':'Score · ')+score,won);
  $('again').textContent=won?'Play again':'Try again';
  $('again').focus({preventScroll:true});
  stats();
  (won?[440,554,659,880]:[262,196,130]).forEach((v,i)=>beep(v,.17,i*.09));
 }
 function update(now){
  time=Math.max(0,time-Math.max(0,now-last)/1000);last=now;meter();
  if(!time)finish(false);
 }
 function tick(){
  if(mode!=='running')return;
  update(performance.now());
  if(mode==='running')frame=requestAnimationFrame(tick);
 }
 function start(){
  setMode('running');last=performance.now();
  frame=requestAnimationFrame(tick);
 }
 function play(item){
  if(mode==='ready'){
   if(item!==0){say('Start with your ID · key 1',false);beep(135);return}
   window.YardLegends?.begin();window.LearnAnalytics?.start();windowChange();start();
  }
  if(mode!=='running')return;
  update(performance.now());if(!time)return;
  const b=tools[item];
  if(islandMotion.current()){
   b.classList.add('pressed');setTimeout(()=>b.classList.remove('pressed'),100);
  }
  if(+sequence[index]!==item){
   errors++;time=Math.max(0,time-3);meter();
   if(!time)return finish(false);
   say('Wrong item! −3s · Tap '+keys[sequence[index]],false);
   beep(105,.18);return;
  }
  beep(item===3?155:350+item*70);
  index++;score+=10;
  if(index===sequence.length){
   level++;score+=50;
   if(level===levels.length)return finish(true);
   windowChange();say('Cleared! +50 · Tap '+keys[sequence[index]]);
   beep(660,.12,.08);beep(880,.13,.16);
  }else{
   slip();say('Next · '+keys[sequence[index]]);
  }
  stats();
 }
 function pause(){
  if(mode!=='running')return;
  cancelAnimationFrame(frame);update(performance.now());
  if(!time)return;
  setMode('paused');say('Your spot is saved · Resume',false);
 }
 function toggle(){
  if(mode==='paused'){start();say('Next · '+keys[sequence[index]])}
  else pause();
 }
 $('again').onclick=()=>{
  score=0;level=0;errors=0;time=limit;$('serving').textContent='042';
  setMode('ready');windowChange();stats();say('Tap ID to start',false);tools[0].focus({preventScroll:true});beep(440);
 };
 $('sound').onclick=()=>{
  const sound=$('sound'),on=sound.getAttribute('aria-pressed')!=='true';
  sound.setAttribute('aria-pressed',on);sound.textContent=on?'Sound on':'Sound off';beep(525);
 };
 $('pause').onclick=toggle;
 document.addEventListener('keydown',e=>{
  if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||document.querySelector('.an-menu[aria-expanded="true"]'))return;
  if(/^[1-4]$/.test(e.key)){e.preventDefault();play(+e.key-1)}
  else if(e.key.toLowerCase()==='p')toggle();
  else if(e.key==='Escape')pause();
 });
 window.addEventListener('arcadepause',pause);
 window.addEventListener('blur',pause);
 window.addEventListener('pagehide',pause);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 stats();slip();
})();
