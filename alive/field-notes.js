// Published photographs by Kyle Hector. A parish connection is not a location pin.
// The first route is a Field Notes journal page or print, the second is the
// closest confirmed atlas view. No guessed coordinates, entry or weather data.
(()=>{
  const journal='https://fieldnotes.kylehector.com';
  const entryHash=location.hash;
  const frames=[
    {id:'reggae-falls',parish:'St. Thomas',place:'Reggae Falls',title:'Reggae Falls',
      file:'reggae-falls',sizes:[560,1000],x:35,y:69,
      alt:'A pipe runs along the Johnson River towards a broad sheet of falling water.',
      clue:'Can you spot the old pipe?',answer:'Follow it upstream. The straight edge across the river is a dam that once helped power the Serge Island sugar estate.'},
    {id:'in-search-of-water',parish:'St. Andrew',place:'Gordon Town',title:'In search of water',
      file:'trail',sizes:[480,900],x:60,y:62,
      alt:'Hikers in red and blue descend a rocky path through the trees.',
      clue:'How many people are ahead?',answer:'Two hikers, one in red and one in blue. Follow them in Kyle’s photographs, from the dry ridge to the waterfall.'},
    {id:'when-the-dust-settles',parish:'Manchester',town:'mandeville',place:'Ward Avenue, Mandeville',title:'When the dust settles',
      file:'dust',sizes:[480,900],x:38,y:47,
      alt:'Pale dust coats a cluster of leaves on Ward Avenue.',
      clue:'Why do the leaves look grey?',answer:'Look closely at their edges. That pale coating is dust. Kyle followed it from the plants to the yards on Ward Avenue.'},
    {id:'the-weight-of-water',parish:'St. Elizabeth',landmark:'ys',place:'YS Falls',title:'The weight of water',
      file:'ys-falls-lightroom',sizes:[480,800],x:41,y:29,
      alt:'Two visitors stand above a cascade at YS Falls, framed by green foliage.',
      clue:'Can you find the two visitors?',answer:'Look up at the top pool. Those two figures give the falls their scale. Kyle asks how a river can look so full when a tap runs dry.'},
    {id:'mona-reservoir',parish:'St. Andrew',place:'Mona Reservoir',print:true,
      file:'mona-reservoir',sizes:[640,1400],x:37,y:65,
      alt:'Sunlight on the reservoir and a narrow path reaching out from the bank.',
      clue:'What reaches into the water?',answer:'A narrow walkway ends in a square. Trace the line back to the bank, then look at how close the city comes to the water.'},
    {id:'hanover-coast',parish:'Hanover',place:'Hanover coast',title:'The Hanover coast',print:true,
      file:'hanover-coast',sizes:[640,1400],x:35,y:42,
      alt:'A road curves along a wooded headland beside the grey-blue sea.',
      clue:'Which curve did you see first?',answer:'Follow the bend in the road, then the edge of the sea. For a stretch, the two lines run almost side by side.'}
  ];
  const sheet=document.getElementById('sheet'),roll=document.getElementById('fn-roll');
  const section=document.getElementById('field-notes'),stage=document.getElementById('fn-frame');
  const frameFor=id=>frames.find(f=>f.id===id);
  const kind=f=>f.print?'Photographic print':'Photo essay';
  const path=f=>journal+(f.print?'/prints/':'/journal/')+f.id+'/';
  const file=(f,i=0)=>'assets/field-notes/'+f.file+'-'+f.sizes[i]+'.webp';
  const atlas=f=>(f.landmark?'landmark='+f.landmark:f.town?'view=towns&town='+f.town:'parish='+encodeURIComponent(f.parish));
  const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
  const no=f=>String(frames.indexOf(f)+1).padStart(2,'0');
  function invitation(f,context){
    const large=context==='album';
    const label=f.title||f.place;
    const mark=context+'-'+f.id;
    const origin=large?'frame-'+f.id:mark;
    return `<article class="fn-piece fn-${context}" data-frame="${f.id}" id="${mark}" style="--look-x:${f.x}%;--look-y:${f.y}%">
      <figure>
        <img class="fn-image" loading="lazy" decoding="async" src="${file(f)}" ${large?'srcset="'+file(f)+' '+f.sizes[0]+'w, '+file(f,1)+' '+f.sizes[1]+'w" sizes="(max-width:760px) 92vw, 54vw"':''} alt="${esc(f.alt)}">
        <i aria-hidden="true"></i><figcaption>${large?'Frame '+no(f)+' / 06':'Field Notes · Kyle Hector'}</figcaption>
      </figure>
      <div class="fn-words">
        <div class="fn-kicker">${kind(f)} · ${label===f.place||f.print?f.parish:large?f.place+', '+f.parish:f.place}</div>
        <h3>${label}</h3>
        <button class="fn-spot" type="button" aria-controls="clue-${mark}" aria-expanded="false">
          <span class="fn-visitor"><img src="/assets/finds/anancy.svg" width="68" height="65" alt=""></span>
          <span><b>Anansi</b><span>${f.clue}</span></span>
        </button>
        <p class="fn-answer" id="clue-${mark}" hidden>${f.answer}</p>
        <div class="fn-links"><a class="fn-read" data-return="${origin}" href="${path(f)}">${f.print?'View the print':'Read the story'}</a>
        ${large?'<a href="?'+atlas(f)+'#photo-'+f.id+'">Explore '+(f.town?'Mandeville':f.landmark?f.place:f.parish)+'</a>':'<a class="fn-see" href="#frame-'+f.id+'">All photos</a>'}</div>
      </div>
    </article>`;
  }
  function select(f){
    if(!f)return;
    if(stage.firstElementChild?.dataset.frame!==f.id){
      stage.innerHTML=invitation(f,'album');
      watch(stage);
    }
    for(const btn of roll.children)btn.setAttribute('aria-pressed',String(btn.dataset.select===f.id));
    document.getElementById('fn-selection').textContent=f.place+' · '+kind(f);
  }
  // Remember a map view using only the atlas's own navigation fields. This
  // fragment stays client-side and never becomes an arbitrary return URL.
  function pointBack(link){
    const dest=new URL(link.href);const back=new URLSearchParams();
    const here=new URLSearchParams(location.search);
    for(const key of ['parish','collection','landmark','place','view','town','service','item','stop','zoom','time','map','layer','habitat','series','project','step','sample','trees','pins','region','area']){
      const v=here.get(key);if(v&&/^[a-z0-9 .,\-]{1,80}$/i.test(v))back.set(key,v);
    }
    if(location.hostname==='jamaicanpsychology.kylehector.com')back.set('site','book');
    dest.hash='atlas='+link.dataset.return+(back.size?'&'+back.toString():'');
    link.href=dest.href;
  }
  let quiet=false;
  function preference(){
    try{quiet=localStorage.getItem('jp-anansi-quiet')==='1'}catch{}
    section.ownerDocument.body.classList.toggle('fn-quiet',quiet);
  }
  preference();
  addEventListener('storage',preference);addEventListener('pageshow',preference);
  document.addEventListener('anansi-preference',preference);
  const seen=new Set();
  const motion=()=>!document.body.classList.contains('still')&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&window.islandMotion?.current()!==false;
  const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{
    for(const {target, isIntersecting} of entries){
      if(!isIntersecting)continue;
      observer.unobserve(target);
      const id=target.closest('[data-frame]').dataset.frame;
      if(!quiet&&motion()&&!seen.has(id)){
        seen.add(id);target.classList.add('fn-drop');
      }
    }
  },{threshold:.35}):null;
  function watch(node){
    for(const tip of node.querySelectorAll('.fn-spot'))observer?.observe(tip);
    for(const link of node.querySelectorAll('.fn-read'))pointBack(link);
  }
  for(const id of ['content','street-note']){
    const host=document.getElementById(id);
    new MutationObserver(()=>{
      watch(host);
      const match=host.querySelector('.fn-piece');
      if(match&&!hashFrame())select(frameFor([...host.querySelectorAll('.fn-piece')].find(item=>'#'+item.id===location.hash)?.dataset.frame||match.dataset.frame));
    }).observe(host,{childList:true});
  }
  roll.innerHTML=frames.map(f=>`<button type="button" data-select="${f.id}" aria-controls="fn-frame"><img loading="lazy" decoding="async" src="${file(f)}" alt=""><span>${f.place}</span></button>`).join('');
  section.insertAdjacentHTML('beforeend','<span id="fn-selection" class="sr" role="status"></span>');
  function hashFrame(){return frameFor(location.hash.replace(/^#frame-/,''))}
  select(hashFrame()||frames[0]);
  roll.addEventListener('click',e=>{
    const b=e.target.closest('[data-select]');if(!b)return;
    select(frameFor(b.dataset.select));
    history.replaceState(history.state,'','#frame-'+b.dataset.select);
    if(stage.getBoundingClientRect().top<0)stage.scrollIntoView({block:'start',behavior:motion()?'smooth':'instant'});
  });
  document.addEventListener('click',e=>{
    const btn=e.target.closest('.fn-spot');
    if(btn){
      const box=btn.closest('.fn-piece'),open=btn.getAttribute('aria-expanded')!=='true';
      btn.setAttribute('aria-expanded',String(open));
      box.classList.toggle('fn-found',open);
      box.querySelector('.fn-answer').hidden=!open;
      if(open){
        const r=box.getBoundingClientRect();
        if(r.top<0||r.bottom>innerHeight)box.scrollIntoView({block:'center',behavior:motion()?'smooth':'instant'});
      }
    }
    const read=e.target.closest('.fn-read');
    if(read)pointBack(read);
    const choice=e.target.closest('[data-fn-search]');
    if(choice)sheet.close();
    const hash=e.target.closest('a[href^="#frame-"],a[href="#field-notes"]');
    if(hash){
      const f=frameFor(hash.hash.slice(7))||frameFor(document.querySelector('body.street-mode #street-note .fn-piece,body:not(.street-mode) #content .fn-piece')?.dataset.frame);
      if(f)select(f);
      if(hash.hash===location.hash)showHash();
    }
  });
  function showHash(){
    const f=hashFrame();
    if(f)select(f);
    const node=f||location.hash==='#field-notes'?section:
      /^#(?:photo|street)-[a-z-]+$/.test(location.hash)?document.getElementById(location.hash.slice(1)):null;
    if(node){
      const focus=node===section?node:node.querySelector('.fn-spot');
      focus?.focus({preventScroll:true});
      node.scrollIntoView({block:node===section?'start':'center',behavior:'instant'});
    }
  }
  addEventListener('hashchange',()=>requestAnimationFrame(showHash));
  // The map normalises town filters and street stops on first render. Restore
  // only a matching photo anchor after that initial URL rewrite.
  addEventListener('DOMContentLoaded',()=>{
    if(!location.hash&&(entryHash==='#field-notes'||frameFor(entryHash.match(/^#frame-([a-z-]+)$/)?.[1])||
      (/^#(?:photo|street)-[a-z-]+$/.test(entryHash)&&document.getElementById(entryHash.slice(1))))){
      history.replaceState(history.state,'',entryHash);
    }
    requestAnimationFrame(showHash);
  },{once:true});
  window.photoTrail={
    mapFrames:frames.map(f=>({parish:f.parish,src:file(f),place:f.place,id:f.id})),
    // A related story, never a substitute for a photograph of the selected site.
    nearby(site){
      const f=frameFor(({holywell:'in-search-of-water',morass:'the-weight-of-water',bob:'reggae-falls'})[site]);
      if(!f)return '';
      return `<a class="fn-nearby" href="#frame-${f.id}">
        <img src="${file(f)}" alt="" loading="lazy" width="83" height="80">
        <span><small>Elsewhere in ${f.parish}</small>See ${f.place} with Anansi</span>
        <img src="/assets/finds/anancy.svg" alt="" width="42" height="42">
      </a>`;
    },
    parish:p=>frames.filter(f=>f.parish===p).map(f=>invitation(f,'photo')).join(''),
    place:id=>frames.filter(f=>f.landmark===id||id==='reggae-falls'&&f.id===id).map(f=>invitation(f,'photo')).join(''),
    town:(name,street=false)=>frames.filter(f=>f.town===name).map(f=>invitation(f,street?'street':'photo')).join(''),
    tip(){
      const inStreet=document.body.classList.contains('street-mode');
      const host=document.getElementById(inStreet?'street-note':'content');
      const piece=[...host.querySelectorAll('.fn-piece')].find(el=>'#'+el.id===location.hash)||host.querySelector('.fn-piece');
      if(!piece)return;
      const f=frameFor(piece.dataset.frame);
      return ['A photo from '+f.place,f.clue+' I’ll show you where to look in Kyle’s photograph.', 'Find the detail','#'+piece.id,'detail'];
    },
    search(value,norm){
      if(value.length<2)return '';
      const matches=frames.filter(f=>norm([f.title,f.place,f.parish,'field notes kyle hector photography photos',f.id].join(' ')).includes(value));
      return matches.length?'<div class="stamp">Field Notes · Kyle Hector</div>'+matches.map(f=>
        '<a class="fn-hit" data-fn-search href="#frame-'+f.id+'"><img alt="" src="'+file(f)+'"><span>'+f.place+'<small>'+kind(f)+' · '+f.parish+'</small></span></a>').join(''):'';
    }
  };
})();
