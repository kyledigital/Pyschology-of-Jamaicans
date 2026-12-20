// Town Life supplies the streets, stalls, pedestrians and traffic. Coordinates
// below are theatrical stage units. A bend is never a navigation instruction.
window.busVillage=function(stage,pin,mapPoints,pick){
 'use strict';
 const pi=Math.PI, sin=Math.sin,cos=Math.cos;
 const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
 let model,route,dist,vehicle,focus,full=false,count=0,now=0,cache=[],index=0;
 const ride={camera,track,paint,busy(x,y){
  if(!vehicle)return false;
  return Math.hypot(x-vehicle.x,y-vehicle.y)<117 ||
    route?.some((p,i)=>!(i%9)&&Math.hypot(x-p.x,y-p.y)<58)
 }};
 const place={id:'village',places:[{kind:'library'},{kind:'health'},{kind:'market'}]};
 const scene=window.paintTown(stage,{ride,place,pins:()=>[],active:()=>!!route});
 // Reuse the actual junctions (352 units apart) with a left-hand running lane.
 function trace(vertices){
  const pts=[];
  function push(x,y){const p=pts.at(-1);if(!p||Math.hypot(x-p.x,y-p.y)>.1)pts.push({x,y,s:p?p.s+Math.hypot(x-p.x,y-p.y):0})}
  const axes=vertices.slice(1).map(([x,y],i)=>[Math.sign(x-vertices[i][0]),Math.sign(y-vertices[i][1])]);
  function line(x,y){
   const start=pts.at(-1);if(!start){push(x,y);return}
   const dx=x-start.x,dy=y-start.y,n=Math.ceil(Math.hypot(dx,dy)/4);
   for(let a=1;a<=n;a++)push(start.x+dx*a/n,start.y+dy*a/n)
  }
  vertices.forEach(([x,y],i)=>{
   const [dx,dy]=axes[Math.max(0,i-1)];
   if(i===0||i===vertices.length-1){line(x+dy*14,y-dx*14);return}
   const [tx,ty]=axes[i];x+=(dy+ty)*14;y-=(dx+tx)*14;
   const r=(tx*dy-ty*dx)>0?39:58;
   line(x-dx*r,y-dy*r);
   for(let j=1;j<=22;j++){
    const t=j/22;push(x-dx*r*(1-t)**2+tx*r*t*t,y-dy*r*(1-t)**2+ty*r*t*t)
   }
  });
  return pts
 }
 function at(s){
  s=clamp(s,0,dist);
  let lo=0,hi=route.length-1;
  while(hi>lo+1){const mid=(lo+hi)>>1;if(route[mid].s<s)lo=mid;else hi=mid}
  const a=route[lo],b=route[hi],t=(s-a.s)/(b.s-a.s);
  return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,s}
 }
 function camera(w,h){
  const anchor=full?{x:0,y:0}:focus;
  const scale=full?Math.min((w-18)/bounds.width,(h-96)/bounds.height):
    Math.min(2.12,Math.max(1.22,Math.min(w/301,h/219)+.08,w/1480,h/745));
  const x=full?bounds.x:anchor.x-anchor.y,y=full?bounds.y:(anchor.x+anchor.y)*.49-43;
  return {x,y:y-(full?.062:.04)*h/scale,scale}
 }
 function track(c,P,sc){
  if(!route||!vehicle)return;
  c.save();c.lineCap=c.lineJoin='round';
  if(full){c.fillStyle='#062e354d';c.fillRect(-1050,-570,2100,1140)}
  c.beginPath();for(const v of route)c.lineTo(...P(v.x,v.y));
  const road=(col,a)=>{c.strokeStyle=col;c.lineWidth=a;c.stroke()};
  const f=full?Math.max(1,1/sc):1;
  road('#06383de8',12*f);road('#fffbde',8.2*f);road('#ffbd1d',5.8*f);
  c.beginPath();for(const v of route){if(v.s>=vehicle.s)break;c.lineTo(...P(v.x,v.y))}
  c.lineTo(...P(vehicle.x,vehicle.y));road('#179d87',7*f);
  for(let i=42;i<dist;i+=74){
   const v=at(i),a=at(i-5),b=at(i+5);if(Math.abs(v.s-vehicle.s)<52)continue;
   c.save();c.translate(...P(v.x,v.y));c.rotate(Math.atan2((b.y-a.y+b.x-a.x)*.49,b.x-a.x-b.y+a.y));
   c.beginPath();c.moveTo(-2,-3);c.lineTo(2,0);c.lineTo(-2,3);road(v.s<vehicle.s?'#fff8cb':'#844308',1.5);c.restore()
  }
  c.restore()
 }
 let bounds;
 function coach(c,P,u,v,angle){
  const C=cos(angle),S=sin(angle);
  const Q=(x,y,z=0)=>P(u+x*C-y*S,v+x*S+y*C,z);
  function shape(col,pts,stroke,w=1){
   c.beginPath();pts.forEach(p=>c.lineTo(...p));c.closePath();
   if(col){c.fillStyle=col;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
  }
  function panel(t,x,y,w,h,col,r=0,stroke='',line=.9){
   c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=line;c.stroke()}
  }
  function circle(x,y,r,fill){c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,pi*2);c.fill()}
  function type(txt,x,y,size,max,color){c.fillStyle=color;c.font='900 '+size+'px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,x,y,max)}
  function face(x,y,dx,dy,draw){
   const [a,b]=Q(x,y),[e,f]=Q(x+dx,y+dy);
   c.save();c.transform(e-a,f-b,0,1,a,b);draw();c.restore()
  }
  const side=S+C>=0?1:-1,front=C-S>=0?1:-1;
  const dark='#0d2833',ink='#142730',yellow='#ffcb09';
  const body=(x,y,z)=>[Q(-x,-y,z),Q(x,-y,z),Q(x,y,z),Q(-x,y,z)];
  shape('#112c3099',body(62,18,0));shape('#263a3a88',body(57,16,2));
  // Far tyres and axle shadow.
  for(const x of [-37,35])face(x,-side*12,1,0,()=>circle(0,-6,6,ink));
  if(Math.abs(C-S)>.009)face(-55,side*14,1,0,()=>{
   panel(0,0,-40,110,35,side===1?yellow:'#f1aa04',3,ink,1.15);
   panel(0,0,-39,110,20,dark,2);
   const windows=c.createLinearGradient(0,-35,0,-20);
   windows.addColorStop(0,'#143045');windows.addColorStop(.66,'#225162');windows.addColorStop(1,'#417783');
   for(let j=0;j<8;j++){
    const x=2+j*12.15;
    panel(0,x,-36,10.9,14.1,windows,.75);
    const a=x+4+j%3;
    if(j%3){circle(a,-28,2.15,'#0f2836');panel(0,a-3,-26,6,4,'#172f3c',1)}
    panel(0,x,-35.8,10.9,.85,'#5ca1b2');
    panel(0,x,-32.5,10.9,.65,'#081e2a');
   }
   shape('#ebfffa35',[[19,-36],[27,-36],[18,-22],[10,-22]]);
   shape('#dfffff2d',[[81,-36],[85,-36],[76,-22],[72,-22]]);
   panel(0,1,-19.5,107,1.6,'#ffd947');
   panel(0,.5,-17.5,107,.75,'#665124');
   panel(0,.6,-7.5,108,2,'#8b671d');
   for(const x of [29,45,61,78]){
    panel(0,x,-16.2,15.6,8.5,'#ffcc08',.8,'#bf8714',.5);
    panel(0,x+6,-14.8,3.1,1.4,ink,.45)
   }
   for(const x of [1,107])panel(0,x,-12,2,2,x===1?'#d44522':'#fff8b6');
   for(const x of [18,90]){
    circle(x,-7,8.2,ink);circle(x,-6.5,6.75,'#121b20');circle(x,-6.5,4.46,'#bec9c3');circle(x,-6.5,3.1,'#5e6870');
    for(let k=0;k<6;k++){const a=k*pi/3+vehicle.s/7;circle(x+cos(a)*2.7,-6.5+sin(a)*2.7,.7,'#132838')}
    circle(x,-6.5,1.42,'#f2f0d8')
   }
   for(let i=0;i<5;i++)panel(0,2,-16.5+i*1.5,8,.8,'#836622');
   panel(0,97,-37,12,31,ink,1.2);
   for(const x of [98.5,103.7])panel(0,x,-35.5,4.2,25,'#244757',.5);
   panel(0,97,-25,12,1,'#111e2b');
   shape('#cde4dc',[[94,-36],[97,-36],[100,-26],[97,-17],[94,-17],[97,-26]]);
   c.save();c.translate(54,-13);if(C-S<0)c.scale(-1,1);
   panel(0,-12,-4.5,24,9,'#104439',2);type('JUTC',0,.3,7.5,21,'#fffcce');c.restore();
   panel(0,24,-21,8,4.5,'#11714d');
   shape('#f8db67',[[24,-21],[25,-21],[32,-17.5],[32,-16.5],[31,-16.5],[24,-20]]);
   shape('#f8db67',[[24,-17.5],[31,-21],[32,-21],[32,-20],[25,-16.5],[24,-16.5]]);
  });
  if(Math.abs(C+S)>.009)face(front*55,-14*side,0,side,()=>{
   panel(0,0,-40,28,35,'#f9bc08',2.7,ink,1.3);
   panel(0,1,-39,26,front===1?24:17,dark,2);
   panel(0,2,-31,24,front===1?14:7,'#284b59',1);
   shape('#b6efee48',[[14,-31],[21,-31],[13,-23],[6,-23]]);
   if(front===1)for(const x of [-4,30]){
    panel(0,x<0?-4:24,-35,9,2.2,yellow,1,ink,.6);panel(0,x,-34,2.9,7,yellow,1.2,ink,.6)
   }
   panel(0,2,-38,24,6.7,'#09191e',.8);
   c.save();c.translate(14,-34.55);if((-C-S)*side<0)c.scale(-1,1);type(model.id,0,0,6.5,22,'#ffd944');c.restore();
   panel(0,1,-8,26,2,'#344149',.7);panel(0,11,-10,6,2.9,'#802826',.5);
   for(const x of [2,20])panel(0,x,-13,6,3.8,front===1?'#fffada':'#e53016',1,ink,.6)
  });
  shape('#ffde46',body(54.8,13.95,40),ink,.9);
  shape('#fff18a',body(52.5,12,40.5));
  shape('#ceb154',body(23,9,41));shape('#edeacb',body(23,9,43),'#ad9627',.6);
  for(let i=-19;i<=18;i+=3)shape('#77918f',[Q(i,-6,43),Q(i+1,-6,43),Q(i+1,6,43),Q(i,6,43)])
 }
 function paint(c,P,view){
  if(!route)return;
  const {sc,offset,middle,w,h}=view;
  const screen=p=>[w/2+(p.x-p.y-offset)*sc,middle+(p.x+p.y)*.49*sc];
  const prior=at(vehicle.s-12),post=at(vehicle.s+12),yaw=Math.atan2(post.y-prior.y,post.x-prior.x);
  c.save();c.setTransform(1,0,0,1,0,0);
  const dpr=stage.width/w;c.scale(dpr,dpr);
  for(let i=0;!full&&i<cache.length;i++){
   const p=cache[i],[x,y]=screen(p),radius=12;
   if(Math.abs(p.s-vehicle.s)*sc<86)continue;
   if(x<0||x>w||y<28||y>h)continue;
   c.fillStyle='#113b3b';c.beginPath();c.arc(x,y,radius,0,pi*2);c.fill();c.strokeStyle='#fffae2';c.lineWidth=2;c.stroke();
   c.fillStyle=i<=index?'#ffdb5a':'#fff4db';c.textAlign='center';c.textBaseline='middle';c.font='bold '+(radius+1)+'px Arial';c.fillText(i+1,x,y);
  }c.restore();
  c.save();coach(c,P,vehicle.x,vehicle.y,yaw);c.restore();
  const [px,py]=screen(vehicle);
  pin.style.left=clamp(px,Math.min(106,w/2),Math.max(w-106,w/2))+'px';pin.style.top=clamp(py-76*sc-7,97,h-48)+'px';
  pin.hidden=full;
  mapPoints.hidden=!full;
  if(full){
   const nodes=mapPoints.children;
   const key=[w,h,sc,offset,middle].join('/');
   if(mapPoints.dataset.key!==key){
    mapPoints.dataset.key=key;
    const taken=[];
    const clampDot=(x,y)=>[clamp(x,21,w-21),clamp(y,70,h-54)];
    for(let i=0;i<nodes.length;i++){
     let [a,b]=screen(cache[i]),spot=clampDot(a,b),best=Infinity;
     for(let rr=0;rr<=140;rr+=8){
      for(let j=0;j<16;j++){
       const [x,y]=clampDot(a+rr*cos(j*pi/8),b+rr*sin(j*pi/8)),gap=Math.hypot(a-x,b-y);
       if(gap>=best||taken.some(v=>Math.abs(v[0]-x)<41&&Math.abs(v[1]-y)<41))continue;
       spot=[x,y];best=gap
      }
      if(best<=rr)break
     }
     taken.push(spot);
     const el=nodes[i];el.style.left=spot[0]+'px';el.style.top=spot[1]+'px';
     const dx=a-spot[0],dy=b-spot[1];
     el.style.setProperty('--angle',Math.atan2(dy,dx)+'rad');
     el.style.setProperty('--line',Math.hypot(dx,dy)+'px')
    }
   }
   c.save();c.strokeStyle='#ffce35';c.lineWidth=3/sc;c.beginPath();c.arc(vehicle.x-vehicle.y,(vehicle.x+vehicle.y)*.49-17,23/sc,0,pi*2);c.stroke();c.restore()
  }
 }
 function move(pos=0,t=0,overview=false){
  full=overview;ride.wide=full;now=t;index=Math.floor(pos);vehicle=at(pos*dist/(count-1));
  const watch=at(vehicle.s+28);focus={x:vehicle.x*.72+watch.x*.28,y:vehicle.y*.72+watch.y*.28};
  scene.frame(now)
 }
 function load(r,points,reversed){
  model=r;count=points.length;
  mapPoints.dataset.key='';mapPoints.replaceChildren();
  points.forEach((label,i)=>{
   const node=document.createElement('button');node.type='button';node.title=label;
   node.setAttribute('aria-label',(i+1)+' · '+label);node.textContent=i+1;
   node.onclick=()=>pick(i);mapPoints.append(node)
  });
  const journey=points.join(' ');
  ride.coast=/Ocho Rios|Portmore|Negril|Harbour View|Bull Bay|Yallahs|Port Antonio|Morant Bay|Montego Bay/i.test(journey);
  ride.capital=/Kingston|Half Way|Spanish Town|Papine|Portmore|Parade/i.test(journey);
  const routes=[
   [[-198,0],[0,0],[0,352],[352,352],[352,-152]],
   [[-352,163],[-352,0],[0,0],[0,-352],[284,-352]],
   [[-352,-174],[-352,0],[352,0],[352,-186]],
   [[-224,0],[0,0],[0,-352],[352,-352],[352,95]]
  ];
  // Shared stage sets distinguish coastal, cross-town, urban and hill rides.
  const setIndex=ride.coast?0:/Hill|Rocks|Red Hills|Constant Spring|Stony|Castleton/i.test(journey)?1:ride.capital?3:2;
  let corners=routes[setIndex];
  if(['14','14B'].includes(r.id))corners=[[-176,0],[0,0],[0,352],[-352,352],[-352,0],[-176,0]];
  if(reversed||r.id==='14B')corners=corners.slice().reverse();
  route=trace(corners);dist=route.at(-1).s;
  cache=points.map((_,i)=>at(i*dist/(count-1)));
  const xs=route.map(p=>p.x-p.y),ys=route.map(p=>(p.x+p.y)*.49);
  const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  bounds={x:(x0+x1)/2,y:(y0+y1)/2-14,width:x1-x0+110,height:y1-y0+98};
  // Reuse one painted backdrop per kind of town instead of rebaking
  // thousands of pieces on every change of route number.
  full=ride.wide=false;index=0;now=0;vehicle=at(0);focus=vehicle;
  place.id=(ride.coast?'coast-':'town-')+(ride.capital?'metro':'local')+setIndex;
  scene.start()
 }
 return {load,move}
};
