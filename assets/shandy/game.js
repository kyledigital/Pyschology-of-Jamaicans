import {Round,cues,throws,lane} from './round.js';
import {Survival} from './survival.mjs';
import {ThrowRound} from './throw.js';
import {buildCourt} from './court.js';
import {soundscape} from './sound.js';
import {Friends} from './friends.js';
import {perHalf,heights} from './duel.js';
import {colours} from './trio.js';

const $=s=>document.querySelector(s);
const canvas=$('#game'),main=$('main'),call=$('#call'),bar=$('#clock i');
const dodgeKey='lj-dandy-best',throwKey='lj-dandy-throw-best',soundKey='lj-dandy-sound';
let key=dodgeKey;
function read(key){try{return localStorage.getItem(key)}catch{return null}}
function write(key,value){try{localStorage.setItem(key,value)}catch{}}
let state='loading',court,lastTime=0,lag=0,mode='',best=Math.max(0,Number(read(key))||0);
let muted=read(soundKey)==='off',audio,fx,nextAmbience=0,drag=null,refresh=true;
// Record only game actions, never screen coordinates, keys or room identifiers.
let ticks=0,plays=[];
function logMove(code,aim){
 if(round.duel||plays.length>1500)return;
 plays.push(aim===undefined?[ticks,code]:[ticks,code,aim]);
}
let round=new Round(event),holder=null,thumb=null;
const throwButton=$('#throw'),mark=$('#aim-mark'),dodgeLabel=canvas.getAttribute('aria-label');
const touchLayout=matchMedia('(any-pointer:coarse), (max-width:730px), (max-height:530px)');
const pad=[...document.querySelectorAll('[data-act]')];
const byAction=Object.fromEntries(pad.map(b=>[b.dataset.act,b]));
const pauseButton=$('#pause'),soundButton=$('#sound');
const heightPad=$('#height-picker'),heightKeys=[...heightPad.querySelectorAll('button')];
const friends=new Friends({
  event,listen,
  menu(){change('room');audio?.suspend().catch(()=>{})},
  finish(win){cue(win?'finish':'out')},
  home(){pick($('#throw-mode').getAttribute('aria-pressed')==='true',!!round.survival);$('#play-friend').focus({preventScroll:true})},
  play(next,resume){
    if(!resume)selectRole(next.throwing,next);
    play(resume);
  }
});
$('#play-friend').onclick=()=>{
  history.replaceState(history.state,'',location.pathname+location.search+'#friends');
  friends.enter();
};
for(const button of heightKeys)button.onclick=()=>{
  if(state==='playing'){
    round.height?.(button.dataset.height);
    canvas.focus({preventScroll:true});
  }
};
function showHeight(){
  for(const b of heightKeys)b.setAttribute('aria-pressed',String(round.kind===b.dataset.height));
}
function cue(name,pan=0){
  if(muted||!fx||audio.state!=='running')return;
  fx.cue(name,pan);
}
function listen(){
  if(muted)return;
  try{
    if(!audio){
      audio=new AudioContext();fx=soundscape(audio);
    }
    if(audio.state!=='running')audio.resume().catch(()=>{});
  }catch{
    soundButton.disabled=true;soundButton.setAttribute('aria-label','Sound unavailable');
    muted=true;
  }
}
function syncSound(){soundButton.setAttribute('aria-pressed',String(!muted))}
soundButton.onclick=()=>{
  muted=!muted;syncSound();write(soundKey,muted?'off':'on');
  if(muted)audio?.suspend().catch(()=>{});
  else {listen();if(state!=='playing')fx?.cue('resume')}
};
function score(){
  if(round.trio){
    const {totals,seat}=friends.trio;
    $('#trio-hud').replaceChildren(...colours.map((name,i)=>{
      const field=document.createElement('span');
      field.dataset.kit=i;field.textContent=(i===seat?'You':name)+' '+totals[i];
      field.setAttribute('aria-label',name+(i===seat?', you':'')+', '+totals[i]+' points');
      return field;
    }));
    $('#count').textContent='Box '+round.no+' / '+perHalf;
    $('#chain').textContent='Round '+(friends.leg%3+1)+'/3';
    return;
  }
  if(round.duel){
    $('#points').textContent=friends.mine;
    $('.score small').textContent='YOU';
    $('#lives').textContent='Friend '+friends.theirs;
    $('#lives').setAttribute('aria-label','Friend '+friends.theirs);
    $('#count').textContent=(round.throwing?'Throw ':'Dodge ')+round.no+' / '+perHalf;
    $('#chain').textContent=friends.leg%2?'2nd':'1st';
    return;
  }
  $('.score small').textContent='PTS';
  $('#points').textContent=round.points;
  $('#count').textContent='Throw '+round.no+' / '+throws;
  $('#chain').textContent=round.streak>1?round.streak+' streak':'';
  $('.stats').classList.toggle('hot',round.streak>=5);
  if(round.survival){
    $('#count').textContent='Round '+round.number;
    $('#chain').textContent=round.streak>1?'×'+round.streak:'';
    $('#pace b').textContent='Speed '+round.speed;
    document.querySelectorAll('#pace i').forEach((el,i)=>el.classList.toggle('on',i<=(round.number-1)%3));
  }
  if(round.throwing){
    const text=round.tags+(round.tags===1?' tag':' tags');
    $('#lives').setAttribute('aria-label',text);
    $('#lives').textContent=text;
    return;
  }
  $('#lives').setAttribute('aria-label',round.lives+(round.lives===1?' life':' lives'));
  $('#lives').replaceChildren(...[0,1,2].map(j=>{
    const icon=document.createElement('i');if(j>=round.lives)icon.className='lost';return icon;
  }));
}
function callout(label,action,type=''){
  $('#clue').textContent=label;$('#move').textContent=action;call.className=type;
  $('#clock').hidden=!!type;
}
function reward(g,text,faster=false){
  const hot=g.streak>0&&g.streak%5===0;
  const headline=hot?(g.streak===5?'You’re on fire!':g.streak%10===0?'Unstoppable!':'Still blazing!'):text;
  const label='+'+g.gained+(faster?' · Speed up!':hot?' · '+g.streak+' streak':' points');
  callout(label,headline,hot?'blaze':'good');
}
function lightButtons(...actions){
  for(const b of pad)b.classList.toggle('prompt',actions.includes(b.dataset.act));
}
function event(k){
  court.effect(k);
  const g=round;
  if(g.trio&&!friends.trio)return;
  if(g.duel){
    if(k==='height'){showHeight();cue('step');return}
    if(k==='aim'){
      lightButtons();score();showHeight();
      heightPad.hidden=!g.throwing||!!g.catching;
      $('#controls').hidden=!!g.catching;
      $('#controls').classList.remove('waiting');
      if(g.trio){
        drag=null;
        main.dataset.turn=g.catching?'catch':g.throwing?'throw':'dodge';
        if(g.throwing)canvas.setAttribute('aria-label',g.catching?'You catch automatically. Watch the throw from the other end.':
          'Your throw. Slide on Throw and lift, or aim with Left and Right and hold Space. Press P to pause.');
      }
    }
    if(g.catching&&['aim','notice','incoming'].includes(k)){
      const label=colours[g.roles.active]+(k==='incoming'?' throws':g.charging?' winding up':' aiming');
      callout(label,g.no===perHalf?'Last catch':'You’re next','sent');
      if(g.charging||k==='incoming')cue('wind');
      return;
    }
    // A prepared jump also emits "load" on the other screen. Leave the
    // thrower's controls inactive until the carton reaches the far end.
    if(k==='load'&&g.throwing&&g.stage!=='aim')return;
    if((k==='load'&&g.throwing)||k==='toss')heightPad.hidden=true;
    if(!g.throwing&&(k==='aim'||k==='notice'||(k==='edge'&&g.stage==='aim'))){
      const charging=g.charging;
      const name=g.trio?colours[g.roles.active]:'Friend';
      callout(name+(charging?' winding up':' aiming'),charging?'Get ready!':'Keep moving','sent');
      if(charging)cue('wind');
      return;
    }
    if(!g.throwing&&k==='wind'&&g.kind==='body'){
      const gap=g.target-g.spot*lane;
      if(Math.abs(gap)>.42){
        callout('Off target','Hold your spot');cue('wind');return;
      }
    }
    if(k==='tagged'||k==='escaped'){
      const hit=k==='tagged';
      if(g.trio){
        const winner=friends.trio.score(hit),won=winner===g.seat;
        score();lightButtons();
        const message=g.catching?(g.no===perHalf?'Round over':'Catch & throw!'):
          hit?(won?'Got them!':'Tagged!'):(won?'Missed me!':'Dodged it!');
        callout(won?'Your point':colours[winner]+' scores',message,won?'good':g.catching?'sent':'hit');
        cue(won?'clear':g.catching?'catch':'hit');return;
      }
      const won=hit===g.throwing;
      friends.point(won);score();lightButtons();
      const message=hit?(won?'Got them!':'Tagged!'):(won?(g.skill?'Nice move!':'Missed me!'):'Dodged it!');
      callout(won?'Your point':'Friend’s point',message,won?'good':'hit');
      cue(won?'clear':'hit');return;
    }
  }
  switch(k){
    case 'aim':
      callout(g.trio?'Your throw · Tag '+colours[g.roles.middle]:'Tag the player in yellow','Drag to aim');
      throwButton.style.removeProperty('--notch');
      $('#controls').classList.remove('waiting');
      throwButton.setAttribute('aria-disabled','false');
      throwButton.classList.remove('pressed');
      $('#hint').hidden=g.no>3;
      score();break;
    case 'load':
      if(g.throwing){
        callout(g.duel?g.kind+' · Hold for speed':'Hold for speed','Let go to throw');
        throwButton.classList.add('pressed');
      }
      cue(k);break;
    case 'toss':
      $('#controls').classList.add('waiting');
      throwButton.classList.remove('pressed');
      throwButton.setAttribute('aria-disabled','true');
      callout('Box away!',g.power>.9?'Quick throw!':'On its way','sent');
      mark.hidden=true;break;
    case 'tag':
      reward(g,g.precise?'Spot on!':'Tagged!');
      cue('catch');cue(g.precise?'close':'clear');score();break;
    case 'miss':
      callout('Box miss!',Math.abs(g.x-g.target)<.65?'So close!':'Dodged!','hit');
      cue('edge');score();break;
    case 'fake':cue('edge');break;
    case 'wind':{
      const [label,action]=cues[g.kind];
      const edge=g.spot*g.side;
      const move=g.kind==='body'&&edge?(edge<0?'Step right':'Step left'):action;
      if(g.kind==='body'){
        if(edge)lightButtons(edge<0?'right':'left');else lightButtons('left','right');
      }else lightButtons(g.kind==='high'?'duck':'jump');
      if(g.survival){
        const extra=g.trick&&!g.pumping?'Fake! ':g.part===1?'Double 1/2 · ':g.part===2?'Double 2/2 · ':'';
        g.prompt=move;
        const angle=g.wing<0?'Left':'Right';
        callout(g.wing?extra+angle+' · '+(g.kind==='body'?'Straight':g.kind):label,g.kind==='body'&&g.speed>1?'Wait…':move,g.part?'double':'');
        $('#clock').hidden=false;
        if(g.speed>1&&g.kind==='body')lightButtons();
        if(g.number>1&&g.number%3===1&&g.part!==2&&(!g.trick||g.pumping))cue('resume');
      }else callout(label,move);
      score();$('#hint').hidden=g.survival?g.number>6:g.no>3;
      cue(k,(g.wing||0)*.62);break;
    }
    case 'edge':
      if(g.survival){cue(k);break}
      lightButtons(g.spot*g.side===1?'left':'right');
      callout('Edge of the yard',g.spot*g.side===1?'Step left':'Step right');cue(k);break;
    case 'release':
      if(g.survival){
        if(g.kind==='body'){
          const edge=g.spot*g.side;
          if(edge)lightButtons(edge<0?'right':'left');else lightButtons('left','right');
          g.prompt=edge?(edge<0?'Step right':'Step left'):'Step aside';
        }
        callout(g.part?'Double · '+g.part+'/2':g.trick?'Real throw!':'Box away!',g.prompt,'go');
        $('#clock').hidden=false;
      }
      cue(k,g.wing?g.wing*.62:g.throwing?-.45*g.target*g.side:-.47);break;
    case 'clear':{
      lightButtons();
      const text=g.near?'Close call!':g.skill?(g.kind==='low'?'Big jump!':'Low down!'):
        ['Clean dodge!','Box gone!','Nice footwork!','Too quick!'][g.no%4];
      const highlight=g.part===2&&g.firstClean?'Double clear!':g.readFake?'Read the fake!':g.part===1?'One more!':text;
      const faster=g.survival&&g.part!==1&&g.number%3===0;
      reward(g,highlight,faster);score();
      cue(g.near?'close':k,.44);break;
    }
    case 'hit':lightButtons();score();callout('Box catch yuh!',g.lives?'Lost a life':'Out!','hit');cue(k);break;
    case 'finish':{
      const win=!!g.lives,record=g.points>best;
      // Endless play can outlast the server's bounded replay. Keep that best locally.
      const localOnly=g.survival&&(ticks>144000||plays.length>1500);
      if(localOnly){window.YardLegends?.clear();window.LearnAnalytics?.finish()}
      else window.YardLegends?.finish(g.survival?'survival':g.throwing?'throw':'dodge',g.points,
        [ticks,g.survival?g.seed:g.throwing?null:g.pattern.map(k=>k[0]).join(''),plays],'results');
      if(record){best=g.points;write(key,String(best))}
      $('#final').textContent=g.points;
      if(g.survival){
        $('#report').textContent='Round '+g.number+' · '+g.dodged+' dodged · Best streak '+g.longest+' · '+g.reads+(g.reads===1?' fake read':' fakes read')+' · '+g.pairs+(g.pairs===1?' double cleared':' doubles cleared');
        if(localOnly)$('#report').textContent+=' · Long run · device only.';
        cue(record?'finish':'out');
        panel('results',record?'New best!':'Box catch yuh!','Survival · Speed '+g.speed,'Play again','Main menu');
        break;
      }
      if(g.throwing){
        $('#report').textContent=g.tags+' of '+g.no+' tagged · Best streak '+g.longest;
        cue(g.tags?'finish':'out');
        panel('results',g.tags===throws?'Perfect round!':g.tags>=8?'Sharp aim!':g.tags?'Nice throwing!':'Try a little earlier',record?'New throwing best':'Throw · Round over','Play again','Main menu');
        break;
      }
      $('#report').textContent=g.dodged+' of '+g.no+' dodged · Best streak '+g.longest+' · '+g.close+(g.close===1?' close call':' close calls');
      cue(win?'finish':'out');panel('results',win?'Yard champion!':'Box catch yuh!',record?'New personal best':'Round over','Play again','Main menu');
      break;
    }
    default:cue(k,g.x*.55);
  }
}
function change(next){
  drag=null;holder=null;thumb=null;round.cancel?.();mark.hidden=true;
  state=next;main.dataset.state=next;refresh=true;
  $('#yard-room').hidden=next!=='room';
  heightPad.hidden=next!=='playing'||!round.duel||!round.throwing||round.stage!=='aim'||round.locked;
  $('.intro').hidden=next!=='intro';
  $('.options').hidden=!['playing','intro'].includes(next);
  $('#overlay').hidden=next!=='panel';
  pauseButton.hidden=$('#board').hidden=next!=='playing';
  $('#controls').hidden=next!=='playing'||!!round.catching;
  for(const p of document.querySelectorAll('.best'))p.textContent=best?(round.survival?'Survival best':round.throwing?'Throw best':'Dodge best')+' on this device · '+best+' pts':'';
}
function selectRole(throwing,duel=null,survival=false){
  if(!duel)audio?.suspend().catch(()=>{});
  round=duel||(survival?new Survival(event):throwing?new ThrowRound(event):new Round(event));
  $('.stats').classList.remove('hot');
  main.classList.toggle('duel',!!duel);
  main.classList.toggle('trio',!!round.trio);
  $('#trio-hud').hidden=!round.trio;$('.score').hidden=!!round.trio;
  delete main.dataset.turn;
  key=survival?'lj-dandy-survival-best':throwing?throwKey:dodgeKey;best=Math.max(0,Number(read(key))||0);
  court.setRound(round);
  main.dataset.role=survival?'survival':throwing?'throw':'dodge';
  $('#throw-mode').setAttribute('aria-pressed',String(throwing));
  $('#dodge-mode').setAttribute('aria-pressed',String(!throwing&&!survival));
  $('#survival-mode').setAttribute('aria-pressed',String(survival));
  $('#survival-help').hidden=$('#pace').hidden=!survival;
  lightButtons();setInstructions();
  $('#start').textContent=survival?'Play survival':throwing?'Start throwing':'Play round';
  $('#throw-help').hidden=throwButton.hidden=!throwing;
  $('#evade').hidden=$('#dodge-help').hidden=throwing;
  if(survival)$('#dodge-help').hidden=true;
  $('#controls').classList.remove('waiting');
  $('#controls').setAttribute('aria-label',throwing?'Aim and throw':'Dodge controls');
  $('#hint').textContent=survival?'Step on green · Jump low · Duck high':duel&&throwing?'1–3 height · Arrows aim · Space throws':throwing?'Arrow keys to aim · Space to throw':'Swipe or use arrow keys';
  for(const side of ['left','right'])byAction[side].setAttribute('aria-label',(throwing?'Aim ':'Step ')+side);
  canvas.setAttribute('aria-label',throwing?'Tag the player in yellow. Drag to aim, release to throw. Or use Left and Right and hold Space for speed. Press P to pause.':dodgeLabel);
  $('#swap').textContent=throwing?'Switch to Dodge':'Switch to Throw';
  change('intro');
}
function setInstructions(){
  if(round.survival){
    $('.tag').innerHTML='3 lives. 4 throwers. <br>Faster every 3 rounds.';
    return;
  }
  if(touchLayout.matches){
    $('.tag').textContent=round.throwing?'Slide on Throw to aim. Hold for speed, then lift.':'Swipe the yard or tap a gold button to dodge.';
  }else{
    $('.tag').innerHTML=round.throwing?'Aim at the player in yellow. <br>Hold for speed, then let go.':'Two throwers. One juice box. <br>You’re in the middle.';
  }
}
function pick(throwing,survival=false){
  window.YardLegends?.clear();
  history.replaceState(history.state,'',location.pathname+location.search+(survival?'#survival':throwing?'#throw':''));
  selectRole(throwing,null,survival);
}
$('#survival-mode').onclick=()=>pick(false,true);
$('#dodge-mode').onclick=()=>pick(false);
$('#throw-mode').onclick=()=>pick(true);
$('#swap').onclick=()=>{pick(!round.throwing);$('#start').focus({preventScroll:true})};
function loadRoute(){
  friends.drop();friends.view='';
  selectRole(location.hash==='#throw',null,location.hash==='#survival');
  if(location.hash==='#trio')friends.enter('',3);
  else if(location.hash==='#friends'||location.hash.startsWith('#friend='))friends.enter(location.hash.slice(8));
}
window.addEventListener('hashchange',()=>{if(court&&state!=='loading')loadRoute()});
function panel(name,title,tag,primary,secondary){
  mode=name;
  $('#swap').hidden=name==='help';
  $('#rubric').textContent=tag;$('#headline').textContent=title;
  $('#results').hidden=name!=='results';$('#instructions').hidden=name!=='help';
  $('#primary').textContent=primary;$('#secondary').textContent=secondary;
  change('panel');$('#overlay').scrollTop=0;$('#primary').focus({preventScroll:true});
}
function play(resuming=false){
  listen();change('playing');
  lastTime=performance.now();lag=0;counter=0;sampleTime=0;
  canvas.focus({preventScroll:true});
  if(!resuming){ticks=0;plays=[];if(!round.duel){window.YardLegends?.begin();window.LearnAnalytics?.start(round.survival?'survival':round.throwing?'throw':'dodge');}round.start();cue('start')}else cue('resume');
}
function pause(){
  if(state!=='playing')return;
  if(round.duel){friends.pause();return}
  audio?.suspend().catch(()=>{});
  panel('pause','Time out',round.survival?'Survival · Round '+round.number:'Throw '+round.no+' of '+throws,'Resume','Restart');
}
function home(){
  round.reset();change('intro');audio?.suspend().catch(()=>{});$('#start').focus({preventScroll:true});
}
$('#start').onclick=()=>play();
pauseButton.onclick=pause;
// After a two-finger gesture some browsers send a tap without a synthetic
// click. Accept a touch ending inside Pause too. pause() is idempotent.
pauseButton.onpointerup=e=>{
  if(e.pointerType==='touch'&&pauseButton.contains(document.elementFromPoint(e.clientX,e.clientY)))pause();
};
$('#how').onclick=()=>round.survival?panel('help','Survival','3 lives · Endless','Play survival','Back'):round.throwing?
  panel('help','Throw the box','Arcade rules · 12 throws','Start throwing','Back'):
  panel('help','Dodge the box','Arcade rules · 3 lives · 12 throws','Play round','Back');
