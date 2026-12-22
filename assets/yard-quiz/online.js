
(() => {
  'use strict';
  const root=document.getElementById('board'), status=document.getElementById('status');
  if(!root||!status)return;
  const endpoint='/api/yard-quiz-match', savedKey='lj-yard-quiz-live-online-v1';
  let token='', match='', back, solo, version=0, phase='', current=null;
  let poll=0, timer=0, pending=false, polling=false, failures=0;
  let progress=null;
  const E=(tag,text,cls)=>{
    const el=document.createElement(tag);
    if(text!==null&&text!==undefined)el.textContent=text;
    if(cls)el.className=cls;
    return el;
  };
  const head=(text,tag='h2',cls='yq-title')=>{const el=E(tag,text,cls);el.tabIndex=-1;return el;};
  const B=(text,run,alt=false)=>{
    const b=E('button',text,'yq-button'+(alt?' alt':''));
    b.type='button';b.onclick=run;return b;
  };
  const row=(...nodes)=>{const e=E('div',null,'yq-row');e.append(...nodes);return e;};
  const isKey=x=>typeof x==='string'&&x.length>7&&x.length<600;
  const moment=x=>typeof x==='number'?x:typeof x==='string'?Date.parse(x):NaN;
  const int=(n,fallback=0)=>Number.isInteger(n)&&n>=0&&n<=5?n:fallback;
  function read(){
    try {const r=JSON.parse(localStorage.getItem(savedKey));return isKey(r?.token)?r:null;}catch{return null;}
  }
  function save(){
    if(!isKey(token))return;
    try {localStorage.setItem(savedKey,JSON.stringify({token,match}));}catch{}
  }
  function clear(){
    if(read()?.token!==token)return;
    try {localStorage.removeItem(savedKey);}catch{}
  }
  function say(s){status.textContent=s;}
  function reset(){
    clearTimeout(poll);clearInterval(timer);poll=0;timer=0;
    pending=false;polling=false;failures=0;progress=null;current=null;phase='';
    document.body.classList.remove('yq-playing');root.setAttribute('aria-busy','false');
    version++;
  }
  function render(next,nodes,h){
    clearInterval(timer);timer=0;phase=next;progress=null;
    document.body.classList.toggle('yq-playing',next==='playing');
    root.setAttribute('aria-busy','false');root.replaceChildren(...nodes);say('');
    h?.focus();
  }
  function go(soloNow=false){
    const next=soloNow?solo:back;reset();token='';match='';next?.();
  }
  async function request(action,data={}){
    const sent=performance.now(), controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),7500);
    try{
      const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...data}),signal:controller.signal,cache:'no-store'});
      let body;
      try{body=await response.json();}catch{throw Object.assign(new Error('Invalid reply'),{status:response.status});}
      if(!response.ok||!body||typeof body!=='object')throw Object.assign(new Error('Request failed'),{status:response.status});
      return {body,sample:sent+(performance.now()-sent)/2};
    }finally{clearTimeout(timeout);}
  }
  function down(e){
    if(e?.status===429)return 'The lobby is busy. Give it a moment and try again.';
    if(e?.status===404||e?.status===410)return 'This live session has expired. You can join again.';
    return 'Couldn’t reach the live lobby. Check your connection or try an unranked game.';
  }
  function waitingBanner(){
    const tag=E('div',null,'yq-online-wait');
    const icon=E('span','●');icon.setAttribute('aria-hidden','true');
    tag.append(icon,E('strong','In the online queue'));return tag;
  }
  function lobby(){window.LearnAnalytics?.reset();
    reset();token='';match='';
    const h=head('Live Online');
    const saved=read();
    const actions=saved
      ? row(B('Reconnect to live match',()=>connect(true)),B('Back to game modes',()=>go(),true))
      : row(B('Find an online opponent',()=>connect(false)),B('Back to game modes',()=>go(),true));
    render('lobby',[h,E('p','Play someone on a different device. Both of you get the same five questions. 15 seconds each.','yq-copy'),
      E('p','Matchmaking pairs you with whoever is waiting. No account or chat. Your live score isn’t added to the weekly leaderboard.','yq-info'),actions],h);
  }
  async function connect(restore){
    reset();
    const saved=restore?read():null;
    if(restore&&!saved){lobby();say('No saved live match on this device.');return;}
    token=saved?.token||'';match=saved?.match||'';
    const h=head(restore?'Reconnecting':'Joining the live lobby');
    render('connecting',[h,E('p','Checking the online queue…','yq-copy')],h);
    pending=true;root.setAttribute('aria-busy','true');
    const id=version;
    try{
      const packet=await request(restore?'state':'join',restore?params():{});
      if(id!==version)return;
      pending=false;root.setAttribute('aria-busy','false');
      if(isKey(packet.body.token))token=packet.body.token;
      if(!isKey(token))throw new Error('Missing session token');
      known(packet);schedule();
    }catch(e){
      if(id!==version)return;
      if(e.status===404||e.status===410)clear();
      lobby();say(down(e));status.focus();
    }
  }
  function params(){return match?{token,match}:{token};}
  function schedule(delay=1500){
    clearTimeout(poll);
    if(!['waiting','playing','finished'].includes(phase)||!isKey(token))return;
    if(failures)delay=Math.min(5000,Math.max(delay,1500*failures));
    poll=setTimeout(sync,delay);
  }
  async function sync(){
    if(polling||pending||!isKey(token)){schedule(350);return;}
    polling=true;const id=version, fromPhase=phase, fromCard=current;
    try{
      const packet=await request('state',params());
      if(id!==version)return;
      const hadErrors=failures>0;
      failures=0;
      if(hadErrors)say('Connection restored.');
      if(!pending&&phase===fromPhase&&current===fromCard)known(packet);
    }catch(e){
      if(id!==version)return;
      if(e.status===404||e.status===410){known({body:{status:'expired'}});return;}
      failures++;
      if(failures===1||failures===3)say('Live connection interrupted. Retrying…');
    }finally{
      if(id===version){polling=false;schedule();}
    }
  }
  function known(packet){
    const b=packet.body;
    if(isKey(b.match))match=b.match;
    switch(b.status){
      case 'waiting': save(); if(phase!=='waiting')waiting(); break;
      case 'playing':
        if(!isKey(match)||!Number.isInteger(b.index)||b.index<0||b.index>4||!validCard(b.card)||!Number.isFinite(moment(b.deadline)))return invalid();
        save();
        if(phase==='playing'&&current?.index===b.index&&current?.match===match&&current?.deadline===b.deadline){
          updateProgress(b);break;
        }
        window.LearnAnalytics?.start('online');playing(packet);break;
      case 'finished': save(); if(phase==='finished')updateProgress(b); else awaiting(b); break;
      case 'done':window.LearnAnalytics?.finish(); clear();reset();result(b);break;
      case 'abandoned': clear();reset();notice('This match ended early','The other player may have left or disconnected. No winner is recorded.');break;
      case 'expired': clear();reset();notice('Live session expired','Join the lobby again to find another opponent.');break;
      case 'idle': clear();reset();notice('You’re out of the queue','You can join again whenever you’re ready.');break;
      default: invalid();
    }
  }
  function validCard(c){return c&&typeof c.p==='string'&&Array.isArray(c.o)&&[3,4].includes(c.o.length)&&c.o.every(a=>typeof a==='string'&&a.length>0);}
  function invalid(){
    reset();notice('Live match unavailable','The server sent an unexpected reply. Reconnect if you want to check your match.');
  }
  function notice(title,text){
    const h=head(title);
    render('notice',[h,E('p',text,'yq-copy'),row(B('Live Online',lobby),B('Game modes',()=>go(),true),B('Play solo',()=>go(true),true))],h);
  }
  function waiting(){
    const h=head('Looking for an opponent');
    render('waiting',[h,waitingBanner(),E('p','Keep this screen open. The round starts once a second player joins.','yq-copy'),
      E('p','If nobody is waiting, leave the queue and practise solo. You won’t stay in the lobby while playing solo.','yq-info'),
      row(B('Leave queue',()=>leaveQueue(false)),B('Leave queue and play solo',()=>leaveQueue(true),true))],h);
  }
  async function leaveQueue(soloNow){
    if(pending||!isKey(token))return;
    const id=++version;
    clearTimeout(poll);poll=0;clearInterval(timer);timer=0;
    pending=true;polling=false;root.setAttribute('aria-busy','true');
    const buttons=[...root.querySelectorAll('button')];
    for(const b of buttons)b.disabled=true;
    say('Leaving the live lobby…');
    try{
      await request('leave',params());
      if(id!==version)return;
      clear();go(soloNow);
    }catch(e){
      if(id!==version)return;
      if(e.status===404||e.status===410){clear();go(soloNow);return;}
      pending=false;root.setAttribute('aria-busy','false');
      for(const b of buttons)b.disabled=false;
      say('Couldn’t confirm you left. Try again; the queue may still be active.');
      try{
        const packet=await request('state',params());
        if(id!==version)return;
        if(!pending){
          if(packet.body.status==='playing'&&phase==='playing')current=null;
          known(packet);
        }
      }catch{}
      if(id===version)schedule();
    }
  }
  function progressBox(b){
    const wrap=E('div',null,'yq-online-progress');
    const you=E('span'),other=E('span');wrap.append(you,other);
    return {wrap,you,other,b};
  }
  function updateProgress(b){
    if(!progress)return;
    const total=int(b.total,5)||5;
    const you='You: '+int(b.count)+'/'+total+' answered';
    const other='Opponent: '+int(b.otherCount)+'/'+total+' answered';
    if(progress.you.textContent!==you)progress.you.textContent=you;
    if(progress.other.textContent!==other)progress.other.textContent=other;
  }
  function playing({body:b,sample}){
    current={...b,match};const playingState=current;
    const serverAt=moment(b.serverTimeMs??b.serverTime);
    const deadlineAt=Number.isFinite(serverAt)?sample+moment(b.deadline)-serverAt:performance.now()+moment(b.deadline)-Date.now();
    let expired=false,warned=false;
    const q=b.card,clock=E('span','15 sec','yq-clock');
    clock.setAttribute('role','timer');clock.setAttribute('aria-live','off');
    const top=E('div',null,'yq-boardtop');top.append(E('span','Live • Card '+(b.index+1)+' of 5','yq-badge'),clock);
    const meter=E('div',null,'yq-progress');meter.setAttribute('aria-hidden','true');const fill=E('i');meter.append(fill);
    const card=E('article',null,'yq-card'), h=head(q.s||q.p);card.append(E('div',q.topic||'Culture Mix','yq-badge'),h);
    if(q.s)card.append(E('p',q.p,'yq-copy'));
    const options=E('div',null,'yq-answers');options.setAttribute('role','group');options.setAttribute('aria-label','Answer choices');
    q.o.forEach((text,i)=>{
      const pick=E('button',null,'yq-answer');pick.type='button';pick.append(E('span','ABCD'[i]),E('span',text));
      pick.onclick=()=>submit(i);options.append(pick);
    });
    card.append(options);
    const leaveButton=B('Leave match',()=>leaveQueue(false),true);const footer=row(leaveButton);
    const progressInfo=progressBox(b);
    render('playing',[top,progressInfo.wrap,meter,card,footer],h);
    progress=progressInfo;updateProgress(b);
    async function submit(option){
      if(pending||current!==playingState||(expired&&option!==undefined))return;
      const id=version;pending=true;leaveButton.disabled=true;
      clearInterval(timer);timer=0;
      for(const btn of options.children)btn.disabled=true;
      root.setAttribute('aria-busy','true');
      say(option===undefined?'Time’s up. Checking the next card…':'Answer locked. Checking the next card…');
      const data={...params(),index:b.index};
      if(option!==undefined)data.option=option;
      try{
        let packet;
        try{packet=await request('pick',data);}
        catch(e){
          if(option!==undefined||e.status!==409)throw e;
          await new Promise(r=>setTimeout(r,500));
          if(id!==version||current!==playingState)return;
          packet=await request('pick',data);
        }
        if(id!==version)return;
        pending=false;root.setAttribute('aria-busy','false');
        current=null;known(packet);schedule();
      }catch(e){
        if(id!==version)return;
        pending=false;leaveButton.disabled=false;root.setAttribute('aria-busy','false');
        say('Couldn’t confirm your pick. Reconnecting without resending your answer…');
        current=null;schedule(200);
      }
    }
    function tick(){
      const ms=Math.max(0,deadlineAt-performance.now()),seconds=Math.min(15,Math.ceil(ms/1000));
      clock.textContent=seconds?seconds+' sec':'Time’s up';clock.classList.toggle('critical',seconds<=5);
      fill.style.transform='scaleX('+Math.min(1,ms/15000)+')';
      if(seconds<=5&&seconds>0&&!warned){warned=true;say('Five seconds left or less.');}
      if(!seconds&&!expired){expired=true;for(const btn of options.children)btn.disabled=true;say('Time’s up.');}
      if(expired&&performance.now()>=deadlineAt+250)submit();
    }
    timer=setInterval(tick,100);tick();
  }
  function awaiting(b){
    const h=head('Waiting for your opponent');
    const bar=progressBox(b);
    render('finished',[h,E('p','You’ve answered all five cards. Scores and answers appear after both players finish.','yq-copy'),bar.wrap,row(B('Leave match',()=>leaveQueue(false),true))],h);
    progress=bar;updateProgress(b);
  }
  function makeReview(records){
    if(!Array.isArray(records)||!records.length)return null;
    const list=E('ol',null,'yq-review');
    for(const [i,r] of records.entries()){
      const li=E('li'),d=E('details'),outcome=r.right===true?'Correct':r.choice==null||r.choice==='No answer'?'Timed out':'Missed';
      d.append(E('summary',(i+1)+'. '+outcome+' · '+(r.s||r.q||'Question')));
      if(r.s&&r.q)d.append(E('p',r.q));
      if(typeof r.correct==='string')d.append(E('p','Answer: '+r.correct));
      if(typeof r.note==='string')d.append(E('p',r.note));
      try{const source=new URL(r.source);if(source.protocol==='https:'){const a=E('a','Read the source');a.href=source.href;a.target='_blank';a.rel='noopener noreferrer';d.append(a);}}catch{}
      li.append(d);list.append(li);
    }
    return list;
  }
  function result(b){
    if(!Number.isInteger(b.your)||!Number.isInteger(b.their)||b.your<0||b.your>5||b.their<0||b.their>5)return invalid();
    const h=head(b.your===b.their?'It’s a tie!':b.your>b.their?'You win!':'Your opponent wins');
    const yours=E('div','Your score','yq-score'), theirs=E('div','Opponent','yq-score');
    yours.append(E('strong',b.your+' / 5'));theirs.append(E('strong',b.their+' / 5'));
    const review=makeReview(b.review);
    const shareArea=E('div',null,'lj-score-card-mounts');
    const canShare=typeof window.LJScoreCard?.mount==='function';
    render('done',[h,E('p','One point for each correct answer. No speed bonus.','yq-copy'),row(yours,theirs),
      row(B('Find another opponent',()=>connect(false)),B('Game modes',()=>go(),true)),...(canShare?[shareArea]:[]),...(review?[review]:[])],h);
    if(canShare)window.LJScoreCard.mount(shareArea,{score:b.your,total:5,mode:'Live Online',game:'yard'});
  }
  window.LJYardOnline={open(returnHome,startSolo){back=returnHome;solo=startSolo;lobby();}};
})();
