/* Keep the original scoreboard, game clock, inputs and 2D fallback independent
   of the 3D surface. Renderers receive exactly the game state they are showing. */
(()=>{
 const toll=document.body.dataset.game==='toll',name=toll?'makeTollScene':'makeRallyScene';
 const classic=window[name];
 if(!classic||new URLSearchParams(location.search).has('classic'))return;
 window[name]=(canvas,...params)=>{
  const stage=canvas.parentElement,screen=document.createElement('canvas');
  screen.setAttribute('aria-hidden','true');screen.className='highway';screen.hidden=true;
  screen.style.pointerEvents='none';canvas.after(screen);
  let view,fallback,paramsAtRest,disabled=false;
  function abandon(error){
   if(disabled)return;
   disabled=true;view=null;screen.remove();
   stage.classList.remove('dimensional');canvas.style.opacity='';
   if(error)console.warn('Using the illustrated road.',error.message);
   if(paramsAtRest)draw(...paramsAtRest)
  }
  function draw(...paramsIn){
   paramsAtRest=paramsIn;
   if(view){
    try{view(...paramsIn)}catch(e){abandon(e)}
   }else{
    if(!fallback)fallback=classic(canvas,...params);
    fallback(...paramsIn)
   }
  }
  const observer=new ResizeObserver(()=>{if(paramsAtRest&&view)draw(...paramsAtRest)});
  observer.observe(stage);
  screen.addEventListener('webglcontextlost',event=>{event.preventDefault();abandon(new Error('Context lost'))});
  Promise.all([import('./express-world.js'),document.fonts.load('900 42px ANHead')]).then(([m])=>{
   if(disabled)return;
   screen.hidden=false;view=m.create(screen,toll);
   if(paramsAtRest)draw(...paramsAtRest);
   if(view){stage.classList.add('dimensional');canvas.style.opacity='0'}
  }).catch(abandon);
  return draw
 }
})();
