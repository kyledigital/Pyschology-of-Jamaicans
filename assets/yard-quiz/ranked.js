
(() => {
  'use strict';
  const endpoint='/api/yard-quiz-ranking';
  const resumeKey='lj-yard-quiz-ranked-active-v1';
  const publishedKey='lj-yard-quiz-ranked-published-v1';
  const root=document.getElementById('board'), status=document.getElementById('status');
  if(!root||!status) return;
  let screenId=0, clock=0, leave, inFlight=false, current=null, token='', timedOut=false;
  const el=(tag,text,cls)=>{
    const n=document.createElement(tag);
    if(text!==null&&text!==undefined)n.textContent=text;
    if(cls)n.className=cls;
    return n;
  };
  function button(text,fn,alt=false){
    const b=el('button',text,'yq-button'+(alt?' alt':'')); b.type='button'; b.onclick=fn; return b;
  }
  function heading(text,tag='h2',cls='yq-title'){const n=el(tag,text,cls);n.tabIndex=-1;return n;}
  const row=(...nodes)=>{const n=el('div',null,'yq-row');n.append(...nodes);return n;};
  function textStatus(text){status.textContent=text;}
  function draw(page,layout,h){
    clearInterval(clock);clock=0;root.setAttribute('aria-busy','false');root.replaceChildren(...layout);textStatus('');
    document.body.classList.toggle('yq-playing',page==='card');
    h?.focus();
  }
  function get(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}}
  function put(key,val){try{localStorage.setItem(key,JSON.stringify(val));}catch{}}
  const isToken=x=>typeof x==='string'&&x.length>10&&x.length<=500;
  function remember(res){
    if(!isToken(token))return;
    if(res.status==='expired'){if(get(resumeKey,{})?.token===token)put(resumeKey,null);return;}
    put(resumeKey,{token,week:res.week,phase:res.status,alias:res.alias});
    if(res.status==='finished')trackPublication(token,res);
  }
  function owned(){const a=get(publishedKey,[]);return Array.isArray(a)?a.filter(x=>isToken(x?.token)&&typeof x.alias==='string').slice(0,12):[];}
  function trackPublication(key,res){
    const a=owned().filter(x=>x.token!==key);
    if(res.publication==='public')a.unshift({token:key,week:res.week,alias:res.alias,score:res.score});
    put(publishedKey,a.slice(0,12));
  }
  function utcLabel(week){
    if(typeof week!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(week))return 'Current week';
    const d=new Date(week+'T12:00:00Z');
    return Number.isFinite(+d)?new Intl.DateTimeFormat('en-JM',{dateStyle:'medium',timeZone:'UTC'}).format(d):'Current week';
  }
  async function action(name,data={}){
    const sent=performance.now(), abort=new AbortController();
    const timeout=setTimeout(()=>abort.abort(),9000);
    try{
      const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:name,...data}),cache:'no-store',signal:abort.signal});
      let body;
      try {body=await response.json();} catch {throw Object.assign(new Error('Ranking is unavailable.'),{status:response.status});}
      if(!response.ok||!body||typeof body!=='object')throw Object.assign(new Error('Ranking request failed.'),{status:response.status});
      return {body,sample:sent+(performance.now()-sent)/2};
    }finally{clearTimeout(timeout);}
  }
  function issue(err){
    if(err?.status===429)return 'Too many requests just now. Try again in a moment.';
    if(err?.status===403||err?.status===409)return 'That change is not available for this round.';
    if(err?.status===404)return 'This saved round is no longer available.';
    return 'Couldn’t reach the rankings. Try again, or play an unranked round.';
  }
  function finishInteraction(){clearInterval(clock);clock=0;screenId++;inFlight=false;token='';current=null;document.body.classList.remove('yq-playing');root.setAttribute('aria-busy','false');}
  function goHome(){const back=leave;finishInteraction();back?.();}
  function lobby(){
    finishInteraction();
    const h=heading('Weekly Ranked');
    const saved=get(resumeKey,{});
    const controls=[];
    if(isToken(saved?.token))controls.push(button(saved.phase==='finished'?'Review my last score':'Resume saved round',()=>requestRound('state',{token:saved.token})));
    controls.push(button('Start weekly round',()=>requestRound('start')));
    controls.push(button('Culture Leaderboard',leaderboard,true));
    controls.push(button('Back to game modes',goHome,true));
    const details=el('p','10 cards · 15 seconds per card · one point per correct answer','yq-badge');
    draw('lobby',[h,el('p','Everyone gets the same weekly set. The clock runs on the server and cannot be paused. Pick before time runs out; answers and sources are revealed after the round.','yq-copy'),details,
      row(...controls),el('p','Your result starts private. If you choose to post it, only your generated nickname and score appear on this week’s public board. You can remove your posted entry from this browser. No account is required.','yq-info')],h);
  }
  function waitView(label){
    const h=heading(label);
    draw('busy',[h,el('p','Connecting to the weekly game…','yq-copy'),row(button('Back to game modes',goHome,true))],h);
    root.setAttribute('aria-busy','true');
  }
  async function requestRound(name,data={}){
    finishInteraction();const id=screenId;
    if(isToken(data.token))token=data.token;
    waitView(name==='start'?'Starting weekly round':'Opening saved round');
    try{
      const packet=await action(name,data);
      if(id!==screenId)return;
      if(isToken(packet.body.token))token=packet.body.token;
      route(packet);
    }catch(e){
      if(id!==screenId)return;
      if(e.status===404&&get(resumeKey,{})?.token===token)put(resumeKey,null);
      lobby();textStatus(issue(e));status.focus();
    }
  }
  function route(packet){
    const r=packet.body;
    if(r.status==='playing'&&Number.isInteger(r.index)&&r.index>=0&&r.index<10&&Array.isArray(r.card?.o)&&r.card.o.length>=3&&r.card.o.length<=4&&typeof r.card?.p==='string'&&Number.isFinite(Date.parse(r.deadline))&&Number.isFinite(Date.parse(r.serverTime))){
      remember(r); playCard(packet);
    }else if(r.status==='finished'&&Number.isInteger(r.score)&&r.score>=0&&r.score<=10){
      remember(r);results(r);
    }else if(r.status==='expired'){
      remember(r);
      const h=heading('This round expired');
      draw('expired',[h,el('p','Start this week’s ranked round again, or switch back to unranked play.','yq-copy'),row(button('Weekly Ranked',lobby),button('Game modes',goHome,true))],h);
    }else{
      lobby();textStatus('The rankings sent an unexpected response. Please try again later.');status.focus();
    }
  }
  function playCard({body:r,sample}){
    inFlight=false;timedOut=false;current=r;
    const deadlineAt=sample+Date.parse(r.deadline)-Date.parse(r.serverTime);
    const top=el('div',null,'yq-boardtop');
    const timer=el('span','15 sec','yq-clock');timer.setAttribute('role','timer');timer.setAttribute('aria-live','off');
    top.append(el('span','Ranked • Card '+(r.index+1)+' of 10','yq-badge'),timer);
    const track=el('div',null,'yq-progress');track.setAttribute('aria-hidden','true');const bar=el('i');track.append(bar);
    const card=el('article',null,'yq-card');
    const h=heading(r.card.s||r.card.p);
    card.append(el('div',typeof r.card.topic==='string'?r.card.topic:'Culture Deck','yq-badge'),h);
    if(r.card.s)card.append(el('p',r.card.p,'yq-copy'));
    const options=el('div',null,'yq-answers');options.setAttribute('role','group');options.setAttribute('aria-label','Answer choices');
    r.card.o.forEach((text,i)=>{
      const b=el('button',null,'yq-answer');b.type='button';b.append(el('span','ABCD'[i]),el('span',String(text)));
      b.onclick=()=>submit(i);options.append(b);
    });
    card.append(options);
    const tools=row(button('Leave ranked round',lobby,true));
    draw('card',[top,track,card,tools],h);
    let warned=false,tempPrompt=null;
    async function submit(option){
      if(inFlight||current!==r||(timedOut&&option!==undefined))return;
      inFlight=true;
      clearInterval(clock);clock=0;const id=screenId;
      for(const b of options.children)b.disabled=true;
      tempPrompt?.remove();tempPrompt=null;
      root.setAttribute('aria-busy','true');
      textStatus(option===undefined?'Time’s up. Getting the next card…':'Answer locked. Getting the next card…');
      const data={token,index:r.index}; if(option!==undefined)data.option=option;
      try{
        let packet;
        try { packet=await action('pick',data); }
        catch(e){
          // Only retry the same card's timeout, never a user's actual answer.
          if(option!==undefined||e.status!==409)throw e;
          await new Promise(resolve=>setTimeout(resolve,500));
          if(id!==screenId||current!==r)return;
          packet=await action('pick',data);
        }
        if(id!==screenId)return;root.setAttribute('aria-busy','false');route(packet);
      }catch(e){
        if(id!==screenId)return;
        root.setAttribute('aria-busy','false');textStatus(issue(e)+' Recover the current card without resending your answer.');
        tempPrompt=button('Recover my round',()=>requestRound('state',{token}),true);tools.prepend(tempPrompt);tempPrompt.focus();
      }
    }
    function update(){
      const ms=Math.max(0,deadlineAt-performance.now()),seconds=Math.min(15,Math.ceil(ms/1000));
      timer.textContent=seconds?seconds+' sec':'Time’s up';
      timer.classList.toggle('critical',seconds<=5);
      bar.style.transform='scaleX('+Math.min(1,ms/15000)+')';
      if(inFlight)return;
      if(seconds<=5&&seconds>0&&!warned){warned=true;textStatus('Five seconds left or less.');}
      if(!seconds&&!timedOut){
        timedOut=true;for(const b of options.children)b.disabled=true;textStatus('Time’s up.');
      }
      // Wait a fraction of a second so latency estimates cannot tell the server to skip early.
      if(timedOut&&performance.now()>=deadlineAt+250)submit(undefined);
    }
    clock=setInterval(update,100);update();
  }
  function reviewList(rows){
    if(!Array.isArray(rows)||!rows.length)return null;
    const items=el('ol',null,'yq-review');
    rows.forEach((r,i)=>{
      const li=el('li'),d=el('details');
      let outcome=r.right===true?'Correct':r.choice===null||r.choice===undefined||r.choice==='No answer'?'Timed out':'Missed';
      d.append(el('summary',(i+1)+'. '+outcome+' · '+(r.s||r.q||'Question')));
      if(r.s&&r.q)d.append(el('p',r.q));
      if(typeof r.correct==='string')d.append(el('p','Answer: '+r.correct));
      if(typeof r.note==='string')d.append(el('p',r.note));
      try{const u=new URL(r.source);if(u.protocol==='https:'){const a=el('a','Read the source');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';d.append(a);}}catch{}
      li.append(d);items.append(li);
    });return items;
  }
  function results(r,notice=''){
    current=null;inFlight=false;
    const h=heading('Your ranked result');
    const visible=r.publication==='public';
    const points=el('div','Correct answers','yq-score');points.append(el('strong',r.score+' / 10'));
    const meta=el('p',(visible?'Public on the weekly board':'Private result')+' • '+String(r.alias||'Generated nickname')+' • Week of '+utcLabel(r.week),'yq-info');
    const edit=button(visible?'Remove score':'Post score to leaderboard',()=>change(visible?'remove':'publish',r),visible);
    const other=row(edit,button('Culture Leaderboard',leaderboard,true),button('Game modes',goHome,true));
    if(!isToken(token))edit.hidden=true;
    const list=reviewList(r.review);
    draw('results',[h,points,meta,el('p',visible?'Your generated nickname and score are visible on the weekly board. Your answers stay private.':'Nothing has been posted. Post your score only if you want your generated nickname and score on the public board.','yq-info'),other,...(list?[list]:[])],h);
    if(typeof window.LJScoreCard?.mount==='function'){
      const shareArea=el('div',null,'lj-score-card-mounts');
      other.after(shareArea);
      window.LJScoreCard.mount(shareArea,{score:r.score,total:10,mode:'Weekly Ranked',game:'yard'});
    }
    if(notice)textStatus(notice);
  }
  async function change(name,original){
    if(inFlight||!isToken(token))return;
    const id=screenId,key=token;inFlight=true;
    const b=[...root.querySelectorAll('button')][0]; if(b)b.disabled=true;
    textStatus(name==='publish'?'Posting your score…':'Removing your score…');
    try{
      const {body:r}=await action(name,{token:key});
      if(id!==screenId)return;
      if(r.status==='expired'){route({body:r});return;}
      if(r.status!=='finished'||r.publication!==(name==='publish'?'public':'private'))throw new Error('unexpected response');
      remember(r);results(r,name==='publish'?'Score posted.':'Score removed from the public board.');
    }catch(e){
      if(id!==screenId)return;
      inFlight=false;results(original,issue(e)+' If the request timed out, reopen your result to check whether it went through.');
    }
  }
  async function leaderboard(){
    finishInteraction();const id=screenId;
    const h=heading('Culture Leaderboard');
    const nav=row(button('Weekly Ranked',lobby),button('Game modes',goHome,true));
    draw('board',[h,el('p','Loading the top scores for the current week…','yq-copy'),nav],h);
    root.setAttribute('aria-busy','true');
    try{
      const {body:b}=await action('board');
      if(id!==screenId)return;
      if(!Array.isArray(b.entries))throw new Error('unexpected board');
      const table=el('table',null,'yq-ranking-table');
      const caption=el('caption','Week of '+utcLabel(b.week)+' · scores out of 10');
      const head=el('thead'),cols=el('tr');
      for(const label of ['Rank','Nickname','Score']){const th=el('th',label);th.scope='col';cols.append(th);}
      head.append(cols);const tbody=el('tbody');
      for(const entry of b.entries.slice(0,20)){
        if(!Number.isInteger(entry.rank)||entry.rank<1||!Number.isInteger(entry.score)||entry.score<0||entry.score>10||typeof entry.alias!=='string')continue;
        const tr=el('tr');tr.append(el('td',String(entry.rank)),el('td',entry.alias),el('td',String(entry.score)));tbody.append(tr);
      }
      table.append(caption,head,tbody);
      const saved=owned();
      if(saved.length)nav.append(button('My listed scores',manage,true));
      draw('board',[h,el('p','This is the public board for the current week. Equal scores share a rank. Trivia knowledge is not a measure of identity.','yq-copy'),
        tbody.children.length?table:el('p','No public scores yet this week.','yq-info'),nav],h);
    }catch(e){
      if(id!==screenId)return;
      nav.append(button('Try loading again',leaderboard,true));
      if(owned().length)nav.append(button('My listed scores',manage,true));
      draw('board',[h,el('p','Public rankings are currently unavailable. Unranked play still works.','yq-copy'),nav],h);textStatus(issue(e));
    }
  }
  function manage(){
    finishInteraction();
    const h=heading('My listed scores'),p=el('p','These entries were posted from this browser. Remove a score to hide it from the public rankings.','yq-copy');
    const scores=el('ul',null,'yq-owned');
    for(const entry of owned()){
      const li=el('li'),label=el('span',entry.alias+' · '+entry.score+'/10 · Week of '+utcLabel(entry.week));
      const remove=button('Remove score',async()=>{
        const id=screenId;remove.disabled=true;textStatus('Removing score…');
        try{
          const {body:r}=await action('remove',{token:entry.token});
          if(id!==screenId)return;
          if(r.publication!=='private'&&r.status!=='expired')throw new Error('unexpected response');
          trackPublication(entry.token,{publication:'private'});manage();textStatus(r.status==='expired'?'That entry has expired.':'Score removed.');
        }catch(e){
          if(id!==screenId)return;
          if(e.status===404){trackPublication(entry.token,{publication:'private'});manage();textStatus('That entry is no longer available.');}
          else{remove.disabled=false;textStatus(issue(e));}
        }
      },true);
      remove.setAttribute('aria-label','Remove score for '+entry.alias);li.append(label,remove);scores.append(li);
    }
    draw('manage',[h,p,scores.children.length?scores:el('p','No published scores saved on this browser.','yq-info'),
      row(button('Culture Leaderboard',leaderboard,true),button('Weekly Ranked',lobby,true))],h);
  }
  window.LJYardRanked={open(mode,back){leave=back;mode==='board'?leaderboard():lobby();}};
})();
