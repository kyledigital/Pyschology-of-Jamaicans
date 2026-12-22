import {setup,step,commands} from './course.mjs';

export const colours=['Gold','Blue','Red'];
export const deadline=Math.round(90/step);
export const validControl=(cmd,down)=>Number.isInteger(cmd)&&cmd>=0&&cmd<commands.length&&typeof down==='boolean';
const lanes=['left','centre','right'];

// Room peers run the same course at 90 Hz. Only seat-bound input events and
// clock ticks cross the wire. Positions, hits and places are never accepted.
export function heat(route,size,local,beep=()=>{},road,round=1){
 if(!['hills','coast'].includes(route.id)||![2,3].includes(size))throw Error('Unknown course');
 let tick=0,finished=false;
 const fruit=[],queue=[];
 const drivers=Array.from({length:size},(_,seat)=>{
  const signal=sound=>{if(local===seat)beep(sound)};
  const d=setup({route,road,online:true,seat,tag:colours[seat]},signal);
  // Cycle grid positions on rematches. Colours always stay with the same player.
  d.x=d.lane=(size===2?[-1,1]:[-1,0,1])[(seat+round-1)%size];
  d.stun=d.v=0;
  d.projectiles=fruit;
  d.fling=volley=>fire(d,volley);
  d.flash=(text,sound='ding',seconds=1.35)=>{
   d.notice=text;d.until=d.elapsed+seconds;signal(sound);
  };
  const cue=d.cue;
  d.cue=()=>{
   const incoming=fruit.find(f=>f.to===seat);
   if(incoming){
    if(d.guard||d.shield)return 'Coconut incoming · Protected';
    const locked=fruit.find(f=>f.to===seat&&d.lane===f.lane);
    return !locked?'Hold this lane!':drivers[locked.from].tag+' fired! Leave '+lanes[locked.lane+1]+' lane';
   }
   if(d.elapsed<d.until)return d.notice;
   return cue();
  };
  return d;
 });
 for(const d of drivers)d.others=drivers.filter(other=>other!==d);

 function fire(d,volley){
  const rivals=d.others.filter(o=>!o.done).sort((a,b)=>Math.abs(a.z-d.z)-Math.abs(b.z-d.z));
  if(!rivals.length)return;
  const target=rivals.find(o=>o.z>=d.z)||rivals[0];
  if(!volley)d.reload=4;
  function launch(o,duration){
   fruit.push({from:d.seat,to:o.seat,lane:o.lane,progress:0,launch:tick,duration});
   o.flash('Mind di coconut!','warning',.6);
  }
  launch(target,130);
  if(volley)launch(rivals.find(o=>o!==target)||target,163);
  d.flash((volley?'Double coconut!':target.z<d.z?'Back shot at ':'Fling at ')+(volley?'':target.tag),'throw',.95);
 }
 function resolve(f){
  const d=drivers[f.to],source=drivers[f.from];
  if(d.done)return;
  const dodged=d.air>1.42||Math.abs(d.x-f.lane)>.48;
  if(dodged||d.guard||d.shield||d.stun>0){
   const shield=!dodged&&!d.guard&&d.shield;
   if(shield)d.shield=0;
   d.defences++;
   d.flash(dodged?'Sweet dodge!':d.guard?'Nanny block it!':shield?'Dasheen block it!':'Still rolling!');
   source.flash(d.tag+(dodged?' dodged it!':' blocked it!'));
  }else{
   source.shots++;
   d.stun=.7;d.impact=.4;d.speed*=.61;
   d.flash(source.tag+' catch yuh!','thud');
   source.flash('Bap! Hit '+d.tag,'coin');
  }
 }
 function advance(until){
  while(!finished&&tick<until){
   while(queue.length&&queue[0].at===tick){
    const {seat,cmd,down}=queue.shift();
    drivers[seat].key(commands[cmd],down);
   }
   tick++;
   for(const d of drivers){
    if(d.done)continue;
    d.tick(step);
    d.stun=Math.max(0,d.stun-step);
    d.v=d.speed;
    if(d.done&&d.z>=d.end)d.finish=tick;
   }
   for(let i=0;i<fruit.length;){
    const f=fruit[i];f.progress=(tick-f.launch)/f.duration;
    if(f.progress>=1||drivers[f.to].done){resolve(f);fruit.splice(i,1)}
    else i++;
   }
   finished=tick>=deadline||drivers.every(d=>d.done);
  }
 }
 function place(d){
  return 1+drivers.filter(o=>o!==d&&(d.finish?o.finish<d.finish:o.finish||o.z>d.z)).length
 }
 function enqueue(at,seat,cmd,down){
  if(!Number.isInteger(at)||at<tick||at>deadline||at<(queue.at(-1)?.at??0)||
     !Number.isInteger(seat)||!drivers[seat]||!validControl(cmd,down)||queue.length>=240)return false;
  queue.push({at,seat,cmd,down});return true;
 }
 return {drivers,me:drivers[local],enqueue,advance,place,get tick(){return tick},get done(){return finished},
  standings:()=>drivers.slice().sort((a,b)=>place(a)-place(b)).map(d=>({
   seat:d.seat,rank:place(d),time:d.finish?(d.finish*step).toFixed(2):null,shots:d.shots,blocks:d.defences,
   left:Math.max(0,Math.ceil(d.end-d.z))
  }))};
}
