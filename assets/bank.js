(()=>{
'use strict';
const $=s=>document.querySelector(s);
const narrow=matchMedia('(max-width:650px) and (min-height:521px), (max-width:650px) and (orientation:portrait)');
const cols=[0,1,2], lines=$('#choices'), modal=$('dialog');
const jobs=['Cash a cheque','Pay the light bill','Make a deposit'];
const chores=[['Quick deposit',1.7],['Cash cheque',2.4],['Count coins',5.9],['Long chat',5.4],['Passbook',2.9],['Lost PIN',4.6],['Sign again',3.6],['Light bill',2]];
const shirts=['#ff8056','#8959ad','#34ba9b','#ed5a74','#72bddd','#54a06b','#f9b6a3','#ff9e26','#c8db58','#bf6a85'];
const faces=['#ad5439','#703738','#bd6a40','#653336','#e7955d','#874037'];
const hair=['#36233e','#472b38','#241e37','#513046','#3d2433','#271c33'];
const bestKey='jp-next-in-line-v1';
let small,W,H,dx,rise,slots,queues,choice=-1,stage=0,roundTime=0,seconds=36,swaps=0,best=0,flash=0;
let frame,phase='ready',last=0,audio,on=true,step=0;
try{best=Number(localStorage.getItem(bestKey))||0}catch{}
$('#best').textContent=best;
function note(freq,len=.09,delay=0){
 if(!on)return;
 try{
   if(!audio)audio=new AudioContext();
   if(audio.state==='suspended')audio.resume();
   const t=audio.currentTime+delay,osc=audio.createOscillator(),vol=audio.createGain();
   osc.type='sine';osc.frequency.value=freq;vol.gain.setValueAtTime(.001,t);
   vol.gain.exponentialRampToValueAtTime(.095,t+.008);
   vol.gain.exponentialRampToValueAtTime(.001,t+len);
   osc.connect(vol).connect(audio.destination);osc.start(t);osc.stop(t+len+.01);
 }catch{}
}
const at=(x,y,inside,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})">${inside}</g>`;
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const personHead=(i,front=false)=>{
 const skin=faces[i%6],h=hair[i%6],style=i%10;
 const haircuts=[
 '<circle cx="8" cy="3" r="15"/><circle cx="-6" cy="2" r="10"/><circle cx="-17" cy="12" r="9"/><circle cx="19" cy="11" r="8"/>',
 '<path d="M-22 13Q-28-6-10-6L17-8Q26-8 22 17Z"/><path d="m-20 7 25-2" stroke="#8a6071"/>',
 '<circle cx="0" cy="-3" r="15"/><path d="M-21 9Q0-8 21 9" fill="none" stroke="#f3b34b" stroke-width="5"/>',
 '<path d="M-24 18Q-28-10-8-7T22 6L29 43L-23 48Z"/><path d="M-13 2L-17 35M0-1L-2 37M10 3L15 40" stroke="#815067"/>',
 '<path d="M-22 16Q-22-7-2-7T20 11L27 5Q38 2 35 19L30 35L18 17Z"/>',
 '<path d="M-22 13Q-21-3-9-3H13Q24-1 22 13" fill="#bb9a93"/>',
 '<circle cx="-16" cy="7" r="13"/><circle cx="17" cy="7" r="13"/><circle cy="1" r="14"/>',
 '<path d="M-20 13L-17-5Q0-12 17-5L22 12L28 18L-29 18Z" fill="#f09538"/><path d="M-20 7Q-3 3 21 7" stroke="#fae397" stroke-width="5"/>',
 '<path d="M-20 9Q-21-9-8-8L7-10Q23-6 23 9Z"/><path d="M-21 6L22 3" stroke="#6bbfc3" stroke-width="6"/>',
 '<path d="M-22 14Q-25-8 0-7Q25-8 23 17L28 43H-26Z"/>'
 ];
 return `<g fill="${skin}"><circle cx="0" cy="20" r="20"/><circle cx="19" cy="23" r="4"/><circle cx="-19" cy="23" r="4"/>
 <g fill="${h}"><path d="M-21 20Q-27-2 0-2Q25-3 21 21Z"/>${haircuts[style]}</g>
 ${front?`<path d="M-17 14Q-1 13 6 5L17 14L18 26Q16 41 0 41Q-18 40-17 25Z"/>
 <g fill="#281d30"><ellipse cx="-8" cy="22" rx="1.7" ry="2.5"/><ellipse cx="8" cy="22" rx="1.7" ry="2.5"/></g>
 <path d="M-4 29q5 4 10 0Q2 37-4 29" fill="#ffeed6"/>
 ${style===2?'<path d="M-18 18h14q2 10-7 9q-8 0-7-9M4 18h14q0 10-7 9q-8 0-7-9M-4 20H4" fill="none" stroke="#442738" stroke-width="2"/>':''}`
 :`<path d="M-20 12L18 10L16 27Q12 38-6 37Q-21 34-20 12Z" fill="${h}"/><circle cx="18" cy="26" r="4"/>
 ${[0,2,6,9].includes(style)?'<circle cx="20" cy="31" r="4" stroke="#ffcf42" fill="none" stroke-width="2"/>':''}`}</g>`;
};
function person(id,player){
 const i=player?8:id%10,c=player?'#ffdf34':shirts[i],dark=['#263454','#443057','#433145'][i%3];
 return `<ellipse cy="105" rx="36" ry="8" fill="#552938" opacity=".25"/>
 <path d="M-16 65H16L14 103H3L0 79L-3 103H-14Z" fill="${dark}"/>
 <path d="M-15 98H-3V106H-22Q-22 100-15 98M15 98H3V106H22Q22 100 15 98Z" fill="#302038"/>
 <g class="sway" style="animation-delay:-${.22*i}s">
 <path d="M-24 53L-27 76Q-24 82-19 76L-14 52M22 50L29 67Q30 74 22 74L13 54" fill="${faces[i%6]}"/>
 <path d="M-10 35Q-26 34-31 57L-21 61L-20 74Q-3 80 19 74L18 61L30 56Q24 34 10 35Z" fill="${c}" stroke="#392437" stroke-width="2.2"/>
 <path d="M-21 51L-10 72L-19 72ZM18 54L12 73L18 73Z" fill="#341738" opacity=".24"/>
 ${!player?(i%3===0?'<path d="M-16 48L19 61M-19 55L18 69" stroke="#fff3c9" stroke-width="3" opacity=".72"/>'
 :i%3===1?'<path d="M12 37L-18 67" stroke="#4b2940" stroke-width="5"/><rect x="-32" y="63" width="28" height="22" rx="5" fill="#9f492e" stroke="#392437" stroke-width="2"/><path d="M-30 69L-18 74L-5 69" stroke="#fca451" fill="none"/>'
 :'<path d="M-3 40V75M-12 42V74M8 42V74" stroke="#522445" stroke-width="2" opacity=".25"/>')
 :'<text y="65" fill="#231a35" font-size="21" text-anchor="middle">YOU</text>'}
 ${personHead(i)}
 ${player?'<path d="M-22 21Q-25-5-1-4Q23-4 23 18L35 22H24Q0 15-22 21Z" fill="#ffdc38" stroke="#291a30" stroke-width="2.4"/><rect x="-9" y="12" width="15" height="5" rx="2" fill="#443248"/>':''}
 </g>`
}
function teller(i){
 return `<path d="M-27 59V32Q-26 24-17 24H17Q25 24 27 32V59" fill="#42253e"/>
 <path d="M-33 70Q-32 39 0 39Q32 39 33 70Z" fill="#1a435b"/><path d="M-12 41L0 63L12 41" fill="#fff2cf"/><path d="M-5 43L1 61L5 43Z" fill="#e6534c"/>
 <g class="sway" style="animation-delay:-${i*.61}s">${personHead([2,1,9][i],true)}</g>
 <path d="M34 69H10Q11 61 18 61H31Z" fill="${faces[[2,1,3][i]]}"/>
 <path d="M-63 64V38H-28V64ZM-41 64H-48V70H-41Z" fill="#2a243e"/>
 <path d="M-60 42H-51L-60 56Z" fill="#726284"/>
 <path d="M-66 70H-24" stroke="#211b31" stroke-width="4"/>
 <path d="M40 56H62V70H40Z" fill="#459894"/><path d="M46 58L42 47M54 58L57 43" stroke="#412446" stroke-width="3"/>`;
}
function bank(){
 small=narrow.matches;W=small?540:900;H=small?631:502;dx=W/3;rise=small?25:0;
 slots=cols.map(i=>dx*(i+.5));
 const palm=`<path d="M3 120Q7 48-7 25L-3 22Q20 68 14 120Z"/><path d="M-5 28Q-62 17-69 42Q-57 5-7 23Q-48 6-47 0Q-19-5-5 21Q-12-6 17-11Q6-5 3 20Q38-8 58 14Q43 9 4 26Q40 14 48 60Q32 33 0 31Q-42 46-31 68Q-52 52-5 28"/>`;
 const fan=`<circle r="27" fill="#52304a" stroke="#312142" stroke-width="2"/>
 <g class="fan" fill="#db8059">${repeat(4,i=>`<path transform="rotate(${i*90})" d="M0 2Q-18-26 0-23Q19-15 0 2"/>`)}</g>
 <circle r="23" fill="none" stroke="#3d2645" stroke-width="2"/><circle r="6" fill="#f2b75e"/>`;
 const bottom=rise+195;
 $('#lobby').innerHTML=`<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
 <defs><linearGradient id="sky" x2="0" y2="1">
 <stop stop-color="#4dacbd"/><stop offset=".62" stop-color="#ade2cd"/><stop offset="1" stop-color="#fee7a3"/></linearGradient>
 <linearGradient id="tile" x2="0" y2="1"><stop stop-color="#c6785c"/><stop offset=".5" stop-color="#ffc981"/><stop offset="1" stop-color="#ef9a67"/></linearGradient>
 <pattern id="dust" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" fill="#952748" opacity=".26"/></pattern>
 </defs>
 <rect width="100%" height="100%" fill="url(#tile)"/>
 <g stroke="#ac5964" stroke-width="2" opacity=".45">${repeat(15,i=>`<path d="M${(i-1)*dx/4} ${bottom}L${(i-7)*dx*.4+W/2} ${H}"/>`)}
 ${repeat(7,i=>`<path d="M0 ${bottom+Math.pow(i,1.39)*(small?28:21)}h${W}"/>`)}</g>
 <rect width="100%" height="100%" fill="url(#dust)"/>
 <rect id="pathway" y="${bottom}" width="${dx-12}" height="${H-bottom}" fill="#fff3bc" opacity="0"/>
 ${at(0,rise,`<rect y="31" width="100%" height="111" fill="url(#sky)"/>
 <circle cx="${W*.74}" cy="82" r="31" fill="#ffee96"/>
 <path d="M0 89L40 69L124 103L219 75L311 98L394 74L534 99L630 77L750 108L900 65V150H0Z" fill="#619899"/>
 <path d="M0 102L66 83L134 112L289 92L433 110L599 85L650 93L760 89L900 97V145H0Z" fill="#347881"/>
 <g fill="#275666">${at(22,48,palm,.92)}${at(W-41,57,palm,.87)}</g>
 ${repeat(3,i=>at(slots[i],0,`<path d="M-${dx*.31} 48L-${dx*.12} 139H${dx*.02}L-${dx*.17} 48Z" opacity=".16" fill="#fffbd8"/>
 <path d="M-${dx*.31} 48V136M${dx*.31} 48V136" stroke="#274759" stroke-width="5"/>
 <rect x="-${dx*.5}" y="96" width="${dx}" height="4" fill="#244356"/>
 ${at(0,65,teller(i),1.1)}`))}
 ${repeat(4,i=>at(dx*i,45,`<rect x="-12" width="24" height="97" fill="#302142"/>
 <rect x="-8" width="15" height="96" fill="#cd6e46"/><rect x="-6" width="5" height="96" fill="#ffe1a0"/>`))}
 <path d="M0 140H${W}V194H0Z" fill="#392443"/>
 <rect y="139" width="100%" height="8" fill="#ffdd8e"/>
 <rect y="147" width="100%" height="5" fill="#e78d45"/>
 <rect y="152" width="100%" height="43" fill="#211d39"/>
 <path d="M0 193H${W}" stroke="#292442" stroke-width="5"/>
 ${repeat(3,i=>at(slots[i],151,`<rect fill="#382a4a" x="${12-dx/2}" width="${dx-24}" y="3" height="33" rx="5"/>
 <text id="service${i}" text-anchor="middle" y="27" font-size="${small?21:24}" fill="#ffe998"></text>
 <rect id="progress${i}" x="${14-dx/2}" y="36" rx="2" height="5" fill="#71ebce"/>`))}
 `)}
 <rect width="100%" height="${rise+50}" fill="#e3714a"/>
 <rect width="100%" height="${rise+50}" fill="url(#dust)"/>
 <rect y="${rise+45}" width="100%" height="8" fill="#522744"/>
 ${at(W/2,(rise+47)/2,`<rect x="-155" y="-19" width="310" height="38" rx="4" fill="#40233c"/>
 <text y="10" fill="#ffe5a4" font-size="29" letter-spacing="2" text-anchor="middle">BANK OF SOON COME</text>`,small?1.13:1)}
 ${at(38,(rise+46)/2,fan,small?1:.75)}
 ${at(W-37,(rise+46)/2,`<circle r="27" fill="#3f1f36"/><circle r="23" fill="#fff3b8"/>
 ${repeat(12,i=>`<path d="M0-21V-18" stroke="#51273e" stroke-width="2.7" transform="rotate(${i*30})"/>`)}
 <path d="M0 0L12 8" stroke="#592b40" stroke-width="4"/><path id="clock" d="M0 4V-17" stroke="#d84236" stroke-width="3"/>`,small?1:.82)}
 ${repeat(3,i=>at(slots[i],bottom+12,`<g id="queue${i}"></g>`))}
 ${[1,2].map(n=>at(dx*n,bottom+36,`<ellipse cy="${small?243:167}" rx="19" ry="8" fill="#522b41" opacity=".4"/>
 <path d="M0 8V${small?233:157}" stroke="#331f3e" stroke-width="7"/>
 <path d="M0 8V${small?233:157}" stroke="#da4a47" stroke-width="4"/>
 ${[0,small?221:145].map(y=>at(0,y,'<ellipse cy="17" rx="14" ry="5" fill="#36203b"/><path d="M0 15V-20" stroke="#432640" stroke-width="7"/><path d="M-1 15V-20" stroke="#f8c977" stroke-width="3"/><circle cy="-20" r="8" fill="#f7b84b" stroke="#432640" stroke-width="2"/><circle cx="-3" cy="-23" r="2.6" fill="#fff2bb"/>')).join('')}`)).join('')}
 </svg>`;
 draw();
}
function draw(){
 const active=$('#pathway');
 active.setAttribute('x',choice*dx+6);active.setAttribute('opacity',choice<0?0:.6);
 queues.forEach((q,i)=>{
   const art=$('#queue'+i);
   const waiting=q.list.filter(item=>item.offset===undefined);
   // Keep existing figures so they walk up to the next available position.
   const people=waiting.map(e=>e.id);
   if(choice===i)people.push('player');
   for(const node of [...art.children])if(!people.includes(node.id))node.remove();
   people.forEach((id,index)=>{
     let figure=document.getElementById(id);
     if(!figure){
       figure=document.createElementNS('http://www.w3.org/2000/svg','g');
       figure.setAttribute('id',id);figure.classList.add('queued');
       figure.innerHTML=person(Number(id.slice(1))%10,id==='player');
       art.append(figure);
     }
     const x=(index%2?-1:1)*(small?23:31),y=index*(small?56:36);
     figure.style.transform=`translate(${x}px,${y}px) scale(${(small?1.08:.94)+index*.032})`;
   });
   const btn=lines.children[i],mine=choice===i;
   btn.setAttribute('aria-pressed',String(mine));
   btn.innerHTML=`<span><b class="number">${i+1}</b>${mine?(waiting.length?waiting.length+' ahead':'Serving'):(waiting.length?'Join line':'Walk up')}</span>`;
   const delay=q.list[0];
   btn.setAttribute('aria-label',`Line ${i+1}, ${waiting.length} ahead, ${delay?.label||'open'}${mine?', your line':''}`);
 });
 refresh();
}
function refresh(){
 const left=Math.ceil(seconds);
 $('#time').textContent=left+'s';
 $('#bar').style.transform='scaleX('+(seconds/36)+')';
 $('#clock').setAttribute('transform','rotate('+(-74*seconds/36)+')');
 document.body.classList.toggle('warn',seconds<8);
 $('#done').textContent=stage+' / 3';
 $('#task').textContent=jobs[stage]||'Errands complete';
 queues.forEach((q,i)=>{
   const head=q.list[0],blocked=head?.offset===true;
   const msg=$('#service'+i),progress=$('#progress'+i);
   msg.textContent=head?head.label+' · '+Math.ceil(head.left)+'s':choice===i?'Stamping…':'Open';
   msg.setAttribute('fill',blocked?'#ffab90':'#fff0b9');
   progress.setAttribute('fill',blocked?'#ff835e':'#72ebd1');
   progress.setAttribute('width',(dx-28)*(head?1-head.left/head.total:1));
 });
}
const pick=items=>items[Math.floor(Math.random()*items.length)];
function customer(kind){
 const [label,total]=chores[kind];
 return {label,total,left:total,id:'p'+(++step)};
}
function welcome(msg){
 $('#tip').textContent=msg;
 $('#tip').classList.remove('stamp');
 void $('#tip').offsetWidth;
 $('#tip').classList.add('stamp');
}
function setup(first=false){
 choice=-1; roundTime=0;
 const presets=[
   [[3,2,6],[0,7],[4,7,0]],
   [[2,6,7],[3,1],[7,4,3]],
   [[2,5],[6,2,1],[4,0,7]]
 ];
 let order=first?0:Math.floor(Math.random()*3);
 queues=cols.map(i=>{
   const recipe=presets[stage][(i+order)%3];
   return {list:recipe.map(id=>customer(id)),stamp:1.2,restock:0};
 });
 if(!first)queues[(3-order)%3].list[1]=customer(pick([4,5,2]));
 // Each errand brings one new snag. A rival line may still be faster, even with a fee.
 const blocked=first?0:Math.floor(Math.random()*3);
 queues[blocked].glitch=2.4+Math.random()*1.4;
 if(stage===1)queues[(blocked+2)%3].glitch=4.1;
}
function choose(i){
 if(phase==='paused'||phase==='end'||i===choice)return;
 if(phase==='ready'){
   window.LearnAnalytics?.start();phase='run';$('#pause').disabled=false;last=performance.now();frame=requestAnimationFrame(tick);
 }
 const switching=choice!==-1;
 if(switching){
   seconds=Math.max(0,seconds-2);swaps++;
   queues[choice].stamp=1.2;
 }
 choice=i;
 welcome((switching?'Switched! Lost 2s. ':'You’re in yellow. ')+ 'Line '+(i+1)+' · '+ahead(i)+' ahead.');
 note(switching?260:560);
 draw();if(seconds===0)end(false);
}
function ahead(i){return queues[i].list.filter(item=>!item.offset).length}
function tick(t){
 if(phase!=='run')return;
 if(t<last){frame=requestAnimationFrame(tick);return}
 const delta=Math.min(.3,Math.max(0,(t-last)/1000));
 last=t;seconds=Math.max(0,seconds-delta);roundTime+=delta;
 if(seconds<=0){end(false);return}
 let dirty=false;
 for(const i of cols){
   const q=queues[i];
   if(q.glitch&&q.glitch<=roundTime){
     q.glitch=null;
     const label=pick(['System down','Printer jam','Lunch break']);
     q.list.unshift({label,total:5,left:5,offset:true});
     note(195,.13);note(153,.16,.1);
     welcome('Line '+(i+1)+' · '+label+'. '+({'System down':'The Wi-Fi went for lunch.','Printer jam':'The receipt is still inside.','Lunch break':'Back in five. Bank time.'}[label]));
     dirty=true;
   }
   if(q.list.length){
     const head=q.list[0];
     head.left-=delta;
     if(head.left<=0){
       q.list.shift();dirty=true;
       if(choice===i){
         note(655);
         welcome(head.offset?'Back up and running.':ahead(i)?'Next! '+ahead(i)+' ahead in your line.':'Your turn. Getting the stamp…');
       }
     }
   }else if(choice===i){
     q.stamp-=delta;
     if(q.stamp<=0){
       stage++;
       if(stage===3){end(true);return}
       setup();draw();note(680);note(990,.2,.11);
       welcome('Stamped! Pick a line to '+jobs[stage].toLowerCase()+'.');
       break;
     }
   }else{
     q.restock+=delta;
     if(q.restock>1){
       q.restock=0;q.list.push(customer(pick([2,3,5,6])));dirty=true;
     }
   }
 }
 if(dirty)draw();
 if(dirty||t-flash>60){refresh();flash=t}
 frame=requestAnimationFrame(tick);
}
function display(title,details,action){
 $('#result').textContent=title;$('#summary').textContent=details;
 $('#continue').textContent=action;
 modal.showModal();
}
function end(win){
  window.YardFinale?.("bank",win?2:0);
 phase='end';cancelAnimationFrame(frame);$('#pause').disabled=true;
 draw();
 const score=stage*100+(win?Math.ceil(seconds*10):0);
 window.YardLegends?.finish('',score,[stage,score-stage*100,swaps],'summary');
  const record=score>best;
 if(record){
   best=score;$('#best').textContent=best;
   try{localStorage.setItem(bestKey,String(best))}catch{}
 }
 note(win?620:285,.13);note(win?770:225,.13,.11);note(win?960:164,.24,.23);
 const quip=win?'You still have time for a patty.':'“Try again tomorrow.”';
 display(win?'All stamped!':'Bank closed',quip+' '+stage+' of 3 done · '+swaps+' '+(swaps===1?'switch':'switches')+' · '+score+' points.'+(record?' New best!':''),'Play again');
}
function pause(){
 if(phase!=='run')return;
 phase='paused';cancelAnimationFrame(frame);
 if($('.an-menu')?.getAttribute('aria-expanded')==='true'){
   $('#pause').textContent='Resume';welcome('Your place is safe. Tap Resume to continue.');return;
 }
 display('On hold','Your place is safe. '+Math.ceil(seconds)+'s to go. Earn 100 points per errand and 10 per second left after all three.','Resume');
}
function back(){
 modal.close();
 if(phase==='paused'){
   $('#pause').textContent='Pause';
   welcome(choice<0?'Pick a line for your next errand.':'Line '+(choice+1)+' · '+ahead(choice)+' ahead.');
   phase='run';last=performance.now();frame=requestAnimationFrame(tick);
 }else{
   window.YardLegends?.begin();phase='ready';stage=swaps=0;seconds=36;setup();draw();welcome('Pick a line to start. Watch the wait at each window.');
   lines.children[0].focus({preventScroll:true});
 }
}
for(const i of cols){
 const b=document.createElement('button');
 b.className='lane';b.type='button';b.addEventListener('click',()=>choose(i));
 lines.append(b);
}
modal.addEventListener('cancel',e=>{e.preventDefault();back()});
$('#continue').addEventListener('click',back);
const togglePause=()=>phase==='paused'?back():pause();
$('#pause').addEventListener('click',togglePause);
$('#audio').addEventListener('click',e=>{
 on=!on;e.currentTarget.setAttribute('aria-pressed',String(on));
 e.currentTarget.textContent=on?'Sound on':'Sound off';note(560)
});
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||modal.open||$('.an-menu')?.getAttribute('aria-expanded')==='true')return;
 if(['1','2','3'].includes(e.key)){e.preventDefault();choose(+e.key-1)}
 else if(['p','P','Escape'].includes(e.key))togglePause();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('arcadepause',()=>{
 if(phase==='run')queueMicrotask(pause);
});
window.addEventListener('pagehide',pause);
narrow.addEventListener('change',bank);
setup(true);bank();welcome('Pick a line to start. Watch the wait at each window.');
})();
