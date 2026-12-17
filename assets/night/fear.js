// Procedural brass and iron impacts, hoofbeats, wind and breath. No media requests.
import {$} from './calf-world.js';
let ctx,out,noise,echo,next=0,steps=0,huff=0,roar=0;
const button=$('audio');
function open(){
 if(!ctx){
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!Context){button.hidden=true;return}
  ctx=new Context();out=ctx.createGain();out.gain.value=.52;
  const limiter=ctx.createDynamicsCompressor();out.connect(limiter).connect(ctx.destination);
  noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
  const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  echo=ctx.createConvolver();const room=ctx.createBuffer(2,Math.floor(ctx.sampleRate*.67),ctx.sampleRate);
  for(let j=0;j<2;j++){let a=room.getChannelData(j);for(let i=900;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length)**4}
  echo.buffer=room;const wet=ctx.createGain();wet.gain.value=.32;echo.connect(wet).connect(out);
 }
 ctx.resume()
}
const enabled=()=>button.getAttribute('aria-pressed')==='true';
export function live(on){
 if(!on||!enabled()){if(ctx)ctx.suspend();return}
 open();next=huff=roar=0
}
export function tone(f,d=.17,a=.06,end=f,type='sine',delay=0,pan=0){
 if(!ctx||!enabled())return;
 let time=ctx.currentTime+delay,g=ctx.createGain(),p=ctx.createStereoPanner(),v;
 if(type==='noise'){
  v=ctx.createBufferSource();v.buffer=noise;v.loop=true;
  let bp=ctx.createBiquadFilter();bp.type='bandpass';bp.Q.value=1.45;bp.frequency.setValueAtTime(f,time);bp.frequency.exponentialRampToValueAtTime(end,time+d);v.connect(bp).connect(g)
 }else{
  v=ctx.createOscillator();v.type=type;v.frequency.setValueAtTime(f,time);v.frequency.exponentialRampToValueAtTime(end,time+d);v.connect(g)
 }
 g.gain.setValueAtTime(.0001,time);g.gain.linearRampToValueAtTime(a,time+(d>.5?.09:.004));g.gain.exponentialRampToValueAtTime(.0001,time+d);
 p.pan.value=pan;g.connect(p);p.connect(out);p.connect(echo);v.start(time);v.stop(time+d+.01)
}
function chain(power,pan){
 for(let i=0;i<4;i++){
  const delay=i*(.024+Math.random()*.013),f=660+Math.random()*440,amp=power*(1-i*.17);
  tone(4200,.082,.21*amp,1600,'noise',delay,pan);
  [1,1.74,2.91,4.17].forEach((k,j)=>tone(f*k,.29-j*.043,amp*.072/(1+j*.47),f*k*.994,'sine',delay,pan))
 }
 tone(1080,.46,power*.16,270,'noise',.1,pan)
}
export function growl(){
 tone(77,.85,.3,35,'triangle');tone(180,1.25,.48,60,'noise');tone(51,1.25,.22,29);chain(.93,0)
}
button.onclick=()=>{let on=!enabled();button.setAttribute('aria-pressed',String(on));button.textContent=on?'Sound on':'Sound off';live(on);if(on)chain(.45,0)};
export function chaseSound(danger,speed,pan){
 if(!ctx||!enabled())return;
 let now=ctx.currentTime;
 if(now>next){
  next=now+.241-speed*.003;steps++;
  tone(122,.12,.13,57,'sine',0,steps%2?.18:-.18);
  tone(650,.10,.13,260,'noise');
  if(steps%(danger>.66?2:danger>.3?3:4)===0){
   chain(.19+.81*danger,pan);
   for(let n=0;n<2;n++)tone(93,.19,.07+.39*danger,35,'triangle',n*.088,pan)
  }
 }
 if(now>huff){huff=now+1.3-danger*.4;tone(525,.49,.16,215,'noise');tone(240,1.35,.12,440,'noise',.13)}
 if(now>roar&&danger>.7){roar=now+4.2;growl()}
}
