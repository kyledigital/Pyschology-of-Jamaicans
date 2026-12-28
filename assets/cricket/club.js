import {yardLink} from '../shandy/yard-link.js';
import {Friendly,roomCode} from './friendly.mjs';

const $=id=>document.getElementById(id);
const rules='One bowls, one bats. Swap after six balls. A wicket scores zero. Friendlies stay off the leaderboard.';
const protocol={namespace:'cricket',label:'salt-lane-1',guestID:/^cricket-guest-[A-HJ-NP-Z2-9]{18}$/};

export function club(ui){
 const dialog=$('club'),status=$('club-status'),go=$('continue'),input=$('code');
 let link,game,code='',page='';
 function panel(name,title,note,action=''){
  const entering=page!==name;page=name;
  $('club-title').textContent=title;$('club-info').textContent=note;
  $('pair').hidden=name!=='entry';$('invite').hidden=name!=='invite';
  $('versus').hidden=!['lobby','swap','final','hold'].includes(name);
  $('back').textContent=link?'Leave room':'Back to solo';
  $('invite-url').hidden=true;status.textContent='';
  go.hidden=!action;go.textContent=action;go.disabled=false;
  if(!dialog.open)dialog.showModal();
  if(entering){dialog.scrollTop=0;$('club-title').focus({preventScroll:true})}
 }
 function leave(){
  const old=link;link=game=null;
  old?.send({op:'leave'});old?.close();code='';page='';
  dialog.close();delete document.body.dataset.friendly;
  if(/^#(friend=|friends$)/.test(location.hash))history.replaceState(history.state,'',location.pathname+location.search);
  ui.exit();$('friends').focus({preventScroll:true});
 }
 function entry(raw=''){
  document.body.dataset.friendly='true';window.YardLegends?.clear();
  const joined=roomCode(raw);
  input.value=joined;input.removeAttribute('aria-invalid');
  $('create').hidden=!!joined;$('join').querySelector('label').textContent=joined?'Your invitation':'Have a room code?';
  panel('entry',joined?'You’re invited!':'Play a friend',rules);
  if(raw&&!joined)status.textContent='That code looks incomplete. Ask for a new invite.';
 }
 async function invite(share){
  if(page!=='invite')return;
  const url=location.origin+location.pathname+'#friend='+code,original=link;
  window.LearnAnalytics?.share(share?'native':'copy');
  try{
   if(share)await navigator.share({title:'Bowl Fi Bat',text:'Six balls each on Salt Lane. Think you can beat me?',url});
   else await navigator.clipboard.writeText(url);
   if(link===original&&page==='invite')status.textContent=share?'Invite shared.':'Link copied. Send it to your friend.';
  }catch(e){
   if(link!==original||page!=='invite'||e.name==='AbortError')return;
   const field=$('invite-url');field.hidden=false;field.value=url;field.focus();field.select();
   status.textContent='Copy this link or send the room code.';
  }
 }
 function connect(id){
  if(link||page!=='entry')return;
  ui.unlock();
  const channel=yardLink(id,{
   waiting(value){
    if(link!==channel)return;
    code=value;$('ticket').textContent=value.slice(0,5)+' '+value.slice(5);
    $('share').hidden=!navigator.share;
    panel('invite','Invite a friend','Send the link or code. Keep this tab open. The invite lasts five minutes.');
   },
   pairing(){if(link===channel)panel('pairing','Joining up','Connecting your two screens…')},
   open(seat){
    if(link!==channel)return;
    game=new Friendly(seat??1,data=>channel.send(data),change);
    scorecard();
   },
   receive(p){if(link===channel)game?.packet(p)},
   error(message){
    if(link!==channel)return;
    link=game=null;ui.stop();
    panel('error','Room closed',message,'Try again');
   }
  },2,protocol);
  link=channel;panel('pairing',id?'Joining room':'Opening room','Connecting to the room service…');
 }
 function scorecard(){
  const {phase,batting,totals,outs,seat,turn}=game;
  const end=phase==='final',mine=totals[seat],theirs=totals[1-seat];
  const title=end?(game.winner===null?'Match tied':game.winner===seat?'You won!':'Your friend won'):turn?'Swap ends':batting?'You bat first':'You bowl first';
  const how=batting?'Swipe when the marker hits green.':'Pick a style and swipe up to bowl. With a keyboard, use 1–3, arrows and Space.';
  const note=end?(theirs===mine&&game.winner!==null?'Fewer wickets lost decided it. ':'')+'Play again to reverse the opening roles.':
    (turn?(batting?'Chase '+(theirs+1)+' runs. ':'Defend '+mine+' runs. '):'Six balls each. ')+how;
  panel(phase,title,note,end?'Rematch':batting?'Ready to bat':'Ready to bowl');
  $('mine').textContent=mine;$('theirs').textContent=theirs;
  const detail=i=>outs[i]+' out';
  $('my-role').textContent=end?detail(seat):batting?'Batting':'Bowling';
  $('their-role').textContent=end?detail(1-seat):batting?'Bowling':'Batting';
  status.textContent=end?'': 'Score more runs to win. If level, fewer wickets lost wins.';
 }
 function change(event){
  if(event==='ready'){
   go.disabled=game.localReady;
   status.textContent=game.localReady?'Waiting for your friend…':game.phase==='final'?'Your friend wants a rematch.':'Your friend is ready.';
  }else if(event==='aim'){
   if(!game.turn){window.LearnAnalytics?.reset();window.LearnAnalytics?.start('duo')}
   dialog.close();page='play';ui.aim(game);
   if(document.hidden)game.hold(true);
  }else if(event==='swap'||event==='final'){
   if(event==='final')window.LearnAnalytics?.finish();
   ui.stop();scorecard();
  }else if(event==='hold'){
   ui.pause(game.paused);
   if(!game.paused){dialog.close();page='play';ui.focus();return}
   panel('hold','Drinks break',game.localHold?'Resume when you’re ready.':'Your friend paused the match.',game.localHold?'Resume':'');
   for(const [id,i] of [['mine',game.seat],['theirs',1-game.seat]])$(id).textContent=game.totals[i];
   $('my-role').textContent=game.batting?'Batting':'Bowling';$('their-role').textContent=game.batting?'Bowling':'Batting';
  }else ui[event](game);
 }
 $('friends').onclick=()=>entry();
 $('join').onsubmit=e=>{
  e.preventDefault();
  const id=roomCode(input.value);
  if(id)connect(id);
  else {input.setAttribute('aria-invalid','true');status.textContent='Use all 10 characters from the invite.';input.focus()}
 };
 input.oninput=()=>{input.removeAttribute('aria-invalid');status.textContent=''};
 $('create').onclick=()=>connect('');
 $('back').onclick=leave;
 $('copy').onclick=()=>invite(false);$('share').onclick=()=>invite(true);
 go.onclick=()=>{
  if(page==='error')return entry();
  if(!game)return;
  ui.unlock();
  if(page==='hold'){game.hold(false);game.proceed()}
  else game.ready();
 };
 dialog.oncancel=e=>{
  e.preventDefault();
  if(page==='hold'){if(game?.localHold)go.click();return}
  leave();
 };
 window.addEventListener('pagehide',()=>{if(link)leave()});
 const fromLink=()=>{
  if(link||$('menu').hidden||$('card').open||$('friends').disabled)return;
  if(location.hash==='#friends')entry();
  else if(location.hash.startsWith('#friend='))entry(location.hash.slice(8));
 };
 window.addEventListener('hashchange',()=>{if(!$('menu').hidden)fromLink()});
 return {fromLink};
}
