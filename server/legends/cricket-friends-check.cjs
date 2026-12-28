const test=require('node:test');
const assert=require('node:assert/strict');
const rules=import('../../assets/cricket/friendly.mjs');
async function pair(){
 const {Friendly}=await rules;
 const queue=[];
 const players=[0,1].map(i=>new Friendly(i,p=>queue.push([1-i,structuredClone(p)]),()=>{}));
 function drain(){
  while(queue.length){const [seat,p]=queue.shift();players[seat].packet(p)}
 }
 function ready(){
  players[0].ready();players[0].ready();drain();
  assert.equal(players[1].remoteReady,true);
  players[1].ready();drain();
  for(const player of players)assert.equal(player.phase,'aim');
 }
 function deliver(kind,aim,hit){
  const batter=players.find(p=>p.batting),bowler=players.find(p=>!p.batting);
  bowler.bowl(kind,aim);
  assert.equal(bowler.phase,'pending');
  drain();
  assert.equal(bowler.phase,'flight');
  assert.equal(batter.phase,'flight');
  batter.shot(hit?[Math.round((batter.run.d.arrive-.145)*120),0,98]:null);
  drain();
  assert.deepEqual(bowler.run.d,batter.run.d);
  assert.equal(bowler.run.why,batter.run.why);
  batter.done();drain();
  assert.equal(bowler.phase,'flight');
  bowler.done();drain();
  assert.deepEqual(bowler.totals,batter.totals);
  assert.deepEqual(bowler.outs,batter.outs);
  assert.deepEqual(bowler.balls,batter.balls);
 }
 return {players,drain,ready,deliver};
}
test('Salt Lane invitation codes normalise display separators and reject ambiguous or foreign codes',async()=>{
 const {roomCode}=await rules;
 assert.equal(roomCode('abcde fg234'),'ABCDEFG234');
 for(const s of [null,[],{},'ABCDE','ABCDEF1234','ABCDEFGHIJ','ABCDEF2345ABC','<ABCD>EF23'])assert.equal(roomCode(s),'');
});
test('Six legal balls per end, both agree on runs and wickets, rematch reverses roles',async()=>{
 const {players:[a,b],ready,deliver}=await pair();
 ready();
 assert.equal(b.batting,true);
 for(let i=0;i<6;i++)deliver(i%3,0,true);
 assert.equal(a.phase,'swap');assert.equal(b.phase,'swap');
 assert.deepEqual(a.stock,[0,0,0]);assert.deepEqual(a.totals,[0,36]);
 ready();assert.equal(a.batting,true);
 for(let i=0;i<6;i++)deliver(i%3,0,false);
 assert.deepEqual(a.outs,[6,0]);
 for(const p of [a,b]){assert.equal(p.phase,'final');assert.equal(p.winner,1)}
 ready();
 assert.equal(a.batting,true);assert.equal(b.game,1);
 assert.deepEqual(a.totals,[0,0]);assert.deepEqual(b.outs,[0,0]);
 assert.deepEqual(b.stock,[2,2,2]);assert.equal(b.balls.length,0);
 a.packet({op:'ball',game:0,turn:0,kind:1,aim:0});assert.equal(a.phase,'aim');
});
test('Bowling style and pace are independent of the solo ball sequence',async()=>{
 const {players:[a],ready,deliver}=await pair();ready();
 for(const kind of [2,0,1]){
  deliver(kind,99,true);
  // The next delivery resets both players.
  assert.equal(a.run,null);
 }
 const {pitch}=await import('../../assets/cricket/innings.mjs');
 const byStyle=[0,1,2].map(kind=>pitch(4,null,{kind,aim:80}));
 assert.deepEqual(byStyle.map(d=>d.name),['Medium','Spin','Quick']);
 assert.ok(byStyle[2].arrive<byStyle[0].arrive&&byStyle[0].arrive<byStyle[1].arrive);
 assert.ok(Math.abs(byStyle[1].bend)>0);
});
test('Wrong seat, exhausted delivery, late and malformed packets cannot award runs',async()=>{
 const {players:[a,b],ready,drain,deliver}=await pair();ready();
 const ball={op:'ball',game:0,turn:0,kind:0,aim:0};
 for(const p of [null,{},ball,{...ball,op:'ack'},{...ball,op:'done'}])a.packet(p);
 for(const p of [{kind:3},{aim:101},{aim:NaN},{turn:1},{game:-1}])b.packet({...ball,...p});
 assert.equal(a.phase,'aim');assert.equal(b.phase,'aim');
 deliver(0,-90,false);deliver(0,90,false);
 a.bowl(0,0);b.packet({...ball,turn:2});assert.equal(a.phase,'aim');assert.equal(b.phase,'aim');
 a.bowl(1,0);drain();
 for(const value of [[],[15,300,90],[80,0,-1],[999,0,80],[0,0,NaN],{runs:6}]){
  a.packet({op:'shot',turn:2,game:0,value});
 }
 assert.equal(a.resolved,false);b.shot(null);drain();a.done();a.done();b.done();drain();
 a.packet({op:'shot',turn:2,game:0,value:[125,0,100]});
 assert.deepEqual(a.totals,[0,0]);assert.equal(a.balls.length,3);
});
test('Crossed pause and delivery synchronize and only the pausing player can resume',async()=>{
 const {players:[a,b],ready,drain}=await pair();ready();
 a.bowl(2,0);b.hold(true);drain();
 assert.equal(a.paused,true);assert.equal(b.paused,true);
 b.shot(null);assert.equal(b.resolved,false);
 a.hold(false);drain();assert.equal(a.paused,true);
 b.hold(false);drain();assert.equal(a.paused,false);
 b.shot(null);drain();a.done();b.done();drain();assert.equal(b.turn,1);
 a.hold(true);b.hold(true);drain();a.hold(false);drain();assert.equal(a.paused,true);
 b.hold(false);drain();assert.equal(a.paused,false);
});
test('Equal runs use fewer wickets lost, otherwise a draw',async()=>{
 const {players:[a]}=await pair();
 a.totals=[12,12];a.outs=[2,1];assert.equal(a.winner,1);
 a.outs=[2,2];assert.equal(a.winner,null);
});
