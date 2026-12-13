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
  const scene=c=>/^school[0-8]$/.test(c.art)?'assets/images/schoolyard/'+c.art.slice(-1)+'.jpg':/^yard[0-6]$/.test(c.art)?'assets/images/crew/'+c.art.slice(-1)+'.jpg':artId(c)==='dominoes'?'assets/images/crew/7.jpg':artId(c)==='patty'?'assets/images/crew/8.jpg':isPrint(c)?'assets/images/yard/'+artId(c)+'.jpg':'assets/images/jamaican-'+scenes[c.category]+'.svg';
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
  const modes={yardie,who,film,mix:original.concat(more.mix)};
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
      const groups=topics.map(t=>yardie.filter(q=>q.category===t));
      if(groups[2]?.length>2)[groups[2][1],groups[2][2]]=[groups[2][2],groups[2][1]];
      if(!sample&&states.has(mode))groups.forEach((group,i)=>{groups[i]=shuffled(group)});
      for(let i=0;i<2;i++)for(const group of groups)hand.push(group[i]);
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
    if(modes[mode].length<size){
      stage.className='set no-art';$('scene').hidden=true;$('progress').hidden=true;
      state=null;panel.replaceChildren(make('h2','This pack didn’t load.'),make('p','Try a different pack or reload the page.'));
      return;
    }
    state=states.get(mode);if(sample||!state)deal(sample);render(move);
  }
  packs.forEach(b=>b.onclick=()=>{
    if(mode===b.dataset.mode&&!state?.sample)return;
    history.pushState(null,'','#'+b.dataset.mode);select();
  });
  window.addEventListener('hashchange',()=>select());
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
  function reference(q){
    const row=make('div',null,'references');row.append(link(q.publisher,q.source));
    if(q.route&&q.routeLabel)row.append(link(q.routeLabel,q.route));
    return row;
  }
  function picture(q,answered){
    const img=$('scene');
    img.onerror=()=>{img.hidden=true;stage.classList.add('no-art');$('caption').textContent='Use the written clue'};
    img.hidden=false;
    img.alt=answered&&mode==='who'?'Illustration of '+q.choices[q.answer]:descriptions[artId(q)]||'';
    img.src=scene(q);
    $('caption').textContent=isPrint(q)?'AI illustration':'Jamaica Pulse illustration';
    $('side').textContent=mode==='who'?(answered?q.choices[q.answer]:'Who am I?'):mode==='film'?'Film night':q.category;
    $('track').textContent=number(state.index+1);
  }
  function count(){
    const {index,hand,picks}=state;
    $('place').textContent='Card '+number(index+1)+' / '+number(size);
    $('hits').textContent=score()+' correct';
    $('grooves').replaceChildren(...hand.map((q,i)=>make('i',null,picks.length>i?(picks[i]===q.answer?'hit':'learned'):i===index?'current':'')));
  }
  function render(move=true){
    const {index,hand,picks}=state;
    if(index===hand.length){finish(move);return}
    const q=hand[index],answered=picks.length>index;
    stage.className='set';$('progress').hidden=false;$('badge').hidden=true;
    picture(q,answered);count();
    if(answered){reveal(q,picks[index],move);return}
    const title=make('h2',q.question);
    const choices=make('div',null,'choices');
    choices.setAttribute('role','group');choices.setAttribute('aria-label','Choose an answer');
    state.order[index].forEach((n,i)=>{
      const b=button(null,'pick',()=>{
        if(index!==state.index||state.picks.length!==index||state.hand[index]!==q)return;
        state.picks.push(n);collect(q);render();
      });
      const key=make('span','ABCD'[i]);key.setAttribute('aria-hidden','true');
      b.append(key,make('b',q.choices[n]));choices.append(b);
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
    if(move){focusTitle(title,['place']);pop(choices)}
    if(hand[index+1]){const next=new Image();next.src=scene(hand[index+1])}
  }
  function reveal(q,n,move){
    const correct=q.answer===n;
    stage.classList.add('feedback');stage.classList.toggle('correct',correct);
    const report=make('p',correct?'Right on!':'Your pick · '+q.choices[n],'response');
    report.id='response';
    const title=make('h2',q.choices[q.answer]);title.setAttribute('aria-label','Answer: '+q.choices[q.answer]);
    const desc=make('p',q.note,'note');desc.id='context';
    const next=button(state.index===size-1?'Reveal my character':'Next card','primary',()=>{state.index++;render()});
    panel.replaceChildren(report,title,desc,next,reference(q));
    if(move){focusTitle(title,['response','context','hits']);pop(report)}
  }
  function collect(q){
    if(collection.has(q.id))return;
    collection.set(q.id,q);$('album').hidden=false;
    $('peek').querySelector('span').textContent=collection.size;
    const details=make('details',null,'entry'),label=make('summary',null),thumb=new Image();
    thumb.alt='';thumb.loading='lazy';thumb.src=scene(q);
    label.append(thumb,make('span',q.choices[q.answer]));
    details.append(label,make('strong',q.question),make('p',q.note),reference(q));
    $('collection').prepend(details);
  }
  $('peek').onclick=()=>{
    const shelf=$('collection');shelf.hidden=!shelf.hidden;
    $('peek').setAttribute('aria-expanded',String(!shelf.hidden));
    if(!shelf.hidden)$('album').scrollIntoView({block:'nearest'});
  };
  function study(){
    const subject=$('subject').value;
    const items=yardie.filter(q=>q.category===subject).map(q=>{
      const details=make('details',null,'entry'),label=make('summary',null),thumb=new Image(76,76);
      thumb.alt='';thumb.loading='lazy';thumb.src=scene(q);
      label.append(thumb,make('span',q.question));
      details.append(label,make('strong',q.choices[q.answer]),make('p',q.note),reference(q));
      return details;
    });
    $('study').replaceChildren(...items);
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
 ['The score','Your lanes','The reveal'].forEach((label,i)=>nav.append(button(label,'secondary',()=>paint(i))));
 wrap.append(slide,nav);paint(0);return wrap;
}

  $('lineup').onclick=()=>{
    $('cast').replaceChildren();
    types.forEach(([role,name,story,art])=>{const item=make('li',null),img=new Image(119,119);img.src='assets/images/crew/'+art+'.jpg';img.alt='';item.append(img,make('strong',role),make('span',name));$('cast').append(item)});
    $('characters').showModal();$('characters').scrollTop=0
  };
  async function saveCard(file,hits,pct,name,badge,pack,size,counts){
    const img=new Image();img.src=file;
    await Promise.all([img.decode(),document.fonts.ready]);
    const sheet=document.createElement('canvas');sheet.width=1080;sheet.height=1350;
    const c=sheet.getContext('2d'),ink='#101b16',gold='#ffca35',cream='#fff4d6';
    const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
    const type=(s,y,size,col,mono=false)=>{
      c.font=mono?'600 '+size+'px "IBM Plex Mono",monospace':'900 '+size+'px "Barlow Condensed",sans-serif';
      c.textAlign='center';c.fillStyle=col;c.fillText(s,540,y,958);
    };
    rect(0,0,1080,1350,cream);rect(20,20,1040,1310,ink);
    type('JAMAICA PULSE   /   YARD CARDS   •   0'+(Math.round(6*hits/size)+1),83,32,cream,true);
    if(size===10){
      rect(273,107,534,534,gold);c.drawImage(img,280,114,520,520);
      type(name.toUpperCase()+'  /  '+badge.toUpperCase(),699,40,cream,true);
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
      type(name.toUpperCase()+'  /  '+badge.toUpperCase(),974,42,cream,true);
      type(hits+' / '+size,1140,182,gold);
      type(pack.toUpperCase()+'   ·   '+hits+' OF '+size+' CORRECT',1216,38,cream,true);
    }
    type('A CULTURE QUIZ   /   JUST FOR FUN',1286,27,cream,true);
    const blob=await new Promise(done=>sheet.toBlob(done,'image/png'));
    const a=make('a','');a.href=URL.createObjectURL(blob);a.download='Yard-card-'+name.replaceAll(' ','-')+'.png';
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  }
  function finish(move){
    const hits=score(),pct=Math.round(hits*100/size);

    const counts=topics.map(topic=>state.hand.reduce((sum,q,i)=>sum+Number(q.category===topic&&q.answer===state.picks[i]),0));
    const oldRank=Math.round(hits*6/size);
    const pack=packs.find(b=>b.dataset.mode===mode).textContent;
    const [badge,name,story,rank]=size===10?yardType(hits,counts):
      [hits<=2?'Culture Tourist':mode==='film'?'Yard Film Buff':mode==='who'?'Face Finder':'Yard Mix Explorer',players[oldRank][1],
       hits<=2?'Every card gives you another story to take home.':'That’s your result for '+pack.trim()+'; try the main round to see your five lanes.',oldRank];
    const file='assets/images/crew/'+rank+'.jpg';
    stage.className='set final';$('progress').hidden=true;
    const img=$('scene');img.alt='Your illustrated Yard character, '+name+' the '+badge;img.hidden=false;img.src=file;
    $('side').textContent=badge;$('track').textContent=number(rank+1);$('caption').textContent='AI illustration · '+name;
    $('badge').hidden=false;$('score').textContent=hits+' / '+size;$('raw').textContent='Correct answers · '+pack;
    $('badge').firstElementChild.textContent=state.sample?'Sample result · Just for fun':'Your culture quiz score';
    const title=make('h2',badge),line=make('p',story,'note');
    const extra=make('p','Just for fun. Your score measures what you knew this round. You can’t grade belonging.'+(state.assists.size?' 50/50 used '+state.assists.size+'×.':''),'fine');
    const actions=make('div',null,'actions'),copied=make('p','','copied');
    copied.setAttribute('role','status');
    const message='I got '+$('score').textContent+' on the Jamaica Pulse culture quiz! '+name+' · '+badge+' · '+hits+'/'+size+' on '+pack+'. Play for fun.';
    const copy=button('Copy my result','secondary',async()=>{
      try{await navigator.clipboard.writeText(message);copied.textContent='Result copied.'}
      catch{copied.textContent=message}
    });

    const save=button('Save my card','secondary',async()=>{
      try{await saveCard(file,hits,pct,name,badge,pack,size,counts);copied.textContent='PNG card ready.'}
      catch{copied.textContent='Couldn’t save the picture. Try copying the result.'}
    });
    if(state.sample)actions.append(button(states.has(mode)?'Back to my round':'Try the quiz','primary',()=>{history.pushState(null,'','#yardie');select(true)}));
    else actions.append(button('Play again','primary',()=>{deal();render()}),save,copy);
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
      panel.replaceChildren(title,yardRecap(badge,counts,hits,story),box,extra,actions,studyLink,copied);
    }
    state.hand.forEach((q,i)=>{
      const row=make('div',null,'review');
      row.append(make('small',number(i+1)+' · '+(state.picks[i]===q.answer?'Correct':'Discovered')),
        make('h3',q.question),make('strong',q.choices[q.answer]),make('p',q.note),reference(q));
      (groups.get(q.category)||summary).append(row);
    });
    if(size===6)panel.append(summary);
    if(move){focusTitle(title,['score','raw']);pop($('badge'));stage.scrollIntoView({block:'start',behavior:'instant'})}
  }
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.repeat||e.ctrlKey||e.altKey||e.metaKey||document.querySelector('dialog[open]')||e.target.closest('input,textarea,select,[contenteditable]'))return;
    const i='abcd'.indexOf(e.key.toLowerCase());
    if(i>=0&&e.key.length===1)panel.querySelectorAll('.pick')[i]?.click();
  });
  select();
  if('serviceWorker' in navigator && navigator.onLine)
    navigator.serviceWorker.ready.then(r=>r.active?.postMessage('save-yard-quiz')).catch(()=>{});
})();
