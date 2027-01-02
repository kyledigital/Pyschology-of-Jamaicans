'use strict';
(()=>{
const journey=document.querySelector('#journey');
const resources={
 path:'https://www.mlss.gov.jm/departments/path/',
 jadep:'https://www.nhf.org.jm/jadep-programme/',
 nhf:'https://www.nhf.org.jm/applying-for-an-nhfcard/',
 nht:'https://www.nht.gov.jm/index.php/safe-refund',
 rules:'https://nht.gov.jm/news-article/nht-accept-refund-applications-only-through-nht-online-starting-january-1-contributors',
 deposit:'https://jis.gov.jm/nht-reminds-contributors-of-crtd-refund-restrictions/',
 types:'https://nht.gov.jm/refunds',
 heart:'https://programmes.heart-nsta.org/',
 office:'https://www.heart-nsta.org/contact/',
 trust:'https://kingstrustinternational.org/where-we-work/our-projects/',
 business:'https://www.jbdc.net/services/business-advisory-services/'
};
const routes=[
 {name:'Check my NHT refund',tag:'01 / Contributions',title:'Refund guide',label:'Check the years',copy:'Find out which contributions to check and how to use NHT Online.',image:'family-street',tone:'#91d9c7',goal:'years'},
 {name:'Prepare for my first job',tag:'02 / Work',title:'First job practice',label:'Try an interview',copy:'Practise a real answer, then explore training in Jamaica.',image:'skill-desk',tone:'#ffda71',goal:'job'},
 {name:'Test my business idea',tag:'03 / Enterprise',title:'Business practice',label:'Check demand',copy:'Check demand before spending money on your first batch.',image:'grocers',tone:'#ffab7a',goal:'sell'},
 {name:'Get help for my household',tag:'04 / Family',title:'Family support',label:'How PATH works',copy:'Find out how Jamaica assesses households and what to ask your parish office.',photo:'schoolyard/5.jpg',tone:'#f0c49c',goal:'family'},
 {name:'Check medicine costs',tag:'05 / Age 60+',title:'Medicine support',label:'Ask about JADEP',copy:'See what to ask a pharmacist about help with specific prescription costs.',photo:'crew/4.jpg',tone:'#ffb570',goal:'meds'},
 {name:'Find help after school',tag:'06 / Study',title:'Study support',label:'Check the PATH grant',copy:'Look into a one-time education grant for eligible PATH students.',photo:'schoolyard/8.jpg',tone:'#99d0db',goal:'study'}
];
const link=(id,words,primary=false)=>'<a target="_blank" rel="noopener noreferrer" href="'+resources[id]+'"'+(primary?' class="btn primary"':'')+'>'+words+'</a>';
const option=(step,words,wide=false)=>'<button class="btn'+(wide?' choice':'')+'" data-to="'+step+'">'+words+'</button>';
const promptBox=(label,line)=>'<div class="prompt"><small>'+label+'</small>'+line+'</div>';
const official='<details><summary>Who can help? What about exceptions?</summary><p>For a mortgage, an early deposit claim or a special refund, ask NHT how the rules apply. Arrears can mean a credit to your loan instead of cash.</p><p>Call NHT on 888-225-5648 or visit a branch. Keep your password and verification code private. Never pay an intermediary to apply.</p><p>'+link('rules','NHT’s 29 December 2026 notice')+' · '+link('deposit','Deposit restrictions')+' · '+link('types','Refund types')+'</p></details>';
const cash='NHT confirms eligibility and how a refund is paid. No cash payment is guaranteed.';
const nhtAction=(headline,text,tip)=>[0,'Your next step',headline,'<p>'+text+'</p>'+promptBox('Ask NHT',tip)+'<div class="choices">'+link('nht','Open NHT’s refund guide',true)+'</div><p class="small">'+cash+'</p>'+official];
const training='<p class="small">Find a course by sector, then ask a '+link('office','HEART/NSTA parish office')+' about entry requirements, costs and the next intake. Places and jobs are not guaranteed.</p><details><summary>Why practise first?</summary><p>'+link('trust','King’s Trust International')+' describes its Get Hired work with HEART/NSTA in Jamaica. That programme inspired this exercise. This independent guide is from Learn Jamaica. Ask HEART about current availability.</p></details>';
const steps={
 family:[3,'Household assessment · PATH','Start with your parish office','<p>The Programme of Advancement Through Health and Education (PATH) offers cash grants to qualifying households. The Ministry of Labour and Social Security assesses your household and checks the information you provide.</p>'+promptBox('Ask your parish office','“How can I arrange a PATH assessment? What records should I bring for each person in my household?”')+'<div class="choices">'+link('path','See the official PATH checklist',true)+'</div><p class="small">If the page is slow, call Social Security at <strong>876-922-8000</strong> and ask for the PATH office in your parish.</p><p class="small">Parenting or caring for someone alone does not guarantee approval. Check the school attendance and health visit requirements with the Ministry.</p>'],
 meds:[4,'Age 60+ · JADEP','Check the medicine list','<p>The Jamaica Drug for the Elderly Programme (JADEP) covers specific medicines for selected chronic conditions for residents of Jamaica aged 60 or over. For NHFCard holders who meet the criteria, the benefit applies automatically. A dispensing fee can still apply.</p>'+promptBox('Ask the pharmacist','“Is this prescription covered by JADEP at this pharmacy? What fee would I pay?”')+'<div class="choices">'+link('jadep','Check NHF’s JADEP list',true)+link('nhf','How to get an NHFCard')+'</div><p class="small">Keep your health information private. Your pharmacist or the National Health Fund can confirm coverage.</p>'],
 study:[5,'Study · PATH grant','Check your school record','<p>Ask about the one-time post-secondary grant if you’re registered in a PATH household, received at least one PATH payment while in secondary school and are enrolled in an approved programme.</p>'+promptBox('Ask your parish office','“Is my programme approved? What proof of enrolment do you need, and when should I apply?”')+'<div class="choices">'+link('path','Check PATH education grants',true)+'</div><p class="small">If the page is slow, call Social Security at <strong>876-922-8000</strong> and ask for the PATH office in your parish.</p><p class="small">Look under PATH Affiliated Interventions. The Ministry confirms eligibility. Tertiary bursaries have a separate process.</p>'],

 years:[0,'First check · 2027 refund window','Did you contribute to NHT in 2019 or earlier?',
  '<p>The National Housing Trust opened regular refund applications on 1 January 2027 for unrefunded contributions from those years.</p><div class="choices">'+option('paid','Yes')+option('later','No')+option('unsure','Unsure')+'</div><p class="small">Keep your TRN, payslips and bank details private. This guide needs none of them.</p>'+official],
 paid:[0,'Second check · Those same years','Any contributions still unclaimed?',
  '<p>Leave out amounts already refunded or used early towards a housing deposit.</p><div class="choices">'+option('check','Yes')+option('already','No')+option('unsure','Unsure')+'</div>'+official],
 check:nhtAction('Check your unclaimed years','Use NHT’s own guide to reach NHT Online. Register and verify your profile or check an existing one. Regular applications now go through NHT Online only.','Which years can I still claim, and how would I receive the refund?'),
 already:nhtAction('Check the record first','Money already refunded or used through the Contributions Refund Towards Deposit facility cannot be claimed twice. If your records disagree, ask NHT to check them.','Could you confirm which years have already been paid or credited?'),
 later:nhtAction('Your years come later','Contributions made only from 2020 onwards fall outside the 2027 regular window. NHT has separate rules for special refunds.','When can I check my first year, and do any special rules apply?'),
 unsure:nhtAction('Start with your statement','Use NHT’s official guide to reach NHT Online. Check your contribution record there or ask a branch for help.','Can you help me check which years I paid in and what I already received?'),
 job:[1,'Practice · Half-Way Tree','“Have you worked with customers?”','<p>You helped your aunt at her stall last summer. A shop manager asks about your experience. Which answer gives a clearer picture?</p><div class="choices">'+option('jobHint','“I’m friendly and I work hard.”',true)+option('jobReady','“At my aunt’s stall, I took orders and checked the change.”',true)+'</div>'],
 jobHint:[1,'Practice · One more try','Show what you did','<p>Being friendly helps. Give the manager a moment they can picture. What did a customer need and how did you help?</p><div class="choices">'+option('job','Try the question again')+option('jobReady','See an example')+'</div>'],
 jobReady:[1,'Your next step','Use a real example','<p>The market answer shows two skills an employer can picture. Use your own story from home, school or volunteering. Practise saying it out loud.</p>'+promptBox('Try it in 20 seconds','“Someone needed ___. I helped by ___. The result was ___.”')+'<div class="choices">'+link('heart','Find training at HEART/NSTA',true)+'</div>'+training],
 sell:[2,'Practice · Saturday market','Would anyone buy your pepper sauce?','<p>Friends love your recipe. You want to know if people would pay for a bottle. What would you try first?</p><div class="choices">'+option('sellReady','Ask potential customers what they bought last time.',true)+option('sellHint','Order bottles for a big first batch.',true)+'</div>'],
 sellHint:[2,'Practice · Think it through','A big batch ties up money','<p>Friends might love the recipe and still have a full fridge. Before you buy bottles, find out how customers shop.</p><div class="choices">'+option('sell','Try again')+option('sellReady','Get a question to ask')+'</div>'],
 sellReady:[2,'Your next step','Talk to three people','<p>Try three people who already buy pepper sauce. Write down their answers on paper and look for a pattern. Interest alone does not prove demand.</p>'+promptBox('Ask in your own words','“What size bottle did you buy last time? What made you choose that one?”')+'<div class="choices">'+link('business','Explore JBDC business advice',true)+'</div><p class="small">Ask the Jamaica Business Development Corporation about start-up costs, requirements and advisory fees before you spend. This exercise offers no funding or sales guarantee.</p>']
};
let stack=[];
const filters=[['I’ve paid NHT','years'],['I’m job hunting','job'],['I work for myself','sell'],['I care for a family','family'],['I’m 60+','meds'],['I’m studying','study']];
const selected=new Set();
function updateGoals(){
 const all=document.querySelectorAll('.card');
 all.forEach(card=>card.hidden=selected.size>0&&!selected.has(card.dataset.to));
 document.querySelectorAll('[data-match]').forEach(b=>b.setAttribute('aria-pressed',String(selected.has(b.dataset.match))));
 const count=selected.size;
 document.getElementById('showAll').hidden=!count;
 document.getElementById('results').textContent=count?count+(count===1?' idea to explore':' ideas to explore'):'Explore all six';
}
function art(r){return '/assets/images/'+(r.photo||r.image+'.svg')}
// Contact details and entry conditions checked 1 January 2027.
// Exercises, questions, pathway connections and examples are Learn Jamaica editorial content.
const lj='/';
const destinations={
  applicants:['HEART entry requirements','https://www.heart-nsta.org/for-applicants/'],
  training:['HEART training directory',resources.heart],
  apprentice:['Registered Apprenticeship Programme','https://www.heart-nsta.org/on-the-job-learning/'],
  advising:['JBDC business advice',resources.business],
  jbdc:['JBDC contact details','https://www.jbdc.net/contact-us/'],
  location:['HEART office directory',resources.office],
  exchange:['Explore jobs on the Ministry’s LMIS portal','https://lmis.gov.jm/'],
  libraryAccess:['Jamaica Library Service','https://www.jls.gov.jm/programmes-services/'],
  library:['Find a library by parish',lj+'workshop.html#library'],
  support:['Find help with food or a place to stay',lj+'support.html#need'],
  cv:['Build my first CV',lj+'workshop.html#cv'],
  quote:['Price a service',lj+'workshop.html#quote'],
  jobs:['Compare two jobs',lj+'workshop.html#jobs'],
  careers:['Explore other careers',lj+'next-move.html#finder'],
  guide:['See how prior learning works',lj+'next-move.html#heart']
};
// One published contact per parish, including a shared Kingston / St Andrew listing.
// Names denote the area chosen for an enquiry, not the location of a guaranteed place.
const heartOffices={
 'Clarendon':['22A Manchester Avenue, May Pen','876-986-6172'],
 'Hanover':['Shop 1, Uptown Shopping Centre, Lucea','876-956-2567'],
 'Kingston':['7 Ripon Road, Kingston 5 · Kingston & St Andrew','876-968-4419'],
 'Manchester':['Shops 1 & 2, Caledonia Mall, Mandeville','876-962-0543'],
 'Portland':['Shop 7, West Harbour Plaza, 22 West Street, Port Antonio','876-993-9366'],
 'St Andrew':['7 Ripon Road, Kingston 5 · Kingston & St Andrew','876-968-4419'],
 'St Ann':['45 Main Street, St Ann’s Bay','876-972-0226'],
 'St Catherine':['32 Brunswick Avenue, Spanish Town','876-943-9817'],
 'St Elizabeth':['Shops 7–10, Business Centre, Santa Cruz','876-966-9710'],
 'St James':['11 Dome Street, Montego Bay','876-952-4967'],
 'St Mary':['Sandside, Trinity, Port Maria','876-994-2068'],
 'St Thomas':['14A Queen Street, Morant Bay','876-982-1215'],
 'Trelawny':['Shops 3–4, Kens Plaza, 85 Market Street','876-617-5578'],
 'Westmoreland':['Barracks Road, Savanna-la-Mar','876-918-2218']
};
const directions={
 paid:{face:'nia',label:'Find paid work',title:'Turn everyday work into a CV',next:'Name one task you’ve done for someone. Practise explaining what you did and how you knew the job was done well.',
  body:'The Ministry’s Electronic Labour Exchange offers free CV help, interview practice and job matching. Ask for your parish office. A match depends on vacancies and requirements.',
  ask:'Can someone help me put my experience on a CV and check entry-level jobs nearby? What can I use if I have no employer reference?',
  week:'Choose one opening. Check the hours, pay and bus fare before applying.',proof:'exchange',tool:'cv',other:'trade',contact:'labour'},
 trade:{face:'roy',label:'Learn a trade',title:'Learn alongside a tradesperson',next:'Pick a trade you’d like to try, such as vehicle repair, plumbing or carpentry. Write down one job you’d like to watch a trained person do.',
  body:'HEART’s Registered Apprenticeship Programme places trainees with a firm for 1–4 years. The published minimum is age 17 and completion of Grade 9. Ask about the trade, entry checks and pay before committing.',
  ask:'I’d like to learn a trade. Which apprenticeships are taking people near me? Is there pay, and what do I need to start?',
  week:'Find out when the next intake starts. If it’s full, ask for another centre or a shorter course.',proof:'apprentice',tool:'training',other:'digital',contact:'heart'},
 digital:{face:'dre',label:'Try digital or creative work',title:'Make your first piece of work',next:'Imagine a cookshop needs a lunch advert. On paper or on your phone, sketch one dish, the opening hours and how to order. No paid software needed.',
  body:'Use HEART’s programme directory to explore ICT or creative training. Ask which beginner options are available and whether the centre provides a computer.',
  ask:'I’d like to try digital work. Is there a beginner course with computer access? Could I see an example of what students make?',
  week:'Show someone the advert for five seconds. Ask what’s on offer and how to get it. Improve the part they missed and keep both versions.',proof:'applicants',tool:'training',other:'business',contact:'heart'},
 business:{face:'bev',label:'Work for myself',title:'Test a service before spending',next:'Pick one service you could offer. Ask a potential customer how they last got it done and what mattered to them. Hold off on buying supplies.',
  body:'The Jamaica Business Development Corporation (JBDC) answers questions about starting a business and working out costs. Ask what support is available before registration and what fees apply.',
  ask:'I have a service idea. Can I get help working out costs before I register? What would that advice cost?',
  week:'Ask two more people. Compare their needs with your time, travel and materials. Work out what you would have to charge.',proof:'advising',tool:'quote',other:'paid',contact:'business'},
 prior:{face:'fitz',label:'Get my skills recognised',title:'Show what you already know',next:'Think of one task you can do well. List when you did it, how you checked your work and who could confirm it. Keep any records private.',
  body:'HEART’s Prior Learning Assessment can consider self-employment and informal learning. Applicants must be 17+ with evidence of at least 3 years in that field in the last 7, a working email and mobile number. Assessment determines certification.',
  ask:'Does my type of work qualify for prior learning assessment? What evidence can I bring, and what can I do if I need more experience?',
  week:'Ask whether testimonials or job records fit the standard. If you’re still building experience, ask about training for that skill.',proof:'applicants',tool:'guide',other:'trade',contact:'heart'},
 explore:{face:'tash',label:'I’m not sure yet',title:'Try two possibilities',next:'Ask someone about a job you’re curious about. Then try a small task from another field, like drawing a menu for a shop. Which would you like to try again?',
  body:'The Ministry’s Electronic Labour Exchange offers free career guidance. Ask to talk through two options with a person, even if you’ve never had a job title.',
  ask:'I’m thinking about what to do next. Can I talk with someone about two types of work and what the first step would be?',
  week:'Pick the option you want to explore further. Find out what a normal day looks like and how a beginner gets started.',proof:'exchange',tool:'careers',other:'digital',contact:'labour'}
};
// An example can suggest a skill. It cannot establish aptitude or eligibility.
const experiences={
 clean:['I clean windows or vehicles','Attention to detail','I cleaned windscreens and checked for streaks before finishing.','business'],
 people:['I talk to customers','Customer service','I listened to what the customer needed and explained what I could do.','paid'],
 fix:['I fix or build things','Problem solving','I worked out what was wrong, made a repair and checked the result.','trade'],
 care:['I help look after someone','Planning and care','I organised daily tasks and checked what help was needed.','paid'],
 money:['I sell or handle money','Working with numbers','I checked orders, took payments and counted the change.','business'],
 online:['I make things on my phone','Creative communication','I made a short post to explain an idea and changed it after feedback.','digital']
};
const hurdles={
 income:['I need income soon','Look for paid work alongside your plan','Ask the Labour Ministry about job matching now. Check pay and the first payday before giving up existing work.','exchange'],
 paper:['I don’t have certificates','Ask about another entry route','HEART uses a diagnostic assessment for first-time applicants without qualifications. Each course still has entry rules. Ask what you can do if you haven’t completed Grade 9.','applicants'],
 fare:['Travel or fees are a stretch','Call before spending on travel','Ask about nearby or part-time options, the full cost including tools, and any fare support. Availability varies.','location'],
 web:['I have little data or no computer','Use a library computer','Jamaica Library Service offers free computer and internet access. Check opening times and availability first. Sign out after using a shared computer.','library'],
 time:['I have work or care duties','Ask for times that fit','Write down two times you can attend. Ask about part-time training or shifts that fit those hours.','applicants'],
 forms:['I’d like help reading or filling forms','Ask for help applying','Ask HEART for an assisted application. For help with reading and maths, ask about Adult Basic Education. It is for people aged 17+ out of school, with a placement test, email and mobile number.','applicants']
};
const contacts={
 labour:['Ministry of Labour · Ask for job services','876-922-9500','exchange'],
 heart:['HEART/NSTA · National enquiries','876-994-3278','location'],
 business:['JBDC · Business enquiries','876-928-0275','jbdc']
};


const backupQuestions={
 paid:'If there’s no vacancy, ask “Can I get help with my CV while I wait? When should I check back?”',
 trade:'If you need more schooling, ask “What can I start at my level? Is there a class I could join before the next intake?”',
 digital:'If the course is full, ask “Can I visit a centre to practise, or is there a beginner workshop I could try?”',
 business:'If advice costs more than you can manage, ask “Is there an introductory group session or a free place to start?”',
 prior:'If your work record is too short, ask “Which tasks should I document from now on? Who can show me an example?”',
 explore:'If you can’t get an appointment, ask “When is the next group session? Is there another office I can try?”'
};

const portrait=name=>`<img alt="" src="/assets/images/cast/${name}.webp">`;
const goTo=(id,label,cls='')=>`<a href="${destinations[id][1]}" rel="noopener noreferrer" target="_blank" class="${cls}">${label||destinations[id][0]}</a>`;
const toggle=(group,id,text,pressed)=>`<button class="pick" data-${group}="${id}" aria-pressed="${pressed}"><span>${text}</span><i aria-hidden="true"></i></button>`;
const nextStep=(step,label)=>`<button class="btn primary" data-path="${step}">${label}</button>`;
const dial=(n)=>`<a class="dial" href="tel:+1${n.replaceAll('-','')}">${n}</a>`;
const picker={goal:'',experience:'',hurdles:new Set(),parish:'',view:''};
function forget(){
 picker.goal=picker.experience=picker.parish=picker.view='';
 picker.hurdles.clear();
}
function entry(){
 return `<section class="offer" aria-label="Personal opportunity guide"><div class="cast" aria-hidden="true">${['roy','nia','dre'].map(portrait).join('')}</div>
 <div class="pitch"><small>Each one, teach one</small><h1 tabindex="-1">Where could I go <em>next?</em></h1>
 <p>Find work, learn a skill or take a different path. Start with what you want, even if you’ve never had a formal job.</p>
 ${nextStep('goal','Help me find my next step')}<span>3 questions · No sign-up</span></div></section>
 <div class="shortcuts"><a class="browse-open" href="#openings">See openings by parish</a>${goTo('support')}<a href="#choices">Browse all six guides</a></div>`;
}
const stages={
 goal:['What would you like to try?','Pick one to start. You can explore every option.'],
 experience:['What have you done before?','Choose one example. Helping at home, unpaid work and odd jobs count.'],
 hurdles:['What could get in the way?','Choose any that fit or go straight to your options.']
};
function enterStage(name){
 picker.view=name;
 const i=Object.keys(stages).indexOf(name),b=i===0?'home':i===1?'goal':i===2?'experience':'hurdles';
 const rails=`<div class="rails"><button class="text" data-path="${b}">${i===0?'All guides':'Back'}</button><button class="text" data-path="home">Start over</button></div>`;
 if(i<0){journey.innerHTML=rails+showPlan()}
 else{
  const [t,sub]=stages[name];
  const qs=i===0?Object.entries(directions).map(([id,r])=>`<button class="pick dream" data-goal="${id}" aria-pressed="${picker.goal===id}">${portrait(r.face)}<span>${r.label}</span></button>`).join(''):
    i===1?Object.entries(experiences).map(([id,x])=>toggle("experience",id,x[0],picker.experience===id)).join(''):
    Object.entries(hurdles).map(([id,x])=>toggle("barrier",id,x[0],picker.hurdles.has(id))).join('');
  journey.innerHTML=rails+`<section class="questions">
   <div class="phase"><small>Step ${i+1} of 3</small><div aria-hidden="true">${[0,1,2].map(n=>`<b class="${n<=i?'filled':''}"></b>`).join('')}</div></div>
   <h2 id="qtitle" tabindex="-1">${t}</h2><p>${sub}</p>
   <div class="picks" role="group" aria-labelledby="qtitle">${qs}</div>
   ${i===1?'<button class="text" data-experience="">I’m not sure or I’d rather skip</button>':''}
   ${i===2?district('Choose a parish (optional)'):''}
   ${i===2?nextStep('plan','Show my options'):''}
   </section><div class="shortcuts">${goTo('support')}<span>Nothing here affects eligibility.</span></div>`;
 }
 if(i<0)mountOpenings();
 journey.querySelector('h2').focus({preventScroll:true});window.scrollTo(0,0);
}
function neighbourhood(){
 const spot=heartOffices[picker.parish];
 return spot?`<b>${spot[0]}</b>${dial(spot[1])}`:`<b>HEART/NSTA · National enquiries</b>${dial(contacts.heart[1])}`;
}
function district(label='Parish'){
 return `<label class="district" for="district">${label}<select id="district"><option value="">All Jamaica</option>${Object.keys(heartOffices).map(n=>`<option${picker.parish===n?' selected':''}>${n}</option>`).join('')}</select></label>`;
}
function localTraining(){
 return `<div class="local" id="enquiries" tabindex="-1"><b>HEART/NSTA training enquiries</b>
 <div id="nearby" aria-live="polite">${neighbourhood()}</div>
 <p class="small">Call to confirm the right office, opening hours and courses before travelling. ${goTo('location')}</p><div data-evidence="heart"></div></div>`;
}
function phone(key){
 const [name,n,src]=contacts[key];
 return `<div class="contact"><b>${name}</b>${dial(n)}${key==='labour'?'<p class="small">1F North Street, Kingston. Ask about help at your parish office.</p>':goTo(src)}</div>`;
}
function personalStep(id,e){
 if(e==='clean'){
 if(id==='digital')return 'Design a flyer for a car wash on paper or on your phone. Show what the wash includes, where to go and when it opens. No equipment to buy.';
 if(id==='business')return 'Imagine offering window cleaning to shops. Ask a shopkeeper how they last arranged it, what they cared about and how often they needed it. Hold off on buying supplies.';
 if(id==='paid')return 'Think of a time you checked a windscreen for streaks or spoke to a customer. Use that detail to show how you work. Try the CV tool below.';
 if(id==='trade')return 'Curious about vehicle repair? Think of a question to ask a mechanic about inspecting a vehicle. Or choose a different trade, like carpentry. Ask to observe a trained person.';
 }
 if(e==='care'&&id==='paid')return 'Think about a day you planned meals or errands for someone. Describe how you organised the work without sharing private family details.';
 if(e==='money'&&id==='business')return 'Pick one small product you might sell. Ask three people where they last bought it, what they chose and why. Compare replies before ordering stock.';
 if(e==='fix'&&id==='trade')return 'Name a repair you’ve helped with. Ask a training centre what the next skill would be and whether a placement could teach it.';
 return directions[id].next;
}
function showPlan(){
 const {goal,experience,hurdles:needs}=picker;
 const r=directions[goal],e=experiences[experience],contact=r.contact;
 const askFirst=needs.has('paper')&&goal==='trade'?'I don’t have certificates. Can I take a skills check? If I don’t meet the Grade 9 requirement, where can I start?':r.ask;
 const pair=Array.from(new Set([needs.has('income')?'paid':'',e?.[3],r.other,'trade','business','digital','paid'])).filter(k=>k&&k!==goal).slice(0,2);
 const cards=keys=>keys.map(id=>`<button data-other="${id}" class="pick dream">${portrait(directions[id].face)}<span>${directions[id].label}</span></button>`).join('');
 const more=Object.keys(directions).filter(k=>k!==goal&&!pair.includes(k));
 const tools=needs.size?`<section class="helps" tabindex="-1" id="help"><h3>What could help now</h3>${[...Object.keys(hurdles)].filter(id=>needs.has(id)).map(id=>{
  const [,head,text,src]=hurdles[id];
  return `<div class="tip" data-tip="${id}"><b>${head}</b><p>${text}</p>${goTo(src)}${id==='web'?' · '+goTo('libraryAccess'):''}</div>`;
 }).join('')}</section>`:'';
 return `<div class="plan">
  <section class="lead">
   <div class="ticket">${portrait(r.face)}<div><small>${r.label}</small><h2 tabindex="-1">${r.title}</h2></div></div>
   <nav class="jump" aria-label="My plan"><button data-jump="practice">First step</button><button data-jump="call">Who to call</button>${needs.size?'<button data-jump="help">Help now</button>':''}<button data-jump="alternatives">Other paths</button></nav>
   ${needs.has('income')?'<div class="paid-now"><b>Looking for paid work now?</b> Ask the Labour Ministry about free job matching.'+dial(contacts.labour[1])+'</div>':''}
   ${boardHTML(false)}
  </section>
  <section class="first" tabindex="-1" id="practice">
   <small>One thing to try today</small><p>${personalStep(goal,experience)}</p>
   ${e?`<div class="confidence"><small>A skill you could show</small><h3>${e[1]}</h3><p>“${e[2]}”</p><p class="small">Use your own words. Only say what’s true for you.</p></div>`:''}
   <div class="actions">${goTo(r.tool,null,'btn primary')} ${['paid','business'].includes(goal)?option(goal==='paid'?'job':'sell',goal==='paid'?'Practise an interview':'Test an idea'):''}</div>
   <p class="week"><b>This week</b> ${r.week}</p><div data-evidence="${goal==='business'?'business':'training'}"></div></section>
  <section class="handoff" tabindex="-1" id="call"><small>Talk to someone</small><h3>${contact==='labour'?'Ask for job guidance':contact==='business'?'Discuss your idea':'Ask about training'}</h3>
   <div class="say">“${askFirst}”</div>
   ${contact==='heart'?localTraining():phone(contact)}
   <p>${r.body}</p>${goTo(r.proof)}

   <details class="fallback"><summary>What if I get stuck?</summary>
   <p>${backupQuestions[goal]}</p>
   <p>${contact==='heart'?'No answer? Try the national HEART line or another office in the directory.':'No answer? Check the organisation’s site for another way to reach them before making a trip.'}</p>
   ${contact==='heart'?dial(contacts.heart[1]):''}</details>
   <p class="small">Check dates, requirements and costs directly. This is a place to ask, with no placement guaranteed.</p>
  </section>
  ${tools}
  ${contact!=='heart'?localTraining():''}
  <section class="options" tabindex="-1" id="alternatives"><h3>Where else could you go?</h3><p>Your choice of work is yours. Switch paths and keep the same answers.</p>
   <div class="picks">${cards(pair)}</div>
   <details><summary>See every other path</summary><div class="picks">${cards(more)}</div></details>
   <div class="shortcuts"><button class="text" data-path="goal">Change my answers</button>${goTo('careers')}${goTo('support')}</div></section>
 </div>`;
}
const parishes=Object.keys(heartOffices);
const board=window.opportunityData;
const boardHTML=standalone=>board?.panel(district(),standalone,picker)||'<a href="/find-opportunities.html">Browse jobs</a>';
function mountOpenings(){
 board?.display(picker,parishes,true);
 board?.annotate();
}
function refreshOpenings(){
 board?.display(picker,parishes);
 board?.annotate();
}
window.addEventListener('openings-ready',refreshOpenings);
window.addEventListener('jobs-ready',refreshOpenings);
for(const type of ['change','input','click'])journey.addEventListener(type,event=>{
 if(type==='change'&&event.target.id==='district'){
  picker.parish=event.target.value;
  const nearby=document.getElementById('nearby');
  if(nearby)nearby.innerHTML=neighbourhood();
  const group=document.getElementById('op-group');
  if(group)group.value='local';
  board?.display(picker,parishes,true);
 }
 board?.handle(event,picker,parishes);
});
journey.addEventListener('click',event=>{
 const node=event.target.closest('button');
 if(!node)return;
 const d=node.dataset;
 if(d.jump){const block=document.getElementById(d.jump);block.focus({preventScroll:true});block.scrollIntoView();return}
 if(d.path==='home'){clearEntry();forget();stack=[];selected.clear();paint();return}
 if(d.path){enterStage(d.path);return}
 if(d.goal){picker.goal=d.goal;enterStage('experience');return}
 if(d.experience!==undefined){picker.experience=d.experience;enterStage('hurdles');return}
 if(d.barrier){
  if(picker.hurdles.has(d.barrier))picker.hurdles.delete(d.barrier);else picker.hurdles.add(d.barrier);
  node.setAttribute('aria-pressed',String(picker.hurdles.has(d.barrier)));return;
 }
 if(d.other){picker.goal=d.other;enterStage('plan');return}
});

function paint(moveFocus=true){
 const step=stack.at(-1);
 if(!step&&picker.view==='plan'){enterStage('plan');return}
 if(!step){
  journey.innerHTML=entry()+'<div class="heading" id="choices" tabindex="-1"><h2>What can I do <em>today?</em></h2><p>Pick what fits you or someone you’re helping. Choose as many as you like.</p></div><div class="filters" role="group" aria-label="Optional situations">'+filters.map(([name,key])=>'<button type="button" data-match="'+key+'">'+name+'</button>').join('')+'</div><div class="count"><span role="status" id="results"></span><button class="text" id="showAll" type="button">Show all</button></div><div class="cards">'+routes.map(r=>'<button class="card" style="--tone:'+r.tone+'" data-to="'+r.goal+'"><img class="art" src="'+art(r)+'" alt=""><span class="copy"><small>'+r.tag+'</small><strong>'+r.name+'</strong><span class="meta">'+r.copy+'</span><span class="start">'+r.label+'</span></span></button>').join('')+'</div>';
  updateGoals();
  if(board&&board.day()>'2027-12-31')journey.querySelector('[data-to="years"] .meta').textContent='Check the latest contribution year with NHT.';
 }else{
  let [i,label,title,body]=steps[step], r=routes[i];
  if(i===0&&board&&board.day()>'2027-12-31'){
   label='NHT refunds';title='Check the latest refund year';body=link('types','Check directly with NHT',true);
  }
  const topic=['nht','training','business','family','jadep','study'][i];
  body+='<div data-evidence="'+topic+'"></div>';
  if(['study','job'].includes(step))body+='<a class="btn" href="#openings">See current openings</a>';
  journey.innerHTML='<div class="rails"><button class="text" data-to="back">Back</button><button class="text" data-to="home">Start over</button></div><section class="panel" style="--tone:'+r.tone+'"><div class="side"><img src="'+art(r)+'" alt=""><b>'+r.title+'</b></div><div class="content"><span class="kicker">'+label+'</span><h2 tabindex="-1">'+title+'</h2>'+body+'</div></section>';
 }
 board?.annotate();
 if(moveFocus){journey.querySelector('h1,h2').focus({preventScroll:true});window.scrollTo(0,0)}
}
journey.addEventListener('click',event=>{
 const match=event.target.closest('[data-match]')?.dataset.match;
 if(match){if(selected.has(match))selected.delete(match);else selected.add(match);updateGoals();return}
 if(event.target.id==='showAll'){selected.clear();updateGoals();document.querySelector('[data-match]').focus();return}
 const btn=event.target.closest('button[data-to]');if(!btn)return;
 const step=btn.dataset.to;
 if(step==='home'){clearEntry();forget();stack=[];selected.clear()}
 else if(step==='back'){stack.pop();if(!stack.length)clearEntry()}
 else if(['job','sell'].includes(step))stack=[step];
 else stack.push(step);
 paint();
});
// Only public entry points go into a link. No answers or locations are encoded.
function clearEntry(){if(location.hash)history.replaceState(null,'',location.pathname)}
function startLink(){
 const entryPoint=location.hash;
 if(!['#start','#nht','#choices','#openings'].includes(entryPoint)) return false;
 forget();stack=[];selected.clear();
 if(entryPoint==='#openings'){
  // Only a deliberate same-tab guide link can carry these fixed filters. Read once.
  let preset;
  try{
   const key='lj-openings-once';
   const value=sessionStorage.getItem(key);sessionStorage.removeItem(key);
   const v=JSON.parse(value);
   if(v&&v.until>Date.now()&&v.until<=Date.now()+60000){
    if(parishes.includes(v.parish))picker.parish=v.parish;
    if(['paid','prior','trade','business','digital'].includes(v.goal))picker.goal=v.goal;
    preset=v;
   }
  }catch{}
  journey.innerHTML=`<div class="rails"><button class="text" data-path="home">All guides</button><button class="text" data-path="goal">Help me choose</button></div><div class="direct-board">${boardHTML(true)}${localTraining()}</div>`;
  if(preset&&board){
   if(preset.remote===true)document.getElementById('op-group').value='remote';
   if(['evening','weekend','part-time','full-time'].includes(preset.hours))document.getElementById('op-query').value=preset.hours;
  }
  mountOpenings();
  document.getElementById('openings')?.focus({preventScroll:true});window.scrollTo(0,0);
 }else if(entryPoint==='#choices'){
  paint(false);
  const choices=document.getElementById('choices');
  choices.focus({preventScroll:true});
  choices.scrollIntoView();
 }else if(entryPoint==='#start')enterStage('goal');
 else{stack=['years'];paint()}
 return true;
}
window.addEventListener('hashchange',()=>{if(!startLink()){forget();stack=[];selected.clear();paint()}});
if(!startLink())paint(false);
})();
