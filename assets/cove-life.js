// Original side views of the animals at Almond Bay. Geometry is in 200 units
// from tail tip to nose. Keep the jaw anchored when the line pulls.
window.CoveLife = (() => {
  'use strict';
  const tau = 2*Math.PI;
  const ink = '#072738', glint = '#ffffed';
  const paths = new Map();
  const path = d => {
    if (typeof d!=='string') return d;
    if (!paths.has(d)) paths.set(d,new Path2D(d));
    return paths.get(d);
  };
  function shape(c,d,fill,stroke,w=1) {
    const p=path(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
  }
  function dot(c,x,y,r,col) {
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill();
  }
  function shade(c,y1,y2,cols) {
    const g=c.createLinearGradient(0,y1,0,y2);
    for(let i=0;i<cols.length;i++)g.addColorStop(i/(cols.length-1),cols[i]);
    return g;
  }
  function eye(c,x,y,r,iris) {
    c.save();c.translate(x,y);c.scale(r,r);
    shape(c,'M-2 -.03Q-1.5 -1.82 1 -1.05L1.95 -.18L.83 -.57Q-.8 -1.19 -2 -.03','#0c1d3575');
    shape(c,'M-1.43 .42Q-.32 1.74 1.48 .73Q.13 1.72 -1.43 .42','#fff3b7be');
    dot(c,0,0,1.05,'#132234ed');
    dot(c,0,0,.87,shade(c,-.87,.87,['#a38754',iris,'#fcffdc']));
    dot(c,.1,0,.6,'#041726');
    dot(c,.33,-.33,.185,glint);
    c.restore();
  }
  const species=[
    { // Snapper. High shoulder, long spiny dorsal and a shallow fork.
      colors:['#6a1b25','#b03136','#e04a43','#ff8770','#ffb38b','#ffe2c7','#eb9472'],
      line:'#742729',fin:'#c83023',tip:'#ffa367',iris:'#ffc853',radius:35,eye:[68,-9,6.7],
      body:'M-66 -8 C-45 -9 -30 -32 17 -35 Q50 -37 69 -22 L97 -4 Q101 -2 99 1 L95 3 Q100 5 95 8 C74 21 57 31 27 33 C-17 34 -41 11 -66 8 Z',
      dorsal:'M41 -27 L24 -47 Q20 -41 17 -49 Q14 -43 9 -50 Q8 -44 1 -49 Q-1 -43 -8 -49 Q-10 -43 -16 -47 Q-18 -41 -24 -44 Q-26 -37 -33 -38 Q-48 -30 -51 -13 L-40 -11Z',
      crest:'M13 -32L4 -48M2 -30L-7 -47M-12 -26L-19 -43M-28 -21L-34 -37M-34 -19L-42 -30',
      vent:'M-5 25 Q-18 37 -48 36 Q-43 28 -42 14 Z M41 23Q33 42 8 47L17 25Z',
      tail:'M1 -8 Q-16 -14 -36 -31 Q-23 2 -37 30 Q-14 15 1 8Z',
      rays:'M0 -5L-30 -22M0 -2L-28 -10M0 2L-28 7M0 4L-30 22',
      finlet:'M0 0 Q-19 1 -51 11 Q-25 18 -3 8 Z',socket:[43,3],
      gill:'M54 -20Q41 -9 47 12L53 17Q59 20 67 17',
      lip:'M99 0Q94 -1 87 2L78 6L77 7M89 -5L90 -5',
      crown:'M-52 -11 C-24 -23 19 -48 68 -21', sheen:'M-48 -8Q-9 -25 49 -21Q1 -18 -48 -8'
    },
    { // Jack. Metallic flank, curved scute line, long sickle-shaped fins.
      colors:['#0c3b52','#246182','#73b6cb','#c2e3dc','#fff4de','#d2edea','#6096aa'],
      line:'#133951',fin:'#386277',tip:'#ffe578',iris:'#f3e6a6',radius:31,eye:[73,-7,7.3],
      body:'M-66 -4 C-31 -3 -22 -32 26 -31 Q58 -32 77 -22 Q93 -14 99 -1 L95 4Q97 7 87 11 C51 39 14 33 -18 19 Q-46 5 -66 4 Z',
      dorsal:'M34 -30L27 -39L25 -35L18 -39L15 -34L9 -38L1 -30L-20 -49Q-19 -24 -54 -10L-49 -6L17 -24Z',
      crest:'M-2 -26L-17 -46M-10 -21L-21 -33M-24 -16L-29 -22M-33 -13L-37 -16',
      vent:'M-52 3Q-26 15 -15 40L3 23 Z M49 21L26 37L32 23Z',
      tail:'M1 -5 Q-14 -14 -35 -37 Q-32 -27 -17 0 Q-28 21 -35 36 Q-10 8 1 5Z',
      rays:'M-1 -2L-29 -28M-1 3L-30 28',
      finlet:'M1 2Q-12 -6 -53 -10Q-26 -10 -3 8Z',socket:[47,5],
      gill:'M64 -21Q49 -16 53 7Q54 16 66 16',
      lip:'M99 -1L86 3L74 3M87 -7L89 -7',
      crown:'M-50 -6 Q-33 -10 -10 -23 C14 -35 55 -32 75 -22',
      sheen:'M-47 -5Q14 -27 55 -16Q12 -19 -47 -5'
    },
    { // Yellowtail snapper. Golden stripe widens toward a long yellow fork.
      colors:['#24404a','#547979','#84aaaa','#e7dbad','#fff1cd','#e3eeeb','#a0b3a5'],
      line:'#21434d',fin:'#e9a515',tip:'#fff05f',iris:'#ffe469',radius:25,eye:[73,-7,5.8],
      body:'M-66 -6 C-35 -8 -9 -27 30 -25 Q62 -24 77 -15 L99 -1 L95 3 Q98 6 87 10 Q50 29 18 25 C-18 22 -40 8 -66 6 Z',
      dorsal:'M38 -23L22 -39L18 -36L11 -40L7 -36L2 -39L-3 -34L-9 -38L-12 -33L-19 -35L-22 -32Q-40 -30 -45 -12L-31 -11Z',
      crest:'M14 -24L6 -38M5 -23L-6 -35M-8 -19L-16 -32M-25 -15L-32 -26',
      vent:'M-9 18 Q-30 34 -45 27L-39 10 Z M38 23L12 35L22 22Z',
      tail:'M1 -6 L-35 -36 Q-37 -24 -18 0 Q-34 19 -33 31 Q-14 15 1 6Z',
      rays:'M-1 -3L-33 -31M0 0L-24 -9M-1 2L-31 25',
      finlet:'M0 0L-46 6Q-22 14 -2 7Z',socket:[47,5],
      gill:'M62 -17Q48 -8 55 12Q60 17 67 14',
      lip:'M99 0L89 3L78 4M87 -5L89 -5',
      crown:'M-50 -8C-19 -13 27 -40 77 -15',sheen:'M-47 -9Q20 -24 48 -18Q12 -19 -47 -9'
    },
    { // Blue marlin. The bill extends beyond the jaw.
      colors:['#051b44','#003f7c','#057abe','#58cae6','#c1ecea','#fff8dd','#689bbb'],
      line:'#07335d',fin:'#083770',tip:'#43c5e7',iris:'#75dcf9',radius:14,eye:[43,-4,3.3],
      body:'M-66 -2 Q-49 -2 -20 -10 Q11 -19 39 -9 L57 -4 L100 -8L59 -1Q65 -1 63 1L53 4Q28 18 -6 12C-31 8 -49 2 -66 2Z',
      dorsal:'M25 -11Q15 -28 0 -34Q0 -22 -29 -14L-42 -11L-44 -4Z M-51 -3L-62 -11L-59 -2Z',
      crest:'M19 -12L3 -31M13 -12L1 -27M6 -11L-4 -23M-5 -10L-12 -18M-23 -7L-27 -13',
      vent:'M-28 6L-45 17L-43 4Z M-50 4L-61 9L-58 1Z M24 9L-6 22L14 9Z',
      tail:'M2 -3 Q-16 -12 -35 -35 Q-28 -17 -11 0Q-25 16 -35 34 Q-20 17 2 3Z',
      rays:'M1 -1L-28 -26M1 1L-29 27',
      finlet:'M0 0Q-10 7 -39 21Q-17 18 -3 6Z',socket:[29,1],
      gill:'M37 -8Q30 -4 33 4Q36 8 43 7',
      lip:'M62 0L54 0L45 1',
      crown:'M-57 -3Q-12 -12 4 -13Q24 -14 42 -8L56 -4L98 -8',
      sheen:'M-48 -4Q3 -14 34 -8Q18 -9 -48 -4'
    }
  ];
  // Staggered rows follow the curvature of the lateral line.
  const scales=new Path2D(),glints=new Path2D(),bands=new Path2D(),spots=new Path2D(),mottle=new Path2D();
  for(let row=-5;row<6;row++){
    for(let j=0;j<24;j++){
      const x=-55+j*4.5+(row%2)*2, y=.0019*(x-29)**2+row*4.3-6;
      if(Math.sin(j*2.6+row*8)<-.1){
        mottle.moveTo(x+1.3,y);mottle.ellipse(x,y,1.3,.89,-.4,0,tau);
        continue
      }
      const p=(j+row)%4===0?glints:scales;
      p.moveTo(x,y-1.95);p.quadraticCurveTo(x-2.7,y,x,y+1.95);
    }
  }
  const tailBones=new Path2D(),spines=new Path2D(),armBones=new Path2D();
  for(let j=0;j<16;j++){
    const y=j*4.9-36;
    tailBones.moveTo(1,y*.115);tailBones.lineTo(-39,y);
    spines.moveTo(38-j*5.6,-9);spines.quadraticCurveTo(23-j*5.2,-33,23-j*5.6,-50);
    armBones.moveTo(-2,2+j*.2);armBones.lineTo(-53,j*1.7-5);
  }
  function rays(c,cutout,texture,opacity){
    c.save();c.clip(path(cutout));
    shape(c,texture,null,opacity,.67);
    c.restore();
  }
  for(let i=0;i<12;i++){
    const x=-49+6.7*i,z=.002*(x-8)**2;
    bands.moveTo(x,-14+z);bands.quadraticCurveTo(x-1.4,-7+z,x-3,3-z*.62);
    bands.lineTo(x+.8,-10+z);bands.closePath();
    for(let j=0;j<2;j++){
      const sx=x+i+j*4,sy=-12-6*j+z*.85;
      spots.moveTo(sx,sy);spots.ellipse(sx,sy,2,1.3,0,0,tau);
    }
  }
  function fish(c,k,p,e,detail) {
    const f=species[k], marlin=k===3;
    // Travelling wave peaks aft. The tail rotates out of plane with a
    // smaller vertical component. Flex at the jaw stays zero.
    const pulse=Math.sin(p-.8), angle=Math.sin(p-1.85), beat=.6+e*.4;
    const bend=(.022+.039*e)*pulse;
    c.transform(1,bend,0,1,0,-bend*(marlin?60:99));
    c.save();
    c.translate(-64,0); c.rotate(-angle*.24*beat);
    c.scale(1-.36*Math.abs(pulse)*beat,1-.06*Math.cos(p));
    shape(c,f.tail,shade(c,-35,34,[f.tip,f.fin,f.fin,f.tip]),f.line,1.15);
    shape(c,f.rays,null,'#fff7c180',.94);
    if(detail)rays(c,f.tail,tailBones,'#fff5bf66');
    c.restore();
    shape(c,f.dorsal,shade(c,marlin?-35:-48,-8,[f.tip,f.fin,f.line]),f.line,1.05);
    if(detail)rays(c,f.dorsal,spines,'#ffecbb66');
    if(detail)shape(c,f.crest,null,'#fffcce7d',.86);
    shape(c,f.vent,shade(c,8,40,[f.line,f.fin,f.tip]),f.line,1);
    const r=f.radius;
    shape(c,f.body,shade(c,-r,r,f.colors),f.line,1.25);
    c.save();c.clip(path(f.body));
    if(k===2){
      shape(c,spots,'#ffe056');
      shape(c,'M-70 -7 Q21 -13 69 -6L98 -2Q46 -4 -65 6Z','#ffce16','#ffef6e',1.2);
      shape(c,'M-46 9Q-23 7 63 10M-37 13Q14 16 63 14M-20 21Q35 23 52 19',null,'#ff975a8c',1.4);
    }else if(k===1){
      shape(c,'M-70 1L-27 0 Q8 -16 57 -13',null,'#19465f9c',2);
      shape(c,'M-67 2L-23 2Q12 -13 51 -12',null,'#f7f4d481',1.2);
      dot(c,54,-5,3.1,'#0c3340');
    }else if(marlin){
      shape(c,bands,'#22e7f6b5');
      shape(c,'M-67 1 Q3 -3 28 1',null,'#0d4d93bc',.97);
    }else{
      shape(c,'M-66 -3Q-16 -23 48 -17',null,'#ffbb7e90',1.5);
      shape(c,'M-52 1Q-1 -14 37 -12M-50 5Q-7 -3 31 -4M-43 10Q0 5 38 6',null,'#b8303540',1.4);
    }
    if(detail&&!marlin){
      shape(c,scales,null,'#24314d28',.54);shape(c,glints,null,'#ffffff7d',.68);
      shape(c,mottle,'#fff7c94d');
    }
    shape(c,f.sheen,'#edffff61');
    if(detail){
      const shimmer=.11+.089*Math.cos(p*.67);
      const shine=c.createLinearGradient(-39,5,21,28);
      shine.addColorStop(0,'#fbffff00');
      shine.addColorStop(.5,'rgba(255,255,246,'+shimmer+')');shine.addColorStop(.92,'#faffdd00');
      shape(c,f.body,shine);
      if(!marlin){
        shape(c,'M48 -26Q66 -29 92 -7L82 -6Q63 -21 48 -26','#02233424');
        shape(c,'M47 13Q52 -2 70 3Q60 1 49 20Z','#fcf0df52');
        shape(c,'M59 16Q63 2 81 2M61 18Q66 7 74 6M62 20Q68 11 73 10 M78 9Q85 6 95 4',null,'#fffaed9b',1.04);
        shape(c,'M85 3Q76 8 72 13Q87 10 97 2L87 4','#fdf3b980');
      }
    }
    c.restore();
    shape(c,f.crown,null,'#bdfff98a',marlin?1.21:1.5);
    const breath=.5+.5*Math.sin(p*.74);
    shape(c,f.gill,'#fffadb19',f.line,.66+breath*(marlin?.5:1.35));
    c.save();c.translate(2,-.8);shape(c,f.gill,null,'#fffcda87',1.2);c.restore();
    const [x,y,b]=f.eye;
    eye(c,x,y,b,f.iris);
    shape(c,f.lip,null,f.line,marlin?.88:1.5);
    c.save();c.translate(...f.socket);c.rotate(.13*Math.sin(p-.3)-.065*e);
    c.scale(.92+.12*Math.cos(p),1);
    shape(c,f.finlet,shade(c,-7,16,[f.line,f.fin+'e9',f.tip]),f.line,.97);
    if(detail)rays(c,f.finlet,armBones,'#d4fbdd96');
    c.restore();
  }
  function turtle(c,p,detail) {
    const shell='#263c30',skin='#94713c',edge='#fcdb91';
    const flap=Math.sin(p), fin='M0 -6Q-11 -6 -32 10 Q-45 18 -62 43Q-50 44 -26 32Q-6 25 5 4Z';
    function wing(x,y,tilt,near){
      c.save();c.translate(x,y);c.rotate(tilt);c.scale(near?1:.8,1);
      shape(c,fin,shade(c,-6,43,near?['#8f9b4e','#5e7a43','#213f37']:['#537451','#193e37']),shell,2);
      if(detail&&near){
        shape(c,'M-58 40L-34 20L-15 10L-3 0 M-46 24L-35 32L-17 27L-14 9L-23 4 M-33 19L-32 10 M-17 25L-26 16 M-4 0L-13 -1L-18 6',null,'#dec387ab',1.45);
      }
      c.restore()
    }
    wing(33,1,-1.12+.49*Math.sin(p-.17),false);
    shape(c,'M-63 -2Q-82 -10 -99 -1L-83 10L-95 18Q-79 22 -59 6Z',skin,shell,2);
    shape(c,'M-77 0C-19 4 31 8 72 -12Q87 -18 99 -7L98 3L92 0Q70 4 65 5C30 27 -49 27 -77 0Z',shade(c,-13,23,['#a28245','#f2d58a','#d0e7b6','#9a7a43']),shell,1.8);
    shape(c,'M48 -2Q63 -11 71 -14Q84 -21 95 -10L100 -4L93 -5L89 -2Q73 -4 57 4Z','#83944b',shell,1);
    if(detail)shape(c,'M64 -9L69 -3L78 -4L80 -14M69 -15L74 -10L68 -3 M84 -5L91 -1L96 -6 M78 -4L87 0L92 -6',null,edge,1.4);
    eye(c,87,-9,3.4,'#ffdc96');
    shape(c,'M-81 2Q-57 -36 -13 -36Q30 -36 55 -5Q12 15 -81 2Z',shade(c,-36,9,['#ccd95f','#9b9b3d','#806431','#403c20']),shell,2);
    shape(c,'M-72 -3L-44 -3L-28 -13L-11 -2L8 -14L22 -4L44 -7 M-44 -4L-55 -18 M-28 -13L-33 -31 M8 -14L7 -33 M22 -4L31 -21 M-54 -18L-31 -22L-8 -20L8 -22L31 -20 M-13 -34L-8 -20L-12 -3',null,'#362a20b5',2.4);
    shape(c,'M-80 2Q-23 11 51 -4 M-57 -20Q-1 -51 34 -23',null,edge,1.9);
    if(detail){
      shape(c,'M-64 -8Q-18 1 37 -10 M-50 -20Q-26 -18 10 -22 M-37 -24Q-18 -30 5 -24',null,'#ffda654a',1.1);
      shape(c,'M-40 9Q13 17 52 4 M-19 10L-15 18 M2 10L8 18',null,'#513c2f93',1.3);
    }
    wing(37,5,.02+.82*flap,true);
  }
  function draw(ctx,kind,x,y,dir,length,phase=0,effort=0){
    if(length<=0||kind<0||kind>4)return;
    const s=length/200;
    ctx.save();ctx.translate(x,y);ctx.scale(dir<0?-s:s,s);
    ctx.lineCap='round';ctx.lineJoin='round';
    if(kind===4)turtle(ctx,phase,length>=40);
    else fish(ctx,kind,phase,Math.max(0,Math.min(1,effort)),length>=53);
    ctx.restore();
  }
  return {draw,mouth:kind=>kind===3?.30:.495};
})();
