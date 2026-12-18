(() => {
'use strict';
const $=id=>document.getElementById(id), all=sel=>[...document.querySelectorAll(sel)];
const {sites,forest,bird}=window.ALIVE, {parishes,mountains,lights}=window.ISLAND;
const short=matchMedia('(max-width:760px)'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const root=document.body, world=$('world'),sea=$('waters'),sheet=$('sheet'),story=$('detail');
const svg='http://www.w3.org/2000/svg', clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const xy=([lon,lat])=>[(lon+78.5)*640,(18.65-lat)*610];
const parishPaths=new Map(),pins=new Map();
const point=id=>xy(sites[id].geometry.coordinates);
let book,field,guide,mapGuide,ready=false,mapMoved=false;
let motion=!reduced.matches,level='land',selected='',clock='auto',center=[768,328],zoom=1,scale=1;
const timeFmt=new Intl.DateTimeFormat('en-US',{timeZone:'America/Jamaica',hour:'numeric',minute:'2-digit'});
const links=sources=>sources.map(([name,url,date])=>'<a href="'+url+'" target="_blank" rel="noopener">'+name+'</a><small>'+date+'</small>').join('');
const refs=sources=>'<details class="sources"><summary>How we know</summary>'+links(sources)+'</details>';
const notes={
 land:['Choose a landmark or explore a parish.','<strong>Land &amp; Water</strong><div class="swatch">Coast <i></i> Highlands</div><span>Pale blue lines trace selected rivers.</span>'],
 living:['Tap parish counts for nature stops. Shading shows 2021 tree cover.','<strong>Land classed as tree cover · ESA 2021</strong><div class="swatch">Less <i></i> More</div><button data-special="forest">How much is forest?</button><button data-guide="wild">Meet the wildlife</button>'],
 protect:['Look for the park outline and wetland marker.','<strong>Gold outline · National park</strong><button data-special="protected">Explore protected places</button>'],
 live:['See where people have built towns.','<strong>Red areas · More built-up land</strong><span>ESA 2021 · Buildings and roads</span><button data-place="spanish">Explore the hospital</button><button data-guide="towns">Find local services</button>'],
 change:['Follow repairs, housing and openings.','<strong>Building work and handovers</strong><button data-special="projects">See what’s changing</button>']
};
function updateMotion(){
 root.classList.toggle('still',!motion);root.classList.toggle('play-requested',motion && reduced.matches);
 $('motion').setAttribute('aria-pressed',String(motion));$('motion').setAttribute('aria-label','Atmospheric motion');
 $('motion').lastElementChild.textContent=motion?'Motion on':'Motion off';
 field?.control();
 $('motion-mark').setAttribute('d',motion?'M9 8v8m6-8v8':'M10 7l6 5-6 5z');
}
islandMotion.bind($('motion'),on=>{motion=on;updateMotion()});
// NOAA fractional-year approximation. Jamaica uses UTC−5. Centre of the island, not an observed weather feed.
function daylight(now){
 const date=new Date(now.getTime()-5*36e5),yr=date.getUTCFullYear();
 const d=Math.floor((date-Date.UTC(yr,0,1))/86400000);
 const a=Math.PI*2*d/(new Date(Date.UTC(yr,1,29)).getUTCMonth()===1?366:365);
 const dec=.006918-.399912*Math.cos(a)+.070257*Math.sin(a)-.006758*Math.cos(2*a)+.000907*Math.sin(2*a)-.002697*Math.cos(3*a)+.00148*Math.sin(3*a);
 const eq=229.18*(.000075+.001868*Math.cos(a)-.032077*Math.sin(a)-.014615*Math.cos(2*a)-.040849*Math.sin(2*a));
 const lat=18.15*Math.PI/180,hour=Math.acos(Math.cos(90.833*Math.PI/180)/Math.cos(lat)/Math.cos(dec)-Math.tan(lat)*Math.tan(dec))*180/Math.PI;
 const noon=720+4*77.3-eq-300,minutes=date.getUTCHours()*60+date.getUTCMinutes();
 const label=m=>timeFmt.format(new Date(Date.UTC(yr,0,d+1,5,Math.round(m))));
 return {twilight:Math.abs(minutes-noon)<4*hour+45,day:Math.abs(minutes-noon)<4*hour,rise:label(noon-hour*4),set:label(noon+hour*4)};
}
function renderTime(){
 const now=new Date(),sun=daylight(now),mode=clock==='auto'?(sun.day?'day':sun.twilight?'dusk':'night'):clock;
 root.classList.toggle('dusk',mode!=='day');root.classList.toggle('night',mode==='night');
 $('jamaica').textContent=timeFmt.format(now);
 const text=mode[0].toUpperCase()+mode.slice(1);
 $('time').lastElementChild.textContent=text;
 $('time').setAttribute('aria-label','Change time of day, '+text+(clock==='auto'?', automatic':' preview'));
 $('time').firstElementChild.innerHTML=mode!=='day'?'<path d="M20.4 15.5A9.5 9.5 0 018.8 3.2 9.5 9.5 0 1020.4 15.5Z"/>':'<circle cx="12" cy="12" r="5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M3 3l3 3m12 12 3 3M3 21l3-3M18 6l3-3"/>';
}
renderTime();setInterval(renderTime,30000);
const c=$('lights').getContext('2d');c.scale(1.5,1.5);
for(const [x,y] of lights){
 const glow=c.createRadialGradient(x,y,0,x,y,10);
 glow.addColorStop(0,'#ffefa3');glow.addColorStop(.18,'#ffb044ed');glow.addColorStop(1,'#f8891800');
 c.fillStyle=glow;c.fillRect(x-10,y-10,20,20);c.fillStyle='#fffada';c.fillRect(x-1,y-1,2.3,2.3);
}
for(const parish of parishes){
 const path=document.createElementNS(svg,'path');path.setAttribute('d',parish.d);
 path.classList.add('parish');path.dataset.parish=parish.name;
 path.addEventListener('pointermove',e=>{
   if(e.pointerType==='touch'||e.buttons)return;path.classList.add('intent');
   const rect=sea.getBoundingClientRect(),tip=$('locator');
   tip.textContent=parish.name;tip.hidden=false;
   tip.style.left=clamp(e.clientX-rect.left+12,4,rect.width-tip.offsetWidth-6)+'px';
   tip.style.top=e.clientY-rect.top-36+'px';
 });
 path.addEventListener('pointerleave',()=>{path.classList.remove('intent');$('locator').hidden=true});
 $('outlines').append(path);parishPaths.set(parish.name,path);
}
$('park').setAttribute('d',mountains);
for(const [id,s] of Object.entries(sites)){
 const pin=document.createElement('button'),[x,y]=point(id);
 pin.className='pin';pin.dataset.place=id;pin.style.left=x+'px';pin.style.top=y+'px';
 pin.setAttribute('aria-label',s.tag+' · '+s.place);
 pin.innerHTML='<img alt="" src="assets/'+s.icon+'.svg"><span>'+s.tag+'<small hidden>'+s.statusLine+'</small></span>';
 $('marks').append(pin);pins.set(id,pin);
}
const home=()=>{mapMoved=false;panMode(false);center=[768,328];zoom=1;drawCamera()};
function drawCamera(){
 const w=sea.clientWidth,h=sea.clientHeight;
 const base=Math.min(w/1536,(h-(short.matches?(story.hidden?120:20):86))/616);
 scale=base*zoom;
 const cx=w*.5,cy=h*(short.matches?.51:.54);
 if(zoom===1)center=[768,328];
 else center=[clamp(center[0],50,1490),clamp(center[1],55,605)];
 world.style.transform='translate('+(cx-center[0]*scale)+'px,'+(cy-center[1]*scale)+'px) scale('+scale+')';
 world.style.setProperty('--inv',1/scale);
 root.classList.toggle('zoomed',zoom>1);
 if(zoom===1)panMode(false);
 $('minus').disabled=zoom<=1;$('plus').disabled=zoom>=5;
 for(const [id,pin] of pins){
   const [x,y]=point(id),a=cx+(x-center[0])*scale,b=cy+(y-center[1])*scale;
   const clip=zoom>1&&(a<26||a>w-26||b<48||b>h-6);
   pin.hidden=clip;
   pin.tabIndex=clip?-1:0;
   pin.classList.toggle('tight',w<710);
   pin.classList.toggle('quiet',zoom>1&&selected!==id&&!(selected==='projects'&&root.dataset.project===id));
 }
 mapGuide?.sync({w,h,cx,cy,center,scale,zoom});
}
new ResizeObserver(drawCamera).observe(sea);
let drag,swiped=false;
const camera=$('camera');
function panMode(on){
 root.classList.toggle('pan-mode',on);
 $('move-map').setAttribute('aria-pressed',String(on));
 $('move-map').textContent=on?'Done':'Move map';
 if(!on){drag=null;root.classList.remove('instant')}
}
$('move-map').onclick=()=>panMode(!root.classList.contains('pan-mode'));

camera.onpointerdown=e=>{
 if(!root.classList.contains('pan-mode')||e.target.closest('button')||e.button!==0||drag)return;
 swiped=false;drag={x:e.clientX,y:e.clientY,pos:center.slice(),id:e.pointerId};
};
camera.onpointermove=e=>{
 if(e.pointerId!==drag?.id)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!swiped&&Math.hypot(dx,dy)<7)return;
 swiped=true;$('locator').hidden=true;
 if(zoom===1)return;
 camera.setPointerCapture(e.pointerId);root.classList.add('instant');
 mapMoved=true;center=[drag.pos[0]-dx/scale,drag.pos[1]-dy/scale];drawCamera();
};
function endDrag(e){if(e.pointerId===drag?.id){drag=null;root.classList.remove('instant');route();setTimeout(()=>swiped=false,80)}}
window.addEventListener('pointerup',endDrag);window.addEventListener('pointercancel',endDrag);
$('plus').onclick=()=>{mapMoved=true;zoom=Math.min(5,zoom*1.6);drawCamera()};
$('minus').onclick=()=>{mapMoved=true;zoom=Math.max(1,zoom/1.6);drawCamera()};
$('reset').onclick=()=>{closeStory();home()};
// Decorative wisps follow a few illustrated rooftops. They are not measured emissions.
for(const [x,y] of lights.filter((_,i)=>i%29===0)){
  const puff=document.createElement('div');puff.className='town-life';puff.style.cssText='left:'+x+'px;top:'+(y-10)+'px;--delay:-'+(x%42)/10+'s';
  puff.innerHTML='<i></i><i></i><i></i>';$('marks').append(puff);
}
function showLayer(next,override){
 level=next;root.dataset.layerActive=level;
 all('[data-layer]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.layer===level)));
 const cover=$('cover'),art=override||(level==='living'?'trees':level==='live'?'towns':'');
 world.style.setProperty('--cut','0%');$('cut').hidden=true;cover.classList.remove('scrub');if(art){
   const src='assets/'+art+'.webp';
   if(cover.getAttribute('src')!==src||cover.hidden){
    cover.classList.remove('reveal');cover.hidden=false;
    cover.onload=()=>{if(cover.getAttribute('src')===src)requestAnimationFrame(()=>cover.classList.add('reveal'))};
    cover.onerror=()=>{cover.hidden=true;$('map-key').textContent='Layer unavailable. Showing terrain.';if(root.classList.contains('touring'))$('field-label').textContent='Layer unavailable. Showing terrain.';};cover.src=src;
   }else if(cover.complete && cover.naturalWidth)cover.classList.add('reveal');else cover.onload=()=>cover.classList.add('reveal');
 }else{cover.onload=null;cover.classList.remove('reveal')}
 $('bird-pin').hidden=level!=='living';
 $('hint').textContent=notes[level][0];$('map-key').innerHTML=notes[level][1];
 if(level==='living'){
   const sweep=document.createElement('label');
   sweep.className='sweep';
   sweep.innerHTML='Terrain <input type="range" id="sweep" min="0" max="100" step="1" value="100" aria-label="Compare terrain and tree cover" aria-valuetext="Tree cover only"> Trees';
   $('map-key').insertBefore(sweep,$('map-key').querySelector('button'));
   $('sweep').oninput=e=>{
     const v=Number(e.target.value);cover.classList.add('scrub');
     world.style.setProperty('--cut',(100-v)+'%');$('cut').hidden=v===0||v===100;
     e.target.setAttribute('aria-valuetext',v===0?'Terrain only':v===100?'Tree cover only':'Tree cover to left of divider. Terrain to right.');
   };
 }
 $('status').textContent=notes[level][0];
 mapGuide?.sync();
 for(const [id,pin]of pins){
   pin.classList.toggle('secondary',level!=='land'&&!sites[id].layers.includes(level));
   pin.querySelector('small').hidden=level!=='change';
 }
}
for(const b of all('[data-layer]'))b.onclick=()=>{
 if(['protect','change'].includes(b.dataset.layer)){
  special(b.dataset.layer==='protect'?'protected':'projects');reveal();return
 }
 if(selected&&!sites[selected]?.layers.includes(b.dataset.layer))closeStory();
 showLayer(b.dataset.layer);route();
 if(sites[selected])renderPlace(selected,false);
};
function openStory(key,html,focus=true){
 mapMoved=false;panMode(false);
 queueMicrotask(route);

 if(key!=='tour')field.leave();
 if(key!=='explore')guide?.clear();
 selected=key;story.hidden=false;$('locator').hidden=true;
 mapGuide?.sync();
 root.classList.add('with-story');root.classList.toggle('park-on',key==='holywell'||key==='protected');
 $('content').innerHTML=html;
 $('content').insertAdjacentHTML('beforeend','<button type="button" class="copy-view crumb">Copy this view</button>');
$('content').scrollTop=0;
 for(const [name,path] of parishPaths)path.classList.toggle('selected',key===name);
 for(const [id,b] of pins)b.setAttribute('aria-pressed',String(id===key));
 if(focus){
 $('close-story').focus({preventScroll:true});
 if(ready&&!sheet.open)reveal()
}
$('content').insertAdjacentHTML('beforeend','<div class="exit-line"><button data-island>Back to island</button><a href="#places">Browse places</a></div>');
 $('status').textContent=$('content').querySelector('h2')?.textContent||'';
}
let returnItem;
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a,path');
 if(el&&!sheet.open&&!el.closest('#detail') && (!selected || el.closest('#places')))returnItem=el
},true);
function closeStory(){
 panMode(false);
 const had=!!selected;

 queueMicrotask(route);
 guide?.clear();
 const back=selected==='tour'?$('journey'):pins.get(selected);field.leave();
 story.hidden=true;selected='';$('content').replaceChildren();
 root.classList.remove('with-story','park-on');
 for(const p of parishPaths.values())p.classList.remove('selected');
 for(const b of pins.values())b.setAttribute('aria-pressed','false');
 home();
 if(had){
 const el=returnItem?.isConnected && returnItem.offsetWidth ? returnItem : (back||$('browse-map'));
 el.focus({preventScroll:true});el.scrollIntoView({block:'nearest',behavior:'instant'});returnItem=null
}
}
$('close-story').onclick=closeStory;
const rootLink='<button class="crumb" data-island>Jamaica</button>';
const listItem=id=>'<button class="place-row" data-place="'+id+'"><img alt="" src="assets/'+sites[id].icon+'.svg"><span>'+sites[id].place+'<small>'+sites[id].parish+' · '+sites[id].statusLine+'</small></span></button>';
function showParish(name){
 if(!parishPaths.has(name))return;
 const box=parishPaths.get(name).getBBox();
 const ids=Object.keys(sites).filter(id=>sites[id].parish===name||sites[id].also===name);
 openStory(name,rootLink+'<div class="stamp">Parish guide</div><h2>'+name+'</h2>'+
 book.parish(name)+(ids.length?'<h3>On the map</h3>'+ids.map(listItem).join(''):'')+guide.parish(name)+
 '<p class="caption">The gold tint shows the parish. This is a partial guide to Jamaica.</p><button class="crumb" data-open="info">About these boundaries</button>');
 center=[box.x+box.width/2,box.y+box.height/2];zoom=name==='Kingston'?5:short.matches?3.6:2.9;drawCamera();
}
const coast = id => GUIDE.beaches.find(record=>record.id===(id==='harmony'?'park':id));
const coastButton=id=>'<button class="action" data-open="beach" data-record="'+coast(id).id+'">Check entrance &amp; access</button>';
const placeTrail = ['holywell','morass','winnifred','bob','harmony','spanish'];
const more = {
 holywell:['morass','winnifred'],winnifred:['bob','harmony'],bob:['winnifred','harmony'],
 harmony:['winnifred','bob'],morass:['holywell','winnifred'],spanish:['harmony','holywell']
};
function bookends(id){
 return '<h3>'+(id==='holywell'||id==='morass'?'Follow the water':id==='spanish'?'More project stories':'Compare the coast')+'</h3>'+more[id].map(listItem).join('')
}
const board=[
 ['harmony','May 2021','Park opened','Nov 2025','Reopening announced','The operator announced a return after the hurricane. Today’s conditions are unverified.','Public space','Open',sites.harmony.sources.slice(1)],
 ['lots','15 Apr 2026','Serviced lots','34 recipients','Handover recorded','The handover covers land. Finished homes are unverified.','Housing','Delivered',[GUIDE.lots.source]],
 ['bob','30 Sep 2026','Road announced','Start date','Unverified','A road and lifeguard stations were announced. No completion record here.','Beach access','Announced',[sites.bob.locator]],
 ['holywell','3 Oct 2026','Funding agreed','Repaired trails','Unverified','The agreement covers several sites. Completion at Holywell is unverified.','Forest repairs','Funded',[sites.holywell.sources[3]]],
 ['spanish','Aug 2026','45% complete','Sep 2026','59% complete','A separate SERHA page reports 70% but gives no date. The handover date remains unverified.','Hospital wing','Building',[sites.spanish.sources[1],sites.spanish.sources[2]]],
 ['water','End 2026','Earlier target','May 2027','Revised target','The dates are targets for the plant. First delivery to taps is unverified.','Water','Building',[
 ['Ministry · 2025 address, p. 13','https://megid.gov.jm/wp-content/uploads/2021/11/Matthew-Samuda-SD-2025-Final-designed.pdf#page=13','27 May 2025'],
 ['Finance Ministry · interim report, p. 45','https://www.mof.gov.jm/wp-content/uploads/Fiscal-Policy-Paper-FY-2026-27-Interim-Report-As-Presented-002.pdf#page=45','Nov 2026']]]
];
const recent=[
 ['stadium','1962','Stadium built','8 Dec 2026','Plans reported','The ministry outlined a redevelopment for the National Stadium. Its construction timetable is a target. No handover is confirmed here.','Stadium','Planned',[['stadium','23 Aug 2022'],['redevelopment','8 Dec 2026']],'National Stadium, Independence Park','St. Andrew','independence-park'],
 ['portmore','Earlier','Dust Bowl','11 Dec 2026','Limited access','Some features opened for evening visits while construction continued. Full opening still needs confirmation.','Portmore park','Partial opening',[['sc','11 Dec 2026']],'Portmore Resilience Park','St. Catherine','portmore'],
 ['harbour','Segment two','Planning','24 Jul 2026','Agreement signed','Funding supports feasibility studies and design work on segment two. This does not confirm construction or a public opening.','Waterfront','Design funding',[['harbour','24 Jul 2026']],'Kingston Harbour Walk','Kingston']
];
for(const r of recent){
 r[8]=r[8].map(([id,date])=>[...window.PARISH_BOOK.links[id],date]);board.push(r)
}
function changes(key){
 const row=board.find(d=>d[0]===key)||board[0];
 const [id,when,from,then,to,detail,topic,status,sources]=row;
 const s=sites[id],place=s?.place||row[9]||(id==='lots'?'Cherry Gardens':'Rio Cobre plant'),area=s?.parish||row[10]||'St. Catherine';
 const tabs=board.map(([k,,,,,,topic])=>'<button data-build="'+k+'" aria-pressed="'+(k===id)+'">'+topic+'</button>').join('');
 const statusLine='<ol class="progress-track"><li><small>'+when+'</small>'+from+'</li><li><small>'+then+'</small>'+to+'</li></ol>';
 const link=s?'<button class="crumb" data-place="'+id+'">Visit '+s.tag+'</button>':id==='lots'?field.housing():'<a class="crumb" href="../water.html#rio-cobre">Read the plant timeline</a>';
 const more='<button class="action" data-guide="roads" data-area="'+area+'">Check road work in '+area+'</button>';
 const related=row[11]?'<button class="crumb" data-entry="'+row[11]+'">Explore this landmark</button>':row[9]?'':link;
 openStory('projects',rootLink+'<div class="stamp">What’s changing · '+board.length+' reports</div><h2>Promises &amp; progress</h2><div class="build-switch" role="group" aria-label="Project topic">'+tabs+'</div>'+
 '<div class="project-story"><img alt="" src="assets/'+(s?.icon||'build')+'.svg"><div><span class="tag">'+status+'</span><h3>'+place+'</h3></div></div>'+(s?'':'<small>Parish shown · exact footprint unverified</small>')+statusLine+'<p>'+detail+'</p>'+refs(sources)+related+more,false);
 $('content').querySelector('[data-build][aria-pressed="true"]').focus({preventScroll:true});
 root.dataset.project=id;
 for(const [k,p]of pins)p.setAttribute('aria-pressed',String(k===id));
 if(s){center=point(id);zoom=short.matches?2.6:1.9}else{
  const box=parishPaths.get(area).getBBox();
  center=[box.x+box.width/2,box.y+box.height/2];zoom=2.4;
  parishPaths.get(area).classList.add('selected')
 }
 drawCamera();
}
function protection(top){
 const piece=(id,tag,bio,lead)=>'<div class="protected-line"><button data-place="'+id+'"><img alt="" src="assets/'+sites[id].icon+'.svg"><span>'+tag+'<b>'+sites[id].place+'</b></span></button><p>'+bio+'</p><small>'+lead+'</small></div>';
 openStory('protected',top+'<h2>Places we protect</h2><button class="pb-all" data-shelf="protected">Browse protected places by parish</button>'+
 piece('holywell','National park · Gold outline','The Jamaica Conservation and Development Trust manages Blue and John Crow Mountains National Park. Native trees grow here for forest restoration.','Holywell sits inside the park. Map outline adapted from OpenStreetMap.')+
 piece('morass','Ramsar wetland · Point','Young fish shelter in the shallows. Ramsar lists NEPA as the main authority, with no single designated manager.','The 2021 national protected area order has its own map. The dot locates the Ramsar wetland.')+
 piece('harmony','Urban park · Public access','The Urban Development Corporation runs this waterfront park. Public use alone tells us nothing about a nature designation.','Separate hours for the park and beach.')+
 refs([sites.holywell.sources[4],sites.holywell.sources[1],sites.morass.locator,sites.morass.sources[0],sites.harmony.sources[0]]));
}
function browse(){
 const filters=all('[data-topic]');
 const topics={all:placeTrail,beach:['winnifred','bob','harmony'],protect:['holywell','morass'],live:['harmony','spanish']};
 function list(key){
  filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.topic===key)));
  $('index-rows').innerHTML=topics[key].map(listItem).join('')+(key==='live'||key==='all'?'<button class="place-row" data-guide="towns" data-town="mandeville"><img src="assets/town.svg" alt=""><span>Mandeville<small>Manchester · Town guide</small></span></button>':'');
  const action={all:['all','Explore all places'],beach:['beaches','Open the beach guide'],protect:['protected','All protected records']}[key];
  $('index-rows').insertAdjacentHTML('afterbegin',action?'<button class="pb-all" data-shelf="'+action[0]+'">'+action[1]+'</button>':'<button class="pb-all" data-guide="towns">All town guides</button>');
 }
 filters.forEach(b=>b.onclick=()=>list(b.dataset.topic));
 list('all');
 const parishSelect=$('browse-parish');
 for(const p of parishes.slice().sort((a,b)=>a.name.localeCompare(b.name)))parishSelect.add(new Option(p.name,p.name));
 $('open-parish').onclick=()=>{showParish(parishSelect.value);reveal()};
 $('browse-map').onclick=e=>{e.preventDefault();$('list-name').focus({preventScroll:true});$('places').scrollIntoView({block:'start'})};
}
function reveal(){
 if(short.matches&&selected){window.scrollBy({top:story.getBoundingClientRect().top-Math.min(120,innerHeight*.16),behavior:'instant'});return}
 $('scene').scrollIntoView({block:'start',behavior:'instant'})
}
let renderedSearch=location.search;
function route(){
 if(!ready||root.classList.contains('street-mode'))return;
 let data={};
 if(selected==='collection')data=book.state();else if(selected==='explore')data=guide.state();
 else if(selected==='tour')data={view:'tour',step:root.dataset.stage,sample:$('sample')?.value};
 else if(selected==='projects')data={view:'projects',project:root.dataset.project};
 else if(sites[selected])data={place:selected,layer:level==='land'?undefined:level};
 else if(parishPaths.has(selected))data={parish:selected,layer:level==='land'?undefined:level};
 else if(selected)data={view:selected};
 else if(level!=='land')data={layer:level};
 if(clock!=='auto')data.time=clock;
 Object.assign(data,mapGuide.params());
 if(sheet.open&&sheet.dataset.panel==='beach'){
  data.beach=GUIDE.beaches[$('sheet').querySelector('[data-bay][aria-pressed=true]')?.dataset.bay]?.id;
  data.day=$('bay').querySelector('[data-day][aria-pressed=true]')?.dataset.day;
 }
 if(sheet.open&&sheet.dataset.panel==='lens')data.lens=sheet.querySelector('[data-series][aria-pressed=true]')?.dataset.series;
 if($('sweep')&&$('sweep').value!=='100')data.trees=$('sweep').value;
 if(mapMoved&&zoom>1)data.map=[...center.map(Math.round),zoom.toFixed(2)].join(',');
 const url=new URL(location.href);
 url.search='';
 for(const [k,v] of Object.entries(data))if(v!=null)url.searchParams.set(k,v);
 if(!sheet.open && (selected || mapMoved || level!=='land')&&url.search!==location.search)url.hash='';
 if(url.hash.startsWith('#photo-')&&!$(url.hash.slice(1)))url.hash='';
 renderedSearch=url.search;
 if(url.href!==location.href){
  const old=new URL(location.href);
  const changed=['view','place','parish','collection','landmark','beach','lens'].some(k=>url.searchParams.get(k)!==old.searchParams.get(k));
  if(changed&&selected&&!sheet.open&&!old.searchParams.has('beach')&&!old.searchParams.has('lens'))history.pushState({atlas:true},'',url);
  else history.replaceState({atlas:true},'',url)
 }
}
function boot(){
 const p=new URLSearchParams(location.search), v=p.get('view'),id=p.get('place'),lay=p.get('layer');
 if(['day','dusk','night'].includes(p.get('time'))){clock=p.get('time');renderTime()}
 if(v==='street')return;
 if(Object.hasOwn(notes,lay))showLayer(lay);
 if(mapGuide.read(p)||book.restore(p)){}else if(Object.hasOwn(sites,id))renderPlace(id);
 else if(questions.some(([k])=>k===v))special(v,p.get('project'));
 else if(v==='tour'){
  field.tour(clamp(parseInt(p.get('step'),10)||0,0,5));
  if($('sample')&&p.has('sample')){$('sample').value=p.get('sample');$('sample').dispatchEvent(new Event('input'))}
 }else if(!v&&parishPaths.has(p.get('parish')))showParish(p.get('parish'));
 else guide.start();
 if($('sweep')&&p.has('trees')){$('sweep').value=p.get('trees');$('sweep').dispatchEvent(new Event('input'))}
 if(GUIDE.beaches.some(b=>b.id===p.get('beach'))){
  openSheet('beach',p.get('beach'));
  if(/^[0-6]$/.test(p.get('day')))sheet.querySelector('[data-day="'+p.get('day')+'"]')?.click();
 }else if(/^[0-2]$/.test(p.get('lens'))){
  openSheet('lens');
  sheet.querySelector('[data-series="'+p.get('lens')+'"]')?.click()
 }
 const view=p.get('map')?.split(',').map(Number);
 if(view?.length===3&&view.every(Number.isFinite)&&view[2]>1){
   center=view.slice(0,2);zoom=clamp(view[2],1,5);mapMoved=true;drawCamera()
 }
}


