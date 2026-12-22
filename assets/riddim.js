(()=>{
 'use strict';
 const $=id=>document.getElementById(id), pads=[...document.querySelectorAll('.pad')];
 const labels=['Kick','Rim','Bass','Horn'];
 const stage=$('sequence'), action=$('start'), rewind=$('rewind'), volume=$('volume');
 let audio, master, sound=true, notes=[], progress=0, lives=3, score=0, best=0, bonus=true;
 let phase='idle', timer, lightTimer;
 const highKey='riddim-recall-best-v1';
 try { best=Number(localStorage.getItem(highKey))||0 } catch {}
 for(let i=0;i<6;i++){
  const bar=document.createElementNS('http://www.w3.org/2000/svg','rect');
  bar.setAttribute('x',358+6.5*i);bar.setAttribute('y',180);bar.setAttribute('height',25);bar.setAttribute('width',4.5);
  bar.style.setProperty('--speed',[.28,.37,.48,.34,.22,.42][i]+'s');
  $('eq').append(bar)
 }
 // The four sounds are synthesized at the moment a pad is played.
 function enableAudio(){
  if(!sound)return;
  try{
   if(!audio){
    audio=new (window.AudioContext||window.webkitAudioContext)();
    master=audio.createGain();master.gain.value=.7;master.connect(audio.destination)
   }
   if(audio.state!=='running')audio.resume().catch(silent)
  }catch{silent()}
 }
 function silent(){
  sound=false;volume.textContent='Visual only';volume.disabled=true;volume.setAttribute('aria-pressed','false')
 }
 function synth(type,start,end,duration,amplitude,delay=0){
  const at=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();
  o.type=type;o.frequency.setValueAtTime(start,at);
  o.frequency.exponentialRampToValueAtTime(end,at+duration*.55);
  g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(amplitude,at+.009);
  g.gain.exponentialRampToValueAtTime(.0001,at+duration);
  o.connect(g);g.connect(master);o.start(at);o.stop(at+duration+.01)
 }
 function hit(i){
  if(!sound||!audio)return;
  if(i===0){synth('sine',185,46,.46,.94);synth('triangle',280,70,.11,.58)}
  if(i===1){synth('triangle',1340,1090,.094,.34);synth('sine',663,630,.19,.34,.005)}
  if(i===2){synth('triangle',112,110,.58,.68);synth('sine',220,220,.46,.21)}
  if(i===3){synth('sawtooth',300,330,.39,.17);synth('triangle',457,494,.41,.2)}
 }
 volume.onclick=()=>{
  sound=!sound;
  volume.setAttribute('aria-pressed',String(sound));
  volume.textContent=sound?'Sound on':'Sound off';
  enableAudio();
  if(master)master.gain.value=sound ? .7 : 0;
 };
 const fmt=n=>String(n).padStart(4,'0');
 function stats(){
  $('score').textContent=fmt(score);$('best').textContent=fmt(Math.max(score,best));
  $('round').textContent='0'+Math.max(1,notes.length-2)+' / 08';
  $('lives').textContent='♥'.repeat(lives)+'♡'.repeat(3-lives);
  $('lives').setAttribute('aria-label',lives+' lives');
  if(score>best){
   best=score;
   try{localStorage.setItem(highKey,String(best))}catch{}
  }
 }
 function say(title,hint){
  $('prompt').textContent=title;$('hint').textContent=hint
 }
 function clearPad(){pads.forEach(pad=>pad.classList.remove('lit'))}
 function light(i,duration=165){
  clearTimeout(lightTimer);clearPad();pads[i].classList.add('lit');hit(i);
  lightTimer=setTimeout(clearPad,duration)
 }
 function draw(n){
  const bits=notes.length?notes:[0,1,2];
  stage.replaceChildren(...bits.map((key,i)=>{
   const dot=document.createElement('span');
   if(i<n){dot.textContent=key+1;dot.dataset.key=key}
   return dot
  }))
 }
 function controls(state,caption){
  phase=state;action.disabled=state==='listen'||state==='play';
  action.textContent=caption;
  rewind.disabled=state!=='play';
  pads.forEach(pad=>pad.setAttribute('aria-disabled',String(!['idle','play'].includes(phase))))
 }
 function listen(){
  clearTimeout(timer);progress=0;draw(0);clearPad();
  controls('listen','Playing…');say('Watch the pads',notes.length+' sounds to remember');
  let i=0;
  const step=()=> {
   if(i===notes.length){
    controls('play','Your turn');draw(0);say('Play it back',bonus?'Match the order for a bonus.':'Match the order. Take your time.');
    return
   }
   const pace=885-notes.length*29,k=notes[i];
   light(k,pace*.65);
   say((k+1)+' · '+labels[k],'Watch the pads · '+(i+1)+' of '+notes.length);
   draw(++i);
   timer=setTimeout(step,pace)
  };
  timer=setTimeout(step,470)
 }
 function addNote(){
  let k=Math.floor(Math.random()*4);
  if(k===notes.at(-1)&&k===notes.at(-2))k=(k+1)%4;
  notes.push(k)
 }
 let sets=[];
 function begin(){
  window.YardReply?.clear();
  if(matchMedia('(max-width:760px), (max-height:565px) and (orientation:landscape)').matches)
   document.querySelector('.console').scrollIntoView({block:'nearest'});
  enableAudio();
  if(['idle','lost','won'].includes(phase)){
   window.YardLegends?.begin();window.LearnAnalytics?.start();sets=[];notes=[];lives=3;score=0;bonus=true;addNote();addNote();addNote()
  }else if(phase==='clear'){
   bonus=true;addNote()
  }else if(!['retry','paused'].includes(phase))return;
  stats();listen()
 }
 function press(k){
  if(!['idle','play'].includes(phase))return;
  enableAudio();light(k);
  if(phase==='idle'){
   say(labels[k],'Free play · Start the set when you’re ready.');return
  }
  if(notes[progress]!==k){
   const right=notes[progress];
   lives--;stats();bonus=false;draw(progress+1);
   controls(lives?'retry':'lost',lives?'Try this round':'Play again');
  if(!lives)window.YardLegends?.finish('',score,sets,'hint');
  if(!lives)window.YardFinale?.("riddim",0);
   window.YardReply?.show($('hint'),false,'riddim',{brief:true,finale:!lives&&!!window.YardFinale});
   say(lives?'Pull up!':'Set finished','You played '+labels[k]+'. Next was '+(right+1)+' · '+labels[right]+'.');
   return
  }
  progress++;draw(progress);
  if(progress===notes.length){
   const points=notes.length*10+(bonus?50:0),win=notes.length===10;
   sets.push(Number(bonus));score+=points;stats();controls(win?'won':'clear',win?'Play again':'Next round');
  if(win)window.YardLegends?.finish('',score,sets,'hint');
  if(win)window.YardFinale?.("riddim",2);
   window.YardReply?.show($('hint'),true,'riddim',{brief:true,finale:win&&!!window.YardFinale});
   say(win?'You ran the sound!':'Big tune!','+'+points+' points'+(bonus?' including the 50 bonus.':'.'));
  }else say((k+1)+' · '+labels[k],progress+' of '+notes.length+' correct. Keep going.')
 }
 action.onclick=begin;
 rewind.onclick=()=>{enableAudio();bonus=false;listen()};
 pads.forEach((b,k)=>{b.dataset.key=k;b.onclick=()=>press(k)});
 document.addEventListener('keydown',e=>{
  if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||document.querySelector('.an-menu[aria-expanded="true"]'))return;
  const n='1234asdf'.indexOf(e.key.toLowerCase());
  if(n>=0){e.preventDefault();press(n%4)}
  if(e.key==='Enter'&&!e.target.closest('button,a')){e.preventDefault();begin()}
 });
 function pause(){
  if(!['listen','play'].includes(phase))return;
  if(phase==='play')bonus=false;
  clearTimeout(timer);clearPad();
  controls('paused','Resume set');say('Paused','Resume to hear this round again.')
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 window.addEventListener('arcadepause',pause);
 stats();draw(0)
})();
