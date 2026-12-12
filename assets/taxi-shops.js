// Original roadside paintings. Design units are 360 × 187 (378 for the clock).
// Reflect the perspective on the opposite kerb, keeping hand lettering upright.
(()=>{
 const ink='#261b32', paper='#fff4c2', gold='#ffca39', red='#f35538', cyan='#55decb', deep='#145265',
  teal='#138683', wood='#c3673c', berry='#963e4a', rose='#fc6c91', dark='#46304d',brown='#934031';
 function draw(c,kind,x,y,w,side=-1){
  const flip=side>0?-1:1;
  c.save();
  try{
   c.translate(x,y);c.scale(flip*w/360,w/360);c.translate(-180,kind==='clock'?-378:-187);
   c.lineJoin=c.lineCap='round';
   function fill(f,b){if(f){c.fillStyle=f;c.fill()}if(b){c.lineWidth=b;c.strokeStyle=ink;c.stroke()}}
   function rect(x,y,w,h,f,b=0,r=0){
    c.beginPath();if(r&&c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);fill(f,b)
   }
   function dot(x,y,r,f,b=0,h=r){c.beginPath();c.ellipse(x,y,r,h,0,0,Math.PI*2);fill(f,b)}
   function trace(p){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])}
   function poly(f,...p){trace(p);c.closePath();fill(f,0)}
   function border(f,...p){trace(p);c.closePath();fill(f,3)}
   function line(f,b,...p){trace(p);c.strokeStyle=f;c.lineWidth=b;c.stroke()}
   function words(s,x,y,size,f,width){
    c.save();c.translate(x,y);c.scale(flip,1);c.font='900 '+size+'px ANHead, Impact, Arial, sans-serif';
    c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle=f;c.fillText(s,0,0,width);c.restore()
   }
   function pot(x,y,r=1){
    c.save();c.translate(x,y);c.scale(r,r);
    for(let i=-3;i<=3;i++){
     c.save();c.rotate(i*.33);
     const h=39+9*Math.cos(i*3);
     poly(i%2?'#16836d':'#50b856',0,0,-6,-h*.58,-1,-h,6,-h*.5);
     line('#0b544e',1.4,0,0,0,-h*.73);c.restore()
    }
    border(red,-17,-7,17,-7,12,20,-12,20);rect(-18,-9,36,7,paper,2);
    poly(berry,8,-2,16,-2,11,19,4,19);c.restore()
   }
   function wall(top,front,shade){
    border(shade,277,top,346,top+14,346,158,277,176);
    poly('#36193760',277,top,346,top+14,346,top+23,298,top+21,277,top+30);
    for(let i=0;i<3;i++)rect(290+i*13,top+34,8,14,ink);
    rect(25,top,252,176-top,front,3);
    rect(25,top,9,175-top,'#fff6cf82');rect(25,164,252,12,shade,2);
    border('#e9b772',16,176,277,176,346,157,355,162,280,182,16,182)
   }
   function awning(y,col){
    poly('#29133870',27,y+10,276,y+10,276,y+35,49,y+35);
    for(let i=0;i<13;i++){
     const x=19+i*20;
     border(i%2?paper:col,x+3,y,x+23,y,x+20,y+16,x,y+16);
     rect(x,y+15,20,10,i%2?'#f8c077':berry,1.5,4)
    }
    line(ink,3,22,y,282,y)
   }
   function booth(top,name,front,accent,back,sun){
    wall(top+27,front,back);
    border(back,278,top,348,top+22,348,top+53,278,top+46);
    rect(19,top,261,42,accent,3,2);
    rect(22,top+3,255,3,paper);
    words(name,150,top+34,36,sun,236);
    rect(45,top+47,208,100-top,dark,4);
    rect(52,top+51,195,91-top,ink);
    for(let i=0;i<13;i++){
     const h=14+(i*13)%18;
     rect(64+i*14,125-h,10,h,[gold,rose,teal,red][i%4]);rect(64+i*14,130-h,10,3,paper)
    }
    rect(41,128,216,9,paper,3);
    rect(141,top+52,7,75-top,wood,2);
    awning(top+39,front);
   }
   function grill(){
    booth(25,'JERK CENTRE',red,ink,berry,gold);
    rect(31,10,241,15,wood,3);
    for(let i=0;i<24;i++)line(gold,2,34+i*10,12,33+i*10,22);
    rect(47,137,173,26,ink);
    words('PORK   •   CHICKEN',133,157,21,paper,153);
    pot(26,162,.94);
    for(let i=0;i<3;i++){
     const u=258+i*23;
     c.beginPath();c.moveTo(u,107);c.bezierCurveTo(u-10,83,u+25,93,u+4,67);c.bezierCurveTo(u-8,46,u+30,48,u+17,22+i*9);c.lineWidth=8-i;c.strokeStyle='#fff4dfaa';c.stroke();
     dot(u+17,22+i*9,7,'#fff4df60',0,10)
    }
    line(ink,6,244,144,229,181,236,181);line(ink,6,303,144,316,181,309,181);
    line(ink,4,238,165,310,165);
    rect(218,111,109,46,ink,3,16);rect(223,113,94,38,'#43536a',0,12);
    dot(312,134,14,dark,3,23);
    line('#80cad0',2,233,118,304,118);
    line(ink,5,213,133,326,133);
    rect(257,126,18,4,gold,2,2);
    for(let i=0;i<8;i++)dot(237+i*9,144,2.3,i%2?red:gold);
    rect(305,91,10,23,ink);rect(301,90,18,5,ink)
   }
   function vinyl(x,y,r){
    dot(x,y,r,ink,2);dot(x,y,r*.87,dark);dot(x,y,r*.79,ink);
    poly('#625373',x,y,x+r*.62,y-r*.65,x+r*.89,y-r*.3);
    poly('#625373',x,y,x-r*.62,y+r*.65,x-r*.89,y+r*.3);
    dot(x,y,r*.37,gold);dot(x,y,r*.23,red);dot(x,y,r*.08,ink)
   }
   function music(){
    wall(49,rose,'#8f3564');
    border('#623d68',269,12,350,43,350,68,269,61);
    rect(14,14,271,51,deep,4);rect(18,18,263,43,ink,2);vinyl(43,38,32);
    words('RECORDS',172,55,41,paper,182);
    for(let i=0;i<14;i++)dot(85+i*14,21,1.8,i%2?gold:rose);
    rect(33,66,231,94,ink,3);
    for(let i=0;i<16;i++){
     rect(42+i*13,100+(i*7)%12,10,44,[teal,gold,rose,'#ede1d6'][i%4]);
     rect(42+i*13,122,10,4,dark)
    }
    rect(43,137,213,11,cyan,3);rect(34,149,226,13,deep,2);
    for(let i=0;i<3;i++){
     const a=105+i*42;
     rect(a,76,35,35,[berry,red,cyan][i],2);vinyl(a+17,93,11)
    }
    for(const a of [20,235]){
     rect(a,71,62,106,dark,3);
     rect(a+4,76,54,96,ink);
     for(let j=0;j<2;j++){
      const b=101+j*46;
      dot(a+31,b,22,rose);dot(a+31,b,19,dark);
      dot(a+31,b,14,ink);dot(a+31,b,8,gold)
     }
    }
    line(gold,4,32,67,270,67);pot(323,154,1.10)
   }
   function grocery(){
    booth(31,'CORNER SHOP',cyan,deep,teal,paper);
    border(red,13,30,49,6,263,6,344,50,281,30);
    for(let i=0;i<22;i++)line('#ff8d56',2.5,52+i*10,10,29+i*11.6,27);
    for(let i=0;i<3;i++){
     const x=48+i*78;
     line(ink,5,x+7,157,x+5,181);
     line(ink,5,x+55,157,x+56,181);
     rect(x,133,66,33,wood,2);rect(x,135,66,5,ink);
     for(let j=0;j<10;j++){
      const a=x+6+11*(j%5)+(j>4?5:0),b=139-(j>4?0:10);
      dot(a,b,7,[red,'#83b83a',gold][i],1.3);
      dot(a-2,b-2,2,paper);line('#134936',1.3,a,b-6,a+3,b-10)
     }
     rect(x-4,144,74,16,wood,2);rect(x-2,146,70,4,'#ffd679');
     for(let k=0;k<7;k++)rect(x+3+k*9,151,4,5,brown)
    }
    line(ink,3,274,81,304,80,307,102);
    for(let i=0;i<4;i++)for(let j=-1;j<=1;j++){
     const a=307+j*(12-i*2),b=100+i*10;
     line(ink,8,a-j*4,b,a,b+7,a+j*6,b+10,a+j*10,b+7);
     line(gold,5,a-j*4,b,a,b+7,a+j*6,b+10,a+j*10,b+7)
    }
    pot(24,161,.84)
   }

   function house(){
    // Water tank, scalloped parapet, wrought-iron rails and louvres.
    rect(219,10,62,48,dark,3,11);rect(232,3,35,8,ink,2,3);
    for(let i=0;i<4;i++)line(ink,4,220,17+i*8,280,17+i*8);
    rect(226,13,5,30,'#ffffff45');
    wall(47,'#ffb95f','#b26343');
    for(let row=0;row<2;row++){
     const y=53+62*row;
     rect(26,y,249,16,'#844745');
     for(let i=0;i<3;i++){
      const a=59+i*74;
      rect(a,y+11,46,49,paper,2);rect(a+5,y+17,36,36,deep,2);
      if(i!==1){
       for(let j=0;j<5;j++)rect(a+5,y+18+6*j,36,2,cyan);
       rect(a+21,y+14,4,39,paper)
      }else{
       rect(a+6,y+19,34,40,wood,2);dot(a+33,y+36,2,paper)
      }
     }
     for(let i=0;i<4;i++){
      const u=34+i*75;
      rect(u,y,13,59,paper,2);
      rect(u+9,y+2,3,55,'#df9854');rect(u-3,y,19,8,paper,2);
      rect(u-3,y+52,19,8,paper,2)
     }
     rect(17,y+52,266,9,paper,3);
    }
    rect(13,40,278,17,paper,3);rect(17,44,270,5,red);
    border('#b4523f',291,40,353,58,353,67,291,56);
    border(red,81,51,146,14,211,51);border(paper,94,51,146,22,198,51);
    dot(146,38,6,teal,2);
    for(let i=0;i<17;i++){
     const a=25+i*15;
     line(ink,2,a,102,a+7,84,a+15,102)
    }
    rect(16,82,270,6,cyan,2);
    line(paper,4,24,77,277,77);
    for(let i=0;i<3;i++)rect(115-3*i,169+5*i,83+i*6,6,paper,2);
    pot(45,155,1.23);pot(270,161,1)
   }
   function station(){
    rect(94,63,211,92,paper,3);rect(101,80,197,55,deep,2);
    for(let i=0;i<7;i++){
     let a=104+i*28;
     poly(teal,a,130,a+20,113,a+20,121,a+3,134);
     rect(a+21,81,5,54,ink)
    }
    rect(96,141,208,12,red,1);rect(66,150,249,8,ink);
    for(let x of [68,224]){
     rect(x,51,27,116,paper,3);
     rect(x+18,54,8,109,'#ec9451');
     rect(x,146,27,23,deep,2)
    }
    border(deep,10,49,276,49,355,71,95,71);
    border(teal,276,9,355,31,355,71,276,49);
    for(let i=0;i<4;i++)rect(93+i*47,58,23,4,paper);
    rect(9,8,269,46,red,3,3);rect(11,46,265,6,gold);
    words('FUEL',145,42,38,paper,103);
    for(let i=0;i<2;i++){
     line(gold,5,26+i*180,25,77+i*180,25);
     line(paper,4,26+i*180,35,77+i*180,35)
    }
    for(let x of [69,211]){
     rect(x-25,166,108,12,paper,3,6);
     rect(x,87,53,82,red,3,5);rect(x+5,94,43,35,paper,2);
     rect(x+10,100,33,15,ink);rect(x+15,105,24,4,cyan);
     rect(x+12,119,24,5,ink);rect(x+6,136,41,23,gold,2);
     line(ink,5,x+52,105,x+63,111,x+67,149,x+61,155,x+56,146,x+56,125);
     line(ink,4,x+25,139,x+20,147,x+31,147,x+25,155);
     for(let k=0;k<2;k++){
      const u=x-17+k*87;
      rect(u,142,9,39,gold,2,3);rect(u,152,9,7,ink)
     }
    }
   }
   function clock(){
    // Stylised Half Way Tree landmark. Clock faces show decorative game time.
    function block(x,y,w,h,depth,front=paper,shade='#d08057'){
     border(shade,x+w,y,x+w+depth,y+5,x+w+depth,y+h+1,x+w,y+h);
     rect(x,y,w,h,front,3)
    }
    line(ink,4,173,6,173,34);dot(173,7,5,gold,2);
    block(125,82,90,246,37);
    for(let i=0;i<15;i++){
     const y=163+i*10;
     line('#dc8a61',1.5,127,y,213,y);
     for(let j=0;j<3;j++){const u=133+j*26+(i%2)*11;line('#dc8a61',1.5,u,y,u,y+10)}
    }
    block(117,66,104,93,43,'#ffd990');
    border(berry,175,18,268,72,209,69);
    border(red,175,18,110,69,225,69);
    for(let i=0;i<5;i++)line('#b13439',2,171+i,26,124+i*22,66);
    block(107,68,120,10,44);
    block(112,152,115,13,42);
    for(let i=0;i<2;i++){
     c.save();c.translate(i?242:169,116);c.scale(i?.51:1,1);
     dot(0,0,35,ink);dot(0,0,30,paper);
     for(let j=0;j<12;j++){c.rotate(Math.PI/6);line(ink,2.4,0,-22,0,-27)}
     line(ink,4,-11,-9,0,0,11,-22);dot(0,0,4,red);c.restore()
    }
    rect(138,178,64,84,'#e6a261',3,30);
    rect(145,186,50,77,deep,2,23);
    for(let i=0;i<8;i++)rect(151,205+i*6,38,2,ink);
    block(118,266,105,10,38);
    rect(147,282,46,32,dark,2);rect(153,289,34,4,gold);rect(153,298,34,2,paper);
    rect(153,304,28,2,paper);
    block(103,319,132,25,39,'#ec8a51');
    block(91,342,153,15,43);block(77,356,180,15,42,'#d46f4a');
    for(let k=0;k<2;k++){
     for(let i=0;i<6;i++){
      const x=k*214+46+i*11;
      dot(x,341+Math.sin(i*3)*10,18,teal,2);
      dot(x,337+Math.sin(i*3)*10,12,'#55b663')
     }
     rect(19+k*221,349,103,24,paper,3);rect(14+k*221,346,111,7,red,2)
    }
   }
   const artist={jerk:grill,records:music,house,shop:grocery,gas:station,clock}[kind];
   if(artist)artist()
  }finally{c.restore()}
 }
 window.TaxiShops={draw}
})();
