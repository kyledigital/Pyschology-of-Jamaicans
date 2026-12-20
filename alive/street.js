(()=>{
 const $=id=>document.getElementById(id),el=$('streets'),body=document.body,picker=$('town-life');
 const towns=window.TOWNS, names={market:'Market',health:'Health',park:'Park',post:'Post office',library:'Library'};
 const ui={place:towns[0],active:()=>!el.hidden,pins:()=>[...$('stops').children]};
 let scene=null,selected='',prior=null;
 for(const place of towns.slice().sort((a,b)=>a.name.localeCompare(b.name)))picker.add(new Option(place.name,place.id));
 const get=(id)=>towns.find(t=>t.id===id)||towns[0];
 const updateURL=()=>{
  const url=new URL(location.href);url.search='';url.hash='';
  if(ui.active()){url.searchParams.set('view','street');url.searchParams.set('town',ui.place.id);if(selected)url.searchParams.set('stop',selected);if($('closeup').getAttribute('aria-pressed')==='true')url.searchParams.set('zoom','in')}
  history.replaceState(null,'',url)
 };
 function choose(key){
  selected=key;
  const p=ui.place.places.find(t=>t.kind===key);
  const rec=$('city-record');rec.hidden=!p;
  if(p)rec.innerHTML=`<div><strong>${p.name}</strong><small>${p.address}</small></div><p>${p.note}</p><a target="_blank" rel="noopener" href="${p.source}">${p.publisher} · ${p.date}</a><button id="put-away" aria-label="Close service">×</button>`;
  else rec.replaceChildren();
  el.querySelectorAll('[data-stop]').forEach(b=>b.setAttribute('aria-pressed',String(key===b.dataset.stop)));
  scene.focus(key);updateURL()
 }
 function show(id,focus=true){
  if(!ui.active())prior=document.activeElement;
  if(!ui.active()&&!$('detail').hidden)$('close-story').click();
  const p=ui.place=get(id);picker.value=p.id;
  const trip='/transport.html?parish='+encodeURIComponent(p.parish)+'&town='+encodeURIComponent(p.id);
  el.querySelector('.town-transport-link').href=trip;
  el.querySelector('.stage-note a').href=trip+'&view=pickup';
  el.hidden=false;body.classList.add('street-mode');
  $('full-guide').href='?view=towns&town='+p.id;
  $('city-title').textContent=p.name;$('parish-title').textContent=p.parish+' · Illustration';
  $('street-note').innerHTML=window.photoTrail?.town(p.id,true)||'';
  $('street-note').hidden=!$('street-note').childElementCount;
  const keys=Object.keys(names).filter(k=>p.places.some(r=>r.kind===k));
  $('stops').innerHTML=keys.map(k=>`<button data-stop="${k}" tabindex="-1" aria-label="${names[k]}"><img src="assets/town-${k}.svg" alt=""></button>`).join('');
  $('stops-list').innerHTML=keys.map(k=>`<button data-stop="${k}">${names[k]}</button>`).join('');
  if(p.id==='mandeville'){
    $('stops').insertAdjacentHTML('beforeend','<a class="rank" href="taxi.html" aria-label="Taxi stand · play One and Ready!" data-stop="taxi"><b>TAXI</b><span>Play</span></a>');
    $('stops-list').insertAdjacentHTML('beforeend','<a href="taxi.html" class="rank-list">Taxi game</a>');
  }
  scene||=window.paintTown($('streetscape'),ui);
  scene.start();scene.zoom(1);choose('');$('closeup').setAttribute('aria-pressed','false');$('closeup').textContent='Zoom in';
  updateURL();if(focus)picker.focus({preventScroll:true});window.scrollTo(0,0)
 }
 function back(){
  el.hidden=true;body.classList.remove('street-mode');scene?.start();updateURL();
  (prior?.isConnected&&prior!==body?prior:$('street-open')).focus({preventScroll:true})
 }
 picker.onchange=()=>show(picker.value,false);
 $('to-map').onclick=back;
 $('closeup').onclick=e=>{
  const b=e.currentTarget,z=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(z));b.textContent=z?'Zoom out':'Zoom in';scene.zoom(z?1.38:1);updateURL()
 };
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-street],[data-stop],#put-away');
  if(!b||b.matches('a'))return;
  if(b.hasAttribute('data-street'))show(b.dataset.street);
  else {
   const k=b.dataset.stop;
   const prev=selected;choose(k&&k!==selected?k:'');
   if(!k)$('stops-list').querySelector('[data-stop="'+prev+'"]')?.focus({preventScroll:true})
  }
 });
 document.addEventListener('keydown',e=>{
  if(!ui.active()||$('sheet').open)return;
  if(e.key==='Escape'){e.stopImmediatePropagation();selected?choose(''):back()}
  if(e.target===$('streetscape')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();scene.pan(e.key==='ArrowLeft'?-135:135)}
  if(e.key==='/'||e.key==='-'||e.key==='+')e.stopImmediatePropagation()
 },true);
 new MutationObserver(()=>scene?.start()).observe(body,{attributes:true,attributeFilter:['class']});
 const url=new URL(location.href);
 if(url.searchParams.get('view')==='street'){
  show(url.searchParams.get('town'),false);
  const stop=url.searchParams.get('stop');
  if(ui.place.places.some(r=>r.kind===stop))choose(stop);
  if(url.searchParams.get('zoom')==='in')$('closeup').click()
 }
})();
