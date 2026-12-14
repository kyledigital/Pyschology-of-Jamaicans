import {T,PI,TAU,sin,cos,rng,pick,low,group,rod,torus,ell,cyl,path,plane,box,geometry,mesh,batch,soft,flag,ink,print,label} from '../probox3d/kit.js';
const timber='#854823',lime='#badd43',wood='#df9a41',paper='#fff2b8',green='#0c6d4d';
const leafs=['#287637','#75b02c','#37a64a','#a4cd37','#39902b','#66ae42'];
function frond(parent,az,L,width,dip,c){
 const p=group(parent);p.rotation.y=az;
 const pts=[],ix=[];
 for(let j=0;j<=10;j++){
  const a=j/10,mid=1.47*a-(1.5+dip)*a*a;
  const h=width*Math.pow(sin(a*PI),.7)*(j===6||j===3?.62:1);
  const i=pts.length/3;
  pts.push(L*a+h*.36,L*mid-h*.58,h,L*a,L*mid,0,L*a+h*.6,L*mid-h*.73,-h);
  if(j)ix.push(i-3,i,i-2,i,i+1,i-2,i-2,i+1,i-1,i+1,i+2,i-1)
 }
 const g=geometry(pts,ix);
 const back=g.getAttribute('normal').array;
 // Back faces use separate normals so the fronds stay light from both sides.
 for(let i=0;i<back.length;i+=3)if(back[i+1]<0){back[i]*=-1;back[i+1]*=-1;back[i+2]*=-1}
 const n=pts.length/3;
 mesh(p,geometry([...pts,...pts],[...ix,...ix.slice().reverse().map(i=>i+n)],null,[...back,...Array.from(back,v=>-v)]),c);
 if(L>1.3)for(let j=0;j<8;j++){
  const x=j/10,y=x+.1,a=q=>L*(1.47*q-(1.5+dip)*q*q)+.014;
  rod(p,[x*L,a(x),0],[y*L,a(y),0],.019,'#a9c94d',.012,3)
 }
}
function palm(p,rnd,H){
 const top=group(p,.166*H,H,0);
 for(let i=0;i<8;i++){
  const u=i/8,v=(i+1)/8;
  rod(p,[H*u*u*.166,H*u,0],[H*v*v*.166,H*v,0],H*(.029-.01*u),i%2?'#9d6630':'#ad7a40',H*(.025-.01*u),7)
 }
 for(let i=0;i<12;i++)frond(top,i*2.4,H*(.36+rnd()*.27),H*.062,.25-i*.06,pick(rnd,leafs));
 for(let i=0;i<4;i++)low(top,.23*sin(i*2),-.124,.23*cos(i*2),.165,.224,.165,'#a9bd26')
}
function hut(parent,x,z,mirror){
 const h=group(parent,x,.23,z);h.rotation.y=mirror?1.1:-1.1;
 for(let j=-5;j<=5;j++)box(h,0,0,.185*j,3.64,.126,.178,j%2?'#996437':'#dc9046');
 for(let i of [-1,1])for(let j of [-1,1])rod(h,[i*1.5,-.5,j*.728],[i*1.5,2.21,j*.728],.068,timber);
 for(let j=-10;j<11;j++)box(h,j*.139,.42,.73,.137,.84,.124,j%2?'#07806c':'#026852');
 box(h,0,.89,.74,3.1,.13,.45,wood);
 for(let j=-7;j<8;j++)low(h,j*.17,1.075,.686,.135,.154,.138,j%3?'#8eac27':'#e2ce28');
 for(let i=-7;i<=7;i++)for(let d of [-1,1]){
  const c=i%2?'#fb4927':'#ffcf47';
  box(h,i*.265,2.328,.616*d,.266,.095,1.466,c).rotation.x=d*.498;
  box(h,i*.265,1.936,1.246*d,.265,.145,.048,c)
 }
 plane(h,0,1.618,1.262,2.46,.502,label('COCONUT STOP','#0b4537','#ffe591',5,true));
 plane(h,0,1.241,.72,1.864,.21,label('FRESH  •  COLD','#f24e21','#fff1cd',7,true))
}
function span(p){
 const g=group(p,0,0,-21);
 for(let i=-1;i<=1;i+=2){
  for(const z of [-.64,.64]){
   box(g,i*6.5,2.4,z,.27,5.1,.27,timber);
   path(g,[[-6.5,4.96,z],[0,3.03,z],[6.5,4.96,z]],.035,'#492b27',5);
   for(let j=-6;j<7;j++)rod(g,[j,2.78,z],[j,3.023+.046*j*j,z],.028,timber)
  }
 }
 for(let j=-29;j<=29;j++)box(g,.24*j,2.67,0,.232,.13,1.59,j%3?wood:timber);
 for(let i=-13;i<=13;i++){
  const x=i*.476,y=3.032+.046*x*x;
  const b=mesh(g,geometry([x-.197,y,.682,x,y-.427,.73,x+.195,y,.682],[0,1,2]),['#ffe823','#08aa71','#ff5836','#f9d990'][(i+13)%4]);b.material.side=T.DoubleSide
 }
}
export function rainforest(scene){
 const rnd=rng(8182);
 const far=group(scene);
 for(let j=0;j<3;j++)for(let i=-6;i<=6;i++){
  const h=5+rnd()*11+Math.abs(i)*1.53;
  low(far,i*9+rnd()*4,-1,-49+7*j,11,h,8,['#3575a1','#147575','#15634d'][j],2)
 }
 for(let i=0;i<28;i++){
  const x=rnd()*92-46,y=9+rnd()*14;
  for(let j=0;j<4;j++)low(far,x+j*2,y+rnd()*1.8,-37-rnd()*4,4,1+rnd()*2.4,3,'!#fff8d8',1)
 }
 batch(far);
 const banks=[];
 for(let i=0;i<4;i++){
  const chunk=group(scene);banks.push(chunk);
  for(const d of [-1,1]){
   for(let j=0;j<9;j++){
    const z=-j*2.1;
    low(chunk,d*10,-.12,z,4.53,1.327,3.7,'#948541',1);
    for(let k=0;k<5;k++){
     const x=(k*2.184+j)*3.63;
     low(chunk,d*(7.28+k*.35),1.86+.54*k+.48*sin(x),z+.84*cos(x),1.05,.96,.983,['#4a8e31','#1c6932','#105d40','#629a31','#368342'][k],1)
    }
    low(chunk,d*11.7,1.02,z,4.95,2.13+rnd()*2.54,3.56,'#1b7342',1);
    low(chunk,d*14,4.1,z,4.92,1.32+rnd()*3.35,2.31,pick(rnd,leafs),1);
    for(let k=0;k<3;k++){
     const r=.51+rnd()*.58;
     low(chunk,d*(6.22+rnd()*.78),.055,z+rnd()*.7,r,r*.6,r*.84,pick(rnd,['#526d56','#798877','#38594a','#b2ab74']),1);
     low(chunk,d*(6.87+rnd()*.8),.83,z+k*.61,1.1,r,1.05,pick(rnd,leafs))
    }
    if(j%2===0){
     let bush=group(chunk,d*6.49,.44,z);
     for(let f=0;f<7;f++)frond(bush,f*2.4,.58+rnd()*.61,.29,-.26-rnd()*.75,pick(rnd,leafs));
     for(let k=0;k<6;k++)low(bush,.42*-d,.39+rnd()*.47,rnd()-.48,.092,.176,.077,k%2?'#fe5830':'#ffb72b')
    }else {
     const tree=group(chunk,d*(6.09+rnd()*.85),.23,z);
     tree.rotation.y=(d>0?PI:0)+rnd()-.5;palm(tree,rnd,4.2+rnd()*4.9)
    }
    if(j%3===0){
     const a=group(chunk,d*5.29,0,z);
     for(let k=0;k<6;k++)cyl(a,(rnd()-.6)*1.12,.018,rnd()*.9,.084+rnd()*.163,.05,.012,'#81b83b',8);
     for(let k=0;k<8;k++)ell(a,.072*cos(k*.79),.067,.072*sin(k*.79),.089,.058,.039,k%2?'#ff86aa':'#fff5ee',6).rotation.y=-k*.79
    }
   }
  }
  if(i%2===0)hut(chunk,4.91,-5.2,false);else hut(chunk,-5.21,-2.1,true);
  batch(chunk)
 }
 const bridge=group(scene);span(bridge);batch(bridge);
 const wake=group(scene);
 for(let i=0;i<116;i++){
  const x=rnd()*12-6,z=rnd()*28-22;
  const b=low(wake,x,.018,z,.031+rnd()*.164,.006,.016+rnd()*.066,'!#a3f8e2');
  b.rotation.y=rnd()*.44
 }
 batch(wake);
 return (dist,t)=>{
  banks.forEach((p,i)=>p.position.z=((dist-i*18+70)%72+72)%72-46);
  bridge.position.z=((dist+49)%72)-49;
  bridge.visible=bridge.position.z<21.35;
  wake.position.z=sin(t*.46)*.66;wake.position.y=.006*sin(t*3.62)
 }
}
