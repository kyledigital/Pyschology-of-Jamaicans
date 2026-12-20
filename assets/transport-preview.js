(() => {
'use strict';
const $=id=>document.getElementById(id);
const parish=$('plan-area'),origin=$('plan-from'),destination=$('plan-to');
const regions={
 metro:['Kingston & St. Andrew','half-way-tree'],clarendon:['Clarendon','may-pen'],hanover:['Hanover','lucea'],
 manchester:['Manchester','mandeville'],portland:['Portland','port-antonio'],ann:['St. Ann','ocho-rios'],
 catherine:['St. Catherine','portmore'],elizabeth:['St. Elizabeth','santa-cruz'],james:['St. James','harmony'],
 mary:['St. Mary','port-maria'],thomas:['St. Thomas','morant-bay'],trelawny:['Trelawny','falmouth'],westmoreland:['Westmoreland','savanna-la-mar']
};
const plans=[];
const add=(a,start,end,extra)=>plans.push({a,start,end,...extra});
const port='Greater Portmore',nag='Naggo Head',half='Half Way Tree',uni='UWI back gate',span='Spanish Town',och='Ocho Rios',bay='St Ann’s Bay';
// Directed lists reflect published waypoints. Do not infer the reverse path.
const metro=[half,'Liguanea','Papine',uni],portSide=[port,nag,'Dawkins Drive'];
function corridor(no,points){
 for(let i=0;i<points.length-1;i++){
  const start=points[i],a=[...portSide,span,'Portmore Mall','Above Rocks','Dunbeholden'].includes(start)?'catherine':'metro';
  for(let k=points.length-1;k>i;k--)add(a,start,points[k],{no,towards:points.at(-1),points:points.slice(i,k+1)});
 }
}
corridor('19Ax',[...portSide,'Three Miles',...metro]);
corridor('19Ax',[...metro].reverse().concat(['Three Miles','Portmore Mall',nag,port]));
const hills=[half,'Constant Spring','Stony Hill','Parks Road','Above Rocks'];
corridor('53',hills);corridor('53',[...hills].reverse());
corridor('9',[nag,'Dunbeholden',span]);corridor('9',[span,'Dunbeholden',nag]);
const tax='https://www.ta.org.jm/media/ROUTE%20TAXI%20FARE%20INCREASE%202026%20Updated%20-%20June%204.pdf#page=';
const ks='https://www.ta.org.jm/media/Notice%20of%20Route%20Taxi%20Fare%20Increase%20-%20Kingston%20and%20St.%20Andrew%20-2026.pdf#page=1';
// Adult column effective July 2026. Source page numbers refer to PDF pages, including cover.
const fares={
 metro:[['Cross Roads','Downtown Kingston',[[160,'via Slipe Road'],[170,'via South Camp Road']],0],['New Kingston','Downtown Kingston',180,0],['Papine','Downtown Kingston',220,0],['Arnett Gardens','Cross Roads',150,0],['Barbican','Papine',180,3]],
 catherine:[[port,'Portmore Mall',200,6],['Above Rocks','Bog Walk',350,4],['Linstead','Bog Walk',180,4],['Kitson Town',span,260,7],['Bannister','Old Harbour Bay',210,6]],
 ann:[[bay,och,240,28],['Bamboo',och,310,26],['Bamboo',bay,240,28],['Chalky Hill',och,230,27],['Chalky Hill',bay,190,28]],
 clarendon:[['Milk River','May Pen',320,10],['Mineral Heights','May Pen',180,10]],
 hanover:[['Bulls Bay','Lucea',180,21],['Bamboo','Hopewell',200,21]],
 portland:[['Boston','Port Antonio',270,31],['Sherwood Forest','Port Antonio',270,32]],
 manchester:[['Three Chain Road','Mandeville',180,15],['Blenheim Town','Mandeville',240,13],['Albert Town','Christiana',340,12]],
 trelawny:[['Clarks Town','Falmouth',290,25],['Bounty Hall','Falmouth',210,25]],
 elizabeth:[['Accompong Town','Santa Cruz',410,17],['Balaclava','Santa Cruz',330,17],['Arlington','Black River',210,16]],
 james:[['Adelphi','Montego Bay',270,22],['Anchovy','Montego Bay',240,22]],
 mary:[['Port Maria','Annotto Bay',360,29],['Gayle','Port Maria',320,30]],
 thomas:[['Retreat','Morant Bay',180,34],['Ramble','Morant Bay',470,34]],
 westmoreland:[['Negril','Savanna-la-Mar',370,20],['Little London','Savanna-la-Mar',230,20]]
};
for(const [a,rows] of Object.entries(fares))for(const [start,end,cost,page] of rows){
 add(a,start,end,{rides:Array.isArray(cost)?cost:[[cost,'per person']],link:page?tax+page:ks,page});
}
const court='St Ann Parish Court';
for(const [start,coach] of [[och,'Shop 18, Ocean Village Shopping Centre, Main Street, Ocho Rios'],['Drax Hall','12 Drax Hall Estate, Drax Hall']])add('ann',start,court,{coach});
add('elizabeth','Santa Cruz','Find a local taxi rank',{hubs:['Transport Centre 1 · Main Street','Transport Centre 2 · Market Street'],link:'https://localauthorities.gov.jm/commercial-services/transportation-centre',ref:'Municipal directory · undated'});
add('catherine','Portmore Mall area','Find a local taxi rank',{hubs:['Portmore Mall Transport Centre · Dawkins Drive'],link:'https://jis.gov.jm/taxi-drivers-to-terminate-at-portmore-mall-transport-centre/',ref:'JIS notice · 28 April 2021'});
function el(node,tag,line,cls){
 const part=document.createElement(tag);part.textContent=line;if(cls)part.className=cls;node.append(part);return part;
}
function link(node,txt,url){el(node,'a',txt).href=url}
function options(node,items,want){
 const values=[...new Set(items)];
 node.replaceChildren(...values.map(v=>new Option(v,v)));
 if(values.includes(want))node.value=want;
}
let current;
// The operator publishes corridor points. Only offer a reverse journey
// when both sets of columns were checked on the corresponding route sheet.
const guide=window.JUTC_GUIDE,all=guide.routes,normal=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim(),codes=new Map(all.map(r=>[r.id.toUpperCase(),r]));
const twoWays=(a,b)=>[a,b||a.slice().reverse()];
const uwi='UWI back gate';
const pairs={
 '19Ax':twoWays([port,nag,'Dawkins Drive','Three Miles',half,'Liguanea','Papine',uwi],[uwi,'Papine','Liguanea',half,'Three Miles','Portmore Mall',nag,port]),
 '1A':twoWays(['Hellshire',port,nag,'Dawkins Drive','Three Miles',half],[half,'Three Miles','Portmore Mall',nag,port,'Hellshire']),
 '9':twoWays([nag,'Dunbeholden',span]),
 '53':twoWays(['Above Rocks','Parks Road','Stony Hill','Constant Spring',half]),
 '900':twoWays([half,'Liguanea','Papine']),
 '612':twoWays([och,'Toll Road',span]),
 '509':twoWays(['Longville Park','Free Town','Old Harbour','Gutters','McCooks Pen',span]),
 '511':twoWays(['May Pen (Denbigh)','Toll Road',span])
};
const pauses={
 '710':['Last notice · 24 Oct 2026','JUTC temporarily suspended Port Antonio to Kingston after flooding at Hardley Crossing. No restart confirmed.','https://x.com/jutcltd/status/2113990969209053442'],
 '611':['Destination unclear','JUTC’s title says Spanish Town. The guide points and the earlier sheet end at Half Way Tree. Confirm the destination with JUTC.'],
 '511Ex':['Former express service','The November 2025 notice withdrew this express code. The separate 511 listing remains in the guide.'],
 '512Ex':['Former express service','The November 2025 notice withdrew this express code. The separate 512 listing remains in the guide.']
};
const sunday=['Sunday change · 23 Aug 2026','JUTC withdrew Sunday service. The older PDF still shows Sundays. Check other days with JUTC.','https://x.com/jutcltd/status/2087918147965690295'];
const historyNote='Timing points · Sheet ended 15 Dec 2026';
const sheetLabel={
 ended:'This sheet ended 15 Dec 2026. Check for a replacement before travel.',
 premium:'Shared premium sheet. Current days and times unconfirmed.',
 absent:'No matching entry verified in the linked premium sheet.',
 none:'JUTC’s file says no schedule is available for this route.',
 old:'An older sheet is linked. Current service and times unconfirmed.'
};
const areas={};for(const r of all)for(const a of r.areas)areas[a]=true;
function opt(id,label,value=label){$(id).add(new Option(label,value))}
for(const key of Object.keys(areas).sort())opt('area-filter',key);
for(const name of ['Regular','Express','Premium','Rural','Rural express','Archive'])opt('type-filter',name);
const published=all.filter(r=>r.type!=='Archive').length;
$('catalog-total').textContent=published+' routes';
const field=$('find-line'),area=$('area-filter'),service=$('type-filter'),list=$('route-list'),screen=matchMedia('(max-width:800px)'),
 reduced=matchMedia('(prefers-reduced-motion: reduce)'),scene=window.busVillage($('town-ride'),$('street-pin'),$('map-points'),jump);
const stage=$('town-stage'),play=$('play'),scrub=$('scrub');
const motion=()=>!reduced.matches&&window.islandMotion?.current()!==false&&!document.documentElement.hasAttribute('data-steady');
let chosen,points=[],reverse=false,playing=false,loop=false,overview=false,count=0,idx=-1,raf=0,last=0,tick=0,pos=0,visitTime=0,onscreen=false,mode='map',maxResults=12,chosenTown='';
const normalCode=x=>String(x||'').trim().toUpperCase();
function caption(r,back=false){
 if(r.a===r.b)return r.a+' loop';
 if(r.id==='611')return 'Ocho Rios · Check destination';
 return back?r.b+' to '+r.a:r.a+' to '+r.b
}
function townLink(id){
 $('townto').href=$('town-back').href='/alive/?view=street&town='+encodeURIComponent(id||'half-way-tree')
}
function travelTown(name){
 const pair=[['ocho rios','ocho-rios'],['montego bay','harmony'],['port antonio','port-antonio'],['morant bay','morant-bay'],['negril','negril'],['spanish town','spanish'],['old harbour','old-harbour'],['portmore','portmore'],['hellshire','portmore'],['naggo head','portmore'],['may pen','may-pen'],['mandeville','mandeville'],['linstead','linstead'],['half way tree','half-way-tree'],['downtown','kingston']].find(([key])=>normal(name).includes(key));
 return pair?.[1]||'half-way-tree'
}
function keywords(r){
 const original=[r.id,r.a,r.b,...r.via,...(pairs[r.id]?.flat()||[])].join(' ');
 const term=normal(original);
 return term+(term.includes('half way tree')?' hwt halfway tree':'')+(term.includes('downtown')?' city parade':'')+
 (term.includes('uwi')?' university of the west indies mona':'')+(term.includes('portmore')?' greater portmore':'')+
 (r.id==='710'?' st thomas kingston port antonio':'')+(r.a==='Longville Park'?' longville park':'')+(term.includes('new kingston')?' nkgn':'')
}
for(const r of all)r.key=keywords(r);
function search(reset=true){
 const q=normal(field.value),group=service.value;
 const visible=all.filter(r=>{
  if(group&&r.type!==group||!group&&!q&&r.type==='Archive')return false;
  if(area.value&&!r.areas.includes(area.value))return false;
  return q.split(' ').every(term=>/^\d/.test(term)?normal(r.id).startsWith(term):r.key.includes(term))
 });
 if(q)visible.sort((a,b)=>Number(normal(b.id)===q)-Number(normal(a.id)===q));
 const n=visible.length;
 if(reset){maxResults=12;list.scrollTop=0}
 $('matched').textContent=n?n+' '+(n===1?'match':'matches'):'No matching routes';
 list.replaceChildren();
 for(const r of visible.slice(0,screen.matches?maxResults:n)){
  const button=el(list,'button','','bus-card');button.dataset.line=r.id;button.type='button';
  if(r===chosen)button.setAttribute('aria-current','true');
  el(button,'b',r.id);
  const info=el(button,'span','');el(info,'strong',caption(r));
  const via=r.via[1];
  el(info,'small',r.type+(pauses[r.id]?' · '+pauses[r.id][0]:r.id==='509'?' · Sunday change':via?' · via '+via:''));
  button.onclick=()=>select(r,false,true);
 }
 if(!n){
  el(list,'p','Try a number like 900, a place like Papine, or clear your filters.');
  const trip=el(list,'button','Try a taxi or pickup point','try-taxi');trip.onclick=()=>showPlanner(true)
 }
 $('more-routes').hidden=!screen.matches||n<=maxResults;
 return visible
}
function setBrowse(open){
 $('directory').hidden=screen.matches&&!open;
 $('see-guide').setAttribute('aria-expanded',String(!$('directory').hidden));
 $('see-guide').textContent=open&&screen.matches?'Close list':'All routes';
 $('bus').hidden=!!(open&&screen.matches)||(mode==='planner'&&!current?.no);
 if(open&&screen.matches)field.focus({preventScroll:true})
}
function navigate(id,move=true){
 const a=$(id);a.focus({preventScroll:true});
 if(move){const t=a.getBoundingClientRect().top;if(t<12||t>innerHeight*.6)a.scrollIntoView({block:'start',behavior:'instant'})}
}
function updateSelected(){
 const previous=list.querySelector('[aria-current]');previous?.removeAttribute('aria-current');
 const btn=Array.from(list.children).find(n=>n.dataset.line===chosen.id);if(btn)btn.setAttribute('aria-current','true');
}
function clearFilters(){
 area.value=service.value=field.value='';search();field.focus({preventScroll:true})
}
field.oninput=()=>search();area.onchange=service.onchange=()=>search();
field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();list.querySelector('button[data-line]')?.click()}};
$('clear-search').onclick=clearFilters;
$('more-routes').onclick=()=>{const start=maxResults;maxResults+=30;search(false);list.children[start]?.focus({preventScroll:true})};
screen.addEventListener('change',()=>{setBrowse(false);search()});
$('see-guide').onclick=()=>{stop();if(mode==='planner')hidePlan();setBrowse($('directory').hidden)};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&screen.matches&&!$('directory').hidden){setBrowse(false);$('see-guide').focus()}});
function buttonState(){
 const label=playing?'Pause':pos>=count-1?'Replay':pos>0?'Resume':'Play';
 const icon=playing?'<path d="M5 4h5v16H5zm9 0h5v16h-5z"/>':'<path d="M6 3l15 9-15 9z"/>';
 play.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">'+icon+'</svg><span>'+label+'</span>';play.setAttribute('aria-label',label+' route');
 $('loop-bus').setAttribute('aria-pressed',String(loop));
 $('camera').setAttribute('aria-pressed',String(overview));
 $('at-name').hidden=!overview;
 $('camera').textContent=overview?'Follow bus':'Full route'
}
function stop(){playing=false;cancelAnimationFrame(raf);raf=last=0;buttonState()}
function showPoint(i){
 if(idx===i)return;idx=i;
 const next=points[i+1],at=points[i];
 $('at-name').textContent=(i+1)+' · '+at;
 Array.from($('map-points').children).forEach((btn,k)=>btn.setAttribute('aria-current',k===i?'step':'false'));
 $('position').textContent=(i+1)+' / '+count+(next?' · Next point':' · Last point');
 $('progress-note').textContent=next||at;
 $('street-pin').replaceChildren();
 el($('street-pin'),'b',String(i+1));el($('street-pin'),'span',at);
 Array.from($('sequence').children).forEach((node,k)=>{
  node.querySelector('button')?.setAttribute('aria-current',k===i?'step':'false');
  node.classList.toggle('visited',k<i)
 })
}
function paint(value){
 pos=Math.min(count-1,Math.max(0,value));
 const i=Math.floor(pos),blend=pos-i;
 const t=playing?Math.max(0,(blend-.21)/.79):blend;
 // A short hold lets the rider read each point. Pausing preserves the exact pose.
 const eased=playing?i+t*t*(3-2*t):pos;
 showPoint(i);
 scrub.value=String(pos);scrub.style.setProperty('--pct',100*pos/(count-1)+'%');
 scrub.setAttribute('aria-valuetext',(i+1)+' of '+count+' · '+points[i]);
 scene.move(eased,visitTime,overview)
}
function frame(t){
 raf=0;if(!playing||!onscreen||document.hidden)return;
 if(last&&t-last<30){raf=requestAnimationFrame(frame);return}
 const diff=last?Math.min(85,t-last):0;last=t;visitTime+=diff/1000;
 tick+=diff/(count<4?5400:4100);
 if(tick>=count-1){
  paint(count-1);
  if(!loop){stop();return}
  if(tick>=count-.52)tick=0;
 }else paint(tick);
 raf=requestAnimationFrame(frame)
}
function resume(){if(playing&&onscreen&&!document.hidden&&!raf)raf=requestAnimationFrame(frame)}
function start(){
 if(!chosen||pauses[chosen.id]||$('bus').hidden)return;
 if(pos>=count-1){tick=0;paint(0)}
 last=0;playing=true;buttonState();resume()
}
function jump(i){stop();tick=i;paint(i);buttonState()}
play.onclick=()=>playing?stop():start();$('reset').onclick=()=>jump(0);
$('loop-bus').onclick=()=>{loop=!loop;buttonState()};
scrub.oninput=()=>jump(Number(scrub.value));
$('camera').onclick=()=>{overview=!overview;buttonState();paint(pos)};
new IntersectionObserver(([entry])=>{onscreen=entry.isIntersecting;last=0;if(onscreen)resume()},{threshold:0}).observe(stage);
document.addEventListener('visibilitychange',()=>{last=0;if(!document.hidden)resume()});
addEventListener('pagehide',()=>stop());
for(const ev of ['arcademotion','lj-display'])addEventListener(ev,()=>{if(!motion()){stop();loop=false;buttonState()}});
reduced.addEventListener('change',()=>{if(!motion()){loop=false;stop()}});
function sourceInfo(r,warning){
 const box=$('schedule');box.replaceChildren();$('operator').open=false;
 if(r.type!=='Archive'){
  const fees=el(box,'div','','fee-row');
  for(const [name,value] of [['Adult SmartFare',r.smart],['Adult cash',r.cash]]){
   const cell=el(fees,'div','');el(cell,'small',name);el(cell,'b',value!=null?'J$'+value.toLocaleString('en-US'):'Unconfirmed')
  }
  el(box,'p','Guide fares checked '+guide.checked+'. No effective date shown. Confirm the fare before boarding.');
 }
 el(box,'p',sheetLabel[r.sheet]);
 if(r.id==='509')el(box,'p','The Sunday change was announced 13 Aug 2026. No later reinstatement verified.');
 if(r.id==='900')el(box,'p','The guide lists Hope Road. The weekday timing sheet names Liguanea in both directions.');
 if(r.id==='19Ax')el(box,'p','The weekday sheet lists Dawkins Drive towards UWI and Portmore Mall on the way back.');
 if(r.id==='9')el(box,'p','The directory names Salt Pond Road. The older timing sheet lists Dunbeholden.');
 if(r.via.length){el(box,'b','Guide landmarks');el(box,'p',r.via.join(' · '))}
 link(box,'JUTC route guide',guide.guide);
 if(!['none','absent'].includes(r.sheet))link(box,r.sheet==='premium'?'Shared premium schedule':'Earlier operator sheet',guide.base+r.file);
 if(r.type==='Archive')link(box,'Withdrawal notice on the 620Ex sheet',guide.base+codes.get('620EX').file);
 if(warning?.[2])link(box,'Service notice',warning[2]);
 link(box,'Contact JUTC','https://jutc.gov.jm/contact/');
}
function wipeSequence(){
 $('sequence').replaceChildren();
 for(const [i,point] of points.entries()){
  const li=el($('sequence'),'li',''),b=el(li,'button',point);
  b.dataset.stop=i+1;
  b.onclick=()=>{jump(i);if(screen.matches&&stage.getBoundingClientRect().bottom<100)stage.scrollIntoView({block:'center',behavior:'instant'})}
 }
}
function paramsFor(r){
 const params=new URLSearchParams({route:r.id});
 if(reverse)params.set('dir','return');
 if(chosenTown)params.set('town',chosenTown);
 return params
}
function select(r,back=false,byHand=false,part=null,save=true){
 if(!r)return;
 if(!part)hidePlan();setBrowse(false);
 chosen=r;reverse=!!(back&&pairs[r.id]);
 points=part||pairs[r.id]?.[Number(reverse)]||r.via;
 const halted=pauses[r.id],warning=halted||(r.id==='509'?sunday:null);
 const line=$('line-name'),swap=$('swap');
 stop();idx=-1;tick=pos=visitTime=0;overview=false;loop=false;count=points.length;
 $('route-code').textContent=r.id;
 $('category').textContent='JUTC · '+r.type+(reverse?' · Return':pairs[r.id]&&!part?' · Outbound':'');
 line.textContent=(part||r.id==='19Ax')?points[0]+' to '+points.at(-1):caption(r,reverse);
 swap.hidden=!pairs[r.id]||!!part;swap.querySelector('span').textContent=reverse?'Outbound':'Return';
 swap.setAttribute('aria-label',reverse?'Show outbound journey':'Show return journey');
 const notice=$('advisory');notice.hidden=!warning;notice.replaceChildren();
 if(warning){el(notice,'b',warning[0]+' ');el(notice,'span',warning[1]+' ');if(warning[2])link(notice,'Notice',warning[2])}
 $('off-service').hidden=!halted;
 $('ride-controls').hidden=$('stop-board').hidden=$('camera').hidden=$('street-pin').hidden=!!halted;
 $('bus').classList.toggle('on-hold',!!halted);
 $('evidence').textContent=halted?'Last checked '+guide.checked:pairs[r.id]?historyNote:'Guide landmarks · '+guide.checked;
 $('how-board').textContent=halted?'Check with JUTC before making this trip.':('Ask for '+r.id+' towards '+(reverse?r.a:r.b)+'. Confirm the stop and bay with JUTC.');
 sourceInfo(r,warning);
 if(halted){
  $('off-service').querySelector('strong').textContent=r.id==='710'?'Restart unconfirmed':r.id==='611'?'Check destination':'Archive only';
  $('sequence').replaceChildren();$('street-pin').replaceChildren();$('map-points').hidden=true;$('map-points').replaceChildren();
 }else{
  scrub.max=count-1;wipeSequence();scene.load(r,points,reverse);paint(0);
  if(motion()&&!part)start()
 }
 buttonState();updateSelected();
 townLink(chosenTown||travelTown(points[0]||r.a));
 if(save&&!part)history.replaceState(null,'','?'+paramsFor(r));
 if(byHand){
  navigate('line-name',false);
  if(screen.matches||line.getBoundingClientRect().top<0)$('bus').scrollIntoView({behavior:'instant',block:'start'})
 }
}
$('swap').onclick=()=>select(chosen,!reverse);
function hidePlan(){
 mode='map';$('pickup').hidden=true;$('plan-link').setAttribute('aria-expanded','false');
 document.querySelector('.explorer').classList.remove('planning')
}
function showPlanner(focus=false){
 stop();mode='planner';$('pickup').hidden=false;setBrowse(false);$('plan-link').setAttribute('aria-expanded','true');
 document.querySelector('.explorer').classList.add('planning');
 result();if(focus)navigate('plan-area')
}
$('plan-link').onclick=()=>{if(mode==='planner')takeBus();else showPlanner(true)};
function takeBus(){
 if(!current?.no)chosenTown=town;
 select(current?.no?codes.get(normalCode(current.no)):chosen||codes.get('19AX'),false,true);
}
$('back-bus').onclick=takeBus;
function result(){
 const r=plans.find(x=>x.a===parish.value&&x.start===origin.value&&x.end===destination.value);
 if(!r)return;current=r;
 if(mode!=='planner')return;
 const {no,start,end,hubs,coach,rides,a}=r;
 const head=$('plan-result'),how=$('facts'),cost=$('fares');
 head.replaceChildren();how.replaceChildren();cost.replaceChildren();
 $('taxi').hidden=!!no;$('facts').hidden=!!no;head.hidden=!!no;
 $('back-bus').textContent=no?'See full route':'Explore JUTC routes';
 el(head,'b',no?'JUTC '+no:rides?'Route taxi':coach?'Coach connection':'Pickup guide','ticket');
 el(head,'h2',hubs?start:start+' to '+end);
 const step=(title,detail)=>{const item=el(how,'div','','travel-step');el(item,'b',title);el(item,'p',detail)};
 const source=(txt,url)=>link(how,txt,url);
 $('bus').hidden=!no;chosenTown=town;
 if(no){
  const line=codes.get(normalCode(no));
  select(line,pairs[no][1].at(-1)===r.towards,false,r.points,false);
 }else if(rides){
  el(cost,'small','Published adult fare · 1 July 2026');
  for(const [fare,via] of rides){const row=el(cost,'div','','sum');el(row,'strong','J$'+fare);el(row,'span',via)}
  step('Board in '+start,'Ask for the shared route taxi to '+end+'. '+(rides.length>1?'Check which road it takes. ':'')+'The exact rank and departure times are unconfirmed.');
  step('Get off in '+end,'The fare covers the named route per passenger. Confirm your drop-off and any onward change before boarding.');
  step('Ask at the rank','“Where does the '+end+' taxi load, and what is the fare today?”');
  source('Transport Authority · July fares'+(r.page?' · PDF p. '+r.page:''),r.link);
 }else if(coach){
  el(cost,'strong','Coach arrival');el(cost,'p',coach);link(cost,'Knutsford Express locations','https://www.knutsfordexpress.com/help-advice/locations-and-opening-hours/');
  step('Check the arrival on your ticket','A coach terminal is not a confirmed taxi rank.');
  step('Ask at the terminal','“Where can I get a route taxi to St Ann’s Bay? Do I change, and what is the fare?” Rank, direct service and fare unconfirmed.');
  step('Check your court notice','Main court · 47 Main Street, St Ann’s Bay. Confirm the nearest drop-off with your driver.');
  source('Court Administration Division','https://cad.gov.jm/parish-courts/');
 }else{
  el(cost,'strong','Listed pickup areas');hubs.forEach(v=>el(cost,'p',v));
  step('Confirm the loading point','These transport centres are documented. Current routes, ranks, bays and fares here are unconfirmed.');
  step('Ask for your destination','“Which taxi takes me there, where do I change and what does each leg cost?”');
  source(r.ref,r.link);
  if(start==='Santa Cruz')source('NWA holiday traffic changes · December 2026','https://nwa.gov.jm/news/traffic-changes-for-santa-cruz-this-holiday-season/');
 }
 if(!no)source('Taxi associations · offices, not ranks','https://www.ta.org.jm/taxi-associations');
 townLink(town);
 const params=new URLSearchParams({area:a,from:start,to:end,town});
 history.replaceState(null,'','?'+params+location.hash);
}
function next(want){options(destination,plans.filter(r=>r.a===parish.value&&r.start===origin.value).map(r=>r.end),want);result()}
function init(){
 const list=plans.filter(r=>r.a===parish.value);
 const pick=query.get('view')==='pickup',townNames={'ocho-rios':och,'st-anns-bay':bay,'half-way-tree':half,spanish:span,linstead:'Linstead',negril:'Negril','port-maria':'Port Maria','santa-cruz':'Santa Cruz'};
 // A parish link can show a local example. A town link prefers the actual town,
 // including journeys ending there, without inventing a return service.
 const name=townNames[town]||({portmore:port,harmony:'Montego Bay',kingston:'Downtown Kingston','savanna-la-mar':'Savanna-la-Mar'})[town]||town.replace(/-/g,' ').replace(/\b[a-z]/g,c=>c.toUpperCase());
 const local=query.has('town')&&!pick&&!query.has('from');
 const match=local&&(list.find(r=>r.start===name)||list.find(r=>r.end===name));
 const preferred=query.get('from')||match?.start||(pick?list.find(r=>r.hubs||r.coach||r.rides)?.start:townNames[town])||(parish.value==='metro'?half:null);
 if(local&&!match){
  const note=document.createElement('p');
  note.textContent='No confirmed journey for '+name+' here yet. These examples are for the wider parish.';
  origin.closest('.form').before(note);
  parish.addEventListener('change',()=>note.remove(),{once:true});
 }
 options(origin,list.map(r=>r.start),preferred);
 next(query.get('to')||(origin.value===half?'Above Rocks':match?.end)||(pick?list.find(r=>r.start===origin.value&&(r.hubs||r.coach||r.rides))?.end:origin.value===half?'Above Rocks':undefined));
}
const query=new URLSearchParams(location.search);
for(const [k,[v]] of Object.entries(regions))parish.add(new Option(v,k));
const found=Object.keys(regions).find(k=>regions[k][0].includes(query.get('parish')||'--'));
parish.value=Object.hasOwn(regions,query.get('area'))?query.get('area'):found||(query.get('view')==='pickup'?'elizabeth':'catherine');
const townIds=[...Object.values(regions).map(x=>x[1]),'kingston','spanish','st-anns-bay','negril','port-maria','christiana','annotto-bay','old-harbour','black-river','linstead'];
let town=townIds.includes(query.get('town'))?query.get('town'):regions[parish.value][1];
parish.onchange=()=>{town=regions[parish.value][1];options(origin,plans.filter(r=>r.a===parish.value).map(r=>r.start),parish.value==='metro'?half:parish.value==='ann'?och:undefined);next(origin.value===half?'Above Rocks':undefined)};
origin.onchange=()=>next(origin.value===half?'Above Rocks':undefined);
destination.onchange=result;
const pageCode=codes.get(normalCode(query.get('route')));
chosenTown=query.has('town')&&townIds.includes(query.get('town'))?town:'';
const areaName=query.get('parish');
const townTerms={'kingston':'downtown','spanish':'spanish town','half-way-tree':'half way tree','harmony':'montego bay','portmore':'portmore'};
const localName=chosenTown&&(townTerms[chosenTown]||normal(chosenTown));
const localLines={'half-way-tree':'900','portmore':'19Ax','port-antonio':'710','ocho-rios':'612','mandeville':'512','harmony':'620Ex','negril':'520Ex'};
const inTown=localName&&(codes.get(normalCode(localLines[chosenTown]))||all.find(r=>r.type!=='Archive'&&!pauses[r.id]&&normal(r.a).includes(localName)));
const nearBy=areaName&&all.find(r=>r.type!=='Archive'&&!pauses[r.id]&&r.areas.some(a=>normal(a)===normal(areaName)));
const usePlanner=!pageCode&&(query.has('from')||query.has('area')||query.get('view')==='pickup'||((query.has('town')&&!inTown)||(query.has('parish')&&!inTown&&!nearBy))||(['ann','manchester'].includes(parish.value)&&!query.has('town')));
const first=pageCode||inTown||nearBy||codes.get('19AX');
chosen=first;
init();search();setBrowse(false);
if(usePlanner)showPlanner();else select(first,query.get('dir')==='return',false,null,false);
})();