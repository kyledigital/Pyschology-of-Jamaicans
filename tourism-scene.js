// The view is a 720-unit-high travel poster. All moving layers depend only on
// progress. Terrain, architecture, liner and jet are painted once per setup.
const TAU=Math.PI*2;
const clamp=x=>Math.max(0,Math.min(1,x));
const ramp=(x,a,b)=>clamp((x-a)/(b-a));
const smooth=x=>x*x*(3-2*x);
function generator(seed){
  let state=seed;
  return ()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
}
const themes={
  falmouth:[4,116,'gables','#419cc4','#ffde8d','#116686'],
  'ocho-rios':[19,203,'resorts','#429fc1','#ffedb8','#11608a'],
  'montego-bay':[13,136,'city','#377faf','#ffbe76','#103d65'],
  'port-antonio':[52,222,'marina','#4698b4','#ffe7ab','#144d5b'],
  'port-royal':[67,113,'fort','#9069a2','#ffb36a','#313962'],
  mbj:[9,82,'resorts','#337fae','#ffe09a','#0c5660'],
  kin:[7,178,'city','#9175aa','#ffbd76','#2d3b64'],
  ocj:[35,167,'marina','#3199c0','#ffebac','#165758']
};
function layer(width,height){
  const buf=document.createElement('canvas');
  buf.width=width;buf.height=height;
  return buf;
}

