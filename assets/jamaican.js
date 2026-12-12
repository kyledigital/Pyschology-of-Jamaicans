(() => {
  'use strict';
  const art={
    Music:['sound','An outdoor sound system at dusk'],
    Food:['food','A food stall in the sunshine'],
    Talk:['road','A colourful minibus rounding a bend on the way to the coast'],
    Traditions:['yard','A domino table set up in the yard'],
    Sport:['sport','Runners on a track'],
    Arts:['arts','A theatre stage under bright lights']
  };
  const $=id=>document.getElementById(id);
  const length=Object.keys(art).length;
  const bank=Array.isArray(window.JAMAICAN_BANK)?window.JAMAICAN_BANK.filter(q=>
    q && Object.hasOwn(art,q.category) && q.question && Array.isArray(q.choices) &&
    q.choices.length===3 && [0,1,2].includes(q.answer) && q.note && q.publisher && /^https:\/\//.test(q.source)
  ):[];
  const make=(tag,content,style='')=>{
    const el=document.createElement(tag);if(content!==null)el.textContent=content;
    if(style)el.className=style;
    return el;
  };
  const button=(text,style,fn)=>{
    const el=make('button',text,style);el.type='button';el.onclick=fn;return el;
  };
  const link=(text,url,external=false)=>{
    const a=make('a',text);a.href=url;
    if(external){a.target='_blank';a.rel='noopener';a.setAttribute('aria-label',text+' (opens in a new tab)')}
    return a;
  };
  const number=n=>String(n).padStart(2,'0');
  if(!Object.keys(art).every(cat=>bank.some(q=>q.category===cat))){
    $('play').replaceChildren(make('p','The questions didn’t load this time.'),link('Play Island Passport','play.html'));
    return;
  }

  const shuffled=values=>{
    const copy=[...values];
    for(let i=copy.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [copy[i],copy[j]]=[copy[j],copy[i]];
    }
    return copy;
  };
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const stage=$('game'), panel=$('play');
  const scene=q=>'assets/images/jamaican-'+art[q.category][0]+'.svg';
  $('scene').onerror=()=>{$('scene').hidden=true;stage.classList.add('no-art')};
  const spins=new Map();
  let questions=[],results=[],index=0;
  const total=()=>results.filter((n,i)=>n===questions[i].answer).length;
  function setup(replay=false){
    // One track per category. Play through each pool before recycling its questions.
    const topics=Object.keys(art);
    const order=replay?shuffled(topics):[topics[0],...shuffled(topics.slice(1))];
    questions=order.map(cat=>{
      let pool=spins.get(cat);
      if(!pool?.length){
        const records=bank.filter(item=>item.category===cat);
        pool=(!replay&&cat==='Music')?[...shuffled(records.slice(1)),records[0]]:shuffled(records);
        if(pool.length>1&&questions.includes(pool.at(-1)))pool.unshift(pool.pop());
        spins.set(cat,pool);
      }
      return pool.pop();
    });
    results=[];index=0;$('badge').hidden=true;stage.className='set';$('progress').hidden=false;
    ask(replay);
  }

  function announce(heading,ids=[]){
    heading.tabIndex=-1;
    if(ids.length)heading.setAttribute('aria-describedby',ids.join(' '));
    heading.focus({preventScroll:true});
    const small=matchMedia('(max-width:800px)').matches;
    const top=heading.getBoundingClientRect().top;
    if(small&&panel.getBoundingClientRect().bottom>innerHeight-10){
      if(panel.offsetHeight+100>innerHeight*.65)$('round').scrollIntoView({block:'start'});
      else stage.scrollIntoView({block:'start'});
    }else if(top<0||top>innerHeight*.62)stage.scrollIntoView({block:'start'});
  }
  function count(){
    $('place').textContent='Question '+(index+1)+' of '+length;
    $('hits').textContent=total()+' correct';
    const slots=$('grooves');slots.replaceChildren();
    questions.forEach((q,i)=>slots.append(make('i','',results.length>i?(q.answer===results[i]?'hit':'learned'):(i===index?'current':''))));
  }
  function spin(){
    if(reduced.matches||!$('scene').animate)return;
    const record=stage.querySelector('.vinyl');
    record.animate([{rotate:'-135deg'},{rotate:'0deg'}],{easing:'cubic-bezier(.22,.88,.32,.99)',duration:820});
    const sleeve=stage.querySelector('.cover');
    sleeve.animate([{translate:'-2% 0',rotate:'-2deg'},{translate:'0 0',rotate:'0deg'}],{duration:460,easing:'ease-out'});
  }
  function ask(move=true){
    const q=questions[index];
    stage.classList.remove('feedback','correct','no-art');
    $('track').textContent=number(index+1)+' / '+number(length);
    $('side').textContent=q.category;
    $('scene').src=scene(q);$('scene').alt=art[q.category][1];$('scene').hidden=false;
    if(index+1<length){
      const preload=new Image();preload.src=scene(questions[index+1]);
    }
    count();
    const title=make('h2',q.question);
    const choices=make('div',null,'choices');
    choices.setAttribute('role','group');choices.setAttribute('aria-label','Choose your answer');
    shuffled([0,1,2]).forEach((pick,i)=>{
      const b=button(null,'pick',()=>answer(q,pick));
      const letter=make('span','ABC'[i]);letter.setAttribute('aria-hidden','true');
      b.append(letter,make('b',q.choices[pick]));
      choices.append(b);
    });
    panel.replaceChildren(title,choices);
    if(move){announce(title,['place']);spin()}
  }
  function reference(q){
    const row=make('div',null,'references');
    row.append(link(q.publisher,q.source,true));
    if(q.route&&q.routeLabel)row.append(link(q.routeLabel,q.route,true));
    return row;
  }
  function answer(q,n){
    if(results.length!==index||questions[index]!==q)return;
    results.push(n);
    const correct=q.answer===n;
    stage.classList.add('feedback');stage.classList.toggle('correct',correct);
    count();
    const report=make('p',correct?'Right on!':'Your pick · '+q.choices[n],'response');
    report.id='response';
    const title=make('h2',q.choices[q.answer]);
    title.setAttribute('aria-label','Answer: '+q.choices[q.answer]);
    const desc=make('p',q.note,'note');desc.id='context';
    const next=button(index===length-1?'Reveal my badge':'Next question','primary',()=>{
      if(++index===length)finish();else ask();
    });
    if(!correct)title.prepend(make('small','The answer','cut'));
    panel.replaceChildren(report,title,desc,next,reference(q));
    announce(title,['response','context','hits']);
    if(!reduced.matches&&report.animate){
      report.animate([{transform:'translateY(.2em) scale(.94)'},{transform:'none'}],{duration:300,easing:'ease-out'});
    }
  }
  function finish(){
    const hits=total(),score=Math.round(100*hits/length);
    const [badge,caption]=hits===6?['Gold selector','All six tracks, front to back. You caught every detail.']:
      hits>=4?['Crowd favourite','You knew the hits and picked up a few new stories.']:
      hits>=2?['Record collector','A few familiar favourites and some new finds for the collection.']:
      ['Crate digger','The best part of digging through records is finding something new.'];
    stage.className='set final';$('progress').hidden=true;
    $('side').textContent=badge;$('track').textContent='★ JA ★';
    $('badge').hidden=false;$('score').textContent=score+'%';$('raw').textContent=hits+' of '+length+' correct';
    $('scene').hidden=true;
    const title=make('h2',badge);
    const line=make('p',caption,'note');
    const note=make('p','Your percentage is the share you got right in this round. There’s no score for being Jamaican.','fine');
    const actions=make('div',null,'actions');
    const copied=make('p','','copied');copied.setAttribute('role','status');
    const message='I got '+hits+' of '+length+' ('+score+'%) on the Jamaica Pulse culture quiz and earned the '+badge+' badge. How Jamaican are you?';
    const copy=button('Copy my result','secondary',async()=>{
      try {
        await navigator.clipboard.writeText(message);
        copied.textContent='Result copied. Paste it wherever you like.';
      }catch{
        copied.textContent=message;copied.classList.add('manual-copy');
        const range=document.createRange();range.selectNodeContents(copied);
        const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
      }
    });
    actions.append(button('Play again','primary',()=>setup(true)),copy);
    panel.replaceChildren(make('p','Your discovery badge','cut'),title,line,note,actions,copied);
    const summary=make('details',null,'recap');
    summary.append(make('summary','Revisit all six answers'));
    questions.forEach((q,i)=>{
      const row=make('div',null,'review');
      row.append(make('p',number(i+1)+' · '+q.category+' · '+(results[i]===q.answer?'Correct':'Discovered'),'cut'),
        make('h3',q.question),make('strong',q.choices[q.answer]),make('p',q.note),reference(q));
      summary.append(row);
    });
    panel.append(summary);
    announce(title,['score','raw']);
    if(!reduced.matches&&$('badge').animate){
      $('badge').animate([{scale:'.5',rotate:'-26deg',opacity:0},{scale:'1.07',rotate:'3deg',offset:.68},{scale:'1',rotate:'0deg'}],{duration:680,easing:'ease-out'});
      spin();
    }
  }
  setup();
})();
