// Re-dress the site's original articulated walker. All of the people on this road are fictional.
import {group,mat,mesh,ell,surface,PI,TAU,cos,sin,T,drawTex,ring} from './grove.js';
import {walker} from './walker.js';
export function neighbour(stage,kit,tex,data,i,era){
 const {base,pose,sk}=walker(stage,kit,tex,data);
 const g=base.children[0], [root,spine,head]=sk.bones;
 const parts=g.children.filter(o=>o.isSkinnedMesh);
 for(const c of [...g.children])if(c!==root&&!c.isSkinnedMesh)g.remove(c);
 for(const c of [...spine.children])if(!c.isBone)spine.remove(c);
 const skin=[0x9e5330,0x844127,0x783a27,0x9b593f][i];
 parts[0].material.color.setHex([0xebd0b0,0xb99b84,0xb99983,0xe6bfa4][i]);
 parts[1].material.color.setHex(skin);
 // Leg and foot surfaces sit inside the new fitted garments. Keep the arms and hands.
 const body=parts[1].geometry,xyz=body.attributes.position,idx=body.index.array,arms=[];
 for(let k=0;k<idx.length;k+=3){
   const v=idx[k];
   if(xyz.getY(v)>.744||Math.abs(xyz.getX(v))>.188)arms.push(idx[k],idx[k+1],idx[k+2])
 }
 body.setIndex(arms);
 parts[5].visible=false;
 const cloth=drawTex(128,128,(c,w,h)=>{
   c.fillStyle='#fff8eb';c.fillRect(0,0,w,h);
   for(let x=0;x<w;x+=2){c.fillStyle=x%6?'#5b482b19':'#4b2a1219';c.fillRect(x,0,1,h);c.fillRect(0,x,w,1)}
   if(i===2||!i&&era==='wharf'){for(let x=0;x<w;x+=16){c.fillStyle='#28433977';c.fillRect(x,0,3,h)}}
 });
 const shirt=mat([0xfff0c6,0xc7734a,0x83bfc1,0xe5c177][i],cloth),pants=mat([0x243f46,0x563725,0x383331,0x574335][i],cloth);
 parts[2].material=shirt;
 const leather=mat(0x642e17),dark=mat(0x382216),brass=mat(0xe7b44a);
 const hat=mat(i===2?0xae7438:0xe6bd7c,tex.timber);
 function band(p,y,r,d,z,m){
   return surface(p,32,3,(u,v)=>[sin(u*TAU)*r,y+v*d,.026+cos(u*TAU)*r*z],m)
 }
 band(spine,-.112,.184,.144,.76,pants);
 band(spine,.007,.187,.045,.78,dark);
 band(spine,.428,.119,.052,.8,shirt);
 ell(spine,0,.037,.17,.03,.021,.008,brass);
 for(const q of [3,7]){
   const sign=q===3?1:-1;
   const thigh=sk.bones[q],calf=sk.bones[q+1],foot=sk.bones[q+2];
   function leg(p,L,a,b){
     surface(p,24,17,(u,v)=>{
       const r=a*(1-v)+b*v+.002*cos(u*10*TAU)+.004*sin(v*31);
       return [sin(TAU*u)*r,-v*L+.045,.014+r*1.14*cos(TAU*u)]
     },pants,3,2)
   }
   leg(thigh,.48,.102,.083);leg(calf,.46,.086,.069);
   ell(foot,0,-.044,.073,.078,.066,.161,dark,18);
   ell(foot,0,-.068,.078,.077,.032,.157,0x221d18,18);
   surface(sk.bones[q+3],24,10,(u,v)=>{
     const r=.082-.016*v+.004*sin(v*16);
     return [sign*(.024+.015*v)+r*sin(u*TAU),.043-.213*v,.005+r*1.12*cos(u*TAU)]
   },shirt,2,2);
   ell(sk.bones[q+3],sign*.021,.016,.006,.083,.063,.091,shirt,18);
 }
 ell(head,0,.166,.002,.108,.118,.116,i===1?0x5d4b3b:0x231b18,18);
 ell(head,0,.081,-.066,.092,.085,.055,0x211918,18);
 if(i===1||i===3){
   ell(head,0,.16,-.106,.115,.116,.101,0x35211d,18);
   const scarf=band(head,.168,.126,.05,1,i===1?0xf4c277:0xba5237);scarf.position.z=-.044;
   surface(spine,42,12,(u,v)=>{
     const r=.194+.155*v+.016*v*cos(13*u*TAU);
     return [r*sin(u*TAU),-.79*v+.01,.02+r*.86*cos(u*TAU)]
   },pants,4,2);
 }else{
   const cap=group(head,0,.214,0);cap.rotation.z=-.045;
   surface(cap,52,10,(u,v)=>[(.115+v*.12)*sin(u*TAU),.014*v*cos(u*TAU*2)-.026*v*v,(.125+v*.115)*cos(u*TAU)],hat,4);
   surface(cap,52,8,(u,v)=>[(.131-v*.02)*sin(u*TAU),.106*v-.004,(.139-v*.02)*cos(u*TAU)],hat,4);
   ell(cap,0,.1,0,.115,.013,.123,hat,28);
   const strip=band(cap,.012,.135,.034,1.05,0x452821);strip.position.z=-.026;
 }
 if(i===0){
   for(const side of [-1,1])surface(spine,3,24,(u,v)=>[
     .15-.30*v+.044*(u-.5),.424-v*.44+.026*(u-.5),.029+side*(.11+.05*sin(v*PI))
   ],leather);
   const bag=group(spine,-.137,.015,-.124);bag.rotation.z=.13;bag.rotation.y=.22;
   function piece(x,y,z,w,h,d,m){mesh(bag,new T.BoxGeometry(w,h,d),m,x,y,z)}
   piece(0,0,0,.255,.189,.088,leather);piece(0,.042,-.047,.264,.103,.013,0x9c4b20);
   for(const x of [-.077,.077]){piece(x,.004,-.058,.024,.136,.012,dark);piece(x,.003,-.066,.037,.028,.011,brass)}
 }
 return {base,step:(dt,dist,t,quiet)=>pose(dt,dist,t,null,0,quiet)};
}
