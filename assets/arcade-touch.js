/* Touch, pen and keyboard can all share a screen. Keep native taps and page
   scrolling outside the play area, with no dependency on device detection. */
(()=>{
 'use strict';
 const page=document.documentElement,game=location.pathname.split('/').pop().split('.')[0];
 page.dataset.arcade=game;
 const mark=m=>{if(page.dataset.input!==m)page.dataset.input=m};
 mark(matchMedia('(pointer:coarse)').matches?'touch':'keys');
 document.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')mark('touch')},true);
 document.addEventListener('keydown',e=>{if(!e.metaKey&&!e.ctrlKey&&!e.altKey)mark('keys')},true);
 // Some browsers never dispatch a click for the second finger. Keep Pause
 // available while the first finger is still fishing, wiping, or accelerating.
 const pause=document.getElementById('pause');
 if(pause){
  let finger=null;
  pause.addEventListener('pointerdown',e=>{
   if(e.isPrimary||e.pointerType!=='touch'||pause.disabled||finger!==null)return;
   e.preventDefault();finger=e.pointerId;pause.setPointerCapture(finger)
  });
  const end=e=>{
   if(finger!==e.pointerId)return;
   finger=null;
   if(e.type==='pointerup'&&pause.contains(document.elementFromPoint(e.clientX,e.clientY))&&!pause.disabled)pause.click()
  };
  for(const k of ['pointerup','pointercancel','lostpointercapture'])pause.addEventListener(k,end)
 }
 // Only handles that are meant to be held are exempt from the native menu.
 for(const el of document.querySelectorAll('canvas,#stage,.pad,.runner,#action,#left,#right,#pause')){
  el.addEventListener('contextmenu',e=>{if(page.dataset.input==='touch'&&!e.target.closest('a'))e.preventDefault()})
 }
 if(game==='arcade'){
  const tabs=Array.from(document.querySelectorAll('[data-street]'));
  const area=document.querySelector('main');
  let point=null,skipUntil=0;
  area.addEventListener('pointerdown',e=>{
   skipUntil=0;
   if(e.pointerType==='mouse'||!e.isPrimary||!e.target.closest('.strip,.which')){point=null;return}
   point={id:e.pointerId,x:e.clientX,y:e.clientY}
  });
  area.addEventListener('pointercancel',()=>point=null);
  area.addEventListener('pointerup',e=>{
   if(!point||point.id!==e.pointerId)return;
   const dx=e.clientX-point.x,dy=e.clientY-point.y;point=null;
   // Immediately after a swipe some browsers omit the next synthetic click.
   const tab=e.target.closest('[data-street]');
   if(tab&&Math.hypot(dx,dy)<12){
    skipUntil=performance.now()+350;tab.click();return
   }
   if(Math.abs(dx)<Math.min(70,Math.max(40,innerWidth*.105))||Math.abs(dx)<Math.abs(dy)*1.5)return;
   skipUntil=performance.now()+450;
   const idx=tabs.findIndex(btn=>btn.getAttribute('aria-pressed')==='true');
   tabs[(idx+(dx>0?-1:1)+tabs.length)%tabs.length].click()
  });
  area.addEventListener('click',e=>{
   if(e.detail&&performance.now()<skipUntil){e.preventDefault();e.stopPropagation();skipUntil=0}
  },true);
  document.querySelector('.which').addEventListener('keydown',e=>{
   const i=tabs.indexOf(e.target);if(i===-1||!['ArrowLeft','ArrowRight'].includes(e.key))return;
   e.preventDefault();const next=tabs[(i+(e.key==='ArrowLeft'?-1:1)+tabs.length)%tabs.length];
   next.focus();next.click()
  })
 }
})();
