// Fixed 60 Hz. All distances are game metres. The race routes are stylised.
window.TaxiRun=(()=>{
 const {min,max,abs,sin,cos,round,sign,sqrt}=Math;
 const clamp=(x,l,h)=>min(h,max(l,x));
 const approach=(x,t,d)=>x+clamp(t-x,-d,d);
 const kingston={id:'kingston',from:'Half-Way Tree',to:'Red Hills Road',length:2400,fare:150};
 // Bend amplitude, wavelength scale, hill amplitude, phase, traffic spacing,
 // police checkpoints as fractions of the run with their posted game speed.
 const plans={
  kingston:[17,96,2.6,0,89,[[.12,50],[.705,60]]],
  coast:[26,132,3,.7,103,[[.13,60],[.48,70],[.74,60]]],
  hills:[23,71,10,1.4,125,[[.13,50],[.48,50],[.71,40]]],
  west:[31,116,5,3.1,99,[[.125,60],[.48,50],[.71,60]]],
  east:[25,86,6.7,2.3,113,[[.12,50],[.485,60],[.71,50]]]
 };
 // The centre line, its slope and curvature are shared by suspension, cornering and rendering.
 function alignment(id){
  const [a,b,h,p]=plans[id];
  return z=>{
   const m=z/b+p,n=z/(b*1.78)+p*2,v=z/94+p,u=z/47+p;
   return {
    x:a*(sin(m)+.74*sin(n)),y:h*(sin(v)+.15*sin(u)),
    dx:a/b*(cos(m)+.74/1.78*cos(n)),dy:h/94*(cos(v)+.3*cos(u)),
    curve:-a/(b*b)*(sin(m)+.74/1.78**2*sin(n))
   }
  }
 }
 function timetable(route){
  const late=route.id==='hills'||route.id==='east';
  const long=route.length>=3000;
  const positions=[
   [130,'pick',1],[352,'stop'],[472,'pick',late?3:2],[612,'pick',late?1:2,true],
   [785,'gas'],[915,'stop'],[1025,'pick',late?2:3],[1145,'pick',late?2:1],
   [1250,'link'],[1340,'stop'],[1440,'gas'],[1570,'pick',long?1:2],
   [1770,'pick',long?3:2],[1880,'stop'],[1970,'pick',3,true],
   [2070,'gas'],[2200,'pick',1],[2300,'link'],[2400,'finish']
  ];
  if(long)positions.push([395,'link']);
  if(route.id==='west')positions.push([560,'gas']);
  if(route.id==='coast')positions.push([1520,'link']);
  return positions.sort((a,b)=>a[0]-b[0]).map(([d,type,n,bill])=>({
   z:round(d*route.length/2400),type,n,bill,lane:type==='pick'?-1:type==='gas'||type==='link'?1:null
  }))
 }
 class Run{
  constructor(shift,signal,seed=Date.now(),route=kingston,taxi={}){
   this.signal=signal;
   this.rush=shift==='sunset';
   this.shift=shift;this.route=route;this.end=route.length;
   this.taxi={engine:0,brakes:0,economy:0,paint:'#f9f7ef',plate:'PP 876',...taxi};
   this.fare=route.fare+(this.rush?50:0);
   this.road=alignment(route.id);
   this.events=timetable(route);
   this.checks=plans[route.id][5].map(([part,limit])=>({z:round(part*this.end),limit}));
   this.pursuit=null;this.tickets=[];this.checkIndex=0;this.fines=0;this.clean=0;
   this.release();
   Object.assign(this,{z:0,lane:0,x:0,vx:0,follow:0,roll:0,pitch:0,speed:0,elapsed:0,flash:0,flashLane:1,flashX:1,gas:76,hold:0,express:0,cool:0,
    seats:3,bill:false,boarding:0,dropped:0,owed:0,loads:0,fares:0,paid:0,pumps:0,bonus:0,next:0,stuck:0,cars:[],braking:false,boosting:false,won:false,done:false,stalled:false});
   const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   const gap=plans[route.id][4]*(this.rush?.81:1);
   let last=0;
   for(let z=82;z<this.end-150;z+=gap){
    const wave=Math.floor(roll()*3)-1;
    const lane=z===82?1:wave===last?(last+2)%3-1:wave;
    last=lane;
    const speed=8+roll()*4;
    const kind=['car','van','truck','car'][Math.floor(roll()*4)];
    this.cars.push({z,lane,x:lane,speed,kind,id:this.cars.length});
    if(z>205&&roll()<(this.rush?.32:.16)){
     const other=(lane+2)%3-1;
     this.cars.push({z:z-13,lane:other,x:other,speed,kind:'car',id:this.cars.length})
    }
   }
   this.cars.unshift({z:48,lane:0,x:0,speed:10,kind:'van',id:79})
   // Separate from scheduled stops. The first two holes teach steering before
   // the trickier bends. Never cover a stop, a shortcut or a speed check.
   this.holes=[{z:68,lane:0}];this.holeIndex=0;this.impact=0;this.streak=0;this.dodgePay=0;this.hits=0;
   for(const d of [203,409,542,698,848,1087,1508,1640,1819,2135]){
    const z=round(d*this.end/2400);
    if(this.checks.some(c=>c.z-z<125&&c.z-z> -40))continue;
    if(this.events.some(e=>abs(e.z-z)<48||e.type==='link'&&e.z<z&&z-e.z<100))continue;
    const prev=this.holes.at(-1)?.lane;
    const lanes=[-1,0,1].filter(l=>l!==prev);
    this.holes.push({z,lane:this.holes.length===1?-1:lanes[Math.floor(roll()*lanes.length)]})
   }
  }
  get kph(){return round(this.speed*3.6)}
  get check(){return this.checks[this.checkIndex]}
  inspect(){
   const {z,limit}=this.check;
   this.checkIndex++;this.limiter=false;this.pursuit=null;
   const speed=this.kph;
   if(speed>limit){
    const amount=speed-limit>=20?450:250;
    this.fines+=amount;this.tickets.push({z,speed,limit,amount});
    this.say('Police',speed+' in a '+limit+' km/h zone. Ticket paid from fares.','Ticket −J$'+amount,'ticket')
   }else this.say('Patrol','Within the limit. '+speed+' of '+limit+' km/h.','Clear • '+speed+' km/h','clear')
  }
  bump(hole){
   if(abs(this.x-hole.lane)<.57){
    this.streak=0;this.hits++;
    this.impact=.42;this.speed*=.56;
    this.pitch=-.05;this.roll=this.x>0?-.055:.055;
    this.say('Road','Pothole! Speed cut.','','bump')
   }else if(++this.streak===3){
    this.dodgePay+=150;this.streak=0;
    this.say('Driver','Three dodges · +J$150','','combo')
   }
  }
  release(){this.brake=false;this.boost=false;this.brakeTap=0}
  pedal(){
   this.brake=true;this.brakeTap=.29;
   if(this.check&&this.check.z-this.z<125)this.limiter=true
  }
  get net(){return this.fares+100*this.loads+this.bonus+this.dodgePay+this.clean-this.paid-this.fines}
  get event(){return this.events[this.next]}
  say(who,msg,tip='',fx=''){this.signal({who,msg,tip,fx})}
  turn(d){
   if(this.done)return;
   const next=min(1,max(-1,this.lane+d));
   if(next===this.lane)return;
   if(!this.express&&this.cars.some(v=>v.lane===next&&v.z-this.z<6&&v.z-this.z>-6)){
    this.say('Traffic','Car alongside. Brake or boost to find a gap.');return
   }
   this.lane=next
  }
  vacate(car){
   const options=car.lane===0?[1,-1]:[0];
   for(const dir of options){
    if(!this.cars.some(v=>v!==car&&(v.lane===dir||abs(v.x-dir)<.64)&&abs(v.z-car.z)<13)){
     car.lane=dir;return true
    }
   }
   return false
  }
  horn(){
   if(this.cool>0||this.done)return;
   if(this.express){this.signal({fx:'horn'});return}
   this.cool=4;
   const car=this.cars.filter(v=>v.lane===this.lane&&v.z>this.z&&v.z-this.z<78).sort((a,b)=>a.z-b.z)[0];
   if(car&&this.vacate(car))this.say('Driver','“Respect, big man!” A gap opens up.','Clear lane','horn');
   else if(car)this.say('Driver','“Road tight!” Change lanes when you can.','','horn');
   else this.signal({fx:'horn'})
  }
  collect(){
   const credit=Number(this.bill);
   const money=this.fare*(this.seats-credit);
   this.fares+=money;this.dropped+=this.seats;this.owed+=credit;
   this.seats=0;this.bill=false;
   if(!money&&!credit)return;
   this.say('One stop',credit?'No change! One rider takes credit.':'“One stop, driver!” Fares collected.','+J$'+money,'coin')
  }
  visit(e){
   if(e.type==='finish'){
    this.collect();this.done=true;this.z=this.end;
    this.won=this.flash<this.end;
    if(!this.tickets.length)this.clean=200;
    if(this.won)this.bonus=500;
    this.release();return
   }
   if(e.type==='stop'){this.collect();return}
   if(e.lane!==this.lane||abs(this.x-e.lane)>.48){
    if(e.type==='gas')this.say('Fuel',this.bill?'Missed the pump. No change for that big bill.':'Passed the pump. Watch your fuel.');
    if(e.type==='pick')this.say('Stand','Missed that fare. Use the left lane for pickups.');
    return
   }
   if(e.type==='link'){
    this.express=2.5;
    this.say('Shortcut','“Mi know a short cut!” Free burst past the queue.','Link road!','link');
    return
   }
   this.speed=0;this.vx=0;this.stuck=0;this.boosting=false;
   if(e.type==='gas'){
    const broke=this.bill;this.bill=false;
    this.gas=min(100,this.gas+56);this.paid+=210;this.pumps++;this.hold=.87;
    this.say('Gas stop',broke?'Fuel up and change the thousand. Fare saved!':'Fuel on board. Time to catch Flash.','−J$210','pump');
   }else{
    this.hold=.44;
    const n=min(e.n,4-this.seats);this.seats+=n;this.boarding=n;this.bill||=!!e.bill;
    const full=this.seats===4;
    if(full)this.loads++;
    const call=this.bill?'“Driver, change a grand?” Take J$1,000 to the pump.':
     full?(this.loads%2?'“Full up! Forward!” Four aboard.':'“Driver, one stop by di shop!”'):
     this.seats===3?'“One and ready!” Just one empty seat.':
     '“'+this.route.to+'! Two more!” Two seats left.';
    this.say(this.bill||full&&this.loads%2===0?'Rider':'Stand',call,full?'Full load +J$100':'+'+n+' aboard','on')
   }
  }

  traffic(dt){
   // Move the front of each queue first. Slower vehicles hold up the line.
   this.cars.sort((a,b)=>a.z-b.z);
   const front=[Infinity,Infinity,Infinity],z=this.z;
   for(let i=this.cars.length-1;i>=0;i--){
    const v=this.cars[i],idx=v.lane+1;
    const cap=v.z<z-4&&abs(v.lane-this.x)<.6?min(z-7,front[idx]-12):front[idx]-12;
    v.z=max(v.z,min(cap,v.z+v.speed*dt));
    v.x=approach(v.x,v.lane,1.1*dt);
    front[idx]=v.z
   }
   if(this.flash<this.end){
    const end=this.end,pace=(this.rush?16.9:15.3)+(end-2400)/650;
    this.flash=min(end,this.flash+dt*(pace+sin(this.elapsed*.43)*2.9));
   }
   // Flash runs a separate race clock. Pick a clear line for his ghost car.
   const clear=l=>!(abs(this.flash-z)<12&&abs(this.x-l)<.72)&&!this.cars.some(v=>abs(v.z-this.flash)<14&&v.lane===l);
   if(!clear(this.flashLane))this.flashLane=[1,0,-1].find(clear)??this.flashLane;
   this.flashX=approach(this.flashX,this.flashLane,1.34*dt)
  }

  steer(dt,curve){
   // One input requests a lane. A damped steering servo follows it with finite tyre grip.
   const {x,speed}=this;
   const demand=(this.lane-x)*108-this.vx*17.8;
   const grip=clamp(14-abs(curve)*speed*speed*.29,10,14);
   const force=clamp(demand,-grip,grip);
   this.vx=clamp(this.vx+force*dt,-min(2.75,speed*.18),min(2.75,speed*.18));
   let side=x+this.vx*dt;
   if(!this.express&&this.cars.some(v=>abs(v.z-this.z)<5.7&&abs(v.x-side)<.59&&abs(v.x-side)<abs(v.x-x))){
    this.vx=0;side=x
   }
   this.x=clamp(side,-1,1);
   this.follow+=(this.x-this.follow)*dt*8.8;
   this.roll+=(clamp((force*3.5+curve*speed*speed)*.003,-.06,.06)-this.roll)*dt*7
  }
  step(dt){
   if(this.done)return;
   this.elapsed+=dt;this.impact=max(0,this.impact-dt);this.brakeTap=max(0,this.brakeTap-dt);this.cool=max(0,this.cool-dt);this.express=max(0,this.express-dt);
   const segment=this.road(this.z);
   this.steer(dt,segment.curve);
   this.traffic(dt);
   // Keep a short merge buffer while a link road rejoins a busy lane.
   if(this.express>0&&this.express<=dt&&this.cars.some(v=>abs(v.z-this.z)<6.8&&abs(v.x-this.x)<.68))this.express=.06;
   if(this.hold>0){
    this.hold=max(0,this.hold-dt);
    this.pitch*=.92;
    if(!this.hold)this.boarding=0;
    return
   }
   const {engine,brakes,economy}=this.taxi;
   const oldSpeed=this.speed;
   const curveSpeed=sqrt(3.85/max(abs(segment.curve),.0001));
   const top=30+engine*5/3.6,brakeForce=8.8*(1+brakes*.15);
   const braking=this.brake||this.brakeTap>0;
   let target=braking?0:this.express?35:this.boost?top:19.35;
   // Hill drag, load and drag at speed all cut into acceleration.
   const power=(8.8+engine*.74+(this.boost?1.5:0))*(1-.36*(this.speed/top)**2)-.13*this.seats-9.8*segment.dy;
   if(this.check&&this.check.z-this.z<125){
    if(braking)this.limiter=true;
    else if(this.boost)this.limiter=false;
    if(this.limiter)target=min(target,this.check.limit/3.6)
   }
   target=min(target,curveSpeed);
   const e=this.event;
   let service=false;
   if((e.type==='gas'||e.type==='pick')&&e.lane===this.lane){
    const targetStop=sqrt(max(.4,2*9.4*(e.z-this.z)));
    if(targetStop<target){target=targetStop;service=true}
   }
   let block=null,space=Infinity;
   if(!this.express){
    for(const car of this.cars){
     const gap=car.z-this.z;
     if(abs(car.x-this.x)>.61||gap<0||gap>=space)continue;
     block=car;space=gap
    }
    if(block){
     const safe=6.6+max(0,this.speed-block.speed)*.32;
     const cap=sqrt(max(0,block.speed**2+2*10*(space-safe)));
     if(cap<target)target=cap;
    }
   }
   this.braking=target<this.speed-.1;
   this.boosting=!this.braking&&(!braking&&(this.express>0||this.boost));
   const accel=this.impact>.24?0:this.express?17:power;
   const decel=service?max(brakeForce,11):braking||this.limiter||block&&space<32?brakeForce:4.5;
   this.speed=approach(this.speed,target,dt*(this.braking?decel:accel));
   const blocked=block&&space<10&&this.speed>0;
   if(blocked){
    if(!this.stuck&&!this.brake)this.say('Traffic','Tap the horn or switch lanes to pass.','Jam!','slow');
    this.stuck+=dt;
    if(this.stuck>3.5&&this.vacate(block))this.stuck=0;
    this.boosting=false
   }else this.stuck=0;
   let delta=dt*(oldSpeed+this.speed)*.5;
   if(block&&space-delta<6.5){
    delta=max(0,space-6.5);this.speed=min(this.speed,block.speed);
    this.braking=true;this.boosting=false
   }
   this.pitch+=(clamp((this.speed-oldSpeed)/dt*.003,-.04,.035)-this.pitch)*dt*8;
   const old=this.gas;
   const burn=this.express?0:(this.braking?.028:.036+.026*(this.speed/30)**2+max(0,segment.dy)*.06)*(1-economy*.08);
   this.gas=max(0,this.gas-burn*delta);
   this.z+=delta;
   if(old>15&&this.gas<=15)this.say('Driver','Low gas! Ease off boost. Pumps on the right.','Low fuel','slow');
   if(!this.gas){this.stalled=this.done=true;this.release();return}
   const hole=this.holes[this.holeIndex];
   if(hole&&this.z>=hole.z){
    this.holeIndex++;this.bump(hole)
   }
   if(this.check){
    const distance=this.check.z-this.z;
    if(distance<123&&!this.check.alerted){
     this.check.alerted=true;
     this.say('Police','Speed check ahead. Brake to '+this.check.limit+' km/h or less.','','warning')
    }
    if(distance<125&&this.kph>this.check.limit&&!this.pursuit){
     this.pursuit={duration:3.8,left:3.8};
     this.signal({fx:'siren'})
    }
    if(this.pursuit)this.pursuit.left=max(0,this.pursuit.left-dt);
    if(distance<=0)this.inspect()
   }
   if(this.z>=e.z){this.next++;this.visit(e)}
  }
 }
 Run.end=2400;
 return Run
})();