$('#primary').onclick=()=>play(mode==='pause');
$('#secondary').onclick=()=>mode==='pause'?play():home();
function act(action){
  if(state!=='playing'||round.catching||(round.throwing&&round.stage!=='aim'))return;
  const btn=byAction[action];
  btn.classList.add('pressed');clearTimeout(btn.lit);btn.lit=setTimeout(()=>btn.classList.remove('pressed'),110);
  if(!round.throwing&&!round.survival)logMove(['left','right','jump','duck'].indexOf(action));
  const was=round.action;
  round.input(action);
  if(round.survival&&!was&&round.action)logMove(['left','right','jump','duck'].indexOf(action));
  if(!round.throwing&&btn.classList.contains('prompt'))lightButtons();
  if(thumb){
    thumb.start=thumb.x;thumb.aim=round.target;
  }
}
// A single input owns each windup. Losing focus or pointer capture cancels
// the charge, so a finger lifting on Resume cannot accidentally throw.
function beginThrow(source){
  if(state!=='playing'||!round.throwing||holder!==null||!round.hold())return false;
  logMove(4);
  holder=source;return true;
}
function endThrow(source,cancel=false){
  if(holder!==source)return;
  holder=null;thumb=null;
  if(cancel){logMove(5);round.cancel()}else{logMove(6,round.target);round.toss()}
}
throwButton.onpointerdown=e=>{
  if(e.button!==0||!beginThrow(e.pointerId))return;
  thumb={start:e.clientX,x:e.clientX,aim:round.target,travel:Math.max(42,Math.min(70,throwButton.offsetWidth*.34))};
  e.preventDefault();throwButton.setPointerCapture(e.pointerId);
};
// Relative travel lets a thumb start anywhere on Throw. Filter tap jitter and
// give the three chalk circles a small snap zone, never track the runner.
function slideThumb(e){
  if(!thumb||holder!==e.pointerId)return;
  thumb.x=e.clientX;
  const dx=thumb.x-thumb.start;
  const travel=Math.sign(dx)*Math.max(0,Math.abs(dx)-5)/thumb.travel;
  const x=thumb.aim/lane-round.side*travel;
  const snap=Math.round(x);
  round.aim(lane*Math.max(-1,Math.min(1,Math.abs(x-snap)<.095?snap:x)));
}
throwButton.onpointermove=slideThumb;
throwButton.onpointerup=e=>{slideThumb(e);endThrow(e.pointerId)};
throwButton.onpointercancel=throwButton.onlostpointercapture=e=>endThrow(e.pointerId,true);
throwButton.oncontextmenu=e=>e.preventDefault();
throwButton.onclick=e=>{if(!e.detail&&beginThrow('activate'))endThrow('activate')};
for(const b of pad){
  b.onpointerdown=e=>{if(e.button===0){e.preventDefault();act(b.dataset.act)}};
  b.onclick=e=>{if(!e.detail)act(b.dataset.act)};
}
canvas.onpointerdown=e=>{
  if(e.button!==0||state!=='playing'||drag)return;
  if(round.throwing){
    if(!beginThrow(e.pointerId))return;
    round.aim(court.aimAt(e.clientX));
  }
  drag={x:e.clientX,y:e.clientY,id:e.pointerId};canvas.setPointerCapture(e.pointerId);
};
function swipe(e){
  if(drag?.id!==e.pointerId)return;
  if(round.throwing){round.aim(court.aimAt(e.clientX));return}
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  const threshold=e.pointerType==='touch'?Math.min(20,Math.min(innerWidth,innerHeight)*.047):Math.min(28,innerWidth*.052);
  if(Math.max(Math.abs(dx),Math.abs(dy))<threshold)return;
  drag=null;act(Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'jump':'duck'));
}
canvas.onpointermove=swipe;
canvas.onpointerup=e=>{
  swipe(e);
  if(e.pointerId===drag?.id){drag=null;endThrow(e.pointerId)}
};
canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(e.pointerId===drag?.id){drag=null;endThrow(e.pointerId,true)}
};
canvas.oncontextmenu=e=>e.preventDefault();
const keys={ArrowLeft:'left',ArrowRight:'right',ArrowDown:'duck',ArrowUp:'jump',KeyA:'left',KeyD:'right',KeyS:'duck',KeyW:'jump',Space:'jump'};
window.addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey)return;
  if(state==='room'){
    if(e.code==='Escape'&&friends.view==='entry')friends.leave();
    return;
  }
  if(state==='playing'&&round.duel&&round.throwing&&/^[123]$/.test(e.key)){
    e.preventDefault();if(!e.repeat)round.height(heights[Number(e.key)-1]);return;
  }
  if(e.code==='Escape'||e.code==='KeyP'){
    if(e.repeat)return;
    if(state==='playing')pause();
    else if(state==='panel'&&mode==='pause')play(true);
    else if(e.code==='Escape'&&state==='panel')home();
  }else if(state==='playing'&&round.throwing&&e.code==='Space'&&(!e.target.closest('button,a')||e.target===throwButton)){
    e.preventDefault();if(!e.repeat)beginThrow('space');
  }else if(state==='playing'&&keys[e.code]&&!(e.code==='Space'&&e.target.closest('button,a'))){
    e.preventDefault();if(!e.repeat)act(keys[e.code]);
  }else if(state==='intro'&&['Space','Enter'].includes(e.code)&&!e.repeat&&!e.target.closest('button,a')){
    e.preventDefault();play();
  }
});
window.addEventListener('keyup',e=>{if(e.code==='Space')endThrow('space')});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();audio?.suspend().catch(()=>{})}});
window.addEventListener('blur',()=>{
  if(!round.duel){pause();return}
  // A side-by-side window can lose keyboard focus without leaving the match.
  // Cancel held input on blur. Hiding the page still pauses the whole yard.
  if(holder!==null)endThrow(holder,true);
  drag=null;
});
window.addEventListener('pageshow',()=>refresh=true);
window.addEventListener('resize',()=>refresh=true);
touchLayout.addEventListener('change',setInstructions);
matchMedia('(orientation:portrait)').addEventListener('change',()=>{
  if(touchLayout.matches||navigator.maxTouchPoints>0)pause();
});
window.addEventListener('arcademotion',()=>refresh=true);
let sampleTime=0,counter=0;
function frame(time){
  requestAnimationFrame(frame);
  const elapsed=Math.max(0,(time-lastTime)*.001);
  if(state!=='playing'&&!refresh&&(state!=='intro'||document.documentElement.classList.contains('quiet')||elapsed<.031))return;
  const step=1/120,dt=Math.min(.084,elapsed);
  lastTime=time;refresh=false;
  if(state==='playing'){
    lag+=dt;
    while(lag>=step&&state==='playing'){ticks++;round.update(step);lag-=step}
    bar.style.transform='scaleX('+(round.throwing?round.power:Math.max(0,1-round.clock/round.impact))+')';
    if(fx&&!muted&&audio.currentTime>=nextAmbience){
      fx.ambience(audio.currentTime);nextAmbience=audio.currentTime+2.43;
    }
    if(++counter>60){
      if(sampleTime>2.04)court.reduceQuality();
      counter=0;sampleTime=0;
    }
    sampleTime+=elapsed;
  }
  court.render(dt,state==='intro'||(state==='room'&&round.stage==='idle')||(state==='panel'&&mode==='help'));
  if(state==='playing'&&round.throwing&&round.stage==='aim'&&!round.locked){
    const point=court.aimMark();
    mark.hidden=false;
    mark.style.left=(50+50*point.x)+'%';mark.style.top=(50-50*point.y)+'%';
    const offset=Math.max(-1,Math.min(1,-round.side*round.target/lane));
    throwButton.style.setProperty('--notch',(50+50*offset)+'%');
    mark.classList.toggle('charged',round.power===1);
    if(round.power===1&&$('#clue').textContent!=='Full speed')$('#clue').textContent='Full speed';
  }
}
function fail(){
  change('loading');$('#loader').hidden=false;$('#loader strong').textContent='The yard couldn’t open.';
  $('#error').textContent='Reload with WebGL 2 enabled, or go back to Arcade.';
}
async function boot(){
  try{
    await Promise.all([document.fonts.load('900 20px ANHead'),document.fonts.load('800 20px ANInk')]);
    court=await buildCourt(canvas,round);
    canvas.addEventListener('webglcontextlost',()=>{pause();fail()});
    $('#loader').hidden=true;syncSound();
    document.querySelector('#arcade-nav .an-home').href='/alive/arcade.html#dandy-shandy';
    loadRoute();court.render(0,true);requestAnimationFrame(frame);
  }catch(e){console.error(e);fail()}
}
boot();
