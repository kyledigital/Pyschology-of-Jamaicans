import {T,PI,TAU,sin,cos,group,box,rod,plane,label,round,torus,cyl,ink,checkers,print,flag,batch,soft,ramp,clamp,mix,vec,mesh} from './kit.js';
import {vehicle} from './traffic.js';
import {rider} from './people.js';
import {pit,laneWidth as lane} from './road.js';
const sides=[-1,1],coal='#222430',cream='#fff2cd',yellow='#ffc135',slate='#213550';
function repair(){
 const p=group();
 cyl(p,0,0,0,.694,.694,.15,'#073e43',32).rotation.x=PI/2;
 torus(p,0,0,.077,.62,.063,'!#65f5ce',32);
 const wrench=group(p,0,0,.115);wrench.rotation.z=-.74;
 const metal='!#fffbdf';
 round(wrench,0,-.014,0,.136,.64,.075,.032,metal,2);
 torus(wrench,0,-.347,0,.112,.052,metal,10);
 const arc=new T.TorusGeometry(.164,.069,8,24,PI*1.42);
 const end=mesh(wrench,arc,metal,0,.298,0);end.rotation.z=PI*.79;
 return batch(p)
}
function rescueRows(scene,road){
 const holes=[],tools=[],marks=[];
 const pitBase=pit(),tool=repair();
 for(let i=0;i<9;i++){
  const a=pitBase.clone();a.scale.set(1.288,1,1.62);holes.push(a);
  const b=tool.clone();tools.push(b);
  marks.push(soft(scene,0,.021,0,1.53,.64,.62,'#0a1d22'))
 }
 scene.add(...holes,...tools);
 // Strong, redundant edge paint and a dark three-dimensional lip let a
 // player read the lane before there is enough screen space for detail.
 const banner=group(scene);
 for(const x of [-5.71,5.71])cyl(banner,x,2.678,0,.088,.162,5.463,coal);
 box(banner,0,4.957,0,11.824,1.304,.204,yellow);
 plane(banner,0,4.957,.116,11.667,1.19,ink('finish-line',1024,106,(a,w,h)=>{
  a.fillStyle='#0b2232';a.fillRect(0,0,w,h);
  for(const x of [0,758])checkers(a,x,0,266,h,6,cream,coal);
  print(a,'FINISH',512,51,92,cream,428)
 },true));
 batch(banner);
 return(s,t,menu)=>{
  let j=0,k=0;
  const rows=menu?[{z:5.65,bad:[-.651],repair:.862}]:s.items;
  for(const row of rows){
   const gap=row.z-s.dist;
   if(gap< -5||gap>110)continue;
   for(const line of row.bad){
    const a=holes[j++];a.visible=true;road.place(a,row.z,line*lane,.035)
   }
   if(row.repair!==null&&gap>-.15){
    const b=tools[k],c=marks[k++];b.visible=c.visible=true;
    road.place(b,row.z,row.repair*lane,1.21+.103*sin(t*4.5));b.rotateY(.362*sin(t*2.731));
    road.place(c,row.z,row.repair*lane,.031)
   }
  }
  for(let i=j;i<holes.length;i++)holes[i].visible=false;
  for(let i=k;i<tools.length;i++)tools[i].visible=marks[i].visible=false;
  banner.visible=!menu&&s.finish-s.dist<131;
  if(banner.visible)road.place(banner,s.finish+.79)
 }
}
function plaza(){
 const g=group(),mast=group(g);
 for(const x of [-5.21,-1.69,1.73]){
  round(mast,x,.178,0,.687,.356,7.134,.142,'#dedac5');
  round(mast,x,1.451,-.098,.684,2.232,1.597,.123,'#00584c');
  round(mast,x,1.742,-.085,.702,.928,1.56,.068,'#1a3447');
  box(mast,x,2.374,0,.928,.164,1.863,cream);
  for(const y of [1.38,2.016])box(mast,x,y,-.071,.71,.062,1.65,cream);
  for(const z of [-.64,.556])box(mast,x,1.714,z,.726,.86,.071,cream);
  for(const z of [-1.794,1.943])cyl(mast,x,2.388,z,.124,.163,4.42,cream);
  for(const z of [-3.134,3.146]){
   round(mast,x,.596,z,.626,.938,.326,.063,yellow);
   for(let j=0;j<3;j++)box(mast,x,.36+.237*j,z,.621,.094,.343,coal)
  }
 }
 box(mast,-1.69,4.749,0,8.988,.302,6.779,cream);
 box(mast,-1.69,4.998,0,9.136,.346,6.954,'#006850');
 box(mast,-1.69,5.193,0,9.267,.103,7.061,yellow);
 for(const x of [-3.38,0]){
  box(mast,x,4.297,3.174,2.69,.628,.206,coal);
  plane(mast,x,4.297,3.284,2.54,.511,label(x?'CASH':'GO  •  TOLL','#152733',x?cream:'#60ffb4',4.9,true));
  for(const z of [-2.97,-1.645,1.79])box(mast,x,4.557,z,1.631,.043,.233,'!#fffadc')
 }
 for(const x of [-5.95,2.226]){
  box(mast,x,6.125,1.363,.036,3.224,.036,slate);
  plane(mast,x+.643,7.353,1.363,1.246,.709,ink('toll-flag',256,144,(a,w,h)=>flag(a,0,0,w,h),true))
 }
 const booth=group(g);
 plane(booth,-1.681,5.777,3.334,8.165,1.297,label('TOLL PLAZA','#005647','#fff2c9',6,true));
 return batch(g)
}
function board(){
 const o=group();for(const x of [-5.766,2.45])cyl(o,x,3.098,0,.092,.146,6.209,'#90969c');
 for(const h of [4.741,5.796])rod(o,[-5.8,h,0],[2.51,h,0],.074,'#9c9fa7');
 box(o,-1.69,5.35,.084,7.35,1.47,.123,cream);
 return batch(o)
}
function marker(){
 const g=group();
 cyl(g,0,1.26,0,.041,.08,2.52,'#77838e');
 for(const [i,c] of ['#532028','!#ef3027','!#fff6de'].entries())
  cyl(g,0,2.17,.009*i,.72-i*.083,.72-i*.083,.025,c,36).rotation.x=PI/2;
 return batch(g)
}
function checkpoint(scene,road){
 const gate=plaza(),station=group(scene),portal=board(),boardText=plane(portal,-1.69,5.35,.153,7.178,1.322,label('TOLL','#00624c','#fff5d1',5,true));
 const after=gate.clone(),limit=marker(),number=plane(limit,0,2.16,.04,.948,.671,label('50','','#211c29',1.5,true));
 const patrol=vehicle('patrol'),person=rider(3,true);
 station.add(patrol,person.root);
 scene.add(gate,after,portal,limit);
 const trafficCones=[];
 for(let i=0;i<5;i++){
  const c=group();
  box(c,0,.023,0,.394,.046,.394,coal);
  cyl(c,0,.29,0,.045,.168,.537,'#f85416',10);cyl(c,0,.307,0,.098,.123,.101,cream,10);
  trafficCones.push(batch(c));station.add(c)
 }
 return (s,t,menu,motion)=>{
  const a=s.items[s.index];
  const gap=a?a.z-s.dist:Infinity;
  const show=a&&gap<224&&!menu;
  portal.visible=show&&gap>71;
  limit.visible=show&&gap>(a.gate?43:151);
  const last=s.items[s.index-1];
  after.visible=!!last?.gate&&s.dist-last.z<13;
  if(after.visible)road.place(after,last.z);
  if(show){
   road.place(portal,a.z-(a.gate?93:138));
   boardText.material=label(a.town.toUpperCase(),'#00624c','#fff5d1',5,true);
   road.place(limit,a.z-(a.gate?71:171),-5.738);
   number.material=label(String(a.limit),'','#211c29',1.5,true)
  }
  gate.visible=!!show&&a.gate;
  if(gate.visible)road.place(gate,a.z);
  const onDuty=menu||(show&&!a.gate);
  station.visible=!!onDuty;
  if(!onDuty)return;
  const flag=menu||a.flag,walk=flag?menu?1:ramp(a.walk,0,1.084):0;
  // Always stay clear of the moving lane. The sign cues the choice.
  const z=menu?2.012:a.z;
  const walking=motion?Math.sin(walk*PI):0,arm=flag?(menu?1:ramp(a.walk,0,.48)):0;
  road.place(patrol,z+5.86,menu?-3.912:-5.052,.009);patrol.rotateY(-.117);
  const lateral=menu?-3.132:mix(-5.013,-3.758,walk);
  road.place(person.root,z,lateral,.027);
  person.root.rotateY(.277+.973*walking);
  person.pose(t,{wave:arm,look:.199-.662*walking,walk:walking,distance:walk*1.255});
  for(let i=0;i<5;i++){
   const c=trafficCones[i];c.visible=!menu;
   road.place(c,z-1.62-2.407*i,-4.884-.283*i,.027)
  }
 }
}
export function props(scene,road,toll){return toll?checkpoint(scene,road):rescueRows(scene,road)}
