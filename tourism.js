import {createIsland} from './tourism-island.js';
import {createVista} from './tourism-scene.js';

// The marker coordinates belong to the island illustration, never a navigation chart.
// Ship calls are from the 16 Sep 2026 JIS release. The last two share one figure.
const ports = [
  {id:'falmouth',name:'Falmouth',parish:'Trelawny',coast:'North coast',x:198,y:38,calls:81,
   feature:'Artisan Village',note:'Look for the work of local woodcarvers and textile makers.'},
  {id:'ocho-rios',name:'Ocho Rios',parish:'St. Ann',coast:'North coast',x:313,y:49,calls:76,
   feature:'Beyond the bay',note:'The hills behind Ocho Rios give way to rivers and waterfalls.'},
  {id:'montego-bay',name:'Montego Bay',parish:'St. James',coast:'North coast',x:136,y:45,calls:73,
   feature:'One city, two arrivals',note:'Switch to Airports for a landing at Sangster, also in Montego Bay.'},
  {id:'port-antonio',name:'Port Antonio',parish:'Portland',coast:'Northeast coast',x:460,y:101,
   feature:'Ken Wright Pier',note:'The pier sits beside the Errol Flynn Marina in Port Antonio.'},
  {id:'port-royal',name:'Port Royal',parish:'Kingston',coast:'South coast',x:391,y:172,
   feature:'A harbour with history',note:'Port Royal’s naval dockyard and Fort Charles tell the story of a fortified port.'}
];

const airports = [
  {id:'mbj',operator:'https://www.mbjairport.com/flight-information',name:'Sangster',city:'Montego Bay',parish:'St. James',x:142,y:35,
   feature:'Flying into Montego Bay',note:'Look for MBJ on your ticket. The cruise port and the airport are separate stops.'},
  {id:'kin',operator:'https://nmia.aero/flight-information/',name:'Norman Manley',city:'Kingston',parish:'Kingston',x:405,y:168,
   feature:'Flying into Kingston',note:'KIN is the international airport code for Jamaica’s capital.'},
  {id:'ocj',operator:'https://ifia.aero/',name:'Ian Fleming',city:'Boscobel',parish:'St. Mary',x:338,y:54,
   feature:'Near Ocho Rios',note:'Ian Fleming International is in Boscobel, St. Mary, just east of the Ocho Rios resort area.'}
];

const allPlaces=[ports[2],airports[0],ports[0],ports[1],airports[2],ports[3],ports[4],airports[1]];
const $=id=>document.getElementById(id);
const modes=Array.from(document.querySelectorAll('[data-mode]'));
const view=createVista($('vista'));
const land=document.querySelector('.tp-island img');
const island=createIsland($('arrivals-map'),land,$('route-labels'));
const rail=$('position'), play=$('playback'), marker=$('marker'), trail=$('trail');
const prefersReduced=matchMedia('(prefers-reduced-motion: reduce)');
const allowMotion=()=>window.islandMotion?.current() ?? !prefersReduced.matches;
let mode, place, points, elapsed=0, shown=true, frame, last, playing=allowMotion();
const duration=()=>mode==='all'?12:mode==='air'?14:17;
const lastPick={air:airports[0],sea:ports[0]};
const mapArt={
  sea:'M-16 -3L-5 -3L-5 -6H9L18 0L9 6H-5V3H-16Z',
  air:'M19 0Q18 -3 11 -3H5L-5 -17H-9L-4 -3L-13 -2L-18 -7H-20L-18 0L-20 7H-18L-13 2L-4 3L-9 17H-5L5 3H11Q18 3 19 0Z'
};

