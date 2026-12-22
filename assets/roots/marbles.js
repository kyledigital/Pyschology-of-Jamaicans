window.schoolMarbles=({$,scene,control,say,head,hud,proof,canvas,quiet,stamp})=>{
 const [board,ctx]=canvas('A chalk ring on red earth. Aim with the sliders, or drag the white marble back and release.');
 head('Schoolyard · House rules','Play <em>marbles</em>','Knock the colours out of the ring. Drag the white marble back and let go, or set aim and power below.');
 proof(['marble','ring'],'Marbles feature in Jamaican memories of break time. This circle and scoring are our own variation. You get five flicks, one point per colour sent outside. The shooter always comes back. In pairs, alternate with a friend on the same screen, five flicks each. A cleared ring refills.','roots.html#voices','Ask about old-time games');
 control.innerHTML=`<div class="duo"><button id="solo" aria-pressed="true">Solo</button><button id="duet" aria-pressed="false">Two players</button></div><div><label for="aim">Aim <output id="degrees"></output></label><input type="range" id="aim" min="-43" max="43" value="0"></div><div><label for="power">Power <output id="strength"></output></label><input type="range" min="20" max="100" value="85" id="power"></div><div class="duo"><button id="reset">New round</button><button class="solid" id="shoot">Flick</button></div>`;
 const colors=['#f64222','#029679','#ffbd1f','#3079ea','#972255','#27b3bc','#e75322'];
 let flicks=[],balls,points,turn,players=1,active=false,finished=false,frame=0,pointer=null,shotPts=0;
 const M=Math,sun=M.PI*2,center=186,radius=158;
 const aim=$('aim'),power=$('power'),shoot=$('shoot');
 const circle=(c,x,y,r,f)=>{c.beginPath();c.arc(x,y,r,0,sun);c.fillStyle=f;c.fill()};
 const tile=document.createElement('canvas');tile.width=1200;tile.height=960;
 const soil=tile.getContext('2d');soil.scale(2,2);
 const glass=window.makeGlass(ctx,soil,paint);
 const cue=()=>({x:300,y:401,vx:0,vy:0,r:20,a:.35,color:'#fffce6',cue:true});
 function rack(){
  return [cue(),...colors.map((color,i)=>({color,x:i?300+M.sin(i*sun/6)*68:300,y:i?center+M.cos(i*sun/6)*68:center,a:i*2,r:17,vx:0,vy:0}))];
 }
 const angle=()=>+aim.value*M.PI/180;
 function paint(){
  ctx.drawImage(tile,0,0,600,480);
  if(!active&&!finished){
   const a=angle(),s=M.sin(a),c=M.cos(a);
   const x=300-s*power.value*.59,y=401+c*power.value*.59;
   if(pointer!==null){ctx.strokeStyle='#fff0ad';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(300,401);ctx.stroke();circle(ctx,x,y,9,'#f8bf3c')}
   for(let t=32;t<105+power.value*1.8;t+=13){
    const cx=300+s*t,cy=401-c*t;
    if(balls.some(b=>!b.cue&&M.hypot(b.x-cx,b.y-cy)<b.r+18))break;
    circle(ctx,cx,cy,3.8,'#221f1c');circle(ctx,cx,cy,2.6,'#fff9c6')
   }
   ctx.beginPath();ctx.arc(300,401,31,0,sun);ctx.strokeStyle='#ffefc7';ctx.lineWidth=2;ctx.stroke();
  }
  balls.forEach(glass.shadow);balls.forEach(glass.ball);
  if(finished){
   ctx.fillStyle='#1c221eec';ctx.fillRect(45,144,510,124);ctx.textAlign='center';ctx.fillStyle='#ffce59';ctx.font='900 50px "Barlow Condensed",sans-serif';ctx.fillText(players===1?points[0]+' OUT OF THE RING':points[0]===points[1]?'A TIE!':'PLAYER '+(points[0]>points[1]?1:2)+' WINS',300,201);
   ctx.fillStyle='white';ctx.font='600 22px "DM Sans",sans-serif';ctx.fillText(players===1?'Five flicks · Play again?':'P1  '+points[0]+'     /     P2  '+points[1],300,239)
  }
 }
 const sync=()=>{
  const n=+aim.value;$('degrees').textContent=n===0?'Straight':M.abs(n)+'° '+(n<0?'left':'right');$('strength').textContent=power.value+'%';
  hud(finished?'Round over':(players===2?'P'+(turn%2+1)+' · ':'')+'Flick '+(M.floor(turn/players)+1)+' / 5',players===1?points[0]+' out':'P1 '+points[0]+' · P2 '+points[1]);paint()
 };
 function clean(p){
  cancelAnimationFrame(frame);window.YardLegends?.begin();flicks=[];players=p;pointer=null;pulled=false;turn=0;points=[0,0];balls=rack();active=finished=false;
  shoot.disabled=aim.disabled=power.disabled=false;
  $('solo').setAttribute('aria-pressed',p===1);$('duet').setAttribute('aria-pressed',p===2);shoot.textContent='Flick';power.value=85;aim.value=0;
  say(p===1?'Five flicks. One point per marble.':'Pass the phone after each flick. Five turns each.');sync()
 }
 function physics(dt){
  for(let b of balls){
   const v=M.hypot(b.vx,b.vy);if(!v)continue;
   const k=M.max(0,1-480*dt/v);b.vx*=k;b.vy*=k;
   b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=v*dt/37
  }
  for(let i=0;i<balls.length;i++)for(let j=i+1;j<balls.length;j++){
   const a=balls[i],b=balls[j],dx=b.x-a.x,dy=b.y-a.y,d=M.hypot(dx,dy)||.001;
   if(d>=a.r+b.r)continue;
   const nx=dx/d,ny=dy/d,overlap=(a.r+b.r-d)/2;
   a.x-=nx*overlap;a.y-=ny*overlap;b.x+=nx*overlap;b.y+=ny*overlap;
   const along=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;
   if(along<=0)continue;
   const impulse=along*1.89/(1/a.r**2+1/b.r**2);
   a.vx-=nx*impulse/a.r**2;a.vy-=ny*impulse/a.r**2;b.vx+=nx*impulse/b.r**2;b.vy+=ny*impulse/b.r**2;
  }
  balls=balls.filter(b=>{
   if(b.cue)return true;
   if(M.hypot(b.x-300,b.y-center)<=radius+b.r)return true;
   points[turn%players]++;shotPts++;return false
  })
 }
 function settle(){
  flicks.push(shotPts);turn++;active=false;finished=turn>=players*5;
  aim.disabled=power.disabled=finished;
  shoot.disabled=false;shoot.textContent=finished?'Play again':'Flick';
  balls[0]=cue();
  if(balls.length===1&&!finished)balls=rack();
  const feedback=shotPts?'Knocked out '+shotPts+'! ':'No score. ';
  say(feedback+(finished?(players===1?'Round complete. '+points[0]+' points.':points[0]===points[1]?'Tie game!':'Player '+(points[0]>points[1]?1:2)+' wins!'):players>1?'Player '+(turn%2+1)+' takes the next flick.':shotPts?'Try another angle.':'Line up the dotted path.'));
  if(finished)stamp();
  if(finished&&players===1)window.YardLegends?.finish('',points[0],flicks,'prompt');
  if(finished)window.LearnAnalytics?.finish();if(finished)window.YardFinale?.("marbles",players===2?1:points[0]?2:0);sync()
 }
 function fire(){
  if(active)return;if(finished){clean(players);return}
  window.LearnAnalytics?.start(players===2?'local':'solo');shotPts=0;active=true;aim.disabled=power.disabled=true;
  const v=power.value*9.8;balls[0].vx=v*M.sin(angle());balls[0].vy=-v*M.cos(angle());shoot.textContent='Rolling…';say('');
  let last=performance.now(),acc=0,steps=0;
  const tick=now=>{
   acc+=quiet()?4:M.min(.05,(now-last)/1000);last=now;
   while(acc>=1/180){physics(1/180);acc-=1/180;
    if(++steps>580||!balls.some(b=>M.abs(b.vx)+M.abs(b.vy)>1))return settle()
   }
   paint();frame=requestAnimationFrame(tick)
  };frame=requestAnimationFrame(tick)
 }
 const coord=e=>{const r=board.getBoundingClientRect();return [(e.clientX-r.left)*600/r.width,(e.clientY-r.top)*480/r.height]};
 let drag=false;
 board.onpointerdown=e=>{
  if(active||finished||pointer!==null)return;
  pointer=e.pointerId;board.setPointerCapture(pointer);
  const [x,y]=coord(e);drag=M.hypot(x-300,y-401)<67;
  if(!drag)aim.value=M.atan2(x-300,401-y)*180/M.PI;
  sync()
 };
 let pulled=false;
 board.onpointermove=e=>{
  if(pointer!==e.pointerId||active||finished)return;
  const [x,y]=coord(e);
  if(drag){
   const len=M.hypot(x-300,y-401);pulled=len>19;
   if(pulled){aim.value=M.atan2(300-x,y-401)*180/M.PI;power.value=M.min(100,len*1.63)}
  }else aim.value=M.atan2(x-300,401-y)*180/M.PI;
  sync()
 };
 const release=e=>{if(pointer!==e.pointerId)return;pointer=null;const go=drag&&pulled&&e.type==='pointerup';pulled=false;paint();if(go)fire()};
 board.onpointerup=board.onpointercancel=board.onlostpointercapture=release;
 board.onkeydown=e=>{if(!active&&['ArrowLeft','ArrowRight',' ','Enter'].includes(e.key)){e.preventDefault();if(e.key.startsWith('Arrow')){aim.value=+aim.value+(e.key==='ArrowLeft'?-2:2);sync()}else fire()}};
 $('reset').onclick=()=>clean(players);$('solo').onclick=()=>clean(1);$('duet').onclick=()=>clean(2);
 aim.oninput=power.oninput=sync;shoot.onclick=fire;clean(1);
 return ()=>cancelAnimationFrame(frame)
};
