import {T,PI,TAU,abs,max,sin,cos,group,box,ell,plane,cyl,quad,rod,profile,ink,label,checkers,soft,shadow,batch,glow,clamp} from './kit.js';
const rubber='#171921',nose='#232c30',glass='#213442',alloy='#adbac0';
const palette=['#199f91','#bc3537','#edbe44','#335474','#8a9693','#a4c6cf','#f5f4e7','#6c7fb1'];
const cache=new Map();
const stripe=ink('traffic-cab',512,44,(a,w,h)=>checkers(a,0,0,w,h,24));
function build(kind,number){
 const p=group(),truck=kind==='truck',van=kind==='van',rival=kind==='rival',patrol=kind==='patrol',wagon=van||patrol||rival;
 const col=patrol?'#faf7e5':rival?'#ff650b':palette[number%palette.length];
 const w=truck?.99:van?.942:.866,L=truck?2.712:van?2.365:2.115,h=truck?2.68:van?2.23:wagon?1.55:1.437;
 const frontZ=truck?-1.903:van?-1.61:-1.268,backZ=truck?1.65:van?1.458:1.285;
 // Single bevelled hull. Glass is bounded by the A and D pillars.
 profile(p,[[.223,w*.947,L*.982],[.316,w,L],[.732,w*.993,L*.987],[.873,w*.948,L*.931]],truck?'#30353c':col,12,.254);
 const z1=truck?-2.49:van?-2.039:-1.104,z2=truck?-1.095:wagon?L*.972:1.441,t=truck?2.047:h;
 const top1=z1+(van?.441:truck?.203:.66),top2=z2-(wagon?.127:.565);
 profile(p,[[.827,w*.96,(z2-z1)/2,(z2+z1)/2],[t-.074,w*.825,(top2-top1)/2,(top2+top1)/2]],glass,12,.173);
 profile(p,[[t-.087,w*.85,(top2-top1)/2+.045,(top2+top1)/2],[t,w*.786,(top2-top1)/2,(top2+top1)/2]],col,12,.25);
 box(p,0,.383,L,.99*w*2,.146,.059,nose);box(p,0,.369,-L,w*1.93,.137,.066,nose);
 box(p,0,.575,-L,.726,.178,.047,rubber);
 const plateColor=rival||van?'#ac1620':'#e4e3d8';
 box(p,0,.574,L,.452,.127,.056,plateColor);
 for(let j=-2;j<=2;j++)box(p,j*.065,.574,L+.031,.038,.059,.006,rival||van?'#efebd3':'#202630');
 if(truck){
  box(p,0,1.665,.758,2.05,1.939,3.851,'#e7ddc6');
  for(let y=0;y<11;y++)box(p,0,.845+y*.167,2.693,1.941,.018,.024,'#afa99c');
  const sign=label(number%2?'YARD FRESH':'ISLAND ICE',number%2?'#19685a':'#2b57a6','#fff3d4',3.8);
  plane(p,0,1.92,2.712,1.79,.483,sign);
  box(p,0,1.67,2.704,.052,1.83,.044,rubber)
 }
 for(const s of [-1,1]){
  for(const z of [frontZ,backZ]){
   const r=truck?.342:.298;
   const wheel=cyl(p,s*w*.894,r,z,r,r,.207,rubber,16);wheel.rotation.z=PI/2;
   cyl(p,s*(w*.894+.108),r,z,r*.629,r*.629,.025,alloy,12).rotation.z=PI/2;
   cyl(p,s*(w*.894+.126),r,z,r*.328,r*.328,.018,nose,11).rotation.z=PI/2
  }
  for(const f of [0,.5,1]){
   const z=z1+(z2-z1)*f,top=top1+(top2-top1)*f;
   rod(p,[w*.931*s,.81,z*.95],[w*.819*s,t-.036,top*.952],.052,col,.05,5)
  }
  box(p,w*.969*s,.99,z1+.31,.208,.112,.148,nose);
  box(p,w*.765*s,.644,L*.989,.306,.218,.067,'!#b61822');
  box(p,w*.765*s,.691,L*1.005,.27,.057,.017,'!#ff994d');
  box(p,w*.708*s,.664,-L*.983,.377,.186,.103,'!#fce7be');
  if(truck){
   for(let i=0;i<8;i++)box(p,s*1.032,.917+i*.214,.751,.024,.032,3.812,'#b9b297');
   plane(p,s*1.051,1.686,.794,3.43,.9,label(number%2?'YARD FRESH':'ISLAND ICE',number%2?'#19685a':'#2b57a6','#fff3d4'),PI/2*s)
  }
  if(van||patrol||rival){
   if(van)box(p,s*w,.738,0,.018,.091,4.038,'#fac618');
   if(rival)plane(p,s*(w+.004),.722,.248,2.814,.107,stripe,PI/2*s);
   if(patrol)box(p,s*w,.73,0,.015,.145,3.635,'#28459f')
  }
 }
 if(van||rival||patrol){
  box(p,0,1.055,z2-.006,1.447,.054,.083,nose);
  box(p,0,t-.201,z2-.042,1.398,.043,.062,nose);
  if(!patrol)plane(p,0,t-.268,z2+.009,1.19,.212,label(rival?'FLASH':'ONE LOVE',rival?'#191923':'#25465b',rival?'#ffa315':'#ffecc1',5.5,true),0,-.12);
  if(rival){
   box(p,0,t+.071,0,.55,.142,.222,'!#ffc324');
   plane(p,0,t+.074,.116,.412,.126,label('TAXI','#ffce28','#17191b',3,true));
   box(p,0,.784,L*.977,1.6,.048,.074,rubber)
  }
  if(patrol){
   box(p,0,t+.051,0,1.06,.083,.163,rubber);
   for(const j of [-1,1])box(p,j*.243,t+.121,0,.48,.103,.161,j===1?'!#fe342f':'!#226dff');
   plane(p,0,.807,-L-.014,.79,.181,label('POLICE','#172459','#fff',4,true),PI);
  }
 }
 soft(p,0,.018,0,w*2.84,L*2.464,.72,'#10111a',4);
 return batch(p)
}
export function vehicle(kind,seed=0){
 const n=kind==='rival'||kind==='patrol'?0:Math.abs(seed)%palette.length,key=kind+n;
 if(!cache.has(key))cache.set(key,build(kind,n));
 return cache.get(key).clone()
}
export function traffic(scene,place){
 const active=new Map(),pool=new Map(),rival=vehicle('rival'),police=vehicle('patrol');
 scene.add(rival,police);
 const lamps=[glow(police,.261,1.713,-.12,2.71,'#ff1821',.92),glow(police,-.261,1.713,-.12,2.71,'#357bff',.96)];
 function render(r,intro,quiet,t,mirror){
  const s=r.z,visible=new Set();
  for(const obj of r.cars){
   const d=obj.z-s,k=obj.kind+(obj.id%8);
   if(intro||d< -70||d>217||d< -3&&!mirror)continue;
   if(r.express&&d<9&&d> -7&&abs(obj.x-r.x)<.66)continue;
   visible.add(obj.id);
   if(!active.has(obj.id)){
    const o=pool.get(k)?.pop()||vehicle(obj.kind,obj.id);active.set(obj.id,{o,k});scene.add(o)
   }
   const o=active.get(obj.id).o;
   place(o,obj.z,obj.x*3.38);o.rotateY(clamp((obj.x-obj.lane)*.45,-.235,.235));
   o.visible=true;
   if(d<1&&d> -8&&abs(obj.x-r.x)<.75)o.visible=false
  }
  for(const [id,{o,k}] of active)if(!visible.has(id)){
   active.delete(id);scene.remove(o);if(!pool.has(k))pool.set(k,[]);pool.get(k).push(o)
  }
  const d=r.flash-s;
  rival.visible=!intro&&d>= (mirror?-76:-3.3)&&d<202&&!(abs(d)<4.7&&abs(r.flashX-r.x)<.72)&&!r.cars.some(v=>abs(v.z-r.flash)<5.9&&abs(v.x-r.flashX)<.57);
  if(rival.visible){
   place(rival,r.flash,r.flashX*3.38);
   rival.rotateY(clamp((r.flashX-r.flashLane)*.4,-.24,.24))
  }
  police.visible=!intro&&!!r.pursuit&&mirror;
  if(police.visible){
   const time=3.8-r.pursuit.left;
   place(police,r.z-10.6-18*max(0,1-time*.47),r.x*3.15+sin(t)*.28);
   lamps[0].visible=quiet||sin(t*8)>.03;lamps[1].visible=quiet||!lamps[0].visible
  }
 }
 return {render}
}
