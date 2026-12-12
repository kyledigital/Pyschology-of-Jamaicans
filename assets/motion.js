// No stored preference means follow this device. A deliberate choice travels
// between the atlas, charts and arcade, including a tab restored from history.
window.islandMotion=(()=>{
 const pref=matchMedia('(prefers-reduced-motion: reduce)'),key='jamaica-pulse-motion';
 function current(){
  try{
   const choice=localStorage.getItem(key);
   if(choice==='on'||choice==='off')return choice==='on'
  }catch{}
  return !pref.matches
 }
 function bind(button,render){
  let enabled;
  const apply=on=>{enabled=on;render(on)};
  const refresh=()=>{const next=current();if(next!==enabled)apply(next)};
  button.addEventListener('click',()=>{
   const next=!enabled;
   try{localStorage.setItem(key,next?'on':'off')}catch{}
   apply(next)
  });
  pref.addEventListener('change',()=>{
   try{localStorage.removeItem(key)}catch{}
   apply(!pref.matches)
  });
  window.addEventListener('storage',e=>{if(e.key===key||e.key===null)refresh()});
  window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
  apply(current())
 }
 return {bind,current}
})();
