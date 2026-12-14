const q=id=>document.getElementById(id);
let audio,wind,stream,playing=false;
export let sound=true;
export function unlock(){
 if(!sound)return;
 try{
  if(!audio){
   audio=new AudioContext();
   const noise=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate),a=noise.getChannelData(0);
   let y=0;for(let i=0;i<a.length;i++){y=.956*y+.044*(2*Math.random()-1);a[i]=y}
   stream=audio.createBufferSource();stream.buffer=noise;stream.loop=true;wind=audio.createGain();wind.gain.value=0;
   stream.connect(wind).connect(audio.destination);stream.start()
  }
  if(audio.state!=='running')audio.resume().catch(()=>{});
 }catch{}
}
export function flow(on){
 playing=on;
 if(wind)wind.gain.setTargetAtTime(sound&&on?.19:0,audio.currentTime,.09)
}
export function chime(k='tap'){
 if(!audio||!sound)return;
 const score={tap:[525],win:[523,659,784,1047],star:[741,988],bump:[178,109],wash:[316,422],snap:[1231,340]}[k];
 score.forEach((f,i)=>{
  const now=audio.currentTime+i*(k==='win'?.103:.055),a=audio.createOscillator(),g=audio.createGain();
  a.type=k==='bump'||k==='snap'?'triangle':'sine';
  a.frequency.setValueAtTime(f,now);a.frequency.exponentialRampToValueAtTime(f*(k==='bump'?.53:1.04),now+.079);
  g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(.079,now+.006);g.gain.exponentialRampToValueAtTime(.0001,now+(k==='snap'?.064:.241));
  a.connect(g).connect(audio.destination);a.start(now);a.stop(now+.25)
 })
}
function mute(on){
 sound=on;q('audio').textContent=on?'Sound on':'Sound off';q('audio').setAttribute('aria-pressed',on);flow(playing)
}
try{mute(localStorage.getItem('rb.audio')!=='0')}catch{}
q('audio').onclick=()=>{mute(!sound);unlock();chime();flow(playing);try{localStorage.setItem('rb.audio',Number(sound))}catch{}};
export function sparks(x,y,color,n=8){
 for(let i=0;i<n;i++){
  const b=document.createElement('i');b.className='spark';b.style.background=color;
  const a=i*6.283/n,l=24+Math.random()*39;
  document.body.append(b);
  b.animate([{transform:'translate('+x+'px,'+y+'px)'},{transform:'translate('+(x+l*Math.sin(a))+'px,'+(y+l*Math.cos(a))+'px) scale(.15)',opacity:0}],{duration:421,easing:'ease-out'}).onfinish=()=>b.remove()
 }
}
export function postcard(c){
 const p=document.createElement('canvas');p.width=900;p.height=1070;
 const a=p.getContext('2d');a.fillStyle='#fff5d4';a.fillRect(0,0,p.width,p.height);
 const size=c.width;
 a.drawImage(c,(c.width-size)/2,(c.height-size)/2,size,size,32,32,836,836);
 a.textAlign='center';a.fillStyle='#063930';a.font='900 94px ANHead';a.fillText('GREAT RIVER, JAMAICA',450,969,820);
 a.font='900 28px ANInk';a.fillStyle='#9a4025';a.fillText('RIVER BOSS    ★    ISLAND ARCADE',450,1025);
 return p.toDataURL('image/jpeg',.94)
}
