/* Original Jamaican programme art. Shared drawing functions from the event press. */
(()=>{
'use strict';
const B='#151431',I='#0e1820',Y='#ffd331',O='#ff652d',P='#f53675',R='#d81840',T='#00c3ba',A='#8af3db',W='#fff2ca',V='#6235b9',L='#c4ec38',G='#006654',H='#1942b9';
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const num=n=>Number((+n).toFixed(2));
const rect=(x,y,w,h,c,rx=0)=>'<rect x="'+num(x)+'" y="'+num(y)+'" width="'+num(w)+'" height="'+num(h)+'" rx="'+rx+'" fill="'+c+'"/>';
const circ=(x,y,r,c)=>'<circle cx="'+num(x)+'" cy="'+num(y)+'" r="'+num(r)+'" fill="'+c+'"/>';
const path=(d,c,s='',w=1)=>'<path d="'+d+'" fill="'+(c||'none')+'"'+(s?' stroke="'+s+'" stroke-width="'+w+'"':'')+'/>';
const line=(d,s,w=1)=>path(d,null,s,w);
const at=(x,y,r,z,art)=>'<g transform="translate('+x+' '+y+') rotate('+num(r)+') scale('+num(z)+')">'+art+'</g>';
const glint=(x,y,s=1,c=W)=>at(x,y,0,s,path('M0 -12Q1 -1 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -1 0 -12',c));
const stars=(n,c=W)=>seq(n,i=>glint((i*57+17)%198,(i*i*17+29)%156,.23+(i%4)/7,i%3?c:Y));
const fan=(x,y,n,c)=>seq(n,i=>at(x,y,i*360/n,1,path('M0 0L-22 -320L22 -320Z',c)));
const hills=(y,c,g)=>at(0,y,0,1,path('M-5 15L24 -10 32 -6 45 -7 69 0 107 -18 145 -2 175 -13 205 2V180H-5Z',c)+path('M-5 20Q30 -1 70 20T155 14L212 2V180H-5Z',g));
const skyline=(y,c,w)=>seq(15,i=>{
const h=(i*17)%36+6;
return rect(i*14,y-h,16,h+60,c)+seq(Math.floor(h/8),k=>rect(i*14+3,y-h+3+7*k,3+k%2*3,3,w))
});
const cable=(y,amp,pal)=>line('M-10 '+y+'Q100 '+(y+amp*2)+' 210 '+y,B,4)+seq(11,i=>{
const dy=num(y+amp*(1-((i-5)/5.5)**2));
return rect(20*i-2,dy,4,6,B)+circ(20*i,dy+9,4.8,pal[i%pal.length])+circ(20*i-1,dy+7,1.6,W)
});
const frond=(c)=>path('M0 0Q26 -26 59 3Q39 -24 24 -8L32 -11L20 -6Q42 -13 66 13L52 4L57 10L41 3L45 9Q21 -1 0 4Z',c);
const palm=(x,y,d,s,c)=>at(x,y,d,s,path('M-7 180Q14 115 1 0L7 -1Q33 80 14 180Z',c)+seq(8,i=>at(2,2,i*42,1-i*.031,frond(c))));
const sound=(x,y,d,z,c)=>at(x,y,d,z,rect(-33,-48,66,104,I)+rect(-30,-45,60,98,c)+rect(-27,-42,54,92,B)+rect(-20,-35,40,18,c)+rect(-17,-32,34,12,I)+circ(0,15,26,c)+circ(0,15,24,I)+circ(0,15,19,B)+circ(0,15,10,c)+circ(0,15,7,I));
const album=(x,y,d,z,c)=>at(x,y,d,z,circ(0,0,70,I)+seq(5,i=>circ(0,0,63-i*6,'#494261')+circ(0,0,62-i*6,I))+path('M-12 -66L-49 -46 L-6 -8Z M11 65L48 47L5 8Z','#fff6d41d')+circ(0,0,26,c)+circ(0,0,5,I));
const river=(y,c)=>rect(0,y,210,200,c)+seq(18,i=>rect((i*i*34+9)%187,y+i*3,8+(i*11)%31,1+i%2,i%4?W:Y,1));
const print=(base,art)=>{
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="400" height="400"><defs><pattern width="3" height="3" patternUnits="userSpaceOnUse" id="grain" patternTransform="rotate(22)"><circle cx="1" cy="1" r=".58" fill="#27162a" opacity=".34"/><circle cx="2.4" cy="2.3" r=".46" fill="#fff6db" opacity=".29"/></pattern></defs>'+rect(0,0,200,200,base)+art+rect(0,0,200,200,'url(#grain)')+'</svg>';
  return svg;
};
const note=(x,y,d,s,c)=>at(x,y,d,s,line('M0 0V-39L29 -44V-6',c,5)+line('M0 -34L29 -39',c,8)+circ(-5,0,8,c)+circ(24,-6,8,c));
function fire(x,y,c,z){
 return at(x,y,0,z,seq(16,i=>at(0,0,i*22.5,1-(i%2)*.23,path('M-1 -14Q-11 -36 0 -60Q-5 -40 2 -14Z',c)+circ(1,-66,2,W)))+glint(0,0,.94,Y));
}
function deck(){
 return rect(-74,-56,148,112,I,9)+rect(-70,-52,140,104,W,4)+rect(-64,-46,128,92,'#71c5ce')+album(-12,-2,19,.6,P)+circ(52,-34,8,B)+line('M52 -34V10L25 29',I,5)+rect(20,23,13,11,Y)+rect(47,31,10,9,R)
}

// Local block prints for new calendar entries. No provider text goes into SVG.
const scenes={
 mask:c=>seq(11,i=>at(101,91,i*15-75,1,path('M0 11Q-28 -33 0 -86Q22 -52 0 11',[Y,T,P,W,O][i%5],B,2)+line('M0 -65V0',B,2)))+path('M12 78Q41 63 100 97Q160 63 188 78L170 135Q130 126 100 161Q65 127 30 135Z',Y,B,5)+[-1,1].map(d=>at(100,99,0,1,'<g transform="scale('+d+',1)">'+path('M13 9Q35 -14 64 -9Q51 19 13 9',B)+circ(23,23,4,P)+circ(41,20,4,T)+'</g>')).join('')+glint(98,95,1.2,I),
 drum:c=>at(98,99,14,.98,path('M-44 -46L-21 42H21L44 -46Z M-21 42L-38 80H38L21 42Z',O,B,5)+rect(-54,-51,108,34,B,7)+rect(-55,-63,110,25,W,11)+rect(-46,-58,92,14,Y,7)+seq(5,i=>line('M'+(-41+i*16)+' -31l'+(18-4*i)+' 62L'+(-25+16*i)+' -31',W,3))+rect(-28,27,56,14,G,5)+rect(-41,68,82,13,Y,4))+note(35,75,-8,.7,W)+note(153,56,18,.7,c),
 sunset:c=>rect(0,0,200,200,V)+seq(12,i=>rect(0,30+9*i,200,9,'rgb('+Math.min(255,129+i*19)+','+(41+7*i)+','+(159-i*9)+')'))+circ(94,100,65,Y)+seq(9,i=>rect(17,84+i*8,140,1+i*.39,O))+hills(110,I,B)+river(141,G)+palm(35,43,-14,1,I)+palm(189,101,14,.7,I)+glint(145,40,1.1),
 balloons:c=>seq(3,i=>at([53,151,93][i],[89,85,56][i],[-16,18,0][i],i===2?1.2:.97,line('M0 39Q-23 73 7 103T0 182',W,2)+path('M0 41C-35 23 -52 -38 0 -38S35 23 0 41L6 48H-6Z',[T,P,Y][i],B,3)+line('M-24 -9Q-22 -23 -8 -27',W,5)))+glint(120,76,1.3),
 ball:c=>at(103,104,-26,1,circ(0,0,72,W)+circ(0,0,71,W)+seq(5,i=>at(0,0,i*72,1,line('M0 -17V-66',I,4)+path('M0 -42L22 -55 15 -66 -9 -69 -19 -57Z',I)))+path('M0 -25L25 -8 15 22 -15 22 -24 -8Z',I))+glint(57,51,1.6),

 owl:c=>path('M48 160Q29 132 42 76L31 40 82 56Q110 49 126 57L169 36 156 79Q176 145 133 167Q83 183 48 160',c,B,5)+
   [71,129].map(x=>circ(x,92,31,W)+circ(x,92,22,B)+circ(x,96,13,Y)+circ(x-4,97,8,I)+circ(x-6,92,3,W)).join('')+path('M89 118L100 137 112 118Z',O)+seq(4,i=>line('M'+(62+i*19)+' 144l8 6 8 -7',B,3))+line('M-5 167Q100 185 210 156',I,12),
 parrot:c=>path('M112 27Q164 27 166 94Q145 146 105 217L15 196Q51 145 54 108Q44 26 112 27Z',c,B,4)+path('M27 195Q55 125 97 118L46 205',H)+path('M83 90Q99 38 149 58L156 101Q104 134 83 90',W)+circ(118,78,13,B)+circ(122,74,4,W)+path('M143 64Q193 72 173 121L155 98 126 100Z',Y,B,4)+path('M86 133Q126 128 138 114L85 209 43 212Z',G)+line('M79 163L108 144M70 184L103 162',A,6),
 butterfly:c=>at(102,102,-14,1,[1,-1].map(d=>'<g transform="scale('+d+' 1)">'+path('M4 4Q99 -132 80 -22L55 16Q78 73 40 67Q10 63 4 4Z',c,I,7)+path('M14 -5L65 -55 44 -11Z',Y)+circ(36,34,16,I)+circ(36,34,9,W)+circ(63,-14,6,W)+line('M0 -17Q2 -36 16 -45',I,4)+'</g>').join('')+rect(-6,-21,12,61,I,6)),
 turtle:c=>at(97,110,31,1,path('M-29 -44Q-114 -78 -64 -1L-33 -10M29 -44Q114 -78 64 -1L33 -10M-34 22L-61 57Q-52 73 -8 45M34 22L61 57Q52 73 8 45',A,I,4)+circ(0,-61,20,c)+circ(8,-70,4,I)+circ(-8,-70,4,I)+path('M0 61Q-67 39 -40 -31Q0 -82 40 -31Q67 39 0 61',G,B,4)+seq(6,i=>at(0,0,i*60,1,path('M-14 -21L-3 -41 14 -21Z',c)))+circ(0,0,20,Y)),
 book:c=>at(99,113,-9,1,path('M-84 -50H84V59H-84Z',c,B,5)+path('M-76 -59Q-42 -70 0 -43Q39 -70 76 -59V38Q47 26 0 53Q-42 26 -76 38Z',W,B,4)+line('M0 -43V51',B,3)+seq(5,i=>at(0,i*13,0,1,line('M-61 -39l46 11M14 -28l47 -11',B,3)))+path('M31 -57L31 2 40 -9 49 0V-61Z',R)),
 kite:c=>at(99,86,19,1,line('M0 65Q-44 90 -22 134',W,3)+path('M0 -68L63 -21 0 71 -63 -21Z',Y,B,5)+path('M0 69L63 -21H0V-67L-63 -21H0Z',c)+line('M0 -68V71M-63 -21H63',B,3)+seq(3,i=>at(-13-i*6,77+16*i,i*18,1,path('M-12 -8L12 8V-8L-12 8Z',P)))),
 camp:c=>path('M5 176L72 62 145 69 198 178Z',c,B,4)+path('M6 176L72 62 127 176Z',Y,B,4)+path('M40 175L72 94 94 175Z',B)+line('M76 54L2 181M67 53L133 187',W,3)+circ(162,145,12,Y)+path('M149 138Q167 105 171 145Z',O),
 ship:c=>river(143,T)+path('M12 127H186L157 164H55Z',B)+line('M96 16V140M44 45V138M148 49V132',I,5)+path('M92 30L44 113H92ZM101 33Q140 75 134 117H102ZM153 65L183 119H153Z',W)+path('M92 15l-41 8 41 9Z',c)+seq(5,i=>circ(66+i*18,143,4,Y)),
 polo:c=>at(102,99,-14,.92,path('M-60 75Q-25 37 -29 9Q-80 46 -71 1L-16 -53 -10 -84 16 -63Q71 -59 77 77Z',B,W,4)+path('M24 -50Q57 -16 48 58L80 69Q73 -33 24 -50',c)+line('M-52 -19L-26 9 22 -52',Y,5)+circ(-16,-29,5,W))+line('M125 182L172 31',W,6)+line('M150 24l46 14',Y,10)+circ(102,172,10,W),
 mic:c=>at(96,96,23,1,rect(-11,3,22,96,B,6)+rect(-34,-68,68,104,W,33)+rect(-28,-62,56,91,c,28)+seq(6,i=>rect(-23,-44+i*11,46,5,B,2))+line('M-43 -17V1A43 43 0 0 0 43 1V-17',I,9)+circ(0,57,9,Y)),
 brunch:c=>at(96,97,-18,1,circ(0,0,74,B)+circ(0,0,70,W)+circ(0,0,57,c)+seq(3,i=>at(-19,18-12*i,4,1,rect(-25,-9,60,24,'#933b2d',12)+rect(-25,-14,60,24,Y,12)))+path('M-16 -26Q10 -96 48 -22T2 19Q-37 9 -16 -26',W)+circ(12,-11,18,O)+circ(10,-13,14,Y)+seq(4,i=>circ(i*14-18,40-i*4,7,G))+circ(40,23,9,R)+circ(-38,-28,9,R)),
 shades:c=>at(99,105,-13,1,rect(-86,-28,172,17,c,3)+[-43,43].map(x=>at(x,0,0,1,rect(-39,-30,78,68,c,16)+rect(-32,-22,64,52,I,13)+path('M-29 15L5 -21H18L-23 22ZM-14 24L26 -19 30 -13 -6 25Z',W))).join('')+glint(63,-25,1.6)),
 mirror:c=>line('M100 -5V66',W,3)+circ(100,100,64,W)+seq(10,j=>seq(10,i=>{
   const x=i*12-54,y=j*12-54;
   return Math.hypot(x,y)<61?rect(100+x-5,100+y-5,11,11,[c,Y,V,T,B,W][(i*5+j*3+i*j)%6]):''
 }))+glint(150,58,1.9)+glint(62,138,1.6),
 records:c=>album(102,97,-22,1.09,c)+glint(62,36,1.5)+note(165,166,15,.75,Y),
 stereo:c=>sound(58,109,-7,1.17,c)+sound(141,109,7,1.17,Y)+note(96,61,16,.82,W),
 deck:c=>at(99,105,11,1.06,deck())+glint(44,48,1.3,c),
 tent:c=>rect(28,84,144,87,B)+rect(40,94,120,57,c)+seq(5,i=>rect(21+i*32,62,32,45,i%2?W:c,12))+path('M20 80L52 33H148L180 80Z',Y)+seq(3,i=>rect(46+40*i,119-i*7,25,35+i*7,[G,V,O][i],5))+rect(18,149,164,17,W)
};

const themes={
 Music:['stereo','records','deck','mic','drum'],Parties:['mirror','shades','deck','stereo','balloons','sunset'],
 Family:['owl','butterfly','kite','parrot','turtle'],Outdoors:['camp','ship','kite','turtle'],
 'Art & film':['book','butterfly','mic'],Stage:['mic','mirror','deck'],
 Sport:['ball','kite'],Expos:['tent'],'Food & drink':['brunch','tent'],More:['tent','kite','mirror']
};
const editions=[
 [/zoo lights.*20th/i,'parrot'],[/zoo lights.*21st/i,'turtle'],[/zoo lights.*22nd/i,'owl'],[/zoo lights.*23rd/i,'butterfly'],
 [/vinyl/i,'records'],[/lost in time/i,'mic'],[/wickie wackie/i,'stereo'],[/calabash|literary/i,'book'],
 [/polo/i,'polo'],[/pirate/i,'ship'],[/camp porti/i,'camp'],[/kite/i,'kite'],[/brunch/i,'brunch'],
 [/gin n juice/i,'deck'],[/^blanc:/i,'mirror'],[/climax/i,'shades'],[/golden hour/i,'sunset'],[/bacchanal/i,'drum'],
 [/birthday bash/i,'balloons'],[/carnival/i,'mask']
];
const inks=[[V,P,Y],[H,T,O],[R,O,W],[G,T,Y],[B,H,P],[P,O,Y],[H,V,L],[V,T,W],[G,A,P],[B,R,Y]];
const files=new Map();
window.calendarPrint=event=>{
 if(files.has(event.id))return files.get(event.id);
 const seed=parseInt(event.id.slice(-8),16);
 const pool=themes[event.kind]||themes.More;
 const key=editions.find(([pattern])=>pattern.test(event.title))?.[1]||pool[seed%pool.length];
 const [bg,lit,ink]=inks[(seed>>>6)%inks.length];
 const x=40+seed%116,sky=seed%6;
 const scenery=[
  ()=>circ(x,87,79,lit)+stars(12)+hills(126,I,G)+palm(24,39,-12,.88,B),
  ()=>fan(x,108,17,lit)+stars(9)+skyline(178,B,W),
  ()=>stars(18)+fire(46,55,lit,1)+fire(171,151,ink,.83)+cable(11,21,[P,T,Y]),
  ()=>rect(0,74,200,67,lit)+circ(x,95,60,Y)+hills(108,G,T)+river(151,H)+palm(179,32,10,.86,I),
  ()=>seq(9,i=>circ(x,91,180-i*18,i%2?bg:lit))+skyline(179,B,ink)+glint(19,19,1.2),
  ()=>stars(21)+hills(130,lit,I)+cable(2,15,[A,Y,P])+palm(190,56,28,.81,B)
 ];
 const subject=at(96+(seed%9),100,(seed>>>14)%13-6,.93,at(-100,-100,0,1,scenes[key](ink)));
 const art=scenery[sky]()+subject+glint(165,27,.9,W)+glint(32,141,.85,Y);
 const svg=print(bg,art);
 const out='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
 files.set(event.id,out);
 return out;
};
})();
