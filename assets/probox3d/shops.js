import {T,TAU,PI,group,mesh,geometry,canvas,texture,rng,abs,sin,cos,pow,max,min,mix,clamp,ramp,box,ell,rod,plane,ink,checkers,print,quad,label,soft,cyl,batch,path,vec,pick,flag,shadow,glow} from './kit.js';
import {palm,spreading,plant} from './greenery.js';
import {vehicle} from './traffic.js';
const paper='#fff3d3',gold='#ffc329',deep='#183034',beam='#463636',aluminium='#97999a',zinc='#6c7778',red='#c4331b',iron='#29383d';
const saved=new Map();
function asset(name,build){
 if(!saved.has(name))saved.set(name,build());
 return saved.get(name).clone()
}
const stores=[
 ["MISS V'S", 'PATTIES  •  COCO BREAD', '#008778','#df4531','#ffe6af','#ffbe1e'],
 ['RIDDIM', 'SOUND & ELECTRICAL', '#fad051','#183a50','#ffb034','#124e67'],
 ['CORNER CUTZ', 'BARBER SHOP', '#c85a32','#223533','#fdd588','#9e2923'],
 ['ISLAND FRESH','FRUIT & VEG', '#a8bf5b','#08564e','#f6edb7','#fe9531'],
 ['ONE STOP','MINI MART', '#f68035','#9d291b','#fff9da','#7ecabc'],
 ['BREEZE','BEACH BAR', '#2ab5bf','#0d3f59','#ffef9e','#dd5943'],
 ['TYRES & MORE','AUTO PARTS', '#52849f','#163557','#fee7ad','#ba4e37'],
 ['HOT JERK','PAN CHICKEN  •  FESTIVAL','#9b3420','#1c4a37','#ffdb8c','#f2a339'],
 ['BLUE RIDGE','COFFEE HOUSE', '#95a690','#5b382b','#fff3d2','#7b412e'],
 ['WEST END','SURF & DIVE', '#36aabc','#d8473b','#fff2bf','#1f6473']
];
function signArt(i){
 const [main,tag,c,bg,fg]=stores[i];
 return ink('shop-'+i,768,220,(a,w,h)=>{
  const r=rng(24+i);a.fillStyle=bg;a.fillRect(0,0,w,h);
  a.lineWidth=4;a.strokeStyle=fg;a.strokeRect(7,7,w-14,h-14);
  a.save();a.transform(1,-.018,-.128,1,10,4);
  print(a,main,w/2+5,87,158,'#23181d88',690);
  print(a,main,w/2,81,158,fg,690);
  a.restore();a.fillStyle=fg;a.fillRect(92,148,w-184,2);
  print(a,tag,w/2,177,39,fg,677,'ANInk',980);
  for(let k=0;k<12000;k++){a.fillStyle=k%2?'#512a1718':'#ffe2bc1e';a.fillRect(r()*w,r()*h,1+r()*1.45,1+r()*2.5)}
 })
}
function windowPanel(g,x,y,z,w,h,i,late=false){
 const frame=i%2?deep:'#674135';
 const lit=late&&i%3!==0;
 box(g,x,y,z,w+.123,h+.124,.119,frame);
 box(g,x,y,z+.07,w,h,.047,lit?'!#ffc871':i%3?'#294d5c':'#263c48');
 const border=i%2?paper:aluminium;
 for(let j=-1;j<=1;j++)box(g,x+w*.333*j,y,z+.105,.041,h,.043,border);
 for(let j=0;j<4;j++)box(g,x,y+h*(.386-.25*j),z+.11,w,.032,.036,border);
 box(g,x,y-h*.5-.075,z+.038,w+.266,.116,.21,border)
}
function tank(g,x,y,z,r){
 cyl(g,x,y,z,r,r,r*2.23,'#293136',12);
 for(let j=-2;j<=2;j++)cyl(g,x,y+j*r*.403,z,r*1.035,r*1.035,.045,'#414547',12);
 cyl(g,x,y+1.207*r,z,r*.31,r*.31,.14,deep,10)
}
function verandah(g,y,w,wall,accent,index,late){
 box(g,0,y+1.491,-2.384,w,3.049,4.151,wall);
 for(let s of [-1,1])windowPanel(g,s*w*.315,y+1.364,-.289,1.36,1.308,index,late);
 box(g,0,y+.996,-.24,1.296,2, .18,deep);
 box(g,0,y+1.508,-.115,.931,.636,.031,late?'!#fac078':'#316270');
 box(g,.4,y+.96,-.104,.102,.065,.056,gold);
 box(g,0,y,.25,w+.127,.196,1.48,paper);
 for(let s of [-1,1]){
  box(g,s*(w*.5-.18),y+1.5,.805,.166,2.91,.163,accent);
  box(g,s*(w*.5-.18),y+.332,.805,.325,.663,.312,accent);
  rod(g,[s*(w*.5-.18),y+2.174,.802],[s*(w*.5-1.01),y+2.915,.802],.072,accent,.072,4)
 }
 box(g,0,y+.907,.872,w,.108,.111,accent);box(g,0,y+.177,.872,w,.095,.112,accent);
 for(let k=-14;k<=14;k++)box(g,k*(w-.307)/28,y+.51,.873,.047,.711,.053,accent)
}
function awning(g,y,w,reach,color,pattern,late){
 for(let j=0;j<15;j++){
  const x=w*(j/15-.5+1/30),tone=j%2&&pattern?paper:color;
  box(g,x,y,reach/2+.182,w/15+.004,.077,reach+.321,tone).rotation.x=.241;
  box(g,x,y-reach*.143-.106,reach+.285,w/15+.004,.219,.066,tone)
 }
 for(const s of [-1,1]){
  rod(g,[w*.461*s,y-.79,.085],[w*.461*s,y-.254,reach+.275],.025,beam);
  box(g,w*.31*s,y-.137,.509,1.264,.047,.121,late?'!#ffdf98':'#e5e6d9')
 }
}
export function facade(index,late){
 return asset('store'+index+late,()=>{
  const g=group(),[name,tag,wall,bg,fg,accent]=stores[index],r=rng(30431+index);
  const w=8.26,upper=[0,2,5,6].includes(index);
  const trim=index%2?fg:accent,shutter=['#374a51','#a68c6c','#303f48','#67837f'][index%4];
  box(g,0,2.02,-2.33,w,4.252,4.66,wall);
  if(index%3===1)for(let i=0;i<22;i++)box(g,0,.131+i*.181,.012,w,.022,.026,'#70391b');
  box(g,0,.26,.012,w+.036,.669,.117,trim);
  box(g,0,.034,.591,w+.019,.184,1.431,'#989183');
  box(g,0,.116,.547,w-.114,.15,1.195,'#bcb3a3');
  // Open counter, shelves with tins and small takeaway display.
  box(g,-1.006,1.617,.04,4.314,2.801,.248,'#233230');
  box(g,-1.02,1.96,.176,4.044,1.851,.067,late?'!#a55325':'#252326');
  for(let i=0;i<3;i++){
   box(g,-1.008,1.267+i*.551,.265,3.924,.066,.258,beam);
   for(let j=0;j<15;j++){
    const k=.123+r()*.251;box(g,-2.828+j*.262,1.29+k/2+i*.551,.245,.114+r()*.091,k,.128,pick(r,[accent,wall,'#ddb86a',red,'#96a5a1','#4b773e']))
   }
  }
  box(g,-1.028,.676,.219,4.32,1.049,.249,wall);
  box(g,-1.028,1.22,.306,4.426,.126,.642,fg);
  for(let j=0;j<9;j++)box(g,-3.05+j*.51,2.078,.402,.034,1.658,.033,deep);
  for(let j=0;j<2;j++)box(g,-1.01,1.668+j*.629,.408,4.165,.036,.033,deep);
  if(index%2===0){
   const lettering=index===0?'HOT PATTIES':index===2?'OPEN':'WELCOME';
   plane(g,-1.22,.776,.354,2.985,.584,label(lettering,wall,fg,5));
  }
  // Corrugated roller or timber door.
  box(g,2.38,1.601,.076,1.921,2.819,.147,deep);
  for(let i=0;i<22;i++)box(g,2.38,.342+i*.119,.155,1.723,.104,.051,shutter);
  box(g,2.341,.255,.246,1.845,.098,.16,iron);
  if(index%2){
   box(g,2.291,1.721,.209,1.037,1.816,.05,accent);
   plane(g,2.291,1.721,.239,.944,1.729,label('876',bg,fg,.74))
  }
  for(const s of [-1,1])box(g,3.863*s,1.657,.158,.27,3.462,.513,bg);
  box(g,0,4.115,.302,w+.4,.231,.916,paper);
  box(g,-.076,3.661,1.057,5.633,1.134,.194,deep);
  plane(g,-.076,3.661,1.159,5.566,1.084,signArt(index));
  awning(g,2.849,w-.461,1.26,index===0?gold:bg,index!==1&&index!==6,late);
  if(upper)verandah(g,4.325,w,accent,paper,index,late);
  const top=upper?7.29:4.301;
  const roof=index%3?zinc:'#923e2e';
  box(g,0,top+.07,-1.68,w+.49,.151,5.98,roof).rotation.x=.076;
  for(let j=0;j<26;j++)box(g,4.239-j*.339,top+.151,-1.68,.044,.044,5.991,roof).rotation.x=.076;
  box(g,0,top-.155,1.279,w+.58,.201,.151,index%2?accent:paper);
  if(index!==3)tank(g,2.378,top+.962,-2.721,.699);
  if(upper)rod(g,[-2.133,7.266,-2.066],[-2.133,9.33,-2.066],.038,iron);
  if(index===2){
   for(let k=0;k<11;k++)cyl(g,1.366,.751+k*.151,.434,.127,.127,.152,[red,paper,'#214a97',paper][k%4],8)
  }
  return batch(g)
 })
}
export function house(index,late){
 return asset('house'+index+late,()=>{
  const g=group(),w=7.75,tone=['#efb676','#63aea4','#d78979','#9fca91','#fff0c6'][index],tile=['#853e33','#428f85','#843d45','#275561','#8d8c7e'][index];
  const high=index===2||index===4,h=high?6.203:3.31;
  box(g,0,h*.5-.1,-2.8,w,h+.31,5.6,tone);
  box(g,0,.18,-2.631,w+.213,.688,6.062,'#a09682');
  for(const s of [-1,1])windowPanel(g,s*2.198,1.787,.044,1.627,1.397,index,late);
  box(g,-.281,1.518,.054,1.294,2.269,.238,deep);
  box(g,-.28,1.221,.197,1.116,1.517,.064,'#704135');
  box(g,0,.508,.907,3.55,.267,1.886,'#ded1b8');
  for(let j=0;j<3;j++)box(g,0,.1+j*.162,2.617-j*.287,2.85-j*.25,.236,.388,'#b7b1a1');
  for(const s of [-1,1]){
   cyl(g,s*1.539,1.771,1.576,.114,.127,2.42,paper,7);
   box(g,s*1.539,.925,1.576,.343,.677,.35,paper)
  }
  box(g,0,2.989,1.054,4.562,.197,2.382,tile).rotation.x=.131;
  if(high)verandah(g,3.16,w,tone,paper,index,late);
  for(const side of [-1,1]){
   const roof=box(g,0,h+.47,-2.76+side*1.62,w+.696,.151,3.802,tile);roof.rotation.x=.31*side;
   for(let k=0;k<16;k++)box(g,-4+k*.531,h+.568,-2.76+side*1.62,.045,.06,3.76,tile).rotation.x=.31*side
  }
  box(g,0,h+.395,-2.76,w-.01,.867,2.92,tone);
  for(const s of [-1,1]){
   box(g,2.792*s,.541,3.468,2.613,1.236,.184,tone);box(g,2.792*s,1.174,3.468,2.618,.108,.218,paper);
   box(g,1.534*s,.744,3.468,.325,1.656,.34,paper);
   for(let k=0;k<5;k++)box(g,s*(.105+k*.302),.723,3.481,.053,1.441,.051,iron);
  }
  box(g,0,1.424,3.466,3.011,.068,.059,iron);box(g,0,.177,3.466,3.011,.068,.059,iron);
  return batch(g)
 })
}
export function stall(index=0){
 return asset('stall'+index,()=>{
  const o=group(),r=rng(1200+index);
  for(const s of [-1,1]){
   box(o,.931*s,1.11,0,.081,2.23,.082,beam);
   box(o,.87*s,.392,.063,.143,.79,.523,beam)
  }
  box(o,0,.437,.082,2.21,.659,.684,index?'#078278':'#e3952d');
  for(let i=0;i<5;i++)box(o,0,.21+i*.118,.44,2.197,.025,.031,'#7e503c');
  box(o,0,.812,.123,2.336,.117,.921,'#99653c');
  for(let i=0;i<3;i++){
   const x=(i-1)*.729;
   box(o,x,.932,.131,.688,.151,.749,'#c48742');
   for(let k=0;k<12;k++)ell(o,x+r()*.547-.271,1.014+r()*.153,r()*.634-.181,.086,.095,.086,[gold,'#51a034',red][i],6,4)
  }
  const canopy=group(o,0,2.221,.088);
  const n=12;
  for(let j=0;j<n;j++){
   const pts=[[0,.617,0]];
   for(let k=0;k<2;k++){const t=TAU*(j+k)/n;pts.push([1.64*cos(t),.047,1.333*sin(t)])}
   const color=[gold,'#da3926',paper,'#007e65'][j%4];
   const g=geometry(pts.flat(),[0,2,1,0,1,2]);mesh(canopy,g,color);
   const a=pts[1],b=pts[2];
   quad(canopy,[a,b,[b[0],-.114,b[2]],[a[0],-.114,a[2]]],color)
  }
  plane(o,0,.595,.478,1.198,.317,label(index?'COOL JELLY':'FRESH FRUIT','#155e51',paper,4));
  return batch(o)
 })
}
export function tower(){
 return asset('clock',()=>{
  const g=group(),brick='#a95c42',stone='#ffe3bc';
  for(const [y,w,h,c] of [[.5,2.8,1.33,stone],[1.12,2.566,.29,beam],[3.179,2.127,3.983,brick],[5.22,2.346,.373,stone],[6.659,2.19,2.691,brick],[8.12,2.512,.375,stone]])box(g,0,y,0,w,h,w,c);
  const face=ink('clock-dial',256,256,(a,w,h)=>{
   a.translate(128,128);
   a.fillStyle=paper;a.beginPath();a.arc(0,0,126,0,TAU);a.fill();
   for(let i=0;i<12;i++){a.rotate(PI/6);a.fillStyle=deep;a.fillRect(-4,-116,8,24)}
   a.rotate(.628);a.fillRect(-6,-89,12,94);a.rotate(2.356);a.fillRect(-7,-61,14,72)
  },true,true);
  for(let i=0;i<4;i++){
   const wall=group(g);wall.rotation.y=i*PI/2;
   cyl(wall,0,6.681,1.108,.947,.947,.105,deep,24).rotation.x=PI/2;
   plane(wall,0,6.681,1.166,1.641,1.641,face);
   box(wall,0,3.592,1.079,.632,1.881,.057,deep);
   for(let j=0;j<11;j++)box(wall,0,2.8+j*.143,1.127,.598,.044,.069,'#59493d');
   for(const s of [-1,1])box(wall,s*.985,4.625,1.089,.143,6.506,.121,stone)
  }
  cyl(g,0,9.2,0,.519,1.964,1.894,'#497a74',4).rotation.y=PI/4;
  cyl(g,0,10.342,0,.417,.525,.441,stone,8);cyl(g,0,11.122,0,.025,.65,1.162,'#39756e',6);
  rod(g,[0,11.14,0],[0,12.385,0],.037,gold);
  return batch(g)
 })
}
export function utility(light,late){
 return asset('pole'+light+late,()=>{
  const g=group();
  cyl(g,0,4.441,0,.083,.143,9.121,'#614735',9);
  for(let j=0;j<2;j++){
   box(g,0,8.695-j*.91,0,2.594,.115,.122,'#634b3e');
   for(let k=-1;k<=1;k++)cyl(g,k*1.112,8.837-j*.91,0,.079,.069,.183,aluminium,7)
  }
  cyl(g,.291,6.798,0,.267,.257,.687,aluminium,9);
  box(g,0,1.103,0,.288,.912,.251,'#cec593');
  if(light){
   rod(g,[0,6.166,0],[1.817,7.17,0],.054,iron);
   rod(g,[1.817,7.17,0],[2.613,7.233,0],.057,iron);
   box(g,2.611,7.236,0,.846,.135,.363,iron);box(g,2.626,7.165,0,.662,.068,.298,late?'!#ffdd7e':paper);
   if(late)glow(g,2.633,7.1,.011,4.162,'#ffb33a',.69)
  }
  return batch(g)
 })
}
function wireBundle(g,a,b){
 for(let i=-1;i<3;i++){
  const x=i<2?i*1.112:.19,y=i<2?8.918:7.94;
  const mid=[(a[0]+b[0])/2+x,(a[1]+b[1])/2+y-(i===2?1.73:1.034),(a[2]+b[2])/2];
  const o=path(g,[[a[0]+x,a[1]+y,a[2]],mid,[b[0]+x,b[1]+y,b[2]]],i===2?.028:.014,'#272631',4,false,9);
  o.castShadow=false
 }
}
function fence(n){
 return asset('wall'+n,()=>{
  const g=group();
  if(n===0){
   box(g,0,.364,0,12.08,.81,.362,'#b7b5ac');
   box(g,0,.808,0,12.15,.13,.483,'#e1c5a3');
   for(let i=-2;i<3;i++)box(g,i*2.67,.591,.042,.324,1.269,.561,'#918c7d')
  }else{
   for(let i=-5;i<=5;i++)box(g,i*1.06,.431,0,.182,.944,.171,'#fff0c9');
   for(let k=0;k<2;k++)box(g,0,.348+k*.442,0,12.116,.115,.148,n===1?'#4d7168':'#f5ede0')
  }
  return batch(g)
 })
}
function board(title,side,small=false){
 return asset('road-sign'+title+side+small,()=>{
  const g=group(),w=small?2.38:3.701,h=small?.914:1.365;
  for(const s of [-1,1])cyl(g,s*w*.324,1.671,0,.05,.067,3.29,'#676762',6);
  box(g,0,3.079,0,w,h,.116,'#566366');
  const sign=ink('direction-'+title+small,768,266,(a,w,h)=>{
   a.fillStyle='#0e5948';a.fillRect(0,0,w,h);a.strokeStyle=paper;a.lineWidth=9;a.strokeRect(10,10,w-20,h-20);
   print(a,title.toUpperCase(),384,104,156,paper,707);
   print(a,'J A M A I C A',384,204,43,'#ffdf74',507,'ANInk')
  });
  plane(g,0,3.079,.063,w-.047,h-.047,sign,side?0:PI);
  if(!side)plane(g,0,3.079,-.061,w-.047,h-.047,sign,PI);
  return batch(g)
 })
}
function pennants(g,a,b){
 const pts=[a,[(a[0]+b[0])*.5,(a[1]+b[1])*.5-.86,(a[2]+b[2])*.5],b];
 path(g,pts,.012,'#392d28',4,false,12);
 for(let i=1;i<25;i++){
  const f=i/25,t=f*2-1,u=mix(a[0],b[0],f),v=mix(a[1],b[1],f)-.86*(1-t*t),z=mix(a[2],b[2],f);
  const pts=[[u-.186,v,z],[u+.186,v,z],[u,v-.476,z+.118*sin(i)]];
  const c=[gold,paper,'#169052','#111c21','#e65032'][i%5];mesh(g,geometry(pts.flat(),[0,1,2,2,1,0]),c)
 }
}
const names={
 kingston:['Half-Way Tree','Eastwood Park','Red Hills Road','Kingston'],
 coast:['Montego Bay','Ironshore','Rose Hall','Falmouth'],
 hills:['Mandeville','Williamsfield','Christiana','Manchester'],
 west:['Savanna-la-Mar','Little London','Negril','West End'],
 east:['Port Antonio','Drapers','Fairy Hill','Boston Bay']
};
export function villages(scene,road){
 const root=group(scene),active=new Map();
 let run,route,late,cacheKey='';
 // Reuse a small ring of roadside chunks, all seeded by route and distance.
 function chunk(i){
  const p=group(root),z=i*36,rd=rng((i+11)*31731+run.route.no*1327);
  const local=group(p);
  const nearStart=i===0||i===-1;
  const city=route==='kingston',rural=route==='hills',west=route==='west';
  const stop=run.events.find(e=>e.z>=z-4&&e.z<z+40&&e.type==='gas');
  const put=(o,s,x,y=0,angle=0,scale=1)=>{
   p.add(o);road.place(o,s,x,y);o.rotateY(angle);o.scale.setScalar(scale);return o
  };
  const veg=(o,s,x,h,scale=1)=>put(o,s,x,h,rd()*TAU,scale);
  for(const sign of [-1,1]){
   const sea=!city&&!rural&&sign===(west?1:-1),turn=-sign*PI/2;
   const portside=sea&&(!nearStart||sign<0);
   const point=z+3.7+sign*.28,side=sign*6.455;
   const empty=(s)=>sign>0&&stop&&abs(stop.z-s)<6;
   const nearPick=s=>sign<0&&run.events.some(e=>e.type==='pick'&&abs(e.z-s)<4.12);
   const open=s=>!empty(s)&&!nearPick(s)&&abs(s)>5&&run.checks.every(c=>abs(c.z-s)>3)&&abs(s-run.end)>5;
   if(!portside||i%3===1){
    // The overhead cable is continuous even across empty service bays.
    const a=road.point(point,side,.138),b=road.point(point+36,side,.138);
    if(open(point)||i===0)put(utility(true,late),point,side,.141,sign<0?0:PI);
    if(!portside)wireBundle(local,a,b)
   }
   for(let j=0;j<3;j++){
    const s=z+5+j*12,market=nearStart||i%4===2;
    if(portside){
     put(fence(1),s,sign*7.465,.126,turn);
     if(rd()>.31||nearStart)veg(palm((j+i+30)%4),s+rd()*3,sign*8.207,-.024,.72+rd()*.471);
     veg(plant(j),s-2,sign*7.173,.141,.76);
     if(i%3===1&&j===1&&open(s))put(stall(1),s,sign*7.2,.139,turn,.84)
    }else{
     const start=nearStart&&j===2&&i===-1&&sign>0;
     const urban=city?rd()<.771:market||rd()<.257;
     if(start&&city){
      put(facade(0,late),s,sign*9.676,.139,turn+.016,1.071);
      put(stall(0),s-3.79,sign*6.734,.153,turn-.192,.896)
     }else if(urban&&!empty(s)){
      const list=city?[0,1,2,3,4,6,7]:rural?[8,3,4,1]:[5,3,7,9,4];
      const type=pick(rd,list);
      put(facade(type,late),s,sign*(9.6+rd()*1.6),.12,turn,.899+rd()*.321);
      if(rd()<.344&&open(s-3.24))put(stall(j%2),s-3.24,sign*7.23,.157,turn-.096,.85)
     }else if(!empty(s)){
      put(house((j+i+15)%5,late),s,sign*(12.4+rd()),.12,turn,.931+rd()*.124)
     }
     // Secondary roof line and trees beyond the first lot.
     const x=sign*(15.936+rd()*4.361);
     if(!city||rd()>.48)veg(spreading((j+i+18)%3),s+3,x,.083,1.16+rd()*.521);
     else{
      const height=4.951+rd()*5.661,w=6.95+rd()*5.777;
      const b=group(local);road.place(b,s,x+sign*6.42,-.11);b.rotateY(turn);
      box(b,0,height/2,0,w,height,7.382,pick(rd,['#d6cbbb','#9ca3a4','#c39478','#c7a77f']));
      for(let floor=3;floor<height-.23;floor+=2.81)box(b,0,floor,0,w*.937,.915,7.44,late?'#634640':'#395164')
     }
     const k=s+5.074;
     if((rd()>.36||nearStart)&&!empty(k)){
      const green=rural?spreading((j+i+18)%3):palm((j+i+20)%4);
      veg(green,k,sign*(8.362+rd()*.757),.161,.988+rd()*.581)
     }
     if(open(k)&&rd()>.31)veg(plant((i+j+27)%3),k,sign*7.038,.141,.725+rd()*.27)
    }
   }
  }
  if(i===0){
   if(city)put(tower(),30,7.95,.162,-.51,.929);
   put(board(run.route.from,true,true),13.873,-6.992,.157,.078);
   if(city||rural)pennants(local,road.point(25,-7.51,6.701),road.point(27,7.81,6.841));
   put(stall(1),10.436,6.832,.151,-1.547,.81)
  }else if(i===-1){
   if(city)put(tower(),-22.223,7.713,.145,-.113,1.122);
   put(board(run.route.from,false),-15.285,-7.042,.148,0,1);
   if(!rural)pennants(local,road.point(-18.2,-7,6.442),road.point(-15.5,7,6.338));
   put(vehicle('van',6),-19.256,4.166,.02,0,.977)
  }else if(i>0&&z<run.end-75){
   if(i%4===1)put(board(names[route][Math.min(3,Math.floor(z/run.end*4))],true),z+17,-7.23,.149,.12,.94);
   if(i%6===3)pennants(local,road.point(z+13,-7.2,6.252),road.point(z+14,7.2,6.413));
   if(i%8===3&&city)put(tower(),z+7,8.489,.163,-.442,.785)
  }
  batch(local);p.userData.temp=local;
  return p
 }
 function release(p){
  root.remove(p);p.userData.temp.traverse(o=>{if(o.geometry?.userData.packed)o.geometry.dispose()})
 }
 function render(r,menu,mirror){
  const key=r.route.id+r.rush;
  if(key!==cacheKey){
   active.forEach(release);active.clear();route=r.route.id;late=r.rush;cacheKey=key
  }
  run=r;
  const k=Math.floor(r.z/36);
  const lo=menu?-3:k-(mirror?2:1),hi=menu?2:k+5;
  for(const [n,p] of active)if(n<lo||n>hi){release(p);active.delete(n)}
  for(let i=lo;i<=hi;i++){
   let p=active.get(i);
   if(!p){p=chunk(i);active.set(i,p)}
   p.visible=menu||i*36-r.z<165&&i*36-r.z> (mirror?-109:-53)
  }
 }
 return {render}
}
