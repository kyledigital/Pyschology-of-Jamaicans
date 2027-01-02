import {dishes,byId,cover,sunday,dateLabel,urlFor,saveMenu,savedMenu} from './menu.js';
// Standalone family challenge. No score submissions. Each amount buys two pretend portions.
const costs={rice:290,bammy:820,curry:440,noodles:370,jerk:770,pumpkin:410,pita:490,fruit:260,yam:250,ackee:840,bun:240,sorrel:180};
const courses=[['Main','Choose a main',d=>d.kind==='Main'],['Side','Add a side',d=>d.kind==='Side'],['Extra','Pick a treat or drink',d=>['Drink','Sweet'].includes(d.kind)]];
// Each week has a first request and a complication when the two extra guests arrive.
// The number on a request identifies the course to focus if the player needs a swap.
const cards=[
 [2700, [1,'Start with rice and peas as the side.',d=>d.id==='rice'], [1,'The red peas are gone! Switch the side to yam and callaloo.',d=>d.id==='yam']],
 [3500, [0,'It’s a jerk chicken Sunday. Start with the tray bake.',d=>d.id==='jerk'], [0,'The oven cut out! Choose a main for the stove or counter.',d=>d.id!=='jerk']],
 [2950, [2,'Set aside a cold glass of sorrel for everyone.',d=>d.id==='sorrel'], [0,'They’re nearly here. Pick a main that takes 20 minutes or less.',d=>d.time<=20]],
 [3000, null, [0,'Keep the main free of chicken and fish.',d=>d.plants]],
 [3300, [1,'Put yellow yam and callaloo on the table.',d=>d.id==='yam'], [0,'Two extra tins of chickpeas! Use them in the channa or the hummus.',d=>['curry','pita'].includes(d.id)]],
 [2650, [2,'Start with bun and cheese for the extra.',d=>d.id==='bun'], [2,'Only four slices left. Swap the extra for fruit bites or sorrel.',d=>d.id!=='bun']]
];
const money=n=>'J$'+n.toLocaleString('en-US');
const dishPic=d=>`<img alt="" width="120" height="96" src="${cover(d)}">`;
const line=(text)=>`<div class="sd-nansi"><img src="/assets/finds/anancy.svg" width="76" height="72" alt="Nansi"><b>${text}</b></div>`;
const asDate=day=>new Date(day*86400000).toISOString().slice(0,10);
function selectWeek(){
 const requested=location.hash.match(/^#sunday-(\d{4}-\d\d-\d\d)$/)?.[1];
 const current=sunday();
 if(!requested)return current;
 const n=Date.parse(requested)/86400000;
 return Number.isInteger(n)&&n>=sunday(20200)&&n<=current&&sunday(n)===n&&asDate(n)===requested?n:current;
}
const tableLinks=ids=>ids.map(id=>{
 const d=byId[id];return `<a href="${urlFor(d,6)}">${dishPic(d)}<span>${d.name}<small>See recipe for six</small></span></a>`;
}).join('');
function keep(view,ids,onRemove){
 const el=view.querySelector('[data-save-menu]'),message=view.querySelector('[data-save-status]');
 const same=()=>savedMenu()?.join()===ids.join();
 const paint=()=>{
  el.dataset.loadedMenu=savedMenu()?.join()||'';
  el.textContent=same()?'Remove saved menu':savedMenu()?'Replace my saved menu':'Save menu on this device';
 };
 paint();
 el.onclick=()=>{
  if(el.dataset.loadedMenu!==(savedMenu()?.join()||'')){
   paint();message.textContent='Your saved menu changed in another tab. Check the dishes before saving again.';return;
  }
  const remove=same();
  if(!saveMenu(remove?null:ids)){
   message.textContent='This browser can’t save the menu. You can still copy your shopping list.';
   return;
  }
  if(remove&&onRemove){onRemove();return}
  paint();
  message.textContent=remove?'Menu removed.':'Saved. Open My Jamaica on this device to find your menu.';
 };
}
function showSaved(view,dinnerList){
 const ids=savedMenu();
 document.title='My saved dinner | Learn Jamaica';
 view.innerHTML=`<section class="sd-game sd-saved">
  <header class="sd-head"><div><small>My Jamaica · Sunday Dinner</small><h1 tabindex="-1">${ids?'Menu for <em>six</em>':'No saved menu'}</h1></div></header>
  ${ids?`<div class="sd-end"><section>
   ${line('Mi hope yuh save a plate fi me.')}
   <p><b>${ids.map(id=>byId[id].short).join(' · ')}</b></p>
   <p>Cooking for fewer? Choose two or four inside each recipe. This combined list is for six.</p>
   <details class="sd-shopping" open></details></section>
   <section class="sd-menu"><h2>Your three dishes</h2>${tableLinks(ids)}
    <div class="kt-actions"><button data-save-menu></button></div>
    <p class="kt-fine" data-save-status role="status">These three dishes stay in this browser until you replace or remove them.</p>
   </section></div>`:'<p role="status">Play Sunday Dinner and save a menu here when you finish.</p>'}
 </section>
 <div class="kt-actions"><a href="#menu">Back to recipes</a><a href="#sunday">Play Sunday Dinner</a><a href="/#my-jamaica">My Jamaica</a></div>`;
 if(ids){
  dinnerList(view.querySelector('.sd-shopping'),ids);
  keep(view,ids,()=>showSaved(view,dinnerList));
 }
 const heading=view.querySelector('h1');heading.focus({preventScroll:true});heading.scrollIntoView({block:'start',behavior:'instant'});
}
let state=null;
const start=week=>({week,round:1,table:[null,null,null],active:0,errors:0,won:false,other:null});
function play(view,share,dinnerList){
 const week=selectWeek();
 if(!state||state.week!==week)state=start(week);
 const weekly=week===sunday();
 const round=Math.floor(week/7);
 const [limit,plan,twist]=cards[round%cards.length];
 const request=()=>state.round===1?plan:twist;
 const swap=()=>{
  const rule=request();
  return rule&&!rule[2](byId[state.table[rule[0]]])?rule[0]:-1;
 };
 const label=dateLabel(week)+' '+asDate(week).slice(0,4);
 const title=`Sunday Dinner · ${label}`;
 const pass='/what-to-cook.html#sunday-'+asDate(week);
 document.title=title+' | Learn Jamaica';
 view.innerHTML=`<section class="sd-game" aria-label="Sunday Dinner challenge">
  <div class="sd-bar"><a href="#menu">Back to recipes</a><small>${weekly?'Week of':'Past'} ${label}</small></div>
  <div id="sd-content"></div></section>`;
 const content=view.querySelector('#sd-content');
 const header=(tag='')=>`<header class="sd-head">
 <div><small>${state.other?'Second player · ':''}${tag||'Kitchen challenge'}</small><h1 tabindex="-1">Sunday <em>Dinner</em></h1></div>
 <span class="sd-steps" aria-label="Step ${Math.min(state.round,3)} of 3">${[1,2,3].map(i=>`<b class="${i<state.round?'done':i===state.round?'now':''}">${i}</b>`).join('')}</span>
 </header>`;
 const total=()=>state.table.reduce((sum,id)=>sum+(costs[id]||0),0)*(state.round===1?2:3);
 const rule=()=>state.round===1?'Pick a main, side and extra for four. '+(plan?.[1]||'Stay within the budget.'):twist[1];
 const issue=()=>{
  if(state.table.includes(null))return 'Still missing a '+courses[state.table.indexOf(null)][0].toLowerCase()+'.';
  const reasons=[];
  if(swap()>=0)reasons.push('Change the '+courses[swap()][0].toLowerCase()+' to match the request.');
  const gap=total()-limit;
  if(gap>0)reasons.push(`${money(gap)} over. Swap a dish for a cheaper one.`);
  return reasons.join(' ');
 };
 const moneyStrip=()=>`<div class="sd-tally" aria-live="polite"><span>Budget <b>${money(limit)}</b></span><span>For ${state.round===1?4:6} <b>${money(total())}</b></span><span ${total()>limit?'class="sd-over"':''}>${total()>limit?'Over':'Left'} <b>${money(Math.abs(limit-total()))}</b></span></div>`;
 const chips=()=>`<div class="sd-table" role="group" aria-label="Choose which course to edit">${state.table.map((id,i)=>{
   const d=byId[id];
   return `<button data-course="${i}" aria-pressed="${state.active===i}"><small>${i+1} · ${courses[i][0]}</small>${d?`${dishPic(d)}<b>${d.short}</b>`:`<span class="sd-blank">+</span><b>Choose</b>`}</button>`;
  }).join('')}</div>`;
 function focus(where,block='nearest'){
  const el=content.querySelector(where);if(!el)return;
  el.focus({preventScroll:true});el.scrollIntoView({behavior:'instant',block});
 }
 function render(to,position){
  const guest=state.round===2,count=guest?6:4,ready=!state.table.includes(null);
  const action=guest?'Serve six':'Set the table';
  const help=issue();
  content.innerHTML=header(guest?'2 · Two more reach!':'1 · You’re cooking for four')+`
   <div class="sd-layout">
    <section class="sd-counter" aria-label="Your menu">
     ${line(guest?'Mi bring two friends. Same money, six plates!':'Yuh have four hungry people. What’s in the pot?')}
     <p class="sd-rule">${rule()}</p>
     ${moneyStrip()}${chips()}
     <div class="sd-action"><button class="kt-btn" data-next ${ready?'':'disabled'}>${action}</button><div class="sd-help" role="status">${ready?help||'That menu works. Ready?':'Choose all three dishes.'}</div></div>
     <p class="kt-fine">Pretend prices for ${count}. Each missed check costs a star. You keep one for finishing.</p>
    </section>
    <section class="sd-choices" aria-label="Dish choices"><div class="sd-choice-head"><h2 tabindex="-1">${courses[state.active][1]}</h2><span>For ${count}</span></div>
     <div class="sd-picks">${dishes.filter(courses[state.active][2]).map(d=>`<button data-add="${d.id}" aria-pressed="${state.table[state.active]===d.id}" style="--dish:${d.colour}">
      ${dishPic(d)}<span><b>${d.short}</b><small>${d.time} min${d.plants&&d.kind==='Main'?' · Meat-free':''}</small></span><strong>${money(costs[d.id]*(count/2))}</strong>
     </button>`).join('')}</div>
    </section>
   </div><div class="kt-actions sd-options"><button data-start>Start over</button><button data-pass>Send this challenge</button><div role="status" data-copied></div></div>`;
  if(to)focus(to,position);
 }
 function quiz(){
  const d=byId[state.table[round%3]];
  const wrong=state.wrong??[];
  const solved=state.won;
  content.innerHTML=header('3 · A question at the table')+`<div class="sd-quiz">
   <div class="kt-cloth">${dishPic(d)}<span>${d.name}</span></div>
   <section>${line('Before mi tek seconds, one little question.')}
   <h2 tabindex="-1">${d.question}</h2>
   <div class="sd-answers">${d.answers.map((a,i)=>`<button data-answer="${i}" class="${solved&&i===d.correct?'right':wrong.includes(i)?'try-again':''}" ${solved||wrong.includes(i)?'disabled':''}>${a}</button>`).join('')}</div>
   <div role="status" tabindex="-1" class="sd-feedback">${solved?'Right so! '+d.proof:wrong.length?'One more try. '+d.proof:''}</div>
   ${solved?'<button class="kt-btn" data-finish>See my table</button>':`<details><summary>Read the story</summary><p>${d.history}</p></details>`}
   </section></div>`;
  focus(solved?'[data-finish]':wrong.length?'.sd-feedback':'h2','center');
 }
 function result(){
  const stars=Math.max(1,3-state.errors),other=state.other;
  const starsLabel=stars===3?'Sunday star':stars===2?'Pot ready':'Table set';
  const otherResult=other?`<p class="sd-versus">Player 1 · ${other}/3 &nbsp; Player 2 · ${stars}/3<br>${stars===other?'A draw! Share the last bite.':stars>other?'Player 2 wins!':'Player 1 wins!'}</p>`:'';
  content.innerHTML=header('Dinner served')+`<div class="sd-end">
   <section><span class="sd-stars" aria-label="${stars} of 3 stars">${'★'.repeat(stars)}${'☆'.repeat(3-stars)}</span><h2 tabindex="-1">${starsLabel}</h2>
    ${line(stars===3?'Six plates? Save mi a seat!':'Everybody eat. Mi did know yuh could do it.')}
    <p>You fed six for ${money(total())} in the game with ${money(limit-total())} left. ${state.errors?'One star off per missed check, with one guaranteed for finishing.':'You passed all three checks first time!'}</p>${otherResult}
    <div class="kt-actions"><button class="kt-btn" data-pass>Pass di challenge</button><button data-friend>${other?'New match':'Play a friend here'}</button><button data-start>Try again</button></div>
    <div role="status" data-copied></div><p class="kt-fine">Share your stars and the same challenge, or hand over this screen. A different challenge each Sunday.</p>${weekly?'':'<a href="#sunday">Try this week’s challenge</a>'}</section>
   <section class="sd-menu"><h3>Cook it for real</h3><details class="sd-shopping"></details>${tableLinks(state.table)}
    <div class="kt-actions"><button data-save-menu></button><a href="/#my-jamaica">My Jamaica</a></div>
    <p class="kt-fine" data-save-status role="status">Optional. Save the three dish names in this browser. Anyone using it can see them.</p>
    <a href="/heritage.html#ethnic-groups">Out of Many, One People</a></section>
   </div>`;
  dinnerList(content.querySelector('.sd-shopping'),state.table);
  keep(content,state.table);
  focus('h2','center');
 }
 content.onclick=e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const data=b.dataset;
  if('pass' in data){
   const phrase=state.round===4?`I fed six in Sunday Dinner and earned ${Math.max(1,3-state.errors)}/3 stars. Your turn!`:'Can you feed six in Sunday Dinner?';
   share(title,phrase,pass,content.querySelector('[data-copied]'));return;
  }
  if('start' in data||'friend' in data){
   const prev=state;state=start(week);
   if('friend' in data&&!prev.other)state.other=Math.max(1,3-prev.errors);
   render('h1','start');return;
  }
  if('course' in data){state.active=+data.course;render('.sd-choices h2');return}
  if('add' in data){
   state.table[state.active]=data.add;
   const gap=state.table.indexOf(null);
   if(gap>=0)state.active=gap;
   render(gap>=0?'.sd-choices h2':'[data-next]',gap>=0?'nearest':'center');return;
  }
  if('next' in data){
   if(issue()){
    state.errors++;
    const change=swap();
    state.active=change>=0?change:state.table.map(id=>costs[id]).indexOf(Math.max(...state.table.map(id=>costs[id])));
    render('[data-course="'+state.active+'"]','center');
    const msg=content.querySelector('.sd-help');msg.classList.add('sd-warn');msg.textContent='Try again. '+issue();return;
   }
   state.round++;
   if(state.round===2){state.active=twist[0];render('h1','start')}else quiz();
   return;
  }
  if('answer' in data){
   const n=+data.answer;
   if(n===byId[state.table[round%3]].correct)state.won=true;
   else{(state.wrong??=[]).push(n);state.errors++}
   quiz();
   window.YardReply?.show(content.querySelector('.sd-feedback'),state.won,'pot',{finale:true});return;
  }
  if('finish' in data&&state.won){state.round=4;result()}
 };
 if(state.round===4)result();else if(state.round===3)quiz();else render();
}
export {play,showSaved,cards as challenges, costs, courses};
