(()=>{
const $=id=>document.getElementById(id);
const book='https://www.gutenberg.org/cache/epub/72735/pg72735-images.html#';
const tales=[
 ['mango','The mango forecast','Vivian Bailey · Mandeville','A halfpenny in his hand and a dozen ripe mangoes over his head. Anancy offered to buy just one. Tiger, leaning against his own tree, wouldn’t sell.','Anancy put on his most official voice. A storm was coming, he announced. Every tree owner had to be tied to his tree. Tiger hurried over with the rope.','Who gets the mangoes?',['Tiger','Anancy'],1,'Anancy tied Tiger tight, climbed up and ate his fill. Down came the mango stones, one by one, on Tiger’s head. Only one thing never came. The storm.','Who gave Anancy the authority to make a rule?','The Storm · 1b',book+'ch1b'],
 ['pond','A pot of bubbles','Henry Spence · Bog, Westmoreland','Anancy came home carrying Turtle and planning dinner. Turtle had a suggestion for the cook.','“First bubble you see, lift me straight out. Otherwise you’ll spoil the whole meal.” Barely a minute in the warm pot and up came a froth.','What made the bubbles?',['Boiling water','Turtle’s nose'],1,'Anancy lifted Turtle straight out to cool. A slide, a splash, and dinner was swimming home. All Turtle had done was blow bubbles through his nose.','When did the trickster become the one being tricked?','Turtle’s Escape · 41',book+'ch41'],
 ['race','A voice up ahead','Alfred Williams · Maroon Town','Horse agreed to race Turtle all the way to Kingston. Before the start, Turtle had a quiet word with the children.','At the first milepost Horse called out. A familiar little voice sang back from farther down the road. At the next post, the same voice. Horse ran harder.','How was Turtle always ahead?',['A family relay','A hidden cart'],0,'A different child waited at each post, singing the same tune. Horse wore himself out chasing one voice. In the recorded ending, he collapsed and died at Kingston.','Was it a race if only one runner knew the rules?','Horse and Turtle · 60a',book+'ch60a'],
 ['calf','Chain on the road','An original night tale · Rolling Calf tradition','The last bus pulled away. Della heard one link of chain scrape the road behind her. She stopped. It stopped. She took three quick steps. Three scrapes.','Under the breadfruit tree, two eyes lit up like coals. A chain hung beneath them. The shape grew horns, then shrank. Della ran the last few yards home.','What would Granny call it?',['River Mumma','Rolling Calf'],1,'“Rolling Calf,” Granny said, sliding the bolt. Della laughed. “Granny, you believe that?” From the verandah came the tiniest clink. Granny slid the second bolt.','Which sound would you make if you told this one in the dark?','NEPA · Duppies, December 2005','https://websitearchive2020.nepa.gov.jm/new/services_products/publications/newsletters/docs/nepsetter/nepsetter_december.pdf']
];
tales.unshift(tales.pop(),
 ['comb','The golden comb','An original river tale · River Mumma tradition','A gold comb lay on a stone at the head of the river. Pearl saw it first. “Finders keepers,” she said. A voice from the water finished the rhyme.','Pearl looked down. Her reflection looked up. Then it began combing its hair. Pearl’s two hands were in her pockets.','Whose comb was it?',['River Mumma’s','Pearl’s'],0,'Pearl stepped back. The comb slid into the water. “Keep it,” she whispered. In this telling, River Mumma guards the river’s source and the comb draws people close.','Why might a story about a river begin with a warning?','Ramsar · Wetland folklore, p. 7','https://www.ramsar.org/sites/default/files/documents/library/cepanews_wetlandmonstersummary_2012.pdf#page=7'],
 ['horse','Three beats','An original road tale · Three-foot Horse tradition','The old race caller could pick out a horse by the sound of its hooves. Tonight something was gaining on the fastest horse he knew.','Clop. Clop. Clop. A space where the fourth beat should be. He raised his lantern. Something passed him, but the dust never moved.','Who took the lead?',['A runaway mule','Three-foot Horse'],1,'By the time the flame steadied, three fresh prints marked the finish. The old man put away his watch. How do you time a duppy that can outrun any horse?','Try tapping three times and leaving a space. Would you recognise it in the dark?','Jamaican Song and Story · note 40','https://www.gutenberg.org/cache/epub/35410/pg35410-images.html']);
let current=0,page=0,answer=-1;
const noises=['CLINK!','SPLASH!','CLOP!','WHOOOSH!','BLUB!','GALLOP!'];
const descriptions=['A moonlit lane winds past lit cottages and a breadfruit tree','A glimmer beside a pool below the falls','A lantern lights the deserted racetrack','Ripe mangoes hang above a village at sunset','Steam rises from an iron pot beside a pond','A hillside road descends towards Kingston'];
function draw(number,animate=true){
 const [slug,title,credit,opening,turn,question,options,right,end,thought,label,url]=tales[current];
 const flip=number<page&&number!==0||number===0&&page===1,stage=$('stage');
 if(animate&&document.body.classList.contains('animate')&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
  stage.querySelectorAll('.leaf').forEach(e=>e.remove());const leaf=document.createElement('div');leaf.className='leaf';leaf.setAttribute('aria-hidden','true');
  leaf.style.backgroundImage='linear-gradient(90deg,#0006,transparent 15%),url("'+$('art').src+'")';
  stage.append(leaf);leaf.style.transformOrigin=flip?'right':'left';
  const a=leaf.animate([{transform:'perspective(1400px) rotateY(0deg)'},{transform:'perspective(1400px) rotateY('+(flip?-100:100)+'deg)',filter:'brightness(.55)'}],{duration:570,easing:'cubic-bezier(.28,.05,.27,1)',fill:'forwards'});a.onfinish=()=>leaf.remove()
 }
 page=number;
 $('art').src='/assets/night/'+current+'-'+page+'.jpg';
 $('art').alt=page===0?descriptions[current]:page===1?['Della turns towards two pinpoints of light','Pearl sees an impossible reflection','A man raises a lantern','Anancy holds up a rope','Turtle in a bubbling pot','Horse looks over his shoulder'][current]:['A black bull with fiery eyes and a heavy chain','River Mumma combs her hair','A ghostly blue horse','Tiger tied beneath the mango tree','Turtle escaping','Turtle’s children along the road'][current];
 if(page===0||page===2){const pre=new Image();pre.src='/assets/night/'+current+'-1.jpg'}
 $('sfx').textContent=noises[current];$('sfx').hidden=page!==1;
 $('folio').textContent='VOL. 01   /   STORY 0'+(current+1)+'     •     '+(page+1)+' / 3';
 $('tale').textContent=title;$('caption').textContent=[opening,turn,end][page];
 $('teller').textContent=page===2?credit:current<3?'Jamaican night legends':'Tales from the yard';
 $('question').textContent=page===1?question:page===2?thought:'';
 $('result').hidden=page!==2;$('result').textContent=right===answer?'Yuh catch it!':'Listen how it ends…';
 $('answers').replaceChildren();$('answers').hidden=page!==1;
 if(page===1)options.forEach((o,i)=>{const b=document.createElement('button');b.textContent=o;b.onclick=()=>{if(page===1){answer=i;draw(2)}};
 let touch;
 b.onpointerdown=e=>{if(e.pointerType==='touch')touch=e};
 b.onpointercancel=()=>touch=null;
 b.onpointerup=e=>{if(touch&&Math.hypot(e.clientX-touch.clientX,e.clientY-touch.clientY)<10){e.preventDefault();b.click()}touch=null};$('answers').append(b)});
 $('back').disabled=!page;$('forward').hidden=page===1;
 $('forward').textContent=page===2?'Next story →':'Turn the page →';
 $('kind').textContent=(current<3?'Original fiction · Folklore':'Retold from Jamaica Anansi Stories, 1924')+' · AI illustration';
 $('source').hidden=page!==2;$('source').href=url;$('source').textContent=label+' ↗';
 $('play-story').hidden=page!==2||current>1;
 $('play-story').href=current?'/alive/river-mumma.html':'/alive/rolling-calf.html';
 $('play-story').textContent=current?'Play Golden Comb →':'Play Rolling Calf →';
 [...$('shelf').children].forEach((b,n)=>b.setAttribute('aria-pressed',String(n===current)));
 if(animate){$('caption').focus({preventScroll:true});if(stage.getBoundingClientRect().top<60||stage.getBoundingClientRect().bottom>innerHeight)stage.scrollIntoView({block:'start'})}
}
function go(i){current=i;answer=-1;history.pushState(null,'','#'+tales[i][0]);draw(0)}
function next(){if(page===0)draw(1);else if(page===2)go((current+1)%6);else $('answers').firstChild.focus()}
function prev(){if(page>0)draw(page-1)}
$('back').onclick=prev;$('forward').onclick=next;
tales.forEach(([slug,title],i)=>{const b=document.createElement('button');b.textContent='0'+(i+1)+'  '+title;b.onclick=()=>go(i);$('shelf').append(b)});
let start;
$('picture').onpointerdown=e=>{start=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)};
$('picture').onpointerup=e=>{if(start==null)return;const d=e.clientX-start;start=null;if(d>45)prev();else if(d< -45||page===0)next()};
$('picture').onpointercancel=()=>start=null;
addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||e.composedPath().some(x=>x.tagName==='DIALOG'||x.tagName==='INPUT'))return;if(e.key==='ArrowRight')next();if(e.key==='ArrowLeft')prev()});
function read(){const i=tales.findIndex(t=>'#'+t[0]===location.hash);if(i>=0||!location.hash){current=Math.max(i,0);draw(0,false)}}
draw(0,false);read();addEventListener('hashchange',read);

