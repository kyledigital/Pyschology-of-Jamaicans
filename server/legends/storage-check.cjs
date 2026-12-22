'use strict';
const {PGlite}=require('@electric-sql/pglite'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const db=new PGlite();
 await db.exec("create role anon;create role authenticated;create role service_role;create schema proverb_private;create table proverb_private.gateway(only_key boolean,secret_sha256 bytea);insert into proverb_private.gateway values(true,sha256(convert_to(repeat('a',64),'UTF8')));"+fs.readFileSync(__dirname+'/schema.sql','utf8'));
 const rpc=async(action='board',user='user00',merit=null,nonce=null,key='three',name='Test Name')=>{
   let sql='select public.yard_legends_v1($1,$2,$3,$4,$5,$6,$7) as result';
   return (await db.query(sql,[action,key,user,name,merit,nonce,'bucket'])).rows[0].result;
 };
 await db.exec('set role anon');
 await assert.rejects(rpc());await assert.rejects(db.query('select * from yard_legends.scores'));
 await db.exec("select set_config('request.headers',jsonb_build_object('x-proverb-key',repeat('b',64))::text,false)");
 await assert.rejects(rpc());await assert.rejects(rpc('post','user',33,'secret'));
 await db.exec("select set_config('request.headers',jsonb_build_object('x-proverb-key',repeat('a',64))::text,false)");
 const top=await Promise.all(Array.from({length:13},(_,i)=>rpc('post','user'+i,i+1,'submission'+i)));
 const r=await rpc('board','user1');assert.equal(r.all.own.rank,12);assert.equal(r.weekly.entries.length,10);
 assert.deepEqual(r.all.entries.map(x=>x.value),[13,12,11,10,9,8,7,6,5,4]);assert(!JSON.stringify(r).includes('user1'));
 const dup=await rpc('post','other',2,'submission1');assert.equal(dup.error,'used');
 const lower=await rpc('post','user1',1,'lower','three','Other');assert.equal(lower.newAll,false);assert.equal(lower.all.own.name,'Test Name');
 const higher=await rpc('post','user1',13,'higher');assert.equal(higher.newAll,true);assert.equal(higher.all.own.rank,2);
 const independent=await rpc('board','user1',null,null,'other');assert.equal(independent.all.entries.length,0);
 await rpc('post','user2',-3000,'timed','race');const fast=await rpc('post','user3',-2900,'quick','race');assert.equal(fast.all.own.rank,1);assert.equal(fast.all.own.value,2900);
 await db.exec("reset role;update yard_legends.scores set period='2020-01-01' where period<>'all';set role anon");
 const fresh=await rpc('post','user1',4,'newWeek');assert.equal(fresh.weekly.own.value,4);assert.equal(fresh.all.own.value,13);assert.equal(fresh.newWeek,true);assert.equal(fresh.newAll,false);
 const removed=await rpc('remove','user1');assert.equal(removed.all.own,null);assert.equal(removed.weekly.own,null);assert.equal(removed.all.entries.length,10);
 const fromOthers=await rpc('board','user12');assert.equal(fromOthers.all.own.value,13);
 const last=await Promise.all(Array.from({length:8},(_,i)=>rpc('post','more',3,'more'+i)));assert.equal(last.at(-1).error,'slow');
 console.log('PASS anon blocked, shared writes, ties, tenth cutoff, own rank outside ten, replay, best, lower time wins, Monday reset, scoped removal and throttling.');await db.close();
})().catch(e=>{console.error(e.message,e.where);process.exitCode=1});
