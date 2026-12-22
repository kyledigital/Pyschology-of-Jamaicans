import {makeWorld} from './world.js';
import {flow,chime,unlock,sparks,postcard} from './effects.js';
const el=id=>document.getElementById(id);
const write=(id,t)=>{if(el(id).textContent!==t)el(id).textContent=t};
const hide=(id,flag=true)=>el(id).hidden=flag;
const clamp=(x,min=0,max=1)=>Math.min(max,Math.max(min,x));
const stops=['river','spa','shop','photo'],names=['Bamboo run','Limestone spa','River bites','Photo stop'];
const treats=['Coconut','Sugar cane','Duckunoo'];
const model=el('scene'),panel=el('panel'),pad=el('pad'),guide=el('guide');
const controls=new Map(),finger=new Map();
let s={phase:'menu',t:0},world,last=0,dirty=true,toastLeft=0,order=0,turns=0;
const quiet=matchMedia('(prefers-reduced-motion: reduce)');
let motion=!quiet.matches;
function setMotion(on){
 motion=on;write('motion',on?'Motion on':'Motion off');el('motion').setAttribute('aria-pressed',on);dirty=true
}
setMotion(motion);quiet.addEventListener('change',e=>setMotion(!e.matches));
el('motion').onclick=()=>setMotion(!motion);
const active=()=>stops.includes(s.phase)&&!panel.open&&!s.result&&!s.pending;
function meter(v){el('fill').style.width=clamp(v)*100+'%'}
function flash(t,sec=.91){write('toast',t);toastLeft=sec}
function spray(x,y,c='#ffe26c',n=8){if(motion)sparks(x,y,c,n)}
function bill(){write('bill','J$'+s.tips.toLocaleString('en-US'))}
function tip(v){s.tips+=v;bill()}
function clear(){
 controls.clear();finger.clear();hide('brush');s.pressing=null;
 document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'))
}
function panelOpen(){
 if(s.result)return;
 clear();flow(false);hide('reset',s.phase==='menu');write('return',s.phase==='menu'?'Back':'Resume');write('panelTitle',s.phase==='menu'?'A day on the raft':'Tour paused');
 panel.showModal();panel.scrollTop=0
}
el('pause').onclick=panelOpen;el('return').onclick=()=>panel.close();
el('reset').onclick=()=>{s.phase='menu';panel.close();home()};
panel.onclose=()=>{last=performance.now();flow(active());dirty=true};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active())panelOpen()});
window.addEventListener('blur',()=>{if(active())panelOpen()});
window.addEventListener('resize',()=>{clear();dirty=true});
function locationTag(note){
 const i=stops.indexOf(s.phase);
 write('stage',(s.full?(i+1)+' / 4 · ':'')+names[i]+(note?' · '+note:''))
}
function home(){
 clear();flow(false);s={phase:'menu',t:0};dirty=true;
 for(const k of ['game','post','bill'])hide(k);
 hide('home',false);hide('arcade',false);write('pause','Guide');document.body.dataset.view='menu';
 el('play').focus({preventScroll:true})
}
function start(full,phase){
 unlock();
 window.YardLegends?.begin();window.LearnAnalytics?.start();s={phase,t:0,tips:0,full,ratings:[],pic:null};
 begin(phase)
}
function begin(phase){
 clear();dirty=true;flow(true);chime();flash('');
 Object.assign(s,{phase,clock:0,result:false,pending:null,base:s.tips,dist:0});
 document.body.dataset.view=phase;hide('post');hide('home');hide('arcade');
 for(const k of ['game','bill'])hide(k,false);
 write('pause','Pause');bill();locationTag();meter(0);el('meter').className='';
 guide.replaceChildren();pad.replaceChildren();
 if(phase==='river'){
  const bias=Math.random()<.5?-1:1;
  Object.assign(s,{offset:0,target:0,velocity:0,hits:0,miss:0,combo:0,jolt:0,
   gates:[0,-2.4,1.3,3,-.5,-3,0,2.75,-1.85,0].map((a,i)=>({x:a*bias,d:10+i*8.86,rock:a===0?(i%2?2.55:-2.55):a*bias>0?-2.08:2.08}))});
  write('title','Catch the gold stars');write('hint','Drag to steer. Watch the rocks.');
  button('Left','left',true);button('Right','right',true)
 }
 if(phase==='spa'){
  Object.assign(s,{paste:[Array(16).fill(0),Array(16).fill(0)],part:0,side:0,pressure:0,good:0,tries:0});
  spaStep(0)
 }
 if(phase==='shop'){
  order=0;turns=0;s.wrongs=0;s.picked=-1;s.pop=0;
  treats.forEach((item,i)=>button(item,'snack'+i,false,'food'));
  nextOrder()
 }
 if(phase==='photo'){
  s.sway=.141;s.direction=1;
  guide.innerHTML='<div id="viewfinder"><i><b></b></i></div>';
  write('title','Frame the perfect shot');write('hint','Drag to centre the marker in green.');
  button('Left','left',true,'fresh');button('Snap','snap');button('Right','right',true,'fresh')
 }
 world.render(s);refresh();pad.querySelector('button')?.focus({preventScroll:true})
}
function finish(rating,note){
 if(s.pending||s.result)return;
 clear();s.ratings.push(rating);s.pending={time:.52,note,rating};
 chime('win');spray(innerWidth/2,innerHeight*.51,'#fff8a9',16)
}
function results(){
 flow(false);s.result=true;const {note,rating}=s.pending;s.pending=null;
 const final=s.full&&s.ratings.length===4;
 const stars=final?Math.round(s.ratings.reduce((a,b)=>a+b,0)/4):rating;
 const name=names[stops.indexOf(s.phase)],next=stops[stops.indexOf(s.phase)+1];
 const continuing=s.full&&!final;
  if(final)window.YardLegends?.finish('',s.ratings.reduce((a,b)=>a+b,0),s.ratings,'comment');
  if(!continuing)window.LearnAnalytics?.finish();
  if(!continuing)window.YardFinale?.("river-boss",stars>=4?2:stars>=2?1:0);
 write('caption',final?'Guest review · Full tour':name+' · Guest review');
 write('review',['','Still afloat','New on the river','Nice trip!','Great host!','Five-star captain!'][stars]);
 write('total','★'.repeat(stars)+'☆'.repeat(5-stars));
 write('comment',final?(stars>=4?'“Came for the river. Staying for one more ride.”':'“Good trip! We can work on the timing.”'):note);
 const key='rb.best.'+(s.full?'tour':s.phase);
 let best=s.tips;
 if(!continuing)try{best=Math.max(s.tips,Number(localStorage.getItem(key))||0);localStorage.setItem(key,best)}catch{}
 write('earn','J$'+s.tips.toLocaleString('en-US')+' in game tips'+(continuing?'':' · Best J$'+best.toLocaleString('en-US')));
 hide('save',!s.pic);el('stamp').replaceChildren();
 if(s.pic){const img=new Image();img.src=s.pic;img.alt='Your Great River postcard';el('stamp').append(img)}
 write('next',continuing?'Next · '+names[stops.indexOf(next)]:s.full?'New tour':'Play again');
 el('next').onclick=()=>continuing?begin(next):start(s.full,s.full?'river':s.phase);
 hide('game');hide('post',false);el('post').scrollTop=0;el('next').focus({preventScroll:true})
}
el('homeBtn').onclick=home;
el('save').onclick=()=>{const a=document.createElement('a');a.href=s.pic;a.download='Jamaica-River-Boss.jpg';a.click()};
function river(dt){
 const dir=axis();
 if(dir)s.target=clamp(s.target+dir*5.45*dt,-3.65,3.65);
 s.velocity+=((s.target-s.offset)*44-10.5*s.velocity)*dt;
 s.velocity=clamp(s.velocity,-6,6);s.offset=clamp(s.offset+dt*s.velocity,-3.76,3.76);
 s.dist+=dt*(3.48+.014*s.dist)*(1-.48*s.jolt);s.jolt=Math.max(0,s.jolt-dt*1.8);
 const g=s.gates.find(o=>!o.done);
 if(g&&s.dist>=g.d-1.28){
  g.done=true;
  if(Math.abs(g.x-s.offset)<1.17){
   const n=50+Math.min(5,s.combo)*10;tip(n);s.combo++;s.hits++;
   chime('star');flash((s.combo>1?s.combo+' in a row · ':'')+'+J$'+n);
   const at=world.clip(g.x,.53,-1.28);spray(at.x,at.y)
  }else{
   s.combo=0;
   if(Math.abs(s.offset-g.rock)<1.47){s.jolt=1;s.miss++;chime('bump');flash('Easy, captain!')}
   else flash('Missed one!')
  }
  write('title',s.hits+' / 10 stars')
 }
 meter(s.dist/92);
 if(s.dist>92)finish(clamp(1+Math.floor(s.hits*.5)-Math.floor(s.miss/2),1,5),s.hits+' stars · '+s.miss+' bumps. '+(s.miss?'“My coconut nearly went overboard!”':'“Never spilled a drop.”'))
}
function spaStep(i){
 clear();s.part=i;meter(0);pad.replaceChildren();guide.replaceChildren();
 locationTag(['1 / 3','2 / 3','3 / 3'][i]);
 write('title',['Apply limestone paste','Foot massage','Rinse the paste'][i]);
 write('hint',['“Jungle socks, please!” Swipe down both legs.','Hold the circle. Release in green.','Swipe away the white paste.'][i]);
 el('meter').className=i===1?'sweet':'';
 if(i===1){
  Object.assign(el('meter').querySelector('i').style,{left:'44%',width:'34%'});
  button('Hold to massage','press',true);
 }else{
  for(let k=0;k<2;k++)button((i?'Rinse ':'Rub ')+(k?'right':'left'),'rub'+k,true,k?'fresh':'')
 }
 for(let j=0;j<(i===1?1:2);j++){
  const m=document.createElement('i');m.className=i===1?'target':'target swipe';guide.append(m)
 }
 s.paintAt=[null,null];s.scrub=[0,0];refresh()
}
function paint(i,k){
 const v=s.part===0?1:0;
 if(s.paste[i][k]===v)return;
 s.paste[i][k]=v;dirty=true;
 s.paintAt[i]={pos:k/15,until:s.clock+.205};
 const n=s.paste.flat().filter(x=>x===v).length;
 if(n%5===1)chime('wash');meter(n/32);
 if(n===32){
  if(!s.part){tip(100);flash('Jungle socks!');chime('star');spaStep(1)}
  else{tip(100);finish(3+s.good,s.good===2?'“Those feet are ready for another excursion!”':'“Next time, a little gentler.”')}
 }
}
function stroke(x,y,prev){
 if(s.phase!=='spa'||s.part===1||!active())return;
 const part=s.part;
 for(let i=0;i<2;i++){
  const a=world.ankle(i,0),b=world.ankle(i,1);
  const margin=Math.max(30,Math.abs(a.x-innerWidth*.5)*.76);
  const length=prev?Math.hypot(prev.x-x,prev.y-y):0;
  for(let j=0,steps=Math.min(70,Math.ceil(length/9));j<=steps;j++){
   const u=j/(steps||1),px=x+u*((prev?.x??x)-x),py=y+u*((prev?.y??y)-y);
   const v=(py-a.y)/(b.y-a.y);
   if(Math.abs(px-(a.x+v*(b.x-a.x)))>margin||v<-.19||v>1.18)continue;
   const k=clamp(Math.floor(v*16),0,15);
   for(let k2=Math.max(0,k-2);k2<=Math.min(15,k+2);k2++){
    paint(i,k2);if(!active()||part!==s.part)return
   }
  }
 }
}
function pressureRelease(src){
 if(!active()||s.phase!=='spa'||s.part!==1||src!==s.pressing)return;
 const good=s.pressure>=.44&&s.pressure<=.78;
 s.pressing=null;s.pressure=0;meter(0);
 if(!good&&s.tries++<2){flash('Try the green zone');chime('bump');return}
 s.tries=0;if(good)s.good++;
 const p=world.ankle(s.side,.82);spray(p.x,p.y,'#8dffde');
 tip(good?125:50);flash(good?'Just right! +J$125':'A little softer · +J$50');chime('star');
 if(++s.side===2)spaStep(2)
}
function spa(dt){
 if(s.part===1){
  if(s.pressing!=null){s.pressure=clamp(s.pressure+dt*.74);meter(s.pressure);
   if(s.pressure>=.44&&s.pressure<=.78)write('hint','Release now!');
   else if(s.pressure>.78)write('hint','Too firm! Lift and try again.')
  }else write('hint','Hold the circle. Release in green.')
 }else{
  for(let i=0;i<2;i++){
   if(!held('rub'+i))continue;
   s.scrub[i]+=dt*13;
   if(s.scrub[i]>=1){s.scrub[i]--;const k=s.paste[i].findIndex(x=>x===(s.part===0?0:1));if(k>=0)paint(i,k)}
  }
 }
}
function nextOrder(){
 const prior=s.order?.at(-1);s.order=[];
 for(let j=0;j<=turns;j++){
  let k=Math.floor(Math.random()*3);if((s.order.at(-1)??prior)===k)k=(k+1)%3;
  s.order.push(k)
 }
 order=0;s.start=s.clock;
 updateOrder()
}
function updateOrder(){
 locationTag('Order '+(turns+1)+' / 3');
 write('title',s.order.slice(order).map(i=>treats[i]).join(' · '));
 write('hint',turns?'Serve the order from left to right.':'Tap the snack your guest wants.');
 meter((turns*(turns+1)/2+order)/6)
}
function snack(i){
 if(s.lock>0)return;
 if(i!==s.order[order]){flash('Check the order');chime('bump');s.wrongs++;s.lock=.32;return}
 s.picked=i;s.pop=1;s.lock=.145;
 const p=world.plate(i);spray(p.x,p.y);chime('star');tip(50);
 order++;if(order===s.order.length){
  const fast=s.clock-s.start<(turns+1)*2.5;
  if(fast)tip(25);
  if(++turns===3){meter(1);finish(Math.max(1,5-s.wrongs),s.wrongs?'“We got there in the end!”':'“Good food. Every order right.”')}
  else{flash(fast?'Quick service! +J$25':'Order up!');nextOrder()}
 }else updateOrder()
}
function snap(){
 world.render(s);s.pic=postcard(world.snapshot(el('viewfinder').offsetWidth));
 const rank=Math.max(1,5-Math.floor(Math.abs(s.sway)/.046));
 tip(rank*60);chime('snap');finish(rank,rank===5?'“That’s going straight on the fridge!”':'“A little more to the centre next time.”')
}
function refresh(){
 if(s.phase==='spa'){
  for(const [j,node] of [...guide.children].entries()){
   const press=s.part===1;
   const k=press?0:s.paste[j].findIndex(x=>x===(s.part===0?0:1));
   node.hidden=k<0||(press&&s.pressing!=null);
   const pt=world.ankle(press?s.side:j,press?.802:Math.max(k/16,.045));
   node.style.left=pt.x+'px';node.style.top=pt.y+'px';
   if(press)node.style.background=s.pressure>=.44&&s.pressure<=.78?'#34ef98ab':'#ffffff49'
  }
 }
 if(s.phase==='photo'){
  const focused=Math.abs(s.sway)<.046;
  guide.firstChild.classList.toggle('ready',focused);guide.querySelector('b').style.left=50+s.sway*250+'%';
  meter(1-Math.abs(s.sway)*5);
  write('title',focused?'Hold it! Snap now':'Line up the photo')
 }
}
const held=id=>[...controls.values()].includes(id);
const axis=()=>Number(held('right'))-Number(held('left'));
function down(src,id){
 if(!active()||controls.has(src))return;
 controls.set(src,id);
 if(id==='press'&&s.pressing==null){s.pressing=src;s.pressure=0;chime('wash')}
 pad.querySelector('[data-act="'+id+'"]')?.classList.add('held')
}
function release(src,cancel=false){
 const id=controls.get(src);controls.delete(src);finger.delete(src);
 if(!finger.size)hide('brush');
 if(id&&!held(id))pad.querySelector('[data-act="'+id+'"]')?.classList.remove('held');
 if(cancel&&src===s.pressing){s.pressing=null;s.pressure=0;meter(0)}
 else if(!cancel)pressureRelease(src)
}
function button(text,id,hold=false,cls=''){
 const b=document.createElement('button');b.textContent=text;b.dataset.act=id;b.className=cls;
 if(hold){
  b.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();b.setPointerCapture(e.pointerId);down(e.pointerId,id)};
  b.onpointerup=e=>release(e.pointerId);
  b.onpointercancel=b.onlostpointercapture=e=>release(e.pointerId,true);
  b.onpointermove=e=>{
   if(!controls.has(e.pointerId)||!['left','right'].includes(id))return;
   const target=document.elementFromPoint(e.clientX,e.clientY)?.dataset.act;
   if((target==='left'||target==='right')&&target!==controls.get(e.pointerId)){
    release(e.pointerId,true);down(e.pointerId,target)
   }
  };
  b.onclick=e=>{if(e.detail===0&&!e.pointerType&&active()){const src='key-'+id;down(src,id);setTimeout(()=>release(src),id==='press'?786:315)}}
 }else {
  const fire=()=>{if(active()){if(id==='snap')snap();else snack(Number(id.slice(-1)))}};
  // A fast tap after a swipe can arrive without the browser's synthetic click.
  let touch=null,lastTouch=-Infinity;
  b.onpointerdown=e=>{
   if(e.pointerType==='mouse'||e.button!==0)return;
   touch=e.pointerId;b.setPointerCapture(touch)
  };
  b.onpointercancel=b.onlostpointercapture=e=>{if(e.pointerId===touch)touch=null};
  b.onpointerup=e=>{
   if(touch!==e.pointerId)return;
   touch=null;lastTouch=performance.now();
   if(b.contains(document.elementFromPoint(e.clientX,e.clientY)))fire()
  };
  b.onclick=e=>{if(!e.detail||performance.now()-lastTouch>650)fire()}
 }
 pad.append(b)
}
function move(e,first=false){
 const src=e.pointerId,x=e.clientX,y=e.clientY,prev=finger.get(src);
 if(!active()||(!first&&!prev))return;
 finger.set(src,{x,y});
 if(s.phase==='river'){
  if(first)s.target=clamp((x/innerWidth-.5)*8.6,-3.65,3.65);
  else s.target=clamp(s.target+(x-prev.x)/Math.min(540,innerWidth)*9.9,-3.65,3.65)
 }else if(s.phase==='spa'){
  if(s.part===1){
   const c=world.ankle(s.side,.802);
   if(first&&Math.hypot(x-c.x,y-c.y)<Math.max(53,innerWidth*.09))down(src,'press')
  }else{
   hide('brush',s.part!==2);Object.assign(el('brush').style,{left:x+'px',top:y+'px'});
   stroke(x,y,prev)
  }
 }else if(s.phase==='shop'&&first){
  const width=world.plate(1).x-world.plate(0).x;
  for(let i=0;i<3;i++){const c=world.plate(i);if(Math.abs(c.x-x)<width*.49&&y>c.y-width*.96&&y<c.y+width*.36){snack(i);break}}
 }else if(s.phase==='photo'&&prev){s.sway=clamp(s.sway+(x-prev.x)/innerWidth,-.198,.198);s.settle=1.5}
}
model.onpointerdown=e=>{if(active()&&e.button===0){e.preventDefault();model.setPointerCapture(e.pointerId);move(e,true)}};
model.onpointermove=e=>move(e);
model.onpointerup=e=>release(e.pointerId);
model.onlostpointercapture=model.onpointercancel=e=>release(e.pointerId,true);
model.oncontextmenu=e=>e.preventDefault();
const directions={ArrowLeft:'left',ArrowRight:'right',KeyA:'left',KeyD:'right'};
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||panel.open||s.result)return;
 if(e.code==='Escape'){e.preventDefault();panelOpen();return}
 if(!active())return;
 if(e.code==='Space'&&['audio','pause'].includes(e.target.id))return;
 if(directions[e.code]&&['river','photo'].includes(s.phase)){
  e.preventDefault();down(e.code,directions[e.code]);return
 }
 if(e.code==='Space'){
  e.preventDefault();if(e.repeat)return;
  if(s.phase==='spa'){
   const i=s.paste[0].every(x=>x===(s.part===0?1:0))?1:0;
   if(s.part===1)down(e.code,'press');else down(e.code,'rub'+i)
  }else if(s.phase==='photo')snap();
  else e.target.closest('#pad button')?.click()
 }
 if(!e.repeat&&s.phase==='shop'&&/^Digit[123]$/.test(e.code))snack(+e.code.slice(-1)-1)
});
window.addEventListener('keyup',e=>release(e.code));
function draw(now){
 requestAnimationFrame(draw);
 const diff=now-last,menu=s.phase==='menu';
 if(!dirty&&(panel.open||s.result||document.hidden||menu&&!motion||diff<(menu?32:15)))return;
 const dt=dirty?0:clamp(diff/1000,0,.11);
 last=now;dirty=false;
 if(!panel.open&&!s.result){
  if(motion)s.t+=dt;
  if(toastLeft>0&&(toastLeft-=dt)<=0)write('toast','');
  if(s.pending){
   s.pending.time-=dt;
   if(s.pending.time<=0){results();return}
  }else if(!menu){
   s.clock+=dt;
   if(s.phase==='river'){
    const n=Math.max(1,Math.ceil(dt*72));
    for(let i=0;i<n&&!s.pending;i++)river(dt/n)
   }
   if(s.phase==='spa')spa(dt);
   if(s.phase==='shop'){s.lock=Math.max(0,(s.lock||0)-dt);s.pop=Math.max(0,s.pop-dt*4)}
   if(s.phase==='photo'){
    s.settle=Math.max(0,(s.settle||0)-dt);
    if(axis()){s.sway+=axis()*dt*.29;s.settle=1.25}
    else if(!s.settle&&motion)s.sway+=dt*s.direction*.147;
    if(Math.abs(s.sway)>.198){s.direction=-Math.sign(s.sway);s.sway=clamp(s.sway,-.198,.198)}
   }
  }
 }
 world.render(s);refresh()
}
try{
 await Promise.all([document.fonts.load('900 25px ANHead'),document.fonts.load('800 16px ANInk')]);
 world=makeWorld(model);world.render(s);
 el('play').disabled=false;write('play','Start the tour');
 el('play').onclick=()=>start(true,'river');
 for(const b of document.querySelectorAll('[data-start]'))b.onclick=()=>start(false,b.dataset.start);
 requestAnimationFrame(draw)
}catch(err){
 hide('error',false);write('error','The river needs WebGL 2. Open this page in a browser with graphics acceleration enabled.');console.error(err)
}
