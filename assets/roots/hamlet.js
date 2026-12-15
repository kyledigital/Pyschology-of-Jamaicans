import {T,V,PI,TAU,cos,sin,abs,min,max,pow,rng,mat,group,mesh,rod,ell,ring,surface,pot,batch,drawTex} from './grove.js';
export const river=z=>10.4+.65*sin(z*.32);
export const beds=[[-2.1,5],[0,4.4],[2.1,5]];
export const jar=[-4.1,1.6], bank=[10.36,.25], stove=[2.75,-3.5], rest=[-2.65,-9.6],boat=[5.6,-12.2];
function heavens(stage){
 const texture=drawTex(2048,768,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#136ca0');g.addColorStop(.42,'#55afe0');g.addColorStop(.8,'#fbebcc');g.addColorStop(1,'#f9e6af');c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let k=0;k<28;k++){
   const x=rng()*w,y=rng()*270+300;
   for(let j=0;j<68;j++){
    const a=x+(rng()-.5)*270,b=y+(rng()-.55)*46,d=15+rng()*38,cloud=c.createRadialGradient(a,b,1,a,b,d);
    cloud.addColorStop(0,'#fffff646');cloud.addColorStop(.96,'#fffff005');cloud.addColorStop(1,'#ffffff00');c.fillStyle=cloud;c.fillRect(a-d,b-d,d*2,d*2)
   }
  }
 });
 const dome=mesh(stage,new T.CylinderGeometry(87,87,76,80,1,true),new T.MeshBasicMaterial({map:texture,side:T.BackSide,fog:false}),0,22,0);
 dome.castShadow=false;
 // A tiled canopy across the distant ridges. Keep its random stream independent of the playable area.
 const crowns=drawTex(512,512,(c,w,h)=>{
  let state=23;const roll=()=>((state=state*16807%2147483647)/2147483647);
  c.fillStyle='#36613d';c.fillRect(0,0,w,h);
  for(let i=0;i<4800;i++){
   const x=w*roll(),y=h*roll(),r=2+roll()*11;
   c.fillStyle=['#457037','#728843','#244c35','#294833','#57773b'][i%5];
   c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
   c.fillStyle='#cadd8059';c.beginPath();c.arc(x-r*.26,y-r*.35,r*.52,0,TAU);c.fill()
  }
 });
 const mount=group(stage);
 for(let i=0;i<4;i++){
  const r=68-i*12;
  surface(mount,480,10,(u,v)=>{
   const a=u*TAU,s=sin(a*6+i*13)*.25+sin(a*16+i)*.1+sin(a*29+i*7)*.05+.85;
   const h=(.028+Math.min(1,Math.pow((1+cos(a))*2,1.25)))*s*(21-i*3)+rng()*.75;
   const R=r-11*(1-v)+v*sin(a*38)*2;
   return [sin(a)*R,-2+h*v,cos(a)*R]
  },mat([0xc6ebff,0xe5fff4,0xc8efdb,0xd2edc6][i],crowns),17-i*3,1.32)
 }
 batch(mount);mount.children.forEach(m=>{m.castShadow=false;m.receiveShadow=false})
}
function waters(stage){
 const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{time:{value:0},evening:{value:0}},
 vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 p;uniform float time,evening;
 float hash(vec2 p){vec3 v=fract(p.xyx*.1031);v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
 void main(){
 vec2 a=p.xz*vec2(1.52,5.9);float t=time;
 a=mix(p.zx*vec2(3.2,5.6),a,smoothstep(7.,13.,-p.z));
 float h=n(a+n(a*.3)+vec2(0.,1.01*t))*.50+n(a*2.2-.67*t)*.29+n(a*6.+.9*t)*.13+n(a*11.+.76*t)*.08;
 float d=min(abs(p.x-10.4-.65*sin(.32*p.z)),abs(p.z+14.));
 vec3 col=mix(vec3(.49,.81,.67),vec3(.026,.395,.40),smoothstep(.0,2.2,d));
 col=mix(col,vec3(.035,.38,.57),smoothstep(17.,31.,-p.z));
 col+=.47*(h-.42)+.066*sin(p.z*7.+time);
 col=mix(col,vec3(1.,.96,.8),smoothstep(.70,.82,h));
 col*=1.-.40*smoothstep(13.,15.,p.x);
 col=mix(col,vec3(.8,.86,.84),smoothstep(23.,85.,length(p.xz)));
 col=mix(col,col*vec3(.93,.55,.46)+vec3(.17,.08,.02),evening);
 gl_FragColor=vec4(col,1.); }`});
 const geo=new T.PlaneGeometry(158,158);geo.rotateX(-PI*.5);mesh(stage,geo,m,0,-.14,0).castShadow=false;return m.uniforms
}
export function hamlet(stage,kit,tex){
 const solid=[],earth=group(stage),forest=group(stage),shadows=[],sprouts=[];
 const block=(x,z,r,h=1.9)=>{solid.push({x,z,r,h})};
 const contact=(x,z,w,d,o=.64)=>shadows.push({x,z,w,d,o});
 heavens(stage);const water=waters(stage);
 const floor=surface(stage,100,90,(u,v)=>{
  const z=-14+34*v,x=-23+(river(z)+23)*u;
  return [x,-.024+(rng()-.5)*.044-max(0,.035-v)*9-max(0,u-.976)*13+max(0,-x-13)*.18+max(0,z-13)*.13,z]
 },mat(0xffd7ad,tex.gravel),6,6);floor.castShadow=false;
 surface(earth,18,44,(u,v)=>[16+8*u+sin(v*23),-.3+2*u,-15+44*v],kit.earth,3,7);
 function hamletHouse(x,z,r,yaw){
  const hut=group(earth,x,0,z);hut.rotation.y=yaw;const h=2.15+r*.066;
  // Perimeter of split poles, tied rafters, layered palm thatch.
  block(x,z,r+.06,4.5);contact(x,z,r*1.5,r*1.5,.88);
  for(let i=0;i<96;i++){
   const a=i*TAU/96,xx=r*sin(a),zz=r*cos(a);
   if(cos(a)<.8||abs(xx)>.59)rod(hut,[xx,-.1,zz],[xx,h,zz],r*.037,kit.wood,r*.034,6);
   if(i%8===0)rod(hut,[xx,h-.2,zz],[0,h+r*.84,0],.055,kit.bark)
  }
  for(const y of [.43,1.45,2.04]){
   for(let i=0;i<36;i++){
    const a=i*TAU/36,b=a+TAU/36;
    if(cos(a)>.7&&abs(sin(a+.088)*r)<.57)continue;
    rod(hut,[(r+.08)*sin(a),y,(r+.08)*cos(a)],[(r+.08)*sin(b),y,(r+.08)*cos(b)],.025,kit.line)
   }
  }
  for(const sign of [-1,1]){
   rod(hut,[sign*.6,0,r],[sign*.6,h+.11,r],.088,kit.bark);
   for(let j=0;j<4;j++)ring(hut,sign*.6,1.92+j*.038,r,.09,.019,kit.line,12)
  }
  rod(hut,[-.8,1.97,r],[.8,1.97,r],.075,kit.wood);
  const door=mesh(hut,new T.PlaneGeometry(1.46,2.15),0x1b0e08,0,1,r-.23);
  door.castShadow=false;
  for(let j=0;j<4;j++){
   const start=j*.24;
   surface(hut,168,5,(u,v)=>{
    const a=TAU*u,k=start+v*.29;
    const dist=(r+.51)*(1-k)+.115+.057*sin(a*17)+.025*sin(a*43)+.03*rng();
    return [dist*sin(a),h-.31+k*r*.93+v*.126-(v===0?rng()*.14:0),dist*cos(a)]
   },kit.fiber,15-3.45*j,.51)
  }
  for(let j=0;j<12;j++)rod(hut,[.16*sin(j*2),h+r*.81,.16*cos(j*2)],[.19*sin(j*2),h+r*.86+.34*rng(),.19*cos(j*2)],.045,kit.line)
  for(let j=0;j<260;j++){
   const a=TAU*j/260,d=r+.56+.1*rng();
   rod(hut,[sin(a)*d,h-.32-rng()*.28,cos(a)*d],[sin(a)*(d-.23),h-.12,cos(a)*(d-.23)],.019,j%2?0x846034:0x9e7442,.022,3)
  }
  for(let j=0;j<2;j++){
   const p=pot(hut,kit,(j?1.52:1.08),0,r+.08,false);p.scale.setScalar(j?1.23:1.75)
  }
 }
 hamletHouse(-6.2,-1.72,2.85,.42);hamletHouse(7.22,6.45,2.36,-1.91);hamletHouse(-9.45,8.03,2.14,1.37);hamletHouse(-4.8,17,2.8,3.1);
 function palm(x,z,H,dx,dz,flat=false){
  const p=group(forest,x,0,z);
  if(!flat){block(x,z,.21,H);contact(x,z,1.1,.9)}
  const point=t=>[dx*t*t,H*t,dz*t*t];
  for(let j=0;j<8;j++)rod(p,point(j/8),point((j+1)/8),H*(.033-j*.0016),kit.bark,H*(.032-j*.0018),9);
  for(let j=0;j<(flat?10:17);j++){
   const a=j*2.4,L=H*(.32+rng()*.36),pitch=(j%6)*.26+.08;
   surface(p,7,4,(u,v)=>{
    const off=(v-.5)*L*.47;
    return [dx+cos(a)*L*u-sin(a)*off,H+L*u*(pitch-u*.91)-abs(off)*.62,dz+sin(a)*L*u+cos(a)*off]
   },mat(j%2?0xf3ffcb:0xb3d3a2,kit.fronds,{alphaTest:.45}))
  }
 }
 function bush(x,y,z,h,full=true){
  const c=group(forest,x,y,z);
  for(let j=0;j<(full?12:6);j++){
   const a=j*2.4,L=h*(.45+rng()*.75),off=.2+rng()*.8;
   surface(c,2,4,(u,v)=>{
    const d=(u-.5)*L*.52;
    return [cos(a)*L*v*off-sin(a)*d,L*v*(1.36-.6*v-off*.49)-abs(d)*.26,sin(a)*L*v*off+cos(a)*d]
   },mat(j%3?0x78b369:0xffffdb,kit.broad,{alphaTest:.5}))
  }
 }
 for(const [x,z,h,dx,dz] of [[-3.8,6.9,6.9,.9,-.65],[4.5,4.3,7.1,-1.3,-.43],[-9.3,1.4,6.5,.4,1],[-.45,-9.6,6.35,1.5,-.25],[-4.85,-9.6,5.94,-1.35,.64],[7.01,-6.24,6.7,-1.67,.48],[8.52,-10.51,5.51,-1,-.54],[4.3,12.2,6.2,-2,0],[-6.1,11.1,6.6,1.3,0],[-11,-5,6.75,1,.9]])palm(x,z,h,dx,dz);
 for(let k=0;k<38;k++){
  const x=k%3===0?-14.6-rng()*4:k%3===1?17+rng()*3:rng()*32-16,z=k%3===2?15+rng()*4:rng()*30-13;
  palm(x,z,5+5*rng(),rng()*2-1,rng()*2-1,true);
  for(let j=0;j<4;j++)bush(x+4*rng()-2,0,z+rng()*3,1.8+rng()*1.7,false)
 }
 for(let k=0;k<84;k++){
  const a=rng()*TAU,r=rng()*1.65,[x,z]=[[-9,-3],[-7,4],[-5,6],[5,5],[6,-6],[9,10],[-9,-10],[7,-11],[2,12],[-6,9],[-11,0],[9,-4]][k%12];
  bush(x+cos(a)*r,0,z+sin(a)*r,.45+rng()*1.35)
 }
 for(let i=0;i<220;i++){
  const z=rng()*27-13,x=i<135?river(z)-.61+rng()*.82:rng()*25-14,d=i<135?.055+rng()*.26:.018+rng()*.055;
  ell(earth,x,0,z,d,d*.65,d*1.24,kit.rock,7)
 }
 for(let i=0;i<880;i++){
  const x=rng()*24-14,z=rng()*24-12;
  if(abs(x)<4.4&&z>-9&&rng()<.92)continue;
  const a=rng()*TAU,h=.05+.17*rng();
  for(let j=0;j<4;j++){
   const d=a+1.48*j;surface(forest,1,2,(u,v)=>[x+v*cos(d)*.123+(u-.5)*.025*(1-v*.98),v*h*(1-.15*v),z+v*sin(d)*.116+(u-.5)*.025*(1-v*.98)],j%2?0x66702c:0x828331)
  }
 }
 // Raised beds. A planted cutting has a short stem and several palmate leaves.
 function plant(x,z){
  const g=group(stage,x,.39,z);
  rod(g,[0,0,0],[.026,.62,0],.017,0x5f7028);
  for(let k=0;k<7;k++){
   const a=k*2.4,y=.27+.046*k,w=.3;
   rod(g,[0,y,0],[w*sin(a),y+.11,w*cos(a)],.007,0x7c6935);
   for(let i=-3;i<=3;i++){
    const b=a+i*.65,L=.275-.023*abs(i);
    surface(g,2,4,(u,v)=>{
     const d=(u-.5)*.059*pow(max(0,sin(PI*v)),.63);
     return [w*sin(a)+L*v*sin(b)+d*cos(b),y+.11+.064*sin(v*3.44)-abs(d)*.63,w*cos(a)+L*v*cos(b)-d*sin(b)]
    },(i+k)%2?0x427926:0x78a534)
   }
  }
  return batch(g)
 }
 for(const [i,[x,z]] of [...beds,[-3.5,4.1],[-4.36,4.98],[-2.84,3.11],[3.25,4.15]].entries()){
  ell(earth,x,-.029,z,.74,.46,.68,kit.earth,22);
  contact(x,z,1.1,1.1);block(x,z,.47,.45);
  const g=plant(x,z);if(i<3){g.visible=false;sprouts.push(g)}
 }
 const jug=pot(stage,kit,...[jar[0],.24,jar[1]]);jug.scale.setScalar(1.46);
 rod(earth,[jar[0],0,jar[1]],[jar[0],.25,jar[1]],.36,kit.bark,.32,20);
 contact(...jar,1,1);block(...jar,.35,.6);
 const hearth=group(earth,stove[0],0,stove[1]);contact(...stove,1.6,1.55);block(...stove,.85,.74);
 for(let j=0;j<11;j++){
  const a=TAU*j/11;ell(hearth,.66*sin(a),.07,.66*cos(a),.176,.144,.182,kit.rock);
  rod(hearth,[.54*sin(a),.11,.54*cos(a)],[.15*cos(a),.16,.15*sin(a)],.047,0x52301a)
 }
 for(let i=0;i<3;i++)ell(hearth,sin(i*2.1)*.414,.2,cos(i*2.1)*.414,.14,.24,.155,kit.rock);
 rod(hearth,[0,.426,0],[0,.494,0],.54,0x632d1d,.57,44);ring(hearth,0,.488,0,.558,.021,0x4d2a16);
 const flames=[],smoke=[];
 for(let j=0;j<12;j++){
  const e=ell(stage,stove[0]+.36*sin(j*2.4),.254,stove[1]+.36*cos(j*2.4),.061,.18,.052,new T.MeshBasicMaterial({color:j%3?0xff9627:0xffda6a}),7);e.castShadow=false;flames.push(e)
 }
 for(let j=0;j<9;j++){
  const sprite=new T.Sprite(new T.SpriteMaterial({map:kit.smoke,transparent:true,depthWrite:false,opacity:.2}));stage.add(sprite);smoke.push(sprite)
 }
 const bread=ell(stage,stove[0],.504,stove[1],.392,.033,.384,mat(0xffebb9,tex.fabric1),32);bread.visible=false;
 const endPot=pot(stage,kit,stove[0]+.78,0,stove[1]-.64);endPot.scale.setScalar(1.46);endPot.visible=false;
 const nest=group(earth,rest[0],0,rest[1]);contact(...rest,2.55,.89,.42);
 surface(nest,36,16,(u,v)=>[(u-.5)*3.35,.62+2.14*pow(u-.5,2)+.67*pow(v-.5,2),(.28+.81*sin(PI*u))*(v-.5)],kit.fabric,2,1);
 for(const s of [-1,1]){
  for(let j=-5;j<=5;j++)rod(nest,[s*1.67,1.15+.0067*j*j,j*.028],[s*2.18,1.51,0],.008,kit.line);
  ring(nest,s*2.18,1.515,0,.19,.025,kit.line)
 }
 for(let j=-1;j<=1;j++)block(rest[0]+j*1.04,rest[1],.57,1);
 const canoe=group(earth,boat[0],.14,boat[1]);canoe.rotation.y=.14;
 surface(canoe,28,14,(u,v)=>[(u-.5)*4.65,.32*pow(abs(2*v-1),2)+.56*pow(abs(u-.5)*2,4),(.09+.85*sin(PI*u))*(v-.5)],kit.wood);
 for(let j=-2;j<=2;j++)block(boat[0]+j*.82,boat[1]-.12*j,.42,.62);
 contact(...boat,2.93,.92);
 for(let i=0;i<76;i++){
  const z=-13+27*rng(),x=16.1+2.72*rng();bush(x,.02,z,1+rng()*1.79,false)
 }
 const map=drawTex(1024,1024,(c,w)=>{
  for(const {x,z,w:a,d,o} of shadows){
   c.save();c.translate((x+20)*w/40,(z+20)*w/40);c.scale(a*w/40,d*w/40);const g=c.createRadialGradient(0,0,0,0,0,1);
   g.addColorStop(0,'rgba(25,11,3,'+o+')');g.addColorStop(.51,'rgba(25,11,3,'+o*.63+')');g.addColorStop(1,'rgba(25,11,3,0)');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
 });
 const shade=mesh(stage,new T.PlaneGeometry(40,40),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));shade.rotation.x=-PI/2;shade.castShadow=false;
 batch(earth);batch(forest);
 return {solid,sprouts,jug,bread,endPot,update(time,evening){
  water.time.value=time;water.evening.value=evening;
  flames.forEach((f,i)=>f.scale.y=.095+.08*sin(i*.88+time*9.1)**2);
  smoke.forEach((s,i)=>{const h=(i/9+time*.25)%1;s.position.set(3.18+h*.68+.11*sin(i+time),.38+2.67*h,-3.55+.12*cos(time*.7+i));s.scale.setScalar(.22+h*.73);s.material.opacity=.23*(1-h)})
 }}
}
