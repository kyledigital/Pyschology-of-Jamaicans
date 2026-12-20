window.attachParishBook=function({$,parishPaths,openStory,home,showLayer,rootLink,sheet,route}){
 const {parishes,themes,items,links,checked,edition,grid,totals,matches,slices}=window.PARISH_BOOK;
 const groups={...slices,...themes},keys=Object.keys(themes),names=Object.keys(parishes),byId=new Map(items.map(d=>[d.id,d]));
 const current=items.filter(d=>!d.proposal),count=current.length;
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
 const iconClass=i=>['beach','blue-hills','doctor-bird','town','town-library','town-market','town-post','town-park'].includes(i)?'pb-icon':'';
 const art=(icon,ink='#183936')=>`<figure class="pb-art" style="--tone:${ink}"><img class="${iconClass(icon)}" src="assets/${icon}.svg" alt=""><figcaption>Illustration</figcaption></figure>`;
 const stops=items.filter(d=>d.pick).sort((a,b)=>a.pick.index-b.pick.index);
 const detailArt=(n,caption)=>'<figure class="stop-art"><img alt="" width="320" height="320" src="assets/stops/'+n+'.webp"><figcaption>'+caption+'</figcaption></figure>';
 const coastArt=detailArt(15,'Coast · AI illustration');
 const stopArt=d=>detailArt(d.pick.index,'Symbolic artwork · AI illustration');
 const nextStop=d=>{
  const next=stops[(d.pick.index+1)%stops.length];
  return '<button class="pb-all" data-pick="1" data-entry="'+next.id+'">Next stop · '+esc(next.pick.title)+'</button>'
 };
 const beachLinks='<div class="pb-wrap"><a class="pb-topic" href="'+links.shore[1]+'">80 NEPA records</a><button class="pb-topic" data-open="beach">Access stories</button><a class="pb-topic" href="?pins=resorts">Resort areas</a></div>';
 const row=(d,sub)=>`<button class="pb-item" data-entry="${d.id}">${d.pick?'<img class="pick-icon" loading="lazy" width="55" height="55" alt="" src="assets/stops/'+d.pick.index+'.webp">':''}<b>${esc(d.name)}</b><small>${esc(sub||d.p.join(' · '))}</small></button>`;
 const parishButton=p=>`<button class="pb-name" data-parish="${p}">${p}</button>`;
 const topic=(c,p='',txt=groups[c][0])=>`<button class="pb-topic" data-shelf="${c}" data-area="${p}">${esc(txt)}</button>`;
 const choose=(list,id,label,initial)=>`<label>${label}<select id="${id}">${list.map(([value,display])=>`<option value="${value}" ${value===initial?'selected':''}>${esc(display)}</option>`).join('')}</select></label>`;
 const strip=(t)=>`<div class="pb-label">${esc(t)}</div>`;
 const fill=(c,p)=>items.filter(d=>(!p||d.p.includes(p))&&matches(d,c));
 const matrix=`<div id="coverage" tabindex="-1"><h3>What’s in the guide?</h3><p>Pick a number to see the records. A shared place counts once on the island, even when two parishes tell the story.</p>
 <table><caption>Records by parish · ${edition}</caption><thead><tr><th scope="col">Parish</th>${['Coast','Water','Rock','Nature','History','Parks'].map((t,i)=>`<th scope="col" title="${esc(themes[keys[i]][0])}">${t}</th>`).join('')}</tr></thead>
 <tbody>${[...names,''].map(p=>`<tr><th scope="row">${p?parishButton(p):'Island'}</th>${(p?grid[p]:totals).map((v,i)=>`<td>${v?`<button data-shelf="${keys[i]}" data-area="${p}" aria-label="${p||'Island'}, ${esc(themes[keys[i]][0])}, ${v} ${v===1?'entry':'entries'}">${v}</button>`:'<span aria-label="No record">–</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table>
 <p>Water includes falls, rivers and 14 catchments. Rock includes caves and geology. Nature counts protected areas. Parks includes gardens, civic spaces and scenic avenues. The Port Antonio proposal is excluded.</p><p>Kingston and St. Andrew are separate parishes. A dash means we haven’t verified a record for this selection. The guide is partial.</p></div>`;
 $('collections').innerHTML=`<div class="pb-head"><div>${strip('Jamaica Alive   /   14 parishes')}<h2 id="shelf-name">Explore by <em>landscape</em></h2></div><a href="#coverage">See parish coverage</a></div><div class="pb-shelves">${keys.map((k,i)=>`<button data-shelf="${k}"><img loading="lazy" class="${iconClass(themes[k][2])}" alt="" src="assets/${themes[k][2]}.svg"><span><small>0${i+1} / ${totals[i]} records</small>${esc(themes[k][0])}</span></button>`).join('')}</div>
 <div class="pb-note">Illustrated guide · ${count} distinct entries · One proposal shown separately · Updated ${edition}</div>
 <button class="pb-all" data-shelf="all">Search all places</button>${matrix}`;
 let state={};

 const beachButton=p=>'<button class="pb-all shore-open" data-shelf="beaches" data-area="'+esc(p||'')+'">'+(p?'Beaches in '+esc(p):'All beaches')+' · '+fill('beaches',p).length+'</button>';
 function parish(p){
  const b=parishes[p];if(!b)return '';
  const total=fill('all',p).filter(d=>!d.proposal).length;
  return `<div class="pb-local" style="--tone:${b.ink}"><a class="pb-all" href="/transport.html?parish=${encodeURIComponent(p)}">Transport in ${esc(p)}</a>${beachButton(p)}${fill("gardens",p).length?topic("gardens",p,"Gardens & landscapes · "+fill("gardens",p).length):topic("gardens","","Gardens across Jamaica")}<button class="pb-all" data-shelf="all" data-area="${p}">Explore all ${total} records</button>${window.photoTrail?.parish(p)||art(b.icon,b.ink)}<p class="lead">${esc(b.lead)}</p>
  ${strip('Two editor’s picks')}${b.picks.map(k=>row(byId.get(k),themes[byId.get(k).c[0]][0])).join('')}

  <div class="pb-wrap">${keys.map((c,i)=>grid[p][i]?topic(c,p):'').join('')}</div></div>`
 }
 function present(html,ps,c){
  if(sheet.open)sheet.close();
  showLayer(c==='protected'?'protect':'land');home();
  openStory('collection',rootLink+`<a class="crumb" href="#collections">Collections</a>`+html);
  for(const [name,path] of parishPaths)path.classList.toggle('selected',ps.includes(name));
  queueMicrotask(route)
 }
 function detail(d,c,p){
  const k=d.c.includes(c)?c:d.c[0],b=parishes[d.p[0]];
  const photo=window.photoTrail?.place(d.id);
  state={landmark:d.id};
  if(c&&matches(d,c))state.collection=c;
  if(p&&d.p.includes(p))state.parish=p;
  const another=fill(c==='stops'?'stops':k,c==='stops'?'':p||d.p[0]).filter(x=>x.id!==d.id&&!x.proposal).slice(0,3);
  present(`${c==="beaches"?beachButton(p):""}${strip(d.kind)}<h2>${esc(d.name)}</h2><div class="pb-wrap">${d.p.map(parishButton).join('')}</div>
   ${photo||(d.pick?stopArt(d):matches(d,'beaches')?coastArt:art(themes[k][2],b.ink))}${d.note?`<p class="lead">${esc(d.note).replace(/ (Declared \d{2}\/\d{2}\/\d{4}.*$)/,'</p><p class="caption">$1')}</p>`:''}
   <div class="pb-access"><b>Can I visit?</b><p>${esc(d.access||'Current entry, right of access, hours and fees are unverified. Check with the site manager before travelling.')}</p></div>
   ${d.story?`<button class="pb-all" data-place="${d.story}">${({holywell:'Explore Holywell on the map',morass:'Compare the Ramsar wetland',bob:'Read the access evidence',winnifred:'Read the access evidence',harmony:'Open the park story'})[d.story]}</button>`:''}
   <p class="caption">Gold marks ${d.p.length>1?'related parishes':'the parish'}. It does not mark an entrance or trace the site.${photo?'':' The illustration represents a theme.'}</p>
   <div class="pb-cite">${strip('Sources · '+(d.checked||checked))}${d.s.map(ref=>`<a href="${esc(links[ref][1])}">${esc(links[ref][0])}</a>`).join('')}</div>
   <div class="pb-wrap">${c&&slices[c]?topic(c,p):''}${d.c.map(t=>topic(t,p||'',(p?p+' · ':'')+themes[t][0])).join('')}${p?topic('all',p,'All of '+p):''}</div>
   ${d.pick?nextStop(d):''}${another.length&&c!=='stops'?'<h3>Keep exploring</h3>'+another.map(x=>row(x)).join(''):''}`,d.p,k)
 }
 function collection(c,p=''){
  state={collection:c};if(p)state.parish=p;
  const name=c==='all'?'All places':groups[c][0];
  const list=fill(c,p).sort((a,b)=>c==='stops'?a.pick.index-b.pick.index:
   (p?Number(!!b.pick)-Number(!!a.pick):0)||a.name.localeCompare(b.name));
  present(`${strip((p?name:'All Jamaica')+' / field guide')}<h2>${esc(p||name)}</h2>
   ${p&&c==='all'?'<button class="crumb" data-parish="'+p+'">Open parish guide</button>':''}
   ${c==='beaches'||c==='stops'?'<p class="caption">'+esc(groups[c][1])+'</p>':groups[c]?'<details class="pb-filter-note"><summary>What’s included?</summary><p>'+esc(groups[c][1])+'</p></details>':''}
   ${c==='beaches'?'<details><summary>Access labels and quieter ideas</summary><p>Free or Paid requires current admission evidence. Restricted means private or guest access is documented. Not confirmed means check first. No guarantees about swimming, guards or opening times.</p><p>For a slower outing, look up the coast at Priory or Calabash Bay. Editorial suggestions only. Crowds and access vary.</p><p>NEPA’s archive includes Guts River, retained in coastal records. Turtle Beach is listed under Ocho Rios Bay. The St Ann profile also mentions Discovery Bay and Ambiance (formerly Berkley). Separate current entrances unconfirmed.</p><a href="https://jamaica55.gov.jm/profiles-st-ann/st-ann-rivers/">St Ann profile</a>'+beachLinks+'</details>':''}<div class="pb-fields">${choose([['','All Jamaica'],...names.map(n=>[n,n])],'pb-parish','Parish',p)}
   ${choose([['all','All places'],...Object.keys(groups).map(t=>[t,groups[t][0]])],'pb-group','Collection',c)}
   <label>Find a place<input type="search" placeholder="Type a name" id="pb-search" autocomplete="off"></label></div>
   <div class="pb-label" role="status" id="pb-status"></div><div id="pb-list"></div>
   <p class="caption">Partial selection · updated ${edition}. Check each record for access. Gold highlights the selected parish only.</p>`,p?[p]:[],c);
  const normal=x=>x.toLowerCase().replace(/[^a-z0-9]/g,'');
  function show(){
   const q=normal($('pb-search').value);
   const found=list.filter(d=>normal(d.name+' '+d.kind+' '+d.p.join(' ')+' '+(d.aka||'')).includes(q));
   const existing=found.filter(d=>!d.proposal);
   $('pb-status').textContent=existing.length+(existing.length===1?' record':' records')+(found.length>existing.length?' + one proposal':'');
   $('pb-list').innerHTML=found.length?found.map(d=>c==='beaches'?row(d,(p?'':d.p.join(' · ')+' · ')+(['laughing-waters','silver-sands'].includes(d.id)?'Restricted':'Not confirmed')+' · '+(d.id==='ocho-rios-bay-beach'?'Bay beside the cruise pier':d.id==='laughing-waters'?'Private beach on the estate':d.name.includes('Dunn')?'Falls and coast':d.id==='lime-cay'?'Offshore cay':d.id==='silver-sands'?'Guest beach':d.s.includes('shore')?'Archived coastal listing':'Coastal stop')):row(d,
    d.pick&&(c==='stops'||p)?(p?'':d.p.join(' · ')+' · ')+d.note.split(/(?<=[.?!]) (?=[A-Z])/)[0]:
    (d.proposal?'Proposed · ':'')+(p?d.kind:d.p.join(' · ')))).join(''):'<p>No verified match in this selection.</p>'+topic('all','','Clear filters');
  }
  $('pb-group').onchange=$('pb-parish').onchange=e=>{
   const control=e.currentTarget.id;
   collection($('pb-group').value,$('pb-parish').value);$(control).focus({preventScroll:true})
  };
  $('pb-search').oninput=show;show()
 }
 document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-shelf],[data-entry]');
  if(!btn)return;
  const {shelf,area,entry}=btn.dataset;
  if(shelf)collection(shelf,area);
  else if(byId.has(entry)){
   const inList=btn.closest('#pb-list');if(btn.dataset.pick){detail(byId.get(entry),'stops');return}
   detail(byId.get(entry),inList?state.collection:undefined,inList?state.parish:undefined)
  }
 });
 return {state:()=>({...state}),parish,collection,detail,restore(params){
  const d=byId.get(params.get('landmark')),c=params.get('collection'),p=params.get('parish');
  const a=names.includes(p)?p:'',t=Object.hasOwn(groups,c)||c==='all'?c:'';
  if(d)detail(d,t,d.p.includes(a)?a:'');else if(t)collection(t,a);else return false;
  return true
 },search(q,norm){
  if(q.length<2)return '';
  const hits=items.filter(d=>norm(d.name+' '+(d.aka||'')).includes(q)).slice(0,6);
  return hits.length?strip('In the collections')+hits.map(d=>row(d)).join(''):''
 }}
}
