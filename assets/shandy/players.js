import {T,V,group,egg,box,form,bake,rod,line,sign,texture,pi,shadow,clamp,smooth,seeded} from './model.js';

const ink=0x20162a, gold=0xffbe0c, green=0x075842, chalk=0xfff4dc;
const kits=[
  {skin:0x965035,hair:0x221624,shirt:gold,edge:green,shorts:0x094d42,trim:gold,shoes:0xf24325},
  {skin:0x713925,hair:0x1c1423,shirt:0x09a2c6,edge:chalk,shorts:0x1b274c,trim:0x07bed0,shoes:0xffba12},
  {skin:0xbb6942,hair:0x271621,shirt:0xea3925,edge:0xffc622,shorts:0x391e51,trim:chalk,shoes:0x0cad9b},
  {skin:0x874025,hair:0x21131a,shirt:0x6228b3,edge:0xffb638,shorts:0x372152,trim:chalk,shoes:0xfb4970},
  {skin:0x592918,hair:0x241923,shirt:0x00834f,edge:0xfde946,shorts:0x073438,trim:chalk,shoes:0xff6524}
];

function hairPuff(p,hair,x,y,z,r,rng,n){
  egg(p,hair,x,y,z,r,.94*r,r,true);
  for(let j=0;j<n;j++){
    const a=2.4*j, v=j*2/n-1, d=Math.sqrt(1-v*v)*r*.86, w=r*(.23+.13*rng());
    egg(p,j%3?hair:0x34202a,x+Math.cos(a)*d,y+v*r*.82,z+Math.sin(a)*d,w,w,w);
  }
}

function makeHead(parent,i){
  const {skin,hair,edge}=kits[i],g=group(parent),r=seeded(25);
  form(g,skin,[[-.142,.043,.055,.039],[-.11,.094,.09,.038],[-.04,.127,.13,.018],
    [.04,.132,.14,.006],[.105,.125,.13],[.152,.09,.10],[.17,.035,.05]],22);
  for(const s of [-1,1]){
    egg(g,skin,.128*s,-.003,.012,.028,.042,.026);
    if(i!==1)egg(g,gold,.14*s,-.028,.03,.011,.011,.011);
    egg(g,0xffedcf,s*.053,.008,.135,.033,.018,.012,true);
    egg(g,ink,s*.05,.01,.145,.014,.017,.008,true);
    egg(g,chalk,s*.046,.014,.152,.004,.004,.002);
    line(g,hair,[[.024*s,.039,.146],[.058*s,.048,.134],[.086*s,.04,.115]],.006,5);
  }
  egg(g,skin,0,-.022,.148,.026,.021,.024);
  line(g,0x572323,[[-.045,-.063,.137],[0,-.074,.145],[.043,-.059,.139]],.0065,7);
  egg(g,hair,0,.067,-.034,.153,.156,.155,true);
  egg(g,hair,0,-.007,-.083,.119,.096,.088,true);
  if(i===3){
    for(const s of [-1,1]){
      hairPuff(g,hair,s*.142,.093,-.09,.096,r,20);
      egg(g,edge,s*.116,.12,-.028,.034,.032,.025);
    }
    hairPuff(g,hair,0,.174,-.05,.123,r,24);
  }else if(i===4){
    egg(g,hair,0,.142,-.04,.15,.09,.147,true);
    egg(g,edge,0,.086,0,.158,.027,.166,true);
  }else if(i===0){
    for(const s of [-1,1]){
      egg(g,0xf94521,.131*s,.107,-.055,.049,.069,.067);
      hairPuff(g,hair,.184*s,.15,-.077,.115,r,34);
      for(let j=0;j<3;j++){
        const x=(.025+j*.03)*s;
        line(g,0x392331,[[x,.095,-.181],[x,.008,-.17+j*.01],[x*.78,-.064,-.144+j*.008]],.0075,6);
      }
      for(let j=0;j<2;j++){
        const q=egg(g,j?gold:0xffdb40,.13*s+.015*j,.064,-.159,.018,.052,.011);q.rotation.z=j?-.36:.31;
      }
    }
    line(g,0x4b2d27,[[0,-.046,-.156],[0,.07,-.189],[0,.167,-.15],[0,.22,-.02]],.004);
    line(g,green,[[-.147,.05,.009],[-.119,.074,.099],[0,.081,.146],[.119,.074,.099],[.147,.05,.009]],.019);
  }else if(i===1){
    hairPuff(g,hair,0,.17,-.008,.15,r,31);
    egg(g,0xffad09,0,.081,.004,.154,.038,.165,true);
    egg(g,0xfdf9d5,0,.068,.005,.155,.012,.166,true);
  }else{
    hairPuff(g,hair,0,.215,-.073,.11,r,28);
    egg(g,edge,0,.146,-.073,.117,.03,.105);
    for(let j=-4;j<=4;j++){
      const x=j*.033;
      line(g,hair,[[x,.084,.142-4*x*x],[x,.16,.105-5*x*x],[x*.68,.204,-.044]],.02);
    }
  }
  bake(g,true);return g;
}

