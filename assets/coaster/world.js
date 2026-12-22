import {T,group,vec,PI,box,rod,ell,torus,soft,mix,clamp,ramp,batch,plane,label} from '../probox3d/kit.js';
import {track} from '../probox3d/road.js';
import {lighting} from '../probox3d/horizon.js';
import {villages} from '../probox3d/shops.js';
import {probox} from '../probox3d/motors.js';
import {vehicle} from '../probox3d/traffic.js';
import {rider} from '../probox3d/people.js';
import {crewCart} from './drivers.js';
import {paintKit} from './paints.js';
import {decodeLook,encodeLook} from './styles.mjs';
import {coaster} from './bus.js';
import {effects,medallion} from './effects.js';
import {friendCarts} from './friend-carts.js';
import {breakfast,roadside} from './yard.js';
import {racing} from './run.js';
import {layout} from './tracks.mjs';
import {trackArt} from './track-art.js';
export function world(canvas,r,quiet){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(54,1,.085,680);
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 let small=innerWidth<801||matchMedia('(pointer:coarse)').matches;
 const path=layout(r.route.id);
 const sky=lighting(scene,renderer,small),road=track(scene,false,path),town=villages(scene,road),place=road.place;
 sky.change(r.route,false);sky.sun.color.set('#ffe0ac');sky.skyFill.intensity=1.83;
 road.build(r);if(path)trackArt(scene,road,path);
 roadside(scene,place,r.route.id);
 function newCart(){
  const cart=crewCart(scene),paint=paintKit(cart);
  let last=-1;
  cart.dress=code=>{
   if(code===last)return;
   const {driver,paint:finish,number}=decodeLook(code);
   cart.chooseDriver(driver);paint(finish,number);
   last=code
  };
  return cart
 }
 const hero=racing?newCart():coaster(scene);
 const others=r.others.map((o,i)=>{
  const rival=newCart();
  const panel=rival.soloLabel=group(rival.base,0,1.95,0);
  plane(panel,0,0,0,1,.265,label(i?'BAMMY':'STUSH',i?'#aa3324':'#184990','#fff5cb',4,true));return rival
 });
 const riders=racing?[]:[1,2,3,4].map(i=>{const p=rider(i);scene.add(p.root);return p});
 const folks=Array.from({length:8},(_,i)=>{const p=rider(i%6);scene.add(p.root);return p});
 const signals=group(scene);
 for(let z=0;z<r.end+100;z+=90){
  const panel=group(signals);place(panel,z,0);
  for(const x of [-5.19,5.19])road.patch(panel.parent===signals?signals:scene,z,z+90,x,x+.087,.008,.008,'#fff2be',1,1.6)
 }
 batch(signals);
 const pool=Array.from({length:racing?0:8},(_,i)=>{
   const car=i===0?probox():null;
   if(car){car.design({paint:'#f8f4ec',plate:'PP 810'});car.pose({count:1});scene.add(car.root)}
   const o=car?.root||vehicle(i%3?'rival':'van',i);scene.add(o);return o
 });
 const fx=racing?effects(scene,r,place,quiet):null;
 const boxes=r.items.map(item=>{
  const g=group(scene),h=group(g,0,.83,0);place(g,item.z,item.x*3.38);
  torus(h,0,0,0,.63,.055,'!#ffd63f',24);
  if(item.kind==='Guard'||item.kind==='Pepper')medallion(h,item.kind);
  else if(item.breakfast)breakfast(h,item.kind);
  else if(item.kind==='Coconut'){
   ell(h,0,0,0,.36,.39,.35,'#83b440');ell(h,0,.32,0,.184,.08,.14,'#e1e057')
  }else{
   const yam=item.kind==='Yam';
   ell(h,0,.01,0,.214,.461,.21,yam?'#ce7b30':'#7f4d62').rotation.z=.48;
   for(let j=-2;j<=2;j++)rod(h,[-.1-j*.046,j*.094,.188],[.091-j*.046,j*.094+.08,.188],.018,yam?'#96502f':'#f5c5a0')
  }
  batch(h);soft(g,0,.028,0,1.24,1.24,.66);return {g,h}
 });
 const wake=group(scene);
 if(racing){
  for(const sign of [-1,1]){
   for(let j=0;j<3;j++){
    const x=sign*(.314+.065*j);
    rod(wake,[x,.19,1.24],[x+sign*.05,.05,2.62-j*.32],.041,['!#fff6a9','!#ffb915','!#fa5c16'][j],.002,6);
   }
  }
  batch(wake);
 }
 const coconut=ell(scene,0,0,0,.31,.35,.31,'#91b534');
 let ar=0,factor=1,slow=0,camX=r.x,transition=0,paceFov=0,friends;
 function size(){
  const w=innerWidth,h=innerHeight;ar=w/h;cam.aspect=ar;
  const scale=Math.min(devicePixelRatio,small?1.65:1.25,Math.sqrt((small?650000:1440000)/w/h))*factor;
  renderer.setSize(Math.round(w*scale),Math.round(h*scale),false)
 }
 size();addEventListener('resize',size);
 const frame=group(),eye=vec(),look=vec();
 function shadowKit(cart){
  const contacts=[];
  cart.base.updateMatrixWorld(true);
  cart.base.traverse(o=>{
   if(o.isMesh&&o.material?.transparent&&o.renderOrder===1&&cart.base.worldToLocal(o.getWorldPosition(vec())).y<.08)contacts.push(o)
  });
  const shade=soft(scene,0,0,0,2.02,3.32,.58,'#0e1019',3);
  shade.visible=false;
  return (z,x,h)=>{
   shade.visible=h>.02;
   for(const c of contacts)c.visible=!shade.visible;
   if(shade.visible){
    place(shade,z,x*3.38,.05);shade.rotateX(-PI/2);
    shade.scale.set(2.02+.1*h,3.32+.1*h,1);
   }
  }
 }
 function cartPose(cart,z,x,speed,t,steer=0,brake=0,impact=0,driver){
  if(driver){
   cart.ground??=shadowKit(cart);
   cart.ground(z,x,driver.air);
  }
  place(cart.base,z,x*3.38,.018+(driver?.air||0));
  cart.base.rotateY(-steer*.13-(driver?.slip||0)*.21);cart.base.rotateX(driver?.launchAngle||0);
  cart.pose({d:z,v:speed,steer,brake,impact,time:t,slide:steer},quiet,true,false,steer*.9)
 }
 function render(r,home,t,dt,view,showcase){
  if(!home&&dt>.044&&++slow>18&&factor>.65){factor*=.85;size();slow=0}
  road.display(r.z,false);town.render(r,false,false);
  const progress=r.hold?4.9-r.hold:0;
  const boarding=ramp(progress,0,.82)*ramp(progress,4.9,4.1),door=ramp(progress,.55,1.12)*ramp(progress,4.28,3.82);
  const intro=home?1:quiet?0:1-ramp(r.elapsed,0,1.38);
  const x=r.x*3.38*(racing?1:1-intro);
  if(racing){
   for(const cart of [hero,...others])cart.ground?.(0,0,0);
   wake.visible=!!r.burst||r.drift>.86;
   if(wake.visible){
    place(wake,r.z,r.x*3.38,.018+r.air);wake.rotateY(-clamp(r.vx*.3,-1,1)*.13-r.slip*.21);
    wake.rotateX(r.launchAngle);
    wake.scale.z=quiet?1:r.burst?1+.054*Math.sin(t*24):.84+.04*Math.sin(t*38);
   }
   if(r.online){
    const seats=[hero,...others];
    for(const o of [r,...r.others])seats[o.seat].dress(o.look);
    friends??=friendCarts(scene,[hero,...others],cartPose,place,quiet);
    friends.draw(r,t);
   }else{
    friends?.hide();
    const code=showcase?.look??r.look;
    hero.dress(code);
    const self=decodeLook(code);
    others.forEach((cart,i)=>cart.dress(encodeLook((self.driver+i+1)%4,(self.paint+i+1)%4,(self.number+12+i*35)%100)));
    cartPose(hero,r.z,r.x,r.speed,t,clamp(r.vx*.3,-1,1),+r.braking,r.impact,r);
    r.others.forEach((o,i)=>{others[i].base.visible=!home&&o.z-r.z>-3&&o.z-r.z<120;if(others[i].base.visible)cartPose(others[i],o.z,o.x,o.v,t,o.stun?Math.sin(t*15):0)});
   }
  }else{
   place(hero.base,r.z,x,.02);hero.base.rotateY(-clamp(Math.atan2(r.vx*3.38,Math.max(14,r.speed)),-.196,.196));
   hero.pose(r,door,quiet);
  }
  let n=0;
  for(const c of r.cars){
   if(home||c.z<r.z-7||c.z>r.z+154||n>=pool.length)continue;
   const o=pool[n++];o.visible=true;place(o,c.z,c.x*3.38,.02);if(c.v<0)o.rotateY(PI)
  }
  for(;n<pool.length;n++)pool[n].visible=false;
  riders.forEach((p,i)=>{
   const stop=i>>1,z=r.events[stop].z,j=i%2,d=z-r.z;
   const walk=(r.next===stop&&r.hold)?ramp(progress,.82+1.12*j,2.39+1.12*j):0;
   const o=p.root;o.visible=d<90&&d> -3&&stop>=r.next&&walk<.985;if(!o.visible)return;
   const u=ramp(walk,0,1);
   place(o,z+mix(.2-j*.84,1.055,u),mix(-5.97-j*.32,-3.91,u),.156+.62*ramp(walk,.6,1));
   o.rotateY(mix(.54,PI/2,ramp(17-d,0,17)));
   p.pose(t+i,{walk:Math.sin(walk*PI),distance:u*2.72,wave:!quiet&&d>4&&d<60&&!j?.92:0,crouch:ramp(walk,.6,.98)*.67})
  });
  folks.forEach((p,i)=>{
   const z=12+i*19+152*Math.floor((r.z+8-(12+i*19))/152+1);
   const side=i%2===0?-1:1;p.root.visible=!r.events.some(e=>Math.abs(e.z-z)<6);
   place(p.root,z,side*(6.37+.55*Math.sin(i*75)),.146);p.root.rotateY(-side*1.1);p.pose(quiet?0:t+i,{wave:i%3===1?.6:0})
  });
  boxes.forEach(({g,h},i)=>{const f=r.items[i];g.visible=!f.used&&f.z>r.z-6&&f.z<r.z+130;h.position.y=.88+(quiet?0:.12*Math.sin(3*t+i))});
  fx?.(r,t);
  coconut.visible=!!r.shot;
  if(r.shot){const u=r.shot.time/.68,o=r.shot.target;place(coconut,mix(r.z+1,o.z,u),mix(x,o.x*3.38,u),1+3.1*Math.sin(PI*u))}
  place(frame,r.z,0,.02);
  const phone=ar<.94,pace=r.speed/24;
  const grid=r.online?ramp(r.elapsed,3.65,1.42):0;
  transition=home?0:quiet||r.online?1:ramp(r.elapsed,0,1.38);
  camX=mix(camX,r.x,1-Math.exp(-dt*(racing?8:5.6)));const lateral=camX*3.38*(racing?1:1-intro);
  // Fit both outside drivers and their labels before moving into chase view.
  const chase=view?4.1:5.12;
  const lineUp=phone?Math.max(chase+4.25,Math.min(19,6.9/ar-1.9)):chase+1.35;
  const follow=racing?mix(chase,lineUp,grid):(view?8.7:10.83);
  const height=racing?(view?1.78:2.32)+grid*.89+r.air*.52:(view?3.06:4.24);
  const shift=phone?0:-.42;
  const f=phone?67:ar>2.12?51:54;
  const orbit=(1-transition)*(racing?2.19:phone?2.795:2.566)+(quiet?0:.047*Math.sin(t*.69)*(1-transition));
  const distance=mix(racing?(phone?6.51:5.05):(phone?13.85:10.57),follow+(phone?1.9:0),transition);
  eye.set((racing?lateral*(1-grid*.96):lateral)-Math.min(5.46+lateral,Math.sin(orbit)*distance),mix(racing?1.25:1.88,height+(phone?.82:0),transition)+Math.sin(transition*PI)*3.5,Math.cos(orbit)*distance);
  look.set(x*.86,mix(racing?.78:1.26,racing?.93:1.41,transition),-transition*(racing?4.3:6.3));
  if(boarding){
   eye.lerp(vec(x-4.02,1.628,phone?3.17:2.38),boarding);
   look.lerp(vec(x-1.04,1.23,-.94),boarding)
  }
  if(showcase){
   const portrait=ar<=1;
   const distance=portrait?Math.max(5.6,3.35/ar):Math.max(4.44,8.64/ar);
   // Use a longer lens in narrow windows so the cart stays on the street.
   const reach=Math.min(5.22,distance);
   eye.set(-Math.sin(showcase.angle)*reach,1.34+.22*Math.cos(showcase.angle),Math.cos(showcase.angle)*reach);
   look.set(0,.83,0);
  }
  cam.position.copy(eye.applyQuaternion(frame.quaternion).add(frame.position));
  look.applyQuaternion(frame.quaternion).add(frame.position);
  if(racing){
   // The aim point previews the apex but keeps the cart low in frame.
   look.lerp(vec(...path.point(r.z+7.5,x*(.84-grid*.84),.63+r.air*.48)),transition*.64);
   if(grid)look.lerp(vec(...path.point(r.z+4,0,.8)),grid);
   const aimFov=quiet?6:clamp(r.speed/34,0,1)*(small?5:8)+(r.burst?small?3:6:0);
   paceFov=mix(paceFov,aimFov,1-Math.exp(-dt*4.6));
  }
  cam.lookAt(look);
  cam.fov=mix(phone?57:39,f+(racing?paceFov:quiet?0:pace*(small?2:5)),transition)+boarding*(phone?3:9);
  if(!quiet)cam.rotateZ(-r.roll*.14+(small?.002:.008)*r.impact*Math.sin(t*40));
  cam.updateProjectionMatrix();cam.projectionMatrix.elements[8]=shift*(1-transition);cam.projectionMatrix.elements[9]=(phone?-.32:.045)*(1-transition)+transition*(phone?.043:0);
  if(showcase){
   const portrait=ar<=1;
   const space=portrait?.91:Math.min(.5,.47+(ar-1)*.04);
   cam.fov=clamp(360/PI*Math.atan(1.68/(space*ar*Math.hypot(eye.x,eye.z))),34,78);
   cam.updateProjectionMatrix();
   cam.projectionMatrix.elements[8]=portrait?0:innerWidth<950?-.487:-.438;
   cam.projectionMatrix.elements[9]=portrait?-.57:0;
  }
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  sky.position(cam,hero.base,t,home||boarding>.3,quiet);
  renderer.render(scene,cam)
 }
 return render
}
