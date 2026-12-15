// Fixed overhead camera. Rolling changes the internal ribbon, while the sun and sky stay put.
window.makeGlass=(ctx,soil,paint)=>{
 const TAU=Math.PI*2;
 let seed=2847;
 const rand=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const ground=new Image();
 function floor(texture){
  seed=2847;
  const g=soil.createRadialGradient(305,165,55,270,255,425);
  g.addColorStop(0,'#d59964');g.addColorStop(1,'#895432');
  soil.fillStyle=g;soil.fillRect(0,0,600,480);
  if(texture)soil.drawImage(ground,0,0,600,480);
  for(let i=0;i<10400;i++){
   soil.fillStyle=i%2?'#57352528':'#ffdcaf27';
   soil.fillRect(rand()*600,rand()*480,rand()**2*1.7,rand()**2*1.6)
  }
  const chalk=(x,y,angle,d)=>{
   soil.save();soil.translate(x,y);soil.rotate(angle);
   soil.fillStyle='#fff9dc15';soil.fillRect(-d,-2.1,2*d,4.2);
   for(let j=0;j<9;j++){
    soil.fillStyle=j%3?'#fffce89e':'#ffebcf5e';soil.fillRect(rand()*d*2-d,(rand()+rand()-1)*6,.25+rand()*1.5,.38+rand()*.85)
   }
   soil.restore()
  };
  for(let i=0;i<1690;i++){
   const t=TAU*i/1690,r=158+Math.sin(t*6)*.97+Math.sin(t*11)*1.2+Math.sin(t*39)*.37;
   if(rand()>.035)chalk(300+r*Math.cos(t),186+r*Math.sin(t),t+Math.PI/2,2.8)
  }
  for(let i=0;i<540;i++)chalk(113+i*.69,441+Math.sin(i/110)*2,0,2.3);
  const shade=soil.createRadialGradient(300,205,118,300,210,420);
  shade.addColorStop(0,'#220c0300');shade.addColorStop(1,'#1b0b0588');soil.fillStyle=shade;soil.fillRect(0,0,600,480)
 }
 floor(false);
 ground.onload=()=>{floor(true);paint()};
 ground.src='assets/roots/artwork/dirt.webp';
 const ellipse=(x,y,rx,ry,angle,color)=>{
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,TAU);ctx.fillStyle=color;ctx.fill()
 };
 function soft(x,y,rx,ry,angle,c){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(rx,ry);
  const k=ctx.createRadialGradient(0,0,0,0,0,1);k.addColorStop(0,c);k.addColorStop(.56,c);k.addColorStop(1,'#170a0500');
  ellipse(0,0,1,1,0,k);ctx.restore()
 }
 function shadow(b){
  ctx.save();ctx.translate(b.x,b.y);ctx.scale(b.r,b.r);
  soft(.78,1.0,1.72,1.17,.89,'#281306cc');soft(.19,.29,1.17,.98,.78,'#1c0c06e2');
  ctx.globalCompositeOperation='screen';soft(1,1.47,.47,.29,-.62,b.color+'94');ellipse(.83,1.56,.25,.057,-.54,'#ffde9a8c');ctx.restore()
 }
 function ball({x,y,r,color,a}){
  ctx.save();ctx.translate(x,y);ctx.scale(r,r);
  ctx.beginPath();ctx.arc(0,0,1,0,TAU);ctx.clip();
  const milky=color==='#fffce6';
  const body=ctx.createLinearGradient(-.28,-1,.36,.98);
  const stops=milky?['#a5c0bb','#faf8df','#fcf1cf','#c6baa3','#665136']:['#0c2025','#957454','#e6ab69','#92c0b3','#202c2a'];
  stops.forEach((c,i)=>body.addColorStop([0,.16,.48,.82,1][i],c));ctx.fillStyle=body;ctx.fillRect(-1,-1,2,2);
  ctx.save();ctx.rotate(a);
  const g=ctx.createLinearGradient(0,-.63,0,.51);
  const ribbon=milky?'#136850':color;
  g.addColorStop(0,'#161519');g.addColorStop(.29,ribbon);g.addColorStop(.65,ribbon);g.addColorStop(.97,'#18272d');
  ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-1,.2);ctx.bezierCurveTo(-.62,-.83,.37,.4,.93,-.56);ctx.bezierCurveTo(.63,.84,-.38,-.27,-.9,.68);ctx.closePath();ctx.fill();
  ctx.lineWidth=.085;ctx.strokeStyle=milky?'#b27412':'#ffeb9a';ctx.beginPath();ctx.moveTo(-.9,.26);ctx.bezierCurveTo(-.37,-.51,.3,.48,.95,-.49);ctx.stroke();
  ctx.restore();
  const rim=ctx.createRadialGradient(0,0,0,0,0,1);
  [[0,'#111a1a00'],[.64,'#1b2c340b'],[.84,'#071b2370'],[.92,'#010d11ee'],[.98,'#cedacba3'],[1,'#282621']].forEach(([k,c])=>rim.addColorStop(k,c));
  ctx.fillStyle=rim;ctx.fillRect(-1,-1,2,2);
  // Sky reflection, scalloped tree line and focused caustic on the opposite side.
  ctx.beginPath();ctx.moveTo(-.92,-.25);ctx.bezierCurveTo(-.78,-1.17,.34,-1.12,.68,-.64);ctx.quadraticCurveTo(.22,-.73,-.08,-.45);ctx.quadraticCurveTo(-.55,-.12,-.92,-.25);ctx.fillStyle='#b5eaff91';ctx.fill();
  for(let i=0;i<14;i++)ellipse(-.84+.098*i,-.30-.035*i+.06*Math.sin(i*7),.066,.12,-.43,'#162f32a1');
  ctx.beginPath();ctx.arc(.02,.02,.80,.16,1.44);ctx.lineWidth=.06;ctx.strokeStyle='#ffffdaac';ctx.stroke();
  ellipse(-.4,-.6,.218,.113,-.52,'#fff');ellipse(-.68,-.37,.057,.078,.42,'#fff');ellipse(.39,.61,.16,.07,-.53,'#fff5cdcc');
  ctx.restore()
 }
 return {ball,shadow};
};
