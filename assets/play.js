(() => {
  'use strict';
  // The prompts use the same stops, records and historical prices as their linked pages.
  const stops = [
    ['taste','Taste','#a33e25','#ffb650'],
    ['wild','Wildlife','#165748','#a1ca8d'],
    ['town','Towns','#3e4578','#a2c5db'],
    ['money','Money','#7f333e','#ea9b70'],
    ['culture','Culture','#463765','#d5acd5']
  ];
  // Location, illustration, alt, question, choices, answer index, explanation, route, link.
  const trips = [[
    ['Boston Bay, Portland','assets/images/jamaica-plate.svg','A plate of grilled chicken with a lime wedge and side dishes.',
      'Smoke on the road at Boston Bay. What’s cooking?',
      ['Oxtail','Jerk chicken','Curry goat'],1,
      'Boston Bay is famous for its jerk stands. For curry goat, try the stop on Spur Tree Hill in the food guide.',
      'market.html#eat','Find a food stop'],
    ['Blue Mountains','alive/assets/forest.svg','A hummingbird in a mountain forest.',
      'Long tail feathers. A flash of green. Which bird is this?',
      ['Doctor bird','Jamaican owl','Yellow-billed parrot'],0,
      'The male doctor bird has two long tail streamers. This hummingbird is Jamaica’s national bird.',
      'alive/?view=wild&habitat=forest','Visit the forest'],
    ['Mandeville, Manchester','alive/assets/around-town.svg','A town park, market, library and post office near each other.',
      'You’re meeting at Mandeville Greens. Which park is that?',
      ['Harmony Beach Park','Emancipation Park','Cecil Charlton Park'],2,
      'Cecil Charlton Park also goes by Mandeville Greens. Look across from Porus Bus Park.',
      'alive/?view=towns&town=mandeville&service=park','Visit Mandeville'],
    ['Cross Roads · 3–4 Aug 2026','assets/images/bread.svg','A sliced hard dough loaf.',
      'The loaf cost J$560. You paid J$1,000. Your change?',
      ['J$440','J$540','J$640'],0,
      'J$1,000 less J$560 leaves J$440. That was the surveyed price for a 2 lb National loaf at Hi-Lo in Cross Roads.',
      'life-costs.html#food-shop','Try the J$1,000 shop'],
    ['The book · Chapter 24','assets/play-journal.svg','A receipt resting on an open book.',
      'The deadline passes. What was missing in the chapter 24 story?',
      ['A price','A timeline','A written record'],2,
      'Both sides agreed on a price and a timeline. Without a text or receipt, it came down to one person’s word against the other’s.',
      '/excerpt.html#chapter-24','Read the excerpt']
  ],[
    ['Harbour Street, Kingston','alive/assets/stall.svg','A market stall with colourful fruits and vegetables.',
      'You order Jamaica’s national dish. What’s on your plate?',
      ['Jerk chicken','Oxtail','Ackee and saltfish'],2,
      'Ackee and saltfish is Jamaica’s national dish. The food guide takes you to Harbour Street in Kingston to try it.',
      'market.html#eat','See where to eat'],
    ['Portland Bight','alive/assets/reef.svg','A hawksbill turtle swimming by coral and sea sponges.',
      'What food does a hawksbill turtle reach for in the reef?',
      ['Sea sponges','Mangoes','Sea salt'],0,
      'A hawksbill’s pointed beak can reach into gaps in coral to pull out sea sponges.',
      'alive/?view=wild&habitat=reef','Explore the reef'],
    ['Port Antonio','alive/assets/around-town.svg','An illustrated town centre and library.',
      'Which parish library would you visit in Port Antonio?',
      ['St. Mary','Portland','Manchester'],1,
      'Portland Parish Library is in Port Antonio. The town guide also lists the post office and hospital.',
      'alive/?view=towns&town=port-antonio&service=library','Find the library'],
    ['At the counter · 4 May 2026','assets/images/patty.svg','A golden beef patty, cut open at the edge.',
      'One patty cost J$320. How many could J$1,000 buy?',
      ['Two','Three','Four'],1,
      'Three cost J$960, leaving J$40. This uses the standard beef patty price Tastee announced for 4 May 2026.',
      'life-costs.html#at-the-counter','Check the patty price'],
    ['Culture · Road March','assets/images/kingston-road-march-xaymacan.jpg','Costumed masqueraders on a city street.',
      'Which city’s Road March is featured in Carnival Signal?',
      ['Kingston','Port Antonio','Mandeville'],0,
      'This is the Kingston Road March. Carnival Signal explores five ways to read the same photograph.',
      'carnival-signal.html','Open Carnival Signal']
  ]];
  const $=id=>document.getElementById(id);
  const fmt=i=>String(i+1).padStart(2,'0');
  const days=stops.length;
  const fresh=trip=>({trip,active:0,picks:Array(days).fill(null)});
  const key='jamaica-pulse:island-passport:1';
  let state=fresh(0), persistent=true;
  try {
    const cached=JSON.parse(localStorage.getItem(key));
    if(cached && [0,1].includes(cached.trip) && Number.isInteger(cached.active) &&
       cached.active>=0 && cached.active<=days && Array.isArray(cached.picks) &&
       cached.picks.length===days && cached.picks.every(x=>x===null||[0,1,2].includes(x)) &&
       (cached.active!==days || !cached.picks.includes(null))) state=cached;
  } catch {persistent=false}
  const create=(tag,text,cls='')=>{
    const item=document.createElement(tag);
    if(text!==null)item.textContent=text;
    if(cls)item.className=cls;
    return item;
  };
  function button(text,cls,fn) {
    const el=create('button',text,cls);el.type='button';el.onclick=fn;return el;
  }
  function link(text,url){
    const el=create('a',text);el.href=url;return el;
  }
  const stamps=stops.map(([id,title,ink,paper],i)=>{
    const b=button(null,'stop',()=>go(i));
    b.style.setProperty('--ink',ink);b.style.setProperty('--tint',paper);
    const icon=create('span',null,'badge');
    icon.innerHTML='<svg viewBox="0 0 60 44" aria-hidden="true"><use href="assets/play-stamps.svg#'+id+'"/></svg>';
    b.append(icon,create('span',title));
    $('stamp-list').append(b);return b;
  });
  function save() {
    if(persistent){
      try{localStorage.setItem(key,JSON.stringify(state))}
      catch{persistent=false}
    }
    $('saved').textContent=persistent?'Progress saved in this browser only.':'Storage unavailable. Progress lasts until you leave this page.';
  }
  function go(i) {
    state.active=i;render('move');
  }
  function earn(i,answer) {
    if(i!==state.active||state.picks[i]!==null)return;
    if(state.picks.every(v=>v===null)){window.YardLegends?.begin();window.LearnAnalytics?.start();}state.picks[i]=answer;render('stamp');
  }
  function setScene(item,i){
    const [caption,url,alt]=item;
    if($('scene-image').getAttribute('src')!==url)$('scene-image').src=url;
    $('scene-image').alt=alt;
    $('where').textContent=caption;
    $('post-no').textContent=i===days?'★ ★ ★':fmt(i)+' / 05';
    $('postcard').dataset.scene=url.split('/').pop().split('.')[0];
    $('postcard').style.setProperty('--tint',stops[i]?.[3]||'#faba43');
    $('postcard').querySelector('.cancel').hidden=i!==days&&state.picks[i]===null;
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function celebrate(node) {
    if(reduced.matches||typeof node.animate!=='function')return;
    node.animate([{transform:'rotate(-18deg) scale(1.75)',opacity:0},{transform:'rotate(-16deg) scale(.9)',opacity:1,offset:.58},{transform:'rotate(-16deg) scale(1)'}],{duration:370,easing:'ease-out'});
    for(let n=0;n<9;n++){
      const a=n*2*Math.PI/9;
      const s=create('i','✦','spark');
      node.append(s);
      s.animate([{transform:'translate(-50%,-50%) scale(0)'},{opacity:1,offset:.48},{opacity:0,transform:'translate(calc(-50% + '+90*Math.cos(a)+'px),calc(-50% + '+90*Math.sin(a)+'px)) rotate(95deg) scale(1.18)'}],{duration:620,delay:110,easing:'ease-out'}).onfinish=()=>s.remove();
    }
  }
  function render(how) {
    window.YardReply?.clear();
    const {trip,active:i,picks}=state;
    const count=picks.filter(n=>n!==null).length;
    const deck=trips[trip], done=i===days;
    const activity=$('activity');
    activity.replaceChildren();
    $('edition').textContent=fmt(trip);
    $('stamps').hidden=false;$('album').hidden=count<days||done;
    $('progress').textContent=count+' of 5 stamps';
    $('reset').hidden=count===0;
    stamps.forEach((el,j)=>{
      const yes=picks[j]!==null;
      el.classList.toggle('earned',yes);
      if(i===j)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');
      el.setAttribute('aria-label',stops[j][1]+', stop '+(j+1)+', '+(yes?'stamp collected':'find this stamp'));
    });
    const section=create('p',done?'Stamp album · Complete':fmt(i)+' / 05  ·  '+stops[i][1],'mono topic');
    const heading=create('h2',null);
    heading.tabIndex=-1;
    heading.setAttribute('aria-describedby','progress');
    activity.append(section,heading);
    if(done){
      setScene(['Jamaica · Five stops','assets/play-finish.svg','An island, sea and a trail of stars.'],days);
      heading.textContent='All five stamps!';
  if(how==='move'&&!state.submitted){state.submitted=true;const right=picks.filter((v,j)=>v===deck[j][5]).length;window.YardLegends?.finish(String(trip),right,[right,days-right],'activity',true)}
  if(how==='move')window.YardFinale?.("passport",picks.every((c,j)=>c===deck[j][5])?2:1);
      const album=create('div',null,'album');
      deck.forEach(([caption,,,,,,url],j)=>album.append(link(stops[j][1]+'  ·  '+caption,url)));
      activity.append(create('p','Open a story or choose a stamp to revisit its clue.'),album,
        button('Play the other five clues','next',()=>{state=fresh(1-trip);render('move')}));
      activity.append(link('From chapter 24 · Trust, contracts & receipts','/excerpt.html#chapter-24'));
    }else{
      const item=deck[i];
      const [,,,question,choices,answer,explanation,url,more]=item;
      const choice=picks[i];
      setScene(item,i);
      if(choice===null){
        heading.textContent=question;
        const answers=create('div',null,'answers');
        answers.setAttribute('role','group');answers.setAttribute('aria-label','Choose an answer');
        choices.forEach((option,n)=>{
          const b=button(null,'choice',()=>earn(i,n));
          const letter=create('span','ABC'[n]);
          letter.setAttribute('aria-hidden','true');
          b.append(letter,create('b',option));
          answers.append(b);
        });
        activity.append(answers);
      }else{
        section.textContent=fmt(i)+'  ·  '+stops[i][1]+' stamp collected';
        heading.textContent=choice===answer?'You got it!':choices[answer]+'.';
        const recap=create('p',choice===answer?choices[answer]:('You picked '+choices[choice]+'.'),'recap');
        const note=create('p',explanation,'explanation');
        note.id='meaning';recap.id='verdict';
        heading.setAttribute('aria-describedby','verdict meaning progress');
        activity.append(recap,note);
        if(how==='stamp')window.YardReply?.show(recap,choice===answer,'passport',{previous:count===1?0:undefined,id:'pass-'+trip+'-'+i});
        const next=button(count===days?'See my five stamps':'Next stop','next',()=>{
          let pos=i;
          for(let pass=0;pass<days;pass++){pos=(pos+1)%days;if(picks[pos]===null)break}
          go(count===days?days:pos);
        });
        activity.append(next,link(more,url));
      }
      if(item[1].includes('xaymacan')){
        const credit=create('small',null,'credit');
        credit.append(link('Xaymacan / Tuson Photography','https://commons.wikimedia.org/wiki/File:Jamaica_Carnival_Masqueraders.jpg'),' · ',link('CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'),', resized and cropped');
        activity.append(credit);
      }
    }
    save();
    if(how){
      heading.focus({preventScroll:true});
      if(matchMedia('(max-width:760px)').matches) $('passport').scrollIntoView({block:'start'});
      else if(heading.getBoundingClientRect().top<0)heading.scrollIntoView({block:'center'});
      if(done)celebrate($('postcard').querySelector('.cancel'));
    }
  }
  $('album').onclick=()=>go(days);
  const reset=$('reset-prompt');
  $('reset').onclick=()=>{reset.returnValue='keep';reset.showModal()};
  reset.onclose=()=>{if(reset.returnValue==='clear'){state=fresh(state.trip);render('move')}};
  render();
})();
