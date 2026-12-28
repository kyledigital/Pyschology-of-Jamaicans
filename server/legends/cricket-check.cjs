'use strict';
const {test,before}=require('node:test');
const assert=require('node:assert/strict');
const board=require('../../assets/legends/boards').boards['bowl-fi-bat'];
const judge=require('./judge');
let plan,pitch,hz,R,tally;
before(async()=>{({plan,pitch,hz,R,tally}=await import('../../assets/cricket/innings.mjs'))});
const timed=n=>[Math.round((pitch(n).arrive-.145)*hz),0,96];
test('Every delivery is repeatable with or without a stroke',()=>{
 for(let n=0;n<12;n++){
  for(const shot of [null,timed(n)]){
   const play=plan(n,shot);
   assert.deepEqual(plan(n,shot),play);
   assert.ok(play.frames.every((p,i)=>Number.isFinite(p.x+p.y+p.z)&&p.y>=R-1e-6&&(!i||p.t>=play.frames[i-1].t)));
   assert.ok(play.finish>play.d.bounce);
  }
 }
});
test('Timing, ground zones and direction change the play',()=>{
 assert.equal(plan(0,null).why,'Bowled!');
 assert.equal(plan(0,[0,0,90]).feedback,'Too early');
 assert.equal(plan(0,[158,0,99]).feedback,'Too late');
 assert.equal(plan(0,[135,0,10]).runs,1);
 assert.equal(plan(0,[135,0,58]).runs,2);
 for(const x of [-60,60]){
  const r=plan(0,[135,x,95]);assert.equal(r.runs,6);
  assert.equal(Math.sign(r.frames.at(-1).x),Math.sign(x));
  assert.ok(!r.events.some(([e])=>e==='bounce'));
 }
 const four=plan(9,timed(9));
 assert.equal(four.runs,4);assert.ok(four.events.some(([e])=>e==='bounce'));
});
test('Edge, catch, chase and winning the bat',()=>{
 const catchPlay=plan(8,timed(8));
 assert.equal(catchPlay.why,'Caught!');assert.ok(catchPlay.edge&&catchPlay.by>=0&&catchPlay.out);
 const chase=plan(0,[122,12,86]);assert.equal(chase.why,'Caught!');
 assert.notDeepEqual(chase.frames.at(-1).field,chase.frames[0].field);
 for(let i=0;i<12;i++){
  assert.ok(plan(i,null,0).out);
  assert.equal(plan(i,null,.7).out,false);
 }
});
test('The judge reconstructs the innings and rejects incomplete, impossible or malformed records',async()=>{
 const shots=Array.from({length:12},(_,i)=>timed(i));
 const allOut=[[135,0,98],null,null,null,null,null];
 assert.deepEqual(tally(shots),{score:64,lost:1});
 assert.equal(await judge(board,shots,99),64);
 assert.equal(await judge(board,allOut,99),6);
 for(const bad of [shots.slice(0,11),[...allOut,null],...[[300,0,98],[134,0,101],[130,-101,70],['135',0,98]].map(x=>[x,...shots.slice(1)])]){
  await assert.rejects(judge(board,bad,99));
 }
 await assert.rejects(judge(board,shots,1));
});
test('The Blender kit supplies every joint and motion curve sampled by the game',()=>{
 const buf=require('node:fs').readFileSync(require('node:path').join(__dirname,'../../assets/cricket/salt-kit.glb'));
 assert.equal(buf.toString('ascii',0,4),'glTF');
 const end=20+buf.readUInt32LE(12),model=JSON.parse(buf.toString('utf8',20,end));
 const joints=model.skins[0].joints.map(id=>model.nodes[id].name);
 assert.deepEqual(new Set(joints),new Set(['pelvis','ribs','neck','head',...['L','R'].flatMap(side=>
  ['shoulder','elbow','wrist','hip','knee','ankle'].map(b=>b+side))]));
 const controls=new Set();
 for(const a of model.animations)for(const {target,sampler} of a.channels){
  const name=model.nodes[target.node].name;
  if(target.path!=='translation'||!/^(Shot|Bowl)/.test(name))continue;
  controls.add(name);
  const {input,output}=a.samplers[sampler];
  assert.equal(model.accessors[input].count,61);
  assert.equal(model.accessors[output].count,61);
 }
 assert.deepEqual(controls,new Set(['ShotHip','ShotFoot','ShotTwist','BowlHip','BowlArm','BowlLead','BowlTrail','BowlTwist']));
 let blended=0;
 for(const {attributes:attr} of model.meshes.find(m=>m.name==='Kit').primitives){
  const w=model.accessors[attr.WEIGHTS_0],base=end+8+model.bufferViews[w.bufferView].byteOffset;
  assert.equal(w.componentType,5126);
  assert.equal(model.accessors[attr.COLOR_0].componentType,5123);
  for(let v=0;v<w.count;v++){
   const offset=base+16*v;
   const sum=buf.readFloatLE(offset)+buf.readFloatLE(offset+4)+buf.readFloatLE(offset+8)+buf.readFloatLE(offset+12);
   assert.ok(Math.abs(sum-1)<.00001);
   if(buf.readFloatLE(offset+4)>0)blended++;
  }
 }
 assert.ok(blended>0);
});
