// Atlas badges locate parishes, not buildings or beach entrances. The first two
// numbers are label anchors inside the existing parish paths in the 1536 × 704 map.
// The last two position printed callouts. No site coordinates are inferred here.
window.attachMapGuide=function({$,book,board,sites,closeStory,openStory,showLayer,home,route,parish,project,selected,level}){
 const root=document.body, marks=$('marks'), menu=document.createElement('div'), pins=document.createElement('div');
 const {items,matches,themes,slices}=window.PARISH_BOOK;
 const entries=items.filter(d=>!d.proposal), groups={...slices,...themes};
 const photos=window.photoTrail?.mapFrames||[],towns=window.TOWNS;
 const stops=entries.filter(d=>d.pick).sort((a,b)=>a.pick.index-b.pick.index);
 const art=n=>'assets/stops/'+n+'.webp';
 const anchors={
  'Hanover':[287,154,199,129], 'St. James':[410,144,378,83], Trelawny:[552,180,548,114],
  'St. Ann':[760,192,736,115], 'St. Mary':[1002,206,931,167], 'St. Andrew':[1078,352,1082,275], Portland:[1255,326,1274,279],
  Westmoreland:[336,259,235,329], 'St. Elizabeth':[481,350,423,416], Manchester:[635,379,585,443],
  Clarendon:[764,353,749,477], 'St. Catherine':[936,359,921,439], Kingston:[1087,413,1091,517], 'St. Thomas':[1270,430,1302,495]
 };
 const regions=[
  ['negril','Negril','Westmoreland','long-bay-beach-park',15],
  ['montego-bay','Montego Bay','St. James','harmony',8],
  ['ocho-rios','Ocho Rios','St. Ann','dunns-river-falls-and-park',5],
  ['port-antonio','Port Antonio','Portland','winnifred',4],
  ['kingston','Kingston','Kingston','emancipation-park',0],
  ['south-coast','South Coast','St. Elizabeth','black-river',11]
 ];
 const resortLinks='<a class="pb-all" href="https://www.visitjamaica.com/places-to-stay/hotels-resorts/">Browse the official hotel &amp; resort list</a><a class="pb-all" href="https://www.visitjamaica.com/travel-alerts/hotel-reopenings/">Check hotel reopening updates</a>';
 const titles={all:'All places',lesser:'Lesser-known places',nature:'Nature stops',stops:'Worth a stop',beaches:'Beach guide',history:'Monuments & history',build:'New developments',resorts:'Resort areas',towns:'Towns & services',photos:'Field Notes',river:'Rivers & falls',rock:'Caves & geology',protected:'Protected places',gardens:'Gardens & parks',coast:'All coastal records',stories:'Featured stories'};
 const projects=board.map(([id,,,,,,topic,status,,,area])=>({id,topic,status,p:sites[id]?.parish||area||'St. Catherine'}));
 const counts={build:projects.length,resorts:regions.length,towns:towns.length,photos:photos.length,stories:Object.keys(sites).length};
 const total=k=>counts[k]??entries.filter(d=>matches(d,k)).length;
 const countNames=Object.fromEntries(Object.keys(titles).map(k=>[k,total(k)]));
 const options=Object.keys(titles).map(k=>'<option value="'+k+'">'+titles[k]+(k==='stories'?'':' · '+countNames[k])+'</option>').join('');
 let mode='all',last='',region='';
 menu.id='pin-menu';
 menu.innerHTML='<label for="pin-choice">Show on map</label><select id="pin-choice" aria-label="Show on map">'+options+'</select><div id="pin-quick">'+['stops','beaches','history','build','resorts','photos'].map(k=>'<button data-pins="'+k+'">'+titles[k]+'</button>').join('')+'</div><button id="pin-list">View list</button>';
 $('scene').before(menu);
 pins.id='parish-dots';marks.append(pins);
 const select=$('pin-choice');
 const storyRow=(id,title,extra)=>'<button class="pb-item" data-entry="'+id+'"><b>'+title+'</b><small>'+extra+'</small></button>';
 const projRow=d=>'<button class="pb-item" data-project="'+d.id+'"><b>'+d.topic+'</b><small>'+d.p+' · '+d.status+'</small></button>';
 function resorts(key){
  const chosen=regions.find(r=>r[0]===key);
  region=chosen?.[0]||'';
  const link=r=>'<button class="pb-topic" data-region="'+r[0]+'" aria-pressed="'+(r===chosen)+'">'+r[1]+'</button>';
  let body='<div class="stamp">Jamaica Tourist Board · 6 regions</div><h2>'+(chosen?chosen[1]:'Resort areas')+'</h2><div class="pb-wrap">'+regions.map(link).join('')+'</div>';
  if(chosen){
   const [slug,name,,id,n]=chosen,nearby=entries.find(d=>d.id===id);
   body+='<figure class="stop-art"><img width="310" height="310" alt="" src="'+art(n)+'"><figcaption>AI illustration</figcaption></figure><a class="pb-all" href="https://www.visitjamaica.com/resort-areas/'+slug+'/where-to-stay/">See places to stay · '+name+'</a>';
   if(nearby)body+='<h3>Explore the area</h3>'+storyRow(id,nearby.name,nearby.kind);
  }
  body+='<p>Choose a region to browse stays on Visit Jamaica. A resort listing does not establish public beach access.</p>'+resortLinks+'<button class="pb-all" data-shelf="beaches">Check the beach guide</button><p class="caption"><a href="https://www.visitjamaica.com/resort-areas/">Jamaica Tourist Board</a> · Links checked 17 Dec 2026. Region symbols are for orientation only.</p>';
  openStory('regions',body);
 }
 function rows(k,name){
  if(k==='towns')return towns.filter(t=>!name||t.parish===name).map(t=>'<button class="pb-item" data-guide="towns" data-town="'+t.id+'">'+t.name+'<small>'+t.parish+' · '+t.places.length+' service records</small></button>').join('');
  if(k==='build')return projects.filter(d=>!name||d.p===name).map(projRow).join('');
  return '';
 }
 let listParish='';
 function openList(k=menu.dataset.current||mode,name=''){
  if(k==='resorts')return resorts();
  if(k==='stories')return $('browse-map').click();
  if(k==='photos'){
   if(name)return parish(name);
   $('field-notes').focus({preventScroll:true});$('field-notes').scrollIntoView();return
  }
  if(k==='towns'||k==='build'){
   listParish=name;
   const title=name||titles[k];
   openStory('pinlist','<div class="stamp">'+(name?titles[k]:'Island guide')+'</div><h2>'+title+'</h2>'+rows(k,name)+(name?'<button class="pb-all" data-show-all>All '+titles[k].toLowerCase()+'</button>':''));
   return
  }
  book.collection(k,name);
 }
 function choose(k){
  if(!Object.hasOwn(titles,k))return;
  if(selected())closeStory();
  mode=k;showLayer('land');home();sync();route()
 }
 function draw(k){
  const pieces=[];
  for(const [index,[p,[x,y,u,v]]] of Object.entries(anchors).entries()){
   const picks=stops.filter(d=>d.p.includes(p));
   const photo=photos.filter(f=>f.parish===p);
   const resortsHere=regions.find(r=>r[2]===p);
   const count=k==='towns'?towns.filter(t=>t.parish===p).length:
     k==='photos'?photo.length:k==='build'?projects.filter(d=>d.p===p).length:
     k==='resorts'?Number(!!resortsHere):entries.filter(d=>matches(d,k)&&d.p.includes(p)).length;
   if(!count)continue;
   const src=k==='photos'?photo[0].src:k==='resorts'?art(resortsHere[4]):
     k==='nature'?art(picks[0].pick.index):k==='towns'?'assets/town.svg':k==='build'?'assets/build.svg':
     ['coast','beaches'].includes(k)?art(15):
     ['rock','gardens','protected','river'].includes(k)?art(({rock:4,gardens:5,protected:11,river:5})[k]):art(picks[0].pick.index);
   const label=k==='resorts'?resortsHere[1]:p;
   const display=label.replace('Westmoreland','West&shy;moreland');
   const hint=label+' · '+(k==='resorts'?'Visit Jamaica':count+' · '+titles[k]);
   const data=k==='resorts'?'data-region="'+resortsHere[0]+'"':'data-pin-area="'+p+'"';
   const num=k==='resorts'?'':'<b>'+count+'</b>';
   pieces.push('<button class="atlas-token '+(index<7?'north':'south')+'" '+data+' title="'+hint+'" aria-label="'+hint+'" data-index="'+index+'" style="left:'+x+'px;top:'+y+'px"><span><img alt="" width="60" height="60" src="'+src+'">'+num+'</span><em>'+display+'</em></button>');
  }
  pins.innerHTML=pieces.join('');
 }
 function position({w,h,cx,cy,scale,center,zoom}){
  if(pins.hidden)return;
  const small=scale<.60&&zoom===1;
  pins.classList.toggle('compact',small);
  pins.classList.toggle('narrow',!small&&scale<.72);
  pins.classList.toggle('named',small&&w>=695);
  pins.classList.toggle('mini',small&&w<695);
  pins.style.setProperty('--local-width',w+'px');
  for(const btn of pins.children){
   const i=+btn.dataset.index,[x,y,u,v]=Object.values(anchors)[i];
   const x0=cx+(x-center[0])*scale,y0=cy+(y-center[1])*scale;
   const fit=zoom===1;
   let dx=(u-x)*scale,dy=(v-y)*scale;
   if(small){
    dx=(i%7+.5)*w/7-x0;
    const gap=Math.min(h*.228,scale*318+24);
    dy=(i<7?Math.max(selected()?66:175,cy-gap):Math.min(h-(selected()?95:level()==="living"?161:116),cy+gap))-y0;
   }else if(!fit){
    dx=Math.max(-45,Math.min(45,dx));dy=Math.max(-55,Math.min(55,dy));
   }
   btn.hidden=!fit&&(x0+dx<26||x0+dx>w-26||y0+dy<26||y0+dy>h-28);
   btn.style.setProperty('--sx',dx+'px');btn.style.setProperty('--sy',dy+'px');
   btn.style.setProperty('--len',Math.hypot(dx,dy)+'px');
   btn.style.setProperty('--angle',Math.atan2(-dy,-dx)+'rad');
  }
 }
 let frame;
 function sync(view){
  if(view)frame=view;
  const panel=selected(),s=book.state();
  const k=panel==='collection'&&s.collection?s.collection:level()==='living'?'nature':level()==='live'?'towns':mode;
  const show=(!panel&&['land','living','live'].includes(level())&&k!=='stories')||(panel==='collection'&&!s.landmark)||panel==='regions'||panel==='pinlist';
  pins.hidden=!show;
  root.classList.toggle('badge-map',show);
  root.classList.toggle('place-detail',panel==='collection'&&!!s.landmark);
  if(show&&k!==last){draw(k);last=k}
  if(show)for(const pin of pins.children){
   const active=panel==='regions'?region===pin.dataset.region:panel==='pinlist'?listParish===pin.dataset.pinArea:panel==='collection'&&s.parish===pin.dataset.pinArea;
   pin.classList.toggle('chosen',active);
  }
  if(show&&frame)position(frame);
  if(menu.dataset.current!==k){
   menu.dataset.current=k;select.value=k;
   for(const b of menu.querySelectorAll('[data-pins]'))b.setAttribute('aria-pressed',String(k===b.dataset.pins));
  }
  if(show&&level()!=='living'){
   const key=$('map-key');
   if(key.dataset.badge!==k||!key.querySelector('.badge-legend')){
    key.dataset.badge=k;
   const units=k==='towns'?'town guides':k==='build'?'updates':k==='photos'?'photos':k==='resorts'?'regions':k==='stops'?'stops':'records';
    key.innerHTML='<strong class="badge-legend">'+countNames[k]+' '+units+'</strong><span>'+(k==='resorts'?'Explore a region · illustrative markers':k==='photos'?'Kyle’s Field Notes by parish':'Tap a parish count to explore')+'</span><small>'+(k==='resorts'?'Visit Jamaica guides':k==='towns'||k==='build'||k==='photos'?'Grouped by parish':'Shared places count once islandwide')+'</small>';
   }
  }
 }
 select.onchange=()=>choose(select.value);
 $('pin-list').onclick=()=>openList();
 const shelf=document.createElement('section');
 shelf.id='worth';shelf.setAttribute('aria-label','Worth a stop');
 shelf.innerHTML='<div class="worth-header"><div><div class="stamp">15 illustrated stops · 14 parishes</div><h2>Worth a <em>stop</em></h2></div><div><button id="stop-prev">Previous</button><button id="stop-next">Next</button><button data-shelf="stops">See all</button></div></div><div class="stop-strip">'+stops.map(d=>'<button data-entry="'+d.id+'" data-pick="1"><img src="'+art(d.pick.index)+'" loading="lazy" alt="" width="310" height="310"><span>'+d.p[0]+'</span><strong>'+d.pick.title+'</strong></button>').join('')+'</div><small>Editorial picks · AI illustrations of themes and details. Check each record before visiting.</small>';
 $('field-notes').before(shelf);
 const rail=shelf.querySelector('.stop-strip');
 const advance=dir=>{
  const step=rail.children[1].offsetLeft-rail.children[0].offsetLeft;
  const edge=rail.scrollWidth-rail.clientWidth;
  const x=dir===1&&rail.scrollLeft>=edge-2?0:dir<0&&rail.scrollLeft<2?edge:rail.scrollLeft+dir*step;
  rail.scrollTo({left:x,behavior:root.classList.contains('still')?'instant':'smooth'})
 };
 $('stop-prev').onclick=()=>advance(-1);$('stop-next').onclick=()=>advance(1);
 document.addEventListener('click',e=>{
  const btn=e.target.closest('button');if(!btn)return;
  const d=btn.dataset;
  if(d.pins)choose(d.pins);
  if(d.pinArea){
   const k=menu.dataset.current;
   const picks=stops.filter(s=>s.p.includes(d.pinArea));
   if(k==='stops'&&picks.length===1)book.detail(picks[0],k,d.pinArea);
   else openList(k,d.pinArea);
  }
  if(d.region)resorts(d.region);
  if(d.project){project(d.project);$('content').querySelector('[data-build][aria-pressed=true]')?.scrollIntoView({block:'center'})}
  if(d.showAll!==undefined)openList();
 });
 return {sync,read(p){
   mode=Object.hasOwn(titles,p.get('pins'))?p.get('pins'):'all';sync();
   if(p.get('view')==='regions'){mode='resorts';resorts(p.get('region'));return true}
   if(p.get('view')==='pinlist'&&['towns','build'].includes(mode)){
    const area=p.get('area');openList(mode,Object.hasOwn(anchors,area)?area:'');return true
   }
   return false
 },params(){
   return {pins:mode==='all'?undefined:mode,region:selected()==='regions'&&region?region:undefined,area:selected()==='pinlist'&&listParish?listParish:undefined}
 }}
};
