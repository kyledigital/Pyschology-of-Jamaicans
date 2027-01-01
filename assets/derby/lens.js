import {T,clamp,vec,rng,PI,cos,sin} from '../probox3d/kit.js';
import {track,grade} from './course.js';
import {point,ripple} from './surface.js';

// Exact critically damped response to a step. No frame-rate dependent lerps.
function spring(){
 let position=0,speed=0;
 return function(target,h,omega,snap){
  if(snap){speed=0;return position=target}
  const delta=position-target,decay=Math.exp(-omega*h),b=speed+omega*delta;
  speed=(speed-omega*h*b)*decay;
  return position=target+(delta+h*b)*decay
 }
}
export function mountCamera(cam){
 const follow=spring(),pan=spring(),rise=spring(),roll=spring(),optic=spring(),boom=spring(),nod=spring();
 let last=-1,lastPOV;
 const head=vec();
 return (root,p,r,dt,t,inside,cockpit,load,drift,quiet,small)=>{
  const a=cam.aspect,portrait=a<1,wide=a>2.02;
  const v=r.v/23,braking=r.brake,scale=quiet?0:small?.58:1;
  const reset=quiet||lastPOV!==cockpit||last<0||last>r.d||Math.abs(r.d-last)>7;
  lastPOV=cockpit;last=inside?r.d:-1;
  if(!inside){
   // Parked on the starting line, looking past both crates into the first corner.
   const orbit=quiet?0:sin(t*.00041)*.19;
   const x=portrait?1.68:1.43;
   cam.position.copy(root.localToWorld(head.set(x+orbit,portrait?1.37:1.09,portrait?3.79:2.79)));
   cam.fov=portrait?65:wide?61:56;
   cam.lookAt(root.localToWorld(head.set(portrait?-.16:-.68,portrait?.63:.53,.06)));
   return
  }
  const kick=.022*sin(t*.048)*r.impact*scale;
  const gradeNow=grade(r.d),ahead=track(r.d+5+r.v*.48).yaw-p.yaw;
  const bank=roll(-scale*(load*.054+drift*.068),dt,9,reset);
  if(cockpit){
   const dx=scale*.039*r.steer,rough=scale*ripple(r.d)*.72+kick;
   cam.position.copy(root.localToWorld(head.set(dx,1.105+rough,portrait?.615:.54)));
   cam.fov=(portrait?89:67)+(quiet?0:v*5.5);
   const look=pan(ahead*.28+r.steer*.033,dt,16,reset);
   cam.rotation.set(-Math.atan(gradeNow)-(portrait?.164:.119)-.032*braking,-p.yaw-look,bank+rough*.24,'YXZ');
   return
  }
  // Enter from the coastal side. Ease across the axle before the first turn.
  const entry=-(portrait?.94:.84)*Math.exp(-Math.pow(r.time/2.32,2));
  const side=scale*clamp(entry+.28+ahead*2.92-r.slide*.118,-1.05,1.29);
  const shift=clamp(follow(side,dt,10,reset),-3.84-r.x,3.84-r.x);
  const glance=portrait&&!quiet ? .092*Math.exp(-(((r.d-11)/9)**2))+.103*Math.exp(-(((r.d-37)/11)**2)) : 0;
  const look=pan(ahead*(portrait?.49:.52)+drift*.17+r.steer*.014+glance,dt,13,reset);
  const far=boom((portrait?3.69:3.57)+(quiet?.35:.53*v-.21*braking),dt,9,reset);
  const height=rise((portrait?1.43:1.24)+far*gradeNow+scale*(.31*v-.11*braking),dt,13,reset)+kick;
  const yaw=p.yaw+look;
  cam.position.set(p.x-far*sin(yaw)+shift*cos(yaw),p.y+height,p.z+far*cos(yaw)+shift*sin(yaw));
  cam.fov=optic((portrait?68:wide?53:50)+(quiet?4:v*v*(small?5:8.6)-1.35*braking),dt,9,reset);
  const ndc=wide?.49:portrait?.50:.605;
  const pitch=Math.atan2(height,Math.hypot(far-.92,shift))-Math.atan(ndc*Math.tan(cam.fov*PI/360));
  cam.rotation.set(-nod(pitch,dt,19,reset),-yaw+Math.atan2(shift,far+1.88),bank,'YXZ');
 }
}

