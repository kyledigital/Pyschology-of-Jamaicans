/* Everyone downloads the same snapshots. All sorting, filters and answers stay in the tab. */
(()=>{
 'use strict';
 const day=()=>new Date(Date.now()-5*3600e3).toISOString().slice(0,10);
 const valid=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
 const fresh=(d,n=1)=>valid(d)&&d<=day()&&Date.parse(day())-Date.parse(d)<=n*864e5;
 const show=d=>new Date(d.length===7?d+'-01':d).toLocaleDateString('en-GB',{timeZone:'UTC',month:'short',day:d.length===7?undefined:'numeric',year:'numeric'});
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const link=(url,label)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
 const destination=/^https:\/\/(?:isims\.[a-z0-9]+\.edu\.jm\/apply\/(?:default\.aspx\?o=progdetails)?|jobs\.smartrecruiters\.com\/[\w-]+\/\d+[\w-]*|www\.mof\.gov\.jm\/wp-content\/uploads\/[\w.-]+\.pdf|www\.utech\.edu\.jm\/admissions\/[\w/-]+)$/;
 const kindName={job:'Job',course:'Training',call:'Study'};
 let data=null,reports=[],pending=true,lastCheck=0,oldDay=day();
 const source=id=>data?.version===1&&fresh(data.day)&&data.sources?.[id]?.checked===data.day&&!data.sources[id].issue?data.sources[id]:null;
 const request=async path=>{
  const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),9500);
  try{
   const r=await fetch('/assets/'+path+'.json',{cache:'no-cache',credentials:'omit',referrerPolicy:'no-referrer',signal:abort.signal});
   return r.ok?await r.json():null;
  }catch{return null}finally{clearTimeout(timer)}
 };
 function notify(){window.dispatchEvent(new Event('openings-ready'))}
 async function refresh(){
  lastCheck=Date.now();
  const guide=!!document.querySelector('#journey');
  if(guide)request('pulse-auto').then(news=>{
   reports=Array.isArray(news?.reports)?news.reports:[];
   annotate();
  });
  data=await request('opportunities-daily');
  pending=false;
  notify();
 }
 function listed(parishes){
  const entries=[],issues=[];
  if(data?.version!==1||!fresh(data.day)||!data.sources)issues.push('College, study and additional employer checks');
  else for(const key of Object.keys(data.sources)){
   const src=source(key);
   if(!src||!Array.isArray(src.items)){issues.push(data.sources[key]?.provider||'One source');continue}
   if(!Object.hasOwn(kindName,src.kind))continue;
   for(const r of src.items){
    if(!r||!destination.test(r.url)||typeof r.title!=='string'||!r.title.trim()||/[<>]/.test(r.title))continue;
    if(r.expires&&(!valid(r.expires)||r.expires<=day()))continue;
    if(src.kind!=='job'&&(!valid(r.deadline)||r.deadline<=day()))continue;
    if(src.kind==='course'&&(!valid(r.start?.length===7?r.start+'-01':r.start)||r.start<=day()))continue;
    const group=src.kind==='call'?'national':parishes.includes(r.parish)?'local':!r.parish&&/online/i.test(r.place)?'remote':null;
    if(group)entries.push({...r,group,provider:src.provider,kind:src.kind,checked:src.checked});
   }
  }
  const jobs=window.workBoard;
  if(!jobs||jobs.issues?.length)issues.push('Some Job Board feeds');
  const types={full:'Full-time',part:'Part-time',contract:'Contract',temporary:'Temporary',intern:'Internship'};
  for(const j of jobs?.active()||[]){
   // A city name alone (especially Kingston) is not a confirmed parish.
   const suffix=j.place.split(',').at(-1).trim().replace(/^St\.\s+/i,'St ').replace(/ Parish$/i,'');
   const parish=j.where==='local'&&j.place.includes(',')&&parishes.find(n=>n.toLowerCase()===suffix.toLowerCase());
   const group=j.where==='remote'?'remote':parish?'local':'unknown';
   entries.push({...j,group,parish:parish||'',kind:'job',provider:j.employer,format:types[j.type]||'',place:group==='remote'?'Open to Jamaica':j.place.split(',')[0]});
  }
  const unique=new Set();
  return {rows:entries.filter(r=>{
   const id=[r.kind,r.provider,r.title,r.place,r.parish,r.format,r.start].join('|').toLowerCase();
   if(unique.has(id))return false;
   unique.add(id);return true;
  }),issues};
 }
 const subjects={
  trade:/agricultur|automotive|mechanic|weld|electri|plumb|construction|engineering|hospitality|culinary|food|nurs|caregiv|cosmet|barber|artisan|carpentr|technician|maintenance|forklift|baking|pastry|housekeeping|renewable energy|restaurant|geriatric|blue[ -]?print|farm/i,
  digital:/software|digital|media|\bweb\b|\bdesign(?:er|ing)?\b|technology|information systems|data |computer|marketing|video|animation|cyber|programming|music|performing arts|theatre|creative/i,
  business:/business|entrepreneur|accounting|finance|management|marketing|commerce/i
 };
 const experience={
  clean:/housekeep|clean|maintenance|hospitality|detail/i,
  people:/customer|service|guest|sales|support|hospitality/i,
  fix:/repair|engineer|mechanic|construction|maintenance|technical/i,
  care:/nurs|health|care|teach|education|social work/i,
  money:/sales|account|finance|cashier|business|bank/i,
  online:subjects.digital
 };
 function fit(row,p,category){
  const {goal,experience:skill,hurdles}=p;
  const job=row.kind==='job', related=subjects[goal]?.test(row.title);
  let points=0, reason='';
  if(related){
   reason={trade:'Practical skills',business:'Business skills',digital:'Digital & arts'}[goal];
   points+=6;
  }
  if(related&&!job)points+=2;
  if(experience[skill]?.test(row.title)){points+=3;reason={clean:'Hands-on work',people:'Customer contact',fix:'Building & repairs',care:'Care & teaching',money:'Money & sales',online:'Digital skills'}[skill]}
  if(skill==='people'&&/customer (?:service|engagement|care)/i.test(row.title))points+=4;
  if(hurdles.has('time')&&/part-time|evening|weekend/i.test(row.format)){points+=5;reason='Check hours'}
  if(hurdles.has('income')&&job&&category==='all'){points+=15;reason=reason||'Paid work'}
  return {...row,reason,points};
 }
 function card(r){
  const {title,place,parish,format,provider,kind,checked,url,reason,deadline,start}=r;
  const where=[place,parish].filter((v,i,a)=>v&&a.indexOf(v)===i).join(', ');
  const how=kind==='job'?'View job':kind==='course'?'Check intake':'Read requirements';
  return `<article class="opening" data-kind="${kind}">
   <small>${kindName[kind]}${reason?' · '+reason:''}</small>
   <h4>${esc(title)}</h4><div>${esc(provider)}</div>
   <b>${kind==='course'&&parish&&!/campus/i.test(place)?'Campus · ':''}${esc([where,where===format?'':format].filter(Boolean).join(' · '))}</b>
   <p>${deadline?'Apply by '+show(deadline):'Deadline not listed'}${start?'<br>Planned start '+show(start)+(start.length===10&&start<deadline?'<br>Ask before the start date.':''):''}</p>
   <div class="op-go">${link(url,how)}<span>Checked ${show(checked)}</span></div></article>`;
 }
 const sections={local:'By parish',remote:'Remote',national:'Study calls',unknown:'Check parish'};
 const filters={all:'All listings',paid:'Jobs',prior:'Courses',digital:'Digital & arts',trade:'Practical skills',business:'Business skills'};
 function fits(r,key){
  if(key==='all')return true;
  if(key==='paid')return r.kind==='job';
  if(key==='prior')return r.kind==='course';
  return subjects[key]?.test(r.title);
 }
 function panel(select,standalone,p){
  const initial=p.hurdles.has('income')?'paid':Object.hasOwn(filters,p.goal)?p.goal:'all';
  return `<section class="finder" id="openings" tabindex="-1" aria-labelledby="open-title">
   <div class="finder-title"><div><small>Work &amp; training</small><h${standalone?2:3} id="open-title">Find an opening</h${standalone?2:3}></div><div class="place-fields">${select}
    <label>Looking for<select id="op-focus">${Object.entries(filters).map(([k,v])=>`<option value="${k}"${k===initial?' selected':''}>${v}</option>`).join('')}</select></label></div></div>
   <div class="op-fields"><label>Show<select id="op-group">${Object.entries(sections).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>
    <label>Search listings<input type="search" id="op-query" placeholder="Try nursing" maxlength="70" autocomplete="off"></label></div>
   <div role="status" id="op-status">Checking listings…</div><div id="op-results"></div>
   <div id="op-steps" hidden><button type="button" data-page-step="-1">Previous</button><b></b><button type="button" data-page-step="1">Next</button></div>
   <p class="op-fine">Check fees, entry rules and places with each provider. The listed campus may manage online classes too.</p>
   <details class="op-sources"><summary>Sources and coverage</summary><div id="op-checks"></div></details>
   </section>`;
 }
 const byId=id=>document.getElementById(id);
 let page=0;
 function display(p,parishes,reset=false){
  if(!byId('op-results'))return;
  if(reset)page=0;
  const box=byId('op-results'),status=byId('op-status'),pager=byId('op-steps'),select=byId('op-group');
  if(pending||window.workBoard?.loaded===false){pager.hidden=true;return}
  const {rows,issues}=listed(parishes);
  const query=byId('op-query').value.trim().toLowerCase(),group=select.value;
  const area=rows.filter(r=>(r.group!=='local'||!p.parish||r.parish===p.parish)&&
    (!query||[r.title,r.provider,r.place,r.parish,r.format,kindName[r.kind]].join(' ').toLowerCase().includes(query)));
  const category=byId('op-focus'),key=category.value;
  category.disabled=group==='national';
  const all=area.filter(r=>r.group==='national'||fits(r,key));
  for(const option of select.options){
   const count=all.filter(r=>r.group===option.value).length;
   option.textContent=sections[option.value]+' · '+count;
  }
  const matches=all.filter(r=>r.group===group).map(r=>fit(r,p,key)).sort((a,b)=>b.points-a.points||
    (a.deadline||'9999').localeCompare(b.deadline||'9999')||a.title.localeCompare(b.title));
  const count=matches.length,scope=group==='local'?(p.parish||'All parishes'):sections[group];
  const note=group==='unknown'?'Employers list Jamaica but the parish needs checking.':group==='remote'?'Check work hours, equipment and any travel.':group==='national'?'National applications. Check where you would study.':matches[0]?.points?'Related titles or hours first.':'Selected providers.';
  const pages=Math.ceil(count/3);
  page=Math.max(0,Math.min(page,pages-1));
  const i=3*page;
  status.textContent=`${scope} · ${count?`${i+1}–${Math.min(i+3,count)} of ${count}`:'0 results'}. ${note}`;
  const empty=group==='local'&&p.parish?`No confirmed ${key==='all'?'matches':key==='digital'?'digital or creative matches':filters[key].toLowerCase()} in ${esc(p.parish)} from these sources.`:'No matching listings from these sources.';
  const more=key!=='all'&&group!=='national'&&area.filter(r=>r.group===group).length;
  const alternatives=Object.keys(sections).filter(k=>k!==group&&all.some(r=>r.group===k)).map(k=>`<button type="button" data-scope="${k}">${sections[k]} (${all.filter(r=>r.group===k).length})</button>`).join('');
  box.innerHTML=count?matches.slice(i,i+3).map(card).join(''):`<div class="op-empty"><b>${empty}</b><div>${more?'<button type="button" data-scope="widen">All subjects ('+more+')</button>':''}${query?'<button type="button" data-scope="clear">Clear search</button>':''}${alternatives}</div><p><button type="button" class="ask-local" data-jump="enquiries">Ask HEART about training</button> or ${link('/find-opportunities.html','browse the Job Board')}.</p></div>`;
  pager.hidden=pages<2;
  pager.firstElementChild.disabled=page===0;
  pager.lastElementChild.disabled=page>=pages-1;
  pager.querySelector('b').textContent=`${page+1} / ${pages}`;
  const names=[...new Set(rows.map(r=>r.provider))];
  byId('op-checks').textContent=`Listings from ${names.join(', ')||'no recent checks'}. Campus and employer locations determine the parish. Online listings and national calls are separate. An office number alone never counts. Checks older than yesterday and dated calls on their closing day are hidden.`;
  if(issues.length)status.textContent+=' Some checks failed. See sources.';
  if(issues.length)byId('op-checks').textContent+=' Could not confirm '+issues.join(', ')+'.';
 }
 function notices(key){
  const match={nht:/\bNHT\b|housing trust/i,jadep:/JADEP|NHFCard/i,study:/scholarship|tertiary grant|student loan/i,family:/\bPATH\b|social pension/i,business:/entrepreneur|MSME|small business/i,training:/HEART\/|apprenticeship|skills training|job fair/i}[key];
  const found=reports.filter(r=>r&&fresh(r.date,21)&&/^https:\/\/jis\.gov\.jm\/[\w-]+\/?$/.test(r.source)&&typeof r.headline==='string'&&match?.test(r.headline))
   .sort((a,b)=>b.date.localeCompare(a.date)).slice(0,2);
  return found.length?`<aside class="op-news"><small>Jamaica Information Service · News</small>${found.map(r=>`<div>${link(r.source,r.headline)} <span>${show(r.date)}</span></div>`).join('')}</aside>`:'';
 }
 function annotate(){
  for(const el of document.querySelectorAll('[data-evidence]')){
   const key=el.dataset.evidence,ok=source(key);
   const description={nht:'NHT contribution year',jadep:'JADEP age and fee wording',heart:'HEART office numbers'}[key];
   const message=description?(ok?`${description} checked ${show(ok.checked)}.`:pending?'':`${description} needs a fresh check. Confirm directly before acting.`):'';
   el.innerHTML=(message?`<p class="small">${message}</p>`:'')+notices(key);
  }
 }
 function handle(event,p,parishes){
  const t=event.target;
  if(event.type==='input'&&t.id==='op-query'||event.type==='change'&&['op-group','op-focus'].includes(t.id))display(p,parishes,true);
  if(event.type!=='click')return;
  if(t.dataset.scope){
   if(t.dataset.scope==='clear')byId('op-query').value='';
   else if(t.dataset.scope==='widen')byId('op-focus').value='all';
   else byId('op-group').value=t.dataset.scope;
   byId(t.dataset.scope==='clear'?'op-query':'op-group').focus();
   display(p,parishes,true);
  }else if(t.dataset.pageStep){
   page+=Number(t.dataset.pageStep);
   display(p,parishes);
   byId('openings').focus({preventScroll:true});
   byId('openings').scrollIntoView({block:'start'});
  }
 }
 window.opportunityData={source,panel,display,handle,annotate,day,listed,fits,get pending(){return pending}};
 window.opportunityData.ready=refresh();
 function revisit(){
  if(document.hidden)return;
  if(oldDay!==day()){oldDay=day();notify();refresh()}
  else if(Date.now()-lastCheck>=300000)refresh();
 }
 window.addEventListener('pageshow',revisit);
 document.addEventListener('visibilitychange',revisit);
 setInterval(()=>{if(oldDay!==day())revisit()},60000);
})();
