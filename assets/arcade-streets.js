(()=>{
 const tabs=document.querySelectorAll('[data-street]');
 function change(){
  const chosen=Array.from(tabs).find(tab=>'#'+tab.dataset.street===location.hash)?.dataset.street||'rush';
  tabs.forEach(tab=>{
   const active=tab.dataset.street===chosen;
   tab.setAttribute('aria-pressed',String(active));
   document.getElementById(tab.getAttribute('aria-controls')).hidden=!active
  });
 }
 for(const tab of tabs)tab.addEventListener('click',()=>{
  history.replaceState(null,'','#'+tab.dataset.street);change()
 });
 window.addEventListener('hashchange',change);
 change()
})();
