import {T,PI,TAU,rng,group,box,ell,cyl,rod,plane,round,soft,glow,ink,print,flag,label,batch,sin,cos} from '../probox3d/kit.js';
export function arena(scene){
 const cold='#19b7ce',warm='#f25137',cream='#f7ddad',black='#111126',gold='#ffc43f';
 scene.background=new T.Color('#141028');scene.fog=new T.FogExp2(0x1a1130,.073);
 function sun(x,y,z,tone,power){
  const l=new T.DirectionalLight(tone,power);l.position.set(x,y,z);scene.add(l)
 }
 scene.add(new T.HemisphereLight(0xffead7,0x966cca,1.02));
 sun(1,3,2,'#ffdfbe',1.95);sun(-2,1,-2,'#63eaff',3.1);sun(2,.3,-2,'#ff7b41',2.9);
 const stage=group(scene),r=rng(338),flat='!#fff4d4';
 const mat=ink('ring',1536,1536,(a,w,h)=>{
  const mid=w/2;
  a.fillStyle='#2c4964';a.fillRect(0,0,w,h);
  for(let i=0;i<135000;i++){
   a.fillStyle=i%2?'#160f244d':'#eadbcc17';a.fillRect(w*r(),w*r(),r()*4,r()*4)
  }
  a.translate(mid,mid);
  for(let i=0;i<2;i++){
   a.strokeStyle=i?'#8bb9af':'#f4cd88';a.lineWidth=i?4:18;a.strokeRect(-685+i*16,-685+i*16,1370-i*32,1370-i*32);
   a.beginPath();a.arc(0,0,330-i*18,0,TAU);a.stroke()
  }
  a.fillStyle='#1b314e';a.beginPath();a.arc(0,0,302,0,TAU);a.fill();
  for(let i=0;i<40;i++){
   a.rotate(TAU/40);a.fillStyle=cream;a.fillRect(-2,257,4,35)
  }
  a.rotate(-.16);a.fillStyle=gold;a.fillRect(-348,-85,696,154);
  print(a,'KINGSTON',0,-22,177,black,631);print(a,'FIGHT NIGHT',0,127,107,cream,399);
  flag(a,-70,-209,140,70)
 });
 plane(stage,0,0,0,7.55,7.55,mat,0,-PI/2);
 box(stage,0,-.28,0,7.55,.55,7.55,black);
 for(const i of [-1,1])for(const j of [-1,1]){
  const x=i*3.48,z=j*3.48,side=i<0?cold:warm;
  cyl(stage,x,.78,z,.088,.087,1.56,black);
  const pad=group(stage,x*.96,.92,z*.96);pad.rotation.y=Math.atan2(-x,-z);
  round(pad,0,0,0,.345,1.34,.236,.062,side);
  plane(pad,0,0,.122,1.1,.217,label('KINGSTON',null,cream,4,true)).rotation.z=PI/2
 }
 for(const [index,y] of [.43,.711,.977,1.26].entries()){
  const col=['#3951a5','#fff7cb','#fff7d9','#df313f'][index];
  for(const x of [-3.43,3.43])rod(stage,[x,y,-3.43],[x,y,3.43],.029,col);
  rod(stage,[-3.43,y,-3.43],[3.43,y,-3.43],.03,col);
  for(const s of [-1,1])for(let i=0;i<5;i++){
   const x=(3.39-i*.091)*s;rod(stage,[x,y,-3.43],[x-.088*s,y,-3.43],.037,black)
  }
 }
 for(const x of [-2.32,-1.2,1.2,2.32])box(stage,x,.835,-3.43,.061,.9,.082,'#1e2139');
 // Ringside tiers, concession rails and printed banners. Clear camera lane on the near side.
 for(const k of [-1,0,1]){
  const row=group(stage);row.rotation.y=k*PI/2;
  for(let j=0;j<7;j++){
   const z=-5.1-j*.91,y=-.99+j*.38;
   box(row,0,y,z,19,.58,1.14,'#1c1b37');
   for(let n=-12;n<=12;n++){
    const x=n*.705+r()*.14,dy=y+1+r()*.22;
    const shirt=['#a98259','#164951','#353853','#643353','#c3a27a','#9e4734','#331f35'][0|r()*7];
    const skin=['#844438','#ac6e4c','#452d2d'][0|r()*3];
    ell(row,x,dy-.399,z,.267,.343,.15,shirt,6);
    ell(row,x,dy-.056,z,.114,.151,.131,skin,6);
    ell(row,x,dy+.019,z,.127,.114,.139,'#16172a',6);
    if(r()<.23)rod(row,[x+.179,dy-.327,z],[x+.327,dy+.22,z],.063,skin)
   }
  }
  box(row,0,2.61,-10,23,.88,.33,'#16152e');
  for(let i=-2;i<=2;i++){
   plane(row,4.5*i,2.61,-9.81,4.35,.684,label(i%2?'FIGHT NIGHT':'KINGSTON',i%2?'#772035':'#212851',cream,6,true))
  }
  for(const y of [2.17,3.07])box(row,0,y,-9.76,23,.035,.05,'!#ffb344');
  for(let j=-2;j<=2;j++){
   const light=group(row,j*4.65,4.54,-8.2);
   light.rotation.x=.41;box(light,0,0,0,2.38,.952,.29,'#131128');
   for(let i=0;i<12;i++)ell(light,(i%6-2.5)*.368,i<6?.207:-.207,.156,.136,.136,.088,flat,8);
   glow(light,0,0,.244,5,j<0?'#7adfff':'#ff9562',.82,3);
  }
 }
 for(const s of [-1,1]){
  const bank=group(stage,s*3.65,2.46,-5.42);
  for(let j=0;j<2;j++)rod(bank,[j*.32,-3,0],[j*.32,5.5,0],.024,'#5b657d');
  for(let i=-4;i<7;i++)rod(bank,[0,i*.5,0],[.32,(i+.42)*.5,0],.018,'#757da2');
  for(let i=0;i<4;i++){ell(bank,.17,i*.45,.13,.143,.143,.113,flat);glow(bank,.17,i*.45,.2,1.5,s<0?'#17bbef':'#ff7b39',.74)}
 }
 const banner=ink('fight',1024,325,(a,w,h)=>{
  a.fillStyle='#16152d';a.fillRect(0,0,w,h);
  for(const x of [34,815])flag(a,x,112,175,87);
  print(a,'KINGSTON',512,87,172,cream,536);
  print(a,'FIGHT NIGHT',512,227,165,gold,536);
  for(let i=0;i<h;i+=5){a.fillStyle='#00000044';a.fillRect(0,i,w,1)}
 },true);
 plane(stage,0,3.02,-6.22,5.14,1.63,banner);
 for(const y of [2.16,3.88])box(stage,0,y,-6.2,5.27,.045,.15,'!#e8b94a');
 batch(stage)
}
