import {PI,group,ell,rod,box,plane,label,batch} from '../probox3d/kit.js';

// Three open scarlet lobes, cream arils and glossy dark seeds.
export function breakfast(h,fruit){
 if(fruit==='Ackee'){
  const pod=group(h,0,.02,0);
  for(let i=0;i<3;i++){
   const lobe=group(pod);lobe.rotation.z=PI*2*i/3;
   ell(lobe,0,.235,-.06,.22,.28,.16,'#be2625',16);
   ell(lobe,0,.248,.008,.192,.235,.141,'#ff5225',16);
   ell(lobe,0,.22,.096,.143,.18,.124,'!#ffdf87',16);
   ell(lobe,0,.331,.188,.096,.113,.092,'#211526',16);
   ell(lobe,-.022,.374,.266,.016,.026,.014,'!#fff4d8');
  }
  rod(pod,[-.18,.42,-.14],[.07,.48,-.11],.03,'#513422');
  ell(pod,.207,.455,-.12,.181,.068,.04,'#66ad31').rotation.z=-.27;
 }else{
  ell(h,-.068,0,0,.344,.179,.11,'#ceb082');
  ell(h,-.078,.032,.018,.314,.143,.111,'!#fff3ce');
  for(const s of [-1,1])ell(h,.332,s*.086,0,.174,.082,.041,'#dca556').rotation.z=s*.65;
  for(let i=-2;i<=2;i++)rod(h,[i*.068-.024,-.089,.109],[i*.068+.011,.105,.123],.011,'#b98357');
  ell(h,-.258,.069,.125,.03,.03,.016,'#273439');
  h.rotation.z=.38;
 }
 plane(h,0,.895,0,1.69,.408,label(fruit.toUpperCase(),'#052f32','#ffed92',4,true))
}

export function roadside(scene,place,route){
 const boards={
 hills:['FRESH COW’S MILK','BEND DOWN MARKET','MANNISH WATER','ROAST YAM & SALT FISH','SOUP SATURDAY','DUTCH POT SUNDAY'],
 coast:['FISH & FESTIVAL','COLD JELLY','PEPPER SHRIMP','BAMMY & SPRAT','PAN CHICKEN','SKY JUICE'],
 kingston:['ONE AN READY!','BAG JUICE','WI DO KEYS','PATTY & COCO BREAD','DRESS BACK','LET OFF ONE!']
 };
 const panel=group(scene);
 boards[route].forEach((words,i)=>{
  const board=group(panel),side=i%2===0?-1:1;
  place(board,39+i*(route==='coast'?232:187),side*5.81,.1);board.rotateY(-side*.59);
  const face=group(board,0,1.58,0);
  face.rotation.z=(i%3-1)*.033;
  rod(board,[0,0,0],[0,2,0],.061,'#60412c');
  box(face,0,0,0,2.28,.62,.083,'#fff0b3');
  const colours=['#a32f21','#075651','#213150'];
  plane(face,0,0,.045,2.21,.558,label(words,colours[i%3],'#fff6c6',4,true));
 });
 batch(panel)
}
