(()=>{
 const bell=document.querySelector('[data-crown]');
 if(!bell)return;
 async function refresh(){
  try{
   const r=await fetch('/api/yard-legends',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},body:'{"action":"count"}'});
   const {count}=await r.json();
   bell.textContent='♛ Defend Yuh Crown'+(count?' · '+count+' new':'');
  }catch{}
 }
 addEventListener('pageshow',refresh);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
})();
