// The review file is produced by newsroom.py. No RSS text or visitor submissions run in this page.
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const zone='America/Jamaica';
const jm=new Intl.DateTimeFormat('sv-SE',{timeZone:zone});
const today=()=>jm.format(new Date());
const shift=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
const date=d=>new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
const faces={hope:'🙂',pressure:'😟',mixed:'😐',other:'💬'};
const names={hope:'Hope',pressure:'Pressure',mixed:'Mixed',other:'Other'};
const feeling={hope:'hopeful',pressure:'under pressure',mixed:'mixed',other:'unclear'};
const kinds={all:'All voices',interviews:'Interviews',letters:'Letters & replies'};
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const domains=['jamaicaobserver.com','jamaica-gleaner.com','nationwideradiojm.com','jis.gov.jm','jamaica-star.com','radiojamaicanewsonline.com','televisionjamaica.com','jamaicanewsnetwork.com','jamaicaloop.com','jamaica.loopnews.com','jamaicabeacon.com','jamaicanewstoday.com'];
const validDay=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&s<=today()&&shift(s,0)===s;
let checked=null,day='',week=0,kind='all',voices=[],news=[],error=false,loading=true,callback,busy=false,previous='',lastDay=today();
function validated(data){
 const check=data?.checks?.[0];
 if(data?.schema!==1||!check||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d-05:00$/.test(check.checked)||
    !Number.isFinite(Date.parse(check.checked))||Date.parse(check.checked)>Date.now()+300000||!validDay(check.checked.slice(0,10))||
    !Number.isInteger(check.feeds)||!Number.isInteger(check.total)||check.feeds<0||check.feeds>check.total)throw Error('Date or review details missing');
 function rows(key){
  const seen=new Set();
  if(!Array.isArray(data[key])||data[key].length>1800)throw Error('Unknown record list');
  return data[key].map(row=>{
   const url=new URL(row.source),publisher=data.publishers[row.source],isVoice=key==='voices';
   const required=['date','source','place','topic',...(isVoice?['voice','speaker','kind','tone']:['title','story','limit','lens'])];
   if(!domains.includes(url.hostname.replace(/^www\./,''))||url.protocol!=='https:'||url.username||url.password||
      typeof publisher!=='string'||!publisher.trim()||seen.has(url.href)||!validDay(row.date)||row.date>check.checked.slice(0,10)||
      required.some(k=>typeof row[k]!=='string'||!row[k].trim())||typeof row.parish!=='string'||
      (isVoice?(!Object.hasOwn(names,row.tone)||!['Interview','Letter','Public testimony','Reader response'].includes(row.kind)):!['good','bad','ugly'].includes(row.lens)))
        throw Error('Inconsistent record');
   seen.add(url.href);
   const clean=Object.fromEntries([...required,'parish'].map(k=>[k,esc(row[k])]));
   clean.place=row.place;clean.parish=row.parish; // scope is inserted with textContent
   clean.location=esc(row.place);
   if(!isVoice&&typeof row.figure==='string'&&typeof row.unit==='string'){
    clean.figure=esc(row.figure);clean.unit=esc(row.unit);
   }
   clean.publisher=esc(publisher);
   return clean;
  }).sort((a,b)=>b.date.localeCompare(a.date));
 }
 return {check,news:rows('news'),voices:rows('voices')};
}

