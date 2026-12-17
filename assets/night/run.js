import{T,group,box,ell,plane,torus,glow,soft,cyl,rod,batch,sin,PI}from'../probox3d/kit.js';
import{$,scene,camera,draw,torch,block,asphalt,tone,motion,save}from'./world.js';
import{runner,beast}from'./actors.js';
const tar=asphalt(),street=Array.from({length:10},(_,i)=>{let g=block(i);plane(g,0,.004*(i%2),0,7.02,10.76,tar,0,-PI/2);return g});
const girl=runner(scene),bull=beast(scene),curve=u=>2.6*sin(u*.044)+1.4*sin(u*.071),ember=new T.PointLight(0xff3713,10,5);scene.add(ember);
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
 }else{torus(m,0,1,0,.292,.04,'!#ffa41e');for(let i=0;i<2;i++)ell(m,0,1,0,.044,.23,.05,'!#ffffc3').rotation.z=i*PI/2;glow(g,0,1,0,1.4,'#ff9f00',.72)}
 batch(m);soft(g,0,.04,0,2,1.6);return g
}
box(scene,0,-2,0,160,1,170,'#142731');
const props=[0,1,2,3].map(prop),rows=group(scene);
let state='ready',d=0,x=0,lane=0,hp=3,loot=0,jump=0,slide=0,hit=0,route='',last=0,t=0;
function build(){
 rows.clear();
 for(let i=0;i<27;i++){
 let u=22+21*i;if(u>177&&u<227)continue;
 const blocked=i<3?0:Math.floor(Math.random()*3)-1;
 function put(l,k,m){let obj=props[k].clone();rows.add(obj);obj.userData={l,k,m};obj.position.set(curve(m)+l*2.06,0,d-m)}
 put(blocked,i%3,u);if(i>=7)put(blocked===1?0:blocked+1,(i+1)%3,u);
 put(i%3-1,3,u+10)
 }
}
function panel(mode){
 state=mode;let play=state==='play';
 for(let id of ['hud','pause','pad'])$(id).hidden=!play;
 $('panel').hidden=play;$('toast').textContent='';$('finish-note').replaceChildren();
 if(play)return;
 let pause=state==='pause',win=d>=600;
 $('title').textContent=pause?'Paused':win?'Daybreak!':'Chain caught!';
 $('intro').textContent=pause?'The chain can wait.':Math.floor(d)+' m · '+loot+' sparks · Best '+save('lj-run',Math.floor(d))+' m';
 $('start').textContent=pause?'Resume':'Run again';$('panel').scrollTop=0;$('start').focus();
 if(!pause)window.YardFinale?.('rolling-calf',win?2:d>240?1:0)
}
$('start').onclick=()=>{if(state!=='pause'){d=x=loot=lane=jump=slide=hit=0;hp=3;route='';build()} panel('play');tone(150,.43,.09,43)};
$('pause').onclick=()=>panel('pause');
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')panel('pause')});
function act(k){
 if(state!=='play')return;
 if(k==='left'||k==='right')lane=Math.min(1,Math.max(-1,lane+(k==='left'?-1:1)));
 if(k==='up'&&!jump){slide=0;jump=.91;tone(270,.16,.05,530)}
 if(k==='down'){jump=0;slide=.82}
}
onkeydown=e=>{if(e.repeat)return;if(e.key==='Escape'&&state==='play')panel('pause');if(e.key.startsWith('Arrow')||e.code==='Space'&&state==='play'&&e.target===document.body){e.preventDefault();act(e.code==='Space'?'up':e.key.slice(5).toLowerCase())}};
for(let b of document.querySelectorAll('#pad button'))b.onclick=()=>act(b.dataset.key);
let start;$('game').onpointerdown=e=>{start=e;$('game').setPointerCapture(e.pointerId)};
$('game').onpointerup=e=>{if(!start)return;let a=e.clientX-start.clientX,b=e.clientY-start.clientY;if(Math.hypot(a,b)>19)act(Math.abs(a)>Math.abs(b)?a>0?'right':'left':b>0?'down':'up');start=null};
const height=()=>1.5*sin(jump/.91*PI);
function step(dt){
 d=Math.min(600,d+dt*(8+d*.011));x+=(lane*2.06-x)*(1-Math.exp(-dt*16));jump=Math.max(0,jump-dt);slide=Math.max(0,slide-dt);hit=Math.max(0,hit-dt);
 let msg='';
 if(d>=205&&!route){route=lane>0?'Bamboo Bend':'Market Lane';for(let o of rows.children)if(o.userData.m>205&&o.userData.m<400&&o.userData.k!==3)o.userData.k=route==='Bamboo Bend'?1:0;
 for(let o of rows.children.slice())if(o.userData.m>205&&o.userData.m<400&&o.userData.k!==3){let v=props[o.userData.k].clone();v.userData=o.userData;v.position.copy(o.position);rows.remove(o);rows.add(v)}}
 for(let o of rows.children){
 let {l,k,m}=o.userData,z=d-m;o.position.z=z;o.visible=z<2&&z>-54&&!o.userData.taken;
 if(!o.visible)continue;
 if(k===3)o.rotation.y=t*3;
 if(k!==3&&z<0&&z>-18&&l===lane)msg=['↑ Jump the mangoes','↓ Slide under bamboo','← Dodge drums →'][k];
 if(z>=-.42&&z<.45&&Math.abs(x-l*2.06)<.91){
 if(k===3){o.visible=false;o.userData.taken=true;loot++;if(loot%3===0)hp=Math.min(3,hp+1);tone(690,.22,.07,1240)}
 else if(!hit&&!(k===0&&height()>.55||k===1&&slide)){hp--;hit=1.15;tone(108,.54,.15,32,'triangle');tone(2130,.28,.04,880,'sine',.14)}
 }}
 $('location').textContent=d>=400?'Breadfruit Hill':route||'Mango Walk';$('meters').textContent=Math.floor(d)+' m';$('loot').textContent='✦ '+loot;
 $('toast').textContent=hit>.62?'The chain is closer!':d>180&&d<205?'← Market · Bamboo →':msg;
 $('gap').textContent=['','On your heels','Closing in','Clear'][hp];[...$('health').children].forEach((el,i)=>el.classList.toggle('lost',i>=hp));
 if(!hp||d>=600)panel('end')
}
function frame(now){
 let dt=Math.min(.13,(now-last)/1000);last=now;
 if(state==='play'||motion&&state==='ready')t+=dt;
 while(state==='play'&&dt>0){step(Math.min(.02,dt));dt-=.02}
 const base=curve(d),intro=state==='ready'||state==='end'&&!hp,wide=camera.aspect>1;
 for(let i=0;i<10;i++){let j=Math.floor(d/10)-1+i,u=j*10,g=street[(j+10)%10];g.position.set(curve(u),0,d-u);g.rotation.y=-Math.atan((curve(u+5)-curve(u-5))*.1)}
 torch.position.set(base-1.5,4,intro?-1:1);
 girl.g.visible=rows.visible=!intro;girl.g.position.set(base+x,0,0);girl.g.rotation.z=(x-lane*2.06)*.095;girl.pose(d*1.11,height(),slide);
 bull.g.position.set(base+(intro?wide?1.25:0:x*.67),0,intro?-2.5:hp===1?4.26:5.8);bull.pose(intro?t*3:d*.84);
 ember.position.copy(bull.g.position);ember.position.y=1.46;ember.position.z+=1.88;
 if(intro){camera.position.set(base,1.03,wide?2.75:2.05);camera.lookAt(base,wide?1.16:.26,-2.5)}
 else{camera.position.set(curve(d-4)+x*.46,2.83+(motion?.027*sin(d*2.22):0),4.1);camera.lookAt(curve(d+6)+x*.3,1.18,-6)}
 scene.fog.color.set(0x244759).lerp(new T.Color(0xffc385),Math.max(0,(d-515)/85));
 torch.intensity=50+Math.max(0,d-515);
 draw(base);requestAnimationFrame(frame)
}
$('start').textContent='Run for home';$('start').disabled=false;requestAnimationFrame(frame)
