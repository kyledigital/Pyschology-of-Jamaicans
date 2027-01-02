// The visitor initiates every conversation.
import {local} from './local.js';
import {handoff, openingLink} from '../near-you.js';
import {moment,visits,claimVisit} from "./visits.js";
import {actor,web} from './silk.js';
import {bookInvitation} from './book-invitation.js';
const hash='#ask-anansi', preference='jp-anansi-quiet';
const markup=`
   <div class="silk docked waiting">
    ${web}
    <div class="swing"><i></i>
      <div class="rider"><button type="button" class="friend" aria-haspopup="dialog" aria-label="Ask Anansi" title="Ask Anansi">${actor}</button></div>
    </div>
    <div hidden class="speech">
     <button type="button" class="banter" aria-haspopup="dialog"><strong></strong><small>Chat with me</small></button>
     <button type="button" class="hush" aria-label="Dismiss greeting">×</button>
    </div>
   </div>`;
function weave(scene){
   // Give each spoke and each cross-thread its own drawing time.
   let order=0;
   for(const path of scene.querySelectorAll('.cobweb path')){
     const strokes=path.getAttribute('d').match(/M[^M]+/g);
     for(const d of strokes){
       const strand=path.cloneNode(false);
       strand.setAttribute('d',d);
       strand.setAttribute('pathLength','1');
       strand.style.setProperty('--start',(order<7?order*.09:.59+(9-order)*.22)+'s');
       strand.style.setProperty('--draw',order<7?'.34s':'.47s');
       path.before(strand);order++;
     }
     path.remove();
   }
}
const lines=[
 'Psst! You come fi read, or fi try beat mi?',
 'Just one game. Who reads books anyway?',
 'Bet you can’t get my first question right.',
 'You still here? Good. Mi have a joke for you.'
];
const greet={
 support:['What do you need help with? No name, ID or address needed.',['Somewhere to sleep','Food assistance','Help with money','School costs','University funding']],
 slang:['Mi bet you know a saying that start with “One-one”. Want to trade?',['Jamaican saying','Another word','Tell me a joke']],
 people:['One headline doesn’t speak for everybody. Want to check the stories behind it?',['Mood Reader','Poll or result?','Find support']],
 roots:['Seven heroes. Eight legs. Mi can carry one story extra. Where we starting?',['National Heroes','Play hero stories','Heroes quiz']],
 heritage:['Pick a name and mi will show you where the story happened.',['Nanny','Paul Bogle','National Heroes']],
 index:['Mi know the island and mi know the kitchen. Ask about work in a parish or tell me what’s in the cupboard.',['What to cook?','Work and training','Sunday Dinner challenge','Check NHT refund','Find support','Tell me a joke']],
 kitchen:['Wah in the kitchen? Try “ginger, 20 minutes” or ask me where a dish came from.',['What to cook?','Quick dinner','No meat','Sunday Dinner challenge','Out of many']],
 alive:['Mi know a shortcut across the island. Give me a parish or a place.',['Portland beaches','Emancipation Park','Show me photos']],
 culture:['One foot in the dance, one in the kitchen. Six left. Where next?',['Who ran the year?','Slang of the Day','Jamaican saying','Food','Music joke']],
 arcade:['Eight legs and mi still lose the bike race. Your turn!',['Yeng Yeng','Jelly King','Quiz me']],
 book:['Let’s turn a page. Or you want to hear one of my stories first?',['Read a sample','Get the book','Tell me a fact']],
 events:['You bring the crew. Mi know where the calendar deh.',['What’s on','Find a beach','Music']],
 jamaican:['How you feel about one warm-up question?',['Quiz me','Meet the crew','Tell me a joke']],
 politics:['Mi bring questions. You bring the receipts. What should we check?',['Find my MP','Poll or result?','Who picks the Senate?','Politics joke','Election clock']],
 'life-toolkit':['Ready for the next move? Mi have a few shortcuts.',['Find support','Find jobs','Car costs','Household calculator']],
 market:['Mi hear somebody say gizzada. You saving one for me?',['Gizzada','Food prices','Quiz me']]
};
function el(tag,cl,text){
 const n=document.createElement(tag);n.className=cl;
 if(text)n.textContent=text;
 return n;
}
export function guide({page,canCollect=true,mount,container,modal,motion,badge,library,collect}){
 const home=page==='index'&&document.getElementById('book-signing');
 const guideName=page==='index'||page==='kitchen'?'Nansi':'Anansi';
 const foot=el('div','');foot.dataset.askAnansi='';
 const footer=document.querySelector('body > footer');
 if(footer)footer.before(foot);else document.body.append(foot);
 const row=mount(foot);
 row.innerHTML='<div class="ask-line"><button type="button" aria-haspopup="dialog" class="ask">'+badge+'Ask '+guideName+'</button></div>';
 const ask=row.querySelector('.ask');
 const chat=el('dialog','talk');
 chat.setAttribute('aria-labelledby','chat-name');
 chat.innerHTML=`
  <header><div class="avatar">${actor}</div>
    <div><span class="byline">Your island guide</span><h2 id="chat-name">Ask ${guideName}</h2></div>
    <button type="button" class="shut" aria-label="Close chat" autofocus>×</button>
  </header>
  <section class="scroll" tabindex="0" aria-label="Conversation">
    <div class="log" role="log" aria-live="polite" aria-relevant="additions"></div>
    <div class="ideas" role="group" aria-label="Quick replies"></div>
  </section>
  <form autocomplete="off">
    <input type="text" placeholder="Ask a question or try a topic" aria-label="Message ${guideName}" maxlength="220" enterkeyhint="send" autocomplete="off" name="message" required>
    <button type="submit">Send</button>
  </form>
  <div class="actions-line">
   <button class="again" type="button">Replay drop</button>
   <button class="quiet" type="button">Mute visits</button>
   <button class="clear-chat" type="button">Start over</button>
  </div>
  <div class="privacy">Chat stays on this page. Keep personal details private.</div>`;
 container.append(chat);
 const q=s=>chat.querySelector(s),log=q('.log'),ideas=q('.ideas'),scroll=q('.scroll'),input=q('input');
 let scene,frame,retire,observer,actorBtn,invite,answer,busy=false,step=0,epoch=0,back;
 const conversationStarters=[
   [1,'Whose victory pose is this?','Independence Park'],
   [0,'Who’s looking up in New Kingston?','Emancipation Park'],
   [5,'Which garden has a road running through it?','Castleton Botanical Gardens']
 ];
 const dailyPick=conversationStarters[Math.floor((Date.now()-18000000)/86400000)%conversationStarters.length];
 let muted=false;
 const preferenceRead=()=>{try{muted=localStorage.getItem(preference)==='1'}catch{}};
 preferenceRead();
 const again=q('.again');
 const quiet=q('.quiet');
 const paint=()=>{
   quiet.textContent=muted?'Resume visits':'Mute visits';
   quiet.setAttribute('aria-pressed',String(muted));
   again.hidden=!home||!!document.getElementById('anancy');
   again.textContent=motion()&&!muted?'Replay drop':'Play drop once';
   chat.classList.toggle('playful',motion()&&!muted);
 };
 let arrival,finish,roaming;
 function park(){
   clearTimeout(arrival);clearTimeout(finish);clearTimeout(retire);
   if(!scene)return;
   scene.classList.remove('welcome','arriving','climbing','once');
   scene.classList.add('docked');
   invite.hidden=true;
 }
 function climb(){
   if(!scene||!scene.classList.contains('arriving'))return;
   clearTimeout(retire);
   if(invite.matches(':focus-within')){retire=setTimeout(climb,1500);return}
   invite.hidden=true;
   scene.classList.remove('welcome','arriving');
   scene.classList.add('climbing');
   finish=setTimeout(park,1340);
 }
 function sync(){
   chat.dataset.look=window.yardView?.current.id||'original';
   paint();
   if(muted||window.yardView?.current.still||(!motion()&&!roaming?.inline))roaming?.cancel?.();
   if(!scene)return;
   const hidden=!!document.getElementById('anancy');
   frame.hidden=hidden;
   scene.classList.toggle('still',!motion()||muted);
   if(hidden||muted||!motion())park();
 }
 function drop(forced=false){
   if(!scene||frame.hidden)return;
   park();sync();
   if((!motion()||muted)&&!forced||chat.open||modal.open)return;
   scene.classList.remove('docked','waiting');
   if(forced&&(!motion()||muted))scene.classList.add('once');
   void scene.offsetWidth;
   scene.classList.add('arriving','welcome');
   invite.querySelector('strong').textContent=lines[step++%lines.length];
   invite.hidden=false;
   retire=setTimeout(climb,7280);
 }
 if(home){
   frame=el('div','');
   frame.dataset.webDrop='';
   frame.style.cssText='position:absolute;inset:0;z-index:2;pointer-events:none;overflow:hidden;isolation:isolate';
   if(getComputedStyle(home).position==='static')home.style.position='relative';
   home.append(frame);
   const host=mount(frame);
   host.innerHTML=markup;
   scene=host.querySelector('.silk');
   actorBtn=scene.querySelector('.friend');invite=scene.querySelector('.speech');
   invite.querySelector('.hush').onclick=()=>{actorBtn.focus({preventScroll:true});climb()};
   invite.querySelector('.banter').onclick=()=>open(actorBtn);
   actorBtn.onclick=()=>open(actorBtn);
   weave(scene);
   scene.querySelector('.cobweb').addEventListener('click',()=>{
     if(motion()&&!muted)drop();else open(actorBtn);
   });
   sync();
   // A new reader sees just the cover and author. One visit, after a real scroll.
   let travelled=false;
   const consent=document.querySelector('.lj-analytics section');
   function checkPosition(){
     clearTimeout(arrival);
     if(document.hidden||!travelled||!scene.classList.contains('waiting'))return;
     if(location.hash||chat.open||modal.open||document.querySelector('dialog[open]')||consent&&!consent.hidden)return;
     if(scrollY<Math.max(54,Math.min(96,innerHeight*.105)))return;
     const r=home.getBoundingClientRect();
     const room=Math.min(innerHeight-52,r.bottom)-Math.max(0,r.top);
     if(room<Math.min(296,r.height*.65,innerHeight*.7))return;
     arrival=setTimeout(()=>{
       if(document.hidden||chat.open||modal.open||document.querySelector('dialog[open]')||location.hash||consent&&!consent.hidden)return;
       stopWaiting();
       scene.classList.remove('waiting');
       trackCorner();
       if(motion()&&!muted&&!frame.hidden&&claimVisit())drop();
     },240);
   }
   function trackCorner(){
     if(scene.classList.contains('waiting'))return;
     const r=home.getBoundingClientRect();
     // Stay on the photograph even when the masthead has scrolled away.
     frame.style.top=Math.max(0,Math.min(2-r.top,r.height-310))+'px';
   }
   function scrolled(){
     travelled=true;
     if(scene.classList.contains('waiting'))checkPosition();
     else trackCorner();
   }
   function stopWaiting(){
     clearTimeout(arrival);
     observer?.disconnect();
     document.removeEventListener('visibilitychange',checkPosition);
   }
   if(consent&&'MutationObserver' in window){
     observer=new MutationObserver(checkPosition);
     observer.observe(consent,{attributeFilter:['hidden']});
   }
   document.addEventListener('visibilitychange',checkPosition);
   window.addEventListener('scroll',scrolled,{passive:true});
   window.addEventListener('resize',()=>{checkPosition();trackCorner()});
 }
 function addMessage(text,links=[],mine=false,area=''){
   const line=el('div',mine? 'line mine':'line his');
   const who=el('span','speaker',mine?'You':guideName);
   const body=el('p','words',text);
   line.append(who,body);
   if(links.length){
     const group=el('div','sources');
     for(const [label,path,preset] of links){
       if(!/^(?:\/(?!\/)|https?:\/\/)/.test(path)&&!/^tel:(?:119|211|\+1(?:876|888)\d{7})$/.test(path))continue;
       const a=el('a','',label);a.href=path;
       if(path===openingLink&&preset)a.addEventListener('click',e=>handoff(e,preset));
       const dish=path.match(/^\/what-to-cook\.html#(?:dish|story|shop|method)-([a-z]+)-[246]$/)?.[1];
       if(dish){
         const img=new Image(58,46);img.alt='';img.src='/assets/table/plates/'+dish+'.svg';
         a.prepend(img);a.className='snap';
       }
       const hero=window.nationalHeroes?.find(h=>path==='/roots.html#hero-'+h.id);
       if(hero){
         const portrait=new Image(44,44);portrait.src='/'+hero.picture;portrait.alt='';
         a.prepend(portrait);a.className='snap';
       }
       if(path.startsWith('/alive/#frame-')){
         const key=path.split('#frame-')[1];
         const photo={'reggae-falls':'reggae-falls-560','in-search-of-water':'trail-480','when-the-dust-settles':'dust-480','the-weight-of-water':'ys-falls-lightroom-480','mona-reservoir':'mona-reservoir-640','hanover-coast':'hanover-coast-640'}[key];
         if(photo){
           const art=new Image(57,44);art.src='/alive/assets/field-notes/'+photo+'.webp';art.alt='';
           a.prepend(art);a.className='snap';
         }
       }
       if(a.protocol==='tel:')a.className='dial';
       else if(a.origin!==location.origin){a.target='_blank';a.rel='noopener noreferrer';a.className='credit';a.textContent='Source · '+label}
       else if(page==='support'&&a.pathname===location.pathname&&a.hash){
         a.addEventListener('click',e=>{
           if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
           e.preventDefault();
           back=document.getElementById('chosen');
           chat.close();
           document.dispatchEvent(new CustomEvent('support-choice',{detail:{id:a.hash.slice(1),area}}));
         });
       }else a.addEventListener('click',()=>chat.close());
       group.append(a);
     }
     line.append(group);
   }
   log.append(line);
   while(log.children.length>18)log.firstChild.remove();
   return line;
 }
 function suggest(list,first=false){
   ideas.replaceChildren();
   const choice=(label,on)=>{
     const chip=el('button','chip',label);chip.type='button';chip.onclick=on;ideas.append(chip);
   };
   for(const label of list){
     if(label==='Hidden story')continue;
     choice(label,()=>send(label,true));
   }
   if(canCollect&&page!=='support'&&page!=='slang'&&(first||list.includes('Hidden story'))){
     choice('Hidden story',()=>{chat.close();collect()});
     if(first&&home&&!window.yardView?.current.still){
       const [n,title,name]=dailyPick;
       const teaser=el('button','teaser');teaser.type='button';
       const art=new Image(78,70);art.src='/alive/assets/stops/'+n+'.webp';art.alt='';
       const label=el('span','',title);
       label.prepend(el('b','byline','Anansi’s pick · Illustrated'));
       teaser.append(art,label);
       teaser.onclick=()=>send('Tell me about '+name,true);
       ideas.append(teaser);
     }
     if(page==='alive'){
       const extra=window.photoTrail?.tip();
       if(extra&&extra[3]?.startsWith('#'))choice(extra[0],()=>{
         const piece=document.getElementById(extra[3].slice(1));
         if(!piece)return send('Show me photos',true);
         chat.close();const spot=piece.querySelector('.fn-spot');
         if(spot?.getAttribute('aria-expanded')==='false')spot.click();
         piece.scrollIntoView({block:'center',behavior:motion()?'smooth':'instant'});
         spot?.focus({preventScroll:true});
       });
     }
   }
 }
 function intro(){
   epoch++;busy=false;answer=null;input.value='';log.replaceChildren();
   q('form button').disabled=false;
   const info=local(page);
   const [msg,options]=greet[page]||(info&&[info.msg,['Tell me a joke']])||['Mi know a few shortcuts. Want a story, a place to explore or a quick game?',['Explore Jamaica','Show me games','Quiz me','Tell me a joke']];
   const prompt=moment(page);
   const here=prompt?.[0]&&scrollY>80;
   const picks=info?info.choices.map(c=>c[0]):[];
   const custom=back?.hasAttribute?.('data-ask')||page==='kitchen';
   const dish=page==='kitchen'&&/^#(?:dish|shop|method|story)-/.test(location.hash);
   const list=dish?['What do I need?','Tell me the story','For six','Another dish','Sunday Dinner challenge']:
    custom?options:here?[...prompt.slice(3),...picks,...options]:[...picks,...options];
   const style=window.yardView?.current;
   const specific=dish?'Want the story behind this dish, or the shopping list? Tell me how many people are coming.':custom?msg:here?prompt[1]:(info&&scrollY>80?info.msg:msg);
   const gentle=style&&style.id!=='original'&&page!=='support';
   const context=local(page)?.msg;
   addMessage(gentle&&!custom?style.say+(context&&!style.still?' '+context:''):specific);
   const topics=[...new Set(list)];
   const compact=topics.filter(t=>!(t==='Just one game'&&topics.includes('Play a game')));
   suggest((style?.still?compact:topics).slice(0,style?.still?3:6),true);scroll.scrollTop=0;
 }
 async function send(value,chip=false){
   const text=value.trim().slice(0,220);if(!text||busy)return;
   window.YardReply?.stop();
   busy=true;const token=epoch;
   if(!chip)input.value='';
   q('form button').disabled=true;
   addMessage(text,[],true);ideas.replaceChildren();scroll.scrollTop=scroll.scrollHeight;
   chat.classList.add('thinking');
   let result;
   try{
     if(!answer) {
       const {storyteller}=await import('./talk.js');
       if(token!==epoch)return;
       answer=storyteller(library,page);
     }
     const style=window.yardView?.current;
       if(style&&/^(?:display|reading mode|change (?:my )?(?:look|style)|style game|large print|calm mode|dark mode)$/i.test(text)){
         result={say:'Choose a look, or let six little picks decide. You get the final say.',links:[['Display settings','/#display'],['Play the style game','/#style-game']],ideas:['Show me games']};
       }else{
         result=await answer(text);
         if(style&&style.id!=='original'&&page!=='support'&&result.links?.length&&typeof result.grade!=='boolean'){
           if(style.id==='print'&&log.querySelectorAll('.mine').length===1)result={...result,say:result.say+' '+style.tip};
           else if(style.id==='quick'||style.id==='calm')result={...result,ideas:result.ideas?.slice(0,2)||[]};
         }
       }
   }catch{
     result={say:'One of my threads came loose. Try the map or look inside the book.',links:[['Jamaica Alive','/alive/'],['Read a sample','/excerpt.html#chapter-24']],ideas:['Quiz me','Tell me a joke']};
   }
   if(token!==epoch)return;
   const line=addMessage(result.say,result.links,false,result.area);
   if(typeof result.grade==='boolean'&&chat.open&&!muted&&motion()){
     const celebrate=()=>{if(token===epoch&&chat.open&&line===log.lastElementChild)window.YardReply?.chat(chat,result.grade)};
     if(window.YardReply)celebrate();else import('./card-reply.js').then(celebrate).catch(()=>{});
   }
   suggest(result.ideas);
   chat.classList.remove('thinking');busy=false;q('form button').disabled=false;
   if(chip&&chat.open){line.tabIndex=-1;line.focus({preventScroll:true})}
   scroll.scrollTop=Math.max(0,Math.min(scroll.scrollHeight-scroll.clientHeight,line.offsetTop-8));
 }
 function fit(){
   const v=window.visualViewport;
   if(!v||!chat.open)return;
   chat.classList.toggle('low',v.height<490);
   chat.style.setProperty('--vh',v.height+'px');
   chat.style.setProperty('--vt',v.offsetTop+'px');
 }
 function open(button){
   if(chat.open||modal.open||document.querySelector('dialog[open]'))return;
   back=button||document.querySelector('.iw-trigger, #find')||actorBtn||ask;
   roaming?.stop?.();park();sync();
   if(page==='kitchen'&&chat.dataset.dish!==location.hash){chat.dataset.dish=location.hash;intro()}
   else if(!log.childElementCount){
     const aside=button?.closest?.('.jr-note');
     if(aside){
       const nod=aside.dataset.gesture;
       const hello=nod==='dance'?'Mi did a dance too soon. Bet yuh cyaan catch mi next one.':
         nod==='wink'?'Yuh catch mi fair and square. Best two outta three?':
         nod==='steady'?'Tek a breather. Want a saying, a joke or another try?':
         'Mi trick yuh once an’ start boast already. Want a rematch?';
       addMessage(hello); suggest(['Quiz me','Jamaican saying','Tell me a joke']);
     } else intro();
   }
   if(!container.querySelector('.jr-sheet')){
     const css=el('link','jr-sheet');css.rel='stylesheet';css.href='/assets/finds/card-reply.css';container.append(css);
   }
   chat.showModal();fit();
   if(matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true});
 }
 ask.onclick=()=>open(ask);
 const headerAsk=document.getElementById('ask-guide');
 if(headerAsk){headerAsk.hidden=false;headerAsk.onclick=()=>open(headerAsk)}
 const ready=()=>!muted&&!chat.open&&!modal.open&&!window.yardView?.current.still;
 if(page==='slang')bookInvitation({motion,ready});
 roaming=visits({page,mount,markup,weave,ready,allowed:()=>ready()&&motion()&&!matchMedia('(prefers-reduced-motion: reduce)').matches,speak:(prompt,prior)=>{open(prior===document.body?ask:prior);if(chat.open)send(prompt,true)}});
 q('.shut').onclick=()=>chat.close();
 q('.clear-chat').onclick=()=>{intro();chat.classList.remove('thinking');q('.shut').focus({preventScroll:true})};
 q('form').onsubmit=e=>{e.preventDefault();send(input.value)};
 chat.onkeydown=e=>e.stopPropagation();
 chat.onclick=e=>{
   const r=chat.getBoundingClientRect();
   if(e.target===chat&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))chat.close();
 };
 chat.onclose=()=>{
   window.YardReply?.stop();
   if(location.hash===hash)history.replaceState(history.state,'',location.pathname+location.search);
   if(back?.isConnected&&!modal.open&&!document.querySelector('dialog[open]'))back.focus({preventScroll:true});
 };
 again.onclick=()=>{
   back=actorBtn;chat.close();observer?.disconnect();scene.classList.remove('waiting');
   home.scrollIntoView({block:'center',behavior:'instant'});
   requestAnimationFrame(()=>requestAnimationFrame(()=>{frame.style.top=Math.max(0,2-home.getBoundingClientRect().top)+'px';drop(true)}));
 };
 quiet.onclick=()=>{
   muted=!muted;
   try{if(muted)localStorage.setItem(preference,'1');else localStorage.removeItem(preference)}catch{}
   sync();document.dispatchEvent(new Event('anansi-preference'));
 };
 document.addEventListener('ask-anansi',e=>open(e.detail));
 window.visualViewport?.addEventListener('resize',fit);
 window.visualViewport?.addEventListener('scroll',fit);
 window.addEventListener('storage',e=>{if(e.key===preference||e.key===null){preferenceRead();sync()}});
 matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',sync);
 document.addEventListener('click',e=>{
   if(e.target.closest?.('.loop-control,#animation,.motion'))requestAnimationFrame(()=>{
     sync();
     if(scene&&!scene.classList.contains('waiting')&&motion()&&!muted&&!location.hash&&!frame.hidden&&frame.getBoundingClientRect().bottom>0)drop();
   });
 },true);
 function follow(){
   sync();
   if(location.hash===hash)open(document.getElementById('friend')||undefined);
   else if(chat.open)chat.close();
 }
 window.addEventListener('lj-display',()=>{
   sync();
   if(!chat.open){epoch++;log.replaceChildren();busy=false}
 });
 window.addEventListener('hashchange',follow);
 if(container.hidden)container.getRootNode().querySelector('link').addEventListener('load',follow,{once:true});
 else follow();
}
