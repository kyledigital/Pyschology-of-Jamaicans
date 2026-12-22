// node --test server/legends/handcart-check.cjs
// In-memory ordered links and a manual clock exercise the real room simulation.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
let heat, deadline, commands, session;
test.before(async () => {
  ({heat,deadline}=await import('../../assets/coaster/heat.mjs'));
  ({commands}=await import('../../assets/coaster/course.mjs'));
  ({session}=await import('../../assets/coaster/link-race.mjs'));
});
function key(race,tick,seat,action,down=true){
  assert.ok(race.enqueue(tick,seat,commands.indexOf(action),down));
}
for(const id of ['coast','hills'])for(const size of [2,3]){
  test(id+' · '+size+' carts agree on finish order and hits at different frame rates',()=>{
    const views=Array.from({length:size},(_,seat)=>{
      const race=heat({id},size,seat);
      assert.equal(race.me,race.drivers[seat]);
      assert.equal(race.me.others.length,size-1);
      key(race,0,0,'boost');
      key(race,30,1,'fire');
      key(race,400,0,'fire');
      key(race,570,1,'left');
      key(race,660,1,'right');
      key(race,1000,1,'fire');
      while(!race.done && race.tick<deadline)race.advance(race.tick+[1,13,127][seat]);
      assert.ok(race.done);
      const rows=race.standings();
      assert.equal(rows[0].seat,0);
      assert.deepEqual(rows.map(r=>r.rank),size===3?[1,2,3]:[1,2]);
      assert.ok(rows.every(r=>Number(r.time)>0 && r.left===0));
      assert.ok(rows.every((r,i)=>!i || Number(rows[i-1].time)<=Number(r.time)));
      assert.equal(rows.reduce((sum,r)=>sum+r.shots,0),3);
      return rows;
    });
    for(const view of views)assert.deepEqual(view,views[0]);
  });
}

test('the last finisher stays ahead of timed-out players',()=>{
  const race=heat({id:'coast'},3,1);
  key(race,0,2,'brake');
  key(race,0,1,'boost');
  race.advance(deadline);
  assert.equal(race.tick,deadline);
  assert.ok(race.done);
  const [first,second,dnf]=race.standings();
  assert.ok(first.time && second.time);
  assert.equal(dnf.seat,2);
  assert.equal(dnf.time,null);
  assert.equal(dnf.rank,3);
  assert.ok(dnf.left>0);
});

test('one coconut hits, another cannot fire during cooldown, lane changes dodge',()=>{
  for(const dodge of [true,false]){
    const race=heat({id:'hills'},2,1),[attacker,target]=race.drivers;
    key(race,0,0,'fire');
    key(race,5,0,'fire');
    race.advance(10);
    assert.equal(target.projectiles.length,1);
    const shot=target.projectiles[0];
    assert.equal(shot.to,1);
    assert.equal(shot.lane,target.lane);
    if(dodge)key(race,10,1,'left');
    race.advance(shot.duration-1);
    assert.equal(attacker.shots,0);
    race.advance(shot.duration);
    assert.equal(target.projectiles.length,0);
    assert.equal(target.defences,dodge?1:0);
    assert.equal(attacker.shots,dodge?0:1);
    assert.equal(target.stun>0,!dodge);
    if(!dodge)assert.ok(target.speed<attacker.speed);
    key(race,370,0,'fire');
    race.advance(371);
    assert.equal(target.projectiles.length,1);
  }
});

test('double coconut targets both other carts, respecting shields and guard',()=>{
  const race=heat({id:'coast'},3,2),[a,b,c]=race.drivers;
  a.throwable='Coconut';b.throwable='Dasheen';c.throwable='Guard';
  for(const d of race.drivers)key(race,0,d.seat,'fruit');
  race.advance(1);
  assert.deepEqual(a.projectiles.map(f=>f.to).sort(),[1,2]);
  race.advance(200);
  assert.equal(a.shots,0);
  assert.equal(b.defences,1);
  assert.equal(c.defences,1);
  assert.equal(b.shield,0);
  assert.ok(c.guard>0);
  assert.equal(a.projectiles.length,0);
});
test('in a duel, Dasheen stops one coconut and the second still lands',()=>{
  const race=heat({id:'hills'},2,1),[a,b]=race.drivers;
  a.throwable='Coconut';b.throwable='Dasheen';
  key(race,0,0,'fruit');key(race,0,1,'fruit');
  race.advance(1);
  assert.deepEqual(a.projectiles.map(f=>f.to),[1,1]);
  race.advance(200);
  assert.equal(b.defences,1);
  assert.equal(a.shots,1);
  assert.equal(b.shield,0);
});

