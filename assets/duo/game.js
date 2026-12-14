import {T} from '../probox3d/kit.js';
export const $=id=>document.getElementById(id);
export const write=(id,s)=>{if($(id).textContent!==String(s))$(id).textContent=s};
export function best(key,val=0){
 try{const prev=Number(localStorage.getItem('ja.duo.'+key))||0;
 if(val>prev)localStorage.setItem('ja.duo.'+key,val);return Math.max(prev,val)}catch{return val}
}
export async function game(config){
 const {keys,rules,options,setup}=config;
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(48,1,.036,1500);
 let renderer;
 try{renderer=new T.WebGLRenderer({canvas:$('world'),antialias:true,powerPreference:'high-performance'})}
 catch{write('info','This game needs WebGL 2. Try a browser with graphics acceleration enabled.');return}
 await document.fonts.ready;
 const held=new Set(),pressed=new Set(),sources=new Map(),dialog=$('overlay');
 let audio,motor,sound=false,playing=false,quiet=matchMedia('(prefers-reduced-motion:reduce)'),note=0,blink=0;
 function hush(){if(motor)motor.level.gain.setTargetAtTime(0,audio.currentTime,.032)}
 const ui={scene,cam,renderer,held,pressed,get quiet(){return window.islandMotion?!window.islandMotion.current():quiet.matches},get active(){return playing},
  get portrait(){return cam.aspect<.8},get choice(){return Number($('choose').value)},
  say(s,t=1.2){note=t;write('note',s)},
  rev(speed,gas){
   if(!sound||!playing||dialog.open||!audio)return;
   if(!motor){
    const oscillator=audio.createOscillator(),filter=audio.createBiquadFilter(),level=audio.createGain();
    oscillator.type='sawtooth';level.gain.value=0;filter.type='lowpass';filter.frequency.value=465;
    oscillator.connect(filter).connect(level).connect(audio.destination);oscillator.start();
    motor={oscillator,level}
   }
   const now=audio.currentTime;
   motor.oscillator.frequency.setTargetAtTime(48+speed*4.95+(gas?15:0),now,.072);
   motor.level.gain.setTargetAtTime(gas?.038:.015,now,.061)
  },
  tone(freq,end,dur=.12,vol=.1,type='sine',delay=0){
   if(!sound||!audio)return;
   const a=audio.createOscillator(),b=audio.createGain(),now=audio.currentTime+delay;
   a.type=type;a.frequency.setValueAtTime(freq,now);a.frequency.exponentialRampToValueAtTime(end,now+dur);
   b.gain.setValueAtTime(vol,now);b.gain.exponentialRampToValueAtTime(.0001,now+dur);
   a.connect(b).connect(audio.destination);a.start(now);a.stop(now+dur+.02)
  },
  finish(title,text,label,action){
   playing=false;release();ui.say('');$('pause').hidden=true;
   $('controls').hidden=true;show(title,text,label,action,true)
  }
 };
 options.forEach((s,i)=>$('choose').add(new Option(s,String(i))));
 function resize(){
  const w=innerWidth,h=innerHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(1700000/(w*h))));
  renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();blink=1
 }
 resize();addEventListener('resize',resize);
 const app=setup(ui);
 $('choose').onchange=()=>{app.preview();blink=1};app.preview();
 const start=()=>{playing=true;document.body.classList.add('play');$('splash').hidden=true;
  $('hud').hidden=$('controls').hidden=$('pause').hidden=false;release();ui.say('');app.start()};
 $('start').onclick=start;
 ui.beginMatch=start;
 function down(src,id){
  if(!playing||dialog.open||sources.has(src))return;
  if(!held.has(id))pressed.add(id);sources.set(src,id);held.add(id);$(id).classList.add('held')
  app.input?.()
 }
 function up(src){
  const id=sources.get(src);sources.delete(src);
  if(id&&![...sources.values()].includes(id)){held.delete(id);$(id).classList.remove('held')}
  if(id)app.input?.()
 }
 const touches=new Map();
 function release(){touches.clear();for(const src of sources.keys())up(src);pressed.clear();hush()}
 // Each finger owns its input, even if two fingers cross or share a button.
 function changeTouch(id,next){
  if(sources.get(id)===next)return;
  up(id);if(next)down(id,next)
 }
 function endTouch(e){touches.delete(e.pointerId);up(e.pointerId)}
 function track(b,scene=false){
  b.onpointerdown=e=>{
   if(e.button!==0||!playing||dialog.open||(scene&&e.pointerType==='mouse'))return;
   e.preventDefault();b.setPointerCapture(e.pointerId);
   touches.set(e.pointerId,b);
   down(e.pointerId,scene?(e.clientX<innerWidth/2?'left':'right'):b.id)
  };
  b.onpointermove=e=>{
   const id=e.pointerId;
   if(touches.get(id)!==b||e.pointerType==='mouse')return;
   if(scene){
    const dx=e.clientX-innerWidth/2;
    if(Math.abs(dx)>7)changeTouch(id,dx<0?'left':'right');
    return
   }
   const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-hold]');
   if(hit){changeTouch(id,hit.id);return}
   const current=sources.get(id);if(!current)return;
   // Ignore small gaps between keys and natural thumb tremor.
   const r=$(current).getBoundingClientRect();
   if(e.clientX<r.left-9||e.clientX>r.right+9||e.clientY<r.top-9||e.clientY>r.bottom+9)up(id)
  };
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=endTouch;
  b.oncontextmenu=e=>e.preventDefault()
 }
 if($('controls')?.querySelector('[data-hold]')){
  track($('world'),true);
  addEventListener('orientationchange',release);
  screen.orientation?.addEventListener?.('change',release)
 }
 for(const b of document.querySelectorAll('[data-hold]')){
  track(b);
  b.onclick=e=>{if(!e.detail&&!e.pointerType){down('k'+b.id,b.id);setTimeout(()=>up('k'+b.id),160)}}
 }
 function show(title,body,label,action,end=false){
  release();write('title',title);
  $('rules').innerHTML=body;write('resume',label);$('again').hidden=!playing&&!end;
  write('again',end?'Main menu':'Restart');dialog.showModal();
  $('resume').onclick=()=>{dialog.close();if(action){playing=true;$('controls').hidden=$('pause').hidden=false;action()}}
 }
 function help(){
  const touch=navigator.maxTouchPoints&&$('left')?'<p><strong>Touch</strong> · Hold the left or right half of the scene to move. Use your other thumb on the buttons. Slide between buttons to switch.</p>':'';
  show(playing?'Time out':'How to play',touch+rules,playing?'Resume':'Got it');
  if(dialog.scrollHeight>dialog.clientHeight){
   $('title').tabIndex=-1;$('title').focus({preventScroll:true});dialog.scrollTop=0
  }
 }
 $('help').onclick=$('pause').onclick=help;
 $('again').onclick=()=>{dialog.close();playing=false;document.body.classList.remove('play');
  $('splash').hidden=false;$('hud').hidden=$('controls').hidden=$('pause').hidden=true;release();ui.say('');app.preview();blink=1;$('start').focus()};
 dialog.oncancel=e=>{if(!playing&&!$('again').hidden){e.preventDefault();$('again').click()}};
 $('audio').onclick??=()=>{audio??=new AudioContext();audio.resume();sound=!sound;if(!sound)hush();write('audio',sound?'Sound on':'Sound off');$('audio').setAttribute('aria-pressed',sound);ui.tone(550,820)};
 addEventListener('keydown',e=>{
  if(dialog.open||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.code==='Escape'&&playing){e.preventDefault();if(!app.networked?.())help();return}
  if($('lobby')?.open)return;
  if(!playing){if(e.code==='Enter'&&e.target===document.body&&!$('start').disabled)start();return}
  if(keys[e.code]){e.preventDefault();if(!e.repeat)down(e.code,keys[e.code])}
 });
 addEventListener('keyup',e=>up(e.code));
 const suspend=()=>{release();if(playing&&!dialog.open&&!app.networked?.())help()};
 addEventListener('blur',suspend);document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
 let t=0,last=0;
 function draw(now){
  requestAnimationFrame(draw);
  if(dialog.open&&!blink){last=now;return}
  const dt=Math.min(.105,(now-last)/1000);last=now;
  if(!playing&&(ui.quiet||document.hidden||dt<.001)&&!blink)return;
  blink=0;t+=dt;
  if(playing&&!dialog.open){
   note-=dt;if(note<=0)write('note','');
   const n=Math.max(1,Math.ceil(dt*90));
   for(let i=0;i<n&&playing;i++){app.step(dt/n);pressed.clear()}
  }
  app.render(t,dt);renderer.render(scene,cam);$('start').disabled=false;
  if($('friends')){$('friends').disabled=false;app.invitation?.()}
 }
 requestAnimationFrame(draw)
}
