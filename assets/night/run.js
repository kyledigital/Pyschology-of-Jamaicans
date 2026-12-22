import{T,group,box,ell,plane,torus,glow,soft,cyl,rod,batch,sin,PI}from'../probox3d/kit.js';
import{$,scene,camera,torch,block,asphalt,motion,save}from'./calf-world.js';
import{runner,beast}from'./actors.js';
import {detail,district,hazards} from './lanes.js';
import {shoot} from './speed.js';
import {chaseSound,growl,live,tone} from './fear.js';
const tar=asphalt(),street=Array.from({length:12},(_,i)=>{let g=group(scene),town=block(i),bare=block(i,true);g.add(town,bare);plane(g,0,.004*(i%2),0,7.02,10.76,tar,0,-PI/2);return g});
const girl=runner(scene),bull=beast(scene),ember=new T.PointLight(0xff3713,10,5);scene.add(ember);
function prop(k){
 let g=group(),m=group(g);
 if(k===0){
 for(let j=0;j<4;j++)box(m,0,.12+j*.17,0,1.56,.134,.84,j%2?'#b85419':'#f2a643');
 for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)ell(m,i*.28,.7,j*.26,.15,.17,.14,j?'#96ac20':'#ff6824');
 }else if(k===1){
 for(let s of [-1,1])cyl(m,.88*s,1,0,.059,.077,2,'#de9134');
 for(let j=0;j<3;j++)rod(m,[-.94,1.19+j*.22,0],[.94,1.19+j*.22,0],.108,j===1?'#233220':'!#fcbc3b')
 }else if(k===2){
 for(let s of [-1,1]){cyl(m,.385*s,.73,0,.393,.39,1.46,'#d73910',20);for(let y of [.33,.96,1.31])cyl(m,.385*s,y,0,.4,.4,.1,'!#ffe3ad',20)}
 }else if(k!==3)detail(m,k);else{torus(m,0,1,0,.292,.04,'!#ffa41e');for(let i=0;i<2;i++)ell(m,0,1,0,.044,.23,.05,'!#ffffc3').rotation.z=i*PI/2;glow(g,0,1,0,1.4,'#ff9f00',.72)}
 batch(m);soft(g,0,.04,0,2,1.6);return g
}
box(scene,0,-2,0,160,1,180,'#0c192b');
const props=hazards.map((_,i)=>prop(i)),rows=group(scene);
const templates=[1,2,3,4].map(id=>[0,1,2].map(i=>district(id,i)));
const areas=['Mango Walk','Market Lane','Bamboo Bend','Fisherman’s Bay','Cane Road'];
const mixes=[[0,1,2,8,6,4,5],[7,0,4,6,0,5,7],[1,8,5,1,2,1,5],[9,7,8,9,4,5,2],[5,6,2,8,7,1,6]];
const goal=600;
let state='ready',d=0,x=0,lane=0,hp=3,loot=0,jump=0,slide=0,hit=0,last=0,t=0,trail=0,final=0,gap=10,tail=0,speed=0;
const area=m=>m>=400?final:m>=200?trail:0;
function curve(m){
 // Ease into each fork so a choice never shifts the ground under the player.
 let u=Math.max(0,m-190),v=Math.max(0,m-390);
 return 2.68*sin(m*.047)+1.29*sin(m*.079)+(trail===2?1:-1)*3*(1-Math.cos(u*.047))+(final===4?1:-1)*2*(1-Math.cos(v*.058))
}
function place(l,k,m){
 const o=props[k].clone();o.userData={l,k,m};rows.add(o);o.position.set(curve(m)+l*2.06,0,d-m);o.visible=false
}
function build(id,start,count){
 let lastLane=-1;
 for(let i=0;i<count;i++){
  let m=start+i*(id===0?19:20);
  const k=mixes[id][i%7],lane=id===0&&i<3?0:Math.floor(Math.random()*3)-1;
  place(lane,k,m);
  if(m>100){
   // Never require a two-lane switch between successive rows.
   const safe=[-1,0,1].filter(j=>j!==lane&&Math.abs(j-lastLane)<=1);
   const open=safe[Math.floor(Math.random()*safe.length)];lastLane=open;
   place(-lane-open,mixes[id][(i+2)%7],m);
  }
  place(i%3-1,3,m+9);
 }
}
let lunge=0,glance=0,cooldown=0;
function look(yes){
 glance=yes?1.12:0;
 $('glass').setAttribute('aria-pressed',String(yes));
 $('glass').querySelector('b').textContent=yes?'THE ROLLING CALF':'LOOK BACK'
}
$('glass').onclick=()=>{
 if(state!=='play'||cooldown>0&&!glance)return;
 look(!glance);cooldown=2.7
};
function panel(mode){
 look(false);cooldown=0;
 state=mode;const play=mode==='play';
 for(const id of ['hud','pause','pad','glass'])$(id).hidden=!play;
 $('panel').hidden=play;$('toast').textContent='';$('finish-note').replaceChildren();
 live(play||mode==='end');
 if(play)return;
 const pause=mode==='pause',win=d>=goal;
 $('title').textContent=pause?'Paused':win?'Daybreak!':'Caught!';
 $('intro').textContent=(pause?'The chain can wait. ':Math.floor(d)+' m · '+loot+' sparks · Best '+save('lj-run',Math.floor(d))+' m. ')+[0,trail,final].filter((id,i)=>!i||id).map(i=>areas[i]).join(' → ');
 $('start').textContent=pause?'Resume':'Run again';$('panel').scrollTop=0;$('start').focus();
 if(!pause){
  lunge=win?0:1;
  if(win)[392,494,587,784].forEach((f,i)=>tone(f,.45,.14,f,'sine',.125*i));else growl();
  window.YardLegends?.finish('',Math.floor(d)*1000+loot,[Math.floor(d),loot],'finish-note');
  window.YardFinale?.('rolling-calf',win?2:d>240?1:0)
 }
}
$('start').onclick=()=>{
 if(state!=='pause'){
  window.YardLegends?.begin();window.LearnAnalytics?.start();d=x=loot=lane=jump=slide=hit=trail=final=tail=0;gap=10;hp=3;
  lunge=0;rows.clear();build(0,25,7);place(0,3,10)
 }
 last=performance.now();panel('play');tone(150,.43,.09,43)
};
$('pause').onclick=()=>panel('pause');
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(state==='play')panel('pause');else live(false)}});
function act(k){
 if(state!=='play')return;
 if(k==='left'||k==='right')lane=Math.min(1,Math.max(-1,lane+(k==='left'?-1:1)));
 if(k==='up'&&!jump){slide=0;jump=.88;tone(230,.12,.035,410)}
 if(k==='down'){jump=0;slide=.82}
}
onkeydown=e=>{
 if(e.repeat)return;if(e.code==='KeyB')$('glass').click();
 if(e.key==='Escape'&&state==='play')panel('pause');
 if(state==='play'&&(e.key.startsWith('Arrow')||e.code==='Space'&&e.target===document.body)){
  e.preventDefault();act(e.code==='Space'?'up':e.key.slice(5).toLowerCase())
 }
};
for(const b of document.querySelectorAll('#pad button')){
 b.onpointerdown=e=>{e.preventDefault();act(b.dataset.key)};
 b.onclick=e=>{if(!e.detail)act(b.dataset.key)}
}
let start;
$('game').onpointerdown=e=>{start=e;$('game').setPointerCapture(e.pointerId)};
$('game').onpointermove=e=>{
 if(!start||start.pointerId!==e.pointerId)return;
 let a=e.clientX-start.clientX,b=e.clientY-start.clientY;
 if(Math.max(Math.abs(a),Math.abs(b))>21){act(Math.abs(a)>Math.abs(b)?a>0?'right':'left':b>0?'down':'up');start=null}
};
$('game').onpointerup=$('game').onpointercancel=()=>start=null;
const height=()=>1.54*sin(jump/.88*PI);
function step(dt){
 speed=11+d*.012-hit*2;d=Math.min(goal,d+dt*speed);
 x+=(lane*2.06-x)*(1-Math.exp(-dt*17));tail+=(x-tail)*(1-Math.exp(-dt*3.2));
 jump=Math.max(0,jump-dt);slide=Math.max(0,slide-dt);hit=Math.max(0,hit-dt);
 if(d>=182&&!trail){trail=lane>0?2:1;build(trail,218,7)}
 if(d>=382&&!final){final=lane>0?4:3;build(final,418,9)}
 // Raw gap drives both perspective and audio. Each hit closes the distance.
 const surge=3.88*Math.max(0,sin((d-45)*.049))**4;
 const target=Math.max(4.52,5.44+(hp-1)*2.39-surge-.0023*d+.74*sin(d*.062)-hit*1.71);
 gap+=(target-gap)*dt*3.6;
 for(let o of rows.children){
  const {l,k,m}=o.userData,z=d-m;o.position.z=z;o.visible=z<1.15&&z>-53&&!o.userData.taken;
  if(!o.visible)continue;
  if(k===3)o.rotation.y=motion?t*3:0;
  if(z<-.38||z>.41||Math.abs(x-l*2.06)>.93)continue;
  const type=hazards[k][0];
  if(k===3){o.visible=false;o.userData.taken=true;loot++;if(loot%3===0)hp=Math.min(3,hp+1);tone(690,.22,.07,1240)}
  else if(!hit&&!(type==='jump'&&height()>.49||type==='slide'&&slide)){
   hp--;hit=.97;tone(108,.54,.21,32,'triangle');tone(980,.28,.17,225,'noise')
  }
 }
 if(!hp||d>=goal)panel('end')
}
function hud(){
 const fork=d>152&&!trail||d>348&&!final;
 let msg='';
 if(fork){
   const names=trail?['Coast','Cane']:['Market','Bamboo'];
   msg=lane>0?'← '+names[0]+'   ·   '+names[1]+' ✓':'✓ '+names[0]+'   ·   '+names[1]+' →'
 }
 else if(hit>.58)msg='He’s closer!';
 else{
  const o=rows.children.find(({userData:q})=>q.k!==3&&q.l===lane&&q.m>d&&q.m-d<speed*(hazards[q.k][0]==='dodge'?1.04:.77));
  if(o){
   let [kind,name]=hazards[o.userData.k];
   msg=({jump:'↑ Jump',slide:'↓ Slide',dodge:'↔ Dodge'})[kind]+' · '+name
  }
 }
 function set(id,v){if($(id).textContent!==v)$(id).textContent=v}
 set('location',areas[final||trail]);set('meters',Math.floor(d)+' m');set('loot','✦ '+loot);set('toast',msg);
 set('distance',gap.toFixed(1)+' m');set('gap',gap<6?'On your heels':gap<8?'Closing in':'Clear');
 $('glass').classList.toggle('hot',gap<6.6);
 [...$('health').children].forEach((el,i)=>el.classList.toggle('lost',i>=hp))
}
const sunrise=new T.Color(0xffbd81);
let idleAt=-1000;
function frame(now){
 if(state!=='play'&&!lunge&&now>0){
  const wait=state==='ready'&&motion?40:240;
  if(now-idleAt<wait){requestAnimationFrame(frame);return}
  idleAt=now
 }
 let dt=Math.max(0,Math.min(.13,(now-last)/1000));last=now;
 if(state==='play'||motion&&(state==='ready'||lunge>0))t+=dt;
 if(state==='end')lunge=motion?Math.max(0,lunge-dt*1.1):0;
 if(state==='play'){
  cooldown=Math.max(0,cooldown-dt);
  if(glance>0){glance-=dt;if(glance<=0)look(false);else dt*=.25}
 }
 while(state==='play'&&dt>0){step(Math.min(.02,dt));dt-=.02}
 const base=curve(d),intro=state==='ready'||state==='end'&&!hp,wide=camera.aspect>1,play=state==='play'||state==='pause';
 const danger=Math.min(1,Math.max(0,(10-gap)/5.5)),dawn=Math.max(0,(d-522)/78);
 for(let i=0;i<12;i++){
  let j=Math.floor(d/10)-3+i,u=j*10,g=street[(j+12)%12],id=area(u);
  g.position.set(curve(u),0,d-u);g.rotation.y=-Math.atan((curve(u+5)-curve(u-5))*.1);
  if(g.userData.area!==id){
   g.userData.area=id;
   if(g.children[3])g.remove(g.children[3]);
   g.children[0].visible=id<=1;g.children[1].visible=id>1;
   if(id)g.add(templates[id-1][j%3].clone())
  }
 }
 torch.position.set(base-1.35,3.65,intro?-1:.82);
 girl.g.visible=rows.visible=!intro;girl.g.position.set(base+x,0,0);girl.g.rotation.z=(x-lane*2.06)*.095;
 girl.pose(d*.92,height(),slide);
 bull.g.visible=intro||play;bull.g.rotation.y=intro?-.09:PI+(tail-x)*.091;
 bull.g.position.set(intro?base+(wide?1.25:0):curve(d-gap)+tail,0,intro?-2.68-4*lunge*lunge:gap);
 bull.pose(intro?t*(lunge>0?12:2.6):d*.72,!intro||lunge>.15);
 ember.position.copy(bull.g.position);ember.position.y=1.88;ember.position.z+=intro?2.64:-2.8;
 ember.intensity=intro?7:10+danger*12;
 if(intro){camera.position.set(base,1.08,wide?2.94:3.15);camera.lookAt(base,wide?1.25:.05,-2.5)}
 else{
  camera.position.set(curve(d-4)+x*.49,3.05+(motion?.03*sin(d*1.84):0),4.23);
  camera.lookAt(curve(d+6)+x*.32,1.09,-6);
  if(motion&&play)camera.rotateZ((x-lane*2.06)*.024+hit*.018*sin(t*41))
 }
 scene.fog.color.set(0x122439).lerp(sunrise,dawn);torch.intensity=32+105*dawn;
 if(state==='play'){hud();chaseSound(danger,speed,(tail-x)*.21)}
 shoot(base,girl.g,bull.g,play&&!glance?Math.min(1,speed*.048):lunge,intro?lunge:danger,dawn,play);
 requestAnimationFrame(frame)
}
$('start').textContent='Run for home';$('start').disabled=false;requestAnimationFrame(frame)
