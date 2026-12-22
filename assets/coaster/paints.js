import {T,canvas,flag,plane,texture,PI,rng} from '../probox3d/kit.js';
import {paints} from './styles.mjs';

// A hand-painted sign on the three outer slats. The cargo, hardware
// and unpainted pine stay untouched. Pointer selection only updates pixels.
const shadows=['#102724','#54131b','#0b1d52','#300d40'];
const kits=paints.map(([name,bg,trim],i)=>[name.toUpperCase(),bg,trim,shadows[i]]);
const cream='#fff6d6';
function grain(c,w,h,n){
 const random=rng(913);
 for(let i=0;i<n;i++){
  const edge=i%5===0;
  const y=edge?(i%2?0:h)+(random()-.5)*16:h*random();
  c.fillStyle=edge?'#9761389e':i%2?'#fff9bf33':'#23131844';
  c.fillRect(random()*w,y,2+random()**3*w/6,random()*2+.4)
 }
}
function paintWood(m,tone){
 const {image}=m.map,c=image.getContext('2d'),{width:w,height:h}=image;
 c.fillStyle=tone;c.fillRect(0,0,w,h);grain(c,w,h,3500);
 c.fillStyle='#fff7de4a';c.fillRect(0,0,w,4);
 c.fillStyle='#19120f59';c.fillRect(0,h-6,w,6);
 m.map.needsUpdate=true
}
function sign(c,i,number){
 const [name,bg,trim,shadow]=kits[i];
 c.fillStyle=bg;c.fillRect(0,0,1024,192);
 function shape(colour,points){
  c.fillStyle=colour;c.beginPath();
  for(let p=0;p<points.length;p+=2)c.lineTo(points[p],points[p+1]);
  c.closePath();c.fill()
 }
 function ribbon(colour,thickness,y){
  c.strokeStyle=colour;c.lineWidth=thickness;c.beginPath();
  c.moveTo(-15,y);c.bezierCurveTo(44,y-150,119,y+52,237,y-60);
  c.lineTo(1090,y-60);c.stroke()
 }
 if(i===0){
  shape(shadow,[0,0,237,96,0,192]);
  for(const x of [0,73])shape(trim,[x-58,0,x+6,0,x+158,96,x+6,192,x-58,192,x+92,96])
 }else if(i===1){
  shape(shadow,[0,9,162,66,72,73,293,137,99,129,248,192,0,192]);
  shape(trim,[0,32,119,67,38,66,199,123,47,103,179,185,0,192]);
  shape(cream,[0,78,43,96,12,93,82,143,0,121])
 }else if(i===2){
  ribbon(shadow,68,195);ribbon(trim,36,195);ribbon(cream,10,164);
  ribbon(trim,19,110)
 }else{
  for(const [x,y,r] of [[53,95,85],[150,46,32],[134,157,24]]){
   const points=[];
   for(let a=0;a<10;a++){
    const u=a*PI/5-PI/2,d=a%2?r*.45:r;
    points.push(x+Math.cos(u)*d,y+Math.sin(u)*d)
   }
   shape(r>40?trim:cream,points)
  }
 }
 shape(trim,[853,0,1024,0,1024,192,790,192]);
 shape(shadow,[811,0,834,0,772,192,749,192]);
 c.save();c.transform(1,0,-.19,1,16,0);
 c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
 // Leave the joins between words and digits over the steel struts.
 c.font='900 155px ANHead,Impact,sans-serif';
 c.lineWidth=15;c.strokeStyle=shadow;c.fillStyle=cream;
 name.split(' ').forEach((word,n)=>{
  const x=n?671:338,width=n?242:290;
  c.strokeText(word,x,96,width);c.fillText(word,x,90,width)
 });
 c.fillStyle=shadow;c.font='900 183px ANHead,Impact,sans-serif';
 c.fillText(number[0],864,89,78);c.fillText(number[1],964,89,78);c.restore();
 grain(c,1024,192,2150);
 for(const y of [0,64,128]){
  c.fillStyle='#140d187a';c.fillRect(0,y,1024,2);
  c.fillStyle='#fffbe438';c.fillRect(0,y+2,1024,2)
 }
}
function plate(c,i,number){
 const [,bg,trim,shadow]=kits[i];
 c.fillStyle=shadow;c.fillRect(0,0,512,208);
 c.fillStyle=bg;c.fillRect(8,8,496,192);
 c.strokeStyle=trim;c.lineWidth=10;c.strokeRect(11,11,490,186);
 c.fillStyle=shadow;c.fillRect(23,22,153,164);
 flag(c,32,32,135,68);
 c.textAlign='center';c.textBaseline='middle';c.fillStyle=cream;
 c.font='900 86px ANHead,Impact,sans-serif';c.fillText('JA',100,142,125);
 c.font='900 213px ANHead,Impact,sans-serif';c.fillText(number,332,103,302)
}
function enamel(w,h){
 const map=texture(canvas(w,h));
 return new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0x787878})
}
export function paintKit(cart){
 const {jade,gold,bed,tagBoard,strap}=cart.paintParts;
 const panels=enamel(1024,192),tag=enamel(512,208);
 for(const side of [-1,1])plane(bed,side*.464,.419,.13,1.517,.28,panels,side*PI/2);
 // Replace the original shared plate on this cart only.
 tagBoard.material=tag;
 tagBoard.scale.set(.424,.172,1);
 let last=-1,digits='';
 function choosePaint(index,number=7){
  const i=Number.isInteger(index)&&kits[index]?index:0;
  const value=String(Number.isInteger(number)&&number>=0&&number<100?number:7).padStart(2,'0');
  if(last===i&&digits===value)return;
  if(i!==last){
   strap.color.set(kits[i][2]);
   paintWood(jade,kits[i][1]);paintWood(gold,kits[i][2]);
  }
  sign(panels.map.image.getContext('2d'),i,value);
  plate(tag.map.image.getContext('2d'),i,value);
  panels.map.needsUpdate=tag.map.needsUpdate=true;
  last=i;digits=value
 }
 choosePaint(0);
 return choosePaint
}