import {PI,group,ell,low,plane,round,box,cyl,rod,torus,ink,label,batch,sin,cos} from '../probox3d/kit.js';
export function stand(scene){
 const p=group(scene);
 for(let j=-6;j<=6;j++)box(p,j*.465,.354,2.04,.452,.134,1.57,j%2?'#b56c37':'#c9833e');
 for(let d of [-1,1]){
  rod(p,[d*2.42,-.06,1.42],[d*2.42,3.37,1.42],.079,'#9b582d');
  rod(p,[d*2.42,-.06,2.61],[d*2.42,.4,2.61],.079,'#9b582d')
 }
 for(let j=-3;j<=3;j++)box(p,j*.778,3.27,1.521,.785,.219,.875,j%2?'#ffe596':'#db3d26');
 plane(p,0,2.976,1.953,2.723,.47,label('RIVER BITES','#113c37','#ffec9b',6,true));
 const platters=[];
 for(let j=-1;j<=1;j++){
  const food=group(p,j*1.111,.454,2.134);
  platters.push(food);
  cyl(food,0,0,0,.479,.394,.067,'#fff4dc',24);
  torus(food,0,.038,0,.427,.019,'#1a8897').rotation.x=PI/2;
  if(j===-1){
   low(food,0,.326,0,.372,.376,.372,'#89b71b',1);
   cyl(food,0,.594,0,.226,.303,.167,'#f7e3ae',9);cyl(food,0,.678,0,.107,.106,.01,'#61391b',12);
   rod(food,[0,.676,0],[.081,.923,0],.019,'#ff4137');rod(food,[.081,.923,0],[.21,.975,0],.019,'#ff4137')
  }else if(!j){
   for(let k=0;k<5;k++){
    const piece=group(food,(k%3)*.157-.133,.134+Math.floor(k/3)*.14,.022);
    piece.rotation.y=.46;
    rod(piece,[0,0,-.336],[0,0,.32],.085,'#f4c456',.076,7);
    cyl(piece,0,0,.31,.065,.065,.039,'#fff2b1').rotation.x=PI/2;
    rod(piece,[0,0,-.07],[0,0,-.035],.087,'#a38838')
   }
  }else{
   for(let k=0;k<3;k++){
    const pouch=group(food,(k-1)*.167,.145+k*.126,0);
    pouch.rotation.y=.59-k*.633;
    round(pouch,0,0,0,.354,.181,.571,.039,k%2?'#446e22':'#6a9224');
    for(let d of [-1,1])box(pouch,0,.012,d*.104,.368,.185,.024,'#e9ba54')
   }
  }
  batch(food)
 }
 batch(p,platters);return {p,platters}
}
export function hoop(scene){
 const p=group(scene);
 torus(p,0,.082,0,.948,.084,'!#ffe047',32).rotation.x=PI/2;
 for(let i=0;i<8;i++)ell(p,.952*sin(i*PI/4),.085,.952*cos(i*PI/4),.094,.091,.091,'!#fff8bc',7);
 const token=group(p,0,.681,0);
 cyl(token,0,0,0,.432,.432,.104,'#e29316',20).rotation.x=PI/2;
 torus(token,0,0,.056,.041+ .348,.041,'!#ffdf33');
 plane(token,0,0,.066,.576,.626,ink('star',128,128,a=>{
  a.fillStyle='#fff3aa';a.beginPath();for(let j=0;j<10;j++){const r=j%2?28:62;a.lineTo(64+sin(j*PI/5)*r,64-cos(j*PI/5)*r)}a.fill()
 },true,true));
 batch(p,[token]);
 const rock=group(scene);
 low(rock,0,.124,0,.81,.599,.64,'#5a6159',1);
 low(rock,.13,.493,-.046,.531,.253,.448,'#8e9d54',1);
 low(rock,-.552,0,.22,.44,.39,.377,'#71837e');
 torus(rock,0,.011,0,.846,.022,'!#b2ffee').rotation.x=PI/2;
 batch(rock);return {p,token,rock}
}
