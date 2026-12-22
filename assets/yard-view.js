// Display preferences are local. Quiz choices live only for the current round.
(()=>{
'use strict';
const styles=[
 {id:'original',quip:'Mi bring the records. You decide which tune gets a pull-up.',name:'Original',who:'The Selector',line:'Classic colour and detail',caption:'A little bit of everything. You like a strong headline, a good picture and room for the story.',say:'Mi have a story, a game and a shortcut. Which one you pulling up?',tip:'Choose a topic or ask me for a surprise.'},
 {id:'calm',quip:'Mi even ask the rain fi tek it easy pon the zinc roof.',name:'Calm',who:'Cool Breeze',line:'Soft colours, still pages',caption:'You picked the quiet side of the island. A soft page gives each picture a little breathing room.',say:'Easy now. Mi deh yah when you need me.',tip:'Pick one thing below. We can take it from there.',still:true},
 {id:'print',quip:'Even from the back of the verandah, mi can read that headline.',name:'Large print',who:'Old Timer',line:'Bigger words and buttons',caption:'Give the words the front seat. You like clear type, plenty of space and a steady page.',say:'One step at a time. Choose a topic below and I’ll show you where to go.',tip:'Select a link to open it. You can always come back for another step.',still:true},
 {id:'night',quip:'Dance done, sun nuh up yet. Time for one more story.',name:'After dark',who:'Dancehall Vampire',line:'Dark pages, light text',caption:'The lights go down and the story comes up. You favour deep colours and lettering that stands out.',say:'Still up? Mi save a good story for the night shift.',tip:'Choose a link and let’s see where the night takes us.'},
 {id:'play',quip:'Marbles, skipping, one more game. Save a turn fi me!',name:'Playful',who:'Yard Pickney',line:'Bright colour and playful type',caption:'You want a little fun in the details. Bring on the colour, the pictures and the questions.',say:'Ready fi play? Pick one, then see if you can catch me out!',tip:'Pick a door below. Mi wonder where it leads!'},
 {id:'quick',quip:'Yuh reach Half Way Tree and mi still tying mi shoes. All eight.',name:'Quick read',who:'Hot Head',line:'High contrast and shortcuts',caption:'You like the point up front. Bold headings, quick links and a still page get you straight there.',say:'No long talk. Where to?',tip:'Take a shortcut below.',still:true}
];
const key='lj-look',root=document.documentElement;
const find=id=>styles.find(s=>s.id===id)||styles[0];
const read=()=>{try{return find(localStorage.getItem(key))}catch{return styles[0]}};
let current=read(),button,dialog,returnTo,round=[],onPage=false;
function install(style){
  current=style;
  root.dataset.look=style.id;
  if(style.still)root.setAttribute('data-steady','');else root.removeAttribute('data-steady');
  if(button){
    button.title='Change style · '+style.name;
    button.setAttribute('aria-label','Style settings, '+style.name+' selected');
  }
  if(dialog)window.dispatchEvent(new CustomEvent('lj-display'));
}
install(current);
window.yardView={get current(){return current},open:()=>show('menu'),play:source=>show('game',source)};
const portrait=s=>'<span aria-hidden="true" class="yv-face face-'+s.id+'"></span>';
const voice=say=>'<div class="yv-voice"><img src="/assets/finds/anancy.svg" width="65" height="60" alt="Anansi"><p>'+say+'</p></div>';
// The first number gives the strongest match. Ties favour the most recent preference.
const prompts=[
 ['Pick a dance poster.','Which one would make you stop on Orange Street?',[
  ['poster vinyl','Record sleeve','Sound system','Saturday','0 3'],['poster type','Big headline','Dance','Tonight','2 5'],['poster splash','Full colour','Pull up!','Kingston','4 5']]],
 ['Pick a reading spot.','Same story. Where do you want to read it?',[
  ['spot shade','In the shade','Under the','mango tree','1 2'],['spot stars','After hours','City','lights','3 0'],['spot sun','On the go','Next','stop','5 4']]],
 ['Choose the lettering.','The bus is coming. Which sign catches your eye?',[
  ['sign island','Painted script','Half Way','Tree','0 1'],['sign punch','Bold and short','HWT','Express','5 3'],['sign plain','Big and clear','Half Way','Tree','2 4']]],
 ['Choose a palette.','Which colours would you put on a shopfront?',[
  ['paint chalk','Limewash','Fern','Cream','1 0'],['paint dusk','Port Royal at night','Indigo','Moon','3 2'],['paint dance','Market morning','Guava','Mango','4 5']]],
 ['What should Anansi do?','He’s hanging by a thread. Give him a job.',[
  ['guide help','Walk me through it','One','step','2 1'],['guide play','Set me a challenge','Come','play','4 3'],['guide short','Show me shortcuts','Straight','there','5 0']]],
 ['Choose your front page.','One last pick. Which one feels like home?',[
  ['paper airy','A quiet page','Sunday','morning','1 2'],['paper paperday','The island edition','Island','stories','0 4'],['paper midnight','A night edition','City','after dark','3 5']]]
];
function match(choices){
 const votes=styles.map(()=>0);
 choices.forEach((c,i)=>{
   const [a,b]=prompts[i][2][c][4].split(' ').map(Number);
   votes[a]+=3+2**i/100;votes[b]+=1;
 });
 return styles[votes.indexOf(Math.max(...votes))];
}
const $=s=>dialog.querySelector(s);
function frame(brow,title,inside,kind='menu'){
 dialog.dataset.stage=kind;dialog.classList.toggle('yv-animate',!!window.islandMotion?.current());
 dialog.innerHTML='<div class="yv-rail"><span>'+brow+'</span><button class="yv-x" aria-label="Close display panel" data-close>Close <b aria-hidden="true">×</b></button></div>'+
  '<div class="yv-body"><h2 id="yv-title" tabindex="-1">'+title+'</h2>'+inside+'</div>';
 dialog.scrollTop=0;
 if(dialog.open)$('#yv-title').focus({preventScroll:true});
}
function menu(message=''){
 round=[];
 frame('Learn Jamaica  /  Display','Pick your <em>look.</em>',
 '<p class="yv-copy">Choose a look. Switch back anytime with Style at the top right.</p>'+
 '<div class="yv-modes">'+styles.map(s=>'<button data-set="'+s.id+'" aria-pressed="'+(s===current)+'">'+portrait(s)+'<span><b>'+s.name+'</b><small>'+s.line+'</small></span><i aria-hidden="true">'+(s===current?'✓':'')+'</i></button>').join('')+'</div>'+
 '<p class="yv-notice" role="status">'+(message||current.name+' is on. '+(current.still?'Background motion is paused.':'Your motion setting still applies.'))+'</p>'+
 '<button class="yv-game" data-play><img src="/assets/finds/anancy.svg" width="68" height="63" alt=""><span><small>Play with Anansi · 6 picks</small><b>What’s your Jamaican style?</b></span><strong>Play</strong></button>'+
 '<p class="yv-fine">Pick for comfort. The quiz is for fun. Games keep their own controls.</p>');
}
function question(){
 const index=round.length,[title,hint,answers]=prompts[index];
 frame('Style game  /  '+(index+1)+' of '+prompts.length,title,
 '<div class="yv-progress" aria-hidden="true">'+prompts.map((_,i)=>'<i class="'+(i<=index?'done':'')+'"></i>').join('')+'</div>'+
 voice(hint)+'<div class="yv-choices">'+answers.map(([cl,label,a,b],i)=>'<button data-pick="'+i+'"><span aria-hidden="true" class="yv-sample '+cl+'"><span>'+a+'<br>'+b+'</span></span><b>'+label+'</b></button>').join('')+'</div>'+
 '<div class="yv-row"><button data-back>'+(index?'Previous pick':'Display settings')+'</button><small>Pick what you like</small></div>','quiz');
}
function outcome(){if(location.pathname==='/alive/arcade.html')window.LearnAnalytics?.finish();
 const winner=match(round);
 const picks=round.map((choice,i)=>prompts[i][2][choice]).filter(a=>Number(a[4][0])===styles.indexOf(winner));
 const why=picks.length?'<small class="yv-why">Your picks · '+picks.map(p=>p[1]).join(' · ')+'</small>':'';
 frame('Your island style  /  6 of 6','You got <em>'+winner.who+'</em>',
 '<div class="yv-result">'+portrait(winner)+'<div><b>'+winner.name+' mode</b><p>'+winner.caption+'</p>'+why+voice(winner.quip)+'</div></div>'+
 '<div class="yv-actions"><button data-set="'+winner.id+'">Use '+winner.name.toLowerCase()+'</button><button data-play>Play again</button><button data-menu>See all looks</button></div>'+
 '<p class="yv-fine">Just a match for your visual taste. Your settings stay as they are until you choose a look.</p>','result');
}
function setStyle(s){
 let ok=true;
 try{if(s.id==='original')localStorage.removeItem(key);else localStorage.setItem(key,s.id)}catch{ok=false}
 install(s);
 if(dialog.dataset.stage==='menu'){
   dialog.close();
   document.getElementById('yv-status').textContent=s.name+' is on. '+(ok?'':'Storage is off. This choice lasts for this page.');
   return;
 }
 frame('Display  /  '+s.name,'<em>'+s.who+'</em>',
 '<div class="yv-applied">'+voice(s.quip)+'<p><b>'+s.name+' is on.</b> '+(s.still?'Background motion is paused. ':'')+(ok?'Switch back with Style at the top right.':'Storage is off. This choice lasts for this page.')+'</p></div>'+
 '<div class="yv-actions"><button data-close>Back to the site</button><button data-menu>Choose another</button>'+
 (document.querySelector('script[data-page="index"][src*="finds/trail"]')?'<button data-chat>Ask Anansi</button>':'')+'</div>','applied');
}
function show(type,trigger=document.activeElement){
 if(!dialog||dialog.open||document.querySelector('dialog[open]'))return;
 returnTo=trigger;round=[];
 if(type==='game')question();else menu();
 dialog.showModal();$('#yv-title').focus({preventScroll:true});
}
function handleLink(){
 const hash=location.hash;
 if(hash==='#style-game'||hash==='#display'){
    if(!dialog.open)show(hash==='#style-game'?'game':'menu',button);
    onPage=dialog.open;
 }else if(onPage&&dialog.open){onPage=false;dialog.close()}
}
// Reserve one place in the header. The same button stays within reach on long pages.
function placeSwitch(){
 const slot=document.createElement('span');
 slot.className='yv-slot';
 const head=document.querySelector('.masthead-inner,.mast>.tools,#arcade-nav,header.iw-on,header#mast,header nav:has(.ljbrand)')||document.querySelector('header');
 if(!head){button.classList.add('yv-pinned');document.body.prepend(button);return}
 if(head.matches('header:not([class]):not([id])'))head.classList.add('yv-tax');
 slot.append(button);
 head.append(slot);
 if(!('IntersectionObserver' in window))return;
 // Keep a clear patch near the top. If everything there is occupied,
 // leave Style in the masthead until there's room again.
 let timer,drop=0;
 const protectedContent='a,button,label,input,select,textarea,summary,h1,h2,h3,h4,p,output,td,th,canvas,video,svg,[role="button"],[role="tab"],[role="slider"],[role="img"],[data-keep-clear],.lj-analytics section';
 let offscreen=false;
 function position(){
   if(!offscreen||dialog.open)return;
   const pinned=button.classList.contains('yv-pinned');
   const box=button.getBoundingClientRect(),top=pinned?box.top-drop:3;
   const left=pinned?box.left:innerWidth-82;
   const limit=Math.min(150,innerHeight/4);
   let offset=0,clear=false;
   for(let i=0;i<5&&offset<=limit;i++){
     let end=0;
     for(const x of [left+3,left+36,left+69]){
       for(const dy of [3,14,26,41]){
         for(const node of document.elementsFromPoint(x,top+offset+dy)){
           if(button.contains(node))continue;
           const content=node.closest(protectedContent);
           if(content)end=Math.max(end,content.getBoundingClientRect().bottom);
         }
       }
     }
     if(!end){clear=true;break}
     offset=Math.ceil(end-top)+4;
   }
   if(!clear){
     if(pinned&&document.activeElement!==button)dock();
     return;
   }
   if(!pinned){
     if(document.activeElement===button)return;
     button.classList.add('yv-pinned');
     document.body.prepend(button);
   }
   if(drop!==offset){drop=offset;button.style.translate='0 '+drop+'px'}
 }
 function dock(){
   button.classList.remove('yv-pinned');
   slot.append(button);drop=0;button.style.removeProperty('translate');
 }
 function settle(){
   if(!offscreen)return;
   clearTimeout(timer);timer=setTimeout(position,100);
 }
 window.addEventListener('scroll',settle,{passive:true});
 window.addEventListener('resize',settle);
 window.addEventListener('load',settle);
 document.addEventListener('toggle',settle,true);
 button.addEventListener('blur',settle);
 dialog.addEventListener('close',settle);
 // Move outside the header when it leaves the screen. Some styles filter the
 // masthead, which would otherwise make a fixed button scroll with it.
 const observer=new IntersectionObserver(([entry])=>{
   offscreen=entry.boundingClientRect.top<0&&entry.intersectionRatio<0.5;
   if(offscreen){position();return}
   if(!button.classList.contains('yv-pinned'))return;
   const focused=button===document.activeElement;
   dock();
   if(focused)button.focus({preventScroll:true});
 },{threshold:0.5});
 observer.observe(slot);
}
function boot(){
 dialog=document.createElement('dialog');dialog.id='yard-view';dialog.setAttribute('aria-labelledby','yv-title');
 const status=document.createElement('div');status.id='yv-status';status.setAttribute('role','status');
 document.body.append(dialog,status);
 button=document.createElement('button');button.type='button';button.className='yv-open';button.id='yv-switch';
 button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-controls','yard-view');
 button.innerHTML='<span class="yv-label"><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"/><path fill="currentColor" d="M12 3a9 9 0 0 0 0 18Z"/></svg>Style</span>';
 const nav=document.querySelector('.fin-nav>.print-wrap');
 placeSwitch();
 install(current);
 button.onclick=()=>show('menu',button);
 const heading=document.querySelector('main h1');
 const shortcuts=[...document.querySelectorAll('main :is(section,article)[id]')].filter(el=>!el.hidden&&el.querySelector('h2,h3')&&!el.closest('[hidden],dialog')).slice(0,6);
 if(heading&&shortcuts.length>1&&nav){
    const jump=document.createElement('details');jump.className='yv-jump';
    jump.innerHTML='<summary>Jump to a section</summary>';
    for(const el of shortcuts){
       const a=document.createElement('a');a.href='#'+el.id;
       a.textContent=el.querySelector('h2,h3').textContent.trim().replace(/\s+/g,' ');
       a.onclick=()=>{jump.open=false;el.setAttribute('tabindex','-1');el.focus({preventScroll:true})};
       jump.append(a);
    }
    nav.parentElement.after(jump);
 }

 // Keep game and site keyboard shortcuts out of the open dialog.
 window.addEventListener('keydown',e=>{
  if(!dialog.open)return;
  e.stopImmediatePropagation();
  if(e.key==='Escape'){e.preventDefault();dialog.close()}
 },true);
 dialog.addEventListener('click',e=>{
   const target=e.target.closest('button');
   if(!target)return;
   const d=target.dataset;
   if('close'in d)dialog.close();
   else if('chat'in d){
     dialog.close();
     dialog.addEventListener('close',()=>{location.hash='ask-anansi'},{once:true});
   }
   else if('menu'in d)menu();
   else if('set'in d)setStyle(find(d.set));
   else if('play'in d){round=[];question()}
   else if('back'in d){if(!round.length)menu();else{round.pop();question()}}
   else if('pick'in d){if(location.pathname==='/alive/arcade.html'&&!round.length)window.LearnAnalytics?.start();round.push(Number(d.pick));if(round.length===prompts.length)outcome();else question()}
 });
 dialog.addEventListener('close',()=>{
  round=[];
  if(onPage&&['#style-game','#display'].includes(location.hash))history.replaceState(history.state,'',location.pathname+location.search);
  onPage=false;
  if(returnTo?.isConnected)returnTo.focus({preventScroll:true});
 });
 window.addEventListener('hashchange',handleLink);handleLink();
}
window.addEventListener('storage',e=>{if(e.key===key||e.key===null){install(read());if(dialog?.open&&dialog.dataset.stage==='menu')menu()}});
window.addEventListener('pageshow',e=>{if(e.persisted)install(read())});
document.addEventListener('DOMContentLoaded',boot,{once:true});
})();
