import{T,group,ell,box,cyl,torus,glow,soft,rod,batch,sin,cos,PI}from'../probox3d/kit.js';
import{$,scene,camera,draw,torch,greenery,tone,motion,save}from'./world.js';
scene.fog.density=.058;torch.position.set(-2,5,3);
const water=new T.Mesh(new T.PlaneGeometry(65,64,110,96),new T.MeshPhongMaterial({color:0x076778,specular:0xa0ffff,shininess:24}));water.rotation.x=-PI/2;scene.add(water);
const bank=group(scene);
for(let i=0;i<24;i++){
 let x=(i%2?1:-1)*(3.6+Math.random()*1.4),z=3-i*.68;
 ell(bank,x,-.1,z,1.13,.7+Math.random(),1.6,'#254644');
 if(i%3===0)greenery(scene,i,x,z)
}
for(let i=-6;i<=6;i++){
 ell(bank,i,-.5,-10,2,5+cos(i)*1.4,2,'#203e43');
 if(Math.abs(i)<3){for(let j=0;j<10;j++){
 let x=i+j*.1-.45,y=2.65+cos(x*3)*.56,z=-7.26+.24*sin(x*6);
 rod(bank,[x,y,z],[x,.01,z+.54],.068,['#72cbd5','#bce9ef','#83dcf4','#589ba7'][j%4],.106);
 ell(bank,x,.1,z+.55,.29,.11+Math.random()*.25,.45,'#d5f6ee');
 ell(bank,x,y+.03,z-.5,.51,.17,.55,'#14413e')
 }}
}
for(let i=0;i<60;i++){let x=(i%2?-1:1)*(2.5+Math.random()*1.4),z=4-Math.random()*9;ell(bank,x,.017,z,.27,.02,.23,'#43834e');if(i%4===0)for(let j=0;j<6;j++)ell(bank,x+.07*sin(j),.084,z+.07*cos(j),.056,.085,.056,'#ff87af')}
batch(bank);
const falls=Array.from({length:76},(_,i)=>ell(scene,i%47*.1-2.31,0,-6,.022,.154,.022,'!#c2edee'));
 const cups=[0,1,2].map((i)=>{
 let g=group(scene),woven=group(g);
 cyl(woven,0,.39,0,.39,.663,.78,'#AD571F',36);
 for(let n=0;n<14;n++)torus(woven,0,n*.059,0,.666-n*.021,.036,n%4===0?'#66351f':'#e19d47',32).rotation.x=PI/2;
 for(let n=0;n<20;n++){let a=n*PI/10;rod(woven,[sin(a)*.68,0,cos(a)*.68],[sin(a)*.396,.79,cos(a)*.396],.022,'#ffce7a')}
 torus(woven,0,.805,0,.136,.045,'#48261c');batch(woven);
 let x=(i-1)*1.65;g.position.set(x,.37,0);cyl(scene,x,.131,0,.75,.86,.45,'#486565',13);soft(scene,x,.367,0,1.49,1.44);
 return g
});
const comb=group(scene);box(comb,0,.62,0,.86,.14,.09,'!#ffba24');for(let i=-5;i<=5;i++)box(comb,i*.077,.25,0,.041,.67,.08,'!#ffdc56');
for(let i=-2;i<=2;i++)ell(comb,i*.15,.72,0,.08,.17-.03*Math.abs(i),.05,'!#ffcb33');glow(comb,0,.4,0,2.38,'#ffd238',.85);
const keys=[...document.querySelectorAll('#pad button')],slots=[-1.65,0,1.65];
let stage='intro',paused=false,round=1,hp=3,score=0,target=1,time=0,left=0,a,b,t=0,last=0,order=[0,1,2],msg='';
function say(s){$('toast').textContent=msg=s}
function newRound(){
 target=Math.floor(Math.random()*3);left=round+1;time=0;stage='show';say('Watch the comb');$('meters').textContent=round+' / 6';$('loot').textContent='✦ '+score;
 order=[0,1,2];cups.forEach((c,i)=>c.position.set(slots[i],.37,0));comb.position.set(slots[target],.46,0);comb.visible=true;$('gap').textContent='Round';keys.forEach(k=>k.disabled=true);tone(490,.3,.06,890)
}
function swap(){
 if(!left--){stage='pick';say('Which basket?');keys.forEach(k=>k.disabled=false);tone(662);return}
 stage='swap';time=0;a=Math.floor(Math.random()*3);b=a===1?(Math.random()<.5?0:2):1;say('Follow the basket')
}
function pick(i){
 if(paused||stage!=='pick')return;
 keys.forEach(k=>k.disabled=true);stage='answer';time=0;let ok=order[i]===target;
 comb.position.x=slots[order.indexOf(target)];comb.visible=true;
 if(ok){score++;tone(610,.4,.07,1220)}else{hp--;tone(290,.3,.06,100)}
 $('loot').textContent='✦ '+score;[...$('health').children].forEach((e,j)=>e.classList.toggle('lost',j>=hp));
 say(ok?'Sharp eye!':'Under basket '+(order.indexOf(target)+1))
}
keys.forEach((k,i)=>k.onclick=()=>pick(i));
$('game').onclick=e=>{
 const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-2*e.clientY/innerHeight),camera);
 const hit=ray.intersectObjects(cups,true)[0];if(hit){let o=hit.object;while(o.parent!==scene)o=o.parent;pick(order.indexOf(cups.indexOf(o)))}
};
function panel(done){
 paused=true;if(done)stage='end';
 $('panel').hidden=false;$('pause').hidden=$('hud').hidden=$('pad').hidden=true;$('toast').textContent='';
 $('title').textContent=done?score+' found':'Paused';
 $('intro').textContent=done?'Out of '+round+' rounds · Best '+save('lj-comb',score)+' of 6':'Your place is held.';
 $('start').textContent=done?'Play again':'Resume';$('start').focus();if(done)window.YardLegends?.finish('',score,[score,3-hp],'finish-note');if(done)window.YardFinale?.('river-mumma',score>=5?2:score>=2?1:0)
}
$('start').onclick=()=>{paused=false;$('panel').hidden=true;$('pause').hidden=$('hud').hidden=$('pad').hidden=false;say(msg);
 if(['intro','end'].includes(stage)){window.YardLegends?.begin();window.LearnAnalytics?.start();round=1;score=0;hp=3;document.querySelectorAll('#health i').forEach(e=>e.classList.remove('lost'));newRound()}};
