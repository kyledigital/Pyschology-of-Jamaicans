// Join the live seat choice to the member directory, service routes and historical explorer.
(()=>{
 const $=id=>document.getElementById(id), people=window.JAMAICA_REPRESENTATIVES?.bySeat;
 const order=window.JAMAICA_ELECTIONS?.constituencies;
 if(!people||!order?.length||$('map-layout').hidden)return;
 const dots=new Map();let selected,step=0;
 const svg=$('house-layout');
 let index=0;
 for(const [n,r] of [[9,46],[13,68],[18,90],[23,112]]){
   for(let i=0;i<n;i++){
     const a=(i+.5)/n*Math.PI;
     const name=order[index++],person=people[name];
     const seat=document.createElementNS(svg.namespaceURI,'circle');
     seat.setAttribute('cx',130-r*Math.cos(a));seat.setAttribute('cy',129-r*Math.sin(a));
     seat.setAttribute('r','6.2');seat.dataset.team=person?.party||'';
     dots.set(name,seat);svg.append(seat);
   }
 }
 $('seat-house').hidden=false;
 const steps=[
  ['3 Sep 2025','Choosing a seat',()=> 'Voters in '+selected+' elected one representative. The final count appears in the constituency record above.','See the ECJ results','https://www.ecj.com.jm/elections/election-results/parliamentary-elections/'],
  ['18 Sep 2025','Parliament opens',()=> 'The 63 MPs elected in September took their oaths at Gordon House. The House chose its Speaker.','Read the swearing-in report','https://jis.gov.jm/members-of-parliament-sworn-in-2/'],
  ['17 Nov 2026','The House votes',()=> 'MPs approved an order extending the suspension of fiscal rules during recovery from Hurricane Melissa. This is a House decision. How any one MP voted needs a separate record.','Read the House report','https://jis.gov.jm/house-extends-fiscal-rules-suspension-to-2028/'],
  ['27 Nov 2026','The Senate votes',()=> 'Senators approved legislation and an order extending the suspension to 31 March 2028. That date says when the suspension ends. Actual recovery spending needs its own evidence.','Read the Senate report','https://jis.gov.jm/senate-approves-extension-of-fiscal-rules-suspension-to-2028/']
 ];
 function put(id,h,p,links,date){
   const el=$(id),title=document.createElement('h3'),note=document.createElement('p'),row=document.createElement('div');
   el.replaceChildren();
   if(date){const stamp=document.createElement('b');stamp.textContent=date;el.append(stamp)}
   title.textContent=h;note.textContent=p;
   for(const [label,href] of links){const a=document.createElement('a');a.href=href;a.textContent=label;row.append(a)}
   el.append(title,note,row);
 }
 const issues={
  road:['Start with the local council','For a parochial road or drain, give your municipal corporation the nearest address and a landmark. If you’re unsure who manages a road, ask before filing a report.',[['Find your council','https://www.localgovjamaica.gov.jm/local-authority-locations/'],['What councils manage','https://www.localgovjamaica.gov.jm/roles-and-functions/']]],
  water:['Check your community','Look for a dated National Water Commission notice. A full reservoir cannot tell you whether your street has water.',[['Search Water Watch','water.html#near-me'],['NWC notices','https://www.nwcjamaica.com/advisories.php']]],
  safety:['Jamaica Constabulary Force','For a police emergency or a crime in progress, call 119. For a routine enquiry use the JCF directory.',[['Call 119','tel:119'],['Police contacts','https://jcf.gov.jm/contact/']]]};
 const list=selector=>[...document.querySelectorAll(selector)];
 function issue(id){
  list('[data-issue]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.issue===id)));
  put('who-answer',...issues[id])
 }
 function showStep(i){
  step=i;
  const [date,heading,message,label,href]=steps[i];
  $('story-slider').value=i;$('story-slider').setAttribute('aria-valuetext',date+' · '+heading);
  list('[data-moment]').forEach((b,j)=>{b.setAttribute('aria-pressed',String(j===i));b.classList.toggle('reached',j<=i)});
  put('moment',heading,message(),[[label,href],['Read the debate','#leadership']],date)
 }
 function choose(route){
  list('[data-line]').forEach(a=>a.setAttribute('aria-pressed',String(a.dataset.line===route)));
  $('local-route').hidden=route!=='local';$('house-route').hidden=route!=='house';
  if(route==='house')showStep(step);
 }
 function update(name,anim){
   const dot=dots.get(name);
   if(!dot)return;
   dots.get(selected)?.classList.remove('picked');
   selected=name;dot.classList.add('picked');svg.append(dot);
   const person=people[name];
   $('house-label').textContent='House · '+(person?.party||'Unverified');
   $('route-place').textContent=selected+' / '+(person?.name||'MP unverified');
   $('role-note').textContent=(person?.name?person.name+' represents '+name+' in the House. ':'')+'MPs can raise national issues and debate bills. Service requests usually go first to the responsible agency.';
   const url=new URL(location.href);url.searchParams.set('seat',name);url.hash='map-district';$('link-this').href=url;
   const stamp=$('portrait-source');
   if(person?.portrait&&stamp&&!stamp.textContent.startsWith('Archive'))stamp.textContent='Archive · '+stamp.textContent;
   if(anim&&window.islandMotion.current()&&dot.animate)dot.animate([{transform:'scale(1.9)'},{transform:'scale(1)'}],{duration:510,easing:'ease-out'});
   if(!$('house-route').hidden)showStep(step)
 }
 window.addEventListener('civicseat',e=>update(e.detail.name,e.detail.announce));
 list('[data-moment]').forEach(b=>b.onclick=()=>showStep(Number(b.dataset.moment)));
 list('[data-issue]').forEach(b=>b.onclick=()=>issue(b.dataset.issue));
 list('[data-line]').forEach(b=>b.onclick=()=>choose(b.dataset.line));
 $('story-slider').oninput=e=>showStep(Number(e.target.value));
 $('compare-this').onclick=e=>{
   e.preventDefault();
   $('reset').click();$('search').value=selected;$('search').dispatchEvent(new Event('input'));
   const btn=list('#result-rows button').find(b=>b.textContent===selected);
   if(btn)btn.click();
   history.replaceState(null,'','#constituencies');
   $('constituencies').scrollIntoView({block:'start'});
 };
 update($('map-district-name').textContent,false);
 issue('road');choose('local');
})();
