// The match authority takes controls only. Both clients see the same clock and result.
import {spawn,drive,earn,meals,cars,position} from './route.js';
import {roster,attacks,fresh} from './boxers.js';
export const actions={ring:['left','right','guard','jab','cross','hook'],ride:['left','right','gas','brake','stunt','kick']};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),dt=1/90,noop=()=>{};
export function match(game,choices){
 const ride=game==='ride',carsOnRoad=ride?cars():[];
 const players=choices.map((id,i)=>{
  if(!ride)return fresh(id,i?.58:-.58);
  const p=spawn(choices[0]);
  // Stagger the riders across the starting line, equidistant from the bag.
  p.x+=(i?3.55:1.45)*Math.cos(p.a);p.z+=(i?3.55:1.45)*Math.sin(p.a);
  return p
 });
 const inputs=players.map(()=>({held:new Set(),pressed:new Set(),last:0}));
 const state={players,round:1,remaining:ride?120:45,down:-1,count:0,rise:0,wait:3,time:0,break:0,events:[null,null],result:null};
 let stamp=0,elapsed=0,acc=0;
 function notify(i,text){state.events[i]={id:++stamp,text}}
 function controls(i,mask){
  if(!Number.isInteger(mask)||mask<0||mask>63||state.result)return;
  const p=inputs[i];
  actions[game].forEach((a,k)=>{
   if(mask&(1<<k)){if(!p.held.has(a))p.pressed.add(a);p.held.add(a)}
   else p.held.delete(a)
  });p.last=elapsed
 }
 function end(i,reason){state.result={winner:i,reason}}
 function race(){
  const [a,b]=players;
  carsOnRoad.forEach(v=>position(v,state.time));
  players.forEach((p,i)=>{
   const {held,pressed}=inputs[i];
   if(!drive(p,dt,held,pressed,carsOnRoad,text=>notify(i,text),noop))return;
   if(!p.picked){p.picked=true;p.age=0;notify(i,'Bag secured');return}
   const fee=earn(p);
   p.idx=(p.idx+1)%meals.length;p.damage=p.bonus=p.chain=0;
   notify(i,'Drop '+p.done+' · +J$'+fee)
  });
  if(state.remaining<=0){
   const diff=a.done-b.done||a.total-b.total;
   end(diff===0?-1:diff>0?0:1,a.done===b.done&&diff?'Earnings tiebreak':'Time up')
  }
 }
 function punch(p,i,kind){
  const move=attacks[kind];
  if(p.st<move.cost){notify(i,'Catch your breath');return}
  const special=kind==='hook'&&p.power>=100;
  p.attack={kind,total:move.time/roster[p.id].speed,time:0,landed:false,special,counter:p.counter>0};
  if(special)p.power=0;
  p.st-=move.cost;p.rest=.29;p.counter=0;p.guard=0
 }
 function recover(){
  const i=state.down,p=players[i];
  state.count+=dt;p.down=Math.min(1,state.count/.56);
  if(inputs[i].pressed.has('jab'))state.rise++;
  if(p.falls===1&&state.rise>=4&&state.count>=.74){
   p.hp=36;p.st=76;p.down=p.hurt=0;
   state.down=-1;state.rise=0;players[0].x=-.59;players[1].x=.59;state.break=.8;
   notify(0,'Back up!');notify(1,'Back up!');return
  }
  if(state.count>=(p.falls>1?1.72:5.56))end(1-i,'Knockout')
 }
 function box(){
  const [a,b]=players;
  if(state.remaining<=0){
   if(state.round===3){end(a.points===b.points?-1:a.points>b.points?0:1,'Decision');return}
   state.round++;state.remaining=45;state.break=1.56;
   players.forEach((p,i)=>{p.x=i?.58:-.58;p.st=100;p.hp=Math.min(100,p.hp+14);p.guard=0;p.attack=p.buffer=null;notify(i,'Corner break · +14 health')});return
  }
  players.forEach((p,i)=>{
   const {held,pressed}=inputs[i];
   p.rest-=dt;p.stun-=dt;p.counter-=dt;p.hurt=Math.max(0,p.hurt-5*dt);
   if(!p.attack&&p.rest<0)p.st=Math.min(100,p.st+dt*(p.guard>.5?9:23)*roster[p.id].regen);
   if(p.attack&&p.attack.time>p.attack.total)p.attack=null;
   for(const k of Object.keys(attacks))if(pressed.has(k)){p.buffer=k;p.until=state.time+.2}
   if(p.buffer&&p.until>=state.time&&!p.attack&&p.stun<=0){punch(p,i,p.buffer);p.buffer=null}
   p.guard+=((held.has('guard')&&!p.attack?1:0)-p.guard)*dt*22;
   p.walk=p.stun>0?0:Number(held.has('right'))-Number(held.has('left'));
   p.x=clamp(p.x+dt*p.walk*(p.attack?.57:1.49),-2.21,2.21);
   if(p.attack)p.attack.time+=dt
  });
  if(b.x-a.x<.687){a.x=clamp((a.x+b.x-.687)/2,-2.21,1.523);b.x=a.x+.687}
  // Resolve both contacts from the same tick before clearing either arm.
  const due=players.map(p=>p.attack&&!p.attack.landed&&p.attack.time>=p.attack.total*.473?p.attack:null);
  const gap=b.x-a.x;
  due.forEach((atk,i)=>{
   if(!atk)return;
   const {kind,special,counter}=atk,p=players[i],q=players[1-i],move=attacks[kind];
   atk.landed=true;
   if(gap>move.range){notify(i,'Step closer');return}
   if(q.guard>.54&&q.st>5){
    q.st=Math.max(0,q.st-8);q.counter=.83;q.power=Math.min(100,q.power+10);
    notify(i,'Blocked');notify(1-i,'Covered · Counter!');return
   }
   p.chain=state.time-p.lastTime<1.21&&kind!==p.lastKind?p.chain+1:1;p.lastTime=state.time;p.lastKind=kind;
   const dmg=Math.round((special?34:move.hp)*roster[p.id].punch*(counter?1.45:1)*(1+.09*Math.min(3,p.chain-1)));
   q.hp=Math.max(0,q.hp-dmg);q.hurt=1;p.points+=dmg;
   p.power=clamp(p.power+(special?0:12)+3*p.chain,0,100);
   q.x=clamp(q.x+(i?-1:1)*(kind==='jab'?.047:.125),-2.21,2.21);q.stun=kind==='jab'?.05:.124;
   if(q.attack&&!q.attack.landed&&kind!=='jab')q.attack=null;
   if(special||counter||p.chain>1)notify(i,special?'Kingston special!':counter?'Counter!':p.chain+' hit combo')
  });
  if(!a.hp&&!b.hp){end(-1,'Double knockout');return}
  if(!a.hp||!b.hp){
   state.down=a.hp?1:0;state.count=state.rise=0;
   const fallen=players[state.down];fallen.falls++;
   const dx=clamp(fallen.x,-1.41,1.41)-fallen.x;
   players.forEach((p,i)=>{p.walk=0;p.attack=p.buffer=null;p.x=clamp(p.x+dx+(p===fallen?0:i?.3:-.3),-2.28,2.28);notify(i,p===fallen?'Down!':'Knockdown!')})
  }
 }
 function tick(){
  elapsed+=dt;
  inputs.forEach(p=>{if(elapsed-p.last>.8)p.held.clear()});
  if(state.wait>0)state.wait=Math.max(0,state.wait-dt);
  else if(state.break>0)state.break=Math.max(0,state.break-dt);
  else if(state.down!==-1)recover();
  else{
   state.time+=dt;state.remaining=Math.max(0,state.remaining-dt);
   if(ride)race();else box()
  }
  inputs.forEach(p=>p.pressed.clear())
 }
 return {state,controls,advance(seconds){
  acc+=seconds;
  while(acc>=dt&&!state.result){tick();acc-=dt}
  return state
 }}
}
