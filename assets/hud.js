(()=>{
'use strict';
const $=id=>document.getElementById(id);
const daily=window.Daily;
const panels=['headlines','voices','polls','economy'];
const tints={good:'#64ecd4',bad:'#ffbf53',ugly:'#ff8475',voices:'#8ed5ff',polls:'#c7aeff',economy:'#ffcd76',people:'#82e7ff'};
const titles={good:'The good',bad:'The bad',ugly:'The ugly'};
const {parishes}=window.ISLAND,P=window.PEOPLE,A=window.ATMOSPHERE,news=window.DISPATCHES;
const fmt=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:2});
const has=n=>Number.isFinite(n);
const number=n=>has(n)?fmt(n):'Unverified';
const signed=n=>!has(n)?'Unverified':(n>0?'+':'')+number(n);
const iso=d=>/^\d{4}-\d\d-\d\d$/.test(d)?new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(d)):d;
const cite=(href,name)=>href?`<a target="_blank" rel="noopener" href="${href}">${name}</a>`:'Source unverified';
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
function motion(on){
 document.body.classList.toggle('quiet',!on);
 document.body.classList.toggle('motion-requested',on&&reduce.matches);
 $('animation').setAttribute('aria-pressed',String(on));
 $('animation').textContent=on?'Motion on':'Motion off';
 window.dispatchEvent(new Event('hudmotion'));
}
islandMotion.bind($('animation'),motion);
const svg='http://www.w3.org/2000/svg';
function draw(g,p){
 const path=document.createElementNS(svg,'path');path.setAttribute('d',p.d);g.append(path);
}
parishes.forEach(p=>draw($('outline'),p));
let related='',mode='mood',panel='headlines',type='good',index=0,annual=true;
const series=P?.series?.filter(r=>r.year).sort((a,b)=>a.year-b.year)||[];
let selected=series.length-1,regional=false;
const censusRows=window.CONDITIONS.density;
let region=censusRows.findIndex(x=>x.parish==='Manchester');
const hits=document.createElementNS(svg,'g');
hits.id='hit-areas';
for(const p of parishes){draw(hits,p);hits.lastChild.dataset.hit=p.name;}
$('island').append(hits);
const sel=(label,arr,active)=>`<label class="pick">${label}<select id="selection">${arr.map((x,i)=>`<option value="${i}" ${i===active?'selected':''}>${x}</option>`).join('')}</select></label>`;
const stat=(val,unit,extra='')=>`<div class="stat ${extra}"><b>${val}</b><span>${unit}</span></div>`;
const facts=(text,label='How we know')=>`<details><summary>${label}</summary>${text}</details>`;
const scale=items=>`<div class="scales">${items.map(([label,v])=>`<div><span>${label}</span><b>${number(v)}${has(v)?'%':''}</b><i><em style="width:${has(v)?v:0}%"></em></i></div>`).join('')}</div>`;
function display({tint,scope,period,channel,page,body,parish,context,notes}){
 document.body.style.setProperty('--signal',tints[tint]);
 $('scope').textContent=scope;$('period').textContent=iso(period);
 $('channel').textContent=channel;$('pageno').textContent=page;
 $('geo-active').replaceChildren();
 const area=parishes.find(p=>p.name===parish);
 if(area)draw($('geo-active'),area);
 $('island').classList.toggle('regional',!!area);
 $('readout').innerHTML='<div class="changed">'+body+'</div>';
 $('context').innerHTML=context||'';$('notes').innerHTML=notes||'';
}
function paint(){
 const controls=$('controls');
 document.body.classList.toggle('can-pick',mode==='people');
 const focus=document.activeElement;
 const key=focus?.id==='selection'?'#selection':focus?.closest('#controls')?'[data-control="'+focus.dataset.control+'"]':null;
 for(const a of document.querySelectorAll('[data-mode]'))a.dataset.mode===mode?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');
 $('title').textContent=mode==='people'?'Population':'Mood Reader';
 $('modes').hidden=mode==='people';
 for(const b of document.querySelectorAll('[data-panel]'))b.setAttribute('aria-pressed',String(panel===b.dataset.panel));
 controls.innerHTML='';
 window.Vitals?.set(mode==='people'&&!regional,series,selected,i=>{selected=i;annual=true;paint()});
 daily.draw(mode,panel);
 if(mode==='people')people();
 else if(panel==='headlines')headlines();
 else if(panel==='voices')voices();
 else if(panel==='polls')polls();
 else economy();
 if(key)controls.querySelector(key)?.focus({preventScroll:true});
}
function headlines(){
 const stories=daily.stories(type,news[type]),item=stories[index]||stories[0];
 related=item.daily&&daily.related(item.source)?item.source:'';
 const feature=item.figure?stat(item.figure,item.unit,item.figure.length>7?'words':''):'';
 const link=related?'<button id="hear">Read the personal account</button>':'';
 $('controls').innerHTML=`<div class="tuner" role="group" aria-label="Editorial lens">${Object.keys(titles).map((k,i)=>`<button data-control="${k}" aria-pressed="${k===type}" style="--tone:${tints[k]}"><span>0${i+1}</span>${titles[k]}</button>`).join('')}</div>`+
   sel('Story',stories.map(s=>s.daily?iso(s.period)+' · '+s.topic:'Archive · '+s.topic),index);
 const bar=item.ratio?`<div class="blocks" aria-hidden="true">${Array.from({length:36},(_,i)=>'<i class="'+(i<Math.round(item.ratio*36)?'lit':'')+'"></i>').join('')}</div>`:'';
 display({...item,tint:type,channel:titles[type]+' / '+item.topic,page:(index+1)+' of '+stories.length,
 body:`<span class="label">${item.topic} · ${titles[type]}</span><h2>${item.title}</h2>${feature}${bar}<p>${item.story}</p><small>${item.limit}</small>${link}`,
 context:`<p>${item.daily?'Editorial pick':'From the archive'} · These labels describe the stories. <button data-panel="polls">See what people said in polls</button></p><button class="next" id="next">Next story</button>`,
 notes:`<div class="sources">${cite(item.source,item.publisher)}${item.more?`<a href="${item.more}">${item.link}</a>`:''}</div>`});
}
function missing(label){
 display({tint:'voices',channel:'Jamaica',page:'—',scope:'National',period:'No verified date',body:'<h2>'+label+'</h2><p>Data not verified.</p>'});
}
function voices(){
 const archive=!daily.ready;
 const all=archive?A?.voices:daily.accounts();
 const switcher=all?.length>1?'<button class="next" id="another">Next voice</button>':'';
 if(!all?.length){
  $('controls').innerHTML=switcher;
  display({tint:'voices',scope:'Jamaica',period:daily.focus,channel:'No matching accounts',page:'—',body:'<h2>No matching accounts</h2><p>Try a different day or switch to all voices. A gap tells us nothing about how people were feeling.</p>'});
  return;
 }
 const v=all[index]||all[0];
 if(!archive){
  const label=v.parish||'No single parish';
  const detail=A?.voices?.find(a=>a.source===v.source)?.note;
  $('controls').innerHTML=sel('Account',all.map(x=>x.topic+' · '+x.location),index)+switcher;
  display({tint:'voices',scope:v.place,period:v.date,channel:v.kind+' · '+label,parish:v.parish,page:(index+1)+' of '+all.length,
   body:`<div class="voice-tag"><span class="tone t-${v.tone}"><span aria-hidden="true">${daily.faces[v.tone]}</span> ${daily.names[v.tone]}</span> · ${v.topic}</div><h2>${v.location}</h2><p class="large">${v.voice}</p><strong>${v.speaker}</strong><small>${v.automatic?'Automatic label · Read in ':v.kind+' · Paraphrased from '}${cite(v.source,v.publisher)}</small>${detail?'<small>'+detail+'</small>':''}`,
   context:`<p>One published perspective. <button data-panel="polls">See opinion polls</button></p>`,
   notes:`<div class="sources">${cite(v.source,'Read the original · '+iso(v.date))}<a href="alive/?view=towns">Find a town</a></div>`});
  return;
 }
 $('controls').innerHTML=sel('Earlier report',all.map(x=>x.place),index);
 display({tint:'voices',scope:v.place,period:v.date,channel:'Local reporting · '+v.parish,parish:v.parish,page:(index+1)+' of '+all.length,
 body:`<span class="label">${v.topic} / Reported view</span><h2>${v.place}</h2><p class="large">${v.voice}</p><strong>${v.speaker}</strong><small>${v.note}</small>`,
 context:`<p>Paraphrased from local reporting. One account cannot speak for a parish.</p><button id="next" class="next">Next report</button>`,
 notes:`<div class="sources">${cite(v.source,v.publisher)}<a href="alive/?view=towns">Find a town</a></div>`});
}
function polls(){
 const all=A?.polls;if(!all?.length)return missing('Public opinion');
 const q=all[index];
 $('controls').innerHTML=sel('Question',all.map(x=>x.topic),index);
 display({tint:'polls',scope:'Jamaica · National poll',period:q.fieldwork,channel:'Public opinion',page:(index+1)+' of '+all.length,
 body:`<span class="label">${q.topic} · Survey question</span><h2 class="question">${q.question}</h2>${scale(q.answers.map(a=>[a.label,a.value]))}<small>Each bar runs from 0 to 100%. ${q.note}</small>`,
 context:`<p>${q.scope} · ${q.sample} · ${q.fieldwork}</p><button class="next" id="next">Next question</button>`,
 notes:`<div class="sources">${cite(q.source,q.publisher)}${q.methodSource?cite(q.methodSource,'Survey methods'):''}${q.questionSource?cite(q.questionSource,'Questionnaire'):''}<a href="politics.html#leadership">Government &amp; opposition</a></div><p>${q.method}</p><p>These answers belong to the survey dates. We do not use them to estimate opinion in a particular town.</p>`});
}
function economy(){
 const data=window.JAMAICA_PULSE_LIVE_DATA;
 if(!data?.metrics?.length)return missing('Economic indicators');
 const m=data.metrics[index],report=data.headlines[index],s=data.sourceWatch[index];
 $('controls').innerHTML=sel('Indicator',data.metrics.map(x=>x.label),index);
 display({tint:'economy',scope:'Jamaica',period:m.period,channel:'Economic indicators',page:(index+1)+' of '+data.metrics.length,
 body:`<span class="label">${report.type}</span><h2>${m.label}</h2>${stat(m.value,m.period)}<p>${report.summary}</p>`,
 context:`<p>Official figures measure economic conditions. Read public opinion separately.</p><button id="next" class="next">Next figure</button>`,
 notes:`<div class="sources">${cite(s.url,s.name)}<a href="life-costs.html">What Life Costs</a></div>`});
}


