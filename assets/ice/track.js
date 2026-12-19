import {T,group,mesh,box,round,ell,cyl,rod,plane,path,surface,canvas,texture,vec,soft,glow,PI,TAU,cos,sin,batch,rng,mix,clamp,ink} from '../probox3d/kit.js';
import {ramp} from '../probox3d/kit.js';
export const length=1130;
const navy='#102035',gold='#ffbf09',jade='#008450',ivory='#fffef1';
const paint=(color,shininess=60)=>new T.MeshPhongMaterial({color,shininess,specular:0x65758a,side:T.DoubleSide});
const dark=paint('#0a161e'),sun=paint('#ffbf05'),green=paint('#008451'),chrome=paint('#929da6'),mask=paint('#163047');
const x=s=>15*sin(s/34)+8*sin(.047*s-1.4)+17*sin(.022*s+1);
const slope=s=>(x(s+.5)-x(s-.5));
export const bend=s=>clamp((slope(s+.5)-slope(s-.5))*29,-1,1);
export const line=s=>-2.16*bend(s+5);
const bank=s=>-.32*bend(s);
const Y=s=>-s*.103-1.8*sin(s*.043);
function frame(s){
 const t=vec(slope(s),(Y(s+.5)-Y(s-.5)),-1).normalize(),r=vec(1,0,slope(s)).normalize().applyAxisAngle(t,-bank(s)),u=r.clone().cross(t).normalize();
 return {t,r,u,p:vec(x(s),Y(s),-s)}
}
function point(f,d,h=0){return f.p.clone().addScaledVector(f.r,d).addScaledVector(f.u,h)}
function place(obj,f,d=0,h=0){
 obj.position.copy(point(f,d,h));obj.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(f.r,f.u,f.t.clone().negate()))
}
function flag(c,x,y,w,h){
 c.fillStyle=jade;c.fillRect(x,y,w,h);c.fillStyle='#071419';c.beginPath();
 c.moveTo(x,y);c.lineTo(x+w,y+h);c.lineTo(x+w,y);c.lineTo(x,y+h);c.fill();
 c.strokeStyle=gold;c.lineWidth=h*.15;c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y+h);c.moveTo(x+w,y);c.lineTo(x,y+h);c.stroke()
}
function sled(){
 const root=group(),shell=group(root);
 const sections=[[-1.61,.015,.112,.42],[-1.53,.28,.205,.415],[-1.29,.45,.269,.453],[-1.05,.476,.303,.471],[-.85,.48,.321,.475],[-.60,.482,.321,.476],[.01,.47,.284,.438],[.65,.458,.28,.432],[.94,.428,.29,.436],[1.29,.367,.252,.412],[1.45,.316,.22,.402],[1.52,.11,.15,.393]];
 function skin(i,j,a,b,mat,delta=0){
  const rows=sections.slice(i,j).map(([z,w,h,y])=>Array.from({length:29},(_,k)=>{
   const t=mix(a,b,k/28);return [(w+delta)*sin(t),y+(h+delta)*cos(t),z]
  }));surface(shell,rows,mat,true)
 }
 skin(0,5,-PI,PI,green);skin(4,9,.92,TAU-.92,green);skin(8,12,-PI,PI,green);
 for(const s of [-1,1]){
  skin(0,12,1.32*s,1.82*s,sun,.004);
  skin(0,12,1.82*s,2.69*s,dark,.004);
  skin(0,12,1.193*s,1.268*s,dark,.005);
  skin(0,5,.34*s,.545*s,sun,.005);
  skin(8,12,.34*s,.53*s,sun,.006);
  path(shell,[[-.79,.67],[.02,.61],[.88,.626]].map(([z,y])=>[s*.374,y,z]),.023,dark);
  for(const z of [-1.08,1.012]){
   const a=group(shell,s*.419,.084,z);
   round(a,0,0,0,.063,.065,.752,.028,chrome);
   for(const d of [-1,1])rod(a,[0,.02,d*.22],[0,.195,d*.143],.028,dark);
   rod(a,[0,0,-.34],[0,.066,-.423],.03,chrome);
   round(a,s*.044,.181,0,.178,.158,.77,.076,dark);
   box(a,s*.132,.18,0,.009,.042,.48,gold)
  }
  plane(shell,s*.484,.491,-.303,1.03,.16,ink('island-name',512,80,(c,w,h)=>{
   c.fillStyle=gold;c.fillRect(0,0,w,h);c.fillStyle=navy;c.font='italic 900 77px ANHead';c.textAlign='center';c.fillText('JAMAICA',w/2,67)
  }),s*PI*.5);
 }
 ell(shell,0,.49,.04,.411,.176,1.042,dark,28);
 const bib=ink('race',480,290,(c,w,h)=>{
  c.fillStyle=navy;c.fillRect(0,0,w,h);c.fillStyle=ivory;c.font='900 199px ANHead';c.fillText('01',25,219);flag(c,249,84,197,105)
 });
 plane(shell,0,.425,-1.616,.266,.147,bib,PI);
 plane(shell,0,.424,1.515,.327,.183,bib,0,-.07);
 batch(shell);
 const pilots=[];
 for(let i=0;i<2;i++){
  const p=group(root,0,.48,i?.452:-.455);
  ell(p,0,.19,.075,.284,.222,.24,dark,24);
  for(let s of [-1,1]){
   ell(p,s*.235,.147,.015,.086,.144,.169,i?sun:green,18);
   rod(p,[s*.238,.144,.01],[s*.27,.072,-.28],.079,dark);
   path(p,[[s*.175,.29,-.113],[s*.232,.305,.04],[s*.182,.294,.18]],.025,i?green:sun)
  }
  const head=group(p,0,.407,-.059);
  ell(head,0,0,0,.197,.19,.225,i?green:sun,32);
  ell(head,0,-.028,-.097,.193,.105,.172,mask,32);
  for(let s of [-1,1])cyl(head,s*.184,-.023,-.047,.032,.032,.017,chrome,14).rotation.z=PI/2;
  for(let s of [-1,1]){
   const strip=Array.from({length:16},(_,j)=>{const a=-.96+j*.2;return [s*.056,.184*cos(a),.216*sin(a)]});
   path(head,strip,.014,dark)
  }
  plane(head,0,.001,.227,.134,.069,ink('flag-ja',256,128,(c,w,h)=>flag(c,0,0,w,h)));
  batch(p);pilots.push(p)
 }
 soft(root,0,.028,0,1.42,4.21,.65,'#101734');
 return {root,pilots}
}
function snowfield(rand,secondary){
 const c=canvas(1024,1024,(a,w,h)=>{
  const grad=a.createLinearGradient(0,0,w,0);
  for(const [u,col] of [[0,'#96b9cf'],[.24,'#ddf4ff'],[.51,'#aaceed'],[.72,'#e6f9ff'],[1,'#97b6ce']])grad.addColorStop(u,col);
  a.fillStyle=grad;a.fillRect(0,0,w,h);
  for(let i=0;i<(secondary?1600:4500);i++){
   const x=rand()*w,y=rand()*h;
   a.strokeStyle=i%4?'#ffffff33':'#2a69a922';a.lineWidth=rand()*1.65;
   a.beginPath();a.moveTo(x,y);a.lineTo(x+rand()*14-7,y+rand()*203);a.stroke()
  }
 });
 const m=texture(c,true);m.repeat.set(1,160);m.anisotropy=secondary?2:4;
 return new T.MeshPhongMaterial({map:m,shininess:34,specular:0x697d92,side:T.DoubleSide})
}
function course(scene,rand,secondary){
 const frames=Array.from({length:1301},(_,i)=>frame(i-40));
 const row=(array,c)=>surface(scene,frames.map(f=>array.map(([d,h])=>point(f,d,h).toArray())),c,true);
 row([[-3.12,.29],[-2.74,.082],[-1.8,.024],[0,0],[1.8,.024],[2.74,.082],[3.12,.29]],snowfield(rand,secondary));
 const metal=paint('#7d90a8'),wall=paint('#cde6f0'),rim=paint('#2855a0'),yellow=paint('#ffb600');
 for(const s of [-1,1]){
  row([[s*3,.21],[s*3.36,.55],[s*3.53,1.09],[s*3.55,1.63],[s*3.7,1.72],[s*3.93,1.69],[s*4,.03]],wall);
  row([[s*3.514,1.27],[s*3.531,1.53]],rim);
  row([[s*3.5,1.19],[s*3.52,1.26]],yellow);
  row([[s*3.95,.9],[s*4.08,1.3],[s*6,.8],[s*17,3.34],[s*45,8],[s*110,22]],paint('#e1efff'));
  row([[s*4.02,1.87],[s*4.07,1.97]],metal)
 }
 const lineMat=new T.MeshBasicMaterial({color:0x0b8190,transparent:true,depthWrite:false,opacity:.51,side:T.DoubleSide});
 const pathRows=frames.map((f,i)=>[-.127,.127].map(a=>point(f,line(i-40)+a,.066).toArray()));
 surface(scene,pathRows,lineMat);
 const land=group(scene),branch=['#184758','#245a68','#0d384d'];
 function arch(s,title){
  const g=group(land);place(g,frame(s));
  for(let side of [-1,1]){
   cyl(g,4.43*side,2.7,0,.154,.252,5.7,navy);
   box(g,3.86*side,2.67,0,.087,2.614,.13,'!#fff4dd');
   rod(g,[4.42*side,3.46,0],[2.52*side,5,0],.117,ivory)
  }
  box(g,0,5.28,0,9.61,1.86,.42,navy);
  plane(g,0,5.28,.23,9.52,1.75,ink('gate-'+title,1024,192,(c,w,h)=>{
   c.fillStyle=navy;c.fillRect(0,0,w,h);c.fillStyle=gold;c.fillRect(0,h-17,w,17);
   c.fillStyle=ivory;c.font='italic 900 136px ANHead';c.textAlign='center';c.fillText(title,w/2,135,704);
   for(let x of [23,865])flag(c,x,51,134,76)
  },true));
  box(g,0,4.25,0,8.5,.048,.095,'!#fff9e0')
 }
 arch(11,'JAMAICA');arch(380,'SPLIT  01');arch(766,'SPLIT  02');arch(length,'FINISH');
 for(let s=0;s<length+100;s+=secondary?10:5){
  const f=frame(s);
  for(let d of [-1,1]){
   const a=group(land);place(a,f);
   box(a,4*d,1.28,0,.127,1.61,.105,navy);
   if(s%20===0){
    const post=4.56*d;rod(a,[post,1.08,0],[post,6,0],.077,navy);
    rod(a,[post,6,0],[d*3.37,6,0],.063,navy);
    box(a,d*3.38,5.93,0,.55,.145,.61,'!#fffbf0');
    if(!secondary&&s%40===0)glow(a,d*3.38,5.85,0,1.92,'#fff0bd',.69)
   }
   if(s%(secondary?20:10)===0){
    const v=ink('ja-flag',240,120,(c,w,h)=>flag(c,0,0,w,h));
    rod(a,[d*4.99,1,0],[d*4.99,4.72,0],.026,metal);
    const flagplane=plane(a,d*5.62,4.22,0,1.63,.86,v,d*.39);flagplane.material.side=T.DoubleSide
   }
   if(s%10!==0)box(a,d*3.47,1.391,0,.038,.214,1.88,'!#fff8da');
   if(!secondary||s%20===0){
    const tree=group(land),dist=7.3+rand()*19;
    tree.position.copy(point(f,d*dist,-2.35+dist*.17+rand()*.63));
    const h=4+rand()*14,tint=branch[(rand()*3)|0];
    cyl(tree,0,h*.33,0,.088,.257,h*.74,'#3c4250',6);
    for(let i=0;i<4;i++){
     const rad=h*(.147-.024*i),y=h*(.35+.166*i);
     cyl(tree,0,y,0,.008,rad,h*.389,tint,8);
     cyl(tree,0,y+.051*h,0,.005,rad*.894,h*.334,'#deeefd',8)
    }
   }
  }
 }
 batch(land);land.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false}})
 for(const c of scene.children)if(c.isMesh){c.castShadow=false;c.receiveShadow=false}
}
// One scene render plus a small screen-space pass. Soft focus falls only on the
// peripheral track, never on the sled's central envelope or the DOM-based HUD.
function speedBlur(renderer){
 const target=new T.WebGLRenderTarget(1,1,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,
  samples:Math.min(2,renderer.capabilities.maxSamples || 0)});
 const uniforms={frameTex:{value:target.texture},strength:{value:0},portrait:{value:0}};
 const material=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,toneMapped:false,
  vertexShader:`
   varying vec2 uvScene;
   void main(){
    uvScene=uv;
    gl_Position=vec4(position.xy,0.,1.);
   }`,
  fragmentShader:`
   varying vec2 uvScene;
   uniform sampler2D frameTex;
   uniform float strength;
   uniform float portrait;
   void main(){
    vec2 p=uvScene-vec2(.5,.55);
    float edges=smoothstep(mix(.21,.26,portrait),.49,abs(p.x));
    float ground=1.-smoothstep(.05,.62,uvScene.y);
    float floorEdge=ground*smoothstep(.21,.43,abs(p.x))*.26;
    float edge=max(edges,floorEdge);
    vec4 source=texture2D(frameTex,uvScene);
    if(edge>.015){
     // Sample away from the vanishing point along the optical flow of the ice.
     vec2 d=p*strength*edge;
     vec4 streak=source*.25;
     streak+=texture2D(frameTex,clamp(uvScene-d*.4,.001,.999))*.20;
     streak+=texture2D(frameTex,clamp(uvScene+d*.26,.001,.999))*.20;
     streak+=texture2D(frameTex,clamp(uvScene+d*.58,.001,.999))*.21;
     streak+=texture2D(frameTex,clamp(uvScene+d,.001,.999))*.14;
     source=mix(source,streak,edge);
    }
    gl_FragColor=source;
    #include <colorspace_fragment>
   }`});
 const pass=new T.Scene(), camera=new T.Camera();
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),material);
 quad.frustumCulled=false;pass.add(quad);
 const size=new T.Vector2();
 return function render(scene,cam,strength,portrait){
  renderer.getDrawingBufferSize(size);
  if(target.width!==size.x||target.height!==size.y)target.setSize(size.x,size.y);
  uniforms.strength.value=strength;
  uniforms.portrait.value=Number(portrait);
  renderer.setRenderTarget(target);renderer.render(scene,cam);
  renderer.setRenderTarget(null);renderer.render(pass,camera)
 }
}
export async function rink(view,{secondary=false}={}){
 // The optional rival view has its own lightweight renderer, but deterministic
 // art: opening it cannot consume the primary view's seeded decoration values.
 const rand=rng(1476),renderer=new T.WebGLRenderer({
  canvas:view,antialias:!secondary,powerPreference:'high-performance'
 });
 let bg;
 try{bg=await new T.TextureLoader().loadAsync('/assets/jelly3d/coast.webp')}
 catch(error){
  if(!secondary){renderer.dispose();throw error}
 }
 if(bg){bg.colorSpace=T.SRGBColorSpace;bg.mapping=T.EquirectangularReflectionMapping}

 const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.055,secondary?144:187);
 scene.fog=new T.FogExp2(0xc1d9eb,.0121);scene.background=bg||new T.Color(0xc1d9eb);scene.backgroundRotation.y=2.49;
 const sunlamp=new T.DirectionalLight('#fff1d8',2.68);sunlamp.position.set(4,7,3);
 scene.add(sunlamp,new T.HemisphereLight(0xe0f2ff,0xabb5db,1.508));
 course(scene,rand,secondary);
 const team=sled();scene.add(team.root);
 let frost;
 if(!secondary){
  const snow=new Float32Array(870*3);
  for(let i=0;i<snow.length;i++)snow[i]=rand()*72-36;
  const buf=new T.BufferGeometry();buf.setAttribute('position',new T.BufferAttribute(snow,3));
  frost=new T.Points(buf,new T.PointsMaterial({size:.049,color:0xffffff,opacity:.76,transparent:true}));scene.add(frost)
 }
 let width,height,dpr,blend=1,blur,phase,budget=.0167,firstPhase=0,slowFor=0,lowQuality=false,blurState,disposed=false;
 function draw(s,dt){
  if(draw.lost())return;
  const w=view.clientWidth,h=view.clientHeight,pixelRatio=devicePixelRatio;
  if(w<2||h<2)return;
  if(w!==width||h!==height||pixelRatio!==dpr){
   width=w;height=h;dpr=pixelRatio;
   const maxRatio=secondary?1:(w<700?1.43:1.54),maxPixels=secondary?310000:1750000;
   renderer.setPixelRatio(Math.min(pixelRatio,maxRatio,Math.sqrt(maxPixels/(w*h))));
   renderer.setSize(w,h,false);
   cam.aspect=w/h
  }
  const quiet=secondary||s.quiet;
  const intro=s.mode==='ready',f=frame(s.dist),q=clamp(s.speed/39);
  place(team.root,f,s.x,.044+.009*s.x*s.x);
  team.root.rotateY(-.073*s.v);team.root.rotateZ(-s.tilt*.083);
  team.pilots.forEach((p,i)=>{p.rotation.z=-s.tilt*.255;p.rotation.x=-(intro?.1:.12+q*.35)-i*.073;p.position.y=.48-q*.087});
  blend=intro?1:quiet?0:s.mode==='paused'?blend:Math.max(0,blend-dt*1.85);
  const m=ramp(blend,0,1),portrait=cam.aspect<1;
  const eye=point(frame(s.dist-4.65),s.x*.74,2.56);
  const target=point(frame(s.dist+5.01),s.x*.61,.59);
  if(m>0){
   const angle=(portrait?-2.62:-2.31)+(quiet?0:sin(s.clock*.49)*.104);
   const centre=point(f,portrait?.14:.49,portrait?.4:.49);
   const dist=portrait?4.72:4.03;
   eye.lerp(point(f,dist*sin(angle),1.34).addScaledVector(f.t,-dist*cos(angle)),m);
   target.lerp(centre,m)
  }
  cam.position.copy(eye);cam.up.copy(vec(0,1,0).lerp(f.u,quiet?.05:.4));
  cam.lookAt(target);
  // Preserve horizontal room when the split is especially tall and thin.
  const narrow=clamp((.50-cam.aspect)*65,0,22);
  cam.fov=mix(57+(quiet?0:q*12)+(portrait?11:0)+narrow,portrait?61+narrow:Math.max(31,52/cam.aspect),m);
  cam.updateProjectionMatrix();
  if(secondary){renderer.render(scene,cam);return}
  frost.visible=!quiet;frost.position.copy(cam.position);frost.position.y-=s.clock%6;
  const racing=s.mode==='run'||s.mode==='push';
  if(s.mode!==phase&&s.mode==='push'){
   budget=.0167;firstPhase=0;slowFor=0;lowQuality=false
  }
  phase=s.mode;
  if(racing&&dt>0){
   firstPhase+=dt;
   // Ignore isolated stalls. If the device is consistently under ~28 FPS,
   // go straight to the canvas for the remainder of this run.
   if(dt<=.1){
    budget+=(dt-budget)*(1-Math.exp(-dt*3));
    if(firstPhase>2)slowFor=budget>.036?slowFor+dt:Math.max(0,slowFor-dt);
   }else if(firstPhase>2)slowFor+=.1;
   if(slowFor>1.35)lowQuality=true;
  }
  const strength=!s.quiet&&racing&&!lowQuality?ramp(q,.23,.88)*(portrait?.103:.136):0;
  const active=strength>.003;
  const state=active?'active':s.quiet?'reduced':lowQuality?'scaled-back':'off';
  if(blurState!==state){view.dataset.speedBlur=blurState=state}
  if(active)(blur??=speedBlur(renderer))(scene,cam,strength,portrait);
  else renderer.render(scene,cam)
 }
 draw.lost=()=>disposed||renderer.getContext().isContextLost();
 draw.dispose=()=>{
  if(disposed)return;
  disposed=true;
  renderer.dispose();
  // The split owner replaces its canvas on teardown. Losing its context clears
  // driver allocations without disposing shared material/geometry caches.
  if(secondary)renderer.forceContextLoss();
  scene.clear();
  bg?.dispose();
 };
 return draw
}
