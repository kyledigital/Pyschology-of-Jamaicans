import {T,PI,TAU,sin,cos,max,min,abs,mix,clamp,ramp,group,vec} from './kit.js';
import {track,laneWidth} from './road.js';
import {lighting} from './horizon.js';
import {coupe} from './sprint-car.js';
import {villages} from './shops.js';
import {highway} from './express-country.js';
import {props} from './rally-props.js';

// Course distances in this game are compressed. Evaluate the grade in
// world space, so a bridge, a shadow and a tyre stay on the same curve.
const routes={
 north:{id:'hills',no:21,from:'Caymanas',map:[29,107,7.2,1.48]},
 t1:{id:'kingston',no:22,from:'Mandela Highway',map:[17,117,1.58,.419]},
 t2:{id:'coast',no:23,from:'Kingston',map:[23,154,.58,1.13]},
 rim:{id:'hills',no:24,from:'Mandeville',map:[18,91,4.171,.068]}
};
function alignment([a,b,h,p]){
 return z=>{
  const v=z/b+p,u=z/(b*1.52)+2*p,w=z/84+p;
  return {x:a*(sin(v)+.704*sin(u)),y:h*(sin(w)-.139*cos(w*2.21)),dx:a/b*(cos(v)+.704/1.52*cos(u)),dy:h/84*(cos(w)+.139*2.21*sin(w*2.21)),curve:-a/(b*b)*(sin(v)+.704/(1.52*1.52)*sin(u))}
 }
}
// Modest radial shutter at speed, sampled from the actual moving world.
// The vehicle, horizon and HTML instruments stay sharp.
function shutter(renderer){
 const frame=new T.WebGLRenderTarget(1,1,{depthBuffer:true});
 const layer=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const effect=new T.ShaderMaterial({
  uniforms:{tex:{value:frame.texture},amt:{value:0},horizon:{value:.57}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:[
   'varying vec2 v; uniform sampler2D tex; uniform float amt,horizon;',
   'void main(){vec2 delta=v-vec2(.5,horizon);',
   'float edge=smoothstep(.145,.488,abs(delta.x))*smoothstep(-.21,.2,-delta.y);',
   'vec2 stepUV=delta*edge*amt*.008; vec3 acc=texture2D(tex,v).rgb;',
   'for(int i=1;i<6;i++)acc+=texture2D(tex,v-stepUV*float(i)).rgb;',
   'gl_FragColor=vec4(acc/6.,1.);',
   '#include <colorspace_fragment>',
   '}'].join('\n'),depthWrite:false,depthTest:false
 });
 layer.add(new T.Mesh(new T.PlaneGeometry(2,2),effect));
 return (scene,cam,amount)=>{
  if(amount<.015)return renderer.render(scene,cam);
  frame.setSize(renderer.domElement.width,renderer.domElement.height);
  effect.uniforms.amt.value=amount;renderer.setRenderTarget(frame);renderer.render(scene,cam);
  renderer.setRenderTarget(null);renderer.render(layer,ortho)
 }
}
const adjust=(cam,u,v)=>{
 cam.updateProjectionMatrix();
 cam.projectionMatrix.elements[8]=u;
 cam.projectionMatrix.elements[9]=v;
 cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
};
export function create(canvas,toll){
 const webgl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});
 if(!webgl)throw Error('No 3D context');
 const renderer=new T.WebGLRenderer({canvas,context:webgl,alpha:false,antialias:true});
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(55,1,.097,674);
 const sky=lighting(scene,renderer,true),road=track(scene,toll),car=coupe(!toll);
 const towns=toll?null:villages(scene,road),land=toll?highway(scene,road):null;
 const items=props(scene,road,toll);
 const blur=toll?shutter(renderer):null,pose=group(),eye=vec(),target=vec();
 scene.add(car.root);
 let width=0,height=0,last=0,scale=1,limit=0,prev=null,run,course,launch;
 function adjustSize(){
  const d=min(devicePixelRatio||1,2.15,Math.sqrt(1734000/(width*height)))*scale;
  renderer.setSize(Math.round(width*d),Math.round(height*d),false);
  cam.aspect=width/height
 }
 function draw(s,t,motion){
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  const menu=s.state==='ready',now=performance.now(),dt=now-last;
  const started=s.state==='play'&&prev!==s.state;
  if(started)launch=s.dist;
  if(w!==width||h!==height){
   width=w;height=h;adjustSize()
  }else if(menu&&prev===s.state&&course===s.course&&dt<32&&motion)return;
  if(!menu&&motion&&s.state==='play'&&!started){
   limit=clamp(limit+(dt>36?1:dt<24?-.82:-.07),-172,24);
   if(limit>=24||limit<=-172){
    const next=clamp(scale*(limit>0?.82:1.13),.68,1);
    if(next!==scale){scale=next;adjustSize()}limit=0
   }
  }
  prev=s.state;last=now;
  const r=routes[s.course||'rim'],warm=s.course==='t2';
  if(!run||course!==s.course){
   course=s.course;
   run={route:r,road:alignment(r.map),end:s.finish,events:[],checks:[],holes:[],rush:warm,z:0};
   road.build(run);sky.change(r,warm);scene.fog.density=toll?.0094:.0114
  }
  const z=s.dist,tick=motion?t:0,ar=cam.aspect,mobile=ar<.82,panoramic=ar>1.84;
  const x=toll?-(s.pull||0)*1.822:(s.x||0)*laneWidth;
  const speed=s.speed/3.6,quick=motion&&toll&&!menu?ramp(s.speed,98,205):0;
  const steer=menu?0:toll?-s.pull*(1-s.pull)*2.16:s.steer;
  const kick=motion&&!toll&&s.hit?s.hit/.4:0;
  const grad=run.road(z);
  const banking=clamp(grad.curve*speed*speed*.006,-.065,.065);
  const tip=motion?-.061*+s.brake+.024*+!!s.gas+.053*kick*sin(32*s.hit):0;
  const lean=motion?steer*.061+banking+.08*kick*sin(25*s.hit):0;
  const bumps=motion&&!menu?.096*kick*sin(s.hit*27)+.0032*sin(z*.82):0;
  run.z=z;road.display(z,false);
  if(toll)land(s,tick,motion,menu);
  else towns.render(run,false,false);
  items(s,tick,menu,motion);
  road.place(car.root,z,x,.019);
  car.root.rotateY(-steer*(toll?.061:.196));
  car.update(z,steer,lean,!!s.brake,tip,bumps,motion);
  road.place(pose,z,0,.022);
  const u=menu?0:!motion?1:ramp(z-(launch||0),0,21);
  const dw=mobile?10.118:panoramic?8.062:8.883;
  const dist=toll?(mobile?7.128:panoramic?6.922:7.552):dw;
  const ex=toll?x*.81:x*(mobile?.602:.41);
  const ey=toll?(mobile?3.025:panoramic?2.298:2.735):(mobile?6.332:panoramic?4.251:4.872);
  const sx=motion?sin(tick*.65):0;
  const mx=toll?(mobile?.918:1.036):-1.18;
  const mst=toll?(mobile?-.762:-1.69):0;
  const f=mobile?65:panoramic?54:50;
  const menuDist=mobile?(toll?7.358:7.844):panoramic?9.518:8.649;
  const y=(toll?mobile?1.66:1.408:mobile?3.18:2.439);
  const l=(1-u);
  const sway=motion?sin(.63*z)*.0034*quick+kick*.057*sin(28*s.hit):0;
  eye.set(mix(mx+sx*.447,ex,u),mix(y,ey,u)+sway,mix(menuDist,dist,u));
  target.set(mix(mst,ex*.89,u),mix(toll?.95:.788,toll?.531:.12,u),mix(toll?.167:-.636,toll?-8.57:-7.702,u));
  const offset=l*(panoramic?.346:mobile?.403:.443)+u*(toll?-.018:mobile?-.034:panoramic?-.076:-.043);
  cam.fov=mix(mobile?65:panoramic?43:48,f+quick*7.6,u);
  eye.applyQuaternion(pose.quaternion).add(pose.position);
  target.applyQuaternion(pose.quaternion).add(pose.position);
  cam.position.copy(eye);cam.lookAt(target);adjust(cam,0,offset);
  sky.position(cam,pose,tick,menu,!motion);
  if(toll)blur(scene,cam,quick);
  else renderer.render(scene,cam)
 }
 return draw
}
