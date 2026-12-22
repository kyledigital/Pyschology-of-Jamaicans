import {group,box,plane,ink,flag,batch,rng,PI,shadow} from '../probox3d/kit.js';
import {rider} from '../probox3d/people.js';
import {vehicle} from '../probox3d/traffic.js';
import {slope} from './surface.js';

// Closed-course detail. Position in metres along the centreline, then offset from the kerb.
export function hillside(scene,place){
 const spectators=[],cars=[],r=rng(89);
 const black='#10292d',green='#086449';
 const banner=ink('pennant',256,128,c=>flag(c,0,0,256,128));
 const roadside=group(scene);
 // Spectators and route vehicles stay beyond the closed course.
 for(const [d,side,count] of [[14,-1,3],[91,-1,2],[142,-1,2],[195,-1,3],[266,1,3],[337,-1,2],[397,1,3],[529,-1,3],[589,1,2],[602,-1,3]]){
  const stand=place(roadside,group(),d,side*5.51,.092);
  slope(stand,d,side*5.51);
  box(stand,0,-.344,0,1.43,.76,6.4,'#bdad94');
  if(side===1){
   for(const z of [-3,0,3])box(stand,-.64,.52,z,.073,.998,.073,black);
   for(const y of [.38,.88])box(stand,-.64,y,0,.079,.058,6.02,green)
  }
  box(stand,0,1.73,-2.8,.053,3.52,.057,black);
  plane(stand,-.545*side,3.02,-2.8,1.05,.53,banner,-.35*side);
  for(let j=0;j<count;j++){
   const viewer=rider((spectators.length*3+1)%8);
   const at=d-1.21+j*1.1;
   place(scene,viewer.root,at,side*(5.5+r()*.37),.14,-side*(1.02+r()*.4),.92+r()*.17);
   spectators.push({...viewer,d:at})
  }
 }
 for(const d of [26,119,279,406,538,568]){
  const lot=place(scene,group(),d,7.96,.17);
  slope(lot,d,7.96);
  box(lot,0,-.25,0,5.11,.637,7.12,'#b78762');
  box(lot,0,.07,0,5.19,.11,7.31,'#c3b695');
  const van=vehicle(d===119||d===406?'car':'van',d%7);
  lot.add(van);van.position.set(-.25,.134,0);van.rotation.y=d%3===0?.11:PI-.26;
  cars.push({car:lot,d});
 }
 batch(roadside);shadow(roadside,false);
 return (at,t,quiet)=>{
  for(const {car,d} of cars)car.visible=d>at-12&&d<at+63;
  for(const s of spectators){
   s.root.visible=s.d>at-8&&s.d<at+39;
   if(s.root.visible)s.pose(quiet?0:t+s.d,{wave:quiet?.26:1,look:.02})
  }
 }
}
