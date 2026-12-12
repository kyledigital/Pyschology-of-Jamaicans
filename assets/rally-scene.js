// A fictional island road. The landscape is painted once per resize.
// Every lane, road mark, patrol and obstacle shares the same ground projection.
window.makeRallyScene=(canvas,rough)=>{
 const main=canvas.getContext('2d',{alpha:false}), layer=document.createElement('canvas');
 let c=main,W,H,dpr,sky,depth,mid,half,hero,curve,phase;
 const ink='#21192f',cream='#fff4c5',gold='#ffc738',red='#ee483e',mint='#76f3bd';
 const {sin,cos,PI}=Math;
 function box(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
 function oval(x,y,a,b,f){
  c.beginPath();c.ellipse(x,y,a,b,0,0,PI*2);c.fillStyle=f;c.fill()
 }
 function poly(f,...pts){
  c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
  c.closePath(); c.fillStyle=f;c.fill()
 }
 function line(x,y,X,Y,w,f){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=f;c.stroke()}
 function label(msg,x,y,h,f){c.fillStyle=f;c.font='900 '+h+'px ANHead, sans-serif';c.textAlign='center';c.fillText(msg,x,y)}
 function grad(y,b,...colors){const g=c.createLinearGradient(0,y,0,b);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 function setup(w,h,r){
  W=w;H=h;mid=w/2;dpr=r; sky=H*(W<H?.44:.405);depth=(H*.826-sky);
  half=Math.min(W*.46,H*.66);
  hero=Math.min(half*.486, H*.31);
  layer.width=canvas.width=Math.round(W*r);layer.height=canvas.height=Math.round(H*r);
  c=layer.getContext('2d');c.scale(r,r);
  box(0,0,W,sky+1,rough?grad(0,sky,'#13769a','#55cfdb','#ffeeb3'):grad(0,sky,'#884572','#ef7462','#ffce70','#fff2b7'));
  const sun=Math.min(W*.122,sky*.287),sx=mid+Math.min(W*.34,H*.58),sy=sky*.59;
  oval(sx,sy,sun*1.23,sun*1.23,'#ffe77739');oval(sx,sy,sun,sun,rough?cream:'#fff49a');
  for(let j=1;j<8;j++)box(sx-sun,sy+sun*j*.115,sun*2,j*sun*.009,rough?'#9de6df':'#ffc16c');
  for(let j=0;j<10;j++){
   let x=W*((j*.413)%1),y=sky*(.12+.48*((j*.631)%1)),u=Math.min(W,H)*(.02+(j%4)*.008);
   oval(x,y,u*2.2,u*.29,'#fff6d192');oval(x-u*.7,y-u*.2,u*.9,u*.48,'#fff6d1aa');
   box(x-u*3,y+u*.45,u*3,u*.058,'#fff5caab')
  }
  for(let j=0;j<4;j++){
   let y0=0;
   for(let i=0;i<=200;i++){
    const x=W*i/200,a=Math.abs(i-104)/105;
    const y=sky*(.90+j*.032-(.32-.036*j)*a+sin(i*.127+j)*.042+sin(i*.28-j)*.017+.007*cos(i*3));
    const f=(rough?['#689fa0','#427e82','#265968','#1c464b']:['#b46070','#884462','#523653','#303247'])[j];
    if(i)poly(f,x-W/200-1,sky,x-W/200-1,y0,x,y,x,sky+1);
    y0=y;
    if(i%3===0&&j===1&&a>.24)poly('#ffffff18',x,y,x+W*.035,y+sky*.08,x+W*.014,y+sky*.063);
    if(j===2&&i%2===1&&a>.25){
     const u=1.35+cos(76*i)*.44;
     box(x,y-4*u,8*u,5*u,[cream,'#f5a477','#fabf62','#f7cec9'][i%4]);
     poly(ink,x-2*u,y-4*u,x+3*u,y-7*u,x+10*u,y-4*u);
     box(x+2*u,y-3*u,2*u,2*u,ink)
    }
   }
  }
  poly(rough?'#4796a0':'#f69772',W*.42,sky*.967,W*.58,sky*.967,W*.77,sky+1,W*.25,sky+1);
  for(let i=0;i<46;i++)box(W*(.41+.18*((i*.473)%1)),sky*(.97+.03*((i*.31)%1)),W*.01,.6,cream);
  box(0,sky,W,H-sky,rough?grad(sky,H,'#82a446','#547846','#1d5650'):grad(sky,H,'#dda958','#ad583c','#592e45'));
  for(let i=0;i<100;i++){
   const u=i%17+2,x=W*((i*.3731)%1),y=sky+H*.018*sin(i*.117);
   oval(x,y,u,u*.53,rough?'#23564a':'#53444e')
  }
  for(const j of [-1,1]){
   for(let i=0;i<54;i++){
    const p=((i*31)%53)/56;
    let x=mid+j*(p*(W*.88)+half*.12),y=sky+depth*(p*.6);
    poly(i%2?'#ffe6874a':'#33284825',x,y,x+j*W*.24*p,y+H*.06*p,x+j*W*.34*p,y+H*.066*p)
   }
  }
  c=main;c.setTransform(r,0,0,r,0,0);
 }
 function palm(x,y,u,side){
  c.save();c.translate(x,y);c.scale(u*side,u);
  poly(ink,-5,0,4,0,14,-120,8,-120);
  line(0,-4,11,-112,2,'#9d785a');
  c.translate(10,-115);
  for(let j=0;j<9;j++){
   c.save();c.rotate(-.48+j*.48);const a=49+cos(34*j)*11;
   const f=j%2?'#115056':'#153444';
   poly(f,0,0,a*.27,-15,a*.52,-16,a*.78,-11,a,2,a*.8,-3,a*.69,-9,a*.72,-3,a*.43,-7,a*.35,-10,a*.37,-6);
   line(0,-1,a*.57,-13,1.45,j%2?'#429365':'#33786a');c.restore()
  }
  oval(-3,2,4,5,ink);oval(5,1,5,5,ink);c.restore()
 }
 function hut(x,y,u,k){
  c.save();c.translate(x,y);c.scale(u,u);box(-46,-35,96,35,ink);
  box(-44,-33,91,31,[gold,'#fd9072','#3fc1af'][Math.abs(k)%3]);box(-32,-27,21,25,ink);
  box(3,-26,32,14,'#331d38');box(6,-24,26,7,'#7fb59c');box(16,-26,3,14,ink);
  poly(ink,-55,-33,-30,-55,26,-55,55,-33);poly('#cb4536',-50,-36,-29,-52,25,-52,48,-36);
  for(let i=-3;i<4;i++)line(i*7,-52,i*12,-36,1.5,'#fb8d59');
  c.restore()
 }
 const project=z=>23/(23+z);
 const centre=p=>mid+curve*(1-p)*(1-p);
 const yAt=p=>sky+p*depth;
 function ribbon(pa,pb,l,r,col){
  const x=centre(pa),X=centre(pb),a=half*pa,b=half*pb;
  poly(col,x+a*l,yAt(pa),x+a*r,yAt(pa),X+b*r,yAt(pb)+.55,X+b*l,yAt(pb)+.55)
 }
 function drawRoad(dist){
  const bottom=(H-sky)/depth+.05;
  for(let i=0;i<28;i++){
   const p=bottom*i/28,q=bottom*(i+1)/28;
   ribbon(p,q,-1.13,1.13,rough?'#c98a50':'#653a55');
   ribbon(p,q,-1,1,rough?'#495064':'#48415b');
   for(let j of [-1,1]){
    ribbon(p,q,j*.94,j*.99,'#ffe1a4');
    ribbon(p,q,j*.89,j*.92,'#342e4a')
   }
  }
  for(let i=0;i<90;i++){
   const z=i*3.5-(dist%7)-10;
   const p=project(z),q=project(z+3.5);
   const tone=(i%2)===0;
   if(tone)ribbon(q,p,-.99,.99,'#120c2712');
   for(const j of [-1,1]){
    ribbon(q,p,j*1,j*1.075,tone?'#d45745':'#ffefc0');
    if(tone)ribbon(q,p,j*.298,j*.321,'#ffe8b4')
   }
  }
  for(let i=0;i<70;i++){
   let z=(i*5.67+390-dist%390)%390-7,p=project(z),v=sin(i*23.42)*.89;
   line(centre(p)+v*half*p,yAt(p),centre(p)+v*half*p*1.036,yAt(p*1.036),p*1.1,'#ffdf9d3b')
  }
 }
 function verges(dist){
  for(let side of [-1,1]){
   let prior;
   for(let j=32;j>=0;j--){
    const z=j*9-((dist+side*5+18)%9),p=project(z),x=centre(p)+side*half*p*1.28,y=yAt(p),u=half*p/160;
    const n=Math.abs(j+Math.floor((dist+side*5+18)/9)+side*5);
    if(p<1.6){
     if(n%4===1&&(rough||n%7<3))hut(x+side*u*53,y,u,n);
     if(!rough&&n%6===0)hut(x+side*u*112,y-u*22,u*.86,n);
     if(n%5===3) {
      const X=x+side*8*u;
      line(X,y,X,y-157*u,4*u,ink);line(X-17*u,y-149*u,X+17*u,y-149*u,3*u,ink);
      if(prior){
       for(let a of [-1,1]){
        c.beginPath();c.moveTo(X+a*14*u,y-149*u);c.quadraticCurveTo((X+prior.x)*.5,(y+prior.y)*.5-50*(u+prior.u),prior.x+a*14*prior.u,prior.y-149*prior.u);c.strokeStyle=ink;c.lineWidth=Math.min(2,u*2);c.stroke()
       }
      }
      prior={x:X,y,u}
     }else if(n%2===0)palm(x+side*u*18,y,u*(rough?1.37:1.54)*(1+sin(n*17)*.14),-side);
     oval(x+side*u*35,y-6*u,43*u,12*u,ink);
     for(let k=0;k<6;k++)oval(x+side*(5+11*k)*u,y-(6+5*sin(k*18))*u,10*u,(10+3*cos(k*10))*u,k%2?'#287855':'#12504c');
     box(x-2*u,y-16*u,4*u,16*u,cream);box(x-2*u,y-14*u,4*u,5*u,red)
    }
   }
  }
 }
 function obstacle(p,lane,repair,t){
  const x=centre(p)+half*.618*p*lane,y=yAt(p),u=half*p/160;
  c.save();c.translate(x,y);c.scale(u,u);
  if(!repair){
   oval(0,0,40,13,'#251726');
   poly('#f5b34c',-43,0,-37,-8,-18,-11,-9,-16,11,-13,20,-15,39,-6,43,1,29,9,14,13,-5,11,-17,14,-33,8);
   poly('#151228',-39,0,-34,-6,-17,-9,-9,-13,11,-10,20,-12,36,-5,39,0,27,7,14,10,-4,8,-17,11,-32,6);
   poly('#975041',-39,0,-31,-6,-8,-11,19,-10,35,-4,20,-5,6,-2,-10,-5);
   line(-25,0,-12,4,3,'#7e6174');line(2,5,17,3,2,'#65485b');
   poly(ink,40,2,51,-2,47,2,53,9);poly(ink,-22,11,-30,15,-27,22,-25,16,-13,11)
  }else{
   oval(0,2,21,5,'#20172f66');c.translate(0,-21+3*sin(5*t));
   oval(0,0,20,20,ink);oval(0,0,17,17,mint);oval(0,0,14,14,'#0b595a');
   c.rotate(.71);line(0,9,0,-6,5,cream);oval(0,-6,6,6,cream);box(-3,-13,6,6,'#0b595a');oval(0,8,4,4,cream);oval(0,8,1.5,1.5,ink)
  }
  c.restore()
 }
 function patrol(p,item,t){
  const x=centre(p),y=yAt(p),u=half*p/160;
  if(item.gate){
   c.save();c.translate(x,y);c.scale(u,u);
   for(const i of [-1,1]){
    box(i*135-27,-94,54,94,ink);box(i*135-24,-90,48,76,'#d69a60');box(i*135-21,-74,42,37,ink);box(i*135-18,-71,36,27,'#4b8c91');
    box(i*135-32,-18,64,18,ink);
    for(let k=-2;k<=2;k++)poly(gold,i*135+12*k-7,-16,i*135+12*k,-16,i*135+12*k+7,-2,i*135+12*k,-2)
   }
   box(-182,-127,364,44,ink);box(-179,-124,358,35,'#17605e');box(-182,-90,364,6,gold);
   label('TOLL  •  J$50',0,-97,30,cream);for(let side of [-1,1])oval(84*side,-108,8,8,mint);
   c.restore()
  }else{
   window.rallyCar(c,x-half*p*.69,y,half*p*.48,0,false,true,t)
  }
  let sx=x+half*p*(item.gate?.48:.77),sy=y-55*u;
  box(sx-2*u,sy,4*u,55*u,ink);oval(sx,sy,25*u,25*u,ink);oval(sx,sy,23*u,23*u,red);oval(sx,sy,18*u,18*u,cream);label(item.limit,sx,sy+10*u,29*u,ink)
 }
 return (s,t,motion)=>{
  const {clientWidth:w,clientHeight:h}=canvas,r=Math.min(2,window.devicePixelRatio||1,1800/w);
  if(W!==w||H!==h||r!==dpr)setup(w,h,r);
  const racing=s.state==='play'||s.state==='pause',idle=s.state==='ready';
  const dist=racing?s.dist:idle?t*6:0;
  phase=motion?t:0;
  curve=motion?Math.sin(dist/59)*half*.35:0;
  const shake=motion&&s.hit>0?sin(t*91)*5*s.hit:0;
  c.save();c.translate(shake,0);
  c.drawImage(layer,0,0,W,H);
  drawRoad(dist);verges(dist);
  if(racing){
   for(let i=Math.min(s.items.length-1,s.index+3);i>=s.index;i--){
    const item=s.items[i],z=item.z-dist;if(z>180)continue;
    const p=project(z);
    if(rough){for(const lane of item.bad)obstacle(p,lane,false,t);if(item.repair!=null)obstacle(p,item.repair,true,t)}
    else patrol(p,item,phase)
   }
  }else if(!rough)patrol(.61,{gate:false,limit:70},phase);
  else{obstacle(.69,-1,false,t);obstacle(.77,1,true,t)}
  const x=mid+(racing?half*.618*s.x:0),y=sky+depth+(idle?H*.02:0)+(motion?sin(t*13)*.68:0);
  const size=racing?hero:Math.min(H*.318,half*.73);
  if(racing&&!rough&&s.hit>0&&motion){
   const strength=s.hit*1.45;
   const warning=c.createLinearGradient(0,0,W,0);
   warning.addColorStop(0,'rgba(242,53,44,'+strength+')');warning.addColorStop(.26,'transparent');
   warning.addColorStop(.74,'transparent');warning.addColorStop(1,'rgba(45,139,248,'+strength+')');
   box(0,0,W,H,warning)
  }
  if(s.glow>0&&racing)oval(x,y-size*.04,size*.61,size*.115,'#75ffc999');
  window.rallyCar(c,x,y,size,racing?s.steer:0,s.brake,false,t,rough?1:0);
  c.restore();
 }
};
