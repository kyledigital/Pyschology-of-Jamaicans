// The axle is the origin. All panels, glass, tyres and trim share the road
// camera's pinhole projection. Coordinates are metres: right, up, forward.
window.TaxiMotors=(()=>{
 'use strict';
 const {cos,sin,max,min,abs,PI,hypot}=Math;
 const ink='#1c1830',navy='#35405a',steel='#69798e',silver='#c7d4dd',red='#ff3233',
  sun='#ffcb28',glass='#25708a',white='#fffdf4',shade='#2337594a';
 function draw(c,type,project,o={}){
  const van=type==='van',truck=type==='truck',taxi=type==='player'||type==='rival',police=type==='police',sedan=police||type==='car';
  const col=o.paint||({van:'#fff6e2',truck:'#62a665',car:'#46bac4',rival:'#ff9619'}[type]||white);
  const level=n=>taxi?max(0,min(3,n|0)):0;
  const engine=level(o.engine), brakes=level(o.brakes), economy=level(o.economy);
  const t=o.time||0, steer=max(-1,min(1,o.steer||0)),brake=o.brake;
  const a=van||truck?.94:.88, b=a-.085, h=van?2.04:truck?1.86:sedan?1.43:1.58;
  const tail=-.85,nose=3.38,front=2.54;
  const A=project(-a,0,tail),B=project(a,0,tail);
  if(!A||!B||!Number.isFinite(A.x+B.x))return;
  const w=o.w||hypot(A.x-B.x,A.y-B.y);
  if(w<2)return;
  const tiny=w<32,quick=w<48,detail=w>=57,fine=w>=90;
  const pen=max(.75,min(4,w*.014));
  const spin=(o.distance??t*(o.speed||0))/.31;
  const moving=min(1,abs(o.speed||0)*.125),spring=sin(t*14)*.008*moving;
  const lean=-steer*.025*moving, pitch=(brake?-.019:o.boosting?.012:0)*moving;
  const p=(x,y,z)=>project(x,y+spring+x*lean+(z-1.2)*pitch,z);
  // Back-face cull side panels before constructing their detail.
  function facing(x,sign){
   const P=p(x,.5,0),Q=p(x,.5,2),R=p(x,1,0);
   return P&&Q&&R&&((Q.x-P.x)*(R.y-P.y)-(R.x-P.x)*(Q.y-P.y))*sign<0;
  }
  function face(fill,pts,edge=0,line=ink){
   const f=pts[0];if(!f)return;
   c.beginPath();c.moveTo(f.x,f.y);
   for(let i=1;i<pts.length;i++){const u=pts[i];if(!u)return;c.lineTo(u.x,u.y)}
   if(fill){c.closePath();c.fillStyle=fill;c.fill()}
   if(edge){c.strokeStyle=line;c.lineWidth=edge*pen;c.stroke()}
  }
  // Surface helpers keep decorations in the plane of the underlying panel.
  const quad=(f,P,x,y,X,Y,e=0)=>face(f,[P(x,y),P(X,y),P(X,Y),P(x,Y)],e);
  const rear=(x,y)=>p(x,y,tail), roof=(x,z)=>p(x,h,z);
  const back=(f,x,y,X,Y,e)=>quad(f,rear,x,y,X,Y,e);
  function decal(str,P,x,y,width,height,color){
   const q=P(x-width/2,y),r=P(x+width/2,y),u=P(x-width/2,y+height);
   if(!q||!r||!u)return;
   const box=str.length<3?32:100;
   c.save();c.transform((r.x-q.x)/box,(r.y-q.y)/box,(q.x-u.x)/18,(q.y-u.y)/18,q.x,q.y);
   c.font='900 22px ANInk,Arial,sans-serif';c.fillStyle=color;
   c.textAlign='center';c.textBaseline='alphabetic';c.fillText(str,box/2,0,box);c.restore()
  }
  function wheel(s,z){
   const theta=z===front?steer*.36:0,cs=cos(theta),sn=sin(theta),cx=s*(a-.144);
   const ring=(x,r,angle)=>{
    const dz=sin(angle)*r;
    return project(cx+s*x*cs+dz*sn,.311+cos(angle)*r,z+dz*cs-s*x*sn)
   };
   const N=fine?15:10;
   const circle=(x,r)=>Array.from({length:N},(_,i)=>ring(x,r,i*2*PI/N));
   const outer=circle(.12,.31),inner=circle(-.12,.31);
   // A single tyre hull prevents panel seams and expensive overdraw.
   const plus=outer[0].x>inner[0].x;
   let hi=0,lo=0;
   for(let i=1;i<N;i++){if(outer[i].y<outer[hi].y)hi=i;if(outer[i].y>outer[lo].y)lo=i}
   const vertices=[];
   for(let i=0;i<N;i++){
    const j=(i+hi)%N;
    const far=(j-hi+N)%N<(lo-hi+N)%N;
    vertices.push((plus===far?outer:inner)[j])
   }
   face(ink,vertices,.46);face(ink,outer,.5);face(ink,inner,.5);
   if(detail){
    // Tread rolls with road distance rather than resetting with each shift.
    for(let i=0;i<12;i++){
     const r=i*PI/6-spin;
     if(sin(r)<-.3)face(null,[ring(-.082,.311,r),ring(0,.311,r-.11),ring(.082,.311,r)],.51,'#38334a')
    }
   }

   face('#393646',outer,.8);face(economy>1?sun:silver,circle(.122,.205),.65);face(navy,circle(.125,.17));
   if(brakes){
    const arc=.52+.09*brakes;
    face('#fa4338',[ring(.126,.069,.94-arc),ring(.126,.162,.94-arc),ring(.126,.165,.94),ring(.126,.164,.94+arc),ring(.126,.064,.94+arc)])
   }
   if(fine)for(let i=0;i<5;i++){
    const r=i*PI*2/5-spin;
    face(economy===3?'#ffda42':'#f2ead8',[ring(.126,.032,r),ring(.126,.176,r-.18),ring(.126,.176,r+.18)])
   }
   face(economy?sun:silver,circle(.13,.063))
  }
  function stripe(P,x,y,len,n,ht){
   quad(white,P,x,y,x+len,y+ht,.42);
   for(let i=0;i<n;i++){
    const y0=y+i%2*ht*.5;
    quad(ink,P,x+len*i/n,y0,x+len*(i+1)/n,y0+ht*.5)
   }
  }
  const shoulder=sedan?.9:van?1.06:1.01;
  const rearRoof=sedan?.34:truck?1.02:-.656;
  const endRoof=van?2.72:truck?2.37:1.986;
  const glassTail=sedan?-.424:truck?.995:tail;
  const pane=(x,y)=>p(x,y,glassTail+(rearRoof-glassTail)*(y-shoulder)/(h-shoulder));
  function side(s){
   const S=(z,y)=>p(s*a,y,z),U=(z,y)=>p(s*(a-.085*(y-shoulder)/(h-shoulder)),y,z);
   const head=van?3.22:2.73;
   if(facing(s*b,s)){
    face(col,[U(glassTail,shoulder),U(rearRoof,h),U(endRoof,h),U(head,shoulder)],1.16);
    face('#39405c45',[U(glassTail,shoulder),U(rearRoof,h),U(endRoof,h),U(head,shoulder)]);
    const back=glassTail+.145,top=h-.075;
    const panes=truck?[[back,1.14,2.26,2.56]]:sedan?[[back,.44,1,1],[1.08,1.08,1.91,2.54]]:
     [[back,rearRoof+.094,.15,.15],[.23,.23,1.1,1.1],[1.19,1.19,endRoof-.067,head-.143]];
    for(const [z,Z,L,l] of panes){
     const port=[U(z,shoulder+.047),U(Z,top),U(L,top),U(l,shoulder+.047)];
     face(glass,port,.88);
     if(detail)face('#9edcd49e',[port[1],port[2],U(z+(l-z)*.31,shoulder+.08),port[0]])
    }
   }
   if(!facing(s*a,s))return;
   if(quick){
    face(col,[S(tail,.28),S(nose,.28),S(nose,.83),S(head,shoulder),S(tail,shoulder)],.74);
    face(shade,[S(tail,.28),S(nose,.28),S(nose,.83),S(head,shoulder),S(tail,shoulder)]);
    return
   }
   const edges=[S(tail,.25),S(-.373,.25),S(-.36,.464),S(-.24,.627),S(0,.688),S(.24,.627),S(.36,.464),S(.373,.25),
    S(front-.373,.25),S(front-.36,.464),S(front-.24,.627),S(front,.688),S(front+.24,.627),S(front+.36,.464),S(front+.373,.25),
    S(nose,.32),S(nose,.86),S(head,shoulder),S(tail,shoulder)];
   face(col,edges,.98);face(s>0?'#4445612e':'#26214061',edges);
   face('#17132949',[S(.367,.26),S(front-.367,.26),S(front-.36,.365),S(.36,.365)]);
   if(taxi)stripe(S,tail+.03,.805,4.07,fine?34:16,.114);
   if(police||van){
    quad(police?'#264b9c':'#208582',S,tail,.666,3.26,.86);
    quad(police?'#39a6e8':sun,S,tail,.86,3.27,.903);
   }
   if(truck){
    for(let j=0;j<3;j++)quad(j===1?'#b96630':'#eb993e',S,tail,.687+j*.186,.986,.85+j*.186,.48);
    quad(steel,S,.245,.67,.316,1.262,.32)
   }
   quad(ink,S,.338,.426,2.19,.483);
   for(const pos of truck?[1.07]:[.195,1.14]){
    face(null,[S(pos,.68),S(pos,shoulder)],.31,navy);
    quad(ink,S,pos+.07,.938,pos+.296,.988)
   }
   quad('#ffe9a9',S,3.12,.751,3.346,.829,.31);
   quad(red,S,tail,.5,-.725,.881,.28);
   if(taxi&&fine)decal('ROUTE TAXI',s===1?S:(z,y)=>S(2.484-z,y),1.242,.593,1.44,.143,ink)
  }
  function mirrors(s){
   const z=van?2.71:2.15;
   const M=(x,y)=>p(x*s,y,z);
   quad(ink,M,.84,1.04,1.033,1.088);
   quad(ink,M,.93,1.035,1.116,1.177,.63);
   quad('#76a2b8',M,.961,1.092,1.088,1.155)
  }

  function top(){
   const topPanel=[roof(-b,rearRoof),roof(b,rearRoof),roof(b,endRoof),roof(-b,endRoof)];
   face(col,topPanel,.99);face('#fff0d932',topPanel);
   if(detail)face('#ffffff33',[roof(-b,rearRoof),roof(-b+.213,rearRoof),roof(b,endRoof),roof(b-.475,endRoof)]);
   if(engine&&!quick){
    // Each engine tune adds a pair of pinstripes to the roof.
    for(const s of [-1,1]){
     const band=(x,X,f)=>quad(f,roof,s*x,rearRoof+.035,s*X,endRoof-.025);
     band(.13,.253,ink);band(.243,.268,sun);
     if(engine>=2)band(.296,.356,ink);
     if(engine===3)band(.374,.427,'#eb422c')
    }
   }
   if(detail){
    for(const side of [-1,1]){
     quad(shade,roof,.68*side,rearRoof+.052,.71*side,endRoof-.09);
     quad('#fff9d69f',roof,.65*side,rearRoof+.036,.68*side,endRoof-.09);
     if(taxi||van)for(const i of [.292,.47])quad('#34386b30',roof,i*side,rearRoof+.112,(i+.024)*side,endRoof-.15)
    }
   }
  }
  function cab(){
   const edge=(x,y)=>pane(x,y);
   const sill=shoulder+.04;
   face(col,[pane(-a,shoulder),pane(a,shoulder),pane(b,h-.03),roof(b-.065,rearRoof),roof(-b+.065,rearRoof),pane(-b,h-.03)],1.18);
   const frame=[edge(-a+.116,sill),edge(a-.116,sill),edge(b-.113,h-.079),edge(b-.15,h-.061),edge(-b+.15,h-.061),edge(-b+.113,h-.079)];
   face(glass,frame,1.41);
   if(!quick){
    c.save();c.clip();
    quad('#72c7c4',edge,-a,sill,a,h-.215);
    if(taxi&&detail){
     function person(x,y,hair,coat){
      const P=(u,v)=>edge(x+u,y+v);
      face(coat,[P(-.17,-.226),P(-.163,-.12),P(-.061,-.068),P(.061,-.068),P(.163,-.12),P(.19,-.226)]);
      const oval=(x,y,r,R)=>face(coat,Array.from({length:10},(_,i)=>P(x+r*cos(i*.6283),y+R*sin(i*.6283))));
      oval(0,0,.092,.11);
      if(hair===1){oval(.019,.117,.066,.049);oval(0,.062,.105,.071)}
      if(hair===2)for(let i=-2;i<3;i++)oval(i*.039,.092-abs(i)*.014,.04,.046);
      if(hair===3){oval(0,.04,.104,.092);quad(sun,P,-.107,.026,.105,.05)}
     }
     person(.461,1.27,3,'#253b55');
     if(o.passengers>=1)person(-.478,1.27,1,'#28415a');
     if(o.passengers>=2)person(.288,1.209,0,ink);
     if(o.passengers>=3)person(-.287,1.207,2,ink);
     if(o.passengers>=4)person(0,1.197,1,ink)
    }
    quad('#1d203f',edge,-a,sill,a,sill+.047);
    quad('#17223c8e',edge,-a,h-.15,a,h-.056);
    if(detail)for(const x of [-.62,-.199,.502]){
     const u=x+sin(t*.79)*.06,d=x<-.4?.207:.092;
     face('#f7fff642',[edge(u,h),edge(u+d,h),edge(u+d-.51,sill),edge(u-.51,sill)])
    }
    c.restore();
    const led=.181+.065*brakes;
    quad(brake?'#fffb82':brakes?red:'#b81d31',edge,-led,h-.133,led,h-.08,.46);
    if(brakes&&fine)for(const s of [-1,1])for(let i=0;i<brakes;i++){
     const x=s*(.174+.065*i);
     quad(ink,edge,x,h-.13,x+s*.014,h-.083)
    }
    face(null,[edge(-.423,sill+.051),edge(.107,sill+.072),edge(.2,sill+.041)],.92);
    quad(ink,edge,.173,sill+.031,.22,sill+.071)
   }
   if(sedan)face(col,[p(-a,shoulder,glassTail),p(a,shoulder,glassTail),rear(a,shoulder),rear(-a,shoulder)],.73)
  }
  function crate(){
   for(let i=-2;i<3;i++){
    const x=i*.341,y=1.18+.168*cos(i*1.72),P=(u,v)=>p(x+u,y+v,-.638);
    face(i%2?'#fea123':'#81ad45',Array.from({length:10},(_,j)=>P(.215*cos(j*.6283),.203*sin(j*.6283))),.94);
    if(detail)face('#185f44',[P(0,.178),P(-.143,.286),P(-.045,.277),P(0,.234),P(.11,.286),P(.085,.224)],.51)
   }
   for(let j=0;j<3;j++)back(j===1?'#be682f':'#e9963a',-a,.639+j*.196,a,.808+j*.196,.813);
   for(const x of [-.881,-.318,.318,.881])back(steel,x-.044,.62,x+.044,1.347,.63)
  }
  function badge(){
   const lo=sedan?.723:.923;
   if(!detail)return;
   const oval=(y,r,h,f)=>face(f,Array.from({length:14},(_,i)=>rear(r*cos(.449*i),y+h*sin(.449*i))));
   oval(lo,.085,.046,ink);oval(lo,.065,.033,silver);oval(lo,.051,.027,steel);oval(lo,.011,.024,silver);
   if(taxi){
    decal('PROBOX',rear,-.426,.857,.367,.073,ink);
    if(economy){
     back('#064e50',.339,.813,.606,.953,.38);
     decal('ECO',rear,.474,.841,.217,.088,'#d0ffe1');
     for(let i=0;i<economy;i++)back('#095657',.347+.091*i,.757,.409+.091*i,.789)
    }else decal('DX',rear,.517,.856,.145,.076,ink)
   }
   if(van)decal('HIACE',rear,-.47,.667,.273,.072,ink)
  }
  function lamps(){
   const bottom=sedan?.583:.471,top=sedan?.797:1.009;
   for(const s of [-1,1]){
    const x=s*(a-.119);
    const L=(u,v)=>rear(x+s*u,bottom+v*(top-bottom));
    quad('#9b172d',L,sedan?-.32:-.088,.02,.097,1,.94);
    quad(brake?'#ffff9b':red,L,sedan?-.30:-.065,.467,.081,.948);
    quad('#fff4da',L,-.065,.285,.081,.438);
    quad('#ff9d22',L,-.065,.076,.081,.241);
    if(detail)quad('#ffe7b9ad',L,-.05,.681,-.023,.914);
    if(brake&&detail){
     const q=L(0,.74),r=max(3,w*.14);
     const bloom=c.createRadialGradient(q.x,q.y,0,q.x,q.y,r);
     bloom.addColorStop(0,'#ffedaac9');bloom.addColorStop(.54,'#ff351694');bloom.addColorStop(1,'#ff412800');
     c.fillStyle=bloom;c.fillRect(q.x-r,q.y-r,2*r,2*r);
     quad('#fffdda',L,-.067,.642,.077,.849)
    }
   }
  }
  function hatch(){
   back(col,-a,.291,a,shoulder,1.05);
   if(quick){
    back(ink,-a,.227,a,.389);back(taxi||van?red:white,-.267,.541,.267,.708);
    for(const s of [-1,1])back(brake?'#fffd85':red,s*(a-.236),.47,s*(a-.02),shoulder-.04);
    if(police)back('#28529b',-.7,.65,.7,.88);
     if(truck)back('#d18439',-.9,.64,.9,1.23);
    return
   }
   if(truck){
    crate();
    for(const s of [-1,1]){
     back(ink,.51*s,.321,.885*s,.556);
     back(brake?'#ffec96':red,.54*s,.353,.764*s,.526);
     back(white,.79*s,.353,.851*s,.526)
    }
   }
   else{
    for(const s of [-1,1])back(shade,s*(a-.253),.432,s*a,shoulder);
    back('#17203d37',-.608,.494,.608,.516);
    if(van||police){
     const y=van?.814:.648;
     back(police?'#2a4b9a':'#248285',-a,y,a,y+.158);
     back(police?'#4fb8fc':sun,-a,y+.108,a,y+.148);
     if(police&&detail)decal('POLICE',rear,0,y+.018,.608,.095,white)
    }
    if(!police)badge();
    if(taxi||van)back(ink,-.161,.751,.161,.804);
    lamps()
   }
   const base=truck?.343:sedan?.437:.526;
   const P=(x,y)=>rear(x,base+y);
   face('#3539673d',[P(-.39,.215),P(.39,.215),P(.346,-.02),P(-.346,-.02)]);
   const pub=taxi||van;
   quad(pub?'#d91938':white,P,-.274,0,.274,.185,.911);
   if(detail)decal(o.plate||({rival:'PK 808',van:'PJ 049',police:'UNIT 4',truck:'57 TP',car:'876 JA'}[type]||'PP 876'),P,0,.031,.47,.135,pub?white:ink);
   const bumper=truck?.317:sedan?.405:.464;
   back(navy,-a,truck?.216:.282,a,bumper,.81);
   back(ink,-a,.284,a,.351);
   if(!truck)back('#8094a881',-a,.418,a,.449);
   for(const s of [-1,1]){
    if(taxi&&detail)stripe(rear,.622*s-.204,.344,.41,8,.096);
    else if(taxi)back(white,.465*s,.334,.776*s,.412);
    if(!truck)back('#f52c33',.586*s,.299,.785*s,.326)
   }
   back(silver,-.31,bumper-.043,.31,bumper-.018)
  }

  function beacon(){
   const z=sedan?1.06:.622,sz=taxi?.326:.565;
   const D=(x,y)=>p(x,h+y,z);
   const R=(x,u)=>p(x,h+(taxi?.267:.174),z+u);
   if(taxi){
    face('#b97518',[D(-sz,.04),D(-.276,.267),R(-.276,.231),R(.276,.231),D(sz,.04)],.81);
    quad('#ffe783',R,-.276,0,.276,.231,.72);
    quad(ink,D,-.351,0,.351,.044,.76);
    face(sun,[D(-sz,.034),D(sz,.034),D(.278,.266),D(-.278,.266)],1.37);
    if(!quick)decal('TAXI',D,0,.069,.478,.153,ink)
   }else{
    quad(ink,D,-sz,0,sz,.167,.96);
    for(const s of [-1,1]){
     const f=s===1?'#1488ff':'#fa252d';
     quad(f,R,0,0,s*sz,.202,.5);
     quad(f,D,0,.042,s*sz,.156);
     const g=o.lights===false?.34:.52+.47*s*sin(t*5);
     c.save();c.globalAlpha*=g;
     quad(white,D,.096*s,.08,s*(sz-.051),.138);
     c.restore()
    }
   }
  }
  c.save();
  try{
   c.lineJoin='round';c.lineCap='round';
   const floor=(x,z)=>project(x,.008,z);
   const shadow=(f,x,z)=>face(f,[floor(-x+.17,z),floor(x-.17,z),floor(x,z+.22),floor(x,nose-.21),
    floor(x-.12,nose),floor(-x+.12,nose),floor(-x,nose-.21),floor(-x,z+.22)]);
   if(!quick)shadow('#120e2b49',a+.13,-.91);
   shadow('#140e2599',a+.014,-.608);
   quad(ink,(x,y)=>project(x,y,-.05),-a+.133,.179,a-.133,.47);
   for(const s of [-1,1]){
    if(!quick&&facing(s*(a-.02),s)){wheel(s,front);wheel(s,0)}
    else{
     const T=(x,y)=>project(s*x,y,-.096);
     quad(ink,T,a-.263,.001,a-.021,.527);
     if(detail)quad('#373147',T,a-.244,.029,a-.218,.32)
    }
   }
   if(taxi&&!quick)for(const s of [-1,1]){
    const flap=(x,y)=>p(x*s,y,-.623);
    quad(ink,flap,.537,.083,.819,.445);
    quad('#393348',flap,.568,.109,.793,.286);
    if(fine)quad(silver,flap,.596,.196,.766,.209)
   }
   if(o.boosting&&detail)for(const s of [-1,1]){
    const x=.532*s;
    face('#58eef4',[rear(x-.074,.202),rear(x+.081,.202),p(x,.038,tail-.404-abs(sin(t*24))*.361)]);
    face(white,[rear(x-.042,.205),rear(x+.062,.205),p(x,.103,tail-.277)])
   }
   if(!tiny)for(const s of [-1,1])if(quick||!facing(a*s,s))mirrors(s);
   if(!tiny){
    const wind=van?3.22:2.73;
    face(col,[p(-a,.86,nose),p(a,.86,nose),p(a,shoulder,wind),p(-a,shoulder,wind)],.65)
   }
   for(const s of [-1,1])side(s);
   top();cab();hatch();
   if(!quick)for(const s of [-1,1])if(facing(a*s,s))mirrors(s);
   if(taxi||police)beacon()
  }finally{c.restore()}
 }
 function preview(c,width,height,o={}){
  const yaw=o.angle??.58,cy=cos(yaw),sy=sin(yaw),cp=cos(.255),sp=sin(.255);
  // Point the garage camera at the centre of the vehicle. Fit the bounds
  // with a little room for the contact shadow and the taxi marker.
  function pin(x,y,z){
   y-=.9;z-=1.24;
   const f=cy*z-sy*x,d=8.7+f*cp-y*sp;
   return [(cy*x+sy*z)/d,(-y*cp-f*sp)/d]
  }
  const hull=[];
  for(const x of [-.93,.93])for(const z of [-.85,3.38]){
   hull.push(pin(x,0,z),pin(x,1.03,z),pin(x,1.58,z<0?-.656:1.986))
  }
  hull.push(pin(-.35,1.86,.76),pin(.35,1.86,.76));
  const ax=hull.map(q=>q[0]),ay=hull.map(q=>q[1]);
  const L=min(...ax),T=min(...ay),R=max(...ax),B=max(...ay);
  const s=min(width*.916/(R-L),height*.89/(B-T));
  const project=(x,y,z)=>{
   const [u,v]=pin(x,y,z);
   return {x:width*.5+s*(u-(R+L)*.5),y:height*.49+s*(v-(T+B)*.5)}
  };
  draw(c,'player',project,{...o,w:width*.53})
 }
 return Object.freeze({draw,preview})
})();
