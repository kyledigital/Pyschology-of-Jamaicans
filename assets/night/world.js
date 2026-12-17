import {T,group,mesh,round,box,ell,cyl,rod,torus,plane,profile,soft,glow,label,canvas,texture,vec,path,batch,rng,PI,sin,cos} from '../probox3d/kit.js';
import {palm,plant} from '../probox3d/greenery.js';
export const $=id=>document.getElementById(id);
export const scene=new T.Scene(),camera=new T.PerspectiveCamera(59,1,.06,140);
let renderer;
try{renderer=new T.WebGLRenderer({canvas:$('game'),antialias:true,powerPreference:'high-performance'})}catch{ $('intro').textContent='This game needs WebGL 2. Try another browser, or read the story below.';$('start').hidden=true;throw Error('WebGL unavailable')}
const rand=rng(122);
export function size(){camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<.7?72:57;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(1.7,devicePixelRatio,Math.sqrt(1800000/(innerWidth*innerHeight))));renderer.setSize(innerWidth,innerHeight,false)}
size();addEventListener('resize',size);
scene.fog=new T.FogExp2(0x244759,.034);
const sky=texture(canvas(1200,700,(c,w,h)=>{
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#04091d');g.addColorStop(.45,'#0e2450');g.addColorStop(.65,'#327f93');g.addColorStop(.85,'#eb9470');c.fillStyle=g;c.fillRect(0,0,w,h);
 for(let i=0;i<650;i++){c.fillStyle='rgba(255,244,213,'+rand()+')';c.fillRect(rand()*w,rand()*430,2,2)}
 for(let j=0;j<3;j++){c.beginPath();c.moveTo(0,700);for(let x=0;x<w;x+=9)c.lineTo(x,454+40*j+sin(x*.021+j)*31+cos(x*.041)*10+rand()*12);c.lineTo(w,700);c.fillStyle=['#27506b','#19374b','#122833'][j];c.fill()}
}));
const horizon=plane(scene,0,10,-80,268,158,new T.MeshBasicMaterial({map:sky,fog:false}));
const moon=mesh(scene,new T.CircleGeometry(3.8,48),new T.MeshBasicMaterial({color:'#ffeda4',fog:false}),0,13,-68);
const halo=glow(scene,0,13,-67,37,'#fff5a3',.6);halo.material.fog=false;
export function draw(x=0){horizon.position.x=x;moon.position.x=halo.position.x=x+(camera.aspect<.7?5:14);renderer.render(scene,camera)}
scene.add(new T.HemisphereLight(0xafdafb,0xb98b81,1.05));
export const rim=new T.DirectionalLight(0x91ebff,2.35);rim.position.set(7,10,-13);scene.add(rim);
export const torch=new T.PointLight(0xffad58,50,12);scene.add(torch);
export const add=(g,o,x,y,z,k=1)=>{g.add(o);o.position.set(x,y,z);o.scale.setScalar(k);return o};
const pole='#433539',tar='#151824';
export function greenery(g,i,x,z){const p=add(g,palm(i%3),x,-.1,z,.79+rand()*.43);p.rotation.y=rand()*6;for(let j=0;j<3;j++)add(g,plant(j),x+rand(),0,z+rand()*5-2,1.4)}
export function block(i){
 const g=group(scene),built=group(g),side=i%2?1:-1;
 for(const k of [-1,1]){
  box(built,k*6.45,-.13,0,6,.27,10.4,'#283e32');
  box(built,k*3.48,.07,0,.2,.18,10.4,'#7d8077');
  for(let n=0;n<4;n++)box(built,k*3.21,.014,n*2.5-3.75,.08,.015,1.9,'#ffe6ae');
  if(k===side&&i%3!==1){
   const home=group(built,k*6.6,0,0);home.rotation.y=-k*PI/2;
   const colour=['#ce6654','#2e998d','#d78628','#5191bd'][i%4];
   box(home,0,1.53,0,5.6,3,3.4,colour);
   for(let t=-1;t<=1;t++){
    box(home,t*1.75,1.42,1.71,1.42,2.5,.1,'#133336');
    for(let n=0;n<11;n++)box(home,t*1.75,.28+n*.22,1.78,1.35,.20,.09,t===0?'#164758':'#267470');
    cyl(home,t*2.6,1.5,2.53,.05,.05,3,'#eed3a1')
   }
   for(let j=-30;j<=30;j++)box(home,j*.1,3.25,.44,.097,.11+(j%2===0?.038:0),5.1,'#647d83').rotation.x=.16;
   box(home,0,2.74,2.8,5.98,.6,.09,'#a34027');
   plane(home,0,2.74,2.86,4.3,.53,label(['ONE STOP • GROCERIES','HOT PATTIES','JERK CENTRE','MANGO WALK  BAR'][i%4],'#912c1f','#ffed98',8,true));
   for(const s of [-1,1])box(home,s*1.55,2.36,2.78,1.8,.055,.07,'!#ffd07d');
   for(let j=0;j<4;j++){box(home,-3.15+j*.04,.17+j*.3,2,.58,.26,.52,'#814021')}
  }else{
   for(let j=-3;j<4;j++)box(built,k*4,.45,j*1.42,.32,.94+rand()*.5,1.39,i%2?'#ab714a':'#8a928a');
   greenery(g,i,k*5.2,0);greenery(g,i+1,k*8,3);
  }
 }
 const x=side*3.82;
 cyl(built,x,2.76,3,.076,.119,5.65,pole);box(built,x,5.2,3,1.5,.13,.12,pole);
 rod(built,[x,3.9,3],[x*.56,4.55,3],.055,tar);box(built,x*.55,4.52,3,.69,.12,.29,tar);box(built,x*.55,4.45,3,.6,.06,.255,'!#fff2b8');
 glow(g,x*.55,4.36,3,4.8,'#ffbc62',1);
 soft(g,x*.51,.036,3,6.2,9,.53,'#ffa644');soft(g,x*.54,.039,3,1,7,.24,'#fff190');
 for(let j=0;j<3;j++)path(built,[[x+j*.33,5.3,3],[x+j*.33,4.9,-7],[x+j*.33,5.3,-17]],.018,tar,4);
 for(let j=0;j<22;j++)box(built,rand()*34-17,1.7+rand()*4,-30-5*rand(),.15,.13,.1,'!#ffb258');
 batch(built);return g
}
export function asphalt(){
 const map=new T.TextureLoader().load('/assets/jelly3d/asphalt.webp');map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1,1.6);map.colorSpace=T.SRGBColorSpace;
 return new T.MeshPhongMaterial({map,color:0x8792ad,specular:0x60768b,shininess:24})
}
let audio;
export function tone(f,d=.17,a=.06,end=f,type='sine',delay=0){
 if(!audio||$('audio').getAttribute('aria-pressed')!=='true')return;
 const t=audio.currentTime+delay,v=audio.createOscillator(),gain=audio.createGain();v.type=type;v.frequency.setValueAtTime(f,t);v.frequency.exponentialRampToValueAtTime(end,t+d);gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(a,t+.008);gain.gain.exponentialRampToValueAtTime(.0001,t+d);v.connect(gain).connect(audio.destination);v.start(t);v.stop(t+d+.03)
}
$('audio').onclick=()=>{audio??=new AudioContext();audio.resume();const on=$('audio').getAttribute('aria-pressed')!=='true';$('audio').setAttribute('aria-pressed',String(on));$('audio').textContent=on?'Sound on':'Sound off';tone(450,.18,.05,820)};
export let motion=true;
islandMotion.bind($('motion'),v=>{motion=v;$('motion').textContent=v?'Motion on':'Motion off'});
export function save(id,score){try{const hi=Math.max(score,+localStorage.getItem(id)||0);localStorage.setItem(id,hi);return hi}catch{return score}}
