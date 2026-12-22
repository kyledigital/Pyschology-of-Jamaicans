import {T,V,PI,TAU,clamp,cos,sin,min,max,abs,materials,load,group,pot,ell} from './grove.js';
import {walker,actorData} from './walker.js';
import {hamlet,river,beds,jar,bank,stove,rest,boat} from './hamlet.js';

export async function begin(ui,aborted){
 const {scene,$,proof,stamp,quiet}=ui;
 const canvas=document.createElement('canvas');
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:true});
 if(!gl)return;
 const names='bark timber gravel leaves iris skin1 brow fabric1'.split(' ');
 const [data,...maps]=await Promise.all([actorData(),...names.map(load)]);
 if(aborted()){maps.forEach(m=>m.dispose());gl.getExtension('WEBGL_lose_context')?.loseContext();return}
 const tex=Object.fromEntries(names.map((k,i)=>[k,maps[i]]));
 const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true});
 const stage=new T.Scene(),camera=new T.PerspectiveCamera(58,1,.045,142);
 stage.fog=new T.FogExp2(0xfce9c6,.019);stage.background=new T.Color(0x91cce4);stage.add(camera);
 const sun=new T.DirectionalLight(0xffe0af,2.42);sun.position.set(-14,18,8);sun.castShadow=true;stage.add(sun);
 const dome=new T.HemisphereLight(0xfffaff,0xffdbaf,1.53);stage.add(dome);
 const rim=new T.DirectionalLight(0xffead5,1.03);rim.position.set(7,6,-9);stage.add(rim);
 const glow=new T.PointLight(0xff802b,3,4);glow.position.set(2.75,.47,-3.5);stage.add(glow);
 const small=matchMedia('(pointer:coarse),(max-width:820px)').matches;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 const lightSize=small?1024:2048;sun.shadow.mapSize.set(lightSize,lightSize);
 Object.assign(sun.shadow.camera,{left:-19,right:19,top:19,bottom:-19,near:.05,far:54});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00024;sun.shadow.normalBias=.015;
 const kit=materials(tex),land=hamlet(stage,kit,tex),player=walker(stage,kit,tex,data);
 const item=group(camera),fp=pot(item,kit,0,0,0),liquid=ell(item,0,.279,0,.081,.009,.081,0x6c9daa);
 const loaf=ell(item,0,.14,0,.193,.018,.19,0xe3b563,24);
 const dirtShade=new T.Mesh(new T.PlaneGeometry(.99,.7),new T.MeshBasicMaterial({map:kit.smoke,color:0x251306,transparent:true,opacity:.73,depthWrite:false}));
 dirtShade.rotation.x=-PI/2;stage.add(dirtShade);
 const start=V(0,0,9.85),pos=start.clone(),target=new T.Vector3();
 const clampAngle=a=>Math.atan2(sin(a),cos(a));
 const dist=([x,z])=>Math.hypot(pos.x-x,pos.z-z);
 const route=[
  [beds[0],'Plant the first mound','Plant',.7],
  [beds[1],'Plant the middle mound','Plant',.7],
  [beds[2],'Plant the last mound','Plant',.7],
  [jar,'Pick up the clay pot','Pick up',.92],
  [bank,'Fill the pot at the river','Fill pot',.6],
  [stove,'Carry the water to the hearth','Set down',1.04],
  [stove,'Put prepared cassava on the griddle','Bake',1.04],
  [stove,'Lift when the bead reaches gold','Lift bread',1.04],
  [rest,'Carry the bread to the hammock','Rest',1.3]
 ];
 scene.classList.add('v-live');$('playfield').classList.add('walking');
 scene.innerHTML=`<div id="v-top"><div class="v-mission" role="status"><small id="period"></small><b id="task"></b><div id="steps"></div></div>
 <div class="v-tools"><button id="view" title="Switch perspective (C)" aria-label="Switch to first person"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 7H7L9 4H15L17 7H21V20H3Z"/><circle cx="12" cy="13" r="4"/></svg><span>1st</span></button>
 <button id="v-pause" aria-label="Pause and options" title="Pause (Esc)"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg></button></div></div>
 <div id="poi" aria-hidden="true"><i></i><span></span></div>
 <div id="v-feedback" role="status"></div>
 <div id="v-bake" hidden><div><i></i></div></div>
 <div class="v-keys"><kbd>W A S D</kbd> Walk　<kbd>Drag</kbd> Look　<kbd>E</kbd> Act　<kbd>C</kbd> View</div>
 <div class="v-thumb" aria-hidden="true"><span></span><small>Walk</small></div>
 <button id="v-do"><span></span></button>
 <dialog id="v-menu"><div id="v-content"></div><div class="v-stack"><button id="resume">Resume</button><button id="fx">Sound off</button><button id="restart">Start again</button><a href="?game=village&amp;mode=cards">Picture game</a><a href="village-notes.html#objects">Museum</a><a href="alive/arcade.html">Arcade</a></div></dialog>`;
 canvas.tabIndex=0;canvas.setAttribute('aria-label','Taíno daily life. WASD or up and down to walk. Left and right turn. Drag to look. C switches view. E acts or turns toward the next task. Escape pauses.');
 scene.prepend(canvas);
 $('prompt').innerHTML='<span>Imagined village · Jamaica</span><h2>Taíno <em>daily life</em></h2><p>Walk to the gold marker. Drag to look around. Use the camera button to see through your character’s eyes.</p>';
 $('control').innerHTML='<button id="centre">Face goal</button><button id="expand">Bigger view</button><a href="?game=village&amp;mode=cards">Picture game</a>';
 proof(['village','cotton','food','fragment','identity'],'The garden mounds, pottery, cotton hammocks and griddle draw on historical records. The landscape, clothing, character and tasks are imagined. The griddle uses cassava prepared earlier. This short game compresses time. Taíno identity continues today.','village-notes.html#objects','See the objects');
 const task=$('task'),action=$('v-do'),dot=$('poi'),meter=dot.lastElementChild,menu=$('v-menu'),bake=$('v-bake'),pad=scene.querySelector('.v-thumb'),view=$('view');
 const ctrl=new AbortController(),on=(el,t,f)=>el.addEventListener(t,f,{signal:ctrl.signal});
 let actedAt=-999,yaw=0,tilt=.235,turn=PI,step=0,first=false,carry='',hold=0,baking=0,phase=0,near=false,sunlight=0,af=0,last=0,life=0,visible=true,paused=false,dead=false,feedbackUntil=0,sound=null,audio=false,dirty=true,wasQuiet=false;
 let padID,lookID,lx,ly,dx=0,dy=0,walked=0,foot=0;
 const keys=new Set(),amSun=new T.Color(0xffe0af),pmSun=new T.Color(0xff9957),amFog=new T.Color(0xffeac9),pmFog=new T.Color(0xe09c74);
 function ping(freq=324,d=.12,gain=.065,type='sine'){
  if(!sound||!audio)return;const o=sound.createOscillator(),g=sound.createGain(),now=sound.currentTime;
  o.type=type;o.frequency.setValueAtTime(freq,now);o.frequency.exponentialRampToValueAtTime(freq*.72,now+d);
  g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(gain,now+.012);g.gain.exponentialRampToValueAtTime(.0001,now+d);
  o.connect(g).connect(sound.destination);o.start();o.stop(now+d+.04)
 }
 function notice(msg,seconds=3.7){
  feedbackUntil=life+seconds;$('v-feedback').textContent=msg
 }
 const active=()=>step<route.length;
 const canAct=()=>active()&&dist(route[step][0])<=(step===4?2.05:2.15);
 function goal(){
  if(!active())return;
  const [x,z]=route[step][0];yaw=Math.atan2(x-pos.x,pos.z-z);
  tilt=first?(dist([x,z])<3?.56:.29):.34;dirty=true
 }
 function display(){
  $('period').textContent=(step<3?'Morning':step<5?'Midday':step<8?'Afternoon':'Evening')+'   /   '+min(step+1,9)+' of 9';
  task.textContent=active()?route[step][1]:'Day complete';
  $('steps').innerHTML=route.map((_,i)=>'<i class="'+(i<step?'past':i===step?'now':'')+'"></i>').join('');
  bake.hidden=step!==7||quiet();if(step===7&&quiet())task.textContent='Lift the finished cassava bread';
  action.hidden=!active();dot.hidden=!active();$('centre').disabled=!active();near=null;dirty=true;
  if(step===7)baking=0;
 }
 function interact(){
  if(paused||!active()||performance.now()-actedAt<215)return;
  if(!canAct()){goal();notice('Walk towards the gold marker.',1.55);return}
  if(step===7&&!quiet()&&(phase<.32||phase>.76)){
   notice('Watch the bead. Lift in the gold band.',1.8);ping(165);return
  }
  window.LearnAnalytics?.start();if(step<3)land.sprouts[step].scale.setScalar(quiet()?1:.31);
  const [x,z]=route[step][0];turn=Math.atan2(x-pos.x,z-pos.z);actedAt=performance.now();hold=.54;
  if(step<3){
   land.sprouts[step].visible=true;
   notice(['First cutting planted.','One more mound to go.','Raised mounds help rainwater drain away.'][step])
  }
  if(step===3){carry='empty';land.jug.visible=false;notice('You have the pot. Look for the riverbank.')}
  if(step===4){carry='full';notice('Pottery could store water and grain.')}
  if(step===5){carry='';land.endPot.visible=true;notice('There’s cassava ready for the griddle.')}
  if(step===6){land.bread.visible=true;notice('Prepared cassava is on the griddle.',1.8)}
  if(step===7){carry='bread';land.bread.visible=false;notice('Bread ready. Take it to the hammock.')}
  if(step===8){window.LearnAnalytics?.finish();carry='';stamp();notice('Day complete. You can keep exploring.')}
  ping(step===4?490:step===8?720:362,.21);step++;display();
  if(!active())pause(true);
 }
 function reset(){
  step=0;carry='';pos.copy(start);yaw=0;tilt=.235;turn=PI;hold=0;sunlight=0;
  land.sprouts.forEach(p=>p.visible=false);land.jug.visible=true;land.bread.visible=land.endPot.visible=false;
  notice('');display();resume()
 }
 function clear(){
  padID=lookID=null;dx=dy=0;keys.clear();pad.firstElementChild.style.transform=''
 }
 function pause(end=false){
  if(paused)return;
  if(end)window.YardFinale?.('taino',1);
  paused=true;clear();menu.classList.toggle('end',end);
  $('v-content').innerHTML=end?'<small>9 / 9 · Island Passport</small><h2>Evening in the village</h2><p>The day ends in a cotton hammock. You planted three mounds, carried water and baked cassava bread.</p><a href="village-notes.html#time-maima">What happened at Maima?</a>':'<small>Taíno daily life · 3D</small><h2>Paused</h2><p>Walk with the left stick or WASD. Drag to look, or turn with the arrow keys. Press E to act and C to switch camera. Tap Face goal if you lose your way.</p>';
  $('resume').textContent=end?'Keep exploring':'Resume';menu.showModal();$('resume').focus()
 }
 function resume(){menu.close();paused=false;last=performance.now();dirty=true;canvas.focus({preventScroll:true})}
 function swap(){
  first=!first;tilt=first?.28:.235;dirty=true;
  view.lastElementChild.textContent=first?'3rd':'1st';view.setAttribute('aria-label','Switch to '+(first?'third':'first')+' person');
  notice(first?'First person':'Third person · Drag to look around',1.55)
 }
 function expand(){
  const yes=scene.classList.toggle('v-large');document.body.classList.toggle('v-lock',yes);
  $('expand').textContent=yes?'Exit bigger view':'Bigger view';$('shrink').hidden=!yes;resize()
 }
 const shrink=document.createElement('button');shrink.id='shrink';shrink.textContent='Exit';shrink.hidden=true;scene.append(shrink);
 on(shrink,'click',expand);on($('expand'),'click',expand);on(view,'click',swap);on($('centre'),'click',()=>{goal();scene.scrollIntoView({block:'center',behavior:'instant'})});
 // A second thumb can act while the movement pointer is captured.
 let lastTap=-999;
 on(action,'pointerup',e=>{
  if(e.pointerType!=='touch')return;
  const b=action.getBoundingClientRect();
  if(e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom){lastTap=performance.now();interact()}
 });
 on(action,'click',e=>{if(!e.detail||performance.now()-lastTap>500)interact()});on($('v-pause'),'click',()=>pause());on($('resume'),'click',resume);
 on(menu,'cancel',e=>{e.preventDefault();resume()});on($('restart'),'click',reset);
 on($('fx'),'click',()=>{if(!sound)sound=new AudioContext();sound.resume();audio=!audio;$('fx').textContent=audio?'Sound on':'Sound off';ping()});
 on(window,'keydown',e=>{
  if(paused||!visible||e.altKey||e.metaKey||e.ctrlKey||e.target.closest('input,textarea,select,dialog')||document.querySelector('dialog[open]'))return;
  const k=e.key.toLowerCase();
  if(!['arrowup','arrowdown','arrowleft','arrowright','a','d','s','w','e','c','escape','q'].includes(k))return;
  e.preventDefault();if(e.repeat)return;
  if(k==='escape'){if(scene.classList.contains('v-large'))expand();else pause();return}
  if(k==='e')interact();if(k==='c')swap();if(k==='q')goal();keys.add(k);
 });
 on(window,'keyup',e=>keys.delete(e.key.toLowerCase()));
 on(window,'blur',clear);on(document,'visibilitychange',()=>{clear();dirty=true});
 on(canvas,'pointerdown',e=>{
  if(lookID!=null)return;lookID=e.pointerId;lx=e.clientX;ly=e.clientY;canvas.setPointerCapture(lookID);canvas.focus({preventScroll:true})
 });
 on(canvas,'pointermove',e=>{
  if(e.pointerId!==lookID)return;
  yaw+=(e.clientX-lx)*(e.pointerType==='touch'?.0075:.0052);tilt=clamp(tilt+(e.clientY-ly)*.004,-.43,1.02);lx=e.clientX;ly=e.clientY;dirty=true
 });
 on(canvas,'lostpointercapture',()=>lookID=null);
 function stick(e){
  if(e.pointerId!==padID)return;
  const b=pad.getBoundingClientRect(),size=b.width*.34,x=(e.clientX-b.left-b.width/2)/size,y=(e.clientY-b.top-b.height/2)/size,f=max(1,Math.hypot(x,y));
  dx=x/f;dy=-y/f;pad.firstElementChild.style.transform='translate('+size*dx+'px,'+-size*dy+'px)'
 }
 on(pad,'pointerdown',e=>{if(padID!=null)return;padID=e.pointerId;pad.setPointerCapture(padID);stick(e)});
 on(pad,'pointermove',stick);on(pad,'lostpointercapture',()=>{dx=dy=0;padID=null;pad.firstElementChild.style.transform=''});
 function move(mx,mz){
  pos.x+=mx;pos.z+=mz;
  for(let n=0;n<2;n++){
   for(const p of land.solid){
    if(p.h<.5)continue;
    const x=pos.x-p.x,z=pos.z-p.z,d=Math.hypot(x,z),r=p.r+.25;
    if(d<r&&d>0){pos.x+=x*(r-d)/d;pos.z+=z*(r-d)/d}
   }
   pos.z=clamp(pos.z,-13.28,12.84);pos.x=clamp(pos.x,-12.5,river(pos.z)-.72)
  }
 }
 let atRest=false,w,h;
 function resize(){
  w=scene.clientWidth;h=scene.clientHeight;if(!w||!h)return;
  const scale=min(devicePixelRatio,small?1.45:1.75,sqrtBudget(w,h));
  renderer.setSize(Math.round(w*scale),Math.round(h*scale),false);camera.aspect=w/h;camera.fov=w<h?71:57;camera.updateProjectionMatrix();dirty=true
 }
 function sqrtBudget(w,h){return Math.sqrt((small?720000:1900000)/(w*h))}
 const sizes=new ResizeObserver(resize);sizes.observe(scene);
 const visibleObserver=new IntersectionObserver(([e])=>{visible=e.isIntersecting;dirty=true;if(!visible)clear()});visibleObserver.observe(scene);
 function update(dt){
  const still=quiet(),prevX=pos.x,prevZ=pos.z;
  const rot=(+keys.has('arrowright')-keys.has('arrowleft'))*dt*2.32;yaw+=rot;
  const f=dy+Number(keys.has('w')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown')),r=dx+Number(keys.has('d'))-Number(keys.has('a'));
  const mag=Math.hypot(f,r),speed=dt*(carry?2.84:3.38)/max(1,mag);
  if(mag>.09){
   const vx=(f*sin(yaw)+r*cos(yaw))*speed,vz=(-f*cos(yaw)+r*sin(yaw))*speed;
   move(vx,vz);turn+=clampAngle(Math.atan2(vx,vz)-turn)*(still?1:min(1,dt*14))
  }
  const moved=Math.hypot(prevX-pos.x,prevZ-pos.z);walked+=moved;foot+=moved;
  if(foot>.78){foot=0;ping(105,.085,.021,'triangle')}
  if(hold>0)hold=max(0,hold-dt);
  if(life>feedbackUntil&&$('v-feedback').textContent)$('v-feedback').textContent='';
  const pending=step>=8?1:step>=5?.34:0;
  if(wasQuiet!==still){wasQuiet=still;display()}
  if(still&&!dirty&&!rot&&!moved&&!hold&&pending===sunlight&&atRest)return;
  atRest=!moved&&!hold;
  dirty=false;
  sunlight+=still?(pending-sunlight):(pending-sunlight)*min(dt*1.2,1);
  sun.color.lerpColors(amSun,pmSun,sunlight);sun.position.y=18-12*sunlight;dome.intensity=1.81-.72*sunlight;
  stage.fog.color.lerpColors(amFog,pmFog,sunlight);
  if(step===7){
   baking+=dt;phase=.5-.5*cos(baking*2.55);
   bake.firstElementChild.firstElementChild.style.left=(phase*100)+'%';
   land.bread.material.color.set(0xffebb9).lerp(new T.Color(0xc68232),still?.78:phase)
  }
  const t=still?0:life;
  land.update(t,sunlight);
  const act=still?0:sin(PI*hold/.54);
  for(let i=0;i<3;i++)if(land.sprouts[i].visible&&land.sprouts[i].scale.x<1)land.sprouts[i].scale.setScalar(still?1:min(1,land.sprouts[i].scale.x+dt*1.6));
  const stepHeight=land.solid.reduce((v,p)=>p.h<.5?max(v,.398*max(0,1-((pos.x-p.x)**2+(pos.z-p.z)**2)/.59)):v,0);
  player.base.position.copy(pos);player.base.position.y=stepHeight;player.base.rotation.y=turn;player.base.visible=!first;
  player.pose(still?.1:dt,moved,t,carry,act,still);
  dirtShade.position.set(pos.x,.013+stepHeight,pos.z);
  // Retract the orbit camera against walls and tree trunks.
  let back=(w<h?2.98:3.51)*cos(tilt);
  const bx=-sin(yaw),bz=cos(yaw);
  for(const p of land.solid){
   if(p.h<1.25)continue;
   const u=p.x-pos.x,v=p.z-pos.z,dot=u*bx+v*bz,perp=abs(u*bz-v*bx),R=p.r+.24;
   if(dot>0&&perp<R)back=min(back,max(.08,dot-Math.sqrt(R*R-perp*perp)-.09))
  }
  const side=min(1,back*.53)*(w<h?.637:1.04);
  const eyes=first||back<.83;player.base.visible=!eyes;
  const bob=still?0:.024*sin(walked*8)*min(1,mag);
  camera.rotation.order='YXZ';camera.rotation.set(-tilt,-yaw,0);
  if(eyes)camera.position.set(pos.x,1.61+bob+stepHeight,pos.z);
  else camera.position.set(pos.x+bx*back+side*bz,1.17+back*Math.tan(tilt)+bob+stepHeight*.5,pos.z+bz*back-side*bx);
  if(!eyes)camera.rotation.y+=Math.atan2(side,back+3.2);
  item.visible=eyes&&!!carry;item.position.set(w<h?.077:.228,(w<h?-.31:-.383)+bob*.38,-.63);item.scale.setScalar(w<h?.61:.82);
  fp.visible=carry==='full'||carry==='empty';liquid.visible=carry==='full';loaf.visible=carry==='bread';
  camera.updateMatrixWorld();
  if(active()){
   const [pt,,verb,y]=route[step],d=dist(pt),ok=canAct();
   if(near!==ok){
    near=ok;action.classList.toggle('ready',ok);action.firstElementChild.textContent=ok?verb:'Face goal';
   }
   const a=clampAngle(Math.atan2(pt[0]-pos.x,pos.z-pt[1])-yaw);
   target.set(pt[0],y,pt[1]).project(camera);
   const percent=abs(a)>PI*.5?(a<0?0:1):(target.x+1)/2;
   dot.style.left=clamp(percent*w,49,w-49)+'px';
   dot.style.top=clamp((1-target.y)*.5*h,122,h-132)+'px';
   dot.classList.toggle('outside',percent<0||percent>1);
   const msg=percent<0?'Turn left':percent>1?'Turn right':ok?'Here':Math.round(d)+' m';
   if(meter.textContent!==msg)meter.textContent=msg
  }
  renderer.render(stage,camera)
 }
 function tick(now){
  if(dead)return;
  af=requestAnimationFrame(tick);
  if(!visible||paused||document.hidden||document.querySelector('.iw-search[open]')){last=now;return}
  const dt=min(.08,(now-last)*.001);if(dt<(small?.026:.014)&&!dirty)return;last=now;life+=dt;update(dt)
 }
 display();resize();update(.02);af=requestAnimationFrame(tick);
 return ()=>{
  dead=true;ctrl.abort();cancelAnimationFrame(af);sizes.disconnect();visibleObserver.disconnect();
  menu.close();sound?.close();document.body.classList.remove('v-lock');scene.classList.remove('v-large','v-live');$('playfield').classList.remove('walking');
  const release=new Set(maps);
  stage.traverse(o=>{if(o.material){release.add(o.material);if(o.material.map)release.add(o.material.map)}if(o.geometry)release.add(o.geometry)});
  release.forEach(x=>x.dispose());player.sk.dispose();sun.shadow.dispose();renderer.dispose();renderer.forceContextLoss()
 }
}
