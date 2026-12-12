// Only the arcade is stored. All editorial and data requests stay online.
const version = 'patty-dash-v18-toll-guide';
const game = '/patty.html';
const pages=['patty','arcade','domino','riddim','lunch','taxi','tax','bank'];
const files = [...pages.flatMap(key=>[key==='patty'?game:'/alive/'+key+'.html','/assets/'+key+'.css','/assets/'+key+'.js']),
 '/alive/toll.html','/alive/potholes.html','/assets/rally.css','/assets/rally.js',
 '/assets/toll-drive.js','/assets/toll-scene.js','/assets/toll-officer.js','/assets/toll.css',
 '/assets/rally-cars.js','/assets/rally-scene.js','/assets/arcade-streets.js',
 '/assets/taxi-engine.js','/assets/taxi-input.js','/assets/taxi-scene.js','/assets/taxi-shops.js','/assets/taxi-motors.js',
 '/assets/taxi-routes.js','/assets/taxi-routes.css','/assets/taxi-garage.js','/assets/taxi-garage.css',
 '/assets/motion.js','/assets/arcade-nav.js','/assets/arcade-nav.css','/assets/offline.js',
 '/assets/fonts/dm-sans-latin-wght-normal.woff2','/assets/fonts/barlow-condensed-latin-900-normal.woff2'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache = await caches.open(version);
 await cache.addAll(files);
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('patty-dash-')&&key!==version)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const r=event.request, url=new URL(r.url);
 if(r.method!=='GET'||url.origin!==location.origin)return;
 const page=r.mode==='navigate';
 if(!page&&!files.includes(url.pathname))return;
 event.respondWith(fetch(r).catch(async err=>{
  const asset=page&&!files.includes(url.pathname)?game:url.pathname;
  const saved=await (await caches.open(version)).match(asset);
  if(!saved)throw err;
  return saved;
 }));
});
