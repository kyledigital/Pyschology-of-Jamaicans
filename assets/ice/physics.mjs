export const HZ=30, LENGTH=1130, PUSH_TICKS=80, MAX_TICKS=HZ*120;
const dt=1/120;
const x=s=>15*Math.sin(s/34)+8*Math.sin(.047*s-1.4)+17*Math.sin(.022*s+1);
const slope=s=>x(s+.5)-x(s-.5);
const bend=s=>Math.max(-1,Math.min(1,(slope(s+.5)-slope(s-.5))*29));
const line=s=>-2.16*bend(s+5);

export function newRun(){
 return {tick:0,time:0,dist:0,x:0,v:0,tilt:0,speed:3.09,taps:1,hits:0,peak:0,cool:0,done:false};
}

// Apply a 30Hz input mask deterministically in four 120Hz movement steps.
export function stepRace(s,mask=0){
 if(s.done||s.tick>=MAX_TICKS)return s;
 if(s.tick<PUSH_TICKS&&(mask&4)&&s.taps<7){s.taps++;s.speed=2+s.taps*1.09;}
 const axis=Number(Boolean(mask&2))-Number(Boolean(mask&1));
 for(let i=0;i<4;i++){
  if(s.tick*4+i>=318){
   const grip=Math.max(0,1-Math.abs(s.x-line(s.dist))*.61);
   const force=-bend(s.dist)*s.speed*s.speed*.0076;
   s.tilt+=(axis-s.tilt)*(1-Math.exp(-dt*9));
   s.v+=(axis*16+force-s.v*4.4-s.x*.63)*dt;
   s.x+=s.v*dt;
   s.speed+=dt*(3.05+grip*1.76-.00294*s.speed*s.speed-Math.abs(s.v)*.15);
   s.cool-=dt;
   if(Math.abs(s.x)>=2.68){
    s.x=Math.sign(s.x)*2.64;s.v=-Math.sign(s.x)*2.1;
    if(s.cool<=0){s.cool=1.22;s.hits++;s.speed=Math.max(6,s.speed*.78);}
   }
  }
  s.peak=Math.max(s.peak,s.speed);
  s.dist=Math.min(LENGTH,s.dist+dt*s.speed);
  if(s.dist===LENGTH){s.done=true;break;}
 }
 s.tick++;
 s.time=s.tick/HZ;
 return s;
}