function torso(p,i){
  const {skin,shirt,edge,shorts}=kits[i];
  egg(p,skin,0,.47,.014,.068,.124,.069);
  form(p,shorts,[[-.074,.165,.115],[.02,.17,.113],[.09,.14,.102]]);
  form(p,shirt,[[.012,.166,.119],[.04,.176,.127],[.078,.153,.112],[.13,.16,.115],[.22,.16,.106],
    [.33,.196,.13],[.392,.199,.114],[.424,.127,.095],[.44,.077,.082]],22);
  form(p,edge,[[.417,.118,.099],[.44,.092,.089],[.45,.081,.077]]);
  form(p,edge,[[.02,.178,.134],[.044,.179,.134]],22);
  for(const s of [-1,1]){
    line(p,edge,[[s*.162,.05,0],[s*.159,.22,.01],[s*.193,.336,.008]],.01);
    for(let j=-1;j<=1;j+=2)line(p,edge,[[s*.079,.437,.027*j],[s*.151,.411,.026*j],[s*.211,.373,.026*j]],.009,6);
  }
  // Either end can now run in the middle. Keep the same kit number
  // readable from behind the runner and from both ends of the court.
  const number=['07','12','23','16','09'][i],ink=i?'#fff8df':'#053f36';
  const back=texture(256,300,c=>{
    c.fillStyle=ink;c.textAlign='center';c.font='1000 43px ANInk, sans-serif';c.fillText('YARD',128,53);
    c.font='900 247px ANHead, Impact, sans-serif';c.fillText(number,128,265);
  });
  const patch=sign(p,back,.24,.275,0,.246,-.13,true);
  patch.rotation.y=pi;patch.rotation.x=-.046;
  const bib=texture(150,150,c=>{c.fillStyle=ink;c.textAlign='center';c.font='900 132px ANHead, sans-serif';c.fillText(number,75,121)});
  sign(p,bib,.18,.18,0,.266,.133,true);
  bake(p,true);
}

function foot(parent,k,s){
  const p=group(parent),{shoes,shorts}=k;
  const sole=[[-.088,.05,.106,.048],[-.076,.063,.131,.055],[-.047,.063,.133,.054]];
  form(p,ink,sole);form(p,chalk,[[-.078,.063,.133,.055],[-.055,.068,.135,.055],[-.036,.064,.134,.055]]);
  form(p,shoes,[[-.04,.065,.131,.055],[-.011,.063,.123,.048],[.018,.057,.088,.021],[.045,.052,.064,.001],[.049,.044,.053,.003]]);
  egg(p,shorts,0,-.004,-.059,.05,.035,.012);
  for(let j=0;j<4;j++)rod(p,chalk,[-.035,.037-j*.011,.058+j*.017],[.035,.037-j*.011,.058+j*.017],.004);
  for(const a of [-1,1]){
    line(p,chalk,[[.049*a,.013,-.036],[a*.064,-.019,.029],[a*.061,-.017,.087]],.006,5);
  }
  bake(p,true);return p;
}

