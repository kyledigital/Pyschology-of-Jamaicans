// Drawn in projection. Coordinates are stage units, not geographic coordinates.
window.paintTown=function(stage,ui) {
 'use strict';
 const TAU=Math.PI*2,{sin,cos,abs,min,max,round}=Math, mod=(n,m)=>(n%m+m)%m;
 const surface=stage.getContext('2d',{alpha:false}), tile=document.createElement('canvas');
 let c=surface,seed=1,now=0,town='',mode='',light=0,coast=false,capital=false,w=0,h=0,scale=1,offset=0,zoom=1;
 let masks=[],focusY=0,lights=[],flowers=[],plumes=[],crosses=[],drawlist=[],dpr=1;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const pick=arr=>arr[Math.floor(random()*arr.length)];
 const P=(x,y,z=0)=>[x-y,(x+y)*.49-z],ink='#24403c';
 function path(a,closed=true){c.beginPath();c.moveTo(...a[0]);for(let i=1;i<a.length;i++)c.lineTo(...a[i]);if(closed)c.closePath()}
 function poly(color,...a){path(a);c.fillStyle=color;c.fill()}
 function stroke(color,width,...a){path(a,false);c.lineWidth=width;c.strokeStyle=color;c.stroke()}
 function line(color,width,...a){stroke(color,width,...a.map(v=>P(...v)))}
 function dot(color,x,y,rx,ry=rx,theta=0){c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,theta,0,TAU);c.fill()}
 function plane(color,x,y,a,b,z=0){poly(color,P(x,y,z),P(x+a,y,z),P(x+a,y+b,z),P(x,y+b,z))}
 function box(x,y,a,b,z,H,top,left,right){
  const u=P(x,y+b,z),v=P(x+a,y+b,z),q=P(x+a,y,z),up=p=>[p[0],p[1]-H];
  poly(left,u,v,up(v),up(u));poly(right,v,q,up(q),up(v));
  if(top)poly(top,up(u),up(v),up(q),P(x,y,z+H))
 }
 function side(x,y,z,f,fn){
  c.save();c.translate(...P(x,y,z));c.transform(1,f?.49:-.49,0,1,0,0);
  fn();c.restore()
 }
 function sign(label,x,y,z,width,yes,bg,fg='#fff6cb',height=13){
  side(x,y,z,yes,()=>{
   c.fillStyle=ink;c.fillRect(-width/2+.7,-height/2+1.6,width,height);
   c.fillStyle=bg;c.fillRect(-width/2,-height/2,width,height);
   c.fillStyle=fg;c.font='900 '+height*.73+'px Desk, sans-serif';c.textAlign='center';c.textBaseline='middle';
   c.fillText(label,0,.7,width-5)
  });
 }
 function shade(x,y,a,b,H){
  const d=H*.43;
  poly('#1b384041',P(x,y+b),P(x-d,y+b+d*.26),P(x+a-d,y+b+d*.26),P(x+a,y+b),P(x+a,y));
 }
 const roofs=[['#dc6146','#ff9861','#ac3928'],['#28848b','#76cbc2','#17595e'],['#366483','#70a4b7','#213e5c'],['#bd8141','#ffd46d','#a85b33']];
 const paint=[['#fff4d3','#dab98e'],['#f9986e','#c46148'],['#ffce54','#d19140'],['#94dbbc','#529a8f'],['#ffdf9b','#deb276'],['#83d5e3','#4c99ab'],['#f8aea6','#d5786b']];
 function roof(x,y,a,b,z,r){
  const dz=min(19,b*.32),left=P(x-4,y+b+4,z),right=P(x+a+4,y+b+4,z),far=P(x+a+4,y-4,z);
  const ridge=P(x+a-6,y+b/2,z+dz),start=P(x+5,y+b/2,z+dz);
  box(x-4,y-4,a+8,b+8,z-4,4,r[1],r[2],ink);
  poly(r[0],left,right,ridge,start);poly(r[2],right,far,ridge);poly(r[1],far,P(x-4,y-4,z),start,ridge);
  for(let i=0;i<a-13;i+=4)stroke('#ffefc632',.9,P(x+6+i,y+b+4,z),P(x+6+i,y+b/2,z+dz));
  stroke('#fff3d65c',1.6,start,ridge,far);stroke('#fff3d666',1.2,left,right)
 }
 function windowRow(x,y,a,z,front,door,lit) {
  const n=max(2,Math.floor(a/19)),unit=a/n;
  for(let i=0;i<n;i++){
   const gate=door&&i===Math.floor(n/2),px=front?x+(i+.5)*unit:x,py=front?y:y+(i+.5)*unit;
   const ht=gate?23:13,ww=gate?12:min(12,unit*.62),litWindow=lit||random()>.48;
   side(px,py,z+ht/2+(gate?0:7),front,()=>{
    c.fillStyle='#f8f1cf';c.fillRect(-ww/2-1,-ht/2-1,ww+2,ht+2);
    c.fillStyle=front?'#21515b':'#23434c';c.fillRect(-ww/2,-ht/2,ww,ht);
    c.fillStyle=front?'#77b6b7':'#458392';c.fillRect(-ww/2+1,-ht/2+2,ww*.36,ht*.66);
    c.fillStyle='#ffffec77';c.fillRect(-.7,-ht/2,1.4,ht);
   });
   if(litWindow)lights.push([...P(px,py,z+(gate?12:14)),ww,ht,front]);
  }
 }
 function house(x,y,a,b,levels,walls,r,label='',front=true,flat=false){
  const H=levels*30+(label?11:0);
  // Use the same projection as the roof and walls to hide passing traffic behind them.
  const top=H+(flat?8:6),edge=flat?2:4;
  const outline=[P(x,y+b),P(x+a,y+b),P(x+a,y),P(x+a+edge,y-edge,top),P(x-edge,y-edge,top)];
  if(!flat)outline.push(P(x+5,y+b/2,top+min(19,b*.32)));
  outline.push(P(x-edge,y+b+edge,top));
  const cut=new Path2D();
  cut.rect(-2100,-2100,4200,4200);
  outline.forEach(([u,v],i)=>i?cut.lineTo(u,v):cut.moveTo(u,v));cut.closePath();
  masks.push({x,y,l:x-y-b-edge*2,r:x-y+a+edge*2,t:(x+y)*.49-top-20,b:(x+y+a+b)*.49,cut});
  shade(x,y,a,b,H+10);
  box(x-2,y-2,a+4,b+4,0,5,'#f6e4b0','#af8b68','#775e52');
  box(x,y,a,b,5,H,'#ffedc6',walls[0],walls[1]);
  for(let i=0;i<levels;i++){
   const z=i*30+5;
   windowRow(x,y+b,a,z,true,front&&!i,!!label);
   windowRow(x+a,y,b,z,false,!front&&!i,!!label);
   if(i)box(x-1,y-1,a+2,b+2,z-1,3,'#ffebbf','#fff3d9','#e5c99d')
  }
  if(flat){
   box(x-2,y-2,a+4,b+4,H+3,5,'#f9e1be',r[0],r[2]);
   plane('#d4bf9d',x+2,y+2,a-4,b-4,H+8);
   box(x+6,y+10,18,14,H+8,7,'#fff3d1','#bda488','#908578');
   box(x+a-24,y+9,14,13,H+8,12,'#386775','#233e48','#243538');
  }else roof(x,y,a,b,H+6,r);
  if(label){
   const px=front?x+a/2:x+a+.6,py=front?y+b+.6:y+b/2,width=front?a:b;
   sign(label,px,py,H-1,width*.87,front,r[2]);
   const n=Math.floor(width/8);
   for(let i=0;i<n;i++){
    const ix=front?x+i*width/n:x+a,iy=front?y+b:y+i*width/n;
    box(ix,iy,front?width/n:10,front?10:width/n,27,3,i%2?'#fff1c3':r[0],i%2?'#fff8de':r[2],i%2?'#e9d9ae':r[2]);
   }
   for(const k of [4,width-4])line(ink,1.6,[front?x+k:x+a+9,front?y+b+9:y+k,1],[front?x+k:x+a+9,front?y+b+9:y+k,27]);
   if(label==='HEALTH'){
    const cx=x+a*.48,cy=y+b*.54;
    box(cx-2,cy-8,4,16,H+8,15,'#fff3dc','#fff3dc','#fff3dc');
    const [u,v]=P(cx+2,cy,H+16);
    dot('#12826b',u,v,6.8);stroke('#fff2cf',2,[u-4,v],[u+4,v]);stroke('#fff2cf',2,[u,v-4],[u,v+4])
   }
   if(label==='PATTIES'||label==='JERK')plumes.push(P(x+a*.6,y+b*.6,H+22))
  }
 }
 function leafy(x,y,h,palm=false){
  const [u,v]=P(x,y),[m,n]=P(x-4,y-1,h);
  dot('#16385637',u-8,v+1,h*.36,h*.14);
  stroke('#573f37',h*.094,[u,v],[u+1,v-h*.48],[m,n]);
  stroke('#cd9351',h*.037,[u+1,v],[u+2,v-h*.48],[m+1,n]);
  if(palm){
   for(let i=0;i<10;i++){
    const a=i*2.399, dx=cos(a)*h*.56,dy=(.12+sin(a)*.28)*h;
    const end=[m+dx,n+dy],mid=[m+dx*.57,n+dy*.3-h*.19];
    const col=['#1e6b52','#72ae42','#9fc74e','#317846'][i%4];
    poly(col,[m,n],mid,end,[mid[0],mid[1]+h*.095]);
    for(let j=0;j<5;j++)stroke(col,h*.029,[mid[0]+(end[0]-mid[0])*j*.18,mid[1]+(end[1]-mid[1])*j*.18],[mid[0]+(end[0]-mid[0])*(j*.18+.12),mid[1]+(end[1]-mid[1])*j*.18+h*.11]);
   }
   for(let i=-1;i<=1;i++)dot('#cf9034',m+i*3,n+2+abs(i)*2,2.5)
  }else{
   const fruit=random()<.3;
   dot('#1e5842',m,n+4,h*.39,h*.35);
   for(let i=0;i<13;i++){
    const a=i*2.4,dx=m+cos(a)*h*.23,dy=n+sin(a)*h*.2;
    dot(i>7?'#609a36':'#398347',dx,dy,h*(.13+random()*.095));
    dot(i>7?'#a4bf43':'#73ad42',dx+1,dy-h*.079,h*.13);
    if(fruit&&i%2)dot('#ffb833',dx-3,dy+3,2.3)
   }
  }
 }
 function stall(x,y,r){
  shade(x,y,39,28,30);box(x,y,39,27,0,10,'#cb893c','#854d34','#654632');
  for(let i=0;i<3;i++){
   box(x+13*i,y+15,12,15,10,3,'#e5a951','#9f6238','#794932');
   for(let j=0;j<9;j++)dot(['#f24d26','#fdd051','#79c436'][i],...P(x+13*i+2+j%3*4,y+17+Math.floor(j/3)*4,15+random()*3),2.35);
  }
  for(const i of [1,38])line('#71422a',2,[x+i,y+23,0],[x+i,y+23,32]);
  for(let j=0;j<7;j++){
   const k=x+j*6-2;
   poly(j%2?r:'#fff1c2',P(k,y+27,27),P(k+6,y+27,27),P(k+6,y+8,35),P(k,y+8,35));
   poly(j%2?r:'#fff1c2',P(k,y-4,28),P(k+6,y-4,28),P(k+6,y+8,35),P(k,y+8,35));
   line(j%2?r:'#fbdda2',4,[k,y+27,26],[k+5,y+27,26])
  }
 }
 function queue(x,y,fn){drawlist.push([x+y,fn])}
 function tree(x,y,H,palm){queue(x,y,()=>leafy(x,y,H,palm))}
 function shop(x,y,a,b,n,col,r,name,f=true,flat=false){queue(x+a,y+b,()=>house(x,y,a,b,n,paint[col],roofs[r],name,f,flat))}
 function clock(x,y){
  shade(x,y,25,25,95);
  for(const [a,z,H] of [[40,0,5],[34,5,5],[23,10,52],[28,62,4],[24,66,25],[29,91,3]]){
   box(x-a/2,y-a/2,a,a,z,H,'#ffeaca',H<=5?'#924331':'#ffce83',H<=5?'#773726':'#c5794f')
  }
  for(const k of [true,false])side(x+(k?0:12),y+(k?12:0),78,k,()=>{
    dot(ink,0,0,10);dot('#fff7d1',0,0,8.5);stroke(ink,1.55,[-5,-3],[0,0],[1,-6]);
    for(let i=0;i<12;i++)dot(ink,7*cos(i*TAU/12),7*sin(i*TAU/12),.7);
    c.fillStyle='#793b30';c.fillRect(-4,25,8,21)
  });
  const tip=P(x,y,120);poly('#228e82',P(x-16,y+16,95),P(x+16,y+16,95),tip);poly('#15545d',P(x+16,y+16,95),P(x+16,y-16,95),tip);
  line(ink,1.6,[x,y,120],[x,y,133]);dot('#ffd45a',...P(x,y,132),3.7)
 }
 function road(x,y,turn){
  const panel=(k,l,t,a,b)=>turn?plane(k,x+t,y+l,b,a):plane(k,x+l,y+t,a,b);
  panel('#b29b77',-1300,-51,2600,102);panel('#f3dcb0',-1300,-48,2600,96);
  panel('#586465',-1300,-33,2600,66);panel('#717a77',-1300,-30,2600,60);
 }
 function markings(x,y,turn){
  const panel=(k,l,t,a,b)=>turn?plane(k,x+t,y+l,b,a):plane(k,x+l,y+t,a,b);
  for(let j=-3;j<=3;j++){
   let n=j*352;
   for(let i=55;i<304;i+=26)panel('#f9e7af',n+i,-1,14,2);
   for(let off of [-30,29])panel('#ead7a6',n+36,off,280,1);
   for(const e of [-47,37])for(let t=-23;t<25;t+=7)panel('#fff5dcbc',n+e,t,10,4)
  }
 }
 function bake(){
  seed=town.split('').reduce((s,l)=>s*17+l.charCodeAt(0)|0,1);
  masks=[];lights=[];plumes=[];flowers=[];drawlist=[];crosses=[];
  tile.width=2016*1.5;tile.height=1060*1.5;c=tile.getContext('2d');c.scale(1.5,1.5);c.translate(1008,530);
  c.lineJoin=c.lineCap='round';
  c.fillStyle='#8bad55';c.fillRect(-1010,-532,2020,1064);
  for(let i=0;i<2700;i++)dot(pick(['#c5d566','#76a34c','#7fa950']),random()*2016-1008,random()*1060-530,random()*6+1,1.8);
  for(let i=-2;i<=2;i++){road(i*352,0,true);road(0,i*352,false)}
  for(let i=-2;i<=2;i++){markings(i*352,0,true);markings(0,i*352,false)}
  for(let i=-3;i<=2;i++)for(let j=-3;j<=2;j++){
   if((i===-1||i===0)&&(j===-1||j===0))continue;
   if(coast&&i>0)continue;
   const X=i*352,Y=j*352;
   for(let l=0;l<3;l++)for(let k=0;k<3;k++){
    const x=X+63+l*79,y=Y+65+k*79;
    if(abs(x-y)>1100||abs(x+y)>1400)continue;
    if(random()<(capital?.88:.51)){
     plane('#c7b679',x-6,y-7,79,79);
     shop(x,y,52+random()*15,42+random()*19,capital?2+Math.floor(random()*4):1+(random()>.67),Math.floor(random()*6),Math.floor(random()*4),'',true,capital||random()>.75);
     tree(x+66,y+60,26+random()*19,true);
    }else if(random()>.38){
     plane('#b38b45',x-5,y-8,77,78);
     for(let f=0;f<6;f++)for(let q=0;q<6;q++){
      const [u,v]=P(x+f*12,y+q*12);
      dot('#306b34',u,v,6,3);dot('#84bf3d',u,v-3,5,3);dot('#ffca54',u+2,v-4,2)
     }
    }else for(let b=0;b<5;b++)tree(x+random()*64,y+random()*64,34+random()*42,random()>.62);
   }
  }
  // Main street. The service types follow the selected guide.
  const has=type=>ui.place.places.some(v=>v.kind===type);
  plane('#d0bb83',-301,-301,249,249);plane('#f0d3a0',-166,-301,110,249);
  plane('#aaca61',-293,-290,115,123);
  shop(-290,-149,72,78,2,3,1,'PATTIES');
  shop(-214,-147,77,76,2,2,0,'BOOKS');
  shop(-149,-279,75,100,2,1,0,'POST',false);
  shop(-134,-142,62,72,1,0,1,'BAKERY',false);
  for(let i=0;i<9;i++)tree(-283+(i%3)*38,-279+Math.floor(i/3)*41,40+random()*28,i%2===0);
  plane('#e5c691',-300,53,248,249);plane('#a0bf4b',-296,181,233,108);
  shop(-273,72,114,67,2,0,1,has('health')?'HEALTH':'OFFICE',false,true);
  shop(-152,81,69,108,1,0,1,'',false,true);
  shop(-151,205,82,81,2,5,2,has('library')?'LIBRARY':'MUSIC',false);
  for(let i=0;i<4;i++)tree(-282+i*31,195+i%2*44,47+i*6,i%2);
  plane('#dfba82',51,-298,248,247);
  shop(70,-280,93,83,1,2,0,has('market')?'MARKET':'GROCERY');
  shop(175,-289,100,88,2,5,2,'HARDWARE');
  const flags=['#db5139','#249883','#eeb02f','#338aa2','#cf4c40'];
  for(let i=0;i<4;i++)for(let j=0;j<2;j++){
   const x=70+52*i,y=-169+j*66;queue(x+39,y+27,()=>stall(x,y,flags[(i+j)%5]));
  }
  for(let i=0;i<3;i++)tree(285,-235+i*71,55,true);
  plane('#c7d95b',54,54,244,244);plane('#fae0a7',54,126,244,29);plane('#fae0a7',126,54,29,244);
  dot('#ecd399',...P(140,140),93,45);dot('#fdf0c6',...P(140,140),72,34);
  queue(148,146,()=>clock(140,140));
  shop(218,180,63,65,1,1,0,'JERK',false);
  for(let i=0;i<70;i++){
   const x=60+random()*230,y=60+random()*230;if(abs(x-140)<24||abs(y-140)<24)continue;
   dot('#539c3d',...P(x,y),6,3);dot(pick(['#fff6d5','#fa8537','#f65840']),...P(x,y,3),3,2)
  }
  for(const [x,y,p] of [[75,81,1],[203,74,0],[86,196,0],[81,255,1],[256,81,1],[176,250,0],[271,271,1],[-59,-165,1],[-190,-54,1],[-61,189,1],[61,-189,1],[-260,59,1],[-149,59,0]])tree(x,y,54+random()*26,p);
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
   let X=i*352,Y=j*352;if(coast&&i>1)continue;
   for(let [a,b] of [[-46,-48],[47,47]]){
    const x=X+a,y=Y+b;queue(x,y,()=>{
     line('#38474a',2.8,[x,y],[x,y,43],[x-7,y,49],[x-12,y,49]);dot('#fff2b4',...P(x-13,y,48),4,2.5);
     lights.push([...P(x-13,y,48),0,0,true])
    })
   }
  }
  drawlist.sort((a,b)=>a[0]-b[0]).forEach(r=>r[1]());
  c=surface;
 }

 const cloth=['#ffbe1c','#f04e31','#fbefe1','#3097ac','#905db0'];
 function behind(x,y,u,v,size){
  for(const m of masks){
   if((x>=m.x&&y>=m.y)||u+size<m.l||u-size>m.r||v+size<m.t||v-26-size>m.b)continue;
   c.clip(m.cut,'evenodd')
  }
 }
 function pedestrian(x,y,phase,i,carrying){
  const [u,v]=P(x,y),step=sin(phase)*2.6;
  c.save();behind(x,y,u,v,7);dot('#213e413d',u-2,v,6,2.7);
  c.translate(u,v-abs(step)*.35);
  for(const f of [-1,1]){
   stroke('#213b49',3,[f, -9],[f*1.2+step*f,-1]);
   stroke('#783d25',2.65,[f*3,-14],[f*3.5-step*f,-9]);
  }
  dot(cloth[i%5],0,-12,4.3,6);
  dot('#874d32',0,-20,3.6,4.2);dot('#2a2a2b',-.3,-22,4,2.7);
  if(i%3===0){dot('#ffc255',0,-22,6,1.7);dot('#e49038',0,-23.5,3.6,2)}
  if(carrying){c.fillStyle='#c58043';c.fillRect(-5,-13,12,6);for(let j=0;j<3;j++)dot(j%2?'#ffca22':'#ec3a12',-3+j*4,-13,2)}
  c.restore();
 }
 function vehicle(x,y,turn,dir,style,i){
  if(ride&&(style===1||ride.busy(x,y)))return;
  let [u,v]=P(x,y),a=style===0?25:style===1?40:30, b=style===0?10:12;
  const body=[(i%2?'#bac6c5':'#f1efdf'),'#edb916','#23999a','#ed5c43','#e5f3de'][style];
  if(abs(u-offset)>w/(2*scale*zoom)+65||abs(v)>540)return;
  c.save();behind(x,y,u,v,55);c.translate(u,v);if(turn)c.scale(-1,1);
  dot('#122f394e',-4,0,a+12,14);
  box(-a,-b,a*2,b*2,4,10,body,body,style===0?'#9aafaa':style===1?'#bc8e15':'#b46a47');
  box(-a,-b,a*2,b*2,6,2,null,style===1?'#17654b':style===0?'#8b9e98':'#214549',ink);
  const nose=style===2?dir*(a-12):style===0?-dir*4:0,span=style===2?12:a-(style===0?7:3),H=style===1?18:10;
  if(style===0)box(dir>0?a-12:-a,-b+1,12,2*b-2,11,3,body,'#9baea8','#778e87');
  box(nose-span,-b+1,span*2,2*b-2,14,H,'#fff3d5','#193749','#245366');
  for(let t=-span+4;t<span;t+=10)line('#e8f5da',1.4,[nose+t,b,14],[nose+t,b,14+H]);
  box(nose-span,-b+1,span*2,2*b-2,14+H,2,style===1?'#f9cf3a':body,'#ffe8ab','#bb9054');
  if(style===0){
   line('#526f68',.85,[nose-9,b,9],[nose-9,b,14]);line('#526f68',.85,[nose+4,b,9],[nose+4,b,14]);
   const rear=-dir*a;line('#bc463e',2,[rear,-3,8],[rear,3,8]);
  }
  if(style===1){
   line('#dfc25a',1,[-a+5,b,11],[a-5,b,11]);
   line('#215847',1.6,[dir*(a-14),b,11],[dir*(a-14),b,26]);
   sign('JUTC',-3,b+1,11,22,true,'#17654b','#fff7ce',6);
  }
  if(style===2)for(let j=0;j<3;j++){
   const X=-dir*(j*10+1);
   box(X-4,-9,9,18,14,5,'#c68734','#995630','#6f4327');
   for(let k=-1;k<=1;k++)dot(k?'#feb838':'#cd331f',...P(X,k*5,20),3)
  }
  for(const k of [-1,1]){
    const [a1,b1]=P(k*(a-9),b,5);dot('#162d36',a1,b1,5,6);dot('#c7cdbf',a1,b1,2.5,3);
    dot(dir>0?'#fff3a7':'#ff4531',...P(a,k*8,10),2.8,2)
  }
  if(light>.2){const p=P(dir*a,0,6);poly('#fff2b955',p,P(dir*(a+56),-18),P(dir*(a+56),18))}
  c.restore()
 }
 function water(){
  const a=P(390,-1650),b=P(390,1650);
  poly('#36b7b5',a,b,P(2500,1650),P(2500,-1650));stroke('#edda99',21,a,b);stroke('#f7f4c7',6,P(406,-1650),P(406,1650));
  for(let j=0;j<160;j++){
   let [x,y]=P(432+(j*53)%600,(j*117)%1753-988);
   x+=sin(now+j)*6;stroke('#bff5cd83',2,[x,y],[x+6+j%15,y])
  }
  for(let k=0;k<3;k++){
   const [x,y]=P(496+k*88,mod(320*now/12+510*k,1500)-950);
   c.save();c.translate(x,y+sin(now*2.8+k)*2);stroke('#fff9dc8f',3,[4,-6],[76,-23]);poly('#993c26',[-34,12],[25,-14],[36,-10],[-11,16]);
   poly('#fff2df',[-34,9],[22,-18],[38,-11],[-12,12]);poly('#f59632',[0,-9],[0,-51],[-25,0]);stroke(ink,2,[0,0],[0,-55]);c.restore()
  }
 }
 const pins={taxi:[105,107],health:[-315,-117],library:[-352,2],post:[115,-215],park:[0,6],market:[304,-126]};
 let last=0,frame=0;
 // A transport ride supplies its own camera and clock. Town Life keeps its
 // normal pan controls, traffic, pins and independent animation loop.
 const ride=ui.ride;
 function render(){
  if(ride&&w&&h){
   const view=ride.camera(w,h);zoom=view.scale/scale;
   offset=view.x;focusY=view.y;
  }
  if(!w||!h)return;
  const sc=scale*zoom;if(!ride?.wide)offset=max(-max(0,997-w/(2*sc)),min(max(0,997-w/(2*sc)),offset));
  const middle=ride?.wide?h*.46-focusY*sc:min(524*sc,max(h-524*sc,h*.46-focusY*sc));
  c=surface;c.setTransform(dpr*sc,0,0,dpr*sc,dpr*(w*.5-offset*sc),dpr*middle);
  c.lineJoin=c.lineCap='round';
  if(ride){
   // Keep the overview framed when portrait viewports need extra margin.
   for(const xx of [-1,0,1])for(const yy of [-1,0,1]){
    if((!xx&&!yy)||(xx&&w/sc<1740)||(yy&&h/sc<885))continue;
    c.drawImage(tile,-1008+xx*2015,-530+yy*1059,2016,1060)
   }
  }
  c.drawImage(tile,-1008,-530,2016,1060);
  if(coast)water();
  if(ride)ride.track(c,P,sc);
  for(const [x,y] of plumes)for(let j=0;j<5;j++){
   let f=mod(now*.28+j*.2,1);
   dot('rgba(255,248,212,'+(.6*(1-f))+')',x+sin(f*7)*6+12*f,y-55*f,2+f*11);
  }
  const walk=now*6.4;
  // Pavements, not counts of travellers.
  for(let j=-1;j<=1;j++)for(let k=0;k<7;k++){
   const t=mod(now*(10+k%3)+k*93+j*127,649)-325;
   const f=k%2===0?1:-1,a=f*t,b=j*352+f*42;
   if(!coast||a<380)pedestrian(a,b,walk+k,k,false);
   if(!coast||b<380)pedestrian(b,-a,walk+k+1,k+1,k===3)
  }
  // Deliveries stop by the fruit stalls before returning to the main road.
  for(let j=-1;j<=1;j++){
   for(let d of [-1,1])for(let k=-2;k<=2;k++){
    const road=now*29.333+704*k+1760+(j?352:0)+(d===1?0:352);
    const a=mod(road-308,3520)-1760;
    if(!coast||d*a<363)vehicle(d*a,352*j-d*15,false,d,mod(k+j+1,5),j);
    const b=mod(road-132,3520)-1760;
    if(coast&&352*j+d*15>366)continue;
    const truck=j===0&&d===1;
    let q=d*b;
    if(truck&&b>=-288&&b<0){
     q=b<-180?-288+(b+288)*1.55:b<-96?-120.6:-120.6+(b+96)*1.25625;
     if(b>=-180&&b<-96){
      const f=(b+180)/84;
      pedestrian(42+32*sin(f*Math.PI),-119,f*17,1,f<.55);
      if(f>.45)dot('#ffbc31',...P(77,-115,15+32*(f-.45)),4*(1.2-f))
     }
    }
    vehicle(j*352+d*15,q,true,d,truck?2:mod(j+k+4,5),j)
   }
  }
  for(let i=0;i<4;i++)pedestrian(91+i*51,-65+sin(now+i*2)*3,now*2+i,i,false);
  for(let i=0;i<4;i++)pedestrian(142+sin(now*.4+i*1.57)*59,142+cos(now*.4+i*1.57)*58,walk+i,i+1,false);
  if(light){
   c.fillStyle=light>.6?'rgba(14,26,68,.63)':'rgba(111,47,66,.30)';c.fillRect(-1020,-535,2040,1070);
   c.save();c.globalCompositeOperation='screen';
   for(const [x,y,a,H,f] of lights){
    if(abs(x-offset)>w/sc*.54+55||abs(y)>h/sc*.59+40)continue;
    if(!a){
     const grad=c.createRadialGradient(x,y,0,x,y,44);grad.addColorStop(0,'#fffcc1');grad.addColorStop(.19,'#ffbb5380');grad.addColorStop(1,'#ff990000');dot(grad,x,y,44);
     dot('#ffda6a51',x,y+48,26,12);
    }else{
     c.save();c.translate(x,y);c.transform(1,f?.49:-.49,0,1,0,0);c.fillStyle='#ffb847cc';c.fillRect(-a*.38,-H*.37,a*.76,H*.74);c.restore()
    }
   }
   c.restore()
  }
  for(let k=0;k<5;k++){
   const x=mod(now*46+k*39,2270)-1150,y=-184+72*sin(now*.29)+k%3*12,dy=5*sin(now*7+k);
   stroke('#11323988',3,[x-8,y+100],[x+5,y+103]);
   stroke('#fff4dc',2.2,[x-9,y+dy],[x,y],[x+7,y+dy]);
  }
  if(ride)ride.paint(c,P,{sc,offset,middle,w,h});
  for(const pin of ui.pins()){
   const [x,y]=pins[pin.dataset.stop];const u=w*.5+(x-offset)*sc,v=middle+y*sc;
   pin.style.left=u+'px';pin.style.top=v+'px';
   pin.hidden=(u<34||u>w-34||v<42||v>h-15)
  }
 }
 function resize(){
  const box=stage.getBoundingClientRect();w=box.width;h=box.height;
  if(!w||!h)return;
  scale=max(.77,w/1770,h/895,min(w/1120,h/625));
  dpr=min(devicePixelRatio||1,1.8,2048/w);
  if(stage.width!==round(w*dpr))stage.width=round(w*dpr);
  if(stage.height!==round(h*dpr))stage.height=round(h*dpr);
  render()
 }
 function loop(t){
  if(!ui.active()||document.hidden||document.body.classList.contains('still'))return;
  if(t-last>=33){
   now+=min(.08,(t-(last||t))/1000);last=t;
   render()
  }
  frame=requestAnimationFrame(loop)
 }
 function start(){
  cancelAnimationFrame(frame);last=0;
  if(!ui.active()||document.hidden)return;
  const key=ui.place.id;
  if(town!==key){
   town=key;offset=0;zoom=1;
   coast=['harmony','kingston','port-antonio','portmore','port-maria','st-anns-bay','savanna-la-mar','ocho-rios','lucea','falmouth','morant-bay','black-river','annotto-bay','negril'].includes(key);
   if(ride)coast=ride.coast;
   capital=['kingston','portmore','spanish','half-way-tree'].includes(key);if(ride)capital=ride.capital;bake();
  }
  light=document.body.classList.contains('night')?.72:document.body.classList.contains('dusk')?.4:0;
  resize();
  if(!ride&&!document.body.classList.contains('still'))frame=requestAnimationFrame(loop)
 }
 const resizeWatch=new ResizeObserver(()=>{if(ui.active())resize()});resizeWatch.observe(stage);
 document.addEventListener('visibilitychange',start);
 window.addEventListener('pageshow',start);
 if(ride)return {start,frame(t){now=t;render()}};
 let drag=null;
 stage.addEventListener('pointerdown',e=>{if(e.button!==0)return;stage.setPointerCapture(e.pointerId);drag=[e.clientX,offset]});
 stage.addEventListener('pointermove',e=>{if(!drag||!stage.hasPointerCapture(e.pointerId))return;offset=drag[1]-(e.clientX-drag[0])/(scale*zoom);render()});
 stage.onlostpointercapture=()=>drag=null;
 return {start,focus(key){offset=key?pins[key][0]:0;focusY=key?pins[key][1]+32:0;render()},pan(dx){offset+=dx;render()},zoom(v){zoom=v;render()}};
};
