// The date labels mark an episode in each life. Parish labels belong to the place link.
(()=>{
 const root=document.getElementById('heroes');
 const roster=[
  ["nanny","Nanny of the Maroons","Nanny","1720–1739","Portland","In the mountains, Nanny led Windward Maroons against British troops during the First Maroon War. She also passed down stories, songs and customs that helped keep her community together.","Blue and John Crow Mountains","blue-mountains","Who led Windward Maroons in the First Maroon War and helped keep African traditions alive?","nanny-of-the-maroons"],
  ["sharpe","Samuel Sharpe","Sharpe","1831–1832","St. James","After Baptist meetings, Sam Sharpe shared a plan. Enslaved people would refuse to work at Christmas to press for freedom and better treatment. The strike grew into the Christmas Rebellion.","Sam Sharpe Square","sam-sharpe-monument","Who organised the Christmas work stoppage that grew into the uprising of 1831?","samuel-sharpe"],
  ["bogle","Paul Bogle","Bogle","11 October 1865","St. Thomas","A Baptist deacon from Stony Gut, Bogle led a march to the Morant Bay courthouse over poverty and injustice. He was one of only 104 people in the parish eligible to vote.","Stony Gut","stony-gut-paul-bogles-home","Which deacon from Stony Gut led the march to the Morant Bay courthouse?","paul-bogle"],
  ["gordon","George William Gordon","Gordon","1865","St. Thomas","Gordon sold small plots of his land at low prices and helped farmers get fair prices for their crops. After the Morant Bay uprising, a military court convicted him without sufficient evidence. He was executed on 23 October.","Morant Bay Court House","morant-bay-court-house","Who divided his land into small farms and helped growers sell their produce at fair prices?","george-william-gordon"],
  ["garvey","Marcus Mosiah Garvey","Garvey","1914","St. Ann’s Bay","Garvey worked as a printer in Kingston. In 1914 he founded the Universal Negro Improvement Association in Jamaica. His call for Black pride and unity travelled around the world. In 1969 he became Jamaica’s first National Hero.","Garvey’s birthplace","marcus-garveys-birthplace-st-anns-bay","Which printer founded the Universal Negro Improvement Association and became Jamaica’s first National Hero?","marcus-mosiah-garvey"],
  ["manley","Norman Washington Manley","Manley","1961–1962","Manchester","Manley wanted Jamaica to stay in the West Indies Federation. As Premier, he put the question to voters. When they chose to leave, he chaired the committee that shaped the Constitution for an independent Jamaica.","Roxborough","roxborough-norman-manleys-birthplace","Which Premier let voters decide whether Jamaica should stay in the West Indies Federation?","norman-washington-manley"],
  ["bustamante","Sir Alexander Bustamante","Bustamante","6 August 1962","Hanover","Long before independence, Bustamante wrote letters to the newspapers about poverty. In 1938 he stood with workers demanding better conditions. When Jamaica became independent, he became its first Prime Minister.","Blenheim","blenheim-bustamantes-birthplace","Which labour leader became Jamaica’s first Prime Minister on Independence Day?","sir-alexander-bustamante"]
 ].map(([id,name,short,when,area,story,place,landmark,question,source])=>({
   id,name,short,when,area,story,place,landmark,question,
   bio:'https://jis.gov.jm/information/heroes/'+source+'/',
   picture:'assets/roots/heroes/'+id+'.webp'
 }));
 window.nationalHeroes=roster;
 if(!root)return;
 const byId=id=>roster.find(h=>h.id===id);
 const art=h=>'<img alt="" width="414" height="414" src="'+h.picture+'" loading="lazy">';
 const step=n=>String(n).padStart(2,'0');
 const gallery=root.querySelector('.nh-space');
 const tab=root.querySelector('.nh-toggle');
 let current=roster[0],deck=[],score=0,round=0;
 const address=h=>'#hero-'+h.id;
 const mode=()=>location.hash==='#heroes-quiz';
 const heroLink=h=>'<a href="'+address(h)+'" aria-label="Read about '+h.name+'" title="'+h.name+'" '+(current===h?'aria-current="true"':'')+'>'+art(h)+'<span>'+h.short+'</span></a>';
 const visit=h=>'<a class="nh-visit" href="/alive/?landmark='+h.landmark+'"><svg viewBox="0 0 24 24" aria-hidden="true" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M19.5 9C19.5 14 12 22 12 22S4.5 14 4.5 9a7.5 7.5 0 0 1 15 0Z"/><circle cx="12" cy="9" r="2.5"/></svg><span>'+h.place+' · '+h.area+'</span></a>';
 const bio=h=>'<a class="nh-bio" href="'+h.bio+'">JIS biography</a>';
 function show(h,focus){
   current=h;
   const i=roster.indexOf(h), next=roster[(i+1)%roster.length];
   tab.href='#heroes-quiz';tab.textContent='Quiz me';
   gallery.innerHTML=`
   <nav class="nh-cast" aria-label="Choose a National Hero">${roster.map(heroLink).join('')}</nav>
   <div class="nh-panel">
    <div class="nh-pic">${art(h)}<span>${step(i+1)} / 07</span></div>
    <div class="nh-name"><span>${h.when}</span><h3>${h.name}</h3></div>
    <div class="nh-copy">
     <p>${h.story}</p>
     <div class="nh-links"><a href="heroes.html?story=${h.id}" class="nh-play">Play the story · 3D</a>${visit(h)}${bio(h)}</div>
    </div>
   </div>
   <div class="nh-base"><span>AI illustrations · Imagined likenesses</span><a class="nh-next" href="${address(next)}">Next · ${next.short}</a></div>`;
   if(focus)gallery.querySelector('[aria-current]').focus({preventScroll:true});
 }
 function shuffle(items){
   const copy=items.slice();
   for(let i=copy.length-1;i>0;i--){
     const j=Math.floor(Math.random()*(i+1));
     [copy[i],copy[j]]=[copy[j],copy[i]];
   }
   return copy;
 }
 function ask(focus=false){
   window.YardReply?.clear();
   if(round===0){deck=shuffle(roster);score=0}
   const h=deck[round];
   tab.textContent='Read stories';tab.href=address(current);
   const choices=shuffle([h,...shuffle(roster.filter(v=>h!==v)).slice(0,2)]);
   gallery.innerHTML=`
   <div class="nh-question">
    <div class="nh-count"><span>Who am I? · ${round+1} of 7</span><span>${score} correct</span></div>
    <h3 tabindex="-1">${h.question}</h3>
    <div class="nh-options">${choices.map(v=>'<button type="button" data-pick="'+v.id+'">'+art(v)+'<span>'+v.name+'</span></button>').join('')}</div>
    <div class="nh-feedback" role="status"></div>
   </div>
   <div class="nh-base">AI illustrations · Imagined likenesses</div>`;
   if(focus)gallery.querySelector('h3').focus({preventScroll:true});
 }
 function reveal(btn){
   if(btn.disabled||!mode())return;
   const h=deck[round],correct=btn.dataset.pick===h.id;
   if(correct)score++;
   const buttons=gallery.querySelectorAll('[data-pick]');
   buttons.forEach(b=>{b.disabled=true;b.classList.toggle('nh-right',b.dataset.pick===h.id)});
   gallery.querySelector('.nh-count span:last-child').textContent=score+' correct';
   const end=round===6;
   gallery.querySelector('.nh-feedback').innerHTML=`
    <p><b>${correct?'Right!':'The answer is'} ${h.name}.</b> ${h.story}</p>
    ${end?'<p class="nh-score">You got '+score+' out of 7.</p>':''}
    <div class="nh-links"><button type="button" class="nh-more">${end?'Play again':'Next question'}</button>
      <a href="${address(h)}">Read the profile</a>${bio(h)}</div>`;
   const feedback=gallery.querySelector('.nh-feedback');
   window.YardReply?.show(feedback.querySelector('p'),correct,'roots',{before:true});
   feedback.querySelector('.nh-more').focus({preventScroll:true});
   if(feedback.getBoundingClientRect().bottom>innerHeight)feedback.scrollIntoView({block:'nearest',behavior:'instant'});
 }
 function render(comingBack=false){
   round=0;
   if(mode())ask(comingBack);
   else show(byId(location.hash.slice(6))||roster[0],comingBack);
 }
 function route(){
   if(!/^#(heroes|heroes-quiz|hero-[a-z]+)$/.test(location.hash))return;
   render();
   root.scrollIntoView({block:'start',behavior:'instant'});
 }
 root.addEventListener('click',e=>{
   const button=e.target.closest('[data-pick],.nh-more');
   if(button){
     if(button.dataset.pick)reveal(button);
     else{round=(round+1)%roster.length;ask(true);root.scrollIntoView({block:'start',behavior:'instant'})}
     return;
   }
   const a=e.target.closest('a[href^="#hero"]');
   if(!a||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
   e.preventDefault();
   const fromQuiz=mode();
   if(a.hash!==location.hash)history.pushState(history.state,'',a.hash);
   render(e.detail===0||fromQuiz&&a!==tab);
   if(a===tab||fromQuiz||root.getBoundingClientRect().top< -88)root.scrollIntoView({block:'start',behavior:'instant'});
 });
 window.addEventListener('hashchange',route);
 render();
 if(/^#hero(es(-quiz)?|-[a-z]+)$/.test(location.hash)){
   if(document.readyState==='complete')route();
   else addEventListener('load',route,{once:true});
 }
})();
