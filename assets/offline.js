(async()=>{
 const status=document.getElementById('network');
 const tell=text=>{if(status)status.textContent=text};
 if(!('serviceWorker' in navigator))return tell('Online play only on this browser');
 const ready=()=>tell(navigator.onLine?'Ready offline on this device':'Offline · playing from this device');
 try{
  const old=await navigator.serviceWorker.getRegistration('/');
  if(!old||navigator.onLine)await navigator.serviceWorker.register('/patty-sw.js');
  await navigator.serviceWorker.ready;
  if(!status)return;
  const check=async()=>{
   try{
    if(await caches.match('/alive/arcade.html'))ready();
    else tell('Offline copy unavailable')
   }catch{tell('Offline copy unavailable')}
  };
  navigator.serviceWorker.addEventListener('controllerchange',check);
  window.addEventListener('online',check);window.addEventListener('offline',check);
  await check();
 }catch{tell('Offline copy unavailable')}
})();
