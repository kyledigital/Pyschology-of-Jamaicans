// Schematic coasts and approximate regional anchors, original illustration.
window.storyMap = (()=>{
 const {line,disc,rep,path}=islandArt;
 const islands=[
 'M22 90L49 65L101 55L143 64L184 88L191 111L240 128L264 141L265 159L221 150L176 152L185 140L153 119L122 116L92 79L66 78Z',
 'M154 188L165 178L191 175L209 180L229 193L203 194L182 199L163 191Z',
 'M292 151L322 157L355 149L385 158L401 172L418 174L411 187L379 181L348 193L340 182L303 185L281 180L320 174Z',
 'M441 168L481 170L480 180L443 181Z','M516 192L523 201L519 207L514 204Z','M528 225L536 223L534 235L528 233Z','M535 247L541 255L536 261L532 251Z','M534 268L541 270L540 283L534 281Z','M531 295L536 302L530 308Z','M522 314L525 320L519 322Z',
 'M15 0L77 0L96 44L91 51L65 23L46 18Z','M259 332L307 311L343 320L374 310L394 317L440 306L472 322L541 327L601 367H235Z'];
 const world=[
 'M0 0H262L231 26L203 40L235 64L219 80L194 71L158 87L187 89L167 102L138 113L94 168L98 183L70 163L42 171L24 179L34 211L53 225L66 197L87 196L77 213L92 232L118 242L113 265L61 237L35 211L12 208L0 195Z',
 'M81 186L105 182L127 196L117 198ZM110 205L125 202L133 208L117 211ZM133 195L156 193L165 201L138 200Z',
 'M102 245L129 226L166 239L187 250L206 270L240 279L225 305L217 342H133L117 306L93 275Z',
 'M371 319L381 256L350 247L327 214L342 172L358 163L381 139L431 143L459 156L489 151L527 165L558 214L600 210L563 270L557 328Z',
 'M372 0H600V165L570 168L524 115L491 99L456 93L462 111L440 97L412 93L402 122L370 122L366 103L384 91L378 74L407 53L420 29L440 12Z',
 'M379 36L388 43L387 58L399 64L378 65L382 57L370 48ZM365 47L372 52L366 61L358 60Z',
 'M240 0H324L267 25Z'];
 const points={'White Marl':[199,191,8,46],'North coast':[194,177,-12,-36],Maima:[196,178,-12,-36],Seville:[195,178,-12,-36],'St James':[173,179,-4,-38],'Old Harbour Bay':[193,193,-2,48],Dominica:[537,252,-73,11],Jamaica:[120,206,-37,-19],Kingston:[127,208,-49,-16],'Bight of Biafra':[411,246,50,37],'Trelawny Town':[117,205,-15,-26],'Nova Scotia':[177,97,74,18],'Sierra Leone':[343,233,18,42],Tilbury:[394,61,65,6],London:[391,61,66,6]};
 function render(t){
  const sea=t.region==='sea',area=sea?islands:world;
  const coords=t.places.map(name=>points[name]);
  const label=(x,y,str,size=18,ink='#f6e3af')=>`<text x="${x}" y="${y}" text-anchor="middle" style="font-size:${size}px;fill:${ink}">${str}</text>`;
  const land=area.map(d=>path(d,'#e8ba66','#ffe5a5',2)+path(d,'url(#ridge)')).join('');
  const routes=coords.map(([x,y],i)=>{
    if(i===0)return '';
    const [a,b]=coords[i-1];const d=`M${a} ${b}Q${(x+a)/2} ${Math.max(8,(b+y)/2-68)} ${x} ${y}`;
    return line(d,'#1c3532',6)+`<path pathLength="1" class="route" d="${d}" fill="none" stroke="#fff2c6" stroke-width="3.7"/>`
  }).join('');
  const keys=coords.map(([x,y,dx,dy],i)=>disc(x,y,15,'#132f2c')+disc(x,y,11,'#f35c3a')+label(x,y+6,i+1,18,'#fff')+label(x+dx,y+dy,t.places[i],21,'#fff6dc')).join('');
  return `<svg aria-hidden="true" viewBox="0 0 600 340"><defs><pattern id="ridge" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0V6" stroke="#825625" opacity=".42" stroke-width="2"/></pattern></defs>
  ${rep(10,i=>line('M'+i*65+' 0v340','#ffffff17',1))}${rep(6,i=>line('M0 '+i*65+'h600','#ffffff17',1))}
  ${land}${sea?label(103,54,'CUBA',15)+label(346,137,'HISPANIOLA',15)+label(279,281,'C A R I B B E A N   S E A',16):label(271,185,'ATLANTIC',15)+label(455,204,'AFRICA',15)}
  ${routes}${keys}</svg>`
 }
 return render;
})();
