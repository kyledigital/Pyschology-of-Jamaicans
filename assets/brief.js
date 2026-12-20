(()=>{
 'use strict';
 const el=id=>document.getElementById(id);
 const tz='America/Jamaica';
 const now=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:tz}).format(new Date());
 const date=ts=>new Date(ts).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:tz});
 const time=ts=>new Date(ts).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:tz});
 const money=n=>'J$'+n.toLocaleString('en-JM');
 const desk=el('desk-item'),picks=Array.from(document.querySelectorAll('#brief .desk-nav a'));
 const newsURL='https://www.jamaicaobserver.com/2026/12/16/annual-inflation-falls-3-0-per-cent-november-says-statin/';
 const reminder='data:text/calendar;charset=utf-8,'+encodeURIComponent("BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Jamaica Pulse//Reader Dates//EN\r\nCALSCALE:GREGORIAN\r\nBEGIN:VEVENT\r\nUID:nht-check-2019-20270101@jamaicanpsychology.kylehector.com\r\nDTSTAMP:20261217T030000Z\r\nDTSTART;VALUE=DATE:20270101\r\nDTEND;VALUE=DATE:20270102\r\nSUMMARY:Check your NHT refund eligibility\r\nDESCRIPTION:Check the official NHT guidance for 2019 and earlier years.\r\nURL:https://www.nht.gov.jm/safe-refund\r\nTRANSP:TRANSPARENT\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n");
 const topics={
  refund:{
   tag:'Housing · 16 Dec 2026',title:'Did you pay into <span>NHT in 2019?</span>',
   art:'family-street',figure:'1 JAN',caption:'2027 · refund window',
   fact:'NHT says applications for eligible 2019 and earlier contributions open on 1 January 2027. You can also check for older refunds you missed.',
   step:'Verify your NHT Online profile and review your contribution history. You’ll need a local bank account for payment.',
   button:'Check NHT guidance',url:'https://www.nht.gov.jm/safe-refund',
   sources:[['NHT refund dates','https://www.nht.gov.jm/safe-refund'],['JIS · new process','https://jis.gov.jm/nht-simplifies-online-contributions-refund-application-process/']]
  },
  prices:{
   tag:'Prices · November 2026',title:'Why does it <span>still feel dear?</span>',
   art:'market-basket',figure:'+5.2%',caption:'All prices · one year',
   fact:'The average food and non-alcoholic drinks basket fell 1.3% from October. It still cost 3.3% more than a year earlier. Transport rose 14.7% over the year.',
   step:'Pick a bill to compare the same starting amount over one month and one year.',
   button:'Explore food costs',url:'#costs-title',
   sources:[['STATIN · overall prices','https://statinja.gov.jm/'],['Observer · 16 Dec',newsURL]]
  },
  water:{
   tag:'Water · 16 Dec 2026',title:'Has my <span>water bill</span> gone up?',
   art:'food-water',figure:'54.9%',caption:'Proposed average rise',
   fact:'NWC has asked to raise tariffs by 54.9% on average. That figure is a proposal. The regulator is still reviewing it. Rates could vary by customer group, water use and connection size.',
   step:'Keep a recent bill showing your usage and fixed charge. Check the regulator’s decision before adjusting your budget. The regulator expects a decision by February 2027 if it gets the information it needs.',
   button:'Open Water Watch',url:'water.html',
   sources:[['OUR · tariff review','https://our.org.jm/wp-content/uploads/2026/11/Media-Release-OUR-Begins-Review-of-NWCs-Tariff-Application.pdf'],['JIS · investment proposal','https://jis.gov.jm/nwc-to-tackle-nrw-in-135-biillion-capital-investment-as-part-of-five-year-tariff-application/']]
  },
  work:{
   tag:'Work · Life Toolkit',title:'Which jobs can <span>I apply for?</span>',
   art:'skill-desk',figure:'JA',caption:'Local & remote',
   fact:'Check jobs based in Jamaica and worldwide roles that list Jamaica as a work country. Each opening links to the employer.',
   step:'Choose a field, then check the work location, hours and application deadline on the original posting.',
   button:'See checked jobs',url:'find-opportunities.html',
   sources:[['Remote from Jamaica','find-opportunities.html?where=remote'],['Compare skills','skills-jamaica.html']]
  },
  homes:{
   tag:'Westmoreland · 16 Dec 2026',title:'From shelter <span>to a front door.</span>',
   art:'family-street',figure:'30+',caption:'Homes handed over',
   fact:'In Shrewsbury, families displaced by Hurricane Melissa received keys to more than 30 semi-permanent homes. One resident said she spent six months in a shelter.',
   step:'Watch for the promised review of delays. Count the families who get keys separately from the number of units bought.',
   button:'Read the report',url:'https://nationwideradiojm.com/pm-to-order-review-of-melissa-victims-shelter-period/',
   sources:[['JIS · national recovery spending','https://jis.gov.jm/govt-spends-j84b-on-hurricane-melissa-recovery-as-rebuilding-efforts-continue/'],['Explore the parishes','alive/#collections']]
  }
 };
 function feature(key){
  const item=topics[key];
  picks.forEach(a=>{if(a.hash==='#brief-'+key)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
  const archived=key!=='work'&&now()>'2027-01-01';
  desk.innerHTML=`<div class="desk-feature">
   <div class="desk-stamp">${archived?'Archive · ':''}${item.tag}</div>
   <div class="desk-top"><h2>${item.title}</h2>
   <figure class="desk-visual"><small>${item.caption}</small><img src="assets/images/${item.art}.svg" alt=""><strong>${item.figure}</strong></figure></div>
   <p>${item.fact}</p>
   <div class="desk-bottom"><p><b>${key==='homes'?'What to watch.':key==='prices'?'Try the numbers.':'Your next step.'}</b> ${item.step}</p>
   ${key==='prices'?'<div class="desk-amounts" role="group" aria-label="Illustrative starting bill"><button>J$1,000</button><button>J$5,000</button><button>J$10,000</button></div><p id="receipt" aria-live="polite"></p>':''}
   <div class="desk-links"><a class="desk-action" href="${item.url}">${item.button}</a>${key==='refund'&&now()<'2027-01-01'?'<a class="desk-share" href="'+reminder+'" download="NHT-refund-2027.ics">Save date (.ics)</a>':''}<button type="button" class="desk-copy">Copy link</button></div></div></div>
   <div class="desk-sources">${item.sources.map(([name,url])=>`<a href="${url}">${name}</a>`).join('')}</div>`;
  const copy=desk.querySelector('.desk-copy');
  if(key==='prices'){
   const tax=document.createElement('a');
   tax.className='desk-share'; tax.href='tax-history.html';
   tax.textContent='Tax since 1962'; copy.before(tax);
  }
  copy.onclick=async()=>{
   const url=new URL('#brief-'+key,location.href).href;
   try{await navigator.clipboard.writeText(url);copy.textContent='Copied'}
   catch{
    const field=document.createElement('input');field.type='url';field.value=url;field.readOnly=true;
    field.setAttribute('aria-label','Select and copy this story link');copy.replaceWith(field);field.select()
   }
  };
  const buttons=Array.from(desk.querySelectorAll('.desk-amounts button'));
  function compare(i){
   const amount=[1000,5000,10000][i];
   buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)));
   el('receipt').textContent='Food example for November 2026. '+money(amount)+' in October becomes '+money(Math.round(amount*.987))+'. '+money(amount)+' in November 2025 becomes '+money(Math.round(amount*1.033))+'. Actual bills vary.';
  }
  buttons.forEach((b,i)=>b.onclick=()=>compare(i));if(buttons.length)compare(0)
 }
 function route(){
  const key=location.hash.slice(7);
  if(location.hash.startsWith('#brief-')&&Object.hasOwn(topics,key)){
   feature(key);el('brief').scrollIntoView({block:'start'})
  }else if(!desk.querySelector('h2')||!location.hash||location.hash==='#brief')feature(now()>'2027-01-01'?'work':'refund')
 }
 picks.forEach(a=>a.addEventListener('click',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey||e.shiftKey)return;
  e.preventDefault();if(location.hash!==a.hash)history.pushState(null,'',a.hash);feature(a.hash.slice(7))
 }));
 window.addEventListener('hashchange',route);route();
 // The newsroom is a link desk. Feed items never enter polling or the reader sample.
 let stories=[],busy=false,watch=location.hash==='#news-videos',checks=new Map(),expanded=false;
 const list=el('wire-list'),filter=el('wire-filter'),status=el('wire-time'),more=el('wire-more');
 const dates=pub=>date(pub)+' · '+time(pub)+' JM';
 const {outlets,fresh,additional}=window.LearnPress;
 function display(){
  const selected=filter.value;
  const publishers=watch?Object.values(outlets):[...Object.values(outlets),'Nationwide','JIS'];
  const match=stories.filter(r=>!!r.video===watch&&(!selected||r.pub===selected));
  const times=(selected?[selected]:publishers).map(k=>checks.get(k+(watch?' videos':''))).filter(Boolean);
  const earliest=times.length?Math.min(...times):0;
  const stale=Date.now()-earliest>14*3600000;
  status.textContent=!times.length?'No recent feed check available.':(stale?'Check overdue':times.length<(selected?1:publishers.length)?'Partial check':'Checked')+' · '+dates(earliest);
  const lead=selected?[]:match.filter((item,i)=>match.findIndex(x=>x.pub===item.pub)===i);
  const rows=expanded?match:lead.concat(match.filter(r=>!lead.includes(r))).slice(0,4);
  list.replaceChildren();list.classList.toggle('is-video',watch);
  for(const row of rows){
   const li=document.createElement('li'),a=document.createElement('a'),small=document.createElement('span');
   a.href=row.source;a.rel='noopener noreferrer';small.className='wire-by';
   small.textContent=row.pub+' · '+dates(row.published);
   const body=document.createElement('span');body.append(small,row.headline);
   if(watch){
    const icon=document.createElement('span');icon.className='press-play';icon.setAttribute('aria-hidden','true');
    const guide=document.createElement('span');guide.className='press-watch';guide.textContent='Watch on YouTube';body.append(guide);a.append(icon)
   }
   a.append(body);li.append(a);list.append(li)
  }
  if(!rows.length){
   const li=document.createElement('li');li.className='wire-empty';
   li.textContent=watch?'No verified video updates in the past week. Try the channels below.':'No recent stories from this selection. Try another source.';list.append(li)
  }
  more.hidden=match.length<=4;more.textContent=expanded?'Show fewer':watch?'More videos':'More headlines';
  more.setAttribute('aria-expanded',String(expanded))
 }
 function section(asVideo){
  watch=asVideo;expanded=false;
  el('wire-read').setAttribute('aria-pressed',String(!watch));el('wire-watch').setAttribute('aria-pressed',String(watch));
  for(const option of filter.options){
   if(!option.value)continue;
   option.disabled=option.hidden=watch&&!Object.values(outlets).includes(option.value)
  }
  if(watch&&!Object.values(outlets).includes(filter.value))filter.value='';
  display()
 }
 filter.onchange=()=>{expanded=false;display()};
 el('wire-read').onclick=()=>section(false);el('wire-watch').onclick=()=>section(true);
 more.onclick=()=>{expanded=!expanded;display();if(!expanded)el('newsroom').scrollIntoView({block:'start'})};
 window.addEventListener('hashchange',()=>{if(['#news-videos','#newsroom'].includes(location.hash))section(location.hash==='#news-videos')});
 async function refresh(){
  if(busy||document.hidden)return;
  busy=true;
  try{
   const r=await fetch('assets/pulse-auto.json',{cache:'no-cache',credentials:'omit',signal:AbortSignal.timeout(9000)});
   if(!r.ok)throw Error();
   const json=await r.json(),check=json.checks[0],ms=Date.parse(check.at);
   if(json.schema!==1||!Number.isFinite(ms)||ms>Date.now()+300000||!Array.isArray(check.sources)||!Array.isArray(json.reports))throw Error();
   checks.clear();
   const seen=new Set();
   stories=json.reports.filter(x=>{
    if(!x||!/^https:\/\/(nationwideradiojm\.com|jis\.gov\.jm)\/[a-z0-9-]+\/?$/.test(x.source)||seen.has(x.source)||
       typeof x.headline!=='string'||!x.headline.trim()||x.headline.length>180)return false;
    seen.add(x.source);
    const stamp=Date.parse(x.published);
    return stamp<=ms&&fresh(stamp,72*3600000)
   }).map(x=>({source:x.source,headline:x.headline,published:x.published,pub:x.source.startsWith('https://jis.gov.jm/')?'JIS':'Nationwide'}));
   if(check.sources.includes('JIS'))checks.set('JIS',ms);
   if(check.sources.includes('Nationwide 90FM'))checks.set('Nationwide',ms);
   stories=stories.concat(additional(json.newsroom,checks)).sort((a,b)=>Date.parse(b.published)-Date.parse(a.published));
   display()
  }catch{
   checks.clear();stories=[];display();status.textContent='Feed unavailable. Open a publisher below.'
  }finally{busy=false}
 }
 section(watch);
 refresh();document.addEventListener('visibilitychange',refresh);setInterval(refresh,600000);
})();
