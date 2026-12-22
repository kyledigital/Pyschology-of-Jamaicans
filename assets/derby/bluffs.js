import {T,geometry,mesh,TAU,cos,sin,clamp,rng} from '../probox3d/kit.js';

// Small headlands in the bay and the long mountain wall use the same world-scale
// weathering. A dense strip on the high-water mark keeps a pale beach at water level.
export function escarpments(scene,u,noise,sea,small){
 const shader=new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,
  vertexShader:`varying vec3 where,N;
   void main(){
    where=position;N=normal;
    gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
   }`,
  fragmentShader:noise+`
   varying vec3 where,N;
   void main(){
    vec3 ns=normalize(N); if(ns.y<0.)ns=-ns;
    vec2 uv=where.xz+where.y*vec2(.25,-.34);
    float sun=dot(ns,normalize(vec3(-.9,1.,.36)));
    float h=where.y+84.;
    float r=length(cameraPosition-where);
    float tree=fb(uv*1.05)*.68+fb(where.xy*.67)*.32;
    float val=fb(uv*.14);
    float stratum=fb(vec2(uv.x*.4,where.y*1.2+uv.y*.27));
    float limestone=smoothstep(1.06,1.36,1.-ns.y+.39*val+.35*stratum-.09);
    vec3 earth=mix(vec3(.32,.285,.24),vec3(.94,.85,.65),smoothstep(.31,.77,stratum));
    vec3 forest=mix(vec3(.009,.17,.13),vec3(.15,.43,.17),smoothstep(.2,.6,val));
    forest=mix(forest,vec3(.67,.78,.22),smoothstep(.47,.94,tree+.8*(val-.45)));
    vec3 col=mix(forest,earth,limestone);
    col*=.65+.45*max(sun,0.)+.27*(tree-.5);
    col=mix(col,vec3(1.,.881,.62),1.-smoothstep(1.,3.2,h+2.*tree));
    col=mix(col,vec3(.92,.99,.99),1.-smoothstep(.1,.75,h));
    float haze=1.-exp(-.00122*r-.0000011*r*r);
    gl_FragColor=vec4(mix(col,vec3(.63,.87,.98),haze),1.);
   }`});
 const rand=rng(137);
 return (x,z,rx,rz,ht,seed)=>{
  const pos=[],idx=[],count=small?68:112,rings=small?21:34;
  const bx=sin(seed)*.22,bz=cos(seed*11)*.28;
  for(let j=0;j<=rings;j++){
   const u=Math.max(0,(j-1)/(rings-1));
   for(let i=0;i<=count;i++){
    const a=TAU*i/count;
    const toe=.078*sin(3*a+seed)+.05*cos(8*a+seed)+.026*sin(13*a);
    const flutes=.062*sin(14*a+seed+u*3)+.027*sin(31*a+seed+u*7);
    const ledge=Math.sin(u*15+4*toe)*.029+Math.sin(u*34+2*toe)*.011;
    const radius=(1-u)*(1+toe+flutes+ledge+(rand()-.5)*.036);
    const xx=cos(a)*radius+u*bx,zz=sin(a)*radius+u*bz;
    const fold=.124*sin(xx*6.13+seed+zz*3.22)+.071*cos(zz*11+4*xx)+.024*sin((xx-zz)*21);
    const ht0=(1-(1-u)**2.12)*(.83+fold+.023*rand());
    const y=j===0?-4:.62+ht*ht0;
    pos.push(x+rx*xx,sea+y,z+rz*zz);
    if(i&&j){const b=j*(count+1)+i;idx.push(b-count-2,b-1,b,b-count-2,b,b-count-1)}
   }
  }
  const land=mesh(scene,geometry(pos,idx),shader);land.castShadow=land.receiveShadow=false;
 }
}