function renderPlace(id,focus=true){
 const s=sites[id];
 if(!s)return;
 if(!s.layers.includes(level)&&level!=='land')showLayer('land');
 let visual='',extra='',lead=s.intro;
 if(id==='holywell'){
   visual='<div class="stat"><strong>900 m+</strong><span>above the sea</span></div>';
   extra='<button class="action" data-tour="0">Follow the mountain to the coast</button><button class="crumb" data-special="protected">See the protected park</button><button class="crumb" data-special="bird">Meet the national bird</button>';
 }else if(id==='harmony'){
   visual='<div class="hours"><span>Park <b>6 am – 10 pm</b>Every day</span><span>Beach <b>9 am – 5 pm</b>Wed to Sun</span></div><p class="caption">Usual hours · Free entry · 16 acres</p>';
   extra='<details class="guide"><summary>See the park on a street map</summary><img src="../assets/images/harmony-beach-map.svg" alt="Park on Montego Bay waterfront, west of Howard Cooke Boulevard"><small>NEPA location · © OpenStreetMap contributors</small></details><a class="crumb" href="../public-space.html">Read the Public Space story</a>';
 }else if(id==='morass'){
   visual='<div class="wet-call"><strong>1997</strong><span>Ramsar designation<br>Wetland site 919</span></div>';
   extra='<button class="crumb" data-special="protected">Compare designations</button>';
 }else if(coast(id)){
   const beach=coast(id);
   visual='<dl class="terms"><dt>Way in</dt><dd>'+beach.road+'</dd><dt>Admission</dt><dd>'+beach.fee+'</dd><dt>As of</dt><dd>'+beach.asOf.replace('Checked ','')+'</dd></dl>';
 }else{
   visual='<div class="progress"><div><strong>70%</strong> of work complete</div>'+[45,59,70].map((n,i)=>'<div><span>'+['Early Aug ’26','End Sep ’26','SERHA update'][i]+'</span><i style="--n:'+n+'%"></i><b>'+n+'%</b></div>').join('')+'</div>';
 }
 extra=guide.connect(id)+extra;
 const change='<section class="change"><h3>What’s changing?</h3><b class="tag">'+s.status+'</b><p>'+s.change+'</p></section>';
 openStory(id,rootLink+' / <button class="crumb" data-parish="'+s.parish+'">'+s.parish+'</button>'+
 '<div class="story-art"><img src="assets/'+s.icon+'.svg" alt=""></div><div class="stamp">'+s.type+' · '+s.area+'</div><h2>'+s.place+'</h2><p class="lead">'+lead+'</p>'+visual+
 (coast(id)?coastButton(id):'')+(level==='change'?change:'')+(window.photoTrail?.nearby(id)||'')+'<h3>What makes it special?</h3><p>'+s.special+'</p><p>'+s.access+'</p>'+
 (level!=='change'?change:'')+'<p class="caption">'+s.gap+'</p>'+extra+refs([...s.sources,s.locator])+(id==='spanish'?field.housing():'')+bookends(id),focus);
 if(focus){center=point(id);zoom=short.matches?2.7:2;drawCamera()}
}

