import {airport} from './apron.js';
const $=id=>document.getElementById(id),main=document.querySelector('main'),dialog=document.querySelector('dialog');
const buttons=['bags','fuel','check'].map($),pins=['inbound','a','b'].map($),crew=['Baggage','Fuel','Maintenance'],dur=[2.7,3.4,2.4];
const S={mode:'ready',quiet:!islandMotion.current(),beat:0,t:0,gates:[null,null],jobs:[null,null,null],wait:null};
let selected=-2,practice=false,score=0,combo=0,sent=0,late=0,missed=0,best=0,serial=0,arrival=0,until=0,prev=0,painted=-100,dirty=true,paint,context,sound=false;
const key='bayview-best-v1';S.close=-1;S.first=0;
const picker=[...document.querySelectorAll('#fleet button')];
picker.forEach((b,i)=>b.onclick=()=>{
 S.first=i;dirty=true;audio(450+i*80);picker.forEach((item,k)=>item.setAttribute('aria-pressed',i===k))
});
function view(i){
 S.close=i;
 main.classList.toggle('close',i>=0);
 txt($('cam'),i>=0?'Apron view':'Gate cam');
 dirty=true
}
$('cam').onclick=()=>view(S.close>=0?-1:selected);
try{best=Number(localStorage.getItem(key))||0}catch{}
const txt=(el,v)=>{if(el.textContent!==String(v))el.textContent=v};
const running=()=>S.mode==='play',open=f=>f&&f.exit==null,landed=f=>open(f)&&S.t>=f.start+2.24;
const busy=i=>S.jobs.findIndex(j=>j?.gate===i);
const complete=f=>f.need.every(k=>f.done.includes(k));
const letter=i=>i?'B':'A';
const left=f=>practice?'':(S.t>f.due?'Late ':'')+Math.ceil(Math.abs(f.due-S.t))+'s';
function audio(note,long=.12){
 if(!sound||!context)return;
 const a=context.createOscillator(),g=context.createGain(),t=context.currentTime;
 a.frequency.value=note;a.type='sine';g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.08,t+.013);g.gain.exponentialRampToValueAtTime(.0001,t+long);
 a.connect(g);g.connect(context.destination);a.start();a.stop(t+long)
}
$('sound').onclick=()=>{
 try{context??=new AudioContext();context.resume();sound=!sound;txt($('sound'),sound?'Sound on':'Sound off');$('sound').setAttribute('aria-pressed',sound);audio(690)}catch{txt($('sound'),'No audio')}
};
function reward(msg,note){txt($('reward'),msg);until=S.t+1.16;audio(note,.29)}
function spawn(){
 const n=serial++,model=[0,1,2].map(k=>(k+n+S.first)%3).find(m=>!S.gates.some(f=>f?.model===m));
 const needs=[[0,1],[2,0],[1,2],[0,1,2],[1,0],[0,2,1],[2,1],[0,2]];
 S.wait={id:['JM','CC','BP'][model]+(107+4*n),model,need:needs[n%needs.length],done:[],in:S.t,due:S.t+(practice?Infinity:Math.max(14,23-n*.96)),loss:0};
 if(n)audio(553);
}
function setMode(m){S.mode=m;main.dataset.mode=m;dirty=true}
let flights=[];
function start(free){
 flights=[];window.YardLegends?.begin();window.LearnAnalytics?.start(free?'practice':'timed');
 practice=free;score=combo=sent=late=missed=serial=0;until=0;selected=-2;arrival=Infinity;
 S.t=0;S.gates=[null,null];S.jobs=[null,null,null];setMode('play');spawn();
 $('start').hidden=$('help').hidden=true;
 for(const id of ['pause','stats','controls','markers'])$(id).hidden=false;
 prev=performance.now();refresh();audio(512);pins[0].focus({preventScroll:true})
}
function choose(i){
 if(!running())return;
 if(S.close>=0)view(-1);
 if(i===-1){if(S.wait)selected=-1}
 else if(open(S.gates[i]))selected=i;
 else if(!S.gates[i]&&S.wait&&selected===-1){
  S.gates[i]={...S.wait,start:S.t};S.wait=null;selected=i;
  arrival=S.t+Math.max(3.38,5.3-serial*.24);audio(740)
 }else if(S.wait)selected=-1;
 refresh()
}
function assign(k){
 if(!running()||selected<0)return;
 const f=S.gates[selected];
 if(!landed(f)||busy(selected)!==-1||S.jobs[k]||!f.need.includes(k)||f.done.includes(k))return;
 S.jobs[k]={gate:selected,start:S.t,len:dur[k]};audio(345+90*k);
 pins[selected+1].focus({preventScroll:true});refresh()
}
function release(i=selected,lost=false){
 const f=S.gates[i];if(!running()||!open(f)||(!lost&&!complete(f)))return;
 if(S.close===i)view(-1);
 if(lost){flights.push(0);missed++;combo=0;reward('Flight missed',153)}
 else{
  sent++;const quick=S.t<=f.due;if(!quick)late++;
  combo=quick?combo+1:0;
  flights.push((quick?4:2)+Number(f.need.length===3));const pts=(quick?100:45)+(combo&&combo%3===0?50:0)+(f.need.length===3?25:0);
  reward('+'+pts+(quick?(combo%3===0?'  Streak!':'  On time'):'  Late'),quick?880:332);score+=pts
 }
 f.exit=S.t;S.jobs.forEach((job,k)=>{if(job?.gate===i)S.jobs[k]=null});
 if(selected===i){selected=open(S.gates[1-i])?1-i:-2;if(open(S.gates[1-i]))pins[2-i].focus({preventScroll:true});else if(S.wait)pins[0].focus({preventScroll:true})}
 refresh()
}
function tick(dt){
 S.t+=dt;
 if(!practice&&S.t>=60){S.t=60;finish();return}
 if(S.t>=until)txt($('reward'),'');
 S.jobs.forEach((job,k)=>{
  if(!job||S.t<job.start+job.len)return;
  const f=S.gates[job.gate];f.done.push(k);S.jobs[k]=null;audio(666);
  if(complete(f))reward('Gate '+letter(job.gate)+' ready',797)
 });
 S.gates.forEach((f,i)=>{
  if(!f)return;
  if(!open(f)){if(S.t-f.exit>1.95)S.gates[i]=null;return}
  inspect(f,i)
 });
 if(S.wait)inspect(S.wait,-1);
 if(!S.wait&&S.t>=arrival){spawn();arrival=Infinity}
 refresh()
}
function inspect(f,i){
 const overdue=S.t-f.due;
 if(overdue>=0&&f.loss<1+Math.floor(overdue/3)&&overdue<9){
  flights.push(1);f.loss++;combo=0;const cost=Math.min(10,score);score-=cost;reward(cost?'Delay  −'+cost:'Delay',184)
 }
 if(overdue>=9){
  if(i<0){flights.push(0);missed++;combo=0;S.wait=null;arrival=S.t+1;if(selected===-1)selected=-2;reward('Arrival missed',170)}
  else release(i,true)
 }
}
function badge(el,text,on,ready,late){
 txt(el.firstElementChild,text);if(el.getAttribute('aria-pressed')!==String(on))el.setAttribute('aria-pressed',String(on));
 const c='pin'+(on?' active':'')+(ready?' ready':'')+(late?' late':'');
 if(el.className!==c)el.className=c
}
function refresh(){
 dirty=true;
 txt($('score'),score);txt($('count'),sent);txt($('combo'),combo);txt($('time'),practice?'Free':Math.ceil(60-S.t)+'s');$('time').classList.toggle('urgent',!practice&&S.t>50);
 pins[0].hidden=!S.wait;
 if(S.wait)badge(pins[0],S.wait.id+'  '+left(S.wait)+'\n'+(selected===-1?picker[S.wait.model].textContent:'Tap arrival'),selected===-1,false,S.wait.due<S.t);
 S.gates.forEach((f,i)=>{
  const j=busy(i);
  const status=!f?'Open':!open(f)?'Leaving':!landed(f)?'Taxiing':complete(f)?'Ready':j<0?f.id:crew[j];
  badge(pins[i+1],'Gate '+letter(i)+(open(f)?'  '+left(f):'')+'\n'+status,selected===i,landed(f)&&complete(f),open(f)&&S.t>f.due)
 });
 const f=S.gates[selected],working=busy(selected),ready=landed(f)&&complete(f);
 $('cam').hidden=!landed(f);
 let hint=selected===-1?S.gates.every(Boolean)?'Finish a gate to make room.':'Choose an open gate.':S.wait?'Tap the incoming flight.':S.gates.some(open)?'Tap a gate to continue.':'Next flight approaching.';
 if(f)hint=!landed(f)?'Taxiing to gate…':ready?'Ready for departure.':working>=0?(S.wait?'Tap the next arrival.':open(S.gates[1-selected])?'Check gate '+letter(1-selected)+'.':crew[working]+' at work.'):f.need.every(k=>f.done.includes(k)||S.jobs[k])?'Crew at the other gate.':'Tap a gold button.';
 txt($('focus'),f?'Gate '+letter(selected)+' · '+f.id:selected===-1?S.wait.id:'Arrivals');txt($('hint'),hint);
 $('release').hidden=!ready;
 buttons.forEach((el,k)=>{
  el.hidden=ready;if(ready)return;
  const job=S.jobs[k],need=f?.need.includes(k),done=f?.done.includes(k),can=need&&!done&&landed(f)&&working<0&&!job;
  el.disabled=!can;
  const rem=job?Math.max(0,job.start+job.len-S.t):0;
  txt(el.querySelector('small'),job?'Gate '+letter(job.gate)+' · '+Math.ceil(rem)+'s':done?'Done':need?(can?'Send · ':'')+dur[k]+'s':f?'Skip':'Standby');
  el.className=job?'busy':done?'done':can?'go':'';
  if(job)el.style.setProperty('--bar',(100-100*rem/job.len)+'%')
 })
}
function show(head,tag,desc,primary,other,rules){
 txt($('heading'),head);txt($('kicker'),tag);txt($('summary'),desc);
 $('rules').hidden=!rules;txt($('resume'),primary);txt($('quit'),other||'');$('quit').hidden=!other;
 if(!dialog.open)dialog.showModal();$('resume').focus()
}
function pause(){
 if(!running())return;
 setMode('paused');show('On a break','Signal the Plane','Your apron is on hold.','Resume',practice?'Finish practice':'End shift',true)
}
function finish(){
 view(-1);setMode('done');window.LearnAnalytics?.finish(S.t>=60?'timeout':'manual');
  if(!practice&&S.t>=60)window.YardLegends?.finish('',score,flights,'summary');
  if(!practice)window.YardFinale?.("signal-the-plane",!sent?0:late||missed?1:2);if(!practice&&score>best){best=score;try{localStorage.setItem(key,best)}catch{}}
 refresh();show(score+' points',practice?'Practice complete':'Shift complete',sent+' sent · '+(sent-late)+' on time · '+late+' late · '+missed+' missed'+(practice?'':' · Best '+best),'Play again',practice?'Start shift':'Practice',false);audio(490,.53)
}
$('resume').onclick=()=>{
 dialog.close();prev=performance.now();
 if(S.mode==='done')start(practice);
 else if(S.mode==='paused'){setMode('play');refresh()}
};
$('quit').onclick=()=>{if(S.mode==='done'){dialog.close();start(!practice)}else finish()};
$('help').onclick=()=>show('Run the apron','How to play','Two gates share three crews. Each gate can take one job at a time.','Got it',null,true);
dialog.oncancel=e=>{e.preventDefault();if(S.mode!=='done')$('resume').click()};
pins.forEach((e,i)=>e.onclick=()=>choose(i-1));buttons.forEach((e,i)=>e.onclick=()=>assign(i));
$('go').onclick=()=>start(false);$('practice').onclick=()=>start(true);$('pause').onclick=pause;$('release').onclick=()=>release();
addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||dialog.open||!running())return;
 const k=e.key.toLowerCase();
 if(k==='escape'){e.preventDefault();pause()}
 else if(k==='a'||k==='b')choose(k==='a'?0:1);
 else if('123'.includes(k)&&k.length===1)assign(+k-1);
 else if(e.code==='Space'&&!e.target.closest('button:not(.pin)')){e.preventDefault();choose(-1)}
 else if(k==='enter'&&!$('release').hidden&&(!e.target.closest('button')||e.target.closest('.pin'))){e.preventDefault();release()}
});
addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
addEventListener('arcademotion',e=>{S.quiet=!e.detail.enabled;dirty=true});
new ResizeObserver(()=>dirty=true).observe($('world'));
function loop(ms){
 requestAnimationFrame(loop);
 const dt=Math.max(0,(ms-prev)/1000);prev=ms;
 if(document.hidden)return;
 S.beat+=Math.min(dt,.1);
 if(running())tick(dt);
 if(!dirty&&(S.quiet||dialog.open))return;
 if(ms-painted<(running()?30:55))return;
 const coords=paint(S,Math.min(.11,(ms-painted)/1000));painted=ms;dirty=false;
 if(running()&&S.close<0){
  const w=$('field').clientWidth,h=$('field').clientHeight;
  const bounds=pins.map(el=>[el.offsetWidth,el.offsetHeight]);
  pins.forEach((el,i)=>{
   const [x,y]=coords[i],[pw,ph]=bounds[i];
   el.style.left=Math.max(pw/2,Math.min(x,w-pw/2))+'px';
   el.style.top=Math.max(ph*.42,Math.min(y,h-ph*.6))+'px'
  })
 }
}
try{
 await document.fonts.ready;paint=await airport($('world'));
 if(best)txt($('record'),'Personal best · '+best+' points');
 $('go').disabled=$('practice').disabled=false;txt($('go'),'Start shift');prev=performance.now();requestAnimationFrame(loop)
}catch(e){console.error(e);txt($('go'),'3D unavailable');txt($('record'),'The apron needs WebGL 2. Try a browser with hardware acceleration.')}
