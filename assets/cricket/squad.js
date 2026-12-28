import {T,vec,group,mesh,box,cyl,soft,plane,label,torus,PI,clamp,mix,path,batch,ell} from '../probox3d/kit.js';
import {blade,hz} from './innings.mjs';

// The Blender GLB is local and fixed. Decode its tightly packed buffers only.
// Keep the mesh in bind space. Evaluate the animated controls against game time
// so contact, slow motion, pauses and replay see the very same pose.
export async function roster(){
 const r=await fetch(new URL('salt-kit.glb',import.meta.url));
 if(!r.ok)throw Error('Kit unavailable');
 const bytes=await r.arrayBuffer(),size=new DataView(bytes).getUint32(12,true);
 const g=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,size)));
 function field(i){
  const a=g.accessors[i],v=g.bufferViews[a.bufferView],Type=({5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array})[a.componentType];
  return new Type(bytes,28+size+v.byteOffset+(a.byteOffset||0),v.byteLength/Type.BYTES_PER_ELEMENT);
 }
 const raw=Object.fromEntries(g.meshes.map(m=>[m.name,m.primitives.map(p=>[p.attributes,field(p.indices),g.materials[p.material].name])]));
 const kit=new T.BufferGeometry(),ids=[],weights=[],xyz=[],uv=[],normal=[],paint=[],indices=[],surface=[];
 for(const [a,index,kind] of raw.Kit){
  const off=xyz.length/3;
  xyz.push(...field(a.POSITION));normal.push(...field(a.NORMAL));
  ids.push(...field(a.JOINTS_0));weights.push(...field(a.WEIGHTS_0));
  const tc=field(a.TEXCOORD_0),ao=field(a.COLOR_0);
  for(let j=0;j<tc.length;j+=2){
   uv.push(tc[j],1-tc[j+1]);
   surface.push(kind==='jersey'?1:kind==='skin'?0:.5);
   paint.push([kind,ao[2*j]/65535]);
  }
  for(const j of index)indices.push(j+off);
 }
 for(const [key,list,n] of [['position',xyz,3],['normal',normal,3],['skinWeight',weights,4],['uv',uv,2],['surface',surface,1]])kit.setAttribute(key,new T.Float32BufferAttribute(list,n));
 kit.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4));kit.setIndex(indices);
 const portraits=[0,1].map(i=>raw['Portrait'+i].map(([a,index,name])=>{
  const geo=new T.BufferGeometry();
  for(const [key,id,n] of [['position',a.POSITION,3],['normal',a.NORMAL,3],['uv',a.TEXCOORD_0,2]])geo.setAttribute(key,new T.BufferAttribute(field(id),n));
  geo.setAttribute('color',new T.BufferAttribute(field(a.COLOR_0),4,true));
  geo.setIndex(new T.BufferAttribute(index,1));return [geo,name.slice(0,-1)];
 }));
 const sk=g.skins[0],bind=field(sk.inverseBindMatrices),rest=sk.joints.map((j,k)=>{
  const transform=new T.Matrix4().fromArray(bind,16*k).invert();
  return [g.nodes[j].name,vec().setFromMatrixPosition(transform)];
 });
 const curves={};
 for(const anim of g.animations)for(const c of anim.channels){
  const name=g.nodes[c.target.node].name;
  if(c.target.path!=='translation'||!/^(Shot|Bowl)/.test(name))continue;
  const track=anim.samplers[c.sampler],times=field(track.input),values=field(track.output);
  const sample=new T.LinearInterpolant(times,values,3);
  curves[name]=f=>vec().fromArray(sample.evaluate(times[0]+clamp(f/60)));
 }
 const maps={},loader=new T.TextureLoader();
 await Promise.all(['skin0','skin1','curl0','curl1','iris','brow','lash','timber','fold0'].map(async name=>{
  const tex=await loader.loadAsync('/assets/jelly3d/'+name+'.webp');
  if(name!=='fold0')tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  if(name==='timber')tex.wrapS=tex.wrapT=T.RepeatWrapping;
  maps[name]=tex;
 }));
 return {kit,rest,paint,portraits,maps,curves};
}
const uniforms=[
 ['#ffbc17','#07382f','#104537','#e74e1a','#8f482b'],
 ['#cf3222','#fffadd','#162734','#fff9ec','#763e21'],
 ['#0e8677','#fff1cc','#202e39','#eca32e','#64341e'],
 ['#4260bc','#eef2ff','#221d33','#ffaf22','#a95f34'],
 ['#f8e2af','#1c3d38','#32493d','#321c13','#78452d'],
 ['#b13757','#fff7d7','#1e2040','#e8e2d1','#9f5338'],
 ['#2789bb','#a9e287','#192238','#e3ba9d','#61331d'],
 ['#e8a341','#fff1c1','#36354e','#916254','#8d4928']
];
function jerseyPrint(id,tint){
 const c=document.createElement('canvas');c.width=c.height=512;
 const a=c.getContext('2d');a.fillStyle=tint;a.textAlign='center';
 a.font='900 56px ANHead, Impact, sans-serif';a.fillText(id?'SALT LANE':'JAMAICA',256,84,425);
 a.font='900 356px ANHead, Impact, sans-serif';a.fillText(id?'23':'07',256,409,340);
 for(let k=0;k<4;k++)a.fillRect(170+k*46,449,32,9);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
function outfit(id,maps,trim){
 const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,side:T.DoubleSide});
 const lettering=id<2?jerseyPrint(id,trim):null;
 cloth.customProgramCacheKey=()=>lettering?'salt-print':'salt-field';
 cloth.onBeforeCompile=shader=>{
  if(lettering)shader.uniforms.printMap={value:lettering};
  shader.uniforms.foldMap={value:maps.fold0};
  shader.vertexShader='attribute float surface;varying vec3 mark;varying vec3 bindP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nmark=vec3(uv,surface);bindP=position;');
  const print=lettering?'uniform sampler2D printMap;':'';
  const transfer=lettering?[
   'if(mark.z>.95 && mark.y<1.363 && mark.y>1.01 && mark.x>0. && mark.x<1.){',
   ' vec4 ink=texture2D(printMap,vec2(mark.x,(mark.y-1.01)/.353));',
   ' diffuseColor.rgb=mix(diffuseColor.rgb,ink.rgb,ink.a*.96);}'
  ].join('\n'):'';
  shader.fragmentShader=print+'uniform sampler2D foldMap;varying vec3 mark;varying vec3 bindP;\n'+shader.fragmentShader
   .replace('#include <color_fragment>', '#include <color_fragment>\n'+transfer+'\n'+[
    'float skinT=1.-step(.1,mark.z);',
    'float shirtT=step(.95,mark.z);',
    'vec2 clothUV=clamp(vec2(.7+bindP.x*.67,1.21*(bindP.y-.91)+.06),vec2(.52,.035),vec2(.926,.556));',
    'vec2 crease=texture2D(foldMap,clothUV).xy*2.-1.;',
    'float grain=fract(sin(dot(floor((bindP.xy+vec2(bindP.z*.6,0.))*410.),vec2(12.9898,78.233)))*43758.54);',
    'diffuseColor.rgb*=(.956+.086*grain)*(1.+shirtT*crease.y*.57);',
    'diffuseColor.rgb*=mix(vec3(1.),vec3(.91,.78,.68)+vec3(.12)*sin(31.*bindP.y+bindP.x*15.),skinT);',
   ].join('\n'))
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.79,.47,skinT)+.068*(grain-.5);')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+shirtT*.7*vec3(crease,0.));');
 };
 return cloth;
}
function cricketCap(face,trim,gold){
 const cap=group(face,0,.201,.011);cap.rotation.x=.038;
 const cloth=new T.MeshStandardMaterial({color:trim,roughness:.96,side:T.DoubleSide});
 const dome=mesh(cap,new T.SphereGeometry(1,32,15,0,2*PI,0,PI*.547),cloth);
 dome.scale.set(.098,.104,.122);
 const brim=ell(cap,0,-.001,.119,.087,.004,.082,cloth,36);brim.geometry=brim.geometry.clone();
 const pos=brim.geometry.attributes.position;
 for(let i=0;i<pos.count;i++)pos.setY(i,pos.getY(i)-5*pos.getX(i)**2);
 brim.geometry.computeVertexNormals();
 for(let j=0;j<6;j++){
  const a=j*PI/3;
  path(cap,Array.from({length:10},(_,k)=>[.0985*Math.sin(k*.183)*Math.sin(a),.104*Math.cos(k*.183),.1225*Math.sin(k*.183)*Math.cos(a)]),.0011,'#182423',4);
 }
 ell(cap,0,.105,0,.009,.006,.009,gold);
 path(cap,Array.from({length:33},(_,k)=>[.0975*Math.sin(k*PI/16),-.012,.121*Math.cos(k*PI/16)]),.002,gold,5);
 plane(cap,0,.036,.116,.061,.025,label('876',trim,gold,2.4));
 plane(cap,0,.023,-.121,.06,.023,label('JA',trim,gold,2.4),PI);
 batch(cap)
}
function bat(parent,map){
 const bat=group(parent),wood=new T.MeshStandardMaterial({map,color:0xffddb6,roughness:.87,bumpMap:map,bumpScale:.003});
 const shape=new T.Shape();
 shape.moveTo(-.018,-.144);shape.lineTo(-.062,-.205);shape.lineTo(-.066,-.833);
 shape.quadraticCurveTo(0,-.854,.067,-.834);shape.lineTo(.063,-.21);shape.lineTo(.018,-.144);shape.closePath();
 mesh(bat,new T.ExtrudeGeometry(shape,{depth:.033,bevelThickness:.006,bevelSize:.006,bevelSegments:3}),wood,0,0,-.017);
 cyl(bat,0,-.017,0,.019,.021,.38,'#1b2723',16);
 for(let i=0;i<14;i++)cyl(bat,0,.157-.021*i,0,.021,.021,.004,i%6?'#323938':'#f0aa24',16);
 for(let j=0;j<3;j++)box(bat,0,-.235-j*.015,0,.139,.01,.051,j===1?'#f4b632':'#125345');
 for(let i=0;i<2;i++)box(bat,0,-.779+i*.022,0,.14,.017,.051,'#c9b380');
 batch(bat);return bat;
}

