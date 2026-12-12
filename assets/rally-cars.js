// Original Island Arcade artwork. Local units are 240 wide and 150 high.
// Each axle, the cabin and the mirrors have their own depth in a turn.
(() => {
  const ink = '#160f29', cool = '#51638d', white = '#fffbe1';
  const paints = [
    ['#ffd245', '#ff9d19', '#d66321', '#914239', '#fff6a6', '#35213d'],
    ['#8bfade', '#19c3c2', '#118ea0', '#255277', '#f1ffec', '#ff523c'],
    ['#fffcdf', '#dbebee', '#95b4d3', '#52628e', '#fff', '#23375a']
  ];

  window.rallyCar = function rallyCar(ctx, x, y, width, steer=0, brake=false, police=false, t=0, variant=0) {
    if (!(width > 0)) return;
    const [paint, base, shade, dark, rim, accent] = paints[police ? 2 : variant ? 1 : 0];
    const s = Math.min(1, Math.max(-1, steer)), yaw = Math.abs(s);
    const detail = width >= 75;
    const poly = (fill, stroke, ...p) => {
      ctx.beginPath();
      ctx.moveTo(p[0], p[1]);
      for(let i=2;i<p.length;i+=2) ctx.lineTo(p[i],p[i+1]);
      ctx.closePath();
      ctx.fillStyle=fill;
      ctx.fill();
      if (stroke) { ctx.lineWidth=stroke; ctx.strokeStyle=ink; ctx.stroke(); }
    };
    const box=(color,x,y,w,h) => {
      ctx.fillStyle=color;
      ctx.fillRect(x,y,w,h);
    };
    const oval=(color,x,y,rx,ry) => {
      ctx.beginPath();
      ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
      ctx.fillStyle=color;
      ctx.fill();
    };
    const text=(label,sz,x,y,color) => {
      ctx.font='900 '+sz+'px Arial, sans-serif';
      ctx.textAlign='center';
      ctx.textBaseline='middle';
      ctx.fillStyle=color;
      ctx.fillText(label,x,y);
    };
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(width/240,width/240);
    ctx.translate(0,-150);
    ctx.lineJoin='round';
    oval('#120e2d5e',0,142,118,10);
    oval('#130c21af',0,142,101,7);
    ctx.translate(-13*s,0);
    ctx.transform(1-yaw*.043,.026*s,0,1,0,0);

    // Foreshortened front running gear and the visible flank.
    const f=37*s, roof=21*s, glass=14*s, trunk=6*s;
    if (yaw>.025) {
      ctx.save();
      const dir=Math.sign(s);
      ctx.scale(dir,1);
      const far=74+Math.abs(f), mid=88+Math.abs(glass);
      poly(ink,2,far-17,91,far,89,far+1,103,far-2,114,far-14,116,far-17,111);
      poly(base,3,91,64,mid,53,far-7,48,far+1,55,far+1,83,far-1,103,far-6,106,
        far-6,86,far-10,84,far-12,88,far-12,110,101,130,89,127);
      poly(shade,0,96,92,far,69,far-1,80,far-12,98,100,119);
      poly(ink,0,96,107,far-9,94,far-12,103,99,118);
      poly('#376582',3,mid-6,53,66+Math.abs(roof),5,far-16,24,far-5,48);
      ctx.restore();
    }
    // Tyres, side mirrors and rear suspension.
    for (const d of [-1,1]) {
      ctx.save();
      ctx.scale(d,1);
      poly(ink,3,63,110,101,108,102,138,99,147,96,149,65,149,61,143);
      poly('#343044',0,67,128,99,126,98,141,95,145,66,145);
      if (detail) for (let j=0;j<4;j++) box(ink,68+j*8,126,3,18);
      const m=f*d*.34;
      poly(ink,2,68+m,52,92+m,48,93+m,38,99+m,35,114+m,35,118+m,39,117+m,49,109+m,52,98+m,52,89+m,58,69+m,58);
      poly(paint,0,96+m,39,102+m,37,114+m,38,115+m,45,98+m,46);
      box('#466681',98+m,40,15,6);
      box('#a9e5ec',99+m,40,12,2);
      ctx.restore();
    }
    poly(ink,0,-85,118,85,118,71,138,-74,139);

    // Cabin. The roof and trunk move at different rates, so a turn reveals the C pillar.
    poly(paint,3.3,-105,83,-102+trunk,64,-90+glass,50,-72+roof,9,-65+roof,4,-51+roof,2,
      56+roof,2,67+roof,5,73+roof,10,91+glass,50,103+trunk,64,106,83);
    poly(rim,0,-72+roof,12,-65+roof,6,-49+roof,4,56+roof,4,68+roof,8,39+roof,7,-42+roof,8);
    poly(shade,0,65+roof,9,71+roof,12,91+glass,53,102+trunk,65,84+glass,60);
    poly(rim,0,-95+glass,60,-72+roof,13,-69+roof,14,-85+glass,57);
    if (!police) {
      poly(accent,0,-40+roof,3,-18+roof,3,-20+roof,17,-44+roof,17);
      poly(ink,0,-49+roof,4,-45+roof,4,-49+roof,17,-54+roof,17);
    }
    poly(ink,2,-86+glass,58,-70+roof,17,-64+roof,14,63+roof,14,70+roof,17,86+glass,58);
    const sky=ctx.createLinearGradient(0,17,0,58);
    sky.addColorStop(0,'#1f254f');
    sky.addColorStop(.55,'#365b81');
    sky.addColorStop(1,'#69b1be');
    poly(sky,0,-81+glass,55,-67+roof,19,-62+roof,18,64+roof,18,68+roof,21,81+glass,55);
    // Seat backs and driver sit behind the glass.
    ctx.save();
    ctx.translate(glass,0);
    poly('#20203e',0,-76,54,-68,47,-59,46,-58,37,-54,33,-35,33,-32,37,-31,48,-20,49,-16,54);
    poly('#20203e',0,16,55,22,48,32,47,33,38,38,34,57,34,60,38,61,47,68,48,75,55);
    oval('#1a1936',42,37,12,12);
    box('#181634',-11,22,22,5);
    box('#181634',-1,18,2,5);
    if (detail) {
      for (let j=0;j<4;j++) box('#edffea3d',-69-j*3,26+7*j,138+j*6,1.1);
      box('#7bacc6',-48,54,90,1);
    }
    ctx.restore();
    poly('#a5fdff56',0,-33+roof,18,-8+roof,18,-46+glass,55,-70+glass,55);
    poly('#c9ffff86',0,-2+roof,18,3+roof,18,-35+glass,55,-40+glass,55);
    poly('#fdfcff30',0,53+roof,18,64+roof,18,27+glass,55,18+glass,55);
    if (!police && detail) {
      // Jamaican flag in the rear window.
      ctx.save(); ctx.translate(58+glass,45);
      box(ink,-11,-6,22,12);
      poly('#00874d',0,-10,-5,10,-5,-10,5,10,5);
      poly('#ffdb4c',0,-10,-5,-7,-5,10,4,10,5,7,5,-10,-4);
      poly('#ffdb4c',0,10,-5,7,-5,-10,4,-10,5,-7,5,10,-4);
      ctx.restore();
    }
    if (police) {
      ctx.save(); ctx.translate(roof,0);
      box(ink,-38,-3,76,15);
      box('#7492b0',-36,-1,72,9);
      const red=Math.cos(t*18)>0;
      for (const d of [-1,1]) {
        const flash=(d<0)===red;
        const c=d<0?'#ff2738':'#3875ff';
        box(flash?c:d<0?'#912443':'#203e92',d*18-16,-1,32,10);
        if(flash) {
          oval(c+'55',d*18,4,27,12);
          box(white,d*18-12,1,24,4);
        }
      }
      ctx.restore();
    }

    // Deck, rear wing and flared shoulders.
    poly(base,3,-106,77,-104+trunk,65,-90+glass,58,90+glass,58,105+trunk,65,106,77,104,115,
      98,128,-97,128,-104,116);
    poly(paint,0,-104,76,-102+trunk,65,-90+glass,60,89+glass,60,101+trunk,66,103,76);
    poly(rim,0,-98+trunk,66,-89+glass,60,56+glass,60,34+glass,63,-87+trunk,64);
    if (!police) {
      poly(accent,0,-45+glass,59,-21+glass,59,-24,77,-51,77);
      poly(ink,0,-54+glass,59,-49+glass,59,-56,77,-61,77);
      box(ink,-75,63,10,12); box(ink,65,63,10,12);
      poly(ink,2,-96+trunk,61,97+trunk,61,95,69,-95,69);
      poly(paint,0,-94+trunk,61,95+trunk,61,93,65,-93,65);
      box(rim,-90+trunk,61,116,1.6);
      poly(accent,0,-46+trunk,61,-20+trunk,61,-21+trunk,65,-47+trunk,65);
    }
    poly(rim,0,-103,74,100,74,103,77,-104,77);
    poly(shade,0,-103,94,103,93,101,111,-101,111);
    poly(dark,0,-101,117,101,117,96,128,-96,128);
    poly(ink,2,-100,80,-95,78,96,78,100,81,99,100,94,104,-94,104,-99,101);
    for(const d of [-1,1]) {
      ctx.save();ctx.scale(d,1);
      box(brake?'#ff351d':'#be153b',41,81,43,19);
      box(brake?'#ffb445':'#fe4735',42,82,41,8);
      box('#ff9f22',86,81,10,10);
      box('#daf6ed',86,93,10,7);
      box('#6e2041',41,90,43,2);
      box(ink,61,80,2.5,21);
      if(detail) box(brake?white:'#ffc07d',43,82,38,2.3);
      if (brake) {
        oval('#ff422747',64,90,43,19);
        box('#ffedde',44,84,15,4);box('#ffedde',65,84,15,4);
      }
      ctx.restore();
    }
    if(police){
      text('POLICE',18,0,92,white);
    }else{
      box('#817688',-33,81,66,20);
      box(white,-31,82,62,17);
      if (detail) text(variant?'IRIE 876':'876 JA',13,0,91,ink);
      else box(ink,-22,88,44,5);
    }
    // Chrome rub strip, valance and exhaust.
    poly(ink,2,-107,107,-101,105,102,105,107,107,105,120,99,125,-99,125,-105,120);
    poly(cool,0,-104,109,104,109,101,117,-101,117);
    poly('#caeff4',0,-104,108,104,108,101,112,-102,112);
    poly(white,0,-101,108,-26,108,-31,112,-101,112);
    box('#2b2c4d',-100,114,200,4);
    box(ink,-67,105,12,17);box(ink,55,105,12,17);
    poly(police?accent:base,2,-98,124,98,124,93,132,62,132,57,129,-58,129,-64,132,-93,132);
    if(detail) for(let i=0;i<5;i++) box(ink,-35+i*15,124,10,3);
    oval(ink,77,131,13,7);
    oval('#cddbe4',77,131,11,5);
    oval(ink,77,132,8,3.3);
    ctx.restore();
  };
})();
