// One local index. Searches stay in this tab and aren't stored.
(()=>{
 const q=(s,root=document)=>root.querySelector(s),all=(s,root=document)=>[...root.querySelectorAll(s)];
 const mast=q('.masthead-inner')||q('body>header:has(#logo)');
 const topics=[
  ['Explore','Jamaica Alive','alive/','wetland','parishes places map town hospitals post office wildlife beach access villages forest land'],
  ['Explore','Worth a stop','alive/?collection=stops','alive/assets/stops/0.webp','famous landmarks monuments independence park emancipation park redemption song usain bolt history statues heritage'],
  ['Explore','Beach guide','alive/?pins=beaches','alive/assets/stops/15.webp','beaches seashore seven mile negril treasure beach swimming access coast'],
  ['Explore','Resort areas','alive/?pins=resorts','alive/assets/stops/5.webp','resorts places to stay Jamaica Tourist Board official hotel list holidays'],
  ['Explore','New developments','alive/?pins=build','alive/assets/stops/14.webp','projects stadium waterfront park construction portmore new buildings'],
  ['Explore','Field Notes · Kyle Hector','alive/#field-notes','assets/finds/anancy.svg','photography photos album journal stories'],
  ['Culture','Jamaica’s National Heroes','roots.html#heroes','assets/roots/heroes/nanny.webp','seven hero heritage history national heroes portraits'],
  ['Play','In Their Footsteps','heroes.html','assets/roots/artwork/footsteps.jpg','play games 3d national heroes role play bogle bustamante garvey sharpe manley nanny gordon'],
  ['Culture','Our Roots','roots.html','assets/roots/artwork/meal.webp','heritage museum history taino tools'],
  ['Culture','Out of many','heritage.html','assets/table/moore.webp','heritage ethnic origin 2011 census'],
  ['Culture',"Nanny of the Maroons",'roots.html#hero-nanny','assets/roots/heroes/nanny.webp','national hero heroes history queen nanny maroons'],
  ['Culture',"Samuel Sharpe",'roots.html#hero-sharpe','assets/roots/heroes/sharpe.webp','national hero heroes history sam sharpe christmas rebellion'],
  ['Culture',"Paul Bogle",'roots.html#hero-bogle','assets/roots/heroes/bogle.webp','national hero heroes history morant bay'],
  ['Culture',"George William Gordon",'roots.html#hero-gordon','assets/roots/heroes/gordon.webp','national hero heroes history morant bay'],
  ['Culture',"Marcus Mosiah Garvey",'roots.html#hero-garvey','assets/roots/heroes/garvey.webp','national hero heroes history first national hero unia'],
  ['Culture',"Norman Washington Manley",'roots.html#hero-manley','assets/roots/heroes/manley.webp','national hero heroes history premier independence constitution'],
  ['Culture',"Sir Alexander Bustamante",'roots.html#hero-bustamante','assets/roots/heroes/bustamante.webp','national hero heroes history first prime minister busta'],
  ['People','Find my MP','politics.html#portrait-book','populated','member parliament constituency representative politician parties politics government faces jlp pnp'],
  ['Daily','What life costs','life-costs.html','market-basket','basket price index inflation food cost of living bills'],
  ['Daily','Welfare & support','support.html','assets/images/family-street.svg','need help food shelter nowhere to sleep homeless PATH tuition school fees SLB student loan uniform social assistance relief benefits bursary grants money'],
  ['Daily','Life Toolkit','life-toolkit.html','assets/images/route-morning-720.webp','learn jamaica life toolkit next move training job money'],
  ['Daily','Find my next move','next-move.html','assets/images/jamaican-sport.svg','HEART NSTA portfolio practice career training sports creative trade business skills work'],
  ['Daily','Skills Jamaica needs','skills-jamaica.html','assets/images/skill-sun.svg','training apprenticeship official data labour trades logistics agriculture demand vacancies'],
  ['Daily','Find opportunities','find-opportunities.html','assets/images/skill-desk.svg','work vacancies employment remote Jamaica creative jobs paid media content'],
  ['Daily','Money & life decisions','money-life.html','assets/images/family-street.svg','monthly spending exercise budget calculator JSE forex investing debt bills'],
  ['Daily','Car costs','family.html#car-tool','assets/images/fuel-pump.svg','life toolkit car loan compare deposit insurance vehicle monthly payments interest'],
  ['Daily','Planning for a child','family.html#child-tool','assets/images/family-street.svg','life toolkit baby daycare childcare family child costs leave income nht housing'],
  ['Daily','Digital skills','next-move.html#portfolio','assets/images/route-morning-720.webp','practice brief portfolio creative digital skills'],
  ['Daily','Spot a scam','next-move.html#digital','assets/images/route-morning-720.webp','scam messages phishing bank safety'],
  ['Daily','Family guide','family.html','assets/images/family-street.svg','compare places areas where to live schools rent rentals commute bus buses routes fare travel childcare household housing budget greater portmore old harbour spanish town mona mandeville half way tree st catherine manchester'],
  ['Daily','Tax since 1962','tax-history.html','town-post','economy gct receipt income tax budget prime ministers'],
  ['Play','Island Arcade','alive/arcade.html','scene-baton-dash','games sports all games'],
  ['Culture','Who ran the year?','culture.html#decade','assets/images/years/2010.jpg','music culture dancehall reggae artists 2010 2025 songs vybz kartel spice popcaan shenseea koffee'],
  ['Culture','Jamaica’s Top 10','culture.html#music','jamaican-sound','music culture dancehall reggae artists eras spotify pop music songs chart'],
  ['Daily','Education & scholarships','people.html#lens-education','town-library','university study uwi utech heart school funding bursaries training'],
  ['Daily','Find an opportunity','opportunities.html','town-market','work jobs training start a business grants enterprise'],
  ['Daily','Water Watch','water.html','water','water supply reservoir mona tap climate rainfall'],
  ['Book','The Psychology of Jamaicans','book.html','cover','volume one kyle hector book chapters contents author'],
  ['Book','Read the excerpt','excerpt.html','book','look inside preview chapter 24 samples'],
  ['Book','Get the book','index.html#buy','author','buy order purchase volume one'],
  ['Daily','Calculate a market bill','market.html#list','stall','groceries produce estimate price per pound'],
  ['Daily','Supermarket prices','life-costs.html#food-ranking','grocers','food shops cheapest affordable rank'],
  ['Daily','Fuel prices','life-costs.html#fuel','fuel-pump','gas diesel petrol'],
  ['Daily','Seasonal fruit','market.html#season','mango','fruit season market'],
  ['Daily','Farm prices & help','opportunities.html#opportunities','stall','agriculture farm gate crop farmer'],
  ['Daily','Bus routes to school','people.html#lens-transport','assets/images/route-morning-720.webp','transport education student JUTC'],
  ['Daily','Household calculator','people.html#household','town','rent children home housing deposit childcare what if budget'],
  ['People','Mood Reader','people.html','around-town','news reactions country jobs trade migration'],
  ['People','Population','people.html#people','populated','birth death rate people numbers'],
  ['People','MP map','politics.html','populated','constituency boundaries parliament election results turnout'],
  ['People','National mood','politics.html#national-mood','town','voting favourability poll election political atmosphere'],
  ['People','Where to get help','politics.html#seat-actions','town-post','road repair services parliament local council'],
  ['People','Election Clock','politics.html#election-clock','town-library','voting date registration'],
  ['People','Election replay','politics.html#election-replay','populated','results count vote'],
  ['Explore','Harmony Beach Park','public-space.html','wetland','public space access montego bay'],
  ['Explore','Town guides','alive/?view=towns','town','places park hospital post office mandeville'],
  ['Explore','Road repairs','alive/?view=roads','roadworks','infrastructure pothole roads'],
  ['Explore','Wildlife & reefs','alive/?view=wild','doctor-bird','crocodile bird forest protection'],
  ['Explore','Crime figures','alive/?view=safety','town-post','safety rate'],
  ['Culture','What’s on · Events','events.html','events','entertainment activities outings this week'],
  ['Culture','Where to eat','market.html#eat','jamaica-plate','Jamaican food restaurant jerk lunch'],
  ['Culture','Carnival Signal','carnival-signal.html','jamaican-sport','kingston road march'],
  ['Culture','Slang of the Day','slang.html','assets/images/cast/miss-pearl.webp','patwa patois word daily language slang quiz'],
  ['Culture','Signal Decoder','decode.html','jamaican-yard','language situations culture'],
  ['Play','Red Light Shine','alive/shine.html','scene-shine','game wash wiper windscreen windshield devon house dunrobin car lights half way tree'],
  ['Play','Last Bus','alive/last-bus.html','scene-last-bus','game cards pack colour number transfer route'],
  ['Play','Market Rush','alive/market-rush.html','scene-market-rush','game fruit weigh scale'],
  ['Play','Baton Dash','alive/baton-dash.html','scene-baton-dash','game track sprint race relay'],
  ['Play','Catch a Living','alive/catch.html','assets/images/cast/pearl.webp','game fishing family sea marlin'],
  ['Play','Road Ready','alive/driving-school.html','assets/images/route-morning-720.webp','driving school practice game'],
  ['Play','One and Ready','alive/taxi.html','assets/images/route-morning-720.webp','game probox taxi traffic driving race fleet'],
  ['Play','Toll Patrol','alive/toll.html','roadworks','game police driving'],
  ['Play','Taíno daily life','yard-time.html?game=village','assets/roots/artwork/village3d.webp','taino jamaica history 3d cassava village pottery'],
  ['Play','Jamaica Bobsled','alive/bobsled.html','assets/ice/tile.jpg','bobsleigh winter race team ice sport sled arcade game'],
  ['Play','River Boss','alive/river-boss.html','assets/river/cover.jpg','bamboo raft river tour arcade game'],
  ['Play','Signal the Plane','alive/signal-the-plane.html','assets/tarmac/tile.jpg','3d airport planes flight tarmac ground crew gates shift game'],
  ['Play','Jelly King','alive/jelly-king.html','assets/jelly3d/stand.jpg','3d coconut roadside stand chop pour scoop bag serve arcade game'],
  ['Play','Pothole Dash','alive/potholes.html?lesson=1','roadworks','learn academy pothole driving civic game'],
  ['Play','Rim Rescue','alive/potholes.html','roadworks','game dodge potholes'],
  ['Play','One More Copy','alive/tax.html','town-post','game file tax papers'],
  ['Play','Next in Line','alive/bank.html','town','game bank queue'],
  ['Play','Patty Dash','patty.html','patty','game catch box juice'],
  ['Play','Riddim Recall','alive/riddim.html','jamaican-sound','music game'],
  ['Play','Domino Yard','alive/domino.html','jamaican-yard','game dominoes'],
  ['Play','Lunch Rush','alive/lunch.html','jamaica-plate','game lunch'],
  ['Play','Meet the Yard types','jamaican.html#crew','assets/images/cast/bev.webp','yardie portraits characters crew scenes nia dre tash roy bev kemar pearl'],
  ['Play','How Yardie are you?','jamaican.html','assets/images/cast/dre.webp','how jamaican are you yadie quiz game culture guess who music cards shabba toots tiger super cat yellowman history first prime minister miss lou ska old school games dandy shandy'],
  ['Play','Film night','jamaican.html#film','assets/images/yard/camera.jpg','quiz movie game cards jamaican cinema jimmy cliff'],
  ['Culture','Ask Anansi','index.html#ask-anansi','assets/finds/anancy.svg','anancy ansi spider tips help guide shortcuts mute chat chatbot'],
  ['Culture','Anancy’s finds','play.html#finds','assets/finds/anancy.svg','anansi spider discoveries easter egg nuggets stamps collection'],
  ['Play','Island Passport','play.html','journal','games stamps'],
  ...[
   ['Reggae Falls','reggae-falls','reggae-falls-560','St Thomas Johnson River'],
   ['Gordon Town','in-search-of-water','trail-480','St Andrew'],
   ['Ward Avenue, Mandeville','when-the-dust-settles','dust-480','Manchester'],
   ['YS Falls','the-weight-of-water','ys-falls-lightroom-480','St Elizabeth'],
   ['Mona Reservoir','mona-reservoir','mona-reservoir-640','St Andrew print'],
   ['Hanover coast','hanover-coast','hanover-coast-640','Hanover print']
  ].map(([name,id,image,terms])=>['Explore',name,'alive/#frame-'+id,'alive/assets/field-notes/'+image+'.webp','field notes photos '+terms+' '+id.replaceAll('-',' '),'Field Notes · Kyle Hector'])
 ];
 const urlPic=id=>id.startsWith('assets/')?'/'+id:({water:'/assets/images/mona-overhead-kyle-hector-720.webp',cover:'/assets/images/volume-1.jpg',author:'/assets/images/kyle-hector-signing-reader-view.jpg',book:'/assets/images/reading-room.jpg',events:'/assets/events-night.svg',journal:'/assets/play-journal.svg'}[id]||('/'+(/^(town|around|populated|roadworks|wetland|doctor|mango|stall)/.test(id)?'alive/assets/':'assets/images/')+id+'.svg'));
 // Share the editorial list only. Visitor queries and dynamic results stay private.
 window.islandDestinations=topics.map(([section,title,path,,words])=>({section,title,path,words}));
 if(!mast||!document.currentScript)return;
 const node=(tag,cl='',txt='')=>{const e=document.createElement(tag);e.className=cl;e.textContent=txt;return e};
 const lens='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 7 7"/></svg>';
 const trigger=node('button','iw-trigger');trigger.type='button';trigger.innerHTML=lens+'<span>Find</span>';trigger.setAttribute('aria-label','Find anything on the site');trigger.setAttribute('aria-haspopup','dialog');
 const tools=node('div','iw-tools'),control=q('.loop-control',mast);
 if(control)tools.append(control);
 else if(!q('#animation,.motion')&&window.islandMotion){
  const toggle=node('button','loop-control');toggle.type='button';
  toggle.setAttribute('aria-label','Background motion');
  window.islandMotion.bind(toggle,enabled=>{toggle.textContent=enabled?'Motion on':'Motion off';toggle.setAttribute('aria-pressed',String(enabled))});
  tools.append(toggle);
 }
 tools.append(trigger);
 mast.insertBefore(tools,q('.masthead-buy,#animation',mast));
 mast.classList.add('iw-on');
 const dialog=node('dialog','iw-search');
 dialog.setAttribute('aria-labelledby','iw-title');
 dialog.innerHTML=`<div class="iw-head"><h2 id="iw-title">Find it <em>fast.</em></h2><button type="button">Close</button></div>
 <label class="iw-field">${lens}<input type="search" aria-label="Search all pages and MPs" placeholder="Try a name, parish or topic" autocomplete="off" autofocus></label>
 <div class="iw-tabs" role="group" aria-label="Filter destinations"></div>
 <div class="iw-status" role="status"></div><div class="iw-hits"></div>`;
 document.body.append(dialog);
 const field=q('input',dialog), results=q('.iw-hits',dialog),tabs=q('.iw-tabs',dialog),status=q('.iw-status',dialog);
 let cat='All',requested=false,mpReady=false;
 const normal=s=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,' ').trim();
 const ignore=new Set(['a','my','find','me','the','where','is','for','to','how','of','get','do','i','an','in','are','can','and']);
 function paint(){
  const terms=normal(field.value).split(' ').filter(w=>w&&!ignore.has(w)).map(w=>w.length>4&&w.endsWith('s')?w.slice(0,-1):w);
  const found=topics.filter(([t,title,path,img,words])=>(cat==='All'||cat===t)&&terms.every(w=>normal(title+' '+words+' '+t).includes(w)));
  const quick=cat==='All'&&!terms.length,shown=quick?[found[0],topics.find(d=>d[1]==='Ask Anansi'),...found.slice(1,9)]:found;
  status.textContent=quick?'Start here':found.length?found.length+' match'+(found.length===1?'':'es'):'No match. Try a shorter name or another topic.';
  results.replaceChildren(...shown.map(([t,title,path,img,words,detail])=>{
   const a=node('a');a.href='/'+path;
   const picture=node('span','iw-pic');const pic=new Image();pic.loading='lazy';pic.alt='';pic.src=img.startsWith('alive/assets/')?'/'+img:urlPic(img);picture.append(pic);
   const copy=node('span');copy.append(node('small','',detail||t),node('b','',title));
   a.append(picture,copy);a.addEventListener('click',event=>{
     dialog.close();
     if(path.endsWith('#ask-anansi')&&!event.ctrlKey&&!event.metaKey&&document.querySelector('[data-ask-anansi]')){
       event.preventDefault();document.dispatchEvent(new Event('ask-anansi'));
     }
   });return a
  }));
  results.scrollTop=0;
  for(const b of tabs.children)b.setAttribute('aria-pressed',b.textContent===cat);
 }
 function addSeats(){
  const seats=window.JAMAICA_REPRESENTATIVES?.bySeat;
  if(!seats||mpReady)return;mpReady=true;
  for(const [seat,p] of Object.entries(seats))topics.push(['People',p.name,'politics.html?seat='+encodeURIComponent(seat)+'#map-district',p.portrait?.src||'populated','MP '+seat+' '+p.party,seat+' · '+p.party]);
  if(dialog.open)paint()
 }
 for(const name of ['All','Explore','Daily','People','Culture','Book','Play']){
  const b=node('button','',name);b.onclick=()=>{cat=name;field.value='';paint()};tabs.append(b)
 }
 function open(){
  if(!dialog.open){field.value='';cat='All';paint();dialog.showModal();field.focus()}
  if(window.JAMAICA_REPRESENTATIVES)addSeats();
  else if(!requested){
   requested=true;const s=node('script');s.src='/assets/js/atlas-jamaica-representatives.js';s.onload=addSeats;s.onerror=()=>{requested=false};document.head.append(s)
  }
 }
 trigger.onclick=open;field.oninput=paint;q('.iw-head button',dialog).onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{if(e.target===dialog&&!(dialog.getBoundingClientRect().top<=e.clientY&&e.clientY<=dialog.getBoundingClientRect().bottom))dialog.close()});
 document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
  if(e.key==='/'&&!q('dialog[open]')&&!e.target.closest('input,select,textarea,[contenteditable]')){e.preventDefault();open()}
  if(e.target===field&&e.key==='Enter'&&results.firstChild){e.preventDefault();results.firstChild.click()}
 });
 // Section jumps use the page's existing destinations.
 const up=node('button','iw-up','Top');up.hidden=true;up.type='button';up.setAttribute('aria-label','Back to the top');
 document.body.append(up);
 if(!q('#logo')&&!q('#start-screen')){
  const doc=document.documentElement;
  function progress(){up.hidden=scrollY<innerHeight*.95;up.style.setProperty('--done',Math.min(100,100*scrollY/Math.max(doc.scrollHeight-innerHeight,1))+'%')}
  addEventListener('scroll',progress,{passive:true});progress();
  up.onclick=()=>{q('a',mast).focus({preventScroll:true});scrollTo({top:0,behavior:window.islandMotion?.current()?'smooth':'instant'})}
 }
 const menu=q('.fg-index');
 if(menu){
  const art=['jamaican-sound','wetland','stall','scene-baton-dash'];
  all('a',menu).forEach((a,i)=>{
   const img=node('img','iw-cover');img.src=urlPic(art[i]);img.alt='';a.prepend(img);
   a.append(node('i','iw-num','0'+(i+1)))
  });menu.classList.add('iw-fold')
 }
 const artMenus=[
  ['.costs-links',['market-basket','fuel-pump','bread','stall','grocers']],
  ['.food-nav',['market-basket','mango','jamaica-plate','grocers','events']]
 ];
 for(const [selector,icons] of artMenus){
  const row=q(selector);if(!row)continue;
  row.classList.add('iw-artlinks');
  all('a',row).forEach((link,i)=>{
   if(!icons[i])return;const pic=new Image();pic.alt='';pic.src=urlPic(icons[i]);link.prepend(pic)
  })
 }
 const links={
  'market.html':['#season','scene-market-rush','Play Market Rush','Weigh fruit for six shoppers.','market-rush'],
  'culture.html':['#traditions','scene-baton-dash','Play Baton Dash','Time the handoff. Bring home gold.','baton-dash'],
  'public-space.html':['main','scene-fishing','Play Catch a Living','What happens if a family loses beach access?','catch']
 };
 const ticket=links[location.pathname.split('/').pop()];
 if(ticket){
  const [selector,art,title,copy,path]=ticket,anchor=q(selector);
  const a=node('a','iw-ticket'),image=new Image();image.src=urlPic(art);image.alt='';image.loading='lazy';
  const label=node('span');label.append(node('small','','Island Arcade · Game'),node('b','',title),node('span','',copy));
  a.append(image,label);a.href='/alive/'+path+'.html';if(selector==='main')anchor?.append(a);else anchor?.after(a);
 }
 const pane=q('#day-planner');
 if(pane){
  const active=()=>q('.week-bar button[aria-pressed=true]').dataset.spread;
  function draw(){
   const id=active();pane.dataset.view=id;
   if(id==='civic'){
    const link=q('a',pane);link.querySelector('img')?.remove();
    const stack=node('div','iw-bench');
    for(const [filename,name,year] of [['new/andrew-holness-2026','Andrew Holness',2026],['mark-golding','Mark Golding',2013]]){
     const f=node('figure'),pic=new Image();pic.alt=name+', archive photo from '+year;pic.src='/assets/portraits/'+filename+'.jpg';
     f.append(pic,node('figcaption','',name+' · '+year));stack.append(f)
    }link.prepend(stack);
    const credit=node('a','iw-proof','Archive photo credits');credit.href='politics.html#portrait-book';q('div:last-child',pane).append(credit)
   }
  }
  all('.week-bar button').forEach(b=>b.addEventListener('click',()=>{if(pane.dataset.view!==active())draw()}));draw()
 }
 const reduce=()=>!window.islandMotion?.current();
 function motion(){
  document.documentElement.classList.toggle('iw-still',reduce());
 }
 motion();
 const motionButton=q('.loop-control,#animation,.motion');
 if(motionButton)new MutationObserver(motion).observe(motionButton,{attributes:true,attributeFilter:['aria-pressed']});
 if('IntersectionObserver'in window){
  const watch=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){
   watch.unobserve(entry.target);
   if(!reduce()&&entry.target.animate)entry.target.animate([{opacity:.65,transform:'translateY(13px)'},{opacity:1,transform:'none'}],{duration:470,easing:'cubic-bezier(.2,.7,.23,1)'})
  }},{rootMargin:'0px 0px -4% 0px'});
  all('.iw-fold,.hub-water,.hub-beach,.front-pulse,.politics-feature,.why-here,.hub-price,.bench,.register-top,.seat-route,.water-cover,#rio-cobre,#traditions,#season,#agriculture,.album-spread,#food-ranking,#fuel,#market,#prices').forEach(el=>watch.observe(el))
 }
})();
