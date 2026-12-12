(()=>{
 const $=id=>document.getElementById('v-'+id),view=document.getElementById('vitals');
 let rows,at,go,historyTimer,minute=0,frame,last=0,playing=!quiet(),counts;
 function quiet(){return document.body.classList.contains('quiet')||(!document.body.classList.contains('motion-requested')&&matchMedia('(prefers-reduced-motion: reduce)').matches)}
 const num=n=>n.toLocaleString('en-US');
 function graph(){
  const w=480,step=w/rows.length,x=i=>(i+.5)*step;
  const rates=rows.flatMap(v=>[v.birthRate,v.deathRate]),lo=Math.floor(Math.min(...rates)),hi=Math.ceil(Math.max(...rates));
  const y=v=>100-80*(v-lo)/Math.max(1,hi-lo);
  const lines=['birthRate','deathRate'].map((k,j)=>`<g fill="currentColor" style="color:${j?'#ffc766':'#64ecd4'}">
    <polyline points="${rows.map((r,i)=>[x(i),y(r[k])].join(',')).join(' ')}" fill="none" stroke="currentColor" stroke-width="3" ${j?'stroke-dasharray="6 4"':''}/>
    ${rows.map((r,i)=>`<circle cx="${x(i)}" cy="${y(r[k])}" r="5" stroke="#09222a" stroke-width="2"/><text text-anchor="middle" x="${x(i)}" y="${y(r[k])+(j?23:-10)}">${r[k].toFixed(1)}</text>`).join('')}
  </g>`).join('');
  $('chart').innerHTML=`<svg viewBox="0 0 480 128" aria-hidden="true">
   <rect id="v-band" width="${step}" height="128" fill="#64ecd413"/>
   ${rows.map((r,i)=>`<path d="M${x(i)} 16v90" stroke="#39545c" stroke-dasharray="2 4"/>`).join('')}${lines}</svg>
   <div>${rows.map((r,i)=>`<button data-control="${i}" aria-label="${r.year}, population ${num(r.population)}, ${r.birthRate} births and ${r.deathRate} deaths per thousand">${r.year}</button>`).join('')}</div>`;
 }
 function history(){
  const r=rows[at];
  $('date').textContent='Population · End of '+r.year;
  $('total').textContent=num(r.population);$('born').textContent=r.birthRate.toFixed(1);$('died').textContent=r.deathRate.toFixed(1);
  $('band').setAttribute('x',480*at/rows.length);
  $('chart').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===at)));
 }
 function stop(){
  clearInterval(historyTimer);historyTimer=null;
  $('play').textContent='Play years';
  document.getElementById('readout').setAttribute('aria-live','polite')
 }
 function cycle(){
  if(historyTimer||view.hidden||rows.length<2)return;
  $('play').textContent='Pause years';
  document.getElementById('readout').setAttribute('aria-live','off');
  historyTimer=setInterval(()=>{
   if(document.hidden)return;
   // Keep a reader's place when they've moved on to details or focused a control.
   const bounds=$('chart').getBoundingClientRect();
   if(bounds.top<0||bounds.bottom>innerHeight||document.activeElement?.closest('#controls,.instrument,#context,#notes'))return;
   go((at+1)%rows.length)
  },4200)
 }
 $('play').onclick=()=>historyTimer?stop():cycle();
 function day(){
  const r=rows.at(-1);
  if(![r.births,r.deaths].every(n=>Number.isFinite(n)&&n>=0))return;
  const days=new Date(Date.UTC(r.year,1,29)).getUTCMonth()===1?366:365;
  counts=[r.births/days,r.deaths/days];
  document.getElementById('day-view').hidden=false;
  $('label').textContent='Average day · '+r.year;
  $('caption').innerHTML=`About ${Math.round(counts[0])} births and ${Math.round(counts[1])} deaths a day. <a href="${r.source}" target="_blank" rel="noopener">PIOJ annual estimates</a> divided by ${days}. Illustrated timing, 24 hours in 24 seconds. No live registrations.`;
  ['bdots','ddots'].forEach((key,i)=>$(key).innerHTML='<i></i>'.repeat(Math.round(counts[i])));
  if(!playing)minute=1440;
 }
 function clock(){
  const m=Math.min(1440,Math.floor(minute)),t=m/1440;
  const time=String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
  $('time').textContent=time;$('slider').value=m;$('slider').setAttribute('aria-valuetext',time);
  $('sun').setAttribute('cx',10+t*164);$('sun').setAttribute('cy',45-156*t*(1-t));$('sun').setAttribute('fill',t<.25||t>.75?'#b8d5ff':'#ffc766');
  ['births','deaths'].forEach((key,i)=>{
   const value=Math.round(counts[i]*t);
   if($(key).textContent===String(value))return;
   $(key).textContent=value;
   $(key).nextSibling.textContent=' '+(value===1?key.slice(0,-1):key)+' ';
   Array.from($(i?'ddots':'bdots').children).forEach((dot,n)=>dot.classList.toggle('lit',n<value))
  })
 }
 function tick(t){
  if(last&&t-last<70){frame=requestAnimationFrame(tick);return}
  minute+=last?Math.min(250,t-last)*.06:0;last=t;
  if(minute>1540)minute=0;
  clock();
  frame=requestAnimationFrame(tick)
 }
 function run(){
  cancelAnimationFrame(frame);last=0;
  if(view.hidden||!counts||document.hidden)return;
  if(minute>1440)minute=1440;
  clock();$('toggle').textContent=playing?'Pause day':'Play day';
  if(playing)frame=requestAnimationFrame(tick)
 }
 $('slider').oninput=e=>{minute=Number(e.target.value);playing=false;run()};
 $('toggle').onclick=()=>{playing=!playing;if(playing&&minute>=1440)minute=0;run()};
 document.addEventListener('visibilitychange',run);
 window.addEventListener('hudmotion',sync);
 function sync(){playing=!quiet();if(!playing)stop();else cycle();run()}
 window.Vitals={stop,set(visible,data,index,pick){
  if(!visible||!data.length||!data.every(r=>[r.population,r.birthRate,r.deathRate].every(Number.isFinite))){
   document.querySelector('.skip').href='#controls';view.hidden=true;stop();cancelAnimationFrame(frame);return
  }
  const open=view.hidden;
  document.querySelector('.skip').href='#v-play';view.hidden=false;go=pick;at=index;
  if(!rows){rows=data;graph();day()}
  history();if(open){run();if(!quiet())cycle()}
 }};
})();
