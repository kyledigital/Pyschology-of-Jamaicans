import{group,box,ell,plane,torus,glow,soft,cyl,rod,batch,sin,PI,label,round,path,rng}from'../probox3d/kit.js';
const ink='#171527',wood='#bc7642',orange='!#ff7537',white='!#fff3ba';
export const hazards=[
 ['jump','Mango crates'],['slide','Bamboo'],['dodge','Drums'],['spark',''],
 ['dodge','Jerk pan'],['jump','Coconut pile'],['slide','Wash line'],['dodge','Handcart'],['jump','Pothole'],['slide','Fish net']
];
function wheel(m,x,y,z){
 torus(m,x,y,z,.25,.052,ink).rotation.y=PI/2;
 for(let i=0;i<6;i++)box(m,x,y,z,.022,.019,.5,'#ded7b3').rotation.x=i*.52;
}
export function detail(m,k){
 if(k===4){
  for(let s of [-1,1]){rod(m,[s*.54,.21,0],[s*.54,1,0],.053,ink);wheel(m,s*.54,.28,0)}
  cyl(m,0,.99,0,.4,.4,1.51,'#bd4325',24).rotation.z=PI/2;
  for(let x of [-.68,.68])torus(m,x,.99,0,.4,.025,ink).rotation.y=PI/2;
  box(m,0,.98,.404,1.39,.045,.02,orange);
  cyl(m,.5,1.51,0,.083,.083,.46,ink);
  plane(m,0,1.18,.425,1.08,.27,label('JERK','#251c1b','#ffcb46',4));
  glow(m,0,.86,.44,1.7,'#ff5f00',.64,.45)
 }else if(k===5){
  for(let i=0;i<4;i++)for(let j=0;j<2;j++){
   let x=(i-1.5)*.4,z=j*.4-.2;ell(m,x,.25,z,.219,.25,.205,i%2?'#cd9d31':'#8ab52e');ell(m,x,.466,z,.06,.03,.07,wood)}
  for(let i=-1;i<=1;i++)ell(m,i*.39,.617,0,.225,.231,.22,'#cabb30');
  box(m,0,.09,.431,1.6,.13,.065,wood);
 }else if(k===6||k===9){
  for(let s of [-1,1])cyl(m,s*.917,1.07,0,.056,.065,2.14,wood);
  box(m,0,1.98,0,1.86,.035,.035,white);
  if(k===6)for(let j=-1;j<=1;j++){
   let shirt=group(m,j*.55,1.61,0),c=['#02a65a','#faac14','#ec5f43'][j+1];
   box(shirt,0,.02,0,.398,.64,.055,c);box(shirt,0,.25,0,.55,.18,.06,c);box(shirt,0,-.185,.034,.4,.062,.008,white);
   box(shirt,.12,.358,0,.04,.12,.09,wood);shirt.rotation.z=.12*j
  }else{
   for(let i=-4;i<=4;i++)for(let s of [-1,1])rod(m,[i*.17,1.23,0],[i*.17+s*.27,1.99,0],.016,'#ceaa71');
   for(let i=-4;i<=4;i++)ell(m,i*.2,1.22,0,.062,.09,.06,i%2?orange:white)
  }
 }else if(k===7){
  for(let s of [-1,1]){wheel(m,s*.674,.31,0);box(m,s*.48,.569,0,.077,.078,1.8,wood)}
  box(m,0,.62,0,1.42,.15,1.12,wood);
  for(let j=0;j<4;j++)box(m,0,.75+j*.145,0,1.39,.1,1.055,'#af5d23');
  for(let j=-2;j<=2;j++){ell(m,j*.243,1.25,0,.182,.211,.319,'#27764a');box(m,j*.24,.64,.576,.15,.064,.03,j%2?orange:white)}
 }else if(k===8){
  ell(m,0,.025,0,.92,.02,.64,'#cf955c');ell(m,0,.042,0,.815,.02,.59,'#080a10');ell(m,0,.061,0,.69,.01,.42,'#28435a');
  for(let s of [-1,1]){cyl(m,s*.746,.257,0,.024,.154,.495,orange);cyl(m,s*.746,.251,0,.084,.104,.096,white)}
 }
}
export function district(id,i){
 const g=group(),random=rng(i*91+133);
 if(id===1){
  for(let s of [-1,1]){
   for(let j=0;j<5;j++){
    let z=j*2-4;rod(g,[s*4.15,0,z],[s*4.15,2.78,z],.053,wood);
    for(let a=0;a<5;a++)box(g,s*5.42,2.89,z-.8+.4*a,3.18,.07,.404,a%2?'#efce94':'#cf4228').rotation.z=s*.11;
    box(g,s*4.61,.49,z,1.42,.87,1.91,'#84442c');
    for(let n=0;n<9;n++)ell(g,s*(4+.24*(n%3)),1,z-.58+.42*Math.floor(n/3),.174,.187,.194,j%2?'#7f9f1e':'#fe8c27')
   }
  }
 }else if(id===2){
  for(let s of [-1,1])for(let j=0;j<11;j++){
   let z=random()*10-5,x=3.72+random()*2;
   for(let a=0;a<4;a++){
    let X=y=>s*(x-y*y*.235);
    rod(g,[X(a),a*1.79,z],[X(a+1),(a+1)*1.79,z+.04],.096,'#496437',.08,6);
    cyl(g,X(a),a*1.79,z,.108,.11,.105,'#b4b973',6)
   }
   for(let n=0;n<8;n++)ell(g,s*random()*4,5.9+random()*1.5,z,.72,.131,.27,n%2?'#20473c':'#447544',6).rotation.z=random()*.9
  }
 }else if(id===3){
  box(g,14,-.27,0,21,.1,10.4,'#126475');
  for(let j=0;j<34;j++)box(g,5+random()*14,-.21,random()*10-5,random()*1.8,.016,.06,'#64bcca');
  for(let j=-2;j<=2;j++)cyl(g,3.8,.45,j*2,.072,.094,.91,wood);
  box(g,3.8,.734,0,.1,.127,10.2,'#f4efc6');
  if(i%2){
   let boat=group(g,6,.05,0);ell(boat,0,0,0,.84,.51,2.41,'#cb4e34');ell(boat,0,.18,0,.91,.349,2.45,'#f8d668');ell(boat,0,.32,0,.767,.282,2.14,'#11656d');
   rod(boat,[0,0,-1.64],[0,2.31,-1.64],.036,wood);glow(boat,0,2.31,-1.64,1,'#f89d4e',1)
  }
 }else if(id===4){
  for(let s of [-1,1])for(let j=0;j<53;j++){
   let z=random()*10-5,x=s*(3.68+random()*1.5),h=1.61+random()*1.61;
   rod(g,[x,0,z],[x+.28,h,z],.043,'#92864e',.033,5);
   for(let q of [-1,1])ell(g,x+.28+q*.28,h,z,.081,.68,.041,q===1?'#8a983a':'#3f6020',6).rotation.z=-q*.6
  }
 }
 batch(g);return g
}
