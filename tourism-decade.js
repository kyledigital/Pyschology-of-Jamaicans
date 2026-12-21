// The visible JTB table is the single source for the chart and money examples.
// This archive covers completed calendar years, separate from the daily check.
const root = document.getElementById('decade');
const el = name => document.getElementById('td-'+name);
const fmt = v => v.toLocaleString('en-US');
const dollars = millions => 'US$'+(millions/1000).toFixed(3)+'bn';
const years = [...el('table').querySelectorAll('tbody tr')].map(row => {
  const [year,stay,cruise,total,millions] = [...row.cells].map(c=>Number(c.textContent.replaceAll(',','')));
  return {year,stay,cruise,total,millions,average:Math.round(millions*1e6/total)};
});
const board = root.querySelector('.td-board');
const radio = root.querySelector('.td-picks');
const chart = root.querySelector('.td-chart');
const play = el('play');
const end = years.length-1;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const motion = () => !reduced.matches && (window.islandMotion?.current() ?? true);
let index = end, clock = 0, paused = false;
const text = (name, value) => {el(name).textContent=value};
const label = r => r.year+', '+fmt(r.total)+' arrivals, estimated spending '+fmt(r.millions)+' million US dollars';
const pct = (now, before) => {
  const delta = 100*(now-before)/before;
  return delta===0 ? 'held steady' : (delta<0?'fell ':'rose ')+Math.abs(delta).toFixed(1)+'%';
};
function takeaway(i) {
  const a=years[i], b=years[i-1];
  if (!b) return 'Cruise passengers accounted for '+Math.round(a.cruise*100/a.total)+'% of visits at the start of the decade.';
  if (a.year===2017) return 'Visits passed four million. Cruise ships brought '+fmt(a.cruise-b.cruise)+' more passengers than in 2016.';
  if (a.total === Math.max(...years.map(r=>r.total))) return 'The busiest year of the ten. More than 1.8 million visitors arrived on cruise ships.';
  if (a.year===2019) return 'Fewer visits, more spending. Overnight arrivals '+pct(a.stay,b.stay)+' while cruise arrivals '+pct(a.cruise,b.cruise)+'.';
  if (a.year===2020) return 'Visits '+pct(a.total,b.total)+' in the pandemic year. Jamaica reopened to international travellers on 15 June.';
  if (a.millions === Math.max(...years.map(r=>r.millions))) return 'The decade’s highest spending, even as arrivals '+pct(a.total,b.total)+' from '+b.year+'.';
  if (a.year===2021) return 'Overnight visits '+pct(a.stay,b.stay)+' from 2020. Cruise arrivals '+pct(a.cruise,b.cruise)+'.';
  if (a.year===2022) return 'Visits more than doubled from 2021. Cruise arrivals climbed back above 850,000.';
  if (a.year===2023) return 'Visits passed four million again. For the first time in these ten years, spending topped US$4 billion.';
  if (a.year===2025) return 'Hurricane Melissa disrupted the final quarter. For the full year, visits '+pct(a.total,b.total)+' and spending '+pct(a.millions,b.millions)+'.';
  return 'Compared with '+b.year+', visits '+pct(a.total,b.total)+' and spending '+pct(a.millions,b.millions)+'.';
}

