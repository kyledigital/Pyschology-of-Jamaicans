// Cut-paper minibuses, route symbols and landscapes drawn in the card coordinate system.
const BusPrint = (() => {
 const ink='#151c18', gold='#ffca32', green='#00704b', cream='#fff5cf', aqua='#73d6c0', rust='#e9542f';
 const routes=[
  {name:'Green',symbol:'hills',body:green,accent:cream,sign:gold,places:['Newcastle','Irish Town','Gordon Town','Malvern','Mandeville','Holywell']},
  {name:'Gold',symbol:'sun',body:gold,accent:ink,sign:ink,places:['Treasure Beach','Oracabessa','Negril','Port Royal','Port Antonio','Ocho Rios']},
  {name:'Black',symbol:'town',body:ink,accent:cream,sign:gold,places:['Half Way Tree','Papine','Cross Roads','May Pen','Spanish Town','Kingston']}
 ];
 const svg=(w,h,s)=>`<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">${s}</svg>`;
 const path=(d,f=ink)=>`<path d="${d}" fill="${f}"/>`;
 const rect=(x,y,w,h,f,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
 const circle=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const group=(t,s)=>`<g transform="${t}">${s}</g>`;
 const text=(x,y,size,s,f=ink,w,fn='ANHead')=>`<text x="${x}" y="${y}" fill="${f}" font-family="${fn},sans-serif" font-weight="900" font-size="${size}" text-anchor="middle" ${w?`textLength="${w}" lengthAdjust="spacingAndGlyphs"`:''}>${s}</text>`;
 const symbol=(i,f)=>[
    path('M-12 8 -4-8 0-2 4-10 13 8ZM-2 1 2 7 4 7 0-1Z',f),
    repeat(8,j=>group('rotate('+45*j+')',rect(-1.25,-12,2.5,4,f)))+circle(0,0,6.6,f),
    path('M-11 8V-4H-6V8ZM-4 8V-11H3V8ZM5 8V-6H11V8Z',f)
 ][i];
 function bus(coat=gold, stripe=green){
  const wheel=(x,y,s=1)=>group(`translate(${x} ${y}) scale(${s})`,rect(-5,-9,11,17,ink,4)+`<ellipse cx="-4" cy="0" rx="6.4" ry="9.3" fill="#101715"/><ellipse cx="-4" cy="0" rx="3.7" ry="5.8" fill="${cream}"/><ellipse cx="-4" cy="0" rx="2.2" ry="3.65" fill="${ink}"/>`);
  return `<g stroke="${ink}" stroke-width="1.9" stroke-linejoin="round">
    <path fill="${coat}" d="M5 15Q6 7 12 7L52 2H86Q91 2 92 8L97 34V51Q98 56 93 56L45 58L4 48V26Z"/>
    <path fill="${cream}" d="M5 16Q6 7 12 7L52 2H86Q91 2 92 8L93 12L49 13Z"/>
    <path fill="${ink}" d="M50 15L90 14L94 33L48 33Z"/>
    <path fill="${ink}" d="M6 17L45 15L44 33L5 30Z"/>
    <path fill="none" d="M47 13L45 33V57M43 55L3 46M46 43H97"/>
    </g>`+
    path('M6 18L43 16L42 19L8 25ZM50 16L71 16L59 31L50 31ZM78 16H89L83 24H72Z','#4f817c')+
    path('M62 16H69L57 31H54ZM78 16H81L70 30H67Z','#aad9bb')+
    repeat(5,i=>path(`M${8+i*8} 15h1.6l-1 17h-1.7Z`,cream))+
    path('M5 33L44 36V44L5 39Z',stripe)+path('M4 42L44 47V49L4 44Z',cream)+
    rect(56,5,30,7,ink,1)+text(71,10.5,6,'JAMAICA',cream,23)+
    path('M46 36H97V41H46Z',stripe)+rect(61,43,23,8,ink,1)+repeat(3,i=>rect(63,44+i*2.3,19,.75,cream))+
    rect(46,49,52,6,ink,1.4)+rect(66,51,13,5,rust,1)+
    circle(54,44.5,5,ink)+circle(54,44.5,3.7,cream)+circle(91,44.5,5,ink)+circle(91,44.5,3.7,cream)+
    rect(41,20,4,9,ink,2)+rect(97,20,4,9,ink,2)+rect(95,25,5,1.7,ink)+
    wheel(14,47,.72)+wheel(38,55)+rect(83,54,11,9,ink,3);
 }
 function coaster(coat,stripe){
  return rect(21,44,11,18,ink,3)+rect(69,44,11,18,ink,3)+
   path('M18 54L21 12Q22 2 32 2H70Q79 2 79 12L83 54Z',ink)+
   path('M20 52L23 13Q23 4 33 4H70Q77 4 77 12L81 52Z',coat)+
   rect(26,8,48,8,ink,2)+text(50,14,7,'JAMAICA',cream,35)+
   path('M25 17H76L79 38H23Z',ink)+path('M27 19H47L34 31H25ZM54 19H74L75 21L62 34H53Z','#578987')+
   path('M26 21V19H41L26 29ZM55 20H63L55 29Z','#aed3b5')+
   rect(49,17,2,21,cream)+path('M34 35L42 27L43 28L37 35ZM60 35L67 26L68 27L64 35Z',ink)+
   rect(21,40,59,5,stripe)+rect(35,41,31,10,ink,2)+repeat(3,k=>rect(38,43+k*2.6,25,1,cream))+
   rect(16,51,69,6,ink,1)+rect(43,52,16,4,rust)+
   [27,74].map(x=>circle(x,46,5.7,ink)+circle(x,46,4,cream)+circle(x,46,2.4,gold)).join('')+
   rect(13,19,6,10,ink,2)+rect(82,19,6,10,ink,2)+rect(16,26,7,2,ink)+rect(78,26,7,2,ink)+
   repeat(3,j=>rect(37+j*10,1,6,2,gold,1));
 }
 function frond(f){
  return path('M0 0Q30-8 75 4Q36-11 0 0',f)+
   repeat(11,i=>group(`translate(${5+i*6} ${(i-5)**2/5-4}) scale(${1-i*.045} ${.65+Math.sin(i*.35)*.6})`,
      path('M0 0Q7-13 27-16Q13-12 5 0ZM0 0Q8 14 25 19Q12 11 7-1Z',f)));
 }
 function tree(x,y,s,flip=1){
  return group(`translate(${x} ${y}) scale(${flip*s} ${s})`,
    path('M-3 70Q-4 27 12 0H15Q1 28 3 70')+
    group('translate(13 0)',repeat(7,i=>group(`rotate(${-194+i*40}) scale(.4 .34)`,frond(ink)))) );
 }
 function town(n){
  return repeat(11,i=>{
   const y=14+(11*i+7*n)%23;
   return rect(i*11,y,11,53,i%2?'#b05637':ink)+rect(i*11,y-2,11,2,ink)+
    repeat(2,j=>repeat(3,k=>rect(i*11+2+j*4,y+3+7*k,2,3,(n+j+i+k)%2?cream:gold)));
  })+group(`translate(${n%2?69:22} 4)`,path('M-4 43V13H4V43ZM-7 13L0 0L7 13Z',ink)+circle(0,17,2.7,cream));
 }
 function scene(i,n){
  const x=32+(n*27)%58;
  const sky=[[aqua,'#ffc671','#8bb6b5'],['#ffb550','#88dccc','#fc8a65'],['#a991a2','#e97948','#d49054']][i][(n-1)%3];
  let art=rect(0,0,120,87,sky)+circle(x,20,15,cream)+repeat(4,k=>rect(k*27+3,(n*17+k*9)%25+6,11+5*(k%3),1.7,cream,1))+
   path(`M0 34L12 ${19+n} L19 26 L${x} 8 L94 33 L108 27 L120 32V63H0Z`,i===2?'#704535':'#317f70');
  if(i===0){
   art+=path(`M0 17L${x} 46L84 ${n+12}L120 40V65H0Z`,green)+path('M0 54L28 27 70 49 120 32V65H0Z',ink)+
    repeat(9,j=>group(`translate(${j*16%115} ${35+((j*9+n)%11)})`,rect(0,0,6,4,cream)+path('M-2 0L2-3H5L8 0Z',rust)));
  }
  if(i===1)art+=rect(0,32,120,27,'#148479')+repeat(15,j=>rect((n+j*13)%111,33+j*7%18,8,1.3,aqua))+
   group(`translate(${n%2?28:93} 34)`,path('M-7 2H8L4 5H-4ZM-1 0V-12L-7 0Z',cream))+
   path('M0 51Q38 43 120 48V68H0Z',cream);
  if(i===2)art+=town(n);
  art+=tree(n%2?6:116,13,.78,n%2?1:-1)+tree(n%2?113:8,25,.5,n%2?-1:1);
  art+=path('M0 57H120V87H0Z',ink)+path('M0 72L120 83V85L0 75Z',cream)+path('M0 66L40 70 39 72 0 68Z',gold);
  const liveries=[[gold,green],[cream,rust],[green,gold],[cream,green],[rust,gold],[gold,ink]];
  const paint=liveries[(n-1+i*2)%6];
  if(n%3===1)art+=group('translate(13 17) scale(.95)',coaster(...paint));
  if(n%3===2)art+=group('translate(18 19) scale(.86)',bus(...paint));
  if(n%3===0)art+=group('translate(101 14) scale(-.89 .89)',bus(...paint).replace(text(71,10.5,6,'JAMAICA',cream,23),repeat(5,k=>rect(60+k*5,7,3,3,gold))));
  return art;
 }
 function face(i,n){
  const r=routes[i];
  const corner=text(18,37,38,n,r.accent)+group('translate(42 24) scale(.88)',symbol(i,r.accent));
  return svg(132,188,rect(0,0,132,188,cream,9)+rect(4,4,124,180,r.body,6)+corner+group('translate(132 188) rotate(180)',corner)+
   text(90,28,14,n===6?'EXPRESS':r.symbol.toUpperCase(),r.sign,n===6?56:41)+
   group('translate(8 44) scale(.965)',scene(i,n))+
   rect(8,127,116,21,cream)+text(66,143.2,17.8,r.places[n-1].toUpperCase(),ink,Math.min(106,r.places[n-1].length*9))+
   repeat(10,j=>rect(11+j*6,158,2+j%2,14,r.sign)));
 }
 const back=svg(132,188,rect(0,0,132,188,cream,9)+rect(4,4,124,180,ink,6)+
  rect(9,9,114,170,gold,3)+rect(11,11,110,166,ink,2)+
  repeat(8,j=>group(`translate(15 ${15+21*j})`,path('M0 0L51 13L102 0V12L51 22L0 12Z',green)))+
  group('translate(66 94)',repeat(36,j=>group(`rotate(${j*10})`,path('M0-49L-3-18H3Z',gold)))+circle(0,0,32,gold))+
  group('translate(21 67) scale(.89)',bus(gold,green))+
  text(66,52,41,'LAST',cream,85)+text(66,158,42,'BUS',gold,80)+
  repeat(9,i=>rect(32+i*8,164,4,4,cream)));
 function avatar(i){
  let face=circle(27,27,27,i===1?gold:aqua);
  if(i===1)face+=circle(29,20,17,ink)+circle(16,17,11,ink)+circle(22,10,8,ink)+circle(40,19,9,ink)+circle(42,25,6,ink);
  face+=path('M6 56Q7 39 26 39T48 56Z',i===1?rust:ink)+rect(22,32,10,13,'#884024',4)+
   rect(15,12,24,28,i===1?'#994529':'#a7522d',11)+
   path('M14 23V13L20 8L38 13L41 24Q28 22 24 15Q20 22 14 23Z',ink)+
   circle(21,26,1.8,ink)+circle(33,26,1.8,ink)+
   path('M22 32Q27 34 32 32Q27 38 22 32Z',cream);
  if(i===1)face+=path('M10 19Q26 2 45 19Q33 0 19 9Z',rust)+circle(15,33,3,gold)+circle(39,33,3,gold)+
   path('M18 40L27 46L36 40L27 51Z',cream);
  else face+=path('M12 21L16 9Q26 3 37 9L41 21Z',green)+rect(6,18,36,4,ink,2)+rect(18,18,23,2,gold)+circle(25,13,3,gold)+path('M16 41L27 49L38 41L27 54Z',gold);
  return svg(54,54,face);
 }
 const deck=routes.map((r,i)=>r.places.map((p,n)=>face(i,n+1)));
 return {routes,face:card=>deck[card.i][card.n-1],back,avatar,brand:svg(111,71,group('translate(5 3)',bus())),leaf:svg(78,42,group('translate(1 20)',frond('#031912')))};
})();
