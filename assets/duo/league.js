import {$,write} from './game.js';
import {actions} from './match.js';
import {directMatch} from './direct.js';
import {roster} from './boxers.js';
import {meals} from './route.js';

function credentials(){
 const key='island.league.player.1';
 let value;
 try{value=localStorage.getItem(key)}catch{}
 if(!/^[a-f0-9]{48}$/.test(value)){
  value=Array.from(crypto.getRandomValues(new Uint8Array(24)),n=>n.toString(16).padStart(2,'0')).join('');
  try{localStorage.setItem(key,value)}catch{}
 }
 return value
}
const valid=code=>/^[A-Z2-9]{9}$/.test(code);
const dollars=v=>'J$'+v.toLocaleString('en-US');
const drops=n=>n+(n===1?' drop':' drops');
const desc={
 ring:'One bout, three 45-second rounds. Win by knockout or points. Watch your side of the ring.',
 ride:'Two minutes. Same pickups, same traffic. Most deliveries wins. Earnings break a tie.'
};
const rules={
 ring:'Start at 1,000. Win to gain rating, lose to drop. Beating a higher-rated rival earns more. Draws depend on the rating gap. Elo factor 32.',
 ride:'Your best two-minute shift counts. Most completed deliveries first, then earnings from that same shift. A tie shares the rank.'
};
const local=location.hostname==='127.0.0.1'||location.hostname==='localhost';
const portable=location.protocol==='file:';
const direct=portable||(location.hostname==='jamaicanpsychology.kylehector.com'&&!document.querySelector('meta[name="league"]'));
const fields=['choices','invite','pair','ready','standings','find'];
const status=text=>write('status',text);
const lerp=(a,b,k)=>a+(b-a)*k;
function blend(a,b,k){
 const copy={...b};
 if(!a||Math.abs(b.x-a.x)>4||Math.abs(b.z-a.z)>4)return copy;
 for(const name of ['x','z','a','lean','roll','lift','trick','guard','down','hurt']){
  if(typeof b[name]==='number')copy[name]=lerp(a[name],b[name],k)
 }
 if(b.attack&&a.attack?.kind===b.attack.kind)copy.attack={...b.attack,time:lerp(a.attack.time,b.attack.time,k)};
 return copy
}
export function league(ui,game,solo,drawMatch){
 const ride=game==='ride',win=$('lobby'),title=ride?'Yeng Yeng Express':'Kingston Fight Night';
 let token;
 const buttons=actions[game];
 let socket,side,paired,active=false,latest,previous,stamp,heartbeat,eventId,joinCode,invited=false,ranked,timeout,initiated=0,asked=false;
 const intro=desc[game];
 write('brand',title+'   /   '+(direct?'Direct play':local?'Local league':'Island league'));
 write('method',rules[game]+' Only completed ranked matches with a score count. Up to three per pair in 24 hours. Your alias stays with this browser. Clearing site data loses access.');
 write('info',ride?'Deliver three orders solo, or race a friend for the most drops in two minutes.':'Go three bouts for the belt solo, or take on a friend in the ring.');
 if(direct){$('rank').hidden=true;document.querySelector('.rankcheck').hidden=true}
 function panel(heading,message,items=[]){
  write('roomName',heading);write('description',message);status('');
  fields.forEach(id=>$(id).hidden=!items.includes(id));
  write('closeRoom','Back');win.scrollTop=0;
 }
 function disconnect(){
  clearInterval(heartbeat);clearTimeout(timeout);
  const s=socket;socket=null;s?.close();
 }
 function close(){disconnect();win.close()}
 function ended(){
  active=false;disconnect();
  document.body.classList.remove('inMatch');
  $('live').hidden=$('leave').hidden=true;$('help').hidden=false;
  write('go','');if($('tell'))write('tell','')
 }
 function finish(msg){window.LearnAnalytics?.finish();
  const {state,board,note}=msg;
  const p=state.players[side],q=state.players[1-side],win=state.result.winner;

  window.YardFinale?.("online",win<0?1:win===side?2:0);const headline=win<0?'Draw':win===side?'You win!':'Rival wins!';
  const result=v=>ride?drops(v.done)+' · '+dollars(v.total):v.points+' points';
  const mine=board.find(v=>v.mine);
  const info=note||(!mine?'Match finished':'Rank #'+mine.place+' · '+(ride?'Best '+drops(mine.drops):mine.rating+' rating'));
  const content='<p>'+state.result.reason+'</p><p><strong>You</strong> · '+result(p)+'<br><strong>Rival</strong> · '+result(q)+'</p><p>'+info+'</p>';
  ended();ui.tone(590,960,.4);ui.finish(headline,content,ranked?'See rankings':'Play again',()=>{$('again').click();$(ranked?'rank':'friends').click()})
 }
 function lost(reason){
  disconnect();
  if(active){ended();ui.finish('Match ended','<p>'+reason+'</p><p>Rankings unchanged.</p>','Back to play',()=>$('again').click())}
  else if(win.open){panel('Room closed',reason);write('closeRoom','Back to game')}
 }
 function send(msg){if(socket?.readyState===1)socket.send(JSON.stringify(msg))}
 function input(){
  if(active){
   let mask=0;buttons.forEach((name,i)=>{if(ui.held.has(name))mask|=1<<i});
   send({op:'input',mask})
  }
 }
 function showBoard(rows){
  panel('Rankings',ride?'Best two-minute shift · Deliveries, then earnings':'Boxing rating · Wins, losses and draws',['standings','find']);
  const root=$('leaders');root.replaceChildren();
  if(!rows.length){root.textContent='No ranked matches yet. Finish one to put your name here.';return}
  for(const r of rows){
   const div=document.createElement('div');div.className='place'+(r.mine?' mine':'');
   const label=ride?drops(r.drops):r.rating+'';
   for(const [tag,text] of [['b','#'+r.place],['span',r.name+(r.mine?' · You':'')],['strong',label],['small',ride?dollars(r.cash):[r.wins,r.played-r.wins-r.draws,r.draws].join(' – ')]]){
    const el=document.createElement(tag);el.textContent=text;div.append(el)
   }
   root.append(div)
  }
 }
 function pair(m){
  side=m.side;paired=m.players;ranked=m.ranked;
  const message=ride?'First stop · '+meals[paired[0].choice][0]+'. Follow the gold trail. Your rival is in blue.':side?'You’re on the right. Move left to close the gap.':'You’re on the left. Move right to close the gap.';
  panel(ranked?'Ranked match':'Friendly',message,['pair','ready']);
  for(const i of [0,1]){
   const el=$(i?'away':'home');el.classList.toggle('mine',i===side);
   el.textContent=paired[i].name;
   const line=document.createElement('strong');line.textContent=ride?(i===side?'You':'Rival'):(i===side?'You · ':'')+roster[paired[i].choice].tag;el.append(line)
  }
  write('ready',ranked?'Play ranked':'Ready to play');$('ready').disabled=false;
  status(ranked?'Your alias and match stats will appear on this league’s board.':'This match won’t change your ranking.');
  $('ready').focus({preventScroll:true})
 }
 function frame(s){
  previous=latest;latest=s;stamp=performance.now();
  const e=s.events[side];
  if(e&&e.id!==eventId){eventId=e.id;ui.say(e.text,.8);if(ride)ui.tone(520,850)}
  if(previous?.wait&&!s.wait){ui.say(ride?'Go!':'Box!',.65);ui.tone(850,815,.65)}
 }
 function receive(m,view){
  if(m.op==='error'){lost(m.message);return}
  if(m.op==='hello'){
   clearTimeout(timeout);write('player',m.name);
   if(view==='rank')showBoard(m.board);
   else{
    panel('Vs friend',intro,['choices']);
    if(joinCode){$('code').value=joinCode;joinCode='';$('join').focus();status(direct?'Only join a trusted friend. A direct match may reveal your network address.':'Invite loaded. Join when ready.')}
    else if(direct)status((portable?'You both need this file and an internet connection. ':'')+'PeerJS and Google STUN help connect you. Only share with a trusted friend. They may see your network address.')
    else status('Share a private invite. No account needed.')
   }
  }else if(m.op==='waiting'){
   if(m.code){
    panel('Room open',m.ranked?'Ranked · Send the invite privately.':'Friendly · Send the invite privately.',['invite']);
    write('pin',m.code);write('copy',portable||local?'Copy code':'Copy invite');$('copy').focus();
    status(local?'Use another browser profile on this preview. Room expires in five minutes.':'Keep this tab open. They have five minutes to join.')
   }else{
    panel('Finding a rival','Ranked · Waiting up to five minutes for another player.');status('Keep this tab open. You’ll see your opponent before you agree to play.')
   }
   write('closeRoom','Cancel')
  }else if(m.op==='pair')pair(m);
  else if(m.op==='start'){window.LearnAnalytics?.reset();window.LearnAnalytics?.start('duo');
   win.close();active=true;latest=previous=null;eventId=0;frame(m.state);ui.beginMatch();
   document.body.classList.add('inMatch');$('help').hidden=$('pause').hidden=true;
   $('live').hidden=$('leave').hidden=false;$('duelScore').hidden=!ride;
   heartbeat=setInterval(input,180)
  }else if(m.op==='frame'&&active)frame(m.state);
  else if(m.op==='end'&&active){frame(m.state);drawMatch(latest,side,true);finish(m)}
 }
 function open(view){
  disconnect();write('player','');panel(view==='rank'?'Rankings':'Vs friend','Connecting…');win.showModal();
  const endpoint=document.querySelector('meta[name="league"]')?.content||((location.protocol==='https:'?'wss://':'ws://')+location.host+'/league/v1');
  const s=socket=direct?directMatch(game):new WebSocket(endpoint);
  timeout=setTimeout(()=>lost('Can’t reach the league. You can still play solo.'),10000);
  s.onopen=()=>{if(socket===s){if(!direct)token??=credentials();send({op:'hello',game,token})}};
  s.onclose=()=>{if(socket===s)lost('Connection closed. Try again when online.')};
  s.onmessage=e=>{if(socket===s)receive(JSON.parse(e.data),view)}
 }
 function request(op){
  const code=$('code').value.trim().toUpperCase();
  if(op==='join'&&!valid(code)){status('Enter the nine characters from your invite.');$('code').focus();return}
  panel('Connecting',intro);
  send({op,choice:ui.choice,code,ranked:$('rated').checked})
 }
 $('friends').onclick=()=>open('friends');$('rank').onclick=()=>open('rank');
 for(const id of ['host','join','find'])$(id).onclick=()=>request(id);
 $('code').onkeydown=e=>{if(e.key==='Enter')request('join')};
 $('copy').onclick=async()=>{
  const code=$('pin').textContent,invite=portable||local?code:location.origin+location.pathname+'#'+code;
  try{await navigator.clipboard.writeText(invite);status(portable||local?'Code copied.':'Invite copied. Send it privately.')}
  catch{status('Share the code shown above.')}
 };
 $('ready').onclick=()=>{$('ready').disabled=true;status('Waiting for your rival…');send({op:'ready'})};
 $('closeRoom').onclick=close;win.oncancel=close;
 $('leave').onclick=()=>{
  if(!asked){asked=true;write('leave','Leave now?');clearTimeout(initiated);initiated=setTimeout(()=>{asked=false;write('leave','Leave')},2800);return}
  asked=false;write('leave','Leave');lost('You left the match.')
 };
 addEventListener('pagehide',disconnect);
 return {
  invitation(){
   if(invited)return;invited=true;
   const hash=location.hash.slice(1).toUpperCase();
   if(valid(hash)){joinCode=hash;$('code').value=hash;open('friends')}
   else if(hash==='RANKINGS'&&!portable)open('rank')
  },
  preview:solo.preview,
  start(){if(!active)solo.start();else drawMatch(latest,side,true)},
  input,networked:()=>active,
  step(dt){if(!active)solo.step(dt)},
  render(t,dt){
   if(active&&latest){
    const s=latest,k=Math.min(1,(performance.now()-stamp)/33);
    const players=previous?s.players.map((p,i)=>blend(previous.players[i],p,k)):s.players;
    drawMatch({...s,players},side,false);
    write('go',s.wait>0?Math.ceil(s.wait):'');
    if(ride){
     const n=Math.ceil(s.remaining);
     write('timer',Math.floor(n/60)+':'+String(n%60).padStart(2,'0'));
     write('deliveries','You · '+s.players[side].done);
     write('opposing','Rival · '+s.players[1-side].done)
    }
   }
   solo.render(t,dt)
  }
 }
}
