// Almond Bay players. Local units: a standing person is 58 high, water at y = 0.
// The hull's rail and transom hide the angler's feet on the water. Static layers
// are cached independently so the hands, elbows and knees can move every frame.
window.CoveCrew=(()=>{
 'use strict';
 const {sin,cos,PI}=Math;
 const navy='#102733',white='#fff4d2',gold='#ffb833',brass='#b17433',iron='#71858c';
 const skin=[
   ['#41211d','#713222','#a55532','#dc8751'],
   ['#4e241c','#884130','#b5663c','#f3a56a'],
   ['#391e1c','#653322','#91482c','#cb7743']
 ];
 const shirt=[
   ['#771d16','#bb3c18','#f56526','#ffc763'],
   ['#0c484e','#13777a','#21aaa2','#93e2cd'],
   ['#607a86','#a1babc','#ecebde','#fff8e6']
 ];
 let c;
 const shapes=new Map();
 function path(shape){
   if(!shapes.has(shape))shapes.set(shape,new Path2D(shape));
   return shapes.get(shape)
 }
 function fill(s,col){c.fillStyle=col;c.fill(path(s))}
 function line(s,col,w=.4){c.strokeStyle=col;c.lineWidth=w;c.stroke(path(s))}
 function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function oval(x,y,w,h,col,r=0){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,r,0,2*PI);c.fill()}
 function grad(x,y,dx,dy,...cols){
  const g=c.createLinearGradient(x,y,dx,dy);
  cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g
 }
 const vertical=(y,h,...cols)=>grad(0,y,0,h,...cols);
 function local(x,y,a,fn){
  c.save();c.translate(x,y);c.rotate(a);fn();c.restore()
 }
 function words(t,x,y,size,col){
  c.fillStyle=col;c.font='bold '+size+'px Georgia,serif';c.fillText(t,x,y)
 }
 function crate(x,y,rot){
   local(x,y,rot,()=>{
    box(0,0,21,11,vertical(0,11,'#bdccbb','#88aeb5','#5f939d'));
    box(0,0,5,11,'#457587');box(0,0,21,2,navy);
    box(-.5,-1,22,2,'#e0e1ca');box(-.5,-1,22,.4,white);
    box(5,2,16,.7,'#25404c88');box(12,1,1.7,2.5,navy);
    box(.3,3,4,1,'#b3bfaa');box(7,5,10,2,'#eb6d35')
   })
 }
 function motor(){
  fill('M-78-10L-76 4H-70L-72-3 -68-5 -67-10Z','#12212c');
  fill('M-80-13L-74-3H-70V-8L-64-7V-12Z','#3f5262');
  line('M-73-8H-64V-15H-53','#222d39',1.1);
  line('M-71-11 Q-56-1 -53-13',navy,.8);
  fill('M-84-21Q-84-24-81-24L-72-24Q-68-23-68-20L-69-12H-81Z',grad(-84,-14,-69,-17,'#0b1f2c','#243442','#122734','#667282'));
  line('M-83-22L-82-23H-72L-69-21','#b1c9c1',.7);
  line('M-82-16H-69','#d8392b',1.3);line('M-81-14H-70','#afaba6');
  fill('M-82-20H-73L-76-18H-80Z','#999da1')
 }
 function panga(front){
  if(!front){
    motor();
    fill('M-68-15 Q-10-8 55-19L62-21 52-4H-62Z','#322a23');
    line('M-66-15 Q-12-8 55-19','#cb7944',1.5);
    for(let i=0;i<12;i++)box(-59+i*9,-12,1,6,'#a16439');
    crate(-49,-21,.017);
    fill('M-31-11 Q-24-22-17-12T-10-10Z','#414e40');
    for(let k=0;k<8;k++)oval(-25+k,-12-2*sin(PI*k/8),.95,2.7,k%2?'#c1b990':'#ac976c',k*.35);
    local(26,-12,-.07,()=>{
      for(let i=0;i<6;i++)oval(i*1.2,-1-i*.14,4,1.9,i%2?'#a97037':'#e1ac57',i*.5);
      line('M0-1Q12-1 13-6L15-5','#c39758',1)
    });
    return
  }
  const side='M-66-14C-31-11 25-10 63-21Q60-7 50 2Q13 9-62 4Z';
  fill(side,vertical(-18,6,'#09736d','#39b1b1','#007579','#085264','#0b3242'));
  c.save();c.clip(path(side));
  fill('M-67-16H64V-13Q17-4-66-10Z','#ed5035');
  line('M-67-10Q22-4 63-16','#ffc958',1.1);
  line('M-63-8 Q21-2 64-14','#aa4631',.9);
  line('M-67-5Q23 1 64-11','#dbf1c490',.4);
  line('M-62-1Q20 3 61-6','#c2352c',3.3);
  line('M-61-.5Q32 3 62-6','#fa7536',.8);
  fill('M-55-9L-22-8 -6-1 -47-2Z','#1c6978aa');
  let seed=452;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let j=0;j<135;j++){
   const x=rand()*125-64;
   box(x,rand()*12-13,rand()*3+.3,.17+rand()*.36,j%3?'#0033356b':'#fff4bc8f')
  }
  c.restore();
  line('M-66-14 C-31-11 25-10 63-21','#603e2f',2.5);
  line('M-66-15 C-31-12 25-11 63-22','#ffe5a5',.85);
  line('M53-19L55-23 62-23 63-22','#ff7a38',1.5);
  local(8,-2.2,-.061,()=>words('PEARL',0,0,4.9,'#ffeac0'));
  for(let x of [-46,-28,33]){
   const y=x===33?-14:-12;
   local(x,y,0,()=>{
    line('M-2-1Q-1 4-3 5M2-1L4 5','#d6b979',.8);
    oval(0,6,4.9,4.7,'#171d26');oval(0,6,2.5,2.5,'#0a5561');
    line('M-4 5Q-1 0 3 3','#667176',.65)
   })
  }
  line('M45-17Q46-10 49-8Q54-4 49 2','#d9b475',.9);
  line('M48-17Q48-11 53-8','#f6d28b',.6)
 }
 function dock(){
  for(let j=0;j<7;j++){
   local(13-33*j,-8,0,()=>{
    fill('M-3 0L12 10H8L-2 4L-14 9H-19Z','#472e22');
    box(-3,-2,6,14,grad(-3,0,3,0,'#302626','#644638','#4c382d','#92623c'));
    box(-2,5,4,7,'#324133');box(-2,-2,.7,10,'#281b1e')
   })
  }
  box(-196,-10,220,5,vertical(-10,-5,'#8c572d','#68492f','#412f27'));
  box(-196,-11,220,2,'#b07a48');
  for(let x=23;x>=-194;x-=8){
   box(x-7,-11.5,7.4,1.5,(x+1)%24?'#e5ae68':'#bd8647');
   box(x-4,-10.1,.5,.7,navy);
   box(x-1,-8,.8,.8,iron)
  }
  for(let x of [18,-43,-112,-167]){
   local(x,-9,0,()=>{
    box(-3.8,-11,7.5,20,grad(-4,0,4,0,'#493126','#885435','#c18752'));
    oval(0,-11,3.7,1.05,'#ffcb8d');oval(0,-11,2.5,.75,'#cc9757');
    box(-2,-11,.52,17,'#381e2075');
    box(1.8,-8,.4,9,'#775235');
    for(let i=0;i<3;i++){
     line('M-4 -7L4 -6','#e1b978',.7);
     c.translate(0,1)
    }
    box(-4,3,8,3,'#285542a3')
   })
  }
  line('M-168-14Q-140-1-112-14Q-75-3-43-14','#a87c46',1.6);
  crate(-38,-22,.003);
  fill('M-59-22H-48L-50-12H-57Z',grad(-60,0,-48,0,'#9b2e16','#d95226','#ff9a50'));
  line('M-59-22H-48',gold,1);
  line('M-58-21Q-56-33-49-21',iron,.65)
 }
 function cruiser(front){
  if(!front){
   line('M-112-20L-112-31Q-91-28-61-29M-104-31V-21M-91-30V-21M-78-29V-21',iron,.68);
   line('M-98-17L-83-36H-40L-24-14Z','#334c59',1);
   fill('M-101-20L-82-42 -42-42 -31-29 -23-29 -23-16Z',vertical(-43,-13,'#fffadd','#d3d7cc','#859e9f'));
   fill('M-86-31L-80-40H-45L-39-31Z',grad(-80,-40,-52,-30,'#183044','#1f5661','#54a2ac','#153946'));
   line('M-74-40V-30M-56-41L-54-30','#f1e8d6',1.4);
   line('M-75-33L-65-40M-71-32L-60-40','#94cfcd',1);
   fill('M-86-44L-30-44 -34-41 -88-41Z',white);
   fill('M-74-44L-68-52 -47-53 -40-44Z','#d5e1db');
   fill('M-75-45L-71-52 -55-52 -51-45Z','#447b88');
   line('M-71-52L-64-64H-40V-43 M-47-64V-52 M-58-65V-76 M-46-64L-39-77',iron,.75);
   box(-69,-65,34,2,navy);box(-69,-66,34,1,white);
   box(-61,-69,12,2.8,'#e4e8d9');box(-61,-67,12,1,'#98b2b6');
   line('M-37-41L-31-22M-32-42L-23-23',iron,1);
   fill('M-41-36L-27-36 -26-30 -39-30Z','#3f5863');
   box(-28,-23,12,12,white);box(-26,-20,10,6,iron);
   line('M-28-22L-13-53 M-24-20L-18-49','#162c35',.75);
   line('M-30-22L-13-53 M-24-20L-18-49','#fdf2ce',.3);
   box(-27,-17,55,10,'#c3d3cd');line('M-26-17H30V-9',white,1);
   return
  }
  fill('M-116-27Q-55-24-30-19L-22-15H31L29 1L17 6H-95Q-111-8-116-27Z',vertical(-26,5,'#ffffea','#ebecdf','#c9dacd','#81a1a7','#3f6778'));
  line('M-115-25 Q-70-23-33-17L-24-13H30','#1c3b51',1.6);
  line('M-100-4 Q-62 0 30-3',navy,1.7);
  line('M-103-7 Q-39-2 30-5',brass,.5);
  fill('M-94-19L-57-16 -49-11 -86-13Z','#203e51');
  line('M-89-15L-87-19M-81-14L-78-18M-74-14L-72-18M-68-13L-65-17','#94bbc0',1.1);
  for(let j=0;j<4;j++)oval(-44+7*j,-11+j*.64,2,1.5,navy);
  words('BIG TINGS',-12,-6.2,5.8,'#1d3c4d');
  box(29,-7.5,7,1.6,'#c1c6b8');box(30,-6.2,6,.66,navy);
  line('M19-15V-26H28V-15',iron,.89);
  line('M20-15V-25H28',white,.42);
  line('M-11-15H31','#b28857',1.2)
 }
 const layers=new Map();
 function scenery(which,front){
  if(which===1&&front)return;
  const key=which*2+Number(front);
  if(!layers.has(key)){
    const bmp=document.createElement('canvas');
    const previous=c;
    bmp.width=266*5;bmp.height=93*5;
    c=bmp.getContext('2d');c.scale(5,5);c.translate(199,80);
    c.lineJoin=c.lineCap='round';
    [panga,dock,cruiser][which](front);
    layers.set(key,bmp);c=previous
  }
  c.drawImage(layers.get(key),-199,-80,266,93)
 }
 function head(i){
  const [deep,mid,lit,sun]=skin[i],hair='#17171d';
  if(!i){
    fill('M-4 0C-7 2-4 5-8 8Q-2 11-1 3L0 1Z',hair);
    for(let j=0;j<7;j++)oval(-4.2+sin(j*1.3),.2+1.22*j,1.7,1.6,j%2?'#242022':'#19171c',-.45)
  }
  fill('M-3.4-2.2Q-2.3-4.8 1.7-4Q4.1-3.6 3.7-.4L4.6 1.05L3.85 1.38L3.7 2.2Q3.86 4.4 2.32 4.1L-.8 3.26Q-3.4 2-3.4-2.2',grad(-2,2,5,-1,deep,mid,lit,sun));
  fill('M.2.56L1.6-.14L3.1.04L3.49.63L2.7 1.31L.78 1.24Z',lit);
  fill('M2.96-.12L4.38.95L3.35.96Z',sun);
  fill('M2.8 1.04Q3.65 1.25 4.53.99Q4.2 1.63 3.3 1.38Z',deep);
  fill('M3.5-2.5L2.2-1.5 -1.1-1.6 -.66.2L-1.99 1.1L-2.35 2Q-4.6 1.1-4-2.41Q-3-5 1.59-4.4Q3.7-4 3.5-2.5Z',i===2?'#5b5348':hair);
  fill('M.76-.4Q2-1.3 3.1-.6Q2-1.99.76-1.12Z',deep);
  fill('M.93-.25Q2.28-.87 2.94-.08Q1.9.51.93-.25Z','#e2c5a4');
  oval(2.26,-.2,.35,.35,hair);oval(2.41,-.32,.1,.1,white);
  line('M.92-.22Q1.86-.92 2.9-.22',deep,.2);
  fill('M1.45 1.81L3.77 1.72L3.58 2.29 3.06 2.45Q2.24 2.5 1.45 1.81',i?'#742c27':'#9d3029');
  fill('M1.52 1.85L3.77 1.88Q2.53 2.52 1.52 1.85',white);
  if(i){
   fill('M-1.29 1L.08 1.6Q1.8 3.49 3.64 2.51L3.91 3.71Q3.3 5.9-.21 3.73Z',i===2?'#b9aba0':hair);
   fill('M.65 1.9Q1.84.9 3.6 1.56L3.85 1.87Q2.89 1.58.65 1.9Z',i===2?'#cac4ae':hair)
  }
  if(i===2){
   fill('M.44-.92L3.65-.89Q3.96.8 2.11.81Q.54.51.44-.92Z',vertical(-1,.9,'#172532','#13657e','#42bebe'));
   line('M-2-.74L3.66-.85',hair,.25);
   line('M1.05-.6L2.23-.61',white,.11);
   fill('M-3.9-3.2L-2.7.9Q-2.18-1.3-1.75-1L-1.5.44L-.56.02L-.93-2.91Z','#b6aea4')
  }
  oval(-1.63,.41,.84,1.05,lit,-.48);
  oval(-1.49,.46,.46,.7,mid,-.48);
  line('M-2.22.45Q-2.57-.8-1.28-.3',sun,.15);
  if(i===0){
    c.beginPath();c.ellipse(-1.53,2.03,.69,.86,-.43,0,2*PI);c.strokeStyle='#ffd051';c.lineWidth=.22;c.stroke();
    fill('M-4.77-2.4L-3.5-5.4Q-1.8-6.9 1.47-5.8L3.98-2.6Z',grad(-4,0,3,-1,'#89512b','#ebab46','#f8cf78'));
    for(let j=0;j<11;j++)lineStraw(j);
    fill('M-4.37-3.93L3.19-4L3.8-2.93L-4.61-2.82Z','#bd3e1d');
    fill('M-7.31-2.61Q.11-3.63 7.6-2.9Q9.9-1.08 4.04-1.72Q-.78-2.39-6.92-1.51Z',vertical(-3.4,-1.22,'#ffe59f','#edb75d','#64321b'));
    line('M-6.95-1.65Q-1-2.73 7.7-1.88','#a15d22',.27)
  } else if(i===1){
    for(let j=0;j<10;j++)oval(-4.14+j*.28,1-j*.41,.85,.76,hair);
    fill('M-4.7-1.5Q-5-5.6-.28-5.76Q3.56-5.5 4-2.11L-1.3-2.12Z',grad(-4.2,0,3.5,-2,'#531f26','#db3f21','#ff8134'));
    line('M-.96-5.5Q1-4.81 1-2.2','#ab3016',.18);
    fill('M0-2.44L4-2.28Q7.9-2.1 7.07-1.11L1.88-1.73Z','#76262a');
    line('M1-2.54Q5.8-2.4 7.23-1.56','#ff9b46',.29);
    oval(2.46,-3.38,.45,.68,white,-.33)
  } else {
    fill('M-4.2-2L-4.83-4.63Q1.77-7.5 4.36-5.38L3.7-2Z',grad(-4,0,4,0,'#6d898e','#ecedf0','#fffada'));
    fill('M-4.02-2.03L-4.39-3.15 3.73-3.46 3.83-2.2Q8.04-1.71 6.06-1.17L1.5-1.91Z',navy);
    line('M-3.95-2.7L3.6-2.89',gold,.28);
    oval(1.76,-3.78,.84,.9,navy);oval(1.76,-3.78,.43,.52,gold)
  }
 }
 function lineStraw(j){local(-3.31+j*.49,-5.27,0,()=>line('M-.05 0L.53 1.74','#73341960',.13))}
 function torso(i){
  const [low,mid,lit,sun]=shirt[i];
  fill('M-4.5-19Q-1-21 3-20L6-14L5-5L5.79-.2Q-1.6 2.2-5.56-.21L-5.61-9Q-8-18-4.5-19',grad(-5,0,6,-1,low,mid,lit,sun));
  fill('M-6-10L2-3 -3-5 .34-2 -5 0Z',low);
  line('M-5.5-2Q1 .2 5-.9',mid,.48);
  fill('M-1-19L3-20L5-13L2-16Z',low);
  fill('M-5-15L.8-15L-2.7-7.6L3.7-9 -2-4.8Z','#04040332');
  line('M-4.75-2.3L2-3.4M-.5-3.6 L3-4.2M2-6L4.8-7.4',sun,.2);
  if(i===0){
   fill('M-4.5-19L-1-21L3-20L4-16L1.8-18Q-4.6-13-3.2-3L-6-3Z',grad(-4,-5,1,-7,'#b43212','#f24e11','#ffa12a'));
   fill('M-1-18L.77-18L3.34-4L1.32-3.78Z',gold);
   line('M-5.7-7L4.87-8','#6a291d',1);
   box(1.77,-8.9,2,1.8,navy)
  }
  else if(i===2){
   fill('M-3-21L2-20L4-16L-1-18Z',white);
   line('M3-17L4.34-2','#94adad',.37);
   box(-5,-.25,10,1.4,'#67422e');box(3,-.35,1.87,1.3,brass)
  } else line('M-6-9Q-1-7 5-10','#f9bc413e',.85)
 }
 // Two-segment IK keeps both feet planted and both hands gripping the line.
 function limb(ax,ay,bx,by,width0,width1,low,mid,hi){
  const l=Math.hypot(bx-ax,by-ay);
  local(ax,ay,Math.atan2(by-ay,bx-ax),()=>{
    const s=grad(0,-width0,0,width0,hi,mid,low);
    c.beginPath();c.moveTo(0,-width0);
    c.quadraticCurveTo(l*.57,-width0,l,-width1);
    c.arc(l,0,width1,-PI/2,PI/2);c.lineTo(0,width0);c.arc(0,0,width0,PI/2,PI*1.5);
    c.closePath();c.fillStyle=s;c.fill()
  })
 }
 function joint(ax,ay,bx,by,len,dir){
  const dx=bx-ax,dy=by-ay,d=Math.max(.01,Math.hypot(dx,dy));
  const b=Math.sqrt(Math.max(0,len*len-d*d*.25))*dir/d;
  return [(ax+bx)*.5-dy*b,(ay+by)*.5+dx*b]
 }
 function leg(i,hx,hy,x,far){
  const dark=i===2?'#716549':'#112535',mid=i===2?'#a79264':'#324755',hi=i===2?'#ceb77d':'#587481';
  const [kx,ky]=joint(hx,hy,x,-14,13,far?-.68:-.31);
  limb(hx,hy,kx,ky,3.32,2.56,dark,far?dark:mid,far?mid:hi);
  if(i===0)limb(kx,ky,x,-14,2.44,1.5,dark,far?dark:mid,far?mid:hi);
  else limb(kx,ky,x,-14,1.95,1.19,skin[i][0],skin[i][1],skin[i][2]);
  local(hx,hy,Math.atan2(hx-kx,ky-hy),()=>{
    fill('M-2.7 5L2.4 6 -1.2 7 -1.6 9 -2.5 9Z','#061a2b4b');
    line('M-.9 1L-1.4 12 M-2.3 11.4L1.9 11.5','#050f1347',.45);
    line('M-2.46 5L.74 5.9M-1.05 10.72L1.67 11','#e4efe93f',.38)
  });
  local(x,-13,0,()=>{
    fill('M-2.04-2L1.45-2L2-.2Q6 1.07 5.14 1.59L-2.45 1.4Z',i===2?'#f9e3b7':'#152630');
    box(-2.2,1.36,7.33,.42,i===2?'#87472c':'#a8b3a0')
  })
 }
 function arm(i,sx,sy,x,y,far){
  const [deep,mid,lit,sun]=skin[i],[m0,m1,m2,m3]=shirt[i];
  const [ex,ey]=joint(sx,sy,x,y,10.2,far?.53:.94);
  limb(sx,sy,ex,ey,2.37,1.61,deep,far?deep:mid,far?lit:sun);
  limb(sx,sy,sx+(ex-sx)*.66,sy+(ey-sy)*.66,2.88,2.36,m0,far?m0:m2,far?m1:m3);
  local(sx,sy,Math.atan2(ey-sy,ex-sx),()=>{
    line('M4.75-1.95Q6.5-1.05 5.14 1.93M.1 2L3 1.36 1 .94',m1,.46);
    line('M-1.2-2.2L3.55-2.1M3.2-1.25L4-.84',m3,.34)
  });
  limb(ex,ey,x,y,1.89,1.12,deep,far?mid:lit,far?lit:sun);
  oval(x,y,1.98,1.6,far?mid:lit,-.42);
  oval(x+.82,y-.8,1.11,.55,sun,-.46)
 }
 function person(i,a,e,t){
  const back=Math.max(0,Math.min(1,(a-.84)*.74)),pull=e*.43*(1+sin(t*8));
  const hx=-1.6-e*2.05-back*.8,hy=-37+2.8*e+.5*pull;
  const lean=.16+.065*sin(t*1.8)*.28-e*.42-back*.25;
  const sx=hx+sin(lean)*17,sy=hy-17*cos(lean)+.28*sin(t*2);
  const hand={x:sx+16.5-e*2.35-back*2.62-pull,y:sy+9.8-6.6*sin(a)-13.7*back+pull};
  leg(i,hx+1,hy,6,true);leg(i,hx-2,hy,-8,false);
  arm(i,sx+2,sy+.2,hand.x+1.45*cos(a),hand.y-1.45*sin(a),true);
  local(hx,hy,lean,()=>torso(i));
  limb(sx,sy-2,sx+.74,sy-5.5,1.9,1.42,skin[i][0],skin[i][1],skin[i][3]);
  local(sx+1.5,sy-8,.09-.14*back+e*.14,()=>head(i));
  arm(i,sx-1,sy,hand.x,hand.y,false);
  return hand
 }
 function face(canvas,i){
  const r=3;canvas.width=72*r;canvas.height=68*r;
  c=canvas.getContext('2d');c.setTransform(r,0,0,r,0,0);c.save();
  c.lineJoin=c.lineCap='round';
  const colors=['#ffbc43','#6fdfd1','#f78d41'];
  oval(36,35,32,32,white);oval(36,35,30,30,colors[i]);c.clip();
  for(let n=0;n<18;n++)local(36,35,n*PI/9,()=>fill('M0 0L-3.5 32L4 32Z','#fff4b846'));
  local(32,100,-.11,()=>{c.scale(2.91,2.52);torso(i)});
  limb(32,50,32,44,7.5,6.84,skin[i][0],skin[i][1],skin[i][2]);
  local(34,33,-.11,()=>{c.scale(3.83,3.83);head(i)});
  c.restore()
 }
 function boat(ctx,mode,angle,effort,t){
   c=ctx;c.save();c.lineJoin=c.lineCap='round';
   scenery(mode,false);
   if(mode===2){
    local(-58,-75.65,.05*sin(t*6),()=>{
      c.beginPath();c.moveTo(0,0);
      c.bezierCurveTo(4,1.5,6,1.8*sin(t*8),12,2+1.1*sin(t*8+.4));
      c.lineTo(0,4.87);c.closePath();
      c.fillStyle=grad(0,0,11,0,'#e34a22','#fe8e44','#d6472a');c.fill()
    })
   }
   const pt=person(mode,angle,Math.min(1,Math.max(0,effort||0)),t);
   scenery(mode,true);c.restore();return pt
 }
 function fingers(ctx,mode){
   c=ctx;c.save();
   const [,mid,light,hi]=skin[mode];
   oval(-.28,.18,1.59,1.54,mid);
   for(let n=0;n<3;n++)oval(-1.1+n*.81,.15-.12*n,.58,1.39,grad(0,-1,0,1,hi,light,mid),-.24);
   oval(.69,-.75,.52,1.22,hi,-.94);
   c.restore()
 }
 return {boat,face,fingers}
})();
