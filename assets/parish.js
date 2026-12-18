(()=>{
const brands=[...document.querySelectorAll('.ljbrand')];
function enabled(){return window.islandMotion?.current()??!matchMedia('(prefers-reduced-motion:reduce)').matches}
function play(brand){
 if(!enabled()||document.hidden)return;
 const [a,b]=brand.querySelectorAll('circle'),route=brand.querySelector('path');
 for(const el of [a,b,route])el.getAnimations().forEach(x=>x.cancel());
 for(const [i,el] of [a,b].entries()){
 el.style.transformOrigin='center';el.style.transformBox='fill-box';
 el.animate([{transform:'scale(0)',fill:'#ffca42'},{transform:'scale(1.25)',fill:'#ffca42',offset:.6},{transform:'scale(1)',fill:'currentColor'}],{delay:i?1670:30,duration:650,fill:'backwards'})}
 route.animate([{strokeDashoffset:'100',stroke:'#ffca42'},{strokeDashoffset:'0',stroke:'#ffca42',offset:.86},{strokeDashoffset:'0',stroke:'currentColor'}],{duration:2600,delay:350,easing:'ease-in-out',fill:'backwards'});
}

for(const b of brands){
 b.querySelector('path').style.strokeDasharray='100 101';
 b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')play(b)});
 b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))play(b)})
}
let started=false;
function start(){if(started||document.hidden)return;started=true;setTimeout(()=>{if(brands[0])play(brands[0])},500)}
start();document.addEventListener('visibilitychange',start);
let was=enabled();
document.addEventListener('click',()=>queueMicrotask(()=>{if(was===enabled())return;was=enabled();for(const b of brands)b.getAnimations({subtree:true}).forEach(a=>a.cancel());if(was&&brands.length)play(brands[0])}))
})();
