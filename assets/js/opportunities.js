(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const menu=[...document.querySelectorAll('.paths a')];
 const routes={open:'Calls by deadline',jobs:'Jobs & training',start:'Starting a business',support:'Funding & support',international:'International opportunities'};
 const links={open:['#jobs','Find a job or training'],jobs:['#heart','Training with HEART'],start:['pulse.html#first-customer','Try the first-customer exercise'],support:['#farm-prices','Compare farm prices'],international:['#watch-list','Check the latest announcements']};
 const ids=Object.keys(routes),originals=window.OPPORTUNITIES;
 let data=originals;
 if(!Array.isArray(data)||!data.length)return;
 const local=new Intl.DateTimeFormat('en-GB',{timeZone:'America/Jamaica',year:'numeric',month:'2-digit',day:'2-digit'});
 const date=()=>local.format(new Date()).split('/').reverse().join('-');
 const valid=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
 const show=d=>valid(d)?new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'}).format(new Date(d)):'date unconfirmed';
 function classify(r,today){
  const {state,opens,closes,checked}=r;
  if(!valid(checked)||checked>today||!valid(today)||!r.source||!r.link||(opens&&!valid(opens))||(closes&&!valid(closes))||(opens&&closes&&opens>closes))return 'unverified';
  if((closes&&closes<today)||state==='closed')return 'closed';
  const age=(Date.parse(today)-Date.parse(checked))/86400000;
  if(state==='service'&&age<60&&!opens&&!closes)return 'service';
  if(state==='upcoming'&&opens>today&&age<30)return 'upcoming';
  if(state==='open'&&closes>=today&&(!opens||opens<=today)&&age<14)return 'open';
  return 'unverified'
 }
 const statuses={service:'Ongoing',open:'Open',closed:'Closed',upcoming:'Upcoming',unverified:'Unverified'};
 function node(tag,cls,text){
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(text)el.textContent=text;
  return el
 }
 function link(url,cls,text){
  const a=node('a',cls,text);a.href=url;return a
 }
 function one(r,now,expanded){
  const status=classify(r,now),el=node('details','entry');
  el.dataset.state=status;
  el.open=expanded;
  const title=node('summary');
  const label=node('span','line');
  label.append(node('span','type',r.type),node('span','stamp',statuses[status]));
  const heading=node('h3','',r.title);
  const deadline=r.closes?((status==='open'?'Due ':'Deadline ')+show(r.closes)):r.opens?'Target '+show(r.opens):'';
  const details=node('span','byline',r.provider);
  title.append(label,heading,details);
  if(deadline)title.append(node('span','due',deadline));
  const content=node('div','detail');
  content.append(node('p','intro',r.offer));
  const dl=node('dl');
  function fact(name,value){if(value)dl.append(node('dt','',name),node('dd','',value))}
  fact('Who',r.who);fact('Where',r.place);
  if(r.timing)fact('When',r.timing);
  if(status==='open'&&r.closes===now)fact('Today','Check the closing time with the provider first.');
  const expired=status==='closed'&&r.state!=='closed',check=status==='unverified'&&r.state!=='unverified';
  fact('Next step',expired?'The listed deadline has passed. Check the source for updates.':check?'This listing needs a fresh check. Verify the terms with the provider.':r.step);
  content.append(dl);
  const foot=node('div','out');
  foot.append(link(r.link,'action',expired||check?'Check the original listing':r.cta),link(r.source,'source',r.credit),node('small','checked','Checked '+show(r.checked)));
  content.append(foot);
  el.append(title,content);
  title.addEventListener('click',()=>{
   if(!el.open){
    history.replaceState(null,'','#'+r.id);
    for(const sibling of $('notices').children)if(sibling!==el)sibling.open=false;
    requestAnimationFrame(()=>{if(title.getBoundingClientRect().top<0)title.scrollIntoView({block:'start'})});
   }else history.replaceState(null,'','#'+current)
  });
  return el
 }
 let lastDate='',current='jobs';
 function render(route,chosen,focus){
  const today=date();lastDate=today;current=route;
  for(const a of menu)a.setAttribute('aria-current',String(a.hash==='#'+route));
  const order=['open','upcoming','service','unverified','closed'];
  const rank=r=>order.indexOf(classify(r,today));
  const open=data.filter(r=>classify(r,today)==='open').sort((a,b)=>a.closes.localeCompare(b.closes));
  const list=route==='open'?open:data.filter(r=>r.route===route).sort((a,b)=>rank(a)-rank(b));
  const first=list.find(r=>r.id===chosen)||list[0];

  $('route-name').textContent=routes[route];
  $('result-count').textContent=list.length+(list.length===1?' listing':' listings');
  $('notices').replaceChildren(...list.map(r=>one(r,today,r===first)));
  if(!first)$('notices').append(node('p','','No open calls confirmed in this guide. The four routes also include ongoing services.'));
  const [url,txt]=links[route];$('see').replaceChildren('Related · ',link(url,'',txt));
  const board=$('board');board.replaceChildren();
  if(open.length){
   const r=open[0];
   const jump=link('#open','soon','');jump.setAttribute('aria-current',String(route==='open'));
   jump.append(node('strong','',show(r.closes).split(' ')[0]),node('span','',show(r.closes).split(' ')[1]));
   const info=node('div');info.append(node('b','','See '+open.length+' open '+(open.length===1?'call':'calls')),node('span','',r.closes===today?'Earliest deadline today':'Earliest deadline · '+show(r.closes)));
   jump.append(info);board.append(jump)
  }else board.append(node('span','none','Check with providers for current calls.'));
  if(window.islandMotion?.current()&&$('notices').animate)$('notices').animate([{transform:'translateY(6px)',opacity:.72},{transform:'none',opacity:1}],{duration:190});
  if(focus){
   if(chosen&&first){
    const title=$('notices').querySelector('details[open] summary');title.focus({preventScroll:true});title.scrollIntoView({block:'start'})
   }else{
    $('route-name').focus({preventScroll:true});
    (matchMedia('(max-width:760px)').matches?$('results'):$('finder')).scrollIntoView({block:'start'})
   }
  }
 }
 function visit(focus=true){
  const hash=location.hash.slice(1),chosen=data.find(r=>r.id===hash);
  if(chosen||ids.includes(hash))render(chosen?.route||hash,chosen?.id,focus);
  else if(!lastDate)render('jobs',null,false)
 }
 document.addEventListener('click',e=>{
  const a=e.target.closest('.paths a, .soon, #see a');
  if(!a||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||a.pathname!==location.pathname)return;
  if(location.hash===a.hash){e.preventDefault();visit()}
 });
 window.addEventListener('hashchange',()=>visit());
 // Only the reviewed scholarship can inherit a fresh date from the daily checks.
 function syncCalls(){
  const source=window.opportunityData?.source('china');
  const call=source?.items?.[0];
  data=originals.map(r=>r.id!=='china-study'?r:{...r,...(call&&call.url===r.link&&call.deadline===r.closes&&r.closes>date()
    ?{checked:source.checked}:{state:'unverified'})});
 }
 function update(){
  const old=data.find(r=>r.id==='china-study');
  syncCalls();
  const next=data.find(r=>r.id==='china-study');
  if(old?.checked===next?.checked&&old?.state===next?.state&&lastDate===date())return;
  const index=[...$('notices').querySelectorAll('summary')].indexOf(document.activeElement);
  render(current,location.hash.slice(1),false);
  if(index>=0)$('notices').querySelectorAll('summary')[index]?.focus({preventScroll:true});
 }
 syncCalls();
 window.addEventListener('openings-ready',update);
 const refresh=()=>{if(lastDate!==date())update()};
 window.addEventListener('pageshow',refresh);
 document.addEventListener('visibilitychange',refresh);setInterval(refresh,60000);
 visit();
})();
