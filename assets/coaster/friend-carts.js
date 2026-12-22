import {T,PI,group,plane,label,rod,ell,box,torus,batch,clamp,mix,ramp} from '../probox3d/kit.js';

// The mesh belongs to a seat, irrespective of which player is looking at it.
const colours=[
 ['GOLD','#ffcb35','#142926'],
 ['BLUE','#1346ae','#fffbe9'],
 ['RED','#bf321e','#fffbe9']
];

function team(cart,seat){
 const [name,bg,fg]=colours[seat],kit=group(cart.base);
 const tag=plane(kit,0,1.93,0,1.16,.32,label(name,bg,fg,3.6,true));
 // Identify opponents by the tag without covering their custom woodwork.
 for(const side of [-1,1])box(kit,.45*side,.46,1.28,.054,.14,.06,'!'+bg);
 const guard=group(kit);
 const band=new T.MeshBasicMaterial();
 for(const y of [.26,1.01]){
  const ring=torus(guard,0,y,0,1.02,.036,band,32);
  ring.rotation.x=PI/2;ring.scale.y=1.65;
 }
 batch(guard);
 const boost=group(kit),hit=group(kit,0,1.1,0);
 for(const s of [-1,1]){
  rod(boost,[s*.378,.24,1.35],[s*.39,.07,2.67],.086,'!#ff6727',.004);
  rod(boost,[s*.378,.27,1.35],[s*.39,.09,2.25],.057,'!#ffed79',.003);
  for(let i=0;i<3;i++){
   const a=(i-1)*.66;
   rod(hit,[s*.43*Math.cos(a),.43*Math.sin(a),0],[s*.97*Math.cos(a),.97*Math.sin(a),0],
       .074,i===1?'!#fff8cf':'!#ffc636',.003);
  }
 }
 batch(boost);batch(hit);
 return {cart,kit,tag,guard,band,boost,hit};
}

function projectile(parent){
 const fruit=group(parent),target=group(parent);
 ell(fruit,0,0,0,.298,.332,.289,'#97bf2a',15);
 ell(fruit,0,.26,0,.184,.096,.195,'#d7d445',10);
 ell(fruit,0,.31,0,.086,.062,.071,'#66350d',9);
 for(let i=0;i<5;i++){
  const a=i*2*PI/5;
  const edge=[.30*Math.cos(a),0,.292*Math.sin(a)];
  for(const s of [-1,1])rod(fruit,edge,[.167*Math.cos(a),s*.28,.16*Math.sin(a)],.015,'#648629');
 }
 torus(target,0,0,0,.88,.072,'!#ff472a',28).rotation.x=PI/2;
 for(const s of [-1,1])rod(target,[s*.44,0,-.44],[-s*.44,0,.44],.061,'!#fff7cf');
 batch(fruit);batch(target);
 return {fruit,target};
}

export function friendCarts(scene,carts,pose,place,quiet){
 const teams=carts.map(team),flights=group(scene),pool=[];
 let active=false;
 function hide(){
  if(!active)return;
  active=flights.visible=false;
  for(const {cart,kit} of teams){
   kit.visible=false;
   if(cart.soloLabel)cart.soloLabel.visible=true;
  }
  carts[0].base.visible=true;
 }
 function draw(r,t){
  if(!active){
   active=flights.visible=true;
  }
  // Always clear the unused seat when playing a two-cart race.
  for(const {cart,kit} of teams){
   cart.base.visible=false;kit.visible=true;
   if(cart.soloLabel)cart.soloLabel.visible=false;
  }
  function show(o){
   const {cart,tag,guard,band,boost,hit}=teams[o.seat];
   const own=o.seat===r.seat,d=o.z-r.z;
   if(!own&&(d< -1.28||d>115))return;
   // Side-by-side overtakes are a visual adjustment only. Input, hazards,
   // coconut aim and finish times always use the simulated lane and distance.
   const side=r.others[0]===o?-1:1;
   const pass=own?0:side*.425*ramp(Math.abs(d),8,2.75)*ramp(Math.abs(o.x-r.x),.57,.045);
   const steering=o.stun&&!quiet?Math.sin(t*15):clamp((o.vx||0)*.3,-1,1);
   cart.base.visible=true;
   pose(cart,o.z,o.x+pass,own?r.speed:o.v,t,steering,+!!o.braking,o.impact||0,o);
   const title=own?'YOU':o.tag.toUpperCase();
   if(title!==tag.name){tag.name=title;tag.material=label(title,colours[o.seat][1],colours[o.seat][2],4,true)}
   tag.visible=!own||r.elapsed<1.2;tag.scale.set(1.32,.32,1).multiplyScalar(clamp(1+d*.051,1,2.65));
   tag.position.y=1.94+Math.max(d,0)*.019;
   boost.visible=!own&&!!o.burst;
   guard.visible=!own&&!!(o.guard||o.shield);
   if(guard.visible)band.color.set(o.guard?'#ffe371':'#4dffd7');
   hit.visible=!!o.stun;
   if(hit.visible)hit.scale.setScalar(quiet?1:.86+.22*Math.min(o.stun*3,1));
  }
  show(r);
  for(const o of r.others)show(o);
  const shots=r.projectiles||[];
  for(let i=0;i<Math.max(pool.length,shots.length);i++){
   const {fruit,target}=pool[i]??=projectile(flights);
   const shot=shots[i];
   fruit.visible=target.visible=false;
   if(!shot)continue;
   const from=shot.from===r.seat?r:r.others.find(o=>o.seat===shot.from);
   const to=shot.to===r.seat?r:r.others.find(o=>o.seat===shot.to);
   if(!from||!to)continue;
   const u=clamp(shot.progress);
   if(to===r){
    target.visible=true;
    place(target,r.z+mix(6.4,1.9,u),shot.lane*3.38,.098);
   }
   // A low arc keeps incoming shots and back shots below the chase camera.
   const z=mix(from.z,to.z,u),gap=z-r.z;
   if(gap< -2.7||gap>120)continue;
   fruit.visible=true;
   const h=1.04+(from.air||0)*(1-u)+mix(.69,1.47,ramp(gap,-1,2))*Math.sin(PI*u);
   place(fruit,z,mix(from.x,shot.lane,u)*3.38,h);
   if(!quiet)fruit.rotateX(u*PI*3);
  }
 }
 return {draw,hide};
}
