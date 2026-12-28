// Salt Lane house rules. Metres, seconds, +z towards the striker.
// The browser and the score judge run the same swept, fixed-step delivery.
export const hz=120,dt=1/hz,R=.034,rope=4.28,end=22;
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b));
const mix=(a,b,t)=>a+(b-a)*t;
export const marks=[[-2.46,-6.6],[2.25,-9.9],[-1.46,-16.8],[2.5,-19.4]];
export function pitch(n,aim=null,delivery=null){
 const i=n%12, speed=[11,12,10,12.8,11.6,13,10.7,14,12.6,13.3,11,14.6][i];
 const spin=[0,.68,-1.25,.4,-.8,.1,1.4,0,-.45,.8,-1,.15][i];
 const line=delivery ? -delivery.aim*.00105 : [0,.057,-.052,.073,-.084,.025,.095,-.04,-.11,.11,-.07,0][i];
 const length=delivery ? [2.14,2.67,1.83][delivery.kind] : aim===null?[2.15,2.7,1.76,2.38,1.65,2.23,2.98,2.5,1.83,2.1,2.97,2.23][i]:2.16;
 const vz=delivery ? [11.6,10.25,14.25][delivery.kind] : aim===null?speed:12;
 const bend=delivery ? (delivery.kind===1 ? (line>0?-1.32:1.32) : 0) : aim===null?spin:0;
 const bounce=(13.5-length)/vz, arrive=bounce+length/(vz*.835), x0=.24;
 const vx=((aim===null?line:aim)-x0-.5*bend*arrive*arrive-.05*bend*(arrive-bounce))/arrive;
 return {n,vz,bend,x0,vx,vy:(R-2.03)/bounce+4.905*bounce,arrive,bounce,length,
  name:delivery?['Medium','Spin','Quick'][delivery.kind]:Math.abs(spin)>.75?'Spin':speed>=13?'Quick':'Medium'};
}
// Exact ballistic segments before and after pitching.
export function incoming(d,t){
 const b=Math.min(t,d.bounce),s=t-b,up=(9.81*d.bounce-d.vy)*.39;
 return {x:d.x0+d.vx*t+.5*d.bend*t*t+.05*d.bend*s,
  y:s?R+s*(up-4.905*s):2.03+b*(d.vy-4.905*b),z:-13.5+d.vz*(b+.835*s)};
}
// The mesh and collision face share the same grip, blade slope and swing arc.
export function blade(d,t,shot){
 const delta=shot?t-shot[0]/hz:-1;
 const phase=clamp((delta-.145)*10,-1.3,1.94);
 const a=shot&&delta>=0?phase:-1.3+.065*Math.sin(t*5);
 const follow=Math.max(0,a),power=(shot?.[2]||0)/100;
 const x=.24*incoming(d,d.arrive).x+.03*Math.sin(2*a)+follow*(shot?.[1]||0)*.001;
 const y=.932+.12*Math.abs(a)+follow*.07*power,z=.025-.154*Math.sin(a);
 const yaw=(shot?.[1]||0)*.0033;
 return {x,y,z,a,yaw,tip:[x+.86*Math.sin(a)*Math.sin(yaw),y-.86*Math.cos(a),z-.86*Math.sin(a)*Math.cos(yaw)]};
}
function face(p,b){
 const v=(b.y-p.y)/Math.max(.1,Math.cos(b.a)),x=p.x-b.x-v*Math.sin(b.a)*Math.sin(b.yaw);
 return {gap:p.z-b.z+v*Math.sin(b.a)*Math.cos(b.yaw)-x*Math.tan(b.yaw),x,v};
}
export function plan(n,shot=null,aim=null,delivery=null){
 const d=pitch(n,aim,delivery),frames=[],field=marks.map(([x,z])=>({x,z})),events=[];
 let hit=null,why='',out=false,runs=0,ground=false,edge=false,by=-1,feedback='',finish=0;
 const save=(p,t)=>frames.push({...p,t,field:field.map(f=>({...f}))});
 const event=(k,t)=>events.push([k,t]);
 const result=()=>({d,shot,aim,frames,hit,out,runs,by,edge,why,events,feedback,finish});
 let p=incoming(d,0);save(p,0);event('pitch',d.bounce);
 for(let j=1;j<260;j++){
  const t=j*dt,q=incoming(d,t);
  if(shot&&aim===null&&t>=shot[0]/hz&&t<shot[0]/hz+.29){
   const a=face(p,blade(d,t-dt,shot)),b=face(q,blade(d,t,shot));
   if(a.gap<=0&&b.gap>=0){
    const f=-a.gap/(b.gap-a.gap||1),v=mix(a.v,b.v,f),x=mix(a.x,b.x,f);
    if(Math.abs(x)<.106&&v>=.16&&v<=.887){
     hit=t-dt+dt*f;p=incoming(d,hit);
     edge=Math.abs(x)>.075||v<.23||v>.84;
     save(p,hit);event(edge?'edge':'bat',hit);break;
    }
   }
  }
  if(p.z<.81&&q.z>=.81){
   const f=(.81-p.z)/(q.z-p.z),x=mix(p.x,q.x,f);
   out=mix(p.y,q.y,f)<=.745&&[-.085,0,.085].some(s=>Math.abs(x-s)<R+.015);
   why=out?'Bowled!':'Dot ball';finish=t;
   feedback=aim!==null?(out?'You won the bat!':x>0?'Aim further right':'Aim further left'):!shot?'No shot':shot[0]/hz+.145<d.arrive?'Too early':'Too late';
   if(out)event('wicket',t);
   save(q,t);return result();
  }
  save(q,t);p=q;
 }
 if(hit===null)throw Error('Delivery did not reach crease');
 const err=shot[0]/hz+.145-d.arrive,quality=clamp(1-Math.abs(err)/.21,.24,1);
 feedback=edge?'Outside edge':Math.abs(err)<.048?'Perfect timing':err<0?'Early':'Late';
 const power=shot[2]/100,angle=shot[1]/100*.82+err*1.6+(edge?Math.sign(p.x)*.35:0);
 const pace=(4.4+power*18.4)*(.48+.52*quality)*(edge?.58:1);
 const elevation=edge?.36:power<.34?-.28:power<.63?-.075:power*.81*quality;
 let vx=pace*Math.sin(angle)*Math.cos(elevation),vz=-pace*Math.cos(angle)*Math.cos(elevation),vy=pace*Math.sin(elevation);
 for(let j=1;j<=540;j++){
  const t=hit+j*dt;
  const q={x:p.x+vx*dt,y:p.y+vy*dt-4.905*dt*dt,z:p.z+vz*dt};
  let cross=Infinity;
  if(Math.abs(q.x)>=rope)cross=(Math.sign(q.x)*rope-p.x)/(q.x-p.x);
  if(q.z<=-end)cross=Math.min(cross,(-end-p.z)/(q.z-p.z));
  const bounce=q.y<R?(p.y-R)/(p.y-q.y):Infinity;
  for(let i=0;i<field.length;i++){
   const m=field[i],dx=q.x-m.x,dz=q.z-m.z,r=Math.hypot(dx,dz);
   const step=clamp((t-hit-.14)*11,0,3.54)*dt;
   if(r>0){m.x+=dx*Math.min(1,step/r);m.z+=dz*Math.min(1,step/r)}
   // Sweep the ball segment against the fielder's reach, including fast edges.
   const u=clamp(((m.x-p.x)*vx+(m.z-p.z)*vz)/(dt*(vx*vx+vz*vz)||1));
   const height=mix(p.y,q.y,u);
   if(u<cross&&height<2.06&&Math.hypot(m.x-mix(p.x,q.x,u),m.z-mix(p.z,q.z,u))<.53){
    by=i;out=!ground&&u<bounce;
    if(out){why='Caught!';event('catch',t)}
    break;
   }
  }
  if(by<0&&bounce<=cross&&bounce!==Infinity){
   ground=true;
   if(Math.abs(vy)>.7)event('bounce',t);
   q.y=R;vy=Math.abs(vy)*.46;
   if(vy<.29)vy=0;
   const drag=vy?.8:Math.exp(-1.25*dt);vx*=drag;vz*=drag;
  }else vy-=9.81*dt;
  if(by<0&&cross<=1){
   runs=ground?4:6;why=ground?'Four!':'Six!';event('rope',t);
  }
  save(q,t);p=q;
  if(by>=0||runs||Math.hypot(vx,vz)<.45||j===540){
   finish=t;
   if(!out&&!runs){runs=q.z<-10?2:q.z<-4?1:0;why=['Dot ball','One run','Two runs'][runs]}
   return result();
  }
 }
}
export function tally(plays){
 let score=0,lost=0;
 for(const [n,shot] of plays.entries()){
  if(lost>=3||n>=12)throw Error('Innings over');
  const r=plan(n,shot);score+=r.runs;if(r.out)lost++;
 }
 return {score,lost};
}
