'use strict';
// No client-provided score parameter. Replay fixed-step engines and reconstruct
// community results from bounded, mode-specific events or finish measurements.
// Plausible fabricated events are still possible. These are recreational results.
function check(ok){if(!ok)throw Error('Invalid result')}
function int(n,min,max){check(Number.isSafeInteger(n)&&n>=min&&n<=max);return n}
function list(xs,min,max){check(Array.isArray(xs));int(xs.length,min,max);return xs}
const sum=xs=>xs.reduce((a,b)=>a+b,0);
const bits=(xs,n,max=1)=>list(xs,n,n).map(x=>int(x,0,max));
const clock=(n,age)=>{check(age+2>=n);return n};
function tag(row){
 const [kind,target,x,duck,jump]=list(row,5,5);
 check(['high','body','low'].includes(kind));
 check([target,x,duck,jump].every(Number.isFinite));
 check(Math.abs(target)<=1.12&&Math.abs(x)<=.980001&&duck>=0&&duck<=1&&jump>=0&&jump<=.681);
 return Math.abs(x-target)<=.42&&!(kind==='high'&&duck>.73)&&!(kind==='low'&&jump>.377);
}
async function solo(mode,proof,age){
 const [ticks,pattern,moves]=list(proof,3,3);
 clock(int(ticks,200,144000)/120,age);
 const {Round}=await import('../../assets/shandy/round.mjs');
 const {ThrowRound}=await import('../../assets/shandy/throw.mjs');
 const throwing=mode==='throw';
 const endless=mode==='survival';
 const Game=endless?(await import('../../assets/shandy/survival.mjs')).Survival:throwing?ThrowRound:Round;
 const g=new Game(()=>{});
 g.start(endless?int(pattern,0,4294967295):undefined);
 if(throwing)check(pattern===null);
 else if(!endless){
  check(typeof pattern==='string'&&/^blh[blh]{9}$/.test(pattern));
  for(let i=3;i<12;i+=3)check(new Set(pattern.slice(i,i+3)).size===3&&pattern[i]!==pattern[i-1]);
  g.pattern=[...pattern].map(c=>({b:'body',l:'low',h:'high'})[c]);
 }
 let step=0;
 for(const m of list(moves,1,1500)){
  list(m,2,3);int(m[0],step,ticks-1);
  while(step<m[0]){g.update(1/120);step++}
  check(g.stage!=='finished');
  if(!throwing)g.input(['left','right','jump','duck'][int(m[1],0,3)]);
  else if(m[1]===4)g.hold();
  else if(m[1]===5)g.cancel();
  else {check(m[1]===6&&Number.isFinite(m[2])&&Math.abs(m[2])<=1.12);g.aim(m[2]);g.toss()}
 }
 while(step<ticks){check(g.stage!=='finished');g.update(1/120);step++}
 check(g.stage==='finished');
 return g.points;
}
async function derby(xs,age){
 const {step,finish,newRun}=await import('../../assets/derby/course.mjs');
 const r=newRun();let ticks=0;
 for(const n of list(xs,1,6500)){
  int(n,6,864005);
  const count=Math.floor(n/6),keys=n%6;ticks+=count;
  check(ticks<=144000);clock(ticks/120,age);
  for(let i=0;i<count;i++){check(r.d<finish);step(r,keys%3-1,keys>=3,1/120)}
 }
 check(r.d===finish);
 return Math.round(100*r.time);
}
module.exports=async function judge(b,x,age){
 const mode=b.key.split('.')[1];
 list(x,1,6500);
 const [a,c,d,e,f,g,h]=x;
 let score=0,combo=0;
 switch(b.id){
 case 'bowl-fi-bat':{
  const {plan,hz}=await import('../../assets/cricket/innings.mjs');
  list(x,3,12);let lost=0,runs=0,seconds=0;
  for(const [n,shot] of x.entries()){
   check(lost<3);
   if(shot!==null){
    list(shot,3,3);int(shot[0],0,220);int(shot[1],-100,100);int(shot[2],0,100);
   }
   const result=plan(n,shot);
   if(shot)check(shot[0]<=Math.ceil(hz*result.finish));
   seconds+=1.38+result.finish+1.38;runs+=result.runs;if(result.out)lost++;
  }
  check(lost===3||x.length===12);clock(seconds,age);return runs;
 }
 case 'dandy-shandy':
  if(mode==='duo'){
   clock(8,age);list(x,2,2);int(a,0,1);
   return list(c,12,12).map(tag).filter((hit,i)=>hit===(i<6?!!a:!a)).length;
  }
  if(mode==='trio'){
   clock(12,age);list(x,3,3);int(a,0,2);int(c,0,2);
   return list(d,18,18).map(tag).filter((tag,i)=>{
    const first=(c+Math.floor(i/6))%3;
    return a===(first+(tag?(i%2)*2:1))%3;
   }).length;
  }
  return solo(mode,x,age);
 case 'pushcart':return derby(x,age);
 case 'coaster':{
  const {commands,setup,step,result}=await import('../../assets/coaster/course.mjs');
  list(x,2,2);clock(int(a,1,8100)*step,age);
  const r=setup({route:{id:mode}},()=>{});
  for(const event of list(c,0,1600)){
   list(event,3,3);
   const [tick,cmd,on]=event;
   int(tick,r.steps,a-1);
   while(r.steps<tick){check(!r.done);r.tick(step)}
   r.key(commands[int(cmd,0,commands.length-1)],!!int(on,0,1));
  }
  while(r.steps<a){check(!r.done);r.tick(step)}
  check(r.done&&r.z>=r.end);return result(r);
 }
 case 'punchline':case 'proverb-showdown':case 'passport':case 'yardie':case 'yard-quiz-show':{
  const size=b.id==='yard-quiz-show'?parseInt(mode):b.id==='yardie'?(mode==='yardie'?10:6):5;
  list(x,2,2);check(int(a,0,size)+int(c,0,size)===size);clock(size*.25,age);
  return a;
 }
 case 'river-mumma':
  list(x,2,2);int(a,0,6);int(c,0,3);check(a+c<=6&&(c===3||a+c===6));clock((a+c)*1.5,age);return a;
 case 'island-pickleball':
  list(x,3,3);int(a,11,500);int(c,0,a-2);check(a===11||a-c===2);clock((a+c+d)*.24,age);return int(d,1,500);
 case 'rolling-calf':
  list(x,2,2);int(a,1,600);clock(Math.log1p(.012*a/11)/.012,age);return a*1000+int(c,0,Math.floor(a/3));
 case 'jelly-king':
  clock(60,age);
  for(const order of list(x,1,60)){
   if(!int(order,0,2)){score=Math.max(0,score-25);combo=0}
   else score+=100+(order===2?25:0)+(++combo%3===0?50:0);
  }return score;
 case 'signal-the-plane':{
  clock(60,age);let sent=0;
  for(const turn of list(x,1,100)){
   int(turn,0,5);
   if(turn<2){combo=0;score=Math.max(0,score-10*turn);continue}
   combo=turn>=4?combo+1:0;
   score+=(combo?100:45)+(combo&&combo%3===0?50:0)+25*(turn%2);sent++;
  }check(sent<=30);return score;
 }
 case 'taxi':{
  list(x,7,7);const [route,shift]=mode.split('-');
  const fare=({kingston:150,coast:180,hills:200,west:210,east:175})[route]+(shift==='sunset'?50:0);
  clock(25,age);check(int(a,0,32*fare)%fare===0&&int(c,0,8)*4<=a/fare+8);
  check([0,500].includes(d)&&[0,200].includes(f)&&int(e,0,4500)%150===0);
  return a+c*100+d+e+f-int(g,0,20000)-int(h,0,20000);
 }
 case 'last-bus':list(x,2,2);check(c===0);return int(a,6,500);
 case 'yeng-yeng':clock(12,age);return sum(list(x,3,3).map(fee=>int(fee,320,810)));
 case 'river-boss':clock(6,age);return sum(bits(x,4,5));
 case 'bobsled':{
  list(x,3,3);int(a,850,90000);int(c,700,90000);int(d,700,90000);
  const time=a+c+d;clock(time/100,age);check(time>=2790);return time;
 }
 case 'fight-night':clock(6,age);return sum(list(x,1,80).map(v=>int(v,1,90)))<=400?sum(x):0;
 case 'sheriff':{
  list(x,2,2);list(a,0,18);clock(a.length*.4,age);
  return sum(a.map(v=>int(v,100,325)))+int(c,0,1)*600;
 }
 case 'baton-dash':
  list(x,2,2);bits(c,3,2);clock(int(a,1500,120000)/100,age);return a;
 case 'patty':
  clock(x.length*.6,age);
  for(const pts of list(x,1,2400)){check([10,15,20,25,30,40,45,55,60,65,75,80,90,110,130,150].includes(pts));score+=pts}
  return score;
 case 'fishing':
  if(mode==='work'){
   list(x,4,4);clock(5,age);
   return sum(x.slice(0,3).map(net=>{check(int(net,-6000,10000)%50===0);return net}))+int(e,0,1)*900;
  }
  list(x,2,2);int(c,1,mode==='marlin'?2:3);return int(a,mode==='marlin'?228:28,mode==='marlin'?286:70);
 case 'riddim':
  for(const [i,v] of list(x,1,8).entries()){score+=(i+3)*10+50*int(v,0,1)}
  clock(x.length*1.5,age);return score;
 case 'toll':{
  const checks=mode==='t2'?3:5,tolls=checks===3?1:2;
  list(x,5,5);int(a,0,checks);int(c,0,checks-a);int(d,0,c);int(e,0,Math.min(tolls,c-d));
  const seconds=int(f,0,{north:65,t1:72,t2:40}[mode]);
  clock(({north:65,t1:72,t2:40}[mode])-seconds-1,age);
  const cash=1600-100*tolls+150*a-150*c-500*d-50*e;check(cash>=0);
  return cash+seconds*12;
 }
 case 'marbles':{
  let left=7;
  for(const n of bits(x,5,7)){check(n<=left);left=left-n||7;score+=n}return score;
 }
 case 'domino':list(x,3,3);check(a===2);int(c,0,1);return int(d,2+c,200);
 case 'shine':
  return sum(bits(x,3,100).map((v,i)=>v<80+i*5?0:100+50*i+2*(v-80-i*5)+(v===100?20:0)));
 case 'lunch':
  list(x,2,2);clock(60-2*int(c,0,30),age);
  for(const [i,clean] of list(a,1,150).entries()){
   if(!int(clean,0,1))combo=0;
   score+=10*(i<3?2:i<7?3:4)*Math.min(4,1+Math.floor(combo/3));combo+=clean;
  }return score;
 case 'driving':
  list(x,4,4);check(a%5===0&&int(a,0,75)<=75);clock(4,age);
  return a+5*(int(c,0,3)+int(d,0,1)+int(e,0,1));
 case 'market-rush':return list(x,1,6).reduce((s,v)=>s+100+int(v,0,1)*25,0);
 case 'potholes':{
  let tyres=3;clock(x.length*.55,age);
  for(const [i,v] of list(x,3,26).entries()){
   check(tyres>0);
   if(!int(v,0,2)){tyres--;combo=0;continue}
   score+=50+Math.min(10,++combo)*10;
   if(v===2){check(i%5===2);if(tyres===3)score+=150;else tyres++}
  }
  check(tyres===0||x.length===26);return score;
 }
 case 'tax':{
  list(x,3,3);const sizes=[2,3,3,5,6,7];int(a,0,6);int(c,0,a===6?0:sizes[a]-1);int(d,0,a===6?35:0);
  return a*50+10*(sum(sizes.slice(0,a))+c+d);
 }
 case 'bank':list(x,3,3);int(a,0,3);int(c,0,a===3?360:0);clock(36-c/10-2*int(d,0,18),age);return a*100+c;
 default:throw Error();
 }
};