function limb(p,i,s,leg){
  const {skin,shirt,edge,shorts,trim}=kits[i],a=group(p),b=group(p);
  if(leg){
    form(a,skin,[[0,.072,.076],[.17,.083,.081],[.31,.055,.061],[.39,.059,.056]]);
    form(a,shorts,[[-.04,.087,.103],[.015,.1,.112],[.12,.097,.098],[.22,.092,.096]]);
    form(a,trim,[[.193,.096,.1],[.208,.095,.099]]);
    rod(a,trim,[s*.096,.03,.01],[s*.094,.196,.008],.008);
    egg(b,skin,0,0,0,.059,.059,.059,true);
    form(b,skin,[[0,.055,.055],[.076,.055,.059,-.009],[.127,.056,.062,-.014],[.21,.045,.047],[.37,.031,.033]]);
    form(b,chalk,[[.171,.055,.054,-.004],[.196,.053,.055,-.003],[.306,.037,.041],[.399,.034,.038]]);
    for(const h of [.188,.217])form(b,h<.2?edge:shorts,[[h,.056,.056,-.002],[h+.014,.054,.055]]);
  }else{
    egg(a,shirt,0,0,0,.079,.077,.079,true);
    form(a,skin,[[0,.05,.05],[.139,.055,.055],[.27,.042,.039]]);
    form(a,shirt,[[0,.077,.077],[.057,.078,.077],[.15,.072,.074]]);
    form(a,edge,[[.127,.075,.076],[.142,.074,.076]]);
    egg(b,skin,0,0,0,.043,.044,.043,true);
    form(b,skin,[[0,.039,.038],[.056,.049,.044],[.117,.044,.04],[.254,.028,.028]]);
    form(b,s>0?edge:chalk,[[.19,.039,.04],[.232,.037,.037]]);
  }
  bake(a,true);bake(b,true);
  const end=leg?foot(p,kits[i],s):group(p);
  if(!leg){
    egg(end,skin,0,.027,0,.043,.058,.038,true);
    for(let j=-1;j<=2;j++)egg(end,skin,.017*(j-.5),.06,.012,.012,.036,.019);
    egg(end,skin,-s*.036,.038,.022,.017,.029,.017);
    bake(end,true);
  }
  return {a,b,end};
}
const up=V(0,1,0),dir=V(),joint=V(),bend=V();
function segment(g,a,b,l){
  dir.subVectors(b,a);g.position.copy(a);g.scale.y=dir.length()/l;
  g.quaternion.setFromUnitVectors(up,dir.normalize());
}
// Solve to planted feet and hand targets, with knee and elbow poles in player space.
function reach(limb,from,to,pole,leg=false){
  const a=leg?.39:.27,b=leg?.38:.26;
  dir.subVectors(to,from);const d=Math.max(.01,dir.length());dir.normalize();
  const along=(a*a-b*b+d*d)/(2*d);
  bend.copy(pole).addScaledVector(dir,-pole.dot(dir)).normalize();
  joint.copy(from).addScaledVector(dir,along).addScaledVector(bend,Math.sqrt(Math.max(0,a*a-along*along)));
  segment(limb.a,from,joint,a);segment(limb.b,joint,to,b);
  limb.end.position.copy(to);
  if(!leg)limb.end.quaternion.copy(limb.b.quaternion);
}
export function makePlayer(scene,i){
  const root=group(scene),chest=group(root),head=makeHead(chest,i),legs=[],arms=[],feet=[];
  torso(chest,i);
  for(const s of [-1,1]){
    legs.push(limb(root,i,s,true));arms.push(limb(root,i,s,false));
    feet.push(shadow(root,0,0,.36,.51,.79));
  }
  const occlusion=shadow(root,0,0,1.55,.92,.46);
  const hand=group(arms[1].end,0,.119,.035);
  function pose({time:t,endPlayer=i!==0,run=0,step=0,stepT=1,stepD=0,bob=0,duck=0,jump=0,charge=0,release=0,follow=0,catching=0,hit=0,celebrate=0}){
    const pitch=Math.sin(t*4+i)*.009+bob*.015;
    const high=jump/.68, spring=Math.min(1,high*2);
    const lean=clamp(Math.abs(run)),lead=charge-release;
    const height=.791+pitch-.078*lean-.316*duck+jump-.059*charge-.074*follow-.102*hit;
    chest.position.set(0,height,-.04-.132*duck-.043*lead);
    chest.rotation.set(.145+.76*duck+.28*lean+.24*follow-.36*hit-.18*charge,.16*run+.83*lead-.55*follow,-run*.23+.11*lead+hit*.3);
    head.position.set(0,.592,.038);
    head.rotation.set(-.074-.44*duck-.13*lean,.089*Math.sin(t*2.2)-.55*lead+.31*follow,.068*Math.cos(t*2.7)+.16*hit);
    chest.updateMatrix();
    occlusion.material.opacity=.4-.27*spring;
    for(let j=0;j<2;j++){
      const s=j?1:-1,arm=arms[j],leg=legs[j],stride=run*s;
      // The lead shoe moves first. Each foot stays planted until it pushes off.
      const phase=clamp((stepT-(stepD*s>0?0:.31))/.69);
      const lift=endPlayer ? lean*Math.max(0,Math.sin(step+s*pi/2)) : Math.sin(pi*phase);
      const shift=endPlayer ? .145*Math.cos(step)*lean*s : (smooth(phase)-smooth(stepT))*stepD;
      const footY=.089+.128*lift+jump+.084*spring*(j?1:.32);
      const ankle=V(.212*s+.094*duck*s+.068*charge*s+shift,footY,-.095*s-.12*s*charge+.046*run-.173*spring);
      reach(leg,V(s*.092,height,-.052-.132*duck),ankle,V(s*(.21+.32*duck),.04,1),true);
      leg.end.rotation.set(.18*lift+.48*spring,s*(.122+.16*duck),-.07*run);
      feet[j].position.x=ankle.x;feet[j].position.z=ankle.z+.048;feet[j].material.opacity=.75*(1-spring)*(1-.73*lift);
      const shoulder=V(s*.186,.359,0).applyMatrix4(chest.matrix);
      const target=V(s*(.358+.06*duck)+run*.062,height+.039+.095*lean+.34*spring+.093*duck+.27*hit,.296+.062*stride+.051*duck);
      if(endPlayer){
        // Draw back, drive the shoulder through the pitch, then follow across the body.
        target.set(s*.17,height+.19+.014*Math.sin(t*3),.371);
        target.lerp(j?V(.531,height+.60,-.292):V(-.21,height+.31,.61),charge);
        target.lerp(j?V(.14,height+.62,.54):V(-.39,height+.136,.075),release);
        target.lerp(j?V(-.146,height+.166,.501):V(-.445,height+.18,-.09),follow);
        target.lerp(V(s*.114,height+.36,.535),catching);
      }
      if(celebrate)target.lerp(V(.38*s,height+.83+.063*Math.cos(t*10),.12),celebrate);
      reach(arm,shoulder,target,V(s*.83,-1,-.54));
    }
  }
  pose({time:0});
  return {root,pose,hand};
}
