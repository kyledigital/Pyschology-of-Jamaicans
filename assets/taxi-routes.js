// The course values are fictional. Pins use rounded start-town coordinates
// from Jamaica Alive data/services.js, GeoNames CC BY 4.0.
// Coast adapted and simplified from Jamaica Alive data/map.js, geoBoundaries
// gbOpen JAM ADM1 (2011), Wambacher, © OpenStreetMap contributors.
// Attribution and licence links are available inside the map.
window.TaxiRoutes=(()=>{
 'use strict';
 const all=[
  ['kingston','Kingston','Half-Way Tree','Red Hills Road',2400,150,'Busy',1088,389],
  ['coast','North Coast','Montego Bay','Falmouth',3000,180,'Steady',372,109],
  ['hills','Manchester','Mandeville','Christiana',2700,200,'Light',635,371],
  ['west','West End','Savanna-la-Mar','Negril',3300,210,'Steady',235,263],
  ['east','Portland','Port Antonio','Boston Bay',2600,175,'Light',1311,287]
 ].map(([id,name,from,to,length,fare,traffic,x,y],i)=>({id,theme:id,name,from,to,length,fare,traffic,x,y,no:i+1}));
 const coast='M84,233 92,249 128,262 152,262 164,277 216,264 221,269 256,265 264,271 267,266 287,272 302,294 303,318 332,331 352,357 356,375 397,375 424,388 428,397 423,430 448,443 453,459 484,477 486,485 597,477 633,493 670,481 700,480 753,507 775,532 790,536 799,553 845,575 869,572 878,565 879,554 868,547 871,539 864,534 853,536 860,540 853,543 824,538 823,532 834,524 841,524 845,534 854,531 847,530 857,523 848,514 852,507 870,510 856,504 861,503 855,495 876,463 900,454 907,458 909,450 915,457 923,452 942,470 942,481 940,475 937,481 933,478 934,491 953,486 971,493 981,487 983,494 992,495 1018,479 1036,448 1026,451 1028,445 1039,447 1041,426 1063,409 1069,413 1065,403 1086,418 1129,417 1138,428 1089,432 1099,439 1068,428 1059,438 1073,434 1103,440 1115,431 1145,428 1171,433 1201,457 1212,475 1237,474 1261,488 1284,477 1343,469 1383,482 1386,468 1399,461 1395,474 1402,477 1450,462 1455,455 1478,457 1483,451 1471,436 1450,431 1452,412 1426,388 1427,378 1421,376 1426,367 1397,333 1397,322 1385,314 1384,302 1378,304 1359,290 1347,291 1349,287 1332,291 1329,284 1317,281 1317,288 1307,287 1292,270 1268,277 1257,270 1238,273 1218,253 1187,258 1165,235 1147,230 1138,236 1120,226 1104,232 1081,205 1085,196 1041,169 1030,169 1027,158 1032,148 1021,144 998,144 988,152 930,138 889,148 858,137 851,128 830,129 818,125 818,119 788,112 760,108 731,116 705,109 699,116 682,104 669,110 659,102 608,97 570,101 556,95 550,97 560,101 551,102 542,93 516,93 527,95 520,99 495,85 417,76 390,80 368,91 368,111 351,117 365,121 360,127 324,122 315,115 260,123 252,118 251,126 250,118 231,114 220,118 217,130 212,119 184,118 168,128 160,145 157,141 147,146 149,158 132,154 120,176 111,169 101,175 100,181 106,182 100,188 105,198 102,218 84,233Z';
 const repeat=(count,make)=>Array.from({length:count},(_,i)=>make(i)).join('');
 function island(){
  const stamp=(name,x,y,s=1)=>`<use href="#rt-${name}" transform="translate(${x} ${y}) scale(${s})"/>`;
  const trees=[[151,232,.68],[190,219,.87],[267,175,.73],[332,175,.8],[354,254,1.2],[442,324,1],[546,403,1.1],[536,432,1.21],[769,424,.9],[792,455,.82],[809,494,1],[779,337,1],[896,323,1],[989,362,.8],[1176,384,1.04],[1321,416,.87],[1374,435,.8],[927,205,.67],[951,212,.7]];
  const hills=[[304,239,.81],[363,255,1],[491,216,.91],[610,264,1.45],[565,289,1],[765,254,1.12],[853,273,1.06],[1228,358,1.16],[1150,336,1.34],[1095,324,1.04],[1282,388,1.1]];
  const houses=[[130,231],[276,243],[314,269],[405,158],[462,142],[567,380],[589,374],[665,407],[691,400],[775,157],[815,170],[958,426],[983,420],[1251,440],[1316,446],[1355,401]];
  return `<svg viewBox="0 0 1570 672" aria-hidden="true" focusable="false">
  <defs>
   <path id="rt-island" d="${coast}"/>
   <clipPath id="rt-clip"><use href="#rt-island"/></clipPath>
   <pattern id="rt-wave" width="153" height="92" patternUnits="userSpaceOnUse">
    <path d="M21 29q17 14 35 0q18 14 35 0M72 76h43" fill="none" stroke="#fffbcd" opacity=".55" stroke-width="5" stroke-linecap="round"/>
   </pattern>
   <g id="rt-hill">
    <path d="M-82 0L-17-80 -5-96 0-96 71-9 104 12 -2 2 -60 13Z" fill="#317750"/>
    <path d="M-82 0L-17-80 -5-96 -12-47 -33-37 -28-33 -57-7Z" fill="#c2d958"/>
    <path d="M-5-96 26-47 35-46 55-28 48-28 80 5 10-28 15-35 -2-69Z" fill="#185957"/>
   </g>
   <g id="rt-tree">
    <path d="M-22 1L9 6 38 4 17-6 -17-7" fill="#397455"/>
    <path d="M1 0Q-3-31 6-59" stroke="#61383e" fill="none" stroke-width="8"/>
    <path fill="#136557" d="M5-52Q-31-58-28-20Q-18-39 5-43Q34-45 31-19Q53-50 13-54Q42-68 52-44Q50-81 10-62Q29-90 52-75Q28-103 7-68Q-5-94-32-78Q-11-81 0-59Q-31-80-42-42Q-33-60 5-52Z"/>
   </g>
   <g id="rt-house">
    <path d="M-12 0H21L7-11H-9Z" fill="#286646"/>
    <path d="M-12-16H12V0H-12Z" fill="#ffe4ad"/>
    <path d="M2-16H12V0H2Z" fill="#b96938"/>
    <path d="M-17-14L-8-26H5L17-14Z" fill="#b94232"/>
    <path d="M-8-11H-2V0H-8Z" fill="#283146"/>
   </g>
   <g id="rt-boat">
    <path d="M-57-19L54-19 34 3H-28Z" fill="#301e37"/>
    <path d="M0-112V-27H-50Z" fill="#fff9d1"/><path d="M8-87V-27H49Z" fill="#ee5233"/>
    <path d="M-73 11q18 8 34 0t34 0t34 0t34 0" fill="none" stroke="#fff8c4" stroke-width="6"/>
   </g>
  </defs>
  <path fill="url(#rt-wave)" d="M0 0H1570V672H0Z"/>
  <g class="rt-boat">${stamp('boat',1283,155,.87)}${stamp('boat',434,564,.68)}</g>
  <g stroke-linejoin="round" stroke-linecap="round" fill="#87b84a">
   <use href="#rt-island" stroke="#87eacc" stroke-width="68"/>
   <use href="#rt-island" stroke="#215164" stroke-width="26" y="13"/>
   <use href="#rt-island" stroke="#252338" stroke-width="22"/>
   <use href="#rt-island" stroke="#ffe096" stroke-width="15" paint-order="stroke fill"/>
  </g>
  <g clip-path="url(#rt-clip)">
   <path fill="#c1cf5a" d="M75 171Q219 267 315 231T555 392Q602 406 645 301T835 211T1192 233Q1181 190 929 113T249 101Z"/>
   <path fill="#489d5a" d="M342 316Q395 195 487 226T772 218T1096 254T1430 389Q1334 459 1115 365T827 369T623 417T342 316Z"/>
   <path fill="#bed056" d="M421 431Q572 382 710 419T957 375T1199 427L1232 504 693 571 450 496Z"/>
   <path fill="none" d="M482 225Q417 271 433 301T413 392M808 255Q866 273 822 343T796 409T848 536M1119 277Q1055 274 1063 243T1110 197" stroke="#8cdabd" stroke-width="11"/>
   ${hills.map(a=>stamp('hill',...a)).join('')}
   ${trees.map(a=>stamp('tree',...a)).join('')}
   ${houses.map(([x,y])=>stamp('house',x,y,.87)).join('')}
   ${repeat(6,i=>`<g transform="translate(${999+i*23} 408)"><path d="M0 0v-${38+i*7}h23V0" fill="${i%2?'#ffdb8a':'#ffe7bc'}"/><path d="M16 0v-${38+i*7}h7V0" fill="#965142"/><path d="M4-4v-${29+i*7}" stroke="#364658" stroke-width="8" stroke-dasharray="6 4"/></g>`)}
  </g>
  <g transform="translate(1454 114)" fill="#211631">
   <circle r="50" stroke="#211631" stroke-width="5" fill="none"/>
   <path d="M0-61L14-12 72 0 12 14 0 71 -12 14 -72 0 -14-12Z"/><path fill="#ffecb5" d="M0-61V0L14-12ZM0 71V0L-12 14ZM72 0H0L12 14ZM-72 0H0L-14-12Z"/>
   <text text-anchor="middle" y="-65" font-family="ANHead" font-weight="900" font-size="40">N</text>
  </g>
  <g transform="translate(68 538) rotate(-7)" fill="#211631" font-family="ANHead" font-weight="900">
   <text y="0" font-size="96" stroke="#211631" stroke-width="2">JAMAICA</text>
   <path d="M0 17Q128 4 297 14L0 27Z" fill="#f44c2d"/>
  </g></svg>`
 }
 let dlg,chosen,choose,invoker;
 const distance=r=>(r.length/1000).toFixed(1)+' km';
 function build(){
  dlg=document.createElement('dialog');
  dlg.id='route-book';dlg.setAttribute('aria-labelledby','rt-title');
  dlg.innerHTML=`<div class="rt-inner">
   <div class="rt-head"><h2 id="rt-title">Choose a <em>route</em></h2><button type="button" class="rt-back">Back</button></div>
   <div class="rt-grid">
    <div class="rt-land">
     <div class="rt-sea" role="group" aria-label="Starting towns">
      ${island()}
      ${all.map(r=>`<button class="rt-pin" data-trip="${r.id}" aria-label="Route ${r.no} from ${r.from}" style="left:${100*r.x/1570}%;top:${100*r.y/672}%"><span>${r.no}</span></button>`).join('')}
     </div>
     <div class="rt-note" role="status" aria-atomic="true"></div>
    </div>
    <div class="rt-runs" role="group" aria-label="Race routes">
     <div class="rt-key"><span>Start town and finish</span><span>Day fare</span></div>
     ${all.map(r=>`<button class="rt-row" type="button" data-trip="${r.id}"><i>${r.no}</i><span><b>${r.name}</b><small>${r.from} to ${r.to}</small></span><span>J$${r.fare}<small>${distance(r)}</small></span></button>`).join('')}
    </div>
   </div>
   <div class="rt-foot">
    <div>Rush hour adds J$50 per rider.<small>Fictional fares, distances and traffic.</small></div>
    <button type="button" class="rt-set">Set route</button>
   </div>
   <details class="rt-attr"><summary>Map credits</summary>
    <p>Starting towns from <a href="https://www.geonames.org/">GeoNames</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>). Simplified Jamaica Alive coastline via <a href="https://www.geoboundaries.org/">geoBoundaries gbOpen JAM ADM1</a> (2011), Wambacher, © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> (<a href="https://creativecommons.org/licenses/by-sa/2.0/">CC BY-SA 2.0</a>, <a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL</a>). Scenery is illustrative.</p>
   </details>
  </div>`;
  document.body.append(dlg);
  dlg.addEventListener('keydown',e=>{
   e.stopPropagation();
   if(e.altKey||e.ctrlKey||e.metaKey)return;
   const trip=e.target.closest('[data-trip]');
   let idx;
   if(/^[1-5]$/.test(e.key))idx=Number(e.key)-1;
   else if(trip){
    const pos=all.findIndex(r=>r.id===trip.dataset.trip);
    const steps={ArrowDown:1,ArrowUp:-1,ArrowRight:1,ArrowLeft:-1,Home:-pos,End:all.length-1-pos};
    if(Object.hasOwn(steps,e.key))idx=(pos+steps[e.key]+all.length)%all.length
   }
   if(idx!==undefined){
    e.preventDefault();
    select(all[idx].id);
    dlg.querySelectorAll(trip?.classList.contains('rt-pin')?'.rt-pin':'.rt-row')[idx].focus()
   }
  });
  dlg.addEventListener('click',e=>{
   const item=e.target.closest('[data-trip]');
   if(item){select(item.dataset.trip);return}
   if(e.target.closest('.rt-set')){
    const apply=choose;
    dismiss();
    apply(chosen);
   }else if(e.target===dlg||e.target.closest('.rt-back'))dismiss()
  });
  dlg.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
 }
 function select(id){
  chosen=all.find(r=>r.id===id)||all[0];
  for(const b of dlg.querySelectorAll('[data-trip]'))b.setAttribute('aria-pressed',String(b.dataset.trip===chosen.id));
  dlg.querySelector('.rt-note').innerHTML=`<strong>${chosen.name}</strong><span>${chosen.traffic} traffic · ${chosen.id==='kingston'?2:3} speed checks</span>`;
 }
 function dismiss(){
  dlg.close();
  invoker?.focus({preventScroll:true})
 }
 function open(selectedId,onChoose){
  if(!dlg)build();
  choose=onChoose;invoker=document.activeElement;
  dlg.querySelector('details').open=false;
  select(selectedId);
  dlg.showModal();
  dlg.querySelector('.rt-row[aria-pressed=true]').focus({preventScroll:true});
  dlg.scrollTop=0
 }
 return {all,open}
})();
