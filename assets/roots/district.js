import {T,mat,rod,group,mesh,surface,batch,drawTex,ell,ring,rng,cos,sin,PI,TAU,abs,V} from './grove.js';
export function district(scene,kit,tex,set){
 const port=set==='wharf',ridge=set==='ridge',estate=set==='estate',town=set==='town',market=set==='market',civic=set==='civic',print=set==='print';
 const late=estate||print;
 const land=group(scene), shadow=group(scene), hills=group(scene),blocks=[];
 const box=(g,x,y,z,w,H,d,m)=>mesh(g,new T.BoxGeometry(w,H,d),m,x,y,z);
 const tile=(t,x,y)=>{const a=t.clone();a.repeat.set(x,y);a.needsUpdate=true;return a};
 const wood=kit.wood,umber=mat(0x65442d,tex.timber),ivory=mat(0xfff1ce,tex.boards),trim=mat(0xf6dcac),ink=mat(0x293630),mint=mat(0x3b786c,tex.boards);
 const soil=mat(0x966443,tile(tex.leaves,11,11)),stone=mat(0xcbb39a,tile(tex.gravel,1,1));
 const dusk=late?0xf7b47b:0xffebc5;
 scene.background=new T.Color(dusk);scene.fog=new T.FogExp2(dusk,port?.018:.026);
 const skyTex=drawTex(1536,512,(c,w,H)=>{
   const g=c.createLinearGradient(0,0,0,H);
   g.addColorStop(0,late?'#385682':'#458cd5');g.addColorStop(.45,late?'#f2ac86':'#98daea');g.addColorStop(.78,late?'#ffce87':'#ffedc7');g.addColorStop(1,'#ffe0ad');c.fillStyle=g;c.fillRect(0,0,w,H);
   for(let j=0;j<31;j++){
     const x=rng()*w,y=88+rng()*222;
     for(let k=0;k<58;k++){
       const dx=(rng()-.5)*132;
       c.fillStyle=late?'#ffdda118':'#fffbed23';c.beginPath();c.ellipse(x+dx,y-rng()*(66-abs(dx))*.44,6+rng()*36,3+rng()*7,0,0,TAU);c.fill();
     }
   }
 });
 const dome=mesh(scene,new T.CylinderGeometry(89,89,93,80,1,true),new T.MeshBasicMaterial({map:skyTex,side:T.BackSide,fog:false}),0,22,0);dome.castShadow=false;
 const sun=drawTex(256,256,c=>{const g=c.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'#fffdef');g.addColorStop(.17,'#fffbd9');g.addColorStop(.19,'#fff2b6c9');g.addColorStop(.45,'#ffd18244');g.addColorStop(1,'#ffb64e00');c.fillStyle=g;c.fillRect(0,0,256,256)});
 const disc=new T.Sprite(new T.SpriteMaterial({map:sun,transparent:true,depthWrite:false,fog:false}));disc.scale.set(23,23,1);disc.position.set(15,late?13:18,-53);scene.add(disc);
 for(let j=0;j<3;j++){
   surface(hills,180,10,(u,v)=>{
     const a=TAU*u,r=33+j*14+sin(7*a);
     const h=(ridge?11:5)+3*j+2*sin(8*a+j)+1.32*sin(17*a)+.81*cos(53*a+j)+.35*sin(116*a)+rng()*.55;
     return [sin(a)*r,h*v-2-((port&&sin(a)>.2)?6:0),cos(a)*r]
   },mat([0x3d6553,0x315a60,0x53668c][j]));
 }
 batch(hills);hills.traverse(o=>o.castShadow=false);
 const shade=drawTex(96,96,c=>{const g=c.createRadialGradient(48,48,2,48,48,48);g.addColorStop(0,'#2f1507ac');g.addColorStop(.7,'#40190428');g.addColorStop(1,'#30150500');c.fillStyle=g;c.fillRect(0,0,96,96)});
 const sm=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false,side:T.DoubleSide});
 const stain=(x,z,w,d)=>{const e=mesh(shadow,new T.PlaneGeometry(w,d),sm,x,.022,z);e.rotation.x=-PI/2;e.castShadow=false;return e};
 let waves;
 if(port){
   const sea=new T.MeshPhongMaterial({map:tile(tex.gravel,15,16),color:0x389aa6,shininess:45,specular:0x56989e,side:T.DoubleSide});
   waves=surface(scene,72,72,(u,v)=>[u*96-42,-.71+.07*sin(u*93+v*200),v*92-48],sea);
   waves.castShadow=false;
   box(land,-4,-.18,0,19,.34,37,umber);
   const deck=mat(0xbe9064,tile(tex.timber,3,1));
   for(let i=0;i<107;i++)box(land,-4,-.02,18-i*.34,19,.039,.331,i%3?deck:wood);
   for(let j=-15;j<=16;j+=3){
     rod(land,[5.18,-1,j],[5.18,1,j],.14,umber);
     for(let k=0;k<5;k++)ring(land,5.18,.74+k*.038,j,.145,.022,kit.line);
     if(j<15)for(let l=0;l<10;l++){
       const a=u=>[5.18,.81-.32*sin(PI*u),j+u*3];rod(land,a(l/10),a((l+1)/10),.026,kit.line)
     }
   }
   for(let j=0;j<4;j++){
     const ship=group(land,10+j*3,-.56,5-j*8);ship.rotation.y=.12+j*.21;
     surface(ship,36,6,(u,v)=>[cos(u*TAU)*(1.16+.9*v),v*1.8+.32*cos(u*TAU*2),sin(u*TAU)*(5+v)],mat(0x2a372f,tex.timber));
     box(ship,0,1.84,0,2.8,.45,9,0x95452f);box(ship,0,2.66,1,2.2,1.3,4,ivory);
     for(let k=0;k<4;k++)box(ship,-1.11,2.8,k-.5,.08,.4,.6,ink);
     for(const z of [-3.5,3.5]){
       rod(ship,[0,1,z],[0,10,z],.087,umber,.045);
       for(const x of [-1,1])rod(ship,[x*1.43,2,z*.42],[0,9.36,z],.026,ink);
     }
     rod(ship,[0,9,-3.5],[0,9,3.5],.024,ink);
     rod(ship,[0,2,.5],[0,5,.5],.45,ink);rod(ship,[0,4,.5],[0,4.8,.5],.47,0xa5422a)
   }
 }else{
   box(land,0,-.14,0,76,.23,76,soil);
   const path=mat(ridge?0xc38b59:0xe4b784,tile(tex.gravel,3.2,9));
   surface(land,16,48,(u,v)=>[(u-.5)*9.8+.36*sin(v*21),-.003+.002*cos(u*49+v*34),v*44-22],path);
   for(let k=0;k<510;k++){
     const x=(rng()>.5?1:-1)*(.2+4.9*Math.sqrt(rng())),z=rng()*31-16;
     ell(land,x,.005,z,rng()*.08,.01+rng()*.025,rng()*.07,k%2?0xc89561:0x957251,5)
   }
 }
 function palm(x,z,H,dx){
   const a=group(land,x,0,z),at=t=>[dx*t*t,H*t,.4*t*t];
   for(let j=0;j<8;j++)rod(a,at(j/8),at((j+1)/8),H*(.033-j*.0015),kit.bark,H*(.031-j*.0015));
   for(let j=0;j<15;j++){
     const b=j*2.4,L=H*(.32+rng()*.34),pitch=(j%6)*.25+.07;
     surface(a,8,4,(u,v)=>{
       const f=(v-.5)*L*.49;
       return [dx+cos(b)*L*u-sin(b)*f,H+L*u*(pitch-u*.93)-abs(f)*.6,.4+sin(b)*L*u+cos(b)*f]
     },mat(j%2?0xedffb8:0x9bca93,kit.fronds,{alphaTest:.46}))
   }
   for(let j=0;j<4;j++)ell(a,dx+.18*sin(j*2),H-.33,.4+.17*cos(j*2),.148,.21,.148,0x718237,7)
 }
 function shrubs(x,z,h){
   for(let k=0;k<9;k++){
     const a=k*2.4,L=h*(.55+rng()*.61),reach=.12+.88*rng();
     surface(land,3,4,(u,v)=>{
       const f=(u-.5)*L*.61;
       return [x+cos(a)*L*v*reach-sin(a)*f,L*v*(1.25-.47*v-reach*.38)-abs(f)*.24,z+sin(a)*L*v*reach+cos(a)*f]
     },mat(k%3?0x89bc6c:0xfff2be,kit.broad,{alphaTest:.45}))
   }
 }
 for(const s of [-1,1]){
   if(port&&s===1)continue;
   for(let k=0;k<(port?4:17);k++)palm(s*(k<4?5.05:9+rng()*9),k<4?-12+k*8:rng()*39-23,5+rng()*6,rng()*3-1.5);
   if(!port)for(let k=0;k<60;k++)shrubs(s*(4.9+rng()*(ridge?6:2)),rng()*35-18,(ridge?1.9:.5)+rng()*1.5);
   if(ridge||estate)for(let k=0;k<23;k++){
     const x=s*(6+rng()*9),z=rng()*33-17;
     ell(land,x,.34,z,.7+rng()*2,rng()*2.25,1.7,kit.rock,7);shrubs(x,z,3.4)
   }
 }
 if(!port)for(let i=0;i<12;i++){palm(-18+i*3,-24+rng()*3,6+rng()*5,rng()*2-1);shrubs(-16+i*3,-18,3+rng()*3)}
 function board(p,x,y,z,text,w,m='#133e38'){
   const map=drawTex(768,144,c=>{
     c.fillStyle=m;c.fillRect(0,0,768,144);c.lineWidth=4;c.strokeStyle='#e3bb74';c.strokeRect(7,7,754,130);
     c.fillStyle='#ffedbc';c.textAlign='center';c.font='bold 80px Georgia,serif';c.fillText(text,384,96,735)
   });
   box(p,x,y,z,w,w*.1875,.065,mat(0xffffff,map))
 }
 function hall(x,z,angle,W,name,color,grand=false){
   const p=group(land,x,0,z);p.rotation.y=angle;stain(x,z,W+2,8);
   const E=W/2,H=grand?4.25:3.21;
   const wall=mat(color,tex.boards);
   box(p,0,H*.5,0,W,H,4.72,wall);
   box(p,0,.12,.41,W+.31,.29,6.5,stone);
   for(let i=0;i<2;i++)box(p,0,.07+i*.075,3.95-i*.19,W*.67,.135,.33,stone);
   const roof=mat(port||print?0x586568:0x9b4933,tile(tex.boards,3,2));
   for(const s of [-1,1]){
     box(p,0,H+.75,s*1.41,W+.6,.17,3.28,roof).rotation.x=s*.478;
     box(p,s*(E-.05),H+.49,0,.11,1.07,3.2,wall);
     const a=group(p,s*W*.292,1.8,2.43);
     box(a,0,0,0,1.18,1.66,.12,ink);
     for(let j=0;j<4;j++)box(a,0,-.77+.51*j,.09,1.26,.045,.035,trim);
     for(const side of [-1,1]){
       box(a,side*.65,0,.01,.11,1.97,.1,trim);
       for(let j=0;j<11;j++)box(a,side*.915,j*.143-.73,.042,.41,.13,.085,mint).rotation.x=.19;
     }
     box(a,0,0,.082,.06,1.62,.04,trim);box(a,0,-.872,.054,1.57,.145,.26,trim);
   }
   box(p,0,1.41,2.42,1.49,2.53,.17,umber);
   for(const side of [-1,1]){box(p,.814*side,1.41,2.49,.117,2.64,.18,trim);for(let j=0;j<3;j++)box(p,.343*side,.79+j*.69,2.515,.54,.55,.03,wood)}
   const n=grand?6:4;
   for(let i=0;i<n;i++){
     const a=W*(i/(n-1)-.5);
     rod(p,[a,.14,3.37],[a,H-.25,3.37],grand?.16:.085,grand?ivory:trim,grand?.137:.085);
     for(const y of [.31,H-.41])box(p,a,y,3.37,grand?.46:.288,.25,grand?.46:.288,trim)
   }
   box(p,0,H-.22,3.36,W+.5,.25,.19,trim);
   box(p,0,H-.056,3.006,W+.76,.14,1.92,roof).rotation.x=.237;
   board(p,0,H-.31,4.019,name,grand?4.86:3.47);
   if(grand){
     const tri=surface(p,1,1,(u,v)=>[(u-.5)*(W+.51)*(1-v),H-.03+1.76*v,3.42],ivory);
     for(const sign of [-1,1])rod(p,[0,H+1.696,3.46],[sign*(E+.25),H-.05,3.46],.117,trim);
     box(p,0,H+.025,3.49,W+.37,.17,.19,trim);
     rod(p,[0,H+.736,3.419],[0,H+.736,3.527],.37,ink,.37,32);
     rod(p,[0,H+.736,3.531],[.18,H+.796,3.536],.028,trim);
     rod(p,[0,H+.736,3.531],[-.07,H+.93,3.535],.023,trim)
   }
 }
 if(!ridge){
   hall(0,-19,0,10,({town:'COURT HOUSE',civic:'ASSEMBLY HALL',wharf:'WHARF OFFICE',market:'MARKET HALL',estate:'MEETING HOUSE',print:'PRINT WORKS'})[set],0xf4ce90,town||civic);
   if(!estate)for(const side of [-1,1]){
     if(port&&side===1)continue;
     for(let n=0;n<3;n++)hall(9.63*side,6-n*8.7,-side*PI/2,7.42,port?['CARGO SHED','STORES','WAREHOUSE'][n]:print?['TYPE','PAPER','PRINT'][n]:['POST OFFICE','PRODUCE','BAKERY'][n],[0x8fb6a2,0xf3bf74,0xe8b099,0xb3d1bf][n+(side===1?1:0)])
   }
 }
 function crate(x,z,y=0){
   const o=group(land,x,y,z);box(o,0,.39,0,.86,.77,.8,wood);
   for(const s of [-1,1]){
     for(const t of [-1,1])box(o,s*.421,.4,t*.4,.084,.84,.087,umber);
     box(o,0,.4,s*.408,1.07,.112,.062,umber).rotation.z=.71;
   }
   if(y===0)stain(x,z,1.8,1.48)
 }
 function stand(x,z,i){
   const p=group(land,x,0,z);
   for(const s of [-1,1])for(const t of [-1,1])box(p,.77*s,.435,.341*t,.085,.87,.085,umber);
   box(p,0,.893,0,1.84,.108,.906,wood);
   stain(x,z,2.28,1.05);
   if(market||port&&i===0){
     for(let n=0;n<21;n++)ell(p,-.7+(n%7)*.225,1,.19-(n%3)*.19,.107,.107,.11,market?(n%3?0xd49a23:0x829734):0x825936,10)
   }else if(ridge||estate){
     for(let n=0;n<3;n++){const a=.45*n-.45;rod(p,[a,.943,0],[a,1.27,0],.13,kit.clay,.185,20);ring(p,a,1.27,0,.169,.022,umber)}
   }else{
     for(let n=0;n<4;n++){box(p,.126,.951+.011*n,0,.592,.011,.437,0xffebb1).rotation.y=n*.19}
     rod(p,[-.494,.945,0],[-.494,1.09,0],.072,ink);rod(p,[-.494,1.04,0],[-.352,1.42,0],.019,trim)
   }
   if(market||print){
     for(const s of [-1,1])rod(p,[s*.86,0,-.31],[s*.86,2.54,-.31],.041,umber);
     for(let n=0;n<10;n++){
       const col=n%2?0xefb34b:0xb44227;
       box(p,n*.221-.997,2.41,0,.223,.048,1.51,col).rotation.x=.27;
       box(p,n*.221-.997,2.12,.72,.223,.19,.04,col)
     }
   }
 }
 const stops=[[-1.97,4.2],[2.12,-3.2],[0,-12.69]];
 for(const [i,[x,z]] of stops.entries()){
   const sign=x>0?1:-1;
   if(i===2){stand(0,-13.64,i);blocks.push([0,-13.64,1.21,.68])}
   else if(!town||i===0){stand(3.93*sign,z-.7,i);blocks.push([3.93*sign,z-.7,1.14,.64])}
   else{const post=group(land,4,z);rod(post,[0,0,0],[0,2.4,0],.077,umber);board(post,0,2,.068,'MORANT BAY',1.87);blocks.push([4,z,.39,.39])}
 }
 for(const s of [-1,1]){
   if(!ridge&&!estate)for(let i=0;i<3;i++){
     const z=9.3-i*8.2+(s>0?-1.7:0),x=s*4.32;
     if(port||market||print){
       crate(x,z);crate(x,z-.92);crate(x,z,.83);blocks.push([x,z-.445,.74,1.14])
     }else{
       const lantern=group(land,x,0,z);
       rod(lantern,[0,0,0],[0,2.56,0],.078,ink,.054);
       box(lantern,0,2.66,0,.225,.354,.225,0xffd880);
       for(const a of [-1,1])for(const b of [-1,1])box(lantern,a*.116,2.66,.116*b,.025,.357,.025,ink);
       rod(lantern,[0,2.83,0],[0,3,0],.25,ink,.02,4);blocks.push([x,z,.39,.39])
     }
   }
   if(port&&s===1)continue;
   for(let i=0;i<15;i++){
     const z=14-2*i,x=s*4.94;
     rod(land,[x,0,z],[x,1.1,z],.067,wood);
     if(i!==3&&i!==7&&i!==11)for(const y of [.412,.853])box(land,x,y,z-1,.075,.084,2.13,umber)
   }
 }
 batch(land);batch(shadow);
 return {stops,blocks,stain,waves,shade:sm}
}
