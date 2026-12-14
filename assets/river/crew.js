import {T,PI,TAU,sin,cos,group,ell,box,rod,cyl,low,torus,path,round,profile,soft,plane,batch,ink,flag,rng} from '../probox3d/kit.js';
const dark='#27192b',hat='#ffbc52',gold='#ffb422',coral='#f34d34',cream='#fff5d4',blue='#065869',brown='#864124',guest='#bb6035';
const sides=[-1,1];
function smile(p,cap){
 const skin=cap?brown:guest;
 // A high cheek line and a separate chin keep the smile readable at phone scale.
 profile(p,[[-.262,.067,.113,.048],[-.235,.152,.17,.034],[-.135,.213,.21,.02],[.02,.245,.239],[.15,.233,.218],[.22,.17,.163],[.265,.058,.078]],skin,22);
 if(cap){
  profile(p,[[-.289,.08,.104,.06],[-.264,.152,.178,.053],[-.157,.216,.217,.027],[-.11,.207,.22,.02]],dark,18);
  ell(p,0,.136,-.054,.256,.175,.246,dark);
  cyl(p,0,.234,0,.41,.439,.025,hat,32);
  cyl(p,0,.321,0,.221,.291,.17,hat,22);
  cyl(p,0,.284,0,.277,.29,.058,'#084c45',22);
  cyl(p,0,.282,0,.279,.281,.012,'#f7c539',22);
  torus(p,0,.24,0,.424,.014,'#995427',32).rotation.x=PI/2;
  for(let i=0;i<16;i++)ell(p,.192*cos(i*.393),.12,-.06+.173*sin(i*.393),.054,.092,.061,i%2?'#1c1726':'#281929',8);
  for(let i=0;i<13;i++)torus(p,0,.229,0,.291+i*.011,.0025,'#bc7732',32,3).rotation.x=PI/2;
 }else{
  const rnd=rng(42);
  for(let i=0;i<36;i++){
   const a=TAU*i/36,r=.14+rnd()*.056;
   const x=.255*cos(a),y=.21+.21*sin(a),z=-.16+rnd()*.1;
   ell(p,x,y,z,r,r,r,i%3?dark:'#392033',10);
   for(let j=0;j<5;j++)ell(p,x+r*cos(j*1.35)*.79,y+r*sin(j*1.35)*.82,z+r*.48,.058,.064,.068,j%2?'#2e1927':'#422237',8)
  }
  ell(p,0,.15,-.14,.335,.26,.29,dark);
  ell(p,0,.174,.002,.266,.095,.246,coral).rotation.z=.16;
  for(const d of sides)ell(p,-.12+d*.08,.242,.196,.105,.068,.056,coral).rotation.z=d*.52;
  ell(p,-.126,.23,.215,.055,.064,.062,gold);
 }
 for(const d of sides){
  ell(p,d*.227,-.05,.005,.051,.072,.039,skin);
  if(!cap)torus(p,d*.245,-.155,.043,.073,.01,gold).rotation.y=d*.64;
  else ell(p,d*.24,-.087,.05,.017,.017,.017,gold);
  const shade=group(p,d*.11,.006,.218);shade.rotation.y=d*.39;
  path(p,[[d*.037,.098,.218],[d*.114,.122,.189],[d*.181,.103,.141]],.012,dark);
  ell(p,d*.139,-.085,.178,.069,.047,.015,cap?'#803e23':'#c75332').rotation.y=d*.56;
  ell(shade,0,0,0,.118,.091,.018,cap?dark:cream,18);
  ell(shade,0,0,.008,.104,.076,.019,'#153147',22);
  path(shade,[[-.081,-.023,.017],[0,-.043,.026],[.076,-.021,.019]],.008,'#255669');
  torus(shade,0,0,.006,.11,.006,cap?'#deb355':'#ffdf8e').scale.y*=.79;
  rod(shade,[-.065,.011,.025],[-.033,.053,.025],.008,'!#9ed5d2');
  rod(shade,[-.035,.017,.028],[-.014,.047,.028],.004,'!#c5f7fa');
  rod(p,[d*.203,.037,.181],[d*.251,.017,0],.012,cap?dark:cream);
  if(cap)ell(p,d*.118,-.111,.197,.087,.034,.02,dark).rotation.z=-d*.39
 }
 rod(p,[-.04,.008,.244],[.04,.008,.244],.012,cap?dark:cream);
 ell(p,0,-.065,.24,.057,.044,.044,skin);
 const gum=cap?dark:'#a31e33';
 ell(p,0,-.155,.232,.113,.053,.022,gum);
 path(p,[[-.098,-.134,.238],[-.05,-.154,.253],[.033,-.159,.254],[.093,-.133,.24]],.017,cream)
}
function body(p,cap){
 const skin=cap?brown:guest;
 rod(p,[0,.31,0],[0,.53,0],.114,skin,.085);
 const vest=cap?'#008378':'#ff7028';
 profile(p,[[-.17,.207,.151],[.011,.221,.143],[.278,.30,.174],[.35,.248,.143],[.406,.123,.11]],cap?vest:cream,15);
 for(const d of sides){
  if(!cap){
   round(p,d*.137,.126,.073,.216,.509,.282,.075,vest).rotation.z=-d*.083;
   round(p,d*.137,.257,.216,.119,.046,.008,.004,'#fff5aa').rotation.z=-d*.083;
   for(let k=0;k<6;k++)ell(p,d*.137,.212-k*.049,.217,.005,.013,.003,'#cb431f',6);
  }
  if(cap){
   for(let i=0;i<9;i++){
    const x=d*(.08+.048*(i%3)),y=.255-.035*i;
    const flower=group(p,x,y,.168-.042*(i%3));flower.rotation.y=d*.54;
    for(let j=0;j<5;j++){
     const a=j*1.256;
     ell(flower,.018*cos(a),.018*sin(a),0,.021,.009,.007,i%2?'#a3efac':'#ffd445',6).rotation.z=a
    }
   }
   round(p,d*.103,.357,.126,.126,.153,.042,.015,'#08645f').rotation.z=-d*.42
  }
 }
 if(!cap)for(const y of [-.032,.125]){
  round(p,0,y,.106,.506,.046,.268,.02,blue);
  round(p,0,y,.247,.096,.054,.027,.006,dark)
 }
 if(cap){
  cyl(p,0,.402,0,.133,.163,.071,coral);
  rod(p,[.041,.4,.123],[.113,.242,.206],.052,coral,.014)
 }
 return group(p,0,.675,.025)
}
function arm(p,a,b,c,cap){
 const skin=cap?brown:guest;
 const mid=a.map((v,i)=>v*.41+.59*b[i]);
 rod(p,a,b,.081,skin,.067);rod(p,a,mid,.102,cap?'#009b8a':cream,.096);
 ell(p,...a,.098,.091,.101,cap?'#009b8a':cream);
 ell(p,...b,.069,.068,.068,skin);rod(p,b,c,.073,skin,.051);
 const wrist=c.map((v,i)=>v*.85+.15*b[i]);
 rod(p,wrist,c,.06,gold,.061);ell(p,...c,.07,.076,.081,skin);
 for(let j=0;j<4;j++)ell(p,c[0]+(cap?-.015:(j-1.5)*.029),c[1]+(cap?(j-1.5)*.03:0),c[2]+.059,cap?.058:.018,cap?.017:.033,cap?.034:.082,skin,9).rotation.x=cap?.05:.57;
 ell(p,c[0]+(cap?.038:-Math.sign(c[0])*.053),c[1]+.037,c[2]+.04,.031,.033,.058,skin,10)
}
export function buildRaft(scene){
 const raft=group(scene),boat=group(raft);
 const rand=rng(4561);
 for(let i=-7;i<=7;i++){
  const x=i*.131,len=5.22+.23*cos(i*3.5);
  rod(boat,[x,.066,-len/2],[x,.066,len/2],.072,['#cc883c','#d9ab57','#e5b34e','#e3aa58'][(i+7)%4],.068);
  for(let j=0;j<7;j++){
   const z=-2.28+j*.739+.127*sin(i);
   rod(boat,[x,.067,z],[x,.067,z+.027],.074,'#896032')
  }
  rod(boat,[x,.066,len/2],[x,.066,len/2+.004],.045,'#55332a')
  for(let k=0;k<8;k++){
   const dx=(rand()-.5)*.102,z=rand()*4.56-2.36,y=.067+Math.sqrt(.071**2-dx*dx);
   rod(boat,[x+dx,y,z],[x+dx,y,z+.13+rand()*.24],.0029,k%2?'#b27832':'#ffe383',.001,4)
  }
 }
 for(const z of [-2.14,-1.23,-.41,.51,1.67,2.15]){
  rod(boat,[-1,.138,z],[1,.138,z],.04,'#92602b');
  for(let d of [-7,-5,5,7])rod(boat,[d*.13,.07,z-.049],[d*.13,.07,z+.049],.099,'#604028')
 }
 const seat=group(boat,.182,0,.31);
 rod(boat,[.933,.13,-.052],[.933,2.149,-.052],.021,'#87331b');
 ell(boat,.933,2.154,-.052,.048,.048,.048,gold);
 const pennant=plane(boat,1.216,1.959,-.052,.57,.301,ink('ja',256,134,flagCanvas=>flag(flagCanvas,0,0,256,134),true));
 pennant.material.side=T.DoubleSide;
 for(const d of sides){
  rod(seat,[d*.435,.134,.29],[d*.435,.547,.29],.048,'#7c4d2b');
  rod(seat,[d*.435,.127,-.16],[d*.435,1.192,-.265],.05,'#804a26');
  rod(seat,[d*.437,.80,-.265],[d*.437,.8,.31],.046,'#b16a31');
  rod(seat,[d*.437,.535,.31],[d*.437,.80,.31],.041,'#b16a31')
 }
 for(let k=0;k<9;k++)rod(seat,[-.46,.586+k*.078,-.21-k*.007],[.46,.586+k*.078,-.21-k*.007],.042,k%2?'#ce843d':'#efb456');
 round(seat,0,.533,.075,.951,.145,.65,.06,'#ed362c');
 round(seat,0,.278,.965,.827,.156,.645,.07,'#2a8474');
 for(let j=-3;j<=3;j++)box(seat,0,.358,.965+j*.091,.74,.006,.042,'#fcefbd');
 const captain=group(boat,-.331,1.044,-.79);
 for(const d of sides){
  const hip=[d*.119,-.09,0],knee=[d*.182,-.471,-d*.14],end=[d*.224,-.812,-d*.234];
  rod(captain,hip,knee,.146,'#172f48',.116);rod(captain,knee,end,.098,brown,.064);
  ell(captain,...knee,.103,.106,.108,brown);
  ell(captain,end[0],-.842,end[2]+.05,.099,.065,.174,'#092a37')
 }
 round(captain,0,-.129,0,.456,.168,.304,.066,'#172f48');
 const captainHead=body(captain,true);smile(captainHead,true);
 arm(captain,[-.25,.276,0],[-.39,.014,.074],[-.65,-.036,.288],true);
 rod(captain,[-.995,-1.202,.205],[-.156,1.63,.413],.041,'#b27532',.032);
 arm(captain,[.24,.278,0],[-.021,.062,.364],[-.55,.295,.315],true);
 const lady=group(boat,.182,.731,.31),ladyHead=body(lady,false);
 smile(ladyHead,false);round(lady,0,-.099,0,.462,.185,.318,.076,blue);
 const legs=[];
 for(const d of sides){
  arm(lady,[d*.258,.27,0],[d*.334,.038,.082],[d*.26,-.061,.36],false);
  const x=.182+d*.172;
  const knee=[x,.668,.82],ankle=[x,.428,1.318];
  rod(boat,[x,.697,.353],[x,.682,.697],.131,blue,.117);
  rod(boat,[x,.681,.66],knee,.102,guest,.097);
  // One independent material per leg. A small texture records the player's strokes.
  const rub=new Uint8Array(32*4);const tex=new T.DataTexture(rub,32,1);
  tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
  const m=new T.MeshLambertMaterial({color:guest});
  m.onBeforeCompile=s=>{
   s.uniforms.chalk={value:tex};
   s.vertexShader='varying vec3 deck;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n deck=(modelMatrix*vec4(transformed,1.0)).xyz;');
   s.fragmentShader='uniform sampler2D chalk; varying vec3 deck;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float u=(deck.z-.82+(.67-deck.y)*.4)/.905;
    float grain=fract(sin(dot(floor(deck.xy*270.+deck.z*218.),vec2(15.2,11.31)))*4123.);
    float amount=texture2D(chalk,vec2(u+.016*sin(deck.x*70.)+.016*grain,.5)).r;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.97,.95,.84),amount*(.87+grain*.13));`)
  };
  ell(boat,...knee,.099,.099,.098,m);
  ell(boat,x,.567,1.047,.103,.103,.103,m);
  rod(boat,knee,[x,.565,1.049],.098,m,.103,18);
  rod(boat,[x,.565,1.043],ankle,.103,m,.068,18);
  ell(boat,...ankle,.074,.078,.083,m);
  ell(boat,x,.405,1.431,.091,.065,.154,m,20).rotation.x=.146;
  for(let i=0;i<5;i++){
   const tx=x+d*(i-2)*.035, tz=1.579-i*i*.0027,r=.022-i*.002;
   ell(boat,tx,.391,tz,r,.022,.045-i*.003,m);
   ell(boat,tx,.411,tz+.011,r*.71,.005,.014,'#fe5f4d');
   if(i===0&&d===1)for(let k=0;k<16;k++)ell(boat,x+.073*cos(k*.393),.461+.037*sin(k*.393),1.261+.05*sin(k*.393),.009,.009,.009,k%3?'#ffbb2b':'#ffe6a9',7)
  }
  legs.push({x,rub,tex})
 }
 soft(boat,0,.017,0,2.76,6,.46,'#005747',3);
 soft(boat,-.32,.186,-.79,1.29,1.35,.42);
 soft(boat,.182,.186,.43,1.75,1.94,.37);
 batch(captainHead);batch(ladyHead);batch(boat,[captainHead,ladyHead]);
 return {raft,ladyHead,captainHead,legs}
}
