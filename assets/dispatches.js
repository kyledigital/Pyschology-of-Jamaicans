// Each section is an editorial selection. These labels are never computed from people's answers.
(()=>{
const C=window.CONDITIONS;
const road=(parish,title,figure,unit)=>{
 const r=C.roads.find(x=>x.parish===parish);
 return {title,figure,unit,topic:'Roads',scope:r.parish,parish:r.parish,period:r.date,story:r.fact,limit:r.limit,publisher:r.publisher,source:r.source,more:'alive/?view=roads&parish='+encodeURIComponent(parish),link:'Explore road reports'};
};
const crime=C.safety[1];
window.DISPATCHES={
 good:[
  {topic:'Education',title:'Schools on the mend',scope:'Jamaica',period:'30 Sep 2026',figure:'144',unit:'of 308 schools',ratio:144/308,
   story:'After Hurricane Melissa, repair teams had finished or nearly finished work at 144 severely damaged schools.',
   limit:'The committee grouped completed and nearly completed repairs together. This count cannot tell us how many classrooms were open.',
   publisher:'JIS · 28 Oct 2026',source:'https://jis.gov.jm/oversight-committee-commends-progress-in-post-melissa-school-repairs'},
  {topic:'Crime',title:'Fewer murders recorded',scope:crime.scope,period:crime.to,figure:String(crime.before-crime.after),unit:'fewer reported murders',
   story:'Police recorded '+crime.after+' murders, down from '+crime.before+' for the same dates in 2025.',
   limit:crime.note,source:crime.source,publisher:crime.publisher,more:'alive/?view=safety',link:'Compare police divisions'},
  road('Trelawny','Repairs on southern roads','3','routes with sections repaired')
 ],
 bad:[
  {topic:'Cost of living',title:'Food outpaced inflation',scope:'Jamaica',period:'Oct 2025 – Oct 2026',figure:'10.9%',unit:'food and non-alcoholic drinks',
   story:'Food and non-alcoholic drinks cost 10.9% more than a year earlier. Overall prices rose 8.2%.',
   limit:'These are national price index changes. Your shopping list can move differently.',
   publisher:'STATIN · CPI table II',source:'https://new.statinja.gov.jm/PdfProxy.ashx?u=https%3A%2F%2Fwups.statinja.gov.jm%2FWUP%2F2026Monthly+Publications_CPI+Bulletin+October+2026.pdf_STATINJa.pdf#page=5',more:'life-costs.html#food-ranking',link:'Compare grocery bills'},
  road('St. Thomas','A road edge gave way','1','lane left open')
 ],
 ugly:[
  {topic:'Public spending',title:'A hospital purchase under scrutiny',scope:'Bustamante Hospital for Children',period:'8 Dec 2026',figure:'Value for money',unit:'Investigator’s finding',
   story:'The Integrity Commission’s investigator found that the surgical drill purchase fell short on value for money.',
   limit:'He found no evidence the drill was unsuitable for surgery. The finding concerns procurement.',
   publisher:'Integrity Commission · Chapter 7',source:'https://integrity.gov.jm/sites/default/files/Investigation_Report_Neurosurgical_Drill_SERHA_FINAL_December_2026%20Final_0.pdf#page=69',more:'politics.html#why-here',link:'Follow the investigation'},
  road('Clarendon','Fire beneath the road','Drain destroyed','Shake Hand Corner')
 ]
};
})();
