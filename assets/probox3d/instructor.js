/* Road Ready keeps its existing physics and cues, even if WebGL is lost. */
(()=>{
 const old=window.makeDrivingView;
 if(!old||new URLSearchParams(location.search).has('classic'))return;
 window.makeDrivingView=canvas=>{
  const base=old(canvas),screen=document.createElement('canvas');
  let active,latest,done=false;
  screen.hidden=true;screen.setAttribute('aria-hidden','true');screen.style.pointerEvents='none';
  canvas.after(screen);
  function back(error){
   if(done)return;
   active=null;done=true;screen.remove();
   console.warn('Using the illustrated lesson.',error.message);
   canvas.parentElement.classList.remove('dimensional');canvas.style.opacity='';
   if(latest){base.resize(latest.wet);base.render(latest)}
  }
  function render(s){
   latest=s;
   if(!active)return base.render(s);
   try{active(s)}catch(e){back(e)}
  }
  screen.addEventListener('webglcontextlost',e=>{e.preventDefault();window.dispatchEvent(new Event('blur'));back(Error('Context lost'))});
  Promise.all([import('./school-world.js'),document.fonts.load('900 44px ANHead')]).then(([mod])=>{
   if(done)return;
   screen.hidden=false;active=mod.create(screen,base.turn);
   if(latest)render(latest);
   if(active){canvas.style.opacity='0';canvas.parentElement.classList.add('dimensional')}
  }).catch(back);
  return {render,turn:base.turn,resize:wet=>{if(!active)base.resize(wet)}}
 }
})();
