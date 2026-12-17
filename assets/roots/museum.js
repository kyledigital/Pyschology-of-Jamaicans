(()=>{
 const {timeline,cases,plants,checked,sources}=ROOTS;
 const $=id=>document.getElementById(id), last=timeline.length-1;
 const proof=(ids,more='')=>`<details><summary>How we know</summary>${more?'<p>'+more+'</p>':''}${ids.map(id=>`<a href="${sources[id][1]}">${sources[id][0]}</a>`).join('')}<small>Source review · ${checked}</small></details>`;
 const slug=(type,id)=>type+'-'+id;
 function mark(type,id){history.replaceState(null,'','#'+slug(type,id))}
 function reveal(box){
  if(!document.documentElement.classList.contains('iw-still')&&window.islandMotion?.current()){
   box.animate([{opacity:.4,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:290,easing:'ease-out'});
  }
 }
 $('bite').onclick=e=>{
  if(!e.target.matches('button'))return;
  $('supper').hidden=true;$('trace').hidden=false;
  $('trace').innerHTML=`<p><b>${e.target.textContent==='Cassava'?'Yes, cassava!':'It’s cassava.'}</b> Taíno cooks made bread with it. A griddle fragment from White Marl takes us back to 800–1500 CE.</p><a class="solid" href="#case-griddle">See the griddle</a> <button id="again">Try again</button>${proof(['fragment','food'],'The plate is a modern pairing. The fragment does not identify a specific dish.')}`;
  window.YardReply?.show($('trace').firstElementChild,e.target.textContent==='Cassava','roots');$('trace').focus({preventScroll:true});reveal($('trace'));$('again').onclick=()=>{window.YardReply?.clear();$('trace').hidden=true;$('supper').hidden=false;$('bite').firstElementChild.focus({preventScroll:true})};
 };
 let idx=0;
 $('eras').max=last;
 timeline.forEach((t,i)=>$('stop').add(new Option(t.date+' · '+t.label,i)));
 function atlas(i,save=false){
  idx=i;const t=timeline[i];if(save)mark('time',t.id);
  $('stop').value=$('eras').value=i;
  $('eras').setAttribute('aria-valuetext',t.date+' · '+t.label);
  $('when').textContent=t.date;$('chart-title').textContent=t.region==='sea'?'Caribbean Sea':'Atlantic Ocean';
  $('places').innerHTML=t.places.map((name,j)=>`<span>${j+1} · ${name}</span>`).join('');
  $('map').innerHTML=storyMap(t);
  $('memory').innerHTML=`<h3>${t.title}</h3><p>${t.body}</p><p class="qual">${t.note}</p><a href="${t.next[0]}">${t.next[1]}</a>${proof(t.refs)}`;
  $('steps').textContent=(i+1)+' / '+timeline.length;
  $('before').disabled=i===0;$('after').disabled=i===last;
 }
 $('stop').onchange=e=>atlas(+e.target.value,true);
 $('eras').oninput=e=>atlas(+e.target.value,true);
 $('before').onclick=()=>{atlas(idx-1,true);if(idx===0)$('after').focus({preventScroll:true})};
 $('after').onclick=()=>{atlas(idx+1,true);if(idx===last)$('before').focus({preventScroll:true})};
 const tried=new Map();
 const missed=()=>cases.filter(c=>tried.has(c.id)&&tried.get(c.id)!==c.answer);
 const prompts={
  griddle:'What could a museum piece tell us about a meal? What would be a guess?',
  pot:'Which shape would work best for carrying water? Explain your choice.',
  hammock:'Think of a plant that can become cloth. How far does it travel from field to bed?',
  canoe:'Two Caribbean communities make cassava bread. What else would we need to know before comparing them?',
  horn:'How would hills change the way people communicate over long distances?'
 };
 let currentObject=cases[0];
 $('classroom').onchange=()=>museum(currentObject);
 function switches(id,list,display){
  for(const entry of list){
   const b=document.createElement('button');b.textContent=entry.label;b.dataset.item=entry.id;
   b.onclick=()=>display(entry,true);$(id).append(b)
  }
 }
 function press(parent,item){
  for(const b of $(parent).children)b.setAttribute('aria-pressed',b.dataset.item===item.id);
 }
 function museum(c,save=false){
   window.YardReply?.clear();
  currentObject=c;
  const i=cases.indexOf(c),choice=tried.get(c.id),done=tried.has(c.id);
  if(save)mark('case',c.id);
  press('shelf',c);$('plate-num').textContent='Object 0'+(i+1)+' / 05';
  $('sample').innerHTML='<img src="assets/roots/artwork/'+c.id+'.webp" alt="">';
  $('enlarge').onclick=()=>{$('glass').querySelector('div').innerHTML=$('sample').innerHTML+'<p>'+c.label+' · AI illustration</p>';$('glass').showModal()};
  $('collect').textContent=tried.size+' / 5 explored';
  $('object').innerHTML=`<span>${!done&&c.id==='canoe'?'Caribbean · Living traditions':c.place}</span><h3>${c.prompt}</h3>`+
    (done?`<div tabindex="-1" id="result"><b>${choice===c.answer?'You got it.':'Answer · '+c.options[c.answer]}</b> ${c.why}</div><div class="actions"><button class="solid" id="another">${tried.size===cases.length?'Explore again':'Next object'}</button> <button id="repeat">Retry</button></div>${proof(c.refs,c.note)}`:
    `<div class="choices">${c.options.map((v,j)=>`<button value="${j}">${v}</button>`).join('')}</div>`);
  if(save)reveal($('sample'));
  if(!done&&$('classroom').checked){
   const options=$('object').querySelector('.choices');options.style.display='none';
   const discuss=document.createElement('div');discuss.id='discuss';discuss.innerHTML='<p>'+prompts[c.id]+'</p><button id="uncover" class="solid">Show choices</button>';options.before(discuss);
   $('uncover').onclick=()=>{discuss.remove();options.style.display='';options.firstElementChild.focus({preventScroll:true})}
  }
  if(done&&tried.size===cases.length){
   const review=document.createElement('div');review.id='reviewlist';
   review.textContent=missed().length?'Revisit · '+missed().map(o=>o.label).join(', '):'All five objects explored. Can you explain one to a friend?';
   if(missed().length){
    const btn=document.createElement('button');btn.id='revisit';btn.textContent='Practise missed objects';
    btn.onclick=()=>{const todo=missed();todo.forEach(o=>tried.delete(o.id));museum(todo[0],true);$('object').querySelector('button').focus({preventScroll:true})};review.append(document.createElement('br'),btn)
   }
   $('object').append(review)
  }
  if(done){
   $('another').onclick=()=>{
    if(tried.size===cases.length)tried.clear();
    const next=cases.slice(i+1).concat(cases.slice(0,i+1)).find(o=>!tried.has(o.id));
    museum(next,true);$('object').querySelector('button').focus({preventScroll:true});
   };
   $('repeat').onclick=()=>{tried.delete(c.id);museum(c);$('object').querySelector('button').focus({preventScroll:true})}
  }else for(const b of $('object').querySelectorAll('.choices button'))b.onclick=()=>{
   tried.set(c.id,+b.value);museum(c);window.YardReply?.show($('result'),+b.value===c.answer,'roots',{before:true});$('result').focus({preventScroll:true});reveal($('result'));
   if(tried.size===cases.length)window.dispatchEvent(new CustomEvent('yardstamp',{detail:'roots'}));
  }
 }
 switches('shelf',cases,museum);
 function herb(h,save=false){
  if(save)mark('tea',h.id);
  press('teas',h);$('leaves').innerHTML='<img src="assets/roots/artwork/'+h.id+'.webp" alt="">';$('latin').textContent=h.latin;
  $('plant-note').innerHTML=`<h3>${h.title}</h3><p>${h.body}</p><b>What the evidence covers</b><p>${h.note}</p>${proof([...h.refs,'who'])}`;
  if(save)reveal($('leaves'))
 }
 switches('teas',plants,herb);
 $('study-proof').innerHTML=proof(['study'],'The percentages concern sources of information among people who reported using medicinal plants. The study identified 107 plants. The interviews covered a selected sample.');
 const oral=['What did you call bush tea at home, and who taught you that name?','What were the rules for marbles in your schoolyard?','Who in the family first made a home overseas? What did they pack?','When did you first hear a sound system in the street?','Who took you to see your first Jamaican film?','What was on the plate beside the bammy?'];
 let qi=0;$('oral-q').textContent=oral[0];
 $('ask').onclick=()=>{qi=(qi+1)%oral.length;$('oral-q').textContent=oral[qi];$('copy-note').textContent='';reveal($('oral-q'))};
 $('send').onclick=async()=>{try{await navigator.clipboard.writeText(oral[qi]);$('copy-note').textContent='Question copied.'}catch{$('copy-note').textContent='Select the question to copy it.'}};
 $('film').innerHTML=`<img loading="lazy" src="assets/images/yard/camera.jpg" width="105" height="105" alt=""><p><b>The Harder They Come · 1972</b><br>Jimmy Cliff stars in Perry Henzell’s film. <a href="jamaican.html#film">Play film trivia</a></p><p><b>Threads of Us · 2026 Kingston run</b><br>Sevana and Shomari Downer lead the cast. <a href="${sources.threads[1]}">Meet the filmmakers</a></p><a href="events.html#list">What’s on</a>${proof(['cinema','threads','film'],'Camera artwork from the illustrated quiz.')}`;
 function navigate(initial){
  const hash=location.hash.slice(1);
  for(const [name,key,fn,list] of [['atlas','time',atlas,timeline],['objects','case',museum,cases],['garden','tea',herb,plants]]){
   const index=list.findIndex(t=>slug(key,t.id)===hash);
   if(index<0&&!initial)continue;
   fn(key==='time'?Math.max(index,0):list[Math.max(index,0)]);
   if(index>=0)requestAnimationFrame(()=>{$(name).scrollIntoView();$(name).tabIndex=-1;$(name).focus({preventScroll:true})})
  }
 }
 navigate(true);addEventListener('hashchange',()=>navigate(false));
 document.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.hash&&a.hash===location.hash&&a.pathname===location.pathname)navigate(false)});
})();
