// Run with node --test server/legends/check.cjs. No live service or saved scores.
'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {games,boards,displayName}=require('../../assets/legends/boards');
const judge=require('./judge'),{service}=require('../../api/yard-legends');
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'../..');
test('public names are filtered without blocking ordinary names',()=>{
 for(const t of ['ASS','A S S','A-s-s','áss','fUk','BumboClaat','BOMBOCLAAT','A','Al','Æx','ßa','A1Z','ab\u200cc','<script>','www.me','a'.repeat(33),null])assert.equal(displayName(t),null,t);
 for(const t of ['Cassie','Ann-Marie','O’Neil','Déjà Vu','Lee','Mia Thomas','K Doe',"Shanice O'Connor",'Léa','A'.repeat(32)])assert.ok(displayName(t),t);
});
test('all cabinets, local artwork and result scripts are connected',()=>{
 for(const [id,g] of Object.entries(games)){
  assert.ok(g.modes.length>0);
  assert.ok(fs.existsSync(path.join(root,g.art)));
  const page=fs.readFileSync(path.join(root,g.path.split(/[?#]/)[0]),'utf8');
  assert.ok(page.includes('entry.js" data-game="'+id+'"'));
  assert.ok(page.includes('/assets/legends/common.js'));
  assert.equal(page.split('/assets/legends/menu.js" data-board="'+id+'"').length,2,id);
  assert.ok(page.includes('/assets/legends/menu.css'));
 }
});
test('fixed-step scoring must replay to the exact finish',async()=>{
 const {Round}=await import('../../assets/shandy/round.js'),{ThrowRound}=await import('../../assets/shandy/throw.js');
 for(const C of [Round,ThrowRound]){
  let ticks=0,moves=[];
  const g=new C(()=>{});g.start();
  for(;ticks<7000&&g.stage!=='finished';ticks++){
   if(g.stage==='wind'&&!g.throwing&&g.clock===0){const k=g.kind==='low'?2:g.kind==='high'?3:g.spot===0?0:g.spot*g.side===-1?1:0;
    moves.push([ticks,k]);g.input(['left','right','jump','duck'][k])}
   if(g.stage==='aim'){moves.push([ticks,4],[ticks,6,g.x]);g.hold();g.aim(g.x);g.toss()}
   g.update(1/120);
  }
  const b=boards['dandy-shandy.'+(g.throwing?'throw':'dodge')],pattern=g.throwing?null:g.pattern.map(k=>k[0]).join('');
  assert.equal(g.stage,'finished');assert.ok(g.points>0);
  assert.equal(await judge(b,[ticks,pattern,moves],80),g.points);
  await assert.rejects(judge(b,[ticks-1,pattern,moves],80));
  await assert.rejects(judge(b,[ticks,pattern,moves],1));
 }
 const {newRun,finish,step}=await import('../../assets/derby/course.js');
 const r=newRun();let ticks=0;
 while(r.d<finish&&ticks<60000){step(r,0,false,1/120);ticks++}
 assert.equal(await judge(boards.pushcart,[ticks*6+1],600),Math.round(r.time*100));
 await assert.rejects(judge(boards.pushcart,[(ticks-1)*6+1],600));
});
test('Survival keeps increasing pace, crosses doubles and replays until the third hit',async()=>{
 const {Survival}=await import('../../assets/shandy/survival.mjs');
 const board=boards['dandy-shandy.survival'];
 const positions=new Set();
 for(let seed=0;seed<32;seed++){
  let ticks=0,misses=0,first,decoy,velocity=1,round=0;
  const moves=[];
  const g=new Survival(k=>{
   if(k==='hit')misses++;
   if(k==='wind'&&g.pumping)decoy=[g.wing,g.kind];
   if(k==='clear'){
    const base=100+(g.skill?50:0)+(g.near?25:0)+Math.min(5,g.streak-1)*10;
    assert.equal(g.gained,base+(g.streak%5===0?100:0)+(g.trick?50:0)+(g.part===2?100:0));
   }
   if(k!=='release')return;
   assert.equal(g.speed,1+Math.floor((g.number-1)/3));
   if(g.number%3===1&&round!==g.number)assert.ok(g.flight<velocity);
   round=g.number;velocity=g.flight;
   if(g.number>3)assert.equal(Math.abs(g.wing),1);
   if(g.trick){
    positions.add(g.number%3);
    assert.equal(g.wing,-decoy[0]);assert.notEqual(g.kind,decoy[1]);
   }
   if(g.part===1)first=[g.number,g.side,g.wing,g.kind];
   if(g.part===2){
    assert.deepEqual([g.number,g.side,-g.wing],first.slice(0,3));
    assert.notEqual(g.kind,first[3]);
   }
  });
  g.start(seed);
  for(;ticks<20000&&g.stage!=='finished';ticks++){
   if(g.number<=18&&g.stage==='flight'&&!g.action&&g.clock-g.wind>=.15){
    const k=g.kind==='low'?2:g.kind==='high'?3:g.spot*g.side===1?0:1;
    g.input(['left','right','jump','duck'][k]);moves.push([ticks,k]);
   }
   g.update(1/120);
  }
  assert.equal(g.stage,'finished');assert.equal(misses,3);assert.equal(g.lives,0);
  assert.equal(g.longest,22);assert.equal(g.pairs,4);assert.equal(g.reads,5);
  assert.equal(await judge(board,[ticks,seed,moves],ticks/120),g.points);
  await assert.rejects(judge(board,[ticks-1,seed,moves],ticks/120));
  await assert.rejects(judge(board,[ticks,-1,moves],ticks/120));
  g.start(seed);assert.equal(g.points,0);assert.equal(g.lives,3);assert.equal(g.wing,0);
 }
 assert.equal(positions.size,3);
});
test('a finished zero-point round is scored, then excluded from posting',async()=>{
 const {Round}=await import('../../assets/shandy/round.js');
 const game=new Round(()=>{});game.start();game.input('duck');
 let ticks=0;
 while(game.stage!=='finished'&&ticks<1500){game.update(1/120);ticks++}
 const proof=[ticks,game.pattern.map(k=>k[0]).join(''),[[0,3]]];
 assert.equal(game.points,0);
 assert.equal(await judge(boards['dandy-shandy.dodge'],proof,ticks/120),0);
});
test('every mode has a working scoring rule and rejects a bare total',async()=>{
 const examples={
  'bowl-fi-bat':[[[135,0,98],null,null,null,null,null],6],
  'dandy-shandy.duo':[[1,Array(12).fill(['body',0,0,0,0])],6],
  'dandy-shandy.trio':[[2,0,Array(18).fill(['low',0,0,0,.55])],6],
  'island-pickleball':[[11,6,12],12],'rolling-calf':[[433,2],433002],
  'river-mumma':[[4,2],4],'jelly-king':[[1,2,1,0],350],
  'signal-the-plane':[[4,4,5,1],365],taxi:[[0,0,500,0,200,210,0],490],
  'last-bus':[[16,0],16],'yeng-yeng':[[411,346,420],1177],
  'river-boss':[[4,5,3,3],15],bobsled:[[1800,1200,1400],4400],
  'fight-night':[[30,30,40],100],sheriff:[[[170,220],0],390],
  'baton-dash':[[3211,[1,2,2]],3211],patty:[[10,25,30,15],80],
  'fishing.work':[[500,1000,300,1],2700],'fishing.marlin':[[242,2],242],
  'fishing.release':[[37,2],37],riddim:[[1,1,0],220],
  toll:[[2,0,0,0,5],1760],'toll.t2':[[2,0,0,0,5],1860],
  marbles:[[2,2,2,1,1],8],domino:[[2,1,3],3],shine:[[100,100,100],600],
  lunch:[[[1,1,1,1],0],120],driving:[[75,3,1,1],100],'market-rush':[[1,0,1,0],450],
  potholes:[[1,1,2,0,0,0],360],tax:[[6,0,12],680],bank:[[3,22,1],322]
 };
 for(const b of Object.values(boards)){
  await assert.rejects(judge(b,[999999999],100));
  if(b.id==='coaster')continue;
  if(['dandy-shandy.dodge','dandy-shandy.throw','dandy-shandy.survival','pushcart'].includes(b.key))continue;
  const size=b.id==='yardie'?(b.key==='yardie.yardie'?10:6):b.id==='yard-quiz-show'?parseInt(b.key.split('.')[1]):5;
  const [proof,expected]=examples[b.key]||examples[b.id]||(b.unit==='right'&&[[size,0],size]);
  assert.equal(await judge(b,proof,1000),expected,b.key);
 }
});
test('API fails closed on invalid names, extra fields, game swaps and stale tickets',async()=>{
 const api=service(async args=>{assert.equal(args.p_merit,5);return {all:{},weekly:{}}},'s'.repeat(48));
 async function call(body){let res={setHeader(){},end(x){return {status:this.statusCode,...JSON.parse(x)}}};return api({headers:{'content-type':'application/json'},method:'POST',body},res)}
 const {ticket}=await call({action:'start',game:'punchline'});
 const data={ticket,key:'punchline',action:'post',name:'Tester',player:'b'.repeat(48),proof:[5,0]};
 assert.equal((await call(data)).status,200);
 for(const change of [{name:'ASS'},{score:42},{key:'bank'},{proof:[99,0]},{proof:[4,2]},{ticket:'0'+ticket.slice(1)}])assert.notEqual((await call({...data,...change})).status,200);
});

test('Coaster and both handcart courses replay, including two pickups and breakfast',async()=>{
 const {setup,step,result,commands}=await import('../../assets/coaster/course.mjs');
 for(const id of ['kingston','hills','coast']){
  const r=setup({route:{id}},()=>{}),b=boards['coaster.'+id],events=[];
  function press(key,on=1){events.push([r.steps,commands.indexOf(key),on]);r.key(key,!!on)}
  if(id!=='kingston')press('boost');
  while(!r.done&&r.steps<=8100){
   if(id==='kingston'){
    if(!r.hold&&!r.auto&&r.cue().startsWith('Tap')){press('brake');press('brake',0)}
   }else{
    if(r.ackee&&r.z<80&&r.lane===0)press('left');
    if(r.throwable)press('fruit');
   }
   r.tick(step)
  }
  if(id==='kingston')assert.equal(r.seats,4);else assert.ok(r.pairs>=1);
  assert(r.z>=r.end);
  assert.equal(await judge(b,[r.steps,events],90),result(r));
  await assert.rejects(judge(b,[r.steps-1,events],90));
  await assert.rejects(judge(b,[r.steps,events],1));
 }
});
test('passes bind round tickets to a session and filter private fields',async()=>{
 const fake=async({payload:p})=>p.action==='save'?{saved:true}:{ok:true};
 const api=service(fake,'s'.repeat(48));
 async function call(body,cookie=''){
  let set='';
  const res={setHeader(k,v){if(k==='Set-Cookie')set=v},end(x){return {status:this.statusCode,...JSON.parse(x),set}}};
  return api({headers:{'content-type':'application/json',cookie},method:'POST',body},res)
 }
 const {set,code}=await call({action:'create',name:'Tester'});
 assert.ok(set.includes('HttpOnly')&&set.includes('Secure')&&set.includes('SameSite=Strict'));
 assert.ok(code.length===39&&!set.includes(code));
 const cookie=set.split(';')[0];
 const {ticket,sync}=await call({action:'start',game:'punchline'},cookie);
 assert.ok(sync);
 const body={action:'save',ticket,key:'punchline',proof:[5,0]};
 assert((await call(body,cookie)).saved);
 assert.equal((await call(body)).status,400);
 assert.equal((await call({...body,score:1},cookie)).status,400);
 const other=(await call({action:'create',name:'Second'})).set.split(';')[0];
 assert.equal((await call(body,other)).status,403);
 assert.equal((await call({action:'create',name:'ASS'})).status,422);
 assert.equal((await call({action:'profile',email:'none'},cookie)).status,400);
});

test('Nanny’s Guard, mango counterplay, coconut cooldown, pepper speed and one-hit shields',async()=>{
 const {setup,step}=await import('../../assets/coaster/course.mjs');
 const r=setup({route:{id:'coast'}},()=>{});
 const tick=n=>{for(let i=0;i<n;i++)r.tick(step)};
 const use=item=>{r.throwable=item;r.key('fruit',true)};
 const attack=()=>{r.alert={source:r.others[0],left:.005,lane:r.lane};tick(1)};
 use('Guard');attack();assert(r.guard>5&&r.defences===1&&!r.impact);
 r.holes.unshift({lane:0,z:0});tick(1);assert.equal(r.smooth,100);
 tick(540);assert.equal(r.guard,0);
 use('Dasheen');attack();assert.equal(r.shield,0);assert.equal(r.impact,0);
 attack();assert(r.impact>0);
 r.key('fire',true);tick(65);const count=r.shots;assert.equal(count,1);
 r.key('fire',true);assert(!r.shot);
 use('Coconut');tick(65);assert.equal(r.shots,3);
 use('Pepper');r.holes=[];tick(135);assert(r.speed>30);
});
