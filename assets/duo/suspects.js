import {TAU,sin,cos,rng} from '../probox3d/kit.js';
const hats=['Amber','Blue'],scarves=['Red','Green'],marks=['Moon','Star'];
export const names=['Breezy','Big Roy','Miss Pearl','Mr Tempo'];
export function evidence(code){
 return [hats[code&1]+' hat',scarves[(code>>1)&1]+' scarf',marks[code>>2]+' pin']
}
export function lineup(seed){
 const roll=rng(seed),answer=Math.floor(roll()*8),ids=[answer,answer^1,answer^2,answer^4];
 for(let j=3;j>0;j--){const i=Math.floor(roll()*(j+1));[ids[i],ids[j]]=[ids[j],ids[i]]}
 const who=ids.indexOf(answer),cards=document.getElementById('lineup');
 cards.replaceChildren();
 ids.forEach((id,index)=>{
  const b=document.createElement('button');
  b.innerHTML='<canvas width="300" height="270" aria-hidden="true"></canvas><b>'+names[index]+'</b><small>'+evidence(id).join(' · ')+'</small>';
  cards.append(b);poster(b.firstChild.getContext('2d'),index,id)
 });
 return {who,clues:evidence(answer),cards:[...cards.children]}
}
export function poster(c,index,code){
 const black='#281421',gold='#f8b82b',milk='#fff2be',hat=code&1?'#1e5fb4':'#ffae21',scarf=code&2?'#007554':'#d72c1e';
 const face=['#9c4f37','#653229','#bc6942','#84422f'][index];
 function poly(fill,...v){c.beginPath();for(let i=0;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);c.closePath();c.fillStyle=fill;c.fill()}
 function oval(x,y,w,h,fill,rot=0){c.beginPath();c.ellipse(x,y,w,h,rot,0,TAU);c.fillStyle=fill;c.fill()}
 oval(150,145,114,114,'#dc8d3d');
 poly(black,10,270,41,231,123,196,201,197,265,234,293,270);
 if(index===0||index===2)for(const i of [-1,1])for(let k=0;k<5;k++)oval(150+i*(69+k*5),158+k*9,25,37,black);
 for(const s of [-1,1])oval(150+72*s,142,12,20,face);
 poly(face,79,94,217,93,215,177,176,226,136,228,84,184);
 poly('#522635',82,115,132,130,108,177,140,225,84,184);
 for(const s of [-1,1]){
  const x=150+34*s;
  oval(x,140,18,7,milk);oval(x+2,139,7,7,black);oval(x+3,138,2,2,milk);
  oval(x,127,23,4,black,-s*.13);
  if(index===2||index===0)oval(150+s*76,162,5,8,gold);
  if(index===1)oval(x,144,30,20,black,-s*.1)
 }
 if(index===3||index===1)poly(black,89,167,109,183,155,176,186,181,215,163,206,204,170,232,132,231,95,199);
 poly('#42212b',154,141,140,168,163,166);
 oval(155,190,20,5,index===2?'#da3c2a':milk);
 poly(black,64,34,102,6,149,22,204,8,234,34,249,94,51,94);
 poly(hat,70,36,104,12,150,29,203,14,227,37,235,78,62,78);
 oval(150,90,148,28,black,-.045);oval(150,86,145,22,hat,-.045);
 oval(151,66,30,30,black);
 if(code&4){
  const pts=[];for(let j=0;j<10;j++){const a=j*TAU/10,r=j%2?11:24;pts.push(151+r*sin(a),66-r*cos(a))}poly(milk,...pts)
 }else{oval(151,66,21,21,milk);oval(161,61,18,18,black)}
 poly(scarf,61,213,150,229,236,199,211,242,150,267,81,246);
 for(let i=0;i<8;i++)oval(90+i*17,235+7*sin(i*.6),3,3,milk)
}
