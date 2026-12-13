window.playDay=(game)=>{
 const $=id=>document.getElementById(id),dialog=$('panel');
 let context=null,finished=false;
 const tone=(freq=420,len=.14)=>{
  if(!context||context.state!=='running')return;
  const o=context.createOscillator(),v=context.createGain(),t=context.currentTime;
  o.type='triangle';o.frequency.value=freq;o.connect(v).connect(context.destination);
  v.gain.setValueAtTime(.08,t);v.gain.exponentialRampToValueAtTime(.0001,t+len);
  o.start();o.stop(t+len)
 };
 $('audio').onclick=()=>{
  if(context){context.close();context=null}
  else{
   const AC=window.AudioContext||window.webkitAudioContext;
   if(!AC){$('audio').textContent='No audio';return}
   context=new AC();context.resume();tone()
  }
  $('audio').textContent=context?'Sound on':'Sound off';$('audio').setAttribute('aria-pressed',!!context)
 };
 function sheet(kicker,title,copy,end=false){
  if(dialog.open)return;
  finished=end;
  $('kicker').textContent=kicker;$('title').textContent=title;$('copy').innerHTML=copy;
  $('resume').textContent=end?'Play again':'Continue';
  $('restart').hidden=end;dialog.showModal();dialog.scrollTop=0
 }
 const pause=()=>{if(game.running())sheet(game.name,'Take a breather','<p>Your game is paused.</p>')};
 function reset(){finished=false;game.reset();game.focus()}
 $('resume').onclick=()=>{dialog.close();if(finished)reset()};
 $('restart').onclick=()=>{dialog.close();reset()};
 $('help').onclick=()=>sheet(game.name,'How to play',$('instructions').innerHTML);
 $('reset').onclick=()=>{
  if(game.running())sheet(game.name,'Start over?','<p>Continue this round or restart from the beginning.</p>');
  else reset()
 };
 $('pause').onclick=pause;
 dialog.oncancel=e=>{if(finished)e.preventDefault()};
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.open&&game.running()){e.preventDefault();pause()}});
 window.addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 function frame(now){
  const dt=Math.min(.08,(now-frame.last)/1000)||0;
  frame.last=now;
  if(!document.hidden&&!dialog.open)game.tick(dt,!document.documentElement.classList.contains('quiet'));
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame);
 return {$,tone,sheet,paused:()=>dialog.open}
};
