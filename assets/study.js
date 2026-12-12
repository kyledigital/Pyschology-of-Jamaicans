(() => {
 'use strict';
 const {providers,pathways,checked,journeys,directory,notices,weekend}=window.studyRegister;
 const $=id=>document.getElementById(id);
 const view=$('study-guide');
 const names=Object.keys(providers);
 const option=(k,v,selected)=>`<option value="${k}" ${selected===k?'selected':''}>${v}</option>`;
 const link=(url,txt,cls='')=>`<a class="${cls}" href="${url}" target="_blank" rel="noopener noreferrer">${txt}</a>`;
 const resource=([label,url],cls)=>link(url,label,cls);
 const nav={study:'Study',aid:'Funding',trip:'Travel',compare:'Compare'};
 const priorities={compare:'What can I study?',funding:'How could we pay?',commute:'Can we get there?'};
 let person='uwi',other='utech',mode='study',priority='compare',filter='all',route='19Ax',day='weekday',direction='out';
 const tripSource=()=>`<div class="edu-links">${link(directory,'JUTC route finder') }${link(notices,'Service notices')}</div>`;
 const localDay=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Jamaica',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const within=j=>localDay()>=j.from&&localDay()<=j.until;
 const valid=j=>j?.from==='2026-08-26'&&j.until==='2026-12-15'&&j.pdf?.startsWith('https://jutc.gov.jm/')&&
   [j.out,j.back].every(stops=>Array.isArray(stops)&&[j.origin,j.gate,j.point].every(point=>point&&stops.some(x=>x?.[0]===point))&&
     stops.every(x=>Array.isArray(x)&&x[0]&&/^(?:[1-9]|1[012]):[0-5]\d [ap]m$/.test(x[1])));
 const matches=()=>names.filter(id=>filter==='all'||[providers[id].path,providers[id].extra].includes(filter));
 view.innerHTML=`<div class="edu-heading">
  <div><div class="edu-label">Opportunity &nbsp; / &nbsp; Family guide</div>
   <h2>Education &amp; getting there</h2></div>
  <div class="edu-inputs">
   <label>Study path<select id="edu-path">${Object.entries(pathways).map(([k,v])=>option(k,v,'all')).join('')}</select></label>
   <label>School or provider<select id="edu-school"></select></label>
  </div></div>
  <div class="edu-tabs" role="group" aria-label="School information">${Object.entries(nav).map(([k,v],i)=>`<button type="button" data-school-mode="${k}"><span>0${i+1}</span>${v}</button>`).join('')}</div>
  <div id="edu-panel"></div>
  <div class="edu-tail"><span>Five providers · Examples · Checked ${checked.replaceAll(' ','&nbsp;')}</span>
    <a href="opportunities.html#jobs">Jobs &amp; training</a><a href="#household">Household budget</a></div>
  <div class="edu-plan"><div><div class="edu-label">Family budget</div><h3>How many rides in a month?</h3><p>Count paid rides both ways, including transfers. You can replace the budget’s ride count below. Set your own fare there.</p></div>
    <label>Days on site<input id="edu-days" type="number" inputmode="numeric" min="1" max="31" step="1" autocomplete="off" placeholder="Days" required></label>
    <label>Rides per day<input id="edu-rides" type="number" inputmode="numeric" min="1" max="20" step="1" autocomplete="off" placeholder="Both ways" required></label>
    <div><output id="edu-total" for="edu-days edu-rides">Enter both values</output><button type="button" id="edu-transfer" disabled>Use rides in budget</button></div>
  </div>`;
 function estimate(){
   const d=$('edu-days'),r=$('edu-rides');
   $('edu-transfer').disabled=!(d.validity.valid&&r.validity.valid);
   $('edu-total').textContent=!d.value||!r.value?'Enter both values':d.validity.valid&&r.validity.valid?
    (d.valueAsNumber*r.valueAsNumber).toLocaleString('en-JM')+' rides / month':'Use 1–31 days and 1–20 rides per day.';
 }
 for(const k of ['edu-days','edu-rides']) $(k).addEventListener('input',estimate);
 $('edu-transfer').addEventListener('click',()=>{
   estimate();
   if($('edu-transfer').disabled)return;
   const input=$('hh-rides');
   input.value=$('edu-days').valueAsNumber*$('edu-rides').valueAsNumber;
   input.dispatchEvent(new Event('input',{bubbles:true}));
   location.hash='household';
 });
 function updateList(){
   const available=matches();
   if(!available.includes(person))person=available[0];
   $('edu-school').innerHTML=available.map(k=>option(k,providers[k].name,person)).join('');
   if(person===other||!providers[other]||(available.length>1&&!available.includes(other)))other=available.find(k=>k!==person)||names.find(k=>k!==person);
 }
 function schoolChanged(){
   updateList();
   const routes=providers[person].routes;
   route=routes[0]||'';direction='out';
 }
 function picture(p,travel=false){
   return `<div class="edu-poster">
    <div class="edu-place">${window.campusPrint(p,travel,route)}
      <span>Illustration</span></div>
    <div class="edu-name"><div class="edu-label">${p.kind}</div>
      <h3>${p.name}</h3><p>${p.place}</p></div>
   </div>`;
 }
 function study(p){
   return `<div class="edu-spread">${picture(p)}
    <div class="edu-article">
     <div class="edu-label">Programme example</div>
     <h3>${p.course}</h3><p>${p.example}</p>
     <div class="edu-links">${link(p.programmes,'See programmes','edu-action') }${resource(p.entry)}</div>
     <div class="edu-entry"><h4>Before applying</h4><p>${p.steps}</p>${link(p.admissions,'Check admissions')}</div>
    </div></div>`;
 }
 function funding(p){
   return `<div class="edu-spread">${picture(p)}
    <div class="edu-article">
     <div class="edu-label">Award check · ${checked}</div><h3>${p.aidLabel}</h3>
     <p class="edu-alert">${p.funding}</p>
     <h4>What to check</h4><p>${p.prepare}</p>
     <div class="edu-links">${link(p.aid,'Check official awards','edu-action') }${link(p.admissions,'Study admissions')}</div>
     <p class="edu-small">Admission and financial help are separate decisions. Verify the award year before making a budget.</p>
    </div></div>`;
 }
 function junction(p){
   if(!p.routes.length){
    return `<div class="edu-spread">${picture(p,true)}<div class="edu-article"><div class="edu-label">Route not verified</div>
     <h3>Start with the teaching site</h3><p>${p.trip}</p>
     <div class="edu-links">${resource(p.campus||['Choose a training centre',p.programmes],'edu-action')}</div>
     <p>These Kingston-area timetable examples do not establish local service here.</p>
     <button data-example="uwi">See UWI travel examples</button></div></div>`;
   }
   const routes=p.routes.filter(id=>valid(journeys[id]));
   if(!routes.includes(route))route=routes[0]||'';
   const j=journeys[route];
   if(!valid(j))return `<div class="edu-article"><h3>Timetable not verified</h3>${tripSource()}</div>`;
   const normal=day==='weekday';
   const current=within(j);
   const caption=(!current?'Archive · ':'')+'26 Aug – 15 Dec 2026';
   const isUwi=person==='uwi';
   const shown=normal?j[direction]:[];
   const point=isUwi?j.gate:j.point;
   const stops=shown.map(([name,time],i)=>{
    const destination=name===point;
    const note=destination?(isUwi?'Campus gate':route==='508'?'Named point':'Nearby area'):'';
    return `<li class="${destination?'edu-target':''}"><span>${name}</span><b>${time}</b>
      <small>${i===shown.length-1?'Arrival':'Departure'}${note?' · '+note:''}</small></li>`;
   }).join('');
   const detail=isUwi?`${j.gate} is the campus stop in this example. Allow time for the walk to class.`:
     route==='508'?'UTech (Papine) is a timetable point. The sheet gives a departure time there, with no campus entrance specified.':'Papine is an area stop. This sheet does not confirm a UTech entrance. The UWI gate belongs to a different university.';
   return `<div class="edu-trip-head"><div class="edu-ticket">
    <div class="edu-label">JUTC · ${p.name}</div><h3>${p.place}</h3>
    <div class="edu-journey">
     <label>Home area<select id="edu-route">${routes.map(n=>option(n,journeys[n].origin+' · '+n,route)).join('')}</select></label>
     <label>Travel day<select id="edu-day">${Object.entries({weekday:'Weekday',sat:'Saturday',sun:'Sunday',holiday:'Public holiday'}).map(([k,v])=>option(k,v,day)).join('')}</select></label>
    </div></div>
    <div class="edu-place">${window.campusPrint(p,true,route)}<span>Illustration</span></div></div>
    <div class="edu-service"><div class="edu-label">${caption} · ${route} · ${j.via}</div>
    ${normal?`<div class="edu-route-title"><h3>${current?'Weekday example':'Archived weekday example'}</h3>
     <div class="edu-direction" role="group" aria-label="Travel direction">
      <button data-leg="out" aria-pressed="${direction==='out'}">To school</button>
      <button data-leg="back" aria-pressed="${direction==='back'}">Return</button>
     </div></div>
     <ol class="edu-line" aria-label="Selected published timing points">${stops}</ol>
     <p>${detail} ${p.campus?resource(p.campus):''}</p>
     <p class="edu-small">${current?'Published timetable only.':'This schedule is outside its stated dates.'} Selected points in Jamaica time. No live arrivals or fares. Check the full timetable and notices before travelling.</p>`:
     `<h3>No matching timetable verified</h3><p>The ${route} sheet covers weekdays only. This does not tell us whether a bus runs on your chosen day.</p>
     <p>${link(weekend,current?'Check route 73Ax by day':'Archived 73Ax timetable')} for a separate Half-Way Tree to UWI Back Gate service. Its timetable covers 26 Aug to 15 Dec 2026 and does not start in ${j.origin}.</p>`}
    <div class="edu-links">${link(j.pdf,'Weekday PDF · '+route,'edu-action')}${link(directory,'JUTC route finder')}${link(notices,'Service notices')}</div>
    </div>`;
 }
 function compare(p){
   const choices=names.filter(k=>k!==person);
   if(!choices.includes(other))other=choices[0];
   const q=providers[other];
   const column=(school,idx)=>{
    const item=priority==='funding'?school.aid:priority==='commute'?(school.campus?.[1]||school.entry[1]):school.programmes;
    return `<div class="edu-side">
     <div class="edu-label">${school.kind}</div><h3>${school.name}</h3>
     <p class="edu-small">${school.place}</p>
     <p>${school[priority]}</p>
     ${priority==='funding'?`<p>${school.prepare}</p>`:''}
     <div class="edu-links">${priority==='commute'?`<button data-example="${idx}" aria-label="Plan travel for ${school.name}">Plan travel</button>`:link(item,priority==='funding'?'Check funding':'See programmes')}</div>
    </div>`;
   };
   return `<div class="edu-article edu-compare">
     <div class="edu-journey">
       <label>Compare with<select id="edu-other">${choices.map(k=>option(k,providers[k].name,other)).join('')}</select></label>
       <label>What matters to your family?<select id="edu-priority">${Object.entries(priorities).map(([k,v])=>option(k,v,priority)).join('')}</select></label>
     </div>
     <div class="edu-pair">${column(p,person)}${column(q,other)}</div>
     <p class="edu-small">Compare the same question across two providers. A missing travel example or award listing does not rule out a local option.</p>
   </div>`;
 }
 function paint(restore){
   const p=providers[person];
   const output={study,aid:funding,trip:junction,compare};
   $('edu-panel').innerHTML=output[mode](p);
   view.querySelectorAll('[data-school-mode]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.schoolMode===mode)));
   const summary=$('edu-panel').querySelectorAll('h3');
   $('lens-status').textContent=p.name+'. '+nav[mode]+'. '+Array.from(summary,x=>x.textContent).join('. ')+
     (mode==='trip'&&route?' '+route+'. '+(direction==='out'?'To school.':'Return.'):'');
   if(restore)view.querySelector(restore)?.focus({preventScroll:true});
 }
 function activate(key){
   mode=key;
   const selection=key==='trip'?'transport':'education';
   $('lens').value=selection;
   history.replaceState(null,'','#lens-'+selection);
   paint();
 }
 view.addEventListener('change',e=>{
   const t=e.target;
   switch(t.id){
    case 'edu-path':filter=t.value; schoolChanged();break;
    case 'edu-school':person=t.value;schoolChanged();break;
    case 'edu-route':route=t.value;break;
    case 'edu-day':day=t.value;break;
    case 'edu-other':other=t.value;break;
    case 'edu-priority':priority=t.value;break;
    default:return;
   }
   paint('#'+t.id);
 });
 view.addEventListener('click',e=>{
   const b=e.target.closest('button');
   if(!b)return;
   if(b.dataset.schoolMode)activate(b.dataset.schoolMode);
   else if(b.dataset.leg){
    direction=b.dataset.leg;paint('[data-leg="'+direction+'"]');
   }else if(b.dataset.example) {
    filter='all';$('edu-path').value='all';
    person=b.dataset.example;schoolChanged();activate('trip');
    const button=view.querySelector('[data-school-mode=trip]');
    button.focus({preventScroll:true});button.scrollIntoView({block:'start'});
   }
 });
 updateList();
 window.studyGuide={
   accepts:key=>key==='education'||key==='transport',
   open(key){
     if(key==='transport')mode='trip';
     else if(mode==='trip')mode='study';
     paint();
   }
 };
})();
