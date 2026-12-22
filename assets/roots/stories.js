window.dayStories=({$,scene,control,say,head,hud,proof,quiet,stamp},game)=>{
 const plate=(name,label)=>'<img class="v-plate" src="assets/roots/artwork/'+name+'.webp" alt=""><span class="story-label">'+label+'</span>';
 const button=(id,label,solid=false)=>`<button id="${id}" ${solid?'class="solid"':''}>${label}</button>`;
 const focus=id=>$(id).focus({preventScroll:true});
 const options=(list,cb)=>{control.innerHTML=list.map((t,i)=>button('choice'+i,t)).join('');list.forEach((t,i)=>$('choice'+i).onclick=()=>{window.LearnAnalytics?.start();cb(i)})};
 const stages=[
  ['Early light','Rain in the garden','Choose the feature that helps water drain away from your crop.',['pot','mound','hammock'],'mound','Raised planting mounds, or conucos, helped water drain and slowed erosion. A pot can store water, but it cannot drain a field.'],
  ['Midmorning','Bring water home','Which object can hold water for the household?',['pot','griddle','hammock'],'pot','A deep pottery vessel keeps water in. The wide, flat griddle has a different job.'],
  ['High sun','Cassava bread','You have cassava prepared for bread. Pick the broad cooking surface.',['hammock','pot','griddle'],'griddle','A griddle gives cassava bread room to spread. A fragment from White Marl survives in the Smithsonian collection.'],
  ['Evening','Rest above the ground','Find the woven object made with cotton.',['mound','hammock','pot'],'hammock','Taíno weavers worked cotton into hammocks. The English word we use today also has Taíno roots.']
 ];
 function village(i=0,move=false){
  window.YardReply?.clear();
  const [time,title,question,objects,right,lesson]=stages[i];
  hud(time,(i+1)+' / 4');
  head('Taíno daily life · Imagined day',title,question);
  say('');control.innerHTML='';
  scene.dataset.plate=['garden','river','cook','rest'][i];
  scene.innerHTML=plate(scene.dataset.plate,'Imagined scene · AI');
  const names={griddle:'Griddle',pot:'Pot',mound:'Mound',hammock:'Hammock'};
  for(const [k,item] of objects.entries()){
   const b=document.createElement('button');b.className='prop';b.id=item;b.style.left=3.5+k*32+'%';b.innerHTML='<img alt="" src="assets/roots/artwork/'+item+'.webp"><span>'+names[item]+'</span>';scene.append(b);
   b.onclick=()=>{window.LearnAnalytics?.start();
    for(const p of scene.querySelectorAll('button')){p.disabled=true;if(p!==$(right))p.style.opacity='.64';else p.style.border='3px solid #ffca47'}
    if(!quiet())$(right).animate([{transform:'translateY(0)'},{transform:'translateY(-9px)'},{transform:'none'}],{duration:320});
    say((right===item?'That fits. ':'Look at the '+names[right].toLowerCase()+'. ')+lesson);
    if(i===stages.length-1){

  window.LearnAnalytics?.finish();window.YardFinale?.("village",1);stamp();control.innerHTML='<a class="solid" id="next" href="roots.html#time-maima">See what happened at Maima</a>'+button('retry','Play again');$('retry').onclick=()=>village(0,true)
    }else{control.innerHTML=button('next',stages[i+1][0],true);$('next').onclick=()=>village(i+1,true)}
    window.YardReply?.show($('news'),right===item,'roots',{still:quiet()});
    focus('next');
   }
  }
  proof(['village','cotton','food','fragment','identity'],'Four scenes combine documented practices. The household, scenery and sequence are imagined. Practices varied, and Taíno identity continues today.','roots.html#objects','Explore the objects');
  if(move)focus(objects[0]);
 }
 function field(hour,home=false){
  const name=home?'sister':['dawn','noon','noon','noon','dusk'][hour];
  if(scene.dataset.plate!==name||!scene.firstElementChild){
   scene.innerHTML=plate(name,home?'Fictional character · AI':'Imagined scene · AI');
   scene.dataset.plate=name;
  }
  scene.dataset.light=home?'evening':String(hour)
 }
 function day(){
  hud('St James · Imagined voice','1831');
  head('Historical fiction · Enslaved worker','A day in the cane','');$('prompt').lastElementChild.setAttribute('aria-live','polite');
  control.innerHTML='<div><label for="hour">Move through the day <output id="suntime"></output></label><input id="hour" type="range" min="0" max="4" value="0" step="1"></div>'+button('home','Go home to my sister',true)+button('record','Read the historical record');
  const hours=[
   ['Morning','The cane stands taller than I do. On this sugar estate, I cannot decide when I start or when I stop.'],
   ['Late morning','I have been cutting cane for hours. Now I can see across part of the field.'],
   ['Noon','The stalks lie at my feet. The heat has settled on my back. I think about home.'],
   ['Afternoon','One row runs into the next. A neighbour says people are talking about what will happen after Christmas.'],
   ['Dusk','There is a bundle where the cane stood. Whoever writes down the day’s work will count it. Will they write my name?']
  ];
  function show(){
   const n=+$('hour').value;
   field(n);$('suntime').textContent=hours[n][0];$('hour').setAttribute('aria-valuetext',hours[n][0]);$('prompt').lastElementChild.textContent=hours[n][1]
  }
  $('hour').oninput=show;show();
  $('home').onclick=()=>{cane();focus('choice0')};$('record').onclick=()=>cane(4);
  proof(['cane','sam','strike'],'This is an imagined day. Moving through time changes the field and the narrator’s thoughts. There is no recorded work rate, quota or score. The worker and their family are fictional.','roots.html#time-strike','Explore the historical timeline')
 }
 const voice=[
  ['Home at dusk','My arms ache. They count every bundle and pay me nothing. At home my sister waits with news. People are talking about refusing to work after Christmas.',['Ask what the workers want','Ask what might happen to the family']],
  ['The word travels','She says people are asking for pay. She has heard the name Samuel Sharpe. She wants me to listen before I promise anything.',['Listen to the neighbours','Sit with my sister']],
  ['The risk at home','My sister looks at the door. She fears what the estate might do to us. No one here is free to walk away. Her question stays with me. Who will look after each other tomorrow?',['Sit with my sister','Listen to the neighbours']]
 ];
 function cane(i=0,branch=false){
  const record=i===4;field(4,!record);
  hud(record?'After the strike':'Historical fiction · Enslavement',record?'Record':'No score');
  say('');
  proof(['cane','sam','strike','freedom'],'The worker, sister, conversation and cut bundles are imagined. The historical print depicts labour, not this person. Published accounts differ on the sequence of events around Christmas. There is no correct choice in this story.','roots.html#time-strike','Place the strike in history');
  if(i<3){
   const [title,body,choices]=voice[i];head('An imagined voice · Enslaved worker',title,body);
   options(choices,k=>cane(i===0?k+1:3,choices[k].startsWith('Sit')))
  }else if(i===3){
   head('An imagined voice · Enslaved worker',branch?'What I can promise':'What I hear',branch?'I sit beside her. I cannot promise that we will be safe. I can promise to share what I hear and come home to her.':'Some want to stop work together. Others say little. I cannot tell whether silence means fear or agreement. I will tell my sister that much.');
   options(['Open the historical record'],()=>cane(4))
  }else{

  window.LearnAnalytics?.finish();window.YardFinale?.("cane",1);head('Historical record','What followed','Samuel Sharpe helped organise a strike against unpaid labour. The 1831 rebellion spread. Colonial authorities executed him in May 1832. Full emancipation in Jamaica came in 1838.');
   control.innerHTML=button('choice0','Return to the conversation');$('choice0').onclick=()=>{cane(0);focus('choice0')};
   say('What can a record of the strike tell us? Whose private fears and decisions might never have been written down?')
  }
  if(i)focus('choice0');
 }
 function deal(){
  hud('Only in Jamaica?','A fictional dilemma');
  head('Unwritten rules · Inspired by Chapter 24','We have a <em>deal?</em>','A neighbour quotes J$8,000 to paint the gate. You know each other well. How do you settle the details?');
  scene.innerHTML='<div class="bill"><small>WORK ESTIMATE</small><b>One gate</b>Saturday / Yard work<div id="terms">Paint &amp; labour<br>Who supplies paint?</div><strong id="price">J$8,000</strong></div>';
  proof([],'An original scenario for discussion. The workbench is AI-illustrated. Both prices are fictional. People can read the same exchange differently.','excerpt.html#chapter-24','Read Chapter 24');
  say('');
  options(['Shake hands and get started','Text the price and what it covers'],i=>{
   $('terms').textContent=i?'Paint included · Both agree':'Labour only? Paint extra?';$('price').textContent=i?'J$8,000 agreed':'J$2,000 extra?';
   say(i?'You both have the same terms on your phones. Would that message feel like courtesy or distrust?':'You expected the paint to be included. Your neighbour thought you had it already. What could you have asked before work began?');
   control.innerHTML='<a class="solid" id="read" href="excerpt.html#chapter-24">Trust, Contracts, and Receipts</a>'+button('retry','Compare the other choice');

  window.LearnAnalytics?.finish();window.YardFinale?.("receipt",1);$('retry').onclick=()=>{deal();focus('choice'+(1-i))};focus('read')
  })
 }
 if(game==='village')village();else if(game==='cane')day();else deal()
};
