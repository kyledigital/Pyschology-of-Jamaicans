// Original cut-paper scene. The buildings are illustrative, never a floor plan.
window.campusPrint=(p,travel,route)=>{
 const ink='#0b303e',blue='#286078',cream='#fff4d8',gold='#ffbc43',olive='#38786a',red='#d35338';
 const r=(x,y,w,h,color)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}"/>`;
 const a=(x,y,v,color)=>`<circle cx="${x}" cy="${y}" r="${v}" fill="${color}"/>`;
 const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const palm=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})" fill="${ink}">
 <path d="M6 5Q-20-93-4-178Q-11-105 22 5Z"/>
 ${rep(8,i=>`<path transform="translate(-4 -176) rotate(${-146+i*38})" d="M0 0Q39-49 101 5L77-3L72-10L67-6L55-11L48-18L44-13Q15-12 0 0"/>`)}</g>`;
 const wing=(x,y)=>`<g transform="translate(${x} ${y})">
 ${r(0,0,180,123,cream)}${r(0,63,180,6,blue)}
 <path d="M-16 2L19-26H173L194 2Z" fill="${p.tone}"/>
 ${rep(12,i=>`<g transform="translate(${8+i%6*28} ${12+Math.floor(i/6)*59})">
 ${r(0,0,20,41,ink)}${r(3,3,12,31,blue)}${r(0,13,20,3,gold)}</g>`)}
 </g>`;
 const wheel=x=>a(x,92,20,ink)+a(x,92,10,cream)+a(x,92,5,blue);
 const bus=`<g class="edu-bus"><path d="M3 92V13Q3 1 24 1H273L304 52V92Z" fill="${gold}" stroke="${ink}" stroke-width="5"/>
 ${rep(8,i=>r(10+i*28,15,24,34,ink)+r(12+i*28,17,20,20,blue))}
 ${r(235,13,25,69,ink)}<path d="M265 14h11l19 35h-30Z" fill="${ink}"/>
 ${r(4,56,228,8,red)}${r(4,66,228,3,ink)}${r(290,64,12,7,cream)}${wheel(48)}${wheel(246)}
 <text x="143" y="86" text-anchor="middle" fill="${ink}" font-size="16" font-family="Board,sans-serif" letter-spacing="1.6">${route||'SCHOOL DAY'}</text></g>`;
 const front=`${wing(76,126)}${wing(345,126)}
 ${r(211,92,178,163,cream)}${r(205,98,190,30,p.tone)}
 <path d="M185 98L300 35L415 98Z" fill="${p.tone}" stroke="${ink}" stroke-width="5"/>
 <path d="M211 90L300 43L389 90Z" fill="${gold}"/>
 ${a(300,70,15,ink)}${a(300,70,11,cream)}
 <path d="M300 63v7l7 2" fill="none" stroke-width="2" stroke="${ink}"/>
 <text x="300" y="120" fill="${cream}" text-anchor="middle" font-family="Board,sans-serif" font-size="20" letter-spacing="2">${p.sign}</text>
 ${rep(3,i=>`<path transform="translate(${226+i*52} 162)" fill="${ink}" d="M0 79V0A21 21 0 0 1 42 0V79Z"/>`)}
 ${rep(4,i=>r(211+i*52,130,11,109,gold))}
 ${rep(3,i=>r(208-i*12,236+8*i,184+i*24,7,i%2?blue:cream))}
 ${rep(5,i=>a(110+i*30,244,22-(i%2)*7,olive)+a(409+i*28,247,20,olive))}`;
 return `<svg class="edu-art" viewBox="0 0 600 305" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
 <defs><pattern id="eduInk" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".77" fill="#203544" opacity=".32"/></pattern></defs>
 ${r(0,0,600,305,travel?'#f9ba68':'#89d5d0') }
 ${a(436,94,67,travel?cream:'#ffcb57')}
 <path d="M20 65Q39 49 55 56Q84 19 119 58Q144 58 153 65ZM351 74Q367 61 396 65Q423 37 462 60Q483 54 525 74Z" fill="${cream}"/>
 <path d="M0 109L103 78L197 146L279 127L344 145L415 119L458 132L548 89L601 99V252H0Z" fill="${blue}"/>
 <path d="M0 155L143 127L258 184L431 143L534 161L600 109V267H0Z" fill="${olive}"/>
 ${r(0,249,600,56,ink)}${rep(9,i=>r(i*84,286,48,4,cream))}
 ${palm(50,260,.85)}${palm(550,263,1.1)}${palm(510,229,.6)}
 ${travel?`<g transform="translate(30 117) scale(.49)">${front}</g>
 <path d="M474 244V139" stroke="${ink}" stroke-width="6"/>${r(443,103,60,50,ink)}${r(454,112,38,24,gold)}${r(458,116,30,11,blue)}
 ${a(462,138,4,cream)}${a(484,138,4,cream)}
 <g transform="translate(105 136) scale(1.27)">${bus}</g>`:front}
 ${r(0,0,600,305,'url(#eduInk)')}</svg>`;
};