const motion=document.querySelector('.loop-control');
function refresh(){document.body.classList.toggle('animate',motion?motion.getAttribute('aria-pressed')==='true':islandMotion.current())}
refresh();if(motion)new MutationObserver(refresh).observe(motion,{attributes:true,attributeFilter:['aria-pressed']});
let audio;
$('moves').onclick=async()=>{
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio)return;
 audio??=new Audio();await audio.resume();
 const voice=audio,now=voice.currentTime;
 const sounds=[[1260,2120,1490,2050,1240,1920],[410,545,780,650,870],[123,99,131,0,124,99,130],[290,235,195,151,112],[340,420,530,650,740],[550,710,810,550,710,810]];
 const beat=[.1,.18,.22,.19,.13,.17][current];
 sounds[current].forEach((hz,i)=>{
 if(!hz)return;
 const t=now+i*beat;
 [1,current===0?2.42:1.5].forEach((ratio,j)=>{
 const osc=voice.createOscillator(),amp=voice.createGain();
 osc.type=current===2?'triangle':'sine';osc.frequency.setValueAtTime(hz*ratio,t);
 if([2,3,4].includes(current))osc.frequency.exponentialRampToValueAtTime(hz*ratio*(current===4?1.6:.4),t+.09);
 amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime((current===2?.13:.045)/(j+1),t+.006);amp.gain.exponentialRampToValueAtTime(.0001,t+(current===2?.12:.34));
 osc.connect(amp).connect(voice.destination);osc.start(t);osc.stop(t+.36)
 })
 });
 $('moves').disabled=true;setTimeout(()=>$('moves').disabled=false,beat*sounds[current].length*1000);
};
$('watch').onclick=()=>{const frame=document.createElement('iframe');frame.title='Miss Lou on Anancy and Pattoo · National Library of Jamaica';frame.src='https://www.youtube-nocookie.com/embed/OsSNCrxvUqU';frame.referrerPolicy='strict-origin-when-cross-origin';frame.allowFullscreen=true;$('film').replaceChildren(frame);frame.focus()};
})();
