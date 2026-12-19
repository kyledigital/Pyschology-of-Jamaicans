import {rink} from './track.js?v=ice-split-1';

const pref='lj-bobsled-split-v1';
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
const length=1130;
export function makeRivalView(onLayout){
 const shell=document.getElementById('ice-viewports');
 const pane=document.getElementById('ice-rival-pane');
 let canvas=document.getElementById('ice-rival-world');
 const button=document.getElementById('ice-split-toggle');
 const message=document.getElementById('ice-split-message');
 let active=false,enabled=false,desired=false, renderer, generation=0, loading=false, failed=false, target, state, last=0;
 try{desired=localStorage.getItem(pref)==='1';}catch{}
 const label=()=>{button.setAttribute('aria-pressed',String(enabled));button.textContent=enabled?'Full screen':'Split screen';};
 function announce(text){message.textContent=text;}
 function show(open){
  if(enabled===open)return;
  enabled=open;
  pane.hidden=!enabled;
  shell.classList.toggle('is-split',enabled);
  label();onLayout();
 }
 function dispose(fn){if(fn&&typeof fn.dispose==='function')fn.dispose();}
 function freshCanvas(){
  const replacement=canvas.cloneNode(false);
  replacement.removeAttribute('width');replacement.removeAttribute('height');
  canvas.replaceWith(replacement);canvas=replacement;
  canvas.addEventListener('webglcontextlost',contextLost);
 }
 function contextLost(e){if(active&&e.currentTarget===canvas){e.preventDefault();failure();}}

 function failure(){
  generation++;
  show(false);loading=false;failed=true;
  const previous=renderer;renderer=null;freshCanvas();dispose(previous);
  button.disabled=true;
  announce('The live camera is unavailable on this device. Opponent progress still updates.');
 }
 async function reveal(){
  if(!active||failed||enabled)return;
  show(true);
  if(renderer||loading)return;
  const current=++generation;
  loading=true;
  announce('Opening rival view…');
  try{
   const draw=await rink(canvas,{secondary:true});
   if(current!==generation||!active){dispose(draw);return;}
   renderer=draw;loading=false;
   announce(enabled?'Rival view on.':'Rival view off.');
  }catch{if(current===generation&&active)failure();}
 }
 button.addEventListener('click',()=>{
  desired=!enabled;
  try{localStorage.setItem(pref,desired?'1':'0');}catch{}
  if(desired){void reveal();}
  else{show(false);announce('Rival view off.');}
 });
 canvas.addEventListener('webglcontextlost',contextLost);
 label();
 return {
  begin(){
   active=true;failed=false;button.disabled=false;button.hidden=false;
   if(desired)void reveal();
  },
  update(rival){
   if(!rival||!Number.isFinite(rival.distance)||!Number.isFinite(rival.x)||!Number.isFinite(rival.speed))return;
   // Read-only display: never predict past server-approved distance.
   const dist=clamp(rival.distance,0,length);
   if(target&&dist<target.dist)return;
   target={dist,x:clamp(rival.x,-2.68,2.68),speed:clamp(rival.speed,0,65),hits:Math.max(0,Number(rival.hits)||0)};
   if(!state)state={...target,v:0,tilt:0,quiet:true,clock:0,mode:'run'};
  },
  frame(now){
   if(!active||!enabled||!renderer||!state||!target||now-last<31)return;
   const dt=last?clamp((now-last)/1000,0,.17):0;
   last=now;
   if(renderer.lost?.()){failure();return;}
   const ratio=1-Math.exp(-dt*5);
   state.dist+=(target.dist-state.dist)*ratio;
   const dx=(target.x-state.x)*ratio;
   state.x+=dx;state.v=dt>0?clamp(dx/dt,-7,7):0;
   state.tilt+=(clamp(state.v/5,-1,1)-state.tilt)*ratio;
   state.speed+=(target.speed-state.speed)*ratio;
   state.hits=target.hits;
   state.clock+=dt;
   try{renderer(state,dt);}catch{failure();}
  },
  end(){
   if(!active&&!renderer&&!loading&&!target)return;
   const reset=Boolean(renderer||loading);
   generation++;active=false;loading=false;target=state=null;last=0;
   button.hidden=true;button.disabled=true;
   show(false);announce('');
   const previous=renderer;renderer=null;if(reset)freshCanvas();dispose(previous);
  }
 };
}
