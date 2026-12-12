(()=>{
 const nav=document.getElementById('arcade-nav');
 if(!nav)return;
 const gameURL=slug=>(slug==='patty'?'/':'/alive/')+slug+'.html';
 const games={taxi:'One and Ready!',patty:'Patty Dash',riddim:'Riddim Recall',domino:'Domino Yard',lunch:'Lunch Rush'};
 nav.innerHTML=`<a class="an-home" href="/alive/arcade.html" aria-label="Jamaica Pulse Arcade, all games"><svg width="32" height="28" viewBox="0 0 40 35" aria-hidden="true"><path fill="#ffbc42" d="M1 20a19 19 0 0 1 38 0Z"/><path d="M1 24q5-4 10 0t10 0t10 0t8 0M1 31q5-4 10 0t10 0t10 0t8 0" fill="none" stroke="#84e6ce" stroke-width="3"/></svg><span>Jamaica Pulse <i>Arcade</i></span></a>
 <button class="an-menu" type="button" aria-expanded="false" aria-controls="an-links">Games</button>
 <nav id="an-links" aria-label="Island games">${Object.entries(games).map(([slug,name])=>`<a href="${gameURL(slug)}" ${location.pathname===gameURL(slug)?'aria-current="page"':''}>${name}</a>`).join('')}<a href="/pulse.html">Pulse</a></nav>
 <button type="button" class="an-motion" aria-label="Background motion" aria-pressed="true"></button>`;
 const menu=nav.querySelector('.an-menu'),toggle=nav.querySelector('.an-motion'),links=nav.querySelector('#an-links');
 function show(on){menu.setAttribute('aria-expanded',String(on))}
 menu.onclick=()=>{
  const opening=menu.getAttribute('aria-expanded')!=='true';
  if(opening){window.dispatchEvent(new Event('arcadepause'));menu.focus({preventScroll:true})}
  show(opening)
 };
 window.addEventListener('resize',()=>{if(!menu.offsetWidth)show(false)});
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){
   e.stopImmediatePropagation();show(false);menu.focus()
  }
 },true);
 document.addEventListener('click',e=>{if(!menu.contains(e.target))show(false)});
 nav.addEventListener('focusout',e=>{if(!links.contains(e.relatedTarget)&&e.relatedTarget!==menu)show(false)});
 function set(enabled){
  document.documentElement.classList.toggle('quiet',!enabled);
  toggle.setAttribute('aria-pressed',String(enabled));
  toggle.textContent=enabled?'Motion on':'Motion off';
  window.dispatchEvent(new CustomEvent('arcademotion',{detail:{enabled}}))
 }
 islandMotion.bind(toggle,set)
})();
