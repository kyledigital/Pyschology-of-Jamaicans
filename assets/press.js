// Link labels only. No provider requests from the reader's browser.
window.LearnPress=(()=>{
 'use strict';
 const outlets={gleaner:'The Gleaner',observer:'Jamaica Observer'};
 const fresh=(ts,age)=>Number.isFinite(ts)&&ts<=Date.now()+300000&&Date.now()-ts<age;
 function additional(news,checks=new Map()){
  const out=[];
  for(const [name,pub] of Object.entries(outlets))for(const video of [false,true]){
   const bucket=news?.[name+(video?'-video':'')],ms=Date.parse(bucket?.checked);
   if(!fresh(ms,7*86400000)||!Array.isArray(bucket?.items)||bucket.items.length>6)continue;
   const format=video?/^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/:name==='gleaner'?
    /^https:\/\/jamaica-gleaner\.com\/article\/news\/\d{8}\/[a-zA-Z0-9%_-]{2,225}\/?$/:
    /^https:\/\/www\.jamaicaobserver\.com\/\d{4}\/\d\d\/\d\d\/[a-z0-9%_-]{2,240}\/?$/;
   const seen=new Set();
   for(const item of bucket.items){
    if(!item||typeof item.url!=='string'||!format.test(item.url)||seen.has(item.url)||
       typeof item.title!=='string'||item.title.length>180||!item.title.trim()||/[<>]/.test(item.title))continue;
    const then=Date.parse(item.published);if(then>ms||!fresh(then,(video?7:3)*86400000))continue;
    seen.add(item.url);
    out.push({pub,headline:item.title,source:item.url,published:item.published,video});
   }
   if(seen.size)checks.set(pub+(video?' videos':''),ms)
  }
  return out
 }
 return {outlets,fresh,additional};
})();
