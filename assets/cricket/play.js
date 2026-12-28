import {verandah,callout,silence} from './verandah.js';
import {plan,hz,clamp,pitch} from './innings.mjs';
import {club} from './club.js';
import {styles} from './friendly.mjs';
import {gameView} from './lane.js';
import {soundscape} from '../shandy/sound.js';
const $=s=>document.querySelector(s),canvas=$('#lane'),card=$('#card'),main=$('main');
let state='menu',mode='match',view='bat',t=-.7,world,paused=false,last=0,aim=0,drag,ball=0,runs=0,lost=0,batting=true;
let run=plan(0),plays=[],result=false,gap=0,nextSound=0,context,sfx,muted=false,ambient=0,foot=0,ready=false;
const quiet=()=>document.documentElement.classList.contains('quiet')||matchMedia('(prefers-reduced-motion:reduce)').matches;
const read=k=>{try{return localStorage.getItem('lj-cricket-'+k)}catch{}};
function write(k,v){try{localStorage.setItem('lj-cricket-'+k,v)}catch{}}
const rules={
 match:'12 balls. Three wickets. Swipe on green. Reach the yellow line for four or clear it on the full for six.',
 practice:'Unlimited balls. Try short blocks, firm drives and long swipes for six. No rankings.',
 yard:'12 turns. Bowl at the sticks to earn the bat. If you get out, bowl again. Only batting scores runs.'
};
const best=()=>Number(read(mode))||0;
function choose(m){
 mode=m;$('#rule').textContent=rules[m];
 for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===m));
 $('#best').textContent=m==='practice'?'Pause to leave practice':(best()?'Your best · '+best()+' runs':'New innings · Salt Lane');
 if(ready)$('#start').textContent=m==='practice'?'Practise':m==='yard'?'Bowl first':'Play innings';
}
for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>choose(b.dataset.mode);
choose('match');
function audio(){
 if(muted)return;
 try{
  if(!context){context=new AudioContext();sfx=soundscape(context)}
  context.resume().catch(()=>{});
 }catch{muted=true;icon()}
}
function icon(){
 $('#sound').setAttribute('aria-pressed',String(!muted));
 $('#sound').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9h4l6-5v16l-6-5H3z"/><path d="'+(muted?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8m3-11q7 7 0 14')+'"/></svg>';
}
muted=read('mute')==='1';icon();
function fx(k){
 if(!sfx||muted||paused)return;
 const cues={wicket:'hit',rope:'close',catch:'catch',edge:'catch',bat:'clear',pitch:'step',bounce:'land'};
 if(cues[k])sfx.cue(cues[k]);else sfx.cue(k);
 if(['pitch','bat','bounce','edge','wicket'].includes(k)){
  const at=context.currentTime;
  for(const f of k==='bat'?[215,743,1460]:k==='wicket'?[620,860,1450]:[175,310]){
   const o=context.createOscillator(),g=context.createGain();
   o.type='triangle';o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(f*.58,at+.093);
   g.gain.setValueAtTime(k==='bounce'?.036:.094,at);g.gain.exponentialRampToValueAtTime(.0001,at+.13);
   o.connect(g);g.connect(context.destination);o.start(at);o.stop(at+.15);
  }
 }
}
$('#sound').onclick=()=>{muted=!muted;icon();write('mute',muted?'1':'0');if(muted){silence();context?.suspend()}else{audio();fx('resume')}};
function show(s){
 state=main.dataset.state=s;drag=null;$('#stroke').hidden=true;
 $('#menu').hidden=s!=='menu';$('#hud').hidden=s==='menu'||s==='end';
 $('#pause').hidden=s!=='play';$('#view').hidden=s!=='play'||!batting;
 $('#skip').hidden=s!=='replay';$('#guide').hidden=s!=='play'||result;
}
function toast(a,b,tone=''){
 $('#comment').textContent=a;$('#shout').textContent=b;$('#toast').dataset.tone=tone;
}
function score(){
 $('#runs').textContent=runs;
 $('#outs').textContent=mode==='match'?(3-lost)+(lost===2?' wkt':' wkts'):lost+' out';
 $('#balls').textContent=mode==='practice'?'Practice · '+(ball+(result?0:1)):(12-ball)+(ball===11?' ball left':' balls left');
}
// Online overs use the same 3D lane, input sampling and ball solver as solo.
// The receiving batter owns the timing window. On the bowler's screen leave
// a little space for the return packet before showing the bat cross the ball.
let duel=null,kind=0;
const styleButtons=[...document.querySelectorAll('#delivery button')];
function selectStyle(n){
 if(!duel||!duel.stock[n])return;
 kind=n;
 for(const [i,button] of styleButtons.entries()){
  button.disabled=!duel.stock[i];
  button.setAttribute('aria-pressed',String(i===n));
  button.textContent=styles[i]+' · '+duel.stock[i];
 }
 $('#advice').textContent='Angle your swipe to aim · Two of each style';
}
for(const [i,button] of styleButtons.entries())button.onclick=()=>{selectStyle(i);canvas.focus({preventScroll:true})};
function friendlyScore(){
 const {turn,totals,seat,outs}=duel;
 const current=i=>totals[i]+(result&&i===duel.batter?run.runs:0);
 $('#runs').textContent=current(seat);
 $('#outs').textContent='vs '+current(1-seat);
 const wickets=outs[duel.batter]+Number(result&&run.out);
 $('#balls').textContent=(batting?'Bat':'Bowl')+' · '+(turn%6+1)+'/6 · '+wickets+' out';
}
function stopFriendly(){
 paused=true;duel=null;drag=null;$('#delivery').hidden=true;show('end');silence();context?.suspend();
}
function focusLane(){canvas.focus({preventScroll:true});last=performance.now()/1000}
const room=club({
 unlock:audio,focus:focusLane,stop:stopFriendly,
 exit(){
  stopFriendly();window.LearnAnalytics?.reset();home();
 },
 pause(hold){
  paused=hold;drag=null;$('#stroke').hidden=true;
  if(hold){silence();context?.suspend()}else audio();
 },
 aim(game){
  duel=game;batting=game.batting;paused=false;
  t=batting?-1.38:-1.74;result=false;gap=nextSound=aim=0;foot=-2;
  if(game.turn%6===0){kind=0;view=batting?'bat':'end';fx('start')}
  run=plan(0);show('play');friendlyScore();focusLane();
  $('#timing').hidden=true;$('#delivery').hidden=batting;
  const target=game.turn>=6?(batting?'Target '+(game.totals[1-game.seat]+1):'Defend '+game.totals[game.seat]):'Over one';
  toast(target,batting?'You bat':'You bowl');
  $('#cue').textContent=batting?'Waiting for delivery':'Swipe up to bowl';
  if(batting)$('#advice').textContent='Watch the bounce. Swipe on green.';
  else selectStyle(game.stock[kind]?kind:game.stock.findIndex(n=>n>0));
 },
 pending(){
  $('#delivery').hidden=true;$('#cue').textContent='Sending delivery…';$('#advice').textContent='';
 },
 flight(game){
  run=game.run;t=batting?-1.38:-1.74;
  $('#delivery').hidden=true;$('#timing').hidden=!batting;
  $('#guide').hidden=!batting;
  $('#advice').textContent='Short to block · Long and fast to loft';
  $('#cue').textContent='Get ready';previous='';
  toast('Ball '+(game.turn%6+1)+' / 6',run.d.name);
 },
 shot(game){run=game.run}
});
function friendlyResult(){
 result=true;gap=0;$('#guide').hidden=true;
 const mine=batting?run.runs>0:!run.runs;
 toast(run.feedback,run.out?(batting?'Yuh out!':'Wicket!'):run.why,mine?'good':'out');
 if(!muted&&(run.out||run.runs>=4))callout(run.out?'Out!':run.why);
 friendlyScore();
}


