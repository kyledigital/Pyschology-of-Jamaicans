import {group,round,cyl,rod,torus,ell,plane,box,profile,path,ink,flag,print,label,soft,glow,batch,shadow,PI,TAU,sin,cos} from '../probox3d/kit.js';
const trim='#161723',metal='#a7b5c2',gold='#ffc11d',white='#fff7d9',red='#d92e1a';
export function motorcycle(scene,rival=false){
 const gold=rival?'#40e1f1':'#ffc11d';
 const root=group(scene),lift=group(root,0,.317,.65),g=group(lift,0,-.317,-.65),parts=group(g),wheels=[];
 soft(root,0,.025,0,1.8,3.1,.55);
 for(const s of [-1,1]){
  const w=group(g,0,.317,.65*s);
  wheels.push(w);
  torus(w,0,0,0,.254,.066,trim,32,10).rotation.y=PI/2;
  for(const side of [-1,1]){
   torus(w,side*.042,0,0,.209,.015,gold,28).rotation.y=PI/2;
   torus(w,side*.051,0,0,.267,.004,'#474958').rotation.y=PI/2
  }
  cyl(w,0,0,0,.09,.09,.112,metal,16).rotation.z=PI/2;
  for(let i=0;i<8;i++)rod(w,[0,0,0],[0,.212*sin(i*PI/4),.212*cos(i*PI/4)],.026,metal,.011);
  batch(w);
  rod(parts,[s*.101,.31,.68],[s*.09,.53,-.24],.032,trim);
  rod(parts,[s*.105,.31,-.65],[s*.105,.93,-.43],.028,metal);
  rod(parts,[s*.105,.31,-.65],[s*.105,.55,-.56],.034,trim);
  rod(parts,[s*.105,.31,.65],[s*.105,.7,.37],.037,red);
  rod(parts,[s*.14,.71,-.17],[s*.09,.42,.3],.039,red);
  rod(parts,[0,1,-.45],[s*.325,1.04,-.38],.018,metal);
  rod(parts,[s*.26,1.04,-.38],[s*.391,1.04,-.38],.025,trim);
  rod(parts,[s*.23,1,-.43],[s*.34,1.24,-.48],.01,trim);
  ell(parts,s*.34,1.24,-.48,.073,.046,.023,trim);
  ell(parts,s*.34,1.24,-.464,.063,.037,.013,'#8dd5e0');
  ell(parts,s*.123,.73,-.69,.041,.034,.03,gold);
  ell(parts,s*.145,.75,.796,.037,.03,.026,gold)
 }
 round(parts,0,.71,.237,.32,.132,1.034,.05,trim);
 ell(parts,0,.76,-.223,.207,.177,.323,red,22);
 ell(parts,0,.8,-.247,.201,.116,.318,gold);
 cyl(parts,0,.926,-.22,.048,.048,.02,metal);
 cyl(parts,0,.465,-.041,.11,.11,.29,metal,22).rotation.z=PI/2;
 for(let i=0;i<6;i++)box(parts,0,.5+.026*i,-.17,.24,.016,.2,i%2?trim:metal);
 rod(parts,[.17,.26,.21],[.17,.435,.89],.061,metal,.09);
 rod(parts,[.17,.421,.88],[.17,.45,.914],.064,trim);
 ell(parts,0,.84,-.576,.154,.132,.12,trim);
 ell(parts,0,.84,-.612,.136,.107,.111,'!#fff5b7');
 ell(parts,0,.675,.742,.093,.07,.09,'!#ff3826');
 glow(parts,0,.688,.84,.49,'#ff361e',.6);
 plane(parts,0,.544,.823,.225,.115,label('YY 876',white,trim,2),0,-.18);
 // Tail box with its own screen-printed dispatch design.
 round(parts,0,1.078,.631,.545,.564,.533,.033,trim);
 round(parts,0,1.104,.635,.56,.466,.548,.035,gold);
 round(parts,0,1.319,.635,.573,.08,.562,.024,trim);
 const rush=ink(rival?'express-rival':'express',384,256,(c,w,h)=>{
  c.fillStyle=gold;c.fillRect(0,0,w,h);flag(c,135,18,114,57);
  c.transform(1,0,-.1,1,16,0);print(c,rival?'RIVAL':'YENG YENG',192,114,97,trim,352);
  print(c,'EXPRESS',192,200,103,trim,290)
 });
 plane(parts,0,1.094,.912,.533,.355,rush);
 for(const s of [-1,1])plane(parts,.282*s,1.094,.63,.52,.353,rush,PI/2*s);
 // Rider, seated with boots on the pegs. The left arm can leave the bar.
 const jacket=rival?'#642baa':'#104e50',denim='#1c263c',skin='#703926';
 for(const s of [-1,1]){
  rod(parts,[s*.095,.864,.162],[s*.216,.653,-.185],.099,denim,.082);
  ell(parts,s*.216,.653,-.185,.084,.084,.084,denim);
  rod(parts,[s*.216,.653,-.185],[s*.186,.375,.073],.078,denim,.056);
  round(parts,s*.19,.357,.014,.135,.13,.254,.043,white);
  round(parts,s*.19,.307,.012,.138,.035,.264,.016,red)
 }
 ell(parts,0,.844,.134,.185,.129,.19,denim);
 const body=group(parts,0,.846,.116);body.rotation.x=-.245;
 profile(body,[[0,.161,.13],[.241,.153,.133],[.425,.237,.135],[.51,.23,.127],[.57,.093,.102]],jacket,22);
 rod(body,[0,.539,0],[0,.66,0],.083,skin);
 ell(body,0,.694,-.038,.139,.16,.171,trim,24);
 ell(body,0,.736,-.026,.146,.135,.173,gold,24);
 ell(body,0,.694,-.092,.15,.094,.142,'#162838',24);
 torus(body,0,.766,-.018,.141,.01,trim).rotation.x=PI/2;
 const free=group(g,-.207,1.322,-.014);
 for(const s of [-1,1]){
  const arm=s<0?free:group(parts,.207,1.322,-.014);
  ell(arm,0,0,0,.082,.085,.091,jacket);
  rod(arm,[0,0,0],[.108*s,-.206,-.079],.087,jacket,.073);
  rod(arm,[s*.082,-.154,-.059],[s*.091,-.177,-.067],.078,gold);
  rod(arm,[s*.108,-.204,-.078],[s*.117,-.282,-.363],.063,skin,.039);
  ell(arm,s*.117,-.282,-.363,.064,.053,.054,trim)
 }
 batch(parts);batch(free);shadow(lift,true);
 return {root,pose(s,t){
  root.position.set(s.x,0,s.z);root.rotation.set(0,-s.a,-s.lean,'YXZ');
  lift.rotation.x=s.lift;free.rotation.z=-s.trick*2.27;free.rotation.y=s.trick*1.03;
  wheels.forEach(w=>w.rotation.x=-s.roll/.317);
  g.position.y=-.317+sin(t*15)*.003
 }}
}
