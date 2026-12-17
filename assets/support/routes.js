// Manual public service register. No automatic decisions. Confirm against the agency pages before changing.
export const checked='17 December 2026';
export const sources={
 "path": [
  "PATH · Labour & Social Security",
  "https://www.mlss.gov.jm/departments/path/"
 ],
 "grants": [
  "One-off assistance grants · MLSS",
  "https://www.mlss.gov.jm/departments/rehabilitation/"
 ],
 "offices": [
  "MLSS parish and public assistance numbers",
  "https://www.mlss.gov.jm/contact-us-3/"
 ],
 "kids": [
  "Child Protection and Family Services Agency",
  "https://childprotection.gov.jm/contact/"
 ],
 "emergency": [
  "Jamaica Constabulary Force",
  "https://jcf.gov.jm/contact/"
 ],
 "housing": [
  "Local Government · shelter and drop-in list",
  "https://www.localgovjamaica.gov.jm/resources/homeless-shelter-drop-in-centers-and-transitional-facilities/"
 ],
 "local": [
  "Municipal Social Assistance Programme",
  "https://www.localgovjamaica.gov.jm/the-municipal-social-assistance-programme/"
 ],
 "slb": [
  "SLB · Targeted Loan",
  "https://www.slbja.com/loan_products/targeted/"
 ],
 "slbqual": [
  "SLB · Who can apply",
  "https://www.slbja.com/faq/what-makes-an-individual-eligible-for-a-student-loan/"
 ],
 "slbgrant": [
  "SLB · Grant-in-Aid",
  "https://www.slbja.com/grants/"
 ],
 "jamvat": [
  "Education Ministry · JAMVAT",
  "https://tsap.moey.gov.jm/jamvat"
 ],
 "feeding": [
  "Education Ministry · School Feeding Unit",
  "https://moey.gov.jm/school-feeding-unit/"
 ],
 "mayors": [
  "Local Government · municipal offices",
  "https://www.localgovjamaica.gov.jm/mayors-chief-executive-officers/"
 ],
 "foodback": [
  "Kingston & St. Andrew · Poor Relief example",
  "https://www.ksamc.gov.jm/administration"
 ],
 "charter": [
  "Local Government · Poor Relief services, p. 10",
  "https://www.localgovjamaica.gov.jm/wp-content/uploads/2024/11/Citizens-Charter.pdf#page=10"
 ],
 "primary": [
  "Students’ Loan Bureau",
  "https://www.slbja.com/"
 ],
 "faqs": [
  "SLB · Questions and answers",
  "https://www.slbja.com/frequently-asked-questions/"
 ]
};
// [municipal contact, MLSS parish enquiry, optional service line, service label, overnight listing].
// The municipality is an enquiry route, never described as a shelter. Avoid conflicting or partial facility numbers.
const metro=['922-8647','967-0889','922-6936','Marie Atkins, Kingston',true];
export const areas={
 'Kingston':metro,'St. Andrew':metro,
 'St. Thomas':['982-2227','982-2208','905-7917','Morant Bay drop-in centre'],
 'Portland':['993-2665','993-2259','993-2703','Port Antonio drop-in centre and night shelter',true],
 'St. Mary':['994-2900','676-5797','994-2900','Port Maria drop-in enquiries'],
 'St. Ann':['972-2615','972-0472','972-7171','Buckfield drop-in enquiries'],
 'Trelawny':['954-3228','954-3312','954-3970','Falmouth drop-in enquiries'],
 'St. James':['952-5500',null,'971-9097','Montego Bay drop-in enquiries'],
 'Hanover':['956-2305','956-2255','956-2958','Lucea drop-in centre'],
 'Westmoreland':['955-2655','955-2532','955-2654','Savanna-la-Mar drop-in enquiries'],
 'St. Elizabeth':['965-2256','966-9512','634-3701','Black River drop-in centre'],
 'Manchester':['962-2278','962-2573','961-0167','Candle in the Dark, Mandeville'],
 'Clarendon':['986-2216','986-2472'],
 'St. Catherine':['984-3111','984-4161'],
 'Portmore':['740-7440','984-4161']
};
export const groups=[
 ['shelter','Somewhere to sleep','Tonight or a safer home','night','repair'],
 ['essentials','Food & basic needs','Food, clothing or care','food','care'],
 ['money','Money is tight','PATH or a sudden loss','path','urgent','disaster'],
 ['school','Getting a child to school','Uniforms, meals or exam fees','books','meals','fees'],
 ['study','College or university','Bursaries, service or a loan','award','service','slb','aid']
];
// The question and preparation lists are prompts for a conversation, not official eligibility tests.
export const help={
 night:{
  label:'Tonight',title:'A place to sleep tonight',via:'night',
  text:'Call before travelling. Ask for a night shelter or a referral. A drop-in centre may only offer daytime help.',
  ask:'I need somewhere safe to sleep tonight. Is there space, who can stay, and when and where do I need to arrive?',
  steps:['If children are with you, ask whether you can stay together.','Confirm the address, hours and any ID needed.','If full or closed, ask which service is taking people tonight.'],
  note:'We cannot see bed availability or confirm opening hours. Office lines may be closed at night.',
  refs:['housing','mayors'],also:'repair'
 },
 repair:{
  label:'Housing support',title:'Help with unsafe housing',via:'council',
  text:'The Municipal Social Assistance Programme lists repairs, minor improvements and housing support for households in severe need. This takes assessment and cannot secure a bed tonight.',
  ask:'My home is unsafe. Can I speak to Poor Relief about a housing assessment, or get a referral if I have to leave?',
  steps:['Describe the unsafe conditions.','Ask if a visit or documents are needed.','Confirm the next step and when to follow up.'],
  note:'No current rent payment or housing allocation is promised here.',refs:['local','mayors'],also:'night'
 },
 food:{
  label:'Food & clothing',title:'Food or essentials today',via:'council',
  text:'Ask your municipal corporation for the Poor Relief Department. If you have no means to cover essentials, ask for an assessment or a same-day referral.',
  ask:'I need food or basic supplies today. Where can I get help now? If I can’t reach you in person, can someone take a referral?',
  steps:['Say what you need today and if anyone depends on you.','Ask which service is open and whether you need to bring anything.','Confirm whether any help has to be repaid.'],
  note:'Support varies by parish. A referral does not guarantee supplies.',refs:['mayors','charter','foodback'],also:'path'
 },
 care:{
  label:'No one to care for me',title:'When living alone is no longer safe',via:'council',
  text:'If someone cannot care for themselves and has no one to help, ask the parish Poor Relief team to assess the situation and explain care options.',
  ask:'Someone needs daily care and has no support at home. Can your officer assess them or refer us to a service?',
  steps:['Explain what daily tasks are no longer possible.','Ask whether an officer can visit.','Check how to follow up and what an assessment involves.'],
  note:'This is an enquiry about care. Admission is never confirmed here.',refs:['charter','mayors','foodback'],also:'food'
 },
 path:{
  label:'PATH',title:'Ongoing help for a household',via:'mlss',
  text:'Ask the Ministry of Labour and Social Security (MLSS) for a PATH assessment. The programme supports qualifying households, including those with children, older people or persons with disabilities.',
  ask:'How do I start a PATH assessment in my parish? Which documents do I need and what if I’m missing one?',
  steps:['Check the head of household’s birth certificate, ID and TRN.','Check birth certificates for children and household members aged 60 or over.','Confirm the parish office, other documents and how to follow up.'],
  note:'PATH stands for Programme of Advancement Through Health and Education. The ministry assesses need and decides eligibility.',refs:['path','offices'],also:'food'
 },
 urgent:{
  label:'Urgent expense',title:'A one-off expense you can’t cover',via:'mlss',
  text:'Ask about the Compassionate Assistance Grant for urgent costs such as medication, household items or burial expenses. MLSS lists lack of insurance cover and no other available scheme as conditions.',
  ask:'I have an urgent expense I can’t cover. Could you check whether compassionate assistance or another programme fits?',
  steps:['List the expense and when it is due.','Explain any insurance or other support available.','Ask what estimate, bill or other proof is needed.'],
  note:'This is a one-off grant subject to assessment. No payment date is verified.',refs:['grants','offices'],also:'path'
 },
 disaster:{
  label:'Fire or disaster',title:'After a fire, flood or hurricane',via:'mlss',
  text:'Ask about the Emergency Assistance Grant for uninsured losses from a disaster. This is a request for assistance after a loss, separate from emergency rescue.',
  ask:'My household lost essentials in a disaster. Where do I report the loss and request an assessment?',
  steps:['Explain what happened and what essentials you need.','Ask what evidence is accepted if records were lost.','Ask who will follow up and when.'],
  note:'Do not return to an unsafe building to collect documents.',refs:['grants','offices'],also:'night'
 },
 books:{
  label:'Books & uniforms',title:'When costs keep a child home',via:'mlss',
  text:'If missing uniforms, books or essentials are affecting attendance, ask about the one-off Education and Social Intervention Grant.',
  ask:'School costs are keeping my child out of class. Can I request an Education and Social Intervention Grant? What should the school confirm?',
  steps:['List the missing items and estimated costs.','Ask the school for its supply list or a note on attendance.','Check the application process and what proof MLSS needs.'],
  note:'You can also ask the municipal office about support for uniforms and supplies.',refs:['grants','offices','local'],also:'fees'
 },
 meals:{
  label:'School meals',title:'Food during the school day',via:'school',
  text:'Ask the school office or guidance counsellor about the School Feeding Programme. The Education Ministry describes meal and snack support.',
  ask:'Is meal or snack support available at this school? Who can help us get started?',
  steps:['Ask which days and grades are covered.','Check whether registration or a referral is needed.','Ask about an alternative if meals are unavailable.'],
  note:'Individual school menus and places have not been checked.',refs:['feeding'],also:'food'
 },
 fees:{
  label:'Exam fees',title:'Exam and registration costs',via:'council',
  text:'The Municipal Social Assistance Programme lists support for exam fees, registration and some school charges. Ask the Poor Relief team what is available locally.',
  ask:'My child has an upcoming fee deadline. Is education assistance available, and who should receive the school’s fee notice?',
  steps:['Check the type of fee and due date.','Get the school’s written fee notice if available.','Ask how long assessment takes before relying on payment.'],
  note:'There is no confirmed application deadline or balance of funds here.',refs:['local','mayors'],also:'books'
 },
 award:{
  label:'PATH bursary',title:'Ask about funding you don’t repay',via:'campus',
  text:'Students from PATH households can ask a participating university or teachers’ college about its PATH tertiary bursary. The institution manages applications.',
  ask:'Does this programme qualify for a PATH bursary? If I’m not on PATH, which need-based scholarships or fee arrangements can I ask about?',
  steps:['Have your course name and admission status ready.','Check the application window and grade requirements.','Ask what costs remain after an award.'],
  note:'No current bursary amount, open intake or deadline verified.',refs:['path','offices'],also:'service'
 },
 service:{
  label:'JAMVAT',title:'Trade public service for tuition help',via:'jamvat',
  text:'JAMVAT pairs tuition assistance with 200 hours of public service. The Education Ministry describes 30% of tuition up to J$350,000 after completion. Confirm current terms before committing.',
  ask:'Is JAMVAT taking applications for my academic year? Is my course eligible, and which service placements count?',
  steps:['Check admission or returning-student documents.','Confirm eligible placement sites before starting hours.','Ask when funding reaches the school and what you still owe.'],
  note:'Programme information only. This is not confirmation of an open round.',refs:['jamvat'],also:'slb'
 },
 slb:{
  label:'SLB loan',title:'Borrowing for tuition',via:'slb',
  text:'The Students’ Loan Bureau offers a Targeted Loan for tuition. Jamaican applicants need acceptance into an approved programme at an approved institution. The loan must be repaid with interest.',
  ask:'Is my course approved? What is the full cost including interest and fees, when do payments start, and what happens if I pause my studies?',
  steps:['Check both the institution and the specific programme.','Ask for a written repayment schedule and total cost.','Compare grants and the amount you still need before signing.'],
  note:'The SLB describes deferred repayment. Confirm the current interest terms and your own start date directly. No offer or approval is made here.',refs:['slb','slbqual','faqs'],also:'aid'
 },
 aid:{
  label:'SLB grant',title:'What the SLB grant covers',via:'slb',
  text:'Grant-in-Aid is extra help with school expenses for eligible full-time students. SLB assesses need as part of the loan process. The grant does not need repayment. The loan still does.',
  ask:'Will I be assessed for Grant-in-Aid with my tuition loan? How would the institution pay the grant to me?',
  steps:['Check your full-time status.','Ask how the means test works. SLB says a separate grant application is unnecessary.','Confirm the award and payment process with your institution.'],
  note:'Full-time status alone does not guarantee a grant.',refs:['slbgrant','slb'],also:'award'
 }
};
export const groupOf=id=>groups.find(row=>row.slice(3).includes(id));
export function contact(id,area=''){
 const row=areas[area],via=help[id].via;
 const civic=row?[(area==='Kingston'||area==='St. Andrew'?'Kingston & St. Andrew':area)+' municipal office','876-'+row[0]]:['Local Government ministry','876-618-7360'];
 const pad=['MLSS · Public Assistance','888-991-7284'];
 if(via==='night'&&row?.[2])return [row[3],'876-'+row[2],row[4]?'Night service listed. Call to confirm access.':'Drop-in contact only. Ask for a night referral.',civic];
 if(via==='night')return [...civic,row?'No night service verified here. Ask for a referral.':'Choose a parish for a local number. Ask for a shelter referral.'];
 if(via==='council')return [...civic,'Ask for the Poor Relief Department.',row?['Local Government ministry','876-618-7360']:null];
 if(via==='mlss')return row?.[1]?['MLSS · '+(area==='Portmore'?'St. Catherine':area),'876-'+row[1],'Parish enquiry line. Ask for Public Assistance.',pad]:[...pad,'Ask which parish office handles your request.',['MLSS · Social Security','876-922-8000']];
 if(via==='slb')return ['Students’ Loan Bureau','876-619-4752','Ask the Bureau to confirm the current terms.'];
 if(via==='school')return ['Start at your child’s school',null,'School Feeding Unit',null,sources.feeding[1]];
 if(via==='jamvat')return ['Education Ministry',null,'Check JAMVAT requirements',null,sources.jamvat[1]];
 return ['Ask your financial aid office',null,'Explore schools & funding',null,'/people.html#lens-education'];
}
export const callNumber=n=>'tel:'+(n.length===3?n:'+1'+n.replace(/\D/g,''));