function showIsland(){
  $('list-title').textContent='Watch a close-up';
  $('list-label').textContent='Simulated arrivals';
  $('list-note').innerHTML='The simulation loops. Each path shows one arrival. <a href="#figures">See published figures</a>';
  $('arrivals').replaceChildren();
  $('pins').replaceChildren();
  points.forEach((item,i)=>{
    const row=document.createElement('button');
    const icon=modes.find(b=>b.dataset.mode===(item.city?'air':'sea')).querySelector('svg').cloneNode(true);
    row.className='tp-preview'+(item.city?' tp-plane':'');
    row.setAttribute('aria-label','Watch '+item.name+(item.city?' landing':' docking'));
    row.innerHTML='<span class="tp-num">'+(i+1)+'</span><span>'+item.name+'</span><small><span data-status="'+item.id+'"></span></small>';
    row.querySelector('small').append(icon);
    row.addEventListener('click',()=>choose(item,true));
    $('arrivals').append(row);
  });
  island.setPlaces(points,item=>choose(item,true));
}
function showDirectory(){
  const air=mode==='air';
  $('list-title').textContent=air?'Choose an airport':'Choose a port';
  $('list-label').textContent=air?'International · Code':'Calls · Jan–Jul 2026';
  $('list-note').innerHTML=air?
    'Codes identify each airport. <a href="https://www.visitjamaica.com/plan-your-adventure/getting-here/airports-in-jamaica/">Visit Jamaica’s airport guide</a>':
    'A call is one ship visit. Kingston and Port Antonio shared the other <b>4 calls</b>. <a href="#figures">See figures</a>';
  $('arrivals').replaceChildren();
  $('pins').replaceChildren();
  const maxCalls=Math.max(...ports.map(p=>p.calls||0));
  points.forEach((item,i)=>{
    const row=document.createElement('button'),pin=document.createElement('button');
    const label=air?item.name+' International, '+item.city+', '+item.id.toUpperCase():
      item.name+(item.calls?', '+item.calls+' calls':', individual count unavailable');
    row.setAttribute('aria-label',label);
    pin.setAttribute('aria-label','Map · '+item.name);
    for(const btn of [row,pin]){
      btn.type='button';
      btn.dataset.place=item.id;
      btn.addEventListener('click',()=>choose(item,true));
    }
    pin.title=item.name;
    pin.style.left=(item.x/580*100)+'%';
    pin.style.top=(item.y/266*100)+'%';
    pin.innerHTML='<span>'+(i+1)+'</span>';
    const value=air?item.id.toUpperCase():item.calls?
      '<span class="tp-bar"><i style="width:'+100*item.calls/maxCalls+'%"></i></span>'+item.calls:'—';
    row.innerHTML='<span class="tp-num">'+(i+1)+'</span><span>'+item.name+
      (air?'<small class="tp-city">'+item.city+'</small>':'')+'</span><span class="tp-tally">'+value+'</span>';
    $('pins').append(pin);
    $('arrivals').append(row);
  });
  marker.innerHTML='<path d="'+mapArt[mode]+'"/>';
}

