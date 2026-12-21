// Only the arcade is stored. All editorial and data requests stay online.
const version = 'patty-dash-v65-heroes';
const game = '/patty.html';
const pages=['patty','arcade','domino','riddim','lunch','taxi','tax','bank','driving-school'];
const files = [
 '/assets/parish.css','/assets/lj.svg',
 '/assets/yard-view.css','/assets/yard-view.js','/assets/yard-styles.webp','/assets/shelf/screen-style.jpg',
 '/assets/round-host.js','/assets/finds/anancy.svg','/alive/bobsled.html','/assets/ice/game.js','/assets/ice/track.js','/assets/ice/game.css','/assets/ice/tile.jpg','/alive/river-boss.html',...['banks.js','cover.jpg','crew.js','effects.js','game.css','game.js','spa.js','stops.js','water.js','world.js'].map(n=>'/assets/river/'+n),'/alive/signal-the-plane.html',...['tile.jpg','apron.js','fleet.js','shift.js','game.css'].map(n=>'/assets/tarmac/'+n),'/assets/jelly3d/asphalt.webp','/assets/jelly3d/bark.webp','/assets/jelly3d/boards.webp','/assets/jelly3d/brow.webp','/assets/jelly3d/coast.webp','/assets/jelly3d/curl0.webp','/assets/jelly3d/curl1.webp','/assets/jelly3d/fabric0.webp','/assets/jelly3d/fabric1.webp','/assets/jelly3d/fold0.webp','/assets/jelly3d/fold1.webp','/assets/jelly3d/gravel.webp','/assets/jelly3d/iris.webp','/assets/jelly3d/lash.webp','/assets/jelly3d/leaves.webp','/assets/jelly3d/skin0.webp','/assets/jelly3d/skin1.webp','/assets/jelly3d/timber.webp','/assets/jelly3d/visitor0.bin','/assets/jelly3d/visitor0.json','/assets/jelly3d/visitor1.bin','/assets/jelly3d/visitor1.json','/alive/jelly-king.html','/assets/jelly3d/stand.jpg',...['scene','produce','game','visitors'].map(n=>'/assets/jelly3d/'+n+'.js'),'/assets/jelly3d/game.css','/assets/doors.css','/assets/academy.css',...pages.flatMap(key=>[key==='patty'?game:'/alive/'+key+'.html','/assets/'+key+'.css','/assets/'+key+'.js']),
 '/alive/yeng-yeng.html','/alive/fight-night.html','/assets/duo/arcade.svg',
 '/alive/sheriff.html',...['sheriff.jpg','sheriff.css','sheriff.js','fair-audio.js','fair-samples.js','sheriff-room.js','copper-bay.js','suspects.js'].map(name=>'/assets/duo/'+name),
 ...['league.css','league.js','direct.js','boxers.js','route.js','match.js','game.css','hub.css','game.js','bike.js','streets.js','yeng-yeng.js','arena.js','fighter.js','fight-night.js','bike.jpg','ring.jpg'].map(name=>'/assets/duo/'+name),
 ...['shine','last-bus'].flatMap(key=>['/alive/'+key+'.html',...['.js','.css','-art.js'].map(ext=>'/alive/assets/'+key+ext)]),
 ...['pearl','dre','fitz'].map(name=>'/assets/images/cast/'+name+'.webp'),
 '/alive/catch.html','/assets/cove.css','/assets/cove.js','/assets/cove-view.js','/assets/cove-life.js','/assets/cove-crew.js',
 '/assets/almond-bay.jpg','/assets/blue-water.jpg','/assets/sanctuary.jpg',
 '/alive/market-rush.html','/alive/baton-dash.html','/assets/arcade-fruits.js','/assets/relay-track.js',
 ...['relay.js','relay-world.js','stadium.js','sprinters.js'].map(name=>'/assets/probox3d/'+name),
 ...['express.js','express-world.js','express-country.js','rally-props.js','sprint-car.js'].map(name=>'/assets/probox3d/'+name),
 '/assets/fonts/instrument-serif-latin-400-normal.woff2',
 '/assets/probox3d/instructor.js','/assets/probox3d/school-world.js',
 '/assets/market-rush.css','/assets/baton-dash.css',
 '/assets/playday.css','/assets/playday.js','/assets/market-rush.js','/assets/baton-dash.js',
 '/assets/fonts/ibm-plex-mono-latin-600-normal.woff2','/assets/driving-school-scene.js',
 '/alive/toll.html','/alive/potholes.html','/assets/rally.css','/assets/rally.js',
 '/assets/toll-drive.js','/assets/toll-scene.js','/assets/toll-officer.js','/assets/toll.css',
 '/assets/rally-cars.js','/assets/rally-scene.js','/assets/arcade-streets.js',
 '/assets/taxi-engine.js','/assets/taxi-input.js','/assets/taxi-scene.js','/assets/taxi-shops.js','/assets/taxi-motors.js',
 '/assets/taxi-routes.js','/assets/taxi-routes.css','/assets/taxi-garage.js','/assets/taxi-garage.css',
 ...['compact.css','horizon.js','greenery.js','kit.js','motors.js','people.js','road.js','scene.js','shops.js','showroom.js','traffic.js','view.js','vendor/three.module.js','vendor/three.core.js'].map(name=>'/assets/probox3d/'+name),
 '/assets/motion.js','/assets/arcade-nav.js','/assets/arcade-nav.css','/assets/arcade-touch.js','/assets/arcade-touch.css','/assets/offline.js',
 '/assets/fonts/dm-sans-latin-wght-normal.woff2','/assets/fonts/barlow-condensed-latin-900-normal.woff2'];
