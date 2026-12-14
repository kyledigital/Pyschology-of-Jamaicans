import {T,group,plane,vec,mesh,box,rod,round,cyl,torus,ell,path,profile,quad,batch,shadow,ink,flag,label,print,glow,soft,rng,PI,TAU,sin,cos,clamp} from '../probox3d/kit.js';
import {lighting} from '../probox3d/horizon.js';
import {palm,spreading} from '../probox3d/greenery.js';
import {head} from '../probox3d/people.js';
const dark='#201221',red='#a52715',gold='#f2a934',cream='#ffdf94',denim='#154253',wood='#6c3225',bronze='#b65c29';
const brass=new T.MeshPhongMaterial({color:0xffb136,specular:0xffcb66,shininess:18});
function star(p,x,y,z,r,col,points=5){
 const s=new T.Shape();
 for(let i=0;i<2*points;i++){
  const a=i*PI/points,v=i%2?.48:1;
  s[i?'lineTo':'moveTo'](sin(a)*v,cos(a)*v)
 }
 s.closePath();
 const badge=mesh(p,new T.ExtrudeGeometry(s,{depth:.095,bevelEnabled:true,bevelThickness:.042,bevelSize:.035,bevelSegments:1}),col,x,y,z);
 badge.scale.setScalar(r);return badge
}
function sheriff(scene){
 const g=group(scene),faceGroup=group(g,0,1.5,.045);
 const skin='#773821',hair='#20181c',copper='#97512a',vest='#472729';
 const h=head(faceGroup,{skin,hair,lip:'#723528',style:'fade'},true);h.scale.setScalar(1.15);
 // Curved felt brim and hatband with brass rivets.
 const hat=group(faceGroup,0,.177,-.002);
 const geo=new T.CylinderGeometry(.258,.257,.011,56,1,false);
 const pos=geo.getAttribute('position');
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i);
  pos.setXYZ(i,x,pos.getY(i)+.084*Math.pow(x/.258,4)-z*.077,z*.884)
 }
 geo.computeVertexNormals();mesh(hat,geo,copper);
 const edge=Array.from({length:54},(_,i)=>{
  const a=i*TAU/54;return [.258*sin(a),.084*sin(a)**4-.02*cos(a),.229*cos(a)]
 });
 path(hat,edge,.005,cream,6,true);
 profile(hat,[[0,.128,.139],[.034,.131,.143],[.112,.106,.137],[.136,.092,.123],[.142,.06,.096],[.119,.045,.077]],copper,32,.88);
 profile(hat,[[.011,.135,.148],[.048,.129,.147]],'#39201d',32,.94);
 for(let i=-4;i<=4;i++)ell(hat,.134*sin(i*.293),.029,.151*cos(i*.293),.0045,.0045,.004,brass);
 star(hat,0,.033,.152,.023,brass,6);
 for(const s of [-1,1]){
  const moustache=[[0,.05,.139],[s*.026,.044,.137],[s*.055,.032,.118],[s*.068,.037,.095]];
  path(faceGroup,moustache,.011,hair,7);
  path(faceGroup,[[s*.066,.055,.079],[s*.054,.006,.083],[s*.025,-.015,.097],[0,-.015,.097]],.018,hair);
  ell(faceGroup,s*.033,.133,.12,.029,.006,.005,hair).rotation.z=s*.21;
  path(faceGroup,[[s*.178,.039,.14],[s*.096,-.119,.093],[0,-.19,.162]],.0028,wood)
 }
 faceGroup.rotation.x=-.093;faceGroup.rotation.y=-.19;
 batch(faceGroup);
 const body=group(g);
 rod(body,[0,1.31,0],[0,1.575,.052],.097,skin,.085);
 profile(body,[[.72,.165,.139],[.888,.195,.142],[1.13,.19,.149],[1.3,.25,.16],[1.397,.236,.129],[1.44,.11,.095]],denim,24);
 for(const s of [-1,1]){
  const arm=group(body,.237*s,1.336,.008);
  ell(arm,0,0,0,.091,.095,.118,denim);
  rod(arm,[0,0,0],[s*.089,-.301,.062],.093,denim,.076);
  rod(arm,[s*.089,-.3,.062],[-s*.038,-.45,.196],.081,denim,.048);
  ell(arm,-s*.047,-.465,.196,.052,.073,.054,skin);
  const flap=group(body,.141*s,1.165,.093);flap.rotation.y=.37*s;
  round(flap,0,0,0,.189,.472,.087,.029,vest);
  box(flap,-s*.074,0,.047,.009,.442,.008,'#e7a35b');
  for(let i=0;i<4;i++)ell(flap,-s*.049,-.175+i*.088,.05,.009,.009,.005,brass);
  round(flap,.018*s,.028,.046,.118,.086,.016,.005,copper);
  box(flap,.018*s,.067,.056,.114,.006,.005,cream);
  rod(body,[.095*s,.83,0],[.14*s,.094,0],.111,denim,.07);
  round(body,.14*s,.065,.04,.161,.123,.282,.044,wood)
 }
 cyl(body,0,.919,0,.209,.209,.1,wood,28).scale.z*=.806;
 round(body,0,.926,.166,.139,.095,.021,.01,brass);
 star(body,.134,1.321,.159,.076,brass,6);
 cyl(body,.134,1.321,.176,.024,.024,.01,wood,16).rotation.x=PI/2;
 plane(body,.134,1.321,.184,.041,.022,ink('jm-sheriff',128,64,(a,w,h)=>flag(a,0,0,w,h),true));
 profile(body,[[1.35,.143,.12,.049],[1.413,.205,.151,.023],[1.467,.15,.128,.014],[1.49,.127,.123,.016]],red,27);
 path(body,[[-.173,1.416,.081],[-.069,1.405,.167],[.046,1.388,.179],[.164,1.431,.08]],.012,'#ef4c25');
 ell(body,-.054,1.399,.178,.061,.044,.034,red);
 quad(body,[[-.107,1.4,.18],[-.173,1.206,.202],[-.071,1.265,.206],[-.004,1.391,.195]],'#d5371e');
 batch(body);return {g,faceGroup}
}
function yard(scene){
 const g=group(scene),r=rng(425);
 const soil=ink('dust',512,512,(c,w,h)=>{
  c.fillStyle='#cd8e51';c.fillRect(0,0,w,h);
  for(let i=0;i<12000;i++){c.fillStyle=i%2?'#7f422330':'#ffedaa42';c.fillRect(r()*w,r()*h,1+r()*6,.2+r()*2)}
 });
 soil.map.wrapS=soil.map.wrapT=T.RepeatWrapping;soil.map.repeat.set(16,16);
 plane(g,0,0,-8,110,95,soil,0,-PI/2);
 const lumber=ink('oak',512,112,(c,w,h)=>{
  c.fillStyle='#9a5033';c.fillRect(0,0,w,h);
  for(let i=0;i<296;i++){c.fillStyle=i%2?'#4b21183d':'#efa05544';c.fillRect(r()*w,r()*h,2+r()*204,r()*3)}
 });
 function shop(x,z,i,ang){
  const b=group(g,x,0,z);b.rotation.y=ang;
  const [msg,tint,trim]=[['ONE DROP','#287a70','#ecb33a'],['SUGAR MILL','#c97935','#743b2f'],['COPPER BAY','#cd4625','#e7ad42'],['PATTIES','#0b6668','#f4b83f']][i];
  box(b,0,2,-2.08,6.2,4,4,tint);
  for(let j=0;j<17;j++)box(b,0,.14+.241*j,-.051,6.24,.227,.134,j%2?tint:new T.Color(tint).multiplyScalar(.83).getStyle());
  for(const s of [-1,1]){
   box(b,2.04*s,1.74,.078,1.254,1.682,.16,trim);
   box(b,2.04*s,1.74,.164,1.057,1.448,.065,dark);
   box(b,2.04*s,1.74,.2,.061,1.44,.052,cream);
   for(let j=-1;j<2;j++)box(b,2.04*s,1.74+.4*j,.203,1.051,.038,.043,cream);
   box(b,2.89*s,1.647,1.38,.165,3.215,.165,wood);
   rod(b,[2.89*s,2.51,1.39],[2.32*s,3.13,1.39],.076,trim)
  }
  box(b,0,.16,.77,6.61,.33,1.9,wood);
  box(b,0,1.526,.015,1.53,2.44,.142,dark);
  for(const s of [-1,1])for(let j=0;j<6;j++)box(b,.369*s,1.228+j*.156,.175,.704,.142,.052,wood);
  for(let j=0;j<36;j++){
   box(b,-3.3+.187*j,3.094,.768,.188,.085,2.011,j%2?'#7f4734':'#b85831').rotation.x=.21
  }
  box(b,0,3.964,.066,5.341,1.21,.25,wood);
  plane(b,0,3.959,.214,5.12,1.04,label(msg,i%2?'#204648':'#75301b','#ffda7a',5,true));
  for(const h of [3.34,4.565])box(b,0,h,.185,5.532,.071,.131,trim);
  box(b,0,4.27,-2.023,6.65,.155,4.44,'#743a32').rotation.x=-.111
 }
 shop(-6.72,-3.45,0,.35);shop(6.65,-3.75,1,-.34);
 shop(-11.06,2.12,3,1.33);shop(11.27,2.17,2,-1.26);
 for(let j=0;j<13;j++){
  const tree=j%4===3?spreading(j%2):palm(j%3);g.add(tree);
  tree.position.set((j%2?-1:1)*(2.53+r()*9),0,-6.7-r()*12);
  tree.rotation.y=TAU*r();tree.scale.setScalar(.82+r()*.47)
 }
 for(const s of [-1,1]){
  for(let j=0;j<4;j++){
   const bare=group(g,s*(2.8+j*1.37),.6,-6.1);
   cyl(bare,0,0,0,.419,.419,1.17,lumber,16);
   for(const y of [-.426,.426])cyl(bare,0,y,0,.428,.428,.08,dark,16)
  }
  const pole=group(g,s*4.3,0,1.1);
  cyl(pole,0,2.68,0,.071,.099,5.36,wood);
  const stack=group(g,s*4.155,0,.166);
  for(let j=0;j<2;j++){
   box(stack,0,.61+j*1.14,0,1.22,1.162,.83,'#372229');
   box(stack,0,.61+j*1.14,.428,1.151,1.1,.023,'#191522');
   torus(stack,0,.61+j*1.14,.459,.444,.034,bronze,28);
   torus(stack,0,.61+j*1.14,.47,.332,.087,'#332837',28);
   ell(stack,0,.61+j*1.14,.464,.211,.211,.065,'#111526')
  }
 }
 const banner=group(g,0,3.926,-7.5);
 for(const x of [-2.1,2.1])rod(banner,[x,-3.926,0],[x,.62,0],.086,wood);
 box(banner,0,0,0,4.88,1.16,.181,wood);
 plane(banner,0,0,.113,4.687,.999,ink('Copper',832,176,(c,w,h)=>{
  c.fillStyle='#173941';c.fillRect(0,0,w,h);c.strokeStyle='#f8cc76';c.lineWidth=5;c.strokeRect(6,6,w-12,h-12);
  print(c,'COPPER BAY',416,63,124,'#f9cc72',720);
  print(c,'J A M A I C A    •    C O U N T R Y   F A I R',416,141,27,'#fff1c7',756,'ANInk',900)
 },true));
 for(const s of [-1,1])star(banner,s*1.99,.072,.141,.17,brass);
 for(let i=0;i<=28;i++){
  const u=i/28,x=-7+u*14,y=3.931+1.019*(2*u-1)**2,z=-1.36;
  if(i){const prev=(i-1)/28;rod(g,[x-.5,3.931+1.019*(2*prev-1)**2,z],[x,y,z],.014,dark)}
  if(i%2){
   const c=['#01a171','#ffbe26','#20202a'][i%3];
   quad(g,[[x-.218,y,z],[x,y-.423,z+.041],[x+.221,y,z],[x,y,z]],'!'+c)
  }else{
   ell(g,x,y-.058,z,.059,.076,.059,'!#fff0ae');
   glow(g,x,y-.061,z,.95,'#ff8c2b',.65)
  }
 }
 for(let i=0;i<3;i++){
  const f=group(g,0,0,.23-i*1.58);
  box(f,0,.451,0,10,.245,.21,lumber);
  for(let j=-4;j<=4;j++)box(f,j,.366,0,.103,.719,.124,wood)
 }
 for(let i=0;i<72;i++){const x=r()*18-9;ell(g,x,.031,r()*13-9,.041+r()*.09,.025,.078,r()<.5?'#ddac63':'#9e5e36',6)}
 shadow(batch(g),true);return g
}
function prize(scene){
 const g=group(scene),face=group(g);
 cyl(g,0,0,0,.51,.51,.108,wood,36).rotation.x=PI/2;
 const art=mode=>ink('sheriff-disc-'+mode,384,384,(c,w,h)=>{
  c.translate(192,192);
  for(const [rad,col] of [[192,'#271926'],[184,'#fff2ce'],[173,mode===1?'#8c2330':mode===2?'#005451':'#a44214'],[153,'#201423'],[140,mode===1?'#971523':mode===2?'#0e8072':'#f49a18']]){
   c.fillStyle=col;c.beginPath();c.arc(0,0,rad,0,TAU);c.fill()
  }
  for(let j=0;j<24;j++){c.rotate(TAU/24);c.fillStyle='#ffdf89';c.fillRect(-3,158,6,10)}
  if(mode===1){
   c.rotate(PI/4);c.fillStyle='#fff2cd';c.fillRect(-27,-116,54,232);c.fillRect(-116,-27,232,54)
  }else{
   c.fillStyle='#fff3bc';c.strokeStyle='#502216';c.lineWidth=6;c.beginPath();
   for(let j=0;j<10;j++){const a=j*PI/5,r=j%2?72:135;c.lineTo(r*sin(a),-r*cos(a))}
   c.closePath();c.fill();c.stroke();
   c.fillStyle='#a22616';c.beginPath();c.arc(0,0,44,0,TAU);c.fill();
   c.fillStyle='#fff29d';c.beginPath();c.arc(0,0,25,0,TAU);c.fill()
  }
 },true);
 const materials=[art(0),art(1),art(2)];
 const tile=plane(face,0,0,.058,1,1,materials[0]);
 // Alpha test the round painted face so the timber edge stays visible.
 for(const mat of materials)if(!mat.alphaTest){
  const a=mat.map.image.getContext('2d');a.globalCompositeOperation='destination-in';
  a.beginPath();a.arc(0,0,192,0,TAU);a.fill();mat.map.needsUpdate=true;mat.alphaTest=.45
 }
 torus(face,0,0,.045,.495,.022,brass,40);
 box(g,0,-.85,-.05,.089,1.41,.112,wood);
 return {g,show(mode){tile.material=materials[mode]}}
}
function starPop(scene){
 // An exaggerated fairground prop. Its enamel housing carries the fair's star.
 const p=group(scene),metal=new T.MeshPhongMaterial({color:'#235773',specular:0xbbb3b0,shininess:18});
 rod(p,[.03,-.36,.361],[0,-.11,.105],.116,denim,.087);
 ell(p,.013,-.098,.091,.101,.114,.137,'#783e28',18);
 round(p,0,-.109,.052,.132,.26,.16,.028,wood).rotation.x=-.32;
 round(p,0,.009,-.106,.164,.194,.42,.042,metal);
 for(let i=0;i<4;i++){
  cyl(p,0,.052,-.15-.081*i,.067,.067,.088,i%2?metal:brass,18).rotation.x=PI/2
 }
 torus(p,0,.052,-.441,.067,.012,brass);
 for(const n of [-1,1]){
  ell(p,.081*n,.015,-.019,.023,.102,.144,brass);
  ell(p,.091*n,.015,-.019,.019,.077,.111,denim);
  star(p,n*.111,.015,-.023,.057,brass).rotation.y=n*PI/2;
  for(let j=0;j<3;j++)ell(p,.053*n,-.086-j*.03,.071,.044,.022,.063,'#9d5633')
 }
 round(p,0,.01,.113,.156,.158,.034,.021,brass);
 round(p,0,.01,.13,.138,.137,.029,.019,denim);
 star(p,0,.01,.15,.062,brass);
 return batch(p)
}
export function bay(ui){
 const {scene,cam,renderer}=ui;
 const light=lighting(scene,renderer,true);light.change({id:'hills',no:3},true);
 light.skyFill.intensity=2.17;
 const fill=new T.DirectionalLight(0xffe0b0,2.46);fill.position.set(-2,4,5);scene.add(fill);
 const sky=group(scene);
 ell(sky,2.52,5.88,-24,2.42,2.42,.24,'!#ffe69c',40);
 glow(sky,2.52,5.88,-23,14,'#ffbb4c',.52);
 const backdrop=yard(scene),marshal=sheriff(scene),prop=starPop(scene);
 const discs=Array.from({length:6},()=>prize(scene)),origin=group(scene);
 const debris=Array.from({length:27},(_,i)=>box(scene,0,0,0,1,1,1,['!#fff5ab','!#ffbc38','#6b2614'][i%3]));
 const flash=glow(scene,0,0,0,1.4,'#ffc653',.87);
 const fx={burst:0,x:0,y:0,kick:0};
 const rails=group(scene);
 for(let i=0;i<5;i++)box(rails,0,.665-.222*i,3.024,11,.215,.201,i%2?'#693527':'#8d4325');
 box(rails,0,.808,3,11,.107,.571,bronze);
 const pos=(o,x,y,d,h)=>o.position.set((x-.5)*h*cam.aspect*d,2.04+(.5-y)*h*d,7-d);
 function render(menu,t,targets,aim,dt){
  const still=ui.quiet,m=ui.portrait;
  if(still)t=0;
  marshal.g.visible=menu;prop.visible=rails.visible=!menu;
  if(menu){
   marshal.g.position.set(0,0,3.75);
   marshal.faceGroup.rotation.y=-.34+.057*sin(t*.94);
   marshal.faceGroup.rotation.x=-.071+.031*sin(t*.96);
   const u=m?0:-.223;
   cam.fov=m?52:35;cam.position.set(u-.057+.032*sin(t*.6),1.534,m?4.998:4.855);
   cam.lookAt(u,m?1.315:1.536,3.75)
  }else{
   cam.fov=48;cam.position.set(0,2.04,7);cam.lookAt(0,2.04,0)
  }
  cam.updateProjectionMatrix();light.position(cam,origin,t,false,still);
  const fh=Math.tan(cam.fov*PI/360)*2;
  discs.forEach((d,i)=>{
   const o=targets[i];
   d.g.visible=!!o&&!menu;
   if(!d.g.visible)return;
   d.show(o.mode);pos(d.g,o.x,o.y,5.24+i%3*.61,fh);
   d.g.scale.setScalar(fh*(5.24+i%3*.61)*o.size);
   d.g.rotation.x=still?0:o.flip;d.g.rotation.y=still?0:.08*sin(2*t+i)
  });
  const j=still?0:fx.kick;
  pos(prop,(m?.78:.712)+.072*(aim.x-.5),.908+.052*(aim.y-.5)+.009*sin(2.6*t),1.064-.06*j,fh);
  prop.rotation.set(.121+.26*j+.247*(.5-aim.y),.38+(.5-aim.x)*.56,-.07-.15*j,'YXZ');
  prop.scale.setScalar(m?.39:.74);
  flash.visible=!menu&&fx.kick>.56&&!still;
  if(flash.visible){prop.updateMatrixWorld();flash.position.set(0,.05,-.45).applyMatrix4(prop.matrixWorld);flash.scale.setScalar(.346*fx.kick)}
  for(let i=0;i<debris.length;i++){
   const o=debris[i];o.visible=fx.burst>0&&!menu&&!still;
   if(o.visible){
    const t=.44-fx.burst,v=t*(i%5+3)*.072;
    pos(o,fx.x+cos(i*2.4)*v/cam.aspect,fx.y+sin(i*2.4)*v+t*t*.75,4.63-t*i*.045,fh);
    const s=fx.burst*.056;o.scale.set(s*1.8,s*.61,s*.4);o.rotation.set(i+t*13,i,t*16+i)
   }
  }
  fx.kick=Math.max(0,fx.kick-dt*6.8);fx.burst=Math.max(0,fx.burst-dt)
 }
 return {render,fx}
}
