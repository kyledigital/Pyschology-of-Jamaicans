// The game mix uses click-soft, whoosh-short and ping from the local media-use
// library, sourced from Pixabay under https://pixabay.com/service/license-summary/.
// Short, rate-shifted layers accompany the original game tones. No network fetch.
import {samples} from './fair-samples.js';

export function fairAudio(button){
 const key='ja.duo.sheriff.audio';
 let enabled=true,ctx,master,blocked=false;
 const clips={};
 try{enabled=localStorage.getItem(key)!=='off'}catch{}
 function paint(){
  button.textContent=blocked?'Enable sound':enabled?'Sound on':'Sound off';
  button.setAttribute('aria-pressed',String(enabled&&!blocked));
  button.title=enabled&&!blocked?'Mute music and effects':'Play music and effects';
 }
 function volume(){
  if(!master)return;
  master.gain.setTargetAtTime(enabled&&!document.hidden ? .86 : 0,ctx.currentTime,.004)
 }
 function prepare(){
  if(!enabled||document.hidden)return;
  try{
   if(!ctx||ctx.state==='closed'){
    const Context=window.AudioContext||window.webkitAudioContext;
    ctx=new Context({latencyHint:'interactive'});
    const limit=ctx.createDynamicsCompressor();
    limit.threshold.value=-7;limit.knee.value=6;limit.ratio.value=12;limit.attack.value=.001;limit.release.value=.08;
    master=ctx.createGain();master.gain.value=.86;
    master.connect(limit).connect(ctx.destination);
    for(const [name,base64] of Object.entries(samples)){
     const bytes=Uint8Array.from(atob(base64),v=>v.charCodeAt(0));
     ctx.decodeAudioData(bytes.buffer,data=>clips[name]=data,()=>{})
    }
    ctx.onstatechange=()=>{blocked=enabled&&ctx.state!=='running';paint()}
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{blocked=enabled;paint()});
   blocked=false;volume()
  }catch{blocked=true}
  paint()
 }
 function tone(freq,end,dur=.12,vol=.1,type='sine',delay=0){
  if(!enabled||!master||document.hidden||ctx.state==='closed')return;
  const a=ctx.createOscillator(),b=ctx.createGain(),now=ctx.currentTime+delay;
  a.type=type;a.frequency.setValueAtTime(freq,now);a.frequency.exponentialRampToValueAtTime(end,now+dur);
  b.gain.setValueAtTime(vol,now);b.gain.exponentialRampToValueAtTime(.0001,now+dur);
  a.connect(b).connect(master);a.start(now);a.stop(now+dur+.02)
 }
 function layer(name,offset,rate,volume,delay,length){
  if(!enabled||!clips[name]||!master||document.hidden||ctx.state==='closed')return;
  const src=ctx.createBufferSource(),g=ctx.createGain(),start=ctx.currentTime+delay;
  src.buffer=clips[name];src.playbackRate.value=rate;
  g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(volume,start+.002);
  g.gain.setValueAtTime(volume,start+length*.35);g.gain.exponentialRampToValueAtTime(.0001,start+length);
  src.connect(g).connect(master);src.start(start,offset);src.stop(start+length+.01)
 }
 function shot(){
  layer('crack',.042,1.36,.89,0,.087);
  layer('crack',.042,2.3,.53,.011,.063);
  layer('air',.155,3.37,.64,.004,.08);
  layer('air',.152,1.28,.235,.032,.158);
  layer('crack',.042,.75,.17,.171,.149);
  tone(230,42,.18,.29,'triangle');tone(1140,167,.062,.047,'sawtooth')
 }
 function hit(centre=false){
  layer('bell',.309,centre ? .92 : .73,.78,.079,.62);
  tone(824,807,.32,.146,'sine',.086);
  tone(1420,1395,.21,.068,'triangle',.089);
  if(centre)tone(1236,1236,.23,.08,'sine',.184)
 }
 function miss(){
  layer('crack',.041,.53,.56,.1,.19);
  tone(285,73,.21,.185,'triangle',.1);tone(134,48,.22,.107,'sine',.134)
 }
 button.onclick=()=>{
  enabled=blocked||!enabled;blocked=false;
  try{localStorage.setItem(key,enabled?'on':'off')}catch{}
  if(enabled){prepare();tone(550,820,.185,.14,'sine',.032)}else volume();
  paint()
 };
 // Unlock on the player's own click. A remote ready message cannot unlock audio.
 document.addEventListener('click',e=>{
  if(['start','connect','proceed','resume'].includes(e.target.closest('button')?.id))prepare()
 },true);
 const recover=()=>{if(enabled&&ctx&&ctx.state!=='running')prepare()};
 document.addEventListener('pointerdown',e=>{if(!button.contains(e.target))recover()},true);
 document.addEventListener('keydown',e=>{if(e.target!==button)recover()},true);
 document.addEventListener('visibilitychange',()=>{volume();if(!document.hidden)recover()});
 paint();
 return {tone,shot,hit,miss}
}
