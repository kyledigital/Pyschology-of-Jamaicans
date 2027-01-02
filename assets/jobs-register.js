/* Government circulars stay on their original, manual review clock. */
(()=>{

 const jobs=[
 ['usf-238','2026-12-16','2026-12-23','Project Officer · ICT infrastructure','Universal Service Fund','local','infrastructure','temporary','Jamaica · public service','unknown','Monitor broadband projects. See pages 4–5 for degree, experience and licence requirements.','Circular 238 invites qualified government officers. See page 1 for how to apply.','https://osc.gov.jm/wp-content/uploads/2026/12/Project-Officer-Level-5-et-al-Universal-Service-Fund.pdf','J$4,263,732–5,734,245 a year','2026-12-29','2 years'],
 ['pcj-235','2026-12-16','2026-12-23','Director, Business Development and Special Projects','Postal Corporation of Jamaica','local','growth','unlisted','Jamaica · public service','unknown','Lead sales development. Marketing and sales training plus five years of management experience requested.','Circular 235 invites qualified government officers. Application details on page 3.','https://osc.gov.jm/wp-content/uploads/2026/12/Director-Business-Development-and-Special-Projects-SEG-3-et-al-Postal-Corporation-of-Jamaica.pdf','J$5,457,937 a year','2026-12-23']
 ].map(([id,checked,reviewBy,title,employer,where,role,type,place,hours,brief,basis,url,pay,deadline,term])=>({id,title,employer,where,role,type,place,hours,brief,basis,url,pay,deadline,term,checked,reviewBy,status:'checked'}));
 const day=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Jamaica'}).format(new Date());
 const valid=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
 const plus=(s,n)=>new Date(Date.parse(s)+n*864e5).toISOString().slice(0,10);
 const employers=['Sutherland','Canonical'];
 function active(date=day(),entries=state.jobs){
  const seen=new Set();
  return entries.filter(j=>{
   const keys=[j.employer+'|'+j.title.toLowerCase()+'|'+j.place.toLowerCase(),j.id,j.url];
   if(j.status!=='checked'||!j.basis||!['local','remote'].includes(j.where)||!j.id||!j.url?.startsWith('https://')||
     !valid(j.checked)||!valid(j.reviewBy)||j.deadline&&!valid(j.deadline)||j.reviewBy>plus(j.checked,j.feed?1:7)||
     date<j.checked||date>j.reviewBy||j.deadline&&date>j.deadline||keys.some(k=>seen.has(k)))return false;
   keys.forEach(k=>seen.add(k));return true
  })
 }
 function listing(row,employer,checked){
  if(!row||typeof row.id!=='string'||typeof row.url!=='string')return;
  const remote=employer==='Canonical',id=row.id.slice(3);
  if(!/^\d{1,20}$/.test(id)||row.id!==(remote?'ca-':'su-')+id)return;
  if(remote?row.url!=='https://job-boards.greenhouse.io/canonical/jobs/'+id:
    !new RegExp('^https://jobs\\.smartrecruiters\\.com/Sutherland/'+id+'(?:-[a-zA-Z0-9_-]+)?$').test(row.url))return;
  if(![row.title,row.place].every(s=>typeof s==='string'&&s.length>0&&s.length<=130&&!/[<>]/.test(s))||
     !valid(row.published)||row.published>checked||!['content','web','paid','creative','support','growth'].includes(row.role)||
     !['full','temporary','part','contract','intern','unlisted'].includes(row.type)||!['shift','unknown'].includes(row.hours))return;
  return {id:row.id,employer,checked,reviewBy:plus(checked,1),status:'checked',feed:true,
   where:remote?'remote':'local',place:row.place,url:row.url,published:row.published,title:row.title,role:row.role,
   hours:row.hours,type:row.type,fullTime:row.fullTime===true,
   basis:remote?'The posting describes a global role and lists Jamaica as a work country. Confirm location, hours and travel with the employer.':
    'The employer lists a Jamaican worksite. Check the posting for qualifications and hours.'};
 }
 function load(data){
  const today=day(),daily=[],issues=[],dates=[];
  if(data.version!==1||!data.sources)throw Error('Unknown job snapshot');
  for(const name of employers){
   const source=data.sources[name],checked=source?.checked;
   if(!valid(checked)||checked>today||!Array.isArray(source.jobs)||today>plus(checked,1)){
    issues.push(name+' unavailable');continue
   }
   const entries=source.jobs.map(row=>listing(row,name,checked)).filter(Boolean);
   if(source.partial||entries.length!==source.jobs.length)issues.push(name+' check incomplete');
   dates.push(checked);daily.push(...entries)
  }
  daily.sort((a,b)=>b.published.localeCompare(a.published));
  // Lead with a recent posting from each feed, then the circulars and the rest.
  const lead=employers.map(name=>daily.find(j=>j.employer===name)).filter(Boolean);
  state.jobs=[...lead,...jobs,...daily.filter(j=>!lead.includes(j))];
  state.completedAt=!issues.length&&data.completedAt?.slice(0,10)===dates[0]&&Number.isFinite(Date.parse(data.completedAt))?data.completedAt:null;
  state.issues=issues;state.dates=[...new Set(dates)].sort();
 }
 async function refresh(){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8500);
  try{
   const response=await fetch('/assets/jobs-daily.json',{cache:'no-cache',credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
   if(!response.ok)throw Error('Job snapshot unavailable');
   load(await response.json())
  }catch{
   state.completedAt=null;state.issues=['Could not refresh employer feeds'];
  }finally{
   clearTimeout(timer);state.loaded=true;
   window.dispatchEvent(new Event('jobs-ready'))
  }
 }
 const state=window.workBoard={jobs,active,dates:[],issues:[],loaded:false};
 state.ready=refresh();
 let last=Date.now();
 function revisit(){
  if(document.hidden||Date.now()-last<300000)return;
  last=Date.now();state.ready=refresh()
 }
 document.addEventListener('visibilitychange',revisit);
 window.addEventListener('pageshow',revisit);
})();