// The two plots have different units but the same ten tap targets.
function draw(){
  const points=[];
  years.forEach((r,i)=>{
    const pos=(i+.5)/years.length;
    const bar=document.createElement('i');
    bar.style.height=r.total/5e4+'%';
    bar.style.setProperty('--order',i);
    el('bars').append(bar);
    const dot=document.createElement('i');
    dot.style.left=pos*100+'%';
    dot.style.bottom=r.millions/50+'%';
    el('line').append(dot);
    points.push(pos*1000+','+(200-r.millions/25));
    const btn=document.createElement('button');
    btn.type='button';
    btn.setAttribute('role','radio');
    btn.setAttribute('aria-label',label(r));
    btn.innerHTML='<span>'+String(r.year).slice(0,2)+'</span><span>'+String(r.year).slice(2)+'</span>';
    btn.addEventListener('click',e=>{
      if(e.detail && performance.now()<suppressUntil)return;
      select(i);
    });
    radio.append(btn);
  });
  el('line').querySelector('polyline').setAttribute('points',points.join(' '));
  el('line').querySelector('path').setAttribute('d','M50 200 L'+points.join(' ')+' L950 200Z');
}
const bills=document.querySelector('.tp-bills');
const examples=[...document.querySelectorAll('#spending [data-amount]')];
let selected='100';
function money(option, animate){
  selected=option;
  const r=years[index], annual=option==='year';
  const spend=annual?r.millions*1e6:Number(option);
  const display=n=>annual?'US$'+(n<1e9?Math.round(n/1e6)+'m':(n/1e9).toFixed(2)+'bn'):'US$'+(n<1?n.toFixed(2):fmt(n));
  text('example',r.year+' total');
  for(const button of examples)button.setAttribute('aria-pressed',String(button.dataset.amount===option));
  text('context',annual ? 'What if Jamaica kept 40% of '+r.year+'’s '+dollars(r.millions)+'?' :
    'For every US$'+fmt(spend)+' a visitor spends…');
  document.getElementById('retained').textContent=display(spend*.4);
  document.getElementById('goal').textContent=display(spend*.5);
  text('extra',display(spend*.1)+' more would stay here.');
  text('note',annual?'What-if using the 2026 estimate and goal. The actual amount kept in '+r.year+' is unknown.':'Each note represents 10% of the example. The local share varies by purchase.');
  if(animate&&motion()){
    [...bills.children].slice(0,5).forEach((note,i)=>{
      note.getAnimations().forEach(a=>a.cancel());
      note.animate([{transform:'none'},{transform:'translateY(-10px) rotate(-5deg)'},{transform:'none'}],{duration:450,delay:i*74,easing:'ease-out'});
    });
  }
}
function show(i){
  index=i;
  const r=years[i],f=i/end;
  for(let n=0;n<=end;n++){
    const on=i===n;
    radio.children[n].setAttribute('aria-checked',String(on));
    radio.children[n].tabIndex=on?0:-1;
    el('bars').children[n].classList.toggle('picked',on);
    el('line').children[n+1].classList.toggle('picked',on);
  }
  root.style.setProperty('--step',i*100+'%');
  root.style.setProperty('--air-x', (6+65*f)+'%');
  root.style.setProperty('--air-y', (24-16*Math.sin(f*Math.PI)-12*f)+'%');
  root.style.setProperty('--sea-x', (65-38*f)+'%');
  text('arrivals',fmt(r.total));
  text('gross',dollars(r.millions));
  text('current',r.year);
  text('year',r.year+' in focus');
  text('detail',takeaway(i));
  text('stay',fmt(r.stay));
  text('sea',fmt(r.cruise));
  text('average','≈ US$'+fmt(r.average));
  text('summary',clock?'':label(r)+'. '+takeaway(i));
  text('example',r.year+' total');
  if(selected==='year')money('year',false);
}
function playbackLabel(){
  play.querySelector('span').textContent=clock?'Pause':paused?'Continue':'Play 10 years';
  play.querySelector('path').setAttribute('d',clock?'M3 2h4v14H3zM11 2h4v14h-4z':'M4 1L16 9 4 17Z');
}
function stop(keep=false){
  if(clock) clearInterval(clock);
  clock=0;
  paused=keep&&index<end;
  playbackLabel();
}
function select(i,focus=false){
  stop();
  show((i+years.length)%years.length);
  if(focus) radio.children[index].focus({preventScroll:true});
}
play.addEventListener('click',()=>{
  if(clock){
    stop(true);
    text('summary','Paused at '+label(years[index]));
    return;
  }
  const start=paused ? index+1 : 0;
  if(start===end){ select(end); return; }
  clock=setInterval(()=>{
    if(index+1===end)stop();
    show(index+1);
  },2650);
  show(start);
  playbackLabel();
});
el('prev').addEventListener('click',()=>select(index-1));
el('next').addEventListener('click',()=>select(index+1));
radio.addEventListener('keydown',e=>{
  const steps={ArrowLeft:index-1,ArrowRight:index+1,ArrowUp:index-1,ArrowDown:index+1,Home:0,End:end};
  if(!Object.hasOwn(steps,e.key)) return;
  e.preventDefault();
  select(steps[e.key],true);
});
radio.addEventListener('focusin',()=>{if(clock)stop(true)});
let startPoint=null,suppressUntil=0;
radio.addEventListener('pointerdown',e=>{
  if(!e.isPrimary || e.button!==0)return;
  if(clock)stop(true);
  startPoint={x:e.clientX,y:e.clientY,id:e.pointerId,drag:false};
});
radio.addEventListener('pointermove',e=>{
  if(!startPoint || e.pointerId!==startPoint.id)return;
  const dx=Math.abs(e.clientX-startPoint.x),dy=Math.abs(e.clientY-startPoint.y);
  if(!startPoint.drag){
    if(Math.max(dx,dy)<7)return;
    if(dy>dx){startPoint=null;return}
    startPoint.drag=true;
    radio.setPointerCapture(e.pointerId);
  }
  const b=radio.getBoundingClientRect();
  const i=Math.max(0,Math.min(end,Math.floor((e.clientX-b.x)/b.width*years.length)));
  if(index!==i)select(i);
});
function releasePointer(){
  if(startPoint?.drag)suppressUntil=performance.now()+180;
  startPoint=null;
}
window.addEventListener('pointerup',releasePointer);
window.addEventListener('pointercancel',releasePointer);

