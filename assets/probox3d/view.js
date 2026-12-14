/* Preserve the racing game's original controls and a working Canvas fallback.
   Only a fully initialised, successfully rendered WebGL view replaces it. */
(()=>{
 const $=id=>document.getElementById(id),body=document.body,base=window.TaxiScene;
 const camera=$('camera'),audio=$('sound'),full=$('full'),manual=$('manual');
 let cam='chase',tip,angle=0,drag=null;
 try{const saved=localStorage.getItem('taxi-camera-v1');if(['high','bonnet'].includes(saved))cam=saved}catch{}
 const displayCamera=()=>{
  const label={high:'High',chase:'Chase',bonnet:'Bonnet'}[cam];
  camera.querySelector('span').textContent=label;
  camera.setAttribute('aria-label','Change camera · '+label);
  camera.title=label+' camera · change (C)';
 };
 const options=new URLSearchParams(location.search);
 const fonts=()=>Promise.allSettled([document.fonts.load('900 40px ANHead'),document.fonts.load('800 23px ANInk')]);
 const load=options.has('classic')?null:Promise.all([import('./scene.js'),fonts()]);
 window.TaxiScene=field=>{
  const canvas=$('ride');
  let active,classic=false,last,reader=false;
  function back(reason){
   if(classic)return;
   if(reason)console.warn('3D view unavailable. Running the illustrated version.',reason.message);
   active=base(field);active.resize();classic=true;camera.hidden=true;
   $('renderMode').hidden=false;
   ready();
   if(last)active.render(...last)
  }
  function ready(){
   body.dataset.view=classic?'classic':'world';$('loading').hidden=true;$('start').disabled=false;
   reader=true;
  }
  function render(...args){
   last=args;
   if(!active)return;
   try{active.render(...args)}catch(e){if(classic)throw e;back(e)}
  }
  function draw(){if(last)render(...last)}
  if(!load)back();
  else load.then(([module])=>{
   if(classic)return;
   active=module.world(canvas);active.resize();active.setCamera(cam);displayCamera();
   draw();ready()
  }).catch(back);
  canvas.addEventListener('webglcontextlost',e=>{
   e.preventDefault();window.dispatchEvent(new Event('arcadepause'));back(Error('WebGL context lost'))
  });
  const watchdog=setTimeout(()=>{if(!reader)back(Error('3D load timed out'))},14000);
  camera.addEventListener('click',()=>{
   cam=cam==='chase'?'high':cam==='high'?'bonnet':'chase';
   try{localStorage.setItem('taxi-camera-v1',cam)}catch{}
   active?.setCamera?.(cam);displayCamera();draw();camera.classList.add('showView');
   clearTimeout(tip);tip=setTimeout(()=>camera.classList.remove('showView'),1500);
   field.focus({preventScroll:true})
  });
  field.addEventListener('pointerdown',e=>{
   if(classic||!reader||body.dataset.mode!=='ready'||e.button!==0||drag)return;
   field.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,start:angle}
  });
  field.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId||body.dataset.mode!=='ready')return;
   angle=Math.max(-.54,Math.min(.62,drag.start+(e.clientX-drag.x)*2.32/field.clientWidth));
   active.rotate(angle);draw()
  });
  function reset(e){if(drag?.id===e.pointerId)drag=null}
  for(const k of ['pointerup','pointercancel','lostpointercapture'])field.addEventListener(k,reset);
  // The motion setting also covers the optional showroom reveal and camera swings.
  $('help').addEventListener('click',()=>{if(!manual.open)manual.showModal()});
  $('closeHelp').onclick=()=>manual.close();
  manual.addEventListener('click',e=>{if(e.target===manual)manual.close()});
  if(document.fullscreenEnabled&&document.documentElement.requestFullscreen){
   full.hidden=false;
   full.addEventListener('click',async()=>{
    try{
     if(document.fullscreenElement)await document.exitFullscreen();
     else await document.documentElement.requestFullscreen()
    }catch{full.hidden=true}
   });
   document.addEventListener('fullscreenchange',()=>{
    full.setAttribute('aria-label',document.fullscreenElement?'Exit full screen':'Full screen')
   })
  }
  window.taxiShowroom=(element,taxi)=>{
   if(!active?.showroom)return false;
   try{return active.showroom(element,taxi)}catch(e){
    console.warn('Garage preview unavailable',e);
    element.classList.remove('turntable');element.width=700;element.height=346;element.removeAttribute('tabindex');element.setAttribute('role','img');return false
   }
  };
  return {render,resize(){active?.resize()},reset(){active?.reset()},loaded:()=>reader,
    boardingPace:r=>!classic&&r.hold>0&&r.boarding>0?.44/(2.05+.66*(r.boarding-1)):1}
 }
})();
