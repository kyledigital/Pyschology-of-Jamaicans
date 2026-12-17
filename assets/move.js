(()=>{
 const $=id=>document.getElementById(id),{links,routes,fields,sources}=window.skillsBook;
 const params=new URLSearchParams(location.search);
 const link=([title,url])=>`<a href="${url}">${title}</a>`;
 const training=k=>link(links[k])+(k==='heart'?' · '+link(links.apply):'');
 const picture=name=>name==="jamaican-road"?'<img src="assets/images/route-morning-720.webp" alt="">':name==="clinic-icon"?'<img class="clinic" src="alive/assets/hospital.svg" alt="">':`<img src="assets/images/${name}.svg" alt="">`;
 const match=id=>id?'<a hidden data-job="'+id+'"></a>':'';
 function updateJobs(){
  const jobs=window.workBoard.active();
  for(const a of document.querySelectorAll('[data-job]')){
   const id=a.dataset.job;
   const job=jobs.find(j=>j.id===id)||jobs.find(j=>({
    'ca-2804965':j.role==='web',
    'ca-4981245':j.role==='content'&&/marketing/i.test(j.title),
    'su-744000166525628':j.role==='support'&&/technical|support engineer/i.test(j.title),
    'su-744000167305408':j.role==='support'&&/patient scheduling/i.test(j.title)
   }[id]));
   a.hidden=!job;
   if(job){
    a.href='find-opportunities.html#'+job.id;
    a.textContent='Related opening · '+job.title
   }else{a.removeAttribute('href');a.textContent=''}
  }
 }
 window.addEventListener('jobs-ready',updateJobs);
 function focus(el){el.focus({preventScroll:true});el.scrollIntoView({block:'start'})}
 if($('sectors')){
  $('sectors').innerHTML=Object.entries(fields).map(([k,f])=>`<button data-sector="${k}" aria-controls="spot">${picture(f[1])}<span>${f[0]}</span></button>`).join('');
  function sector(k,click){
   const [title,img,list,work,signal,detail,src]=fields[k],task=routes[list.split(' ')[0]];
   document.querySelectorAll('[data-sector]').forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.sector===k)));
   $('spot').innerHTML=`<div class="folio">Jamaica · ${signal}</div><h2>${title}</h2><p>${work}</p><aside>${detail}<br>${link(sources[src])}</aside><h3>Try it this week</h3><p>${task[1]}</p><p>${training(task[4])}</p><a class="ink" href="next-move.html?enjoy=${k}#finder">Compare paths</a> ${match(task[5])}<a class="perma" href="#sectors">All sectors</a>`;
   updateJobs();
   if(click){history.replaceState(null,'','?sector='+k+'#spot');if(innerWidth<801)focus($('spot'))}
  }
  $('sectors').onclick=e=>{const b=e.target.closest('[data-sector]');if(b)sector(b.dataset.sector,true)};
  sector(Object.hasOwn(fields,params.get('sector'))?params.get('sector'):'trade');return;
 }
 const pick=['enjoy','aim','kit'];
 const weeks={short:'Spend 30 minutes on paper or your phone.',online:'Use a couple of hours to make a digital sample.',day:'Use a free day. Check opening times before travelling.'};
 const goals={role:'Look at the entry requirements and mark one skill you can demonstrate.',learn:'Check entry subjects, delivery mode and the next intake.',income:'Estimate your time and costs before offering anything. Check qualification rules first.',test:'Try the smallest task, then decide whether you enjoyed it.'};
 function options(){
  const k=$('enjoy').value,goal=$('aim').value,kit=$('kit').value;
  let ids=fields[k][2].split(' ');
  if(k==='sport')ids=goal==='role'?['sport','coach','report']:goal==='income'?['event','report','sport']:['sport','coach','report'];
  else if(goal==='income')ids=[ids[0],'sell',...ids,'grow'];
  if(goal==='learn')ids.sort((a,b)=>Number(routes[a][4]==='enterprise')-Number(routes[b][4]==='enterprise'));
  if(goal==='test')ids.reverse();
  if(kit==='online'&&ids.includes('web'))ids.unshift('web');
  if(kit==='day'&&ids.includes('build'))ids.unshift('build');
  if(kit==='short'&&ids.includes('video'))ids.unshift('video');
  return [...new Set(ids)].slice(0,3)
 }
 function show(want,move){
  const k=$('enjoy').value,goal=$('aim').value,kit=$('kit').value,ids=options(),id=ids.includes(want)?want:ids[0];
  const [name,step,next,practice,train,job]=routes[id];
  $('routes').hidden=false;$('start-note').hidden=innerWidth<801;
  $('reason').textContent=fields[k][0]+' · '+weeks[kit]+' These are suggestions you can test.';
  $('alternatives').innerHTML=ids.map((rid,i)=>`<button data-route="${rid}" aria-pressed="${rid===id}" aria-controls="advice">0${i+1} · ${routes[rid][0]}</button>`).join('');
  $('advice').innerHTML=`<div class="directions"><div><h2>${name}</h2><p>${goals[goal]}</p><p>${training(train)}</p>${match(job)}<a class="perma" href="skills-jamaica.html?sector=${k}#spot">Check the evidence for this field</a></div>
   <dl><dt>This week</dt><dd>${step}</dd><dt>Make a sample</dt><dd>${practice}</dd><dt>Build on it</dt><dd>${next}</dd></dl></div>`;
  updateJobs();
  const url=new URLSearchParams(pick.map(key=>[key,$(key).value]));url.set('route',id);history.replaceState(null,'','?'+url+'#routes');
  if(move)focus($('routes'))
 }
 for(const key of pick){
  const val=params.get(key);if([...$(key).options].some(o=>o.value===val))$(key).value=val;
  $(key).onchange=()=>{$('start-note').hidden=false;$('routes').hidden=true;history.replaceState(null,'',location.pathname+'#finder')};
 }
 $('make-plan').onclick=()=>show(null,true);
 $('alternatives').onclick=e=>{const b=e.target.closest('[data-route]');if(!b)return;show(b.dataset.route);document.querySelector('[aria-pressed=true][data-route]').focus({preventScroll:true})};
 if(params.has('route'))show(params.get('route'),location.hash==='#routes');
 function legacy(){const el=$(location.hash.slice(1)),d=el?.closest('details');if(d){d.open=true;el.scrollIntoView()}}
 legacy();addEventListener('hashchange',legacy);
})();
