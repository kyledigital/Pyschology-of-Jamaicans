import {readingVisit} from './book-invitation.js';
// [section, invitation, invitation action, reader prompt, other shortcuts]
// No reading history. Pick a prompt from the section in view at this moment.
const invitations={
 politics:[
 ['national-mood','Don’t check the poll date. It might spoil a perfectly good argument.','Check the difference','Poll or result?','How seats work','Politics joke'],
 ['election-replay','Mi win the election! …Wait. Dem still counting?','See the count','Election replay','How seats work'],
 ['election-clock','Bet you know the date. The clock have a little twist.','Check the clock','Election clock','By-election'],
 ['constituency-map','Biggest crowd wins the most seats, right? Careful now.','See how it works','How seats work','Find my MP','Who picks the Senate?'],
 ['civic-guide','One pothole. Three offices. Who yuh calling first?','Check the service','Who handles what?','Find my MP'],
 ['local-elections','One seat open. Does everybody get to vote again?','Explain it','By-election','Who handles what?'],
 ['why-here','Promise sound sweet. Is it a decision yet?','Find the policy desk','Policy desk','Politics joke'],
 ['','Twenty-one seats. How many senators did you vote for?','Catch the trick','Who picks the Senate?','Find my MP','Politics joke']
 ],
 culture:[
 ['language','Mi have one word fi you. Don’t let Granny catch you guessing.','Play today’s word','Slang of the Day','Jamaican saying'],
 ['food','Don’t ask me about gizzada unless yuh bring two.','Tell me why','Gizzada','Jamaican food'],
 ['traditions','Granny used to say it. You know what it means?','Try a saying','Jamaican saying','Slang of the Day'],
 ['music','Mi can sit on a bass line. You know how?','Tell me','Mento','Music joke'],
 ['','Go easy. One year, one pick, three arguments before lunch.','Make your case','Who ran the year?','Slang of the Day','Music joke']
 ],
 index:[
 ['jamaica-alive','Mi bet yuh know the place. But can you spot it in Kyle’s photos?','See Field Notes','Show me photos','Find a beach'],
 ['jamaica-pulse','A headline can tell you plenty. Can it tell you how everybody feels?','Check the mood','Mood Reader','Poll or result?'],
 ['','Just one game. Who reads books anyway?','Play along','Just one game','Read a sample','Slang of the Day']
 ],
 book:[['','Just one game. Who reads books anyway?','Take a break','Just one game','Read a sample']],
 roots:[['heroes','Seven names. Which story will you step into?','Play a story','Play hero stories','National Heroes'],['','You know the name. Bet you can’t place the story.','Pick a hero','National Heroes','Quiz me']],
 pulse:[['','Mi can give you today’s word before the kettle boil.','Try it','Slang of the Day','Mood Reader','Find support']],
 events:[['','Don’t make plans. Just look. That’s how it start.','Check the calendar','What’s on','Music joke']],
 market:[['','Before you start the shopping, hear how Granny count.','Hear a saying','One-one coco full basket','Food prices']]
};
export function moment(page){
 return invitations[page]?.find(([id])=>{
   if(!id)return true;
   const r=document.getElementById(id)?.getBoundingClientRect();
   return r&&r.height>0&&r.top<innerHeight*.65&&r.bottom>innerHeight*.22;
 });
}
const key='jp-brief-visits-v1';
function recent(){
 try{return !!sessionStorage.getItem(key)||localStorage.getItem('jp-anansi-quiet')==='1'}catch{return true}
}
// One flag per tab. No time, page, score or click history.
export function claimVisit(){
 if(recent())return false;
 try{sessionStorage.setItem(key,'1');return true}catch{return false}
}
const nextSteps={
 culture:['language'],
 book:['preview','Mi hope yuh keep di receipt.','Read what happened when a promise was all they had.',
   [['Read Chapter 24’s sample','/excerpt.html#chapter-24']]],
 'life-toolkit':['tools','Mi know a shortcut.','Know the work yuh want? Check the board. Still deciding? Try the career finder.',
   [['Job Board','/find-opportunities.html'],['Career Finder','/next-move.html']]]
};
function inlineVisit(page,mount,ready){
 const [id,title,line,links]=nextSteps[page],edge=document.getElementById(id);
 if(!edge||recent())return {};
 const earliest=Date.now()+11000;
 let host,timer,removeReading;
 function cancel(){removeReading?.();host?.remove();host=null}
 function stop(){
   clearTimeout(timer);removeEventListener('scroll',queue);removeEventListener('resize',queue);
   document.removeEventListener('visibilitychange',queue);cancel()
 }
 function show(){
   if(!ready()||document.hidden||document.querySelector('dialog[open],.lj-analytics section:not([hidden]),[aria-modal="true"]:not([hidden]):not(dialog)')||
     document.activeElement?.matches('input,select,textarea,[contenteditable=true]')||getSelection()?.type==='Range')return;
   const r=edge.getBoundingClientRect();
   if(!r.height||r.bottom<8||r.bottom>innerHeight-70)return;
   if(page==='culture'){
    if(scrollY<90)return;
    const close=readingVisit(edge,{after:true,motion:()=>window.islandMotion?.current()!==false,returnFocus:()=>edge.querySelector('a:last-of-type')});
    if(close){stop();removeReading=close}
    return
   }
   if(!claimVisit())return;
   stop();
   host=document.createElement('aside');host.setAttribute('aria-label','A suggestion from Anancy');
   host.dataset.anancyStep=page;
   const box=mount(host);
   box.innerHTML='<div class="next-step"><img src="/assets/finds/anancy.svg" width="56" height="54" alt=""><div><small>Anancy</small><strong></strong><p></p><div class="step-links"></div></div><button type="button" aria-label="Dismiss suggestion">×</button></div>';
   box.querySelector('strong').textContent=title;
   box.querySelector('p').textContent=line;
   for(const [label,href] of links){
     const a=document.createElement('a');a.href=href;a.textContent=label;box.querySelector('.step-links').append(a)
   }
   const dismiss=()=>{
     const focused=host.matches(':focus-within');stop();
     if(focused)edge.querySelector('a:last-of-type')?.focus({preventScroll:true})
   };
   box.querySelector('button').onclick=dismiss;
   box.onkeydown=e=>{if(e.key==='Escape')dismiss()};
   edge.after(host)
 }
 function queue(){
   clearTimeout(timer);
   if(!document.hidden)timer=setTimeout(show,Math.max(1300,earliest-Date.now()))
 }
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);
 document.addEventListener('visibilitychange',queue);addEventListener('pagehide',stop,{once:true});
 queue();
 return {cancel,stop,inline:true}
}
export function visits({page,mount,markup,weave,allowed,speak,ready}){
 if(Object.hasOwn(nextSteps,page))return inlineVisit(page,mount,ready);
 if(!invitations[page]||recent())return {};
 let host,timer,alarm,used=false;
 const first=Date.now()+(page==='index'?34000:11000);
 const blocked=()=>!allowed()||document.hidden||innerHeight<430||!!document.querySelector('dialog[open],.lj-analytics section:not([hidden]),[aria-modal="true"]:not([hidden]):not(dialog)')||
    document.activeElement?.matches('textarea,select,input,[contenteditable=true]')||
    getSelection()?.type==='Range'||recent();
 function cancel(){
   clearTimeout(alarm);host?.remove();host=null;
 }
 function visit(){
   if(used||blocked()||scrollY<125||!moment(page))return;
   const photo=document.getElementById('book-signing');
   if(photo&&photo.getBoundingClientRect().bottom>0)return;
   const [_,text,action,prompt]=moment(page);
   if(!claimVisit())return;
   used=true;removeEventListener('scroll',queue);
   host=document.createElement('div');host.dataset.quickVisit='';
   host.style.cssText='position:fixed;pointer-events:none;z-index:178;top:max(env(safe-area-inset-top),0px);right:0;width:min(360px,96vw);height:220px';
   document.body.append(host);
   const inside=mount(host);
   inside.innerHTML=markup;
   const hero=inside.querySelector('.silk');
   weave(hero);
   hero.className='silk roaming arriving welcome';
   const chip=hero.querySelector('.speech');
   chip.hidden=false;
   chip.querySelector('strong').textContent=text;
   chip.querySelector('small').textContent=action;
   const hide=()=>{
     clearTimeout(alarm);
     chip.hidden=true;hero.className='silk roaming climbing';
     alarm=setTimeout(cancel,1340);
   };
   const leave=()=>{
     if(hero.matches(':focus-within')||chip.matches(':hover'))alarm=setTimeout(leave,1600);
     else hide();
   };
   const previous=document.activeElement;
   chip.querySelector('.hush').onclick=()=>{previous?.focus({preventScroll:true});hide()};
   hero.onkeydown=e=>{if(e.key==='Escape')hide()};
   hero.querySelector('.friend').onclick=chip.querySelector('.banter').onclick=()=>{cancel();speak(prompt,previous)};
   alarm=setTimeout(leave,9800);
 }
 function queue(){
   clearTimeout(timer);
   if(used||scrollY<125)return;
   timer=setTimeout(visit,Math.max(1300,first-Date.now()));
 }
 addEventListener('scroll',queue,{passive:true});
 document.addEventListener('visibilitychange',()=>{clearTimeout(timer);cancel()});
 document.addEventListener('focusin',e=>{if(host&&e.target.matches('input,textarea,select,[contenteditable=true]'))cancel()});
 addEventListener('pagehide',cancel);
 return {cancel,stop:()=>{used=true;clearTimeout(timer);removeEventListener('scroll',queue);cancel()}};
}