// A single radial exposure pass. Only the outer edges blur, never the rider,
// the vanishing point, the HTML instruments or the touch controls.
export function exposure(renderer,small){
 if(small)return ()=>{};
 let tex;
 const quad=new T.Scene(),screen=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const uniforms={frame:{value:null},amount:{value:0}};
 const mat=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 coord;uniform sampler2D frame;uniform float amount;
   void main(){
    vec2 p=coord-vec2(.5,.58);
    vec2 off=abs(coord-.5);
    float rim=smoothstep(.296,.515,max(off.x,off.y*.89));
    vec2 jump=p*amount*rim*.004;
    vec3 c=texture2D(frame,coord).rgb;
    if(rim>.001){
     vec3 acc=c*2.;
     for(int j=1;j<=6;j++)acc+=texture2D(frame,coord+jump*float(j)).rgb;
     c=acc*.125;
    }
    gl_FragColor=vec4(c*(1.-.053*rim*amount),1.);
   }`});
 quad.add(new T.Mesh(new T.PlaneGeometry(2,2),mat));
 return (strength)=>{
  if(strength<=.005)return;
  const w=renderer.domElement.width,h=renderer.domElement.height;
  if(!tex||w!==tex.image.width||h!==tex.image.height){
   tex?.dispose();tex=new T.FramebufferTexture(w,h);
   tex.minFilter=tex.magFilter=T.LinearFilter;uniforms.frame.value=tex
  }
  uniforms.amount.value=strength;
  renderer.copyFramebufferToTexture(tex);
  renderer.render(quad,screen)
 }
}

export function dust(scene,small){
 const n=small?18:38,rand=rng(2795),xyz=new Float32Array(3*n),fade=new Float32Array(n);
 const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(xyz,3),alpha=new T.BufferAttribute(fade,1);
 geo.setAttribute('position',pos);geo.setAttribute('fade',alpha);
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:`attribute float fade;varying float opacity;
    void main(){opacity=fade;vec4 p=modelViewMatrix*vec4(position,1.);
    gl_PointSize=clamp(55./(-p.z),1.,36.);gl_Position=projectionMatrix*p;}`,
  fragmentShader:`varying float opacity;void main(){
    gl_FragColor=vec4(1.,.82,.56,opacity*(1.-smoothstep(.0,.5,length(gl_PointCoord-.5))));}`});
 const plume=new T.Points(geo,mat);plume.frustumCulled=false;scene.add(plume);
 let previous=0;
 const parts=Array.from({length:n},(_,i)=>({side:i%2?1:-1,age:i/n}));
 return (r,moving,dt,load)=>{
  // Prime the dust shader with transparent points on the starting screen.
  if(!moving||r.d<previous){plume.visible=r.d===0;fade.fill(0);alpha.needsUpdate=true;previous=r.d;return}
  previous=r.d;plume.visible=true;
  for(let i=0;i<n;i++){
   const part=parts[i],s=part.side;
   part.age+=dt*3.42;
   if(part.age>=1){
    part.age%=1;
    const air=clamp((r.v-10)/12);
    part.strength=air*(.074+.1*Math.abs(load)+.33*r.brake+.58*clamp((s*r.x-2.96)*2)+.49*r.impact);
    const p=point(r.d-.98,r.x+s*.54);
    part.x=p.x;part.y=p.y;part.z=p.z;part.splay=s*(.057+.42*rand());part.high=.038+.255*rand()
   }
   if(!part.strength){fade[i]=0;continue}
   const a=part.age;
   pos.setXYZ(i,part.x+part.splay*a,part.y+part.high*a+.054,part.z);
   fade[i]=part.strength*(1-a)
  }
  pos.needsUpdate=alpha.needsUpdate=true
 }
}
