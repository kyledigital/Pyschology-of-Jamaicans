(()=>{
 const tabs=document.querySelectorAll('[data-street]');
 function change(){
  const chosen=location.hash==='#square'?'square':'rush';
  tabs.forEach(tab=>{
   const active=tab.dataset.street===chosen;
   tab.setAttribute('aria-pressed',String(active));
   document.getElementById(tab.dataset.street).hidden=!active
  });
 }
 for(const tab of tabs)tab.addEventListener('click',()=>{
  history.replaceState(null,'','#'+tab.dataset.street);change()
 });
 window.addEventListener('hashchange',change);
 change()
})();
