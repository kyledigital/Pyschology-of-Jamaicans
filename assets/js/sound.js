(()=>{
'use strict';
const $=id=>document.getElementById(id), {artists,eras,cuts}=window.soundEdition;
const sides=window.CULTURE_SIDES;
const plates=['masicka','kartel','alkaline','koffee','malie','skippa','rajah','spice','toots','bob','shabba','sean'];
const svg=(body)=>`<svg viewBox="0 0 300 300" aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const ink='#20191b', cream='#fff1cc', red='#ff4a31',gold='#ffc42c';
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`;
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const group=(a,b)=>`<g transform="${a}">${b}</g>`;
const speaker=(x,y,r)=>dot(x,y,r,cream)+dot(x,y,r-3,ink)+dot(x,y,r*.82,'#655036')+dot(x,y,r*.66,ink)+dot(x,y,r*.33,red)+dot(x,y,r*.19,gold);
const sleeves={
 disc:[red,gold, dot(150,150,115,ink)+rep(12,i=>`<circle cx="150" cy="150" r="${58+i*4.5}" stroke="#594441"/>`)+dot(150,150,48,'#a899db')+dot(150,150,32,red)+dot(150,150,8,ink)+`<path d="M262 48V138L210 207" stroke="${cream}" stroke-width="9"/>`+dot(262,48,17,ink)+group('rotate(37 207 211)',rect(196,187,22,44,cream)+rect(196,215,22,16,ink))],
 tape:['#e188a7',cream,group('rotate(-17 150 150)',rect(20,69,255,174,ink,10)+rect(28,74,244,158,'#283746',9)+rect(34,82,232,109,cream,6)+rect(34,119,232,61,red)+rect(34,130,232,10,gold)+rect(62,112,176,57,ink,28)+[94,206].map(x=>dot(x,140,20,cream)+dot(x,140,13,ink)+rep(6,i=>group('rotate('+i*60+' '+x+' 140)',rect(x-2,124,4,8,cream)))).join('')+rect(119,136,61,9,'#a4976e')+`<path d="M57 242L76 202H224L243 242Z" fill="${ink}"/>`+dot(85,227,6,cream)+dot(215,227,6,cream)+rep(3,i=>rect(48,91+6*i,125,2,ink)))],
 stack:['#f9b828','#ff6a32',group('rotate(6 150 150)',rect(51,17,193,266,ink)+rect(58,23,179,57,'#68446a')+rep(2,i=>speaker(100+95*i,52,23))+rect(58,89,179,187,'#443949')+speaker(147,181,82)+dot(70,101,4,gold)+dot(223,260,4,gold))],
 guitar:['#4e6f96',gold,group('rotate(34 150 150)',`<path d="M150 90C206 90 184 144 211 160C263 198 246 263 150 263C54 263 37 198 89 160C116 144 94 90 150 90Z" fill="${red}" stroke="${ink}" stroke-width="6"/>`+dot(150,165,38,cream)+dot(150,165,33,ink)+rect(137,-20,26,154,ink)+rect(112,221,76,12,ink)+rep(5,i=>rect(140+5*i,0,1,228,cream))+rep(9,i=>rect(137,3+i*14,26,2,cream)))],
 microphone:['#a294d9','#fc8064',group('rotate(20 150 165)',rect(140,180,20,155,ink)+`<path d="M80 124V158Q80 231 150 231T220 158V124" stroke="${ink}" stroke-width="12"/>`+rect(92,28,116,174,ink,49)+rect(99,32,102,157,cream,46)+rep(7,i=>rect(101,66+i*14,98,9,ink,4))+rect(144,35,12,151,gold)+dot(150,228,17,ink)+dot(150,228,8,red))],
 keys:['#bc6655','#fab944',group('rotate(-12 150 150)',rect(10,70,284,176,ink,9)+rect(19,78,266,150,'#394763',4)+rep(16,i=>rect(24+i*16,147,14,74,cream,1))+rep(15,i=>[2,6].includes(i%7)?'':rect(34+i*16,144,9,43,ink,1))+rep(11,i=>rect(31+i*14,113,10,14,i<4?red:gold,1))+rep(9,i=>rect(205,89+i*5,62,3,ink))+rect(31,91,74,14,ink)+rect(37,95,59,5,'#83c18c'))]
};
function art(key){
 const pos=plates.indexOf(key);
 if(pos>=0)return `<span aria-hidden="true" class="press-art press-${1+Math.floor(pos/4)} tile-${pos%4}"></span>`;
 const [paper,accent,shape]=sleeves[key];
 return `<span aria-hidden="true" class="press-art drawn">${svg(rect(0,0,300,300,paper)+rep(22,i=>group('rotate('+i*16.364+' 150 150)',`<path d="M150 150L125 -80H174Z" fill="${accent}" opacity=".6"/>`))+shape)}</span>`;
}
const caption=key=>plates.includes(key)?'AI illustration':'Sleeve illustration';
const ext=(url,txt,cls='')=>`<a class="${cls}" target="_blank" rel="noopener noreferrer" href="${url}">${txt}</a>`;
const spotify=svg('<circle cx="150" cy="150" r="137" fill="currentColor"/><path d="M68 111Q148 82 237 127M78 153Q154 133 219 168M87 193Q148 180 209 207" stroke="var(--badge)" stroke-width="18"/>');
const youtube=svg('<rect x="3" y="50" width="294" height="200" rx="52" fill="currentColor"/><path d="M123 100V200L207 150Z" fill="var(--badge)"/>');
let closePlayer;
function listen(id,spot,video,title,track=false){
 const area=$(id);
 if(area.querySelector('iframe'))closePlayer();
 const row=document.createElement('div'),slot=document.createElement('div');
 slot.id=id+'-player';slot.className='slot';slot.hidden=true;
 row.className='play-here';
 function control(service,logo,url){
   const b=document.createElement('button');b.type='button';b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls',slot.id);
   b.innerHTML=logo+'<span>'+service+'</span>';
   b.setAttribute('aria-label','Listen here with '+service+' · '+title);
   b.addEventListener('click',()=>{
     const wasOpen=b.getAttribute('aria-expanded')==='true';
     closePlayer?.();
     if(wasOpen)return;
     const frame=document.createElement('iframe'),bar=document.createElement('div'),exit=document.createElement('button');
     frame.title=service+' player · '+title;frame.referrerPolicy='strict-origin-when-cross-origin';
     frame.allow='encrypted-media; fullscreen; picture-in-picture';frame.allowFullscreen=true;
     frame.className=service==='Spotify'?'sp-frame':'yt-frame';frame.src=url;
     exit.type='button';exit.textContent='Close player';exit.onclick=()=>{closePlayer();b.focus({preventScroll:true})};
       bar.textContent=service==='Spotify'?'Spotify may limit playback to a preview.':'Unavailable? Use the direct link below.';bar.append(exit);slot.append(bar,frame);slot.hidden=false;
     b.setAttribute('aria-expanded','true');
     closePlayer=()=>{slot.replaceChildren();slot.hidden=true;b.setAttribute('aria-expanded','false');closePlayer=null};
     if(slot.getBoundingClientRect().bottom>innerHeight-10)row.scrollIntoView({block:'start',behavior:'instant'})
   });
   row.append(b)
 }
 row.textContent='Play here';
 if(track)control('Spotify',spotify,'https://open.spotify.com/embed/track/'+spot+'?theme=0');
 control('YouTube',youtube,'https://www.youtube-nocookie.com/embed/'+video+'?playsinline=1&autoplay=0');
 area.innerHTML='<p><span>Our pick</span> '+title+'</p>';
 const direct=document.createElement('div');direct.className='open-music';
 direct.innerHTML='Open in '+ext('https://open.spotify.com/'+(track?'track/':'artist/')+spot,'Spotify'+(track?'':' artist'))+' · '+ext('https://www.youtube.com/watch?v='+video,'YouTube');
 area.append(row,slot,direct);
}
window.soundShelf={showCut:y=>{if(cuts[y])listen('cut-listen',...cuts[y],true)}};
const digit=n=>String(n).padStart(2,'0');
$('chart-links').insertAdjacentHTML('beforebegin','<p class="chart-mobile-note" aria-hidden="true" id="mobile-why"></p>');
const note=[
 '46 entries put Masicka first. Apple Music supplied the largest share of his points.',
 'Second on 15 entries. Apple Music contributed 46 of his 72 points.',
 '19 entries, four more than the artist at No. 2. Position depends on points.',
 'Every point shown for Drake came from Apple Music.',
 '12 entries across Apple Music and Deezer. Merkz rounds out the first five.',
 'The biggest climb in this ten. All 29 points came from Deezer.',
 'The producer appears on seven entries, with points from Apple Music and Deezer.',
 'Seven entries. Deezer contributed 20 of the 23 points.',
 'A two-place rise puts RajahWild inside the first ten on eight entries.',
 'Six entries on Apple Music keep Alkaline in the first ten after a two-place drop.'
];
let chart=0,era=eras.findIndex(row=>row[0]===2010),filtered=false,style='all';
const highlights=()=>eras.map((a,i)=>style==='all'||a[3].toLowerCase().includes(style)?i:-1).filter(i=>i>=0);
const visible=()=>artists.map((a,i)=>filtered&&!a[7]?-1:i).filter(i=>i>=0);
function flash(el){
 if(!document.body.classList.contains('animated')||matchMedia('(prefers-reduced-motion: reduce)').matches||!el.animate)return;
 el.getAnimations().forEach(a=>a.cancel());
 el.animate([{opacity:.68,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:215,easing:'ease-out'});
}
function buttons(node,items,fn){
 items.forEach((item,i)=>{
  const b=document.createElement('button');
  b.type='button';b.innerHTML=fn(item,i);
  b.addEventListener('click',()=>items===artists?showChart(i,true):showEra(i,true));
  node.append(b);
 });
}
function choices(id,i){
 Array.from($(id).children).forEach((b,j)=>{b.setAttribute('aria-pressed',i===j);b.tabIndex=i===j?0:-1});
}
function showChart(i,update){
 if(!artists[i])return;
 chart=i;
 const [artist,score,move,key,spot,video,t]=artists[i];
 const ids=visible();
 const movement=move===0?'Held position':(move>0?'Up ':'Down ')+Math.abs(move)+' places';
 $('chart-img').innerHTML=art(key);
 $('pic-label').textContent=caption(key);
 $('chart-rank').textContent='No. '+digit(i+1);
 $('chart-artist').textContent=artist;
 $('chart-artist').classList.toggle('tight',artist.length>10);
 $('chart-position').textContent=movement;
 $('chart-points').textContent=score+' chart points';
 $('chart-why').textContent=note[i];
 $('mobile-why').textContent=note[i];
 $('chart-info').textContent=(filtered?'Picks':'Artist')+' '+(ids.indexOf(i)+1)+' of '+ids.length;
 $('chart-info').insertAdjacentHTML('beforeend',`<span class="sr">. ${artist}. Rank ${i+1}. ${movement}. ${score} points.</span>`);
 $('chart-scene').style.setProperty('--score',score/artists[0][1]*100+'%');
 listen('chart-links',spot,video,t);
 choices('chart-rows',i);
 if(update){
  history.replaceState(null,'','#rank-'+(i+1)+(filtered?'-dancehall':''));
  flash($('chart-img'));flash($('chart-artist'));
 }
}
function applyFilter(yes,i,update){
 filtered=yes;
 document.querySelectorAll('[data-genre]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.genre==='dancehall')===filtered)));
 const ids=visible();
 Array.from($('chart-rows').children).forEach((b,n)=>b.hidden=!ids.includes(n));
 $('chart-rows').classList.toggle('picks',filtered);
 showChart(ids.includes(i)?i:ids[0],update);
}
function filterEra(value,i,update){
 style=value;
 const ids=highlights();
 document.querySelectorAll('[data-style]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.style===style)));
 Array.from($('era-years').children).forEach((b,n)=>b.hidden=!ids.includes(n));
 $('era-years').classList.toggle('limited',style!=='all');
 if(!ids.includes(i))i=ids[0];
 showEra(i,update);
}
function showEra(i,update){
 if(!eras[i])return;
 era=i;
 const [year,artist,title,kind,fact,key,spot,video,credit,url]=eras[i];
 const old=sides.find(row=>row.year===year);
 $('era-img').innerHTML=art(key);$('era-label').textContent=caption(key);
 $('era-date').textContent=year+'   /   '+kind;
 $('era-artist').textContent=artist;
 $('era-fact').textContent=fact;
 $('era-reference').textContent=credit||old.outlet;
 $('era-reference').href=url||old.url;
 const ids=highlights(), at=ids.indexOf(i);
 $('era-info').innerHTML=`${year} · ${at+1} of ${ids.length} <span class="sr">${artist}. ${title}</span>`;
 document.querySelector('[data-era-step="-1"]').setAttribute('aria-disabled',String(at===0));
 document.querySelector('[data-era-step="1"]').setAttribute('aria-disabled',String(at===ids.length-1));
 listen('era-links',spot||cuts[year][0],video||cuts[year][1],title,!spot);
 choices('era-years',i);
 if(update){
  history.replaceState(null,'','#era-'+year+(style==='all'?'':'-'+style));
  flash($('era-img'));flash($('era-artist'));
 }
}
function step(dir,isChart,focus=false){
 const ids=isChart?visible():highlights();
 if(!isChart&&!Number.isInteger(ids[ids.indexOf(era)+dir]))return;
 const i=ids[(ids.indexOf(isChart?chart:era)+dir+ids.length)%ids.length];
 if(isChart)showChart(i,true);else showEra(i,true);
 if(focus)$(isChart?'chart-rows':'era-years').children[i].focus();
}
function wire(row,scene,isChart){
 $(row).addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey)return;
  const ids=isChart?visible():highlights(),at=ids.indexOf(isChart?chart:era);
  const commands={ArrowLeft:-1,ArrowRight:1,Home:-at,End:ids.length-at-1};
  if(!Object.hasOwn(commands,e.key))return;
  e.preventDefault();step(commands[e.key],isChart,true);
 });
 const target=$(scene);
 let start=null;
 target.addEventListener('touchstart',e=>{
  start=e.touches.length===1&&!e.target.closest('a,button')?e.touches[0]:null;
 },{passive:true});
 target.addEventListener('touchcancel',()=>{start=null},{passive:true});
 target.addEventListener('touchmove',e=>{
  if(!start||!e.cancelable||e.touches.length!==1)return;
  const dx=Math.abs(e.touches[0].clientX-start.clientX),dy=Math.abs(e.touches[0].clientY-start.clientY);
  if(dx>9&&dx>dy*1.7)e.preventDefault();
 },{passive:false});
 target.addEventListener('touchend',e=>{
  if(!start)return;
  const end=e.changedTouches[0],x=end.clientX-start.clientX,y=end.clientY-start.clientY;
  start=null;
  if(e.touches.length||Math.abs(x)<50||Math.abs(x)<Math.abs(y)*1.7)return;
  // Consume only a completed horizontal swipe, leaving taps, zoom and scrolling native.
  if(e.cancelable)e.preventDefault();
  requestAnimationFrame(()=>step(x<0?1:-1,isChart));
 },{passive:false});
}
buttons($('chart-rows'),artists,([name,,,key],i)=>`${art(key)}<strong>${digit(i+1)}</strong><span class="cut-name">${name}</span>`);
buttons($('era-years'),eras,([year,name,,,,key])=>`${art(key)}<span>${year}</span><span class="sr">${name}</span>`);
$('genre-proof').innerHTML='Artist references · '+artists.filter(a=>a[7]).map(a=>ext(a[7],a[0])).join(', ')+'.';
wire('chart-rows','chart-scene',true);wire('era-years','era-stage',false);
for(const b of document.querySelectorAll('[data-genre]'))b.onclick=()=>applyFilter(b.dataset.genre==='dancehall',chart,true);
for(const b of document.querySelectorAll('[data-style]'))b.onclick=()=>filterEra(b.dataset.style,era,true);
for(const b of document.querySelectorAll('[data-step]'))b.onclick=()=>step(Number(b.dataset.step),true);
for(const b of document.querySelectorAll('[data-era-step]'))b.onclick=()=>step(Number(b.dataset.eraStep),false);
$('music').hidden=false;$('eras').hidden=false;
showChart(chart,false);filterEra('all',era,false);
function deepLink(){
 const match=location.hash.match(/^#rank-(10|[1-9])(-dancehall)?$/);
 const eraHash=location.hash.match(/^#era-(\d{4})(?:-(dancehall|reggae))?$/);
 const y=eras.findIndex(row=>row[0]===Number(eraHash?.[1]));
 if(match){applyFilter(!!match[2],Number(match[1])-1,false);$('music').scrollIntoView()}
 else if(y!==-1){filterEra(eraHash[2]||'all',y,false);$('eras').scrollIntoView()}
}
deepLink();window.addEventListener('hashchange',deepLink);
})();
