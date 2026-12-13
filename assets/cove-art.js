// Almond Bay. Pixel sprites and scenery drawn from geometry. No map or wildlife observations.
window.CoveArt=(()=>{
 const sea=document.getElementById('sea'),ctx=sea.getContext('2d',{alpha:false}),paper='#ffefc6',ink='#152437',gold='#ffbf36',red='#ea5431',mint='#46dfbd';
 const H=320,Y=137;let W=640,c=ctx,cache,key='',seed=90;
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const R=(a,b)=>Math.floor(a+rand()*(b-a)),pick=a=>a[R(0,a.length)];
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 const line=(x,y,u,v,col,w=1)=>{let n=Math.max(1,Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v))));for(let i=0;i<=n;i++)rect(x+(u-x)*i/n,y+(v-y)*i/n,w,w,col)};
 function oval(x,y,r,h,col){for(let i=-h|0;i<=h;i++){const n=Math.sqrt(Math.max(0,1-i*i/(h*h)))*r;rect(x-n,y+i,n*2+1,1,col)}}
 function gradient(y,h,...cols){let g=c.createLinearGradient(0,y,0,y+h);cols.forEach((k,i)=>g.addColorStop(i/(cols.length-1),k));rect(0,y,W,h,g)}
 const put=(x,y,s,fn)=>{c.save();c.translate(Math.round(x),Math.round(y));c.scale(s,Math.abs(s));fn();c.restore()};
 function palm(x,y,h){
  const d=R(-9,10),u=x+d,v=y-h;line(x,y,u,v,'#312932',3);line(x,y,u,v,'#9c5839');
  for(let j=0;j<7;j++)rect(x+d*j/7-1,y-h*j/7,4,1,'#4b3530');
  for(let j=0;j<9;j++){let a=j*2.39,dx=Math.cos(a)*h*.47,dy=Math.sin(a)*h*.32;
   for(let t=0;t<16;t++){
    const k=t/15,b=u+k*dx,f=v+dy*k-h*.16*Math.sin(k*3.14);
    line(b,f,b+dx*.13,f+3+4*Math.sin(k*3.14),j%3?'#123f41':'#246153',2);
    if(k<.9)line(b,f,b+dx*.1,f+2,j%2?'#649443':'#92ad49');
   }
  }
  oval(u,v+3,3,2,'#543826');
 }
 function house(x,y,w,h,style=0){
  const col=pick(['#ffb84c','#e87351','#ffd995','#55bca4','#7cb9c2','#f39678']),roof=pick(['#c34234','#2b4657','#b05540','#158c85']);
  rect(x+2,y-h+3,w,h,'#713e3a');rect(x,y-h,w,h,col);rect(x+w*.7,y-h,w*.3,h,'#71354379');
  for(let i=3;i<h;i+=3)rect(x,y-i,w,1,'#6b292427');
  for(let j=3;j<w-4;j+=9){rect(x+j,y-h+5,6,8,ink);rect(x+j,y-h+5,4,6,rand()<.5?gold:'#284d52');rect(x+j,y-h+8,5,1,'#74372e')}
  rect(x+w*.41,y-10,6,10,ink);rect(x+w*.41+1,y-10,2,10,'#256858');
  for(let k=0;k<6;k++)rect(x+4-k,y-h-5+k,w-6+k*2,1,roof);
  for(let k=4;k<w;k+=4)line(x+k,y-h-5,x+k-2,y-h,'#ffdd903f');
  rect(x-2,y-h,w+5,2,'#522f34');rect(x+3,y-h-6,w-5,1,paper);
  if(style){
   rect(x-1,y-h+2,w+3,7,'#243745');c.fillStyle=paper;c.font='bold 6px monospace';c.fillText(style===1?'FISH':'ICE',x+4,y-h+8);
   for(let i=0;i<w;i+=4)rect(x+i,y-8,4,4,i%8?'#f44937':paper);
   rect(x,y-4,w,5,'#623832');rect(x+1,y-5,w-2,1,gold)
  }
 }
 function cloud(x,y,w,col){
  for(let i=0;i<11;i++){let t=i/10;const h=(.45+Math.sin(Math.PI*t))*(.04+rand()*.08)*w;oval(x+t*w,y-h/2,w*.13,h/2,col)}
  rect(x,y,w*.85,1,'#ed98787e')
 }
 function coral(x,y,size,color){
  function stem(x,y,len,angle,depth){
   let u=x+len*Math.sin(angle),v=y-len*Math.cos(angle);
   line(x,y,u,v,color,depth+1);line(x,y,u,v,'#ffc18b70');
   if(depth>0){stem(u,v,len*.7,angle-.36-rand()*.5,depth-1);stem(u,v,len*.68,angle+.27+rand()*.55,depth-1)}
   else rect(u,v,2,2,'#ffdaa1')
  }
  stem(x,y,size,-.5,2);stem(x+3,y,size*1.22,.44,2)
 }
 function reef(g){
  const healthy=g.reef>=50,deep=g.zone>=2;
  for(let i=0;i<W/10;i++){let x=R(0,W),y=R(155,310);rect(x,y,1,1,'#ebffff66')}
  for(let layer=0;layer<3;layer++){
   for(let x=-10;x<W+18;x+=R(9,22)){
    const y=(deep?309:274)+layer*15+Math.sin(x*.035+layer)*10+R(-10,11);
    const color=['#116174','#094760','#092841'][layer];
    oval(x,y+36,22,37,color);rect(x-19,y+32,40,40,color);
    if(layer===0||deep)continue;
    for(let i=0;i<6;i++){let h=R(7,25);line(x+i*2,y+4,x+R(-6,17),y-h,pick(['#009b8e','#1a6973','#218983']),2)}
    if(rand()<.52)coral(x,y+3,R(4,12),!healthy?'#959c90':pick(['#ed714e','#c55658','#e39a36','#582c62']));
    else for(let i=0;i<5;i++){
     let z=x+R(-14,12),t=y+R(-4,8);oval(z,t,R(4,10),R(4,9),pick(['#0f7477','#08555f','#22837c','#174263']));rect(z-1,t-3,4,1,'#50b18c');
    }
    for(let j=0;j<7;j++)rect(x+R(-12,14),y+R(5,21),2,1,'#5ec0aa6b')
   }
  }
 }
 function coast(g){
  cache=document.createElement('canvas');cache.width=W;cache.height=H;c=cache.getContext('2d');seed=311+g.zone*79;
  const rough=g.storm,evening=g.casts===1,far=g.zone>1,sx=Math.round(W*.715);
  let sky=rough?['#254862','#8c99a8','#d5beb1']:evening?['#785491','#f08172','#ffd56a']:['#4399bb','#80cfcf','#ffdfa1'];
  if(!far&&g.day===1&&g.casts===3)sky=['#6a87b1','#efa586','#ffdd7c'];
  gradient(0,110,...sky);
  for(let i=0;i<10;i++)oval(sx,65,50-i*3,50-i*3,'#ffdf5b0d');
  oval(sx,65,22,22,rough?'#edd6af':paper);oval(sx-2,61,17,17,'#fffcdb');
  for(let i=0;i<20;i++)cloud(R(-10,W),R(8,95),R(19,75),rough?'#6e8399ab':'#fff3d4a0');
  for(let k=0;k<3;k++){
   let n=R(0,32);
   for(let x=0;x<W;x++){
    const s=x/W;let j=Math.pow(Math.abs(s-.69),.74)*1.3;
    const h=Math.max(0,(far?7:70)*j*(1-k*.21)+Math.sin(x*.06+k*8)*4+Math.sin(x*.132+k)*2+Math.sin(x*.02+k)*12+R(0,2)-k*6);
    if(far&&s>.32)continue;
    rect(x,109-h,1,h+2,(far?['#748c99','#657586','#43526b']:['#706c86','#39687b','#1f5358'])[k]);
    if(!far&&k===2&&h>13&&x%7===0)rect(x,110-h+R(0,8),4,2,pick(['#efc58f','#ace0b2','#ff9269']))
   }
  }
  gradient(106,Y-105,rough?'#526980':'#62b8b5',far?'#255078':'#178a98','#06798c');
  for(let j=0;j<W*.4;j++){let x=R(0,W),y=R(107,Y);rect(x,y,R(2,16),1,Math.abs(x-sx)<R(8,55)?'#ffedb1':'#abfaeb5e')}
  if(!far){
   const end=g.zone===1?W*.23:W*.53;
   for(let x=0;x<end;x+=5){let t=x/end;let y=104-(1-t)*23;oval(x,y,8,12,pick(['#386447','#355949','#264e42']));oval(x,y-4,6,6,'#789745')}
   for(let x=0;x<end*1.12;x++){
    let y=105+16*(1-x/(end*1.12));rect(x,100,1,y-100,'#a1744e');rect(x,y-6,1,6,'#e3ad63');rect(x,y-3,1,3,'#ffe19a');
    if(x%3)rect(x,y+R(0,4),1,R(2,12),'#253a4d59')
   }
   for(let x=-4;x<end-15;x+=R(20,34))house(x,103-R(0,6),R(18,29),R(11,19));
   for(let x=10;x<end;x+=R(38,88))palm(x,105,R(23,49));
   if(g.zone===0){
    house(4,115,36,21,1);if(g.access!=='detour')house(47,112,30,19,2);
    if(g.access==='ramp'){rect(81,104,42,8,'#136461');c.fillStyle=paper;c.font='bold 6px monospace';c.fillText('CO-OP',84,110)}
    if(g.access==='detour'){for(let x=43;x<99;x+=4)rect(x,99,3,16,'#775248');rect(43,101,55,2,'#edb17b');rect(53,100,31,8,'#a52e25');c.fillStyle=paper;c.font='bold 6px monospace';c.fillText('CLOSED',56,106)}
    palm(1,121,74);palm(end*.89,106,32);
    for(let x=5;x<W*.21;x+=19){rect(x,120,4,20,'#382631');rect(x,120,2,12,'#8f5841')}
    rect(0,124,W*.22,6,'#382933');rect(0,123,W*.22,2,'#be7b4f');rect(0,122,W*.22,1,paper);
    for(let x=0;x<W*.22;x+=9)rect(x,122,1,3,'#814833')
   }
  }
  if(g.zone!==3){
   const x=W*.9,y=111;
   oval(x,y,31,6,'#253b47');for(let i=0;i<24;i++)rect(x-5+i*.08,y-5-i,11-i*.16,1,i>10&&i<17?'#e0523a':paper);
   rect(x-5,y-35,11,7,ink);rect(x-3,y-34,7,4,'#ffdf68');rect(x-7,y-36,15,2,red);rect(x,y-42,1,6,ink)
  }
  gradient(Y,H-Y,far?'#117590':'#3bceb7',far?'#14547e':'#0d92a1',far?'#0c335d':'#106681','#092943');
  for(let i=0;i<W*.4;i++)rect(R(0,W),R(Y+2,Y+12),R(4,30),1,'#afffe742');
  for(let x=-24;x<W;x+=R(17,72)){
   c.fillStyle='#e6ffe90e';c.beginPath();c.moveTo(x,Y);c.lineTo(x+R(3,31),Y);c.lineTo(x-37,298);c.lineTo(x-90,298);c.fill()
  }
  reef(g);c=ctx
 }
 function face(x,y,i){
  const skin=i===1?'#ab5b43':'#71392c',light=i===1?'#ef9462':'#bc694a',hat=[gold,'#d83534',paper][i];
  rect(x-5,y-10,12,12,ink);rect(x-4,y-8,11,8,skin);rect(x,y-8,7,6,light);rect(x+1,y-2,5,3,skin);rect(x+4,y-5,2,1,ink);
  rect(x-6,y-11,13,4,hat);rect(x-4,y-13,8,3,hat);rect(x-7,y-8,17,2,i===0?'#ed8d28':hat);
  if(i===2){rect(x-5,y-9,13,2,ink);rect(x+1,y-6,7,3,ink);rect(x+4,y-6,2,1,mint)}
  if(i===0){rect(x-7,y-6,4,9,ink);rect(x-8,y,4,6,ink);rect(x-3,y-3,2,3,gold)}
 }
 function person(i,angle=0){
  const shirt=[red,'#4ce2cc',paper][i];
  rect(-7,-13,13,13,ink);rect(5,-13,5,13,'#253657');rect(-6,-27,13,16,shirt);rect(-8,-24,6,11,i===0?'#bc3731':'#167a8d');
  rect(-1,-25,3,14, i===1?'#f7c758':'#e9b45c');face(0,-28,i);
  const x=14+Math.cos(angle)*3,y=-19-Math.sin(angle)*7;
  line(4,-23,9,-17,'#794131',4);line(10,-17,x,y,'#b9764e',3);rect(4,-24,5,6,shirt);
  return [x,y]
 }
 function drawFace(canvas,i){
  c=canvas.getContext('2d');c.imageSmoothingEnabled=false;
  put(36,69,2,()=>{oval(0,-17,16,16,['#ffbf43','#51cca3','#f49572'][i]);put(-1,14,1.1,()=>person(i))});c=ctx
 }
 function boat(g,t){
  const i=g.mode, pier=i===1, x=Math.round(W*(pier?.196:.262)),y=pier?122:Y-8+Math.round(Math.sin(t*2)*1.35);
  const tilt=g.phase==='fight'?1.15-g.strain*.74:g.phase==='power'?.8+g.power*1.34:g.phase==='flying'?.29:.68;
  put(x,y,1,()=>{
   if(i===2){
    rect(-59,-26,40,18,ink);rect(-55,-24,33,11,'#408998');rect(-57,-12,48,6,paper);
    rect(-64,-28,50,4,paper);rect(-54,-46,3,20,paper);rect(-55,-45,12,5,red);rect(-53,-44,5,2,gold);rect(-45,-24,3,12,paper);
    line(-58,-29,-21,-32,ink);rect(-54,-33,33,3,paper);rect(-31,-37,3,6,ink);
    line(-54,-13,-76,-42,'#e7f4de',1);line(-47,-14,-60,-41,'#e7f4de',1)
   }
   const a=person(i,tilt);if(!pier){
    const l=i===2?69:47,r=i===2?51:43;
    rect(-l-4,-11,8,16,ink);rect(-l-6,-14,11,8,'#293246');rect(-l-4,-12,8,2,red);
    for(let j=0;j<15;j++)rect(-l+j*.65,-6+j,l+r-j*1.6,1,j<2?ink:j===2?gold:j>11?ink:i===2?paper:j>8?red:'#21bdb1');
    line(-l,-6,-l+4,3,ink);line(r,-6,r+5,-10,ink);rect(r-9,-9,12,4,i===2?paper:red);
    rect(-31,-12,16,6,'#527485');rect(-32,-14,18,3,paper);
    c.fillStyle=ink;c.font='bold 6px monospace';c.fillText(i===2?'BIG TINGS':'PEARL',-8,2);
    if(i===2)for(let j=0;j<4;j++)rect(-50+j*9,-1,5,3,'#196273')
   }
   let ox=a[0]+1,oy=a[1],tx=ox+35*Math.cos(tilt),ty=oy-35*Math.sin(tilt)+g.strain*9;
   line(ox,oy,ox+16*Math.cos(tilt),oy-19*Math.sin(tilt),ink,2);line(ox+16*Math.cos(tilt),oy-19*Math.sin(tilt),tx,ty,ink);rect(tx-1,ty-1,3,2,red);rect(ox-3,oy+1,5,4,ink);rect(ox-2,oy+2,2,2,paper);
   g.tip={x:x+tx,y:y+ty};
  });
  return x
 }
 const palettes=[['#f57b5f','#c33f40','#ffe4a0'],['#ade7ef','#27628b','#f5ffe7'],['#fed24f','#b56a20','#fff6b9'],['#66c0c6','#204a84','#ffefd8'],['#96cc59','#385e4c','#ffe382']];
 function fish(i,x,y,dir,s,t){
  put(x,y,s*dir,()=>{
   let [skin,back,shine]=palettes[i],sway=Math.round(Math.sin(t)*2);
   if(i===4){
    oval(-2,0,11,7,back);oval(-2,-1,10,5,skin);rect(-10,-1,17,2,'#628938');
    for(let j=0;j<3;j++)rect(-9+j*6,-4,4,4,'#417044');oval(11,0,4,3,skin);rect(12,-1,1,1,ink);
    line(4,2,1,7+sway,shine,3);line(-9,0,-14,-3+sway,skin,3);return
   }
   if(i===3){
    for(let k=0;k<9;k++)rect(-11+k,-5-k,3,7+k,back);
    line(10,-2,29,-4,shine);line(-16,0,-22,-9+sway,back,2);line(-16,0,-21,7+sway,back,2)
   }else{
    for(let k=0;k<6;k++)rect(-14+k,sway-5+k,1,11-k*2,back);
    rect(-4,-6,5,4,back)
   }
   oval(-1,0,i===3?16:10,i===3?4:5,back);oval(1,1,i===3?14:9,3,skin);rect(-4,2,12,2,shine);
   if(i===1||i===3)for(let n=0;n<4;n++)rect(-7+n*3,-3,1,3,shine);
   rect(6,-2,3,3,shine);rect(7,-2,2,2,ink);line(0,0,-4,3+sway*.5,back,2)
  })
 }
 function catchPic(el,i){
  c=el.getContext('2d');fish(i,80,31,1,i===3?2.5:4,0);c=ctx
 }
 function render(g,t){
  const w=Math.max(282,Math.round(H*sea.clientWidth/Math.max(1,sea.clientHeight)));
  if(w!==W||!cache){W=sea.width=w;sea.height=H;key=''}
  c=ctx;c.imageSmoothingEnabled=false;
  const stamp=[W,g.zone,g.reef<50,g.casts,g.day,g.access,g.storm].join();
  if(key!==stamp){coast(g);key=stamp}
  c.drawImage(cache,0,0);
  for(let k=0;k<6;k++){
   let x=(t*6+W*.52+k*17)%(W+80)-20,y=29+Math.sin(t*.6+k)*4+k%3*6;
   let z=Math.round(Math.sin(t*4+k)*2);line(x-3,y-z,x,y,ink);line(x,y,x+3,y-z,ink)
  }
  for(let i=0;i<4;i++){
   let x=(((i+1)*W*.258+t*(i%2?2:-2)+W*2)%(W+80))-24,y=111+i*3+Math.sin(t*2+i);
   rect(x-11,y,20,2,'#542c32');rect(x-9,y+2,16,1,red);
   if(i%2){rect(x,y-14,1,14,ink);for(let k=0;k<12;k++)rect(x-k*.69,y-13+k,k*.64,1,paper)}
   else rect(x-5,y-4,9,4,'#d3ac77')
  }
  if(g.zone===1)for(let i=0;i<4;i++){let x=W*(.12+i*.28),y=Y-2+Math.sin(t*2+i);rect(x,y-19,1,20,paper);rect(x,y-19,8,4,red);oval(x,y,5,3,gold)}
  const bx=boat(g,t);
  for(let i=0;i<W;i+=3){const y=Y+Math.sin(i*.066+t*2.4)*1.1+Math.sin(i*.27-t*3);rect(i,y,4,1,paper);if(i%9===0)rect(i,y+3,5,1,'#82f2dc')}
  for(let j=0;j<W*.19;j++){let x=(j*93+t*5+Math.sin(t+j)*6)%W,y=128+(j*47%17);rect(x,y,j%11+2,1,'#ffeec771')}
  if(g.phase==='travel'){
   for(let j=0;j<27;j++)rect(bx-29-(j*17+t*125)%83,Y-2+Math.sin(t*9+j)*3,6,2,'#e2fff1')
  }
  for(let i=0;i<30;i++){
   const x=(i*91+Math.sin(t+i)*7)%W,y=Y+3+((i*317+160-t*(6+i%7))%155+155)%155;
   rect(x,y,1,1,'#cef6e59e');if(i%3===0)rect(x-1,y-2,2,1,'#cef6e56e')
  }
  for(const f of g.fish){
   if(f===g.hook)continue;
   fish(f.kind,f.x*W,Y+f.y,f.dir,f.size,t*5+f.p)
  }
  if(g.zone<2){
   const x=((t*8+W*.71)%(W+48))-22,y=Y+85+Math.sin(t*.9)*6;
   g.turtle={x:x/W,y:y-Y};
   fish(4,x,y,1,1.2,t*2);
   if(g.phase==='idle'||g.phase==='power'){
    if(g.zone===1||Math.abs(g.turtle.x-(.34+.58*g.power))<.075){
     const left=Math.round(Math.min(W-75,Math.max(4,x-36)));
     rect(left,y-25,71,11,'#09243a');c.fillStyle=gold;c.font='bold 7px monospace';c.fillText('PROTECTED',left+16,y-17)
    }
   }
  }
  if(g.storm){
   for(let i=0;i<52;i++){const x=i*313%W,y=(t*118+43*i)%Y;line(x,y,x-3,y+8,'#e6f0f27d')}
  }
  const v=g.tip;
  if(g.phase==='power'||(g.phase==='idle'&&g.zone!==1)){
   let tx=(.34+.58*g.power)*W,ty=Y-3;
   if(g.phase==='power')for(let i=0;i<15;i++){
    const u=i/15;rect(v.x+(tx-v.x)*u,v.y+(ty-v.y)*u-130*u*(1-u),2,2,paper)
   }
   if(g.phase==='power'||g.showAim){
    for(let i=0;i<6;i++)rect(tx,Y+i*12,1,3,'#ffffcba2');
    rect(tx-8,ty,16,2,ink);rect(tx-6,ty,12,1,gold);
    rect(tx-2,ty-6,5,6,red);rect(tx-2,ty-4,5,2,paper)
   }
  }
  if(['flying','sink','wait','bite','fight'].includes(g.phase)){
   let x=g.lure.x*W,y=g.lure.y+Y,col=g.strain>.76?'#ff844f':'#fff7ca';
   if(g.phase==='flying'){const u=g.flight;x=v.x+(x-v.x)*u;y=v.y+(Y-v.y)*u-130*u*(1-u)}
   const fl=y>=Y?Y+Math.sin(t*7)*1.7:y;
   line(v.x,v.y,x,fl,col);if(y>=Y)line(x,fl,x,y,'#ffffcfce');
   rect(x-2,fl-5,5,8,'#ec4728');rect(x-2,fl-2,5,2,paper);
   if(g.hook)fish(g.hook.kind,x+8*g.hook.size,y,-1,g.hook.size,t*11);
   else{rect(x-2,y-1,5,4,gold);rect(x-1,y,2,2,red)}
   if(g.phase==='bite'){rect(x-3,fl-29,7,13,gold);rect(x-3,fl-14,7,5,gold)}
  }
  for(let p of g.spray)rect(p.x*W,Y+p.y,2,2,paper);
  if(g.phase==='incident'){let k=g.travel;rect(0,0,W,H,'rgba(9,22,35,'+Math.min(.96,k*.72)+')');if(g.animate)for(let i=0;i<3;i++)line(W*k-78,50+i*3,W*k,41+i*3,'#dadbd687',2)}
 }
 return {drawFace,render,catchPic}
})();
