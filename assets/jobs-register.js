/* Editable, manual register. Public employer links only. See JOBS.md before renewing any dates. */
(()=>{

 const jobs=[
 ['ca-4981245','2026-12-16','2026-12-23','Marketing Associate','Canonical','remote','content','full','Worldwide','unknown','Coordinate campaigns, write product stories and help with social posts.','Global role. Jamaica is a current-work country option on the application. Check travel requirements.','https://job-boards.greenhouse.io/canonical/jobs/4981245'],
 ['su-744000167479509','2026-12-16','2026-12-23','Applications Processing Associate','Sutherland','local','support','temporary','Kingsland, Manchester','unknown','Check documents and enter application data. Four CXC subjects and 30+ words per minute requested.','Jamaica office. Temporary, full-time role.','https://jobs.smartrecruiters.com/Sutherland/744000167479509-applications-processing-associate-full-time-temporary'],
 ['ca-2804965','2026-12-16','2026-12-23','Web Developer','Canonical','remote','web','full','Worldwide','unknown','Build websites with HTML, CSS and JavaScript. Bring a sample of your web work.','Worldwide posting. Jamaica appears in the application’s current-work country list. Confirm travel expectations.','https://job-boards.greenhouse.io/canonical/jobs/2804965'],
 ['su-744000166525628','2026-12-16','2026-12-23','Technical Merchant Banking Support Associate','Sutherland','local','support','full','Portmore, St. Catherine','shift','Talk merchants through technical issues by phone. Troubleshooting and English qualifications required.','On-site training and work in Jamaica. Flexible shifts including weekends and public holidays.','https://jobs.smartrecruiters.com/Sutherland/744000166525628-technical-merchant-banking-support-associate'],
 ['su-744000167305408','2026-12-16','2026-12-23','Patient Scheduling Associate · Radiology','Sutherland','local','support','full','Kingston, St. Andrew','shift','Coordinate bookings and callbacks. Check the qualifications and shift requirements.','Employer lists a Jamaica worksite. Requires flexible availability including weekends and public holidays.','https://jobs.smartrecruiters.com/Sutherland/744000167305408-patient-scheduling-associate-radiology'],
 ['usf-238','2026-12-16','2026-12-23','Project Officer · ICT infrastructure','Universal Service Fund','local','infrastructure','temporary','Jamaica · public service','unknown','Monitor broadband projects. See pages 4–5 for degree, experience and licence requirements.','Circular 238 invites qualified government officers. See page 1 for how to apply.','https://osc.gov.jm/wp-content/uploads/2026/12/Project-Officer-Level-5-et-al-Universal-Service-Fund.pdf','J$4,263,732–5,734,245 a year','2026-12-29','2 years'],
 ['pcj-235','2026-12-16','2026-12-23','Director, Business Development and Special Projects','Postal Corporation of Jamaica','local','growth','unlisted','Jamaica · public service','unknown','Lead sales development. Marketing and sales training plus five years of management experience requested.','Circular 235 invites qualified government officers. Application details on page 3.','https://osc.gov.jm/wp-content/uploads/2026/12/Director-Business-Development-and-Special-Projects-SEG-3-et-al-Postal-Corporation-of-Jamaica.pdf','J$5,457,937 a year','2026-12-23']
 ].map(([id,checked,reviewBy,title,employer,where,role,type,place,hours,brief,basis,url,pay,deadline,term])=>({id,title,employer,where,role,type,place,hours,brief,basis,url,pay,deadline,term,checked,reviewBy,status:'checked'}));
 const day=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Jamaica'}).format(new Date());
 function active(date=day(),entries=jobs){
  const seen=new Set();
  const valid=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
  return entries.filter(j=>{
   const k=j.employer+'|'+j.title+'|'+j.place;
   if(j.status!=='checked'||!j.basis||!['local','remote'].includes(j.where)||!j.id||!j.url?.startsWith('https://')||!valid(j.checked)||!valid(j.reviewBy)||j.deadline&&!valid(j.deadline)||j.reviewBy>new Date(Date.parse(j.checked+'T00:00Z')+7*864e5).toISOString().slice(0,10)||date<j.checked||date>j.reviewBy||j.deadline&&date>j.deadline||[k,j.id,j.url].some(t=>seen.has(t)))return false;
   [k,j.id,j.url].forEach(t=>seen.add(t));return true
  })
 }
 window.workBoard={jobs,active,checked:jobs.map(j=>j.checked).filter(Boolean).sort().at(-1)};
})();
