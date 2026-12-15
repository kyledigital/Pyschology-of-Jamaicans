import * as T from '../probox3d/vendor/three.module.js';
import {makeCaravel} from './caravel.js';

export function voyage(host,quiet){
 const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
 if(!gl)return;
 const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
 renderer.setClearColor(0,0);
 const stage=new T.Scene(),camera=new T.PerspectiveCamera(38,1.25,.2,180);
 camera.position.set(0,4.08,10.9);camera.lookAt(0,1.95,0);
 const key=new T.DirectionalLight(0xffdfae,2.9);key.position.set(-7,10,-3);stage.add(key);
 const sky=new T.HemisphereLight(0xf3f9ff,0x627f82,2.0);stage.add(sky);
 const soft=new T.DirectionalLight(0xffeaca,.82);soft.position.set(2,4,6);stage.add(soft);
 const sunShadow=innerWidth>800;
 if(sunShadow){
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;key.castShadow=true;
  key.shadow.mapSize.set(768,768);
  Object.assign(key.shadow.camera,{left:-7,right:7,top:6,bottom:-6,near:.2,far:32});key.shadow.normalBias=.018;key.shadow.bias=-.00055;key.shadow.camera.updateProjectionMatrix()
 }
 const ship=makeCaravel(),other=ship.clone();other.visible=false;stage.add(ship,other);
 // Mirrored hull and sails are drawn at low resolution. Refraction varies with the wave surface.
 const mirror=new T.WebGLRenderTarget(sunShadow?360:200,sunShadow?288:160,{depthBuffer:true});
 const water=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{reflected:{value:mirror.texture},size:{value:new T.Vector2()},moment:{value:0},vessel:{value:new T.Vector3()},heading:{value:0},anchored:{value:0}},
  vertexShader:`
  varying vec3 surface;uniform float moment;
  void main(){
    vec3 p=position;
    float t=moment; p.y+=.044*sin(p.x*2.4+p.z*1.5+t*1.7)+.046*sin(p.z*3.4-t*2.4)+.019*sin(p.z*6.8+p.x*3.4+t);
    surface=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`,
  fragmentShader:`
   varying vec3 surface;
   uniform vec2 size;uniform sampler2D reflected;uniform float moment,heading,anchored;uniform vec3 vessel;
   float hash(vec2 p) {vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
   float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0)),f.x),mix(hash(i+vec2(0.,1)),hash(i+1.),f.x),f.y);}
   void main(){
    vec2 p=surface.xz;
    float t=moment;
    vec2 q=p*vec2(1.45,3.7)+vec2(.16*t,-.9*t);
    float h=noise(q+noise(q*.35))*0.62+noise(2.65*q+vec2(-.6*t,1.8*t))*.26+noise(6.2*q)*.12;
    float chop=noise(p*vec2(8.1,17.3)+.91*t+2.4*h);
    float spec=noise(p*vec2(11.,31.)-vec2(-1.5,5.5)*t+2.73*chop);
    h+=.128*(chop-.5)+.072*(spec-.5);
    float dist=smoothstep(-12.,5.,p.y);
    vec3 deep=mix(vec3(.086,.63,.59),vec3(.019,.21,.26),dist);
    vec3 sky=vec3(.72,.9,.94);
    vec3 col=mix(deep,sky,clamp(.78*(h-.34)+.2*(1.-dist)+.07*sin(p.y*3.4-t*2.4),.0,.75));
    col+=vec3(1.,.88,.58)*smoothstep(.72,.85,h)*(.52+.56*smoothstep(.5,6.,-p.x));
    vec2 d=p-vessel.xz;d=mat2(cos(heading),sin(heading),-sin(heading),cos(heading))*d;
    float len=length((d-vec2(0.,.16))*vec2(1.32,.433));
    vec2 nearTwo=p-vec2(2.,-3.45);
    float second=length((mat2(.725,-.689,.689,.725)*nearTwo)*vec2(1.54,.493));
    if(anchored>.5)len=min(len*1.29,second);
    float froth=1.-smoothstep(.58,1.1,len+chop*.15);
    col+=vec3(.97,.88,.61)*smoothstep(.715,.86,chop*.37+spec*.43+.28*h)*exp(-.19*abs(p.x+3.3));
    col*=1.-.48*(1.-smoothstep(.2,1.55,len));
    vec2 screen=gl_FragCoord.xy/size;
    vec2 distortion=vec2((h-.5)*.178+.041*(spec-.5),(chop-.5)*.091+.01*sin(p.y*21.+t));
    vec4 shipReflection=texture2D(reflected,screen+distortion);
    col=mix(col,pow(shipReflection.rgb,vec3(.49))*.86+deep*.16,shipReflection.a*(.42+.13*chop));
    vec2 r=p-vessel.xz;
    float reflection=length(vec2(r.x-.13*chop+(h-.5)*.92+.49,(r.y-1.0)*.34));
    col=mix(col,vec3(.45,.39,.25),(.27+.13*spec)*(1.-smoothstep(.17,1.1,reflection))*(1.-anchored));
    float side=abs(d.x)-.19*max(0.,d.y+2.);
    float tail=1.-smoothstep(2.,7.,d.y);
    float spread=1.-smoothstep(.05,.85,abs(side-.32)+.16*(noise(3.*p)-.5));
    float foam=spread*tail*smoothstep(-2.6,-1.4,d.y)*(1.-anchored);
    float streak=noise(vec2(p.x*8.,p.y*2.7-3.4*t))*.52+h*.63;
    col*=1.-.43*(1.-smoothstep(.44,1.0,len));
    col=mix(col,vec3(.83,.96,.94),smoothstep(.31,.81,foam*(.7*streak+.25*spec+.13*chop)));
    col=mix(col,vec3(.54,.88,.84),smoothstep(1.5,4.,d.y)*tail*max(0.,1.-abs(d.x)*.6)*h*(1.-anchored));
    col=mix(col,vec3(.8,1.,.94),.46*smoothstep(.47,.8,froth*(spec*.8+chop*.26)));
    gl_FragColor=vec4(col,smoothstep(-15.,-6.,p.y));
   }`
 });
 const geo=new T.PlaneGeometry(42,31,88,100);geo.rotateX(-Math.PI/2);geo.translate(0,-.018,-7.5);const sea=new T.Mesh(geo,water);stage.add(sea);
 const frame=document.createElement('div');frame.className='seascape';
 frame.innerHTML='<div class="lanes" aria-hidden="true">'+[0,1,2,3,4,5,6].map(i=>'<i class="'+(i===3?'goal':'')+'"></i>').join('')+'</div>';
 canvas.setAttribute('aria-hidden','true');frame.prepend(canvas);host.replaceChildren(frame);
 const lanes=frame.querySelectorAll('.lanes i');
 let target=2,pos=2,targetLeg=0,leg=0,view=false,af=0,last=0,clock=0,dead=false,visible=true;
 function resize(){
  const w=Math.min(innerWidth>750?1100:780,Math.max(400,Math.round(host.clientWidth*Math.min(devicePixelRatio,1.8))));
  renderer.setSize(w,Math.round(w*.8),false);renderer.getDrawingBufferSize(water.uniforms.size.value)
 }
 const observer=new ResizeObserver(()=>{resize();draw(0)});observer.observe(host);
 const look=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting});look.observe(host);
 function draw(dt){
  if(dead)return;
  const still=quiet(),k=still?1:1-Math.exp(-dt*5);
  pos+=(target-pos)*k;leg+=(targetLeg-leg)*k;
  if(!still)clock+=dt;
  const yaw=(view?-1.01:-.51+(target-pos)*-.34+.10*Math.sin(leg*2.1)+.24*(pos-2)), angle=still?0:Math.sin(clock*1.6);
  ship.rotation.set(.015*angle,yaw,still?0:Math.sin(clock*1.18+.4)*.041);
  ship.position.set(view?-1.84:(pos-3)*.94,-.172+angle*.029,view?-1.55:-.21-leg*.47);
  ship.scale.setScalar(view?.77:.97);other.visible=view;
  if(view){other.position.set(2,-.18-angle*.03,-3.45);other.rotation.set(.02,-.76,-.096);other.scale.setScalar(.87)}
  water.uniforms.anchored.value=+view;water.uniforms.moment.value=clock;water.uniforms.vessel.value.copy(ship.position);water.uniforms.heading.value=yaw;
  sea.visible=false;stage.scale.y=-1;
  renderer.setRenderTarget(mirror);renderer.shadowMap.enabled=false;
  renderer.render(stage,camera);
  sea.visible=true;stage.scale.y=1;
  renderer.setRenderTarget(null);renderer.shadowMap.enabled=sunShadow;
  renderer.render(stage,camera)
 }
 function loop(now){
  if(dead)return;
  if(visible&&!document.hidden&&now-last>(innerWidth<650?40:32)){
   if(!quiet()||pos!==target||leg!==targetLeg)draw(Math.min(.066,(now-last)/1000));
   last=now
  }
  af=requestAnimationFrame(loop)
 }
 resize();loop(0);
 return {
  move(lane,step,land){
   view=!!land;target=lane;targetLeg=step;
   frame.classList.toggle('anchored',view);
   lanes.forEach((a,i)=>a.classList.toggle('here',i===target));
   if(view||step===0||quiet()){pos=target;leg=targetLeg}
   draw(0)
  },
  close(){
   dead=true;cancelAnimationFrame(af);observer.disconnect();look.disconnect();
   const used=new Set();
   stage.traverse(m=>{if(m.geometry)used.add(m.geometry);if(m.material){used.add(m.material);if(m.material.map)used.add(m.material.map)}});
   used.forEach(m=>m.dispose());mirror.dispose();key.shadow.dispose();renderer.dispose();renderer.forceContextLoss()
  }
 }
}
