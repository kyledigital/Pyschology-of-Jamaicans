import {T,TAU,PI,group,mesh,geometry,canvas,texture,rng,sin,cos,pow,abs,max,min,mix,clamp,ramp,box,glow,batch,vec} from './kit.js';
const skies=[],hills=new Map();
const colour=(a,b,f)=>a.map((v,i)=>Math.round(mix(v,b[i],f)));
const rgb=a=>'rgb('+a.join(',')+')';
function makeSky(dusk){
 if(skies[+dusk])return skies[+dusk];
 const rnd=rng(3002),w=4096,h=960,zero=760;
 const tex=texture(canvas(w,h,(a,w,h)=>{
  const gradient=a.createLinearGradient(0,0,0,zero);
  const stops=dusk?[[0,'#233053'],[.39,'#644e82'],[.58,'#ab6a88'],[.76,'#f48267'],[.88,'#ffbc62'],[.985,'#ffe2a4'],[1,'#fed1a6']]:
  [[0,'#105194'],[.27,'#227bc4'],[.57,'#40a7dc'],[.738,'#82d0ed'],[.87,'#a5e1f5'],[.97,'#ffebc9'],[1,'#fee1b9']];
  stops.forEach(([p,c])=>gradient.addColorStop(p,c));a.fillStyle=gradient;a.fillRect(0,0,w,h);
  // Long feathered high cirrus.
  for(let i=0;i<54;i++){
   let x=rnd()*w,y=293+rnd()*336,s=46+rnd()*270;
   for(let j=0;j<12;j++){
    a.strokeStyle=dusk?'rgba(255,175,152,.038)':'rgba(255,252,222,.065)';
    a.lineWidth=1+rnd()*6;
    a.beginPath();a.moveTo(x+rnd()*98,y+rnd()*12);a.quadraticCurveTo(x+s*.5,y+8,x+s+rnd()*48,y+rnd()*28);a.stroke()
   }
  }
  // Lit cloud banks. Several tonal layers build volume without a ray march.
  function cloud(x,y,s){
   for(const offset of [-w,0,w]){
    if(x+offset+s*1.3<0||x+offset-s*1.3>w)continue;
    a.save();a.translate(x+offset,y);a.scale(s,s*.58);
    const shape=[];
    for(let i=0;i<31;i++){
     const u=rnd()*2-1,r=.1+(1-u*u)*(.12+.28*rnd());
     shape.push([u,-r*.46-rnd()*.34*(1-u*u),r,r*(.42+rnd()*.72)])
    }
    const top=dusk?[255,194,126]:[255,252,227],bottom=dusk?[150,82,108]:[173,207,223];
    function bank(dy,filter,a0,col){
     a.beginPath();
     for(const [u,v,r,q] of shape){
      a.moveTo(u+r*filter,v+dy);a.ellipse(u,v+dy,r*filter,q*filter,0,0,TAU)
     }
     a.globalAlpha=a0;a.fillStyle=col;a.fill()
    }
    bank(-.034,1,.81,rgb(top));
    const grad=a.createLinearGradient(0,-.96,0,.11);
    for(const [u,f] of [[0,.025],[.39,.18],[.69,.47],[.89,.74],[1,.9]])grad.addColorStop(u,rgb(colour(top,bottom,f)));
    bank(.013,.986,.97,grad);bank(.055,.825,.2,rgb(bottom));
    a.restore()
   }
  }
  for(let i=0;i<19;i++)cloud(i*w/19+rnd()*102,385+rnd()*196,52+rnd()*130);
  for(let i=0;i<36;i++)cloud(i*w/36+rnd()*76,626+rnd()*90,25+rnd()*105);
  // Low sun, warm scattering and a weak highlight tracing the clouds.
  const sx=w*(dusk?.575:.514),sy=dusk?zero-117:zero-266;
  const g=a.createRadialGradient(sx,sy,1,sx,sy,dusk?554:350);
  for(const [u,alpha] of [[0,1],[.05,.88],[.09,.51],[.21,.27],[.5,.11],[1,0]])g.addColorStop(u,'rgba(255,204,104,'+alpha+')');
  a.fillStyle=g;a.fillRect(0,0,w,h);
  a.fillStyle=dusk?'#fffbd9':'#fffef1';a.beginPath();a.arc(sx,sy,dusk?32:22,0,TAU);a.fill()
 }));
 tex.wrapS=T.RepeatWrapping;
 const n=128,positions=[],indices=[],uv=[];
 for(let i=0;i<=n;i++){
  const t=(i/n-.5)*TAU;
  for(let j=0;j<2;j++){
   positions.push(285*sin(t),285*(j*960-200)*TAU/w,-285*cos(t));
   uv.push(i/n,j)
  }
  if(i){const k=i*2;indices.push(k-2,k,k-1,k-1,k,k+1)}
 }
 const dome=mesh(null,geometry(positions,indices,uv),new T.MeshBasicMaterial({map:tex,fog:false,depthWrite:false,side:T.DoubleSide}));
 dome.renderOrder=-100;dome.frustumCulled=false;
 dome.castShadow=dome.receiveShadow=false;skies[+dusk]=dome;
 return dome
}
const daylight=['#94b7c6','#719ba9','#417478','#356356'],evening=['#ce867e','#9b6272','#5f5165','#334356'];
function ranges(route,dusk){
 const key=route.id+Number(dusk);
 if(hills.has(key))return hills.get(key);
 const scene=group(),rnd=rng(123+route.no*717),n=320,coastal=['coast','west','east'].includes(route.id),tall=route.id==='hills',city=route.id==='kingston';
 const hillPalette=dusk?evening:daylight;
 const waterSide=route.id==='west'?1:-1;
 const colors=[],pos=[],idx=[],v=vec();
 const roof=[],mist=new T.Color(dusk?'#f1a081':coastal?'#bad9dd':'#c6d5d1');
 for(let layer=0;layer<4;layer++){
  const distance=232-layer*32,base=new T.Color(hillPalette[layer]);
  const ridge=[],p=layer*.5+route.no;
  for(let i=0;i<n;i++){
   const t=(i/n-.5)*TAU,x=sin(t),z=-cos(t);
   const sea=coastal?ramp(x*waterSide,-.25,.51):0;
   const high=clamp(.46+.14*sin(t*3+p)+.094*cos(9*t+p)+.148*sin(t*7-p)+.053*sin(t*22+p)+.043*cos(t*31)+.02*cos(t*61)+.014*rnd(),.07,.99);
   const height=((tall?.218:city?.142:.138)*(1-.19*layer)+high*(tall?.24:.18)-.037*layer)*(1-sea)-sea*.24;
   ridge.push([x,z,height*distance]);
  }
  for(let i=0;i<n;i++){
   const [x,z,h]=ridge[i],slope=h-ridge[(i+1)%n][2];
   const tint=base.clone().multiplyScalar(clamp(1+.043*slope+.035*rnd(),.78,1.18));
   const k=pos.length/3;
   for(let j=0;j<4;j++){
    const r=distance-j*4;
    v.set(x*r,j===0?h:j===1?h*.73:j===2?h*.44:-54,z*r);
    pos.push(v.x,v.y,v.z);
    const lit=tint.clone().lerp(mist,[.031,.119,.48,.99][j]);
    colors.push(lit.r,lit.g,lit.b)
   }
   const next=i===n-1?k-(n-1)*4:k+4;
   for(let j=0;j<3;j++)idx.push(k+j,k+j+1,next+j,next+j,k+j+1,next+1+j);
   if(layer===3&&h>3)for(let k=0;k<(city?11:2);k++){
    const y=rnd()*(h*.91-1)+.5,u=126;
    roof.push([x*u+rnd()*1.4,y,z*u+rnd()*1.7,dusk?(rnd()>.34?'#ffd271':'#fe9c52'):['#ead8af','#b9b298','#dfb294','#a5b6a8'][k%4]])
   }
  }
 }
 const geo=geometry(pos,idx,null,null,colors);
 const o=mesh(scene,geo,new T.MeshBasicMaterial({vertexColors:true,fog:false,side:T.DoubleSide}));
 o.castShadow=o.receiveShadow=false;o.renderOrder=-20;
 // Tiny sunlit walls on the slopes. Small light points take their place at dusk.
 const points=geometry(roof.flatMap(([x,y,z])=>[x,y,z]),null,null,new Float32Array(roof.length*3),roof.flatMap(row=>new T.Color(row[3]).toArray()));
 const homes=new T.Points(points,new T.PointsMaterial({vertexColors:true,fog:false,size:dusk?.75:1.02,sizeAttenuation:true}));
 homes.renderOrder=-19;scene.add(homes);
 if(city){
  const buildings=group(scene);
  for(let i=0;i<132;i++){
   const t=rnd()*TAU,x=sin(t)*102,z=-cos(t)*102,w=2+rnd()*6,h=1+pow(rnd(),4)*12;
   const base=dusk?'#3b3e53':['#9aa8a1','#a4a19a','#96b1bc','#b0b6bc'][i%4];
   box(buildings,x,h*.5-2,z,w,h+4,3,'!'+base);
   box(buildings,x,h+.232,z,w*.52,.54,1.8,'!'+base);
   if(h>4)for(let y=2;y<h;y+=1.6)box(buildings,x,y,z,w+.05,.37,3.04,dusk&&rnd()>.7?'!#ffb765':dusk?'!#333749':'!#778a91')
  }
  batch(buildings);buildings.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.fog=false;o.castShadow=false}})
 }
 // Keep distant terrain outside the loaded stretch of road.
 scene.scale.setScalar(2.45);
 hills.set(key,scene);return scene
}
function ocean(){
 const water=group(),g=new T.PlaneGeometry(640,575,1,1);
 const m=new T.ShaderMaterial({
  uniforms:{time:{value:0},warm:{value:0}},
  vertexShader:'varying vec3 v; void main(){vec4 p=modelMatrix*vec4(position,1.);v=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:[
   'varying vec3 v; uniform float time, warm;',
   'void main(){vec2 p=v.xz;float d=length(p-cameraPosition.xz);',
   'float k=sin(p.y*2.4+sin(p.x*2.2)+time)+.57*cos(p.x*3.33+p.y*5.3+time*1.21)+.51*sin(p.y*7.8-time);',
   'vec3 sea=mix(vec3(.01,.51,.54),vec3(.017,.12,.20),warm);',
   'sea+=.055*k*(1.-smoothstep(22.,95.,d));sea+=vec3(.83,.86,.64)*smoothstep(1.71,2.0,k)*(1.-smoothstep(14.,80.,d));',
   'gl_FragColor=vec4(mix(sea,mix(vec3(.37,.69,.78),vec3(.78,.39,.29),warm),smoothstep(35.,200.,d)),1.);',
   '#include <colorspace_fragment>','}'
  ].join('\n')
 });
 const wave=mesh(water,g,m);wave.rotation.x=-PI/2;wave.castShadow=wave.receiveShadow=false;return {water,m}
}
export function lighting(scene,renderer,small){
 const sun=new T.DirectionalLight(0xffecc0,2.48),skyFill=new T.HemisphereLight(0xfffaff,0xb2a5aa,2.04);
 const edge=new T.DirectionalLight(0xaee3ff,.53);
 edge.position.set(5,2,4);
 scene.add(sun,sun.target,skyFill,edge);
 sun.castShadow=true;
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=T.PCFShadowMap;
 const sh=sun.shadow;
 sh.mapSize.setScalar(small?1024:1536);
 sh.normalBias=.017;sh.bias=-.00021;sh.radius=1.58;
 const fog=new T.FogExp2(0xffefcd,.0122);scene.fog=fog;
 const {water,m}=ocean();scene.add(water);
 let dome,ridge,route,late,lastSize;
 function change(r,dusk){
  if(r===route&&dusk===late)return;
  route=r;late=dusk;
  if(dome)scene.remove(dome,ridge);
  dome=makeSky(late);ridge=ranges(r,late);scene.add(dome,ridge);
  const coastal=['coast','west','east'].includes(r.id);
  water.visible=coastal;m.uniforms.warm.value=+late;
  if(late){
   sun.color.set('#ffb363');sun.intensity=2.18;
   edge.color.set('#ae8ae3');edge.intensity=.49;
   skyFill.color.set('#a6b5eb');skyFill.groundColor.set('#b47474');skyFill.intensity=1.42;
   fog.color.set('#ef9d81');fog.density=.0122;scene.background=new T.Color('#754669')
  }else{
   sun.color.set('#ffe7b6');sun.intensity=2.52;
   edge.color.set('#b5ddff');edge.intensity=.42;
   skyFill.color.set('#e1f2ff');skyFill.groundColor.set('#bab1a4');skyFill.intensity=2.05;
   fog.color.set(coastal?'#bad9dd':'#c6d5d1');fog.density=.0117;scene.background=new T.Color('#297cba')
  }
 }
 const offset=vec(),target=vec();
 function position(camera,player,t,close,quiet){
  dome.position.copy(camera.position);dome.position.y-=.5;
  dome.rotation.y=(quiet?0:.00062*t);
  ridge.position.copy(camera.position);ridge.position.y-=2;
  water.position.set(camera.position.x,-4.05,camera.position.z);m.uniforms.time.value=quiet?0:t;
  const d=close?10:23;
  if(d!==lastSize){
   Object.assign(sh.camera,{left:-d,right:d,bottom:-d,top:d,near:1,far:119});
   sh.camera.updateProjectionMatrix();lastSize=d
  }
  target.copy(player.position);target.z-=close?0:9;
  // Stabilise distant shadows as the camera tracks the road.
  const texel=2*d/sh.mapSize.x;
  target.multiplyScalar(1/texel).round().multiplyScalar(texel);
  sun.target.position.copy(target);
  offset.set(late?-.88:-.76,late?.48:1.09,late?-.45:-.553).normalize().multiplyScalar(53);
  sun.position.copy(target).add(offset)
 }
 return {change,position,sun,skyFill}
}