function next(){
 t=-1.38;result=false;gap=nextSound=0;aim=0;foot=-2;
 run=plan(ball,null,batting?null:.52);
 show('play');score();
 toast('Ball '+(ball+1),batting?run.d.name:'Win the bat');
 $('#timing').hidden=!batting;
 $('#advice').textContent=batting?'Short to block · Long and fast to loft':'Swipe up the lane or use arrows and Space';
 $('#cue').textContent=batting?'Watch the bounce':'Aim for the sticks';
}
function start(){
 if(!world)return;
 card.close();audio();fx('start');paused=false;plays=[];ball=runs=lost=0;batting=mode!=='yard';view='bat';
 if(mode==='match')window.YardLegends?.begin();else{window.YardLegends?.clear();window.LearnAnalytics?.reset()}
 window.LearnAnalytics?.start(mode==='practice'?'practice':'solo');
 next();canvas.focus({preventScroll:true});last=performance.now()/1000;
}
function dialog(kind){
 paused=true;silence();context?.suspend();drag=null;$('#stroke').hidden=true;
 $('#heading').textContent=kind==='help'?'House rules':kind==='pause'?'Drinks break':lost===3&&mode==='match'?'All out':'Innings over';
 $('#help').hidden=kind!=='help';$('#summary').hidden=kind!=='end';
 $('#resume').textContent=kind==='help'?'Got it':kind==='pause'?'Resume':'Play again';
 $('#leave').hidden=kind==='help';
 if(!card.open)card.showModal();card.scrollTop=0;
}
function home(){
 card.close();paused=false;frameAt=-Infinity;show('menu');context?.suspend();window.YardLegends?.clear();
 t=-.7;run=plan(0);batting=true;view='bat';choose(mode);$('#start').focus();
}
function pause(){
 if(duel){if(!duel.localDone)duel.hold(true);return}
 if(state==='play'&&!paused)dialog('pause');
}
function resume(){
 if(state==='end')return start();
 card.close();paused=false;last=performance.now()/1000;
 if(state==='play'){audio();canvas.focus({preventScroll:true})}
}
card.oncancel=e=>{e.preventDefault();if(state==='end')home();else resume()};
$('#pause').onclick=pause;$('#resume').onclick=resume;$('#how').onclick=()=>dialog('help');$('#leave').onclick=home;
$('#start').onclick=start;$('#view').onclick=()=>{view=view==='bat'?'end':'bat';canvas.focus({preventScroll:true})};
function record(){
 result=true;ball++;gap=0;$('#guide').hidden=true;
 if(batting){
  if(!muted&&(run.runs>=4||run.out))callout(run.out?'Out!':run.runs===6?'Six!':'Good shot!');
  plays.push(run.shot);runs+=run.runs;if(run.out)lost++;
  toast(run.feedback,run.out?'Yuh out! '+run.why:run.why,run.out?'out':run.runs?'good':'');
 }else toast(run.why,run.feedback,run.out?'good':'');
 score();
}
function advance(){
 if(mode==='yard'&&run.out)batting=!batting;
 if(mode==='practice'||ball<12&&(mode==='yard'||lost<3))return next();
 show('end');
 const record=runs>best();if(record)write(mode,runs);
 $('#total').textContent=runs+(runs===1?' run':' runs');
 const count=(n,word)=>n+' '+word+(n===1?'':'s');
 const boundaries=plays.filter((shot,n)=>mode==='match'&&plan(n,shot).runs>=4).length;
 $('#recap').textContent=mode==='yard'?count(plays.length,'batting turn')+' · '+count(lost,'wicket'):count(ball,'ball')+' · '+count(lost,'wicket')+' · '+boundaries+(boundaries===1?' boundary':' boundaries');
 $('#record').textContent=record?'New best on this device!':'Best on this device · '+best();
 if(mode==='match')window.YardLegends?.finish('',runs,plays,'summary',true);
 else window.LearnAnalytics?.finish();
 dialog('end');
}
$('#skip').onclick=()=>advance();
function stroke(dir,power,stamp=t){
 if(state!=='play'||paused||result||run.shot)return;
 if(duel){
  if(!batting){duel.bowl(kind,Math.round(clamp(dir,-1,1)*100));return}
  if(duel.phase!=='flight')return;
 }
 if(!batting){
  if(t>=-1.37)return;
  run=plan(ball,null,-dir);t=-1.36;$('#guide').hidden=true;toast('Your delivery','Bowl!');return;
 }
 if(t<-.12){toast('Wait for release','Get set');return}
 const tick=Math.round(Math.max(0,stamp)*hz);
 const shot=[tick,Math.round(clamp(dir,-1,1)*100),Math.round(clamp(power)*100)];
 if(duel)duel.shot(shot);else run=plan(ball,shot);
 $('#cue').textContent=power<.34?'Block':power<.63?'Drive':'Loft';
}
function down(e){
 if(state!=='play'||paused||result||drag||e.button!==0||run.shot)return;
 if(duel&&duel.phase!==(batting?'flight':'aim'))return;
 canvas.setPointerCapture(e.pointerId);
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,time:performance.now(),stamp:t};
}
canvas.onpointerdown=down;
canvas.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 const line=$('#stroke');line.hidden=false;
 Object.assign(line.style,{left:drag.x+'px',top:(drag.y-canvas.getBoundingClientRect().top)+'px',width:Math.hypot(dx,dy)+'px',transform:'rotate('+Math.atan2(dy,dx)+'rad)'});
};
canvas.onpointerup=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y,len=Math.hypot(dx,dy),elapsed=performance.now()-drag.time;
 const stamp=Math.max(t-.045,drag.stamp);drag=null;$('#stroke').hidden=true;
 if(len<9||duel&&!batting&&dy>=0)return;
 const dir=(!batting&&dy>=0?1:dx/len)*(view==='end'&&batting?-1:1);
 const power=len/Math.min(230,innerWidth*.43,innerHeight*.31)*.73+Math.min(.34,len/Math.max(50,elapsed)*.27);
 stroke(dir,power,stamp);
};
canvas.onlostpointercapture=canvas.onpointercancel=()=>{drag=null;$('#stroke').hidden=true};
window.addEventListener('keydown',e=>{
 if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('button,a,summary')&&e.code==='Space')return;
 if($('#club').open)return;
 if(e.code==='KeyP'){if(paused&&state==='play')resume();else pause();return}
 if(paused)return;
 if(state==='replay'&&['Escape','Space'].includes(e.code)){e.preventDefault();advance();return}
 if(state!=='play')return;
 if(e.code==='Escape')return pause();
 if(e.code==='KeyC'&&batting)return $('#view').click();
 if(duel&&!batting&&duel.phase==='aim'&&/^Digit[123]$/.test(e.code)){selectStyle(+e.code.at(-1)-1);return}
 if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
  aim=clamp(aim+(e.code==='ArrowLeft'?-.28:.28),-1,1);$('#advice').textContent=aim===0?'Straight':(aim<0?'Left ':'Right ')+Math.round(Math.abs(aim)*100)+'%';e.preventDefault();
 }
 if(['ArrowDown','ArrowUp','Space'].includes(e.code)){
  e.preventDefault();stroke(aim*(view==='end'&&batting?-1:1),e.code==='Space'?.56:e.code==='ArrowUp'?.98:.19);
 }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
