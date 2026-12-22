import {validLook,drivers,decodeLook} from './styles.mjs';
import {heat,validControl,deadline} from './heat.mjs';
import {commands,step} from './course.mjs';

// The host binds inputs to the sending connection and schedules them on a
// single timeline. Reliable, ordered channels carry no position or score data.
// A small lookahead lets guests draw between packets without ever racing past
// the next accepted input. A slow frame catches up in fixed ticks.
const hz=1/step,lead=5,pre=3*hz;
export function session({route,road,seat,size,send,beep,look=7,stage,update,error,clock=()=>performance.now()}){
 const host=seat===0;
 let ready=new Set(),race=null,round=0,phase='lobby',origin,stamp,heard,previous,lastSent;
 let stopped=false,limits=[];
 const legal=n=>Number.isInteger(n)&&n>=0&&n<size;
 const looks=Array(size).fill(7);
 looks[seat]=validLook(look)?look:7;
 const report=()=>stage(phase,race,Array.from(ready),round,looks);
 function arm(n){
  round=n;phase='active';ready.clear();limits=[];
  race=heat(route,size,seat,beep,road,round);
  const names=looks.map(code=>drivers[decodeLook(code).driver][0]);
  race.drivers.forEach((d,i)=>{
   d.look=looks[i];
   const shared=names.indexOf(names[i])!==names.lastIndexOf(names[i]);
   d.tag=names[i]+(shared?' '+String.fromCharCode(65+i):'')
  });
  stamp=previous=lastSent=-pre;heard=clock();origin=heard+3000;
  report();
 }
 function vote(i,preset){
  if(!host||phase==='active'||ready.has(i))return;
  if(validLook(preset))looks[i]=preset;
  ready.add(i);
  send({op:'votes',n:round,v:[...ready],looks:looks.slice()});report();
  if(ready.size===size&&!stopped){
   arm(round+1);send({op:'start',n:round,looks:looks.slice()});
  }
 }
 const hostTick=()=>Math.min(deadline,Math.floor((clock()-origin)*hz/1000));
 function accept(i,c,d){
  if(!host||phase!=='active'||!validControl(c,d)||race.drivers[i].done)return;
  // Gas can be held through the countdown. No early projectiles.
  const t=hostTick();
  if(t<0&&!['boost','reset','brake'].includes(commands[c]))return;
  const hist=limits[i]??=[];
  while(hist.length&&hist[0]<t-hz)hist.shift();
  if(hist.length>=55)return;
  hist.push(t);
  const at=Math.max(0,t+lead);
  if(race.enqueue(at,i,c,d))send({op:'event',n:round,at,i,c,d});
 }
 function receive(m,i){
  if(stopped||!legal(i)||!m||!Number.isInteger(m.n))return;
  if(host){
   if(i===0||m.n!==round)return;
   if(m.op==='ready')vote(i,m.look);
   else if(m.op==='input')accept(i,m.c,m.d);
  }else if(i===0){
   if(phase!=='active'&&((m.op==='start'&&m.n===round+1)||(m.op==='votes'&&m.n===round))&&
     Array.isArray(m.looks)&&m.looks.length===size&&m.looks.every(validLook)){
    m.looks.forEach((v,s)=>{looks[s]=v});
   }
   if(m.op==='start'&&m.n===round+1&&phase!=='active')return arm(m.n);
   if(m.n!==round)return;
   if(m.op==='votes'&&phase!=='active'&&Array.isArray(m.v)&&m.v.length<=size&&m.v.every(legal)){
    ready=new Set(m.v);report();return
   }
   if(phase!=='active')return;
   if(m.op==='event'&&!race.enqueue(m.at,m.i,m.c,m.d))return fail('Race lost sync. Start a fresh room.');
   if(m.op==='clock'&&Number.isInteger(m.t)&&m.t>=stamp&&m.t<=deadline){
    heard=clock();stamp=m.t;
   }
   if(m.op==='finish'&&Number.isInteger(m.t)&&m.t<=deadline&&m.t>=race.tick){
    race.advance(m.t);
    if(!race.done)return fail('Race lost sync. Start a fresh room.');
    finish()
   }
  }
 }
 function finish(){
  phase='results';ready.clear();
  if(host)send({op:'finish',t:race.tick,n:round});
  if(!stopped)report()
 }
 function fail(reason){stopped=true;error(reason)}
 function pump(){
  if(phase!=='active'||stopped)return;
  const age=clock()-heard;
  if(!host&&age>9500)return fail('Lost the host. Open a new room to race again.');
  const t=host?hostTick():Math.max(previous,stamp+Math.min(lead-1,Math.floor(age*hz/1000)));
  if(host&&t-lastSent>=3){lastSent=t;send({op:'clock',n:round,t})}
  if(stopped)return;
  previous=t;
  race.advance(Math.min(t,deadline));
  if(host&&race.done)finish();
  else update(race,t,!host&&age>1200);
 }
 return {
  receive,pump,stop(){stopped=true},
  ready(){if(stopped||phase==='active'||ready.has(seat))return;
   if(host)vote(0,look);else send({op:'ready',n:round,look})},
  key(key,down){
   if(stopped||phase!=='active'||race.me.done)return;
   const c=commands.indexOf(key);
   if(host)accept(0,c,!!down);
   else send({op:'input',n:round,c,d:!!down})
  }
 }
}
