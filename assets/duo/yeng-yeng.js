import {game,$,write,best} from './game.js';
import {motorcycle} from './bike.js';
import {streets,B,meals,names} from './streets.js';
import {PI,TAU,clamp,cos,sin} from '../probox3d/kit.js';
const keys={KeyW:'gas',ArrowUp:'gas',KeyS:'brake',ArrowDown:'brake',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',Space:'stunt',KeyX:'kick'};
const rules='<p><strong>W / S</strong> Gas and brake. Hold brake at rest to reverse. <strong>A / D</strong> Steer or use the arrow keys. On a phone, hold Gas with one thumb and steer with the other.</p><p>Follow the gold trail through three deliveries. Ride through the ring with both wheels down. The bike slows to collect the order. A quick run earns a tip. Clipping traffic or a kerb costs tips.</p><p><strong>Space</strong> Hold Wheelie above 18 km/h, release before 2 seconds. Tap <strong>X</strong> or Trick during a wheelie for a one-hander. Clean landings build a bonus.</p><p>Fictional streets, payouts and restaurants in a game. Brand names identify pickups only. No affiliation. Keep the stunts in the game.</p>';
const grid=v=>Math.round(v/B)*B,offset=v=>Math.abs(v-grid(v));
function plan(s){
 const [i,j]=meals[s.idx][s.picked?4:3],x=i*B,z=j*B;
 const a=grid(s.x),b=grid(s.z),vertical=offset(s.x)<offset(s.z),pts=[[s.x,s.z]];
 let cx=vertical?a:s.x,cz=vertical?s.z:b;
 if(Math.hypot(cx-s.x,cz-s.z)>1.3)pts.push([cx,cz]);
 const h=i%1!==0;
 if((h&&cz!==z&&!vertical)||(!h&&cx!==x&&vertical)){
  if(vertical)cz=clamp(Math.round((s.z+(z>s.z?1:-1)*.01)/B),0,3)*B;
  else cx=clamp(Math.round((s.x+(x>s.x?1:-1)*.01)/B),0,3)*B;
  pts.push([cx,cz])
 }
 if(h&&cz!==z)pts.push([cx,z]);
 if(!h&&cx!==x)pts.push([x,cz]);
 pts.push([x,z]);return pts
}
// Skip the small correction onto the painted line when giving turn cues.
function cue(s,route){
 const points=route.slice(1);
 while(points.length>1&&Math.hypot(points[0][0]-s.x,points[0][1]-s.z)<5)points.shift();
 const [x,z]=points[0],dx=x-s.x,dz=z-s.z;
 const straight=dx*sin(s.a)-dz*cos(s.a),side=dx*cos(s.a)+dz*sin(s.a);
 if(straight<0&&straight<-Math.abs(side)*.78)return 'Turn around';
 if(Math.abs(side)>Math.max(4,straight*.68))return side>0?'Turn right':'Turn left';
 if(points.length<2)return 'Follow the gold trail';
 const [u,v]=points[1],cross=(u-x)*cos(s.a)+(v-z)*sin(s.a);
 if(Math.abs(cross)<6)return 'Straight ahead';
 const turn=cross>0?'Right':'Left';
 return straight<Math.max(7,s.v*.47)?turn+' now':turn+' in '+Math.round(straight)+' m'
}
function map(route,s){
 const c=$('map').getContext('2d'),f=v=>v*1.5+30;
 c.fillStyle='#0b162bee';c.fillRect(0,0,312,312);
 c.strokeStyle='#fbf8e4';c.lineWidth=3;c.strokeRect(2,2,308,308);
 c.strokeStyle='#667288';c.lineWidth=14;
 c.beginPath();for(let a=30;a<300;a+=84){c.moveTo(a,30);c.lineTo(a,282);c.moveTo(30,a);c.lineTo(282,a)}c.stroke();
 c.strokeStyle='#ffe235';c.lineWidth=8;c.lineJoin='round';c.beginPath();
 for(const [x,z] of route)c.lineTo(f(x),f(z));c.stroke();
 const [x,z]=route.at(-1);c.beginPath();c.arc(f(x),f(z),14,0,TAU);c.fillStyle='#ffdc13';c.fill();
 c.save();c.translate(f(s.x),f(s.z));c.rotate(s.a);c.fillStyle='white';c.strokeStyle='#101524';c.lineWidth=4;
 c.beginPath();c.moveTo(0,-23);c.lineTo(14,15);c.lineTo(0,10);c.lineTo(-14,15);c.closePath();c.stroke();c.fill();c.restore()
}
game({keys,rules,options:meals.map(v=>v[0]+' · '+v[1]),setup(ui){
 const {scene,cam,held,pressed,tone,say}=ui,city=streets(ui),bike=motorcycle(scene);
 let s,last,menu=true;
 function preview(){
  menu=true;
  const [x,z]=meals[ui.choice][3],[u,v]=meals[ui.choice][4],h=x%1!==0;
  const a=h?(u>x?PI/2:-PI/2):(v<z?0:PI);
  s={x:x*B-19*sin(a)-2.5*cos(a),z:z*B+19*cos(a)-2.5*sin(a),a,v:0,lean:0,roll:0,lift:0,trick:0,time:0,
   idx:ui.choice,picked:false,done:0,total:0,bonus:0,damage:0,cool:0,air:0,lock:false,age:0,tip:0,chain:0};
  last=s.a;write('record',best('shift')?'Best shift · J$'+best('shift'):'3 drops  /  5 kitchens  /  1 shift')
 }
 function bump(text){
  if(s.cool>0)return;
  s.cool=1.5;s.damage+=75;s.v*=.25;s.lift=s.air=s.trick=s.chain=0;s.lock=true;
  say(text+' · Tip -$75',.95);tone(135,28,.29,.15,'triangle')
 }
 function checkpoint(){
  tone(530,800);tone(880,1320,.28,.11,'sine',.13);
  if(!s.picked){s.picked=true;s.age=0;say('Bag secured · Find '+names[s.idx]);return}
  const tip=Math.max(0,Math.round(190-s.age*3)-s.damage),fee=320+tip+s.bonus;
  s.total+=fee;s.done++;s.picked=false;
  if(s.done===3){
   ui.finish('Shift complete','<p>Three orders delivered. You earned <strong>J$'+s.total+'</strong>.</p><p>Best shift · J$'+best('shift',s.total)+'</p>','Ride again',()=>{preview();menu=false});return
  }
  s.idx=(s.idx+1)%meals.length;s.bonus=s.damage=s.chain=0;
  say('J$'+fee+' · Next up, '+meals[s.idx][0],1.55)
 }
 function step(dt){
  s.time+=dt;s.age+=dt;s.cool-=dt;city.move(s.time);
  const turn=+held.has('right')-held.has('left'),gas=held.has('gas'),brake=held.has('brake');
  const goal=meals[s.idx][s.picked?4:3],d=Math.hypot(s.x-goal[0]*B,s.z-goal[1]*B);
  if(brake)s.v-=dt*(s.v>0?25:6);
  else if(gas)s.v+=dt*(12-.27*s.v);
  else s.v*=Math.exp(-.85*dt);
  s.v=clamp(s.v,-5,24);
  if(d<9&&s.lift<.1&&s.v>8)s.v=Math.max(8,s.v-dt*37);
  const v=Math.abs(s.v);
  s.lean+=(turn*.51*clamp(v/6)-s.lean)*dt*10;
  s.a+=turn*dt*(s.v<-.25?-1:1)*(1.94+.57*clamp(v/10));
  if(!turn){
   const straight=Math.round(s.a/(PI/2))*PI/2;
   if(Math.abs(s.a-straight)<.35)s.a+=(straight-s.a)*dt*6
  }
  if(!held.has('stunt'))s.lock=false;
  if(held.has('stunt')&&!s.lock&&s.v>5&&!brake){
   s.air+=dt;s.lift=Math.min(.83,s.lift+dt*1.78);
   if(pressed.has('kick')&&!s.trick)s.trick=.03;
   if(s.trick)s.trick=Math.min(1,s.trick+dt*8);
   if(s.air>2){s.lock=true;s.chain=s.air=s.trick=0;s.v*=.53;say('Lost balance',.8);tone(155,53)}
  }else{
   s.lift=Math.max(0,s.lift-dt*2.5);
   if(!s.lift&&s.air>0){
    if(s.air>.32&&s.bonus<300){
     const cash=Math.min(300-s.bonus,Math.floor(s.air*33)+(s.trick?58:0)+Math.min(3,s.chain++)*12);
     s.bonus+=cash;say((s.trick?'One hand':'Clean landing')+' +$'+cash,.96);tone(690,1170,.22)
    }
    s.air=s.trick=0
   }
  }
  const ok=(x,z)=>Math.min(offset(x),offset(z))<=7.42&&x>=-7&&x<=3*B+7&&z>=-7&&z<=3*B+7;
  const x=s.x+s.v*sin(s.a)*dt,z=s.z-s.v*cos(s.a)*dt;
  if(ok(x,z)){s.x=x;s.z=z}
  else{
   if(v>9)bump('Kerb');
   if(ok(x,s.z))s.x=x;
   if(ok(s.x,z))s.z=z;
   s.v*=Math.exp(-dt*4)
  }
  s.roll+=s.v*dt;
  for(const c of city.traffic){
   const dx=Math.abs(c.x-s.x),dz=Math.abs(c.z-s.z);
   if((c.along?dx:dz)<2.35&&(c.along?dz:dx)<1.27&&v>1.2)bump('Traffic')
  }
  if(d<=4.6&&s.lift<.05)checkpoint()
 }
 function render(t,dt){
  const quiet=ui.quiet,show=menu,small=ui.portrait;
  if(show)city.move(0);
  bike.pose(s,quiet?0:t);
  const route=plan(s),[x,z]=route.at(-1),dist=Math.hypot(s.x-x,s.z-z);
  const speed=clamp(s.v/24);
  last+=(s.a-last)*(quiet?1:1-Math.exp(-dt*11));
  const a=show?s.a-.87+(quiet?0:.09*sin(t*.53)):last;
  const far=show?(small?4.3:3.36):(small?5.65:4.87)+.46*speed;
  const h=show?1.23:(small?3.55:2.85)+.44*speed;
  const off=show?(small?0:-1.14):0;
  const px=s.x+off*cos(a),pz=s.z+off*sin(a);
  cam.position.set(px-far*sin(a),h,pz+far*cos(a));
  cam.lookAt(px+(show?0:4)*sin(a),show?(small?-.06:.922):.58,pz-(show?0:4)*cos(a));
  cam.fov=show?(small?64:39):(small?65:49)+(quiet?0:speed*6);cam.updateProjectionMatrix();
  city.update(quiet?0:t,s,bike.root,route,quiet);
  if(show)return;
  ui.rev(Math.abs(s.v),held.has('gas'));
  map(route,s);
  write('stage','Order '+Math.min(3,s.done+1)+'/3 · '+(s.picked?'Drop off':'Pick up'));
  write('dest',s.picked?names[s.idx]:meals[s.idx][0]);
  const length=route.slice(1).reduce((sum,[x,z],i)=>sum+Math.hypot(x-route[i][0],z-route[i][1]),0);
  write('desc',meals[s.idx][1]+' · '+Math.round(length)+' m');
  write('km',Math.round(Math.abs(s.v)*3.6));write('money','J$'+s.total);
  $('balance').hidden=!s.air;
  $('balance').value=s.air;$('balance').classList.toggle('red',s.air>1.35);
  write('combo',s.air?(s.air>1.35?'Release now!':s.trick?'One hand!':'Tap Trick')+' · '+s.air.toFixed(1)+' s':dist<12?'Both wheels down':cue(s,route))
 }
 return {preview,start(){preview();menu=false},step,render}
}})