const readerLabels={hope:'The writer uses a first-person expression of appreciation or optimism.',pressure:'The writer expresses worry or frustration in the first person.',mixed:'The writer expresses both concern and appreciation or optimism.',other:'Open the letter to read the writer’s view. The tone is unclassified.'};
// Paraphrases checked 17 Dec 2026 against the individual published letters.
// Only annotate matching source URLs already present in the validated feed.
// 'other' leaves tone undecided. Neither a policy position nor a question is a mood.
const reviewed=new Map([
 ['20261217/letter-day-jamaica-must-maintain-what-it-builds',['mixed','Welcome for new roads and public spaces comes with a question. Who will maintain them once the ribbon is cut?']],
 ['20261217/compassion-must-embrace-both-lives',['other','In one of two letters on abortion law, the writer opposes the proposed change on right-to-life grounds.']],
 ['20261217/revisit-jamaicas-abortion-laws',['other','A second writer calls for a review of abortion restrictions, citing women’s health and dignity.']],
 ['20261216/letter-day-fire-hydrant-failures-raise-wider-safety-concerns',['mixed','A worshipper praises the evacuation and emergency response in Shortwood, but questions whether nearby hydrants had water.']],
 ['20261216/childrens-safety-news-should-not-be-paywalled',['other','A reader argues that coverage important for protecting children should stay free to read.']],
 ['20261215/reggae-girlz-and-local-football-development',['other','The writer asks what the Reggae Girlz squad reveals about opportunities for players growing up on the island.']],
 ['20261215/holiday-give-every-family-way-back-school',['mixed','Gratitude for teachers sits alongside concern for families after Melissa. The writer suggests sending home reopening dates and a working number.']],
 ['20261214/letter-day-who-owns-road-dr-chang',['pressure','The writer questions the role of a governing party in naming a public road after a serving official.']],
 ['20261211/transparency-first-ai-deal-later',['pressure','A reader in Virginia asks for more openness about the water and power an AI data centre in Jamaica might use.']]
]);
function readLetter(row){
 const note=reviewed.get(row.source.split('/article/letters/')[1]);
 if(!note)return row;
 return {...row,automatic:false,kind:'Letter',tone:note[0],voice:note[1],reviewed:'17 Dec 2026'};
}
// Editorial subject labels for archived links missing a headline, plus topic corrections.
// Match known article slugs only. No opinion is inferred from a report.
const subjects=new Map([
 ["pm-report-people-suspected-of-collecting-multiple-melissa-benefits-to-moca",["",["Weather & recovery","Safety & justice"]]],
 ["vaz-mechanical-difficulties-caused-fatal-mammee-bay-crash",["",["Transport & roads"]]],
 ["over-100-local-msmes-adopt-digital-tools-through-eu-funded-project",["",["Technology","Work & business"]]],
 ["nht-simplifies-online-contributions-refund-application-process",["",["Homes & land","Public services"]]],
 ["govt-spends-j84b-on-hurricane-melissa-recovery-as-rebuilding-efforts-continue",["",["Weather & recovery","Public finances"]]],
 ["finance-ministry-restores-45-1-million-spent-on-custom-clearance-by-odpem",["",["Public finances","Public services"]]],
 ["st-mary-residents-urged-to-show-kindness-to-vulnerable-this-christmas",["",["Public services"]]],
 ["its-on-damion-crawford-tells-constituents-hell-challenge-mark-golding-for-pnp-presidency",["PNP leadership challenge",null]],
 ["130-athletes-participate-in-jadco-anti-doping-workshop",["Anti-doping workshop",null]],
 ["glenmuir-need-no-special-motivation-for-historic-issa-olivier-shield-clash-mullings",["Glenmuir and the Olivier Shield",["Sports","Schools & training"]]],
 ["govt-confirms-an-aircraft-made-an-emergency-landing-in-jamaica",["Emergency landing",["Transport & roads"]]],
 ["salvadoran-military-plane-diverted-to-jamaica-for-emergency-assistance",["Aircraft diversion",["Transport & roads"]]],
 ["former-police-commissioner-commends-authorities-for-drop-in-murders",["Former police commissioner on murders",null]],
 ["govt-lauds-diaspora-for-ongoing-hurricane-melissa-support",["Diaspora support after Melissa",null]],
 ["minister-vaz-hails-jcaa-for-keeping-skies-safe",["Civil aviation safety",["Transport & roads"]]],
 ["black-river-hospital-receives-2-1m-in-medical-equipment",["Black River Hospital equipment",null]],
 ["restoration-grant-programme-leveraging-digital-payment-technology",["Digital payments for restoration grants",["Technology","Weather & recovery"]]],
 ["minister-urges-jamaicans-to-seek-professional-legal-advice-for-land-matters",["Legal advice on land matters",["Homes & land"]]],
 ["jcf-deploying-all-available-personnel-islandwide-for-christmas-season",["Christmas police deployment",null]],
 ["japan-grants-295m-for-critical-medical-equipment",["Medical equipment grants from Japan",null]],
 ["jamaicans-urged-to-eliminate-mosquito-breeding-sites",["Mosquito breeding sites",["Health care"]]],
 ["ganja-farmers-encouraged-to-submit-applications-for-new-permits",["Cultivation permits for ganja farmers",null]],
 ["health-minister-opens-new-santa-cruz-physiotherapy-unit",["Physiotherapy in Santa Cruz",null]],
 ["jamaica-college-crowned-issa-burger-king-under-16-champion",["Jamaica College under-16 football",["Sports","Schools & training"]]],
 ["auditor-general-stands-by-odpem-hurricane-melissa-donations-report-more-findings-coming",["Melissa donations audit",null]],
 ["auditor-general-rejects-odpems-claim-it-was-never-formally-sent-final-audit-report",["Dispute over delivery of the ODPEM audit",null]],
 ["pm-holness-govt-to-revise-public-procurement-act",["Proposed changes to procurement law",null]],
 ["pm-land-issues-affecting-rollout-of-container-homes-for-some-melissa-victims",["Land for temporary housing",null]],
 ["1-4-million-visitors-expected-this-winter-tourist-season",["Winter tourism expectations",null]],
 ["johnson-smith-calls-for-stronger-regional-cooperation-to-combat-transnational-crime",["Regional action on organised crime",null]],
 ["jamalco-workers-stage-demonstration-over-suspension-of-wage-talks",["Wage negotiations at Jamalco",["Work & business"]]],
 ["pm-says-106b-has-been-spent-in-response-to-melissa-to-date",["Public spending after Melissa",["Weather & recovery","Public finances"]]],
 ["majority-of-melissa-diaspora-aid-has-been-distributed-terrelonge",["Distribution of diaspora aid",null]],
 ["bobby-frays-life-and-career-being-celebrated",["Remembering Bobby Fray",null]],
 ["senator-encourages-public-to-support-staying-alive-to-see-2027-campaign",["Staying Alive to See 2027 campaign",null]],
 ["nrsc-renews-call-for-increased-breathalyser-use",["Breathalyser use",null]],
 ["st-elizabeth-motorist-dies-after-collision-with-cow",["Fatal collision in St. Elizabeth",null]],
 ["speid-focuses-on-positives-following-heavy-defeat-in-florida",["Speid on the Florida result",null]],
 ["dedicated-festival-venue-to-accommodate-major-entertainment-events-in-mobay",["Festival venue in Montego Bay",null]],
 ["wall-of-fame-honour-for-adam-stewart",["Wall of Fame recognition for Adam Stewart",null]],
 ["mayor-optimistic-st-james-would-continue-to-record-fewer-murders",["Mayor on public safety in St. James",null]],
 ["culture-minister-says-petition-to-the-king-opens-important-dialogue-on-countrys-history",["Petition to the King and Jamaican history",null]],
 ["chronic-law-trial-date-provisionally-set-pending-suppression-of-evidence-ruling",["Chronic Law court proceedings",["Safety & justice","Arts & culture"]]],
 ["firefighters-respond-to-massive-blaze-at-packaging-factory-in-st-andrew",["Packaging factory fire in St. Andrew",["Safety & justice","Public services"]]],
 ["supreme-court-orders-public-lab-workers-back-to-work-following-major-crash",["Court order involving public laboratory workers",["Safety & justice","Health care"]]],
 ["health-ministry-advances-rehabilitation-of-western-hospitals",["Western hospital repairs",null]],
 ["long-hill-bypass-to-be-completed-may-2027",["Long Hill Bypass schedule",null]],
 ["dr-tufton-urges-lab-staff-to-obey-supreme-court-return-to-work-order",["Health Minister on the lab workers’ court order",null]],
 ["edna-manley-college-board-chair-highlights-role-of-festivals-in-promoting-culture",["The role of festivals in culture",null]],
 ["brixton-hill-primary-and-infant-gets-new-perimeter-wall-and-gate",["School perimeter repairs in Brixton Hill",null]],
 ["prepare-students-to-monetise-art-and-compete-globally-dr-morris-dixon-charges-emcvpa",["Making a living from art",null]],
 ["court-orders-laboratory-workers-back-to-work",["Laboratory workers and the Supreme Court",null]],
 ["minister-bartlett-projects-over-one-million-visitors-us2-1-billion-in-earnings-for-winter-season",["Winter tourism projections",null]],
 ["one-road-authority-to-prosecute-those-who-damage-jamaicas-roads",["Road damage and enforcement",null]],
 ["pm-opens-ironshore-to-fairfield-section-of-montego-bay-perimeter-road",["Ironshore to Fairfield section of the perimeter road",null]],
 ["lowest-murder-rate-in-30-years",["Long-term murder figures",null]],
 ["traffic-courts-to-get-real-time-tims-access",["Traffic court records and TIMS",null]],
 ["pm-says-one-road-authority-to-prosecute-those-who-damage-roads",["One Road Authority and enforcement",null]],
 ["police-pursuing-all-leads-in-murder-of-developer-warren-ward",["Investigation into Warren Ward’s death",null]],
 ["johnson-smith-rejects-vloggers-claims-about-donor-meeting-as-false",["Disputed claims about a donor meeting",["Government"]]],
 ["tufton-disappointed-by-sick-out-at-national-public-health-laboratory",["Public health laboratory sick-out",null]],
 ["health-ministry-yet-to-sign-agreement-on-care-for-domestic-violence-survivors",["Care for survivors of domestic violence",null]],
 ["longer-hours-digital-addresses-among-planned-post-office-reforms",["Proposed changes at the post office",null]],
 ["minister-calls-for-proactive-regional-collaboration-ahead-of-el-nino-in-2027",["Regional planning for El Niño",null]],
 ["three-more-st-elizabeth-families-receive-nshp-homes",["Housing for families in St. Elizabeth",null]],
 ["motorists-urged-to-use-reprieve-period-wisely",["Reprieve period for motorists",null]],
 ["labour-minister-announces-seven-additional-scholarships-for-children-of-farm-workers",["Scholarships for farm workers’ children",null]],
 ["government-reconvenes-national-council-on-ocean-and-coastal-zone-management",["Ocean and coastal zone management",null]],
 ["75-per-cent-of-roofs-programme-grants-disbursed-prime-minister",["ROOFS grants",["Homes & land","Weather & recovery"]]],
 ["creative-talent-on-show-at-kingston-festival",["Kingston festival talent",null]],
 ["jamaicans-urged-to-safeguard-their-health-and-safety-during-christmas-season",["Christmas health and safety",null]],
 ["young-persons-encouraged-to-pursue-certified-vocational-training",["Vocational certification for young people",["Schools & training","Work & business"]]],
 ["government-disburses-9-5-billion-to-beneficiaries-of-roofs-programme-2",["ROOFS programme payments",null]]
]);
let bulletin=null;
function parseBulletin(feed){
 const check=feed.checks[0];
 if(feed.schema!==1||!Array.isArray(check.sources)||check.sources.length>3||!check.sources.every(x=>['Nationwide 90FM','JIS','The Gleaner'].includes(x))||
    !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d-05:00$/.test(check.at)||!Number.isFinite(Date.parse(check.at))||Date.parse(check.at)>Date.now()+300000||!validDay(check.at.slice(0,10)))throw Error('Invalid check');
 const urls=new Set();
 function rows(list,isLetter){
  if(!Array.isArray(list)||list.length>2400)throw Error('Unexpected count');
  return list.map(row=>{
   const {date,source,topics,tone}=row;
   const pub=isLetter?'The Gleaner':source.startsWith('https://jis.gov.jm/')?'JIS':'Nationwide 90FM';
   if(!validDay(date)||date>check.at.slice(0,10)||urls.has(source)||!Array.isArray(topics)||topics.length<1||topics.length>2||topics.some(t=>typeof t!=='string'||!/^[A-Za-z &]{2,30}$/.test(t))||
     (isLetter?(!Object.hasOwn(readerLabels,tone)||!/^https:\/\/jamaica-gleaner\.com\/article\/letters\/\d{8}\/[a-z0-9-]+$/.test(source)):
     !/^https:\/\/(?:jis\.gov\.jm|nationwideradiojm\.com)\/[a-z0-9-]+\/?$/.test(source)))throw Error('Invalid automatic link');
   urls.add(source);
   const [subject,adjusted]=!isLetter&&subjects.get(source.split('/')[3])||[];
   const topic=(adjusted||topics).map(esc).join(' · ');
   return isLetter?{topic,source,date,tone,voice:readerLabels[tone],speaker:'Letter to the editor',place:'Reader letter',location:esc(topics[0]),parish:'',publisher:pub,kind:'Letter',automatic:true}:{date,source,pub,topic,subject,headline:typeof row.headline==='string'?esc(row.headline.slice(0,180)):''};
  }).filter(item=>item.date>=shift(today(),-89)).sort((a,b)=>b.date.localeCompare(a.date));
 }
 return {check,press:window.LearnPress?.additional(feed.newsroom)||[],letters:rows(feed.letters,true),reports:rows(feed.reports,false)};
}
async function file(href){
 const r=await fetch(href,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(9000)});
 if(!r.ok)throw Error('Index unavailable');
 return r.json();
}
async function updates(){
 let local=null;
 try{local=parseBulletin(await file('assets/pulse-auto.json'))}catch{}
 // If the Pages cache falls behind, read the same public JSON at the source.
 if(location.hostname==='jamaicanpsychology.kylehector.com'&&(!local||Date.now()-Date.parse(local.check.at)>25*3600000)){
  try{
   const upstream=parseBulletin(await file('https://raw.githubusercontent.com/kyledigital/Pyschology-of-Jamaicans/main/assets/pulse-auto.json'));
   if(!local||upstream.check.at>local.check.at)return upstream;
  }catch{}
 }
 return local;
}
function wire(){
 if(!bulletin)return '';
 const current=bulletin.reports.filter(r=>r.date>=shift(today(),-6));
 if(!current.length)return '<p class="no-wire">No matching news links in the last seven days.</p>';
 const dates=[...new Set(current.map(r=>r.date))];
 const active=dates[0];
 const links=dates.map(d=>`<div class="issue"><b>${date(d)}</b><ul>${current.filter(r=>r.date===d).map(r=>`<li><a target="_blank" rel="noopener noreferrer" href="${r.source}">${r.headline||r.subject||r.topic}</a> <span>${r.pub==='JIS'?'JIS · Government':r.pub}</span></li>`).join('')}</ul></div>`).join('');
 return `<details class="wire"><summary>News links <span>${date(active)} · ${current.filter(r=>r.date===active).length} reports</span></summary><p>Publisher headlines and editorial subject labels from the last seven days. <a href="pulse.html#brief">See practical next steps</a>.</p>${links}</details>`;
}
async function refresh(){
 if(busy)return;
 busy=true;
 let changed=lastDay!==today();if(changed){lastDay=today();day='';week=0;}
 try{
  const [base,recent]=await Promise.all([file('assets/pulse-daily.json'),updates()]);
  const data=validated(base);
  const fingerprint=JSON.stringify([data.check,recent?.check,recent?.press,base.news.length,base.voices.length]);
  const previousError=error;
  error=!recent;
  if(fingerprint!==previous||changed){
   news=data.news;voices=data.voices;checked=data.check;
   bulletin=recent||bulletin;
   if(bulletin){
    const seen=new Set(data.voices.map(r=>r.source));
    voices=[...voices,...bulletin.letters.filter(r=>!seen.has(r.source)).map(readLetter)].sort((a,b)=>b.date.localeCompare(a.date));
   }
   previous=fingerprint;changed=true;
  }
  const displayed=$('daily')?.querySelector('.reviewed');
  if(error!==previousError||displayed&&displayed.textContent!==stamp())changed=true;
 }catch{changed=changed||!error;error=true}
 loading=false;busy=false;
 if(changed)callback?.('refresh');
 document.dispatchEvent(new Event('pulse-checked'));
}
function pool(){
 return voices.filter(r=>kind==='all'||(kind==='letters')===['Letter','Reader response'].includes(r.kind));
}
function weekly(){
 const end=shift(today(),week*-7);
 const days=Array.from({length:7},(_,i)=>shift(end,i-6));
 const subset=pool().filter(r=>days.includes(r.date));
 const dates=days.map(d=>({d,list:subset.filter(r=>r.date===d)}));
 const focus=days.includes(day)?day:subset[0]?.date||end;
 return {days,subset,dates,focus};
}
const count=(n,name='voice')=>n+' '+name+(n===1?'':'s');
function mix(rows){
 return Object.keys(names).map(t=>[t,rows.filter(r=>r.tone===t).length]).filter(([,n])=>n);
}
function desc(rows){
 return mix(rows).map(([t,n])=>n+' '+feeling[t]).join(', ')||'no matching accounts';
}
const stamp=()=>{
 if(!checked)return loading?'Opening the daily review…':'Daily review unavailable.';
 const time=new Date(bulletin?.check.at||checked.checked);
 const label=time.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:zone})+' · '+time.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:zone})+' JM';
 return (error?'Refresh failed · Last check ':Date.now()-time>14*3600000?'Update overdue · Last check ':bulletin.check.sources.length<3?'Partial check ':'Auto check ')+label;
};
function draw(mode,panel){
 const el=$('daily');
 $('method').hidden=el.hidden=mode!=='mood'||!['headlines','voices'].includes(panel);
 if(el.hidden)return;
 const was=document.activeElement?.closest('#daily [data-action]')?.dataset.action;
 const stale=error||(checked&&Date.now()-new Date(bulletin?.check.at||checked.checked)>14*3600000);
 const when=`<span class="reviewed ${stale?'overdue':''}">${stamp()}</span>`;
 $('feed-state').textContent=checked?stamp()+'. '+(bulletin?'Recent links from '+bulletin.check.sources.join(', ')+'. ':'')+'Last editorial review '+date(checked.checked.slice(0,10))+' '+checked.checked.slice(0,4)+'. Automatic links stay for 90 days.':'Daily records unavailable.';
 if(panel==='headlines'||!checked){
  const n=voices.filter(r=>r.date>=shift(today(),-6)).length;
  const expanded=el.querySelector('.wire')?.open;
  el.innerHTML=`<div class="review-line">${when}${panel==='headlines'?'<a href="/pulse.html#newsroom">Gleaner &amp; Observer updates</a>':''}${checked?`<button data-action="visit">${n?count(n)+' in seven days':'Browse the voice archive'} <span>Explore voices</span></button>`:''}</div>${panel==='headlines'?wire():''}`;
  if(expanded&&el.querySelector('.wire'))el.querySelector('.wire').open=true;
  return;
 }
 const {days,dates,subset,focus}=weekly();
 const here=subset.filter(r=>r.date===focus);
 const before=pool().filter(r=>r.date===shift(focus,-1));
 const max=Math.max(4,...dates.map(x=>x.list.length));
 const oldest=voices.at(-1)?.date;
 const btn=(cmd,label,disabled)=>`<button data-action="${cmd}" ${disabled?'disabled':''}>${label}</button>`;
 const rhythm=dates.map(({d,list})=>{
  const pieces=mix(list).map(([t,n])=>`<i class="t-${t}" style="height:${n/max*100}%"></i>`).join('');
  return `<button data-action="${d}" aria-label="${date(d)}, ${count(list.length)}, ${desc(list)}" aria-pressed="${d===focus}"><b>${list.length||'–'}</b><span class="meters" aria-hidden="true">${pieces}</span><span>${date(d)}</span></button>`;
 }).join('');
 const options=Object.entries(kinds).map(([key,label])=>`<button aria-pressed="${kind===key}" data-action="${key}">${label}</button>`).join('');
 const legend=Object.keys(names).filter(t=>t!=='other'||subset.some(r=>r.tone===t)).map(t=>`<span class="tone t-${t}"><span aria-hidden="true">${faces[t]}</span> ${names[t]}</span>`).join('');
 el.innerHTML=`<div class="week-strip">
 <div class="capture"><div class="legend"><b>${count(subset.length)}</b>${legend}</div>
 <div class="tape" role="group" aria-label="Accounts by date of publication. Select a day.">${rhythm}</div></div>
 <div class="week-detail"><div class="channels" role="group" aria-label="Filter published accounts">${options}</div>
 <div class="comparisons" aria-live="polite"><div><b>${date(focus)}</b> ${desc(here)}</div><div><b>${date(shift(focus,-1))}</b> ${desc(before)}</div></div>
 <div class="calendar">${btn('previous','Earlier week',!oldest||days[0]<=oldest||week>=12)}${btn('later','Later week',week===0)}${btn('reset','Latest',!week&&!day&&kind==='all')}</div></div></div>
 <div class="review-line"><span>Tap a day for individual accounts. This isn’t a poll.</span>${when}</div>`;
 if(was)el.querySelector('button[data-action="'+was+'"]:not(:disabled)')?.focus({preventScroll:true});
}
function bind(fn){
 callback=fn;
 $('daily').addEventListener('click',e=>{
  const cmd=e.target.closest('[data-action]')?.dataset.action;
  if(!cmd)return;
  if(cmd==='previous'||cmd==='later'){week+=cmd==='previous'?1:-1;day=''}
  else if(Object.hasOwn(kinds,cmd)){day=weekly().focus;kind=cmd}
  else if(cmd==='visit'||cmd==='reset'){week=0;day='';kind='all'}
  else if(validDay(cmd))day=cmd;
  else return;
  callback('voices');
  if(cmd==='visit'||!$('daily').contains(document.activeElement))$('daily').querySelector('.tape [aria-pressed=true]')?.focus({preventScroll:true});
 });
 refresh();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
 setInterval(()=>{if(!document.hidden)refresh()},600000);
}
window.Daily={
 draw,bind,names,faces,
 snapshot:()=>({today:today(),press:bulletin?.press||[],reports:bulletin?.reports||[],voices,checked,check:bulletin?.check,loading,error,stamp:stamp()}),
 watch(){refresh();document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});setInterval(()=>{if(!document.hidden)refresh()},600000)},
 get focus(){return weekly().focus},
 get ready(){return !!checked},
 accounts:()=>{const {focus,subset}=weekly();return subset.filter(r=>r.date===focus)},
 related:source=>voices.some(v=>v.source===source),
 jump(source){
  const v=voices.find(x=>x.source===source);
  if(!v)return;
  day=v.date;kind='all';week=Math.floor((Date.parse(today())-Date.parse(day))/604800000);
  callback('voices',weekly().subset.filter(x=>x.date===day).indexOf(v));
 },
 stories:(lens,older)=>[...news.filter(n=>n.lens===lens).map(n=>({...n,scope:n.place,period:n.date,daily:true})),...older]
};
})();
