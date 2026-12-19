import {mountResult} from './share.js?v=platform-share-1';
import {HZ,LENGTH,MAX_TICKS,PUSH_TICKS,newRun,stepRace} from './physics.mjs';

const $=id=>document.getElementById(id);
const elapsed=ms=>Number.isFinite(ms)?(ms/1000).toFixed(2)+' s':'—';
const endpoint='/api/bobsled-online';
const TIMEOUT=9000, CHUNK=60;

export function connectOnline(game){
 const start=$('ice-online-start'), layer=$('ice-online'), panel=$('ice-online-panel');
 const leave=$('ice-online-leave'), boardBtn=$('ice-board-button'), status=$('ice-online-status');
 const restart=$('ice-online-restart'), close=$('ice-board-close'), publish=$('ice-publish'), rivalHud=$('ice-rival');
 let active=false, generation=0, token, raceId, startsAt, timer, busy=false, view, lastResult, attempt, controls, ack, run, lastRtt;
 let basePerf,baseEpoch, lastMessage='', previousCount, openBoard=false, usingBoard=false, source;
 const epoch=()=>baseEpoch+(performance.now()-basePerf);
 function clock(data,sent,received){
  if(!Number.isFinite(data.serverTimeMs))return;
  if(baseEpoch&&received-sent>lastRtt+180)return;
  baseEpoch=data.serverTimeMs+(received-sent)/2;
  basePerf=received;lastRtt=received-sent;
 }
 async function post(action,payload={}){
  const sent=performance.now();
  const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...payload}),cache:'no-store',signal:AbortSignal.timeout(TIMEOUT)});
  if(!res.ok)throw Object.assign(new Error('Online service unavailable'),{status:res.status});
  return {data:await res.json(),sent,received:performance.now()};
 }
 function tell(msg){
  if(lastMessage===msg)return;
  lastMessage=msg;status.textContent=msg;
 }
 function unveil(title,msg){
  layer.hidden=false;panel.hidden=false;
  $('ice-online-title').textContent=title;
  tell(msg);
 }
 function begin(){
  if(run)return;
  run=newRun();controls=[];ack=0;attempt=0;previousCount=0;
  game.enter(run);
  panel.hidden=true;rivalHud.hidden=false;
  leave.hidden=false;
 }
 function apply(data){
  view=data;
  game.rival?.(data.rival);
  if(data.token)token=data.token;
  if(data.raceId)raceId=data.raceId;
  if(Number.isFinite(data.startsAt))startsAt=data.startsAt;
  if(Number.isSafeInteger(data.nextTick))ack=Math.max(ack||0,data.nextTick);
  $('ice-rival-meter').value=Math.min(LENGTH,Math.max(0,Number(data.rival?.distance)||0));
  $('ice-rival-detail').textContent=data.rival?.finished?'Finished':Math.round($('ice-rival-meter').value/LENGTH*100)+'%';
  if(data.status==='waiting'){
   unveil('Finding a racer','Waiting for someone on another device. Keep this page open.');
  }else if(data.status==='countdown'){
   unveil('Opponent found','Same track. Same start. Get ready to push.');
  }else if(data.status==='racing'){
   if(!run&&epoch()>=startsAt)begin();
  }else if(data.status==='finished'){
   game.rivalEnd?.();
   unveil('You finished', 'Waiting for the other sled. Your verified time: '+elapsed(data.you?.timeMs));
  }else if(data.status==='done'){
   game.rivalEnd?.();
   stopTimer();
   lastResult=data;
   const a=data.you?.timeMs,b=data.rival?.timeMs;
   unveil('Race complete',Number.isFinite(b)?(a===b?'Draw.':a<b?'You win.':'Your opponent wins.')+' Your time '+elapsed(a)+' · Opponent '+elapsed(b):(data.rivalLeft?'Your opponent left. ':'')+'Your verified time: '+elapsed(a));
   publish.hidden=!Number.isFinite(a);
   if(Number.isFinite(a))mountResult(document.getElementById('ice-online-share'),{ms:a,online:true});
   showPublication(data);
   restart.hidden=false;boardBtn.hidden=false;
  }else if(['abandoned','expired','idle'].includes(data.status)){
   game.rivalEnd?.();
   stopTimer();
   unveil('Race ended',data.status==='abandoned'?'The other racer left or lost connection.':'This match is no longer active.');
   restart.hidden=false;
  }
 }
 function showPublication(d){
  const posted=(d.publication||d.you?.publication)==='public';
  publish.textContent=posted?'Remove my time':'Post my time';
  publish.dataset.posted=posted?'1':'0';
  $('ice-public-note').hidden=publish.hidden;
 }
 function stopTimer(){window.clearInterval(timer);timer=null;game.rivalEnd?.();}
 async function update(){
  if(!active||busy||!timer)return;
  const change=generation;
  busy=true;
  try{
   const safeTicks=run?Math.min(controls.length,Math.max(0,Math.floor((epoch()-startsAt-125)*HZ/1000))):0;
   const action=!token?'join':safeTicks>ack?'input':'state';
   const args=action==='join'?{}:{token,...(raceId?{raceId}:{})};
   if(action==='input'){args.from=ack;args.controls=controls.slice(ack,Math.min(safeTicks,ack+CHUNK));}
   let packet;
   try{packet=await post(action,args);}catch(err){
    if(action!=='input'||![409,429].includes(err.status))throw err;
    packet=await post('state',{token,raceId});
   }
   const {data,sent,received}=packet;
   if(change!==generation){if(action==='join'&&data.token)post('leave',{token:data.token,raceId:data.raceId}).catch(()=>{});return;}
   clock(data,sent,received);
   attempt=0;
   $('ice-rival-network').textContent='';
   apply(data);
  }catch{
   if(change!==generation)return;
   attempt=(attempt||0)+1;
   if(run&&!run.done){
    $('ice-rival-network').textContent='Reconnecting…';
   }else if(token&&attempt<4){
    tell('Lost connection. Retrying…');
   }else{
    unveil('Online unavailable','Could not reach matchmaking. Try again or race solo.');
    restart.hidden=false;
    stopTimer();
   }
  }finally{if(change===generation)busy=false;}
 }
 function open(){
  source=document.activeElement;
  active=true;generation++;$('intro').inert=true;
  token=raceId=startsAt=view=lastResult=run=baseEpoch=lastRtt=null;
  attempt=ack=previousCount=0;busy=false;controls=[];openBoard=false;
  rivalHud.hidden=true;
  leave.hidden=false;restart.hidden=true;publish.hidden=true;boardBtn.hidden=true;
  $('ice-public-note').hidden=true;
  $('ice-online-count').textContent='';
  $('ice-rival-network').textContent='';
  $('ice-board').hidden=true;
  unveil('Finding a racer','Connecting to online matchmaking…');
  $('ice-online-title').focus({preventScroll:true});
  $("ice-online-share").replaceChildren();
  stopTimer();timer=window.setInterval(update,520);void update();
 }
 function exit(restore=true){
  const args=token?{token,raceId}:null;
  if(args&&!['done','abandoned','expired'].includes(view?.status))post('leave',args).catch(()=>{});
  generation++;active=false;stopTimer();layer.hidden=true;rivalHud.hidden=true;
  openBoard=false;usingBoard=false;run=null;
  game.exit();$('intro').inert=false;
  if(restore&&source?.isConnected)source.focus({preventScroll:true});
 }
 function frame(){
  if(!active||!startsAt||!baseEpoch)return;
  const ms=epoch()-startsAt;
  if(!run&&['racing','countdown'].includes(view?.status)){
   const countdown=Math.max(0,Math.ceil(-ms/1000));
   $('ice-online-count').textContent=countdown?String(countdown):'';
   if(ms>=0){begin();void update();}
  }
  if(!run||run.done)return;
  const desired=Math.max(run.tick,Math.min(MAX_TICKS,Math.floor(ms*HZ/1000)));
  let mask;
  while(run.tick<desired&&!run.done){
   // A delayed frame receives neutral controls for missed ticks, not retroactive input.
   mask=desired-run.tick>3?0:game.mask();
   controls.push(mask);
   stepRace(run,mask);
  }
  if(previousCount!==run.taps){$('push').textContent=run.taps===7?'Full power!':'Push · '+run.taps+' / 7';previousCount=run.taps;}
  game.update(run,run.tick<PUSH_TICKS);
  if(run.done){
   unveil('Checking your finish','Verifying the run with the race server…');
   rivalHud.hidden=true;game.complete();
   void update();
  }else if(run.tick>=MAX_TICKS){
   unveil('Time limit reached','This race did not finish in time.');
   game.complete();restart.hidden=false;stopTimer();
  }
 }
 async function showBoard(fromMenu=false){
  source=fromMenu?document.activeElement:source;
  usingBoard=fromMenu;openBoard=true;
  if(fromMenu)$('intro').inert=true;
  layer.hidden=false;
  panel.hidden=true;
  const table=$('ice-board'), list=$('ice-board-list'), message=$('ice-board-message');
  table.hidden=false;list.replaceChildren();message.textContent='Loading the leaderboard…';
  $('ice-board-title').focus({preventScroll:true});
  const change=generation;
  try{
   const {data}=await post('board');
   if(!openBoard||change!==generation)return;
   for(const entry of (data.entries||[])){
    const li=document.createElement('li');
    li.textContent=entry.rank+'. '+entry.alias+' · '+elapsed(entry.timeMs);
    list.append(li);
   }
   message.textContent=list.children.length?'Verified times players chose to share.':'No shared times yet.';
  }catch{if(openBoard&&change===generation)message.textContent='The leaderboard is unavailable right now.';}
 }
 start.onclick=open;
 leave.onclick=$('ice-race-leave').onclick=()=>exit();
 close.onclick=()=>{
  openBoard=false;
  $('ice-board').hidden=true;
  if(usingBoard){layer.hidden=true;usingBoard=false;$('intro').inert=false;source?.focus({preventScroll:true});}
  else{panel.hidden=false;boardBtn.focus({preventScroll:true});}
 };
 $('ice-board-entry').onclick=()=>void showBoard(true);
 boardBtn.onclick=()=>void showBoard();
 restart.onclick=()=>{exit(false);open();};
 publish.onclick=async()=>{
  publish.disabled=true;
  const change=generation;
  const action=publish.dataset.posted==='1'?'remove':'publish';
  try{
   const {data}=await post(action,{token,raceId});
   if(change!==generation)return;
   lastResult={...lastResult,...data};
   showPublication(lastResult);
   tell(action==='publish'?'Your generated nickname and time are now on the leaderboard.':'Your time has been removed from the leaderboard.');
  }catch{if(change===generation)tell('Could not update the leaderboard. Please try again.');}
  finally{publish.disabled=false;}
 };
 window.addEventListener('pagehide',e=>{
  if(!e.persisted&&active&&token&&!['done','abandoned','expired'].includes(view?.status)){
   fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'leave',token,raceId}),keepalive:true}).catch(()=>{});
  }
 });
 return {frame,ready(){start.disabled=false;},get active(){return active;}};
}
