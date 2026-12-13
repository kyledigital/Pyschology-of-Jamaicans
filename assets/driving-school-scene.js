// Metres on a continuous fictional road. Project every kerb, stripe and crossing
// against the same eye point so the instructor's distance matches the front bumper.
window.makeDrivingView=canvas=>{
 const ctx=canvas.getContext('2d',{alpha:false}),back=document.createElement('canvas');
 let c=ctx,w,h,f,horizon,scale=1,wet,pose,slope,offset;
 const {sin,cos,PI,abs,min,max}=Math;
 const ink='#211a31',cream='#fff4ce',gold='#ffcd43',red='#e93b35',mint='#71efc7';
 const rect=(x,y,a,b,col)=>{c.fillStyle=col;c.fillRect(x,y,a,b)};
 const oval=(x,y,rx,ry,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*PI);c.fill()};
 const path=(col,...p)=>{c.beginPath();c.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);c.closePath();c.fillStyle=col;c.fill()};
 const line=(col,k,...p)=>{c.beginPath();c.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);c.strokeStyle=col;c.lineWidth=k;c.stroke()};
 const text=(msg,x,y,size,col,width)=>{c.textAlign='center';c.font='900 '+size+'px ANHead,sans-serif';c.fillStyle=col;c.fillText(msg,x,y,width)};
 const gradient=(a,b,...colors)=>{const grad=c.createLinearGradient(0,a,0,b);colors.forEach((col,i)=>grad.addColorStop(i/(colors.length-1),col));return grad};
 const curve=z=>6.7*sin(z*.038)+2.2*cos(z*.061);
 const turn=z=>.2546*cos(z*.038)-.1342*sin(z*.061);
 const rand=n=>Math.abs(sin(n*173.7531)*10982)%1;
 function sky(){
  c=back.getContext('2d');c.setTransform(scale,0,0,scale,0,0);
  rect(0,0,w,h,wet?gradient(0,horizon,'#425477','#839ab3','#bdd0d5','#a8c4c9'):gradient(0,horizon,'#2287a8','#63d4d1','#ffe29e'));
  const sun=min(horizon*.27,w*.14),sx=w*.67,sy=horizon*.58;
  oval(sx,sy,sun*1.3,sun*1.3,wet?'#f5d69814':'#f9db6a48');
  oval(sx,sy,sun,sun,wet?'#eeddb7':'#fff7bc');
  for(let i=0;i<12;i++){
   const x=rand(i)*w,y=horizon*(.16+rand(i+4)*.46),k=min(w,h)*(.024+.025*rand(i+13));
   for(let j=0;j<5;j++)oval(x+k*(j*.6-1.2),y-rand(i+j)*k*.5,k*(.65+rand(i+j)),k*(.2+rand(i+j+1)*.3),wet?'#d4dee742':'#fffae494');
   rect(x-k*2,y,k*4,1.35,cream)
  }
  for(let j=0;j<3;j++){
   let py=horizon;
   for(let i=0;i<=150;i++){
    const x=w*i/150,y=horizon*(.98-(.45-.103*j)*Math.pow(1-i/150,1.7)+sin(i*.181+j)*.035+cos(i*.254+j)*.018+rand(i+j*70)*.022);
    if(i)path(['#679395','#407b83','#195a68'][j],x-w/150-1,py,x,y,x,horizon+6,x-w/150-1,horizon+6);
    if(j<2&&i<101&&i%2===1){
     const u=1.3+rand(i)*1.6;
     rect(x,y-2*u,4*u,2.7*u,[cream,'#f2acc0','#f7a364'][i%3]);
     path('#914741',x-u,y-2*u,x+1.8*u,y-3*u,x+5*u,y-2*u);
    }
    py=y;
   }
  }
  rect(w*.48,horizon-3,w*.53,h-horizon+3,gradient(horizon,h,'#288c9c','#51ccc2','#006579'));
  for(let i=0;i<95;i++){
   const a=horizon+rand(i)*h*.25,x=w*(.48+.52*rand(i+2));rect(x,a,2+rand(i+7)*w*.051,1.4,'#fff6c599')
  }
  for(let j=0;j<2;j++){
   const x=w*(j===0?.82:.913),y=horizon+h*.028;
   path(cream,x,y-3,x,y-h*.078,x+h*.028,y-5);
   path(ink,x-6,y,x+h*.033,y,x+h*.027,y+3,x-4,y+3)
  }
  path('#579052',0,horizon-2,w*.52,horizon-2,w,h,0,h);
  c=ctx;c.setTransform(scale,0,0,scale,0,0)
 }
 function resize(rain){
  const dim=canvas.getBoundingClientRect();
  w=dim.width;h=dim.height;scale=min(window.devicePixelRatio||1,1.7);
  if(!w||!h)return;
  for(const el of [canvas,back]){el.width=Math.round(w*scale);el.height=Math.round(h*scale)}
  f=min(w*.76,h*.81);horizon=h*(w<h?.50:.434);
  wet=rain;sky()
 }
 function point(z,x=0,y=0){
  const d=max(.12,z-pose.d+3.3),k=f/d;
  return [w*.5+(curve(z)-offset-slope*(z-pose.d)+x+1.47-pose.x)*k,horizon+(1.62-y)*k,k]
 }
 function ground(a,b,left,right,color,bleed=.45){
  if(b<pose.d-3)return;
  const [x,y,k]=point(a),[X,Y,K]=point(b);
  path(color,x+left*k,y+.6,x+right*k,y+.6,X+right*K,Y-bleed,X+left*K,Y-bleed)
 }
 function road(){
  for(let j=Math.floor(pose.d)+152;j>=Math.floor(pose.d)-3;j--){
   ground(j,j+1,-18,4.4,j%4<2?'#7da954':'#80aa57');
   ground(j,j+1,-5.35,4.24,'#c0b799');
   ground(j,j+1,-3.6,3.6,wet?'#454956':'#555261',1.54);
   ground(j,j+1,-3.6,-3.48,j%4<2?'#fff4c8':'#201c31');
   ground(j,j+1,3.48,3.6,j%4<2?'#fff4c8':'#201c31');
   for(const side of [-1,1])ground(j,j+1,side*3.21-.056,side*3.21+.056,cream);
   if(j%6<3||pose.stops.some(n=>n.z-j<27&&n.z-j>-10))ground(j,j+1,-.066,.066,cream);
   if(j%15===0||j%15===1)ground(j,j+1,3.62,4.22,'#e8dbb1');
   ground(j,j+1,-3.26,-3.04,'#11163525');
   if(wet&&j%3===0)ground(j,j+.22,-2.46+.6*rand(j),-1.14,'#c4d4eb52')
  }
  for(let i=0;i<pose.stops.length;i++){
   const z=pose.stops[i].z;
   if(z-pose.d>140||z<pose.d-13)continue;
   if(i!==1){
    ground(z-.2,z+10,-22,-3.55,'#d0bf9e');
    ground(z-.2,z+10,3.55,22,'#d0bf9e');
    ground(z+1,z+9,-22,22,'#474453');
    for(let j=0;j<8;j++)ground(z+4.91,z+5.07,5+j*2,6+j*2,cream)
   }else{
    ground(z+3.2,z+7.5,-3.46,3.46,'#3d3b49');
    for(let n=0;n<6;n++)ground(z+3.2,z+7.5,-3.3+n*1.2,-2.7+n*1.2,cream);
    for(const m of [3.2,7.4])ground(z+m,z+m+.16,-3.46,3.46,cream)
   }
   ground(z,z+.3,-3.44,0,cream);
  }
  for(let i=0;i<12;i++)ground(pose.finish+(i%2)*.53,pose.finish+.53+(i%2)*.53,-3.45+i*.575,-2.875+i*.575,cream);
 }
 function palm(s){
  line(ink,.23,0,0,-.14*s,-1.6,.2*s,-3.8,.65*s,-5.1);
  line('#c89866',.072,.05,0,-.09*s,-1.58,.24*s,-3.8,.69*s,-5.1);
  c.save();c.translate(.65*s,-5.1);
  for(let i=0;i<8;i++){
   const dx=i<4?-1:1,k=i%4;
   c.save();c.scale(dx,1);c.rotate((k-1.9)*.47);
   path([ink,'#104c4b','#226854','#399355'][k],0,0,.72,-.65,1.53,-.61,2.31,-.15,2.81,.7,1.75,.02,1.81,-.18,1.54,.01,1.34,-.04,1.32,-.29,1.19,-.09,.32,-.03);
   c.restore()
  }
  oval(.11,.21,.18,.22,'#a56442');oval(-.14,.26,.15,.21,'#9e7641');c.restore()
 }
 function signal(i,k,cleared){
  rect(-.049,-2.83,.098,2.83,'#3c3544');
  if(i===0){
   const oct=(r,col)=>{const p=[];for(let a=0;a<8;a++){const angle=PI*(a+.5)/4;p.push(cos(angle)*r,sin(angle)*r-2.05)}path(col,...p)};
   oct(.64,ink);oct(.614,cream);oct(.553,red);
   text('STOP',0,-1.91,.44,'#fff',.95);
  }else if(i===1){
   rect(-.48,-2.74,.96,.96,ink);rect(-.44,-2.70,.88,.88,'#285b92');
   path(cream,-.39,-1.91,.39,-1.91,0,-2.58);
   oval(0,-2.37,.05,.05,ink);line(ink,.058,0,-2.31,-.05,-2.14,-.18,-2.01);line(ink,.048,-.05,-2.14,.08,-2.02);line(ink,.046,-.15,-2.18,-.03,-2.27,.13,-2.21)
  }else{
   rect(-.34,-3.12,.68,1.71,gold);rect(-.3,-3.08,.6,1.63,ink);
   for(let j=0;j<3;j++)oval(0,-2.79+j*.52,.208,.208,j===(cleared?2:0)?(cleared?'#60ff99':'#ff3b28'):'#48404f')
  }
 }
 function pedestrian(progress){
  const step=sin(progress*PI*12)*.25,body=-.92+.03*cos(progress*PI*24);
  line(ink,.132,0,body,step*.6,-.44,step,-.07);
  line('#443953',.135,0,body,-step*.6,-.43,-step,-.07);
  for(const x of [step,-step])line('#fff5de',.114,x-.08,-.056,x+.12,-.056);
  rect(-.18,body-.52,.36,.61,gold);rect(-.20,body-.6,.36,.17,'#c14128');
  line('#88402a',.1,0,body-.46,-step,body-.067);
  oval(0,body-.71,.166,.205,'#874328');oval(-.04,body-.84,.2,.15,ink);
  oval(-.19,body-.92,.107,.107,ink)
 }
 function van(){
  rect(-2.45,-1.88,4.5,1.7,'#e7dfcb');path('#fab83f',-2.5,-.86,2.39,-.86,2.39,-.29,-2.5,-.29);
  for(let i=0;i<5;i++)rect(-2.34+.735*i,-1.77,.65,.8,'#243850');
  path('#213348',1.42,-1.78,2,-1.78,2.34,-.94,1.42,-.94);
  rect(-2.45,-.74,4.82,.11,'#c5462e');rect(2.12,-.55,.26,.11,cream);
  for(const x of [-1.52,1.61]){oval(x,-.32,.35,.35,ink);oval(x,-.32,.15,.15,'#b2aba2')}
 }
 function drawObjects(){
  const list=[];
  function add(z,x,paint){
   if(z<pose.d-2||z>pose.d+123)return;
   const [u,v,k]=point(z,x);
   if(u+k*7<0||u-k*7>w)return;
   list.push({u,v,k,z,paint})
  }
  const far=Math.floor(pose.d/5);
  for(let n=far;n<far+26;n++){
   const z=n*5;
   if(pose.stops.some(s=>z>s.z-4&&z<s.z+12))continue;
   if(n%3===0)add(z,-8.7,()=>TaxiShops.draw(c,['jerk','house','shop','records','clock','house'][Math.abs(n/3)%6],0,0,7.3,-1));
   if(n%3===1)add(z,-5.12,()=>palm(-1));
   if(n%4===3)add(z,4.61,()=>palm(1));
   if(n%5===0)add(z,-4.8,()=>{rect(-.085,-5.43,.17,5.43,'#684242');rect(-.61,-4.98,1.22,.11,ink);for(let m=-1;m<=1;m++)rect(m*.48-.04,-5.19,.1,.23,ink)});
   add(z,4,()=>{rect(-.07,-.73,.14,.73,cream);rect(-.085,-.6,.17,.21,ink);rect(-.085,-.58,.17,.055,gold)})
  }
  for(let n=far;n<far+24;n++){
   const z=n*5;
   if(z<pose.d||pose.stops.some(s=>z>s.z-4&&z<s.z+11))continue;
   const [x,y,k]=point(z,4,.54),[X,Y]=point(z+5,4,.54);
   line('#dbd5c5',max(.7,.135*k),x,y,X,Y);line('#3b5863',max(.5,.066*k),x,y+.08*k,X,Y+.06*k)
  }
  for(const [j,z] of [5,126,232,337].entries())add(z,-3.92,()=>{
    rect(-.05,-2,.1,2,'#414250');oval(0,-1.85,.52,.52,red);oval(0,-1.85,.415,.415,'white');text(j===1?'30':'50',0,-1.65,.59,ink,.72)
  });
  for(const [i,s] of pose.stops.entries()){
   const done=i<pose.idx;
   add(s.z+1.2,-3.91,k=>signal(i,k,done));
   if(i!==1){
    add(s.z+9.7,10,()=>TaxiShops.draw(c,i===0?'shop':'jerk',0,0,8,-1));
    add(s.z+9.5,5.5,()=>palm(1));
   }
   if(i===2)add(s.z+9,3.9,k=>signal(i,k,done));
   if(i!==pose.idx)continue;
   const t=pose.wait/s.delay;
   if(i===1)add(s.z+5.45,-3.05+6.95*t,()=>pedestrian(t));
   else if(pose.wait>0)add(s.z+4.44,-10+20*t,van)
  }
  // Distant traffic stays on the opposing side. Keep its path clear at the junctions.
  for(let j=0;j<5;j++){
   const z=75+j*144-pose.effects*7;
   if(pose.stops.some(s=>Math.abs(s.z-z)<13))continue;
   add(z,1.78,()=>{
    rect(-.87,-1.19,1.74,.99,cream);rect(-.76,-1.47,1.52,.73,ink);
    rect(-.68,-1.38,1.36,.53,'#355977');rect(-.85,-.53,1.70,.31,'#edb83d');
    for(let x of [-.64,.64]){rect(x-.118,-.68,.236,.12,'#faecca');rect(x-.14,-.23,.28,.23,ink)}
   })
  }
  list.sort((a,b)=>b.z-a.z);
  for(const o of list){
   c.save();c.translate(o.u,o.v);c.scale(o.k,o.k);o.paint(o.k);c.restore()
  }
 }
 function dashboard(){
  const z=h*.855;
  path('#efb443',0,z,w*.12,z-h*.03,w*.89,z-h*.03,w,z,w,h,0,h);
  path('#ffd268',w*.075,z-h*.01,w*.14,z-h*.027,w*.74,z-h*.027,w*.33,z);
  path('#3c3545',0,z,w*.3,z+h*.018,w*.78,z,w,z-h*.013,w,h,0,h);
  path('#1f1a2c',0,z+h*.045,w*.55,z+h*.064,w,z+h*.031,w,h,0,h);
  const r=min(h*.214,w*.218),x=w*.728,y=h+r*.30;
  c.save();c.translate(x,y);
  oval(0,-r*.28,r*.82,r*.6,'#272031');
  for(const j of [-1,1]){
   oval(r*j*.32,-.44*r,r*.244,r*.244,'#54455d');
   oval(r*j*.32,-.44*r,r*.211,r*.211,'#130e22');
   const a=PI*(1.1+(j<0?pose.v/21:pose.v/24)*.85);
   line(j<0?mint:gold,r*.022,r*j*.32,-r*.44,r*j*.32+cos(a)*r*.17,-.44*r+sin(a)*r*.17)
  }
  c.rotate(pose.steer*.55);
  c.beginPath();c.arc(0,0,r,0,2*PI);c.strokeStyle='#150f21';c.lineWidth=.165*r;c.stroke();
  c.beginPath();c.arc(0,0,r*1.055,-PI*.94,-PI*.1);c.strokeStyle='#5c4b5c';c.lineWidth=.025*r;c.stroke();
  line(gold,.085*r,0,-1.076*r,0,-.929*r);c.restore()
 }
 function render(state){
  pose=state;if(!w||wet!==state.wet)resize(state.wet);if(!w||!h)return;
  slope=turn(pose.d);offset=curve(pose.d);
  c.drawImage(back,0,0,w,h);road();drawObjects();
  if(wet){
   rect(0,0,w,h,'#27345225');
   for(let i=0;i<82;i++){
    const x=(w*rand(i+15)-pose.effects*42%w+w)%w,y=(h*rand(i+41)+pose.effects*260)%h;
    line('#cae0ee88',.9,x,y,x-3,y+15)
   }
  }
  dashboard()
 }
 return {render,resize,turn}
};