// A host is connected to each guest. The queue can delay delivery, never reorder.
function room(size){
  let now=0;
  const pending=[],errors=[];
  const states=Array.from({length:size},()=>({}));
  const peers=states.map((state,seat)=>session({
    route:{id:'coast'},seat,size,look:107+seat*501,clock:()=>now,
    send(data){pending.push({seat,data:structuredClone(data)})},
    stage(phase,race,votes,n){Object.assign(state,{phase,race,votes,n})},
    update(race,t,lag){state.lag=lag},
    error(reason){errors.push(reason)}
  }));
  function deliver(){
    while(pending.length){
      const {seat,data}=pending.shift();
      if(seat===0)for(const guest of peers.slice(1))guest.receive(data,0);
      else peers[0].receive(data,seat);
    }
  }
  function frame(dt,delayed=false){
    now+=dt;peers[0].pump();
    if(!delayed)deliver();
    for(const guest of peers.slice(1))guest.pump();
  }
  return {states,peers,deliver,errors,frame};
}
for(const size of [2,3]){
  test(size+' carts need every ready vote, agree after delays and start a clean rematch',()=>{
    const {states,peers,deliver,frame,errors}=room(size);
    const [host,guest]=peers;
    for(const p of peers.slice(1)){p.ready();p.ready()}
    deliver();
    assert.equal(states[0].phase,'lobby');
    assert.equal(states[0].votes.length,size-1);
    host.ready();deliver();
    assert.ok(states.every(s=>s.phase==='active' && s.n===1));
    for(const s of states)assert.deepEqual(s.race.drivers.map(d=>d.tag),['Rohan','Nia','Lennox'].slice(0,size));
    assert.ok(states.every(s=>s.race.drivers.every((d,i)=>d.look===107+i*501)));
    guest.key('boost',true);guest.key('fire',true);
    deliver();frame(2600);
    assert.ok(states.every(s=>s.race.tick===0));
    frame(600);
    for(const {race} of states){
      assert.ok(race.drivers[1].boost);
      assert.equal(race.me.projectiles.length,0);
    }
    guest.key('fire',true);deliver();frame(130);
    for(const {race} of states)assert.equal(race.me.projectiles[0].from,1);
    frame(1450,true);
    assert.ok(states.slice(1).every(s=>s.lag));
    frame(100);
    assert.ok(states.every(s=>!s.lag && s.race.tick===states[0].race.tick));
    for(let i=0;i<100 && states[0].phase==='active';i++)frame(1000);
    assert.ok(states.every(s=>s.phase==='results'));
    const rows=states[0].race.standings();
    assert.equal(rows[0].seat,1);
    assert.equal(rows[0].shots,1);
    for(const state of states)assert.deepEqual(state.race.standings(),rows);
    host.ready();deliver();
    assert.ok(states.every(s=>s.phase==='results'));
    for(const p of peers.slice(1))p.ready();
    deliver();
    assert.ok(states.every(s=>s.phase==='active' && s.n===2));
    assert.ok(states.every(s=>s.race.drivers.every((d,i)=>d.look===107+i*501)));
    assert.ok(states.every(s=>s.race.drivers[0].lane===(size===2?1:0)));
    host.receive({op:'input',n:1,c:commands.indexOf('boost'),d:true},1);
    frame(3400);
    assert.ok(states.every(s=>s.race.drivers.every(d=>!d.boost && !d.shots)));
    assert.deepEqual(errors,[]);
  });
}

