(()=>{
'use strict';
const $=id=>document.getElementById(id),game=$('game'),quiet=()=>document.documentElement.classList.contains('quiet');
const TAU=2*Math.PI,{sin,cos,min,max,round}=Math,I='#28163d',cream='#fff2b3',W=480,H=550,Y=464;
let c=game.getContext('2d');c.scale(2,2);
function path(col,edge,points,size=3){
 c.beginPath();c.moveTo(...points[0]);for(const p of points.slice(1))p.length===2?c.lineTo(...p):c.bezierCurveTo(...p);
 if(col){c.closePath();c.fillStyle=col;c.fill()}
 if(edge){c.strokeStyle=edge;c.lineWidth=size;c.stroke()}
}
function circle(col,x,y,rx,ry=rx,outline='',line=3){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=col;c.fill();if(outline){c.strokeStyle=outline;c.lineWidth=line;c.stroke()}
}
function rect(col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
function label(t,x,y,color,size=19){c.fillStyle=color;c.font='900 '+size+'px Body,sans-serif';c.textAlign='center';c.fillText(t,x,y)}
function icon(kind,x,y,scale=1,angle=0){
 c.save();c.translate(x,y);c.scale(scale,scale);c.rotate(angle);c.lineJoin=c.lineCap='round';
 if(kind==='patty'||kind==='gold'){
  const gold=kind==='gold';
  if(gold){
   let p=[];for(let k=0;k<24;k++){let a=k*TAU/24,r=k%2?25:36;p.push([cos(a)*r,sin(a)*r])}path('#fffada','#ffac23',p,2)
  }
  c.rotate(-.2);
  path(gold?'#fff277':'#ee8520',I,[[-28,-9],[-27,-15,-20,-14,-12,-14],[24,-14],[33,-13,27,13,11,18],[-7,25,-25,16,-28,-9]]);
  path(gold?'#fff899':'#ffbe28',null,[[-24,-9],[22,-10],[17,15,-12,21,-24,-9]]);
  for(let i=0;i<14;i++){const a=.15+i*.213;path(null,'#ba5b1c',[[cos(a)*25,sin(a)*28-10],[cos(a)*22,sin(a)*25-10]],1.6)}
  path(null,cream,[[-17,-7],[-9,-10,4,-11,11,-8]],2.3);
  for(let j=-1;j<2;j++)path(null,'#cb6128',[[j*6-2,-2],[j*6+1,1]],1.7);
  if(gold){c.translate(9,2);c.rotate(.15);path('#fff',I,[[0,-13],[4,-4],[13,0],[4,4],[0,13],[-4,4],[-13,0],[-4,-4]],1.4)}
 }else if(kind==='juice'){
  path(null,I,[[4,-19],[4,-30],[15,-34]],6);path(null,cream,[[4,-19],[4,-30],[15,-34]],2);
  path('#fff2b5',I,[[-17,-18],[8,-18],[16,-23],[-9,-23]]);
  path('#be314e',I,[[8,-18],[16,-23],[16,18],[8,23]]);
  path('#ff6351',I,[[-17,-18],[8,-18],[8,23],[-17,23]]);
  rect('#fff2b5',-15,-15,21,10);label('JUICE',-4,-7,I,7.5);
  circle('#ffcb2d',-4,10,8,7,I,1.8);path('#259e5d',I,[[-3,4],[-2,-3,4,-4,6,-3],[4,2,-1,5,-3,4]],1.4);
 }else{
  path('#f5412c',I,[[0,-14],[-12,-23,-25,-11,-19,-2],[-26,6,-13,19,-6,15],[-1,27,14,21,13,12],[25,14,23,1,18,-3],[21,-13,9,-19,0,-14]]);
  path('#38934a',I,[[0,-16],[-2,-27,5,-29,9,-28],[6,-25,4,-19,5,-15],[12,-16,14,-13,16,-11],[6,-12],[3,-6],[-3,-12],[-12,-10],[-8,-16]],2);
  path(null,'#ffac63',[[-15,-9],[-19,-3,-11,9,-10,9]],3);path(null,'#9c1835',[[8,-6],[6,4,14,7,11,13]],2.5);
 }
 c.restore()
}
const screen=c;
document.querySelectorAll('[data-art]').forEach(el=>{c=el.getContext('2d');icon(el.dataset.art,55,53,1.45,.13)});c=screen;
const backdrop=document.createElement('canvas');backdrop.width=960;backdrop.height=1100;
function scene(){
 c=backdrop.getContext('2d');c.scale(2,2);c.lineJoin=c.lineCap='round';
 const g=c.createLinearGradient(0,0,0,410);g.addColorStop(0,'#31c6dc');g.addColorStop(.69,'#ffe295');g.addColorStop(1,'#f68f63');rect(g,0,0,W,H);
 circle('#fff3b0',354,235,65);circle('#ffda50',354,235,58);
 for(let i=0;i<2;i++){
  let a=[[-5,410]];for(let j=-5;j<=490;j+=10)a.push([j,302+36*i+24*sin(j*.019+i)+12*sin(j*.057+i*3)+4*sin(j*.174)]);
  path(i?'#3c8d77':'#6e9c9e',null,[...a,[490,410]]);
 }
 rect('#2cabc4',0,365,W,116);
 for(let i=0;i<130;i++)rect(i%3?'#b3ede1':'#ffe08b',i*71%480,366+i*17%74,4+i%22,1.6);
 for(let k=0;k<12;k++){
  let x=k*49-26,y=379+sin(k*61)*24;
  if(k===6||k===7)continue;
  rect('#583d63',x,y,52,120);rect(['#f68d50','#f4cf6c','#5ac0ac','#f5a095'][k%4],x+2,y+2,47,100);
  path('#e6593c','#593b54',[[x-5,y+2],[x+7,y-14],[x+43,y-14],[x+56,y+2]],2);
  for(let n=0;n<2;n++){rect('#fff1c0',x+7+n*20,y+9,14,24);rect('#336576',x+9+n*20,y+11,10,20)}
 }
 function palm(x,y,r){
  c.save();c.translate(x,y);c.scale(r,r);
  path('#9d5c44',I,[[0,0],[-4,-78,20,-128,30,-156],[40,-156],[20,-117,9,-55,16,0]]);
  c.translate(35,-153);
  for(let j=0;j<9;j++){c.rotate(.69);path(j%2?'#40975c':'#187866',I,[[0,0],[36,-17,71,-19,95,27],[69,8],[67,14],[51,4],[48,12],[33,5],[30,11]],2)}
  for(let j=0;j<3;j++)circle('#b86c26',j*8-7,j%2*6+5,6,6,I,1.6);c.restore()
 }
 palm(10,470,.95);c.save();c.translate(480,0);c.scale(-1,1);palm(12,461,.83);c.restore();
 for(let j=0;j<23;j++){circle('#185858',j*23,450,26,16+9*sin(j));circle('#45a862',j*23-2,444,17,10)}
 rect('#f4af65',0,455,W,47);rect('#a5474d',0,484,W,8);rect('#504460',0,492,W,58);
 for(let j=0;j<12;j++){rect(j%2?'#fff4c6':'#393455',j*40,483,40,9);rect('#f4c967',j*57,532,35,4)}
 path(null,'#4c2b4e',[[-5,1],[155,61,314,4,490,18]],2);
 for(let i=0;i<15;i++){
  let x=i*34,y=4+sin(i*.22)*16+x*.026;path(['#fdcc40','#ee593e','#218955'][i%3],I,[[x-12,y],[x+11,y+1],[x+2,y+25]],1.6)
 }
 c=screen
}
scene();
let x=240,v=0,target=null,score=0,best=0,lives=3,streak=0,roundNo=1,juice=0,shield=false,gold=0,phase='ready',elapsed=0,last=0,next=.4,serial=0,fall=[],sparks=[],bonus='',seed=1;
let pressed=new Set(),downId=null;
const pad=n=>String(n).padStart(4,'0');
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
try{best=Number(localStorage.getItem('patty-dash-best'))||0}catch{}
function hud(){
 $('score').textContent=pad(score);$('best').textContent=pad(max(best,score));$('level').textContent=String(roundNo).padStart(2,'0');$('hearts').textContent='♥'.repeat(lives)+'♡'.repeat(3-lives);$('hearts').setAttribute('aria-label',lives+' lives')
}
function cart(){
 c.save();c.translate(x,Y);circle('#37203772',0,49,61,9);
 for(let j of [-34,34]){
  circle(I,j,41,12);circle('#fff2b5',j,41,7);circle('#645181',j,41,4)
 }
 if(shield){circle('#8efbff38',0,12,68,51,'#a3fffc',4)}
 path('#fa6840',I,[[-54,1],[54,1],[44,36],[-44,36]],4);rect('#ffcd4e',-44,8,88,20);label('PATTY  CO.',0,24,I,15);
 for(let i=-1;i<=1;i++)icon('patty',i*27,-1,.62,.15*i);
 path('#fff2ac',I,[[-58,-2],[58,-2],[55,6],[-55,6]],3);
 c.restore()
}
function pop(t,col){
 $('say').textContent=t;
 sparks.push({t,x,y:Y-40,age:0,col});
}
function drop(){
 serial++;
 const kind=serial%13===0?'gold':serial%7===4?'juice':serial>4&&serial%5===0?'pepper':'patty';
 const lastX=fall.at(-1)?.x??x;
 let px=serial===1?W/2:42+rand()*(W-84);
 const spread=240-8*min(8,roundNo);
 px=max(39,min(441,max(lastX-spread,min(lastX+spread,px))));
 const speed=118+min(roundNo,9)*21;
 fall.push({x:px,y:-36,speed,kind,tilt:rand()*TAU});
 next=max(.63,1.19-.075*roundNo)
}
let catches=[];
function caught(k,yes){
 if(!yes&&k!=='patty')return;
 if(!yes||k==='pepper'){
  if(yes&&shield){shield=false;pop('Cool save!',cream);return}
  lives--;streak=0;pop(yes?'Too hot!':'Dropped one!',cream);hud();
  if(lives===0)finish();return
 }
 let pts=0,msg='';
 if(k==='juice'){shield=true;juice=5;pts=15;msg='Juice shield'}
 else if(k==='gold'){gold=6;pts=25;msg='Double points'}
 else{
  streak++;pts=10*min(4,1+Math.floor(streak/4));
  if(juice>0){juice=0;pts+=35;msg='Lunch combo'}
  }
 if(gold>0&&k!=='gold')pts*=2;
 catches.push(pts);score+=pts;pop((msg?msg+'  ':'')+'+'+pts,k==='gold'?'#fff466':cream);
 hud()
}
function status(){
 let b=[shield?'Shield':'',juice>0?'Combo '+Math.ceil(juice)+'s':'',gold>0?'2× '+Math.ceil(gold)+'s':'',streak>=4?'Streak ×'+min(4,1+Math.floor(streak/4)):''].filter(Boolean).join(' · ');
 if(b!==bonus){$('bonuses').hidden=!b;$('bonuses').textContent=b;bonus=b}
}
function step(dt){
 elapsed+=dt;next-=dt;juice=max(0,juice-dt);gold=max(0,gold-dt);
 if(roundNo<9&&elapsed>=roundNo*18){roundNo++;pop('Round '+roundNo,cream);hud()}
 if(next<=0)drop();
 const d=Number(pressed.has('right'))-Number(pressed.has('left'));
 if(target!==null){
  v=0;x+=max(-dt*730,min(dt*730,target-x));
  if(downId===null&&absDiff(x,target)<.1)target=null
 }
 else {v+=(d*465-v)*min(1,dt*18);x+=v*dt}
 x=max(53,min(W-53,x));
 for(const f of [...fall]){
  f.y+=dt*f.speed;
  if(f.y>=Y-16){
   const yes=absDiff(f.x,x)<61;
   if(yes||f.y>Y+19){fall.splice(fall.indexOf(f),1);caught(f.kind,yes);if(phase!=='playing')break}
  }
 }
 for(const p of sparks)p.age+=dt;
 sparks=sparks.filter(p=>p.age<.92);status()
}
function absDiff(a,b){return Math.abs(a-b)}
const shortField=matchMedia('(orientation:landscape) and (max-height:360px)');
function draw(t){
 c.drawImage(backdrop,0,0,W,H);
 for(let i=0;i<4;i++){
  let cx=((t*10+i*210)%720)-125,cy=80+(i%3)*42;
  circle('#fff9df',cx,cy,40,8);circle('#fff9df',cx-2,cy-6,18,16);circle('#fff9df',cx+16,cy-3,12,11)
 }
 if(phase==='ready'){
  for(const [k,a,b] of [['patty',83,110],['juice',190,91],['gold',318,105],['pepper',413,87]])icon(k,a,b*(shortField.matches?.76:1)+sin(t*1.7+a)*7,shortField.matches?.93:1.2,sin(t+a)*.24)
 }
 for(const f of fall)icon(f.kind,f.x,f.y,1,quiet()?0:sin(f.tilt+t*3)*.34);
 cart();
 for(const s of sparks){
  const a=max(101,min(379,s.x)),b=s.y-(quiet()?5:s.age*88);
  c.globalAlpha=min(1,(.92-s.age)*5);c.font='900 19px Body,sans-serif';c.textAlign='center';c.lineWidth=6;c.strokeStyle=I;c.strokeText(s.t,a,b);label(s.t,a,b,s.col);c.globalAlpha=1
 }
}
function release(){pressed.clear();v=0;target=null;downId=null;for(const k of ['left','right'])$(k).classList.remove('down')}
function panel(title,small,btn,tip){
 $('call').textContent=title;$('state').textContent=small;$('start').textContent=btn;$('tip').textContent=tip;$('banner').hidden=false;$('pause').disabled=true;release();$('start').focus({preventScroll:true})
}
function finish(){
 phase='over';gold=juice=streak=0;shield=false;const fresh=score>best;
  window.YardLegends?.finish('',score,catches,'tip');
  window.YardFinale?.("patty",fresh?2:score?1:0);best=max(best,score);
 try{localStorage.setItem('patty-dash-best',String(best))}catch{}
 panel(fresh?'New best!':'Lunch break!',score+' points · Round '+roundNo,'Play again','You scored '+score+'. '+(fresh?'That’s your best run yet.':'Your best on this device is '+best+'.'))
}
function pause(){
 if(phase==='playing'){phase='paused';panel('Time out',score+' points · '+lives+' lives','Resume','Your cart is right where you left it.')}
}
function play(){
 if(phase==='playing')return;
 if(phase!=='paused'){
  catches=[];window.YardLegends?.begin();window.LearnAnalytics?.start();x=W/2;streak=gold=juice=score=elapsed=serial=0;next=.24;roundNo=1;lives=3;shield=false;fall=[];sparks=[];seed=Date.now()|0;
 }
 release();phase='playing';hud();status();$('banner').hidden=true;$('pause').disabled=false;last=performance.now();game.focus({preventScroll:true});run()
}
function move(k,on){
 if(on){if(phase==='ready')play();if(phase!=='playing')return;target=null;pressed.add(k)}else pressed.delete(k);
 $(k).classList.toggle('down',on);
}
if(matchMedia('(pointer:coarse)').matches)$('tip').textContent='Tap or drag to steer.';
$('start').onclick=play;$('pause').onclick=pause;
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest('#arcade-nav'))return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key.slice(5).toLowerCase(),true)}
 if(e.repeat)return;
 if(e.key.toLowerCase()==='p'||e.key==='Escape'){e.preventDefault();phase==='paused'?play():pause()}
 if((e.code==='Space'||e.key==='Enter')&&!e.target.closest('a,button')&&phase!=='playing'){e.preventDefault();play()}
});
document.addEventListener('keyup',e=>{if(['ArrowRight','ArrowLeft'].includes(e.key))move(e.key.slice(5).toLowerCase(),false)});
for(const k of ['left','right']){
 let anchor;
 $(k).onpointerdown=e=>{
  e.preventDefault();$(k).setPointerCapture(e.pointerId);move(k,true);anchor=x
 };
 $(k).onpointerup=e=>{
  // A tap can start and end between two frames. Give it a short nudge.
  if(e.pointerType!=='mouse'&&pressed.has(k)&&absDiff(anchor,x)<38){
   target=max(53,min(W-53,anchor+(k==='left'?-38:38)))
  }
  move(k,false)
 };
 $(k).onlostpointercapture=$(k).onpointercancel=()=>move(k,false);
 $(k).onclick=e=>{if(!e.detail&&phase==='playing')x=max(53,min(W-53,x+(k==='left'?-55:55)))}
}
function steer(e){const r=game.getBoundingClientRect();target=max(53,min(W-53,(e.clientX-r.left)*W/r.width))}
game.onpointerdown=e=>{if(phase==='playing'&&downId==null&&e.button===0){downId=e.pointerId;game.setPointerCapture(e.pointerId);steer(e)}};
game.onpointermove=e=>{if(downId===e.pointerId)steer(e)};
game.onpointerup=e=>{
 if(e.pointerId!==downId)return;
 downId=null;
 if(e.pointerType==='mouse')target=null
};
game.onlostpointercapture=game.onpointercancel=e=>{if(downId===e.pointerId){downId=null;target=null}};
window.addEventListener('resize',()=>{downId=null;target=null;move('left',false);move('right',false)});
window.addEventListener('arcadepause',pause);
window.addEventListener('blur',pause);
let raf=0;
function run(){
 if(raf||document.hidden)return;
 raf=requestAnimationFrame(t=>{
  raf=0;const dt=min(.05,max(0,(t-last)/1000));last=t;
  if(phase==='playing')step(dt);
  draw(quiet()?0:t/1000);
  if(phase==='playing'||(phase!=='paused'&&!quiet()))run()
 })
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else run()});
window.addEventListener('arcademotion',run);hud();run()
})();
