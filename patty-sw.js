// Only the arcade is stored. All editorial and data requests stay online.
const version = 'patty-dash-v32-yard-story';
const game = '/patty.html';
const pages=['patty','arcade','domino','riddim','lunch','taxi','tax','bank','driving-school'];
const files = [...pages.flatMap(key=>[key==='patty'?game:'/alive/'+key+'.html','/assets/'+key+'.css','/assets/'+key+'.js']),
 ...['shine','last-bus'].flatMap(key=>['/alive/'+key+'.html',...['.js','.css','-art.js'].map(ext=>'/alive/assets/'+key+ext)]),
 '/alive/catch.html','/assets/cove.css','/assets/cove.js','/assets/cove-view.js','/assets/cove-life.js','/assets/cove-crew.js',
 '/assets/almond-bay.jpg','/assets/blue-water.jpg','/assets/sanctuary.jpg',
 '/alive/market-rush.html','/alive/baton-dash.html','/assets/arcade-fruits.js','/assets/relay-track.js',
 '/assets/market-rush.css','/assets/baton-dash.css',
 '/assets/playday.css','/assets/playday.js','/assets/market-rush.js','/assets/baton-dash.js',
 '/assets/fonts/ibm-plex-mono-latin-600-normal.woff2','/assets/driving-school-scene.js',
 '/alive/toll.html','/alive/potholes.html','/assets/rally.css','/assets/rally.js',
 '/assets/toll-drive.js','/assets/toll-scene.js','/assets/toll-officer.js','/assets/toll.css',
 '/assets/rally-cars.js','/assets/rally-scene.js','/assets/arcade-streets.js',
 '/assets/taxi-engine.js','/assets/taxi-input.js','/assets/taxi-scene.js','/assets/taxi-shops.js','/assets/taxi-motors.js',
 '/assets/taxi-routes.js','/assets/taxi-routes.css','/assets/taxi-garage.js','/assets/taxi-garage.css',
 '/assets/motion.js','/assets/arcade-nav.js','/assets/arcade-nav.css','/assets/offline.js',
 '/assets/fonts/dm-sans-latin-wght-normal.woff2','/assets/fonts/barlow-condensed-latin-900-normal.woff2'];
// Keep the illustrated pack optional. Save the whole game on a quiz visit
// so a random hand never depends on a partial set of cached cards.
const quiz=[
 '/assets/yard-more.js',
 '/assets/schoolyard.js',
 ...Array.from({length:9},(_,i)=>'/assets/images/schoolyard/'+i+'.jpg'),
 ...Array.from({length:9},(_,i)=>'/assets/images/crew/'+i+'.jpg'),
 ...'bolt shelly elaine bob sean shaggy grace peter roje'.split(' ').map(x=>'/assets/images/yard/'+x+'.jpg'),
 '/jamaican.html','/assets/css/print.css','/assets/css/window.css','/assets/js/window.js',
 '/assets/loops.css','/assets/loops.js','/assets/jamaican-bank.js','/assets/yard.css','/assets/yard.js','/assets/yard-clues.js',
 ...['barlow-condensed-latin-700','barlow-condensed-latin-800','instrument-serif-latin-400','ibm-plex-mono-latin-400'].map(x=>'/assets/fonts/'+x+'-normal.woff2'),
 ...['sound','food','road','sport','arts','yard'].map(x=>'/assets/images/jamaican-'+x+'.svg'),
 ...'toots shabba sister-nancy jimmy-cliff yellowman super-cat miss-lou u-roy koffee tiger lady-saw king-tubby camera millie-small marcia-griffiths spice harder dancehall-queen sprinter ghetta-life rockers smile-orange'.split(' ').map(x=>'/assets/images/yard/'+x+'.jpg')
];
self.addEventListener('message',event=>{
 if(event.data!=='save-yard-quiz')return;
 event.waitUntil((async()=>{
   const cache=await caches.open(version);
   if(!await cache.match('/jamaican.html'))await cache.addAll(quiz);
 })().catch(()=>{}))
});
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
 const inPack=quiz.includes(url.pathname);
 if(!page&&!files.includes(url.pathname)&&!inPack)return;
 event.respondWith(fetch(r).catch(async err=>{
  const cache=await caches.open(version);
  const asset=page&&!files.includes(url.pathname)&&!inPack?game:url.pathname;
  const saved=await cache.match(asset)||(page&&inPack?await cache.match(game):undefined);
  if(!saved)throw err;
  return saved;
 }));
});
