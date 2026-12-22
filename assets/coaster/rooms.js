import {drivers,decodeLook} from './styles.mjs';
import {cartLink,roomInfo,roomCode} from './link.js';
import {session} from './link-race.mjs';
import {colours} from './heat.mjs';
export const paints=['#ffcd43','#479cfe','#ff6344'];
const $=id=>document.getElementById(id);
const show=(id,visible)=>$(id).hidden=!visible;
const text=(id,t)=>{if($(id).textContent!==t)$(id).textContent=t};
const trackName=id=>id==='coast'?'Beach Dash':'Country Dash';
const loopback=['127.0.0.1','localhost','[::1]'].includes(location.hostname);
const invite=code=>location.origin+location.pathname+'?race='+roomInfo(code).course+'#room='+code;
const readable=code=>code.match(/.{4}/g).join(' ');
export function rooms({route,road,beep,kit,screen}){
 let link,match,race,size=2,seat,code='',round=0,phase='',timer,leaving=0;
 const seats=[...document.querySelectorAll('[data-seats]')];
 function choose(n){
  size=n;seats.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.seats===n)))
 }
 seats.forEach(b=>b.onclick=()=>choose(+b.dataset.seats));
 function stop(){
  clearInterval(timer);match?.stop();match=null;
  const old=link;link=null;old?.send({op:'leave'});old?.close();
  text('pause','Pause');leaving=0;show('countdown',false)
 }
 function pit(name,title,note){
  const focus=name!==phase;phase=name;
  if(document.body.dataset.state!=='room')screen('room');
  text('pit-track',trackName(route.id)+'  /  '+(round?'Race '+round:'Handcart Derby'));
  text('pit-title',title);text('status',note);
  show('room-entry',name==='entry');show('invite',name==='invite');
  show('racers',['lobby','results','waiting'].includes(name));
  show('ready',['lobby','results','error'].includes(name));
  show('privacy',name==='entry');
  text('back',link?'Leave room':'Back to solo');
  if(focus){$('pit').scrollTop=0;$('pit-title').focus({preventScroll:true})}
 }
 function leave(){
  stop();race=null;code='';round=0;phase='';
  delete document.body.dataset.online;
  if(location.hash)history.replaceState(null,'',location.pathname+location.search);
  screen('start');$('friends').focus()
 }
 function enter(id=''){
  stop();race=null;round=0;
  document.body.dataset.online='lobby';
  window.YardLegends?.clear();
  code=roomCode(id);const info=roomInfo(code);
  if(info)choose(info.size);
  $('code').value=info?readable(code):'';
  show('host-tools',!info);
  pit('entry',info?'Join the race':'Race friends',info?'You’re invited to a '+size+'-cart race.':id?'Check the room code.':'Create a room, then share the invite with your crew.')
 }
 function fail(message){
  const wasDone=phase==='results';
  stop();
  if(wasDone){
   text('status','Room closed. '+message);show('ready',false);text('back','Back to solo');return
  }
  pit('error','Room closed',message);
  $('ready').disabled=false;text('ready','New room or code')
 }
 function list(rows){
  const container=$('racers');
  if(!rows.every((row,i)=>container.children[i]?.dataset.seat===String(row.seat))||container.childElementCount!==rows.length){
   container.replaceChildren();
   for(const row of rows){
    const bar=document.createElement('div');bar.dataset.seat=row.seat;
    const dot=document.createElement('i');dot.style.background=paints[row.seat];
    bar.append(dot,document.createElement('b'),document.createElement('small'),document.createElement('span'));
    container.append(bar)
   }
  }
  rows.forEach((row,i)=>{
   const cells=container.children[i].children;
   const parts=[(row.rank?'#'+row.rank+'  ':'')+(race?.drivers[row.seat].tag||colours[row.seat])+(seat===row.seat?' · You':''),row.note||'',row.state];
   parts.forEach((s,j)=>{if(cells[j+1].textContent!==s)cells[j+1].textContent=s})
  })
 }
 function scores(ready=[]){
  const complete=phase==='results';
  list(race.standings().map(s=>({...s,rank:s.time?s.rank:null,
   note:ready.includes(s.seat)?'Ready':s.shots+' hit'+(s.shots===1?'':'s'),
   state:s.time?s.time+' s':complete?'DNF':s.left+' m'})))
 }
 function stage(name,current,ready,n,looks){
  race=current;round=n;
  if(name==='active'){window.LearnAnalytics?.start(size===2?'duo':size===3?'trio':'four');
   phase='active';leaving=0;text('pause','Leave');
   screen('drive',race);text('countdown','3');show('countdown',true);return
  }
  const voted=ready.includes(seat);
  if(name==='results'){window.LearnAnalytics?.finish();
   const top=race.standings()[0],tie=top.time&&race.standings()[1].rank===1;
   pit(name,!top.time?'Time’s up':tie?'Photo tie!':top.seat===seat?'You win!':race.drivers[top.seat].tag+' wins!',
    ready.length?ready.length+' of '+size+' ready to race again':'Race again? Same colours, new starting lanes.');
   scores(ready)
  }else{
   pit(name,'On the grid','Fling targets the next cart. Dodge by changing lanes. Hold Gas during the countdown.');
   list(Array.from({length:size},(_,i)=>({seat:i,note:ready.includes(i)?drivers[decodeLook(looks[i]).driver][0]:'',state:ready.includes(i)?'Ready':'Waiting'})))
  }
  text('ready',voted?'Waiting for friends…':n?'Rematch':'Ready');
  $('ready').disabled=voted
 }
 function update(current,t,waiting){
  if(current.me.done){
   if(phase!=='waiting'){pit('waiting','You finished','Waiting for the other carts…');show('countdown',false)}
   scores();return
  }
  const leavePrompt=performance.now()<leaving;
  text('pause',leavePrompt?'Exit?':'Leave');
  const label=waiting?'Syncing…':t<0?String(Math.ceil(-t/90)):t<52?'Go!':'';
  text('countdown',label);show('countdown',!!label)
 }
 function connect(id){window.LearnAnalytics?.reset();
  const info=roomInfo(id);
  if(info&&info.course!==route.id){location.assign(invite(id));return}
  if(info)choose(info.size);
  code=id;seat=0;
  pit('connecting',id?'Joining…':'Opening…','Keep this tab open.');
  const callbacks={
   error:fail,
   pairing(){pit('connecting','Connecting…','Linking the carts.')},
   waiting(given,count,mySeat){
    code=given;seat=mySeat;
    pit('invite','Invite your crew',count+' of '+size+' connected · Room open for 5 min');
    text('room-code',readable(code));text('copy','Copy invite link');
    show('local',loopback);show('share',!!navigator.share&&!loopback)
   },
   open(mySeat){
    seat=mySeat;
    match=session({route,road,seat,size,beep,look:kit.look,stage,update,send:m=>link?.send(m),error:fail});
    stage('lobby',null,[],0);
    timer=setInterval(()=>match?.pump(),32)
   },
   receive(m,i){match?.receive(m,i)}
  };
  link=cartLink(code,callbacks,size,route.id)
 }
 $('create').onclick=()=>connect('');
 $('join').onsubmit=e=>{
  e.preventDefault();
  const id=roomCode($('code').value);
  if(!id){text('status','Enter the full 12-character handcart code.');$('code').focus();return}
  connect(id)
 };
 $('copy').onclick=async()=>{window.LearnAnalytics?.share('copy');
  try{await navigator.clipboard.writeText(invite(code));text('copy','Link copied')}
  catch{text('status','Copy the room code above and send it to your friends.')}
 };
 $('share').onclick=()=>{window.LearnAnalytics?.share('native');return navigator.share({title:'Handcart Derby',url:invite(code)}).catch(()=>{});};
 $('ready').onclick=()=>phase==='error'?enter():match?.ready();
 $('back').onclick=leave;
 $('friends').onclick=()=>enter();
 addEventListener('pagehide',stop);
 addEventListener('pageshow',e=>{if(e.persisted&&phase)leave()});
 const requestLeave=()=>{
  if(performance.now()<leaving)return leave();
  leaving=performance.now()+2500;text('pause','Exit?')
 };
 addEventListener('keydown',e=>{if(e.code==='Escape'&&!e.defaultPrevented&&phase&&phase!=='active')leave()});
 const hash=new URLSearchParams(location.hash.slice(1));
 if(hash.has('room'))enter(hash.get('room'));
 return {key:(k,on)=>match?.key(k,on),requestLeave}
}
