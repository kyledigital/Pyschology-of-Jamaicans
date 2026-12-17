// Short versions of the 15 illustrated stops in alive/data/stops.js.
// Keep the full atlas and its source notes one click away, off the home page payload.
(()=>{
 const panel=document.querySelector('#jamaica-alive .island-window');
 if (!panel) return;
 const stops=[
  ['emancipation-park','St. Andrew','Redemption Song','The two bronze figures at Emancipation Park are the work of Laura Facey.'],
  ['independence-park','St. Andrew','Statue Road','Basil Watson cast Usain Bolt’s victory pose in eight feet of bronze.'],
  ['heroes','Kingston','National Heroes Park','Horses once raced on the grounds of this memorial park.'],
  ['statue-of-the-rt-excellent-paul-bogle-morant-bay','St. Thomas','Paul Bogle monument','Edna Manley’s sculpture survived the 2007 fire at Morant Bay Courthouse.'],
  ['nonsuch','Portland','Nonsuch Caves','Beneath a former coconut plantation, limestone holds fossils from the sea.'],
  ['castleton','St. Mary','Castleton Gardens','Opened in 1862, the gardens stretch across both sides of the main road.'],
  ['seville-great-house-st-anns-bay','St. Ann','Seville Great House','One collection traces the lives of Taíno, African and European people here.'],
  ['falmouth-historic-district','Trelawny','Old Falmouth','Look up at the rooflines of a port town that dates back to the 1700s.'],
  ['sam-sharpe-monument','St. James','Sam Sharpe Square','Montego Bay’s old market square now bears the name of the man executed there in 1832.'],
  ['blenheim-bustamantes-birthplace','Hanover','Blenheim','Alexander Bustamante was born here. He became a National Hero during his lifetime.'],
  ['cast-iron-fountain','Westmoreland','Savanna-la-Mar','Look for eight pelicans, one above each arch of the fountain given to the town in 1887.'],
  ['black-river','St. Elizabeth','Black River','The Ramsar wetland and the national protected area have different boundaries.'],
  ['roxborough-norman-manleys-birthplace','Manchester','Roxborough','Norman Manley was born here in 1893. The old estate was called Roxbro Castle.'],
  ['may-pen-clock-tower','Clarendon','May Pen Clock Tower','The west face of the tower carries a message dated November 1918.'],
  ['portmore','St. Catherine','Portmore Resilience Park','Before it became a park, people here called this ground the Dust Bowl.']
 ];
 const tease=['Yuh know dis one?','Bet mi can show yuh one more.','Mi know a shortcut. Eight foot help.','Every parish have a story.','One more stop, then mi going home.'];
 const discovery=panel.querySelector('#isle-discovery'),jump=discovery.querySelector('a');
 const shuffle=panel.querySelector('#isle-shuffle'),map=panel.querySelector('.atlas-view');
 const label=panel.querySelector('#isle-caption');
 let order=[],day=-1,turn=0;
 function show(n,random){
  const [slug,parish,title,story]=stops[n];
  jump.href='/alive/?landmark='+slug;
  jump.querySelector('img').src='/alive/assets/stops/'+n+'.webp';
  jump.querySelector('small').textContent=(random?'Surprise stop':'Today’s find')+' · '+parish;
  jump.querySelector('strong').textContent=title;
  jump.querySelector('span span').textContent=story;
  discovery.querySelector('#isle-reply')?.remove();
  let muted=false;
  try{muted=localStorage.getItem('jp-anansi-quiet')==='1'}catch{}
  if(random&&!muted){
   const reply=document.createElement('div');
   reply.id='isle-reply';
   const spider=new Image(34,32);
   spider.alt='Anansi';spider.src='/assets/finds/anancy.svg';
   reply.append(spider,document.createTextNode(tease[(turn++)%tease.length]));
   discovery.append(reply);
  }
  discovery.classList.remove('alternate');
  if(random) requestAnimationFrame(()=>requestAnimationFrame(()=>discovery.classList.add('alternate')));
 }
 function next(){
  if(!order.length)order=stops.map((_,n)=>n).filter(n=>n!==day%stops.length);
  const n=order.splice(Math.floor(Math.random()*order.length),1)[0];
  show(n,true);
  if(!order.length&&n!==day%stops.length)order.push(day%stops.length);
 }
 // Same central-island solar approximation as Jamaica Alive. Lights are illustrative.
 function update(){
  const local=new Date(Date.now()-5*36e5),year=local.getUTCFullYear();
  const date=Math.floor(+local/86400000);
  if(day!==date){day=date;order=[];show(day%stops.length,false)}
  const a=Math.PI*2*(date*86400000-Date.UTC(year,0,1))/(Date.UTC(year+1,0,1)-Date.UTC(year,0,1));
  const dec=.006918-.399912*Math.cos(a)+.070257*Math.sin(a)-.006758*Math.cos(2*a)+.000907*Math.sin(2*a)-.002697*Math.cos(3*a)+.00148*Math.sin(3*a);
  const eq=229.18*(.000075+.001868*Math.cos(a)-.032077*Math.sin(a)-.014615*Math.cos(2*a)-.040849*Math.sin(2*a));
  const lat=18.15*Math.PI/180,half=4*Math.acos(Math.cos(90.833*Math.PI/180)/Math.cos(lat)/Math.cos(dec)-Math.tan(lat)*Math.tan(dec))*180/Math.PI;
  const dark=Math.abs(local.getUTCHours()*60+local.getUTCMinutes()-(720+4*77.3-eq-300))>=half;
  panel.classList.toggle('after-sunset',dark);
  if(dark&&!map.querySelector('.isle-light')){
   for(const [x,y] of [[18,21],[28,19],[37,21],[46,27],[79,41],[38,58],[52,53],[60,57],[69,58],[72,62],[74,60],[83,63]]){
    const light=document.createElement('i');
    light.className='isle-light';light.style.left=x+'%';light.style.top=y+'%';
    map.append(light)
   }
  }else if(!dark)map.querySelectorAll('.isle-light').forEach(light=>light.remove());
  label.textContent=(dark?'Night':'Day')+' illustration · approximate pins';
 }
 update();
 shuffle.addEventListener('click',next);shuffle.hidden=false;
 let timer;
 const observe=()=>{
  clearInterval(timer);
  if(!document.hidden){update();timer=setInterval(update,60000)}
 };
 document.addEventListener('visibilitychange',observe);
 observe();
})();
