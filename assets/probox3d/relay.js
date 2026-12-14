/* Load the real-time track locally. The canvas below is the original race
   and remains usable if WebGL is disabled or an older phone loses context. */
(()=>{
 const classic=window.relayScene;
 if(!classic||new URLSearchParams(location.search).has('classic'))return;
 window.relayScene=canvas=>{
  let view=null,old=null,last=null,abandoned=false;
  const next=document.createElement('canvas');next.id='stadium';next.setAttribute('aria-hidden','true');
  const stage=canvas.parentElement;
  canvas.after(next);
  const size=()=>{
   next.style.top=canvas.offsetTop+'px';next.style.height=canvas.offsetHeight+'px'
  };
  function fallback(error){
   if(abandoned)return;
   abandoned=true;view=null;
   stage.classList.remove('dimensional');next.remove();
   if(error)console.warn('Using the illustrated track.',error.message);
   if(last)draw(...last)
  }
  function draw(...args){
   last=args;
   if(view){
    try{view(...args)}catch(e){fallback(e)}
   }else{if(!old)old=classic(canvas);old(...args)}
  }
  const changed=new ResizeObserver(()=>{if(!abandoned){size();if(last)draw(...last)}});
  changed.observe(canvas);
  next.addEventListener('webglcontextlost',event=>{event.preventDefault();fallback(new Error('Lost WebGL context'))});
  Promise.all([import('./relay-world.js'),document.fonts.load('900 36px ANHead')]).then(([m])=>{
   if(abandoned)return;
   size();view=m.create(next);
   if(last)draw(...last);
   if(view)stage.classList.add('dimensional')
  }).catch(fallback);
  return draw
 }
})();