$('pause').onclick=()=>panel(false);onkeydown=e=>{if(e.key==='Escape'&&!$('pause').hidden)panel(false);if(/^[123]$/.test(e.key))pick(+e.key-1)};
document.onvisibilitychange=()=>{if(document.hidden&&!$('pause').hidden)panel(false)};
function frame(now){
 let dt=paused?0:Math.min(.105,(now-last)/1000);last=now;time+=dt;if(motion)t+=dt;
 falls.forEach((o,i)=>{const x=o.position.x,y=(2.65+.56*cos(x*3))*(1-(t*1.16+i*.371)%1);o.position.y=y;o.position.z=-6.48+.24*sin(x*6)-y*.195});
 const v=water.geometry.attributes.position;
 if(motion&&!paused){for(let i=0;i<v.count;i++)v.setZ(i,.047*sin(v.getX(i)*2+t)*cos(v.getY(i)*3+t*2));v.needsUpdate=true;water.geometry.computeVertexNormals()}
 if(!paused&&(stage==='intro'||stage==='show')){cups[target].position.y=.37+1.55*(stage==='intro'?1:Math.max(0,Math.min(1,time*4,(2.4-time)*4)));comb.position.y=.45;if(time>=2.4&&stage==='show'){comb.visible=false;swap()}}
 else if(stage==='swap'){
 let u=Math.min(1,time/(motion?1.13-.085*round:1.35)),f=(1-cos(u*PI))/2;
 for(let i of [a,b]){let j=i===a?b:a;cups[order[i]].position.set(slots[i]*(1-f)+slots[j]*f,.37+(i===a?1.34:.12)*sin(u*PI),(i===a?-1:1)*sin(u*PI))}
 if(u===1){[order[a],order[b]]=[order[b],order[a]];swap()}
 }else if(stage==='answer'){cups[target].position.y=.37+1.55*Math.min(1,time*4);if(time>1.8){if(round===6||!hp)panel(true);else{round++;newRound()}}}
 let z=Math.max(5,2.73/camera.aspect/Math.tan(camera.fov*PI/360));camera.position.set(0,3.2,z);camera.lookAt(0,stage==='intro'&&camera.aspect<1?-.84:1.06,0);draw();requestAnimationFrame(frame)
}
$('start').disabled=false;$('start').textContent='Follow the comb';requestAnimationFrame(frame)
