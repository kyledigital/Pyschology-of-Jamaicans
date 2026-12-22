import {T,PI,group,round,soft,box,plane,rod,torus,cyl,batch,ink,print,flag,label,clamp} from '../probox3d/kit.js';
import {occupant} from '../probox3d/people.js';

// Long body, 3.935 m wheelbase. Local forward is -Z.
export function coaster(scene){
 const base=group(scene),hull=group(base),fixed=group(hull),p=group(fixed);
 const shell='#fff4d6',teal='#03877e',mid='#073d47',red='#ef512d',inked='#11252b',gold='#ffc432',rim='#bbc6bc';
 const windowMat=new T.MeshPhongMaterial({color:0x224354,transparent:true,opacity:.43,specular:0x89c1db,shininess:17,side:T.DoubleSide,depthWrite:false});
 const board=ink('redhillssign',1024,192,(a,w,h)=>{
  a.fillStyle='#052232';a.fillRect(0,0,w,h);
  a.save();a.translate(500,94);a.transform(1,-.028,-.13,1,0,0);
  // Hand-painted strokes for the destination board.
  const brush={
   R:'M2 113L4 6Q61 -7 58 32Q58 55 6 62M23 60L60 113',
   E:'M56 3L4 6L3 112L57 110M5 59L47 55',
   D:'M3 113L5 6C78 -8 81 110 3 113',
   H:'M4 6L2 114M58 3L56 111M5 64L56 59',
   I:'M12 6L10 113',
   L:'M4 5L2 112L53 109',
   S:'M56 20Q43 -9 11 13Q-9 36 34 56C94 89 38 139 2 99'
  };
  for(const [dx,dy,tint,width] of [[6,9,'#d54416',22],[0,0,'#ffdb47',19]]){
   a.save();a.translate(-394+dx,-56+dy);a.strokeStyle=tint;a.lineWidth=width;a.lineCap='round';a.lineJoin='round';
   for(const ch of 'RED HILLS RD'){
    if(brush[ch])a.stroke(new Path2D(brush[ch]));
    a.translate(ch===' '?38:ch==='I'?44:77,0);
   }
   a.restore()
  }
  a.restore();a.fillStyle='#70edce';for(const x of [42,982]){a.beginPath();a.arc(x,96,14,0,7);a.fill()}
 },true);
 const band=ink('one-ready-band',1536,158,(a,w,h)=>{
  a.fillStyle='#08867e';a.fillRect(0,0,w,h);
  for(let i=0;i<13;i++){a.fillStyle=i%2?'#194955':'#ffd339';a.beginPath();a.moveTo(i*56,0);a.lineTo(i*56+100,0);a.lineTo(i*56-12,h);a.lineTo(i*56-112,h);a.fill()}
  a.transform(1,0,-.17,1,36,0);print(a,'ONE & READY!',1080,74,144,'#fff9de',700)
 });
 soft(base,0,.017,0,3.2,8.3,.79,'#100c19',5);soft(base,0,.019,0,2.28,7.14,.76,'#171321',6);
 round(p,0,.99,0,1.93,.1,6.77,.043,'#384544');
 round(p,0,2.457,0,2.074,.25,6.94,.12,shell,4);
 round(p,0,2.595,.34,1.51,.12,4.7,.059,shell);
 for(let i=0;i<10;i++)box(p,0,2.66,2.51-i*.102,1.03,.009,.04,mid);
 box(p,0,.47,0,1.66,.36,6.46,inked);
 const parts=[],wheels=[],guests=[];
 function side(g,s,from,to,glass=true){
  const l=to-from,z=(to+from)/2;
  round(g,s*.986,.858,z,.108,1.112,l,.04,shell);
  for(const [y,h,c] of [[.407,.221,mid],[.547,.051,inked],[.97,.296,teal],[1.15,.045,gold],[1.22,.056,red],[1.393,.041,inked]]){
    box(g,s*1.043,y,z,.012,h,l,c)
  }
  if(!glass)return;
  const count=Math.ceil(l/1.36);
  for(let j=0;j<count;j++){
   const d=l/count,u=from+d*(.5+j);
   box(g,s*.977,1.877,u-d/2,.106,.968,.078,inked);
   plane(g,s*.99,1.87,u,d,.94,windowMat,s*PI/2);
   box(g,s*1.004,2.093,u,.024,.027,d,inked);
   box(g,s*1.004,1.75,u,.026,.68,.021,inked);
   box(g,s*.966,2.265,u,.084,.16,d,mid)
  }
 }
 for(const s of [-1,1]){
  side(p,s,-3.395,-1.58);side(p,s,-.53,3.394);if(s>0)side(p,s,-1.58,-.53);
  plane(p,s*1.053,.965,1.386,3.78,.296,band,s*PI/2);
  for(const z of [-3.37,3.37,-.54,-1.57])round(p,s*.983,1.852,z,.12,1,.101,.045,shell);
  for(const z of [-2.265,1.67]){
   const tx=s*1.049;
   cyl(p,tx,.404,z,.476,.476,.022,inked,32).rotation.z=PI/2;
   const pivot=group(base,s*.93,.37,z),wheel=group(pivot); wheels.push({wheel,pivot,z});
   cyl(wheel,0,0,0,.369,.369,.267,'#151722',32).rotation.z=PI/2;
   for(const [r,t,c] of [[.312,.052,'#202128'],[.226,.021,rim],[.159,.018,'#535954']])torus(wheel,s*.142,0,0,r,t,c,32).rotation.y=PI/2;
   cyl(wheel,s*.139,0,0,.21,.21,.041,rim,24).rotation.z=PI/2;
   cyl(wheel,s*.174,0,0,.087,.087,.063,inked).rotation.z=PI/2;
   for(let i=0;i<8;i++)cyl(wheel,s*.164,.125*Math.sin(i*PI/4),.125*Math.cos(i*PI/4),.018,.018,.021,mid,7).rotation.z=PI/2;
   batch(wheel);soft(base,s*.954,.025,z,.58,.94,.83)
  }
  rod(p,[s,2.24,-3.265],[s*1.342,2.18,-3.5],.026,inked);
  rod(p,[s*1.342,2.18,-3.5],[s*1.342,1.794,-3.5],.022,inked);
  round(p,s*1.342,1.836,-3.498,.214,.432,.122,.05,inked);
  round(p,s*1.342,1.836,-3.437,.17,.361,.016,.008,'#9ac3cc');
  for(const z of [-3.394,3.394]){
   round(p,s*.96,1.347,z,.161,2.12,.16,.078,shell);
   box(p,s*.823,2.462,z*1.024,.14,.06,.046,gold)
  }
 }
 for(const s of [-1,1]){
  const front=s<0;
  round(p,0,.853,s*3.394,2.068,front?.985:1.106,.19,.088,shell,3);
  round(p,0,.36,s*3.418,2.09,.226,.201,.084,mid);
  box(p,0,.393,s*3.523,1.83,.033,.017,rim);
  round(p,0,1.911,s*3.389,1.91,front?1.175:1.047,.17,.081,inked);
  const reflection=ink('coach-glass',512,256,(a,w,h)=>{
   const g=a.createLinearGradient(0,0,0,h);g.addColorStop(0,'#528099');g.addColorStop(.53,'#254451');g.addColorStop(1,'#10232d');a.fillStyle=g;a.fillRect(0,0,w,h);
   a.transform(1,0,-.52,1,66,0);a.fillStyle='#a3e6ff1c';a.fillRect(108,0,70,h);a.fillRect(193,0,19,h)
  });
  plane(p,0,1.925,s*3.477,1.776,front?1.023:.878,reflection,front?PI:0);
  plane(p,0,2.125,s*3.49,1.582,.312,board,front?PI:0);
  plane(p,0,.697,s*3.509,.53,.143,label('PP  876', '#b81821','#fffdda',4,true),front?PI:0);
  if(front){
   for(let j=0;j<5;j++)box(p,0,.89+j*.071,-3.502,1.222,.047,.025,inked);
   for(const x of [-.796,.796]){
    round(p,x,1.001,-3.491,.348,.285,.065,.034,inked);
    for(const off of [-.072,.072]){
     cyl(p,x+off,1.019,-3.531,.067,.067,.029,rim,16).rotation.x=PI/2;
     cyl(p,x+off,1.019,-3.549,.05,.05,.016,'!#fff9cf',16).rotation.x=PI/2
    }
    round(p,x,.912,-3.535,.268,.042,.025,.01,gold)
   }
   for(const x of [-.44,.44])rod(p,[x-.25,1.462,-3.496],[x+.27,1.536,-3.496],.019,inked)
  }
 }
 for(const [y,h,c] of [[1.22,.054,red],[1.15,.042,gold],[.968,.287,teal]])box(p,0,y,3.493,1.96,h,.016,c);
 plane(p,0,.977,3.509,1.17,.218,label('ONE & READY!','#00847a','#fffadc',5,true));
 const stop=new T.MeshBasicMaterial({color:0xaa171a});
 for(const s of [-1,1]){
  round(p,.833*s,.786,3.502,.214,.494,.053,.026,inked);
  for(const [y,c] of [[.61,'#ecebdd'],[.72,red],[.837,stop],[.956,gold]])box(p,.833*s,y,3.535,.174,.095,.021,c);
  box(p,.466*s,.635,3.499,.219,.05,.027,inked);
  for(let i=0;i<5;i++)box(p,.586*s,1.672+i*.053,3.489,.555,.008,.004,'#233440')
 }
 box(p,0,2.417,3.482,.45,.059,.025,stop);
 rod(p,[-.05,1.502,3.503],[.65,1.708,3.503],.013,inked);
 plane(p,-.5,1.695,3.511,.57,.134,label('WALK GOOD','#142831','#ffdf76',4,true));
 for(let i=0;i<3;i++)box(p,-1.004+i*.212,.366+i*.219,-1.062,.248,.086,1.036,inked);
 for(const z of [-1.512,-.593])rod(p,[-.866,.534,z],[-.866,2.295,z],.026,gold);
 for(const s of [-1,1]){
  const leaf=group(hull,-1.044,0,-1.055+s*.524);parts.push({leaf,s});
  const z=-s*.263;
  box(leaf,0,1.352,z,.064,1.977,.524,inked);
  for(const [y,h] of [[.637,.416],[1.619,1.411]])box(leaf,0,y,z,.075,h,.419,'#385260');
  box(leaf,-.046,1.231,z,.013,.06,.496,gold);batch(leaf)
 }
 for(const x of [-.585,.585])for(let i=0;i<5;i++){
  const z=.181+i*.672;
  round(p,x,1.44,z,.467,.678,.126,.061,mid);
  round(p,x,1.753,z,.366,.185,.149,.063,inked);
  if(i<4&&x<0){
   const rider=occupant(i+1);hull.add(rider);rider.position.set(x,1.177,z-.177);rider.rotation.y=PI;guests.push(rider)
  }
 }
 const driver=occupant(0,true);driver.rotation.y=PI;driver.position.set(.578,1.123,-2.416);fixed.add(driver);
 batch(fixed);
 return {base,pose(r,door,quiet){
  const bump=quiet?0:(Math.sin(r.z*.64)+.4*Math.sin(r.z*2.33))*.011*r.speed/18;
  hull.position.y=bump-.008*r.seats;
  hull.rotation.z=quiet?0:r.roll;hull.rotation.x=quiet?0:r.pitch+bump*.25;
  stop.color.set(r.braking||door?'#ff291c':'#971a20');
  for(const {leaf,s} of parts)leaf.rotation.y=-s*door*1.49;
  for(const {wheel,pivot,z} of wheels){wheel.rotation.x=-r.z/.37;pivot.rotation.y=z<0?-r.vx*.043:0}
  guests.forEach((o,i)=>o.visible=i<r.seats)
 }}
}
