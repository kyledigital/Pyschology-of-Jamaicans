(()=>{
 'use strict';
 const levels=[
  {place:'Devon House',time:'7:10 AM · Morning',corner:'Hope Rd & Waterloo Rd',driver:'Mr Brown',quote:'“Yes, give it a shine!”',target:80,tip:100,seconds:20},
  {place:'Dunrobin',time:'12:20 PM · Midday',corner:'Dunrobin Ave & Dukharan Ave',driver:'Miss Bev',quote:'“Please get those corners.”',target:85,tip:150,seconds:17},
  {place:'Half-Way Tree',time:'5:55 PM · Rush hour',corner:'Hope Rd & Constant Spring Rd',driver:'Uncle D',quote:'“One last wash, please!”',target:90,tip:200,seconds:14}
 ];
 const game={name:'Red Light Shine',running:()=>phase==='wash',focus:()=>primary.focus(),tick,reset};
 const {$,tone,sheet,paused}=window.playDay(game);
 const glass=$('glass'), ctx=glass.getContext('2d'),pane=new Path2D(shineArt.pane);
 const tool=$('tool'),meter=$('meter'),stage=$('stage'),primary=$('primary'),secondary=$('secondary');
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const keys=new Set();
 const W=920,H=428;
 const zones=[];
 // Score by how much actual glass the broad rubber blade has covered.
 for(let y=4;y<H;y+=8)for(let x=4;x<W;x+=8)if(ctx.isPointInPath(pane,x,y))zones.push([x,y]);
 const guide=[96,217,338,459,580,701,822].flatMap((x,i)=>i%2?[[x,320],[x,38]]:[[x,38],[x,320]]);
 let stageIndex=0,phase,practice=false,pointer=null,total,level,seconds,prevPercent,soap,soapCount,progress,earnings;
 let x=140,y=240,follow=0,lastSweep=0,spotCount=0;
 let marked=new Uint8Array(zones.length);
 const mobile=matchMedia('(max-width:640px) and (orientation:portrait)');
 mobile.addEventListener('change',()=>{$('sky').innerHTML=shineArt.scenery(stageIndex)});
 function dirt(){
  ctx.clearRect(0,0,W,H);
  ctx.save();ctx.clip(pane);
  ctx.fillStyle='rgba(217,185,121,.37)';ctx.fillRect(0,0,W,H);
  const splash=(px,py,r,c)=>{
   ctx.fillStyle=c;ctx.beginPath();
   ctx.ellipse(px,py,r,r*.85,0,0,2*Math.PI);ctx.fill();
  };
  // Leave the eyes readable when the driver pulls up.
  for(let i=0;i<240;i++){
    const a=Math.random()*W,b=Math.random()*H;
   if(Math.hypot(a-273,b-168)<90)continue;
    const r=2+Math.random()*17;
    splash(a,b,r,'rgba(125,73,38,.37)');splash(a,b-3,r*.86,'rgba(255,217,117,.52)');
    if(i%4===0){
     splash(a+1.2*r,b+r,2+r*.25,'#a4633a');
     splash(a+1.4*r,b-.8*r,2+r*.11,'#efc573');
    }
  }
  for(let i=0;i<20;i++){
   const a=Math.random()*W,b=Math.random()*H;
   ctx.beginPath();ctx.lineWidth=Math.random()*9+1;ctx.strokeStyle='rgba(255,233,179,.37)';ctx.moveTo(a,b);
   ctx.quadraticCurveTo(a+75,b-28,a+108,b-21);ctx.stroke();
  }
  for(let i=0;i<2700;i++){
   ctx.fillStyle=i%2===0?'#ffe4a5aa':'#63392280';
   ctx.fillRect(Math.random()*W,Math.random()*H,Math.random()*4+1,Math.random()*3+1);
  }
  ctx.restore();
 }
 function plot(ax,ay,bx,by){
  const r=soap>0?53:31,scale=soap>0?2.35:2.85;
  ctx.save();
  ctx.globalCompositeOperation='destination-out';
  ctx.scale(scale,1);ctx.beginPath();ctx.lineCap='round';
  ctx.moveTo(ax/scale,ay);ctx.lineTo(bx/scale,by+.001);ctx.lineWidth=r*2;ctx.stroke();ctx.restore();
  const dx=(bx-ax)/scale,dy=by-ay;
  const d2=dx*dx+dy*dy;
  let gained=0;
  for(let k=0;k<zones.length;k++){
   if(marked[k])continue;
   const [zx,zy]=zones[k],qx=(zx-ax)/scale,qy=zy-ay;
   const t=d2?clamp((qx*dx+qy*dy)/d2,0,1):0;
   if((qx-t*dx)**2+(qy-t*dy)**2<=r*r){marked[k]=1;gained++}
  }
  spotCount+=gained;
  const move=Math.hypot(bx-ax,by-ay);
  if(gained>0){
   if(performance.now()-lastSweep>120){
    tone(210+Math.min(180,gained*2),.09);lastSweep=performance.now();
   }
   if(!document.documentElement.classList.contains('quiet')){
    const cx=bx/W*100,cy=by/H*100;
    for(let i=0;i<(soap>0?3:1);i++){
     const bubble=document.createElement('i');bubble.className='drop';
     bubble.style.left=(cx+(Math.random()-.5)*24)+'%';
     bubble.style.top=cy+'%';bubble.style.width=(.5+Math.random()*2.2)+'%';
     $('car').append(bubble);setTimeout(()=>bubble.remove(),570);
    }
   }
  }
  if(soap>0 && (soap=Math.max(0,soap-move-3))===0)soapDisplay();
  const pct=Math.floor(100*spotCount/zones.length);
  if(pct!==progress){
   progress=pct;
   updateMeter();
   if(prevPercent<level.target&&progress>=level.target){
    $('driver').textContent='Ready to cash out!';
    $('tip').textContent='Finish now or clean the rest for more.';
    primary.disabled=false;tone(815,.25);
   }
   prevPercent=progress;
   if(progress>=99){progress=100;updateMeter();finish('full')}
  }
 }
 function pay(){return level.tip+Math.max(0,progress-level.target)*2+(progress===100?20:0)}
 function updateMeter(){
  $('clean').textContent=progress+'%';
  $('fill').style.width=progress+'%';
  $('goal').textContent=progress>=level.target?'J$'+pay():level.target+'% goal';
  $('mark').style.left=level.target+'%';
 }
 function position(nx,ny,angle){
  tool.style.left=(nx/W*100)+'%';tool.style.top=(ny/H*100)+'%';
  tool.style.transform='translate(-50%,-10%) rotate('+angle+'deg)';
 }
 function wipe(nx,ny,first=false){
  if(phase!=='wash'||paused())return;
  nx=clamp(nx,29,891);ny=clamp(ny,32,329);
  const angle=first?-4:clamp((nx-x)*.21,-8,8);
  position(nx,ny,angle);
  plot(first?nx:x,first?ny:y,nx,ny);
  x=nx;y=ny;
 }
 function pointerMove(e,first=false){
  const r=glass.getBoundingClientRect();
  wipe((e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height,first);
 }
 glass.onpointerdown=e=>{
  if(phase!=='wash'||paused()||pointer!==null||e.button!==0)return;
  keys.clear();if(e.pointerType==='mouse')e.preventDefault();glass.focus({preventScroll:true});
  pointer=e.pointerId;glass.setPointerCapture(pointer);pointerMove(e,true)
 };
 glass.onpointermove=e=>{if(e.pointerId===pointer)pointerMove(e)};
 // Keep a quick final swipe from turning into a page fling and consuming
 // the next tap on the results ticket on touchscreens.
 glass.addEventListener('touchstart',e=>{if(phase==='wash'&&e.cancelable&&e.touches.length===1)e.preventDefault()},{passive:false});
 glass.onlostpointercapture=glass.onpointercancel=glass.onpointerup=e=>{if(pointer===e.pointerId)pointer=null};
 function release(){
  if(pointer!==null&&glass.hasPointerCapture(pointer))glass.releasePointerCapture(pointer);
  pointer=null;keys.clear();
 }
 document.addEventListener('visibilitychange',release);
 window.addEventListener('blur',release);
 new MutationObserver(()=>{if(paused())release()}).observe($('panel'),{attributes:true,attributeFilter:['open']});
 window.addEventListener('keydown',e=>{
  if(paused()||phase!=='wash'||e.altKey||e.metaKey||e.ctrlKey)return;
  const key=e.key.toLowerCase();
  if((key===' '&&e.target===glass)||['arrowleft','arrowright','arrowup','arrowdown'].includes(key)){
    e.preventDefault();keys.add(key);glass.focus({preventScroll:true});
  }
  if(key==='s'&&!e.repeat)applySoap();
  if(key==='f'&&!e.repeat&&progress>=level.target)finish('done');
 });
 window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
 function sweep(dt){
  if(keys.has(' ')){
   const [nx,ny]=guide[follow],span=Math.hypot(nx-x,ny-y);
   const t=Math.min(1,dt*410/Math.max(.01,span));
   wipe(x+(nx-x)*t,y+(ny-y)*t);
   if(t>=1)follow=(follow+1)%guide.length;
  }else if(keys.size){
   const vx=Number(keys.has('arrowright'))-Number(keys.has('arrowleft')),vy=Number(keys.has('arrowdown'))-Number(keys.has('arrowup'));
   if(vx||vy)wipe(x+vx*dt*550,y+vy*dt*355);
  }
 }
 function soapDisplay(){
  secondary.setAttribute('aria-pressed',String(soap>0));
  secondary.disabled=soap>0||soapCount===0;
  secondary.textContent=soap>0?'Soapy!':'Soap ×'+soapCount;
  tool.classList.toggle('soap',soap>0)
 }
 function applySoap(){
  if(phase!=='wash'||soap>0||!soapCount||paused())return;
  soapCount--;soap=1550;soapDisplay();tone(580);
  glass.focus({preventScroll:true});
 }
 function tick(dt){
  if(phase!=='wash')return;
  if(!practice){
   const from=Math.ceil(seconds);seconds=Math.max(0,seconds-dt);
   if(seconds<=0){finish('green');return}
   if(from!==Math.ceil(seconds)&&seconds<=4)tone(420+.1*seconds,.12);
   timeDisplay();
  }
  if(pointer===null)sweep(dt)
 }
 function timeDisplay(){
  const display=practice?'Free':Math.ceil(seconds)+'s';
  if($('clock').textContent!==display)$('clock').textContent=display;
  $('clock').classList.toggle('hot',!practice&&seconds<=4);
  $('timer').style.transform='scaleX('+(practice?1:seconds/level.seconds)+')';
 }
 function words(name,title,tip){
  $('name').textContent=name;$('driver').textContent=title;$('tip').textContent=tip;
 }
 function setButtons(one,two){
  primary.disabled=false;secondary.disabled=false;
  primary.textContent=one;secondary.textContent=two||'';secondary.hidden=!two;secondary.removeAttribute('aria-pressed');
 }
 function offer(declines){
  release();level=levels[stageIndex];
  phase=declines?'decline':'offer';stage.className='stage';
  $('stop').textContent=(stageIndex+1)+' / 3';$('tips').textContent='J$'+total;
  $('time').textContent=level.time;$('corner').textContent=level.corner;$('junction').textContent=level.place;
  $('sky').innerHTML=shineArt.scenery(stageIndex);$('frame').innerHTML=shineArt.car(stageIndex,declines);
  seconds=level.seconds;timeDisplay();$('timer-label').textContent='Red light';
  $('practice').disabled=stageIndex!==0;$('pause').disabled=true;
  marked.fill(0);spotCount=progress=prevPercent=follow=0;soapCount=2;soap=0;
  glass.tabIndex=-1;glass.setAttribute('aria-disabled','true');tool.hidden=declines;meter.hidden=declines;tool.classList.remove('soap');
  position(694,219,-24);updateMeter();
  if(declines){
   ctx.clearRect(0,0,W,H);
   words('Driver declined','“No thanks, I’m good.”','Leave this one. Another driver is waiting.');
   setButtons('Let pass');
  }else{
   dirt();
   words(level.driver+' · J$'+level.tip+' + bonus',level.quote,'Drag to clean '+level.target+'%'+(practice?' at your own pace.':' before green.')+' Tap Finish to collect.');
   setButtons('Wash now','Skip');
  }
 }
 function start(){window.LearnAnalytics?.start(practice?'practice':'solo');
  phase='wash';stage.className='stage busy';$('pause').disabled=false;
  $('practice').disabled=true;glass.tabIndex=0;glass.removeAttribute('aria-disabled');
  x=96;y=38;position(x,y,0);
  setButtons('Finish','Soap');primary.disabled=true;soapDisplay();
  words(level.driver+' · J$'+level.tip+' + bonus','Wipe the windscreen','Swipe the dust. Use soap for a wider pass.');
  glass.focus({preventScroll:true});tone(610);
 }
 function finish(reason){
  if(!['wash','offer'].includes(phase))return;
  release();phase='result';stage.className='stage green';
  $('pause').disabled=true;$('practice').disabled=true;
  glass.tabIndex=-1;glass.setAttribute('aria-disabled','true');
  tool.hidden=true;$('timer-label').textContent='Light';$('clock').textContent='Go';$('clock').classList.remove('hot');
  $('timer').style.transform='scaleX(1)';
  const done=reason==='full'||reason==='done';
  const cash=done?pay():0;
  if(!done)$('goal').textContent=level.target+'% goal';
  earnings.push({place:level.place,cash,pct:progress});
  total+=cash;$('tips').textContent='J$'+total;
  if(reason==='full'){ctx.clearRect(0,0,W,H);$('glints').setAttribute('visibility','visible')}
  if(done){
   words(level.driver+' · '+progress+'% clean',reason==='full'?'“Respect! Spotless!”':'“Give thanks!”','J$'+level.tip+' tip + J$'+(cash-level.tip)+' bonus.');tone(850,.3);
  }else{
   words(level.driver+' · J$0',reason==='green'?'Green! Step back.':'Job skipped.',reason==='green'?'Tap Finish before green to bank your tip.':'No pressure. The light has changed.');tone(190,.22);
  }
  setButtons(stageIndex===2?'See tips':'Next stop');
  primary.focus({preventScroll:true});
 }
 function advance(){
  if(stageIndex<2){stageIndex++;offer(stageIndex===1);return}

  window.LearnAnalytics?.finish();if(!practice)window.YardLegends?.finish('',total,earnings.map(v=>v.cash?v.pct:0),'copy');
  if(!practice)window.YardFinale?.("shine",total===600?2:total?1:0);sheet(practice?'Practice · Three stops':'Three stops · Shift complete','J$'+total+' in tips',earnings.map(r=>'<div class="row"><b>'+r.place+'</b><span>'+r.pct+'%</span><span>J$'+r.cash+'</span></div>').join('')+'<p>'+(total===600?'Three spotless windscreens!':total?'Aim for three spotless windscreens for J$600.':'Try Practice to clean with no clock.')+'</p>',true);
 }
 function reset(){window.YardLegends?.begin();stageIndex=0;total=0;earnings=[];offer(false)}
 $('practice').onclick=()=>{
  practice=!practice;$('practice').setAttribute('aria-pressed',String(practice));
  $('practice').textContent=practice?'Practice on':'Practice';reset();
 };
 primary.onclick=()=>{
  if(phase==='offer')start();
  else if(phase==='decline')offer(false);
  else if(phase==='result')advance();
  else if(phase==='wash'&&progress>=level.target)finish('done');
 };
 secondary.onclick=()=>{if(phase==='wash')applySoap();else if(phase==='offer')finish('skip')};
 reset();
})();
