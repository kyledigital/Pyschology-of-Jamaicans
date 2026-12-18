(()=>{
const menu=document.querySelector('.fin-nav details');
function close(){menu.open=false;menu.querySelector('summary').focus({preventScroll:true})}
document.addEventListener('keydown',e=>{if(menu.open&&e.key==='Escape')close()});
document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false});
const box=document.querySelector('#ticker');if(!box)return;
for(const b of document.querySelectorAll('[data-order]'))b.onclick=()=>document.querySelector('#trade').textContent=b.dataset.order==='limit'?'No fill. Your maximum is J$11 and the seller wants J$12.':'If all 10 fill at J$12, you pay J$120 plus J$5 = J$125. A market order does not guarantee a price.';
const list=document.querySelector('#symbols'),key='lj-watch-v1',valid=x=>/^[A-Z0-9][A-Z0-9.-]{0,15}$/.test(x);
let items=[];
try{items=JSON.parse(localStorage.getItem(key)||'[]').filter(valid)}catch{}
function draw(save){
 list.replaceChildren();
 for(const x of items){const b=document.createElement('button');b.textContent='Remove '+x;b.onclick=()=>{items=items.filter(y=>y!==x);draw(true);box.focus()};list.append(b)}
 if(save)try{localStorage.setItem(key,JSON.stringify(items))}catch{list.append(' Session only. Storage unavailable.')}
}
draw(false);
document.querySelector('#keep').onclick=()=>{let x=box.value.trim().toUpperCase();if(!valid(x)){box.setCustomValidity('Enter a ticker using letters, numbers, dots or hyphens.');box.reportValidity();return}items=[...new Set([...items,x])];box.value='';draw(true)};
box.oninput=()=>box.setCustomValidity('');
box.onkeydown=e=>{if(e.key==='Enter')document.querySelector('#keep').click()};
})();
document.querySelector('.fin-search')?.addEventListener('click',e=>{document.querySelector('.iw-trigger').click();document.querySelector('.iw-search').addEventListener('close',()=>e.target.focus(),{once:true})});
for(const btn of document.querySelectorAll('#engines button'))btn.onclick=()=>{
for(const other of btn.parentElement.children)other.setAttribute('aria-pressed',other===btn);
for(const model of document.querySelectorAll('[data-engine]'))model.hidden=btn.textContent!=='All'&&btn.textContent!==model.dataset.engine;
document.querySelector('#total').textContent=document.querySelectorAll('[data-engine]:not([hidden])').length+' shown'}
