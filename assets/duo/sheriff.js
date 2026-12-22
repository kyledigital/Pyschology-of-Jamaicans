import {fairAudio} from './fair-audio.js';
import {game,$,write,best} from './game.js';
import {bay} from './copper-bay.js';
import {lineup,names,poster} from './suspects.js';
import {rooms,deals} from './sheriff-room.js';
import {rng,clamp,PI,sin,cos} from '../probox3d/kit.js';
const rules='<p>At the Copper Bay fair, hit the <strong>stars</strong> and leave the red crosses alone. Tap a target or use <strong>1, 2, 3</strong>. The centre earns extra points. Six shots refill automatically.</p><p>Three centre hits in a row slow the clock. In the showdown, wait for <strong>Draw!</strong> before tapping the star. Hit a cross or let a star go by and you lose a chance. Easy pace gives unlimited chances.</p><p><strong>Two players</strong> share the screen. Play the left targets with A S D and the right with J K L, or use touch on either side. Each player gets a shot at the same challenge. Misses cost points. Highest score wins.</p><p>Earn clues and identify the culprit for 600 extra points. Use the sound button to mute or restore the rhythm and effects.</p>';
const titles=['Tin star trail','Record run','High noon'],rounds=[5,6,3];
const bosses=[
 ['Miss Pepper','Market Square','The hat flew past my stall. Ring five gold stars and I’ll give you the colour. My last star takes two hits.',2,4],
 ['Vinyl Duke','The sound clash','I saw the scarf from the sound system. Catch the moving records. The final record changes lanes.',1,3],
 ['Cass Bell','The clock tower','I saw the hat pin. Wait until you see Draw! Three quick draws. The last bell has a longer pause.',0,6]
];
const buttons=[...document.querySelectorAll('.disc')],field=$('field'),file=$('file');
const touchScreen=matchMedia('(pointer:coarse)');
const person=()=>({total:0,shots:6,wait:0,done:false,chain:0,bonus:0,count:0,attempts:0,fastest:Infinity,choice:-1});
const fmt=p=>p.total.toLocaleString('en-US');
const seed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
game({rules,keys:{},options:['Easy','Arcade','Outlaw'],setup(ui){
 const world=bay(ui),aim={x:.5,y:.5},fx=fairAudio(document.getElementById('audio')),tone=fx.tone;
 let phase='menu',players=[],duo=false,stage=0,idx=0,t=0,roll,caseFile,focus=0,life=4,elapsed=0,delay=0,
  beat=0,targets=[],turn=0,mark=0,limit=1,speed=1,last=-1,trial=0;
 let rival,netWait=false,leg=0,isOnline=false,cleared=0,armour=0,shifted=false,readyLocal=false,remoteReady=-1;
 const net=rooms(ui,{receive,lost});
 $('leave').onclick=()=>{net.close();lost('You left the room.')};
 const duel=()=>duo||isOnline;
 function lost(msg){
  if(phase==='over'||phase==='menu')return;
  phase='over';isOnline=false;
  ui.finish('Match stopped','<p>'+msg+' No winner recorded.</p>','Return to menu',()=>$('again').click())
 }
 function sendProgress(op){
  if(!isOnline)return;
  const p=players[0];
  net.send({op,points:p.total,hits:p.count,attempts:p.attempts,leg,stage,choice:p.choice})
 }
 function receive(msg){
  if(!isOnline||!['score','done','next','pick'].includes(msg.op))return;
  if(!Number.isInteger(msg.points)||msg.points<0||msg.points>99999||!Number.isInteger(msg.leg)||msg.leg>leg+1||msg.leg<leg-1)return;
  rival.total=msg.points;
  if(msg.op==='done')rival.leg=Math.max(rival.leg,msg.leg);
  if(msg.op==='next'){remoteReady=msg.stage;if(readyLocal&&remoteReady===stage)nextBeat()}
  if(msg.op==='pick'&&[0,1,2,3].includes(msg.choice)){
   rival.choice=msg.choice;if(players[0].choice!==-1)decide()
  }
 }
 $('choose').value='1';
 $('mode').onchange=preview;
 function preview(){
  phase='menu';document.body.classList.remove('versus');clear();isOnline=false;
  const mode=$('mode').value;
  $('stakes').hidden=!['two','host'].includes(mode);
  $('choose').disabled=mode==='guest';
  write('start',({solo:'Play the case',host:'Host a match',guest:'Join a match',two:'Settle it'})[mode]);
  const shared=touchScreen.matches?'One player per side · Tap the stars':'Left  A S D     /     Right  J K L';
  write('record',mode==='two'?shared:mode==='solo'?'3 bosses · Best '+best('sheriff'+ui.choice).toLocaleString()+' points':'Private match · Two screens · No cash bets')
 }
 function clear(){
  field.classList.remove('pointer');targets=[];file.hidden=true;
  buttons.forEach(b=>{b.hidden=true;b.classList.remove('scored')});
  write('signpost','');ui.say('');world.fx.kick=world.fx.burst=0
 }
 function start(){
  window.YardLegends?.begin();clear();duo=$('mode').value==='two';document.body.classList.toggle('versus',duo);
  players=duo?[person(),person()]:[person()];life=4;stage=idx=t=beat=focus=trial=0;last=-1;
  isOnline=net.on;window.LearnAnalytics?.start(isOnline?'duo':duo?'local':'solo');leg=0;readyLocal=false;remoteReady=-1;netWait=false;
  rival={...person(),leg:0};roll=rng(isOnline?net.seed:seed());caseFile=lineup(isOnline?(net.seed^0x7afae222):seed());speed=[.71,1,1.37][ui.choice];
  caseFile.cards.forEach((b,i)=>b.onclick=()=>choose(i));
  if(duel())openRound();else{tone(392,392,.21,.095,'triangle');tone(588,588,.25,.09,'triangle',.125);meetBoss()}
 }
 function signal(what){
  if(what==='bell'){tone(1010,980,.52,.16);tone(1532,1527,.26,.055)}
  if(what==='bad'){tone(144,48,.21,.16,'triangle');tone(94,38,.24,.12,'sine',.09)}
  if(what==='hit')fx.hit()
  if(what==='win')for(let j=0;j<4;j++)tone([392,494,587,784][j], [392,494,587,784][j],.32,.078,'triangle',j*.09)
 }
 function music(){
  if(t<beat*.1875)return;
  const n=beat%16,f=[98,73.42,82.41,65.41][Math.floor(beat/16)%4];beat++;
  if(n===8||n===14)tone(112,44,.17,.076);
  if([0,3,7,10,13].includes(n)){const pitch=f*(n===7?1.5:n===10?1.25:1);tone(pitch,pitch,.32,.073,'sine')}
  if(n%4===2)for(const ratio of [2,2.5,3])tone(f*ratio,f*ratio,.095,.013,'triangle');
  if(n%2===0)tone(5440,3320,.024,.009,'triangle')
 }
 function meetBoss(){
  clear();phase='file';file.hidden=false;const [who,where,story,look,style]=bosses[stage];
  $('lineup').hidden=true;$('boss').hidden=false;
  const c=$('boss').getContext('2d');c.clearRect(0,0,300,270);poster(c,look,style);
  write('fileTag','Boss '+(stage+1)+' / 3  ·  '+where);
  write('prompt',who);write('evidence','“'+story+'”');
  $('proceed').hidden=false;write('proceed','Challenge '+who);$('proceed').onclick=openRound;
  $('proceed').focus({preventScroll:true})
 }
 function openRound(){
  clear();idx=0;phase='lead';delay=1.06;elapsed=0;focus=0;cleared=0;readyLocal=false;
  for(const p of players){p.shots=6;p.wait=p.chain=0}
  ui.say(stage===0?'Hit the stars':stage===1?'Watch the moving stars':'Wait for draw!',1.03);signal('bell')
 }
 function wave(){
  leg++;netWait=false;shifted=false;armour=stage===0&&idx===rounds[0]-1?1:0;
  phase=stage>=2?'wait':'live';elapsed=0;
  const v=Math.floor(roll()*3);mark=v===last?(v+1)%3:v;last=mark;
  trial=roll()*PI*2;delay=1.1+roll()*1.61;
  if(stage===2&&idx===2)delay+=.68;
  limit=[2.53,2.11,1.37,1.64][stage]/speed;
  for(const p of players){p.done=p.hit=false;p.armour=armour}
  targets=Array.from({length:duo?6:3},(_,i)=>({mode:1,x:.5,y:.5,size:.12,flip:0}));
  layout()
 }
 function layout(){
  const ratio=ui.cam.aspect,narrow=ratio<.9;
  const compact=innerHeight<=530&&ratio>1;
  const height=Math.min(.173,ratio*(duo?.128:.21));
  targets.forEach((o,i)=>{
   const j=i%3,k=Math.floor(i/3),col=duo?.5:1,slot=duo&&narrow?[.29,.71,.38][j]:[.203,.5,.797][j];
   const jig=ui.quiet?0:stage===1?sin(trial+elapsed*3.54+j)*.079:.017*sin(trial+t*1.97+j);
   o.x=(duo?k*.5:0)+col*(slot+jig);
   o.y=(duo&&narrow?[.36,.488,.641][j]:[.492,.37,.573][j])+(ui.quiet?0:stage===1?.066*sin(elapsed*3.1+j*1.72+trial):.024*sin(t*2.11+j));
   if(compact)o.y=.51+(o.y-.47)*.82;
   o.size=duo&&narrow?Math.min(.117,ratio*.192):height;
   o.mode=phase==='live'&&j===mark?(stage===1?2:0):1;
   const gone=players[k]?.done&&j===mark;
   o.flip=(gone?.3:0)+(phase==='cool'?clamp(elapsed/.24)*PI*.5:phase==='wait'?.3:0);
   const b=buttons[i];b.hidden=false;
   b.classList.toggle('scored',!!gone&&players[k].hit);
   b.style.left=o.x*100+'%';b.style.top=o.y*100+'%';
   b.style.width=Math.max(48,o.size*innerHeight)+'px';b.style.height=b.style.width;
   const key=(duo?'ASDJKL':'123')[i];b.firstElementChild.textContent=key;
   b.setAttribute('aria-label',key+' · '+(gone?'Done':o.mode===1?'Cross':'Star'))
  })
 }
 function penalise(p,why){
  p.chain=0;p.wait=Math.max(p.wait,.24);
  if(duel()){p.total=Math.max(0,p.total-80);ui.say((isOnline?'':p===players[0]?'Left · ':'Right · ')+why,.45);sendProgress('score')}
  else{if(ui.choice>0)life--;ui.say(why,.52)}
  if(why==='Time up')signal('bad');else fx.miss();
  if(life<=0){phase='over';
  if(!duel())window.YardLegends?.finish(String(ui.choice),p.total,[p.tags||[],0],'rules');
  window.YardFinale?.("sheriff",0);ui.finish('Out of chances','<p>You scored <strong>'+fmt(p)+'</strong> points. Try Easy for unlimited chances, or play again at this pace.</p>','Try again',start)}
 }
 function shoot(i,x,y,keyboard=false,side=0){
  if(!ui.active||$('overlay').open||!['wait','live'].includes(phase))return;
  const p=players[side];if(!p||p.done||p.wait>0)return;
  const o=targets[i];
  if(o&&keyboard){x=o.x;y=o.y}
  aim.x=x;aim.y=y;p.attempts++;
  world.fx.kick=1;fx.shot();
  p.shots--;p.wait=p.shots?.107:.76;
  if(phase==='wait'){
   p.done=true;penalise(p,'Too soon');return
  }
  if(!o||o.mode===1){penalise(p,o?'Red cross':'Miss');return}
  if(p.armour){
   p.armour=0;Object.assign(world.fx,{burst:.29,x:o.x,y:o.y});signal('hit');ui.say('One more hit!',.56);return
  }
  p.done=p.hit=true;p.count++;cleared++;
  const error=Math.hypot((o.x-x)*ui.cam.aspect,o.y-y)/o.size;
  const centre=keyboard?elapsed<limit*.35:error<.18;
  const ms=Math.round(elapsed*1000);
  if(stage>=2)p.fastest=Math.min(ms,p.fastest);
  const amount=100+Math.round(100*clamp(1-elapsed/limit))+(centre?65:0)+Math.min(p.chain,3)*20;
  (p.tags??=[]).push(amount);p.total+=amount;p.chain=centre?p.chain+1:0;
  Object.assign(world.fx,{burst:.44,x:o.x,y:o.y});fx.hit(centre);
  const bonus=p.chain===3;
  if(bonus){if(!duel())focus=2.7;else p.total+=75;p.chain=0}
  sendProgress('score');
  ui.say((duo?(side?'Right · ':'Left · '):'')+(stage>=2?ms+' ms':bonus&&!duel()?'Slow time!':centre?'Bullseye':'Hit')+' +'+(amount+(bonus&&duel()?75:0)),.5)
 }
 const inGame=()=>ui.active&&!$('overlay').open;
 function pointer(e){
  aim.x=e.clientX/innerWidth;aim.y=e.clientY/innerHeight;
  field.classList.toggle('pointer',e.pointerType==='mouse');
  $('sight').style.left=e.clientX+'px';$('sight').style.top=e.clientY+'px'
 }
 field.onpointermove=pointer;field.onpointerleave=()=>field.classList.remove('pointer');
 field.oncontextmenu=e=>e.preventDefault();
 field.onpointerdown=e=>{
  if(!inGame()||e.button!==0)return;
  e.preventDefault();pointer(e);
  const ix=buttons.indexOf(e.target.closest('button'));
  const side=ix<0?Number(duo&&aim.x>=.5):Math.floor(ix/3);
  shoot(ix,aim.x,aim.y,false,side)
 };
 buttons.forEach((b,i)=>b.onclick=e=>{if(e.detail===0&&!e.pointerType)shoot(i,0,0,true,Math.floor(i/3))});
 addEventListener('keydown',e=>{
  if(!inGame()||e.repeat||e.altKey||e.metaKey||e.ctrlKey)return;
  if(phase==='line'&&'1234'.includes(e.key)){e.preventDefault();choose(Number(e.key)-1);return}
  const ix=(duo?'asdjkl':'123').indexOf(e.key.toLowerCase());
  if(ix>=0){e.preventDefault();shoot(ix,0,0,true,Math.floor(ix/3))}
 });
 function pauseCard(){
  phase='file';targets=[];field.classList.remove('pointer');file.hidden=false;$('boss').hidden=true;
  ui.say('');signal('win');
  write('fileTag','Evidence '+(stage+1)+' / 3');
  write('prompt',caseFile.clues[stage]);
  write('evidence',stage===0?'The stallholder remembers the hat. Next, catch the spinning stars and avoid the crosses.':stage===1?'The selector remembers the scarf. For the showdown, hold your fire until the bell and the word Draw!':'The sheriff remembers the pin. Match all three clues to one face.');
  $('lineup').hidden=true;$('proceed').hidden=false;
  write('proceed',stage===2?'See the lineup':'Next round');
  $('proceed').onclick=()=>{
   if(!isOnline){nextBeat();return}
   readyLocal=true;sendProgress('next');if(remoteReady===stage)nextBeat();else write('proceed','Waiting for rival…')
  };
  $('proceed').focus({preventScroll:true})
 }
 function nextBeat(){
  readyLocal=false;
  if(stage===2){turn=0;identify()}else{stage++;if(duel())openRound();else{tone(392,392,.21,.095,'triangle');tone(588,588,.25,.09,'triangle',.125);meetBoss()}}
 }
 function identify(){
  phase='line';file.hidden=false;
  write('fileTag',duo?(turn?'Right player':'Left player')+' · Pick privately':'Final clue · Pick a poster');
  write('prompt','Who shot the sheriff?');
  write('evidence',caseFile.clues.join('   /   ')+'   ·   +600');
  $('lineup').hidden=false;$('proceed').hidden=true;
  caseFile.cards[0].focus({preventScroll:true})
 }
 function choose(i){
  if(phase!=='line'||!inGame())return;
  players[turn].choice=i;
  if(duo&&turn===0){
   phase='file';turn=1;$('lineup').hidden=true;
   write('fileTag','Left pick locked');write('prompt','Right player up');write('evidence','Choose your suspect using the same three clues.');
   $('proceed').hidden=false;write('proceed','Show posters');$('proceed').onclick=identify;$('proceed').focus({preventScroll:true});return
  }
  if(isOnline){
   sendProgress('pick');
   if(rival.choice===-1){phase='file';$('lineup').hidden=true;write('fileTag','Pick locked');write('prompt','Waiting for rival');write('evidence','Both picks stay hidden until the reveal.');return}
  }
  decide()
 }
 function decide(){
  for(const p of (isOnline?[players[0],rival]:players))if(p.choice===caseFile.who)p.total+=600;
  phase='over';file.hidden=true;
  const p=players[0],q=isOnline?rival:players[1],won=p.choice===caseFile.who;
  if(duel()&&p.total===q.total){stage=3;tie();return}
  result(duel()?winner(p,q):won?'Case closed!':'Wrong suspect')
 }
 function winner(p,q){return isOnline?(p.total>q.total?'You win!':'Rival wins!'):(p.total>q.total?'Left wins!':'Right wins!')}
 function tie(){
  clear();phase='lead';delay=1.7;elapsed=0;
  for(const p of players){p.shots=6;p.wait=0}
  ui.say('Tie · Quick draw!',1.6)
 }
 function result(title){window.LearnAnalytics?.finish();
  window.YardFinale?.("sheriff",duo?1:['You win!','Case closed!'].includes(title)?2:0);
  phase='over';signal('win');
  const [p,q]=players;
  if(!duel())window.YardLegends?.finish(String(ui.choice),p.total,[p.tags||[],Number(p.choice===caseFile.who)],'rules');
  const score=isOnline?'You '+fmt(p)+' · Rival '+fmt(rival):duo?'Left '+fmt(p)+' · Right '+fmt(q):fmt(p)+' points · Best '+best('sheriff'+ui.choice,p.total).toLocaleString();
  const hit=players.map((v,i)=>(duo?(i?'Right':'Left')+' · ':'')+v.count+' hits from '+v.attempts+' shots'+(isFinite(v.fastest)?' · '+v.fastest+' ms best draw':'')).join('<br>');
  const tales=['Breezy aimed for a prize and clipped the hat with a cork.','Big Roy wanted the prize patty. His cork went high.','Miss Pearl tried to win a doll. The sheriff leaned into the booth.','Mr Tempo went for the bell on the offbeat and caught the brim.'];
  const picks=isOnline?'Your pick · '+names[p.choice]+'<br>Rival’s pick · '+names[rival.choice]:duo?'Left picked '+names[p.choice]+' · Right picked '+names[q.choice]:'You picked '+names[p.choice]+'.';
  const prize='<p>'+picks+'</p>'+(duel()?'<p>'+deals[Number($('stakes').value)]+'.</p>':'<p>'+tales[caseFile.who]+' The hat gets a patch. The fair goes on.</p>');
  ui.finish(title,'<p>It was <strong>'+names[caseFile.who]+'</strong>. '+caseFile.clues.join(', ')+'.</p><p><strong>'+score+'</strong></p>'+prize+'<p>'+hit+'</p>',isOnline?'Back to rooms':'New case',isOnline?()=>$('again').click():start)
 }
 function step(dt){
  if(phase==='file'||phase==='line'||phase==='over')return;
  t+=dt;music();
  for(const p of players){
   p.wait-=dt;
   if(p.wait<=0&&!p.shots){p.shots=6;tone(395,675,.093,.035,'triangle')}
  }
  focus-=dt;
  if(phase==='lead'){delay-=dt;if(delay<=0)wave();return}
  elapsed+=dt*(focus>0&&phase==='live'?.57:1);
  if(phase==='cool'){
   if(elapsed<.53)return;
   if(isOnline&&rival.leg<leg){netWait=true;return}
   netWait=false;
   if(stage===3){
    const q=isOnline?rival:players[1];
    if(players[0].total===q.total)tie();else result(winner(players[0],q));
    return
   }
   if(!duel()&&idx===rounds[stage]-1&&(cleared<[3,4,2][stage]||!players[0].hit)){
    phase='lead';delay=1.25;
    ui.say('One more for '+bosses[stage][0],1.1);return
   }
   if(++idx===rounds[stage])pauseCard();else wave();return
  }
  if(phase==='wait'){
   if(elapsed>=delay){phase='live';elapsed=0;signal('bell')}
   return
  }
  if(phase!=='live')return;
  if(stage===1&&idx===rounds[stage]-1&&!shifted&&elapsed>=limit*.44){
   shifted=true;mark=(mark+1)%3;signal('bell')
  }
  if(elapsed>=limit||players.every(p=>p.done)||(stage===3&&players.some(p=>p.done))){
   if(stage!==3)for(const p of players)if(!p.done)penalise(p,'Time up');
   if(phase!=='over'){sendProgress('done');phase='cool';elapsed=0}
  }
 }
 function render(time,dt){
  const menu=phase==='menu',a=players[0],b=players[1];
  if(targets.length)layout();
  if(!menu){
   write('chapter',isOnline?'You':duo?'Left':'Points');write('score',fmt(a));
   write('chances',isOnline?'Rival':duo?'Right':'Chances');write('life',isOnline?fmt(rival):duo?fmt(b):ui.choice>0?'♥'.repeat(life):'∞');
   write('mission',phase==='wait'?'Hold…':stage>=2&&phase==='live'?'Draw!':titles[stage]||'Tiebreak');
   write('tally',stage===3?'Sudden death':(duel()?'Round '+(stage+1):bosses[stage][0])+' · '+(Math.min(idx+1,rounds[stage]))+' / '+rounds[stage]);
   $('timebar').style.transform='scaleX('+(phase==='live'?clamp(1-elapsed/limit):0)+')';
   players.forEach((p,i)=>{
    write(i?'shots2':'shots',p.shots?'●'.repeat(p.shots)+'○'.repeat(6-p.shots):'Refilling');
    const side=touchScreen.matches?(i?'Tap right':'Tap left'):(i?'J   K   L':'A   S   D');
    write(i?'run2':'run',duo?side:'Centre hits · '+p.chain+'/3')
   });
   write('signpost',netWait?'Waiting for rival…':phase==='wait'?'Wait for the bell':focus>0?'Slow time':stage>=2?'Quick draw':armour?'Double star · Hit twice':duo?'Play your side':isOnline?'Stars only':'Stars only · Leave the crosses')
  }
  world.render(menu,time,targets,aim,dt)
 }
 return {start,preview,render,step,networked:()=>isOnline}
}})
