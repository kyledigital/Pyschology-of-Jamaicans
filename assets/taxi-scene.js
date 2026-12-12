// Canvas road in perspective. Sprites share a ground plane and a single depth order.
window.TaxiScene=function(canvas){
 const {sin,cos,PI,abs,min,max,floor}=Math;
 const ink='#231933',cream='#fff1be',gold='#ffcc34',red='#f15539',aqua='#54eddf';
 const screen=canvas.getContext('2d',{alpha:false});
 let c=screen,W,H,dpr,V,compact,stacked,dusk,sky,seed,theme;
 const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function box(f,x,y,w,h){c.fillStyle=f;c.fillRect(x,y,w,h)}
 function dot(f,x,y,r,ry=r){
  c.fillStyle=f;c.beginPath();c.ellipse(x,y,r,ry,0,0,PI*2);c.fill()
 }
 function shape(f,...pts){
  c.beginPath();c.moveTo(pts[0],pts[1]);
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
  c.closePath();c.fillStyle=f;c.fill()
 }
 function line(col,w,x,y,X,Y){
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=col;c.stroke()
 }
 function label(str,x,y,px,col,outline=0){
  c.textAlign='center';c.font='900 '+px+'px ANHead, Impact, sans-serif';
  if(outline){c.strokeStyle=ink;c.lineWidth=outline;c.strokeText(str,x,y)}
  c.fillStyle=col;c.fillText(str,x,y)
 }
 const store=new Map();
 function cache(key,w,h,fn){
  const img=document.createElement('canvas');img.width=w;img.height=h;
  c=img.getContext('2d');c.lineJoin='round';fn();c=screen;store.set(key,img);return img
 }
 function backdrop(){
  seed=8;
  sky=cache('sky',2000,500,()=>{
   for(let a=0;a<3;a++){
    const col=(dusk?['#d36c63','#954558','#593970']:['#73959e','#427b8b','#285568'])[a];
    let last=0;
    for(let i=0;i<=2000;i+=6){
     const r=i/100;
     const y=(theme==='hills'?34:124)+a*62+sin(r*1.4+a*.7)*43+sin(r*.55)*61+sin(r*4.8)*12+12*roll()+(i>810&&i<1210?74*sin((i-810)*PI/400):0);
     if(i>0)shape(col,i-7,last,i,y,i,500,i-7,500);
     last=y;
     if(a&&roll()<.46){box(roll()>.5?'#edb980':'#eadcc0',i,y+16,8,5);box('#864237',i-1,y+15,10,2)}
    }
   }
   if(theme==='kingston')for(let i=0;i<113;i++){
    const x=roll()*2000,w=15+roll()*47,h=23+roll()**2*128,y=462-h;
    box(dusk?'#713744':'#498296',x,y,w,h);box(dusk?'#b66758':'#a4c1b0',x,y,w*.78,h);
    box(dusk?'#ffc376':'#f6d8a4',x-1,y-4,w+2,5);
    if(i%3===0)box('#3c4555',x+w*.13,y-9,11,6);
    for(let j=7;j<h;j+=13)for(let k=4;k<w*.68;k+=9)box(dusk&&roll()>.5?'#ffd481':'#36596c',x+k,y+j,6,7)
   }
   for(let i=0;i<335;i++){
    const x=roll()*2000,y=445+roll()*30;
    dot(dusk?'#483256':'#216659',x,y,12+roll()*23);
    dot(dusk?'#6b4652':'#398453',x-6,y-9,14);
   }
   box(dusk?'#45374f':'#266260',0,462,2000,38);
   if(water){c.globalCompositeOperation='destination-in';const fade=c.createLinearGradient(0,0,2000,0);fade.addColorStop(0,'transparent');fade.addColorStop(theme==='east'?.28:.4,'transparent');fade.addColorStop(.56,ink);box(fade,0,0,2000,500)}
  })
 }
 function palm(){
  shape('#60404a',196,511,213,511,209,400,197,230,203,150,196,150,186,257,190,413);
  for(let j=0;j<20;j++){let x=189+max(0,j-5)*.68;line('#ca8757',3,x,203+j*15,x+9,201+j*15)}
  for(let j=0;j<11;j++){
   c.save();c.translate(200,158);c.scale(j%2?-1:1,1);c.rotate(-1.18+floor(j/2)*.424);
   const a=j%3===0?.8:1;c.scale(a,a);
   shape('#11474b',-6,4,44,-29,91,-39,128,-32,159,-12,174,15,139,-3,130,-14,129,-5,100,-12,88,-25,90,-11,55,-9,42,-15,43,-7);
   shape(j%3?'#329558':'#60ac48',0,2,46,-30,91,-40,127,-33,157,-14,173,10,134,-19,82,-27);
   c.restore()
  }
  dot('#51302e',198,161,11);dot('#58382c',181,172,9);dot('#755334',208,171,10)
 }
 function bush(){
  seed=32;
  for(let i=0;i<32;i++){
   const u=(i%8)/7,x=41+u*248,y=150-33*floor(i/8)*(.52+.47*sin(u*PI))+roll()*14;
   const radius=29+roll()*10;
   dot('#173e3d',x,y,radius);
   dot(i%3?'#29614b':'#377b46',x-3,y-9,radius*.95);
   dot(i%3?'#458f46':'#79ac4b',x-5,y-17,radius*.74)
  }
  for(let i=0;i<17;i++){
   const x=44+roll()*234,y=103+roll()*52;
   dot(i%2?'#ffd049':'#f75134',x,y,3+roll()*3)
  }
  for(let i=0;i<90;i++){const x=20+roll()*290;shape(i%2?'#236848':'#4b9145',x,193,x+6,173-roll()*14,x+7,193)}
 }
 function asset(type,s){
  if(type==='palm')return store.get(type)||cache(type,400,514,palm);
  if(type==='bush')return store.get(type)||cache(type,330,196,bush);
  const key=type+s,h=type==='clock'?624:309;
  return store.get(key)||cache(key,560,h,()=>TaxiShops.draw(c,type,280,h-6,545,s))
 }
 function resize(){
  W=canvas.clientWidth;H=canvas.clientHeight;compact=W/H<1.18;
  stacked=matchMedia('(max-width:760px)').matches&&!matchMedia('(max-height:565px) and (orientation:landscape)').matches;
  dpr=min(2,devicePixelRatio||1,2300/W);
  canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr)
 }
 function cloud(x,y,s){
  c.save();c.translate(x,y);c.scale(s,s);
  let color=dusk?'#ffd096':'#fff5d7';
  dot(color,0,0,112,11);dot(color,-50,-10,37,16);dot(color,4,-16,46,29);dot(color,58,-9,34,14);
  dot(dusk?'#e68c72':'#f6e2c8',32,1,66,7);
  c.restore()
 }
 function person(x,y,w,i,t){
  c.save();c.translate(x,y);c.scale(w/46,w/46);
  const tee=['#ffbc27','#ef583d','#4fd6d2','#fe9cbb'][i%4],skin=i%2?'#77412f':'#ad6240';
  line(ink,10,-7,0,-6,-41);line(ink,10,9,0,6,-41);line(ink,6,4,-2,17,-2);line(ink,6,-14,-2,-3,-2);line(cream,2,5,0,17,0);line(cream,2,-14,0,-3,0);
  c.lineCap='round';
  line(skin,8,-9,-64,-22,-54);line(skin,7,-22,-54,-23,-40);
  line(skin,8,13,-64,25,-74);line(skin,7,25,-74,24+sin(t*6+i)*8,-95);
  shape(tee,-11,-69,9,-69,22,-62,18,-54,13,-56,15,-32,-14,-32,-11,-54,-19,-51,-22,-61);
  dot(ink,0,-84,14);if(i%2)dot(ink,-6,-95,9);
  dot(skin,1,-79,11,12);dot(ink,1,-89,12,6);dot(ink,-3,-80,1.5);dot(ink,6,-80,1.5);line(cream,2,-2,-74,3,-74);
  if(!i){box('#326b87',-12,-93,25,6);box('#53cde0',-10,-88,29,3)}
  if(i===1){box('#e99741',-34,-43,22,24);box('#ffe25d',-33,-39,19,2)}
  c.restore()
 }

 // A metre-based perspective camera, shared by road edges, cars, props and markings.
 const laneWidth=3.55;
 let focal,eye,water,horizon,view,camX,camY,camZ,sn,cs,sp,cp,look;
 const clamp=(x,a,b)=>min(b,max(a,x));
 function camera(r,intro,quiet){
  const ground=r.road(r.z),ahead=r.road(r.z+12);
  look=Math.atan(ground.dx*.47+ahead.dx*.53);
  cs=cos(look);sn=sin(look);
  const pitch=Math.atan(ground.dy*.45+ahead.dy*.55);
  cp=cos(pitch);sp=sin(pitch);
  const depth=intro?7.9:8.3;
  const chase=(quiet?r.x:.32*r.x+.68*r.follow)*(compact?.84:.52)*laneWidth;
  V=H*(intro?.463:compact?.407:.404);
  const base=intro?H-(stacked?150:H<238?53:H<365?65:109):H*.906;
  // Keep a controlled crop when the phone is short or the road climbs.
  const lift=max(base-V,(intro?.193:.45)*H);
  focal=min(H*(intro?1.31:1.35),W*(intro?1.22:1.15));
  eye=lift*depth/(focal*cp+lift*sp);
  camX=ground.x+cs*chase-sn*depth*cp;
  camY=ground.y+eye-sp*depth;
  camZ=r.z-sn*chase-cs*depth*cp;
  horizon=V+focal*sp/cp;
  view=r;
 }
 function project(x,y,z){
  x-=camX;y-=camY;z-=camZ;
  const forward=x*sn+z*cs;
  const depth=max(.3,forward*cp+y*sp),s=focal/depth;
  return {x:W*.5+(x*cs-z*sn)*s,y:V+(sp*forward-cp*y)*s,s}
 }
 function section(z){
  const g=view.road(z),inv=1/Math.hypot(1,g.dx);
  return (offset,h=0)=>project(g.x+offset*inv,g.y+h,z-offset*g.dx*inv)
 }
 function poly(color,a,b,d,e){
  shape(color,a.x,a.y,b.x,b.y,d.x,d.y,e.x,e.y)
 }
 function stroke(color,width,p,q){line(color,width,p.x,p.y,q.x,q.y)}
 function scenery(t){
  const skyColor=c.createLinearGradient(0,0,0,max(1,horizon));
  skyColor.addColorStop(0,dusk?'#5e4383':theme==='hills'?'#318cb7':'#199cd9');
  skyColor.addColorStop(.65,dusk?'#fb8565':'#7ddfdc');
  skyColor.addColorStop(1,dusk?'#ffd367':'#ffefc5');
  box(skyColor,0,0,W,H);
  const sun=W*(water?.25:.74)-look*W*.17,sunY=horizon*(dusk?.74:.62);
  dot('#ffe5ab50',sun,sunY,V*.32);
  dot(dusk?'#ffdf68':'#fff5bc',sun,sunY,V*.22);
  for(let i=0;i<6;i++)cloud(((i*.245*W+t*6)%(W+340))-160-look*W*.13,horizon*(.29+i%3*.18),V/285*(1+i%2*.5));
  const sw=max(1.6*W,V*4);
  c.drawImage(sky,(W-sw)/2-look*W*.38,horizon-V*.8,sw,V*.81);
  box(dusk?'#704455':theme==='hills'?'#6e9b45':'#39845a',0,horizon,W,H);
  if(water){
   const waterColor=c.createLinearGradient(0,horizon,0,horizon+H*.35);
   waterColor.addColorStop(0,dusk?'#854a81':'#0a8fb3');
   waterColor.addColorStop(.48,dusk?'#bf6474':'#14c5be');
   waterColor.addColorStop(1,dusk?'#f6aa64':'#87e3ce');
   box(waterColor,0,horizon,W,H);
   for(let j=0;j<105;j++){
    const y=(j*.277)%1,width=(.016+.036*y)*W;
    const x=((j*.624)%1)*W+sin(t+j)*12;
    box(Math.abs(sun-x)<W*.06?'#fff1afae':'#fff6ed55',x,horizon+H*.38*y*y,width,.8+2*y)
   }
   for(let i=0;i<3;i++){
    const x=(i*.152+.028)*W-look*W*.28+sin(t*.15+i)*14,scale=(.035+i%2*.023)*W,y=horizon+V*(.048+i%2*.073)+sin(t*2+i)*1.6;
    shape(ink,x-scale*.52,y,x+scale*.6,y,x+scale*.4,y+scale*.135,x-scale*.39,y+scale*.135);
    shape(i%2?cream:gold,x,y-2,x,y-scale*.91,x+scale*.49,y-3);
    shape(i%2?red:cream,x-3,y-3,x-3,y-scale*.61,x-scale*.39,y-3)
   }
  }
 }
 function pavement(r,z,near,far){
  const ix=floor(z/3),alt=ix%2;
  const strip=(l,h,col,y=0)=>{
   const a=near(l,y),b=near(h,y),u=far(h,y),v=far(l,y);
   shape(col,a.x,a.y+.7,b.x,b.y+.7,u.x,u.y-.5,v.x,v.y-.5)
  };
  // Shoulders run up to the water or hillside. Width stays constant through bends.
  const city=theme==='kingston',mid=theme==='hills';
  if(!water)strip(-45,-5,dusk?'#824b47':mid?(ix%12<6?'#679f48':'#76ae51'):'#56914d');
  strip(5,40,dusk?'#834647':mid?'#79a74f':'#548f48');
  if(water){
   strip(-10,-7.3,alt?'#fbe0a4':'#f9daa1');
   strip(-10.4,-9.95,'#ffefc388')
  }
  strip(city?-14:-7.55,-5.7,city?(alt?'#e3a35e':'#e7ac6e'):alt?'#cf9b5d':'#dda971');
  strip(5.7,city?14:7.55,city?(alt?'#e3a35e':'#e7ac6e'):alt?'#cf9b5d':'#dda971');
  strip(-5.78,-5.44,alt?cream:'#ce8739');strip(5.44,5.78,alt?cream:'#ce8739');
  strip(-5.46,5.46,dusk?(alt?'#584553':'#5e4957'):(alt?'#504957':'#544e5c'));
  strip(-5.33,-5.22,'#ffcb4a');strip(5.22,5.33,'#ffcb4a');
  if(alt){
   strip(-1.84,-1.71,'#fff4d7');strip(1.71,1.84,'#fff4d7')
  }
  const e=r.events[r.next];
  for(const ev of [r.events[r.next-1],e]){
   if(!ev)continue;
   const dist=z-ev.z;
   if(dist< -12||dist>=6)continue;
   if(ev.lane!==null){
    const m=ev.lane*laneWidth,color=signs[ev.type];
    strip(m-1.61,m+1.61,color+(alt?'80':'40'));
    strip(m-1.65,m-1.49,color);strip(m+1.49,m+1.65,color)
   }else if(ev.type==='finish'&&dist> -5){
    for(let j=0;j<14;j++)strip(-5.32+j*.76,-5.32+(j+1)*.76,(ix+j)%2?ink:cream)
   }else if(ev.type==='stop'&&dist> -3&&dist<=0){
    for(let j=0;j<12;j++)strip(-5.32+j*.88,-4.89+j*.88,'#fff0ce88')
   }
  }
  if(r.express&&z-r.z<74){
   const x=r.x*laneWidth;
   strip(x-1.63,x+1.63,'#13ae8fc9');strip(x-1.68,x-1.56,'#b5ff82');strip(x+1.56,x+1.68,'#b5ff82');
   if(ix%3===0)strip(x-.9,x+.9,'#d1f88664')
  }
  if(!city){
   for(const dir of [-1,1]){
    if(dir===1&&!mid)continue;
    const x=dir*6.2;
    poly('#405154',near(x,.5),far(x,.5),far(x,.67),near(x,.67));
    poly('#dad4be',near(x,.67),far(x,.67),far(x-.18*dir,.67),near(x-.18*dir,.67));
    if(alt){
     const p=near(x),q=near(x,.78);
     stroke('#47434c',max(1,p.s*.13),q,p);box('#f6be40',q.x-p.s*.07,q.y,max(1,p.s*.14),max(1,p.s*.11))
    }
   }
  }
 }


 function lighthouse(p){
  const k=p.s*.08;c.save();c.translate(p.x,p.y);c.scale(k,k);
  shape(ink,-25,0,-14,-113,14,-113,25,0);shape(cream,-22,-1,-11,-110,11,-110,22,-1);
  for(let j of [34,78])box(red,-20+j*.08,-j,40-j*.16,16);
  box(ink,-21,-114,42,7);box(ink,-13,-137,26,23);box(gold,-10,-134,20,16);
  shape(red,-19,-137,0,-154,19,-137);box(ink,-6,-20,12,20);
  c.restore()
 }
 function verges(r,add,intro){
  const city=theme==='kingston',hill=theme==='hills',port=theme==='east';
  const district=city?['house','shop','records','house','jerk','palm','shop','bush','records','jerk']:
   hill?['bush','house','bush','shop','palm','house','bush','jerk','bush','bush']:
    port?['jerk','palm','bush','palm','house','palm','bush','bush','shop','bush']:
    ['palm','house','bush','shop','palm','jerk','palm','records','house','shop'];
  const spacing=city?11:port?10:14;
  for(let side of [-1,1]){
   for(let i=max(0,floor((r.z-9)/spacing));i<(r.z+149)/spacing;i++){
    const z=i*spacing+(side===1?3:6);
    if(z<r.z-4)continue;
    const waterEdge=side<0&&water;
    let kind=district[(i+(side===1?3:0))%district.length];
    if(waterEdge){
     if(theme==='west'&&i%13===1)kind='light';
     else if(i%(port?3:5)===0)kind='palm';
     else continue
    }
    if(city&&i===1)kind=side<0?'clock':'jerk';
    if(city&&i===2&&side>0)kind='palm';
    if(i===0&&!waterEdge)kind=hill?'house':'palm';
    if(side>0&&r.events.some(e=>e.type==='gas'&&abs(z-e.z-10)<=spacing*.5))kind='gas';
    if(r.checks.some(e=>abs(z-e.z)<8)&&side>0)continue;
    const tree=kind==='palm',bush=kind==='bush';
    const w=tree?8.4:kind==='clock'?6:kind==='light'?5:bush?8.6:10.8;
    const cross=side*(tree?8.4:waterEdge?8.7:7.2+w*.42);
    const p=section(z)(cross),width=p.s*w;
    if(p.x<-width*.52||p.x>W+width*.52||p.s>focal*.36)continue;
    add(z,()=>{
     if(kind==='light')return lighthouse(p);
     const img=asset(kind,side),h=img.height*width/img.width;
     dot('#34213346',p.x,p.y,width*(waterEdge?.24:.48),width*.042);
     c.drawImage(img,p.x-width*.5,p.y-h,width,h)
    })
   }
   if(!city&&side===-1)continue;
   const gap=city?27:39;
   for(let i=max(0,floor((r.z-12)/gap));i<(r.z+131)/gap;i++){
    const z=i*gap+(side<0?13:9);if(z<r.z-3)continue;
    const sect=section(z),sec2=section(z+gap);
    const x=side*7.04,p=sect(x),q=sect(x,7.1),top=sec2(x,7.1);
    if(p.s>focal*.34)continue;
    add(z,()=>{
     stroke('#533a3b',p.s*.18,p,q);
     stroke('#cb935c',p.s*.057,p,q);
     stroke(ink,p.s*.09,sect(x-.6,6.94),sect(x+.6,6.94));
     for(let j of [-1,1]){
      c.beginPath();c.moveTo(q.x+j*.48*q.s,q.y+.12*q.s);
      c.quadraticCurveTo((q.x+top.x)/2,top.y+1.15*p.s,top.x+j*.48*top.s,top.y+.12*top.s);
      c.strokeStyle=ink;c.lineWidth=max(.65,p.s*.022);c.stroke()
     }
     const lamp=sect(x-side*1.5,6.3);
     stroke(ink,p.s*.08,sect(x,5.84),lamp);
     if(dusk)dot('#ffc9554f',lamp.x,lamp.y,p.s*.66);
     dot(dusk?'#fff584':cream,lamp.x,lamp.y,p.s*.3,p.s*.087)
    })
   }
  }
 }
 const signs={pick:gold,gas:aqua,link:'#9af584',stop:cream,finish:gold};
 function pumpAt(x,y,w,progress){
  c.save();c.translate(x,y);c.scale(w/52,w/52);
  dot('#170c2999',0,0,34,6);
  line(ink,5,-15,-50,-30,-42);line(ink,5,-30,-42,-32,-19);
  box(ink,-20,-69,40,69);box(red,-17,-66,34,63);
  box(ink,-24,-8,48,8);box(cream,-15,-60,30,25);
  box(ink,-13,-58,26,15);box(aqua,-12,-57,24*progress,13);
  box(gold,-11,-40,22,3);label('FUEL',0,-15,16,cream);
  c.restore()
 }

 function facilities(r,add,t,quiet){
  for(const e of r.events){
   const d=e.z-r.z;
   if(d>134||d< -3)continue;
   const serving=r.hold>0&&r.events[r.next-1]===e;
   if(e.type==='pick'&&(d>0||serving)){
    for(let j=0;j<e.n;j++){
     const z=e.z+1.5*j;
     const walk=serving?clamp((.74-r.hold)*2-j*.16,0,1):0;
     if(serving&&(quiet||walk>=.96))continue;
     const p=section(z)(-5.9-.16*j+1.8*walk);
     add(z,()=>person(p.x,p.y,p.s*.85,j,t))
    }
   }
   if(e.type==='gas'){
    const p=section(e.z)(6.05);
    add(e.z,()=>pumpAt(p.x,p.y,p.s*1.54,serving?1-r.hold/1.35:0))
   }
  }
  for(const post of [65,r.end*.385,r.end*.772,r.end-72]){
   if(post-r.z< -1||post-r.z>102)continue;
   const sec=section(post),p=sec(7.55,2.32),w=p.s*4.15;
   add(post-.5,()=>{
    c.save();c.translate(p.x,p.y);c.scale(w/188,w/188);
    box(ink,-74,10,6,96);box(ink,68,10,6,96);
    box(ink,-96,-37,192,72);box(cream,-94,-35,188,68);box('#136554',-91,-32,182,62);
    label(r.route.to.toUpperCase(),0,-3,21,cream);
    label(((r.end-post)/1000).toFixed(1)+' KM',0,21,20,gold);c.restore()
   })
  }
  for(const check of r.checks){
   const d=check.z-r.z;if(d< -5||d>159)continue;
   const sec=section(check.z),p=sec(-5.61,2.3),size=p.s*.72;
   car(r,add,'police',check.z+1,6.53,t,{lights:!quiet},.12);
   const light=section(check.z+1.8)(6.53,1.61);
   add(check.z-.65,()=>{
    const w=max(1.6,light.s*.34);
    for(let side of [-1,1]){
     const x=light.x+w*side;
     dot(side<0?'#1971ff84':'#ff341782',x,light.y,w*(quiet?1.2:1.6+sin(t*5)*.4));
     dot(side<0?'#65edff':'#ff7852',x,light.y,w*.83,w*.49);
     dot(cream,x,light.y,w*.48,w*.18)
    }
   })
   add(check.z,()=>{
    stroke(ink,.095*p.s,sec(-5.61),p);
    dot(ink,p.x,p.y,size*1.07);dot('#df382e',p.x,p.y,size);
    dot('#fff6de',p.x,p.y,size*.8);label(String(check.limit),p.x,p.y+size*.38,size*1.08,ink)
   })
  }
 }
 // Paint warnings on the road itself. The broken ring, cracks and rumble
 // strips use the road camera and vanish behind traffic and hill crests.
 const rim=[[-.97,.4],[-.7,.89],[-.3,.79],[.08,1],[.76,.76],[.81,.39],
  [1,.11],[.88,-.65],[.52,-.8],[.27,-1],[-.46,-.94],[-.86,-.55],[-.75,-.28],[-1,-.06]];
 function potholes(r,add){
  for(const h of r.holes||[]){
   const d=h.z-r.z;
   if(d< -2||d>120)continue;
   const m=h.lane*laneWidth;
   for(let j=0;j<4;j++){
    const z=h.z-6-j*5;
    if(z<r.z-2)break;
    add(max(r.z-1.3,z-.95),()=>{
     const back=section(z-.95),front=section(z+.95);
     for(const side of [-1,1]){
      const x=m+side*1.1;
      poly(ink,back(x-.36),back(x+.36),front(x+.36),front(x-.36));
      poly(j%2?'#ff9235':gold,back(x-.3),back(x+.3),front(x+.3),front(x-.3))
     }
    })
   }
   // The lip of the hole must be under the player's wheels at contact.
   const p=section(h.z)(m);
   add(max(r.z-1.3,h.z-1.07),()=>{
    const far=section(h.z+1.65)(m),lateral=section(h.z)(m+1);
    c.save();c.translate(p.x,p.y);
    c.transform(lateral.x-p.x,lateral.y-p.y,far.x-p.x,min(-1.75,far.y-p.y),0,0);
    c.lineCap='butt';
    c.beginPath();c.ellipse(0,0,1.26,1.26,0,0,2*PI);
    c.fillStyle=ink;c.fill();
    c.lineWidth=.29;
    for(let j=0;j<10;j++){
     c.beginPath();c.arc(0,0,1.26,j*PI/5,(j+.79)*PI/5);
     c.strokeStyle=j%2?'#ff9637':'#ffe052';c.stroke()
    }
    for(let j=0;j<5;j++){
     c.save();c.rotate(j*2*PI/5+.2);
     shape('#241c2c',.74,-.12,1.39,.08,1.52,-.11,1.74,-.1,1.54,-.04,1.4,.21,.73,.11);
     c.restore()
    }
    const layer=(x,y,size,color)=>{
     c.beginPath();
     for(const [a,b] of rim)c.lineTo(a*size+x,b*size+y);
     c.fillStyle=color;c.fill()
    };
    layer(0,0,1.08,'#9a795e');layer(.03,-.06,.99,'#49333d');layer(.05,-.16,.85,'#100e1d');
    shape('#665354',-.56,-.39,-.06,-.51,.65,-.25,.08,-.68);
    c.restore()
   })
  }
 }
 function gravel(r,add,amount){
  const p=section(r.z-.95)(r.x*laneWidth),u=1-amount;
  add(r.z-1.6,()=>{
   c.save();c.translate(p.x,p.y);c.scale(p.s,p.s);c.globalAlpha=amount;
   for(const side of [-1,1])for(let j=0;j<5;j++){
    const a=u*(1+j*.19),x=side*(.69+a*.9),y=.02+a*(a-.61-j*.26);
    dot(j%2?'#fcd083':'#bb8559',x,y,.07+j*.022,.07+j*.015)
   }
   c.restore()
  })
 }
 function rushLines(t,speed){
  const strength=clamp((speed-16)/13,0,1);
  c.save();c.globalAlpha=.62*strength;
  for(let side of [-1,1])for(let i=0;i<10;i++){
   const f=(i*.381+t*2.2)%1;
   const dx=side*W*.5,dy=H*(.04+.58*((i*.723)%1));
   const x=W/2+dx*(.74+.41*f),y=V+dy*(.74+.41*f);
   shape(i%4?'#fff7cc':gold,x,y,x+dx*.18,y+dy*.18,x+dx*.18,y+dy*.18+1.85+f*3.7)
  }
  c.restore()
 }
 function car(r,add,type,z,lateral,t,options={},yaw=0,tilt=0,roll=0){
  const g=r.road(z),a=Math.atan(g.dx),h=Math.atan(g.dy*cos(a));
  const x=g.x+cos(a)*lateral,Z=z-sin(a)*lateral;
  const center=project(x,g.y,Z),width=center.s*1.85;
  if(center.x< -width*2||center.x>W+width*2||center.y>H+width*1.6)return;
  const C=cos(a+yaw),S=sin(a+yaw),A=cos(h+tilt),B=sin(h+tilt),D=cos(roll),E=sin(roll);
  function locate(x0,y0,z0){
   const right=D*x0-E*y0,up=E*x0+D*y0,forward=A*z0-B*up;
   return project(x+C*right+S*forward,g.y+A*up+B*z0,Z-S*right+C*forward)
  }
  add(z-1.35,()=>TaxiMotors.draw(c,type,locate,{w:width,time:t,distance:z,...options}))
 }
 function patrol(t,quiet,chase){
  const close=clamp(1-chase.left/chase.duration,0,1);
  const k=quiet?.84:.52+.44*close;
  c.translate(quiet?0:(1-close)*31+sin(t*3)*3,26*k-2);c.scale(k,k);
  box(ink,-39,-9,13,15);box(ink,26,-9,13,15);
  shape(ink,-44,0,-44,-28,-32,-48,32,-48,44,-28,44,0);
  shape('#fffceb',-41,-4,-41,-27,-30,-45,30,-45,41,-27,41,-4);
  shape('#23425b',-36,-28,-27,-43,27,-43,36,-28);
  shape('#7dc6dc',-32,-30,-26,-41,-5,-41,-21,-30);
  box(ink,-39,-21,78,14);box('#264178',-39,-6,78,5);
  box('#e0faff',-10,-7,20,4);
  box(ink,-31,-57,62,10);
  for(const side of [-1,1]){
   box(ink,side*44-6,-31,12,7);
   const blue=side===1,lit=quiet||sin(t*12)*side>0;
   const paint=blue?'#1770ff':'#ff2d2a';
   box(paint,side*15-13,-55,26,7);
   if(lit){
    dot(blue?'#1290ff80':'#ff3c3490',side*15,-52,30,16);
    box(blue?'#a1f5ff':'#ffdac2',side*15-10,-54,20,5);
    box(paint,side*10-7,-18,14,7);
    box(cream,side*10-4,-17,8,3)
   }
   dot('#fff4b55c',side*30,-15,15);
   box('#fffed1',side*30-8,-19,16,8)
  }
 }
 // A patrol car takes precedence over the rival in the same rear-view mirror.
 function mirror(r,t,gap,quiet){
  const chase=r.pursuit;
  if(!chase&&(gap>=0||gap< -120||H<382))return;
  const small=W<840,short=H<300&&!compact;
  const w=short?min(116,W*.19):small?min(176,W*.37):min(272,W*.205);
  const side=small&&!short&&H<400;
  const y=short?65:side?108+w*.13:small?min(H*.32,139):112;
  c.save();c.translate(side?W-8-w/2:W/2,y);c.scale(w/240,w/240);
  c.globalAlpha=chase?1:min(1,-gap/6,(120+gap)/22);
  const edge=()=>shape(ink,-121,-25,-113,-32,113,-32,121,-25,114,26,107,32,-107,32,-114,26);
  if(!small)box(ink,-8,-37,16,12);
  edge();c.scale(.95,.84);edge();c.clip();
  box(dusk?'#ff9063':'#70d7dc',-121,-33,242,68);
  shape(dusk?'#733e66':'#438388',-121,0,-121,-16,-71,-28,-34,-10,31,-20,72,-28,121,-14,121,0);
  box('#34704b',-121,-7,242,40);
  shape('#e2ac64',-120,32,-32,-9,32,-9,120,32);
  shape('#514559',-100,32,-19,-9,19,-9,100,32);
  for(const side of [-1,1]){
   line(gold,2,side*20,-9,side*101,32);
   line(cream,2,side*11,-8,side*36,32);
   for(let i=0;i<3;i++){
    const q=(i/3+t*.58)%1,x=side*(36+q*90);
    box(ink,x-2,-18,4,14+q*35);
    dot(dusk?'#543767':'#176453',x,-17,12+q*12);
    dot(dusk?'#77417a':'#67ab49',x-5,-20,8+q*9)
   }
  }
  if(chase){patrol(t,quiet,chase);c.restore();return}
  const k=1/(1-gap/32);
  c.translate((r.x-r.flashX)*k*28,26*k-2);c.scale(k,k);
  box(ink,-38,-6,13,13);box(ink,25,-6,13,13);
  box(ink,-13,-55,26,11);box(gold,-10,-53,20,7);
  shape(ink,-43,0,-42,-29,-31,-48,31,-48,42,-29,43,0);
  shape('#ff9228',-40,-3,-39,-28,-29,-45,29,-45,39,-28,40,-3);
  shape('#264257',-35,-28,-27,-43,27,-43,35,-28);
  shape('#76c9da',-32,-30,-26,-41,-4,-41,-22,-30);
  box(ink,-18,-21,36,13);box('#de3741',-11,-11,22,8);
  for(const side of [-1,1]){
   dot('#fff9a437',side*29,-17,14);
   dot('#fffece',side*29,-17,9,5)
  }
  c.restore()
 }

 function render(r,phase,t,quiet){
  if(!W||!H)return;
  const intro=phase==='ready';
  if(!sky||dusk!==r.rush||theme!==r.route.id){
   theme=r.route.id;dusk=r.rush;water=!['kingston','hills'].includes(theme);
   backdrop()
  }
  if(quiet)t=0;
  c=screen;c.setTransform(dpr,0,0,dpr,0,0);c.lineJoin='round';c.lineCap='round';
  camera(r,intro,quiet);scenery(t);
  const list=[];
  const add=(z,draw)=>list.push({z,draw});
  verges(r,add,intro);
  const traffic=intro?[{z:25,x:-1,kind:'van'},{z:52,x:0,kind:'truck'},{z:74+(t*9)%99,x:1,kind:'car'}]:r.cars;
  for(const v of traffic){
   const d=v.z-r.z;
   if(d< -4||d>153||r.express&&d<22||d<5&&abs(v.x-r.x)<.65)continue;
   car(r,add,v.kind,v.z,v.x*laneWidth,t,{brake:d<11,speed:v.speed||0},(v.lane-v.x||0)*.13)
  }
  const gap=intro?8:r.flash-r.z;
  if(gap>=-2&&gap<148&&!(gap<5&&abs(r.flashX-r.x)<.66)&&
    (intro||!r.cars.some(v=>abs(v.z-r.flash)<6&&abs(v.x-r.flashX)<.53))){
   const z=r.z+gap;
   car(r,add,'rival',z,r.flashX*laneWidth,t,{passengers:2,speed:intro?0:16},(r.flashLane-r.flashX)*.13);
   const p=section(z)(r.flashX*laneWidth,2);
   if(intro&&gap<68)add(z-1.4,()=>label('FLASH',p.x,p.y-3,compact?14:19,'#ffb330',4))
  }
  if(intro){
   for(let i=0;i<2;i++){
    const z=compact?13+i*2:7+i*1.5,p=section(z)(-5.96-i*1.51);
    add(z,()=>person(p.x,p.y,p.s*1.09,i,t))
   }
  }else{
   facilities(r,add,t,quiet);
   potholes(r,add)
  }
  const impact=!quiet&&r.impact>0?clamp(r.impact/.42,0,1):0;
  const rebound=sin((1-impact)*PI*3)*impact;
  if(impact)gravel(r,add,impact);
  car(r,add,'player',r.z,r.x*laneWidth,t,{
   ...r.taxi,passengers:r.seats-(quiet?0:Math.floor(r.boarding*r.hold/.74+.4)),
   speed:r.speed,steer:quiet?0:clamp((r.lane-r.x)*1.42,-1,1),
   brake:r.braking||r.hold>0,boosting:!quiet&&r.boosting&&!r.hold&&!r.done
  },intro?.285:clamp(Math.atan2(r.vx*laneWidth,max(r.speed,9)),-.28,.28),quiet?0:r.pitch-.045*rebound,quiet?0:r.roll+.088*rebound);
  list.sort((a,b)=>b.z-a.z);
  // Painter order interleaves props and moving cars with terrain at hill crests.
  let index=0,farZ=floor((r.z+186)/3)*3,far=section(farZ);
  for(let z=farZ-3;z>=r.z-8;z-=3){
   const near=section(z);
   pavement(r,z,near,far);
   while(index<list.length&&list[index].z>=z)list[index++].draw();
   far=near
  }
  if(!intro&&!quiet&&r.boosting&&!r.hold&&!r.done&&r.speed>16)rushLines(t,r.speed);
  if(dusk)box('#fe602516',0,0,W,H);
  if(!intro&&!r.done)mirror(r,t,gap,quiet)
 }
 return {render,resize,reset:()=>{store.clear();sky=null}}
};
