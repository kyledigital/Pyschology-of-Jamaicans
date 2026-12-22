// Only an integer for one of 4 × 4 × 100 presets crosses the room channel.
export const validLook=n=>Number.isInteger(n)&&n>=0&&n<1600;
export const encodeLook=(driver,paint,number)=>driver*400+paint*100+number;
export const decodeLook=code=>{
 const v=validLook(code)?code:7;
 return {driver:Math.floor(v/400),paint:Math.floor(v/100)%4,number:v%100}
};
export const drivers=[
 ['Rohan','Pepper','#ffd44d','Mandeville','Late brakes. Plenty pepper.'],
 ['Nia','Breeze','#50f2d2','Port Antonio','Sea breeze in the straights.'],
 ['Lennox','Big Juice','#ff813e','May Pen','Oranges aboard. No empty crates.'],
 ['Zuri','Flash','#fd76ab','Kingston','Catch mi at the finish.']
];
export const paints=[
 ['Yard Gold','#086650','#ffcc37'],
 ['Scotch Bonnet','#d73620','#ffad22'],
 ['Blue Mahoe','#154caa','#36e7cf'],
 ['Star Apple','#702593','#ff70af']
];
export function readLook(){
 try{
  const raw=localStorage.getItem('lj-handcart-look');
  if(raw!==null&&validLook(+raw))return +raw;
 }catch{}
 return 7;
}
export function showLook(code){
 const {driver,paint,number}=decodeLook(code);
 return drivers[driver][0]+' · '+paints[paint][0]+' · #'+String(number).padStart(2,'0')
}
