import {T,group,mesh,box,cyl,ell,path,rod,soft,PI,rng} from '../probox3d/kit.js';

// The ridge is beyond the playable blocks. Two mirrored panoramas meet on the
// sides of the sky dome. Use world directions so panning never moves the hills.
export function skyline(scene,map){
 const sky=mesh(scene,new T.SphereGeometry(186,40,24),new T.ShaderMaterial({
  uniforms:{ridge:{value:map}},side:T.BackSide,depthWrite:false,
  vertexShader:`varying vec3 p;
   void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec3 p;
   uniform sampler2D ridge;
   void main(){
    vec3 v=normalize(p);
    float az=atan(v.x,max(.0001,abs(v.z)));
    float u=.43+az*.63;
    float h=asin(v.y)*2.35+.265;
    vec3 c=texture2D(ridge,vec2(1.-abs(1.-abs(u)),h)).rgb;
    c=mix(c,vec3(.15,.51,.78),smoothstep(.895,1.055,h));
    float light=max(0.,dot(v,normalize(vec3(-1.35,1.30,-.9))));
    gl_FragColor=vec4(c+vec3(1.,.65,.31)*(.11*pow(light,28.)+.87*pow(light,355.)),1.);
    #include <colorspace_fragment>
   }`
 }));
 sky.renderOrder=5;
}

// Surface relief, projecting sills, verandah, eaves, jalousies and galvanized
// roof are modelled separately so the small cast shadows follow the light.
export function houses(walls,grit){
 const finishes=['#8bc4b3','#e8aa50','#e38c71','#7da6c8','#efe5d0','#78b9ad'];
 const wall=new T.MeshStandardMaterial({map:walls,bumpMap:walls,bumpScale:.013,roughness:.9});
 const roof=new T.MeshStandardMaterial({map:grit,color:0x92a4a5,metalness:.17,roughness:.63,side:T.DoubleSide});
 const pipe='#d6d0b7',iron='#27332e',stone='#9c998a';
 function pot(g,x,y,z,r){
  cyl(g,x,y+.142,z,.179,.12,.275,'#954630',10);
  cyl(g,x,y+.259,z,.191,.19,.051,'#bd6946',12);
  cyl(g,x,y+.288,z,.16,.16,.012,'#331e0d',10);
  for(let k=0;k<13;k++){
   const a=r()*PI*2,d=.12+.21*r();
   const leaf=ell(g,x+Math.cos(a)*d*.59,y+.36+.19*r(),z+Math.sin(a)*d*.59,.047,.24,.019,['#254223','#3e7625','#81952e'][k%3],6);
   leaf.rotation.set(.76*Math.sin(a),0,-.86*Math.cos(a));
  }
 }
 return function house(i,upper=false){
  const g=group(),r=rng(199+i),base=.45,finish=finishes[i],tile=['#37695d','#794937','#964134','#245879','#626d63','#59544b'][i];
  const levels=upper?2:1,H=2.83;
  box(g,0,base/2,-1.79,6.46,base,6.22,stone);
  box(g,0,base-.036,.61,6.48,.096,1.57,'#d3c9b0');
  for(let j=0;j<3;j++)box(g,0,.08+.15*j,2.115-.31*j,2.22-.15*j,.164,.33,stone);
  for(let f=0;f<levels;f++){
   const y=base+H*f,ix=f?(i+3)%6:i;
   box(g,0,y+H/2,-2.48,6.37,H,4.952,finishes[ix]);
   const front=new T.PlaneGeometry(6.368,H,1,1),uv=front.attributes.uv;
   for(let j=0;j<uv.count;j++)uv.setXY(j,(ix%2+.008+.984*uv.getX(j))/2,(2-Math.floor(ix/2)+.012+.976*uv.getY(j))/3);
   mesh(g,front,wall,0,y+H/2,.003);
   for(const s of [-1,1]){
    const centre=s*(ix===2?2.05:2.024);
    box(g,centre,y+[.93,.842,.81,.82,.78,.74][ix],.061,1.774,.068,.148,ix===5?tile:pipe);
    box(g,s*3.155,y+1.413,.025,.096,2.826,.118,pipe);
    if(i!==5)for(const k of [1.63,3.02]){
     box(g,s*k,y+1.4,1.186,.136,H,.136,pipe);
     box(g,s*k,y+.276,1.186,.241,.553,.237,finish);
     box(g,s*k,y+.57,1.186,.275,.067,.263,pipe);
     box(g,s*k,y+2.67,1.186,.223,.275,.214,finish);
    }
    if(f||i%2===0){
     box(g,2.32*s,y+.854,1.193,1.4,.073,.126,pipe);
     for(let n=0;n<9;n++)box(g,s*(1.7+n*.15),y+.415,1.19,.049,.83,.056,pipe);
    }
   }
   if(f){
    box(g,0,y,1.04,6.57,.193,1.41,pipe);
    for(let k=-11;k<=11;k++)box(g,k*.14,y+.42,1.19,.05,.84,.06,pipe);
    box(g,0,y+.854,1.19,3.31,.077,.127,pipe);
   }
   if(i!==5)pot(g,-1.26,y,.76,r);
   if(!f&&i%2)pot(g,2.38,y,1.01,r);
   // Surface-mounted service pipe and incoming cable.
   cyl(g,2.953,y+1.42,.113,.022,.022,H,iron,6);
   if(!f)path(g,[[2.953,y+2.65,.11],[2.953,y+2.8,.48],[2.64,y+2.92,2.3],[2.49,y+3.99,4.3]],.012,iron,4);
  }
  const h=base+H*levels;
  box(g,0,h+.095,-1.78,6.87,.19,6.65,tile);
  for(const s of [-1,1]){
   const slope=mesh(g,new T.PlaneGeometry(7.06,3.97),roof,0,h+.54,-1.86+s*1.913);
   slope.rotation.x=-PI/2+s*.229;
   for(let k=-14;k<=14;k++)box(g,k*.247,h+.55,-1.86+s*1.913,.023,.042,3.977,tile).rotation.x=s*.229;
  }
  box(g,0,h+.985,-1.85,7.146,.069,.14,tile);
  box(g,0,h+.075,1.948,7.12,.16,.11,pipe);
  if(i===1||i===4){
   const x=-1.69;
   cyl(g,x,h+1.36,-2.66,.55,.55,1.09,'#283431',20);
   for(let k=-2;k<=2;k++)cyl(g,x,h+1.36+k*.217,-2.66,.567,.567,.031,'#495551',20);
   cyl(g,x,h+1.95,-2.66,.27,.27,.1,iron,16)
  }
  for(const s of [-1,1]){
   box(g,2.217*s,.403,3.304,3.064,.827,.196,finish);
   box(g,2.217*s,.836,3.304,3.084,.078,.226,pipe);
   for(const k of [.83,3.71]){
    box(g,s*k,.703,3.296,.228,1.434,.248,finish);
    box(g,s*k,1.445,3.296,.29,.086,.303,pipe)
   }
   for(let j=0;j<17;j++)rod(g,[s*(.99+.147*j),.87,3.29],[s*(.99+.147*j),1.192,3.29],.012,iron,.012,4);
   box(g,s*2.2,1.193,3.29,2.73,.037,.042,iron);
   soft(g,s*2.2,.007,3.395,4.13,1.08,.67);
  }
  for(let k=-5;k<=5;k++)box(g,k*.123,.607,3.308,.024,1.178,.031,iron);
  for(const y of [.11,.34,1.159])box(g,0,y,3.31,1.41,.04,.047,iron);
  return g;
 };
}