export function createVista(canvas){
  const screen=canvas.getContext('2d',{alpha:false});
  // Cache complex layers at the display scale, including on high-DPI phones.
  let c=screen,w=1200,scale=1,back,vehicle,foreground,opening,id,air,theme,random,sun;
  function gradient(x,y,X,Y,...colours){
    const fill=c.createLinearGradient(x,y,X,Y);
    colours.forEach((color,i)=>fill.addColorStop(i/(colours.length-1),color));
    return fill;
  }
  function box(x,y,width,height,fill){
    c.fillStyle=fill;c.fillRect(x,y,width,height);
  }
  function oval(x,y,rx,ry,fill,rotation=0){
    c.beginPath();c.ellipse(x,y,rx,ry,rotation,0,TAU);c.fillStyle=fill;c.fill();
  }
  function line(x,y,X,Y,stroke,size=1){
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=stroke;c.lineWidth=size;c.stroke();
  }
  function curve(d,fill,stroke,size=1){
    const shape=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(shape)}
    if(stroke){c.lineWidth=size;c.strokeStyle=stroke;c.stroke(shape)}
  }
  function group(x,y,s,draw,rot=0,sy=s){
    c.save();c.translate(x,y);c.rotate(rot);c.scale(s,sy);draw();c.restore();
  }
  function stamp(paint,width,height,k){
    const saved=c,buf=layer(Math.ceil(width*k),Math.ceil(height*k));
    c=buf.getContext('2d');c.scale(k,k);paint();c=saved;
    return buf;
  }
  function cloud(x,y,s,opacity){
    group(x,y,s,()=>{
      c.globalAlpha=opacity;
      curve('M-230 16Q-202 7 -148 9Q-140 -3 -122 -2Q-117 -17 -91 -14Q-63 -54 -19 -35Q18 -81 65 -32Q89 -36 107 -13Q163 -21 168 3Q190 4 209 12Q111 11 84 18Z',gradient(0,-52,0,16,'#fff9d9','#ffe7b2','#ffe3b5aa'));
      curve('M-132 18Q-72 14 -55 20L75 27L-87 24Z','#fffce2');
      curve('M-143 10Q-128 -5 -95 -1Q-81 -22 -52 -18Q-14 -38 14 -12Q60 -30 78 0Q109 -6 144 6L68 8Z','#f199775a');
    });
  }
  function palm(x,y,s,angle,close=false){
    group(x,y,s,()=>{
      const shade=close?'#052e35':'#114744',green=close?'#125249':'#34805a';
      curve('M-8 0Q-28 -90 6 -196L13 -196Q-14 -92 10 0Z',close?'#352d2a':'#584334');
      curve('M3 0Q-15 -108 9 -196L13 -196Q-14 -92 10 0Z',close?'#965638':'#b67b42');
      for(let i=0;i<20;i++){
        const t=i/20,X=-30*t+40*t*t;
        line(X-7+4*t,-193*t,X+8-4*t,-193*t-3,close?'#161f22':'#40382b',1.8);
      }
      // Arch each frond away from the crown. Pairs of leaflets sweep down
      // from its spine so the canopy reads clearly at thumbnail scale.
      for(let side of [-1,1]){
        for(const [length,bend,drop] of [[72,137,-65],[127,103,-10],[151,52,40],[95,24,94]]){
          group(8,-192,side,()=>{
            const end=drop+side*8;
            const spine=t=>-bend*2*t*(1-t)+end*t*t;
            for(let i=1;i<=21;i++){
              const t=i/22,xx=t*length,yy=spine(t);
              const l=Math.sin(Math.PI*t)**.68*(24+6*Math.sin(i*43));
              curve('M'+(xx-5)+' '+(yy+1)+'q'+(l*.44)+' '+(l*.5)+' '+(l*.38)+' '+l+
                'q5 '+(-l*.58)+' -2 '+(-l-3)+'Z',i%4?shade:green);
            }
            curve('M0 0Q'+(length*.5)+' '+(-bend)+' '+length+' '+end+'Q'+(length*.55)+' '+(-bend-17)+' 0 0Z',green);
            curve('M0 0Q'+(length*.5)+' '+(-bend)+' '+length+' '+end,null,close?'#a0b054':'#a4bf54',1.6);
          },0,1);
        }
      }
      for(let i=0;i<4;i++)oval(i*5-1,-183+(i%2)*4,5,7,'#4c4230');
    },angle);
  }
  function mountain(base,height,far){
    const [seed]=theme,n=Math.ceil(w/48),xs=[];
    const horizon=x=>base-height*(.66+.16*Math.sin(x/98+seed)+.13*Math.sin(x/46+seed*.5)+.25*Math.cos(x/175+seed));
    for(let i=-1;i<=n+1;i++){
      const x=i*48,y=horizon(x)+random()*22;
      xs.push([x,y]);
    }
    const edge=xs.map(p=>p.join(' ')).join('L');
    const shape='M'+edge+'L'+(w+100)+' 410L-70 410Z';
    const dusk=theme[3][1]==='9';
    curve(shape,gradient(0,base-height*1.25,0,410,...(far?[dusk?'#78628d':'#5485a0','#e6bb9e']:[dusk?'#26445b':'#176162',dusk?'#425a5f':'#56965e','#8faa62'])));
    c.save();c.clip(new Path2D(shape));
    for(const [x,y] of xs){
      const span=random()*120+62;
      curve('M'+x+' '+(y-1)+'l'+span+' '+(420-y)+'h-70Z',far?'#ffe5b83a':dusk?'#ffb98048':'#d2dd6438');
      curve('M'+x+' '+y+'l-145 '+(436-y)+'h95Z',far?'#333a6e19':'#05394e45');
    }
    if(!far){
      for(let i=0;i<w*1.7;i++){
        const x=random()*w,y=235+random()*174;
        oval(x,y,random()*8+2,random()*5+1,i%3===0?'#8fb14f52':'#1048434a');
        if(i%9===2&&theme[2]!=='marina'){
          const size=random()*5+3;
          box(x,y,size,size*.6,'#ffdfa9');
          box(x,y,size,1.5,'#e4804e');
        }
      }
    }
    c.restore();
  }
  function villa(x,y,s,colour,tall){
    group(x,y,s,()=>{
      const h=tall?95:53;
      box(-35,-h,70,h,colour);box(-35,-h,22,h,'#253e5247');
      curve('M-42 '+(-h)+'l23 -22h44l19 22Z',tall?'#5d4550':'#ba4f35');
      curve('M-42 '+(-h)+'l23 -22 17 22Z',colour);
      box(-41,-h,84,3,'#fff2ce');
      for(let row=0;row<(tall?2:1);row++){
        for(let i=0;i<4;i++){
          box(-31+i*17,-h+11+42*row,10,20,'#fff0c2');
          box(-30+i*17,-h+13+42*row,8,18,'#174451');
          box(-30+i*17,-h+18+42*row,8,1.6,'#62999b');
        }
        box(-37,-h+37+42*row,73,3,'#fff9d6');
      }
      box(5,-28,14,28,'#16404a');
    });
  }
  function seafront(){
    const style=theme[2];
    const colours=['#d48746','#f0c877','#87cac1','#f9e2b6','#ce6742','#f6e8c9','#8cb4a3'];
    for(let x=-5;x<w+20;x+=10){
      oval(x,390-random()*10,25,random()*26+5,random()<.4?'#356a45':'#224c47');
    }
    if(style==='resorts'||style==='city'){
      for(let i=0;i<21;i++){
        const x=w*random(),h=22+random()*(style==='city'?87:53),width=17+random()*48;
        box(x,402-h,width,h,i%2?'#ecce9f':'#fbebc2');
        box(x,398-h,width,5,'#ca7341');box(x,401-h,width*.25,h,'#325e6880');
        for(let floor=0;floor<h-6;floor+=9){
          box(x+3,406-h+floor,width-6,5,'#256573');
          for(let dx=4;dx<width-4;dx+=7)box(x+dx,406-h+floor,1.6,5,'#ecdeb7');
        }
      }
    }
    for(let x=10;x<w;x+=36+random()*24){
      villa(x,404,.39+random()*.43,colours[Math.floor(random()*7)],style==='gables'&&random()<.72);
      if(random()<.38)palm(x+15,407,.22+random()*.25,random()*.37-.19);
    }
    if(style==='gables')group(w*.83,407,.83,()=>{
      // A Georgian town silhouette, not a reconstruction of the port.
      villa(-24,0,1.14,'#ffdf96',true);
      box(-16,-137,37,137,'#f9dfaf');box(-16,-137,9,137,'#ae7151');
      for(let y=-81;y<=-30;y+=29)box(-3,y,12,22,'#174554');
      oval(5,-112,12,12,'#704237');oval(5,-112,10,10,'#fff1c5');
      line(5,-112,10,-117,'#393a30',2);line(5,-112,5,-105,'#393a30',2);
      curve('M-23 -138L4 -189L27 -138Z','#19565a');
      curve('M4 -189L27 -138H10Z','#75a293');
      box(-21,-140,46,5,'#fffadc');line(4,-188,4,-205,'#123c4a',2);
    });
    if(style==='fort')group(w*.8,409,.96,()=>{
      box(-161,-44,316,44,'#9b4c39');box(-161,-44,316,5,'#edb06c');
      for(let i=-139;i<=150;i+=28){box(i,-27,14,21,'#3f3036');box(i,-54,17,15,'#be6343')}
      curve('M-24 -37L-14 -139H14L24 -37Z','#ffebbf');box(-11,-139,22,14,'#273d47');
      curve('M0 -158L19 -138H-19Z','#cd5428');box(-18,-127,36,6,'#442d31');
    });
    box(0,403,w,4,'#efc383');box(0,407,w,5,'#295755');
  }
  function sky(){
    const [,height,,blue,light]=theme;
    sun=w*(air?.77:.73);
    box(0,0,w,412,gradient(0,0,0,414,blue,blue==='#9069a2'||id==='kin'?'#ef9670':'#8dd7d2',light));
    const halo=c.createRadialGradient(sun,149,53,sun,149,305);
    halo.addColorStop(0,'#fff8aeae');halo.addColorStop(1,'#ffde8c00');
    box(0,0,w,405,halo);
    oval(sun,149,67,67,'#fff5bd');
    for(let i=0;i<6;i++)line(sun-78,151+i*9,sun+78,151+i*9,'#ffe1a2',1.5+i*.45);
    cloud(w*.12,160,.94,.88);cloud(w*.49,207,.64,.65);
    cloud(w*.86,203,.92,.91);cloud(w*.98,80,.57,.7);
    for(let i=0;i<17;i++)oval(w*random(),150+random()*102,40+random()*101,1+random()*2,'#fffbe447');
    mountain(365,height+48,true);mountain(390,height,false);seafront();
  }
  function ocean(){
    const water=theme[3][1]==='9'?['#357d94','#1b7384','#05485e']:['#069598','#14b7ad','#057e8a','#075068'];
    box(0,412,w,312,gradient(0,412,0,720,...water));
    for(let i=0;i<700;i++){
      const x=random()*w,y=412+random()*274,r=random()*32;
      oval(x,y,r+4,1+random()*(y-410)/120,random()<.45?'#f9fcdb27':'#0033452e');
      if(Math.abs(x-sun)<random()*190)oval(x,y,r*.65,1.7,'#ffea9851');
    }
    for(let i=0;i<120;i++){
      const x=random()*w,y=412+random()*29;
      box(x,y,random()*32,2,random()<.5?'#f9cb8d7e':'#123e5196');
    }
    if(theme[2]==='marina'){
      for(let i=0;i<9;i++){
        group(w*(.03+.107*i),425+random()*9,.3+random()*.55,()=>{
          curve('M-31 0H34L21 11H-21Z','#ffe8be');
          line(0,-92,0,0,'#203e42',2);line(0,-87,-26,0,'#fff7cd');
          line(0,-87,24,0,'#fff7cd');box(-10,-10,23,11,'#ebe3c5');
        });
      }
    }
    const start=w*.69;
    for(let x=start;x<w+50;x+=44){
      box(x,478,15,62,'#3a3633');box(x+2,483,5,51,'#87553f');
      box(x-6,526,26,3,'#ebf8c2a6');oval(x+2,546,23,3,'#10435391');
    }
    curve('M'+start+' 486L'+(start+68)+' 461H'+w+'V486Z','#f8d394');
    box(start,486,w*.31,19,'#763b31');box(start,486,w*.31,5,'#df8841');
    for(let x=start+8;x<w;x+=55){
      box(x,480,12,46,'#24373b');box(x-2,480,16,6,'#2c4146');
      box(x+3,482,3,42,'#5f6964');box(x,491,12,4,'#e6a83e');
    }
    for(let i=0;i<3;i++){
      const x=w*(.83+i*.08);
      line(x,394,x,476,'#173847',3);line(x,396,x-9,396,'#173847',3);
      box(x-15,395,14,4,'#ffdf86');
    }
  }
  function airport(){
    box(0,412,w,51,gradient(0,412,0,463,'#17858f','#44bbc2'));
    for(let i=0;i<w/6;i++)oval(random()*w,413+random()*34,4+random()*34,1,'#ffedb484');
    box(0,446,w,274,gradient(0,446,0,720,'#aeb149','#e9ba54','#416948'));
    // The tower, terminal and roof lights sit behind the runway.
    group(w*.84,459,id==='ocj'?.81:1.1,()=>{
      box(-174,-44,403,44,'#ffeebf');
      for(let i=-170;i<227;i+=13){
        box(i,-38,10,28,'#315768');box(i,-38,10,9,'#4c8794');
      }
      curve('M-186 -49L-117 -71L-25 -49L56 -71L128 -49L211 -71L253 -46H-190Z','#fff1ce');
      box(-187,-49,433,7,'#975135');
      box(-15,-119,31,119,'#ffe8c3');box(-15,-112,9,112,'#ab7b65');
      box(-5,-119,4,106,'#48646c');
      curve('M-23 -115H23L36 -147H-36Z','#263d4d');
      for(let i=0;i<6;i++)box(-24+i*9,-144,6,19,'#609ca2');
      box(-29,-119,58,5,'#fff0bd');box(-39,-150,78,6,'#f5d899');
      box(-24,-161,48,11,'#da7243');
      line(5,-163,5,-195,'#14354b',3);line(-11,-162,-11,-177,'#14354b',2);
      oval(5,-195,3,3,'#e73c2f');
    });
    box(0,480,w,113,gradient(0,480,0,595,'#67747a','#424a50','#626568'));
    box(0,486,w,3,'#f8e6ba');box(0,580,w,6,'#fff2d4');
    for(let x=-200;x<w+360;x+=195){
      curve('M'+x+' 526h119l-8 8h-124Z','#ebebd4');
      box(x,466,3,16,'#4b453b');oval(x+1,466,5,3,'#fff4a8');
    }
    for(let i=0;i<w*.6;i++){
      const x=random()*w,y=486+random()*89;
      box(x,y,random()*60,random()+.6,i%2?'#1c252733':'#d7cd9b29');
    }
    for(let i=0;i<30;i++)box(random()*w,506+random()*52,random()*w*.4,2,'#161b2c2b');
    box(0,594,w,9,'#e2b84d');
    for(let i=0;i<1400;i++){
      const x=random()*w,y=603+random()*120;
      line(x,y,x+random()*9,y-random()*9,i%3?'#1e533c76':'#e6bc4f9d',random()*3+1);
    }
    for(let x=68;x<w;x+=182){
      box(x,577,5,24,'#082d36');box(x-4,576,13,8,'#fff7af');box(x-4,583,13,4,'#df6a32');
    }
  }
  function nearest(){
    if(!air){
      palm(-94,754,1.31,.11,true);
      palm(w+120,748,1.64,-.07,true);
      group(w*.94,605,.8,()=>{
        curve('M-88 0L60 -56H180V75H-88Z','#814831');
        for(let i=-3;i<=4;i++)curve('M'+(i*30)+' 0l140 -55h-26L'+(i*30-26)+' 0Z',i%2?'#db9b61':'#c1824a');
        box(-96,0,251,10,'#fac876');
        box(-26,-32,28,24,'#172c34');oval(-12,-32,20,7,'#384345');
        oval(-12,-35,17,4,'#8c775a');
      });
    }else{
      palm(w+145,748,1.42,-.04,true);
      group(w*.08,615,.74,()=>{
        box(-49,-48,102,52,'#1e2a31');box(-44,-44,92,40,'#ffce47');
        for(let i=-26;i<=24;i+=25)curve('M'+i+' -38l13 14-13 14',null,'#1c3534',7);
      });
    }
    // Lacelike leaves at the edge of the field.
    for(let i=0;i<44;i++){
      const x=random()<.5?random()*114:w-random()*88;
      group(x,724,1.12,()=>curve('M0 0Q-27 -50 0 -136Q23 -63 0 0Z',i%2?'#073c37':'#115645'),random()*2-1);
    }
  }
  function gulls(t){
    for(let i=0;i<5;i++){
      const x=w*(.23+i*.047+t*.17),y=117+(i%3)*19+Math.sin(i+t*12)*7;
      const flap=-5-6*Math.sin(t*55+i*2);
      group(x,y,.72+.26*(i%2),()=>curve('M-14 '+flap+'Q-3 -7 0 0Q4 -8 14 '+flap,null,'#143e4e',2.6));
    }
  }
  // Ocean liner. Window rows follow the setback of the balcony decks.
  function liner(){
    const navy='#102f46',ivory='#fffae8',teal='#178491';
    // Stacks, aerials, radomes and railings
    for(const i of [168,244]){
      curve('M'+i+' 103l-19 -63h49l35 63Z','#d65032');
      curve('M'+i+' 58l-13 -22h53l10 22Z',navy);
      box(i+9,70,40,7,'#ffcb4f');
    }
    for(let i=0;i<4;i++){
      const x=[364,440,489,629][i];
      box(x-8,73,16,40,navy);oval(x,68,18,18,gradient(x-14,57,x+12,82,ivory,'#aac2ca'));
    }
    line(592,93,591,8,navy,4);
    for(let y=30;y<75;y+=15)line(571,y,613,y,navy,3);
    line(545,85,591,8,navy,1.5);line(591,8,675,114,navy,1.5);
    line(332,38,332,103,navy,3);
    curve('M332 37l-38 3 10 12-10 7 38 -4Z','#ffba40');
    curve('M62 233L50 190H66V154H87V119H116V91H555L597 104H689L721 139L748 199L795 222Z',
      gradient(0,89,0,239,ivory,'#faeac6','#8bacba'),navy,2);
    box(113,87,421,12,ivory);
    box(126,99,423,14,teal);
    for(let x=140;x<550;x+=21)box(x,99,3,14,ivory);
    for(let j=0;j<6;j++){
      const y=120+j*16,x=91-Math.floor(j/2)*14,end=644+j*11;
      box(x,y,end-x,12,'#4a8e99');box(x,y,end-x,5,navy);box(x-3,y+12,end-x+5,4,ivory);
      for(let a=x;a<end;a+=15){
        box(a,y,2.6,12,ivory);box(a+4,y+2,1.5,8,'#bbe3cf');
      }
    }
    for(const x of [199,321,539,612]){
      box(x,117,14,99,ivory);box(x,117,5,99,'#b8cbd0');
    }
    curve('M631 110L704 108L723 126L691 145H635Z',ivory);
    curve('M653 117H714L706 131H657Z','#173f57');
    for(let i=0;i<4;i++)line(666+i*14,117,665+i*14,131,'#f4eee5',2);
    curve('M64 210Q561 236 801 197L851 191L796 297H84L36 209Z',ivory);
    curve('M46 238Q493 273 855 193Q837 212 824 248L795 302H114Q67 295 46 238Z',
      gradient(190,244,212,310,'#193f57',navy,'#0a273a'));
    curve('M53 249Q582 286 840 210Q653 277 57 256Z','#efb73d');
    curve('M94 295L154 306H795L800 293Z','#ca4434');
    curve('M701 228Q769 214 845 198L795 294H756Q780 268 701 228Z','#ffffff18');
    for(let x=116;x<712;x+=14)oval(x,277-(x/760)**5*22,2.8,2.8,'#91adb4');
    for(let j=0;j<9;j++){
      const x=94+j*59,y=215+Math.sin((x-100)/550*Math.PI)*6;
      group(x,y,1,()=>{
        box(-2,-3,55,21,navy);
        curve('M0 5H52L46 17H6Z','#f36a22');curve('M2 6L9 0H44L51 6Z','#ffb531');
        box(4,5,43,3,'#ad3b25');
        box(5,14,41,2,'#ffb84a');
      });
    }
    for(let x=735;x<841;x+=10)line(x,211-(x-735)*.165,x,200-(x-735)*.165,navy,1.4);
    line(735,200,837,183,navy,1.5);
    for(let j=0;j<4;j++)oval(726+j*16,235-j*3,4,3,ivory);
    oval(793,240,7,5,'#030f22');
    curve('M650 286Q695 274 713 288Q683 278 650 291Z','#ececd8');
  }
  function jet(){
    const navy='#133448',cream='#fffced',gold='#ffc239';
    // Starboard wing behind the fuselage and far engine.
    curve('M395 159L233 71L227 51L244 54L260 69L560 168Z','#869ca5',navy,2);
    oval(477,213,58,27,navy);
    for(const [x,small] of [[416,0],[457,0],[713,1]]){
      const r=small?12:16;
      line(x,193,x+7,282,navy,8);
      line(x+2,194,x+8,275,'#a9c0bb',3);
      line(x-19,208,x+7,259,'#596f7b',5);
      for(let j=0;j<(small?1:2);j++){
        const xx=x+j*29;
        oval(xx,292-r,r,r,'#14202c');oval(xx,292-r,r*.52,r*.52,'#b5bdb6');
        oval(xx,292-r,r*.27,r*.27,navy);
      }
    }
    curve('M100 158L32 7L95 7L230 151Z','#124d60',navy,2.5);
    curve('M56 59L151 68L170 91L62 76Z',gold);
    curve('M66 83L178 100L191 113L73 101Z','#069f85');
    curve('M50 126Q246 110 437 111L681 112Q736 112 773 140L806 165Q849 177 849 193Q844 216 774 218L365 218Q223 213 152 184L47 148Q34 137 50 126Z',
      gradient(0,111,0,219,'#fffef0','#fffbee','#eff3dc','#b3cbd1','#668897'),navy,2.4);
    curve('M51 134Q172 193 388 190L818 192Q789 207 678 207L315 205Q192 203 51 142Z','#00897f');
    curve('M71 139Q251 191 501 184Q245 199 78 145Z',gold);
    curve('M729 135L767 138L789 155L758 154Z',navy);
    line(751,135,763,156,cream,4);line(767,137,778,156,cream,3);
    curve('M794 182L829 184L825 188H788Z','#eda733');
    curve('M92 159L13 141L6 129L44 127L199 154Z','#96aeb2',navy,2);
    line(13,129,181,152,cream,4);
    for(let i=197;i<692;i+=14){
      if((i>339&&i<382)||i>631&&i<662)continue;
      oval(i,153,3.7,6.5,'#10384a');
      oval(i+1,152,2,3,'#2e7085');
    }
    for(const x of [159,348,635,694]){
      box(x,132,22,48,'#7a9799');box(x+2,134,18,44,cream);
      box(x+6,143,9,12,navy);box(x+12,161,5,2,'#cf5d36');
    }
    curve('M435 169L576 175L545 196L277 247L133 251L114 210L129 211L159 227Z',gradient(0,180,6,248,'#f7f4de','#8ca5b2','#526e80'),navy,2);
    curve('M115 210L129 211L159 227L158 249L135 249Z','#058174');
    line(141,237,450,171,cream,4);line(157,237,484,180,'#506b75',2);
    curve('M321 215L448 193L437 206L302 233Z','#8da6a6',navy,1.5);
    line(471,196,490,233,'#415b6b',21);
    curve('M449 215Q472 201 545 203L556 269Q496 272 452 252Z',gradient(0,205,0,266,'#49c0a8','#16887f','#0d3c54'),navy,1.5);
    oval(555,236,21,34,cream);oval(557,236,17,29,'#657d83');
    oval(558,236,14,27,'#0f293e');oval(557,236,4,6,'#f1dfbf');
    curve('M456 243L528 254L530 259L462 248Z',gold);
    oval(133,246,4,3,'#ff7640');
  }

  function passage(t){
    const approach=ramp(t,0,.81),travel=1-(1-approach)**1.65;
    const size=Math.min(w*.81,956)*(id==='port-antonio'?.78:1)*(.68+.32*travel);
    const left=w*(.17+.33*travel)-size*.48,waterline=463+62*travel+1.9*Math.sin(24*t);
    const y=waterline-size*306/875;
    const bow=left+size*.91,stern=left+size*.116;
    // Broken hull reflection and a contact shadow anchor the weight in the bay.
    oval(left+size*.51,waterline+3,size*.44,10,'#023f56a0');
    c.save();
    for(let i=0;i<34;i++){
      const sourceHeight=vehicle.height/326;
      c.globalAlpha=.37*(1-i/34);
      const shift=7*Math.sin(i*4+t*46)+6*Math.cos(i*2+t*19);
      c.drawImage(vehicle,0,(300-6*i)*sourceHeight,vehicle.width,7*sourceHeight,left+shift,waterline+i*2.6,size,3);
    }
    c.restore();
    c.drawImage(vehicle,left,y,size,size*326/875);
    const energy=1-smooth(ramp(t,.27,.84));
    for(let i=0;i<70*energy;i++){
      const k=(i*.37+t*3)%1;
      const x=stern-k*energy*240;
      const dy=Math.cos(i*41)*k*21;
      oval(x,waterline+dy,2+energy*(4+Math.sin(i)*3),1.5,i%4?'#e9ffeab3':'#8ceae3');
    }
    for(let i=0;i<81;i++){
      const k=(i/81+t*.78)%1;
      const x=bow-size*.82*k;
      const crest=energy*18*Math.sin(9*k+1)*Math.exp(-26*k);
      oval(x,waterline-crest+Math.cos(18*i)*3,3+10*(1-k),.85+energy*1.65,energy<.02?'#b3eed076':i%3?'#e6fff7b6':'#82ecd9');
    }
    if(t>.76){
      c.save();c.globalAlpha=smooth(ramp(t,.76,.82));
      const x=left+.906*size,Y=y+size*.274;
      const rope='M'+x+' '+Y+'Q'+(x+20)+' 581 '+(w*.94-9)+' 581';
      curve(rope,null,'#142932',5);curve(rope,null,'#ffd479',2);
      c.restore();
    }
    if(w>760){
      group(w*.091,545+Math.sin(t*26)*4,1,()=>{
        oval(0,7,24,4,'#145f68');curve('M-16 0H16L9 10H-9Z','#db4e30');box(-6,-32,12,32,'#f34a2d');box(-6,-20,12,10,'#fff8bb');
        oval(0,-34,5,5,'#ffca32');
      },.15*Math.cos(t*27));
    }
    for(let i=0;i<85;i++){
      const y=545+(i*39.43)%141;
      const x=(i*97.6+t*60)%w;
      oval(x,y,2.1+(1+Math.sin(i+t*29))*7,1.3,'#e6fcf39e');
    }
    return t<.42?'Approaching':t<.76?'Slowing down':t<.82?'Tying up':'Docked';
  }

  function landing(t){
    // The main gear meets the runway first. The nose settles, then the plane slows.
    const descent=ramp(t,0,.54),roll=ramp(t,.54,.94),settle=smooth(ramp(t,.54,.64));
    const transit=descent*.55+.45*(1-(1-roll)**1.55);
    const size=Math.min(w*.66,788)*(id==='ocj'?.88:1)*(.67+.33*smooth(descent));
    const center=w*(.158+.471*transit);
    const height=282*(1-descent)**1.07;
    const pitch=(-.07-.035*smooth(ramp(t,.36,.54)))*(1-settle);
    const wheels=543-height;
    // Striped wind sock and fabric motion
    group(w*.13,464,.94,()=>{
      line(0,0,0,-122,'#293546',5);
      for(let i=0;i<5;i++)box(-2.5,-118+24*i,5,11,'#f9e3bb');
      for(let j=0;j<6;j++){
        const y=-108+Math.sin(t*45-j)*j*.98;
        box(1-j*11,y-13+j,12,26-j*2,j%2?'#fff7cd':'#ec4f2e');
      }
    });
    oval(center,546,size*(.25+.194*descent),7+descent*7,'rgba(11,27,36,'+(.12+.55*descent**3)+')');
    c.save();c.translate(center,wheels);c.rotate(pitch);
    c.drawImage(vehicle,-size*.49,-size*292/875,size,size*306/875);
    c.restore();
    if(t>.535&&t<.65){
      const puff=ramp(t,.535,.65);
      c.save();c.globalAlpha=Math.sin(puff*Math.PI)*.77;
      for(let i=0;i<24;i++){
        oval(center-(i*6+50)*puff,542-puff*(12+14*Math.sin(i)),5+puff*26,3+puff*(12+6*Math.cos(i)),'#f8f6dcab');
      }
      c.restore();
    }
    return t<.43?'Approaching':t<.54?'Final descent':t<.64?'Touchdown':t<.94?'Slowing down':'Taxiing';
  }

  function resize(){
    const width=canvas.clientWidth,height=canvas.clientHeight;
    if(!width||!height)return;
    const ratio=Math.min(2,window.devicePixelRatio||1);
    const newWidth=Math.round(width*ratio),newHeight=Math.round(height*ratio);
    if(back&&newWidth===canvas.width&&newHeight===canvas.height)return;
    canvas.width=newWidth;canvas.height=newHeight;
    w=720*newWidth/newHeight;scale=newHeight/720;
    random=generator(theme[0]);
    back=stamp(()=>{sky();if(air)airport();else ocean()},w,720,scale);
    foreground=stamp(nearest,w,720,scale);
    vehicle=stamp(air?jet:liner,875,air?306:326,1.8);
    opening=null;
  }
  function select(key,isAir){
    id=key;air=isAir;theme=themes[key];back=null;
    resize();
  }
  function paintScene(t){
    c.drawImage(back,0,0,w,720);
    gulls(t);
    const phase=air?landing(t):passage(t);
    c.drawImage(foreground,0,0,w,720);
    return phase;
  }
  function draw(t,loop){
    if(!back)return '';
    c=screen;
    c.setTransform(scale,0,0,scale,0,0);
    const phase=paintScene(t);
    // Dissolve back into the opening while the scenery stays fixed. Manual
    // seeking always lets the visitor inspect the full end of the arrival.
    if(loop&&t>.945){
      if(!opening)opening=stamp(()=>paintScene(0),w,720,scale);
      c.globalAlpha=smooth(ramp(t,.945,1));
      c.drawImage(opening,0,0,w,720);
      c.globalAlpha=1;
    }
    return phase;
  }
  return {select,resize,draw};
}
