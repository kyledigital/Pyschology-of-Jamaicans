// Painted side-scroller. The crowd and hills are cached independently of the track.
window.relayScene=(canvas)=>{
 const live=canvas.getContext('2d',{alpha:false}),H=342;
 const ink='#26182f',paper='#fff3cb',gold='#ffcb37',mint='#79eadc',pink='#fb6296';
 let c=live,W=0,back,stands;
 const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const oval=(x,y,w,h,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()};
 const circle=(x,y,r,col)=>oval(x,y,r,r,col);
 const path=(a,col,stroke=0)=>{
  c.beginPath();c.moveTo(a[0],a[1]);for(let j=2;j<a.length;j+=2)c.lineTo(a[j],a[j+1]);
  if(stroke){c.lineWidth=stroke;c.lineCap='round';c.lineJoin='round';c.strokeStyle=col;c.stroke()}
  else{c.fillStyle=col;c.fill()}
 };
 const layer=(w,h)=>{const el=document.createElement('canvas');el.width=w;el.height=h;c=el.getContext('2d');return el};
 function paint(){
  back=layer(W,H);
  const sky=c.createLinearGradient(0,0,0,153);sky.addColorStop(0,'#4776a4');sky.addColorStop(.42,'#ffa276');sky.addColorStop(1,'#ffd76e');r(0,0,W,H,sky);
  const sunX=Math.min(W-77,W*.724);circle(sunX,74,50,'#ffe489');circle(sunX,74,44,'#fff4c3');
  for(let i=0;i<12;i++){
   let x=(i*.331*W+i*i*5)%W,y=19+(i*137)%73;
   oval(x,y,32,2,'#ffe2bcab');oval(x+6,y-3,13,4,'#ffe2bcab')
  }
  for(let i=0;i<3;i++){
   let a=[-4,185];
   for(let x=-6;x<W+12;x+=8)a.push(x,101+23*i+Math.sin(x*.018+i)*17+Math.sin(x*.05+i)*5+Math.sin(x*.11)*3);
   path([...a,W+15,181],['#9e6073','#5c486e','#393047'][i]);
   for(let j=0;j<W/9;j++){
    let x=j*9+i*3,y=119+23*i+Math.sin(x*.018+i)*15+Math.sin(x*.05+i)*5;
    r(x,y,4,2,j%5?gold:paper)
   }
  }
  for(let i=0;i<2;i++){
   const x=i?W-49:56;
   r(x-2,65,5,95,ink);r(x-26,49,53,25,ink);r(x-30,72,60,3,ink);
   for(let j=0;j<12;j++){const u=x-20+j%6*8,v=56+Math.floor(j/6)*10;circle(u,v,3.5,paper);circle(u,v,8,'#fff8b42d')}
  }
  r(0,172,W,25,'#1e895f');
  for(let i=0;i<3;i++){
   const y=[192,234,282][i];r(0,y,W,72,['#bf413c','#dd553f','#f37847'][i]);r(0,y,W,2,paper);
   r(0,y+3,W,2,'#8f372c')
  }
  r(0,339,W,3,paper);
  stands=layer(550,180);
  r(0,139,550,34,'#482d49');
  for(let i=0;i<3;i++){
   r(0,130+i*10,550,12,'#492945');
   for(let j=0;j<50;j++){
    const x=j*11+i%2*5,y=129+i*10+Math.sin(j*4)*1.8;
    circle(x,y,3.2,j%2?'#8a4132':'#372137');
    const jersey=[ink,paper,gold,mint,pink,'#ea5534'][(j*j+i*j+3*j+i)%6];
    if((i+j)%5===0)path([x-6,y-1,x,y+7,x+6,y-3],jersey,2);
    oval(x,y+8,5,6,jersey)
   }
  }
  for(let i=0;i<4;i++){
   let x=i*138+17,y=104+i%2*9;
   r(x,y,2,38,ink);path([x+2,y,x+28,y+5,x+2,y+12],[gold,pink,mint,paper][i])
  }
  for(let i=0;i<5;i++){
   r(i*110,155,110,21,i%2?'#116458':ink);
   c.font='bold 12px monospace';c.fillStyle=i%2?paper:gold;c.textAlign='center';c.fillText(['KINGSTON','GO YARD!','TRACK CLUB','RUN FAST','ONE TEAM'][i],55+i*110,170)
  }
  c=live;
 }
 function figure(x,ground,t,s,kit,stage,hold,give,receive){
  const stride=Math.sin(t),hop=stage?Math.pow(stride,2)*4:0;
  const skin=['#a24b35','#75362a','#bd6041','#70342a'][stage%4],shade='#693026';
  oval(x,ground,36*s,5.4*s,'#5b1e426b');
  c.save();c.translate(x,ground-(43+hop)*s);c.scale(s,s);
  // Each leg uses a hip angle and a delayed shin swing. Arms swing against the legs.
  function leg(sign){
   const u=t+(sign<0?Math.PI:0),theta=stage?.88*Math.sin(u)+.32:.25*sign;
   const kx=22*Math.sin(theta),ky=22*Math.cos(theta);
   const ankle=stage?theta-.62-.7*Math.max(0,-Math.cos(u))-.18*Math.sin(u):theta;
   let fx=kx+20*Math.sin(ankle),fy=ky+20*Math.cos(ankle);
   const l=[0,0,kx,ky,fx,fy];path(l,ink,10);path(l,sign===1?skin:shade,6);
   path([0,0,kx*.67,ky*.67],ink,13);path([kx*.65,ky*.65,kx*.74,ky*.74],kit,3);
   path([fx-3,fy,fx+7,fy+(stage&&fx<-8?6:0)],ink,7);
   path([fx-2,fy,fx+7,fy+(stage&&fx<-8?6:0)],kit===gold?mint:paper,4)
  }
  function arm(sign){
   const ang=stage?-.94*stride*sign-.25:sign*.32;
   const ex=9+16*Math.sin(ang),ey=-23+16*Math.cos(ang);
   let hx=ex+15*Math.sin(ang+1.7),hy=ey+15*Math.cos(ang+1.7),l=[10,-23,ex,ey,hx,hy];
   if(give&&sign===1){hx=39;hy=-17;l=[10,-23,22,-16,hx,hy]}
   if(receive&&sign===-1){hx=-22;hy=-17;l=[10,-23,-6,-16,hx,hy]}
   path(l,ink,9);path(l,sign===1?skin:shade,5.6);
   if(sign===1&&hold){
    path([hx-2,hy+6,hx+8,hy-15],ink,7);path([hx-2,hy+6,hx+8,hy-15],paper,4)
   }
   circle(hx,hy,4.1,ink);circle(hx,hy,3.3,skin)
  }
  leg(-1);arm(-1);
  path([1,-25,16,-30,19,-18,8,2,-8,2],ink);path([3,-24,15,-27,17,-18,6,0,-6,0],kit);
  path([0,-17,12,-4,8,-1,-2,-10],ink);r(10,-33,7,9,skin);
  circle(15,-37,11,ink);circle(16,-36,8.5,skin);
  path([7,-35,4,-44,12,-50,23,-48,27,-42,13,-40,11,-33],ink);
  if(stage%2===0){circle(6,-46,6,ink);circle(1,-43,4,ink)}
  path([20,-38,25,-33,19,-33],skin);circle(21,-37,1.35,ink);path([7,-43,24,-44],kit,2.7);
  leg(1);arm(1);c.restore()
 }
 function draw(s,motion){
  const width=Math.max(290,Math.ceil(H*canvas.clientWidth/canvas.clientHeight));
  if(W!==width||!back){W=width;canvas.width=W*2;canvas.height=H*2;live.scale(2,2);paint()}
  c.drawImage(back,0,0);
  const anchor=W*.36,unit=Math.min(24,W/20),camera=s.pos*unit-anchor;
  const offset=motion?(s.pos*unit*.38)%550:0;
  for(let x=-offset;x<W;x+=550)c.drawImage(stands,x,0);
  if(motion)for(let x=-(camera%60)-70;x<W;x+=60){
   path([x+30,192,x,340],'#9c3d365c',1);
   r(x+7,315,7,2,'#ffe8aaab');r(x+24,208,5,2,'#ffe8aaab')
  }
  for(let i=0;i<5;i++){
   const x=i*60*unit-camera;if(x<-30||x>W+unit*12+10)continue;
   if(i===4){
    for(let j=0;j<29;j++)for(let k=0;k<4;k++)r(x-j*4.6+k*5+119,j*5+193,6,5,(Math.floor(j/2)+Math.floor(k/2))%2?ink:paper)
   }else{
    if(i)r(x-12*unit,285,12*unit,53,'#ffe86657');
    path([x+122,192,x-13,339],paper,4);
    if(i)path([x-12*unit+4,285,x-12*unit-6,339],gold,3)
   }
  }
  const going=s.started&&motion,pre=motion&&!s.started?Math.sin(performance.now()/250):0;
  const rival=(pos,y,kit,n,scale)=>{
   const x=(pos-s.pos)*unit+anchor+(325-y)*.92;
   if(x>-60&&x<W+60)figure(x,y,going?pos*1.33+n:1.25+pre*.14,scale,kit,n,true,false,false);
   else{const px=x>W+60?W-13:13;circle(px,y-15,9,ink);circle(px,y-15,6,kit)}
  };
  rival(s.rivals[0],226,pink,2,.84);rival(s.rivals[1],273,mint,3,.93);
  const x2=anchor+62+Math.max(0,s.rem-6)*unit*.75,exchange=s.leg<4&&s.rem<22&&motion;
  const handed=exchange&&s.passed&&s.rem<=2.5;
  if(exchange)figure(x2,325,s.pos*1.37,1,gold,s.leg+1,handed,false,s.rem<8&&!handed);
  if(s.tail>0&&motion)figure(anchor-(1-s.tail)*W*.56,325,s.pos*1.37,1,gold,s.leg-1,false,false,false);
  figure(anchor+(motion?62*s.tail*s.tail:0),325,going?s.pos*1.37:1.5+pre*.16,1,gold,s.leg,!handed,exchange&&s.rem<8&&!handed,false);
  if(!s.started){
   c.font='bold 14px monospace';c.textAlign='center';c.fillStyle=ink;r(anchor-65,257,40,19,ink);c.fillStyle=gold;c.fillText('YOU',anchor-45,271)
  }
 }
 return draw
};
