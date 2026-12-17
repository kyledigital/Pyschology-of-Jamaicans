'use strict';
// Jamaica Alive · Towns, parish comparisons and habitats. Locations describe towns, not facilities.
window.attachIsland=function({$,all,root,short,sea,sheet,parishPaths,xy,refs,openStory,showLayer,home}){

const {roads,density,safety,safetyByDivision,areaNote,roadNote}=window.CONDITIONS;
const places=window.TOWNS, habitats=window.HABITATS;
const kinds={all:'All services',health:'Health',post:'Post office',library:'Library',park:'Parks',market:'Market',other:'Other offices'};
const sorted=places.slice().sort((a,b)=>a.name.localeCompare(b.name));
const tabs={roads:'Road work',density:'Population',safety:'Crime'};
const town=id=>places.find(t=>t.id===id), inParish=name=>places.filter(t=>t.parish===name);
const picture=(svg,alt='')=>`<img class="panorama" alt="${alt}" src="assets/${svg}.svg">`;
const date=d=>new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'}).format(new Date(d));
const printed=n=>n.toLocaleString('en-JM');
const source=r=>`<a class="record-link" href="${r.source}" target="_blank" rel="noopener">${r.publisher}</a> · ${r.date.includes('Checked')?r.date:date(r.date)}`;
const button=(label,view,extra='',css='crumb')=>`<button class="${css}" data-guide="${view}" ${extra}>${label}</button>`;
const options=(items,active)=>items.map(([id,name])=>`<option value="${id}" ${id===active?'selected':''}>${name}</option>`).join('');
const select=(id,label,list,active)=>`<label class="g-select">${label}<select id="${id}">${options(list,active)}</select></label>`;
const row=(t,j)=>button(`<span>${j!=null?t.places[j].name:t.name}<small>${j!=null?t.name+' · ':''}${t.parish}</small></span>`,'towns',`data-town="${t.id}" ${j!=null?'data-item="'+j+'"':''}`,'town-item');
const group=(topic,labels,key)=>`<div class="g-switch" role="group" aria-label="${topic}">${Object.entries(labels).map(([id,title])=>button(title,topic==='Habitat'?'wild':id,`aria-pressed="${id===key}" data-view="${id}"`,'')).join('')}</div>`;
let mode='',place=places[0],parishName=place.parish,kind='all',measure='rate',habitat='wetland';
let lastFocus;
const mapPane=document.createElement('div');mapPane.id='overlay';sea.append(mapPane);
const markers=document.createElement('div');markers.id='localities';$('marks').append(markers);
const pos=t=>{const [x,y]=xy(t.coordinates);return `left:${x}px;top:${y}px`};
$('marks').insertAdjacentHTML('beforeend',`<button class="pin central" style="${pos(place)}" data-guide="towns" data-town="mandeville" aria-label="Mandeville town guide"><img src="assets/town.svg" alt=""><span>Mandeville</span></button>`);
const chips=()=>`<div class="g-related"><a href="../market.html#eat">Where to eat</a><a href="../events.html">What’s on</a><a href="../life-costs.html#food-shop">Compare groceries</a><a href="../life-costs.html#fuel">Check fuel prices</a><a href="../people.html#people">Population</a><a href="../people.html">Mood Reader</a><a href="../play.html">Island Passport</a><a href="../jamaican.html">Culture quiz</a><a href="../politics.html">Political Atlas</a></div>`;
function clear(){
 if(!mode)return;
 mode='';delete root.dataset.explore;markers.replaceChildren();mapPane.replaceChildren();
 for(const p of parishPaths.values()){p.classList.remove('picked');p.style.removeProperty('--tint')}
 all('#routes [data-guide]').forEach(b=>b.removeAttribute('aria-current'));
 if(lastFocus?.isConnected && $('detail').contains(document.activeElement))lastFocus.focus({preventScroll:true});
}
function present(view,kicker,content,overlay='',active='',focus=''){
 const already=!!mode;
 const switching=!already||mode!==view;
 if(switching){showLayer('land');home()}
 mode=view;root.dataset.explore=mode;
 all('#routes [data-guide]').forEach(b=>{if(b.dataset.guide===(mode in tabs?'roads':mode))b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 if(mode!=='towns')markers.replaceChildren();
 const y=$('content').scrollTop;
 openStory('explore',`<button data-island class="crumb">Jamaica</button><span class="g-path"> / ${kicker}</span>${content}`,!focus);
 mapPane.innerHTML=overlay;
 if(focus){
  $(focus)?.focus({preventScroll:true});
  if(!switching)$('content').scrollTop=y;
  if(switching)$('scene').scrollIntoView({block:'start',behavior:'instant'});
 }
 for(const [name,p] of parishPaths)p.classList.toggle('picked',active===name);
}
function showTown(id,filter='all',item,focus=''){
 if(town(id))place=town(id);
 parishName=place.parish;
 kind=Object.hasOwn(kinds,filter)?filter:'all';
 const matches=p=>kind==='all'||p.kind===kind;
 const valid=sorted.filter(t=>t.places.some(matches));
 const menu=sorted.map(t=>[t.id,t.name+(valid.includes(t)?'':' · No listing')]);
 const found=place.places.filter(matches);
 const selected=item!=null?place.places[item]:found[0];
 const rows=found.map(p=>`<details data-service="${place.places.indexOf(p)}" class="service" ${selected===p?'open':''}><summary><img src="assets/${p.kind==='other'?'town':'town-'+p.kind}.svg" alt=""><span>${p.name}<small>${p.address}</small></span></summary><div><p>${p.note}</p><small>${source(p)}</small></div></details>`).join('');
 present('towns','Town guide',`<div class="g-title"><h2>${place.name}</h2><button class="crumb" data-parish="${parishName}">${parishName}</button></div>
 <button class="street-story" data-street="${place.id}">${picture('around-town')}<b>See ${place.name} in motion</b></button>
 ${window.photoTrail?.town(place.id)||''}
 <div class="town-outings"><a href="../market.html?town=${place.id}#eat">${['mandeville','kingston','harmony','ocho-rios','negril','port-antonio'].includes(place.id)?'Food in '+place.name:'Jamaican food stops'}</a><a href="../events.html${['kingston','negril','harmony','portmore'].includes(place.id)?'?town='+encodeURIComponent(place.name):''}">What’s on</a></div><div class="g-pair">${select('town-picker','Town',menu,place.id)}${select('service-picker','Find',Object.entries(kinds),kind)}</div>
 <div class="g-stamp">${found.length} ${found.length===1?'listing':'listings'} · ${place.name} · Partial guide</div>
 ${rows||`<p>We haven’t verified this service here. Other towns with records are marked on the map.</p>${button('Show all services','towns','data-town="'+place.id+'"','action')}`}
 <p class="caption">The dots mark towns. Call ahead for hours and available services. A missing listing means we haven’t checked it yet.</p>
 ${refs([['© GeoNames · '+place.name,place.locator,'Town or parish reference point · 11 Dec 2026'],['CC BY 4.0','https://creativecommons.org/licenses/by/4.0/','Markers adapted for display. The illustrated buildings are examples.']])}
 <h3>More in ${parishName}</h3>${button('Road work','roads')} ${button('Population density','density')} <button class="crumb" data-special="projects">Development</button>
 ${chips()}`,
 `<div class="chart-title"><span>${kind==='all'?'Town guide':kinds[kind]}</span><b>${valid.length} towns with listings</b></div>
 <div class="map-legend"><i class="sample-dot"></i> Town markers · partial guide <button data-open="find">Search</button></div>`,parishName,focus);
 markers.innerHTML=sorted.filter(t=>valid.includes(t)||place===t).map(t=>`<button style="${pos(t)}" class="town-dot" data-guide="towns" data-town="${t.id}" data-keep="1" aria-label="${t.name}" aria-pressed="${place===t}"><span>${t.name}</span></button>`).join('');
 $('town-picker').onchange=e=>showTown(e.target.value,kind,null,'town-picker');
 $('service-picker').onchange=e=>showTown(place.id,e.target.value,null,'service-picker');
 const itemNode=$('content').querySelector('.service[open]');
 if(item!=null && itemNode){itemNode.querySelector('summary').focus({preventScroll:true});itemNode.scrollIntoView({block:'nearest'})}
}
const palette=['#ffe7a5','#f4b45b','#df7750','#a2474a','#5b3152'];
const cut=[150,250,400,1000,Infinity];
const tint=n=>palette[cut.findIndex(v=>v>n)];
function parishPicker(){return select('parish-picker','Parish',density.map(t=>[t.parish,t.parish]),parishName)}
function civic(view,focus=''){
 const entry=density.find(p=>p.parish===parishName);
 let top=group('Around Jamaica',tabs,view);
 let side='',map='';
 if(view==='roads'){
  const reports=roads.filter(x=>x.parish===parishName);
  top+=`<h2>Road work</h2>${parishPicker()}${picture('roadworks')}`;
  side=reports.map(r=>`<div class="road-report"><div class="g-stamp">${date(r.date)} · ${r.status}</div><h3>${r.name}</h3><strong>${r.area}</strong><p>${r.fact}</p><p class="caption">${r.limit}</p><small>${source(r)}</small></div>`).join('')||'<p>No verified report here yet.</p>';
  side+=`<h3>What about potholes?</h3><p>${roadNote}</p><button class="crumb" data-special="projects">Housing and building work</button>`;
  map=`<div class="chart-title"><span>Road reports · select a parish</span><b>${parishName}</b></div><div class="map-legend">Gold marks the parish, not the route.</div>`;
 }else if(view==='density'){
  top+=`<h2>How crowded?</h2>${parishPicker()}${picture('populated')}`;
  for(const d of density)parishPaths.get(d.parish)?.style.setProperty('--tint',tint(d.density));
  side=`<div class="readout"><b>${printed(entry.density)}</b> people per km²</div>
  <p>Imagine sharing the whole parish equally. About ${printed(entry.density)} people would live in each square one kilometre wide and one kilometre long.</p>
  <div class="arithmetic"><div>${printed(entry.population)}<small>residents</small></div>÷<div>${printed(entry.area)}<small>km² of land</small></div></div>
  <p class="caption">Preliminary 2022 census. The average includes countryside and towns. It can’t tell us how busy an individual street is.</p>
  <details class="sources"><summary>How we know</summary><p>${areaNote}</p><a href="${entry.source}">STATIN · Preliminary 2022 population</a><a href="${entry.areaSource}">${entry.areaPublisher} · Land area</a></details>`;
  map=`<div class="chart-title"><span>People per km² · 2022</span><b>${parishName} · ${printed(entry.density)}</b></div><div class="map-legend ranges">${palette.map((p,i)=>`<span><i style="background:${p}"></i>${['Under 150','150–249','250–399','400–999','1,000+'][i]}</span>`).join('')}</div>`;
 }else{
  const series=[...safety.slice(0,2),...safetyByDivision];
  const keys=['rate','country',...safetyByDivision.map(s=>s.division)];
  const i=Math.max(0,keys.indexOf(measure)),r=series[i],delta=r.after-r.before,high=Math.max(r.before,r.after,1);
  top+=`<h2>Crime figures</h2>${select('series-picker','Compare',keys.map((key,j)=>[key,j===0?'Jamaica · annual rate':j===1?'Jamaica · counts':key+' · division']),keys[i])}`;
  side=`<div class="g-stamp">${r.scope}</div><h3>${r.name}</h3>
  <div class="crime-chart">${[[r.from,r.before],[r.to,r.after]].map(([time,n])=>`<div><span>${time}</span><b>${n}</b><i style="--val:${100*n/high}%"></i></div>`).join('')}<small>${i?'Reported murders':'Homicides per 100,000 residents'} · Bars start at zero</small></div>
  <p class="lead">${delta===0?'No change':Math.abs(delta)+(delta<0?' fewer':' more')+(i?' reported murders':' homicides per 100,000 residents')}.</p>
  <p>${r.note}</p><p class="caption">These figures cover one kind of crime. They can’t tell you how safe a street or a town is.</p><small>${source(r)}</small>
  ${i?button('See the national rate','safety','data-series="rate"','action'):button('Compare counts by police division','safety','data-series="Manchester"','action')}`;
  map=`<div class="chart-title"><span>${i?'Recorded murders':'Annual homicide rate'}</span><b>${r.scope}</b></div><div class="map-legend">Island for context · No risk map</div>`;
 }
 if(view!=='safety')side+=`<h3>Town guide</h3>${inParish(parishName).map(t=>row(t)).join('')}`;
 present(view,'Around Jamaica',top+side+chips(),map,view==='safety'?'':parishName,focus);
 if($('parish-picker'))$('parish-picker').onchange=e=>{parishName=e.target.value;civic(view,'parish-picker')};
 if($('series-picker'))$('series-picker').onchange=e=>{measure=e.target.value;civic(view,'series-picker')};
}

function wildlife(id,focus=''){
 habitat=Object.hasOwn(habitats,id)?id:'wetland';
 const h=habitats[habitat];
 const switcher=group('Habitat',Object.fromEntries(Object.entries(habitats).map(([k,v])=>[k,v.label])),habitat);
 const overlay=`<div class="eco-scene ${habitat}"><img alt="${h.alt}" src="assets/${h.art}.svg">${habitat==='forest'?'<img class="bird-portrait" alt="" src="assets/doctor-bird.svg">':''}<span>Illustrated habitat · ${h.label}</span></div>`;
 present('wild','Wildlife',switcher+`<div class="g-stamp">${h.scope}</div><h2>${h.title}</h2><p class="lead">${h.lead}</p>
 <h3>${h.question}</h3><p>${h.answer}</p>
 <div class="habitat-web">${h.web.map(([x,y])=>`<div><b>${x}</b><span>${y}</span></div>`).join('')}</div>
 <p class="caption">Illustrative scene. No animal sightings or nest locations are shown. ${h.asOf}.</p>
 ${refs(h.sources)}${habitat==='wetland'?'<button class="action" data-place="morass">Explore the Lower Morass</button>':''}
 ${habitat==='forest'?'<button class="action" data-tour="0">Follow the mountain to the coast</button><button class="crumb" data-special="bird">The national bird</button>':button('Town guide · '+town(h.town).name,'towns','data-town="'+h.town+'"','action')}`,overlay,'',focus);
}
function ask(){
 return [['towns','Where is the post office in my town?'],['roads','Which roads are being repaired?'],['density','How crowded is my parish?'],['safety','Has the homicide rate changed?'],['wild','Crocodile or alligator?']].map(([k,v],i)=>button(`<span>${String(7+i).padStart(2,'0')}</span>${v}`,k,'','row')).join('')+`<a class="row" href="../life-costs.html#fuel"><span>12</span>How much to fill my tank?</a><a class="row" href="../market.html#eat"><span>13</span>Where can I try Jamaican food?</a><a class="row" href="../events.html"><span>14</span>What’s on this week?</a><a class="row" href="../people.html#people"><span>15</span>How many people live in Jamaica?</a><a class="row" href="../people.html"><span>16</span>What’s shaping the national mood?</a><a class="row" href="../play.html"><span>17</span>Can I earn five island stamps?</a><a class="row" href="../jamaican.html"><span>18</span>How Jamaican are you?</a>`;
}
function search(q,norm){
 if(!q)return `<div class="stamp">Town guide</div><div class="parishes">${places.slice(0,6).map(t=>row(t)).join('')}</div>`;
 const matches=s=>norm(s).includes(q);
 const topics=[['roads','Road work and potholes','roads infrastructure repair patching potholes highway development'],['safety','Crime figures','crime rates safety murders homicide police division'],['density','Population density','population density census residents crowded'],...Object.entries(habitats).map(([k,v])=>[k,v.title,'wildlife animals ecosystem '+v.label+' '+v.title+' '+v.scope+(k==='wetland'?' alligators crocodiles':'')])].filter(([,name,terms])=>matches(name)||matches(terms)).map(([k,name])=>button(name,k in tabs?k:'wild','data-view="'+k+'"','row')).join('');
 const results=sorted.map(t=>{
  if(matches(t.name))return row(t);
  const j=t.places.findIndex(p=>[p.name,p.address,p.note,kinds[p.kind],t.name+' '+p.name,t.name+' '+kinds[p.kind]].some(matches));
  return j>=0?row(t,j):'';
 }).join('');
 const other=[['fuel','Gas prices · Petrol and diesel','gas prices petrol fuel diesel gas station'],['food-shop','Compare supermarkets','food grocery supermarkets groceries prices shops'],['specialty-grocers','International groceries','specialty grocers international groceries ethnic supermarkets']].filter(([,v,s])=>matches(v)||matches(s)).map(([id,name])=>`<a class="row" href="../life-costs.html#${id}">${name}</a>`).join('');
 const explore=[['people.html','Mood Reader','political atmosphere mood reader perspectives sentiment'],['people.html#polls','National polls','public opinion survey trust politics'],['people.html#people','Population · Birth and death rates','births deaths population birth rate death rate migration'],['jamaican.html','How Jamaican are you?','quiz culture game pop reggae music trivia food talk'],['people.html#voices','On the ground','mood reader local voices interviews daily letters community'],['play.html','Island Passport','quiz game play stamps'],['events.html','Events & activities','entertainment events music festival weekly things to do activities shows concerts'],['market.html#eat','Where to eat','Jamaican food restaurant places to eat curry goat oxtail jerk ackee pepper shrimp'],['market.html#season','Seasonal fruit','fruit in season mango june plum apple star fruit soursop'],['market.html','Estimate a market trip','market prices produce estimate vegetable']].filter(([,v,s])=>matches(v)||matches(s)).map(([id,label])=>'<a class="row" href="../'+id+'">'+label+'</a>').join('');
 return topics+other+explore+(results?'<div class="stamp">Town guide · select a listing</div>'+results:'');
}
function pick(name){
 if(mode==='density'||mode==='roads'){parishName=name;civic(mode);return true}
 if(mode==='towns'){const found=inParish(name);const best=found.find(t=>t.places.some(p=>p.kind===kind));if(found.length){showTown((best||found[0]).id,kind);return true}}
 return false;
}
function parish(name){
 return `<div class="g-stamp">Town guide · selected services</div>${inParish(name).map(t=>row(t)).join('')}${button('Road work','roads','data-area="'+name+'"')} ${button('Population density','density','data-area="'+name+'"')}`;
}
function connect(id){
 if(id==='morass')return button('Meet the crocodile','wild','data-view="wetland"','action')+button('Explore Black River','towns','data-town="black-river"');
 if(id==='winnifred')return button('Explore Port Antonio','towns','data-town="port-antonio"');
 if(id==='bob')return '<a class="crumb" href="../culture.html">Explore music and culture</a>';

 return id==='holywell'?button('Visit the forest habitat','wild','data-view="forest"','action'):button('Explore '+town(id).name,'towns','data-town="'+id+'"','action');
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-guide]');if(!b)return;
 const d=b.dataset;
 if(sheet.open)sheet.close();
 if(!mode)lastFocus=b.closest('#sheet')?$('find'):b;
 if(d.area&&parishPaths.has(d.area))parishName=d.area;
 if(d.series)measure=d.series;
 const tab=b.closest('.g-switch') && !short.matches;
 if(d.guide==='towns')showTown(d.town||place.id,d.keep?kind:'all',d.item==null?null:Number(d.item));
 if(d.guide==='wild')wildlife(d.view,tab?'content':'');
 if(d.guide in tabs)civic(d.guide,tab?'content':'');
 if(tab)$('content').querySelector('.g-switch [aria-pressed=true]')?.focus({preventScroll:true});
});
function start(){
 const params=new URLSearchParams(location.search),v=params.get('view'),name=params.get('parish');
 if(parishPaths.has(name))parishName=name;
 if(v==='towns')showTown(params.get('town'),params.get('service'),params.has('item')?Number(params.get('item')):null);
 if(v==='safety'&&params.has('series'))measure=params.get('series');
 if(Object.hasOwn(tabs,v))civic(v);
 if(v==='wild')wildlife(params.get('habitat'));
}
function state(){
 if(mode==='wild')return {view:mode,habitat};
 if(mode==='towns')return {view:mode,town:place.id,service:kind,item:$('content').querySelector('.service[open]')?.dataset.service};
 if(mode==='safety')return {view:mode,series:$('series-picker')?.value};
 return {view:mode,parish:parishName};
}
return {clear,ask,parish,pick,search,start,connect,state};
};
