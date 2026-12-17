import {T} from '../probox3d/kit.js';
import {scene,renderer,camera,moon,horizon,halo,draw,motion,$} from './calf-world.js';
const screen=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
const target=new T.WebGLRenderTarget(1,1,{depthBuffer:true,samples:innerWidth>800?2:0});
const lens=new T.ShaderMaterial({
 uniforms:{road:{value:target.texture},amount:{value:0},danger:{value:0},dawn:{value:0}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`
 varying vec2 v;
 uniform sampler2D road;
 uniform float amount,danger,dawn;
 void main(){
  vec2 delta=v-vec2(.5,.635);
  float k=smoothstep(.21,.63,length(delta*vec2(1.28,1.)));
  vec3 c=texture2D(road,v).rgb;
  if(amount>.001 && k>.01){
   for(int i=1;i<7;i++)c+=texture2D(road,v-delta*(float(i)-3.5)*amount*.014*k).rgb;
   c/=7.;
  }
  c*=1.-k*.52;
  c+=vec3(.14,.007,.001)*k*k*danger;
  c+=vec3(.36,.13,.035)*dawn*smoothstep(.29,1.,v.y);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
 }`
});
screen.add(new T.Mesh(new T.PlaneGeometry(2,2),lens));
const rear=new T.PerspectiveCamera(34,2,.06,29),size=new T.Vector2();
let rect;const resize=()=>rect=$('glass').getBoundingClientRect();
addEventListener('resize',resize);export function shoot(base,girl,bull,speed,danger,dawn,play){
 renderer.getDrawingBufferSize(size);
 if(target.width!==size.x||target.height!==size.y)target.setSize(size.x,size.y);
 if(play)bull.visible=false;
 renderer.setRenderTarget(target);draw(base);renderer.setRenderTarget(null);
 const u=lens.uniforms;
 u.amount.value=motion&&play?speed:0;u.danger.value=danger;u.dawn.value=dawn;
 renderer.render(screen,ortho);
 if(!play||$('glass').hidden){rect=null;return}
 resize();
 const {left,bottom,width,height}=rect;
 rear.aspect=width/height;rear.fov=29+Math.max(0,7-bull.position.z)*5.3;rear.updateProjectionMatrix();
 rear.position.set(girl.position.x,1.24,.18);
 rear.lookAt(bull.position.x,1.35,bull.position.z);
 girl.visible=horizon.visible=moon.visible=halo.visible=false;bull.visible=true;
 renderer.setScissorTest(true);renderer.setScissor(left,innerHeight-bottom,width,height);
 renderer.setViewport(left,innerHeight-bottom,width,height);
 scene.background=scene.fog.color;renderer.render(scene,rear);scene.background=null;
 renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight);
 girl.visible=horizon.visible=moon.visible=halo.visible=true
}
