(()=>{
 'use strict';
 const names=['Mango','Banana','Pepper','Pear','Breadfruit','Tomato'], masses=[250,150,25,300,600,100];
 const customers=['Miss Bev','Mr Clarke','Miss Val','Kev','Auntie Joy','Uncle Lloyd'];
 const ico=(i)=>`<svg viewBox="0 0 72 72" aria-hidden="true">${stallFruit(i)}</svg>`;
 const {$,tone,sheet,paused}=playDay({name:'Market Rush',running:()=>playing,tick,reset,focus:()=>items[0].focus()});
 const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const paper='#fff1c8',ink='#26172e',sun='#ffcc37';
 const palm=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0Q10 50 -5 100H13Q18 29 0 0" fill="${ink}"/>${rep(6,i=>`<path d="M0 0Q38 -40 85 17L65 9L53 0L57 7L43 2L31 -5L34 0Q12 -5 0 0" transform="rotate(${i*55-122})" fill="#0f655d"/>`)}</g>`;
 const crate=(x,y,type)=>`<g transform="translate(${x} ${y})">
  <rect width="150" height="85" fill="#75433c" stroke="${ink}" stroke-width="5"/>
  ${rep(7,i=>stallFruit(type,(i%4)*31,Math.floor(i/4)*20-30,58))}
  ${rep(3,i=>`<rect y="${i*23+18}" width="150" height="19" fill="#ce673f" stroke="${ink}" stroke-width="3"/>`)}
  <path d="M8 18V88M142 18V88" stroke="${ink}" stroke-width="7"/>
 </g>`;
 $('scene').innerHTML=`<rect x="-400" y="-100" width="1380" height="510" fill="#68cfcd"/>
 <circle cx="414" cy="103" r="51" fill="${sun}"/>
 <g class="cloud" fill="${paper}"><path d="M12 80Q26 65 50 68Q75 33 99 67Q134 60 148 80Z"/><path d="M368 116Q389 92 404 105Q433 61 448 96Q471 95 488 116Z"/></g>
 <path d="M-300 93L0 166L99 110L146 129L209 101L339 182L454 124L554 166L910 96V260H-300" fill="#288381"/>
 <path d="M-300 120L76 163L120 159L245 236L327 182L390 173L515 144L931 168V290H-300" fill="#10495b"/>
 ${palm(59,120,1.29)}${palm(485,126,1)}
 <rect x="-300" y="244" width="1260" height="140" fill="#963e34"/>
 ${rep(20,i=>`<rect x="${i*59-300}" y="290" width="55" height="98" fill="#e3834d"/>`)}
 ${rep(6,i=>crate(-372+i*172+(i>=3?295:0),210,i))}
 <g stroke="${ink}" stroke-width="5"><rect x="198" y="276" width="164" height="74" rx="14" fill="#ef4e3d"/>
 <rect x="184" y="334" width="192" height="19" rx="7" fill="${ink}"/>
 <rect x="252" y="156" width="56" height="56" fill="#2db7a6"/>
 <circle cx="280" cy="265" r="83" fill="#ef4e3d"/><circle cx="280" cy="265" r="70" fill="${paper}"/></g>
 ${rep(21,i=>`<path d="M280 201v${i%5===0?13:7}" transform="rotate(${i*12-120} 280 265)" stroke="${ink}" stroke-width="${i%5===0?4:2}"/>`)}
 <path id="dial" d="M276 267L280 211L286 267Z" fill="#c32930" stroke="${ink}" stroke-width="2"/>
 <circle cx="280" cy="265" r="8" fill="${ink}"/><rect x="228" y="279" width="104" height="37" rx="5" fill="${ink}"/>
 <text id="mass" x="280" y="308" text-anchor="middle" fill="${paper}" style="font:900 31px ANHead"></text>
 <g id="payload"></g>
 <path d="M113 145H447L416 177H144Z" fill="#7aead0" stroke="${ink}" stroke-width="5"/>
 <path d="M134 158H425" stroke="#188888" stroke-width="7"/>
 ${rep(23,i=>`<path transform="translate(${i*56-336} -20)" d="M0 0H56V52Q28 83 0 52Z" fill="${i%2?paper:'#ed4838'}" stroke="${ink}" stroke-width="4"/>`)}`;
 const items=masses.map((m,i)=>{
  const b=document.createElement('button');b.innerHTML=`<i aria-hidden="true">${i+1}</i>${ico(i)}<strong>${names[i]}</strong><small>${m} g</small>`;
  b.onclick=()=>add(i);$('produce').append(b);return b
 });
 let trades=[],current,points,cart,order,playing=false,limit,goal,clean,timed=false,time,required;
 function reset(){
  window.YardLegends?.begin();trades=[];playing=false;current=0;points=0;time=75;
  $('pause').disabled=true;$('mode').disabled=false;
  $('mode').textContent=timed?'Timer on':'Timer off';$('mode').setAttribute('aria-pressed',timed);
  $('value2').textContent=timed?'75 s':'Free';$('value2').classList.remove('hot');
  newOrder()
 }
 function newOrder(){
  window.YardReply?.clear();
  limit=Math.floor(current/2)+2;
  order=current===0?[0,1]:Array.from({length:limit},()=>Math.floor(Math.random()*masses.length));
  required=order[0];goal=order.reduce((n,i)=>n+masses[i],0);
  cart=[];clean=true;
  $('customer').textContent=customers[current]+' · Up to '+limit+' items';
  $('goal').textContent=goal+' g';
  $('value0').textContent=(current+1)+' / 6';$('value1').textContent=points;
  $('ticket').innerHTML=ico(required)+'Include '+names[required];
  items.forEach((b,i)=>b.classList.toggle('requested',i===required));
  sync(current===0?'Tap mango and banana to fill this order.':'Pick produce to match the weight.')
 }
 function sync(note){
  const total=cart.reduce((n,i)=>n+masses[i],0),diff=goal-total,has=cart.includes(required),full=cart.length===limit,ready=diff===0&&has;
  $('count').textContent=cart.length+' / '+limit;
  $('mass').textContent=total+' g';
  $('scene').setAttribute('aria-label',cart.length?cart.map(i=>names[i]).join(', ')+'. Total '+total+' g.':'Empty scale');
  $('dial').style.transform='rotate('+(-120+240*Math.min(1,total/goal))+'deg)';
  $('payload').innerHTML=cart.map((id,i)=>`<g>${stallFruit(id,280-cart.length*36+i*72,63,91)}</g>`).join('');
  $('undo').disabled=cart.length===0;
  $('serve').disabled=!ready;
  items.forEach(b=>b.disabled=full||ready);
  $('feedback').dataset.type=ready?'good':diff<0||full?'bad':'';
  $('feedback').textContent=note||(ready?'Just right! Serve the order.':diff<0?-diff+' g too much. Undo one item.':diff===0?'Missing '+names[required]+'. Try again.':full?'Basket full. Undo to change it.':diff+' g to go'+(has?'.':' · Add '+names[required]+'.'))
 }
 function add(i){
  if(items[i].disabled)return;
  window.LearnAnalytics?.start(timed?'timed':'practice');playing=true;$('mode').disabled=true;$('pause').disabled=false;
  cart.push(i);tone(300+i*65);sync();
  if($('feedback').dataset.type)window.YardReply?.show($('feedback'),!$('serve').disabled,'market',{brief:true});
  if(items[i].disabled)($('serve').disabled?$('undo'):$('serve')).focus({preventScroll:true})
 }
 $('hint').onclick=()=>{
  clean=false;sync('Try '+order.map(i=>names[i]).join(' + ')+'.');tone(340)
 };
 $('undo').onclick=()=>{window.YardReply?.clear();cart.pop();clean=false;sync();tone(200);items[required].focus({preventScroll:true})};
 $('mode').onclick=()=>{timed=!timed;reset()};
 $('serve').onclick=()=>{
  trades.push(Number(clean));points+=clean?125:100;current++;tone(870,.27);
  if(current===6){finish();return}
  newOrder();items[required].focus({preventScroll:true})
 };
 function finish(){window.LearnAnalytics?.finish();
  window.YardReply?.clear();
  playing=false;$('value1').textContent=points;$('pause').disabled=true;

  if(timed)window.YardLegends?.finish('',points,trades,'copy');
  window.YardFinale?.("market-rush",current===6?2:current?1:0);sheet('Market Rush · '+(timed?'75 second sprint':'Free play'),current===6?'Sold out!':'Market closed',
   `<div class="row">Orders served <b>${current} / 6</b></div><div class="row">Clean orders <b>${(points-current*100)/25}</b></div><div class="row">Points <b>${points} / 750</b></div><p>${points===750?'Six perfect baskets.': 'Each order earns 25 extra points if you skip Hint and Undo.'}</p>`,true)
 }
 function tick(dt){
  if(!playing||!timed)return;
  const prev=Math.ceil(time);time=Math.max(0,time-dt);
  if(Math.ceil(time)!==prev){$('value2').textContent=Math.ceil(time)+' s';$('value2').classList.toggle('hot',time<=10)}
  if(time===0)finish()
 }
 document.addEventListener('keydown',e=>{
  if(paused()||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
  if(/^[1-6]$/.test(e.key))add(Number(e.key)-1);
  else if(e.key==='Backspace'){e.preventDefault();$('undo').click()}
  else if(e.key.toLowerCase()==='s')$('serve').click()
 });
 reset()
})();
