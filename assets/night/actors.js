import{group,ell,rod,box,torus,soft,glow,round,sin,cos,PI,batch}from'../probox3d/kit.js';
const hair='#1b121e',skin='#90422a',gold='#ffb518',dark='#091021';
export function runner(scene){
 const g=group(scene),body=group(g),top=group(body,0,.85,0),legs=[];
 soft(g,0,.045,0,1,1.6);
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
 body.position.y=h+(slide?-.55:.043*Math.abs(cos(t)));top.rotation.x=slide?-1.1:-.24;
 for(let {arm,thigh,shin,s}of legs){let a=sin(t)*s;arm.rotation.x=slide?-1:-a*.97;thigh.rotation.x=slide?1.65:h>.1?1+s*.55:.34+a*.93;shin.rotation.x=slide?-.2:-.75+.72*cos(t)*s}
 }}
}
export function beast(scene){
 const g=group(scene),b=group(g),legs=[];
 soft(g,0,.05,0,2.3,3.7);ell(b,0,1.08,0,.58,.64,1,dark);ell(b,0,1.41,.45,.73,.59,.6,'#151628');ell(b,0,1.39,.94,.5,.49,.46,dark);ell(b,0,1.13,1.31,.35,.215,.19,'#392635');
 for(let s of [-1,1]){
 ell(b,s*.148,1.14,1.48,.061,.04,.02,dark);
 ell(b,s*.23,1.47,1.334,.109,.038,.038,'!#ff9d26').rotation.z=s*.41;glow(g,s*.23,1.47,1.39,.75,'#ff3300',1);
 ell(b,s*.55,1.56,.92,.2,.095,.105,dark);
 let prev=[.32*s,1.68,.99];for(let i=1;i<=8;i++){let p=[s*(.32+.65*sin(i*.222)),1.68+i*i*.01,1-i*.027];rod(b,prev,p,.018*(10-i),i<4?'#957055':'#ffdc9d',.018*(9-i));prev=p}
 for(let z of [-.61,.49]){let l=group(g,s*.375,1.12,z);ell(l,0,-.16,0,.22,.39,.24,dark);rod(l,[0,-.31,0],[0,-1,0],.13,dark,.065);ell(l,0,-1,.03,.14,.11,.14,hair);legs.push(l)}
 }
 for(let i=-6;i<=6;i++){let o=torus(b,i*.105,.73+i*i*.014,1.05-i*i*.01,.08,.022,'#cc9560');o.rotation.y=i%2?1:0}
 batch(b);return{g,pose(t){b.position.y=.04*sin(t);legs.forEach((l,i)=>l.rotation.x=.54*sin(t+i*3.9))}}
}
