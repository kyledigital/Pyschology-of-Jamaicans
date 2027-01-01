import {escarpments} from './bluffs.js';
// Caribbean shelf. World-space water and land remain fixed while the cart descends 73 m.
import {T,group,mesh,box,rod,cyl,ell,shadow,batch,vec,rng,cos,sin,TAU,PI,quad} from '../probox3d/kit.js';
import {track} from './course.js';
const sea=-84,rand=rng(7345);
function noiseTile(){
 const a=Uint8Array.from({length:256*256},()=>rand()*255);
 const t=new T.DataTexture(a,256,256,T.RedFormat);
 t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
 return t
}
const noise=`
uniform sampler2D grain;
uniform float sec;
float n(vec2 p){return texture2D(grain,p/256.).r;}
float fb(vec2 p){
 return n(p)*.52+n(p*2.13)*.26+n(p*4.4)*.135+n(p*9.1)*.06+n(p*18.1)*.025;
}`;
function atmosphere(scene,u){
 const sky=mesh(scene,new T.SphereGeometry(1400,48,28),new T.ShaderMaterial({uniforms:u,side:T.BackSide,depthWrite:false,
 vertexShader:`varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:noise+`varying vec3 ray;
 void main(){
 vec3 r=normalize(ray);
 float h=max(0.,r.y);
 vec3 sky=mix(vec3(.88,.925,.97),vec3(.058,.54,.896),smoothstep(.0,.33,h));
 sky=mix(sky,vec3(.022,.22,.67),smoothstep(.21,.96,h));
 float sun=max(0.,dot(r,normalize(vec3(-.89,.88,.39))));
 vec2 p=r.xz*3.3/(h+.12)+vec2(sec*.037,2.);
 float f=fb(p*.76)*.75+fb(p*1.74+5.)*.25;
 float m=smoothstep(.505,.57,f)*smoothstep(.003,.095,h);
 float tr=fb(p*.76+vec2(.45,-.31))-.5;
 vec3 clouds=mix(vec3(.6,.77,.93),vec3(1.,.99,.94),smoothstep(-.125,.13,(f-.545)-tr*.95+h*.24));
 sky=mix(sky,clouds,m*.94);
 sky+=vec3(1.,.79,.47)*(.43*pow(sun,13.)+.79*pow(sun,185.));
 gl_FragColor=vec4(sky,1.);
 }`}));
 sky.renderOrder=-100;sky.castShadow=sky.receiveShadow=false;
 const water=mesh(scene,new T.PlaneGeometry(2500,2500),new T.ShaderMaterial({uniforms:u,
 vertexShader:`varying vec3 point;void main(){vec4 p=modelMatrix*vec4(position,1.);point=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:noise+`varying vec3 point;
 void main(){
 vec2 p=point.xz;
 vec3 ray=point-cameraPosition;float d=length(ray);
 float k=fb(p*.045);
 float shelf=smoothstep(.27,.72,k);
 vec3 col=mix(vec3(.006,.65,.81),vec3(.17,.98,.87),shelf);
 col=mix(col,vec3(.019,.38,.60),smoothstep(165.,614.,d+139.*(k-.5)));
 vec2 a=p*vec2(.63,2.12);
 float w=.63*n(a+sec*.93)+.37*n(a*1.82-sec*.78);
 col+=.172*(w-.47)+.033*sin(.82*p.y+sec*1.4+2.*n(p*.12)+7.*k);
 col+=vec3(1.,1.,.77)*smoothstep(.74,.94,w)*.88;
 col+=vec3(.28,.24,.14)*smoothstep(.56,.95,k);
 gl_FragColor=vec4(mix(col,vec3(.88,.925,.97),smoothstep(410.,1020.,d)),1.);
 }`}),0,sea,-335);
 water.rotation.x=-PI/2;water.receiveShadow=water.castShadow=false;
 return sky;
}
function landforms(scene,u,small){
 const bluff=escarpments(scene,u,noise,sea,small);
 for(const [i,params] of [
  [206,-94,123,177,132],[315,-291,146,165,169],[327,-465,139,146,147],
  [490,-707,169,130,122],[22,-967,251,138,87], [184,-799,142,76,38],[-228,-836,152,95,87],
  [-203,-460,81,126,79],[-83,-278,52,50,36],[-288,-156,110,138,162],
  [-67,-563,28,39,17],[42,-685,35,25,18],[-64,-138,27,32,7],[-252,104,151,97,142],
  [65,138,167,90,158]
 ].entries())bluff(...params,i*6.62);
 const rotors=[],bases=group(scene);
 for(const [x,y,z,h] of [[-198,-22,-422,42],[-168,-27,-477,37],[291,34,-443,36],[310,26,-511,40],[325,32,-553,32],[186,-58,-800,48],[217,-62,-802,42]]){
  const g=group(bases,x,y,z);g.rotation.y=-.52;
  cyl(g,0,h*.5-48,0,.66,1.56,h+96,'#f8f6e7');
  box(g,0,h,0,1.75,1.68,4.5,'#eee7de');
  const hub=group(scene,x-1.15,y+h,z+2);hub.rotation.order='YXZ';hub.rotation.y=-.52;
  ell(hub,0,0,.42,1,1,1.3,'#fff5e4');rotors.push(hub);
  for(let j=0;j<3;j++){
   const b=group(hub);b.rotation.z=j*TAU/3;const len=h*.7;
   rod(b,[0,0,0],[1.1,len*.25,0],.32,'#fffbf0',1.05,7);
   rod(b,[1.1,len*.25,0],[0,len,.14],1.05,'#fff8ed',.11,7);
   rod(b,[0,len,.14],[-.14,len+1.6,.14],.17,'#ec5233',.08,6)
  }shadow(batch(hub),false,false)
 }
 // Lighthouse at the far side of the bay.
 const tower=group(bases,-81,-56,-276);
 const white='#fff6d9';
 cyl(tower,0,3,0,2.3,3.3,27,white,18);cyl(tower,0,6,0,2.47,2.7,3,'#d54430',18);
 cyl(tower,0,11,0,3.2,3.2,.8,white,20);cyl(tower,0,12.7,0,1.8,1.8,3,'#21363e',12);
 cyl(tower,0,14.8,0,.24,2.38,1.6,'#b93821',14);
 const boats=[];
 for(const [x,z,sz] of [[-44,-178,1.1],[-89,-160,.7],[-54,-338,.88],[40,-471,1.4],[121,-618,1.1],[189,-685,.66],[206,-605,.94],[54,-601,.84],[69,-657,.63],[98,-657,.5]]){
  const g=group(scene,x,sea+.3,z);g.scale.setScalar(sz);g.rotation.order='YXZ';g.rotation.y=rand()-.55;
  ell(g,0,-.13,0,4.74,.94,1.32,white);box(g,0,.65,0,3.6,.75,1.54,'#294354');
  cyl(g,0,5,0,.064,.105,10,white,6);
  for(const s of [-1,1]){
   const sail=new T.MeshLambertMaterial({color:s>0?white:rand()>.5?'#ff9d1c':'#dc4732',side:T.DoubleSide});
   quad(g,[[.1*s,1.45,0],[3.85*s,1.45,0],[.26*s,s>0?9.77:8.66,0],[.1*s,9,0]],sail)
  }
  shadow(batch(g),false,false);boats.push(g)
 }
 shadow(batch(bases),false,false);
 return t=>{rotors.forEach((o,i)=>o.rotation.z=i*1.4-t*(.67+i*.025));boats.forEach((o,i)=>{o.rotation.z=.078*sin(t*1.28+i);o.position.y=sea+.36+.19*cos(t*1.8+i)})}
}
export function coast(scene,renderer,small){
 const u={grain:{value:noiseTile()},sec:{value:0}},sky=atmosphere(scene,u),move=landforms(scene,u,small);
 scene.fog=new T.FogExp2('#adddf5',.00239);
 const sun=new T.DirectionalLight('#ffe4bb',3.88),fill=new T.HemisphereLight('#d3e9ff','#d2bfaa',2.13),rim=new T.DirectionalLight('#fff4de',.62);
 rim.position.set(4,5,-9);scene.add(sun,sun.target,fill,rim);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 sun.castShadow=true;const sh=sun.shadow;
 sh.mapSize.setScalar(small?1024:2048);sh.normalBias=.015;sh.bias=-.00011;sh.radius=2;
 const range=small?16:24;
 Object.assign(sh.camera,{left:-range,right:range,top:range,bottom:-range,near:1,far:146});sh.camera.updateProjectionMatrix();
 const dt=vec(-1.19,1,.47).normalize().multiplyScalar(69);
 return {sun,frame(cam,d,t,quiet){
  const p=track(d+range*.55);const target=sun.target.position,texel=2*range/sh.mapSize.x;
  target.set(p.x,p.y,p.z).multiplyScalar(1/texel).round().multiplyScalar(texel);
  sun.position.copy(target).add(dt);sky.position.copy(cam.position);
  move(u.sec.value=quiet?0:t)
 }};
}
