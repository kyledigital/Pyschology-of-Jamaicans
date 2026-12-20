// Synthetic court impacts, wheel noise and finish cues. Audio starts with a gesture.
export function soundKit(button){
 let ctx,main,buffer,rolling,wind,enabled=true;
 const label=()=>{button.textContent=enabled?'Sound on':'Sound off';button.setAttribute('aria-pressed',String(enabled))};
 function unlock(){
  if(!enabled)return;
  if(!ctx){
   const AC=window.AudioContext||window.webkitAudioContext;
   if(!AC){button.disabled=true;return}
   ctx=new AC();main=ctx.createGain();main.gain.value=.54;main.connect(ctx.destination);
   buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
   const a=buffer.getChannelData(0);
   for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
 }
 function note(f,end,time,vol,offset=0,wave='sine'){
  if(!ctx||!enabled)return;
  const t=ctx.currentTime+offset,s=ctx.createOscillator(),gain=ctx.createGain();
  s.type=wave;s.frequency.setValueAtTime(f,t);s.frequency.exponentialRampToValueAtTime(end,t+time);
  gain.gain.setValueAtTime(vol,t);gain.gain.exponentialRampToValueAtTime(.0001,t+time);
  s.connect(gain);gain.connect(main);s.start(t);s.stop(t+time+.015)
 }
 function noise(freq,duration,volume,loop=false){
  if(!ctx||!enabled)return;
  const s=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),t=ctx.currentTime;
  s.buffer=buffer;s.loop=loop;filter.type='bandpass';filter.frequency.value=freq;
  gain.gain.setValueAtTime(volume,t);s.connect(filter);filter.connect(gain);gain.connect(main);s.start(t);
  if(!loop){gain.gain.exponentialRampToValueAtTime(.0001,t+duration);s.stop(t+duration+.01)}
  return {gain:gain.gain,f:filter.frequency};
 }
 function roll(v,brake){
  if(!ctx||!enabled)return;
  rolling??=noise(134,1,0,true);wind??=noise(800,1,0,true);
  const t=ctx.currentTime;
  rolling.gain.setTargetAtTime(v*.19,t,.09);rolling.f.setTargetAtTime(81+154*v,t,.16);
  wind.gain.setTargetAtTime(v*v*.084+(brake?.079*v:0),t,.08);wind.f.setTargetAtTime(brake?2150:470,t,.13)
 }
 function play(type){
  if(type==='hit'){noise(1800,.065,.36);note(685,337,.08,.28);note(316,225,.091,.21)}
  if(type==='bounce'){noise(1050,.043,.15);note(278,155,.096,.25)}
  if(type==='fault'){note(280,201,.17,.19);note(196,154,.25,.18,.15)}
  if(type==='win'||type==='point'){(type==='win'?[392,493,587,783,988]:[493,740]).forEach((f,i)=>note(f,f,.28,.18,i*.09,'triangle'))}
  if(type==='start')note(560,810,.20,.23);
  if(type==='clack'){noise(1010,.04,.16);note(149,82,.085,.18)}
  if(type==='scrape'){noise(760,.44,.42);note(112,45,.36,.45,0,'triangle')}
 }
 button.onclick=()=>{enabled=!enabled;if(ctx)main.gain.value=enabled?.54:0;label();if(enabled){unlock();roll(0,false);play('start')}};
 label();return {play,unlock,roll};
}