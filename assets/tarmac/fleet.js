import {T,group,mesh,box,cyl,torus,round,ell,rod,vec,quad,plane,path,surface,canvas,texture,PI,TAU,cos,sin,batch,soft,glow} from '../probox3d/kit.js';
const colors=['#172269','#017477','#293d76'],accent=['#ef5e24','#ffb72f','#ed6550'];
const alloy='#babfc1',tyre='#151820',coal='#222a33',windowBlue='#122136';
const coat=(color,p={})=>new T.MeshPhongMaterial({color,specular:0x77777b,shininess:46,...p});
const metal=coat('#858e97'),white=coat('#e5e5df'),rubber=coat('#10151b',{specular:0x27282c});
const section=[[-16,.07,4.7],[-15.3,.39,4.54],[-13,.94,4.2],[-10,1.55,3.85],[-8,1.82,3.66],[-6,1.92,3.61],[8.5,1.92,3.61],[10,1.89,3.61],[11.8,1.72,3.55],[12.7,1.52,3.44],[13.6,1.22,3.22],[14.7,.88,3.06],[15.25,.55,3.01],[15.5,.25,3.02],[15.56,.008,3.02]];
function livery(k){
 const tex=texture(canvas(1024,2048,(g,W,H)=>{
 g.fillStyle='#ebece6';g.fillRect(0,0,W,H);
 g.fillStyle=colors[k];g.fillRect(0,0,155,H);g.fillRect(W-155,0,155,H);
 for(let side of [-1,1]){
  g.save();g.translate(512,1024);g.rotate(PI/2);g.scale(1,side);g.translate(0,256);
  const x=z=>1024-(z+16)*2048/31.56;
  g.fillStyle=colors[k];g.beginPath();g.moveTo(-1024,102);g.bezierCurveTo(360,87,486,127,822,-270);g.lineTo(1024,-270);g.lineTo(1024,256);g.lineTo(-1024,256);g.fill();
  g.strokeStyle=accent[k];g.lineWidth=19;g.beginPath();g.moveTo(-1024,99);g.bezierCurveTo(360,84,505,116,802,-251);g.stroke();
  if(k===0){
   const sunset=g.createLinearGradient(-1024,0,1024,0);
   for(const [a,c] of [[0,'#ffd20d'],[.24,'#ffb309'],[.5,'#fc6018'],[.67,'#ff3916'],[.79,'#c5185d'],[.92,'#611678'],[1,'#361863']])sunset.addColorStop(a,c);
   g.fillStyle=sunset;g.fillRect(-1024,-262,2048,524);
   g.fillStyle='#12287d';g.fillRect(-1024,65,2048,197);
   g.fillStyle='#fff4cf';g.fillRect(-1024,51,2048,13);
   g.fillStyle='#e9ad1d';g.fillRect(-1024,69,2048,4);
   g.fillStyle='#22265b';g.fillRect(-1024,196,2048,65);
   g.save();g.translate(x(10.7),-90);g.fillStyle='#006e44';g.fillRect(-25,-12,50,24);
   g.fillStyle='#111936';g.beginPath();g.moveTo(-25,-12);g.lineTo(25,12);g.lineTo(25,-12);g.lineTo(-25,12);g.fill();
   g.strokeStyle='#ffcb19';g.lineWidth=4;g.beginPath();g.moveTo(-25,-12);g.lineTo(25,12);g.moveTo(25,-12);g.lineTo(-25,12);g.stroke();g.restore();
  }
  g.strokeStyle='#28323d24';g.lineWidth=1;
  for(let a=-12;a<14;a+=1.72){g.beginPath();g.moveTo(x(a),-248);g.lineTo(x(a),210);g.stroke()}
  function letters(title,z,y){
   g.save();g.translate(x(z),y);if(side<0){g.translate(g.measureText(title).width,0);g.scale(-1,1)}
   g.fillText(title,0,0);g.restore()
  }
  g.fillStyle=colors[k];g.font=k===0?'bold italic 103px Georgia, serif':'italic 900 85px ANHead';letters(['Air Jamaica','CANE COAST','BLUE PEAK'][k],9.69,-46);
  g.fillStyle=k===0?'#fff8d4':colors[k];g.font='bold 21px monospace';letters('6Y  •  '+['JM','CC','BP'][k]+' '+(k+1),-4.89,k?61:106);
  for(let a=-8.1;a<10;a+=.79){
   if(Math.abs(a-1)<.8)continue;
   g.fillStyle='#889096';g.beginPath();g.roundRect(x(a)-10,-20,21,34,8);g.fill();
   g.fillStyle='#132433';g.beginPath();g.roundRect(x(a)-8,-18,17,29,7);g.fill()
  }
  for(let a of [-9.36,1,10.98]){
   g.strokeStyle='#555b61';g.lineWidth=2;g.beginPath();g.roundRect(x(a)-30,-58,60,143,11);g.stroke();
   g.fillStyle=windowBlue;g.beginPath();g.roundRect(x(a)-8,-19,16,23,6);g.fill();g.fillRect(x(a)-23,23,15,3)
  }
  g.fillStyle=windowBlue;g.beginPath();g.moveTo(x(12.06),-75);g.lineTo(x(13.7),-261);g.lineTo(x(14.21),-261);g.lineTo(x(12.76),-44);g.lineTo(x(12.03),-44);g.fill();
  g.strokeStyle='#cecfc9';g.lineWidth=5;g.beginPath();g.moveTo(x(13.1),-206);g.lineTo(x(13.8),-164);g.moveTo(x(12.2),-99);g.lineTo(x(12.78),-61);g.stroke();
  g.restore()
 }
 }));return coat('#ffffff',{map:tex})
}
function body(g,k){
 const rows=section.map(([z,r,y])=>Array.from({length:65},(_,i)=>[r*sin(TAU*i/64),y-r*cos(TAU*i/64),z]));
 const m=surface(g,rows,livery(k));
 const uv=m.geometry.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setY(i,(section[Math.floor(i/65)][0]+16)/31.56);
 return m
}
function foil(p,levels,mat,vertical=false){
 const rows=levels.map(([x,y,z,w,t])=>Array.from({length:17},(_,i)=>{
  const a=i*PI/8,d=t*sin(a)*(.83+.26*cos(a));return vertical?[x+d,y,z+w*cos(a)]:[x,y+d,z+w*cos(a)]
 }));
 return surface(p,rows,mat,true)
}
function gear(p,x,z,small){
 const r=small?.36:.52;
 rod(p,[x,r,z],[x,2.7,z],.097,metal);
 rod(p,[x,.83,z],[x*.64,2.06,z-.77],.069,metal);
 rod(p,[x,r,z],[x,1.17,z],.143,alloy);
 for(const d of [-1,1]){
  const dx=x+d*(small?.21:.285);
  cyl(p,dx,r,z,r,r,small?.22:.34,rubber,24).rotation.z=PI/2;
  for(const sign of [-1,1])cyl(p,dx+sign*(small?.119:.18),r,z,r*.54,r*.54,.024,metal,20).rotation.z=PI/2;
 }
 soft(p,x,.024,z,r*3.3,1.35,.88)
}
function turbine(p,s,paint){
 const g=group(p,5.09*s,1.756,1.99);
 const shell=(z1,z2,r1,r2,col)=>{cyl(g,0,0,(z1+z2)/2,r2,r1,z2-z1,col,36).rotation.x=PI/2};
 shell(-2.47,-1.33,.63,.92,metal);shell(-1.52,.3,1.02,1.24,paint);shell(.3,1.72,1.24,1.18,paint);
 shell(1.69,1.79,1.176,1.124,metal);shell(1.798,1.809,1.039,1.039,coal);
 torus(g,0,0,1.8,1.09,.084,metal,44,10);
 for(let i=0;i<22;i++){
  const t=i*TAU/22;
  const pt=(u,r,z)=>[r*cos(t+u),r*sin(t+u),z];
  quad(g,[pt(0,.15,1.83),pt(.15,.98,1.818),pt(.32,.978,1.864),pt(.25,.15,1.83)],metal);
 }
 ell(g,0,0,1.827,.239,.239,.29,coal,22);torus(g,0,0,2.09,.094,.016,alloy);
 box(g,0,1.27,-.65,.32,.71,2.82,alloy);soft(p,s*5,.025,2,3.8,5.3,.53)
}
function sunbird(){
 const tex=texture(canvas(512,768,(c,w,h)=>{
  const a=c.createLinearGradient(0,0,0,h);a.addColorStop(0,'#ffbd0a');a.addColorStop(.27,'#f63b22');a.addColorStop(.65,'#aa1e72');a.addColorStop(1,'#422471');
  c.fillStyle=a;c.fillRect(0,0,w,h);
  c.fillStyle='#ffe492';c.beginPath();c.arc(245,362,178,0,TAU);c.fill();
  c.fillStyle='#132963';c.beginPath();c.moveTo(503,259);c.lineTo(341,309);c.quadraticCurveTo(308,261,277,314);
  c.quadraticCurveTo(187,314,33,142);c.quadraticCurveTo(60,274,198,356);c.lineTo(58,331);
  c.quadraticCurveTo(108,391,200,390);c.quadraticCurveTo(89,487,33,617);
  c.quadraticCurveTo(132,492,222,446);c.quadraticCurveTo(143,546,159,693);
  c.quadraticCurveTo(191,571,269,467);c.quadraticCurveTo(322,419,343,326);c.fill();
  c.fillStyle='#0d8381';c.beginPath();c.moveTo(280,337);c.quadraticCurveTo(254,370,193,365);c.quadraticCurveTo(226,402,281,381);c.fill();
  c.fillStyle='#fff0c2';c.beginPath();c.moveTo(174,260);c.quadraticCurveTo(243,316,268,321);c.quadraticCurveTo(238,340,174,260);c.fill();
  c.fillStyle='#80e6d7';c.beginPath();c.arc(314,308,6,0,TAU);c.fill()
 }));return coat('#ffffff',{map:tex,side:T.DoubleSide})
}
function commuter(g,rotors,paint,silver){
 for(const s of [-1,1]){
  foil(g,[[0,5.22,.14,2.48,.29],[8*s,5.32,-.32,2.07,.249],[16.8*s,5.89,-1.21,.99,.117],[17*s,5.89,-1.3,.02,.01]],silver);
  foil(g,[[0,10.27,-13.87,1.81,.193],[5.5*s,10.42,-14.77,.83,.104],[5.65*s,10.45,-14.88,.01,.01]],silver);
  ell(g,s*5.24,4.86,.2,.786,.89,4.18,paint,28);
  const fan=group(rotors,s*5.24,4.87,4.14);
  ell(fan,0,0,0,.414,.414,.84,metal);
  for(let i=0;i<6;i++){
   const a=group(fan);a.rotation.z=i*TAU/6;
   const blade=ell(a,0,1.89,0,.198,1.68,.107,coal,16);
   blade.rotation.y=.4;blade.rotation.z=.048;
   ell(a,-.086,3.36,0,.114,.15,.088,'#ffbd31')
  }
  batch(fan);
  ell(g,s*1.72,2.34,-1.08,.55,.75,3.12,paint);
  gear(g,s*1.95,-1.3,false);
  glow(g,s*16.9,5.9,-1,2.14,s>0?'#ff5244':'#56ffe4',.97)
 }
}
export function jet(k){
 const root=group(),g=group(root),paint=coat(colors[k],{side:T.DoubleSide}),stripe=coat(accent[k],{side:T.DoubleSide});
 const silver=coat('#d6d9db',{side:T.DoubleSide});
 body(g,k);
 const rotors=group(root);
 if(k===1)commuter(g,rotors,paint,silver);
 else for(const s of [-1,1]){
  const wing=[[1.32*s,2.42,-1,3.52,.39],[5*s,2.65,-1.72,2.27,.26],[14.19*s,3.42,-5.81,.79,.098],[15.02*s,3.55,-6.19,.63,.067]];
  foil(g,wing,silver);foil(g,[wing[3],[15.39*s,3.92,-6.37,.55,.048],[15.69*s,5.32,-7.18,.23,.019]],paint);
  foil(g,[[.31*s,4.23,-12,2.02,.18],[6.3*s,5.22,-14.94,.64,.063],[6.35*s,5.24,-14.98,.012,.012]],silver);
  for(let a of [3.7,7.2,10.4,12.9]){
   const z=-3.73-(a-3.7)*.283;
   ell(g,a*s,2.15+a*.079,z,.136,.118,.98,alloy);
   rod(g,[a*s,2.49+a*.077,z+.24],[a*s,2.49+a*.077,z+.84],.019,'#758087')
  }
  rod(g,[s*5.1,2.77,-3.57],[s*14.69,3.589,-6.53],.021,'#8d9297');
  rod(g,[s*5,2.651,.54],[s*14.27,3.42,-5],.049,metal);
  gear(g,s*2.37,-2.27,false);turbine(g,s,paint);
  if(k===2){
   const nac=group(g,s*5.57,.56,-2.21);nac.scale.setScalar(.85);turbine(nac,s,paint);
   gear(g,s*2.37,-3.6,false);
  }
  const nav=s>0?'#ff423c':'#48ffab';
  ell(g,s*15.26,3.82,-5.92,.093,.092,.13,'!'+nav);glow(g,s*15.24,3.82,-5.84,1.88,nav,.95);
  ell(g,s*.15,1.27,10.79,.091,.087,.087,'!#fff0be');glow(g,s*.15,1.27,10.92,2.75,'#ffe4aa',.77);
 }
 gear(g,0,10.58,true);
 if(k===0){
  const badge=sunbird();
  const v=[[0,5,-11.61,3.37,.21],[0,6.13,-12.3,2.06,.192],[0,10.25,-14.56,1.09,.056],[0,10.43,-14.71,.932,.014]];
  foil(g,v,paint,true);
  for(const s of [-1,1]){
   const fin=surface(g,v.map(([,y,z,d,t])=>[[s*(t+.023),y,z-d],[s*(t+.023),y,z+d]]),badge);
   const uv=fin.geometry.attributes.uv;
   for(let i=0;i<8;i++)uv.setY(i,(v[Math.floor(i/2)][1]-5)/5.43);
  }
 }else{
 foil(g,[[0,5,-11.61,3.37,.21],[0,6.13,-12.3,2.06,.192],[0,10.25,-14.56,1.09,.056],[0,10.43,-14.71,.932,.014]],paint,true);
 for(const s of [-1,1]){
  const z=x=>[s*.19,...x];
  quad(g,[[6.38,-10.8],[9.93,-14.36],[9.93,-15.38],[6.38,-12.88]].map(z),stripe);
  cyl(g,s*.206,8.46,-13.86,.667,.667,.03,white,28).rotation.z=PI/2
 }
 }
 if(k===1)root.scale.set(.78,.79,.74);
 if(k===2)root.scale.set(1.073,1.19,1.215);
 soft(g,0,.018,0,7.67,33,.72);soft(g,0,.012,-1.34,29,6.9,.4);
 batch(g);const beacon=glow(root,0,5.735,.11,2.41,'#ff4234',.98);
 return {root,beacon,rotors}
}
export function truck(k){
 const g=group(),color=['#eeb92d','#f5eee0','#ce5325'][k];
 round(g,0,.546,0,1.79,.62,4.76,.103,coal);
 round(g,0,1.04,1.49,1.86,1.05,1.68,.13,color);
 round(g,0,1.69,1.48,1.78,.77,1.46,.105,'#233740');
 round(g,0,2.09,1.5,1.864,.127,1.62,.06,color);
 for(const s of [-1,1]){
  for(const z of [-1.41,1.41]){
   cyl(g,s*.94,.406,z,.398,.398,.235,rubber,16).rotation.z=PI/2;
   cyl(g,s*1.076,.406,z,.213,.213,.061,metal,16).rotation.z=PI/2
  }
  box(g,s*.64,.96,2.345,.32,.14,.032,'!#fff5c7');
  box(g,s*.897,1.69,1.03,.038,.78,.13,color);
  box(g,s*.897,1.69,2.14,.038,.78,.09,color);
  box(g,s*.929,1.22,1.21,.035,.06,.25,coal);
  box(g,s*.927,.898,1.49,.028,.088,1.68,white);
  rod(g,[s*.91,1.45,1.96],[s*1.147,1.59,1.98],.027,coal);
  round(g,s*1.144,1.66,1.98,.17,.259,.099,.036,coal);
  box(g,s*.66,.687,-2.406,.34,.144,.06,'#c52816');
  box(g,s*.902,.697,-.15,.062,.131,1.53,alloy)
 }
 box(g,0,1.69,2.216,.06,.72,.038,coal);
 for(let j=0;j<3;j++)box(g,0,1.074-j*.081,2.344,.819,.053,.023,coal);
 round(g,0,.604,2.38,1.883,.183,.203,.046,metal);
 if(k===1){
  cyl(g,0,1.52,-.85,.86,.86,3.04,white,26).rotation.x=PI/2;
  for(let z of [-1.99,-.02])cyl(g,0,1.52,z,.891,.891,.159,'#089687',26).rotation.x=PI/2;
  for(let j=0;j<3;j++)cyl(g,0,2.404,-1.71+j*.81,.218,.219,.105,metal,18);
  for(let s of [-1,1])rod(g,[.85*s,.991,-2.119],[.85*s,.991,.231],.059,'#ebb537')
 }else{
  box(g,0,1,-.885,1.87,.37,2.9,color);
  if(k===0){
   for(let i=0;i<7;i++){
    const z=-2+i*.38;
    round(g,0,1.46,z,1.54,.65,.35,.084,[coal,'#943e1e','#886439'][i%3]);
    box(g,0,1.801,z,.286,.063,.073,coal)
   }
   for(let s of [-1,1]){
    for(let i=0;i<4;i++)box(g,s*.84,1.344,-2.19+i*.896,.059,.68,.052,metal);
    rod(g,[s*.84,1.66,-2.19],[s*.84,1.66,.5],.041,alloy)
   }
  }else {
   box(g,0,1.77,-.815,1.8,1.6,2.75,color);box(g,0,2.58,-.82,1.72,.06,2.71,alloy);
   for(const s of [-1,1]){box(g,.912*s,1.886,-.82,.04,.903,2.22,metal);for(let m=0;m<7;m++)box(g,.938*s,1.49+m*.128,-.82,.021,.022,2.194,coal)}
  }
 }
 soft(g,0,.062,0,3.1,5.93,.78);cyl(g,0,2.24,1.48,.18,.18,.193,'!#ffb932');glow(g,0,2.34,1.48,2,'#ff993d',.92);
 batch(g);return g
}
