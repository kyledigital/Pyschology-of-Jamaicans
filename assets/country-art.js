// Original illustrations. No geography, traffic or weather is being measured here.
window.countryPrint = function(key, id) {
 const ink='#112f3d',cream='#fff1c7',gold='#ffbd43',red='#db513e',aqua='#48c6bf',blue='#236083';
 const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const r=(x,y,w,h,fill,rest='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${rest}/>`;
 const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const label=(x,y,t,size,c)=>`<text text-anchor="middle" x="${x}" y="${y}" font-family="Board,Impact,sans-serif" font-size="${size}" fill="${c}" letter-spacing="1">${t}</text>`;
 const palm=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})" fill="${ink}"><path d="M-9 4Q14-70 2-128Q24-66 3 4Z"/>
 ${rep(7,i=>`<path transform="translate(4 -124) rotate(${i*37-113})" d="M-2 2Q28-44 71-9L51-14L53-17L45-14L42-18L37-15Q15-14-2 2"/>`)}</g>`;
 const houses=rep(13,i=>`<g transform="translate(${i*55-13} ${174-Math.round(Math.sin(i*3)*13)})">${r(0,0,39,55,i%2?aqua:cream)}<path d="M-4 0L7-12H34L44 0Z" fill="${i%2?blue:red}"/>${r(8,7,7,9,ink)}${r(22,7,7,9,ink)}</g>`);
 const wheel=(x,y)=>dot(x,y,17,ink)+dot(x,y,8,cream)+dot(x,y,4,blue);
 const bus=`<g transform="translate(178 141)"><path d="M3 110V25Q4 9 27 8H228Q250 9 258 29L281 71V110Z" fill="${gold}" stroke="${ink}" stroke-width="5"/>
 ${rep(6,i=>r(13+i*34,21,29,39,ink))}<path d="M217 21H240L262 60H217Z" fill="${ink}"/>
 ${r(4,69,270,8,red)}${r(5,81,272,4,ink)}${r(264,88,15,9,cream)}
 ${wheel(51,109)}${wheel(231,109)}${label(137,100,'TOWN',15,ink)}</g>`;
 const goods=rep(4,i=>`<g transform="translate(${181+i*72} 225)">${rep(10,j=>dot((j%5)*12,Math.floor(j/5)*11-(j%2)*4,8,i===1?red:i===2?aqua:gold))}${r(-8,13,67,23,i%2?cream:red)}${r(-8,20,67,3,ink)}</g>`);
 const market=`${r(129,100,353,159,ink)}${r(141,107,326,146,red)}${r(160,104,278,145,ink)}
 ${r(166,48,264,65,ink)}${r(171,53,254,54,gold)}
 ${label(298,91,'CORNER   MARKET',35,ink)}
 ${rep(10,i=>`<path d="M${137+i*33} 110h33L${145+(i+1)*38-36} 158v13q-19 17-38 0v-13Z" stroke="${ink}" stroke-width="1" fill="${i%2?cream:red}"/>`)}
 ${rep(3,i=>r(172,192+i*10,58,4,aqua)+r(365,188+i*10,52,4,gold))}
 ${r(252,191,90,33,cream)}${label(297,215,'OPEN',23,ink)}${goods}`;
 const civic=`${r(133,116,333,131,cream)}${r(120,234,360,16,ink)}${r(104,250,392,13,ink)}
 ${rep(7,i=>r(150+i*46,136,25,98,blue)+r(151+i*46,136,8,98,ink))}
 <path d="M101 114L299 35L500 114Z" stroke="${ink}" stroke-width="6" fill="${gold}"/>${dot(299,83,17,ink)}${dot(299,83,12,cream)}
 ${r(118,121,368,9,ink)}`;
 const home=`${r(142,118,327,133,cream)}${r(362,119,107,132,aqua)}
 <path d="M105 137L231 46H399L509 136H334L226 72L135 137Z" fill="${red}" stroke="${ink}" stroke-width="6"/><path d="M135 135L228 70L335 135Z" fill="${gold}"/>
 ${r(169,158,62,62,ink)}${r(255,147,50,102,blue)}${r(378,159,66,46,ink)}
 ${rep(5,i=>r(174,163+i*11,52,6,aqua)+r(384,162+i*8,54,4,cream))}
 ${r(129,233,355,22,ink)}${rep(3,i=>r(237-i*10,235+9*i,84+20*i,8,gold))}
 ${rep(9,i=>r(340+i*16,202,6,39,cream))}${r(334,200,150,7,ink)}`;
 const centre=`${r(117,117,366,136,cream)}${r(106,109,389,13,red)}${rep(4,i=>r(134+i*89,142,63,81,aqua)+r(140+i*89,151,51,64,ink))}
 ${r(224,69,149,184,blue)}${r(217,61,164,13,ink)}${r(246,165,106,88,ink)}
 ${key==='services'?r(282,86,32,64,cream)+r(266,102,64,32,cream):label(298,130,'PATH',48,cream)}
 ${r(263,175,32,78,aqua)}${r(302,175,32,78,aqua)}`;
 const harbour=`${r(0,192,600,108,blue)}${rep(11,i=>r((i*219)%585,208+i*7,58,3,aqua))}
 <path d="M75 194H533L483 249H135Z" fill="${ink}"/><path d="M112 229H500L483 249H135Z" fill="${red}"/>
 ${r(137,114,77,78,cream)}${r(125,100,101,25,ink)}${r(149,69,25,31,red)}${rep(3,i=>r(135+i*30,105,18,12,aqua))}
 ${rep(9,i=>r(218+ i%4*70,166-Math.floor(i/4)*32,66,28,[red,aqua,gold][i%3]))}
 ${rep(12,i=>r(i*55,255+(i%3)*7,41,5,cream))}`;
 const flight=`<g transform="translate(295 103) rotate(-15)"><path d="M-130-9L-160-63H-131L-87-17H134Q186 5 135 13H36L-52 66H-90L-30 12H-121L-149 20L-158 14Z" stroke="${ink}" stroke-width="5" fill="${cream}"/><path d="M-125-9L-151-57H-137L-90-9Z" fill="${red}"/>${rep(13,i=>dot(-79+i*17,-2,4,ink))}<path d="M-158-20H-350M-172-8H-296" stroke="${cream}" stroke-width="3"/></g>`;
 const artwork={cost:market,government:civic,housing:home,welfare:centre,services:centre,work:bus,roads:bus,trade:harbour,migration:flight};
 const bg=['migration','trade','services','work'].includes(key)?'#85d8dd':'#ffbb69';
 return `<svg class="cr-art" aria-hidden="true" viewBox="0 0 600 300" preserveAspectRatio="xMidYMid slice">
 <defs><pattern id="${id}" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" fill="${ink}" opacity=".32"/></pattern></defs>
 ${r(0,0,600,300,bg)}${dot(442,93,72,cream)}
 <path d="M0 102Q25 92 41 102Q64 67 98 89Q132 81 165 102ZM409 74Q425 53 447 62Q481 28 519 60Q548 58 572 74Z" fill="${cream}" opacity=".8"/>
 <path d="M0 73L61 114L93 104L180 153L224 113L345 168L478 124L499 130L562 90L600 111V227H0Z" fill="${blue}"/>
 <path d="M0 125L115 148L206 198L418 196L538 136L600 113V251H0Z" fill="#155653"/>
 ${houses}${r(0,212,600,88,ink)}${r(0,224,600,42,blue)}
 ${rep(9,i=>r(i*82,281,52,4,cream))}
 ${palm(542,230,1.27)}${palm(40,239,.82)}${palm(89,222,1.16)}
 ${artwork[key]||civic}
 ${r(0,0,600,300,'url(#'+id+')')}
 </svg>`;
};
