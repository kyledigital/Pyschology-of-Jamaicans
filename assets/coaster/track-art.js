import {group,box,plane,ink,batch,quad} from '../probox3d/kit.js';
import {laneWidth} from '../probox3d/road.js';

// Near-field speed cues. A yellow chevron always points into a turn,
// while the alternating paint on the inside traces its racing line.
function bendBoard(dir){
 return ink('cart-bend-'+dir,256,192,c=>{
  c.fillStyle='#ffcb20';c.fillRect(0,0,256,192);
  c.lineWidth=7;c.strokeStyle='#182125';c.strokeRect(8,8,240,176);
  if(dir<0){c.translate(256,0);c.scale(-1,1)}
  for(const x of [25,119]){
   c.fillStyle='#162029';c.beginPath();c.moveTo(x,24);
   for(const [dx,y] of [[60,24],[110,96],[60,168],[0,168],[50,96]])c.lineTo(x+dx,y);
   c.closePath();c.fill()
  }
  c.fillStyle='#fff4ce';
  for(const x of [22,234]){c.beginPath();c.arc(x,96,5,0,Math.PI*2);c.fill()}
 },true)
}

function corner(root,road,bend,accent,phase){
 const {start,end,dir,angle}=bend,outer=-dir*5.94;
 const count=Math.ceil((end-start)/(Math.abs(angle)>100?11:16));
 for(let i=0;i<count;i++){
  const s=start+(i+phase)*(end-start)/count;
  const g=road.place(group(root),s,outer,.135);
  g.rotateY(dir*.48);
  box(g,0,.84,0,.106,1.74,.106,'#42494a');
  box(g,0,.48,0,.145,.25,.145,'!#ffdd42');
  box(g,0,1.63,0,1.64,1.24,.104,'#293338');
  plane(g,0,1.63,.055,1.63,1.22,bendBoard(dir));
 }
 const n=Math.ceil((end-start)/2.7);
 for(let i=0;i<n;i++){
  const s=start+(end-start)*i/n,t=start+(end-start)*(i+1)/n;
  const inner=dir*5.465,width=.32+.45*Math.sin(Math.PI*(i+.5)/n);
  road.patch(root,s,t,Math.min(inner,inner-width*dir),Math.max(inner,inner-width*dir),.023,.023,i%2?'#ffefca':accent,1,1.4);
  // A low retaining rail follows the raised outside edge, even on a bank.
  const side=-dir*5.74,p=(s,h)=>road.point(s,side,h);
  quad(root,[p(s,.64),p(t,.64),p(t,.94),p(s,.94)],i%2?'#fff4da':accent,dir<0);
  quad(root,[p(s,.94),p(t,.94),road.point(t,side-dir*.17,.94),road.point(s,side-dir*.17,.94)],'#f8d271',dir<0);
  const post=road.place(group(root),s,side-dir*.12,.14);
  box(post,0,.39,0,.125,.78,.13,'#494a46')
 }
}

// Build the deck from samples of the same road and take-off profile as
// the cart. This keeps the lip exactly aligned even on a downhill stretch.
function jump(root,road,{z,x,height,run}){
 const base=z-run,l=x*laneWidth,planks=24;
 const point=(s,u,y=0)=>road.point(s,l+u,.02+height*(s-base)/run+y);
 function strip(s,t,a,b,c,h=0){
  quad(root,[point(s,a,h),point(s,b,h),point(t,b,h),point(t,a,h)],c)
 }
 for(let i=0;i<planks;i++){
  const s=base+run*i/planks,t=base+run*(i+1)/planks;
  strip(s,t,-1.52,1.52,['#b76732','#cb783a','#c57035','#dd8746'][i%4]);
  strip(s,s+.021,-1.52,1.52,'#62361e',.007);
  for(const sign of [-1,1]){
   const u=sign*1.52;
   strip(s,t,u-.15,u+.15,(i>>1)%2?'!#ffce29':'#161b23',.022);
   quad(root,[road.point(s,l+u),road.point(t,l+u),point(t,u),point(s,u)],'#63351d',sign<0);
  }
 }
 for(let i=0;i<4;i++){
  const s=base+i*run/4+.22;
  for(const sign of [-1,1]){
   const a=1.19*sign;
   quad(root,[point(s,a,.022),point(s+.69,0,.022),point(s+1.46,0,.022),point(s+.77,a,.022)],'!#fff0a3',sign>0)
  }
 }
 for(const u of [-1.28,0,1.28]){
  const support=road.place(group(root),z-.09,l+u);
  box(support,0,height/2,0,.21,height,.18,'#7a4225')
 }
 const end=road.place(group(root),z,l);
 box(end,0,height-.11,0,3.04,.215,.125,'#915126')
}

export function trackArt(scene,road,layout){
 if(!layout)return;
 const root=group(scene),accent=layout.id==='coast'?'#008c91':'#e54823';
 // Offset each course's boards to leave room for the food signs in yard.js.
 for(const bend of layout.bends)corner(root,road,bend,accent,layout.id==='coast'?.55:.1);
 for(const ramp of layout.ramps)jump(root,road,ramp);
 return batch(root)
}
