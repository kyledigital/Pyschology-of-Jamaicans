(()=>{
'use strict';
const $=id=>document.getElementById(id);
const names=['Jerk chicken','Escovitch fish','Rice & peas','Festival','Plantain','Sorrel'];
const dish=(i,food)=>`<svg aria-hidden="true" viewBox="0 0 144 105"><ellipse cx="73" cy="84" rx="56" ry="13" fill="#e7ac68"/>${i===5?'':`<ellipse cx="72" cy="62" rx="64" ry="31" stroke="#282037" stroke-width="3" fill="#88c3c7"/><ellipse cx="72" cy="57" rx="64" ry="29" stroke="#282037" stroke-width="3" fill="#fffde6"/><ellipse cx="72" cy="59" rx="55" ry="22" fill="#f6cd8a"/>`}${food}</svg>`;
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const art=[
`<g stroke="#3e2024" stroke-width="3">
<path fill="#fff4cd" d="M83 49L113 29Q107 16 119 16Q124 16 125 24Q140 22 135 34Q133 39 120 36L97 58Z"/>
<path fill="#9e3820" d="M95 32Q114 37 104 56Q79 57 67 75Q37 90 20 65Q9 33 43 21Q65 14 80 31Z"/>
<path fill="#e97c25" stroke="none" d="M87 36Q52 11 28 38Q16 57 43 62Q65 68 87 36Z"/>
<path d="M30 46L56 30M39 56L67 35M51 62L75 44M82 37L87 50" stroke-linecap="round" stroke-width="6"/></g>
<path fill="#507833" d="M81 76Q66 49 98 69Q111 51 120 55Q115 73 81 76Z"/>`,
`<g fill="#e3892b" stroke="#562725" stroke-width="3"><path d="M94 47L129 27L122 51L132 70L95 58Q45 89 15 57Q33 19 94 47Z"/><path d="M44 40Q55 51 46 69M64 43L55 61M79 44L70 61M92 46L83 60" fill="none"/></g>
<circle cx="32" cy="51" r="5" fill="#211926"/><circle cx="33" cy="50" r="2" fill="white"/>
<g fill="none" stroke-width="5"><path d="M31 37Q61 17 101 40" stroke="#cd3720"/><path stroke="#ffab1e" d="M42 41L95 20M66 30L84 44"/><ellipse stroke="#a4508c" cx="66" cy="27" rx="18" ry="10"/><path stroke="#418447" d="M48 32L78 41L96 31"/></g>`,
`<path fill="#c7845c" stroke="#67412b" stroke-width="3" d="M22 61Q33 15 65 16Q107 11 122 59Q88 87 22 61Z"/>
${repeat(8,j=>repeat(5+j,k=>`<ellipse transform="translate(${72+(k-(4+j)/2)*(j>4?8:9)} ${20+j*6+(k%2)*3})rotate(${(j+k*3)*49%75-30})" rx="5" ry="2.7" fill="${(k+2*j)%3?'#ffedae':'#eba76b'}"/>`))}
${repeat(10,j=>`<ellipse transform="translate(${33+j*8} ${j%3===0?56:j%2?43:29})rotate(${j*17})" rx="6" ry="4.5" fill="#7c2730"/>`)}`,
repeat(3,j=>`<g transform="translate(${21+13*j} ${44+13*j})rotate(${-23+j*7})"><rect width="85" height="22" rx="12" fill="#d8671e" stroke="#743424" stroke-width="3"/><rect x="4" y="2" rx="8" width="77" height="14" fill="#ffb933"/><path d="M12 7H34M45 7H63" stroke="#ffdf80" stroke-linecap="round" stroke-width="4"/></g>`),
repeat(5,j=>`<g transform="translate(${17+j*17} ${45+(j%2?6:0)})rotate(-36)"><ellipse cx="9" cy="15" rx="28" ry="14" fill="#ae441c" stroke="#67301d" stroke-width="2"/><ellipse cx="10" cy="13" rx="24" ry="10" fill="#ffd340"/><path d="M-8 11Q5 23 29 11" fill="none" stroke="#e08017" stroke-width="4"/></g>`),
`<path stroke="#2a2b49" fill="#b53038" stroke-width="3" d="M41 29L49 84Q70 96 94 84L102 29Z"/>
<ellipse cx="71.5" cy="29" rx="31" ry="9" fill="#770e2d" stroke="#292038" stroke-width="3"/>
<path d="M54 43L58 75" stroke="#fb8583" stroke-width="6" stroke-linecap="round"/>
<path d="M77 32L96 6H117" stroke="#1c655a" stroke-width="6" fill="none"/>
<circle cx="47" cy="23" r="16" fill="#ffed7b" stroke="#65932d" stroke-width="4"/><path stroke="#fffbd5" stroke-width="3" d="M48 10V37M34 23H61M39 13L56 32"/>`
].map((v,i)=>dish(i,v));
let best=0;
try{best=Number(localStorage.getItem('lunchBest'))||0}catch{}
let plates=[],errors=0;
let state='ready',score=0,streak=0,served=0,remaining=60,deadline,raf,wrong=false;
let wants=[0,2],picked=new Set();
const menu=$('menu'),action=$('action'),notice=$('notice'),guide=$('guide');
menu.innerHTML=names.map((s,i)=>`<button type="button" disabled aria-label="${s}" aria-keyshortcuts="${i+1}"><kbd aria-hidden="true">${i+1}</kbd>${art[i]}${s}</button>`).join('');
const choices=[...menu.children];
function hud(){
 $('clock').textContent=Math.ceil(remaining)+'s';
 $('timer').firstElementChild.style.transform='scaleX('+remaining/60+')';
 $('points').textContent=score;
 $('streak').textContent=streak;
 $('best').textContent=Math.max(best,score)
}
function ticket(){
 $('shop').classList.toggle('other',Boolean(served%2));
 $('order').textContent='Order '+String(served+1).padStart(2,'0');
 $('wants').innerHTML=wants.map(i=>`<div class="${picked.has(i)?'done':''}">${art[i]}<span>${names[i]}</span><kbd aria-hidden="true" data-key="${i+1}"></kbd></div>`).join('');
 choices.forEach((el,i)=>{
  el.classList.toggle('served',picked.has(i));
  el.setAttribute('aria-pressed',String(picked.has(i)));
  el.disabled=state!=='playing';
 });
 if(state==='playing')$('say').textContent='Still needed. '+wants.filter(n=>!picked.has(n)).map(i=>names[i]).join(', ')
}
function next(){
 let main=Math.floor(Math.random()*2);
 const first=2+Math.floor(Math.random()*3);
 const side=2+(first-2+1+Math.floor(Math.random()*2))%3;
 if(served&&main===wants[0]&&first===wants[1])main=1-main;
 wants=[main,first];
 if(served>=3)wants.push(served%2?5:side);
 if(served>=7)wants.push(wants.includes(5)?side:5);
 wrong=false;picked.clear();ticket()
}
function stop(end){
 cancelAnimationFrame(raf);
 state=end?'over':'paused';
  if(end)window.YardLegends?.finish('',score,[plates,errors],'guide');
  if(end)window.YardFinale?.("lunch",score>best?2:served?1:0);
 if(end){
  best=Math.max(score,best);
  try{localStorage.setItem('lunchBest',String(best))}catch{}
 }
 action.textContent=end?'Play again':'Resume';
 notice.textContent=end?'Shift over! '+score+' points.':'On a break';
 guide.textContent=end?served+' plates served. Best score on this device is '+best+'.':'The clock has stopped. Resume when ready.';
 ticket();hud();action.focus({preventScroll:true})
}
function time(){
 remaining=Math.max(0,(deadline-performance.now())/1000);
 if(!remaining){stop(true);return false}
 return true
}
function loop(){
 if(state!=='playing'||!time())return;
 hud();raf=requestAnimationFrame(loop)
}
function toggle(){
 if(state==='playing'){if(time())stop(false);return}
 if(matchMedia('(max-width:760px), (max-height:565px) and (orientation:landscape)').matches)
  $('shop').scrollIntoView({block:'nearest'});
 const previous=state;
 state='playing';
 if(previous==='over'){plates=[];errors=0;window.YardLegends?.begin();score=streak=served=0;remaining=60;next()}
 else ticket();window.LearnAnalytics?.start();
 guide.textContent='Pick all the dishes. A wrong pick costs 2 seconds.';
 action.textContent='Pause';
 notice.textContent='Match the ticket!';
 deadline=performance.now()+remaining*1000;
 loop()
}
function pick(i){
 if(state!=='playing'||!time()||picked.has(i))return;
 if(!wants.includes(i)){
  deadline-=2000;errors++;wrong=true;streak=0;
  notice.textContent='Wrong dish! 2 seconds lost.';
  choices[i].classList.add('bad');setTimeout(()=>choices[i].classList.remove('bad'),275);
  if(time())hud();return
 }
 picked.add(i);
 if(picked.size<wants.length){
  notice.textContent=(wants.length-picked.size)+' more to serve';ticket();return
 }
 const multiplier=Math.min(4,1+Math.floor(streak/3));
 const points=10*wants.length*multiplier;
 plates.push(Number(!wrong));served++;score+=points;if(!wrong)streak++;
 notice.textContent='Served! +'+points+' points'+(multiplier>1?' · '+multiplier+'×':'');
 next();hud()
}
choices.forEach((el,i)=>el.onclick=()=>pick(i));
action.onclick=toggle;
document.addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||document.querySelector('.an-menu[aria-expanded=true]'))return;
 if(e.key.toLowerCase()==='p'&&['playing','paused'].includes(state))toggle();
 if(/^[1-6]$/.test(e.key))pick(Number(e.key)-1)
});
function pause(){if(state==='playing'&&time())stop(false)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('blur',pause);
window.addEventListener('arcadepause',pause);
hud();ticket()
})();
