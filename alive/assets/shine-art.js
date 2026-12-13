// Original screen-print illustrations. The landmarks evoke a district, not an exact street view.
window.shineArt=(()=>{
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const pane='M168 40 Q460 21 752 40 Q782 42 797 77 L880 282 Q893 320 857 322 Q460 345 63 322 Q27 320 40 282 L123 77 Q138 42 168 40Z';
 const frame='#21182e';
 const colours=[
  ['#36b4c4','#ffe2a5','#8e8193','#406479','#1f5b52','#388863','#87aa51','#fff29c','#f78a4d'],
  ['#5797cc','#ffc77c','#ae7e86','#794664','#205459','#427c56','#85a953','#fff5b2','#52b2c7'],
  ['#623e82','#ff9277','#b65d82','#683964','#302943','#34635c','#6d8c5c','#ffcb61','#ce4142']
 ];
 function scenery(n){
  const [sky,haze,far,near,shadow,leaf,sunleaf,sun]=colours[n];
  const palm=(x,y,s,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">
   <path d="M-8 240Q31 133 0 0Q46 135 9 240Z" fill="#553440" stroke="#372335" stroke-width="5"/>
   <path d="M-6 234Q30 134 0 0" fill="none" stroke="#bb7151" stroke-width="5" stroke-dasharray="8 5"/>
   ${[-1,1].map(d=>`<g transform="scale(${d} 1)">${[40,0,-41,-81].map((a,i)=>`<path transform="rotate(${a}) scale(${1-i*.095})" fill="${[shadow,leaf,sunleaf,leaf][i]}" stroke="${shadow}" stroke-width="2" d="M0 0Q72 -78 149 -2C123 -14 113 -13 103 -10L103 -19L91 -8L89 -17L78 -6L76 -16L66 -3L64 -13L50 -1L48 -9L37 1Q13 -2 0 5Z"/>`).join('')}</g>`).join('')}
   <circle r="9" fill="${shadow}"/></g>`;
  const trees=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">
   <path d="M-13 124L-8 43 -64 0 -4 28 41 -4 12 41 24 124Z" fill="#45243a"/>
   ${repeat(17,i=>`<circle cx="${Math.sin(i*9)*67}" cy="${Math.cos(i*8)*23}" r="${32+i%3*6}" fill="${shadow}"/>`)}
   ${repeat(12,i=>`<circle cx="${Math.sin(i*9)*70-6}" cy="${Math.cos(i*8)*26-17}" r="28" fill="${leaf}"/>`)}
   ${repeat(9,i=>`<circle cx="${Math.sin(i*9)*76-12}" cy="${Math.cos(i*8)*18-39}" r="19" fill="${sunleaf}"/>`)}
  </g>`;
  const home=`<g transform="translate(377 55) scale(.86)" stroke="#522c39" stroke-width="2">
    <path d="M0 170V54H310V170Z" fill="#f4d099"/>
    <path d="M-10 60L45 17H265L320 60Z" fill="#724132"/>
    <path d="M-10 60L45 17H265L320 60Z" fill="url(#stripes)"/>
    ${[50,105,166,218].map(x=>`<g transform="translate(${x} 12)"><rect width="17" height="24" fill="#fff4cb"/><rect x="5" y="3" width="7" height="17" fill="#633c40"/><path fill="#522c39" d="M-4 0L8 -8 21 0Z"/></g>`).join('')}
    ${[0,52].map(y=>`<g transform="translate(0 ${y})">
    <rect y="60" width="310" height="51" fill="#a66b52"/>
    ${repeat(10,i=>`<path fill="#522e38" d="M${i*31+7} 109v-30q8 -14 16 0v30Z"/><rect x="${i*31}" y="60" width="6" height="50" stroke="none" fill="#fff0c5"/>`)}
    <path fill="#fff4d8" d="M-6 95H313V99H-6ZM-8 107H316V115H-8ZM-8 57H316V65H-8Z"/>
    <path fill="none" stroke="#fff4d8" stroke-dasharray="3 2" stroke-width="10" d="M0 103H310"/>
    </g>`).join('')}
    <path d="M116 56V169H193V56L157 24Z" fill="#ffe5b3"/>
    <path fill="#68453d" d="M100 65L156 13 210 65H200L156 26 110 65Z"/>
    <path fill="#603542" d="M139 169V134A16 16 0 0 1 171 134V169ZM144 99V78A11 11 0 0 1 166 78V99Z"/>
    <circle cx="155" cy="51" r="6" fill="#63353a"/>
    <path fill="#ffdeb0" d="M124 171H187L195 179H118Z"/></g>`;
  const tower=`<g transform="translate(542 21)" stroke="#291630" stroke-width="3"><path d="M-31 212L-17 63H17L31 212Z" fill="#ca674e"/><path d="M-31 212L-17 63H-6L-9 212Z" stroke="none" fill="#f3b56d"/><path d="M-20 86H20M-23 167H23M-37 201H37" stroke-width="9" stroke="#f5bf83"/><path d="M-24 77V28H24V77Z" fill="#f3a46b"/><path d="M-33 31L0 0L33 31Z" fill="#48263c"/><circle cy="53" r="18" fill="#fff1af"/><path d="M0 39V54L11 57" fill="none"/></g>`;
  const wall=`<g id="shop" transform="translate(386 88)" stroke="#382339" stroke-width="3">
   <rect width="225" height="111" fill="#e0653a"/><path d="M-17 12L0 -15H223L240 12Z" fill="#932f39"/>
   <rect x="5" y="4" width="213" height="35" fill="#ffd55f"/>
   <text x="110" y="30" fill="#352338" text-anchor="middle" font-family="ANHead" font-size="28" font-weight="900" stroke="none">AUTO SUPPLIES</text>
   <path fill="#3a314a" d="M12 108V49H106V108ZM119 108V49H210V108Z"/>
   <path d="M3 41H215L226 57H-7Z" fill="#ffb549"/></g>`;
  return `<svg viewBox="${matchMedia('(max-width:640px) and (orientation:portrait)').matches?'192 0 596 404':'0 0 980 404'}" preserveAspectRatio="none">
   <defs>
    <linearGradient id="skycolour" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".47" stop-color="${haze}"/></linearGradient>
    <pattern id="stripes" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(20)"><rect width="3" height="8" fill="#251329" opacity=".27"/></pattern>
   </defs>
   <path fill="url(#skycolour)" d="M0 0H980V404H0Z"/>
   <circle cx="${[637,475,428][n]}" cy="${[77,61,98][n]}" r="76" opacity=".2" fill="${sun}"/>
   <circle cx="${[637,475,428][n]}" cy="${[77,61,98][n]}" r="62" fill="${sun}"/>
   <g id="breeze" fill="${n===2?'#fda573':'#fff3cd'}">
    <path d="M-40 79Q0 62 59 65Q110 -2 167 48Q217 35 257 65L387 78Z M513 101Q545 89 606 88Q660 45 708 72Q777 24 840 68Q885 44 927 77L1029 92Z M100 38L367 28L466 35Z"/>
   </g>
   <path fill="${far}" d="M0 150L87 97 163 120 261 70 301 85 406 46 432 69 449 61 490 83 571 105 619 90 655 98 753 62 774 81 792 73 871 105 943 91 980 109V260H0Z"/>
   <path fill="${near}" d="M0 87L63 112 76 102 143 124 217 113 287 125 382 78 465 131 489 124 579 158 639 143 688 104 718 114 810 87 933 132 962 123 980 137V266H0Z"/>
   ${repeat(89,i=>`<rect x="${(31*i)%971}" y="${133+Math.sin(i*3.2)*18+Math.cos(i)*13}" width="${i%4+3}" height="3" fill="${n===2?'#ffd67f':'#f2cea1'}" opacity=".78"/>`)}
   ${repeat(12,i=>`<g transform="translate(${i*88-14} ${(i*51)%59+(n?93:138)})">
    <rect width="80" height="148" fill="${['#d9774d','#ffe0a0','#ffc550','#cd7568'][i%4]}"/>
    <path fill="#713142" d="M-3 2H83V10H-3ZM0 55H80V60H0Z"/>
    ${repeat(8,j=>`<rect x="${j%4*18+6}" y="${18+Math.floor(j/4)*48}" width="13" height="22" fill="${j%3===0&&n===2?'#ffea98':'#4b3742'}"/>`)}
   </g>`)}
   ${n===0?trees(285,131,.96)+trees(647,126,.91)+home:n===1?wall:tower}
   ${trees(63,157,.8)+trees(857,135,1)+palm(692,63,.75,8)+palm(311,92,.66,-9)+palm(118,57,.94,-12)+palm(910,55,1,6)}
   <path d="M0 212H980V404H0Z" fill="#594057"/>
   <path d="M0 225H980M0 254H980" stroke="#ffc56d" stroke-width="3" stroke-dasharray="38 18"/>
   <path d="M0 221H980" stroke="#ffedb8" stroke-width="5"/>
   <path d="M118 204V45H135V211M767 17V217H779V17" fill="#403045"/>
   <path d="M-9 38Q61 53 125 51Q343 78 442 48M773 23Q619 38 520 -5M772 28Q631 49 509 0M772 37Q862 76 996 27M772 44Q892 87 996 34" stroke="#403045" stroke-width="2" fill="none"/>
   <g id="cab"><g transform="translate(0 170)" stroke="#352139" stroke-width="3">
    <path d="M0 19L25 16 37 -8 94 -8 119 14 146 21 151 43H0Z" fill="#ffe6a2"/>
    <path d="M30 13L41 -3H64V13ZM71 13V-3H92L110 13Z" fill="#174251"/>
    <path d="M2 28H146" stroke-width="7" stroke-dasharray="7"/>
    <circle cx="29" cy="42" r="12" fill="#272034"/><circle cx="125" cy="42" r="12" fill="#272034"/>
   </g></g>
   <path d="M0 292L282 256H702L980 292V307L702 272H282L0 314Z" fill="#ffdfa0"/>
  </svg>`
}
 function driver(n,pass){
  const skin=['#ba6240','#8d4735','#633442','#985331'][pass?3:n];
  const style=pass?3:n;
  const hair=[
   `<path d="M-57 -20 Q-65 -85 -15 -76Q71 -90 57 -10L45 -31L32 -35L35 -45L-37 -45L-47 -18Z" fill="#302031"/>
    <path d="M-57 -35L-60 -59Q-17 -114 49 -78L57 -43Z" fill="#079184"/>
    <path d="M-60 -38Q13 -65 71 -48L86 -37Q19 -30 -60 -32Z" fill="#ffbc22"/><path d="M-42 -62Q-19 -75 -1 -76" stroke="#65dec1" fill="none"/>`,
   `${repeat(10,i=>`<circle cx="${Math.sin(i*2)*46}" cy="${-52+Math.cos(i*2)*19}" r="24" fill="#311f30"/>`)}
    <path d="M-62 -20 Q1 -54 63 -20Q54 -96 2 -86Q-55 -93 -62 -20Z" fill="#ffc549"/>
    <path d="M-59 -39Q1 -70 58 -42M-53 -54Q-5 -81 50 -55" stroke="#f8583a" stroke-width="8" fill="none"/>
    <path d="M-20 -64Q-47 -118 -3 -94Q40 -114 11 -62Z" fill="#ffc549"/>`,
   `<path d="M-56 2Q-71 -64 -47 -58L-44 -74Q-2 -86 44 -75L44 -61Q79 -52 53 21L40 -34H-43L-50 1Z" fill="#442635"/>
    <path d="M-48 13Q-4 76 47 12Q48 76 2 80Q-46 69 -48 13Z" fill="#b88065"/>
    <path d="M-34 -52H26M39 -51L51 -40" stroke="#b88065" fill="none"/>`,
   `<path d="M-59 -4Q-75 -74 -32 -71Q-7 -106 41 -79Q80 -64 57 3L42 -31Q15 -51 -34 -32L-54 -5Z" fill="#2e1b2c"/>`
  ];
  return `<g id="motorist" transform="translate(273 166) rotate(${style===1?4:-3})" stroke="#271627" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
   <path d="M-108 143Q-102 84 -42 76L-24 70H25L45 76Q107 79 114 154Z" fill="${['#ffbc39','#fa6844','#43bdba','#f79254'][style]}"/>
   <path d="M-29 44L-32 83Q4 111 30 83L26 41Z" fill="${skin}"/>
   <path d="M-45 72L-8 96 -29 119 -68 81ZM36 72L10 96 32 116 64 84Z" fill="#fff0bd"/>
   <path d="M-43 -4C-84 -33 -71 20 -49 17M46 -4C76 -32 73 19 48 16" fill="${skin}"/>
   <path d="M-53 -18Q-48 -78 0 -72Q58 -72 53 -6L46 31Q36 64 8 67H-8Q-41 59 -46 28Z" fill="${skin}"/>
   <path d="M-40 -26L-36 10 -20 48 -34 33 -44 -4Z" fill="#eb9e5b" stroke="none"/>
   ${hair[style]}
   <path fill="none" d="M-36 -16L-16 -18M15 -18L36 -14M-3 -3L-8 13 4 16"/>
   ${style===2?'':`<path d="M-39 -5Q-26 -14 -14 -5Q-24 6 -39 -5ZM13 -5Q27 -16 39 -3Q24 6 13 -5Z" fill="#ffebb9" stroke-width="3"/>
   <circle cx="-25" cy="-4" r="5"/><circle cx="27" cy="-4" r="5"/>`}
   ${style===2?`<path d="M-51 -19H-9L-11 8Q-28 30 -46 8ZM8 -19H52L45 8Q23 29 12 9ZM-9 -11H9" fill="#281835"/>
    <path d="M-39 -9H-24M19 -9H36" stroke="#9af3d3"/>`:''}
   ${style===1?`<circle cx="-58" cy="20" r="11" stroke="#ffce58" fill="none"/><circle cx="57" cy="19" r="11" stroke="#ffce58" fill="none"/>`:''}
   ${pass?'<path d="M-12 34H14" stroke-width="4"/>':`<path d="M-22 28Q0 33 23 25Q0 58 -22 28Z" fill="#fff1c2" stroke-width="3"/>`}
  </g>`
 }
 function car(n,pass){
  const paint=pass?'#49a9b6':colours[n][8];
  return `<svg viewBox="0 0 920 428" preserveAspectRatio="none">
   <defs>
    <clipPath id="windscreen"><path d="${pane}"/></clipPath>
    <linearGradient id="window-glare" x2="0" y2="1"><stop stop-color="#56dace" stop-opacity=".4"/><stop offset=".36" stop-color="#62bad2" stop-opacity=".04"/><stop offset="1" stop-color="#14354c" stop-opacity=".35"/></linearGradient>
    <linearGradient id="bonnet" x2="0" y2="1"><stop stop-color="${paint}"/><stop offset=".5" stop-color="${paint}"/><stop offset="1" stop-color="#723541"/></linearGradient>
   </defs>
   <path d="M-12 441L5 307 93 66Q116 10 164 10Q460 -10 756 10Q804 10 827 66L915 307 932 441Z" stroke="${frame}" stroke-width="10" fill="${paint}"/>
   <path d="M73 165L116 57Q136 21 163 21L350 12 196 28Q140 26 125 65Z" fill="#fff0b3"/>
   <path d="${pane}" fill="#2b1d36" stroke="${frame}" stroke-width="24"/>
   <g clip-path="url(#windscreen)">
    <rect x="39" y="23" width="842" height="320" fill="#30253f"/>
    <path d="M50 202L157 52H763L867 202L813 76H920V326H0V76H113Z" fill="#85ac9a"/>
    <path d="M201 249L281 108Q453 80 641 108L719 249Z" fill="${n===2?'#fa947b':'#a2cdb5'}" stroke="#160f28" stroke-width="12"/>
    <path d="M269 157H653L725 256H198Z" fill="#648477"/>
    <path d="M234 221L312 187H600L678 221Z" fill="#4c5662"/>
    <path d="M421 218L452 184 470 184 503 218Z" fill="#fff8ad"/>
    ${repeat(4,i=>`<path d="M${120+i*42} 178V154L${125+i*42} 126L${155+i*42} 149V178Z" fill="#687576"/>`)}
    <path d="M239 218H680L714 307H205Z" fill="#322a41"/>
    ${[250,675].map(cx=>`<g transform="translate(${cx} 0)">
    <path d="M-60 235V142Q-60 110 -32 110H32Q60 110 60 142V235Z" fill="#73424c" stroke="#201936" stroke-width="8"/>
    <path d="M-115 339V225Q-115 199 -88 199H88Q115 199 115 225V339Z" fill="#6b4650" stroke="#201936" stroke-width="9"/>
    <path d="M-89 298V230Q-89 215 -65 215H65Q89 215 89 230V298Z" fill="#4d3745"/>
    <path d="M-60 234L-47 290M-30 234L-23 290M60 234L47 290M30 234L23 290" stroke="#785259" stroke-width="9"/>
    </g>`).join('')}
    ${driver(n,pass)}
    <path d="M155 176L281 302" stroke="#251a2e" stroke-width="19"/><path d="M155 176L281 302" stroke="#79616a" stroke-width="4"/>
    <path d="M169 308A101 84 0 1 1 371 308Z" stroke="#160f28" stroke-width="21" fill="none"/>
    <path d="M177 292A97 76 0 0 1 360 274" stroke="#b17762" stroke-width="6" fill="none"/>
    <path d="M460 61V12" stroke="#1d1429" stroke-width="18"/>
    <rect x="389" y="53" width="142" height="40" rx="9" fill="#44344b" stroke="#201429" stroke-width="7"/>
    <path d="M407 64H500" stroke="#6b5561" stroke-width="5" stroke-linecap="round"/>
    <g id="pendant">
     <path d="M460 90V149" stroke="#48283d" stroke-width="4"/>
     <path d="M460 143L493 175 460 207 427 175Z" fill="#0d735d" stroke="#141529" stroke-width="5"/>
     <path d="M460 147V204L431 175Z" fill="#271c32"/>
     <path d="M460 147V204M432 175H488" stroke="#f9c840" stroke-width="7"/>
    </g>
    <path d="M0 286Q456 304 920 286V363H0Z" fill="#170f29"/>
    <path d="M0 281Q240 272 420 297Q530 273 920 282" fill="none" stroke="#39283e" stroke-width="11"/>
    <path fill="url(#window-glare)" d="${pane}"/>
    <path d="M80 234L397 16H473L13 325ZM172 354L625 11H700L237 354ZM258 354L724 11H742L279 354ZM460 364L832 67 902 143 618 365Z" fill="#caf9d8" opacity=".12"/>
    <path d="M116 54Q432 22 780 48" fill="none" stroke="#ffffd8" stroke-width="9" opacity=".45"/>
   </g>
   <path id="border" d="${pane}" fill="none" stroke="#59283d" stroke-width="3"/>
   <path d="M-3 359L77 334Q470 366 842 334L935 359V437H-3Z" fill="url(#bonnet)" stroke="${frame}" stroke-width="7"/>
   <path d="M11 368L81 351 226 359 79 360 132 414 75 395ZM890 375L785 359H863Z" fill="#ffeb9d" opacity=".74"/>
   <path d="M105 315L428 329M151 340L282 322M513 329L835 314M618 339L754 319" stroke="#181324" stroke-width="12" stroke-linecap="round"/>
   <path d="M105 310L428 324M513 324L835 309" stroke="#917762" stroke-width="3" stroke-linecap="round"/>
   <g id="glints" visibility="hidden" fill="#fffee1">
    ${[[145,152],[730,165],[685,80],[528,254],[204,226]].map(([x,y],i)=>`<g transform="translate(${x} ${y}) scale(${i%2?1.5:.8})"><path class="spark" style="animation-delay:-${i*.2}s" d="M0 -28Q3 -3 20 0Q3 3 0 28Q-3 3 -20 0Q-3 -3 0 -28"/></g>`).join('')}
   </g>
  </svg>`
 }
 return {scenery,car,pane};
})();
