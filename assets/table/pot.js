// A short practice round. No login, remote data, user profiling or cooking timers.
(() => {
 const $=id=>document.getElementById(id), quiz=$('practice'), plate=$('pot-picture'), feet=$('practice-foot');
 const prompts=[
  ['rice','You have rice, a pot and four hungry people. Which “peas” are in our Sunday version?',['Red kidney beans','Garden peas'],0,'peas','A tin of cooked red kidney beans. Some families switch to gungo peas at Christmas.'],
  ['coconut','You’ve drained the beans. What goes in with the water to give these grains their richness?',['The clear coconut water','Milk from the coconut flesh'],1,'coconut','Coconut milk brings the richness. Coconut water is the clear liquid inside the nut.'],
  ['thyme','Time to season. You want the scent of the Scotch bonnet and less of its heat. What goes in?',['A whole, uncut pepper','A chopped pepper'],0,'thyme','Use a whole one or leave it out. Keep the skin intact and lift it out before serving.'],
  ['rice','The rice is in. The pot comes back to a boil. How do we finish it?',['Lid off and stir all the way','Cover tightly and turn it low'],1,'plate','Let the rice absorb the liquid. Give it five minutes off the heat with the lid on, then fluff.']
 ];
 const alt={rice:'A bowl of uncooked long-grain rice',coconut:'A coconut split to show the white flesh',peas:'Red kidney beans in an enamel cup',thyme:'Escallion, thyme, pimento berries and a Scotch bonnet',plate:'Rice and peas with a sprig of thyme'};
 let step=0,hits=0;
 const make=(tag,label,cl='')=>{const n=document.createElement(tag);n.textContent=label;n.className=cl;return n};
 function show(ingredient){
  const path='assets/table/'+ingredient+'.webp';
  if(plate.getAttribute('src')!==path){
   plate.src=path;plate.alt=alt[ingredient];
   if(window.islandMotion?.current()&&plate.animate)plate.animate([{opacity:.66,transform:'scale(.97)'},{opacity:1,transform:'none'}],{duration:270,easing:'ease-out'});
  }
 }
 function title(label,focus=true){
  const q=$('pot-question');q.textContent=label;
  if(focus){q.focus({preventScroll:true});quiz.scrollIntoView({block:'nearest'})}
 }
 function deal(focus=true){
  window.YardReply?.clear();
  const [picture,question,answers,good,after,note]=prompts[step];
  show(picture);
  document.querySelector('.pot-story section>.pot-link').hidden=false;
  $('pot-stage').textContent='Practice · '+(step+1)+' / 4';
  feet.replaceChildren();
  answers.forEach((label,j)=>{
    const b=make('button',label,'pot-pick');b.type='button';
    b.prepend(make('b','AB'[j]));feet.append(b);
    b.onclick=()=>{
     const ok=j===good,done=step===prompts.length-1;if(ok)hits++;
     show(after);
     $('pot-stage').textContent=done?hits+' of 4 right · Round complete':'Step '+(step+1)+' · '+(ok?'Got it':'In this pot');
     const next=make('button',done?'Try again':'Next step',done?'pot-link':'pot-action');next.type='button';
     feet.replaceChildren(make('p',note,'pot-answer'));
     window.YardReply?.show(feet.firstElementChild,ok,'pot',{before:true,previous:step===0?0:undefined,last:done?4:0});
     if(done){
      document.querySelector('.pot-story section>.pot-link').hidden=true;
      const recipe=make('a','Set the table','pot-action');recipe.href='#recipe';
      const pass=make('a','My passport','pot-link');pass.href='play.html#journeys';pass.dataset.stampLink='';
      feet.append(recipe,pass);
      window.dispatchEvent(new CustomEvent('yardstamp',{detail:'table'}));
     }
     feet.append(next);next.onclick=()=>{if(done){step=0;hits=0}else step++;deal()};
     title(done?'Dinner ready!':answers[good]+'.')
    }
  });
  title(question,focus)
 }
 quiz.hidden=false;deal(false);
 const amounts=[
  ['200 g','200 g','210 ml','160 ml','1 clove','1 stalk','2 sprigs'],
  ['400 g','400 g','420 ml','320 ml','3 cloves','2 stalks','3 sprigs'],
  ['600 g','600 g','630 ml','480 ml','4 cloves','3 stalks','5 sprigs']
 ];
 const selector=$('servings'),labels=Array.from(document.querySelectorAll('#ingredients [data-measure]'));
 selector.hidden=false;
 const choices=[...selector.querySelectorAll('button')];
 choices.forEach((b,i)=>b.onclick=()=>{
  choices.forEach(a=>a.setAttribute('aria-pressed',String(a===b)));
  labels.forEach((el,j)=>el.textContent=amounts[i][j]);
  $('pot-shop').href='what-to-cook.html#shop-rice-'+b.textContent.trim();
  $('portion-note').textContent='Quantities for '+b.textContent+' people. Use a pot with room for the rice to swell.';
 });
 $('print-meal').hidden=false;$('print-meal').onclick=()=>window.print();
})();
