import {T,PI,TAU,group,plane} from '../probox3d/kit.js';
export function water(scene,renderer){
 const refl=new T.PerspectiveCamera(),target=new T.WebGLRenderTarget(264,392,{depthBuffer:true});
 const uni={river:{value:target.texture},clock:{value:0},flow:{value:0},mirror:{value:new T.Matrix4()}};
 const mat=new T.ShaderMaterial({uniforms:uni,vertexShader:`
 uniform mat4 mirror;
 varying vec3 wp;varying vec4 point;
 void main(){
  vec4 v=modelMatrix*vec4(position,1.);
  point=mirror*v;wp=v.xyz;
  gl_Position=projectionMatrix*viewMatrix*v;
 }`,fragmentShader:`
 varying vec3 wp;varying vec4 point;
 uniform sampler2D river;uniform float clock,flow;
 float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1353,.1627,.1738));q+=dot(q,q.yzx+19.17);return fract((q.x+q.y)*q.z);}
 float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
 }
 void main(){
  vec2 pos=wp.xz-vec2(0.,flow);
  float d=distance(cameraPosition,wp),edge=smoothstep(2.3,6.5,abs(pos.x));
  float wave=noise(pos*vec2(2.,12.)+vec2(clock*.31,-clock*.8))-.5;
  float q=noise(pos*vec2(3.,19.)+wave*.55-vec2(.42,.34)*clock)-.5;
  float shoal=noise(pos*.47+clock*.064);
  vec2 uv=point.xy/point.w*.5+.5;
  vec3 reflection=texture2D(river,clamp(uv+vec2(wave*.016,q*.033+wave*.022),.001,.999)).rgb;
  vec3 blue=mix(vec3(.005,.264,.255),vec3(.026,.76,.635),shoal*.81+q*.14+wave*.15+.08);
  vec3 hue=mix(blue,vec3(.007,.20,.129),edge*.42);
  float fres=1.-clamp(cameraPosition.y/d,0.,1.);
  vec3 col=mix(hue,reflection,.20+edge*.29+fres*fres*.46);
  col+=smoothstep(.483,.597,q+wave*.61)*vec3(.60,.7,.54);
  col=mix(col,vec3(.37,.86,.795),smoothstep(14.,47.,d));
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`});
 const lake=plane(scene,0,0,-24,130,117,mat,0,-PI/2);
 let frame=0;
 return (cam,at,t,dist,force)=>{
  uni.clock.value=t;uni.flow.value=dist;
  if(force||frame++%3===0){
   if((target.width>target.height)!==(cam.aspect>1))target.setSize(target.height,target.width);
   refl.position.copy(cam.position);refl.position.y*=-1;
   refl.up.set(0,-1,0);refl.lookAt(at.x,-at.y,at.z);refl.updateMatrixWorld();
   refl.projectionMatrix.copy(cam.projectionMatrix);refl.projectionMatrix.elements[8]*=-1;
   uni.mirror.value.multiplyMatrices(refl.projectionMatrix,refl.matrixWorldInverse);
   lake.visible=false;renderer.setRenderTarget(target);renderer.render(scene,refl);renderer.setRenderTarget(null);lake.visible=true
  }
 }
}
