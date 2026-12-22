// The cart follows the track, but carving into a bend keeps the inside line.
// Running wide scrubs speed. Hold the inside through the apex to boost out.
export function handling(r,path,say){
 let bank=0,lift=null,lastCorner=null,charged=false;
 Object.assign(r,{drift:0,air:0,slip:0,carves:0,jumps:0,launchAngle:0,guide:''});
 function speed(){
  const slope=path.road(r.z).dy;
  const goal=r.pepper?47:r.guard?44:r.burst?42:r.boost?35:26;
  return goal-12*slope
 }
 function steer(dt){
  const c=path.road(r.z);
  const force=Math.max(-1,Math.min(1,c.curve*r.speed**2/18));
  // Lateral slide affects pickup and obstacle position as well as appearance.
  bank+=dt*6*((r.guard?0:force*.3)-bank);
  return r.lane-bank
 }
 function distance(dt){
  // A cart cutting inside travels a shorter arc than one running wide.
  // Convert wheel travel to centreline metres before resolving game events.
  const k=path.road(r.z).curve;
  return r.speed*dt/(1-Math.max(-.12,Math.min(.12,3.38*r.x*k)))
 }
 function move(dt){
  const bend=path.bends.find(b=>r.z>=b.start&&r.z<b.end);
  if(lastCorner!==bend){
   if(lastCorner&&charged){
    r.burst=Math.max(r.burst,1.6);r.carves++;
    say('Clean drift · Boost!','boost',.86)
   }
   charged=false;lastCorner=bend
  }
  const inside=bend&&r.lane===bend.dir&&r.speed>14;
  r.drift+=(Number(!!inside)-r.drift)*Math.min(1,dt*5);
  r.slip=(bend?.dir||0)*r.drift;
  if(inside&&r.z>bend.start+.42*(bend.end-bend.start)&&r.z<bend.end-2&&r.drift>.85)charged=true;
  if(bend&&Math.abs(r.x)>1.16&&!r.air&&!r.guard&&r.speed>18){
   r.speed=Math.max(18,r.speed-dt*16);charged=false
  }
  const ramp=path.ramps.find(j=>r.z>=j.z-j.run&&r.z<=j.z&&Math.abs(r.x-j.x)<.48);
  if(ramp&&!lift){
   r.air=ramp.height*(1-(ramp.z-r.z)/ramp.run);
   r.launchAngle=.105;
   if(ramp.z-r.z<=r.speed*dt+.01){
    lift={time:0,velocity:2.9+r.speed*.077};r.jumps++;say('Up deh!','boost',.83)
   }
  }else if(lift){
   lift.time+=dt;
   r.air=.95+lift.velocity*lift.time-6.8*lift.time**2;
   r.launchAngle=Math.max(-.16,(lift.velocity-13.6*lift.time)*.029);
   if(r.air<=0){
    r.air=0;r.launchAngle=0;lift=null;
    r.burst=Math.max(1.48,r.burst);say('Landed · Boost!','coin',.8)
   }
  }else{r.air=r.launchAngle=0}
  const next=path.bends.find(b=>b.end>r.z+7);
  const launch=path.ramps.find(j=>j.z>r.z+6&&j.z-r.z<57);
  r.guide=launch?'Jump · '+['left','centre','right'][launch.x+1]+' lane':
   next&&next.start-r.z<40?((next.dir===1?'Right':'Left')+' · '+next.name):'';
 }
 return {speed,steer,distance,move}
}
