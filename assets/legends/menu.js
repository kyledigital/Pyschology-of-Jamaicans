// Use the existing menu or navigation so the scoreboard never floats over play.
(()=>{
'use strict';
const script=document.currentScript;
if(!window.LegendsDirectory||!window.LegendsUI)return;
const {games,boards}=LegendsDirectory, id=script.dataset.board, game=games[id];
if(!game)return;
const $=s=>document.querySelector(s);
const pressed=sel=>$(sel+'[aria-pressed="true"]');
function mode(){
 switch(id){
  case 'coaster':return new URLSearchParams(location.search).get('race')||'kingston';
  case 'dandy-shandy':return $('main').dataset.role||'dodge';
  case 'yardie':return pressed('#packs [data-mode]')?.dataset.mode;
  case 'sheriff':return $('#choose')?.value;
  case 'toll':return pressed('[data-course]')?.dataset.course;
  case 'fishing':return ['work','release','marlin'][pressed('#crew [data-mode]')?.dataset.mode];
  case 'passport':return $('#edition')?.textContent==='02'?'1':'0';
  case 'baton-dash':return pressed('#auto')?'auto':'manual';
  case 'taxi':return $('#which')?.dataset.route+'-'+pressed('[data-shift]')?.dataset.shift;
  case 'yard-quiz-show':{
   const [size,time]=document.querySelectorAll('.yq-row label select');
   return size?.value+'x'+time?.value;
  }
 }
}
const placements={
 'coaster':['header a','afterend','route'],
 'dandy-shandy':['#play-friend','afterend','court'],
 'punchline':['#punchline .kicker','afterbegin','jokes'],
 'yard-quiz-show':['.yq-banner','afterbegin','quiz'],
 'rolling-calf':['#start','afterend','night'],
 'river-mumma':['#start','afterend','night'],
 'yeng-yeng':['main .launch','afterend','duo'],
 'fight-night':['main .launch','afterend','duo'],
 'sheriff':['main #start','afterend','duo'],
 'river-boss':['#launch','afterbegin','raft'],
 'fishing':['#welcome .startline','beforeend','catch'],
 'taxi':['#intro .launch','beforeend','cab'],
 'marbles':['.game-head','afterend','paper'],
 'passport':['#passport .cover','beforeend','paper'],
 'yardie':['.yard-intro','afterend','paper'],
 'patty':['#card','beforeend','patty']
};
function mount([sel,where,variant]){
 const host=$(sel);
 if(!host)return;
 const link=variant==='court'?$('.intro .yl-court'):document.createElement('a');
 link.className='yl-launch yl-'+variant;
 link.innerHTML='<svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3h12v5c0 4-3 7-6 7s-6-3-6-7zM6 5H2v1a6 6 0 0 0 6 6m10-7h4v1a6 6 0 0 1-6 6M12 15v4m-5 2h10"/><path fill="currentColor" stroke="none" d="m12 5 .94 1.96 2.16.3-1.56 1.51.37 2.15L12 9.9l-1.91 1.02.37-2.15L8.9 7.26l2.16-.3z"/></svg>Leaderboard';
 if(variant==='court')link.insertAdjacentHTML('beforeend','<span aria-hidden="true">Top 100</span>');
 function update(){
  const route=variant==='room'?(pressed('#room-size [data-size]')?.dataset.size==='3'?'trio':'duo'):mode();
  const b=boards[id+'.'+route]||boards[game.modes[0]];
  const path=LegendsUI.hall(b);
  if(link.getAttribute('href')!==path){
   link.href=path;link.title=game.name+' · '+b.label+' · Weekly and all-time Top 100';
  }
  if(id==='marbles')link.hidden=$('#game')?.value!=='marbles';
 }
 update();
 if(!link.isConnected)host.insertAdjacentElement(where,link);
 // Refresh on mode selection, including screen-reader changes and browser Back.
 if(game.modes.length>1||id==='marbles'){
  for(const event of ['change','click','pageshow','hashchange'])window.addEventListener(event,update);
  link.addEventListener('focus',update);
  link.addEventListener('pointerdown',update);
  link.addEventListener('click',update);
  const targets=variant==='room'?'#room-size [data-size]':({
   'dandy-shandy':'main','yardie':'#packs [data-mode]','taxi':'#which,[data-shift]',
   'toll':'[data-course]','baton-dash':'#auto','fishing':'#crew [data-mode]','passport':'#edition'
  })[id];
  if(targets){
   const watcher=new MutationObserver(update);
   document.querySelectorAll(targets).forEach(el=>watcher.observe(el,{attributeFilter:['aria-pressed','data-role','data-route'],childList:id==='passport'}));
  }
 }
}
function install(){
 if(id==='potholes'&&new URLSearchParams(location.search).has('lesson'))return;
 mount(placements[id]||['#arcade-nav .an-motion','beforebegin','nav']);
 if(id==='dandy-shandy')mount(['#room-entry','beforeend','room']);
}
if(document.readyState!=='complete')document.addEventListener('DOMContentLoaded',install,{once:true});
else install();
})();
