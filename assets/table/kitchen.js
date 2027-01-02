import {savedMenu, watchMenu, dishes, byId, references, roots, sizes, measure, pick, islandDay, cover, urlFor, matching} from './menu.js';
import {play,showSaved} from './sunday.js';
const q = id => document.getElementById(id);
const view = q('kt-view'), index = q('kt-index'), search = q('kt-terms'), time = q('kt-time'), people = q('kt-size');
const types = ['All','Mains','Sides','Meat-free','Sweets','Drinks'];
const dishesByType = d => filter==='All'||(filter==='Meat-free'?(d.plants||d.id==='bun'):d.kind+'s'===filter);
const shelves = new Map([['Long-grain white rice, dry','rice'],['Peeled yellow yam','yam'],['Jamaican callaloo (amaranth)','callaloo'],['Tomato','tomato'],['Prepared jerk seasoning','jerk'],['Jamaican spice bun','bun'],['Sweet potato, peeled','potato'],['Carrot','carrot'],['Cooking oil','oil'],['Vegetable oil','oil']]);
const speaker = '/assets/finds/anancy.svg';
const ticked = new Map(), learned = new Set();
let filter='All', current=pick(), currentDay=islandDay(), wasCard='', lastHash='', pageName=document.title;
const art = (d,lazy=false)=>`<img src="${cover(d)}" width="400" height="320" alt="" ${lazy?'loading="lazy"':''}>`;
const speak = text=>{q('kt-live').textContent=text};
function visit(node,position='start'){
 node.focus({preventScroll:true});
 node.scrollIntoView({behavior:'instant',block:position});
}
function special(){
 const daily=current.id===pick().id;
 q('kt-special').innerHTML=`<span class="kt-tag">${daily?'Today’s pick':'Another idea'} · ${current.time} min</span>
  <a class="kt-special-link" href="${urlFor(current,+people.value)}">${art(current)}<b>${current.name}</b></a>
  <button class="kt-deal" data-draw type="button">Surprise me</button>`;
}
function cards(){
 const results=dishes.filter(d=>dishesByType(d)&&(!+time.value||d.time<=+time.value)&&matching(d,search.value));
 q('kt-result-count').textContent=`${results.length} of ${dishes.length} dishes`;
 for(const b of q('kt-facets').children)b.setAttribute('aria-pressed',b.textContent===filter);
 q('kt-cards').innerHTML=results.length?results.map(d=>`<a class="kt-card" id="pick-${d.id}" href="${urlFor(d,+people.value)}" style="--dish:${d.colour}">
    <div class="kt-art">${art(d,true)}<span>${d.time} min</span></div>
    <div><small>${d.thread}</small><h3>${d.name}</h3><p>${d.note}</p><strong>Cook for ${people.value}</strong></div>
   </a>`).join(''):`<div class="kt-empty"><h3>Nothing in this pot yet</h3><p>Try one ingredient or allow a little longer.</p><button class="kt-btn" data-clear>Show all dishes</button></div>`;
 const link=q('kt-special').querySelector('a');if(link)link.href=urlFor(current,+people.value);
}
q('kt-facets').innerHTML=types.map(t=>`<button type="button" data-filter>${t}</button>`).join('');
q('kt-search').addEventListener('input',cards);
q('kt-search').addEventListener('submit',event=>{event.preventDefault();visit(q('kt-cards').querySelector('a,button'),'center')});
q('kt-search').addEventListener('reset',()=>{filter='All';requestAnimationFrame(()=>{cards();search.focus()})});
index.addEventListener('click',e=>{
 const b=e.target.closest('button,a');if(!b)return;
 if(b.matches('[data-draw]')){
  const others=dishes.filter(d=>d!==current);
  current=others[Math.floor(Math.random()*others.length)];special();
  q('kt-special').querySelector('button').focus({preventScroll:true});
  speak(`${current.name}, ${current.time} minutes`);
 }
 if(b.matches('[data-clear]'))q('kt-search').reset();
 if(b.matches('[data-filter]')){filter=b.textContent;cards()}
 if(b.matches('.kt-card'))wasCard=b.id;
 if(b.getAttribute('href')==='#find')wasCard='';
});
function checklist(d,n){
 const owned=ticked.get(d.id)||new Set();
 ticked.set(d.id,owned);
 return d.ingredients.map((item,i)=>{
  const shelf=shelves.get(item[0]);
  return `<li><label><input type="checkbox" data-got="${i}" ${owned.has(i)?'checked':''}><span>${item[0]}</span><b>${measure(item,n)}</b></label>${shelf?`<a class="kt-price" href="/life-costs.html#pantry-${shelf}" target="_blank" rel="noopener" aria-label="Look up ${item[0]} in a new tab">Compare packs</a>`:''}</li>`;
 }).join('');
}
function refreshList(d,n){
 const has=ticked.get(d.id);
 const lines=d.ingredients.filter((_,i)=>!has.has(i)).map(item=>measure(item,n)+' · '+item[0]);
 q('kt-todo').textContent=lines.length?`${lines.length} left to check for ${n}`:'Everything’s here!';
 q('kt-copy').disabled=!lines.length;
 q('kt-reset').disabled=!has.size;
 q('kt-message').textContent='';
 q('kt-manual').hidden=true;
 return [`${d.name} for ${n}`, ...lines].join('\n');
}
function bindList(list,d,n){
 list.onchange=e=>{if(e.target.hasAttribute('data-got')){
  const set=ticked.get(d.id);set[e.target.checked?'add':'delete'](+e.target.dataset.got);refreshList(d,n);
 }};
 refreshList(d,n);
 q('kt-reset').onclick=()=>{
  ticked.get(d.id).clear();list.querySelectorAll('input').forEach(box=>box.checked=false);refreshList(d,n);list.querySelector('input').focus({preventScroll:true});
 };
 q('kt-copy').onclick=async()=>{
  const value=refreshList(d,n),note=q('kt-message'),manual=q('kt-manual');
  try{await navigator.clipboard.writeText(value);note.textContent='Shopping list copied.'}
  catch{note.textContent='Select and copy your list below.';manual.hidden=false;manual.value=value;manual.focus();manual.select()}
 };
}
function dinnerList(host,plates){
 const all=plates.map(id=>byId[id]);
 const ingredients=new Map();
 for(const dish of all){
  for(const [name,base,unit] of dish.ingredients){
   const key=name+'|'+unit,amount=Array.isArray(base)?base[2]:base*1.5;
   if(base==null){ingredients.set(key,[name,null,unit]);continue}
   const line=ingredients.get(key)||[name,[0,0,0],unit];
   line[1][2]+=amount;
   ingredients.set(key,line);
  }
 }
 const meal={id:'table-'+plates.join('-'),name:all.map(d=>d.name).join(' + '),ingredients:[...ingredients.values()]};
 host.innerHTML=`<summary>Shopping list for six</summary>
  <p>Same ingredients and units added together. Tick what you have and copy the rest.</p>
  <ul class="kt-list">${checklist(meal,6)}</ul>
  <p class="kt-count" id="kt-todo" role="status"></p>
  <div class="kt-actions"><button class="kt-btn" id="kt-copy">Copy shopping list</button><button id="kt-reset">Untick all</button></div>
  <p id="kt-message" role="status"></p><textarea id="kt-manual" readonly hidden rows="8" aria-label="Your menu shopping list"></textarea>
  <p class="kt-fine">Ticks stay on this page. Compare pack sizes and dates separately from the game budget.</p>`;
 bindList(host,meal,6);
}
function foodStories(){
 document.title='Food stories · Out of many, one table | Learn Jamaica';
 const journey=[];
 for(let d=byId.bammy;d&&!journey.includes(d);d=byId[d.next])journey.push(d);
 const complete=learned.size===dishes.length;
 const first=journey.find(d=>!learned.has(d.id));
 view.innerHTML=`<section class="kt-journey">
  <div class="kt-welcome">
   <div><span class="kt-kicker">Food stories · Jamaica</span>
    <h1 tabindex="-1">Out of many, <em>one table.</em></h1>
    <p>Follow a flatbread from bammy to roti, then take the chickpeas from curry to hummus. Each dish tells one part of Jamaica’s story.</p></div>
   <div class="kt-miles">
    <img src="${speaker}" width="63" height="60" alt="Nansi">
    <strong>${learned.size} of ${dishes.length} stories</strong>
    <p>${complete?'Yuh know the whole menu! Who’s coming over for dinner?':'Answer my question at each table. I’ll keep count while you’re here.'}</p>
    <a href="${complete?'#sunday':'#story-'+first.id+'-'+people.value}" class="kt-btn">${complete?'Play Sunday Dinner':learned.size?'Keep exploring':'Start with bammy'}</a>
   </div>
  </div>
  <div class="kt-trail">${journey.map((d,i)=>`<a href="#story-${d.id}-${people.value}" id="tale-${d.id}" style="--dish:${d.colour}">
   <div>${art(d,i>4)}<span>${learned.has(d.id)?'✓ Done':String(i+1).padStart(2,'0')}</span></div>
   <div><small>${d.thread}</small><h2>${d.short}</h2></div></a>`).join('')}</div>
  <div class="kt-actions"><a href="#menu">Back to recipes</a><a href="/heritage.html#ethnic-groups">Meet the communities</a><a href="#sunday">Play Sunday Dinner</a></div>
 </section>`;
}
function recipe(d,n){
 const other=byId[d.next];
 document.title=d.name+' · What to cook | Learn Jamaica';
 people.value=String(n);cards();
 view.innerHTML=`
 <div class="kt-recipe" style="--dish:${d.colour}">
 <section class="kt-banner">
  <div class="kt-art">${art(d)}</div><div class="kt-recipe-intro">
   <span class="kt-kicker">${d.kind} · About ${d.time} minutes</span>
   <h1 id="dish-name">${d.name}</h1><p>${d.note}</p>
   <div class="kt-actions"><a class="kt-btn" href="#shop-${d.id}-${n}">Ingredients</a><a href="#method-${d.id}-${n}">How to cook</a><a href="#story-${d.id}-${n}">The story</a></div>
  </div>
 </section>
 <div class="kt-columns">
  <section id="kt-shop" tabindex="-1">
   <h2>What you <em>need</em></h2>
   <div class="kt-size" role="group" aria-label="How many people?"><span>People</span>${sizes.map(x=>`<button aria-pressed="${x===n}" data-size="${x}">${x}</button>`).join('')}</div>
   <p>Tick what you have. Copy what’s left for the shop.</p>
   <ul class="kt-list">${checklist(d,n)}</ul>
   <p class="kt-count" id="kt-todo" role="status"></p>
   <div class="kt-actions"><button class="kt-btn" id="kt-copy">Copy shopping list</button><button id="kt-reset">Untick all</button></div>
   <p id="kt-message" role="status"></p>
   <textarea readonly hidden id="kt-manual" aria-label="Shopping list to copy" rows="6"></textarea>
   <p class="kt-fine">Ticks last while this page is open. <a href="/life-costs.html#food-shop" target="_blank" rel="noopener">Food prices</a> cover selected packs. Check the type, quantity and date before comparing.</p>
  </section>
  <section id="kt-method" tabindex="-1"><h2>How to <em>cook</em></h2>
   <ol class="kt-method">${d.steps.map(s=>`<li>${s}</li>`).join('')}</ol>
   <p class="kt-tip">${d.tip}</p>
   <p class="kt-fine">Learn Jamaica home version. Timing is a guide. Check ingredient labels and allow extra time for larger batches.</p>
   <div class="kt-actions"><button id="kt-print">Print recipe</button><button id="kt-share">Share recipe</button>${d.id==='rice'?'<a href="/one-table.html#recipe">Rice and peas lesson</a>':''}</div>
   <div id="kt-shared" class="kt-fine" role="status"></div>
  </section>
 </div>
 <section id="kt-story" tabindex="-1">
  <div class="kt-story-copy">
   <div class="kt-place"><span style="--dish:${d.colour}">${art(d)}</span><div><a href="#food-stories" class="kt-kicker">Food stories</a><b>${d.thread}</b></div></div>
   <h2>${d.story}</h2><p>${d.history}</p>
   <div class="kt-actions"><a href="#dish-${d.id}-${n}">Cook ${d.short}</a><a href="/heritage.html#${d.root?'story-'+d.root:'ethnic-groups'}">${roots[d.root]||'Explore Jamaican heritage'}</a>
   <details><summary>Sources</summary>${d.refs.map(key=>`<a target="_blank" rel="noopener noreferrer" href="${references[key][1]}">${references[key][0]}</a>`).join('')}</details></div>
  </div>
  <div class="kt-quiz">
   <strong><img src="${speaker}" width="62" height="57" alt=""> Nansi asks</strong>
   <h3>${d.question}</h3>
   <div class="kt-pills">${d.answers.map((a,i)=>`<button type="button" data-answer="${i}">${a}</button>`).join('')}</div>
   <p id="kt-answer" role="status">${learned.has(d.id)?d.proof:''}</p>
  </div>
 </section>
 <nav aria-label="Continue cooking" class="kt-again">
  <a href="#story-${other.id}-${n}" class="kt-next-tale" style="--dish:${other.colour}">${art(other,true)}<span>${d.bridge}<strong>${other.short}</strong></span></a>
  <a href="#sunday">Ready to feed six?<strong>Play Sunday Dinner</strong></a>
 </nav>
 <div class="kt-actions"><a class="kt-back" href="#find">Back to recipe finder</a><a href="#food-stories">All food stories</a></div>
 </div>`;
 const list=q('kt-shop');
 bindList(list,d,n);
 q('kt-print').onclick=()=>window.print();
 q('kt-share').onclick=()=>share(d.name,'Try this Jamaican recipe',urlFor(d,n),q('kt-shared'));
 list.querySelectorAll('[data-size]').forEach(button=>button.onclick=()=>{
  if(+button.dataset.size===n)return;
  const y=button.getBoundingClientRect().top;
  n=+button.dataset.size;
  history.replaceState(null,'','#shop-'+d.id+'-'+n);lastHash=location.hash;
  list.querySelectorAll('[data-size]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.size===n));
  list.querySelector('.kt-list').innerHTML=checklist(d,n);bindList(list,d,n);
  view.querySelectorAll('a[href]').forEach(a=>{
   if(a.pathname===location.pathname&&/^#(?:dish|shop|method|story)-[a-z]+-[246]$/.test(a.hash))a.setAttribute('href',a.hash.slice(0,-1)+n);
  });
  people.value=String(n);cards();
  const delta=button.getBoundingClientRect().top-y;if(delta)window.scrollBy(0,delta);
  speak('Updated quantities for '+n+' people. Check you have enough of each item.');
 });
 for(const b of q('kt-story').querySelectorAll('[data-answer]'))b.onclick=()=>{
  const won=+b.dataset.answer===d.correct;
  b.setAttribute('aria-pressed','true');
  b.className=won?'right':'try-again';
  q('kt-answer').textContent=won?'Right so! '+d.proof:'Give it another try. '+d.proof;
  if(won){
   if(!learned.has(d.id))window.YardReply?.show(b,true,'pot',{finale:true});
   learned.add(d.id);
   for(const button of q('kt-story').querySelectorAll('button'))button.disabled=true;
   q('kt-answer').textContent+=learned.size===dishes.length?' You found all 12 stories! Try Sunday Dinner next.':` You’ve explored ${learned.size} of ${dishes.length} stories on this visit.`;
   q('kt-answer').tabIndex=-1; q('kt-answer').focus({preventScroll:true});
  }
 };
}
async function share(title,text,path,status){
 const data={title,text,url:new URL(path,location.origin).href};
 if(navigator.share)try{await navigator.share(data);return}catch(e){if(e.name==='AbortError')return}
 const value=text+' · '+data.url;
 const local=['127.0.0.1','localhost','[::1]'].includes(location.hostname);
 try{await navigator.clipboard.writeText(value);status.textContent=local?'Copied. This review link only works on this computer.':'Copied. Send it to your crew.'}
 catch{
  status.textContent=local?'Copy this review link for this computer.':'Copy this to share.';const box=document.createElement('textarea');
  box.readOnly=true;box.value=value;box.setAttribute('aria-label','Message to copy');status.append(box);box.focus();box.select();
 }
}
function route(first=false){
 const hash=location.hash, previous=lastHash;lastHash=hash;
 savedLink();
 if(hash==='#ask-anansi')return;
 const [,part,id,amount]=hash.match(/^#(dish|shop|method|story)-([a-z]+)-(2|4|6)$/)||[];
 const d=Object.hasOwn(byId,id)&&byId[id];
 const sunday=/^#sunday(?:-\d{4}-\d\d-\d\d)?$/.test(hash);
 const stories=hash==='#food-stories';
 const isIndex=!(d||sunday||stories||hash==='#saved');
 view.hidden=isIndex;index.hidden=!isIndex;
 document.title=pageName;
 if(hash==='#saved'){showSaved(view,dinnerList);return}
 if(stories){
  foodStories();
  const prev=previous.split('-')[1];
  const item=q('tale-'+prev);
  if(item&&previous.startsWith('#story-'))visit(item,'center');else visit(view.querySelector('h1'));
  return;
 }
 if(sunday){
  play(view,share,dinnerList);
  if(!view.querySelector('.sd-quiz,.sd-end'))visit(view.querySelector('h1'));
  return;
 }
 if(d){
  if(previous.split('-').slice(1).join('-')!==id+'-'+amount||!q('kt-shop'))recipe(d,+amount);
  const target=part==='dish'?view.querySelector('.kt-banner'):q('kt-'+part);
  target.tabIndex=-1;visit(target);
  return;
 }
 view.replaceChildren();
 if(hash==='#find'&&wasCard&&q(wasCard)){visit(q(wasCard),'center');wasCard=''}
 else if(hash==='#find')visit(q('find'));
 else if(wasCard&&q(wasCard)&&hash!=='#menu'){visit(q(wasCard),'center');wasCard=''}
 else if(!first||hash==='#menu')visit(q('kitchen'));
}
q('kitchen').addEventListener('click',e=>{
 const tag=e.target.closest('button,a');if(!tag)return;
 if(tag.matches('[data-ask]'))document.dispatchEvent(new CustomEvent('ask-anansi',{detail:tag}));
 if(tag.tagName==='A'&&tag.href===location.href){e.preventDefault();route()}
});
addEventListener('hashchange',()=>route());
function checkDay(){
 if(islandDay()!==currentDay){currentDay=islandDay();current=pick();special()}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkDay()});
addEventListener('pageshow',checkDay);
function savedLink(){q('kt-saved').hidden=!savedMenu()}
watchMenu(savedLink);
function movement(){q('kitchen').classList.toggle('kt-steady',window.islandMotion?.current()===false)}
window.addEventListener('lj-display',movement);
window.addEventListener('pageshow',movement);
window.addEventListener('storage',movement);
movement();special();cards();route(true);
