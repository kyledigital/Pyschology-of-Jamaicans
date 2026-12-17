import {actor} from './silk.js';
const byId=id=>document.getElementById(id);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const cheers=['Who seh Tom fool?','A who teach yuh?','Cho! Mi can’t trick you.','Yuh sharp like tack!','Pull up! Run it again.','Mi see yuh, professor!','Full marks. No peeping?'];
let wins=0,burst;
byId('friend').innerHTML=actor;
export function clearParty(reset=true){
 if(burst){
   burst.getAnimations({subtree:true}).forEach(a=>a.cancel());
   burst.remove();burst=null;
 }
 if(reset)byId('salute').hidden=true;
}
reduced.addEventListener('change',()=>clearParty(false));
window.addEventListener('pagehide',()=>clearParty(false));
export function salute(){
 clearParty(false);
 byId('quip').textContent=cheers[wins++%cheers.length];
 if(!document.body.classList.contains('moving')||reduced.matches||!Element.prototype.animate)return;
 const source=byId('salute').getBoundingClientRect();
 const layer=burst=document.createElement('div');
 layer.id='pull-up';
 layer.setAttribute('aria-hidden','true');
 document.body.append(layer);
 const colors=['#009750','#ffbe0b','#181917','#00ba65','#ffd03d'];
 const n=innerWidth<600?52:86;
 const animations=[];
 for(let i=0;i<n;i++){
   const bit=document.createElement('i');
   const wide=i%9===0;
   bit.style.background=wide?'linear-gradient(27deg,transparent 42%,#ffc935 43% 57%,transparent 58%),linear-gradient(-27deg,transparent 42%,#ffc935 43% 57%,transparent 58%),conic-gradient(from 63deg,#12151a 0 54deg,#008752 54deg 180deg,#12151a 180deg 234deg,#008752 234deg)':colors[i%5];
   if(wide)bit.className='flag';
   if(i%7===2)bit.className='spark';
   layer.append(bit);
   const x0=source.left+(i%2?.17:.81)*source.width, y0=source.top+source.height*.57;
   const dx=(Math.random()-.58)*Math.min(innerWidth,860);
   const up=(.4+Math.random()*.65)*Math.min(380,innerHeight*.44),spin=(Math.random()-.5)*1020,phase=Math.random()*5;
   const frames=Array.from({length:27},(_,j)=>{
    const t=j/26,x=x0+dx*t+Math.sin(t*10+phase)*12*t,y=y0-4*up*t*(1-t)+t*t*innerHeight*.52;
    return {transform:'translate3d('+x+'px,'+y+'px,0) rotate('+spin*t+'deg) scaleY('+(.6+.4*Math.cos(phase+t*20))+')',opacity:Math.min(1,t*14,(1-t)*5)};
   });
   animations.push(bit.animate(frames,{delay:90+Math.random()*220,duration:1250+Math.random()*820,fill:'both'}).finished);
 }
 Promise.allSettled(animations).then(()=>{if(layer===burst)clearParty(false)});
}
