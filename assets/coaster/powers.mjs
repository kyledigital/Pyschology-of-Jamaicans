// Arcade house rules. Cooldowns and targets use game time rather than wall time.
export function raceKit(r,say){
 Object.assign(r,{reload:0,guard:0,alert:null,shots:0,defences:0,guardUses:0,pepper:0});
 const coast=r.route.id==='coast';
 const warnings=coast?[155,342,570,830,1090,1295]:[151,328,540,742,973,1140];
 const pads=coast?[[136,1],[328,-1],[543,1],[805,0],[1048,-1],[1312,0]]:[[132,-1],[323,1],[522,-1],[760,1],[984,-1],[1163,0]];
 r.pads=pads.map(([z,x])=>({z,x}));
 for(const [z,x] of [[207,0],[606,1],[coast?1125:1026,-1]])r.items.push({z,x,kind:'Guard'});
 for(const [z,x] of [[296,1],[705,-1],[coast?1217:912,0]])r.items.push({z,x,kind:'Pepper'});
 function fire(volley=false){
  if(!volley&&r.reload>0)return;
  if(r.online)return r.fling(volley);
  const riders=r.others.filter(o=>o.z<r.end).sort((a,b)=>Math.abs(a.z-r.z)-Math.abs(b.z-r.z));
  const target=riders.find(o=>o.z>r.z)||riders[0];
  if(!target)return;
  if(!volley)r.reload=4;
  const back=target.z<r.z;
  r.shot={target,time:0,volley,back};
  say(volley?'Double coconut!':back?'Back shot!':'Coconut away!','throw',.65)
 }
 function use(kind){
  switch(kind){
  case 'Coconut':fire(true);break;
  case 'Guard':r.guard=6;r.guardUses++;r.burst=6;say('Nanny’s Guard · Invincible!','guard');break;
  case 'Pepper':r.burst=r.pepper=2.6;say('Scotch bonnet · Hot stepper!','boost');break;
  case 'Yam':r.burst=3.4;say('Yam power!','boost');break;
  case 'Dasheen':r.shield=9;say('Dasheen shield · One hit','guard');break;
  }
 }
 function advance(dt){
  for(const k of ['guard','reload','pepper'])r[k]=Math.max(0,r[k]-dt);
  if(r.shot&&(r.shot.time+=dt)>=.68){
   const targets=r.shot.volley?r.others:[r.shot.target];
   for(const o of targets){
    o.stun=.8;o.v*=.74;
    if(o===r.alert?.source){r.alert=null;r.defences++}
   }
   r.shots+=targets.length;r.shot=null;
   say('Bap! Coconut reach first.','thud',.95);
  }
  if(!r.online&&r.z>=warnings[0]){
   warnings.shift();
   const source=r.others.filter(o=>!o.stun&&o.z<r.end).sort((a,b)=>Math.abs(a.z-r.z)-Math.abs(b.z-r.z))[0];
   if(source){r.alert={source,lane:r.lane,left:2.35};say('Mind di mango!','warning')}
  }
  if(r.alert&&(r.alert.left-=dt)<=0){
   const safe=r.air>1.42||Math.abs(r.x-r.alert.lane)>.48;
   if(safe||r.guard||r.shield){
    if(!safe&&!r.guard)r.shield=0;
    r.defences++;say(safe?'Sweet dodge!':r.guard?'Nanny block it!':'Dasheen block it!','ding',1)
   }else{
    r.speed*=.69;r.impact=.32;say('Mango catch yuh!','thud',1)
   }
   r.alert=null;
  }
  for(const pad of r.pads)if(!pad.used&&r.z>=pad.z){
   pad.used=true;
   if(Math.abs(pad.x-r.x)<.45){r.burst=Math.max(r.burst,1.85);say('Wheel and come again!','boost',.86)}
  }
 }
 return {advance,fire,use}
}