const questions=[
 ['protected','Where are our protected spaces?','protect'],
 ['forest','How much of Jamaica is forested?','living'],
 ['bird','What’s our national bird?','living'],
 ['projects','What’s getting built near me?','change']
];
function special(key,project){
 const q=questions.find(x=>x[0]===key);if(!q)return;
 field.leave();showLayer(q[2]);home();
 const top=rootLink+'<div class="stamp">'+q[1]+'</div>';
 if(key==='bird')openStory(key,top+'<div class="bird-art"><img alt="Illustration of a male doctor bird with long black tail streamers" src="assets/doctor-bird.svg"></div><h2>Doctor bird</h2><p class="lead">This little hummingbird lives only in Jamaica. Look for the male’s two long tail feathers.</p><h3>Where does it live?</h3><p>It visits gardens and forest, including the Blue Mountains. Flowers provide nectar.</p><p class="caption">The bird is a national symbol. The drawing shows no sighting or nest location.</p><button class="action" data-place="holywell">Visit the mist forest</button>'+refs(bird.sources));
 if(key==='forest')openStory(key,top+'<h2>About half.</h2><div class="forest-stat">47.9% <span>of mainland Jamaica<br>2023 forest assessment</span></div><div class="forest-dots" aria-hidden="true">'+Array.from({length:100},(_,i)=>'<i'+(i<48?' class="wood"':'')+'></i>').join('')+'</div><p class="lead">Out of 100 equal pieces of land, about 48 were forest.</p><p>The Forestry Department left out bamboo and urban tree cover. This measures land area. It can’t tell us how many trees there are or how thick the canopy is.</p><h3>Why is the map different?</h3><p>The satellite map shows where trees covered land in 2021, including some tree crops. It uses a different year and definition.</p><button class="action" data-tour="2">Explore canopy density</button>'+refs([forest.source,['ESA WorldCover · Tree class','https://esa-worldcover.org/en/data-access','2021']]));
 if(key==='protected')protection(top);
 if(key==='projects')changes(project);
}
const about=`<p>An illustrated island with town guides, wildlife and parish comparisons. Town markers use <a href="https://www.geonames.org/">© GeoNames</a> under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. These dots locate communities, never individual buildings. Sources checked 11 December 2026. This pilot covers the mainland and a selection of sites.</p>
<h3>How to read it</h3><p>Tap a landmark or a parish. Use + and − to zoom, then choose Move map to drag or use the arrow keys. Choose Done or press Escape to scroll normally, and use the frame to return to the whole island. Press / to search or Escape to close a story.</p>
<p>Clouds, ripples, boats, village lights, buildings, plants and landmark drawings are illustrations. They show no live weather, movement, access or wildlife. The mapped layers below are dated.</p>
<h3>Coast and parishes</h3><p>Simplified from <a href="https://www.geoboundaries.org/api/current/gbOpen/JAM/ADM1/">geoBoundaries gbOpen JAM ADM1</a>, 2011 boundaries, Wambacher and <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>. The adapted outline and parish paths are shared under <a href="https://creativecommons.org/licenses/by-sa/2.0/">CC BY-SA 2.0</a> per the source metadata. <a href="https://opendatacommons.org/licenses/odbl/1-0/">Open Database Licence</a>. <a href="data/map.js">Adapted coastline and parish paths</a>.</p>
<h3>Land and rivers</h3><p>Shaded relief produced using Copernicus WorldDEM-90 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. <a href="https://registry.opendata.aws/copernicus-dem/">2021 elevation grid</a>, resampled for illustration.</p>
<p>Selected rivers · <a href="https://datacatalog.worldbank.org/search/dataset/0041177/rivers-in-jamaica">World Bank Group, Rivers in Jamaica</a> · file updated 20 Jan 2022 · coordinates rounded · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. No current flows, reef locations or watershed boundaries verified here.</p>
<h3>Tree cover and built-up land</h3><p><a href="https://doi.org/10.5281/zenodo.7254221">ESA WorldCover v200</a> · © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.</p>
<p>Colours show the share of land in each small square mapped as tree cover or built-up surfaces. Tree crops can count. Greener means more land classed as tree cover, not denser leaves. Red shows built-up land. Neither buildings nor households were counted individually.</p>
<h3>Canopy and the mountain profile</h3><p>The straight profile south from near Holywell uses 52 resampled Copernicus heights at 0.0025° intervals. Tree and canopy values use the 0.005° grid square at each sample. Heights are rounded to the nearest ten metres. This is a visual comparison, never a survey or walking route.</p><p><a href="${SECTION.source}">Hansen et al. (2013) · Global Forest Change v1.12</a>, University of Maryland GLAD, treecover2000. Source: Hansen/UMD/Google/USGS/NASA. Canopy closure in 2000 for plants taller than 5 m. Land pixels averaged for display. Water and missing pixels excluded. <a href="${SECTION.license}">CC BY 4.0</a>.</p><h3>Protected land</h3><p><a href="https://www.openstreetmap.org/relation/17870130">Blue and John Crow Mountains National Park</a> · © OpenStreetMap contributors · 2026-02-11. Simplified for display. <a href="data/mountains.js" download>Download the park coordinates</a> under the <a href="https://opendatacommons.org/licenses/odbl/1-0/">Open Database Licence</a>. Check the <a href="https://www.arcgis.com/home/item.html?id=bafe2fe2f7684b4db80b216cc8dc09f8">NEPA park layer</a> for the official outline. The UNESCO site has a different boundary.</p>
<h3>Island time</h3><p>The default light follows approximate sunrise and sunset at the centre of Jamaica, calculated using <a href="https://gml.noaa.gov/grad/solcalc/solareqns.PDF">NOAA’s solar equations</a>. You can also choose a scene.</p>
<h3>Jamaica Pulse</h3><p><a href="../pulse.html">Visit the journal</a> · <a href="../">The Psychology of Jamaicans</a></p>`;
function openSheet(id,record){
 field.stop();const box=$('sheet-content'),titles={beach:'Beach access',lens:'Caribbean Lens',time:'Island light',ask:'Ask the island',info:'About the map',find:'Find a place'};
 $('sheet-name').textContent=titles[id];sheet.dataset.panel=id;
 if(id==='beach')field.beachPanel(record);
 else if(id==='lens')field.lensPanel();
 else if(id==='time'){
  const sun=daylight(new Date());
  box.innerHTML='<p>In Jamaica it’s '+$('jamaica').textContent+'. Estimated sunrise is '+sun.rise+' and sunset is '+sun.set+'.</p>'+[['auto','Follow Jamaica time'],['day','Day'],['dusk','Dusk'],['night','Night']].map(([key,label])=>'<button class="row" data-clock="'+key+'" aria-pressed="'+(key===clock)+'">'+label+'<span>'+(key===clock?'Selected':'')+'</span></button>').join('')+'<p class="caption">Automatic light uses dusk for the 45 minutes after sunset and before sunrise. The sky and lights are illustrations. No live weather.</p>';
 }else if(id==='ask')box.innerHTML=questions.map(([key,question],i)=>'<button class="row" data-special="'+key+'"><span>0'+(i+1)+'</span>'+question+'</button>').join('')+'<button class="row" data-open="beach"><span>05</span>How do I get onto the beach?</button><button class="row" data-open="lens"><span>06</span>How do our islands compare?</button>'+guide.ask();
 else if(id==='info')box.innerHTML=about;
 else{
   box.innerHTML='<input id="query" autofocus aria-label="Search by place, service or topic" placeholder="Try Mandeville, post office or crocodile" autocomplete="off"><div id="results"></div>';
   const input=$('query'),norm=s=>s.toLowerCase().replace(/saint/g,'st').replace(/[^a-z0-9]/g,'');
   const filter=()=>{
     const value=norm(input.value);
     const ids=Object.keys(sites).filter(id=>[sites[id].place,sites[id].area,sites[id].type,sites[id].parish,id==='holywell'?'Blue and John Crow Mountains National Park':''].some(s=>norm(s).includes(value)));
     const par=parishes.filter(p=>norm(p.name).includes(value));
     const extra=book.search(value,norm)+guide.search(value,norm)+(window.photoTrail?.search(value,norm)||'');
     $('results').innerHTML=extra+(ids.length?'<div class="stamp">Place stories</div>'+ids.map(listItem).join(''):'')+(par.length?'<div class="stamp">Parish map</div><div class="parishes">'+par.map(p=>'<button data-parish="'+p.name+'">'+p.name+'</button>').join('')+'</div>':'')+(!extra&&!par.length&&!ids.length?'<p role="status">No match. Try a town, parish or service.</p>':'');
   };
   input.oninput=filter;input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();$('results').querySelector('button, a[href]')?.click()}};filter();
 }
 if(['beach','lens'].includes(id))box.insertAdjacentHTML('beforeend','<button type="button" class="copy-view crumb">Copy this view</button>');
 if(['ask','find'].includes(id)&&document.querySelector('[data-ask-anansi]')){
   const chat=document.createElement('button');
   chat.className='row';chat.type='button';chat.id='atlas-chat';
   chat.innerHTML='<img width="42" height="40" src="/assets/finds/anancy.svg" alt=""> Ask Anansi';
   chat.setAttribute('aria-haspopup','dialog');
   chat.onclick=()=>{
     sheet.close();
     document.dispatchEvent(new CustomEvent('ask-anansi',{detail:$(id)}));
   };
   if(id==='find')$('results').before(chat);else box.append(chat);
 }
 sheet.showModal();sheet.scrollTop=0;
 if(id==='find')$('query').focus();
}
for(const id of ['time','ask','find','info'])$(id).onclick=()=>openSheet(id);
$('dismiss').onclick=()=>sheet.close();
sheet.addEventListener('close',route);
sheet.addEventListener('click',e=>{if(e.target===sheet){const r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close()}});
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-special],[data-place],[data-parish],[data-open],[data-island],[data-clock],#park');
 if(!target||(swiped&&target.matches('path')))return;
 if(sheet.open)sheet.close();
 const d=target.dataset;
 if(d.open)openSheet(d.open,d.record);
 else if(d.clock){clock=d.clock;renderTime()}
 else if(d.special)special(d.special);
 else if(d.place)renderPlace(d.place);
 else if(d.parish){if(!target.matches('path')||!guide.pick(d.parish))showParish(d.parish);}
 else if(target.id==='park')special('protected');
 else closeStory();
});
document.addEventListener('keydown',e=>{
 if(sheet.open||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.target.matches('input,select,textarea'))return;
 if(e.key==='Escape'){
  if(root.classList.contains('pan-mode')){panMode(false);$('move-map').focus({preventScroll:true});return}
  closeStory()
 }
 if(e.key==='/'){e.preventDefault();openSheet('find')}
 if(e.key==='+'||e.key==='=')$('plus').click();
 if(e.key==='-')$('minus').click();
 if(root.classList.contains('pan-mode')&&zoom>1&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();const step=65/scale;
  mapMoved=true;center=[center[0]+(e.key==='ArrowLeft'?-step:e.key==='ArrowRight'?step:0),center[1]+(e.key==='ArrowUp'?-step:e.key==='ArrowDown'?step:0)];
  drawCamera();route();
 }
});
field=window.attachFieldGuide({$,all,root,short,sheet,links,refs,showLayer,openStory,openSheet,closeStory,xy,frame:(v,z)=>{center=v;zoom=z;drawCamera()}});
guide=window.attachIsland({$,all,root,short,sea,sheet,parishPaths,xy,refs,openStory,showLayer,home});
book=window.attachParishBook({$,parishPaths,openStory,home,showLayer,rootLink,sheet,route});
mapGuide=window.attachMapGuide({$,book,board,sites,closeStory,openStory,showLayer,home,route,parish:showParish,project:key=>special('projects',key),selected:()=>selected,level:()=>level});
showLayer('land');home();browse();boot();ready=true;
if(location.hash==='#collections'||location.hash==='#coverage')requestAnimationFrame(()=>$(''+location.hash.slice(1))?.scrollIntoView());
if(selected&&!sheet.open&&!location.hash)reveal();
addEventListener('popstate',()=>{
 if(root.classList.contains('street-mode'))return;
 if(location.hash.startsWith('#frame-')&&location.search===renderedSearch)return;
 const anchor=$(location.hash.slice(1));
 if(anchor&&location.search===renderedSearch){
  requestAnimationFrame(()=>anchor.scrollIntoView());
  return
 }
 ready=false;
 if(sheet.open)sheet.close();
 closeStory();showLayer('land');boot();
 renderedSearch=location.search;
 queueMicrotask(()=>{ready=true});
 if(anchor)requestAnimationFrame(()=>{anchor.focus({preventScroll:true});anchor.scrollIntoView({behavior:'instant'})});
 else if(selected&&!sheet.open)reveal();
});
document.addEventListener('click',async e=>{
 const b=e.target.closest('button,a,path');
 if(!b||b.matches('a[href]')&&!b.href.includes('/alive/arcade.html')&&!b.href.includes('/alive/taxi.html'))return;
 if(b.dataset.build)changes(b.dataset.build);
 if(b.closest('#index-rows,.hill-run')||b.matches('[data-place],[data-parish],[data-build],#open-parish,[data-special]'))reveal();
 if(b.matches('.copy-view')){
  try{await navigator.clipboard.writeText(location.href);b.textContent='Link copied'}
  catch{b.textContent='Copy the address in your browser'}
 }
 route();
 if(b.matches('a[href]')&&/\/alive\/(arcade|taxi)\.html$/.test(new URL(b.href).pathname)){
  try{sessionStorage.setItem('pulse-atlas-return',location.pathname+location.search+location.hash)}catch{}
 }
});
document.addEventListener('change',route);
document.addEventListener('input',e=>{if(e.target.type==='range')route()});
document.addEventListener('toggle',e=>{if(e.target.matches('.service'))route()},true);
})();