function choose(item,updateURL=false){
  const all=item==='island',air=!!item.city,next=all?'all':air?'air':'sea';
  const changed=next!==mode;
  if(changed){
    mode=next;
    document.querySelector('.tp-stage').dataset.all=String(all);
    $('all-gateways').hidden=!all;
    $('route-labels').replaceChildren();
    document.querySelector('.tp-onshore').hidden=all;
    points=all?allPlaces:air?airports:ports;
    modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    if(all)showIsland();else showDirectory();
  }
  if(all){
    place='island';
    elapsed=0;
  }else{
    showPlace(item);
    elapsed=playing?0:duration()*.92;
  }
  last=null;
  paint();
  if(updateURL){
    history.replaceState(history.state,'','#'+(all?'island':item.id));
    if(changed&&!document.activeElement?.closest('.tp-modes')){
      modes.find(b=>b.dataset.mode===mode).focus({preventScroll:true});
    }
    if(matchMedia('(max-width:805px)').matches && $('vista').parentElement.getBoundingClientRect().top<0){
      document.querySelector('.tp-heading').scrollIntoView({block:'start',behavior:allowMotion()?'smooth':'instant'});
    }
  }
}
function showPlace(item){
  const air=!!item.city;
  lastPick[mode]=place=item;
  document.querySelectorAll('[data-place]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.place===item.id)));
  $('gateway').textContent=item.name;
  $('locality').textContent=air?item.id.toUpperCase()+' · '+item.city:item.parish+' · '+item.coast;
  $('gateway-note').textContent=item.feature;
  $('local-fact').textContent=item.note;
  $('operator').hidden=!air;
  if(air){
    $('operator').href=item.operator;
    $('operator').textContent=item.id==='ocj'?'Airport website':'Check flights';
  }else $('operator').removeAttribute('href');
  $('explore').textContent='Explore '+item.parish;
  $('explore').href='alive/?parish='+encodeURIComponent(item.parish);
  $('vista').setAttribute('aria-label',air?'Illustrated jet landing at '+item.name+' International Airport, '+item.city:
    'Illustrated cruise ship docking at '+item.name+', '+item.parish);
  const {x,y}=item;
  // Approach from offshore on the schematic. Keep other markers clear.
  const south=y>150;
  const fromX=x+(south||x>250?110:-105),fromY=south?257:5;
  trail.setAttribute('d','M'+fromX+' '+fromY+' Q'+x+' '+fromY+' '+x+' '+y);
  view.select(item.id,air);
}
function fromAddress(){
  const id=location.hash.slice(1).toLowerCase();
  if(id==='island'){choose('island');return}
  const target=allPlaces.find(p=>p.id===id);
  if(target||!place||id==='airports'||id==='cruise')choose(target||(id==='airports'?airports:ports)[0]);
}
function paint(){
  const t=elapsed/duration();
  const all=mode==='all';
  if(all)island.draw(t);
  const phase=all?'Island view':view.draw(t,playing);
  if($('phase').textContent!==phase)$('phase').textContent=phase;
  rail.value=Math.round(t*1000);
  rail.style.setProperty('--progress',t*100+'%');
  rail.setAttribute('aria-valuetext',phase+', '+Math.round(t*100)+'%');
  if(all)return;
  const u=Math.min(1,t/.8),distance=trail.getTotalLength();
  const at=trail.getPointAtLength(u*distance),ahead=trail.getPointAtLength(u*distance+1);
  marker.setAttribute('transform','translate('+at.x+' '+at.y+') rotate('+Math.atan2(ahead.y-at.y,ahead.x-at.x)*180/Math.PI+')');
  marker.style.opacity=String(Math.max(0,Math.min(1,4-5*u)));
}
function step(now){
  if(last!==null&&now-last<1000/30-1){frame=requestAnimationFrame(step);return}
  if(last!==null)elapsed+=Math.min(120,now-last)/1000;
  last=now;
  if(elapsed>=duration())elapsed-=duration();
  paint();
  frame=requestAnimationFrame(step);
}
function schedule(){
  cancelAnimationFrame(frame);
  last=null;
  if(playing&&shown&&!document.hidden)frame=requestAnimationFrame(step);
  play.dataset.playing=String(playing);
  play.setAttribute('aria-label',playing?'Pause simulation':'Play simulation');
  play.title=play.getAttribute('aria-label');
}
function setMotion(on){
  playing=on;
  schedule();
}
for(const b of modes)b.addEventListener('click',()=>choose(b.dataset.mode==='all'?'island':lastPick[b.dataset.mode],true));
for(const [id,offset] of [['previous',-1],['next',1]]){
  $(id).addEventListener('click',()=>choose(points[(points.indexOf(place)+points.length+offset)%points.length],true));
}
play.addEventListener('click',()=>setMotion(!playing));
$('replay').addEventListener('click',()=>{elapsed=0;paint();setMotion(true)});
rail.addEventListener('input',()=>{setMotion(false);elapsed=rail.valueAsNumber/1000*duration();paint()});
window.addEventListener('hashchange',fromAddress);
document.addEventListener('visibilitychange',schedule);
let previousPreference=allowMotion();
function usePreference(){
  const on=allowMotion();
  if(previousPreference!==on){
    previousPreference=on;
    setMotion(on);
  }
}
const siteMotion=document.querySelector('.loop-control');
if(siteMotion)new MutationObserver(usePreference).observe(siteMotion,{attributes:true,attributeFilter:['aria-pressed']});
prefersReduced.addEventListener('change',usePreference);
window.addEventListener('storage',usePreference);
window.addEventListener('lj-display',usePreference);
window.addEventListener('pageshow',usePreference);
fromAddress();
function resizeStage(){
  if(mode==='all')island.resize();else view.resize();
  paint();
}
land.addEventListener('load',resizeStage);
new ResizeObserver(resizeStage).observe(document.querySelector('.tp-frame'));
new IntersectionObserver(([entry])=>{shown=entry.isIntersecting;schedule()}).observe(document.querySelector('.tp-frame'));
schedule();