test('host binds the input seat, ignores stale or forged inputs and rejects invalid events',()=>{
  const {states,peers,deliver,frame,errors}=room(2);
  peers.forEach(p=>p.ready());deliver();frame(3100);
  const [host,guest]=peers;
  const event={op:'input',i:0,n:1,c:commands.indexOf('boost'),d:true};
  for(const seat of [0,-1,1.1,2,NaN])host.receive(event,seat);
  for(const m of [null,{}, {...event,d:1},{...event,c:900},{...event,n:0},
    {op:'finish',n:1,t:deadline},{...event,op:'event',at:20}])host.receive(m,1);
  frame(100);
  assert.ok(states.every(s=>s.race.drivers.every(d=>!d.boost)));
  host.receive(event,1);frame(120);
  for(const {race} of states){
    assert.ok(race.drivers[1].boost && !race.drivers[0].boost);
    assert.equal(race.enqueue(race.tick-1,0,0,true),false);
    assert.equal(race.enqueue(deadline+1,0,0,true),false);
  }
  assert.deepEqual(errors,[]);
  guest.receive({...event,op:'event',at:-1},0);
  assert.equal(errors.length,1);
});
test('a missing host ends play once instead of advancing a fake race',()=>{
  const {peers,deliver,frame,states,errors}=room(2);
  peers.forEach(p=>p.ready());deliver();frame(3500);
  const before=states[1].race.tick;
  frame(10500,true);frame(200,true);
  assert.equal(errors.length,1);
  assert.equal(states[1].race.tick,before);
});

for(const id of ['hills','coast']){
  test(id+' · banked turns, racing line, jumps and landing boosts',async()=>{
    const {setup,step}=await import('../../assets/coaster/course.mjs');
    const {layout}=await import('../../assets/coaster/tracks.mjs');
    const path=layout(id);
    assert.equal(path.bends.length,10);
    assert.ok(path.bends.some(b=>Math.abs(b.angle)>=120));
    for(const b of path.bends){
      const yaw=path.road(b.end).yaw-path.road(b.start).yaw;
      assert.ok(Math.abs(yaw*180/Math.PI-b.angle)<.01);
      assert.equal(Math.sign(path.road(.5*(b.start+b.end)).bank),-b.dir);
    }
    function race(steer){
      const r=setup({route:{id}},()=>{});
      assert.equal(path.length,r.end);
      r.key('boost',true);
      let height=0,peak=0,landings=0;
      while(!r.done){
        if(steer){
          const lane=path.ramps.find(j=>j.z>r.z-19&&j.z-r.z<46)?.x
            ??path.bends.find(b=>b.start-r.z<18&&b.end>r.z)?.dir??0;
          if(lane!==r.lane)r.key(lane>r.lane?'right':'left',true);
        }
        const airborne=r.air>.01;
        r.tick(step);
        if(airborne&&!r.air){assert.ok(r.burst>1);landings++}
        height=Math.max(height,r.air);
        peak=Math.max(peak,r.speed);
      }
      return {r,landings,height,peak}
    }
    const fast=race(true),centre=race(false);
    assert.equal(fast.r.jumps,2);
    assert.equal(fast.landings,2);
    assert.ok(fast.r.carves>=8&&fast.height>1.8&&fast.peak>40);
    assert.equal(centre.r.jumps,0);
    assert.equal(centre.r.carves,0);
    assert.ok(fast.r.elapsed+3<centre.r.elapsed);
  });
}

test('garage serializes only the four riders, four paints and two-digit numbers',async()=>{
 const {validLook,encodeLook,decodeLook}=await import('../../assets/coaster/styles.mjs');
 for(const n of [null,{},-1,1600,3.5,'23',NaN,Infinity]){
  assert.equal(validLook(n),false);
  assert.deepEqual(decodeLook(n),{driver:0,paint:0,number:7})
 }
 for(let code=0;code<1600;code++){
  const {driver,paint,number}=decodeLook(code);
  assert.ok(driver>=0&&driver<4&&paint>=0&&paint<4&&number>=0&&number<=99);
  assert.equal(encodeLook(driver,paint,number),code)
 }
});
test('a rider can only dress their seat and identical riders remain distinguishable',()=>{
 const {states,peers,deliver}=room(3);
 peers[0].ready();
 peers[0].receive({op:'ready',n:0,i:0,look:107},1);
 peers[0].receive({op:'ready',n:0,i:1,look:'invalid'},2);
 deliver();
 for(const {race} of states){
  assert.deepEqual(race.drivers.map(d=>d.look),[107,107,7]);
  assert.deepEqual(race.drivers.map(d=>d.tag),['Rohan A','Rohan B','Rohan C'])
 }
});
