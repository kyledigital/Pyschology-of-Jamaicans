// Run with Node 22 or later. Pure content and weekly game checks. No network requests.
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {dishes,byId,cover,measure,sizes,sunday,pick,matching,references} from '../../assets/table/menu.js';
import {courses,costs,challenges} from '../../assets/table/sunday.js';
const root=new URL('../../',import.meta.url);
const history=readFileSync(new URL('heritage.html',root),'utf8');
const itinerary=new Set();
for(let d=byId.bammy;d&&!itinerary.has(d.id);d=byId[d.next])itinerary.add(d.id);
assert.equal(itinerary.size,dishes.length,'A story was missed on the route from bammy');
let amounts=0;
for(const d of dishes){
 assert.match(d.id,/^[a-z]+$/);
 assert.ok(existsSync(new URL(cover(d).slice(1),root)),d.name);
 assert.ok(byId[d.next]);assert.ok(d.bridge);
 if(d.root)assert.ok(history.includes('id="story-'+d.root+'"'),d.root);
 assert.ok(d.refs.length);for(const ref of d.refs)assert.match(references[ref][1],/^https:\/\//);
 assert.ok(d.answers[d.correct]);assert.equal(new Set(d.answers).size,3);
 assert.ok(Number.isInteger(costs[d.id])&&costs[d.id]>0);
 assert.equal(courses.filter(c=>c[2](d)).length,1);
 for(const n of sizes)for(const item of d.ingredients){
  const [name,base,unit]=item;
  const value=Array.isArray(base)?base[sizes.indexOf(n)]:base*n/4;
  const label=measure(item,n);
  if(base===null)assert.equal(label,unit);
  else assert.equal(Number(label.split(' ')[0].replace('½','.5')),value,`${n} servings of ${d.id}: ${name}`);
  amounts++;
 }
}
assert.equal(byId[[...itinerary].at(-1)].next,'bammy');
for(const [word,id] of [['chinese','noodles'],['Indian','curry'],['Taíno','bammy'],['chickpeas','pita'],['bissap','sorrel']])assert(matching(byId[id],word));
const byCourse=courses.map(c=>dishes.filter(c[2]));
const plates=byCourse.reduce((menus,choices)=>menus.flatMap(menu=>choices.map(d=>menu.concat(d))),[[]]);
const test=(menu,rule,budget,servings)=>{
 const sum=menu.reduce((cost,d)=>cost+costs[d.id],0)*servings/2;
 return sum<=budget&&(!rule||rule[2](menu[rule[0]]));
};
for(const [week,[budget,plan,twist]] of challenges.entries()){
 const first=plates.filter(menu=>test(menu,plan,budget,4));
 const last=plates.filter(menu=>test(menu,twist,budget,6));
 assert(first.length>0&&last.length>=2,'Each step needs a solution and the final menu needs alternatives');
 assert(first.some(menu=>!last.includes(menu)),'At least one table must need a swap');
 console.log(`Week ${week+1} allows ${first.length} opening tables and ${last.length} final menus`);
}
for(let day=20100;day<21000;day++){
 assert.equal(new Date(sunday(day)*86400000).getUTCDay(),0);
 assert.ok(sunday(day)<=day&&day-sunday(day)<7);
 assert.notEqual(pick(day),pick(day+1));assert.notEqual(pick(day),pick(day+7));
}
console.log(`PASS · ${dishes.length} dishes, ${amounts} quantities, ${plates.length*challenges.length} menu/week combinations`);
