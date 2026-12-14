export const B=56;
export const meals=[
 ['KFC','Chicken box','#b81d2a',[1,1.5],[1.5,1]],
 ['Popeyes','Chicken sandwich','#c74215',[2,1.5],[2.5,2]],
 ['Roots Pot','Vegetarian ital stew','#13704d',[2.5,1],[2,.5]],
 ['Juici Patties','Vegetable patties','#aa411d',[1.5,0],[.5,1]],
 ['Burger King','Burger combo','#1f408c',[.5,2],[1,2.5]]
];
export const names=['Tash','Ricardo','Shan','Marlon','Neville'];
const {sin,cos,PI}=Math,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const grid=v=>Math.round(v/B)*B,offset=v=>Math.abs(v-grid(v));
export function spawn(idx){
  const [x,z]=meals[idx][3],[u,v]=meals[idx][4],h=x%1!==0;
  const a=h?(u>x?PI/2:-PI/2):(v<z?0:PI);
  return {x:x*B-19*sin(a)-2.5*cos(a),z:z*B+19*cos(a)-2.5*sin(a),a,v:0,lean:0,roll:0,lift:0,trick:0,time:0,
   idx:idx,picked:false,done:0,total:0,bonus:0,damage:0,cool:0,air:0,lock:false,age:0,tip:0,chain:0};
}
export function earn(s){
  const tip=Math.max(0,Math.round(190-s.age*3)-s.damage),fee=320+tip+s.bonus;
  s.total+=fee;s.done++;s.picked=false;
  return fee
}
export function drive(s,dt,held,pressed,traffic,say,tone){
 function bump(text){
  if(s.cool>0)return;
  s.cool=1.5;s.damage+=75;s.v*=.25;s.lift=s.air=s.trick=s.chain=0;s.lock=true;
  say(text+' · Tip -$75',.95);tone(135,28,.29,.15,'triangle')
 }
  s.time+=dt;s.age+=dt;s.cool-=dt;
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
  for(const c of traffic){
   const dx=Math.abs(c.x-s.x),dz=Math.abs(c.z-s.z);
   if((c.along?dx:dz)<2.35&&(c.along?dz:dx)<1.27&&v>1.2)bump('Traffic')
  }
  return d<=4.6&&s.lift<.05
}
// The original 16-car loop. Start at the seed after the scenery draws.
export function cars(){
 let seed=2974265720;
 return Array.from({length:16},(_,i)=>{
  const along=(i>>1)%2,dir=(i%2)*2-1;
  const speed=6.5+5*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  return {along,dir,fixed:(i>>2)*B+(along?-1:1)*dir*3.4,start:(i*43+19)%193-12,speed}
 })
}
export function position(v,t){
    const u=((v.start+v.dir*v.speed*t+17)%202+202)%202-17;
    v.x=v.along?u:v.fixed;v.z=v.along?v.fixed:u;
    return u
}