function locality(){
 const r=censusRows[region];
 $('controls').innerHTML=sel('Parish',censusRows.map(x=>x.parish),region)+'<button class="return" data-control="national">National figures</button>';
 display({tint:'people',scope:r.parish,period:'2022 census',channel:'Select a parish',page:region+1+' of '+censusRows.length,parish:r.parish,
 body:`<span class="label">Preliminary census / 2022</span><h2>${r.parish}</h2>${stat(number(r.population),'people','population')}
 <div class="twins"><div><span>Area</span><b>${number(r.area)}</b><small>square kilometres</small></div><div><span>Density</span><b>${number(r.density)}</b><small>people per km²</small></div></div><p>Average across the whole parish. Some communities are more crowded than others.</p>`,
 context:`<p>Click a parish or use the list above. Counts and annual estimates use different dates.</p><a href="alive/?view=density&parish=${encodeURIComponent(r.parish)}">Explore this parish</a>`,
 notes:`<div class="sources">${cite(r.source,'STATIN · Census')}${cite(r.areaSource,'Parish area')}</div><p>${r.note} ${window.CONDITIONS.areaNote}</p>`});
}
function people(){
 if(regional)return locality();
 if(!series.length)return missing('Population');
 const r=series[selected],n=series.length;
 const latest=series[n-1],hasCounts=has(r.births)&&has(r.deaths);
 const actual=annual||!hasCounts;
 const daily=amount=>Math.round(amount/(r.year%4===0?366:365));
 $('controls').innerHTML=(!$('vitals').hidden?`<b>Jamaica · ${r.year} in detail</b>`:`<div class="tuner years" role="group" aria-label="Year">${series.map((v,i)=>`<button data-control="${i}" aria-pressed="${selected===i}">${v.year}</button>`).join('')}</div>`)+ (hasCounts?`<div class="switch" role="group" aria-label="Counts"><button data-control="annual" aria-pressed="${actual}">Year</button><button data-control="daily" aria-pressed="${!actual}">Average day</button></div>`:'');
 const lines=[['Births',r.births,r.birthRate],['Deaths',r.deaths,r.deathRate]];
 const cards=lines.map(([title,count,rate])=>`<div><span>${title}</span><b>${has(count)?number(actual?count:daily(count)):number(rate)}</b><small>${has(count)?actual?'in '+r.year:'per day, rounded':'per 1,000 people'}</small></div>`).join('');
 const ranks=`<div class="rates"><h3>For every 1,000 people</h3>${lines.map(([title,c,v])=>`<div><span>${title}</span><i><em style="width:${v/20*100}%"></em></i><b>${number(v)}</b></div>`).join('')}<small>Annual rates · scale 0–20</small></div>`;
 const flow=has(r.change)&&has(r.migration)&&has(r.increase)?`<div class="flow"><h3>How did the population change?</h3>
  <div class="equation"><div><b>${signed(r.increase)}</b><span>Births less deaths</span></div><div><b>${signed(r.migration)}</b><span>Net migration</span></div><div><b>${signed(r.change)}</b><span>Population change</span></div></div>
  <p>${number(r.births)} births minus ${number(r.deaths)} deaths left a natural increase of ${number(r.increase)}. About ${number(Math.abs(r.migration))} more people left than arrived. That leaves a gain of about ${number(r.change)} people.</p></div>`:'';
 const extra=has(P.dependency?.ratio)&&r.year===P.dependency.year?`<p>For every 100 people aged 15 to 64 there were about ${Math.round(P.dependency.ratio)} people younger than 15 or older than 64. This compares age groups, regardless of whether anyone has a job.</p>`:'';
 const count=P.census?.at(-1);
 const census=has(count?.population)?`<p>${cite(count.source,count.publisher)} · ${count.year} census · ${number(count.population)} people. ${count.note||''}</p>`:'';
 display({tint:'people',scope:'Jamaica',period:'Year end · '+r.year,channel:'Tap map for parish census',page:selected+1+' of '+n,
 body:`${$('vitals').hidden?`<span class="label">Estimated population · ${r.year}</span>${stat(number(r.population),'people','population')}`:`<span class="label">${r.year} · ${hasCounts?actual?'Annual estimates':'Average per day':'Annual rates'}</span>`}<div class="twins">${cards}</div>${ranks}`,
 context:`<p>${hasCounts?(actual?'Estimates for the year. Switch to an average day to put these numbers in perspective.':'Annual estimates divided by days in the year and rounded. No live counter.'):'Only the rates are available in this comparison.'}</p><button data-control="regional" class="next">See all 14 parishes</button>`,
 notes:`<div class="sources">${cite(r.source,r.publisher+' · '+r.year)}<a href="#polls">Public opinion</a></div>${flow}${extra}${facts(`<p>${r.note}</p>${census}<p>${P.method?.population||''} ${P.method?.birthRate||''} ${P.method?.deathRate||''}</p>`,'Sources and definitions')}`});
}
function route(){
 const h=location.hash.slice(1);regional=false;
 mode=h==='people'?'people':'mood';panel=panels.includes(h)?h:'headlines';index=0;paint();
}
window.addEventListener('hashchange',route);
document.addEventListener('click',e=>{
 if(mode==='people'&&e.target.dataset.hit){
   region=censusRows.findIndex(x=>x.parish===e.target.dataset.hit);regional=true;paint();return;
 }
 const b=e.target.closest('button');if(!b)return;
 if(b.id==='hear'){
  daily.jump(related);$('selection')?.focus();return;
 }
 if(b.id==='another'){
  index=(index+1)%$('selection').options.length;
  paint();$('another')?.focus({preventScroll:true});return;
 }
 if(b.dataset.panel){
  panel=b.dataset.panel;mode='mood';index=0;
  history.replaceState(null,'','#'+(panel==='headlines'?'mood':panel));paint();
  if(!b.isConnected)$('modes').querySelector('[aria-pressed=true]').focus();return;
 }
 const key=b.dataset.control;
 if(key!=null){
  window.Vitals?.stop();
  if(mode==='people'){
   if(key==='regional'||key==='national'){
    regional=key==='regional';paint();(regional?$('selection'):document.querySelector('#vitals:not([hidden]) [aria-pressed=true], #controls button[aria-pressed=true]'))?.focus({preventScroll:true});return;
   }else if(key==='annual'||key==='daily')annual=key==='annual';
   else {selected=Number(key);annual=true}
  }else{type=key;index=0}
  paint();return;
 }
 if(b.id==='next'){
  index=(index+1)%$('selection').options.length;paint();
  $('next')?.focus({preventScroll:true});
  if(matchMedia('(max-width:800px)').matches)$('readout').scrollIntoView({block:'nearest',behavior:'instant'});
 }
});
$('controls').addEventListener('change',e=>{if(e.target.id==='selection'){if(mode==='people')region=Number(e.target.value);else index=Number(e.target.value);paint()}});
route();
daily.bind((action,at=0)=>{
 if(action==='refresh'&&($('existing-reader').hidden||mode!=='mood'||!['headlines','voices'].includes(panel)))return;
 if(action==='voices'){
   panel='voices';mode='mood';
   history.replaceState(null,'','#voices');
 }
 index=at;paint();
});
})();
