import {T,V,group,egg,box,form,rod,line,mesh,sign,texture,pi,bake,seeded,shadow} from './model.js';

const ochre=0xffb41a, jade=0x047768, chalk=0xfff2cb, night=0x102730;
const rng=seeded(77),choose=a=>a[Math.floor(rng()*a.length)];
export async function yard(scene){
  const loader=new T.TextureLoader();
  const [hill,sea,clay]=await Promise.all(['sky','sea','clay'].map(id=>loader.loadAsync(new URL(id+'.webp',import.meta.url).href)));
  for(const t of [hill,sea,clay])t.colorSpace=T.SRGBColorSpace;
  const sun=new T.DirectionalLight(0xffdfa6,2.38);
  sun.position.set(-7.8,8,-4);
  const fill=new T.HemisphereLight(0xfff5e8,0xffb492,1.62);
  scene.add(sun,fill);
  sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-7.5,right:7.5,top:8,bottom:-8,near:.1,far:30});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.014;sun.shadow.bias=-.0004;
  sun.shadow.radius=2;
  scene.fog=new T.FogExp2(0xffe0a1,.019);
  const ground=mesh(scene,new T.PlaneGeometry(8.86,15.8),new T.MeshLambertMaterial({map:clay,color:0xf7ecce}));
  ground.rotation.x=-pi/2;ground.receiveShadow=true;
  clay.wrapS=clay.wrapT=T.MirroredRepeatWrapping;clay.repeat.set(2,3.5);clay.anisotropy=8;
  const markings=groundArt();markings.repeat.set(8.8/17,15.7/17);markings.offset.set(.5-4.4/17,.5-7.85/17);
  const marks=sign(scene,markings,8.8,15.7,0,.004,0,true);marks.rotation.x=-pi/2;marks.receiveShadow=true;
  const sway=[],crowd=[],flags=[],birds=[],back=[];
  for(const end of [-1,1]){
    const side=group(scene);side.rotation.y=end===1?pi:0;
    const photo=end===1?sea:hill;
    photo.wrapS=T.MirroredRepeatWrapping;photo.repeat.x=-2.38;photo.offset.x=1.69;
    const panorama=mesh(side,new T.CylinderGeometry(28,28,50,88,1,true),new T.MeshBasicMaterial({map:photo,side:T.BackSide,fog:false}),0,13,0);
    back.push(panorama);
    const yardEnd=group(side,0,0,-7.8);
    fence(yardEnd,14,1.53);
    const flank=group(side,-4.3,0,0);flank.rotation.y=pi/2;
    fence(flank,15.6,1.22);
    // Dense low planting hides the joint between the near yard and distant hills.
    const hedge=texture(1280,158,c=>{
      const random=seeded(129);
      c.fillStyle='#294425';c.fillRect(0,54,1280,104);
      for(let j=0;j<2700;j++){
        const x=random()*1280,y=24+random()*154+11*Math.cos(.06*x);
        c.fillStyle=['#345824','#183f2e','#56732a','#697e2f','#365721','#26442d','#729332'][Math.floor(random()*7)];
        c.beginPath();c.ellipse(x,y,3+random()*13,3+random()*5,random()*pi,0,2*pi);c.fill();
      }
    });
    const foliage=sign(flank,hedge,16.2,1.82,0,.025,-.235,true);
    foliage.material.alphaTest=.5;foliage.material.transparent=false;foliage.material.depthWrite=true;
    const props=group(yardEnd);
    // A colourful school sign and the morning assembly bell post.
    const school=end<0?'MANGO HILL':'ONE LOVE';
    const poster=texture(768,168,c=>{
      c.fillStyle=end<0?'#046853':'#194263';c.fillRect(0,0,768,168);
      c.strokeStyle='#ffd252';c.lineWidth=5;c.strokeRect(8,8,752,152);
      c.fillStyle='#fff1ce';c.font='900 98px ANHead, sans-serif';c.textAlign='center';
      c.fillText(school,384,99);c.fillStyle='#ffd247';c.font='900 35px ANInk, sans-serif';
      c.fillText(end<0?'P R I M A R Y':'S P O R T S   D A Y',384,144);
    });
    sign(yardEnd,poster,2.55,.56,end<0?-2.5:2.6,1.77,.032);
    for(const s of [-1,1]){
      const x=3.97*s;
      rod(props,0x805534,[x,0,0],[x,3.88,0],.06);
      box(props,0x473731,x,3.58,0,.53,.082,.07);
      for(const k of [-1,1])rod(props,0x344240,[x+k*.19,3.58,0],[x+k*.19,3.75,0],.034);
      for(let j=0;j<3;j++){
        const tyre=mesh(props,new T.TorusGeometry(.304,.093,8,18),[jade,ochre,night][j],s*(3.85-j*.72),.02,1.93);
        tyre.rotation.y=.12*s;
      }
      bench(props,s*3.21,.88,0);
      const palm=group(side,5.5*s,0,-6.6-rng()*3);
      palm.scale.setScalar(.84+rng()*.4);
      sway.push(palmTree(palm,s));
    }
    for(const j of [-1,1])line(props,0x272839,[[-3.97+j*.19,3.75,0],[0,3.29+.055*j,-.03],[3.97+j*.19,3.75,0]],.009,24,4);
    flags.push(pennants(yardEnd));
    if(end>0)flags.push(yardFlag(yardEnd));
    for(const s of [-1,1])schoolBag(props,s*2.71,.86,s);
    for(let j=0;j<4;j++){
      const c=group(yardEnd,[-3.23,-1.93,1.89,3.28][j],0,1.48+rng()*.7);
      c.rotation.y=-Math.sign(c.position.x)*.42;
      crowd.push(fan(c,j+(end>0?2:0)));
    }
    for(let j=0;j<7;j++){
      const c=group(side,-3.48+rng()*.43,0,-4.8+j*1.5+rng()*.39);
      c.rotation.y=1.55-j*.1+.22*rng();crowd.push(fan(c,j+(end>0?1:3)));
    }
    for(let j=0;j<310;j++){
      const x=rng()*8.6-4.3,z=rng()*.68;
      const leaf=egg(props,choose([0x94a530,0x6d8b2d,0x426a29,0x93ab39]),x,.026,z,.014,.029+rng()*.092,.014);
      leaf.rotation.z=(rng()-.5)*1.93;
    }
    for(let j=0;j<3;j++){
      const bird=group(side,-6+j*1.24,4.16+.38*Math.sin(j),-13-j*2);
      line(bird,0x344451,[[-.18,.047,0],[-.055,.053,0],[0,0,0],[.069,.052,0],[.187,.034,0]],.011,8,4);
      birds.push(bird);
    }
    bake(props,true);
  }
  return {update(t,mood,still,aspect,side){
    back.forEach((p,j)=>{
      p.visible=(side===1)===(j===0);
      const tex=p.material.map;
      tex.repeat.y=50/(13.8+Math.max(0,1.4-aspect)*5);
      tex.offset.y=-8.9*tex.repeat.y/50;
    });
    sway.forEach((g,j)=>{g.rotation.z=still?0:.037*Math.sin(.95*t+j)+.018*Math.sin(t*2.08+j)});
    flags.forEach((flag,i)=>flag(still?0:t+i));
    crowd.forEach(update=>update(still?0:t,still?0:mood));
    birds.forEach((bird,i)=>{
      bird.position.x=-8+((still?2:t*.57)+i%3*1.14)%17;
      bird.rotation.x=still?0:Math.sin(t*5+i)*.32;bird.rotation.z=still?0:Math.cos(t*1.5+i)*.15;
    });
  }};
}
function groundArt(){
  const size=2048;
  return texture(size,size,c=>{
    const u=size/17;c.translate(size/2,size/2);c.scale(u,u);
    // Foliage shadows and irregular patches of grass along the boundary.
    for(const s of [-1,1]){
      for(let j=0;j<520;j++){
        const x=s*(3.26+rng()*2.85),z=16*rng()-8;
        c.fillStyle=choose(['#53692427','#67732145','#90883a4a','#acb03140']);
        c.beginPath();c.ellipse(x,z,.09+rng()*.32,.09+rng()*.28,rng()*pi,0,2*pi);c.fill();
      }
      const shade=c.createLinearGradient(2*s,0,5.3*s,0);
      shade.addColorStop(0,'#372a3400');shade.addColorStop(1,'#36263bbf');c.fillStyle=shade;c.fillRect(2*s,-8,5*s,16);
      for(let j=0;j<540;j++){
        c.fillStyle='#21163414';c.beginPath();const x=s*(rng()*2.3+2.11),z=14*rng()-7;
        c.ellipse(x,z,.13+rng()*.42,.026+rng()*.05,rng()*1.5,0,pi*2);c.fill();
      }
    }
    for(let i=0;i<260;i++){
      c.save();c.translate(rng()*3.5-1.75,rng()*11-5.5);c.rotate(rng()*pi);
      c.fillStyle=rng()>.5?'#ffedbc22':'#77231023';
      for(let j=0;j<6;j++)c.fillRect(-.032+rng()*.025,.024*j,.085,.011);
      c.restore();
    }
    c.strokeStyle='#fff3ceea';c.lineWidth=.056;c.strokeRect(-2.19,-5.96,4.38,11.92);
    for(const y of [-4.65,-1.54,1.54,4.65]){
      c.beginPath();c.moveTo(-2.19,y);c.lineTo(2.19,y);c.stroke();
    }
    for(const x of [-.98,0,.98]){
      c.beginPath();c.arc(x,0,.406,0,2*pi);c.lineWidth=.038;c.stroke();
    }
    for(const s of [-1,1])for(let i=0;i<18;i++){
      c.fillStyle=i%2?'#ffc44ad9':'#007255ca';c.fillRect(2.28*s,i*.672-5.96,.102*s,.613);
    }
    c.globalCompositeOperation='destination-out';
    for(let i=0;i<22000;i++){
      c.fillStyle='rgba(0,0,0,'+rng()*.78+')';
      c.fillRect(4.84*rng()-2.42,12.5*rng()-6.25,rng()*.036+.009,rng()*.025+.012);
    }
  });
}
function fence(p,length,height){
  const solid=group(p);
  box(solid,0x0e7461,0,.186,0,length,.372,.14);
  box(solid,0xffc832,0,.342,0,length,.037,.15);
  for(let j=0;j<=8;j++){
    const x=length*(j/8-.5);rod(solid,0x386460,[x,.3,0],[x,height+.049,0],.036);
  }
  rod(solid,0x2b5352,[-length/2,height,0],[length/2,height,0],.031);
  const wire=texture(64,64,c=>{
    c.lineWidth=3.8;c.strokeStyle='#233937';c.beginPath();c.moveTo(0,0);c.lineTo(64,64);c.moveTo(0,64);c.lineTo(64,0);c.stroke();
  });
  wire.wrapS=wire.wrapT=T.RepeatWrapping;wire.repeat.set(Math.round(length*4.8),Math.round((height-.37)*4.8));
  const net=sign(p,wire,length,height-.37,0,(height+.37)/2,0,true);net.material.opacity=.58;
  bake(solid);
}
function bench(p,x,z,y){
  for(const s of [-1,1]){
    box(p,0x6d4631,x+.82*s,y+.21,z,.09,.42,.34);
    box(p,0xc18241,x,y+.416,z+.095*s,1.98,.054,.18);
  }
}
function schoolBag(p,x,z,s){
  const cloth=s===1?0x1c588e:0xb23623;
  const bag=group(p,x,.46,z);bag.rotation.y=s*.32;
  form(bag,cloth,[[0,.167,.102],[.291,.152,.094],[.365,.123,.084],[.39,.066,.058]],10);
  egg(bag,night,0,.111,.075,.137,.094,.06);
  box(bag,ochre,0,.144,.129,.143,.012,.01);
  line(bag,night,[[-.04,.38,0],[0,.428,0],[.04,.38,0]],.011);
  rod(p,0x2cabb0,[x+.24*s,.46,z],[x+.24*s,.702,z],.049);
  rod(p,chalk,[x+.24*s,.697,z],[x+.24*s,.73,z],.046);
}
function yardFlag(p){
  const pole=group(p,3.05,0,-.63);
  rod(pole,0xefe3bf,[0,0,0],[0,3.08,0],.026);
  egg(pole,ochre,0,3.08,0,.039,.039,.039);
  const cloth=texture(256,128,c=>{
    c.fillStyle='#008442';c.fillRect(0,0,256,128);
    c.fillStyle='#12151b';c.beginPath();c.moveTo(0,0);c.lineTo(256,128);c.lineTo(256,0);c.lineTo(0,128);c.fill();
    c.strokeStyle='#ffcb0c';c.lineWidth=18;c.beginPath();c.moveTo(0,0);c.lineTo(256,128);c.moveTo(0,128);c.lineTo(256,0);c.stroke();
  });
  const shape=new T.PlaneGeometry(1.18,.59,15,4);
  const flag=mesh(pole,shape,new T.MeshBasicMaterial({map:cloth,side:T.DoubleSide}),-.59,2.688,0);
  const attr=shape.attributes.position,rest=attr.array.slice();
  return t=>{
    for(let j=0;j<attr.count;j++){
      const w=.59-rest[j*3],a=t*4.6-6.6*w;
      attr.setZ(j,w*.128*Math.sin(a));attr.setY(j,rest[j*3+1]+w*(.046*Math.sin(a-.8)-.04));
    }
    attr.needsUpdate=true;
  };
}
function pennants(p){
  const pos=[],colors=[],ix=[];
  for(let j=0;j<26;j++){
    const x=-3.85+j*.306,y=3.18+.45*(x/4)**2,k=j*3;
    pos.push(x,y,0,x+.265,y+.014*x,.012,x+.12,y-.29,.041);
    const c=new T.Color([0x039353,0xffca16,0xf44419,0xffedca,0x118bc9][j%5]);
    for(let n=0;n<3;n++)colors.push(c.r,c.g,c.b);
    ix.push(k,k+1,k+2);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(ix);
  mesh(p,g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}));
  const rope=group(p);line(rope,0x4f3825,[[-4,3.63,0],[0,3.18,0],[4,3.63,0]],.013,24,5);
  return t=>{
    const a=g.attributes.position;
    for(let j=0;j<26;j++){a.setZ(3*j+2,.079+.103*Math.sin(t*4-j));a.setX(3*j+2,pos[9*j+6]+.057*Math.cos(t*4-j));}
    a.needsUpdate=true;
  };
}
function palmTree(p,s){
  const trunk=group(p);
  line(trunk,0x8a6243,[[0,0,0],[.23*s,2,0],[-.19*s,4.35,0]],.106,15,9);
  for(let j=0;j<12;j++)egg(trunk,0x664425,.228*s-.007*s*j*j,2+j*.18,0,.117,.025,.114);
  bake(trunk);
  const crown=group(p,-.19*s,4.35);
  for(let j=0;j<14;j++){
    const leaf=group(crown);leaf.rotation.y=j*2.4;
    const l=2.35+rng()*.85,h=.39+rng()*1.22;
    const point=u=>[u*l,u*(h*2-2.32*u),0];
    line(leaf,0x849437,[point(0),point(.5),point(1)],.024,9,5);
    for(let k=0;k<16;k++){
      const u=.045+k*.057,pt=point(u),len=.09+.32*Math.sin(pi*u);
      for(const side of [-1,1]){
        const m=egg(leaf,choose([0x357233,0x63872a,0x497d34,0x276137]),pt[0]+.072,pt[1]-len*.34,side*len*.48,.109,.026,len*.79);
        m.rotation.set(side*.62,-side*.45,rng()*.29);
      }
    }
  }
  for(let j=0;j<5;j++)egg(crown,0xb7a62e,.22*Math.cos(j*2),-.12,.22*Math.sin(j*2),.14,.19,.13);
  bake(crown);return crown;
}
function fan(p,j){
  const skin=choose([0x784027,0xb56941,0x673623,0x9b4f31,0x593024]);
  const tee=choose([0x068979,0xe95014,ochre,0x236fb2,0xe74a5d,0x956aca,chalk]);
  const pants=choose([0x1b3747,0x362544,0x164c44,0x1e436e]);
  const hair=0x241422;
  const legs=group(p),g=group(p,0,.75,0),arms=[];
  const h=.8+rng()*.32;p.scale.setScalar(h);
  for(const s of [-1,1]){
    rod(legs,skin,[.148*s,.08,.04],[.1*s,.53,0],.054);
    egg(legs,night,s*.146,.066,.081,.073,.064,.125);
    egg(legs,chalk,s*.146,.033,.081,.075,.029,.127);
    rod(legs,tee,[.14*s,.16,.036],[.14*s,.177,.036],.059);
    rod(legs,pants,[.116*s,.398,0],[s*.099,.8,0],.097);
    rod(legs,chalk,[.146*s,.086,.04],[.136*s,.206,.033],.057);
  }
  bake(legs,true);shadow(p,0,0,.9,.48,.65);
  form(g,tee,[[-.05,.17,.121],[.02,.185,.129],[.15,.166,.106],[.33,.201,.124],[.38,.187,.114],[.43,.083,.083]],12);
  form(g,j%2?chalk:ochre,[[.416,.095,.094],[.439,.074,.076]]);
  if(j%2)for(const y of [.16,.209])form(g,chalk,[[y,.189,.119],[y+.022,.189,.12]]);
  if(j%4===0)for(const s of [-1,1])egg(g,hair,.087*s,.67,-.101,.105,.11,.114);
  rod(g,skin,[0,.382,0],[0,.54,0],.066);
  egg(g,skin,0,.567,.014,.137,.17,.141,true);
  egg(g,hair,0,.645,-.028,.151,.119,.152,true);
  if(j%3===0)egg(g,hair,0,.783,-.064,.113,.11,.116);
  if(j%3===1){egg(g,tee,0,.703,-.019,.162,.09,.163);egg(g,tee,0,.665,.108,.157,.021,.153);}
  if(j%3===2)egg(g,hair,0,.725,-.046,.183,.136,.172);
  for(const s of [-1,1]){
    egg(g,skin,.131*s,.566,.019,.025,.035,.025);
    egg(g,0xffeed9,.048*s,.57,.147,.024,.018,.009);
    egg(g,night,.048*s,.57,.154,.012,.016,.011);
    egg(g,hair,.052*s,.604,.139,.028,.006,.007);
    const arm=group(g,.166*s,.354,0),clapping=j%3!==1;
    const elbow=[.143*s,clapping?-.128:.045,.106];
    const palm=clapping?[-.133*s,-.008,.254]:[s*.223,.324,.119];
    egg(arm,tee,0,0,0,.071,.07,.077);
    rod(arm,skin,elbow,palm,.043);egg(arm,skin,...elbow,.048,.047,.047);
    rod(arm,tee,[0,0,0],elbow,.065);egg(arm,skin,...palm,.046,.067,.043);
    bake(arm,true);arms.push(arm);
  }
  egg(g,skin,0,.54,.153,.021,.022,.017);
  line(g,chalk,[[-.04,.513,.142],[0,.495,.147],[.04,.513,.142]],.007,4);
  bake(g,true);
  const phase=rng()*6;
  return (t,reaction)=>{
    const beat=t*(2.46+phase*.15)+phase;
    p.position.y=Math.max(0,Math.sin(t*13+phase))*Math.max(0,reaction)*.17;
    g.rotation.z=Math.sin(beat)*.06+Math.sin(beat*4)*reaction*.146;
    g.rotation.x=.067+Math.cos(beat)*.052-.22*reaction;
    g.position.y=.75+.018*Math.cos(beat*1.6);
    arms.forEach((arm,k)=>{
      const side=k===0?-1:1;
      if(j%3!==1){
        arm.rotation.y=side*(.13+.157*Math.sin(beat*3.1+reaction*5));
        arm.rotation.x=-.28-.13*Math.sin(beat)-.5*reaction;
      }else arm.rotation.z=side*(.23*Math.sin(beat+2*k)+.27*reaction);
    });
  };
}
