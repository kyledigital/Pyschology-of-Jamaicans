// Original cut-paper shapes, all drawn for the preview.
window.islandArt=(()=>{
 const rep=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
 const gold='#ffce59',rust='#c04d2f',dark='#182b29',leaf='#92bd69',cream='#ffefbe';
 const path=(d,fill=dark,stroke='none',w=2)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
 const group=(tr,v)=>`<g transform="${tr}">${v}</g>`;
 const disc=(x,y,r,c,h=r)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" fill="${c}"/>`;
 const line=(d,c,w=3)=>path(d,'none',c,w);
 const rope=(d)=>line(d,dark,8)+line(d,cream,4);
 const stalk=(d)=>line(d,dark,12)+line(d,leaf,7);
 const leafArt=path('M0 0Q-65 -21 -133 -85Q-56 -91 0 0','#368357',dark,3)+path('M0 0Q-65 -21 -133 -85Z',leaf)+line('M-15 -15L-113 -72',dark,2);
 const items={
  griddle:disc(200,199,152,dark,35)+path('M49 130v25a151 59 0 0 0 302 0v-25Z','#9e4026',dark,5)+
    disc(200,131,152,dark,63)+disc(200,131,147,'#dd7341',59)+disc(200,131,129,'#ffc376',50)+disc(200,134,120,'#a94d2c',45)+
    rep(90,i=>disc(200+108*Math.cos(i*9)*Math.sqrt(i/90),133+39*Math.sin(i*9)*Math.sqrt(i/90),1+i%4,i%3?'#763829':'#df7144',1.6))+
    line('M71 167Q185 239 328 170','#612a23',4),
  pot:disc(197,226,107,dark,13)+path('M144 70Q138 94 109 109C53 143 109 209 161 223H235Q344 175 297 117Q253 92 251 70Z','#d66a38',dark,5)+path('M107 116Q76 181 181 222H157Q70 175 107 116M269 103Q349 146 231 221H212Q293 171 269 103','#863829')+
    line('M98 140Q200 181 308 137M104 168Q207 209 301 164','#783628',5)+
    disc(198,69,65,dark,21)+disc(198,68,59,'#ffb365',17)+disc(198,69,53,'#602c25',11)+line('M143 110Q122 119 119 135','#ffbf76',9),
  hammock:rope('M10 27L101 129M11 27L77 154M389 29L311 129M389 29L319 155')+
    path('M16 34Q184 233 386 33Q214 346 16 34','#f3a74a',dark,5)+
    rep(12,i=>line(`M${18+i*31} ${38+30*i-2.54*i*i} q-20 28 4 43`,'#fbe4aa',3))+
    path('M15 33Q184 263 386 33Q226 387 15 33',cream,dark,5)+line('M43 69Q211 313 354 83','#91382b',8),
  canoe:disc(198,201,157,'#195457',10)+path('M15 81Q186 180 389 74L337 163Q210 228 64 166Z','#b45930',dark,5)+
    path('M16 81Q185 102 389 74Q209 190 16 81','#efac5c',dark,4)+path('M45 91Q218 108 356 87Q208 167 45 91','#462721')+line('M51 123Q201 193 360 118','#ffbc5c',4)+line('M82 162Q221 214 332 152','#712d1a',6),
  horn:group('rotate(-13 200 113)',path('M64 55C121 200 247 193 367 92Q209 294 44 159Z','#e49b4b',dark,5)+path('M64 60Q140 241 367 92Q133 278 47 118',cream)+disc(53,107,25,dark,56)+disc(53,107,20,'#d58947',47)+disc(54,107,15,'#472b22',40)+disc(149,156,12,dark,6)+line('M80 92Q70 149 65 169M95 111Q98 133 82 179','#8a3c24',4)),
  cerasee:stalk('M180 268Q150 167 256 72')+rep(6,i=>group(`translate(${190+i*6} ${191-i*21}) rotate(${i%2?-30:100}) scale(.78)`,path('M0 0Q-39 19 -73 -14L-52 -22L-109 -41L-87 -57L-117 -105L-64 -81L-49 -103L-19 -57L-10 -87Q24 -41 0 0',i%3?leaf:'#378557',dark,3)+line('M0 0L-91 -81M-36 -32L-41 -67M-36 -32L-76 -29',dark,2)))+line('M250 87q46 11 38 -39t-27 0t12 -6',leaf,3)+rep(6,i=>group('translate(267 120) rotate('+i*60+')',disc(10,1,15,gold,8))),
  grass:rep(21,i=>group(`translate(${187+i*1.6} 223) rotate(${-36+3.6*i}) scale(${i%2?-1:1} ${.81+(i%7)*.043})`,path('M-7 0Q-47 -159 65 -202Q-29 -148 7 0Z',[leaf,'#c7d35e','#23865c','#418e48'][i%4],dark,2)))+line('M164 205L245 193M171 194L234 205','#e5a352',5),
  ginger:group('rotate(-31 200 160)',path('M91 146Q54 119 82 97Q110 85 137 110L146 119L142 70Q147 29 181 48L196 128L222 136Q208 21 260 42L273 125Q322 92 336 129T280 166L248 173Q243 239 204 212L196 183L170 185Q165 231 130 208L125 180Q54 198 91 146Z','#c08039',dark,5)+path('M88 145L127 130L158 151L184 140L244 154L302 130L235 162L154 166Z',gold)+rep(5,i=>line(`M${105+i*40} 129q-18 34 8 54`,'#8e4f29',4))+disc(163,56,19,gold,11)+disc(241,56,20,gold,12)),
  boat:line('M193 196V31M106 185V70M290 186V80',dark,6)+path('M194 28l49 10 -49 8',rust)+path('M113 85Q43 106 92 164L142 155Q102 116 113 85M159 62Q123 115 156 156L248 152Q214 111 237 62ZM269 88Q245 137 264 153L326 159L311 84Z',cream,dark,4)+path('M31 156L116 173L312 169L356 145L325 215H94Z','#7b3524',dark,5)+line('M69 180L330 188',gold,5)+rep(6,i=>disc(115+i*34,198,5,dark))+line('M49 221q75 6 110 0t97 0t116 -3',cream,7),
  mound:disc(200,204,152,dark,24)+path('M51 207Q169 54 349 207Z','#ad552c',dark,4)+path('M60 203Q140 84 288 170Q126 150 196 207Z','#ee9345')+stalk('M196 154L194 71')+group('translate(194 100)',leafArt)+group('translate(195 99) scale(-1 .75)',leafArt)+group('translate(190 119) rotate(-35) scale(.79)',leafArt)
 };
 const svg=(name,view='0 0 400 260')=>`<svg aria-hidden="true" viewBox="${view}">${items[name]}</svg>`;
 return {svg,rep,path,disc,line,group};
})();
