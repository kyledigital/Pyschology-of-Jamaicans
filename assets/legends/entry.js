// Private sync for signed-in players only. Public posting always requires
// an explicit tap. No game waits for a request.
(()=>{
'use strict';
const id=document.currentScript.dataset.game;
if(!window.LegendsUI||!window.LegendsDirectory)return;
const {boards,format,displayName}=LegendsDirectory,{call,make,rows,hall,card,challenge}=LegendsUI;
let pending=null,requestedAt=0,run=0,slot,active,interacted=false;
function ticket(){
 if(pending)return;
 requestedAt=performance.now();
 pending=call('start',id).catch(()=>null);
}
function clear(){
 run++;slot?.remove();slot=null;active?.close();pending=null;
}
function begin(){window.LearnAnalytics?.reset();
 // The initial tap often starts the round in the same event.
 const first=pending&&performance.now()-requestedAt<1000?pending:null;
 clear();pending=first;if(interacted)ticket();
}
for(const key of ['pointerdown','keydown'])document.addEventListener(key,e=>{
 if(!e.isTrusted||active||e.target.closest?.('.yl-launch'))return;
 if(id==='bowl-fi-bat'&&(document.body.dataset.friendly||e.target.closest?.('#friends,#club')))return;
 if(id==='coaster'&&(document.body.dataset.online||document.body.dataset.state==='garage'||e.target.closest?.('#friends,#customise')))return;
 if(id==='marbles'&&new URLSearchParams(location.search).get('game')!=='marbles'&&!document.getElementById('aim'))return;
 if(id==='potholes'&&new URLSearchParams(location.search).has('lesson'))return;
 if(id==='punchline'&&!e.target.closest?.('#punchline'))return;
 interacted=true;
 if(!slot||!slot.isConnected)ticket();
},{capture:true,passive:true});
function finish(mode,value,proof,target,inside=false){window.LearnAnalytics?.finish();
 const b=boards[id+(mode?'.'+mode:'')];
 if(!b||!Number.isSafeInteger(value)||value<0)return;
 const current=++run;
 const started=pending;
 const saved=value>0&&started?.then(t=>t?.sync?call('save',b.key,{ticket:t.ticket,proof}).then(()=>true,()=>false):null);
 pending=null;
 slot?.remove();
 // Some games construct their entire result sheet in the finish handler.
 requestAnimationFrame(()=>{
  if(run!==current)return;
  const host=document.getElementById(target);
  if(!host)return;
  slot=make('div','yl-finish');
  slot.setAttribute('style','display:block;width:100%;max-width:100%;min-width:0;grid-column:1/-1;flex:0 0 auto;position:relative;z-index:2;pointer-events:auto');
  const root=slot.attachShadow({mode:'open'}),style=make('style','');
  style.textContent=`button{cursor:pointer;display:flex;gap:.6em;align-items:center;justify-content:center;width:100%;min-height:44px;margin:6px auto;border:2px solid #211629;border-radius:7px;box-shadow:0 2px 0 #0b091a;background:#64e7c0;color:#211629;padding:7px 6px;font:900 14px/1.15 ANInk,system-ui;text-align:center;touch-action:manipulation}button:hover{background:#ffcd43}button:focus-visible{outline:3px solid #267cff;outline-offset:2px}span{color:#ffcd43;background:#251832;padding:4px 6px;border-radius:3px;letter-spacing:.03em;font:bold 12px monospace;white-space:nowrap}`;
  const btn=make('button','');btn.type='button';
  const entry={b,proof,value,started,posted:false};
  function caption(text){btn.replaceChildren(make('span','','★ TOP 100'),document.createTextNode(text))}
  caption(value>0&&started?'Post my score':'See high scores');
  btn.onclick=e=>{e.stopPropagation();show(entry,caption)};
  root.append(style,btn);
  if(saved)saved.then(ok=>{
   if(ok==null)return;
   const link=make('a','',ok?'Saved privately · My Arcade Pass':'Sync failed · Check my pass');
   link.href='/alive/player.html';
   link.style.cssText='display:block;padding:6px;text-align:center;font:bold 13px ANInk,system-ui;color:#fff3cd;background:#251832;border-radius:5px';
   root.append(link);
  });
  if(id==='lunch')host.parentElement.after(slot);
  else if(inside)host.append(slot);
  else host.after(slot);
 });
}
function fanfare(root){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('quiet')||window.islandMotion?.current?.()===false)return;
 const fx=root.querySelector('.confetti');
 for(let i=0;i<34;i++){
  const bit=make('i','');bit.style.cssText='left:'+Math.random()*99+'%;background:'+['#59ecc5','#ffce47','#fff1cd','#ff7966'][i%4];fx.append(bit);
  bit.animate([{transform:'translateY(-10px)'},{transform:'translateY(470px) rotate('+(350+Math.random()*480)+'deg)',opacity:0}],{duration:850+Math.random()*500,delay:Math.random()*180}).finished.then(()=>bit.remove(),()=>bit.remove());
 }
}
// Opt-in arcade chime, never autoplay.
function tune(){
 try{
  const ac=new AudioContext();
  [392,493.88,587.33,783.99].forEach((f,i)=>{
   const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+.09*i;
   o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.07,t);g.gain.exponentialRampToValueAtTime(.001,t+.18);
   o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.19);
  });setTimeout(()=>ac.close(),1100);
 }catch{}
}
function show(entry,caption){
 if(active)return;
 const {b,proof,value,started}=entry,wrap=make('div','lj-legend-dialog');
 const root=wrap.attachShadow({mode:'open'});
 root.innerHTML=`<link rel="stylesheet" href="/assets/legends/entry.css"><link rel="stylesheet" href="/assets/legends/rank.css">
 <dialog aria-labelledby="yl-title">
 <div class="confetti" aria-hidden="true"></div>
 <div class="cap"><b>★ YARD LEGENDS</b><button class="close" aria-label="Close high scores" autofocus>×</button></div>
 <div class="content"><small id="game"></small><h2 id="yl-title"></h2>
 <p id="intro"></p>
 <form novalidate hidden>
 <label for="tag">Public name</label>
 <div class="enter"><input id="tag" name="tag" minlength="3" maxlength="32" required placeholder="Nickname or full name" autocomplete="off" spellcheck="false" aria-describedby="help"><button>Post score</button></div>
 <p id="help">Use 3–32 characters with at least 3 letters. A nickname works. Your name and best score can appear in the public Top 100. Remove public scores here.</p>
 </form>
 <div id="out" role="status"></div>
 <div class="cheer" hidden><img src="/assets/finds/anancy.svg" width="56" height="55" alt="Nansi"><b></b><button aria-label="Play victory chime">♪</button></div>
 <div id="tools" hidden><a id="challenge" target="_blank" rel="noopener noreferrer">WhatsApp challenge</a><button id="card">Save card</button></div>
 <nav aria-label="Time period"><button data-period="weekly">This week</button><button data-period="all">All time</button></nav>
 <div id="list"></div>
 <div class="actions"><a href="/alive/player.html#crown">♛ Defend Yuh Crown</a><a id="hall">Hall of Fame</a><button id="remove" hidden>Remove my scores</button><button id="retry" hidden>Try again</button></div>
 <p class="fine"></p></div>
 </dialog>`;
 const q=selector=>root.querySelector(selector),dialog=q('dialog'),form=q('form'),name=q('input'),out=q('#out');
 const holder=document.fullscreenElement||document.body;
 holder.append(wrap);active=dialog;
 let period='weekly',data,busy=false;
 for(const event of ['keydown','keyup','keypress','pointerdown','pointerup','click','touchstart','touchend'])wrap.addEventListener(event,e=>e.stopPropagation());
 dialog.onclose=()=>{wrap.remove();if(active===dialog)active=null};
 q('.close').onclick=()=>dialog.close();
 q('#game').textContent=b.name+' · '+b.label;
 q('#yl-title').textContent='Your round · '+format(b,value);
 q('#intro').textContent=b.rule;
 q('#hall').href=hall(b);
 q('.cheer button').onclick=tune;
 let token;
 function draw(){
  if(!data)return;
  for(const tab of root.querySelectorAll('[data-period]'))tab.setAttribute('aria-pressed',String(period===tab.dataset.period));
  const table=data[period],own=table.own;
  q('#hall').href=hall(b,period);
  q('#tools').hidden=!own;
  if(own){
   q('#challenge').href=challenge(b,own);q('#challenge').onclick=()=>window.LearnAnalytics?.share('whatsapp',b.id);
   q('#card').onclick=()=>card(b,own).catch(()=>out.textContent='Couldn’t save this card.');
  }
  q('#remove').hidden=!(data.weekly.own||data.all.own);
  q('#intro').textContent=value?b.rule:'Score above zero to post a result.';
  q('.fine').textContent=(data.preview?'Private test board · ':'')+(data.nickname?'One best per pass. ':'One best per browser. ')+'Monday reset in Jamaica. Earlier ties stay ahead.';
  rows(q('#list'),b,table);
  form.hidden=entry.posted||!token||!value;
 }
 for(const tab of root.querySelectorAll('[data-period]'))tab.onclick=()=>{period=tab.dataset.period;draw()};
 let confirm=false;
 async function send(action,fields){
  if(busy)return;busy=true;
  q('form button').disabled=q('#remove').disabled=true;q('#retry').hidden=true;
  out.textContent=action==='board'?'Loading scores…':action==='post'?'Checking your round…':'Removing…';
  try{
   const result=await call(action,b.key,fields);
   if(!dialog.open)return;
   const earlier=data?.week===result.week?data.weekly.own?.rank:null;
   data=result;if(result.nickname&&!name.value)name.value=result.nickname;out.textContent='';
   if(action==='post'){
    entry.posted=true;period='weekly';
    const place=data.weekly.own.rank;
    caption('Your rank · #'+place);
    const record=data.newWeek||data.newAll;
    const gain=earlier-place;
    out.textContent=record?(gain>0?'Up '+gain+(gain===1?' place':' places')+' to #'+place+' this week!':'On the board! #'+place+' this week.'):'Your earlier best stays on the board.';
    const lines=place===1?['Big up! Top of di yard.','First place! Mi keeping watch.']:place<=10?['Top ten! Mi haffi tell di whole lane.','Yuh name in lights!']:place<=100?['Top hundred! Mi see yuh.','Yuh name reach di board!']:['Every champion start somewhere.','One more round? Mi keeping score.'];
    q('.cheer b').textContent=lines[Math.floor(Math.random()*lines.length)];
    q('.cheer').hidden=false;if(record)fanfare(root);
    q('[data-period="weekly"]').focus({preventScroll:true});
   }else if(action==='remove'){
    out.textContent='Your public scores for this mode were removed.';caption('See high scores');
    q('.cheer').hidden=true;q('.close').focus();
   }else if(!token&&value&&!entry.posted)out.textContent='This round was offline. Play again to post.';
   draw();
  }catch(err){
   out.textContent=err.publicMessage||'Couldn’t reach the board. Try again.';
   q('#retry').hidden=action!=='board';
   if(err.status===409){entry.posted=true;form.hidden=true;q('#retry').hidden=false}
  }finally{
   busy=false;q('form button').disabled=q('#remove').disabled=false;
   q('#remove').textContent='Remove my scores';confirm=false;
  }
 }
 q('#remove').onclick=()=>{
  if(!confirm){q('#remove').textContent='Confirm removal';confirm=true;out.textContent='Remove both records for this mode?';return}
  send('remove');
 };
 q('#retry').onclick=()=>send('board');
 form.onsubmit=e=>{
  e.preventDefault();
  const tag=displayName(name.value);
  if(!tag){out.textContent='Try another name. Use at least 3 letters. Spaces, apostrophes and hyphens are OK.';name.focus();return}
  send('post',{name:tag,ticket:token,proof});
 };
 dialog.showModal();
 Promise.resolve(started).then(t=>{token=t?.ticket;send('board')});
}
window.YardLegends={begin,finish,clear};
})();
