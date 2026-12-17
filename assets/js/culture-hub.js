(()=>{
'use strict';
const id = name => document.getElementById(name);
const sides = window.CULTURE_SIDES;
const motion = document.querySelector('.motion');
let animate = false;
if(window.islandMotion){
  motion.hidden = false;
  window.islandMotion.bind(motion, on=>{
    animate=on;
    motion.setAttribute('aria-pressed',on);
    motion.textContent=on?'Motion on':'Motion off';
    document.body.classList.toggle('animated',on);
  });
}
const ink = 'var(--key)', spot = 'var(--spot)', stock = 'var(--stock)', cream='#fff1cb';
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
const shape=(d,fill=ink,stroke=0)=>`<path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="${stroke}" stroke-linejoin="round"/>`;
const stroke=(d,col=ink,w=3)=>`<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const disc=(x,y,r,col=ink,b=0)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="${ink}" stroke-width="${b}"/>`;
const group=(tr,art)=>`<g transform="${tr}">${art}</g>`;
const glint=(x,y,k)=>group(`translate(${x} ${y}) scale(${k})`,shape('M0 -20 Q2 -2 15 0 Q2 2 0 20 Q-2 2 -15 0 Q-2 -2 0 -20',cream));
const hatching='url(#hatch)';
const boot=group('rotate(-14 150 108)',
  shape('M30 162 Q41 149 37 102 L45 58 L139 64 L169 107 Q189 126 235 128 Q273 132 273 158 L269 175 H30Z',spot,7)+
  shape('M38 124 Q44 113 80 106 L97 69 L136 71 L176 124 C202 142 259 129 265 151 L171 158 Q149 136 92 136 H39Z',hatching)+
  shape('M30 149 Q85 141 123 152 Q160 164 271 153 L275 172 Q249 182 167 178 L102 169 L93 178 H27Z',cream,6)+
  shape('M50 62 L74 71 L129 68 L102 56 Q66 51 50 62')+
  stroke('M50 74L45 143 M116 71L121 107 Q110 112 105 142 M186 147L253 143',ink,3)+
  repeat(3,i=>disc(118+i*8,83+i*12,5)+stroke(`M${118+i*8} ${83+i*12}l36 -1`,ink,5))+
  repeat(11,i=>stroke(`M${32+i*22} ${i<4?165:168}l-1 4`,ink,2))+
  stroke('M127 81 C102 21 89 79 142 84 C189 30 181 89 140 84 L117 129 M139 84 L173 115',ink,4))+
  glint(218,46,1.5)+glint(248,79,.8);
const speaker=(x,y,k)=>group(`translate(${x} ${y}) scale(${k})`,
  shape('M0 0H75V147H0Z',ink)+shape('M75 0L89 10V149L75 147Z',hatching,3)+
  [36,110].map(y=>disc(37,y,30,stock)+disc(37,y,26)+disc(37,y,18,hatching)+disc(37,y,10,cream)+disc(37,y,6,spot)).join('')+
  repeat(3,i=>disc(17+i*19,73,3,spot)));
const stacks=speaker(26,58,.81)+speaker(98,19,1.13)+speaker(201,46,.88)+
  stroke('M53 39L39 16 M73 38L78 11 M231 31L249 5 M255 38L279 29',ink,5)+glint(194,38,.8);
const mic=(x,y,r)=>group(`translate(${x} ${y}) rotate(${r})`,
  shape('M-18 0H18L13 88H-9Z',stock,6)+shape('M-16 4L3 71L-6 83Z')+
  disc(0,-19,35,cream,6)+disc(0,-19,31,hatching)+stroke('M-34 -18H34',ink,9)+
  stroke('M-33 -18H32',spot,3)+stroke('M10 11V39 M-8 76H12',ink,2));
const duet=stroke('M61 155 C30 206 139 155 140 184 Q127 202 116 180 C120 149 233 210 234 159',ink,5)+
  mic(95,85,21)+mic(202,85,-21)+glint(150,47,1.2)+glint(157,104,.8);
const brass=group('rotate(-14 150 100)',
  shape('M24 83H192 Q223 79 248 41V146 Q211 105 190 106H24Z',spot,6)+
  shape('M31 89H141L235 74L211 92L72 96Z',cream)+
  stroke('M68 105 Q40 155 91 155 H181Q202 152 199 106',ink,15)+
  stroke('M68 105 Q40 155 91 155 H181Q202 152 199 106',spot,7)+
  repeat(3,i=>shape(`M${91+i*28} 66 h14v70h-14Z`,cream,4)+stroke(`M${96+i*28} 61 v-11 m-7 0h14`,ink,5))+
  shape('M15 74H31V113H15Z',cream,4)+stroke('M243 46V131',ink,6)+stroke('M264 75L282 68 M264 91H289 M264 107L281 112',ink,5));
const peaks=disc(185,66,47,cream)+
  shape('M11 166L66 104L90 114L154 39L211 113L235 91L291 167Z',ink)+
  shape('M16 166L67 109L39 162L89 124L152 54L116 119L151 100L88 167Z',spot)+
  shape('M201 164L236 100L228 134L263 163Z',stock)+
  shape('M74 162L155 65L218 157Z',hatching)+
  stroke('M142 184L179 154L155 143L182 128L151 113L164 87L156 79',cream,6)+
  stroke('M28 58Q42 56 48 65Q52 55 64 57 M77 39Q88 37 95 45Q98 35 109 37',ink,4);
const mirror=group('rotate(15 150 108)',shape('M143 111L134 187L158 188L153 111Z',spot,5)+
  disc(146,76,65,stock,6)+disc(146,76,54,cream,5)+shape('M119 121L174 31Q212 54 190 102L163 126Z',hatching)+
  shape('M98 77Q146 22 194 77Q145 124 98 77Z',spot,5)+disc(146,75,20,ink)+disc(141,69,6,cream))+
  glint(67,59,1.4)+glint(219,116,1.2)+stroke('M49 104L25 104 M50 121L28 131 M231 51L258 34 M239 66L274 64',ink,5);
const beam=repeat(23,i=>group('rotate('+i*360/23+' 150 116)',shape('M146 65L139 10L155 66Z',ink)))+
  disc(150,114,56,spot,6)+repeat(6,i=>stroke(`M106 ${112+i*8}h88`,stock,3))+
  shape('M17 132 Q88 153 154 129 Q211 110 282 128 V182H19Z',ink)+
  repeat(4,i=>stroke(`M30 ${141+i*10}q56 14 122 -3t116 -2`,i%2?stock:spot,3))+
  glint(34,53,1)+glint(257,60,1.25);
const motifs=[boot,stacks,duet,brass,peaks,mirror,beam];

if(sides?.length){
  const view=document.querySelector('.pressing'), groove=id('groove'), years=id('years');
  document.querySelector('.controls').hidden=false;
  groove.max=String(sides.length-1);
  const stops=sides.map(({year,artist},i)=>{
    const b=document.createElement('button');
    b.type='button';b.textContent=year;b.setAttribute('aria-label',year+' · '+artist);
    const img=new Image(306,306);img.src='assets/images/years/'+year+'.jpg';img.alt='';
    const badge=document.createElement('span');badge.textContent=year;
    b.replaceChildren(img,badge);b.title=year+' · '+artist;
    b.addEventListener('click',()=>{
      select(i,true);view.focus({preventScroll:true});view.scrollIntoView({block:'start'})
    });years.append(b);return b;
  });
  let active=-1;
  const portrait=id('year-portrait'),swap=id('swap'),art=id('art');
  function sleeve(original){
    art.hidden=!original;portrait.hidden=original;
    view.classList.toggle('original',original);
    swap.textContent=original?'Show portrait':'See original sleeve'
  }
  swap.onclick=()=>sleeve(art.hidden);
  id('earlier').onclick=()=>select((active-1+sides.length)%sides.length,true);
  id('later').onclick=()=>select((active+1)%sides.length,true);
  function select(index,update){
    const d=sides[index];
    if(!d)return;
    groove.value=index;groove.setAttribute('aria-valuetext',d.year+', '+d.artist);
    const ref='#year-'+d.year;
    if(update && location.hash!==ref)history.replaceState(null,'',ref);
    if(index===active)return;
    active=index;
    const label=String(index+1).padStart(2,'0');
    stops.forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
    view.style.setProperty('--key',d.ink);view.style.setProperty('--spot',d.spot);view.style.setProperty('--stock',d.paper);
    view.style.setProperty('--turn',index*53+'deg');
    view.style.setProperty('--filled',index/(sides.length-1)*100+'%');
    id('read-year').textContent=d.year;
    id('series').textContent=label+' / '+String(sides.length).padStart(2,'0');
    id('catalogue').textContent='JP / '+label;
    id('art').innerHTML=`<svg viewBox="0 0 300 220"><defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><rect width="2" height="6" fill="${ink}"/></pattern></defs>
      ${disc(150,106,91,spot)}${group('translate(-17 -2)',disc(150,106,89,hatching))}
      ${disc(150,106,88,spot)}${motifs[d.motif]||''}</svg>`;
    portrait.src='assets/images/years/'+d.year+'.jpg';
    portrait.alt='AI illustration of '+(d.year===2014?'Protoje':d.artist);
    swap.hidden=d.motif==null;sleeve(false);
    id('sleeve-name').textContent=d.sleeve;
    id('caption').textContent=d.year+' · '+d.sound;
    id('artist').textContent=d.artist;
    id('record').textContent=d.track;
    id('opinion').textContent=d.take;
    id('evidence').textContent=d.evidence+' ';
    id('source').textContent=d.outlet;
    id('source').href=d.url;
    id('listen').href='https://music.apple.com/'+(d.motif==null?'us/':'jm/')+d.apple;
    window.soundShelf?.showCut(d.year);
    id('listen').setAttribute('aria-label','Listen on Apple Music · '+d.track);
    if(update){
      id('selection').textContent=d.artist+'. '+d.track;
      if(animate && view.animate)id('read-year').animate([{background:'#ffcd42'},{background:'transparent'}],{duration:420});
    }
  }
  function fromLink(){
    const i=sides.findIndex(d=>location.hash==='#year-'+d.year);
    if(i>=0){select(i,false);view.scrollIntoView({block:'start'})}
    else if(active===-1)select(0,false);
  }
  groove.addEventListener('input',()=>select(Number(groove.value),true));
  window.addEventListener('hashchange',fromLink);fromLink();
}
const scenario=window.JAMAICAN_SIGNALS?.scenarios.find(s=>s.id==='late-arrival-text');
if(scenario){
  const choices=['left','right'].map(key=>{
    const b=document.createElement('button');
    b.type='button';b.textContent=scenario[key+'Choice'];
    b.addEventListener('click',()=>{
      choices.forEach(other=>other.setAttribute('aria-pressed',other===b));
      id('reading').textContent=(scenario.correct===key?'You caught it. ':'Another reading. ')+scenario.answer+' The exact time is still open.';
      window.YardReply?.show(id('reading'),scenario.correct===key,'signal');
    });
    id('meanings').append(b);return b
  });
}

const foodArt={
  bammy:repeat(3,i=>group(`translate(${144+38*i} ${174-41*i}) rotate(${i%2?10:-9}) scale(1 .57)`,
    disc(0,10,95,'#ad5d2c',4)+disc(0,0,95,'#efbc6e',4)+disc(0,0,85,'#f8dc91')+
    repeat(42,j=>disc(73*Math.cos(j*9)*Math.sqrt(j/42),73*Math.sin(j*9)*Math.sqrt(j/42),2+j%5,'#df9950')))),
  gizzada:repeat(2,i=>group(`translate(${135+145*i} ${98+55*i}) rotate(${i?20:-16})`,
    disc(0,5,77,'#b6562d',4)+disc(0,0,72,'#703824')+
    repeat(15,j=>group('rotate('+j*24+')',shape('M-13 -73Q-4 -92 8 -76L0 -55Z','#ffcf70',3)))+
    repeat(58,j=>stroke(`M${52*Math.cos(j*7)*Math.sqrt(j/58)} ${52*Math.sin(j*7)*Math.sqrt(j/58)}l${j%7-5} -7`,j%4?'#df8f48':'#f9c080',3)))),
  dukunu:group('rotate(-17 217 127)',
    shape('M78 71L291 43L354 110L353 172L125 207L82 166Z','#317454',5)+
    shape('M78 71L291 43L314 103L83 146Z','#629648',4)+
    shape('M83 146L314 103L291 173L125 207Z','#3e8050',4)+
    repeat(16,j=>stroke(`M${97+j*12} ${81-j*1.75}l5 47`,'#a8ba68',2))+
    repeat(2,j=>stroke(`M${130+130*j} ${67-18*j}l18 ${133-17*j}`,cream,6))+
    stroke('M85 138L337 99M223 121Q167 73 187 105L232 121Q275 77 237 98L219 122L239 151',cream,6))
};
const dishes=['bammy','gizzada','dukunu'].map(key=>window.JAMAICAN_BANK?.find(d=>d.id===key));
if(dishes.every(Boolean)){
 const buttons=dishes.map(({id:key},i)=>{
   const b=document.createElement('button');
   b.type='button';b.textContent=['Bammy','Gizzada','Duckunoo'][i];
   b.addEventListener('click',()=>show(i));id('dishes').append(b);return b;
 });
 function show(i){
   const dish=dishes[i];
   buttons.forEach((b,k)=>b.setAttribute('aria-pressed',i===k));
   id('recipe').textContent=(i===1?'A coconut tart with a pinched rim. ':i===2?'A sweet parcel in a banana leaf. ':'')+dish.note;
   id('plate').innerHTML=`<ellipse cx="220" cy="139" rx="198" ry="117" fill="#250d0933"/><ellipse cx="215" cy="128" rx="198" ry="117" fill="#ffedbc" stroke="#211c18" stroke-width="4"/><ellipse cx="215" cy="128" rx="184" ry="105" fill="none" stroke="#195a53" stroke-width="8" stroke-dasharray="3 9"/>${foodArt[dish.id]}`;
   id('food-source').href=dish.source;
   id('food-source').textContent='Recipe at '+dish.publisher;
 }
 show(0);
}
})();
