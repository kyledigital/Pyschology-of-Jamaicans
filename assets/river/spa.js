import {group,rod,ell,batch,torus,PI,sin,cos} from '../probox3d/kit.js';
export function treatment(scene){
 const palms=[-1,1].map(d=>{
  const skin='#804129',nails='#bd7246',p=group(scene);
  const origin=[.45*d,.18,.92];
  rod(p,[0,.03,.083],origin,.052,skin,.105,16);
  rod(p,[d*.239,.11,.544],origin,.113,'#008579',.156,16);
  for(let k=0;k<3;k++)rod(p,[d*(.065+k*.008),.047+k*.003,.201+k*.015],[d*(.071+k*.008),.05+k*.003,.216+k*.015],.071,['#249d64','#ffb926','#1e2132'][k]);
  ell(p,0,.018,.047,.077,.044,.108,skin,18);
  for(let k=0;k<4;k++){
   const x=d*(k-1.5)*.034,z=[-.082,-.102,-.089,-.062][k];
   const a=[x,.011,-.009],b=[x*1.13,.015,z*.63],c=[x*1.21,.007,z];
   rod(p,a,b,.022,skin,.018);rod(p,b,c,.018,skin,.016);
   ell(p,...c,.016,.016,.017,skin);ell(p,c[0],.021,z,.011,.004,.014,nails)
  }
  rod(p,[-d*.039,.009,.061],[-d*.091,.012,.026],.034,skin,.023);
  rod(p,[-d*.091,.012,.026],[-d*.105,.007,-.02],.024,skin,.018);
  ell(p,-d*.105,.007,-.02,.018,.018,.019,skin);batch(p);
  return p
 });
 const splashes=palms.map(()=>Array.from({length:20},(_,i)=>ell(scene,0,0,0,.012,.026,.012,i%3?'!#5ee6ec':'!#d9fff1',7)));
 return s=>{
  for(let i=0;i<2;i++){
   const p=palms[i],d=i?1:-1,press=s.part===1&&s.pressing!=null&&s.side===i;
   const live=s.phase==='spa'&&!s.pending&&(press||(s.part!==1&&s.paintAt?.[i]?.until>s.clock));
   p.visible=live&&s.part!==2;
   if(live){
    const u=press?.799+sin(11*s.pressure)*.065:s.paintAt[i].pos;
    const x=.182+d*.172,y=.771-.286*Math.min(u*1.29,1),z=.836+u*.72;
    p.position.set(x+(press?.026*cos(11*s.pressure):0),y,z);
    p.rotation.x=u<.66?.31:.05;p.rotation.z=-d*.15;
    splashes[i].forEach((b,k)=>{
     const a=2.398*k+4*s.t,v=(s.t*3+k*.29)%1;
     b.visible=s.part===2;
     if(b.visible)b.position.set(x+.155*v*cos(a),y+.16*sin(v*PI),z+v*.15*sin(a))
    })
   }else splashes[i].forEach(b=>b.visible=false)
  }
 }
}
