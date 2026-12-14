import {T,group,mesh,box,round,ell,rod,cyl,torus,path,profile,soft,vec,batch,PI,TAU,clamp,mix,sin,cos,plane,canvas,texture,rng,label,ink,shadow} from '../probox3d/kit.js';
import {vanWheel,finish} from '../probox3d/motors.js';
import {palm,spreading,plant} from '../probox3d/greenery.js';
import {loadStand,maps} from './visitors.js';
import {stock,counterTools} from './produce.js';
const rnd=rng(8688),black='#182329',cream='#ffe7b4',red='#d84c25',gold='#ffba22',green='#10594e';
let wood,oak;
 const steel=finish('#bababc',.49,45),teal=finish('#126059',.11),ivory=finish('#efe6d3',.1),glass=finish('#23313a',.26);
 function surf(n,x=1,y=1,tint=0xffffff,bump=.004){
 const m=maps[n].clone();m.wrapS=m.wrapT=T.RepeatWrapping;m.repeat.set(x,y);m.needsUpdate=true;
 return new T.MeshPhongMaterial({map:m,color:tint,bumpMap:m,bumpScale:bump,specular:0x131313,shininess:12})
 }
 function crate(p,x,y,z,w,d){
 const g=group(p,x,y,z);
 box(g,0,.008,0,w,.016,d,wood);
 for(const s of [-1,1]){
  for(const side of [-1,1])box(g,s*(w/2-.024),.139,side*(d/2-.025),.036,.275,.036,wood);
  for(let i=0;i<3;i++){
   box(g,0,.057+i*.086,s*d/2,w,.067,.016,i%2?wood:oak);
   box(g,s*w/2,.057+i*.086,0,.018,.067,d,oak);
   for(const j of [-1,1])cyl(g,j*(w/2-.025),.057+i*.086,s*(d/2+.01),.005,.005,.006,'#777471',8).rotation.x=PI/2;
  }
 }
 return g
}
function buildVan(scene){
 const v=group(scene,-1.29,0,-.44);v.rotation.y=.285;
 const metal='#5d6866';
 soft(v,0,.012,-1.68,2.69,5.04,.77,'#2a1619',5);
 round(v,0,.496,-1.995,1.87,.446,4.14,.124,teal,4);
 round(v,0,1.245,-3.24,1.855,1.51,1.65,.21,ivory,5);
 round(v,0,1.93,-1.68,1.888,.16,3.53,.077,ivory);
 box(v,0,.728,-1.31,1.84,.07,2.62,black);
 for(let i=-11;i<=11;i++)box(v,.073*i,.768,-1.32,.032,.014,2.62,metal);
 round(v,0,1.292,-2.397,1.75,1.2,.11,.053,'#3b4a4d');
 round(v,0,1.51,-2.327,1.44,.48,.052,.025,glass);
 for(const s of [-1,1]){
  round(v,s*.841,1.28,-1.194,.18,1.33,2.49,.074,ivory);
  round(v,s*.85,.915,-1.2,.186,.55,2.504,.065,teal);
  round(v,s*.959,1.559,-1.33,.052,.564,2.22,.025,glass);
  round(v,s*.946,1.55,-3.15,.045,.565,.945,.022,glass);
  box(v,s*.989,1.556,-1.51,.014,.551,.047,black);
  box(v,s*.944,1.192,-1.926,.025,.041,3.69,gold);
  box(v,s*.944,1.128,-1.926,.025,.018,3.69,cream);
  box(v,s*.94,.68,-1.72,.032,.045,3.34,black);
  round(v,s*.975,1.044,-2.62,.054,.055,.218,.026,steel);
  rod(v,[s*.91,1.34,-3.6],[s*1.101,1.418,-3.54],.026,black);
  round(v,s*1.114,1.466,-3.54,.176,.26,.106,.048,black);
  for(const z of [-.658,-3.34]){
   const tyre=vanWheel(s);v.add(tyre);tyre.position.set(s*.891,.316,z);tyre.scale.setScalar(1.075);
   const arc=mesh(v,new T.TorusGeometry(.356,.038,8,32,PI),black,s*.94,.322,z);arc.rotation.y=PI/2;
  }
  round(v,s*.834,.913,.051,.146,.524,.063,.03,black);
  for(let i=0;i<4;i++){
   const m=finish(['#920e16','#fbedd2','#e4421c','#ffaf17'][i],.13);
   round(v,s*.834,.719+i*.126,.093,.126,.113,.043,.019,m);
   for(let j=0;j<5;j++)box(v,s*.834,.678+i*.126+.02*j,.117,.105,.003,.002,'#ffd4ad');
  }
  box(v,s*.748,1.321,.044,.029,1.102,.025,black);
  rod(v,[s*.77,1.455,.054],[s*.77,2.081,.767],.019,black);
  rod(v,[s*.77,1.73,.359],[s*.77,2.096,.78],.011,steel);
  for(let j=0;j<5;j++)box(v,s*.679,1.154+j*.095,-2.2,.024,.026,1.47,steel);
 }
 const door=group(v,0,1.947,0);door.rotation.x=-.2;
 round(door,0,0,.66,1.793,.11,1.38,.053,ivory);
 round(door,0,-.058,.56,1.622,.022,.87,.011,glass);
 box(door,0,-.058,1.135,1.55,.018,.14,'#647273');
 round(door,0,-.083,1.224,.21,.05,.046,.018,black);
 round(v,0,.439,.085,1.984,.237,.281,.078,black);
 box(v,0,.526,.214,1.84,.025,.023,steel);
 round(v,0,.503,.245,.443,.148,.025,.01,'#1c2425');
 plane(v,0,.502,.26,.412,.115,label('JELLY   •   JA','#efae23','#121b24',3.6));
 for(let i=0;i<4;i++)box(v,0,.777,.059+i*.033,1.55,.019,.022,metal);
 for(let i=0;i<2;i++)for(let j=0;j<2;j++){
  const g=crate(v,-.358+j*.713,.78,-.87+.65*i,.665,.606);
  if(i===1&&j===1)plane(g,0,.148,.317,.424,.123,label('FRESH  JELLY',green,cream,3.5));
  for(let a=0;a<2;a++)for(let b=0;b<2;b++)stock(g,-.146+a*.291,.146,b*.279-.143,a+i+b);
  for(let a=0;a<2;a++)stock(g,-.132+a*.259,.337,-.067,a+j+1);
  if(!(i&&j))stock(g,0,.315,.155,0)
 }
 for(let j=0;j<3;j++)stock(v,-.46+j*.38,.93,-1.47,1);
 const point=v.localToWorld(vec(.358,1.107,-.057));
 batch(v);
 // Occlusion inside the cargo bay, independent of the sun angle.
 v.traverse(o=>{
  if(!o.isMesh||o.material.transparent||o.material.isMeshBasicMaterial)return;
  const m=o.material=o.material.clone();
  m.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 cargo;\n'+shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n cargo = (modelMatrix * vec4(transformed,1.)).xyz;');
    shader.fragmentShader='varying vec3 cargo;\n'+shader.fragmentShader.replace('#include <opaque_fragment>', 'vec3 p = cargo - vec3(-1.29,0.,-.44);float depth=.281*p.x+.96*p.z;float across=abs(.96*p.x-.281*p.z);float ao=(1.-smoothstep(-1.8,.27,depth))*(1.-smoothstep(.79,.916,across))*smoothstep(.54,.8,p.y)*(1.-smoothstep(1.85,1.995,p.y));outgoingLight*=1.-ao*.85;\n#include <opaque_fragment>');
  };
 });
 return point
}
function stand(scene){
 const g=group(scene),x=.31,z=.428;
 soft(g,x,.009,z,2.29,1.45,.58,'#301620',5);
 for(const a of [-1,1])for(const b of [-1,1])box(g,x+.768*a,.48,z+b*.296,.08,.944,.08,wood);
 for(let i=0;i<4;i++)box(g,x,.215+i*.195,z+.31,1.74,.186,.043,i%2?green:'#117567');
 for(let j=0;j<5;j++){const m=surf('timber',.98,.115,0xfed5ab,.0016);m.map.offset.y=.174*j;box(g,x,.929,.077+j*.176,1.892,.051,.174,m)}
 box(g,x,.89,.864,1.898,.085,.042,wood);
 const panel=ink('stall',1024,320,(a,w,h)=>{
  a.fillStyle='#e9b448';a.fillRect(0,0,w,h);a.lineWidth=10;a.strokeStyle='#2a3528';a.strokeRect(14,14,w-28,h-28);
  a.textAlign='center';a.fillStyle='#13342b';a.font='900 208px ANHead,sans-serif';a.fillText('JELLY KING',w/2,209,w-70);
  a.font='bold 41px monospace';a.fillText('FRESH   •   COLD   •   ROADSIDE',w/2,272,w-120);
  for(let i=0;i<18800;i++){a.fillStyle='#59210728';a.fillRect(rnd()*w,rnd()*h,rnd()*5,1)}
 });
 plane(g,x,.498,.77,1.47,.456,panel);
 for(let j=0;j<4;j++)box(g,x,.155+j*.181,.017,1.79,.15,.043,green);
 const board=cyl(g,.12,.97,.46,.24,.235,.04,wood,64);
 const face=texture(canvas(512,512,(c,w,h)=>{
  c.fillStyle='#d4934a';c.fillRect(0,0,w,h);c.translate(274,222);
  for(let j=2;j<410;j+=1+rnd()*5){c.beginPath();c.ellipse(0,0,j,j*.96,.23,0,TAU);c.strokeStyle='#75381755';c.lineWidth=rnd()*2.2;c.stroke()}
  for(let i=0;i<1400;i++){const x=rnd()*512-256,y=rnd()*512-256;c.beginPath();c.moveTo(x,y);c.lineTo(x+90*rnd(),y+46-rnd()*120);c.strokeStyle=i%2?'#64240144':'#fee7a456';c.stroke()}
 }));
 cyl(g,.12,.991,.46,.239,.239,.003,new T.MeshPhongMaterial({map:face,bumpMap:face,bumpScale:.002}),64);
 soft(g,.12,.957,.46,.63,.56,.45);
 const stack=group(g,.885,.956,.338);
 for(let i=0;i<9;i++){cyl(stack,0,.077+i*.009,0,.047,.036,.153,'#fff1cb',24);torus(stack,0,.153+i*.009,0,.047,.002,'#ccae82').rotation.x=PI/2}
 for(let i=0;i<16;i++)rod(stack,[0,.121,0],[rnd()*.12-.06,.348+rnd()*.05,rnd()*.091-.044],.005,i%2?red:'#ffc239');
 for(const [a,b] of [[-.459,.24],[-.34,.437],[-.473,.641]]){stock(g,a,1.08,b,0);soft(g,a,.958,b,.32,.32)}
 for(let i=0;i<2;i++){
  const a=i?1.159:-.584;rod(g,[a,.019,.069],[a,2.34,.069],.025,steel);
  for(let j=0;j<3;j++)cyl(g,a,1.11+j*.03,.069,.03,.03,.02,'#9a462a');
 }
 for(let j=0;j<13;j++){
  const a=-.83+j*.187,c=j%2?'#dac3a1':'#9d4231';
  const top=box(g,a,2.396,.04,.189,.019,1.81,c);top.rotation.x=.13;top.castShadow=false;
  const lip=box(g,a,2.225,.934,.188,.132,.017,c);lip.castShadow=false;
  cyl(g,a,2.16,.935,.093,.093,.018,c,24).rotation.x=PI/2;
 }
 rod(g,[-.914,2.269,.873],[1.5,2.269,.873],.017,steel);
 const bulb=path(g,[[-.58,2.23,.062],[.32,2.139,.062],[1.16,2.23,.062]],.004,black);
 for(let i=0;i<7;i++){const a=i*.248-.443,b=2.102+.06*((i-3)/3)**2;cyl(g,a,b,.065,.018,.018,.056,black);ell(g,a,b-.044,.065,.029,.041,.029,'!#fff9ba')}
 const cooler=group(g,1.446,.09,.299);
 round(cooler,0,.25,0,.501,.51,.51,.045,'#ba3920');round(cooler,0,.51,0,.516,.104,.532,.033,'#fff5d1');
 round(cooler,0,.372,.267,.161,.052,.035,.012,cream);
 batch(g)
}
function landscape(scene,lite){
 const bg=maps.coast;bg.mapping=T.EquirectangularReflectionMapping;
 scene.background=bg;scene.backgroundRotation.y=2.12;
 const ground=group(scene);
 plane(ground,0,-.003,1.5,45,7,surf('gravel',11,2,0xd8c6ba,.011),0,-PI/2);
 plane(ground,0,.005,-4.54,45,5.6,surf('asphalt',8,1,0xaaa3a1,.007),0,-PI/2);
 for(const z of [-1.97,-7.07])box(ground,0,.008,z,45,.003,.06,'#c6b594');
 for(let i=-7;i<=7;i++)box(ground,i*3,.009,-4.56,1.42,.004,.078,'#c89e53');
 const gravel=surf('leaves',10,.45,0xb9b09a);
 plane(ground,0,.004,-7.975,45,1.28,gravel,0,-PI/2);
 const posts=surf('boards',.46,.85,0xaea69d);
 for(let i=-11;i<=11;i++){
  const x=2.16*i;
  box(ground,x,.291,-7.64,.145,.611,.174,posts);
  for(const y of [.23,.5])rod(ground,[x-1.08,y,-7.55],[x+1.08,y,-7.55],.023,'#605b52');
  box(ground,x,.451,-7.548,.092,.046,.015,i%3?'#e4d3ae':'#b55225')
 }
 batch(ground);shadow(ground,false,true);
 const bark=surf('bark',1,4,0xb6aba2,.021);
 function palmTree(x,z,h,lean,s){
  const t=group(scene,x,0,z);
  const coords=[],face=[],shade=[];
  const trunk=[];
  for(let k=0;k<=10;k++){let a=k/10;trunk.push(vec(lean*(a+.13*sin(a*PI)),a*h,.16*sin(PI*a)))}
  const stem=new T.TubeGeometry(new T.CatmullRomCurve3(trunk),40,.124*s,12,false);
  const attr=stem.attributes.position;
  for(let k=0;k<attr.count;k++){
   const a=Math.floor(k/13)/40;
   const b=attr.getY(k),m=.85+.25*(1-a)+.33*Math.exp(-a*18)+.04*sin(a*92);
   attr.setXYZ(k,(attr.getX(k)-lean*a)*m+lean*a,b,(attr.getZ(k)-.16*sin(PI*a))*m+.16*sin(PI*a))
  }
  mesh(t,stem,bark);
  for(let n=0;n<17;n++){
   const angle=n*2.4+rnd()*.17,tilt=n/17,len=(2.55+rnd()*.94)*s*(1-.52*tilt**4);
   const dir=vec(cos(angle),0,sin(angle)),side=vec(-dir.z,0,dir.x);
   const height=a=>h+s*(a*(1.25+tilt*2.5)-a*a*(3.27-tilt*1.84));
   const ctr=a=>dir.clone().multiplyScalar(len*a).add(vec(lean,height(a),0));
   const branch=new T.CatmullRomCurve3(Array.from({length:8},(_,j)=>ctr(j/7)));
   mesh(t,new T.TubeGeometry(branch,10,.014*s,4,false),'#504726');
   for(let j=1;j<45;j++)for(let sign of [-1,1]){
    if(rnd()<.072)continue;
    const a=j/46,base=ctr(a),width=(.41+rnd()*.32)*s*Math.pow(sin(PI*a),.58);
    const end=base.clone().addScaledVector(side,width*sign*.83).addScaledVector(dir,.24*s+.145*a);
    end.y-=(.4+rnd()*.44)*width+.17*a;
    const mid=base.clone().lerp(end,.54);mid.y+=width*.21;
    const col=new T.Color().setHSL(.15+rnd()*.095,.29+rnd()*.45,.065+rnd()*.082+.03*tilt);
    const b=coords.length/3;
    for(const [p,dx,k] of [[base,0,.58],[base,.047,1],[mid,.072,1.17],[mid,-.02,.94],[end,.002,.65]]){
     coords.push(p.x+dx*dir.x,p.y,p.z+dx*dir.z);shade.push(col.r*k,col.g*k,col.b*k)
    }
    face.push(b,b+1,b+2,b,b+2,b+3,b+2,b+4,b+3)
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));geo.setAttribute('color',new T.Float32BufferAttribute(shade,3));geo.setIndex(face);geo.computeVertexNormals();
  mesh(t,geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  for(let i=0;i<6;i++)ell(t,lean+.13*cos(i),h-.19+rnd()*.18,.13*sin(i),.098,.14,.097,'#71632a');
  batch(t);shadow(t,false,true)
 }
 palmTree(3.39,-7.86,4.69,-1.15,1.05);
 palmTree(-3.7,-7.91,3.81,.44,.79);
 palmTree(-5.48,-8,4.98,-.77,.98);
 palmTree(6.43,-7.9,3.8,-.74,.72);
 palmTree(-2.99,-.53,4.83,-.46,.89);
 for(const [x,z] of [[-2.7,-.55],[2.39,-.87],[-2.15,-1.24]]){
  const p=group(scene,x,0,z);
  soft(p,0,.014,0,1.97,1.64,.73);
  for(let j=0;j<42;j++){
   const a=j*2.4,h=.18+rnd()*.64,r=.18+rnd()*.5;
   const coords=[],faces=[];
   for(let k=0;k<=9;k++){
    const f=k/9,span=.078*Math.pow(sin(f*PI),.66);
    for(let d of [-1,0,1])coords.push(r*f*cos(a)+span*d*sin(a),h*(1.96*f-1.3*f*f)+Math.abs(d)*span*.44,r*f*sin(a)-span*d*cos(a));
    const i=k*3;if(k)faces.push(i-3,i-2,i,i-2,i+1,i,i-2,i-1,i+1,i-1,i+2,i+1)
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(coords,3));g.setIndex(faces);g.computeVertexNormals();
   mesh(p,g,['#434f1e','#283818','#566837','#606421'][j%4])
  }
  batch(p);p.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.material=o.material.clone();o.material.side=T.DoubleSide}})
 }
}
export async function createWorld(view,lite){
 const people=await loadStand();wood=surf("timber",1,.38,0xefcca6);oak=surf("timber",1,.224,0xffe4c5);
 const renderer=new T.WebGLRenderer({canvas:view,antialias:true,powerPreference:'high-performance',alpha:false});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(46,1,.025,88);
 scene.fog=new T.FogExp2(0xffd9b0,.017);
 const sun=new T.DirectionalLight('#ffe0ad',3.02);
 sun.position.set(3.2,3.55,-5.45);sun.target.position.set(-.55,.82,-.1);
 sun.castShadow=true;sun.shadow.bias=-.00032;sun.shadow.normalBias=.004;
 Object.assign(sun.shadow.camera,{left:-3.55,right:3.55,top:3.55,bottom:-3.55,near:1,far:18});
 const bounce=new T.DirectionalLight('#fff0dd',1.48);bounce.position.set(-2.3,2.6,3.45);
 scene.add(sun,sun.target,bounce,new T.HemisphereLight('#dce7ff','#d2ad94',1.44));
 landscape(scene,lite);stand(scene);
 const home=buildVan(scene),tools=counterTools(scene);

 people.forEach(({root})=>{root.name='Customer';scene.add(root);root.position.set(.55,0,-.398)});
 function resize(low){
  const a=view.clientWidth,b=view.clientHeight;
  renderer.setPixelRatio(Math.min(low?1:1.8,devicePixelRatio,Math.sqrt((low?580000:2400000)/(a*b))));
  renderer.setSize(a,b,false);cam.aspect=a/b;
  const n=low?768:2048;if(sun.shadow.mapSize.x!==n){sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(n,n)}
 }
 resize(lite);
 return {resize,home,cam,renderer,scene,tools,people}
}
