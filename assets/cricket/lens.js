import {T} from '../probox3d/kit.js';

// Render the pitch in linear light, preserving highlights on the bat and zinc.
// Only blur behind the play. Keep the live ball and the entire approach sharp.
// The DOM scoreboard, swipe guides and accessible text never pass through here.
export function matchLens(renderer,camera,mobile){
 if(!renderer.extensions.has('EXT_color_buffer_float'))return null;
 const target=new T.WebGLRenderTarget(1,1,{
  type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),
  samples:mobile?0:Math.min(2,renderer.capabilities.maxSamples)
 });
 const uniforms={
  frame:{value:target.texture},depth:{value:target.depthTexture},
  texel:{value:new T.Vector2()},lens:{value:new T.Vector2(camera.near,camera.far)},
  focus:{value:8},aperture:{value:1},sunUV:{value:new T.Vector2()}
 };
 const mat=new T.ShaderMaterial({
  uniforms,depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 v;
   void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`uniform sampler2D frame,depth;
   uniform vec2 texel,lens,sunUV;
   uniform float focus,aperture;
   varying vec2 v;
   float metres(vec2 p){
    float z=texture2D(depth,p).x;
    return lens.x*lens.y/(lens.y-z*(lens.y-lens.x));
   }
   void main(){
    float z=metres(v);
    vec3 col=texture2D(frame,v).rgb;
    float farBlur=smoothstep(focus,focus*2.8,z);
    float radius=mix(.36,aperture,farBlur);
    vec3 blur=vec3(0.),bloom=vec3(0.);
    float contact=0.;
    vec2 ray=vec2(1.,0.);
    for(int i=0;i<6;i++){
     ray=mat2(.5,.866025,-.866025,.5)*ray;
     vec2 d=ray*texel;
     vec3 detail=texture2D(frame,v+d*radius).rgb;
     blur+=detail;
     vec2 wide=v+d*(3.5+float(i)*.81);
     vec3 c=texture2D(frame,wide).rgb;
     bloom+=max(vec3(0.),c-.76);
     float edge=(z-metres(wide))/max(z,1.);
     contact+=smoothstep(.006,.026,edge)*(1.-smoothstep(.04,.12,edge));
    }
    col=mix(col,blur/6.,.19+farBlur*.65);
    col*=1.-contact*.058;
    col+=bloom*.028;
    vec2 p=v-.5;
    float fall=1.-.41*dot(p,p);
    float light=exp(-3.7*dot(v-sunUV,v-sunUV));
    col+=vec3(.047,.022,.006)*light;
    col*=fall*1.24;
    col*=vec3(1.015,1.012,1.);
    col=pow(max(col,vec3(0.)),vec3(1.09,1.063,1.026));
    vec3 knee=max(col-.55,0.);
    col=min(col,vec3(.55))+.45*knee/(knee+.45);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 });
 const post=new T.Scene(),orthographic=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const screen=new T.Mesh(new T.PlaneGeometry(2,2),mat);
 screen.frustumCulled=false;post.add(screen);
 const sun=new T.Vector3(),size=new T.Vector2();
 return {
  draw(scene,distance,portraitMode){
   renderer.getDrawingBufferSize(size);
   target.setSize(size.x,size.y);
   uniforms.texel.value.set(1/size.x,1/size.y);
   uniforms.focus.value=distance;
   uniforms.aperture.value=portraitMode?Math.min(2.45,size.y*.0031):Math.min(1.51,size.y*.00198);
   sun.set(-13.5,13,-9).transformDirection(camera.matrixWorldInverse);
   if(sun.z<-.001){
    sun.applyMatrix4(camera.projectionMatrix);
    uniforms.sunUV.value.set(.5+.5*sun.x,.5+.5*sun.y);
   }else uniforms.sunUV.value.set(-3,-3);
   renderer.setRenderTarget(target);
   renderer.render(scene,camera);
   renderer.setRenderTarget(null);
   renderer.render(post,orthographic);
  },
  dispose(){target.dispose();screen.geometry.dispose();mat.dispose()}
 };
}
