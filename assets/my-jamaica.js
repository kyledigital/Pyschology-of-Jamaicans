import {savedMenu, watchMenu, dishes, pick, cover, urlFor, islandDay, dateLabel, sunday} from './table/menu.js';
import {parishes, themes, defaults, store, saved, useForVisit, onPreference, handoff, openingLink, matches, openData} from './near-you.js';
const q=id=>document.getElementById('mj-'+id);
const panel=q('choices'),switcher=q('toggle'),lead=q('lead'),more=q('more'),message=q('status');
const ask=document.querySelector('.myja [data-ask]');
let choice=saved()||defaults, day=islandDay(), price=null, active=null;
const count=(n,noun)=>`${n} ${noun}${n===1?'':'s'}`;
const recipes='/what-to-cook.html', game=recipes+'#sunday', prices='/life-costs.html#online-changes', heritage='/heritage.html#ethnic-groups';
const signs={
 table:['What to cook',recipes,'/assets/table/plates/rice.svg'],
 play:['Sunday Dinner',game,'/assets/finds/anancy.svg'],
 work:['Work & training',openingLink,'/assets/images/cast/dre.webp'],
 prices:['Food prices',prices,'/assets/images/pantry/basket.webp'],
 heritage:['Out of Many',heritage,'/assets/images/heritage-families.webp']
};
const moreOrder={
 table:['work','play','prices','heritage'],
 work:['table','prices','heritage','play'],
 play:['work','table','prices','heritage'],
 prices:['work','table','play','heritage'],
 heritage:['work','table','prices','play']
};
const weekGames=[
 ['Pushcart Derby','Carry the oranges down Citrus Ridge. Can you beat your best time?','pushcart'],
 ['Dandy Shandy','Dodge a juice box at Mango Hill. Pass the challenge to a friend.','dandy-shandy']
];
function custom(open){
 switcher.setAttribute('aria-expanded',String(open));panel.hidden=!open;
 if(open){
  q('topic').value=choice.topic;q('parish').value=choice.parish;
  q('topic').focus({preventScroll:true});
 }else switcher.focus({preventScroll:true});
}
switcher.hidden=false;
for(const [value,label] of Object.entries(themes))q('topic').add(new Option(label,value));
for(const name of parishes)q('parish').add(new Option(name,name));
switcher.onclick=()=>custom(panel.hidden);
panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();custom(false)}});
panel.onsubmit=e=>{
 e.preventDefault();
 choice={topic:q('topic').value,parish:q('parish').value};
 const persist=e.submitter?.value==='remember';
 message.textContent=persist?(store(choice)?'Saved in this browser. Change it any time.':'Saving is off here. Showing your choices for this visit.'):'Trying this layout. Your saved choices are unchanged.';
 custom(false);render();
};
q('forget').onclick=()=>{
 choice=defaults;
 message.textContent=store(null)?'Your homepage choices have been cleared.':'Storage is unavailable. Showing the standard view.';
 custom(false);render();
};
ask.hidden=false;ask.onclick=()=>document.dispatchEvent(new CustomEvent('ask-anansi',{detail:ask}));
document.getElementById('my-jamaica').addEventListener('click',e=>{
 if(e.target.closest('[data-local-openings]'))handoff(e,choice);
});
function showMenu(){q('menu').hidden=!savedMenu()}
watchMenu(showMenu);
showMenu();
function progress(){
 let text='See your stamps and finds',detail='';
 try{
  const a=JSON.parse(localStorage.getItem('jamaica-pulse:island-passport:1')||'null');
  const stops=a?.picks?.length===5&&Array.isArray(a.picks)?a.picks.filter(x=>[0,1,2].includes(x)).length:0;
  const extras=['slang','sound','crew','wild','road','table','roots','yardtime'].filter(t=>localStorage.getItem('jp-extra-stamp-1:'+t)==='1').length;
  const finds=Number(q('stamps').dataset.found)||0, available=Number(q('stamps').dataset.available)||0;
  if(stops+extras+finds)text=`${count(stops+extras,'stamp')} · ${count(finds,'find')}`;
  detail=`<a href="/play.html#passport">${stops}/5 Island Passport</a><a href="/play.html#journeys">${extras}/8 bonus stamps</a><a href="/play.html#finds">${available?finds+'/'+available+' ':''}Nansi finds</a>`;
 }catch{detail='<a href="/play.html">Play without saving</a>'}
 const el=q('stamps');
 el.querySelector('summary').textContent=text;
 el.querySelector('div').innerHTML=`${detail}<a href="/alive/player.html">Arcade Pass</a>`;
}
async function priceCheck(){
 try{
  if(!window.FoodWatch)await import('./js/food-watch.js');
  const data=await window.FoodWatch.ready;
  price=window.FoodWatch.movement(data,new Date(day*864e5).toISOString().slice(0,10))||false;
 }catch{price=false}
 details();
}
function details(){
 const result=matches(choice), area=choice.parish||'All Jamaica';
 const mini=document.getElementById('mj-work');
 const info=result?.entries.length?`${count(result.jobs,'job')} · ${count(result.courses,'course')}`:result?.partial?'Check sources':result?.remote?'Check remote options':result?'See other parishes':'Browse by parish';
 if(mini)mini.textContent=area+' · '+info;
 if(choice.topic==='work'){
  const title=q('headline'),deck=q('deck');
  if(!result){title.textContent=area;deck.textContent='Checking current openings. You can also go straight to the guide.'}
  else if(result.entries.length){
   title.textContent=info;
   deck.textContent=`${area} · Checked ${result.when}. Confirm class location, hours and availability.${result.partial?' Some sources unavailable.':''}`;
  }else{
   title.textContent=area;deck.textContent=`${result.partial?'Some sources couldn’t be checked. ':''}No confirmed local matches here. ${result.remote?count(result.remote,'remote option')+' to explore.':'Try the training and benefits guide.'}`;
  }
 }
 if(choice.topic==='prices'&&price!==null){
  q('headline').textContent=price?`${price.down} down · ${price.up} up`:'Check the basket';
  q('deck').textContent=price?`${price.same} unchanged. Same pack and online shop, ${price.date} against each previous check. Selected listings only.`:'No recent matched checks to show. Compare dated packs and add your own quotes.';
 }
}
function render(){
 useForVisit(choice);
 const d=pick(day),story=dishes[day%dishes.length],t=choice.topic;
 const [title,desc,id]=weekGames[day%weekGames.length];
 const date=dateLabel(day),dayName=new Date(day*864e5).toLocaleDateString('en-GB',{weekday:'long',timeZone:'UTC'});
 q('date').textContent=`${dayName} · ${date}`;
 const focus={
  table:[`What to cook · ${d.time} min`,d.name,d.note,cover(d),'See recipe',urlFor(d),'All 12 dishes',recipes+'#find'],
  work:['Work & training','Openings','Check the latest listings.','/assets/images/cast/dre.webp','See openings',openingLink,'Help me choose','/opportunity-guide.html#start'],
  prices:['Shop by the pack','Food prices','Compare the same item at the same shop.','/assets/images/pantry/basket.webp','See price changes',prices,'Build a basket','/life-costs.html#food-shop'],
  heritage:[story.thread,story.story,story.history.split('. ')[0].replace(/\.$/,'')+'.',cover(story),'Read the story',recipes+'#story-'+story.id+'-4','All food stories',recipes+'#food-stories'],
  play:day===sunday(day)?['This Sunday','Sunday Dinner','Three dishes. Four guests. What happens when Nansi brings company?',cover(d),'Play now',game,'Island Arcade','/alive/arcade.html']:['Today’s game',title,desc,'/assets/shelf/screen-'+id+'.jpg','Play now','/alive/'+id+'.html','Sunday Dinner',game]
 }[t];
 const [brow,name,copy,art,action,path,secondary,other]=focus;
 lead.dataset.theme=t;
 lead.innerHTML=`<div class="mj-art"><img alt="" src="${art}" width="330" height="260"></div>
 <div class="mj-pick"><small>${brow}</small><h3 id="mj-headline">${name}</h3><p id="mj-deck">${copy}</p>
 <div class="mj-links"><a href="${path}" ${path===openingLink?'data-local-openings':''}>${action}</a><a href="${other}">${secondary}</a></div></div>`;
 more.innerHTML=moreOrder[t].map(key=>{
  const [label,href,picture]=signs[key];
  const note={work:'Find local openings',prices:'Compare by pack',play:'Play this week’s challenge',table:d.short,heritage:'Meet the communities'}[key];
  return `<a href="${href}" ${key==='work'?'data-local-openings':''}><img width="50" height="48" alt="" src="${key==='table'?cover(d):picture}"><span>${label}<small id="mj-${key}">${note}</small></span></a>`;
 }).join('');
 progress();details();
 if(t==='prices')priceCheck();
 if(!active)active=openData().then(details).catch(()=>{const mini=q('work');if(mini)mini.textContent='Check the guide';if(choice.topic==='work')q('deck').textContent='Listings aren’t available right now. Open the guide for direct contacts.'});
}
window.addEventListener('openings-ready',details);window.addEventListener('jobs-ready',details);
onPreference(()=>{choice=saved()||defaults;message.textContent='';render()});
function calendar(){
 if(day!==islandDay()){day=islandDay();price=null;render()}
}
window.addEventListener('pageshow',()=>{calendar();progress()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)calendar()});
q('stamps').addEventListener('finds-updated',progress);
window.addEventListener('yardstamp',()=>queueMicrotask(progress));
render();