const down=vec(0,-1,0),up=vec(0,1,0);
const eased=x=>clamp(x)**2*(3-2*clamp(x));
function segment(bone,a,b,len){
 const dir=b.clone().sub(a);bone.position.copy(a);bone.scale.y=dir.length()/len;
 bone.quaternion.setFromUnitVectors(down,dir.normalize());
}
// Two segments with a pole vector. The elbow and knee positions have
// continuous influence on the surrounding skin, including the cuff and hem.
function bend(a,b,pole,l1,l2,upper,lower){
 const dir=b.clone().sub(a),n=Math.max(.001,dir.length());dir.normalize();
 pole.addScaledVector(dir,-pole.dot(dir)).normalize();
 const at=n<l1+l2?(l1*l1-l2*l2+n*n)/(2*n):n*l1/(l1+l2);
 const el=a.clone().addScaledVector(dir,at).addScaledVector(pole,Math.sqrt(Math.max(.00001,l1*l1-at*at)));
 segment(upper,a,el,l1);segment(lower,el,b,l2);return el
}
function faceMesh(head,id,portraits,maps,trim,jersey){
 const i=id===2||id===5||id===7?0:1,face=group(head,0,0,.001);
 face.scale.set(1.065,1.045,1.06);
 for(const [g,key] of portraits[i]){
  const hair=key==='hair';
  if(hair&&(id===0||id===3)||id>=6&&['brow','lash'].includes(key))continue;
  const map=maps[hair?'curl'+i:key==='skin'?key+i:key==='eyes'?'iris':key];
  mesh(face,g,new T.MeshStandardMaterial({map,vertexColors:true,color:key==='eyes'?'#e9dac2':hair?'#51352c':key==='lash'||key==='brow'?'#301b15':id%2?'#deb79c':'#fff6e8',alphaTest:.28,side:T.DoubleSide,roughness:key==='skin'?.51:.74}));
 }
 if(id===0||id===3){
  ell(face,0,.169,-.014,.086,.097,.096,'#231b1b',20);
  cricketCap(face,trim,jersey);
 }else if(i===0){
  ell(face,0,.243,-.117,.086,.084,.08,'#21191a',13);
  for(let k=0;k<7;k++)ell(face,.061*Math.cos(k*.9),.244+.06*Math.sin(k*.9),-.137,.039,.042,.04,'#261b1e',8);
 }
}
export function player(scene,{kit,rest,paint,maps,portraits,curves:C},id){
 const [jersey,stripe,short,shoe,skin]=uniforms[id%uniforms.length],colors={jersey,stripe,short,shoe,skin,sock:'#eee9dd',rubber:'#2a2620',band:id===0?'#ffefcf':stripe};
 for(const k in colors)colors[k]=new T.Color(colors[k]);
 const root=group(scene),geo=new T.BufferGeometry(),bones={},col=[];
 for(const [name,p] of rest){
  const b=bones[name]=new T.Bone();b.name=name;b.position.copy(p);root.add(b);
 }
 Object.assign(geo.attributes,kit.attributes);geo.index=kit.index;
 for(const [k,ao] of paint){const c=colors[k];col.push(c.r*ao,c.g*ao,c.b*ao)}
 geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
 const shirt=new T.SkinnedMesh(geo,outfit(id,maps,stripe));
 root.add(shirt);root.updateMatrixWorld(true);shirt.bind(new T.Skeleton(rest.map(([k])=>bones[k])));shirt.frustumCulled=false;
 faceMesh(bones.head,id,portraits,maps,stripe,jersey);
 const stick=id===0?bat(root,maps.timber):null;
 root.traverse(m=>{if(m.isMesh){m.castShadow=id<6;m.receiveShadow=true}});
 if(id>1)root.scale.setScalar([1,1,.962,1.01,1.05,.94,1.02,.97,1,.968][id]);
 soft(root,0,.014,0,1.02,.73,.53);
 const cast=soft(root,0,.013,0,.64,1.95,.22);
 const feet=[-1,1].map(()=>soft(root,0,.016,0,.26,.42,.84));
 const hand=vec();
 function pose(t,{role='',pitch,shot,run=0,reach=0,height=1,depth=.42,cheer=0,watch=0,salute=0}={}){
  const batting=role==='bat',bowl=role==='bowl',crouch=id>=2&&id<6;
  // Acknowledge the verandah after a six. Use the same two-hand grip and
  // keep this entirely outside the scored swing and the replay.
  const lift=eased((salute-.5)*1.96),nod=Math.sin(PI*eased((salute-1.02)*2.33));
  const elapsed=shot?t-shot[0]/hz:-1;
  const phase=clamp((elapsed+.02)*127,0,60),strike=eased((elapsed+.02)*7),settle=eased((elapsed-.57)*2);
  const delivery=clamp(t*60+30,0,60),wind=bowl?eased((t+.50)*6)*(1-eased((t-.27)*4)):0;
  const stride=t*10.88+id,low=reach*clamp(1.44-height),still=Math.sin(t*2.94+id);
  const shift=crouch?.078+.053*watch+.019*still:0;
  const centre=vec(.014*still,.927+.004*still-run*.069-low*.36-shift-.035*run*Math.cos(stride*2),0);
  const turn=vec(.056+run*.234+.59*low+shift*2.6,.08*still+.224*run*Math.sin(stride),.04*run*Math.cos(stride));
  if(wind){centre.lerp(C.BowlHip(delivery),wind);turn.lerp(C.BowlTwist(delivery),wind)}
  if(batting){
   centre.copy(C.ShotHip(phase)).lerp(C.ShotHip(0),settle);
   turn.copy(C.ShotTwist(phase)).lerp(C.ShotTwist(0),settle);
   centre.y+=.008*still+.063*lift;turn.x-=.123*lift;turn.y-=.155*lift;
   turn.y+=.49*(1-strike*(1-settle))+.14*(shot?.[1]||0)*.01*strike*(1-settle);
  }
  const {pelvis,ribs,neck,head}=bones;
  pelvis.position.copy(centre);
  pelvis.rotation.set(turn.x*.26,turn.y*.55,turn.z*.3,'YXZ');
  ribs.position.set(0,.194,0).applyQuaternion(pelvis.quaternion).add(centre);
  ribs.rotation.set(turn.x,turn.y,turn.z,'YXZ');
  neck.position.set(0,.265,0).applyQuaternion(ribs.quaternion).add(ribs.position);
  head.position.set(0,.02,0).applyQuaternion(ribs.quaternion).add(neck.position);
  neck.quaternion.copy(ribs.quaternion);
  // Follow the incoming ball down to contact before looking upfield.
  if(batting){
   const focus=eased((t-pitch.arrive+.38)*3.1)*(1-eased((t-pitch.arrive-.02)*5));
   const sky=eased((elapsed-.18)*4.6)*(1-settle)*(shot?.[2]||0)*.01;
   head.rotation.set(.096+.21*eased(t+.11)+.36*focus-.59*sky,1.05-.73*focus+.12*turn.y-(shot?.[1]||0)*.005*sky,turn.z*.62,'YXZ');
   head.rotation.x+=.16*nod-.36*lift;head.rotation.y-=1.18*lift;
  }else head.rotation.set(.03+low*.78+still*.051-reach*.1,turn.y*.29+(id>=6?.228*still:.06*still),turn.z*.62,'YXZ');
  cast.position.set(.61,.013,.398).applyAxisAngle(up,-root.rotation.y);cast.rotation.y=-root.rotation.y+.98;
  if(batting){
   const q=blade(pitch,t,shot);
   const grounded=1-eased((t+.82)*1.42);
   const finish=eased((elapsed-.274)*4.45)*(1-settle);
   const a=mix(mix(mix(q.a,-.25,grounded),-.37,settle)+finish*.39,2.83,lift);
   stick.position.set(q.x-root.position.x-.052*lift,q.y-.203*grounded+.192*finish-.175*settle+.048*lift,q.z-root.position.z-.12*grounded-.085*finish-.038*lift).applyAxisAngle(up,-root.rotation.y);
   stick.rotation.set(a,-root.rotation.y-q.yaw-.41*finish,0,'YXZ');
  }
  for(const [k,s] of [[0,-1],[1,1]]){
   const i=s===1?'R':'L',leg=stride+k*PI;
   const hip=vec(s*.098,-.021,0).applyQuaternion(pelvis.quaternion).add(centre);
   const ankle=vec(s*(.122+shift*1.5),.092+run*.257*Math.max(0,Math.sin(leg)),s*.036-run*.36*Math.cos(leg));
   if(batting)ankle.copy(s>0?C.ShotFoot(phase).lerp(C.ShotFoot(0),settle):vec(-.214,.092+.036*strike*(1-settle),-.05));
   if(wind)ankle.lerp(s<0?C.BowlLead(delivery):C.BowlTrail(delivery),wind);
   bend(hip,ankle,vec(.22*s,0,1),.407,.417,bones['hip'+i],bones['knee'+i]);
   const shoe=bones['ankle'+i];shoe.position.copy(ankle);
   shoe.rotation.set(clamp((ankle.y-.092)*4)*.7,s*.17+(batting&&s>0?.42:0),0);
   feet[k].position.set(ankle.x,.017,ankle.z+.059);
   const shoulder=vec(.218*s,.196,0).applyQuaternion(ribs.quaternion).add(ribs.position);
   const wrist=bones['wrist'+i],elbow=bones['elbow'+i];
   const palm=shoulder.clone().add(vec(.048*s,-.56+.23*run+shift,.087+.052*still+.37*run*Math.cos(leg)+shift*2));
   let handle;
   if(batting){
    handle=vec(0,1,0).applyQuaternion(stick.quaternion);
    palm.copy(stick.position).addScaledVector(handle,s*.052+.008);
   }else if(wind){
    const control=C.BowlArm(delivery),angle=control.x+(s===1?0:2.87);
    const high=shoulder.clone().add(vec(.057*s,control.y*.89*Math.cos(angle),control.y*.89*Math.sin(angle)));
    if(s===1){
     const align=eased((t+.142)/.142)*(1-eased(t/.125));
     high.lerp(vec(.232,2.03,.05+11*t),align);
    }
    palm.lerp(high,wind);
   }else if(reach)palm.lerp(vec(s*.036,Math.max(.071,height),depth),reach);
   else if(cheer)palm.add(vec(.145*s,cheer*(1.06+.102*Math.sin(t*15+s)),.08));
   else if(id>=6){
    if(id%2||s===1)palm.lerp(vec(.15*s,.996+.024*still,.109),.89);
    if(id===6&&s===1)palm.lerp(vec(.087,1.576+.022*still,.187),.94);
   }
   const toWrist=shoulder.clone().sub(palm).normalize();
   if(batting){
    const z=handle.clone().cross(toWrist).normalize(),y=z.clone().cross(handle);
    wrist.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(handle,y,z));
   }else wrist.quaternion.setFromUnitVectors(up,toWrist);
   const target=palm.clone().sub(vec(0,-.062,.043).applyQuaternion(wrist.quaternion));
   wrist.position.copy(target);
   bend(shoulder,target,batting?vec(s,-1,-.45):vec(s*.52,-.35,-1),.314,.284,bones['shoulder'+i],elbow);
   if(s===1)hand.copy(palm).multiplyScalar(root.scale.x).applyAxisAngle(up,root.rotation.y).add(root.position);
  }
 }
 return {root,pose,hand};
}
