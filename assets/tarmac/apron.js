import {T,group,mesh,box,cyl,round,ell,rod,vec,quad,plane,path,canvas,texture,PI,TAU,cos,sin,batch,soft,glow,rng,mix,clamp,ramp} from '../probox3d/kit.js';
import {jet,truck} from './fleet.js';
const asphalt='#343843',ivory='#e8e3cc',yellow='#f5b928',rim='#183341',whiteLight='!#fff2b4';
function scenery(scene,road){
 const r=rng(67),g=group(scene);
 road.wrapS=road.wrapT=T.RepeatWrapping;road.repeat.set(19,21);road.anisotropy=6;
 const ground=new T.MeshPhongMaterial({map:road,color:0x999baa,specular:0x373435,shininess:12,bumpMap:road,bumpScale:.033});
 plane(g,0,0,0,310,280,ground,0,-PI/2);
 const mark=(x,z,w,d,c)=>box(g,x,.013,z,w,.017,d,c);
 for(let i=-14;i<=14;i++){mark(i*8,0,.022,152,'#383642');mark(0,i*8,194,.026,'#393a43')}
 for(let s of [-1,1]){
  const x=s*19;
  for(let z=-3;z<=23;z+=2)mark(x,z,.239,1.52,yellow);
  mark(x,21,4.7,.28,yellow);
  mark(x,22.1,2.4,.14,yellow);
  for(const m of [-1,1]){
   mark(x+17.41*m,8,.156,39,ivory);
   mark(x+17.71*m,8,.153,39,'#b64333');
   mark(x+m*13.93,-11.54,6.9,.154,ivory);
   for(let k=0;k<12;k++)mark(x+16.38*m,-10+k*3,1.39,.169,ivory)
  }
  const arc=new T.CatmullRomCurve3([vec(0,.024,-43),vec(0,.024,-35),vec(.49*x,.024,-23),vec(x,.024,-12),vec(x,.024,0)]);
  mesh(g,new T.TubeGeometry(arc,42,.088,5,false),yellow);
  const decal=texture(canvas(384,210,(c,w,h)=>{
   c.fillStyle='#efae24';c.fillRect(0,0,w,h);c.strokeStyle='#232731';c.lineWidth=8;c.strokeRect(10,10,w-20,h-20);
   c.fillStyle='#222329';c.textAlign='center';c.font='900 179px ANHead';c.fillText(s<0?'01':'02',192,165)
  }));
  plane(g,x,.061,26.4,7,3.83,new T.MeshLambertMaterial({map:decal}),0,-PI/2);
  for(const z of [-15,31]){
   for(let j=0;j<13;j++)mark(s*(36+j*2.2),z,1.27,.162,ivory)
  }
  for(let z=-50;z<=50;z+=6){
   const a=s*39.38;
   cyl(g,a,.18,z,.132,.17,.33,asphalt);ell(g,a,.41,z,.13,.14,.13,'!#7ce4ff');
   glow(g,a,.42,z,2.71,'#248bff',.96)
  }
 }
 for(let s of [-1,1])mark(0,-55+8*s,248,.23,ivory);
 for(let i=-28;i<=28;i++){
  mark(i*5,-55,3.47,.36,ivory);
  for(let z of [-63,-47]){
   const col=i%5?'#fff39c':'#f88741';box(g,i*5,.21,z,.179,.196,.18,'!'+col);glow(g,i*5,.31,z,2.37,col,.78)
  }
 }
 for(let x of [-46,46]){
  const t=group(g,x,0,-7);t.rotation.y=x<0?PI/2:-PI/2;
  box(t,0,4.05,0,78,8.1,9.1,rim);
  for(let i=0;i<65;i++){
   for(let j=0;j<2;j++)
    box(t,i*1.2-38,2.16+j*3.91,4.61,1.147,3,.16,r()<.52?'#315366':r()<.27?'!#ffdd93':'#9c8e74');
  }
  box(t,0,8.226,.1,80,.49,10.81,'#b8c2ba');box(t,0,4.22,4.9,79,.192,1.7,whiteLight);
  for(let i=0;i<13;i++)box(t,i*6-36,8.71,-1,2.68,.9,3,asphalt);
  for(let i=0;i<5;i++){
   box(t,i*14-28,6.87,6,11,.27,3.17,ivory);
   for(let a of [-1,1])rod(t,[i*14-28+a*5,0,7],[i*14-28+a*5,6.8,7],.117,ivory)
  }
 }
 for(const [x,z] of [[-41,-40],[41,-40],[-40,27],[40,27],[18,-84],[-45,-82]]){
  cyl(g,x,9,z,.131,.27,18,asphalt);
  box(g,x,18,z,4.51,1.43,.35,asphalt);
  for(let j=-2;j<3;j++)box(g,x+j*.843,18,z+.2,.7,1.18,.11,whiteLight);
  glow(g,x,18,z+.42,10,'#ffcf87',.7)
 }
 for(const [x,z] of [[28,-70],[-76,-75]]){
  const t=group(g,x,0,z);
  cyl(t,0,12,0,2.41,3.95,24,'#aca797',12);
  for(let i=0;i<4;i++)cyl(t,0,18+i,0,2.99,2.91,.59,rim,12);
  cyl(t,0,23,0,5.88,2.79,3,'#696771',12);cyl(t,0,25.74,0,6.22,5.36,2.72,'#263c4c',12);
  cyl(t,0,27.48,0,6.49,6.61,.85,ivory,12);cyl(t,0,24.46,0,5.71,5.74,.27,whiteLight,12);
  for(let i=0;i<12;i++)rod(t,[5.4*cos(i*PI/6),24.5,5.4*sin(i*PI/6)],[6.23*cos(i*PI/6),27.21,6.23*sin(i*PI/6)],.125,ivory);
  rod(t,[0,27,0],[0,33,0],.13,rim);glow(t,0,33,0,3.5,'#ff2c19',1)
 }
 for(let x=-128;x<126;x+=5){
  let y=r()*3.28+1;box(g,x,y/2,-94,5.31,y,5.76,'#364957');
  if(r()>.4)box(g,x,y-.24,-91,3.91,.26,.11,whiteLight)
 }
 for(let d=0;d<2;d++){
  const h=[],ix=[];
  for(let i=-96;i<97;i++){
   const j=h.length/3,a=i*.036;
   const y=2+(1.3+.82*sin(i*.104+d)+.49*sin(i*.21)+r()*.28)*(5+d*2.58)*(.68+.27*cos(i*.37));
   h.push(131*sin(a),-2,-131*cos(a),131*sin(a),y,-131*cos(a));if(j)ix.push(j-2,j-1,j,j,j-1,j+1)
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(h,3));geo.setIndex(ix);
  const hills=mesh(g,geo,new T.MeshBasicMaterial({color:d?'#5d5871':'#343546',side:T.DoubleSide}));hills.scale.setScalar(1+d*.27)
 }
 batch(g);g.traverse(m=>{m.castShadow=false})
}
export async function airport(view){
 const renderer=new T.WebGLRenderer({canvas:view,antialias:true,powerPreference:'high-performance'});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(47,1,.24,400);
 const load=async n=>{const t=await new T.TextureLoader().loadAsync('/assets/jelly3d/'+n+'.webp');t.colorSpace=T.SRGBColorSpace;return t};
 const [sky,road]=await Promise.all([load('coast'),load('asphalt')]);
 sky.mapping=T.EquirectangularReflectionMapping;scene.background=sky;scene.backgroundRotation.y=2.54;
 scene.fog=new T.FogExp2(0xbba298,.0048);
 const sun=new T.DirectionalLight('#ffe3b7',3.33);sun.position.set(-42,42,-46);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-59,right:59,top:61,bottom:-61,near:.5,far:156});sun.shadow.bias=-.00027;sun.shadow.normalBias=.033;
 const fill=new T.DirectionalLight('#ffeee4',1.2);fill.position.set(2,4,5);
 scene.add(sun,fill,new T.HemisphereLight(0xc9dcff,0x9e7466,1.78));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 scenery(scene,road);
 const jets=[0,1,2].map(jet),cars=[0,1,2].map(truck);
 jets.forEach(o=>scene.add(o.root));cars.forEach(o=>scene.add(o));
 let W,H,small;
 function resize(){
  W=view.clientWidth;H=view.clientHeight;if(!W||!H)return;
  small=W<740||H<420;camera.aspect=W/H;
  renderer.setPixelRatio(Math.min(devicePixelRatio,small?1.48:1.72,Math.sqrt(1650000/(W*H))));
  renderer.setSize(W,H,false);
  const n=small?1024:2048;
  if(n!==sun.shadow.mapSize.x){sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(n,n)}
 }
 resize();
 let intro=1,zoom=0,side=-1;
 const point=(x,y,z)=>{const a=vec(x,y,z).project(camera);return [W*(a.x+1)*.5,H*(1-a.y)*.5]};
 const curves=[-19,19].map(x=>new T.CatmullRomCurve3([vec(0,0,-33),vec(.12*x,0,-27),vec(.76*x,0,-18),vec(x,0,-9),vec(x,0,8)]));
 function paint(state,dt){
  // Only resize immediately before drawing. A resize clears WebGL's buffer.
  if(W!==view.clientWidth||H!==view.clientHeight)resize();
  const {mode,quiet,wait,gates,jobs,t,beat}=state,front=mode==='ready',ar=camera.aspect;
  intro=front?1:quiet?0:Math.max(0,intro-dt*1.24);
  const blend=ramp(intro,0,1),portrait=ar<1;
  const height=Math.max(86,79/ar),depth=112;
  const pos=vec(0,92,55),look=vec(0,0,-5.3);
  const fov=2*Math.atan(height/(2*depth))*180/PI;
  const start=portrait?vec(26,6.31,34):vec(24,5.85,30);
  const target=portrait?vec(0,4.69,0):vec(-3.8,5.94,4);
  if(front&&!quiet){start.x+=1.38*sin(beat*.25);start.z+=1.23*cos(beat*.25)}
  const atGate=state.close>=0;
  if(atGate)side=state.close?1:-1;
  zoom=quiet?+atGate:clamp(zoom+(atGate?1:-1)*dt*1.66);
  const cam=ramp(zoom,0,1);
  const gateView=vec(side*19+(side===1?-1:1)*18,8.4,42),nose=vec(side*19,3.2,12.6);
  camera.position.copy(pos.lerp(start,blend).lerp(gateView,cam));camera.lookAt(look.lerp(target,blend).lerp(nose,cam));
  camera.fov=mix(mix(fov,portrait?Math.min(76,2*Math.atan(15.9/(42*ar))*180/PI):Math.max(30,2*Math.atan(22/(37*ar))*180/PI),blend),Math.max(39,Math.min(82,2*Math.atan(16/(33*ar))*180/PI)),cam);
  scene.fog.density=.0024+.0024*Math.max(cam,blend);
  camera.updateProjectionMatrix();camera.updateMatrixWorld();
  for(const a of jets)a.root.visible=false;
  function show(f,x,z,yaw){
   const a=jets[f.model];a.root.visible=true;a.root.position.set(x,0,z);a.root.rotation.y=yaw;
   a.beacon.visible=!quiet&&((beat+f.model*.32)%1.49)<.151;
  }
  if(front)show({model:state.first},state.first===2?1:0,state.first===2?-3.6:0,-.13);
  for(const prop of jets[1].rotors.children)prop.rotation.z=quiet?0:beat*2.53;
  if(!front){
   if(wait)show(wait,0,-33-(quiet?0:17*(1-ramp(t-wait.in,0,.9))),0);
   gates.forEach((f,i)=>{
    if(!f)return;
    let a=quiet?1:ramp(t-f.start,0,2.24),p=curves[i].getPointAt(a),d=curves[i].getTangentAt(a);
    if(f.exit!=null)p.z+=quiet?75:76*((t-f.exit)/1.95)**1.57;
    show(f,p.x,p.z,Math.atan2(d.x,d.z))
   })
  }
  cars.forEach((car,k)=>{
   const job=jobs[k],lane=job?.gate===0?1:-1;
   const home=vec((k-1)*5.62+14,0,18.4-k*1.28);
   if(front){car.position.copy(home);car.rotation.y=1.95;car.visible=true;return}
   car.visible=!!job;if(!job)return;
   const u=clamp((t-job.start)/job.len),w=quiet?1:ramp(u,0,.28)*(1-ramp(u,.79,1));
   const x=job.gate?19:-19;
   car.position.set(x+lane*mix(15.9,k===1?8:4.43,w),0,mix(33,k===1?13:18.45,w));car.rotation.y=PI+.63*lane
  });
  renderer.render(scene,camera);
  return [point(0,2,-33),point(-19,1,12.4),point(19,1,12.4)]
 }
 return paint
}
