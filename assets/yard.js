(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const panel=$('play'),stage=$('game'),packs=[...$('packs').querySelectorAll('button')];
  const number=n=>String(n).padStart(2,'0');
  const make=(tag,txt,style='')=>{
    const el=document.createElement(tag);
    if(txt!==null)el.textContent=txt;
    if(style)el.className=style;
    return el;
  };
  function button(txt,style,fn){
    const b=make('button',txt,style);b.type='button';b.onclick=fn;return b;
  }
  function link(txt,url){
    const a=make('a',txt);a.href=url;a.target='_blank';a.rel='noopener noreferrer';
    a.setAttribute('aria-label',txt+' (opens in a new tab)');return a;
  }
  const shuffled=items=>{
    const copy=items.slice();
    for(let i=copy.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [copy[i],copy[j]]=[copy[j],copy[i]];
    }
    return copy;
  };
  const original=window.JAMAICAN_BANK||[];
  const extras=(window.YARD_CLUES||[]).map(c=>({
    id:c.id,category:c.group==='film'?'Film':c.group==='culture'?'Poetry':'Music',
    question:c.q,choices:c.options,answer:0,note:c.fact,publisher:c.source,source:c.url
  }));
  const more=window.YARD_MORE||{who:[],film:[],mix:[]};
  const who=extras.filter(c=>c.category!=='Film').concat(original.filter(c=>c.id==='koffee'),more.who);
  const film=extras.filter(c=>c.category==='Film').concat(more.film);
  const scenes={Music:'sound',Arts:'arts',Sport:'sport',Food:'food',Traditions:'yard',Talk:'road'};
  const artAlias={'better-mus-come':'camera','shottas':'camera','ivan':'harder','ring-ding':'miss-lou'};
  artAlias['six-love']='dominoes';
  const artId=c=>c.art||artAlias[c.id]||c.id;
  const isPrint=c=>!!c.art||extras.includes(c)||c.id==='koffee'||!!artAlias[c.id];
  const scene=c=>/^school[0-8]$/.test(c.art)?'assets/images/schoolyard/'+c.art.slice(-1)+'.jpg':/^yard[0-6]$/.test(c.art)?'assets/images/crew/'+c.art.slice(-1)+'.jpg':artId(c)==='dominoes'?'assets/images/crew/7.jpg':artId(c)==='patty'?'assets/images/crew/8.jpg':isPrint(c)?'assets/images/yard/'+artId(c)+'.jpg':scenes[c.category]==='road'?'assets/images/route-morning-720.webp':'assets/images/jamaican-'+scenes[c.category]+'.svg';
  const descriptions={
    tiger:'A singer in a striped suit and dark glasses holding a microphone',toots:'A smiling singer with a bandanna and dark glasses',
    shabba:'A deejay with a high flat top, dark shades and a gold chain',yellowman:'A deejay with a pale afro, tinted glasses and a mesh vest',
    'super-cat':'A deejay with a thin moustache, dark glasses and a brimmed hat','u-roy':'A smiling deejay with a grey beard at a microphone',
    'sister-nancy':'A singer with her locs tied up and gold hoop earrings','jimmy-cliff':'A young singer with a short Afro against green rays',
    'miss-lou':'A smiling woman in a plaid headwrap and matching blouse','king-tubby':'A studio engineer beside a reel-to-reel machine',
    koffee:'A young artist with braided hair and a white vest','lady-saw':'A dancehall star with gold hoop earrings and long dark hair',
    spice:'A dancehall artist with vivid blue hair','marcia-griffiths':'A singer in an elaborate green and gold headwrap',
    'millie-small':'A smiling young singer in a white blouse with a bouffant hairstyle',
    camera:'A vintage film camera framed by palms',harder:'A studio microphone and a seven-inch record',
    'dancehall-queen':'Gold heels on a chequered dance floor',sprinter:'Spikes on a running track',
    'ghetta-life':'Red boxing gloves in a gym',rockers:'A motorcycle parked beside sound system boxes',
    'smile-orange':'An open-air hotel restaurant overlooking the sea'
  };
  const {topics,cards:yardie}=window.SCHOOLYARD||{topics:[],cards:[]};
  // The library contains both three- and four-choice questions. Exclude
  // incomplete records before dealing instead of rendering an empty hand.
  const playable=q=>q&&typeof q.question==='string'&&q.question.trim()&&
    Array.isArray(q.choices)&&[3,4].includes(q.choices.length)&&
    q.choices.every(s=>typeof s==='string'&&s.trim())&&
    new Set(q.choices.map(s=>s.trim().toLowerCase())).size===q.choices.length&&
    Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.choices.length;
  const modes=Object.fromEntries(Object.entries({yardie,who,film,mix:original.concat(more.mix)})
    .map(([k,rows])=>[k,rows.filter(playable)]));
  const canDeal=k=>k==='yardie'?topics.length===5&&topics.every(t=>modes.yardie.filter(c=>c.category===t).length>=2):
    k==='mix'?Object.keys(scenes).every(t=>modes.mix.some(c=>c.category===t)):modes[k].length>=6;
  let size=10;
  const states=new Map(),pools=new Map(),collection=new Map();
  let state,mode;
  function draw(key,bank,exclude,opener){
    let pool=pools.get(key);
    if(!pool?.length){
      pool=shuffled(bank);
      if(opener&&!pools.has(key)){
        const pos=pool.findIndex(c=>c.id===opener);
        if(pos>=0)pool.unshift(...pool.splice(pos,1));
      }
      pools.set(key,pool);
    }
    const index=pool.findIndex(c=>!exclude.includes(c));
    return pool.splice(index<0?0:index,1)[0];
  }
  function deal(sample=false){
    const hand=[];
    if(mode==='yardie'){

      let seen=[];
      try{const v=JSON.parse(localStorage.getItem('yardie-dealt-v1')||'[]');if(Array.isArray(v))seen=v.filter(x=>typeof x==='string').slice(-150)}catch{}
      const older=new Map(seen.map((id,i)=>[id,i]));
      const groups=topics.map(t=>{
        const group=modes.yardie.filter(q=>q.category===t);
        if(sample)return group.slice(0,2);
        return shuffled(group).sort((a,b)=>(older.get(a.id)??-1)-(older.get(b.id)??-1)).slice(0,2);
      });
      for(let i=0;i<2;i++)for(const group of sample?groups:shuffled(groups))hand.push(group[i]);
      if(!sample){
        const ids=hand.map(q=>q.id),used=new Set(ids);
        try{localStorage.setItem('yardie-dealt-v1',JSON.stringify(seen.filter(id=>!used.has(id)).concat(ids).slice(-150)))}catch{}
      }
    }else if(mode==='mix'){
      // Keep one of each of the six topics in the original culture quiz.
      for(const category of shuffled(Object.keys(scenes))){
        const cards=modes.mix.filter(q=>q.category===category);
        if(cards.length)hand.push(draw(category,cards,hand));
      }
    }else{
      while(hand.length<size)hand.push(draw(mode,modes[mode],hand,mode==='who'?'bolt':'dancehall-queen'));
    }
    state={hand,index:0,picks:[],order:hand.map(c=>shuffled(c.choices.map((_,i)=>i))),assists:new Map()};
    if(sample){
      state.sample=true;state.index=size;
      state.picks=hand.map((q,i)=>[0,3,8].includes(i)?(q.answer+1)%q.choices.length:q.answer);
    }else states.set(mode,state);
  }
  function select(move=false){
    mode=location.hash.slice(1);
    const sample=mode==='sample';
    if(!Object.hasOwn(modes,mode))mode='yardie';
    size=mode==='yardie'?10:6;
    $('length').textContent=size===10?'10 questions · 5 topics':'6 questions';
    $('sample').hidden=sample;
    $('grooves').style.gridTemplateColumns='repeat('+size+',1fr)';
    $('stock').textContent=new Set(Object.values(modes).flat().map(c=>c.id)).size+' questions in all';
    packs.forEach(b=>b.setAttribute('aria-pressed',String(mode===b.dataset.mode)));
    if(!canDeal(mode)){
      stage.className='set no-art';$('scene').hidden=true;$('progress').hidden=true;$('badge').hidden=true;
      state=null;panel.replaceChildren(make('h2','This pack didn’t load.'),make('p','Choose another pack or reload to get the missing cards.'),button('Reload pack','primary',()=>location.reload()));
      return;
    }
    state=states.get(mode);if(sample||!state)deal(sample);render(move);
  }
  packs.forEach(b=>b.onclick=()=>{
    if(mode===b.dataset.mode&&state&&!state.sample){
      if(panel.querySelector('.choices')){
        focusTitle(panel.querySelector('h2'),['place']);
        showChoices();
      }
      else panel.querySelector('.primary')?.scrollIntoView({block:'nearest',behavior:'instant'});
      return
    }
    history.pushState(null,'','#'+b.dataset.mode);select(true);
  });
  window.addEventListener('hashchange',()=>{
    const hash=location.hash.slice(1);
    if(!hash||hash==='sample'||Object.hasOwn(modes,hash))select(true);
  });
  const score=()=>state.picks.filter((pick,i)=>state.hand[i].answer===pick).length;
  function focusTitle(title,ids=[]){
    title.tabIndex=-1;
    if(ids.length)title.setAttribute('aria-describedby',ids.join(' '));
    title.focus({preventScroll:true});
    const room=stage.getBoundingClientRect();
    if(room.top<0||room.bottom>innerHeight-3){
      const block=stage.offsetHeight<innerHeight-15||state.index===size?stage:$('round');
      block.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  function pop(el){
    if(!window.islandMotion?.current())return;
    el.animate?.([{opacity:.3,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:245,easing:'ease-out'});
  }
  // On a short screen a complete question can sit just above the fold
  // while every answer is below it. Reveal only as much as is necessary.
  function showChoices(){
    const list=panel.querySelector('.choices'),title=panel.querySelector('h2');
    if(!list||!title)return;
    const bottom=list.getBoundingClientRect().bottom;
    const top=title.getBoundingClientRect().top;
    const vh=window.visualViewport?.height||innerHeight;
    if(bottom>vh-14||top<0){
      const minimum=bottom-vh+14;
      const start=[$('main').querySelector('.title'),$('packs'),stage,$('round')]
        .map(el=>el.getBoundingClientRect().top-7)
        .find(y=>y>=minimum&&y<=top-7);
      window.scrollBy({top:top<0?top-14:start??Math.min(top-14,minimum),behavior:'instant'});
    }
  }
  function answers(q,order,choose){
    const list=make('div',null,'choices');
    list.setAttribute('role','group');list.setAttribute('aria-label','Choose an answer');
    for(const [i,n] of order.entries()){
      const b=button(null,'pick',()=>choose(n,b));
      const key=make('span','ABCD'[i]);key.setAttribute('aria-hidden','true');
      b.append(key,make('b',q.choices[n]));list.append(b)
    }
    return list
  }
  function reference(q){
    const row=make('div',null,'references');row.append(link(q.publisher,q.source));
    if(q.route&&q.routeLabel)row.append(link(q.routeLabel,q.route));
    return row;
  }
  // Replace the element itself. Even a cached, slow or failed portrait
  // cannot bleed through the next card or its accessibility tree.
  function freshScene(){
    const img=new Image(410,410);img.id='scene';img.alt='';img.hidden=true;
    $('scene').replaceWith(img);return img;
  }
  const motionAllowed=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches&&window.islandMotion?.current()&&Element.prototype.animate;
  let party;
  function celebrate(from){
    if(!motionAllowed())return;
    party?.remove();
    const layer=party=make('div',null,'yard-burst');
    layer.setAttribute('aria-hidden','true');document.body.append(layer);
    const rect=from.getBoundingClientRect(),x=rect.left+rect.width/2,y=Math.max(62,Math.min(innerHeight-64,rect.top+rect.height/2));
    const flights=Array.from({length:innerWidth<600?38:64},(_,i)=>{
      const bit=make('i',null);layer.append(bit);
      const dx=(Math.random()-.5)*Math.min(innerWidth,780),rise=65+Math.random()*175,spin=(Math.random()-.5)*1050;
      const frames=Array.from({length:19},(_,j)=>{
        const t=j/18;
        return {transform:'translate3d('+(x+dx*t)+'px,'+(y-4*rise*t*(1-t)+t*t*235)+'px,0) rotate('+spin*t+'deg) scaleY('+(.65+.35*Math.cos(13*t+i))+')',opacity:Math.min(1,5*(1-t))};
      });
      return bit.animate(frames,{duration:950+Math.random()*650,delay:Math.random()*115,fill:'both'}).finished;
    });
    Promise.allSettled(flights).then(()=>layer.remove());
  }
  function picture(q,answered){
    const img=freshScene();
    stage.classList.toggle('mystery',!answered);
    if(answered){
      img.onerror=()=>{if(img.isConnected){img.hidden=true;stage.classList.add('no-art');$('caption').textContent='Illustration unavailable'}};
      img.alt=mode==='who'?'Illustration of '+q.choices[q.answer]:descriptions[artId(q)]||'';
      img.hidden=false;img.src=scene(q);
    }
    $('caption').textContent=answered?(isPrint(q)?'AI illustration':'Jamaica Pulse illustration'):'Pick to reveal';
    $('side').textContent=mode==='who'?(answered?q.choices[q.answer]:'Who am I?'):mode==='film'?'Film night':answered?q.category:'Yard cards';
    $('track').textContent=number(state.index+1);
  }
  function count(){
    const {index,hand,picks}=state;
    $('place').textContent='Card '+number(index+1)+' / '+number(size);
    $('hits').textContent=score()+' correct';
    $('grooves').replaceChildren(...hand.map((q,i)=>make('i',null,picks.length>i?(picks[i]===q.answer?'hit':'learned'):i===index?'current':'')));
  }
  function render(move=true){
    party?.remove();
    stage.querySelector('.face').getAnimations?.().forEach(a=>a.cancel());
    const {index,hand,picks}=state;
    if(index===hand.length){finish(move);return}
    const q=hand[index],answered=picks.length>index;
    stage.className='set';$('progress').hidden=false;$('badge').hidden=true;
    picture(q,answered);count();
    if(answered){reveal(q,picks[index],move);return}
    const title=make('h2',q.question);
    const choices=answers(q,state.order[index],n=>{
      if(index!==state.index||state.picks.length!==index||state.hand[index]!==q)return;
      state.picks.push(n);collect(q);render();
      if(state.picks.length===size)window.LearnAnalytics?.record('quiz_complete',{pack:mode});
      if(motionAllowed()){
        stage.querySelector('.face').animate([
          {transform:'perspective(900px) rotateY(88deg) scale(.94)'},
          {transform:'perspective(900px) rotateY(-5deg) scale(1.02)',offset:.76},
          {transform:'perspective(900px) rotateY(0) scale(1)'}
        ],{duration:460,easing:'ease-out'});
        if(n===q.answer)celebrate($('response'));
      }
    });
    const assist=button('Take a 50/50','help',event=>{
      state.assists.set(index,shuffled(state.order[index].filter(n=>n!==q.answer))[0]);narrow();
      if(event.detail===0&&!matchMedia('(pointer:coarse)').matches) choices.querySelector('button:not([disabled])').focus({preventScroll:true}); else focusTitle(title);
    });
    function narrow(){
      const right=state.order[index].indexOf(q.answer);
      const other=state.order[index].indexOf(state.assists.get(index));
      Array.from(choices.children).forEach((b,i)=>{b.disabled=i!==right&&i!==other});
      assist.textContent='Down to two';assist.disabled=true;
    }
    if(state.assists.has(index))narrow();
    panel.replaceChildren(title,choices,assist);
    if(move){focusTitle(title,['place']);showChoices();pop(choices)}
  }
  function reveal(q,n,move){
    const correct=q.answer===n;
    stage.classList.add('feedback');stage.classList.toggle('correct',correct);
    const report=make('p',correct?'Right on!':'Your pick · '+q.choices[n],'response');
    report.id='response';
    const title=make('h2',q.choices[q.answer]);title.setAttribute('aria-label','Answer: '+q.choices[q.answer]);
    const desc=make('p',q.note,'note');desc.id='context';
    const next=button(state.index===size-1?'Reveal my character':'Next card','primary',()=>{state.index++;render()});
    const review=make('details',null,'answered-card');
    review.append(make('summary','Question and choices'),make('p',q.question),markedChoices(q,state.order[state.index],n));
    review.open=matchMedia('(min-width: 950px) and (min-height: 580px)').matches;
    panel.replaceChildren(report,title,desc,next,reference(q),review);
    if(move){focusTitle(title,['response','context','hits']);pop(report)}
  }
  function markedChoices(q,order,pick){
    const opts=make('ol',null,'marked-choices');
    for(const i of order){
      const ok=i===q.answer,selected=i===pick;
      const item=make('li',null,ok?'right':selected?'missed':'');
      item.append(make('b',q.choices[i]));
      if(ok||selected)item.append(make('small',ok?(selected?'Correct pick':'Correct'):'You chose'));
      opts.append(item)
    }
    return opts
  }
  // Practice is scoped to its own card. It never consumes a draw, changes
  // the score, spends a hint or sends a key press to the scored round.
  function practice(q,thumb){
    const part=make('div',null,'practice');
    function ask(move=false){
      thumb.replaceChildren();thumb.className='sealed-thumb';
      const order=shuffled(q.choices.map((_,i)=>i));
      const pick=n=>{
        if(!part.isConnected)return;
        const art=new Image(60,60);art.alt='';art.src=scene(q);
        art.onerror=()=>{art.hidden=true};
        thumb.className='open-thumb';thumb.replaceChildren(art);
        const label=make('p',n==null?'The answer':n===q.answer?'Right on!':'Now you know','practice-result');
        const answer=make('strong',q.choices[q.answer]);
        label.tabIndex=-1;label.append(answer);
        part.replaceChildren(label,markedChoices(q,order,n),make('p',q.note),reference(q),button('Try again','study-link',()=>ask(true)));
        label.focus({preventScroll:true});
        if(label.getBoundingClientRect().top<0)label.scrollIntoView({block:'start',behavior:'instant'});
        if(n===q.answer)celebrate(label);
      };
      const opts=answers(q,order,pick);
      opts.setAttribute('aria-label',q.question);
      part.replaceChildren(opts,button('Show answer','study-link',()=>pick(null)));
      if(move)opts.firstElementChild.focus()
    }
    ask();return part
  }
  function collect(q){
    if(collection.has(q.id))return;
    collection.set(q.id,q);$('album').hidden=false;
    $('peek').querySelector('span').textContent=collection.size;
    const details=make('details',null,'entry'),label=make('summary',null),thumb=make('span',null);
    thumb.setAttribute('aria-hidden','true');
    label.append(thumb,make('span',q.question));
    details.append(label,practice(q,thumb));
    $('collection').prepend(details);
  }
  $('peek').onclick=()=>{
    const shelf=$('collection');shelf.hidden=!shelf.hidden;
    $('peek').setAttribute('aria-expanded',String(!shelf.hidden));
    if(!shelf.hidden)$('album').scrollIntoView({block:'nearest'});
  };
  function study(){
    const subject=$('subject').value;
    const items=modes.yardie.filter(q=>q.category===subject).map(q=>{
      const details=make('details',null,'entry'),label=make('summary',null),thumb=make('span',null);
      thumb.setAttribute('aria-hidden','true');
      label.append(thumb,make('span',q.question));
      details.append(label,practice(q,thumb));
      details.addEventListener('toggle',()=>{
        if(!details.open)return;
        const bottom=details.getBoundingClientRect().bottom;
        if(bottom>innerHeight-8)details.scrollIntoView({block:'start',behavior:'instant'})
      });
      return details;
    });
    if(items.length)$('study').replaceChildren(...items);
    else $('study').replaceChildren(make('p','These questions didn’t load. Try another topic or reload the pack.'));
  }
  if(topics.length){
    $('lessons').hidden=false;
    topics.forEach(t=>$('subject').add(new Option(t,t)));
    $('subject').onchange=study;study();
  }
  const players=[
    ['Island Explorer','Nia','You’ve unfolded the map and already found a shortcut to the beach. Six new stories in your pocket for the trip back.'],
    ['Riddim Rookie','Dre','One tune caught your ear. You’re the one who stays by the speaker till the selector plays it again.'],
    ['Route Taxi Scout','Tash','Two stops down. You’re by the window with the camera, catching the signs everybody else drives past.'],
    ['Pan Chicken Boss','Roy','Three right. Halfway through the round and a line has already formed at your drum. Somebody save me a festival.'],
    ['Domino Don','Auntie Bev','Four right. You’ve been quiet all evening. Now you slam one tile and suddenly the whole verandah has an opinion.'],
    ['Yard Mix Explorer','Kemar','Five right. You know just when to pull up a tune. One more answer and the whole dance would have called for a rewind.'],
    ['Keeper of the Yard','Miss Pearl','Six-love! When the family starts debating who sang it first, everybody turns to you. You remember the year and the dance too.']
  ];

const types=[
['Culture Tourist','Nia','Local or visiting, you’re finding the stories behind what you see.',0],
['Parish Historian','Tash','You catch the dates and details that explain how Jamaica got here.',2],
['Riddim Archivist','Dre','You hear a tune and want to know who voiced it first.',1],
['Story Keeper','Miss Pearl','You know the words, the stories and how to tell them.',6],
['Schoolyard Legend','Auntie Bev','You remember the rules and who always called a rematch.',4],
['Yard Insider','Roy','From the cookshop to the corner, everyday Jamaica is your lane.',3],
['Island All-Rounder','Kemar','You made connections across the island’s stories, sounds and traditions.',5]];
function yardType(hits,counts){
 if(hits<=3)return types[0];
 if(hits>=7&&counts.every(n=>n>0))return types[6];
 const best=counts.map((n,i)=>n===Math.max(...counts)?i:-1).filter(i=>i>=0);
 if(best.length===1)return types[best[0]+1];
 const a=types[best[0]+1];
 return ['Yard Crossover',a[1],'Your strongest lanes tied: '+best.map(i=>topics[i]).join(' / ')+'.',a[3]];
}
  // The existing player index stays the same across all four packs.
  const portrait=rank=>'assets/images/cast/'+['nia','dre','tash','roy','bev','kemar','miss-pearl'][rank]+'.webp';
function resultMark(rank){
 const hue=['#f7a862','#ed8463','#91c9ad','#ffe07e','#acc4ec','#ffe07e','#eeb0b4'][rank]||'#ffe07e';
 const stamps=['EXPLORE','LISTEN','REMEMBER','TASTE','PLAY','CONNECT','STORY'];
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 560"><rect width="560" height="560" rx="32" fill="#14221a"/><g stroke="'+hue+'" fill="none" opacity=".65"><circle cx="280" cy="280" r="218" stroke-width="2"/><circle cx="280" cy="280" r="190" stroke-width="5" stroke-dasharray="2 10"/><circle cx="280" cy="280" r="152" stroke-width="2"/><path d="M280 75V485M75 280H485" stroke-width="1"/></g><path d="m280 114 45 121 121 45-121 45-45 121-45-121-121-45 121-45z" fill="'+hue+'"/><path d="m280 190 18 72 72 18-72 18-18 72-18-72-72-18 72-18z" fill="#14221a"/><circle cx="280" cy="280" r="11" fill="'+hue+'"/><text x="280" y="530" text-anchor="middle" fill="'+hue+'" font-family="monospace" font-weight="bold" font-size="18" letter-spacing="6">'+stamps[rank]+'</text></svg>';
 return 'data:image/svg+xml,'+encodeURIComponent(svg);
}
function yardRecap(badge,counts,hits,story){
 const wrap=make('section',null,'yard-story'),slide=make('div',null,'yard-slide'),nav=make('div',null,'yard-nav');
 wrap.setAttribute('aria-label','Your Yard recap');slide.setAttribute('aria-live','polite');
 const paint=i=>{
  slide.classList.remove('yard-in');
  slide.replaceChildren(make('small','YOUR YARD RECAP / 0'+(i+1),'yard-kicker'));
  if(i===0)slide.append(make('strong',hits+' / 10','yard-hero'),make('p','Ten questions. Five lanes. One round.'));
  if(i===1){const list=make('ul',null,'yard-lanes');topics.forEach((t,k)=>list.append(make('li',t+' · '+counts[k]+'/2')));slide.append(make('strong','Your five lanes','yard-hero'),list);}
  if(i===2)slide.append(make('strong',badge,'yard-hero'),make('p',story));
  void slide.offsetWidth;slide.classList.add('yard-in');
  [...nav.children].forEach((el,k)=>el.setAttribute('aria-pressed',String(k===i)));
 };
 const animate=(window.islandMotion?.current()??true) && !matchMedia('(prefers-reduced-motion: reduce)').matches;
 const timers=[]; const stop=()=>timers.forEach(id=>clearTimeout(id));
 ['The score','Your lanes','The reveal'].forEach((label,i)=>nav.append(button(label,'secondary',()=>{stop();paint(i)})));
 wrap.append(slide,nav);paint(animate?0:2);
 if(animate){timers.push(setTimeout(()=>{if(wrap.isConnected)paint(1)},850),setTimeout(()=>{if(wrap.isConnected)paint(2)},1900));}
 return wrap;
}

  function showCast(look){
    const portraits=look==='portraits';
    document.querySelectorAll('[data-look]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.look===look)));
    $('cast').replaceChildren();
    types.forEach(([role,name,,art])=>{
      const item=make('li',null),img=new Image(119,119);
      img.alt='';
      if(portraits)img.onerror=()=>{img.onerror=null;img.src='assets/images/crew/'+art+'.jpg'};
      img.src=portraits?portrait(art):'assets/images/crew/'+art+'.jpg';
      item.append(img,make('strong',role),make('span',name));$('cast').append(item);
    });
  }
  document.querySelectorAll('[data-look]').forEach(b=>b.onclick=()=>showCast(b.dataset.look));
  $('lineup').onclick=()=>{
    showCast('portraits');$('characters').showModal();$('characters').scrollTop=0;
  };
  if(location.hash==='#crew')$('lineup').click();
  window.addEventListener('hashchange',()=>{
    if(location.hash==='#crew'&&!$('characters').open)$('lineup').click();
    else if(location.hash!=='#crew'&&$('characters').open)$('characters').close();
  });
  $('characters').addEventListener('close',()=>{
    if(location.hash==='#crew')history.replaceState(history.state,'',location.pathname+location.search);
  });
  async function saveCard(file,hits,pct,name,badge,pack,size,counts){
    const img=new Image();img.src=file;
    await Promise.all([img.decode(),document.fonts.ready]);
    const sheet=document.createElement('canvas');sheet.width=1080;sheet.height=1920;
    const c=sheet.getContext('2d'),ink='#101b16',gold='#ffca35',cream='#fff4d6';
    const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
    const type=(s,y,size,col,mono=false)=>{
      c.font=mono?'600 '+size+'px "IBM Plex Mono",monospace':'900 '+size+'px "Barlow Condensed",sans-serif';
      c.textAlign='center';c.fillStyle=col;c.fillText(s,540,y,958);
    };
    rect(0,0,1080,1920,cream);rect(20,20,1040,1880,ink);c.translate(0,220);
    type('JAMAICA PULSE   /   YARD CARDS   •   '+name.toUpperCase(),83,32,cream,true);
    if(size===10){
      rect(273,107,534,534,gold);c.drawImage(img,280,114,520,520);
      type(badge.toUpperCase(),719,76,cream);
      type(hits+' / '+size,835,150,gold);
      type('HOW YARDIE ARE YOU?   ·   '+hits+' OF 10 CORRECT',897,33,cream,true);
      topics.forEach((topic,i)=>{
        const y=971+i*60;c.font='600 35px "IBM Plex Mono",monospace';c.textAlign='left';
        c.fillStyle=cream;c.fillText(topic.toUpperCase(),114,y);
        for(let n=0;n<2;n++)rect(694+n*85,y-27,75,25,n<counts[i]?gold:'#54584b');
        c.fillStyle=cream;c.fillText(counts[i]+'/2',901,y);
      });
    }else{
      rect(143,116,794,794,gold);c.drawImage(img,150,123,780,780);
      type(badge.toUpperCase(),974,64,cream);
      type(hits+' / '+size,1140,182,gold);
      type(pack.toUpperCase()+'   ·   '+hits+' OF '+size+' CORRECT',1216,38,cream,true);
    }
    type('A CULTURE QUIZ   /   JUST FOR FUN',1286,27,cream,true);
    type('CAN YOU BEAT MY ROUND?',1420,54,gold);
    type('jamaicanpsychology.kylehector.com/jamaican.html',1480,29,cream,true);
    return new Promise(done=>sheet.toBlob(done,'image/png'));
  }
  function finish(move){
    const hits=score(),pct=Math.round(hits*100/size);

    const counts=topics.map(topic=>state.hand.reduce((sum,q,i)=>sum+Number(q.category===topic&&q.answer===state.picks[i]),0));
    const oldRank=Math.round(hits*6/size);
    const pack=packs.find(b=>b.dataset.mode===mode).textContent;
    const [badge,name,story,rank]=size===10?yardType(hits,counts):
      [hits<=2?'Culture Tourist':mode==='film'?'Yard Film Buff':mode==='who'?'Face Finder':'Yard Mix Explorer',players[oldRank][1],
       hits<=2?'Every card gives you another story to take home.':'That’s your result for '+pack.trim()+'; try the main round to see your five lanes.',oldRank];
    const file=portrait(rank);
    stage.className='set final';$('progress').hidden=true;
    const img=freshScene();img.alt='Portrait of '+name+', a fictional Yard character';img.hidden=false;
    img.onerror=()=>{img.onerror=null;img.alt='';img.src=resultMark(rank);$('caption').textContent='Yard result mark'};
    img.src=file;
    $('side').textContent=badge;$('track').textContent=number(rank+1);$('caption').textContent=name+' · AI illustration';
    $('badge').hidden=false;$('score').textContent=hits+' / '+size;$('raw').textContent='Correct answers · '+pack;
    $('badge').firstElementChild.textContent=state.sample?'Sample result · Just for fun':'Your culture quiz score';
    const title=make('h2',badge),line=make('p',story,'note');
    const extra=make('p','Just for fun. Your score measures what you knew this round. You can’t grade belonging.'+(state.assists.size?' 50/50 used '+state.assists.size+'×.':''),'fine');
    const actions=make('div',null,'actions'),copied=make('p','','copied');
    copied.setAttribute('role','status');

    const storyLink='https://jamaicanpsychology.kylehector.com/jamaican.html#yardie';
    const message='I got '+badge+' ('+hits+'/'+size+') on How Yardie Are You? Try your round: '+storyLink;
    async function copyText(value){
      try{await navigator.clipboard.writeText(value);return true}catch{
        const field=make('textarea',value);field.setAttribute('readonly','');field.style.position='fixed';field.style.opacity='0';
        document.body.append(field);field.select();let ok=false;try{ok=document.execCommand('copy')}catch{}field.remove();return ok;
      }
    }
    const copy=button('Copy challenge link','secondary',async()=>{
      if(await copyText(storyLink))copied.textContent='Link copied. Paste it into your Story’s link sticker.';
      else {copied.replaceChildren(make('span','Copy this link: '),link(storyLink,storyLink));}
    });
    let resultFile;
    const save=button('Save Story card','secondary',()=>{
      if(!resultFile)return;
      const a=make('a','');a.href=URL.createObjectURL(resultFile);a.download=resultFile.name;
      document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
      copied.textContent='Card ready. For a tappable Instagram Story link, add a link sticker.';
    });
    const share=button('Share result','secondary',async()=>{
      if(!state.sample)window.LearnAnalytics?.record('quiz_share_intent',{pack:mode});
      try{
        const files=resultFile&&navigator.canShare?.({files:[resultFile]})?[resultFile]:undefined;
        if(navigator.share){await navigator.share(files?{files,text:message}:{title:'How Yardie Are You?',text:message});return}
      }catch(e){if(e.name==='AbortError')return}
      if(await copyText(message))copied.textContent='Result and link copied. You can save the picture separately.';
      else copied.textContent=message;
    });
    if(state.sample)actions.append(button('Try the quiz','primary',()=>{
      const prior=states.get('yardie');
      if(prior&&prior.index===prior.hand.length)states.delete('yardie');
      history.pushState(null,'','#yardie');select(true)
    }));
    else{
      save.disabled=true;actions.append(button('Play again','primary',()=>{deal();render()}),share,save,copy);
      saveCard(file,hits,pct,name,badge,pack,size,counts).then(blob=>{
        if(blob){resultFile=new File([blob],'yardie-'+badge.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.png',{type:'image/png'});save.disabled=false;}
      }).catch(()=>{if(save.isConnected)copied.textContent='Picture export unavailable. You can still share or copy the challenge link.'});
    }
    panel.replaceChildren(title,line,extra,actions,copied);
    const summary=make('details',null,'recap');summary.append(make('summary','Revisit all six answers'));
    const groups=new Map();
    if(size===10){
      const box=make('div',null,'topics');
      box.append(make('p','Pick a topic to see both answers','fine'));
      for(const topic of topics){
        const group=make('details',null,'topic'),heading=make('summary',null);
        const count=counts[topics.indexOf(topic)];
        const meter=make('span',null,'tally');meter.setAttribute('aria-hidden','true');
        meter.append(...[0,1].map(n=>make('i',null,n<count?'won':'')));
        heading.append(make('b',topic),meter,make('strong',count+'/2'));
        group.append(heading);groups.set(topic,group);box.append(group);
      }
      const weak=topics[counts.indexOf(Math.min(...counts))];
      const studyLink=button(counts.every(n=>n===2)?'Explore all five topics':'Explore '+weak.toLowerCase(),'help',()=>{
        $('subject').value=weak;study();$('subject').focus({preventScroll:true});
        $('lessons').scrollIntoView({block:'start',behavior:'instant'});
      });
      const recap=yardRecap(badge,counts,hits,story);
      panel.replaceChildren(title,recap,actions,copied,box,extra,studyLink);
      if(move&&!state.sample)requestAnimationFrame(()=>{if(recap.isConnected)recap.scrollIntoView({block:'start',behavior:'instant'})});
    }
    state.hand.forEach((q,i)=>{
      const row=make('div',null,'review');
      row.append(make('small',number(i+1)+' · '+(state.picks[i]===q.answer?'Correct':'Discovered')),
        make('h3',q.question),markedChoices(q,state.order[i],state.sample?null:state.picks[i]),make('p',q.note),reference(q));
      (groups.get(q.category)||summary).append(row);
    });
    if(size===6)panel.append(summary);
    if(move){focusTitle(title,['score','raw']);pop($('badge'));if(size!==10)stage.scrollIntoView({block:'start',behavior:'instant'})}
  }
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.repeat||e.ctrlKey||e.altKey||e.metaKey||document.querySelector('dialog[open]')||e.target.closest('input,textarea,select,[contenteditable]'))return;
    const i='abcd'.indexOf(e.key.toLowerCase());
    if(i<0||e.key.length!==1)return;
    const entry=e.target.closest('.entry');
    if(entry&&!entry.open)return;
    if(!entry&&e.target!==document.body&&!panel.contains(e.target))return;
    const scope=entry||panel;
    const rect=scope.getBoundingClientRect();
    if(rect.bottom<0||rect.top>=innerHeight)return;
    scope.querySelectorAll('.choices .pick')[i]?.click();
  });
  select();
  if(scrollY===0&&(!location.hash||Object.hasOwn(modes,location.hash.slice(1)))){
    document.fonts.ready.then(()=>requestAnimationFrame(()=>{
      if(!scrollY&&state?.index===0&&document.activeElement===document.body)showChoices()
    }))
  }
  if('serviceWorker' in navigator){
    // A returning visitor can start on the previous worker. Seed the new
    // quiz cache as soon as the replacement takes control of this tab.
    let saved;
    const save=worker=>{
      if(!worker||worker===saved||!navigator.onLine)return;
      worker.postMessage('save-yard-quiz');
      saved=worker;
    };
    navigator.serviceWorker.addEventListener('controllerchange',()=>save(navigator.serviceWorker.controller));
    navigator.serviceWorker.ready.then(r=>save(r.active)).catch(()=>{});
    window.addEventListener('online',()=>save(navigator.serviceWorker.controller));
  }
})();
