(()=>{
 const key='jp-extra-stamp-1:yardtime';
 function display(){
  let stamped;
  try{stamped=localStorage.getItem(key)==='1'}catch{stamped=null}
  document.querySelectorAll('[data-stamp-link]').forEach(a=>{
   a.textContent=stamped===null?'Village · Saving off':stamped?'Village stamped · My passport':'My passport';
  });
  const status=document.getElementById('village-bonus');
  if(status)status.textContent=stamped===null?'Saving off':stamped?'Stamped':'Play to collect';
  const clear=document.getElementById('clear-village');
  if(clear)clear.hidden=!stamped;
 }
 document.getElementById('clear-village')?.addEventListener('click',()=>{
  try{localStorage.removeItem(key)}catch{}
  display();document.querySelector('#journeys a')?.focus();
 });
 addEventListener('yardstamp',e=>{
  if(e.detail!=='yardtime')return;
  try{localStorage.setItem(key,'1')}catch{}
  display();
 });
 addEventListener('storage',display);addEventListener('pageshow',display);
 display();
})();
