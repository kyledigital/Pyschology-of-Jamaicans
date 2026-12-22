import {layout} from './tracks.mjs';

// Project the same centreline used by the cart. Rotate long routes so the
// finish is on the right and cache the static stroke for the whole race.
export function routeMap(canvas,id,colours){
 const path=layout(id),ctx=canvas.getContext('2d');
 const pts=Array.from({length:path.length+1},(_,s)=>{
  const [x,,z]=path.point(s);return [-z,x]
 });
 const extent=i=>{const data=pts.map(p=>p[i]);return [Math.min(...data),Math.max(...data)]};
 const [l,r]=extent(0),[t,b]=extent(1);
 const scale=Math.min(280/(r-l),174/(b-t));
 const dots=pts.map(([x,y])=>[176+(x-(l+r)/2)*scale,120+(y-(t+b)/2)*scale]);
 const curve=new Path2D();
 dots.forEach(([x,y],i)=>{if(i%4===0)curve.lineTo(x,y)});
 const dot=(ctx,x,y,r,colour,border,w)=>{
  ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);
  ctx.fillStyle=colour;ctx.fill();ctx.strokeStyle=border;ctx.lineWidth=w;ctx.stroke();
 };
 const plate=document.createElement('canvas');plate.width=360;plate.height=240;
 const bg=plate.getContext('2d');bg.lineCap=bg.lineJoin='round';
 for(const [size,colour] of [[23,'#082629'],[12,'#fff4ce']]){
  bg.lineWidth=size;bg.strokeStyle=colour;bg.stroke(curve)
 }
 for(const {z} of path.ramps)dot(bg,...dots[z],8,'#7cefc9','#062429',4);
 const [x,y]=dots.at(-1);
 bg.fillStyle='#fff4ce';bg.fillRect(x-2,y-31,5,31);
 for(let a=0;a<3;a++)for(let h=0;h<2;h++){
  bg.fillStyle=(a+h)%2?'#ffffff':'#071717';bg.fillRect(x+3+a*9,y-31+h*9,9,9);
 }
 return r=>{
  ctx.clearRect(0,0,360,240);ctx.drawImage(plate,0,0);
  const at=o=>dots[Math.min(path.length,Math.max(0,Math.round(o.z)))];
  ctx.beginPath();
  for(let s=0;s<Math.min(path.length,r.z);s+=5)ctx.lineTo(...dots[s]);
  ctx.strokeStyle='#ffd04a';ctx.lineWidth=11;ctx.lineCap='round';ctx.stroke();
  r.others.forEach((o,i)=>dot(ctx,...at(o),11,colours[o.seat??i+1],'#092529',4));
  dot(ctx,...at(r),16,colours[r.seat??0],'#052527',8);
  dot(ctx,...at(r),15,colours[r.seat??0],'white',5);
 }
}
