(() => {
 const $ = s => document.querySelector(s);
 const key = 'lj-watch-v1', q = $('#lookup'), industry = $('#industry');
 const tabs = [...document.querySelectorAll('[data-sector-filter]')];
 const grid = $('.stock-grid'), cards = [...grid.querySelectorAll('article')];
 const empty = $('#empty-list'), status = $('#matches'), compact = $('#compact');
 const featured = cards.filter(c=>c.classList.contains('has-report'));
 const groups = [...featured,...cards.filter(c=>!featured.includes(c))];
 let saved=[], temporary=false, filter='All';
 const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
 function read(){
   if(temporary) return;
   try {
     const list=JSON.parse(localStorage.getItem(key)||'[]');
     saved=Array.isArray(list)?list.filter(t=>typeof t==='string'):[];
   } catch { temporary=true }
 }
 function render(){
   let count=0, inList=0;
   const term=norm(q.value);
   const exactCode=term && cards.some(c=>norm(c.dataset.symbol)===term);
   for(const tab of tabs) tab.setAttribute('aria-pressed', String(tab.dataset.sectorFilter===filter));
   for(const card of cards){
     const {name,symbol,sector,board}=card.dataset;
     const has=saved.includes(symbol), btn=card.querySelector('.save-share');
     const match=filter==='All'||board===filter||(filter==='Watchlist'&&has);
     const search=exactCode ? norm(symbol)===term :
       !q.value.trim() || term && [name,symbol].some(s=>norm(s).includes(term));
     card.hidden=!(match && search && (!industry.value||industry.value===sector));
     if(has) inList++;
     if(!card.hidden) count++;
     const action=has?'Remove from watchlist':'Add to watchlist';
     btn.title=action;
     btn.setAttribute('aria-label',action+' · '+name);
     btn.classList.toggle('is-saved',has);
   }
   $('#saved-count').textContent=inList;
   status.textContent=count+(count===1?' company':' companies')+(temporary?' · Saved until you leave':'');
   empty.hidden=count>0;
   empty.querySelector('p').textContent=filter==='Watchlist'&&!inList?
     'No saved companies here yet. Tap a bookmark to keep a company on this device.':
     'No matches here. Try another stock code or clear the filters.';
 }
 function select(){
   const market=filter==='All'?'':filter.toLowerCase();
   const hash=[market,industry.value.toLowerCase()].filter(Boolean).join('/');
   history.replaceState(null,'',location.pathname+location.search+(hash?'#'+hash:''));
   render();
 }
 function route(){
   const values=location.hash.slice(1).toLowerCase().split('/');
   filter=tabs.find(t=>values.includes(t.dataset.sectorFilter.toLowerCase()))?.dataset.sectorFilter||'All';
   industry.value=[...industry.options].find(o=>o.value&&values.includes(o.value.toLowerCase()))?.value||'';
   read();render();
 }
 function arrange(az){
   grid.classList.toggle('az-list',az);
   compact.setAttribute('aria-pressed',String(az));
   compact.querySelector('span').textContent=az?'Reports first':'A–Z list';
   grid.replaceChildren(...(az?cards:groups));
 }
 for(const tab of tabs) tab.onclick=()=>{
   filter=tab.dataset.sectorFilter;
   if(filter==='Watchlist'){q.value='';industry.value=''}
   select();
 };
 for(const card of cards){
   const btn=card.querySelector('.save-share');
   btn.hidden=false;
   btn.onclick=()=>{
     read();
     const t=card.dataset.symbol;
     saved=saved.includes(t)?saved.filter(x=>x!==t):[...saved,t];
     try {localStorage.setItem(key,JSON.stringify(saved))} catch {temporary=true}
     render();
     if(card.hidden) tabs[3].focus();
   };
 }
 empty.querySelector('button').onclick=()=>{q.value='';industry.value='';filter='All';select();q.focus()};
 q.oninput=render;
 industry.onchange=select;
 compact.onclick=()=>arrange(!grid.classList.contains('az-list'));
 window.addEventListener('pageshow',route);
 window.addEventListener('hashchange',route);
 window.addEventListener('storage',e=>{if(!e.key||e.key===key){read();render()}});
 for(const control of [compact,$('.finder-line'),$('.market-tabs')]) control.hidden=false;
 arrange(false);
 route();
})();