const villagePack = [
 "/yard-time.html",
 "/village-notes.html",
 "/assets/js/window.js",
 "/assets/css/window.css",
 "/assets/css/print.css",
 "/assets/fonts/ibm-plex-mono-latin-400-normal.woff2",
 "/assets/fonts/barlow-condensed-latin-800-normal.woff2",
 "/assets/fonts/barlow-condensed-latin-700-normal.woff2",
 "/assets/roots/artwork/cook.webp",
 "/assets/roots/artwork/garden.webp",
 "/assets/roots/artwork/griddle.webp",
 "/assets/roots/artwork/hammock.webp",
 "/assets/roots/artwork/mound.webp",
 "/assets/roots/artwork/pot.webp",
 "/assets/roots/artwork/rest.webp",
 "/assets/roots/artwork/river.webp",
 "/assets/roots/artwork/village3d.webp",
 "/assets/roots/edition.css",
 "/assets/roots/games.css",
 "/assets/roots/games.js",
 "/assets/roots/grove.js",
 "/assets/roots/hamlet.js",
 "/assets/roots/marbles.svg",
 "/assets/roots/records.js",
 "/assets/roots/stamp.js",
 "/assets/roots/stories.js",
 "/assets/roots/village.css",
 "/assets/roots/village.js",
 "/assets/roots/walker.bin",
 "/assets/roots/walker.js",
 "/assets/roots/walker.json"
];
for(const file of villagePack)if(!files.includes(file))files.push(file);
// Keep the illustrated pack optional. Save the whole game on a quiz visit
// so a random hand never depends on a partial set of cached cards.
files.push('/assets/finds/card-reply.js','/assets/finds/card-reply.css','/assets/finds/anancy.svg','/assets/finds/silk.js');
files.push(...["/assets/shelf/sun.svg","/assets/shelf/shelf.js","/assets/shelf/shelf.css","/assets/shelf/last-bus.svg","/assets/shelf/baton-dash.svg","/assets/shelf/patty.svg","/assets/shelf/fishing.svg","/assets/shelf/riddim.svg","/assets/shelf/toll.svg","/assets/shelf/domino.svg","/assets/shelf/shine.svg","/assets/shelf/lunch.svg","/assets/shelf/driving.svg","/assets/shelf/market-rush.svg","/assets/shelf/potholes.svg","/assets/shelf/tax.svg","/assets/shelf/bank.svg","/assets/shelf/screen-26.jpg","/assets/shelf/screen-31.jpg","/assets/roots/artwork/footsteps.jpg","/assets/shelf/screen-25.jpg","/assets/shelf/screen-1.jpg","/assets/roots/artwork/ring.webp","/assets/roots/artwork/voyage.webp","/assets/roots/artwork/dusk.webp","/assets/roots/artwork/estimate.webp","/alive/assets/land.webp"]);
const quiz=[
 '/assets/images/route-morning-720.webp',...['nia','dre','tash','roy','bev','kemar','miss-pearl'].map(name=>'/assets/images/cast/'+name+'.webp'),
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
// Keep the shelf visible offline. The hero games still need a connection.
for(const hero of ['nanny','sharpe','bogle','bustamante','garvey','gordon','manley']){
 files.push('/assets/roots/heroes/'+hero+'.webp','/assets/shelf/screen-hero-'+hero+'.jpg');
}
// Keep network slots free for the card being played. The entry page is
// a completion marker, so it is stored only when all its assets are ready.
async function savePack(cache,items,entry){
 const pending=items.filter(file=>file!==entry);
 const request=file=>new Request(file,{priority:'low',cache:/\.(js|css|html)$/.test(file)?'reload':'default'});
 async function next(){
  while(pending.length)await cache.add(request(pending.shift()));
 }
 await Promise.all([next(),next(),next()]);
 await cache.add(request(entry));
}
let pendingQuiz;
function saveQuiz(){
 if(!pendingQuiz)pendingQuiz=(async()=>{
  const cache=await caches.open(version);
  if(!await cache.match('/jamaican.html'))await savePack(cache,quiz,'/jamaican.html');
 })().finally(()=>{pendingQuiz=null});
 return pendingQuiz;
}
self.addEventListener('message',event=>{
 if(event.data==='save-yard-quiz')event.waitUntil(saveQuiz().catch(()=>{}));
});
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache = await caches.open(version);
 await savePack(cache,files,'/alive/arcade.html');
 // Keep a previously saved quiz playable throughout a version change.
 // Do not retire the old cache until the replacement hand is complete.
 if(await caches.match('/jamaican.html'))await saveQuiz();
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
 const offline=async err=>{
  const cache=await caches.open(version);
  const asset=page&&!files.includes(url.pathname)&&!inPack?game:url.pathname;
  const saved=await cache.match(asset)||(page&&inPack?await cache.match(game):undefined);
  if(!saved)throw err;
  return saved;
 };
 if(inPack&&r.destination==='image'){
  event.respondWith((async()=>{
   const cache=await caches.open(version);
   return await cache.match(url.pathname)||fetch(r);
  })());
  return;
 }
 event.respondWith(self.navigator.onLine===false?offline(new Error('Offline')):fetch(r).catch(offline));
});
