import {handling} from './drive-line.mjs';
import {layout} from './tracks.mjs';
import {raceKit} from './powers.mjs';
// The browser and score checker both advance in 90 Hz steps. Both use the same bend radii, inclines and jump points.
export const commands=['left','right','brake','boost','fruit','reset','fire'];
export const step=1/90;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export function setup(r,signal){
 const route=r.route,racing=route.id!=='kingston';
 r.release=()=>{r.brake=false;r.boost=false;r.brakeTap=0};
 r.steps=0;
 const hills=route.id==='hills';
 r.end=racing?layout(route.id).length:1110;
 const stops=racing?[]:[291,723];
 Object.assign(r,{x:racing?0:-1,lane:racing?0:-1,seats:0,next:0,hold:0,smooth:100,points:0,notice:'',until:0,auto:false,
  checks:[],events:[...stops.map(z=>({z,type:'pick',lane:-1})),{z:r.end,type:'finish',lane:0}],
  holes:(racing?(hills?[94,171,243,353,466,532,618,704,836,907,976,1102]:[113,203,333,421,514,688,751,881,965,1137,1201,1297]):[114,207,439,539,618,872,952,1022]).map((z,i)=>({z,lane:(racing?[0,-1,0,1,0,-1,1,0,-1,0,1,0]:[-1,0,-1,0,-1,-1,0,-1])[i]})),
  items:racing?Array.from({length:10},(_,i)=>({z:55+i*(hills?111:130),x:((i+(hills?1:2))%3)-1,kind:['Coconut','Yam','Dasheen'][i%3]})):[],
  others:racing&&!r.online?[{z:3,x:-1,v:7,stun:0},{z:6,x:1,v:6,stun:0}]:[],throwable:'',shot:null,stopTime:0,braking:false,impact:0,elapsed:0,done:false,vx:0,speed:0,z:0,roll:0,pitch:0,boost:false,brake:false,shield:0,burst:0,miss:0});
 Object.assign(r,{pairs:0,ackee:false,breakfastBoost:0});
 if(racing){
  // Keep the first pair on the starting line. Later pairs reward a lane change.
  for(const [a,b,first,last] of (hills?[[25,85,0,-1],[426,496,1,0],[805,878,0,-1]]:[[25,85,0,-1],[388,472,-1,0],[923,1000,1,0]])){
   r.items.push({kind:'Ackee',x:first,z:a,breakfast:true},{kind:'Saltfish',x:last,z:b,breakfast:true});
  }
 }
 r.cars=racing?[]:Array.from({length:38},(_,i)=>({z:32+i*63,x:1,v:-11-(i%4),type:i%3===0?'taxi':i%4===0?'van':'car'}));
 if(!racing)for(let i=0;i<8;i++)r.cars.push({z:48+i*117,x:0,v:8.8+i%3,type:i%2?'taxi':'van'});
 function say(msg,type='ding',length=1.5){r.notice=msg;r.until=r.elapsed+length;signal(type)}
 const line=racing?handling(r,layout(route.id),say):null;
 if(racing)r.road=layout(route.id).road;
 const power=racing?raceKit(r,say):null;
 r.key=(key,down)=>{
  if(r.done||r.hold)return;
  if(key==='reset'){r.release();return}
  if(down&&(key==='left'||key==='right')){
   r.lane=clamp(r.lane+(key==='left'?-1:1),-1,racing?1:0);if(r.lane!==-1)r.auto=false;
  }else if(key==='brake'){
   r.brake=down;if(down)r.brakeTap=.22;
  }else if(key==='boost')r.boost=down;
  else if(key==='fire'&&down)power?.fire();
  else if(key==='fruit'&&down&&r.throwable){
   const item=r.throwable;r.throwable='';
   power.use(item);

  }
 };
 function hit(loss){
  if(r.guard>0){say('Nanny’s Guard · Safe!', 'ding',.76);return}
  if(r.shield>0){r.shield=0;say('Shield saved yuh!');return}
  r.impact=.4;r.speed*=.58;r.smooth=Math.max(0,r.smooth-loss);say(racing?['Mind di pothole!','A who dig up di road?','Tek time, driver!'][Math.floor(r.z/200)%3]:'Bumpy ride · −'+loss,'thud',1.1)
 }
 r.tick=dt=>{
  if(r.done)return;
  r.elapsed=++r.steps*step;for(const k of ['impact','burst','shield','brakeTap','breakfastBoost'])r[k]=Math.max(0,(r[k]||0)-dt);
  for(const car of r.cars)car.z+=car.v*dt;
  if(!r.online)for(const [i,o] of r.others.entries()){
   // Rivals leave a cart's width when the driver draws alongside.
   const home=i?1:-1,near=Math.abs(o.z-r.z);
   const pass=Math.max(0,1-Math.max(0,near-3)/8);
   const target=home*(1-pass*Math.max(0,home*r.x-.48));
   o.x+=clamp(target-o.x,-dt*2.8,dt*2.8);
   if(near<2.6&&Math.abs(o.x-r.x)<.42)o.x=r.x+(home*o.x>home*r.x&&home*r.x<.58?home:-home)*.42;
   o.stun=Math.max(0,o.stun-dt);
   o.v+=(o.stun? -7:clamp((hills?29:30)+(o.x>0?.84:0)+clamp((r.z-o.z)*.066,-3,3.7)+Math.sin(o.z/96+o.x)*2-o.v,-5,4))*dt;
   o.z+=Math.max(3,o.v)*dt
  }
  power?.advance(dt);
  const gap=stops[r.next]-r.z;
  if(r.hold>0){
   r.hold=Math.max(0,r.hold-dt);r.pitch*=.94;r.roll*=.94;
   if(r.hold===0){r.seats+=2;r.points+=400;r.next++;r.auto=false;r.release();say(r.next===1?'Two aboard · +400':'Full house · +400','coin')}
  }else{
   const braking=r.brake||r.brakeTap>0;
   if(braking&&gap<=67&&gap>=-2&&r.lane===-1)r.auto=true;
   const force=6.6-.31*r.seats,accel=(racing?r.burst?20:13:3.92-.26*r.seats);
   let goal=racing?line.speed():r.boost?22.2:17.7;
   if(r.auto)goal=Math.min(22.2,Math.sqrt(2*(4.55-.135*r.seats)*Math.max(0,gap)));
   else if(braking)goal=0;
   const a=clamp((goal-r.speed)*6,-(racing?12:force),accel);
   r.braking=a<-.92;r.speed=Math.max(0,r.speed+a*dt);
   const target=racing?line.steer(dt):r.lane;
   const spring=racing?12:5.6-.23*r.seats;
   r.vx+=((target-r.x)*spring*spring-2*spring*r.vx)*dt;
   r.x+=r.vx*dt;r.z+=line?line.distance(dt):r.speed*dt;line?.move(dt);
   r.roll+=dt*6*(clamp(r.vx*.036-(r.road?.(r.z).curve||0)*r.speed*r.speed*.041,-.093,.093)-r.roll);
   r.pitch+=dt*5*(a*.005-r.pitch);
   for(const h of r.holes)if(!h.done&&r.z>=h.z){
    h.done=true;if(r.air>.28)continue;
    if(Math.abs(r.x-h.lane)<.51)hit(10);else if(!racing){r.points+=25;say('Clean pass · +25','ding',.85)}
   }
   for(const c of r.cars)if(c.v>0&&Math.abs(c.z-r.z)<5.8&&Math.abs(r.x-c.x)<.58){
    if(!c.hit){hit(15);c.hit=true}
    if(c.z>=r.z){r.speed=Math.min(c.v,r.speed);r.z=c.z-5.8}
   }
   for(const item of r.items)if(!item.used&&Math.abs(item.z-r.z)<1&&Math.abs(item.x-r.x)<.58){
    item.used=true;
    if(item.kind==='Ackee'){
     r.ackee=true;say('Ackee! Catch di saltfish','coin',1.25);
    }else if(item.kind==='Saltfish'){
     if(r.ackee){
      r.ackee=false;r.pairs++;r.breakfastBoost=r.burst=4.5;
      say('Ackee & saltfish · Turbo!','coin',1.45);
     }else say('Saltfish! Whe di ackee deh?','ding',1.2)
    }else{
     if(r.throwable!=='Guard'||item.kind==='Guard'){r.throwable=item.kind;say((item.kind==='Guard'?'Nanny’s Guard':item.kind)+' · Tap to use','coin',1.18)}
    }
   }
   if(r.auto&&gap<.64&&gap> -5&&r.speed<7){
    r.z=stops[r.next];r.speed=r.vx=0;r.x=-1;r.hold=4.9;r.pitch=-.044;r.release();say('All aboard!','door')
   }else if(gap< -5){r.auto=false;r.next++;r.miss++;say('Missed the stop','thud')}
  }
  if(r.z>=r.end||r.elapsed>=90){r.done=true;r.place=r.others.filter(o=>o.z>=r.end).length+1;signal('coin')}
 };
 r.cue=()=>{
  if(r.hold)return 'Boarding · '+(r.next?'Stop 2':'Stop 1');
  if(r.auto)return 'Pulling in · Hold tight';
  const d=stops[r.next]-r.z;
  if(d<=103)return r.lane===0?'Move left for pickup':d<=67?'Tap BRAKE now · '+Math.max(0,Math.ceil(d))+' m':'Stop ahead · '+Math.ceil(d)+' m';
  if(r.alert)return (r.guard||r.shield)?'Mango incoming · Protected':'Mango! '+(r.lane!==r.alert.lane?'Hold this lane':'Dodge or fire back');
  if(r.guard)return 'Nanny’s Guard · '+Math.ceil(r.guard)+' s';
  if(racing&&r.ackee){
   const fish=r.items.find(it=>it.kind==='Saltfish'&&it.z>r.z&&it.z-r.z<61);
   if(fish)return 'Ackee + saltfish · '+['Left','Centre','Right'][fish.x+1]+' lane'
  }
  if(r.elapsed<r.until)return r.notice;
  const pit=r.holes.find(h=>!h.done&&h.lane===r.lane&&h.z-r.z<55);
  if(pit)return 'Pothole · change lane';
  if(racing&&r.air>1.3)return 'Air time!';
  if(racing&&r.drift>.85)return 'Drift charged · Hold the line';
  if(racing)return r.breakfastBoost?'Breakfast turbo · '+Math.ceil(r.breakfastBoost)+' s':r.burst?'Boost · '+Math.ceil(r.burst)+' s':r.shield?'Shield · '+Math.ceil(r.shield)+' s':r.end-r.z<100?'Finish sprint':r.guide?'Steer inside for a boost':'Hold Gas · Cut inside bends';
  return d>0?'Next pickup · '+Math.ceil(d)+' m':'Red Hills Road · '+Math.max(0,Math.ceil(r.end-r.z))+' m';
 };
 return r
}

export const result=r=>r.route.id==='kingston'?r.points+r.smooth*4+(r.z>=r.end?200:0):Math.round(r.elapsed*100);