let previous='',frameAt=-Infinity,frameAtLast=-Infinity;
function frame(ms){
 requestAnimationFrame(frame);
 const now=ms*.001,dt=clamp(now-last,0,.084);last=now;
 if(paused||document.hidden||state==='end')return;
 if(state==='menu'&&now-frameAt<(quiet()?2:.045))return;
 frameAt=now;
 if(state==='play'){
  if(!muted&&context&&context.currentTime>ambient){sfx.ambience(context.currentTime);verandah(context,context.currentTime);ambient=context.currentTime+5}
  if(duel&&(duel.phase!=='flight'||duel.localDone)){
   if(duel.localDone)return;
   if(now-frameAtLast<.045)return;
   frameAtLast=now;world.render(run,t,'play',view,quiet(),now);return;
  }
  const left=run.d.arrive-.145-t;
  if(duel||batting||t> -1.37)t+=dt*(left<.41&&left>-.23?(!duel&&mode==='practice'?.42:.62):1);
  if(duel&&!batting&&!duel.resolved)t=Math.min(t,run.d.arrive-.24);
  if(t<0&&t> -1.37&&t-foot>.23){fx('step');foot=t}
  if(batting&&!run.shot&&!result){
   const text=left>.083?'Get ready':left>-.085?'Swipe now!':'Late';
   if(text!==previous){$('#cue').textContent=text;previous=text}
   $('#timing span').style.left=clamp(.73-left*1.33,0,.99)*100+'%';
  }else previous='';
  while(run.events[nextSound]?.[1]<=t)fx(run.events[nextSound++][0]);
  if(!result&&run.hit!==null&&t>=run.hit&&$('#comment').textContent!==run.feedback)toast(run.feedback,run.edge?'Edge!':'Good shot!','good');
  if(!result&&t>=run.finish){
   if(duel){
    if(batting&&!duel.resolved)duel.shot(null);
    friendlyResult();
   }else record();
  }
  if(result){
   gap+=dt;
   if(duel&&gap>1.28){
    duel.done();
    if(duel?.localDone)$('#comment').textContent='Waiting for friend';
    return;
   }
   if(!duel&&gap>1.5){
    if(run.runs>=4&&!quiet()){show('replay');t=run.hit-.22;toast('Side view','Replay')}
    else advance();
   }
  }
 }else if(state==='replay'){
  t+=dt*(t-run.hit<.25?.43:1.24);if(t>=run.finish+.32)advance();
 }
 world.render(run,t,state,view,quiet(),now);
}
try{
 await document.fonts.load('900 40px ANHead');world=await gameView(canvas);
 world.render(run,t,state,view,quiet(),0);ready=true;choose(mode);$('#start').disabled=false;
 $('#friends').disabled=false;room.fromLink();
 $('#arcade-nav .an-home').href='/alive/arcade.html#bowl-fi-bat';
 new ResizeObserver(()=>{
  frameAt=-Infinity;
  if(paused||state==='end'||duel?.localDone)world.render(run,t,state,view,quiet(),performance.now()/1000);
 }).observe(canvas);
 requestAnimationFrame(frame);
}catch(e){
 console.error(e);
 const noGL=/creating WebGL context|WebGL 2 is not supported/i.test(e.message);
 const action=$('#start'),status=$('#best');
 main.classList.add('lane-unavailable');
 canvas.hidden=$('#choices').hidden=$('#options').hidden=true;
 ready=false;action.disabled=false;
 status.setAttribute('role','status');
 status.textContent='';
 if(noGL){
  const local=location.hostname==='127.0.0.1'||location.hostname==='localhost';
  $('#rule').textContent='This browser can’t run the 3D lane. Copy the link and open it in Chrome or Edge'+(local?' on this computer.':'.');
  const sharePath=new URL(location.pathname,location.origin);
  if(/^#(?:friends|friend=[A-HJ-NP-Z2-9]{10})$/.test(location.hash))sharePath.hash=location.hash;
  const link=sharePath.href;
  action.textContent='Copy game link';
  action.onclick=async()=>{
   try{
    await navigator.clipboard.writeText(link);
    status.textContent='Link copied';
   }catch{
    const input=document.createElement('input');
    input.value=link;input.readOnly=true;input.setAttribute('aria-label','Game link');
    status.replaceChildren('Select and copy this link',input);
    input.focus();input.select();
   }
  };
 }else{
  $('#rule').textContent='Part of Salt Lane didn’t load. Check your connection and try again.';
  action.textContent='Try again';
  action.onclick=()=>location.reload();
 }
}
