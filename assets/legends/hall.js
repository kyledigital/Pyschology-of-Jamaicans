(()=>{
'use strict';
const {games,boards,href}=LegendsDirectory,{call,make,rows,hall,challenge,card}=LegendsUI;
const $=id=>document.getElementById(id),tabs=document.querySelectorAll('[data-period]');
let b,period,revision=0,data,removing=false;
const titles=Object.entries(games).sort((a,c)=>a[1].name.localeCompare(c[1].name));
for(const [id,g] of titles){
 $('game').add(new Option(g.name,id));
 const row=make('a','game'),image=make('img',''),name=make('b','',g.name);
 row.href=hall(boards[g.modes[0]]);
 image.loading='lazy';image.alt='';image.src=g.art;image.onerror=()=>image.hidden=true;
 row.append(image,name);
 row.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();choose(g.modes[0],true);$('game').focus({preventScroll:true});$('scores').scrollIntoView();
 };
 $('catalog').append(row);
}
const none=make('p','','No games match. Try another name.');none.hidden=true;$('catalog').append(none);
$('search').oninput=e=>{
 let count=0;
 for(const row of document.querySelectorAll('.game')){
  row.hidden=!row.textContent.toLowerCase().includes(e.target.value.trim().toLowerCase());
  if(!row.hidden)count++;
 }
 none.hidden=!!count;
};
function url(){history.replaceState(null,'',hall(b,period))}
function selectPeriod(){
 for(const tab of tabs)tab.setAttribute('aria-pressed',String(period===tab.dataset.period));
 $('personal').hidden=true;$('status').textContent='';
 $('play').textContent='Play now';document.querySelector('.guide').hidden=false;
 $('delete').textContent='Remove my scores';removing=false;
 if(!data)return;
 const table=data[period];
 const start=new Date(data.week+'T12:00:00Z').toLocaleDateString('en-GB',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
 $('date').textContent=(data.preview?'Private preview · ':'')+(period==='weekly'?'Week of '+start+' · Jamaica':'Best posted results');
 if(table.total)$('date').textContent+=' · '+table.total.toLocaleString('en-US')+(table.total===1?' entry':' entries');
 rows($('list'),b,table,true);
 document.querySelector('.guide').hidden=!!table.own;
 if(table.own){
  $('personal').hidden=false;
  $('play').textContent='Play again';
  $('share').href=challenge(b,table.own);$('share').onclick=()=>window.LearnAnalytics?.share('whatsapp',b.id);$('save').onclick=()=>card(b,table.own).catch(()=>$('status').textContent='Couldn’t save the card.');
 }
}
async function load(action='board'){
 const rev=++revision;
 data=null;selectPeriod();$('refresh').disabled=true;
 $('date').textContent='';$('list').textContent='Checking scores…';
 try{
  const response=await call(action,b.key);
  if(rev!==revision)return;
  data=response;selectPeriod();
  if(action==='remove')$('status').textContent='Your scores for this mode were removed.';
 }catch{
  if(rev===revision)$('list').textContent='Scores are offline. You can still play. Try Refresh in a moment.';
 }finally{if(rev===revision)$('refresh').disabled=false}
}
$('delete').onclick=()=>{
 if(!removing){$('status').textContent='Remove both your records for this mode?';$('delete').textContent='Confirm removal';removing=true;return}
 load('remove');
};
function choose(key,navigate=false){
 b=Object.hasOwn(boards,key)?boards[key]:boards['dandy-shandy.dodge'];
 if(navigate)history.pushState(null,'',hall(b,period));else url();
 $('game').value=b.id;
 $('mode').replaceChildren(...games[b.id].modes.map(k=>new Option(boards[k].label,k)));
 $('mode').value=b.key;
 $('mode-wrap').hidden=games[b.id].modes.length===1;
 $('title').textContent=b.name;$('label').textContent=b.label;
 $('rule').textContent=b.rule;

 $('cover').hidden=false;$('cover').onerror=()=>$('cover').hidden=true;$('cover').src=b.art;
 $('play').href=href(b);
 $('play').setAttribute('aria-label','Play '+b.name);
 for(const row of document.querySelectorAll('.game'))row.classList.toggle('current',row.textContent===b.name);
 load();
}
function init(){
 const params=new URLSearchParams(location.search);
 period=params.get('period')==='all'?'all':'weekly';
 const key=params.get('game');choose(Object.hasOwn(games,key)?games[key].modes[0]:key);
}
$('game').onchange=()=>choose(games[$('game').value].modes[0],true);
$('mode').onchange=()=>choose($('mode').value,true);
$('browse').textContent='All '+titles.length+' games';
for(const tab of tabs)tab.onclick=()=>{period=tab.dataset.period;url();selectPeriod()};
$('refresh').onclick=()=>load();
addEventListener('popstate',init);
addEventListener('pageshow',e=>{if(e.persisted)load()});
init();
})();
