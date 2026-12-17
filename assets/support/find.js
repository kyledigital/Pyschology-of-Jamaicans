import {areas,groups,groupOf,help,contact,sources,checked,callNumber} from './routes.js';
const $=id=>document.getElementById(id),parish=$('parish'),needs=$('needs'),panel=$('suggest'),filters=$('filters');
const ink=[
 '<path fill="#f7ca57" d="M7 26 31 8l25 18v29H7Z"/><path fill="#ec805c" d="M1 27 31 3l31 24-5 6L31 13 6 33Z"/><path fill="#197469" d="M15 37h13v18H15zm21-5h12v11H36Z"/><path d="M42 32v11M36 38h12"/>',
 '<path fill="#60ae89" d="M35 36Q16 34 12 6q26-1 23 30Z"/><ellipse cx="40" cy="26" rx="12" ry="16" fill="#f6b943" transform="rotate(34 40 26)"/><circle cx="19" cy="33" r="10" fill="#dc6848"/><path fill="#f7ca57" d="M4 31h56l-9 24H13Z"/><path d="M9 38h46M12 47h40M24 32l2 22m14-22-2 22"/>',
 '<g transform="rotate(-12 32 32)"><rect x="7" y="12" width="47" height="32" fill="#f9c841"/><path d="M14 17h32v21H14Z" fill="#fce9b3"/></g><rect x="4" y="23" width="54" height="32" rx="4" fill="#4b968e"/><rect x="40" y="32" width="21" height="14" rx="4" fill="#f99057"/><circle cx="47" cy="39" r="2"/><path d="M10 30h20"/>',
 '<path fill="#ef9f3c" d="M24 15Q24 0 32 1t8 14h8q8 2 8 16v25H9V31q0-14 10-16Z"/><path d="M9 34h47M18 23h27"/><rect x="16" y="39" width="34" height="17" rx="4" fill="#e97554"/><path d="M19 46h27m-6 0v5"/>',
 '<path fill="#45958c" d="M13 24v18q16 13 38 0V24Z"/><path fill="#264547" d="M1 22 32 8l31 14-31 15Z"/><path d="m33 22 24 5v17"/><path fill="#f0b737" d="m57 39 4 13h-9Z"/><circle cx="33" cy="22" r="4" fill="#f4c33d"/>'
];
const checkedOff=new Set();
let selected;
const fromUrl=()=>Object.hasOwn(help,location.hash.slice(1))?location.hash.slice(1):'night';
const link=(n,label='Call')=>'<a class="call" href="'+callNumber(n)+'"><span>'+label+'</span> '+n+'</a>';
const sourceLink=id=>'<a href="'+sources[id][1]+'" target="_blank" rel="noopener noreferrer">'+sources[id][0]+'</a>';
for(const area of Object.keys(areas).sort())parish.add(new Option(area,area));
needs.innerHTML=groups.map((row,i)=>'<a href="#'+row[3]+'" data-entry="'+row[0]+'"><svg viewBox="0 0 64 62" fill="none" stroke="#1e231e" stroke-width="2.45" stroke-linejoin="round" aria-hidden="true">'+ink[i]+'</svg><span><b>'+row[1]+'</b><small>'+row[2]+'</small></span><i aria-hidden="true"></i></a>').join('');
function local(){
 const record=help[selected],area=parish.value;
 const [name,number,desc,backup,url]=contact(selected,area);
 $('way').innerHTML='<div class="tag">'+(area&&['night','council','mlss'].includes(record.via)?area+' · ':'')+'First contact</div><h4>'+name+'</h4>'+
 (number?'<p>'+desc+'</p>'+link(number):'<a class="call" href="'+url+'">'+desc+'</a>')+
 (backup?'<div class="alternate">Another contact · '+backup[0]+' <a href="'+callNumber(backup[1])+'">'+backup[1]+'</a></div>':'')+
 (['night','council','mlss'].includes(record.via)?'<button type="button" class="change">'+(area?'Change parish':'Choose a parish')+'</button>':'');
 const change=$('way').querySelector('.change');
 if(change)change.onclick=()=>{parish.focus();parish.scrollIntoView({block:'start'})};
}
function activate(id,jump=false,focus=false){
 selected=id;
 const row=groupOf(id),record=help[id];
 for(const a of needs.children){if(a.dataset.entry===row[0])a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')}
 $('chosen').textContent=row[1];
 if(filters.dataset.mode!==row[0]){
   filters.dataset.mode=row[0];
   filters.innerHTML=row.slice(3).map(k=>'<a href="#'+k+'">'+help[k].label+'</a>').join('');
 }
 for(const a of filters.children){if(a.hash==='#'+id)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')}
 panel.innerHTML='<h3 id="route-name" tabindex="-1">'+record.title+'</h3><p>'+record.text+'</p>'+
 '<div id="way" aria-live="polite"></div><div class="script"><b class="tag">What you could say</b><blockquote>“'+record.ask+'”</blockquote></div>'+
 '<p class="notice">'+record.note+'</p>'+
 '<details class="before"><summary>Get ready <span id="count"></span></summary>'+record.steps.map((s,i)=>'<label><input type="checkbox" value="'+i+'"><span>'+s+'</span></label>').join('')+'</details>'+
 '<details class="refs"><summary>Official sources · '+checked+'</summary><p>Published guidance checked on this date. Some ministry pages can be slow to open. Use the phone number if a page fails.</p>'+record.refs.map(sourceLink).join('')+'</details>'+
 '<div class="paper-end"><button type="button" id="paper">Print my steps</button><a href="#'+record.also+'">Also try · '+help[record.also].label+'</a></div>';
 local();
 const boxes=[...panel.querySelectorAll('input')];
 const updateCount=()=>{$('count').textContent=boxes.filter(b=>b.checked).length+' / '+boxes.length};
 boxes.forEach(b=>{
   const k=id+':'+b.value;b.checked=checkedOff.has(k);
   b.onchange=()=>{if(b.checked)checkedOff.add(k);else checkedOff.delete(k);updateCount()}
 });
 updateCount();$('paper').onclick=()=>print();
 if(jump){
   $('first-call').scrollIntoView({block:'start',behavior:'instant'});
   if(focus)$('chosen').focus({preventScroll:true});
 }
}
parish.onchange=()=>{
 local();
 if(matchMedia('(max-width:820px)').matches && location.hash==='#'+selected){
   $('first-call').scrollIntoView({block:'start'});
   $('chosen').focus({preventScroll:true});
 }
};
let opened=[];
addEventListener('beforeprint',()=>{opened=[...panel.querySelectorAll('details:not([open])')];for(const e of opened)e.open=true});
addEventListener('afterprint',()=>{for(const e of opened)e.open=false});
document.querySelector('.assist').addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#"]');
 if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 const id=link.hash.slice(1);if(!Object.hasOwn(help,id))return;
 e.preventDefault();
 if(location.hash!==link.hash)history.pushState(null,'',link.hash);
 const inGroup=filters.contains(link);
 activate(id,!inGroup,!inGroup);
 if(inGroup&&$('first-call').getBoundingClientRect().top < -65)$('first-call').scrollIntoView({block:'start'});
});
document.addEventListener('support-choice',e=>{
 const {id,area}=e.detail;
 if(!Object.hasOwn(help,id))return;
 if(Object.hasOwn(areas,area))parish.value=area;
 if(location.hash!=='#'+id)history.pushState(null,'','#'+id);
 activate(id,true,true);
});
const boot=()=>activate(fromUrl(),Object.hasOwn(help,location.hash.slice(1)));
addEventListener('hashchange',()=>{if(location.hash!=='#ask-anansi'&&location.hash!=='#need')boot()});
activate(fromUrl());
if(document.readyState==='complete')boot();else addEventListener('load',boot,{once:true});
