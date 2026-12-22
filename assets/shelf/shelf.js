(()=>{
 const $=s=>document.querySelector(s);
 const list=$('#shelf'),all=[...list.children],picker=$('#browse select'),toggle=$('#layout');
 const dialog=$('#cabinet'),screen=$('#screen'),launch=$('#launch');
 const groups=[...document.querySelectorAll('[data-filter]')];
 const field=$('#find-game'),clear=$('#clear-game'),empty=$('#no-games'),story=$('#story-mode');
 const normalize=text=>text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 const terms=new Map(all.map(item=>[item,normalize([item.querySelector('.name').textContent,item.dataset.story,item.dataset.keywords,item.dataset.group,item.querySelector('.stamp').lastElementChild.textContent].join(' '))]));
 const savedKey='lj-arcade-return',legacy={'new-games':'new','coast-games':'coast','playday-games':'playday'};
 let filter='all',current,visible=all;
 // A missing image must leave both controls and the game title intact.
 for(const item of all){
  const img=item.querySelector('img');
  const fallback=()=>{img.hidden=true;img.parentElement.classList.add('no-art')};
  img.addEventListener('error',fallback);
  if(img.complete&&!img.naturalWidth)fallback();
  const preview=item.querySelector('.preview');
  preview.hidden=false;
  preview.onclick=()=>{preview.focus({preventScroll:true});open(item)};
 }
 function availability(){
  for(const a of document.querySelectorAll('a.play')){
   const owner=a===launch?current:a.closest('.cart');
   if(!owner)continue;
   const title=owner.querySelector('.name').textContent;
   const needsNetwork=!!owner.querySelector('a[data-online]');
   const offline=needsNetwork&&!navigator.onLine;
   a.textContent=offline?'Offline':'Play';
   a.setAttribute('aria-label',offline?title+' needs internet':'Play '+title+(needsNetwork?' online':''));
   if(offline)a.setAttribute('aria-disabled','true');else a.removeAttribute('aria-disabled')
  }
  story.hidden=!current?.classList.contains('hero-story')||!navigator.onLine;
 }
 availability();
 addEventListener('online',availability);addEventListener('offline',availability);
 function layout(compact){
  list.classList.toggle('compact',compact);
  toggle.setAttribute('aria-pressed',String(compact));
 }
 function select(value){
  filter=groups.some(b=>b.dataset.filter===value)?value:'all';
  for(const b of groups)b.setAttribute('aria-pressed',String(b.dataset.filter===filter));
  picker.value=filter;
  const query=normalize(field.value).split(' ').filter(w=>w&&!['game','games','play'].includes(w));
  clear.hidden=!field.value;
  visible=all.filter(item=>{
   item.hidden=(filter!=='all'&&!item.dataset.group.split(' ').includes(filter))||!query.every(w=>terms.get(item).includes(w));
   return !item.hidden
  });
  empty.hidden=visible.length!==0;
  $('#browse output').textContent=visible.length+(visible.length===1?' card':' cards')
 }
 function switchTo(value){
  history.replaceState(null,'',location.pathname+location.search+(value==='all'?'':'#'+value));
  select(value)
 }
 for(const b of groups)b.onclick=()=>switchTo(b.dataset.filter);
 picker.onchange=()=>switchTo(picker.value);
 field.oninput=()=>select(filter);
 field.onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing&&visible.length===1)visible[0].querySelector('a.play').click()
 };
 clear.onclick=()=>{field.value='';select(filter);field.focus()};
 empty.querySelector('button').onclick=()=>{field.value='';switchTo('all');field.focus()};
 $('#hero-shelf').href='#heroes';
 $('#hero-shelf').onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();field.value='';switchTo('heroes');
  $('#browse').scrollIntoView({block:'start'});
  visible[0]?.querySelector('.preview').focus({preventScroll:true});
 };
 toggle.onclick=()=>layout(!list.classList.contains('compact'));
 function open(item){
  if(!item)return;
  current=item;
  const title=item.querySelector('.name').textContent;
  $('#code').textContent='Island Arcade  /  '+String(visible.indexOf(item)+1).padStart(2,'0')+' of '+visible.length;
  $('#game-title').textContent=title;
  const ranking=$('#game-board'),board=window.LegendsDirectory?.games[item.id]?.modes[0];
  if(ranking){
   ranking.hidden=!board;
   if(board)ranking.href='/alive/yard-legends.html?game='+encodeURIComponent(board);
  }
  $('#game-intro').textContent=item.dataset.story;
  $('.how span').textContent=item.dataset.how;
  launch.href=item.querySelector('a').href;
  if(item.classList.contains('hero-story'))story.href=launch.href+'&read';
  else story.removeAttribute('href');
  availability();
  const photo=new Image();
  screen.hidden=true;
  $('figcaption').textContent='Loading game screen…';$('figcaption').hidden=false;
  photo.onload=()=>{
   if(item!==current)return;
   screen.src=photo.src;screen.alt=title+' game screen';screen.hidden=false;$('figcaption').hidden=true
  };
  photo.onerror=()=>{
   if(item!==current)return;
   $('figcaption').textContent='Screen preview unavailable. You can still play.'
  };
  photo.src=item.dataset.screen?'/assets/shelf/screen-'+item.dataset.screen+'.jpg':item.querySelector('img').src;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0
 }
 const step=n=>open(visible[(visible.indexOf(current)+n+visible.length)%visible.length]);
 $('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);
 $('.close').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 dialog.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
 });
 dialog.addEventListener('close',()=>{if(!dialog.open)current=null});
 // Retain only this tab's shelf position until the next trip back from that game.
 function remember(item){
  const state={id:item.id,filter,compact:list.classList.contains('compact'),y:Math.round(item.getBoundingClientRect().top)};
  try{sessionStorage.setItem(savedKey,JSON.stringify(state))}catch{}
 }
 document.addEventListener('click',e=>{
  const link=e.target.closest('a.play,#story-mode');
  if(!link)return;
  if(link.getAttribute('aria-disabled')==='true'){e.preventDefault();return}
  if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const item=link===launch||link===story?current:link.closest('.cart');
  if(item?.id==='island-style'&&window.yardView?.play){
   e.preventDefault();
   if(dialog.open)dialog.close();
   window.yardView.play(item.querySelector('a.play'));
   return;
  }
  if(item)remember(item)
 });
 function restore(fromHistory){
  if(dialog.open)dialog.close();
  const key=location.hash.slice(1);
  let item=all.find(g=>g.id===key),state;
  try{
    const last=JSON.parse(sessionStorage.getItem(savedKey));
    sessionStorage.removeItem(savedKey);
    const game=all.find(g=>g.id===last?.id);
    // Private browsing can suppress the referrer even on same-site game links.
    // Only consider the immediate previous entry. Explicit cartridge URLs win.
    const nav=window.navigation;
    const prior=nav?.entries().find(entry=>entry.index===nav.currentEntry.index-1)?.url||document.referrer;
    const returning=game&&!item&&(prior
      ?new URL(prior).pathname===new URL(game.querySelector('a').href).pathname
      :!key||game.dataset.group.split(' ').includes(key));
    if(game&&(!key||key===last.filter||key===game.id)&&(fromHistory||returning)){
      state=last;item=game;layout(state.compact);
      history.replaceState(null,'',location.pathname+location.search+(state.filter==='all'?'':'#'+state.filter))
    }
  }catch{}
  if(!state||!fromHistory)field.value='';
  select(state?.filter||legacy[key]||key);
  if(!item||item.hidden)return;
  const target=item.querySelector('a');
  const fix=()=>{
   const r=item.getBoundingClientRect(),top=Number.isFinite(state?.y)?state.y:(innerHeight-r.height)/2;
   const y=Math.max(12,Math.min(top,innerHeight-r.height-12));
   scrollBy({top:r.top-y,behavior:'instant'});
   if(state)target.focus({preventScroll:true})
  };
  document.fonts.ready.then(()=>requestAnimationFrame(fix))
 }
 $('#browse').hidden=false;
 restore(performance.getEntriesByType('navigation')[0]?.type==='back_forward');
 addEventListener('pageshow',e=>{if(e.persisted)restore(true)});
 addEventListener('hashchange',()=>restore(false));
})();
