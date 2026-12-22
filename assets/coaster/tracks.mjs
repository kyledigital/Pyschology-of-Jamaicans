// Fictional courses. Chainage is in metres along the path, independent of
// world Z. Each turn has an entry, constant radius arc and eased exit.
const routes={
 hills:{
  length:1210,
  turns:[
   [48,113,-61,'Coffee Bend'],
   [142,234,126,'Breadfruit Switchback'],
   [275,365,-122,'Old Quarry'],
   [388,443,65,'Market Cut'],
   [521,611,95,'Bamboo Sweep'],
   [633,736,-141,'Red Dirt Hairpin'],
   [751,811,69,'Citrus Row'],
   [891,978,-111,'Yam Bank'],
   [991,1069,96,'Stone Wall'],
   [1090,1153,-53,'Last Shop']
  ],
  heights:[[0,0],[64,1],[216,-15],[286,-10],[398,-23],[475,-17],[580,-31],[658,-28],[762,-42],[843,-35],[979,-53],[1062,-49],[1190,-65]],
  jumps:[[468,-1],[846,1]]
 },
 coast:{
  length:1390,
  turns:[
   [55,146,67,'Pier Sweep'],
   [169,270,-108,'Sea Grape Bay'],
   [305,383,52,'Fisherman’s Wharf'],
   [452,563,-82,'Reef Point'],
   [590,695,126,'Sugar Wharf'],
   [706,761,-58,'Rum Barrel'],
   [802,877,-66,'Sea Wall'],
   [968,1054,104,'Old Jetty'],
   [1094,1177,49,'Palm Walk'],
   [1204,1320,-90,'Lighthouse Bend']
  ],
  heights:[[0,0],[72,1.6],[186,-.7],[272,7.4],[362,1],[411,3.4],[503,-.4],[612,4.1],[734,0],[833,6.4],[922,1],[1022,3.6],[1120,-.8],[1208,5.5],[1374,0]],
  jumps:[[408,1],[902,-1]]
 }
};
const cache=new Map(),rad=Math.PI/180;
const {sin,cos,min,max,abs}=Math;
function smooth(t){t=min(1,max(0,t));return t*t*(3-2*t)}
function build(id){
 const {turns,heights,jumps,length}=routes[id];
 const bends=turns.map(([start,end,angle,name])=>({start,end,angle,dir:Math.sign(angle),name}));
 const ramps=jumps.map(([z,x])=>({z,x,height:.95,run:9}));
 const end=length+360;
 // Sample an arc-length table once. Its vertical and lateral derivatives
 // share the path used for the players, the scenery, the surface and map.
 const samples=[];
 let x=0,z=0,yaw=0;
 for(let s=0;s<=end;s++){
  let y=heights.at(-1)[1],dy=0,curve=0,bank=0;
  for(let i=1;i<heights.length;i++){
   const [b,high]=heights[i];
   if(s>b)continue;
   const [a,low]=heights[i-1],t=Math.PI*(s-a)/(b-a);
   y=low+(high-low)*(.5-.5*cos(t));dy=.5*(high-low)*sin(t)*Math.PI/(b-a);
   break
  }
  for(const turn of bends){
   const {start,end,angle}=turn;
   if(s<start-9||s>end+9)continue;
   const entry=12,peak=angle*rad/(end-start-entry);
   curve+=peak*smooth((s-start)/entry)*smooth((end-s)/entry);
   bank-=peak*4.25*smooth((s-start+9)/27)*smooth((end-s+9)/27);
  }
  const prev=samples[s-1];
  if(prev){
   yaw+=(prev.curve+curve)*.5;
   const a=(prev.yaw+yaw)*.5;
   x+=sin(a);z-=cos(a)
  }
  samples.push({x,y,z,yaw,dy,bank,curve})
 }
 function road(s){
  if(s<=0)return {x:0,y:0,z:-s,yaw:0,dx:0,dy:0,bank:0,curve:0};
  const k=min(Math.floor(s),end-1),a=samples[k],b=samples[k+1],t=s-k;
  const yaw=a.yaw+(b.yaw-a.yaw)*t;
  return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t,
   yaw,dx:sin(yaw),dy:a.dy+(b.dy-a.dy)*t,bank:a.bank+(b.bank-a.bank)*t,curve:a.curve+(b.curve-a.curve)*t}
 }
 function offset(a,l,h){
  // Keep the distant verge inside the smallest bend radius. Do not let
  // the original taxi game's 63 m-wide hillside fold back over the track.
  const d=Math.sign(l)*min(abs(l),30),banked=min(7,abs(d))*Math.sign(d);
  return [a.x+d*cos(a.yaw),a.y+h+banked*Math.tan(a.bank),a.z+d*sin(a.yaw)]
 }
 function point(s,l=0,h=0){return offset(road(s),l,h)}
 function place(o,s,l=0,h=0){
  const a=road(s);
  o.position.set(...offset(a,l,h));
  // Leave shops, poles and buildings plumb beyond the kerb.
  if(abs(l)>5.48)o.rotation.set(0,-a.yaw,0,'YXZ');
  else o.rotation.set(Math.atan(a.dy),-a.yaw,a.bank,'YXZ');
  return o
 }
 return {id,length,bends,ramps,point,place,road}
}
export function layout(id){
 if(!Object.hasOwn(routes,id))return null;
 if(!cache.has(id))cache.set(id,build(id));
 return cache.get(id)
}
