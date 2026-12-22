// Original Web Audio Foley. No recordings, network requests or autoplay.
export function soundKit(button){
 let ctx,master,buffer,wind,road,tyres,metal,enabled=true,nextCreak=0,beat=0;
 try{enabled=localStorage.getItem('lj-ridge-mute')!=='yes'}catch{}
 const label=()=>{
  button.setAttribute('aria-pressed',String(enabled));
  button.setAttribute('aria-label',enabled?'Mute race sounds':'Turn on race sounds');
  button.querySelector('span').textContent=enabled?'Sound on':'Sound off'
 };
 function outlet(pan){
  if(!ctx.createStereoPanner)return master;
  const leftRight=ctx.createStereoPanner();leftRight.pan.value=pan;leftRight.connect(master);
  return leftRight
 }
 function noise(f,q,amount,pan,duration,delay=0){
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),level=ctx.createGain();
  const at=ctx.currentTime+delay,ear=outlet(pan);
  src.buffer=buffer;src.loop=!duration;
  filter.type='bandpass';filter.frequency.value=f;filter.Q.value=q;
  level.gain.value=amount;
  if(duration){
   level.gain.setValueAtTime(amount,at);
   level.gain.exponentialRampToValueAtTime(.0001,at+duration);
  }
  src.connect(filter).connect(level).connect(ear);src.start(at,duration?Math.random():0);
  if(duration)src.stop(at+duration+.02)
  return {gain:level.gain,f:filter.frequency,pan:ear.pan}
 }
 function unlock(){
  if(!enabled)return;
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio){button.disabled=true;return}
  if(!ctx){
   try{ctx=new Audio()}catch{button.disabled=true;return}
   master=ctx.createGain();master.gain.value=.58;master.connect(ctx.destination);
   buffer=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate);
   const a=buffer.getChannelData(0);
   for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
   wind=[noise(462,.63,0,-.7),noise(614,.7,0,.7)];
   road=noise(153,.82,0,0);tyres=noise(1351,.76,0,.03);
   metal=noise(588,3.7,0,0)
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 }
 function note(f,end,vol,time,pan=0,delay=0,wave='sine'){
  const t=ctx.currentTime+delay,osc=ctx.createOscillator(),g=ctx.createGain();
  osc.type=wave;osc.frequency.setValueAtTime(f,t);
  osc.frequency.exponentialRampToValueAtTime(end,t+time);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.002);
  g.gain.exponentialRampToValueAtTime(.0001,t+time);
  osc.connect(g).connect(outlet(pan));osc.start(t);osc.stop(t+time+.015)
 }
 function play(kind,r){
  if(!enabled||!ctx)return;
  if(kind==='clack'){
   const p=(beat++%2?1:-1)*.49,f=131+Math.random()*43,amp=.045+Math.random()*.046;
   note(f,f*.79,amp,.069,p);
   note(f*2.4,f*2,.043,.037,-p,.017);
   noise(1030+f,1.7,amp*1.3,p,.05);
   if(beat%5===0)noise(3540,2,.078,-p,.045,.029)
  }
  if(kind==='scrape'){
   const side=Math.sign(r.x)*.84;
   noise(1570,.74,.52,side,.44);noise(315,1.8,.65,side,.29);
   note(114,47,.27,.28,side,0,'triangle')
  }
  if(kind==='point'||kind==='win'){
   (kind==='win'?[392,494,587,784,988]:[587,784]).forEach((f,i)=>{
    note(f,f,.082,.22,0,i*.092,'triangle');note(f*2.006,f*2,.024,.11,0,i*.092)
   })
  }
  if(kind==='start')note(445,672,.16,.19,0,0,'triangle');
 }
 function roll(v,braking,r){
  if(!ctx||!enabled)return;
  const t=ctx.currentTime,turn=r?.steer||0,d=r?.d||0;
  const set=(param,n,time=.08)=>param?.setTargetAtTime(n,t,time);
  const brake=r?.brake||Number(braking);
  const edge=Math.min(1,Math.max(0,(Math.abs(r?.x||0)-2.99)*2.9));
  const slip=Math.min(1,Math.abs(r?.slide||0)*.23);
  const contact=.9+.1*Math.sin(5.54*d);
  set(road.gain,contact*v*(.41+edge*.21));set(road.f,93+v*155);
  set(road.pan,.21*turn);
  for(const [i,s] of wind.entries()){
   const swell=Math.sin(t*2.45+1.72*i)*.12+.78+(i?1:-1)*turn*.16;
   set(s.gain,swell*v*v*.138);set(s.f,213+i*84+v*(274+69*swell))
  }
  set(tyres.gain,v*(.022+slip*.081+.187*brake+.094*edge),.035);
  set(tyres.f,1130+slip*512+brake*1014);set(tyres.pan,Math.sign(r?.x||0)*edge*.77-turn*.19);
  set(metal.gain,v*v*contact*.083);set(metal.f,413+v*168+.64*Math.sin(t*20));
  if(v>0&&t>nextCreak&&(Math.abs(turn)>.69||brake>.28)){
   // Short, irregular stick and release of the loaded wood.
   nextCreak=t+.71+Math.random()*.85;
   const f=290+Math.random()*74;
   for(let j=0;j<7;j++)note(f+j*7,f*.82,.032*Math.sin(.24+j*.38),.062,-turn*.48,j*.019,'triangle')
  }
 }
 button.onclick=()=>{
  enabled=!enabled;
  try{localStorage.setItem('lj-ridge-mute',enabled?'no':'yes')}catch{}
  if(enabled)unlock();
  if(ctx)master.gain.setTargetAtTime(enabled?.58:0,ctx.currentTime,.012);
  label();if(enabled){roll(0,false);play('start')}
 };
 label();return {play,unlock,roll}
}
