// Reuse the existing preferences button. Its consent handler and panel stay unchanged.
(() => {
 function prepare(){
   const pulse=document.querySelector('.fin-nav nav[aria-label="Browse topics"] a[href="/pulse.html"]');
   if(pulse&&!pulse.parentElement.querySelector('a[href="/tourism.html"]')){
     const link=document.createElement('a');
     link.href='/tourism.html';
     link.textContent='Tourism Pulse';
     if(location.pathname==='/tourism.html')link.setAttribute('aria-current','page');
     pulse.after(link);
   }
   const explore=document.querySelector('nav.lj-foot > div:first-child');
   for(const group of [explore,document.querySelector('.fin-nav nav[aria-label="Browse topics"] > div:first-child')]){
     const culture=group?.querySelector('a[href="/culture.html"]');
     if(culture&&!group.querySelector('a[href="/comedy.html"]')){
       const comedy=document.createElement('a');
       comedy.href='/comedy.html';
       comedy.textContent='Comedy';
       if(location.pathname==='/comedy.html')comedy.setAttribute('aria-current','page');
       culture.after(comedy);
     }
   }
   if(explore&&!explore.querySelector('a[href="/suggest.html"]')){
    const link=document.createElement('a');
    link.href='/suggest.html';link.textContent='Suggest an improvement';
    if(location.pathname==='/suggest.html')link.setAttribute('aria-current','page');
    explore.append(link);
   }
   const arcade=document.querySelector('#arcade-nav');
   const menu=document.querySelector('.fin-nav>.print-wrap');
   if(menu?.querySelector('.fin-search')&&!menu.querySelector('.day-doors')){
     const picks=document.createElement('nav');
     picks.className='day-doors';
     picks.setAttribute('aria-label','Shortcuts');
     picks.innerHTML='<a href="/events.html#list">What’s on</a><a href="/slang.html">Slang of the day</a><a href="/alive/#field-notes">Field Notes</a><a href="/find-opportunities.html">Job Board</a>';
     menu.querySelector('.fin-search').before(picks);
   }
   const custom=document.querySelector('link[href="/game-frame.css"]') && document.querySelector('body > header,body > #top');
   const bar=menu||arcade||custom;
   const button=document.querySelector('.lj-analytics > button');
   if(!bar || !button || bar.querySelector('.privacy-link,[title="Analytics settings"]'))return;
   const svg='<svg aria-hidden="true" width="19" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="M12 2 3.5 5v6c0 5 3.5 9 8.5 11 5-2 8.5-6 8.5-11V5Z"/><path d="m8.5 11.6 2.5 2.6 4.8-5"/></svg>';
   if(arcade){
     const style=document.createElement('style');
     style.textContent='#arcade-nav .privacy-link{box-sizing:border-box;display:grid;place-items:center;padding:0;margin:0;flex:0 0 44px;min-width:44px;min-height:44px;background:none;border:0;color:inherit;cursor:pointer}#arcade-nav .privacy-link svg{position:static;width:19px;height:21px}#arcade-nav:has(.privacy-link){gap:5px;padding-inline:6px}#arcade-nav:has(.privacy-link) .an-motion{min-width:0;font-size:12px;gap:3px}@media(max-width:374px){#arcade-nav:has(.privacy-link) .an-motion{font-size:10px}#arcade-nav:has(.privacy-link) .an-motion:before{display:none}}';
     document.head.append(style);
   }
   button.classList.add('privacy-link');
   button.setAttribute('aria-label','Analytics settings');
   button.title='Analytics settings';
   button.innerHTML=svg;
   if(custom){
     custom.classList.add('game-frame');
     const rank=custom.querySelector('#rank');
     if(rank)rank.setAttribute('aria-label','Rankings');
   }
   bar.append(button);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',prepare,{once:true});
 else prepare();
 window.addEventListener('load',prepare,{once:true});
})();
