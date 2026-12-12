// Project the two carriageways, roadside details and traffic through the same bends.
window.makeTollScene=canvas=>{
 const main=canvas.getContext('2d',{alpha:false}),layer=document.createElement('canvas'),blur=document.createElement('canvas');
 let c=main,W,H,dpr,sky,depth,mid,half,hero,curve,phase,course,dip,ax,van;
 const ink='#161631',cream='#fff6cb',gold='#ffcc36',red='#ee493e',mint='#76f3bd';
 const {sin,cos,PI,abs,min,max}=Math,cap=(a,b=0,d=1)=>min(d,max(b,a));
 function box(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
 function oval(x,y,a,b,f){c.beginPath();c.ellipse(x,y,a,b,0,0,PI*2);c.fillStyle=f;c.fill()}
 function poly(f,...pts){c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fillStyle=f;c.fill()}
 function line(x,y,X,Y,w,f){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=f;c.stroke()}
 function label(msg,x,y,h,f,span){c.fillStyle=f;c.font='900 '+h+'px ANHead, sans-serif';c.textAlign='center';c.fillText(msg,x,y,span||1000)}
 function grad(y,b,...colors){const g=c.createLinearGradient(0,y,0,b);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 function setup(w,h,r,key){
  W=w;H=h;mid=w/2;dpr=r;course=key;
  sky=H*(W<H?.48:.43);depth=H*.814-sky;half=min(W*.455,H*.739);hero=min(half*.536,H*.295);
  layer.width=canvas.width=Math.round(W*r);layer.height=canvas.height=Math.round(H*r);
  blur.width=Math.round(W*.55);blur.height=Math.round(H*.55);
  const bay=key==='t2',field=key==='t1';
  c=layer.getContext('2d');c.scale(r,r);
  const colors=bay?['#362665','#b55983','#ff9876','#ffdd93']:field?['#b34954','#ff8b46','#ffc763','#fff4bc']:['#167aaa','#38b8cf','#ffe291','#fff3b6'];
  box(0,0,W,sky+2,grad(0,sky,...colors));
  const sun=min(W*.117,sky*.26),sx=mid+min(W*.33,H*.53),sy=sky*(bay?.64:.45);
  oval(sx,sy,sun*1.32,sun*1.32,'#ffeb7027');oval(sx,sy,sun*1.1,sun*1.1,'#fff47047');oval(sx,sy,sun,sun,'#fff695');
  for(let j=1;j<9;j++)box(sx-sun,sy+sun*j*.105,sun*2,j*sun*.009,colors[2]);
  for(let i=0;i<16;i++){
   const x=W*((i*.413)%1),y=sky*(.045+.74*((i*.631)%1)),u=min(W,H)*(.009+(i%4)*.011);
   oval(x,y,u*2.8,u*.23,'#fff3d899');oval(x-u*.7,y-u*.21,u*.9,u*.48,'#fff6d1bb');box(x-u*3,y+u*.38,u*3,u*.06,'#fffad4cc')
  }
  const hills=bay?['#ba586f','#874372','#403062','#29244b']:field?['#ce6261','#a74958','#73335a','#552941']:['#70aaa8','#337f88','#125667','#163842'];
  for(let j=0;j<4;j++){
   let old;
   for(let i=0;i<=320;i++){
    const x=W*i/320,a=abs(i-157)/160;
    const lift=(bay?.12:field?.28:.48)*(.21+.79*abs(sin(a*1.64+j*.09)))*(1-j*.13);
    const y=sky*(.935+j*.024-lift+sin(i*.056+j*5)*(bay?.024:.058)+sin(i*.11-j)*.022+cos(i*.64)*.006+sin(i*3)*.006);
    if(i)poly(hills[j],x-W/320-.5,sky,x-W/320-.5,old,x,y,x,sky+2);
    old=y;
    if(i%6===0&&j<3)poly('#ffffbf20',x,y,x+W*.05,y+sky*.126,x+W*.02,y+sky*.073);
    if(j>=2&&i%2===1&&a>.16&&sin(i*.21+j)+sin(i*55.4)>.67){
     const u=(.58+cos(76*i)*.25)*min(1.9,W/420);
     box(x,y-4*u,9*u,5*u,[cream,'#ffd7b0','#fea664','#f7cec9'][i%4]);
     poly(ink,x-2*u,y-4*u,x+3*u,y-7*u,x+10*u,y-4*u);box(x+2*u,y-3*u,2*u,2*u,ink)
    }
   }
  }
  if(bay){
   box(0,sky*.957,W,H,grad(sky,H,'#ffac81','#986279','#275687','#152c5c'));
   for(let k=0;k<220;k++){
    const y=sky*.962+k*k*.006;box(W*((k*.36174)%1),y,5+k*.169,1+k*.004,k%2?'#fff29a7c':'#5a357488')
   }
   for(let k=0;k<6;k++){
    const x=W*(k<3?.032+.072*k: .74+.089*(k-3)),y=sky*.962,u=min(H*.00158,W*.0021);
    box(x-13*u,y-8*u,35*u,9*u,ink);
    for(let a of [-1,1])line(x+a*7*u,y,x+a*2*u,y-42*u,u*2.6,ink);
    line(x,y-42*u,x+35*u,y-21*u,u,ink);line(x-14*u,y-21*u,x+37*u,y-21*u,3*u,ink);
    box(x+28*u,y-22*u,1*u,12*u,ink);box(x+27*u,y-22*u,3*u,3*u,gold)
   }
  }else{
   box(0,sky,W,H-sky,field?grad(sky,H,'#ffc245','#b56726','#75373a'):grad(sky,H,'#9cb841','#4f9943','#064141'));
   for(let i=0;i<126;i++){
    const x=W*((i*.443)%1),u=1+8*(1+sin(i*1.27));oval(x,sky+u*.46,u,u*.83,field?'#a65836':'#275d4c')
   }
   for(let j of [-1,1])for(let i=0;i<42;i++){
    const q=(i+1)/39;poly(i%2?'#ffeb7339':'#331c4a26',mid+j*W*.08,sky,mid+j*W*.7,sky+H*q*.63,mid+j*W*.7,sky+H*(q+.012)*.63)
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

 const proj=z=>ax/(ax+z),cy=p=>sky+depth*p+dip*p*max(0,1-p),cx=p=>mid+(1-p)*(curve*(1-p)+van);
 function strip(a,b,l,r,col,h=0,k=h){
  const x=cx(a),y=cy(a),X=cx(b),Y=cy(b),u=half*a,U=half*b;
  poly(col,x+u*l,y-h*u,x+u*r,y-k*u,X+U*r,Y-k*U+.6,X+U*l,Y-h*U+.6)
 }
 function asphalt(dist){
  const bottom=2.08;
  for(let i=0;i<26;i++){
   const p=i*bottom/26,q=p+bottom/26;
   strip(p,q,-1.54,2.61,'#252839');strip(p,q,-1.38,2.5,'#454357');
   for(const x of [-1.24,.42,.87,2.41])strip(p,q,x,x+.022,x===.42||x===.87?gold:cream);
   for(const x of [-.13,.13])strip(p,q,x-.035,x+.052,'#15102b27');
   strip(p,q,.53,.82,'#232139');strip(p,q,.52,.64,'#6c6170',0,.11);strip(p,q,.64,.79,'#ffdeb6',.11);
   strip(p,q,-1.54,-1.47,'#362b49',.16,0);strip(p,q,-1.64,-1.53,'#eee2ce',.16);
  }
  for(let i=45;i>=0;i--){
   const z=i*6-(dist%6)-6;
   if(z< -ax*.52)continue;
   const a=proj(z+2.86),b=proj(z);
   strip(a,b,-1.35,.45,'#1b102708');
   for(const j of [-.407,1.65])strip(a,b,j,j+.037,cream);
   strip(a,b,.64,.79,'#ad7661',.11);
   strip(a,b,-1.64,-1.53,'#b97d5a',.16);
   strip(proj(z+.3),b,.53,.575,gold,0,.05);
   strip(proj(z+.46),b,-1.53,-1.46,'#ffbd4c',.15,.025)
  }
  for(let i=0;i<98;i++){
   const z=(i*1.187+116-dist%116)%116-5,p=proj(z),v=sin(i*23.42)*.84-.37;
   line(cx(p)+v*half*p,cy(p),cx(p)+v*half*p*1.05,cy(p*1.05),p*1.1,'#fbdebe26')
  }
 }
 function lamp(x,y,u){
  c.save();c.translate(x,y);c.scale(u,u);
  poly(ink,-4,0,-2,-125,2,-125,4,0);
  line(1,0,1,-125,1.5,'#d79b82');
  for(const j of [-1,1]){
   line(0,-100,29*j,-127,2.2,ink);line(0,-125,39*j,-129,3,ink);
   box(41*j-10,-132,20,6,ink);box(41*j-7,-127,14,2.3,cream);
   if(course==='t2')oval(41*j,-127,13,7,'#ffc95241')
  }
  c.restore()
 }
 function gantry(p,town,route,gate=false){
  const x=cx(p),y=cy(p),u=half*p/160;
  c.save();c.translate(x,y);c.scale(u,u);
  for(const a of [-235,84]){
   box(a-6,-137,12,137,ink);box(a-3,-137,4,136,'#a9acaf');
   if(gate){
    box(a-41,-107,82,107,ink);box(a-37,-103,74,96,'#fbbe50');box(a-37,-82,74,56,'#212b43');box(a-34,-79,67,39,'#4b8c91');
    box(a-13,-79,3,46,ink);box(a-42,-21,84,21,ink);
    for(let k=-2;k<=2;k++)poly(gold,a+14*k-9,-18,a+14*k-1,-18,a+14*k+8,-3,a+14*k,-3)
   }
  }
  if(gate){
   box(-88,-111,46,111,ink);box(-85,-96,40,71,'#4b8c91');box(-86,-35,42,22,gold);box(-310,-126,470,17,ink);
   for(const x of [-139,3]){box(x-20,-118,40,18,ink);oval(x,-108,6,6,mint)}
  }
  box(-262,-197,377,72,ink);box(-258,-193,369,62,cream);box(-256,-191,365,58,gate?'#175775':'#087350');
  box(-244,-182,67,39,'#175183');label(route==='north'?'N–S':route.toUpperCase(),-211,-153,27,cream);
  label(gate?'TOLL  ·  J$100':town.toUpperCase(),-34,-150,35,cream,250);
  box(-269,-201,390,6,gate?gold:ink);c.restore()
 }
 function verges(dist,item,racing){
  const spacing=18,harbour=course==='t2';
  for(let j=15;j>=0;j--){
   const z=j*spacing-dist%spacing;
   if(z< -ax*.48)continue;
   const n=Math.floor(dist/spacing)+j,p=proj(z),u=half*p/160,x=cx(p),y=cy(p);
   if(n%2===1)lamp(x+103*u,y-16*u,u);
   if(!harbour){
    const left=x-282*u;
    if(course==='north'&&n%8===2)hut(left-59*u,y,u,n);
    if(n%3||course==='north')palm(left-17*u,y,u*(1.15+.56*sin(n*.4)),-1);
    if(n%3===1)palm(x+456*u,y,u*1.4,1);
    for(let k=0;k<10;k++){
     const X=left-(k*24+6*cos(n*.62+k))*u,Y=y-(6+5*cos(k*13))*u;
     const height=(24+12*sin(n*5+k))*u;
     oval(X,Y,30*u,height,k%2?'#14554b':'#266840');
     oval(X-5*u,Y-height*.68,14*u,height*.45,k%2?'#2b774f':'#5c8b3b');
     if(course==='t1')for(let q=0;q<3;q++)line(X+q*3*u,Y-19*u,X+(q-1)*14*u,Y-48*u-height,2*u,'#ffd658')
    }
   }

   if(n%4===2){
    const X=x-243*u;box(X-3*u,y-72*u,6*u,51*u,ink);box(X-24*u,y-81*u,48*u,43*u,ink);box(X-21*u,y-78*u,42*u,37*u,gold);
    for(let a of [-8,8])poly(ink,X+(a-7)*u,y-74*u,X+a*u,y-74*u,X+(a+8)*u,y-60*u,X+a*u,y-45*u,X+(a-7)*u,y-45*u,X+a*u,y-60*u)
   }
  }
  // One destination sign for the next leg. Clear it before a driver can be flagged.
  if(racing&&item){
   const z=item.z-(item.gate?141:224)-dist;
   if(z<245&&z> -ax*.5){
    c.save();c.globalAlpha=cap((z+ax*.45)/(ax*.45))*cap((245-z)/32);
    gantry(proj(z),item.town,course);c.restore()
   }
  }
  // Only the far carriageway carries oncoming traffic.
  for(let i=6;i>=0;i--){
   const z=i*39-(dist+phase*21)%39;if(z< -ax*.44)continue;
   const p=proj(z),u=half*p/165,x=cx(p)+(i%2?195:323)*u,y=cy(p);
   c.save();c.translate(x,y);c.scale(u,u);const color=i%2?'#f1e4bd':'#ef6453';
   oval(0,0,51,8,'#16163188');box(-42,-22,13,24,ink);box(29,-22,13,24,ink);
   poly(ink,-47,-6,-46,-32,-33,-59,30,-59,45,-33,47,-6);box(-44,-31,88,21,color);
   poly('#9fd3ce',-39,-33,-30,-55,26,-55,38,-33);
   box(-22,-24,44,13,ink);for(const dir of [-1,1])box(32*dir-9,-27,18,7,'#fffabe');c.restore()
  }
 }
 function speedBlur(force){
  // Accumulate three shorter exposures of the world along its vanishing point.
  // Controls, police, road signs and the player's car stay sharp.
  if(force<.025)return;
  const bc=blur.getContext('2d');bc.drawImage(canvas,0,0,blur.width,blur.height);
  c.save();const vx=cx(0),vy=sky;
  for(let i=1;i<=3;i++){
   const s=i*.028*force;c.globalAlpha=(.29-i*.037)*force;
   c.drawImage(blur,-s*vx,-s*vy,W*(1+s),H*(1+s))
  }
  c.globalAlpha=force*.78;
  for(let i=0;i<69;i++){
   const u=((phase*1.92+i*.2679)%1),x=(i%2?1:-1)*W*(.19+abs(sin(i))*.47),y=H*(.52*sin(i*6.53)+.18);
   const a=.53+u*.57,b=a+.14*(.4+force);
   line(vx+x*a,vy+y*a,vx+x*b,vy+y*b,(u+.8)*1.6,i%4?'#fffddb86':'#ffc5428c')
  }
  c.restore()
 }


 function post(p,item,walk,signal,motion,poster=false){
  const x=cx(p),y=cy(p),u=half*p/160;
  const wide=W>1000&&W/H>1.3;const off=poster?(wide?1.02:.84):1.13;
  const carW=half*p*(poster?.69:.635);
  window.rallyCar(c,x-off*p*half,y,carW,0,false,true,phase);
  const h=poster?min(H*(wide?.254:.156),half*.7):min(H*.286,(p*.7+.3)*min(half*.82,H*.4));
  const xx=x-(poster?(wide?max(half*p*.96,248+h*.49):.666*half*p):max(half*p*(1.23-walk*.62),h*(1.04-walk*.6)+hero*.085));
  const feet=poster?max(y+8,H*.775):y+min(9,h*.12);
  if(!poster){
   const sx=x+half*p*.445,sy=y-84*u;
   box(sx-2*u,sy,4*u,84*u,ink);oval(sx,sy,29*u,29*u,ink);oval(sx,sy,26*u,26*u,red);oval(sx,sy,20*u,20*u,cream);label(item.limit,sx,sy+11*u,29*u,ink)
  }
  window.tollOfficer(c,xx,feet,h,walk,signal,phase,motion)
 }
 return (s,t,motion)=>{
  const w=canvas.clientWidth,h=canvas.clientHeight,r=min(2,window.devicePixelRatio||1,1760/w);
  if(W!==w||H!==h||r!==dpr||s.course!==course)setup(w,h,r,s.course);
  const racing=s.state==='play'||s.state==='pause',idle=s.state==='ready',item=s.items[s.index];
  phase=motion?t:0;
  const dist=racing?s.dist:idle?phase*12:0, speed=racing?s.speed:0;
  const fast=motion?cap((speed-48)/148):0;
  ax=15-fast*4.9;
  const bend=course==='t2'?.32:course==='t1'?.63:1;
  const lean=motion&&racing?bend*(sin(dist/76)*.58+sin(dist/43)*.38):0;
  curve=lean*half*.65;van=-lean*half*.24;
  dip=motion&&racing?depth*(course==='north'?.39:.13)*sin(dist/71):0;
  c.save();c.drawImage(layer,0,0,W,H);
  asphalt(dist);verges(dist,item,racing);
  speedBlur(fast);
  if(racing&&item){
   const prior=s.items[s.index-1];
   if(prior&&dist-prior.z<9&&!prior.stopped){
    c.save();c.globalAlpha=cap(1-(dist-prior.z)/9);
    if(prior.gate)gantry(proj(max(-ax*.48,prior.z-dist)),'',course,true);
    else post(proj((prior.z-dist)*.54),prior,Number(!!prior.flag),Number(!!prior.flag),motion);
    c.restore()
   }
   const z=item.z-dist;
   if(item.gate){
    // Widen the toll canopy into the foreground and drive under it.
    if(z<276)gantry(proj(z),'',course,true)
   }else if(z<250){
    const p=proj(z*.54);
    const walk=item.flag?motion?cap(item.walk/.65):1:0;
    const signal=motion?cap(((item.walk||0)-.19)/.3):walk;
    c.save();c.globalAlpha=cap((250-z)/68);post(p,item,walk,signal,motion);c.restore()
   }
  }else post(.71,{limit:100},1,1,motion,true);
  const x=mid-(racing?half*.14*s.pull:0),y=sky+depth+(idle?H*.022:0)+(motion?sin(phase*(14+.08*speed))*.76:0);
  const size=racing?hero*(1-fast*.105):min(H*.303,half*.676);
  if(racing&&s.hit>0&&motion){
   const strength=s.hit*1.35;
   const warning=c.createLinearGradient(0,0,W,0);
   warning.addColorStop(0,'rgba(242,53,44,'+strength+')');warning.addColorStop(.24,'transparent');
   warning.addColorStop(.76,'transparent');warning.addColorStop(1,'rgba(45,139,248,'+strength+')');
   box(0,0,W,H,warning)
  }
  if(s.glow>0&&racing)oval(x,y-size*.04,size*.61,size*.115,'#75ffc999');
  if(fast>.03&&s.gas){
   for(const j of [-1,1])for(let k=0;k<3;k++){
    const a=size*(.04+.11*fast+.018*sin(phase*25+j));const b=x+j*size*(.38+k*.018);
    poly(k===0?'#64fce962':'#fff6a648',b,y-a*.48,b+size*.04,y-a*.45,b+j*.2*size,y+a*1.8)
   }
  }
  window.rallyCar(c,x,y,size,racing?lean*.77:0,s.brake,false,phase);
  c.restore()
 }
};
