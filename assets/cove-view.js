// Almond Bay • high-density split-view renderer. Only the landscapes are still art.
window.CoveArt=(()=>{
 'use strict';
 const el=id=>document.getElementById(id),sea=el('sea'),ctx=sea.getContext('2d',{alpha:false});
 const beach=['almond-bay','sanctuary','blue-water'].map(name=>{
   const image=new Image();image.src='/assets/'+name+'.jpg';return image;
 });
 const WAVE=137,H=320,pi=Math.PI,sin=Math.sin,cos=Math.cos,min=Math.min,max=Math.max;
 const clamp=(n,a,b)=>max(a,min(b,n));
 let W=640,c=ctx,cache,stamp='',scale=1,state='',now=0,revolution=0,pose=0,previous=null;
 const sky='#fff5d9',ink='#07181e',foam='#c9fff7',honey='#ffcf54',ocean='#003440';
 function dot(x,y,r,color){
   c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*pi);c.fill();
 }
 function ellipse(x,y,w,h,color){
   c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,pi*2);c.fill();
 }
 function line(x,y,u,v,color,width=1){
   c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=width;c.stroke();
 }
 function gradient(y,end,...colors){
   const out=c.createLinearGradient(0,y,0,end);colors.forEach((color,i)=>out.addColorStop(i/(colors.length-1),color));return out
 }
 function wash(y,h,...colors){c.fillStyle=gradient(y,y+h,...colors);c.fillRect(0,y,W,h)}
 function scenery(g){
   const src=beach[min(g.zone,2)],split=g.zone===0?.496:g.zone===1?.476:.5;
   cache=document.createElement('canvas');cache.width=sea.width;cache.height=sea.height;
   c=cache.getContext('2d',{alpha:false});c.scale(cache.width/W,cache.height/H);
   wash(0,WAVE+1,'#65b4d5','#ffdc9b','#178c99');wash(WAVE,184,'#1d938f','#055271','#061a33');
   if(src.naturalWidth){
    // Frame the shoreline and the reef independently on a tall phone.
    const sw=src.naturalWidth,sh=src.naturalHeight,div=sh*split;
    function plate(y,h,v,k,center){
      const width=min(sw,h*W/k*1.12),height=min(h,sw*k/W);
      const x=clamp(center*sw-.5*width,0,sw-width);
      c.drawImage(src,x,y+(v?0:h-height),width,height,0,v,W,k+.3);
    }
    plate(0,div-2,0,WAVE,g.zone===0?.662:g.zone===1?.42:.598);
    plate(div+3,sh-div-3,WAVE,H-WAVE,g.zone===0?.53:.62);
   }
   if(g.reef<50&&!g.zone)wash(WAVE,183,'#6a551205','#8d825338','#5b51469e');
   if(g.storm)wash(0,H,'#001a2ce8','#06345075','#011e3355');
   else if(g.day===3)wash(0,WAVE,'#db716644','#ffb34e1c','#4b1e4404');
   wash(289,31,'#00132100','#011f3166');
   c=ctx
 }
 const wave=(x,t,a)=>a*(1.11*sin(.049*x+t*2.35)+.64*sin(.105*x-1.8*t)+.21*sin(.228*x+t*3.8));
 function gleam(t,deep,amp){
   c.save();
   // A separate moving set of shallow ripples. Sun reflection narrows at the horizon.
   const bright=deep?.73:.89;
   for(let j=0;j<W*.37;j++){
     const f=(j*71%211)/211;
     const x=(j*117.92+sin(t*1.3+j)*5+t*1.3)%W,y=104+f*32+f*1.8*sin(t*1.6+j);
     const lit=Math.abs(x/W-bright)<.06+f*.07;
     c.globalAlpha=(.55+.45*sin(j*31.9+t*(1.5+f)))*(lit?.62:.23);
     ellipse(x,y,(j%15+1)*(.17+.26*f),.12+.35*f,lit?'#ffefb3':j%6?foam:ocean)
   }
   c.restore();
   c.save();c.beginPath();
   for(let x=0;x<=W+4;x+=4)c.lineTo(x,WAVE+wave(x,t,amp));
   c.lineTo(W,H);c.lineTo(0,H);c.closePath();c.clip();
   // Subsurface scatter. Shafts and suspended particles are generated in world space.
   wash(WAVE-4,23,'#64eee13b','#00afbf18','#00809800');
   for(let j=0;j<7;j++){
     const x=W*((j*1.379+.11)%1)+6*sin(t*.6+j);
     c.fillStyle=gradient(WAVE,293,'#eafff50c','#b9fff800');c.beginPath();
     c.moveTo(x,WAVE);c.lineTo(x+6+j*1.7,WAVE);c.lineTo(x-56,292);c.lineTo(x-118,292);c.fill()
   }
   for(let j=0;j<W*.22;j++){
     const x=(j*97.12+sin(t*.53+j)*8+t*1.85)%W,y=142+((j*31.32-(1+j%5)*t%177+177)%177);
     dot(x,y,.18+j%5*.09,j%3===0?'#f6fff999':'#c7fffc55');
   }
   c.restore();
 }
 function crest(t,amp){
   for(let i=0;i<3;i++){
    c.beginPath();
    for(let x=0;x<=W+2;x+=2)c.lineTo(x,WAVE+wave(x,t,amp)+i*.94);
    c.lineWidth=[1.9,1.15,.44][i];c.strokeStyle=['#08273296','#08c6bead','#f3ffdebe'][i];c.stroke()
   }
   for(let j=0;j<W*.18;j++){
     const x=(j*107.184+t*4)%W,y=WAVE+wave(x,t,amp);
     line(x,y,x+3+j%6,y+.35,cos(t*2+j)>.27?'#fffdddbe':'#f7ffff38',.76)
   }
 }
 function people(g,t,amp,dt){
   const pier=g.mode===1,travel=g.phase==='travel';
   const x=W*(pier?.17:.245),y=pier?WAVE-1:WAVE+wave(x,t,amp)*.76+amp*.89*sin(t*1.65);
   const tilt=pier?0:.013*amp*sin(1.64*t-1)+.009*cos(t*2.19);
   const active=g.phase==='fight',eff=active?clamp(g.strain,0,1):0;
   const ready=g.phase==='power',flying=g.phase==='flying',p=clamp(g.flight||0,0,1);
   const want=ready?1.02+g.power*1.04:flying?.39+.82*Math.exp(-p*12):active?1.09-eff*.38+(g.reeling?.095:0):g.zone===1?.27:.65;
   if(!g.animate||!pose)pose=want;else pose+=(want-pose)*(1-Math.exp(-dt*(flying?25:13)));
   if(active&&g.reeling)revolution+=dt*14;
   if(!pier)ellipse(x-10,y+1,76,4.4,'#0a242986');
   c.save();c.translate(x,y);c.rotate(tilt);
   const grip=CoveCrew.boat(c,g.mode,pose,eff,t);
   c.translate(grip.x,grip.y);
   const rod=g.mode===2?48:52,theta=-pose;
   // Integrate curvature along the blank. The butt is stiff, the tip takes most of the load.
   const bend=active?1.53*eff+.08*sin(t*11)*eff:ready?-.12:flying?.32*cos(p*13)*Math.exp(-3*p):.132;
   let ax=0,ay=0;
   const move=(angle,length)=>[Math.cos(angle)*length,Math.sin(angle)*length];
   const [ux,uy]=move(theta,1);
   line(-6*ux,-6*uy,ux*10,uy*10,'#25180e',2.9);
   line(-5*ux,-5*uy,ux*9,uy*9,'#ab6737',1.55);
   for(let i=0;i<25;i++){
     const s=i/24,b=theta+bend*s**1.56;
     const [dx,dy]=move(b,rod/25);
     line(ax,ay,ax+dx,ay+dy,i%6===2?'#cf8330':'#041725',1.84-s*1.06);
     if(i%5===4){line(ax,ay,ax-sin(b)*1.64,ay+cos(b)*1.64,ink,.74);dot(ax-sin(b)*1.62,ay+cos(b)*1.62,.57,sky)}
     ax+=dx;ay+=dy
   }
   const rx=ux*4-uy*3,ry=uy*4+ux*3;
   dot(rx,ry,3.2,ink);dot(rx,ry,2.45,'#dec17b');dot(rx,ry,1.68,'#204354');dot(rx,ry,.85,'#fbe1ac');
   line(rx,ry,rx+cos(revolution)*3,ry+sin(revolution)*3,'#e0eccc',.8);
   dot(ax,ay,1.08,'#ff8c33');CoveCrew.fingers(c,g.mode);c.restore();
   const tx=grip.x+ax,ty=grip.y+ay;
   g.tip={x:x+tx*cos(tilt)-ty*sin(tilt),y:y+tx*sin(tilt)+ty*cos(tilt)};
   if(!pier){
     for(let i=0;i<56;i++){
       const k=(i*7.77+t*(travel?55:3))%102;
       const xx=x-75+k-(travel?37:0),yy=y+.3*sin(k*.4+t*2)+sin(k*.2-t)*2;
       ellipse(xx,yy,(i%4)*1.05,.27+((i%2)*.2),'#eafff874');
     }
   }
 }
 function bob(x,y,dip=0){
    c.save();c.translate(x,y+dip);
    line(0,-9,0,6,ink,1.3);line(0,-9,0,-5,'#ff6b25',2);
    ellipse(0,-1,3.1,5.4,'#142836');ellipse(0,-1,2.6,5,sky);
    ellipse(0,-3,2.65,3.35,'#ff4828');line(-1.1,-4,-1.1,-2,'#ffd38b',.8);c.restore()
 }
 function wire(a,b,x,y,sag,strain){
   c.beginPath();c.moveTo(a,b);c.quadraticCurveTo((a+x)/2,(b+y)/2+sag,x,y);
   c.lineWidth=1.58;c.strokeStyle='#00202e80';c.stroke();
   c.lineWidth=.89;c.strokeStyle=strain>.75?'#ff8152':'#ffffe7ee';c.stroke()
 }
 function ring(x,y,rad,col){c.beginPath();c.ellipse(x,y,rad,rad*.146,0,0,pi*2);c.lineWidth=.83;c.strokeStyle=col;c.stroke()}
 function animal(f,x,y,t,d=0,force=0,hooked=false){
   const L=(f.kind===3?49:35)*f.size;
   const face=f.dir||1;
   c.save();c.translate(x,y);c.rotate((f.pitch||d)*face);c.scale(clamp(f.turn??1,.07,1),1);
   if(hooked)c.translate(-face*CoveLife.mouth(f.kind)*L,0);
   const phase=(hooked?gait:4.1*t+f.p);
   CoveLife.draw(c,f.kind,0,0,face,L,phase,force);c.restore()
 }
 let gait=0;
 function shoal(g,t){
   for(const f of g.fish){
     if(f===g.hook)continue;
     const target=g.phase==='wait'&&g.target===f;
     c.globalAlpha=target?1:.96-clamp(f.y/880,0,.15);
     animal(f,f.x*W,WAVE+f.y,t,.035*sin(t*1.76+f.p),target?.69:.07);
   }
   c.globalAlpha=1;
   if(g.zone<2){
     const x=((t*8+W*.71)%(W+60))-27,y=WAVE+132+sin(t*.74)*4;
     g.turtle={x:x/W,y:y-WAVE};
     CoveLife.draw(c,4,x,y,1,53,t*2,.25);
     if((g.phase==='idle'||g.phase==='power')&&(g.zone===1||Math.abs(g.turtle.x-(.34+.58*g.power))<.081)){
       const left=x>W/2?x-103:x+35;
       c.fillStyle='#05232be8';c.fillRect(left,y-6,68,12);
       c.fillStyle=honey;c.font='bold 8px Mono, monospace';c.textAlign='center';c.fillText('PROTECTED',left+34,y+2.8)
     }
   }
 }
 function rodLine(g,t,amp){
   const p=g.phase,v=g.tip,aim=p==='power',fight=p==='fight',dip=p==='bite';
   if((aim||p==='idle'&&g.showAim)&&g.zone!==1){
     const tx=W*(aim&&g.castX?g.castX:.34+.58*g.power),ty=WAVE+wave(tx,t,amp);
     if(aim)for(let i=1;i<26;i++){
       const u=i/26;dot(v.x+(tx-v.x)*u,v.y+(ty-v.y)*u-4*(g.arc||29)*u*(1-u),1.22,'#112831b3');
       dot(v.x+(tx-v.x)*u,v.y+(ty-v.y)*u-4*(g.arc||29)*u*(1-u),.84,sky)
     }
     c.setLineDash([2,5]);line(tx,ty+6,tx,WAVE+118,'#fff8caf1',.92);c.setLineDash([]);
     ring(tx,ty,14+sin(t*4)*3,honey);ring(tx,ty,9,sky);
     c.beginPath();c.moveTo(tx,ty-4);c.lineTo(tx-4.7,ty-12);c.lineTo(tx+4.7,ty-12);c.closePath();c.fillStyle=honey;c.strokeStyle=ink;c.stroke();c.fill();
   }
   if(!['flying','sink','wait','bite','fight'].includes(p)||!g.lure)return;
   const x=g.lure.x*W,y=WAVE+g.lure.y,surface=WAVE+wave(x,t,amp);
   if(p==='flying'||fight){
     wire(v.x,v.y,x,y,fight?min(38,(g.lineSlack||0)*.76)+1:10,g.strain);
   }else{
     const floatY=surface+(dip?5.8+sin(t*14)*2:0);
     wire(v.x,v.y,x,floatY,9,0);
     wire(x,floatY,x,y,min(8,(y-WAVE)*.12),0);
     ring(x,surface,7+((g.age*14)%19),dip?'#ffe6a3':'#d7fffb89');
     bob(x,floatY);
   }
   if(g.hook){
     animal(g.hook,x,y,t,0,dip?.34:.33+(g.surge||0)*.64,true);
     if(g.hook.speed>28)for(let i=0;i<9;i++){
       const dir=g.hook.dir,r=(t*1.7+i*.37)%1;dot(x-dir*(r*22+1),y+sin(i*4.5)*5-r*12,1-r*.8,'#beffffaa')
     }
   }else{
     dot(x,y,3.25,'#091a2fcc');dot(x,y,2.3,'#ff752a');dot(x-1,y-.6,1.27,'#fff4a0');
     if(p==='sink')ring(x,surface,4+g.age*23,'#d6ffef85')
   }
   if(dip){
     c.save();c.translate(clamp(x,12,W-12),surface-23);
     dot(0,0,10.9,ink);dot(0,0,9.5,honey);c.fillStyle=ink;c.font='18px Head,sans-serif';c.textAlign='center';c.fillText('!',0,6);
     c.restore()
   }
 }
 const haul=el('haul'),readings=['out','tension','energy'].map(el);
 function meters(g){
   if(!haul)return;
   const active=g.phase==='fight';
   if(active===haul.hidden)haul.hidden=!active;
   if(!active)return;
   const values=[(g.lineOut||0).toFixed(1)+' m',Math.round(g.strain*100)+'%',Math.round((g.energy||0)*100)+'%'];
   values.forEach((label,i)=>{if(label!==readings[i].textContent)readings[i].textContent=label});
   const warning=g.strain>=.75?'high':g.strain<=.12?'low':'good';
   if(haul.dataset.state!==warning)haul.dataset.state=warning;
 }
 function catchPic(el,i){
   el.width=900;el.height=300;
   const b=el.getContext('2d'),grad=b.createLinearGradient(0,0,0,300);
   grad.addColorStop(0,'#109fa0');grad.addColorStop(1,'#082135');b.fillStyle=grad;b.fillRect(0,0,900,300);
   b.fillStyle='#ddfceb70';for(let j=0;j<32;j++)b.fillRect(18+28*j,266,2,j%4?10:20);
   CoveLife.draw(b,i,450,145,1,i===3?718:504,.2,0);
 }
 let frozen='';
 function render(g,t){
   const phase=g.phase;
   const h=max(1,sea.clientHeight),w=max(1,sea.clientWidth);
   const dpr=min(2,Math.max(devicePixelRatio||1,1.28),Math.sqrt(1870000/(w*h)));
   const cw=Math.round(w*dpr),ch=Math.round(h*dpr);
   if(sea.width!==cw||sea.height!==ch){sea.width=cw;sea.height=ch;stamp=''}
   W=H*w/h;g.width=W;
   const key=[cw,ch,g.zone,beach[min(g.zone,2)].naturalWidth,g.reef<50,g.storm,g.day].join();
   const freeze=el('modal').open||(!g.animate&&(phase==='menu'||phase==='idle'));
   const stopKey=freeze?[key,phase,g.mode,g.animate,document.fonts.status].join():'';
   if(freeze&&frozen===stopKey&&previous===g)return;
   frozen=stopKey;
   const dt=clamp(t-now,0,.075);now=t;
   if(previous!==g){previous=g;pose=0;gait=0}
   gait+=dt*(6.2+(g.surge||0)*10);
   scale=sea.height/H;
   c=ctx;c.setTransform(sea.width/W,0,0,scale,0,0);
   c.lineCap=c.lineJoin='round';c.imageSmoothingEnabled=true;
   if(stamp!==key){scenery(g);stamp=key}
   c.drawImage(cache,0,0,W,H);
   const deep=g.zone>=2,amp=g.storm?2.6:deep?1.55:g.zone===1?.54:.85;
   gleam(t,deep,amp);
   if(g.zone===1)for(let i=0;i<3;i++){
     const x=W*(.44+.235*i),y=WAVE+wave(x,t,amp);line(x,y,x,y-15,ink,1.1);line(x,y-12,x+7,y-12,'#ef6138',5);dot(x,y-1,3.8,honey)
   }
   people(g,t,amp,dt);crest(t,amp);
   shoal(g,t);rodLine(g,t,amp);
   if(g.wash){
     const {age,x,big}=g.wash,r=age/1.12,X=x*W,Y=WAVE+wave(X,t,amp);
     c.save();c.globalAlpha=(1-r)**1.4;
     for(let i=0;i<3;i++){
       const rad=2+(big?56:27)*Math.sqrt(r)*(1-i*.24);
       ring(X,Y,rad,i===0?'#effff4':'#adfffbcc');
       if(big)for(let j=-4;j<=4;j++){
         const dx=j*.22*rad;
         ellipse(X+dx,Y+Math.sin(i*9+j+t*6)*2,1.9-r,.93-r*.55,'#d9fffeaa')
       }
     }
     c.restore()
   }
   for(const p of g.spray){const x=p.x*W,y=WAVE+p.y;line(x,y,x+p.vx*15,y+p.vy*.021,'#d2fffecc',1.16)}
   if(g.storm)for(let i=0;i<80;i++){
     const x=i*313%W,y=(t*150+43*i)%WAVE;line(x,y,x-2,y+6,'#e6f0f26a',.67)
   }
   if(phase==='incident'){c.fillStyle='rgba(1,14,25,'+min(.97,g.travel*.94)+')';c.fillRect(0,0,W,H)}
   if(phase!==state){state=phase;el('scene').dataset.phase=phase}
   meters(g)
 }
 return {render,drawFace:(el,i)=>CoveCrew.face(el,i),catchPic}
})();