function syncMotion(){
  root.classList.toggle('td-moving',motion());
  if(!motion()){
    if(clock)stop(true);
    bills.getAnimations({subtree:true}).forEach(a=>a.cancel());
  }
}
if(years.length===10 && years.every((r,i)=>r.year===2016+i && r.stay+r.cruise===r.total &&
     r.total>0 && r.total<=5e6 && r.millions>0 && r.millions<=5000)){
  draw();
  board.hidden=false;
  play.hidden=false;
  el('table').open=location.hash==='#td-table';
  bills.innerHTML='<svg viewBox="0 0 38 64" aria-hidden="true"><rect x="1" y="1" width="36" height="62" rx="2" fill="currentColor"/><path d="M11 6H27Q27 12 33 12V52Q27 52 27 58H11Q11 52 5 52V12Q11 12 11 6Z" stroke="#fff5d6" fill="none" stroke-width="1.5"/><circle cx="19" cy="32" r="10" fill="#fff5d6"/><path d="M23 27Q15 24 15 29Q15 31 19 32Q23 33 23 35Q23 40 15 37M19 24V40" fill="none" stroke="currentColor" stroke-width="2"/></svg>'.repeat(10);
  for(const button of examples)button.addEventListener('click',()=>{
    if(clock)stop(true);
    money(button.dataset.amount,true);
  });
  el('local-link').addEventListener('click',()=>{stop();money('year',true)});
  document.querySelector('.td-demo').hidden=false;
  syncMotion();
  show(index);
  money('100',false);
  const motionButton=document.querySelector('.loop-control');
  if(motionButton)new MutationObserver(syncMotion).observe(motionButton,{attributes:true,attributeFilter:['aria-pressed']});
  reduced.addEventListener('change',syncMotion);
  window.addEventListener('lj-display',syncMotion);
  window.addEventListener('storage',syncMotion);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&clock)stop(true)});
  window.addEventListener('pagehide',()=>{if(clock)stop(true)});
  new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting)root.classList.add('td-seen');
    else if(clock)stop(true);
  }).observe(chart);
}
