// Original cut-paper street. Repeated elements keep each shop light enough for offline play.
(()=>{
const ink='#24182e',paper='#fff2c1',gold='#ffcb37',tom='#ed4d38',pink='#ff719d',deep='#116164',sky='#59ddcf',brown='#843737';
const rep=(n,make)=>Array.from({length:n},(_,i)=>make(i)).join('');
const g=(t,s,cl='',d=0)=>`<g transform="${t}"><g class="${cl}" style="animation-delay:${d}s">${s}</g></g>`;
const at=(x,y,s,c,d)=>g(`translate(${x} ${y})`,s,c,d);
const path=(d,f=ink,b=0)=>`<path d="${d}" fill="${f}" stroke="${ink}" stroke-width="${b}" stroke-linejoin="round"/>`;
const rect=(x,y,w,h,f,b=0,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${ink}" stroke-width="${b}"/>`;
const o=(x,y,r,f,b=0)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${ink}" stroke-width="${b}"/>`;
const line=(d,c,w=2)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
const text=(x,y,size,label,color,w=0)=>`<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="${color}" stroke="${ink}" stroke-width="${w}" paint-order="stroke" letter-spacing="-.02em">${label}</text>`;
const star=(x,y,s,f)=>g(`translate(${x} ${y}) scale(${s})`,path('M0-13 Q1-1 9 0 Q1 1 0 13 Q-1 1 -9 0 Q-1-1 0-13',f),'wink',-x/23);
const streaks=(x,y,f)=>at(x,y,line('M-5-5l-10-11 M-12 4l-12-1 M4-10l-1-12',f,4),'wink');
const cloud=path('M0 35 Q9 24 31 25 Q45-7 79 12 Q112-21 142 21 Q171 14 188 36 Z',paper);
const palm=path('M-23 400 Q31 133 -3 0 L6 6 Q48 145 9 400Z','#2e2543')+
 rep(8,i=>g(`rotate(${i*32-122}) scale(${.8+i%3*.14})`,path('M0 0 Q122-105 215 31 L175 11 L171 0 L169 9 L157 5 L147-12 L151 2 L126-4 L113-21 L118-5 L88-9 L73-19 L79-7 Q39-14 0 0',i%2?'#153e48':'#235761')+line('M0 0Q101-65 181 3','#30786b',3),'frond',-i*.76))+
 o(7,8,14,'#302638')+o(-9,21,11,'#302638');
const mountains=path('M0 480L0 222 55 204 89 210 172 263 255 251 309 278 333 275 425 328 470 320 570 353 615 364 800 341 845 310 903 310 990 281 1047 291 1213 187 1241 193 1270 180 1343 228 1466 177 1600 137V680H0Z','#56838e')+
path('M0 292L137 264 215 314 293 303 362 322 461 345 506 372 768 395 860 336 920 336 1067 316 1195 288 1283 260 1304 268 1360 232 1384 244 1410 235 1518 268 1600 192V680H0Z','#286069')+
rep(88,i=>{let x=i*19,y=341+Math.cos(x*.034)*18+Math.cos(x*.37)*10-Math.abs(x-800)*.04;return at(x,y,rect(0,0,20,20,['#db9277','#9ca281','#ffc78e','#88bca6'][i%4])+path('M-4 0L10 -6 24 0Z',i%2?brown:ink)+rect(6,4,6,6,'#306268'))})+
path('M0 308Q78 290 175 340Q382 297 606 415L1118 413Q1411 274 1600 297V900H0Z','#144b48')+
rep(55,i=>o(i*30,344+Math.sin(i)*7+68*Math.sin(i*.059),30+i%4*6,i%2?'#17685a':'#165850'));
const bird=line('M0 0Q12-6 23 6Q32-5 49-4',ink,3);
document.querySelector('.scenery').innerHTML=`<svg viewBox="0 0 1600 820" preserveAspectRatio="none">
${o(1250,212,132,'#ffdb7373')+o(1250,212,106,'#ffde6a')+rep(6,i=>rect(1139,210+i*16,222,3+i,'#e9c671'))}
<g opacity=".74">${[[-52,135],[198,215],[923,295],[1230,157],[1330,47],[376,84],[702,314]].map(([x,y],i)=>at(x,y,cloud,'drift',-i*7)).join('')}</g>
${mountains+at(0,140,bird+at(55,25,bird)+at(-40,45,bird),'soar',-6)+g('translate(48 73) scale(1.32)',palm)+g('translate(1547 90) scale(-1.27 1.35)',palm)+g('translate(218 218) scale(.72)',palm)+g('translate(1384 251) scale(-.74 .68)',palm)}
${line('M0 207Q365 410 767 321Q1180 408 1600 196',ink,3)+line('M0 235Q365 385 767 321Q1180 447 1600 242',ink,2)}
${rep(24,i=>{let t=i%12/12;return at(i<12?767*t:767+833*t,i<12?207+406*t-292*t*t:321+174*t-299*t*t,rect(-3,0,6,9,ink)+o(0,13,6,i%3?paper:tom,1),'wink',-i*.5)})}
</svg>`;
const lights=(n,x,y,step)=>rep(n,i=>at(x+i*step,y,o(0,0,3.2,paper),'wink',-i*.32));
const plank=(x,y,w,h,fill)=>rect(x,y,w,h,fill,4,3)+rep(Math.floor(h/13),i=>line(`M${x+2} ${y+12+i*13}h${w-4}`,'#29133245',1.5));
const wheel=at(0,0,o(0,0,23,ink)+o(0,0,14,paper)+o(0,0,10,brown)+rep(6,i=>g('rotate('+60*i+')',o(0,7,2,paper)))+o(0,0,4,ink));
const shade=(x,y,n,c1,c2)=>at(x,y,rep(n,i=>at(i*20,0,path('M0 0H20L24 23Q14 38 4 23Z',i%2?c1:c2,1.8)+path('M4 20H24V23Q14 38 4 23Z','#54223c44')))+line('M0 0H'+n*20,ink,3));
const bottle=(x,y,col)=>at(x,y,path('M0 0H5V8Q9 11 9 16V32H-4V16Q-4 11 0 8Z',col,2)+rect(-3,17,11,9,paper)+rect(-1,0,7,2,gold));
const steam=(x,y)=>rep(3,i=>at(x+i*15,y,line('M0 0C-17-18 11-14 4-33',paper,5),'steam',-.78*i));
const pastry=path('M-40 -14H40C40 34 -40 34 -40 -14',gold,4)+path('M-35 -7Q0 25 35-7Q0 42-35-7','#ea7526')+line('M-32-7Q0 32 32-7','#a34124',2)+line('M-17-5l6 6M-4-5l6 6M9-5l6 6',brown,3);
const cart=rect(14,126,227,143,'#ffb323',4,8)+path('M225 269V164H273L294 211L322 226V269Z',tom,4)+path('M235 175H268L286 214H235Z',sky,4)+path('M236 176L261 176 237 197Z',paper)+rect(18,153,200,17,tom)+rect(18,229,205,20,tom)+rect(35,171,163,56,ink,4)+rect(45,180,137,41,brown)+rep(6,i=>bottle(118+i*11,192,[deep,tom,gold][i%3]))+rep(3,i=>g(`translate(77 ${218-i*8})scale(.67 .38)`,pastry))+
rect(25,223,187,8,paper,3)+shade(16,145,10,tom,paper)+rect(237,225,22,5,ink)+rect(305,234,16,12,gold,3,4)+rect(4,256,326,13,paper,4,3)+at(64,269,wheel)+at(267,269,wheel)+text(164,246,17,'HOT • HOT • HOT',paper)+g('translate(116 111) rotate(-4)',rect(-107,-28,214,59,tom,4,6)+text(0,18,49,'PATTY DASH',paper,3))+
g('translate(113 52) rotate(-9) scale(1.36)',pastry,'float')+streaks(49,55,ink)+star(196,40,1.5,paper)+star(31,76,.8,paper);
const speaker=(x,y)=>at(x,y,rect(-34,0,68,132,'#613458',4,3)+rect(-29,5,58,122,ink)+[32,94].map((a,i)=>at(0,a,o(0,0,26,i?pink:gold)+o(0,0,23,'#41264b')+o(0,0,17,'#190f23')+o(0,0,9,'#754e74')+o(0,0,5,paper),'beat',-i*.05)).join(''));
const vinyl=at(0,0,o(0,0,53,ink,3)+rep(6,i=>o(0,0,45-i*4,i%2?'#251732':'#493053'))+path('M0 0L-49 -16Q-46 -33 -34 -38Z M0 0L49 16Q46 33 34 38Z','#fff5cf66')+o(0,0,19,tom)+o(0,0,14,gold)+o(0,0,4,ink),'spin');
const sound=plank(47,90,244,189,pink)+rect(74,120,185,157,ink)+rep(3,i=>rect(105+i*61,142,6,119,pink))+rect(115,154,100,72,'#784074')+rep(12,i=>rect(123+i*7,166,4,44,i%2?gold:tom))+at(165,184,vinyl)+rect(87,221,149,43,deep,4)+rect(91,221,139,8,sky)+rep(13,i=>at(114+i*8,255,rect(0,-6-(i*21)%17,5,6+(i*21)%17,i%2?pink:gold),'wave',-i*.31))+speaker(65,149)+speaker(265,149)+
path('M10 85L38 48H282L318 85V147H10Z',ink,3)+rect(15,57,299,80,deep,4)+rect(20,62,289,70,ink)+lights(19,29,69,15)+lights(19,29,124,15)+text(165,114,45,'RIDDIM RECALL',pink)+rect(19,138,291,9,gold,3)+
at(165,39,g('scale(.72)',vinyl))+streaks(116,33,ink)+star(237,29,1.4,paper)+star(80,45,1,gold)+at(226,24,text(22,0,31,'♪',ink),'float',-1);
const bone=(x,y,deg,full,cls)=>g(`translate(${x} ${y}) rotate(${deg})`,rect(3,4,40,78,ink,4,5)+rect(0,0,40,78,paper,4,5)+line('M2 39H38',ink,2)+o(20,39,3,gold,1)+rep(2,i=>at(0,i*39,(full?[[11,9],[29,9],[11,20],[29,20],[11,30],[29,30]]:[[11,10],[29,29],[20,20]]).map(([u,v])=>o(u,v,4,ink)).join(''))),cls);
const potPlant=(x,y)=>at(x,y,rep(7,i=>g('rotate('+(i-3)*20+')',path('M0 0 Q-22-32 -4-59 Q14-23 0 0','#1b9768',1.5),'wave',-i*.28))+path('M-20-1H20L14 32H-14Z',tom,3)+rect(-22,-2,44,8,paper,2));
const chair=rect(-17,-45,34,36,tom,3,5)+rep(3,i=>rect(-11+i*8,-41,4,20,paper))+rect(-20,-14,40,6,gold,2)+line('M-13 -9L-18 18M13 -9L18 18',ink,6);
const yard=plank(27,123,277,154,'#5ad8ad')+rect(66,153,205,119,deep,4)+rect(102,158,134,110,ink)+rep(2,i=>at(i?242:69,164,rep(8,j=>rect(0,10*j,24,6,sky))))+
path('M7 142L164 60L324 142Z',gold,4)+path('M0 134L166 55L329 134V147H0Z',deep,4)+rep(17,i=>line(`M${14+i*19} 139l${(8-i)*3} -${6+(8-Math.abs(8-i))*6}`,'#257674',7))+
bone(110,30,-17,true,'clack')+bone(177,5,15,false,'')+streaks(97,41,tom)+star(246,34,1.5,paper)+
rect(18,81,295,67,gold,4,4)+rect(23,86,285,57,deep)+text(165,133,50,'DOMINO YARD',paper)+rect(14,147,303,9,tom,3)+
rep(2,i=>at(i?280:35,155,rect(0,0,15,120,paper,3)+rect(6,2,5,117,gold)))+
rect(14,268,303,15,'#ce7043',3)+at(99,262,chair)+at(227,262,chair)+path('M123 228L208 274M208 228L123 274','none',8)+path('M130 207H200L220 229H110Z','#55d194',3)+rect(108,229,114,8,gold,3)+rep(5,i=>rect(140+10*i,213+(i%2)*6,11,6,paper,1,1))+at(130,185,text(35,10,18,'DOUBLE SIX',gold),'wink')+potPlant(37,252)+potPlant(283,252);
const pot=(x,y)=>at(x,y,path('M-37 0H37Q38 37 21 39H-21Q-38 39-37 0','#425064',4)+rect(-45,2,90,6,ink)+rect(-25,12,9,19,'#6d95a0',0,3)+at(0,0,path('M-40 0 Q0 -24 40 0Z',sky,3)+rect(-6,-19,12,6,ink,2,3),'rock'));
const lunch=plank(29,115,260,164,'#f45d40')+rect(48,135,220,95,ink)+rect(53,155,210,67,brown)+rep(5,i=>bottle(65+i*13,189,[sky,deep,tom][i%3]))+pot(183,181)+steam(166,164)+rect(37,218,240,14,gold,3)+rect(37,234,240,42,'#f27e38',3)+text(155,262,24,'COOKSHOP',ink)+
rect(15,102,285,23,deep,4)+shade(16,118,14,sky,paper)+g('translate(155 85) rotate(2)',rect(-130,-37,260,69,tom,4,5)+rect(-125,-31,250,57,'#fd673e',1)+text(0,17,53,'LUNCH RUSH',paper,4))+
pot(155,14)+steam(135,4)+star(75,27,1,paper)+streaks(95,27,gold)+star(226,21,1.6,paper)+
at(277,217,line('M-18 29L-24 63M18 29L24 63',ink,6)+rect(-31,-10,62,60,deep,4,16)+rect(-35,-7,70,8,ink,2)+rect(-29,29,58,6,gold)+text(0,22,16,'JERK',paper)+steam(-16,-12))+potPlant(34,250);
for(const [id,asset] of Object.entries({patty:cart,riddim:sound,domino:yard,lunch})){
 const a=document.getElementById(id);
 a.insertAdjacentHTML('afterbegin',`<svg viewBox="0 -4 330 320" aria-hidden="true" focusable="false"><ellipse cx="164" cy="281" rx="156" ry="13" fill="#641c304d"/>${asset}</svg>`)
}
const cab=path('M5 45V22L12 4H116L141 21L170 24L179 34V48H5Z','#fff9de',4)+
path('M11 21L16 8H42V21ZM47 8H81V21H47ZM87 8H114L131 21H87Z','#275167',2)+
line('M28 10L21 18M67 10L60 18M101 10L94 18','#7fc9d7',3)+
rect(66,-7,34,12,gold,2)+text(83,3,11,'TAXI',ink)+rect(7,26,163,8,'white')+
rep(27,i=>rect(10+i*6,26+i%2*4,6,4,ink))+rect(168,28,11,7,gold)+rect(4,24,7,10,tom)+rect(4,39,14,6,'#ae1637')+
text(91,45,10,'ROUTE TAXI',ink)+g('translate(38 48) scale(.58)',wheel,'spin')+g('translate(143 48) scale(.58)',wheel,'spin');
document.querySelector('.road').insertAdjacentHTML('afterbegin',`<svg viewBox="0 -10 187 75" aria-hidden="true">${cab}</svg>`);
})();
