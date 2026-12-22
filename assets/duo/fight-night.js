import {game,write,$,best} from './game.js';
import {league} from './league.js';
import {model,roster} from './fighter.js';
import {arena} from './arena.js';
import {clamp,ramp,cos,sin,group,ell} from '../probox3d/kit.js';
const keys={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyJ:'jab',KeyK:'cross',KeyL:'hook',KeyS:'guard',ArrowDown:'guard',Space:'guard'};
const rules='<p>You fight on the left. Win three bouts to take the belt. Each goes up to three 45-second rounds. Land clean shots to win on points.</p><p><strong>A / D</strong> Move. Hold <strong>S</strong> to cover. The gold bar is stamina. Rest between combinations. Cover a shot and counter while your opponent recovers.</p><p><strong>J</strong> Jab for speed. <strong>K</strong> Cross for reach. <strong>L</strong> Hook up close. Chain different blows for more power. A full power bar makes your next hook a special.</p><p>When down, tap <strong>Jab</strong> four times before ten to get up. A second knockdown ends the bout. Touch the labelled buttons to play on mobile.</p>';
import {attacks,fresh} from './boxers.js';
const options=roster.map(L=>L.name+' · '+L.stat);
game({keys,rules,options,setup(ui){
 const {scene,cam,tone,say,held,pressed}=ui;
 arena(scene);
 const hero=model(scene,1),challenger=model(scene,-1);
 const spray=group(scene);
 for(let i=0;i<13;i++)ell(spray,0,0,0,.007,.014,.008,i%4?'!#fff8df':'!#ffc646',6);
 let burst=0;
 let onlineSide=null;
  let a,b,menu,level,opponents,t,remaining,round,think,warning,block,down,count,revive,breakTime,jolt,flash,buffer,bufferTime,impact,slow,wins,fallShift;
 function preview(){
  onlineSide=null;
  burst=0;menu=true;a=fresh(ui.choice,0);b=fresh((a.id+1)%4,1.4);
  challenger.base.visible=false;
  write('record',roster[a.id].home+'  /  '+(best('champ')?best('champ')+' title runs won':'3 bouts to the belt'))
 }
 function bell(){tone(870,850,.63,.14);tone(1752,1720,.51,.047,'sine',.038)}
 function bout(){
  window.YardLegends?.begin();window.LearnAnalytics?.start();a=fresh(ui.choice,-.62);b=fresh(opponents[level],.62);round=1;remaining=45;
  burst=0;menu=false;challenger.base.visible=true;
  t=count=revive=breakTime=block=jolt=flash=impact=slow=bufferTime=0;
  down=warning=buffer=null;think=1.25;bell();say('Bout '+(level+1)+' · Box!',.84);
  for(const [p,id] of [[a,'you'],[b,'cpu']]){
   const e=$(id),l=roster[p.id];
   e.querySelector('b').textContent=l.name;
   e.querySelector('small').textContent=(p===a?'You':'Rival')+' · '+l.home
  }
 }
 function start(){
  level=wins=0;opponents=[1,2,3,0].filter(id=>id!==ui.choice);bout()
 }
 function finish(winner,how){
  const win=winner===a,draw=winner===null;
  window.LearnAnalytics?.finish();window.YardFinale?.("fight-night",win?2:draw?1:0);
  if(win)wins++;
  const crown=win&&level===2;
  if(crown)window.YardLegends?.finish('',a.points,a.strikes,'rules');
  if(crown)best('champ',best('champ')+1);
  const title=crown?'New champion!':win?'Bout won':draw?'Draw':'Bout lost';
  const text='<p><strong>'+how+'</strong> · '+(draw?'Even on points':roster[winner.id].name)+'</p><p>Points '+a.points+' to '+b.points+' · '+wins+' of 3 bouts won</p>'+
    (win&&!crown?'<p>Next up, '+roster[opponents[level+1]].name+' from '+roster[opponents[level+1]].home+'.</p>':'');
  write('tell','');bell();
  ui.finish(title,text,crown?'Defend the title':win?'Next bout':'Rematch',()=>{
   if(crown)start();else{if(win)level++;bout()}
  })
 }
 function swing(p,kind){
  if(p.attack||p.stun>0)return false;
  const move=attacks[kind];
  if(p.st<move.cost){
   if(p===a&&flash<=0){say('Catch your breath',.55);flash=.6}
   return false
  }
  const special=kind==='hook'&&p.power>=100;
  p.attack={kind,total:move.time/roster[p.id].speed,time:0,landed:false,special,counter:p.counter>0};
  if(special)p.power=0;
  p.st-=move.cost;p.rest=.29;p.counter=0;p.guard=0;
  tone(234,62,.15,.017,'triangle');return true
 }
 function hit(p,q){
  const {kind,special,counter}=p.attack,move=attacks[kind];
  p.attack.landed=true;
  if(b.x-a.x>move.range){
   if(p===a)say('Step closer',.45);
   return
  }
  if(q.guard>.54&&q.st>5){
   q.st=Math.max(0,q.st-8);q.counter=.83;q.power=Math.min(100,q.power+10);
   if(q===a)say('Covered · Counter!',.49);else say('Blocked',.42);
   tone(103,53,.095,.09,'triangle');return
  }
  p.chain=t-p.lastTime<1.21&&kind!==p.lastKind?p.chain+1:1;p.lastTime=t;p.lastKind=kind;
  const damage=Math.round((special?34:move.hp)*roster[p.id].punch*(counter?1.45:1)*(1+.09*Math.min(3,p.chain-1)));
  q.hp=Math.max(0,q.hp-damage);q.hurt=1;
  (p.strikes??=[]).push(damage);p.points+=damage;p.power=clamp(p.power+(special?0:12)+3*p.chain,0,100);
  q.x=clamp(q.x+(q===a?-1:1)*(kind==='jab'?.047:.125),-2.21,2.21);
  q.stun=kind==='jab'?.05:.124;
  if(q.attack&&!q.attack.landed&&kind!=='jab')q.attack=null;
  if(p===a&&(special||counter||p.chain>1))say(special?'Kingston special!':counter?'Counter!':p.chain+' hit combo',.49);
  jolt=damage*.003;impact=.047;
  burst=.28;spray.position.set(q.x,1.64,.064);spray.scale.x=q===a?-1:1;
  tone(166,34,.196,.25,'triangle');tone(76,28,.175,.16);
  if(!q.hp){
   q.falls++;down=q;count=revive=0;a.attack=b.attack=null;warning=null;slow=.28;
   // Clear the ropes as the knees give way. The winner steps back with the fall.
   fallShift={a:a.x,b:b.x,dx:clamp(q.x,-1.41,1.41)-q.x};
   say('Down!',.67);tone(132,25,.68,.23)
  }
 }
 function recover(dt){
  count+=dt;down.down=ramp(count,0,.56);
  const shift=ramp(count,0,.52);
  a.x=clamp(fallShift.a+(fallShift.dx-(down===b?.3:0))*shift,-2.32,2.32);
  b.x=clamp(fallShift.b+(fallShift.dx+(down===a?.3:0))*shift,-2.32,2.32);
  down.hurt=Math.max(0,down.hurt-dt*2.5);down.walk=0;
  const n=Math.min(10,Math.floor(count/.57)+1);
  const rise=down.falls<2&&(down===a?revive>=4:count>3.18+level*.34);
  if(rise&&count>=.74){
   down.hp=36;down.st=76;down.down=down.hurt=0;
   down=null;think=1.2;a.x=-.59;b.x=.59;block=0;
   say('Back up!',.64);return
  }
  write('tell',n+(down===a&&down.falls<2?(revive>=4?' · Getting up':' · Tap Jab × '+(4-revive)):' · Knockdown'));
  if(count>=5.56||down.falls===2&&count>1.72)finish(down===a?b:a,'Knockout')
 }
 function step(dt){
  if(down===a&&pressed.has('jab'))revive++;
  burst-=dt;
  jolt=Math.max(0,jolt-dt*.46);flash-=dt;
  if(impact>0){impact-=dt;return}
  if(slow>0){slow-=dt;dt*=.53}
  if(down){recover(dt);return}
  if(breakTime>0){
   breakTime-=dt;
   if(breakTime<=0){say('Round '+round,.69);bell()}
   return
  }
  t+=dt;remaining-=dt;
  if(remaining<=0){
   if(round===3){finish(a.points===b.points?null:a.points>b.points?a:b,'Decision');return}
   round++;remaining=45;breakTime=1.56;warning=null;think=1.35;block=0;a.x=-.615;b.x=.615;
   for(const p of [a,b]){p.st=100;p.hp=Math.min(100,p.hp+14);p.attack=null;p.guard=0}
   bell();say('Corner break · +14 health',1.5);write('tell','');return
  }
  for(const p of [a,b]){
   p.rest-=dt;p.stun-=dt;p.counter-=dt;p.hurt=Math.max(0,p.hurt-5*dt);
   if(!p.attack&&p.rest<0)p.st=Math.min(100,p.st+dt*(p.guard>.5?9:23)*roster[p.id].regen);
   if(p.attack&&p.attack.time>p.attack.total)p.attack=null
  }
  for(const kind of Object.keys(attacks))if(pressed.has(kind)){buffer=kind;bufferTime=.2}
  bufferTime-=dt;
  if(bufferTime>0&&!a.attack&&a.stun<=0){swing(a,buffer);bufferTime=0}
  a.guard+=((held.has('guard')&&!a.attack?1:0)-a.guard)*dt*22;
  const axis=Number(held.has('right'))-Number(held.has('left'));
  a.walk=axis;
  if(a.stun<=0)a.x=clamp(a.x+dt*axis*(a.attack?.57:1.49),-2.21,b.x-.687);
  think-=dt;block-=dt;
  const gap=b.x-a.x;
  if(warning){
   warning.left-=dt;
   if(warning.left<=0){
    swing(b,warning.kind);warning=null;think=1.35-.14*level+Math.random()*.4
   }
  }else if(!b.attack&&think<0&&b.stun<=0&&gap<=1.09&&b.st>23){
   if(Math.random()<.2+level*.06){block=.63;think=.74}
   else{warning={kind:gap>1.01?'cross':['jab','cross','hook'][0|Math.random()*3],left:.52-level*.108};block=0}
  }
  if(!warning&&!b.attack&&block<=0&&a.attack&&a.attack.time===0&&Math.random()<.035+level*.06)block=.32;
  b.guard+=((block>0&&!b.attack?1:0)-b.guard)*dt*20;
  b.walk=b.stun>0||b.attack||warning?0:gap>1.012?-1:gap<.773?1:0;
  b.x=clamp(b.x+dt*b.walk*(.84+.165*level),a.x+.687,2.21);
  for(const p of [a,b]){
   if(!p.attack)continue;
   p.attack.time+=dt;
   if(!p.attack.landed&&p.attack.time>=p.attack.total*.473)hit(p,p===a?b:a)
  }
  write('tell',warning?warning.kind+' incoming · Cover':a.st<10?'Rest to refill stamina':'')
 }
 function render(now,dt){
  const quiet=ui.quiet,time=menu?now:t,small=ui.portrait;
  spray.visible=!quiet&&burst>0;
  if(spray.visible){
   const elapsed=.28-burst;
   spray.children.forEach((drop,i)=>{
    const x=.84+sin(i*3.3)*1.36,y=.3+2.5*(i%5)/4;
    drop.position.set(elapsed*x,.08+y*elapsed-4.9*elapsed*elapsed,elapsed*cos(i*.6));
    const radius=.008*Math.min(1,burst*7);
    drop.scale.set(radius,1.8*radius,radius);drop.rotation.z=-Math.atan2(x,y-9.8*elapsed)
   })
  }
  hero.pose(a,time,menu,quiet);
  if(menu){
   const dz=small?2.62:1.95;
   cam.fov=small?49:33;
   const x=small?0:-.43;
   cam.position.set(x+(quiet?0:.089*cos(now*.49)),small?1.28:1.39,dz);
   cam.lookAt(x,small?1.027:1.397,0)
  }else{
   challenger.pose(b,time,false,quiet);
   const middle=(a.x+b.x)/2;
   const shake=quiet?0:jolt*sin(135*now);
   const fall=down?down.down:0;
   const wide=(b.x-a.x)+1.1+fall*1.28;
   const target=middle+fall*(down===a?-.59:.59);
   const dz=Math.max(3.7,wide/(cam.aspect*.74));
   cam.fov=45;
   cam.position.set(target-.42+shake,1.393+shake,dz);
   cam.lookAt(target,1.041+(small?.072:0)+shake,0);
   for(const [p,id] of [[a,'you'],[b,'cpu']]){
    const meters=$(id).getElementsByTagName('meter');
    meters[0].value=p.hp;meters[1].value=p.st
   }
   $('clock').firstElementChild.textContent='Round '+round;$('clock').lastElementChild.textContent=Math.max(0,Math.ceil(remaining));
   const mine=onlineSide===1?b:a;
   write('power',(mine.power>=100?'Special ready · Hook':'Power '+mine.power+'%'+(onlineSide===null?' · Bout '+(level+1)+'/3':''))+' · Points '+a.points+' / '+b.points)
  }
  cam.updateProjectionMatrix()
 }
 function duel(state,side,first){
  const old=[a,b];
  onlineSide=side;menu=false;challenger.base.visible=true;
  [a,b]=state.players;remaining=state.remaining;round=state.round;t=state.time;
  down=state.down<0?null:state.players[state.down];
  if(first){
   jolt=burst=0;
   [a,b].forEach((p,i)=>{
    const el=$(i?'cpu':'you');
    el.querySelector('b').textContent=roster[p.id].name;
    el.querySelector('small').textContent=(i===side?'You':'Rival')+' · '+(i?'Right':'Left');
   })
  }else{
   if(state.time>0&&state.time>onlineTime){
    const dt=state.time-onlineTime;
    jolt=Math.max(0,jolt-dt*.46);burst-=dt;
   }
   for(const [i,p] of state.players.entries()){
    if(p.hp<old[i].hp){
     tone(166,34,.196,.25,'triangle');jolt=.036;
     burst=.28;spray.position.set(p.x,1.64,.064);spray.scale.x=i?1:-1
    }
   }
  }
  if(down||first)burst=jolt=0;
  onlineTime=t;
  write('tell',down?(side===state.down&&down.falls<2?'Tap Jab × '+Math.max(0,4-state.rise):'Knockdown · '+Math.min(10,Math.floor(state.count/.57)+1)):state.break>0?'Break':'')
 }
 let onlineTime=0;
 return league(ui,'ring',{start,preview,render,step},duel)
}})
