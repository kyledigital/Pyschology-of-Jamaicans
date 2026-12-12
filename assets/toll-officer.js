// Toll Patrol • original artwork. The origin is the ground between the boots.
(() => {
  const ink='#160f29', ivory='#fffbe1', gold='#ffd245', navy='#283555',
        steel='#51638d', white='#fff', skin='#a25336', shade='#70312a', light='#e38b54';
  const {sin,cos,PI,max}=Math;
  window.tollOfficer=(c,x,y,height,walk=0,signal=0,t=0,motion=true)=>{
    if (!(height>0)) return;
    const details=height>=68;
    const step=motion?sin(2*PI*walk):0;
    const up=motion?signal*signal*(3-2*signal):Number(signal>.1);
    const bob=motion?3*Math.abs(step)+Math.sin(t*3)*.5:0;
    const box=(fill,x,y,w,h)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)};
    const oval=(fill,x,y,a,b)=>{
      c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);c.fillStyle=fill;c.fill()
    };
    const poly=(fill,w,...p)=>{
      c.beginPath();c.moveTo(p[0],p[1]);
      for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
      c.closePath();c.fillStyle=fill;c.fill();
      if (w) {c.lineWidth=w;c.strokeStyle=ink;c.stroke()}
    };
    const line=(color,w,x,y,X,Y)=>{
      c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);
      c.lineWidth=w;c.strokeStyle=color;c.stroke()
    };
    c.save();c.translate(x,y);c.scale(height/200,height/200);
    c.lineCap=c.lineJoin='round';
    oval('#140c2870',-3,-1,50,5);
    // Weight transfers twice as the officer steps out from the verge.
    for (const dir of [-1,1]){
      const lift=max(0,step*dir),hx=dir*12,hy=-75-bob;
      const fx=dir*21-step*dir*7,fy=-11-14*lift;
      const kx=(fx+hx)*.5+12*lift,ky=(fy+hy)*.5-4*lift;
      line(ink,25,hx,hy,kx,ky);line(ink,23,kx,ky,fx,fy);
      line(navy,18,hx,hy,kx,ky);line(navy,16,kx,ky,fx,fy);
      line('#e74739',3,hx+dir*8,hy,kx+dir*8,ky);
      line('#e74739',3,kx+dir*8,ky,fx+dir*7,fy);
      if(details){
        line(steel,2,hx+3,hy,kx+3,ky-5);
        line(steel,2,kx+2,ky+3,fx+2,fy-5);
      }
      c.save();c.translate(fx,fy);c.rotate(-lift*.19);
      if(dir===-1)c.scale(-1,1);
      poly(ink,2,-10,-4,10,-4,16,0,20,7,19,10,-10,10);
      line(steel,3,4,0,12,2);box('#443450',-9,6,26,2);c.restore()
    }
    c.translate(step*2,-bob);
    // Upper arm and forearm rotate around the shoulder and elbow.
    const arm=(dir,a,b)=>{
      const ex=dir*(23+26*sin(a)),ey=-121+26*cos(a);
      const wx=ex+dir*25*sin(b),wy=ey+25*cos(b);
      line(ink,21,ex,ey,wx,wy);line(skin,14,ex,ey,wx,wy);
      line(light,2,ex+2,ey,wx+2,wy);
      line(ink,27,dir*23,-121,ex,ey);
      line(ivory,20,dir*23,-121,ex,ey);
      line('#8ca2ca',5,dir*22,-116,ex-3,ey+2);
      if(details)line(ink,3,dir*21,-125,dir*28,-122);
      return [wx,wy]
    };
    const [rx,ry]=arm(1,.55+up*1.06-.16*step,.09+up*2.63+.18*step);
    const [lx,ly]=arm(-1,.6+up*.07,-2.53+up*2.52);
    poly(ink,3,-22,-88,23,-88,23,-69,4,-60,-22,-68);
    poly('#d4fa39',4,-28,-129,-12,-137,13,-137,27,-130,22,-84,-24,-84);
    poly('#74b93c',0,-27,-128,-17,-116,-12,-86,-22,-86);
    poly(ivory,2,-12,-135,1,-106,14,-135);
    poly(ink,0,-4,-133,6,-133,3,-128,5,-117,1,-109,-3,-117,0,-128);
    for(const dir of [-1,1]){
      line(ivory,5,dir*17,-128,dir*15,-103);
      line('#869996',1.5,dir*20,-128,dir*18,-103)
    }
    box(ivory,-22,-100,44,7);box('#83a394',-22,-94,44,2);
    box(ink,-25,-86,49,9);box(gold,-4,-85,11,6);
    if(details){
      box(ink,7,-115,16,9);box(ivory,10,-112,10,2);
      box(ink,-25,-89,10,17);box(steel,-23,-86,6,3)
    }
    // Sunglasses, peaked cap, gilt band and warm rim light.
    c.save();c.translate(2+step*2,-1);c.rotate(.034*step);
    oval(ink,-20,-151,7,9);oval(skin,-19,-151,5,6);
    poly(skin,4,-19,-175,21,-175,20,-148,15,-136,6,-132,-4,-133,-16,-142);
    poly(shade,0,-18,-174,-10,-157,-9,-143,0,-134,-6,-137,-14,-143);
    line(light,2,18,-152,15,-141);
    poly(ink,2,-19,-162,22,-162,20,-153,16,-150,10,-150,5,-157,2,-157,-1,-150,-9,-150,-13,-153);
    line('#75e5ed',3,-11,-159,-2,-159);line('#75e5ed',3,10,-159,18,-159);
    if(details){
      line(white,1.4,-5,-159,-9,-154);line(white,1.4,15,-159,12,-155);
      poly(light,0,5,-153,9,-147,2,-147);
      poly(ink,0,-5,-141,0,-146,9,-146,14,-141,6,-143);
      line(ink,1.8,2,-139,9,-139)
    }
    poly(ivory,4,-21,-172,-29,-184,-12,-195,2,-198,29,-189,24,-176,19,-172);
    poly('#acc0da',0,-24,-184,-13,-187,-6,-177,-19,-173);
    poly(ink,2,-21,-178,23,-178,31,-169,18,-164,-18,-165);
    box('#e44436',-19,-177,40,4);
    line(steel,2,-11,-168,25,-168);
    poly(gold,1.8,0,-187,11,-187,10,-179,5,-175,0,-180);
    c.restore();

    // The speed meter folds down into the outside hand as the paddle comes up.
    c.save();c.translate(lx,ly);c.rotate(.19*up);
    oval(ink,0,0,11,10);oval(skin,0,0,8,7);
    c.scale(1-up*.24,1);
    poly(steel,3,-17,-27,13,-27,18,-21,18,-1,-17,-1);
    box(ink,-16,-22,29,20);box('#75efc2',-12,-19,22,7);
    if(details)for(let k=0;k<3;k++)box(ink,-10+6*k,-17,4,3);
    oval('#86b8ce',-8,-7,3.5,3.5);oval('#e94e30',4,-7,2,2);
    line(light,4,-5,1,3,1);c.restore();

    c.save();c.translate(rx,ry);
    const pole=.96-.63*up;
    const px=38*sin(pole),py=-38*cos(pole);
    line(ink,8,-6*sin(pole),6*cos(pole),px,py);
    line(ivory,3,-6*sin(pole),6*cos(pole),px,py);
    oval(ink,0,0,10,10);oval(skin,0,0,7,7);
    if(details)line(light,3,-3,-4,3,-4);
    c.translate(px,py);
    // The octagon turns face-on only when a stop is called.
    c.scale(.13+.87*up,1);
    const oct=(r,col,w)=>{
      const b=r*.414;
      poly(col,w,-b,-r,b,-r,r,-b,r,b,b,r,-b,r,-r,b,-r,-b)
    };
    oct(31,up>.22?white:steel,4);
    if(up>.22){
      oct(27,'#e72323',0);
      c.font='900 25px ANHead, Arial, sans-serif';
      c.textAlign='center';c.textBaseline='middle';c.fillStyle=white;c.fillText('STOP',0,0,49)
    }
    c.restore();c.restore();
  }
})();
