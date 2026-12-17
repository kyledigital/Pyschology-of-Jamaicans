import{T,mesh,vec,group,ell,rod,box,torus,soft,glow,round,sin,cos,PI,batch}from'../probox3d/kit.js';
const hair='#1b121e',skin='#90422a',gold='#ffb518',dark='#091021';
export function runner(scene){
 const g=group(scene),body=group(g),top=group(body,0,.85,0),legs=[];
 soft(g,0,.045,0,1.32,1.8,.85);
 ell(top,0,.26,0,.215,.34,.145,gold);ell(top,0,.04,0,.215,.14,.16,'#143738');
 ell(top,0,.67,0,.153,.202,.16,skin);ell(top,0,.74,.045,.18,.18,.17,hair);
 for(let i=0;i<12;i++)ell(top,.127*sin(i*2.4),.87+.14*sin(i*5),.23+.11*cos(i*2.4),.115,.12,.11,hair);
 round(top,0,.26,.148,.29,.34,.125,.05,'#b93a21');box(top,0,.24,.215,.23,.026,.01,'!#ffe779');
 for(let s of [-1,1]){
 torus(top,s*.158,.615,.01,.049,.009,gold);
 rod(top,[s*.142,.49,-.09],[s*.135,.39,.19],.024,'#88251c');
 const arm=group(top,s*.23,.435,0),thigh=group(body,s*.112,.88,0),shin=group(thigh,0,-.396,0);
 rod(arm,[0,0,0],[0,-.307,0],.066,skin,.05);ell(arm,0,-.056,0,.09,.128,.1,gold);
 rod(arm,[0,-.304,0],[-s*.055,-.37,-.26],.057,skin,.035);ell(arm,-s*.055,-.37,-.28,.054,.071,.064,skin);
 rod(thigh,[0,0,0],[0,-.397,0],.108,skin,.067);rod(thigh,[0,0,0],[0,-.22,0],.115,'#143738',.099);
 rod(shin,[0,0,0],[0,-.38,0],.075,skin,.041);ell(shin,0,-.348,-.056,.073,.079,.153,'#ff5623');ell(shin,0,-.392,-.055,.077,.034,.157,'#ffefce');
 legs.push({arm,thigh,shin,s})}
 return {g,pose(t,h,slide){
 body.position.y=h+(slide?-.58:.043*Math.abs(cos(t)));top.rotation.x=slide?-1.1:-.24;
 for(let {arm,thigh,shin,s}of legs){let a=sin(t)*s;arm.rotation.x=slide?-1:-a*.97;thigh.rotation.x=slide?1.65:h>.1?1+s*.55:.34+a*.93;shin.rotation.x=slide?-.2:-.75+.72*cos(t)*s}
 }}
}
export function beast(scene){
 const g=group(scene),b=group(g),head=group(b,0,1.49,.95),legs=[],links=[];
 const hide=new T.MeshPhongMaterial({color:0x131320,specular:0x655e66,shininess:14});
 const iron=new T.MeshPhongMaterial({color:0x887966,specular:0xeee7dd,shininess:24});
 soft(g,0,.056,0,3.45,4.55,.98);
 ell(b,0,1.22,0,.63,.62,1.3,hide,24);ell(b,0,1.52,.43,.73,.67,.79,hide,24);
 ell(head,0,.05,.16,.485,.483,.51,hide,28);ell(head,0,-.22,.41,.345,.41,.32,hide,20);
 const jaw=ell(head,0,-.56,.51,.323,.151,.204,hide,20);
 ell(head,0,-.43,.585,.365,.188,.217,'#322431',24);
 torus(head,0,-.58,.797,.118,.024,iron);
 for(let s of [-1,1]){
  ell(head,s*.158,-.42,.784,.073,.043,.023,'#090713').rotation.z=-s*.31;
  ell(head,s*.266,.018,.556,.11,.05,.038,'#02030a').rotation.z=s*.46;
  ell(head,s*.266,.017,.58,.09,.027,.024,'!#ff4810').rotation.z=s*.46;
  ell(head,s*.265,.014,.595,.048,.019,.018,'!#fff390');
  ell(head,s*.245,.146,.53,.24,.105,.116,hide,16).rotation.z=s*.44;
  ell(head,s*.356,-.127,.377,.125,.205,.12,hide).rotation.z=-s*.36;
  glow(head,s*.263,.016,.628,.99,'#ff2700',.9);glow(head,s*.263,.016,.62,.51,'#ff5800',1);
  ell(head,s*.595,.042,.025,.251,.095,.125,hide).rotation.z=.39*s;
  // Ridged tapered horns swept out, then forward.
  let prev;
  for(let i=0;i<=32;i++){
   let u=i/32,p=[s*(.344+.8*sin(u*1.93)),.314+.91*u**2.6,.017+u*u*.47];
   if(prev)rod(head,prev,p,.174*((33-i)/32)**.78,i<7?'#413433':i<17?'#8c7461':i%4?'#e5c194':'#c99872',.174*(1-u)**.78+.002,14);
   prev=p
  }
  for(let n=0;n<10;n++)rod(head,[s*(.06+n*.035),.415,.29],[s*(.15+n*.038),.5+sin(n*2)*.068,.32],.08,hide,.008)
  for(let z of [-.72,.63]){
   let l=group(g,s*.421,1.38,z),knee=group(l,0,-.68,.075);
   ell(l,0,-.031,0,.304,.581,.411,hide,18);rod(l,[0,-.1,0],[0,-.72,.08],.218,hide,.118);
   rod(knee,[0,0,0],[0,-.548,0],.12,hide,.075);ell(knee,0,-.577,.045,.135,.12,.178,'#433130');
   legs.push({l,knee,offset:(z>0?0:PI)+s*.51})
  }
 }
 for(let i=-7;i<=7;i++){const link=torus(g,0,0,0,.08,.024,iron,16);link.scale.x*=1.46;link.rotation.x=i%2?1.14:.18;links.push(link)}
 batch(head,[jaw]);batch(b,[head]);
 return{g,pose(t,run){
  let f=run?1:.09;b.position.y=.09*sin(t*2)*f;
  jaw.position.y=-.593-.029*sin(t*2);head.rotation.x=.09+.113*cos(t*2)*f;head.rotation.z=.07*sin(t);
  head.position.y=1.495+.072*sin(t);
  legs.forEach(({l,knee,offset})=>{l.rotation.x=(-.76*sin(t+offset)-.19)*f;knee.rotation.x=(.49+.54*cos(t+offset))*f;l.position.y=1.365+.07*sin(t*2)*f});
  links.forEach((o,n)=>{let j=n-7;o.position.set(j*.1,.603+j*j*.017+sin(t*2-j*.12)*.127*f,1.42-.018*j*j+cos(t*2)*.13*f);o.rotation.z=.33*j*.7})
 }}
}
