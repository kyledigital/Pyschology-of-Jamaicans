import {T,group,box,rod,plane,ink,label,batch,shadow,torus,PI,TAU,sin,cos,rng} from '../probox3d/kit.js';
import {lighting} from '../probox3d/horizon.js';
import {vehicle} from '../probox3d/traffic.js';
import {house,facade,stall,utility} from '../probox3d/shops.js';
import {palm,spreading} from '../probox3d/greenery.js';
import {rider} from '../probox3d/people.js';
export const B=56;
export const meals=[
 ['KFC','Chicken box','#b81d2a',[1,1.5],[1.5,1]],
 ['Popeyes','Chicken sandwich','#c74215',[2,1.5],[2.5,2]],
 ['Roots Pot','Vegetarian ital stew','#13704d',[2.5,1],[2,.5]],
 ['Juici Patties','Vegetable patties','#aa411d',[1.5,0],[.5,1]],
 ['Burger King','Burger combo','#1f408c',[.5,2],[1,2.5]]
];
export const names=['Tash','Ricardo','Shan','Marlon','Neville'];
const cream='#fff1be';
function pavement(scene){
 const g=group(scene),r=rng(393);
 const tar=ink('tar',512,512,(c,w,h)=>{
  c.fillStyle='#505362';c.fillRect(0,0,w,h);
  for(let i=0;i<20000;i++){c.fillStyle=i%2?'#21162c38':'#fff4c228';c.fillRect(w*r(),h*r(),r()*2,r()*2)}
 });
 tar.map.wrapS=tar.map.wrapT=T.RepeatWrapping;tar.map.repeat.set(30,30);
 plane(g,84,0,84,420,420,tar,0,-PI/2);
 for(let i=-1;i<4;i++)for(let j=-1;j<4;j++){
  const b=group(g,(i+.5)*B,0,(j+.5)*B);
  box(b,0,.045,0,40,.18,40,'#b9af9b');
  for(let a=0;a<4;a++){
   const side=group(b);side.rotation.y=a*PI/2;
   box(side,0,.014,20.6,39,.02,.12,cream);
   for(let k=0;k<10;k++)box(side,-18+k*4,.093,20,4,.165,.14,k%2?'#403e45':cream);
   if(a%2===0)for(let k=0;k<7;k++)box(side,-18+k*6,.008,28,3,.014,.15,'#f7c34b');
   for(let k=0;k<6;k++)box(side,-19,.011,21.5+k*1.13,1.65,.012,.55,'#eee0c4')
  }
 }
 batch(g);shadow(g,false,true)
}
export function streets({scene,cam,renderer}){
 const lights=lighting(scene,renderer,true);
 lights.change({id:'kingston',no:1},false);lights.sun.shadow.mapSize.set(1024,1024);
 pavement(scene);
 const sections=[],r=rng(98),friends=[],traffic=[];
 // Each block is culled as a whole beyond the fog line.
 for(let i=-1;i<4;i++)for(let j=-1;j<4;j++){
  const b=group(scene,(i+.5)*B,0,(j+.5)*B);sections.push(b);
  for(let k=0;k<4;k++){
   const side=group(b);side.rotation.y=k*PI/2;
   const x=i+.5+sin(k*PI/2)*.5,z=j+.5+cos(k*PI/2)*.5;
   if(x<0||x>3||z<0||z>3)continue;
   const idx=(k===0||k===1)?meals.findIndex(v=>v[3][0]===x&&v[3][1]===z):-1;
   for(let u=-1;u<=1;u++){
    const isShop=u===0&&idx!==-1;
    const obj=isShop?facade(idx,false):r()<.47?house(0|r()*5,false):facade(0|r()*7,false);
    side.add(obj);obj.position.set(u*8.42,.13,15.4);
    if(isShop){
     const [name,meal,col]=meals[idx];
     box(side,0,3.72,17.4,8.46,1.85,.16,col);
     plane(side,0,3.85,17.51,8.27,1.34,label(name.toUpperCase(),col,'#fff9e9',5,true));
     box(side,0,2.92,17.51,8.36,.083,.08,'#ffc631');
     box(side,0,4.52,17.51,8.36,.083,.08,'#ffc631')
    }
   }
   const tree=r()>.28?palm(0|r()*3):spreading(0|r()*2);side.add(tree);tree.position.set(-14,.12,16);
   if(r()<.34){const shop=stall(0);side.add(shop);shop.position.set(13,.12,17)}
   if(k===1||k===0){
    rod(side,[15,0,18],[15,8.45,18],.107,'#594239');
    rod(side,[15,8,18],[15,8,21],.062,'#332d2a');
    for(let n=0;n<2;n++)for(let q=0;q<4;q++){
     const p=m=>[15-14*m,8-.195*m*(4-m),18.5+n*1.9];
     rod(side,p(q),p(q+1),.022,'#201a24')
    }
   }
  }
  shadow(b,true)
 }
 meals.forEach((m,i)=>{
  const [x,z]=m[4],h=x%1!==0,f=rider(i);
  scene.add(f.root);f.root.position.set(x*B-(h?0:8.8),.154,z*B-(h?8.8:0));
  f.root.rotation.y=h?0:PI/2;friends.push(f);shadow(f.root,true)
 });
 // Keep opposing streams on their left. Offset each row so traffic leaves gaps.
 for(let row=0;row<4;row++)for(let along=0;along<2;along++)for(const dir of [-1,1]){
  const i=traffic.length,car=vehicle(i%5===3?'van':'car',i+3);
  scene.add(car);shadow(car,true);
  car.rotation.y=along?-dir*PI/2:dir>0?PI:0;
  const fixed=row*B+(along?-1:1)*dir*3.4;
  const start=(i*43+19)%193-12;
  traffic.push({car,along,dir,fixed,start,speed:6.5+r()*5})
 }
 const target=group(scene),gold='!#ffde22';
 torus(target,0,.058,0,4.42,.108,gold,56).rotation.x=PI/2;
 torus(target,0,.05,0,4.05,.036,'!#fff6cd',56).rotation.x=PI/2;
 const banner=group(target);
 const board=plane(banner,0,0,0,5,1.24,label('PICK UP','#ffe133','#0c1725',4,true));
 const pick=board.material,drop=label('DELIVER','#0a6347','#ffffff',4,true);
 const trail=Array.from({length:53},()=>{const dot=box(scene,0,.044,0,.55,.045,.55,gold);dot.rotation.y=.785;return dot});
 return {
  traffic,
  move(t){
   for(const v of traffic){
    const u=((v.start+v.dir*v.speed*t+17)%202+202)%202-17;
    v.x=v.along?u:v.fixed;v.z=v.along?v.fixed:u;
    v.car.position.set(v.x,0,v.z);v.car.visible=u>=-10&&u<=178
   }
  },
  update(t,s,bike,route,quiet){
   for(const b of sections)b.visible=b.position.distanceTo(cam.position)<108;
   friends.forEach((f,i)=>{f.root.visible=f.root.position.distanceTo(cam.position)<42;if(f.root.visible)f.pose(t,{wave:s.picked&&s.idx===i?1:0})});
   lights.position(cam,bike,t,false,quiet);
   const [x,z]=route.at(-1);target.position.set(x,0,z);
   board.material=s.picked?drop:pick;banner.rotation.y=Math.atan2(cam.position.x-x,cam.position.z-z);
   banner.position.y=4.5+sin(t*2)*.16;
   let j=0;
   for(let i=1;i<route.length;i++){
    const [a,b]=route[i-1],dx=route[i][0]-a,dz=route[i][1]-b,d=Math.hypot(dx,dz);
    for(let n=1;n<d&&j<trail.length;n+=3.65){
     const dot=trail[j++];dot.position.set(a+n*dx/d,.042,b+n*dz/d);dot.visible=true
    }
   }
   while(j<trail.length)trail[j++].visible=false
  }
 }
}
