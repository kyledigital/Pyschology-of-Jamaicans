import {matchLens} from './lens.js';
import {T,group,vec,mesh,box,plane,cyl,ell,PI,clamp,mix,rng,shadow,batch,soft,rod,path,label,torus} from '../probox3d/kit.js';
import {facade,utility} from '../probox3d/shops.js';
import {neighbourhood,galvanize,verge,planting} from './yard.js';
import {skyline,houses} from './terrace.js';
import {plant,palm} from '../probox3d/greenery.js';
import {roster,player} from './squad.js';
import {rope,end,hz} from './innings.mjs';

const seed=rng(876),gold='#ffcf39',white='#fff4d8';
// Score lines of sight once per delivery so nobody steps across the catch.
const catchAngles=new WeakMap();
function catchEye(r){
 if(catchAngles.has(r))return catchAngles.get(r);
 const f=r.frames.at(-1),mates=f.field.filter((p,i)=>r.by!==i);
 mates.push({x:.89,z:-12.67},{x:-.455,z:.18});
 let best=-Infinity,pick;
 for(const dx of [-1.85,1.85,0,-2.8,2.8]){
  const x=clamp(f.x+dx,-3.97,3.97),z=Math.min(2,f.z+3.69);
  const u=x-f.x,v=z-f.z;
  let score=1-.03*Math.abs(u);
  for(const m of mates){
   const w=clamp(((m.x-f.x)*u+(m.z-f.z)*v)/(u*u+v*v));
   const d=Math.hypot(m.x-f.x-u*w,m.z-f.z-v*w);
   score-=Math.max(0,1.1-d)*(1+w);
  }
  if(score>best){best=score;pick=vec(x,1.79,z)}
 }
 catchAngles.set(r,pick);return pick;
}
async function street(scene,trees){
 const loader=new T.TextureLoader();
 const [asphalt,gravel,timber,bark]=await Promise.all(['asphalt','gravel','timber','bark'].map(async (k,i)=>{
  const map=await loader.loadAsync('/assets/jelly3d/'+k+'.webp');map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8;map.repeat.set(i===0?2:5,i>=2?1:10);
  return new T.MeshStandardMaterial({map,roughness:.94,color:i?'#d6b591':'#c1bdb5'});
 }));
 const [ridge,fronts,grove]=await Promise.all(['ridge','walls','grove'].map(async key=>{
  const tex=await loader.loadAsync(new URL(key+'.webp',import.meta.url).href);
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
 }));
 skyline(scene,ridge);
 const house=houses(fronts,gravel.map);
 const leaf=planting(grove),land=group(scene),spreading=neighbourhood(bark.map,leaf),fence=galvanize();
 // Asphalt and chalk share lane-space coordinates. Fine stone, worn patches,
 // dust around each crease and a damp rain channel break up the repeat.
 asphalt.bumpMap=asphalt.map;asphalt.bumpScale=.021;
 asphalt.map.repeat.set(2.74,15.5);
 asphalt.color.set('#b8b4ad');
 const litter=await loader.loadAsync('/assets/jelly3d/leaves.webp');
 litter.wrapS=litter.wrapT=T.RepeatWrapping;litter.colorSpace=T.SRGBColorSpace;litter.anisotropy=4;
 asphalt.onBeforeCompile=shader=>{
  shader.uniforms.sweep={value:litter};
  shader.vertexShader='varying vec2 road;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nroad=(modelMatrix*vec4(position,1.)).xz;');
  shader.fragmentShader='uniform sampler2D sweep;varying vec2 road;\n'+shader.fragmentShader.replace('#include <map_fragment>',[
   '#include <map_fragment>',
   'vec2 uv2=road*mat2(.109,.169,-.169,.109);',
   'float patches=texture2D(map,uv2).r;',
   'float side=smoothstep(3.76,4.61,abs(road.x)+patches*.85);',
   'vec3 dust=texture2D(sweep,road*.47).rgb;',
   'vec2 crease=vec2(road.x,min(abs(road.y-.42),abs(road.y+13.75)));',
   'float wear=exp(-dot(crease,crease)*.76);',
   'diffuseColor.rgb*=.83+clamp(patches*1.56,0.,.6);',
   'diffuseColor.rgb+=vec3(.102,.071,.048)*wear*(dust.r*3.9+.18);',
   'diffuseColor.rgb=mix(diffuseColor.rgb,dust,side)*(.99-.39*side);'
  ].join('\n')).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(.48+patches*1.51+.2*wear,.39,.98);');
 };
 function place(o,x,z,yaw=0,s=1){land.add(o);o.position.set(x,0,z);o.rotation.y=yaw;o.scale.setScalar(s);return o}
 plane(land,0,-.035,-8,60,80,gravel,0,-PI/2);
 plane(land,0,0,-8,8.96,65,asphalt,0,-PI/2);
 const chalk=new T.MeshLambertMaterial({color:0xfffbe8,transparent:true,opacity:.85,depthWrite:false});
 chalk.onBeforeCompile=shader=>{
  shader.uniforms.grit={value:asphalt.map};
  shader.vertexShader='varying vec2 scuff;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nscuff=(modelMatrix*vec4(position,1.)).xz;');
  shader.fragmentShader='uniform sampler2D grit;varying vec2 scuff;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.a*=smoothstep(.012,.135,texture2D(grit,scuff*.68).r);');
 };
 for(let s of [-1,1]){
  verge(land,s);
  box(land,s*rope,.009,-9,.088,.012,26,gold);
  for(let j=1;j<6;j++){
   const z=12-j*8.65;
   place(j===3&&s===-1?facade(0,false):j===4&&s===1?facade(3,false):house((j+s+2)%6,j===1&&s===1||j===4&&s<0),s*(8.81+seed()*.39),z,-s*PI/2);
   place(palm(j%3),s*(7.6+seed()*2),z+4,seed()*5,.82+seed()*.72);
   if(j%2===0){
    const tree=place(spreading(j%3,true),s*5.68,z-2.28,seed()*PI,j===4?.91:1.08);trees.push(tree);

   }
   if((s>0?j===3||j===1:j===2||j===4)){
    fence(land,s,z);
    for(let k=-4;k<=4;k+=2)box(land,s*5.04,.876,z+k,.106,1.84,.099,timber);
    for(const h of [.33,1.44])box(land,s*4.974,h,z,.085,.087,8.27,timber);
   }
   for(let i=0;i<10;i++){
    const pos=z-4.1+i*.866;
    box(land,s*4.64,.064,pos,.32,.154,.85,i%4===1?'#c3b093':'#9b9586');
    if(i<3){
     const x=s*(4.82+seed()*.19),a=seed()*5,h=.61+seed()*.63;
     for(const k of [a,a+1.36])land.add(leaf(2,x,.127+h*.47,pos,h*1.12,h,k));
     if(i===0&&(s===-1?j%2===0:j===3||j===5)){
      const size=2.11+h*1.45;
      for(const k of [a,a+1.71])land.add(leaf(3,s*6.11,size*.477,pos,size,size,k));
     }
    }
   }
   soft(land,s*5.2,.008,z,4.6,14,.55);
  }
  for(const z of [-4,-10,-end]){
   const tag=z===-end?'4 / 6':z===-4?'1':'2';
   box(land,s*4.16,.26,z,.62,.55,.06,'#14463f');
   plane(land,s*4.16,.265,z+.035,.58,.45,label(tag,'#14463f',white,1.3,true));
  }
  for(let j=0;j<130;j++){
   const x=s*(3.82+seed()*.69),z=5-seed()*31;
   ell(land,x,.018,z,.016,.008,.061,['#bb7120','#6d6f31','#ae925e'][j%3],5).rotation.y=seed()*6;
  }
 }
 for(const z of [-4,-10])for(let x=-4;x<=4;x+=.5)plane(land,x,.011,z,.24,.044,chalk,0,-PI/2);
 for(const z of [.36,-13.74]){
  plane(land,0,.01,z,2.87,.063,chalk,0,-PI/2);
  for(const s of [-1,1])plane(land,1.21*s,.011,z+.025,.045,1.37,chalk,0,-PI/2);
 }
 box(land,0,.015,-end,8.62,.029,.121,gold);
 for(let i=0;i<5;i++){
  const z=9-i*13;place(utility(i%2===0,false),-4.94,z,0,.91);
  if(i)for(const k of [-1,0,1])path(land,[[-4.94+k,8.05,z],[-4.94+k,7.25,z+6.5],[-4.94+k,8.05,z+13]],.016,'#282329',4,false,12);
 }
 // A low end wall keeps the sight line clear over the bowler's shoulder.
 for(const side of [-1,1]){
  for(let i=0;i<3;i++)place(spreading(i%3),side*(8+i*4),-35+seed()*4,0,1.14);
  place(house(side>0?4:1),side*6.45,-31+seed(),-side*.18);
  place(palm(side+1),side*5.42,-27.6,.3*side,1.06);
 }
 box(land,0,.69,-26.46,8.3,1.4,.36,'#a59973');
 box(land,0,1.41,-26.46,8.3,.052,.45,'#eee0bd');
 for(let j=0;j<5;j++)box(land,j*2.04-4.08,.838,-26.39,.251,1.684,.478,'#bca782');
 for(let k=0;k<22;k++){
  const x=seed()*9-4.5,h=seed()*.76+1.95;
  land.add(leaf(k%3?0:2,x,h*.57,-27.46+seed()*.4,h*.92,h,(seed()-.5)*2));
  if(k%4===0)land.add(leaf(2,x,.327,-25.98,.92,.76,seed()*2));
 }
 // Close the lane behind the crease for the reverse and bowling cameras.
 for(let k=0;k<6;k++)place(spreading(k%3),-11+k*4,16+seed()*4,seed()*3,1.02);
 place(house(2,false),-4.4,13.5,2.95);
 place(facade(1,false),4.85,14.3,-2.95);
 for(const side of [-1,1]){
  place(palm(side+1),side*5.7,8.64,1.82,1.3);
  place(plant(1),side*4.55,7.07,1.82,.97);
  for(const z of [-4,-10,-end]){
   const tag=z===-end?'4 / 6':z===-4?'1':'2';
   plane(land,side*4.16,.265,z-.035,.58,.45,label(tag,'#14463f',white,1.3,true),PI);
  }
 }
 // Low cross-lane service drops, ceramic insulators and a stepped hillside.
 for(const z of [-6,-18,4]){
  for(const s of [-1,1])cyl(land,s*5.85,5.97,z,.065,.075,.21,'#ded6b7');
  for(const offset of [0,.17])path(land,[[-5.85,6.07,z+offset],[-.3,5.31+offset,z+.42],[5.85,6.08,z+offset]],.011,'#302924',4,false,12);
 }
 const banner=group(land,0,3.52,-22.9);
 path(banner,[[-6,1,0],[0,.12,0],[6,1,0]],.012,'#383230');
 for(let j=-10;j<11;j++){
  const x=j*.51;
  const pennant=mesh(banner,new T.ConeGeometry(.226,.57,3),[gold,'#03925d','#181824','#ff6837'][Math.abs(j)%4],x,.033*x*x-.16,0);pennant.rotation.z=PI;
 }
 shadow(batch(land,[...trees,banner]),true);
 // Wall grain and ground-level occlusion in world space, after static batching.
 const plaster=gravel.map.clone();plaster.repeat.set(1,1);plaster.needsUpdate=true;
 const finishes=new Map();
 land.traverse(o=>{
  if(o.material===asphalt||o.material===gravel||(o.material?.emissiveMap&&o.material.map!==grove))o.castShadow=false;
  if(o.material?.userData.palette!=='matte'||o.geometry.attributes.position.count<230)return;
  const base=o.material;
  if(!finishes.has(base)){
   const material=base.clone();
   material.onBeforeCompile=shader=>{
    shader.uniforms.grit={value:plaster};shader.uniforms.patina={value:asphalt.map};
    shader.vertexShader='varying vec3 facadeP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfacadeP=(modelMatrix*vec4(position,1.)).xyz;');
    shader.fragmentShader='uniform sampler2D grit;uniform sampler2D patina;varying vec3 facadeP;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec2 cell=vec2(facadeP.x+facadeP.z,facadeP.y);float grain=texture2D(grit,cell*.29).g; float stain=texture2D(grit,cell*.09).g;diffuseColor.rgb*= (.37+grain*1.12+stain*.48+texture2D(patina,cell*.315).r*2.36)*(.32+.68*smoothstep(.0,1.34,facadeP.y));');
   };
   finishes.set(base,material);
  }
  o.material=finishes.get(base);
 });
 return banner;
}
export async function gameView(canvas){
 const small=matchMedia('(pointer:coarse),(max-width:760px)').matches;
 const renderer=new T.WebGLRenderer({canvas,antialias:!small,powerPreference:'high-performance',alpha:false});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(44,1,.038,265),trees=[];
 scene.fog=new T.FogExp2(0xf6d7b4,.0125);
 const ambient=new T.HemisphereLight(0xc7e3ff,0xe8b98b,1.54);scene.add(ambient);
 const sun=new T.DirectionalLight(0xffd599,6.03);sun.position.set(-12.5,13,-19);sun.target.position.set(1,0,-10);scene.add(sun,sun.target);
 const skyFill=new T.DirectionalLight(0xffefdb,1.13);skyFill.position.set(7,8,7);scene.add(skyFill);
 sun.castShadow=true;sun.shadow.mapSize.setScalar(small?1024:2048);sun.shadow.normalBias=.021;sun.shadow.bias=-.00024;
 Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20,near:.5,far:46});sun.shadow.camera.updateProjectionMatrix();
 const [assets,banner]=await Promise.all([roster(),street(scene,trees)]);
 // Freeze the static lane shadow on slower devices. Keep moving foot and ball contact shadows.
 function bakeLight(){
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  people.forEach(p=>p.root.visible=false);sphere.castShadow=false;
  renderer.render(scene,camera);
  people.forEach(p=>p.root.visible=true);
 }
 const people=Array.from({length:10},(_,i)=>player(scene,assets,i));
 const [striker,bowler]=people;
 striker.root.position.set(-.455,0,.182);striker.root.rotation.y=2.05;
 const watchers=[[-5.37,0,-13.91],[7.93,.462,-4.98],[-8.14,.462,3.31],[5.22,0,-20.31]];
 watchers.forEach(([x,y,z],k)=>{const a=people[k+6];a.root.position.set(x,y,z);a.root.rotation.y=x>0?-1.36:1.38;});
 const wicket=group(scene,0,0,.81),stumps=[];
 soft(scene,0,.014,.81,.53,.214,.88);
 for(const x of [-1,1])for(const z of [-4,-10,-end])soft(scene,x*4.16,.013,z,1.16,.47,.82);
 const wood=new T.MeshStandardMaterial({map:assets.maps.timber,roughness:.91});
 for(const x of [-.085,0,.085]){
  const post=group(wicket,x,0,0);stumps.push(post);
  cyl(post,0,.357,0,.014,.019,.714,wood,12);cyl(post,0,.622,0,.016,.016,.042,gold);
  cyl(post,0,.687,0,.015,.015,.011,'#216046');
 }
 const bail=box(wicket,0,.725,0,.221,.021,.021,wood);shadow(wicket,true);
 const ball=group(scene),sphere=mesh(ball,new T.SphereGeometry(.039,20,14),new T.MeshStandardMaterial({color:0xd7ff00,emissive:0x738808,roughness:.98}));
 sphere.castShadow=true;
 for(let s of [-1,1])torus(ball,0,0,s*.022,.032,.0015,white,24,5);
 const ring=torus(ball,0,0,0,.051,.002,'!#faffaa',32,5);
 const target=group(scene,0,.018,.81);
 torus(target,0,0,0,.45,.033,'!#ffdd49').rotation.x=PI/2;
 for(const s of [-1,1])box(target,s*.34,.48,0,.043,.72,.03,'!#ffdc49');
 const stain=soft(scene,0,.017,0,.245,.19,.84);
 const ghosts=Array.from({length:7},(_,i)=>mesh(scene,new T.SphereGeometry(.032-i*.002,8,6),new T.MeshBasicMaterial({color:0xf3ff64,transparent:true,opacity:.42-i*.055,depthWrite:false})));
 const aim=group(scene);torus(aim,0,.026,0,.186,.016,'!#ffcb30').rotation.x=PI/2;
 let lens=matchLens(renderer,camera,small);
 let ratio=1,portrait=false,last=0,cost=0,count=0,baked=false;
 function size(){
  const w=canvas.clientWidth,h=canvas.clientHeight;portrait=w<h;
  camera.aspect=w/h;camera.fov=portrait?Math.min(69,54*Math.max(1,.51/camera.aspect)):43;camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt((small?750000:1570000)/(w*h)),1.72)*ratio);renderer.setSize(w,h,false);
 }
 new ResizeObserver(size).observe(canvas);size();
 const look=vec(),eye=vec(),pos=vec();
 function render(r,t,mode,view,quiet,now){
  const idle=mode==='menu',replay=mode==='replay',live=mode==='play',still=quiet?0:now;
  const d=r.d,over=Math.max(0,t-(r.hit??r.finish)),burst=t>=r.finish,batting=r.aim===null;
  const a=Math.max(0,Math.min(r.frames.length-1,Math.floor(Math.max(0,t)*hz))),f=r.frames[a],f2=r.frames[a+1]||f;
  const blend=clamp((t-f.t)/(f2.t-f.t||.001));
  pos.set(mix(f.x,f2.x,blend),mix(f.y,f2.y,blend),mix(f.z,f2.z,blend));
  const after=Math.max(0,t-r.finish),reaction=clamp(after*4),down=r.why==='Bowled!'?reaction:0;
  stumps[1].rotation.x=down*1.55;stumps[2].rotation.z=-down*.61;bail.position.y=.725+down*(1-1.7*down);bail.rotation.z=down*3.8;
  target.visible=!batting&&t<0;striker.root.visible=batting;striker.pose(t,{role:'bat',pitch:d,shot:r.shot,
   salute:live&&!quiet&&r.runs===6?after:0});
  const run=idle||(!batting&&t<=-1.37)?0:clamp(-t*3)*clamp((t+1.65)*3);
  bowler.root.position.set(.008+clamp(t*.98)*.89,0,-13.55+Math.min(t,0)*3.5+clamp(t*1.7)*.88);
  bowler.pose(idle?still*.3-1.3:t,{role:idle?'':'bowl',run});
  f.field.forEach((m,i)=>{
   const actor=people[2+i],prev=r.frames[Math.max(0,a-1)].field[i],moving=clamp(Math.hypot(m.x-prev.x,m.z-prev.z)*hz*.35);
   const take=r.by===i,reach=take?clamp(1+(t-r.finish)*5):0;
   const gather=clamp(after*2.7),lift=gather*gather*(3-2*gather),scale=actor.root.scale.x;
   const distance=Math.hypot(pos.x-m.x,pos.z-m.z);
   const facing=r.hit===null||t<r.hit?Math.atan2(-m.x,-m.z):Math.atan2(pos.x-m.x,pos.z-m.z);
   actor.root.rotation.y=facing;
   actor.root.position.set(mix(m.x,f2.field[i].x,blend),0,mix(m.z,f2.field[i].z,blend));
   actor.pose(t,{watch:clamp((t+.45)*2.5)*(1-clamp(over*4)),run:moving*(1-reaction),reach,
    height:mix(pos.y/scale,r.out?1.24:1.08,lift),depth:mix(Math.min(distance/scale,.54),.38,lift)});
  });
  // Lift a secured ball with the fielder. A boundary carries on beyond
  // the line without changing the delivery time used by the score judge.
  if(burst&&r.by>=0)pos.lerp(people[r.by+2].hand,clamp(after*14));
  if(burst&&r.runs>=4){
   const prev=r.frames.at(-2),u=.6*(1-Math.exp(-after*1.7));
   pos.x+=(f.x-prev.x)*hz*u;pos.z+=(f.z-prev.z)*hz*u;
   pos.y=Math.max(.04,pos.y+(f.y-prev.y)*hz*u-4.905*u*u);
  }
  for(let k=6;k<10;k++)people[k].pose(still+k,{cheer:r.runs>=4&&!quiet?reaction:0});
  if(t<0)pos.copy(bowler.hand);
  ball.visible=!(burst&&r.runs>=4&&after>.61);stain.visible=ball.visible;ball.position.copy(pos);ball.rotation.set(t*23,t*11,0);
  const follow=quiet||idle||r.hit===null?0:clamp(over*3.5);
  if(idle){
   const narrow=!portrait&&canvas.clientWidth<950;
   eye.set(portrait?.77:narrow?1.04:1.14,portrait?1.35:1.24,portrait?3.46:narrow?3.15:2.66);
   look.set(portrait?-.06:narrow?-2.25:-1.27,portrait?(canvas.clientHeight<620?.47:.84):.98,-.9);
  }else if(replay){
   const travel=clamp(over*6);
   eye.set(portrait?4.12:3.36,1.02+follow*.87,(portrait?2.7:1.79)+pos.z*.41*travel);
   look.set(pos.x*(.5+travel*.5),Math.max(.78,pos.y),mix(Math.max(-.84,pos.z*.44),pos.z,travel));
  }else if(view==='end'||!batting){
   eye.set(portrait?-.53:-.92,2.12,-17.57+Math.min(t,0)*3.5);look.set(.12,.73,-2.3);
  }else{
   eye.set(portrait?.25:.64,1.51+follow*.93,portrait?4.36:4.56);
   look.set(.04,portrait?.74:.84,-3.45);
  }
  if(follow&&!replay&&batting){
   look.lerp(vec(pos.x,Math.max(.9,pos.y),pos.z),follow*.93);
   eye.z+=follow*(view==='end'?-Math.max(0,-pos.z-10):pos.z*.48);
   if(r.by>=0&&view!=='end'){
    const close=clamp((t-r.finish+.37)*1.56);
    const slide=close*close*(3-2*close);
    eye.lerp(catchEye(r),slide);
    look.lerp(vec(pos.x,1.02,pos.z),slide);
   }
  }
  if(burst&&live&&batting&&!quiet&&r.runs>=4&&after>.6){
   // Cut back to the striker after the ball has cleared the yellow paint.
   eye.set(portrait?3.86:3.27,1.13,1.26-after*.93);look.set(-.27,1.02,-.014);
  }
  camera.position.copy(eye);camera.lookAt(look);camera.updateMatrixWorld();
  const dist=eye.distanceTo(pos);ball.scale.setScalar(Math.max(1,dist*(portrait?.182:.109)));ring.visible=!burst;ring.quaternion.copy(ball.quaternion).invert().multiply(camera.quaternion);
  stain.position.set(pos.x,.02,pos.z);
  aim.visible=!idle&&!replay&&t<d.bounce&&t>-.6;aim.position.set(d.x0+d.vx*d.bounce+.5*d.bend*d.bounce**2,0,-d.length);
  ghosts.forEach((item,i)=>{const j=a-2-i*2;item.visible=!quiet&&t>0&&j>=0&&!burst;if(item.visible){const p=r.frames[j];item.position.set(p.x,p.y,p.z);item.scale.setScalar(ball.scale.x)}});
  banner.rotation.x=Math.sin(still*2.3)*.12;
  trees.forEach((o,j)=>o.rotation.z=.011*Math.sin(j+still*1.17));
  if(!baked&&ratio<.9){bakeLight();baked=true;striker.root.visible=batting}
  if(lens){
   const close=idle||replay||burst&&r.runs===6;
   const focus=idle?3.96:replay?Math.max(4.5,dist):burst&&r.runs>=4&&after>.6&&!quiet?4.45:Math.max(15,dist);
   lens.draw(scene,focus,close);
  }else renderer.render(scene,camera);
  if(live&&last&&now-last<.35){cost+=now-last;count++;
   if(count>=35){if(cost/count>.031&&ratio>.71){if(lens){lens.dispose();lens=null}ratio*=.83;size()}cost=count=0}
  }
  last=now;
 }
 return {render};
}
