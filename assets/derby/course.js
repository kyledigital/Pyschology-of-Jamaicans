// Citrus Ridge. A fictional closed course, distances in metres and time in seconds.
// Each bend is a smooth pulse of curvature. Road geometry, advance signs and
// centripetal loading use this same centreline. Integrate at fixed steps.
export const finish=606;
export const bends=[
 [38,93, .017,'Breadfruit Bend'],[112,174,-.023,'Zinc Roof'],
 [196,241,.015,'High View'],[258,321,.021,'Mango Walk'],
 [339,387,-.024,'The Cut'],[399,449,-.014,'Old School'],
 [465,532,.021,'Orange Grove'],[547,584,-.013,'Market Lane']
];
const limit=(n,a,b)=>Math.min(b,Math.max(a,n));
export function clock(seconds){
 const ticks=Math.round(seconds*100);
 return Math.floor(ticks/6000)+':'+((ticks%6000)/100).toFixed(2).padStart(5,'0');
}
export const grade=d=>.117+.031*Math.sin(d*.027)+.026*Math.cos(d*.059);
export function curve(d){
 for(const [a,b,k] of bends)if(d>=a&&d<b)return k*Math.sin(Math.PI*(d-a)/(b-a));
 return 0
}
const path=[{x:0,y:0,z:0,yaw:0}];
for(let n=1;n<=finish+90;n++){
 const p=path[n-1],yaw=p.yaw+curve(n-.5);
 path.push({x:p.x+Math.sin(yaw),y:p.y-grade(n-.5),z:p.z-Math.cos(yaw),yaw})
}
export function track(d,offset=0){
 const i=Math.max(0,Math.min(path.length-2,Math.floor(d))),a=path[i],b=path[i+1],f=d-i,yaw=a.yaw+(b.yaw-a.yaw)*f;
 return {x:a.x+(b.x-a.x)*f+offset*Math.cos(yaw),y:a.y+(b.y-a.y)*f,z:a.z+(b.z-a.z)*f+offset*Math.sin(yaw),yaw};
}
export function newRun(){return {d:0,x:0,v:4.6,steer:0,slide:0,brake:0,time:0,impact:0,bumps:0,top:0,bend:0,clean:0,cleanEntry:true,feedback:'',until:0};}
export function step(r,dir,brake,dt){
 if(r.d>=finish)return;
 r.time+=dt;r.impact=Math.max(0,r.impact-dt*2);
 r.steer+=(dir-r.steer)*(1-Math.exp(-dt*8.4));
 r.brake+=(Number(brake)-r.brake)*(1-Math.exp(-dt*10));
 const k=curve(r.d),edge=Math.abs(r.x)>3.3;
 const acceleration=12.7*grade(r.d)+Math.max(0,1-r.time*.54)*2.85-.0019*r.v*r.v-.12-7.1*r.brake-(edge?2.4:0);
 r.v=limit(r.v+dt*acceleration,2.1,23);
 // Steering force saturates. A loaded cart drifts wide if a bend is taken too fast.
 const grip=limit(1-(r.v-15)*.024,.72,1),corner=k*r.v*r.v;
 const steering=r.steer*(3.95+.27*r.v)*grip;
 r.slide+=(steering-corner-r.slide*(1.53+.8*r.brake))*dt;
 r.x+=r.slide*dt;
 if(Math.abs(r.x)>3.85){
  const side=Math.sign(r.x);r.x=side*3.83;
  r.slide=-side*Math.max(.95,Math.abs(r.slide)*.4);
  if(!r.impact){
   r.v*=.68;r.impact=1;r.bumps++;r.cleanEntry=false;
   r.feedback='Wall scrape';r.until=r.time+.84;
  }
 }
 if(edge)r.cleanEntry=false;
 r.d=Math.min(finish,r.d+r.v*dt/(1-r.x*k));r.top=Math.max(r.v,r.top);
 const bend=bends[r.bend];
 if(bend&&r.d>=bend[1]){
  if(r.cleanEntry){r.clean++;r.feedback='Clean bend';r.until=r.time+1.05}
  r.bend++;r.cleanEntry=true;
 }
}
