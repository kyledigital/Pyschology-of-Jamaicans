
(() => {
  'use strict';
  const root=document.getElementById('board'), status=document.getElementById('status');
  if(!root||!status)return;
  const storageKey='lj-yard-card-daily-v1';
  const dayMS=86400000, jamaicaOffset=5*3600000, anchor=Math.floor(Date.UTC(2026,0,1)/dayMS);
  const primaryDate=new Intl.DateTimeFormat('en-JM',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
  let daily=null, reminder=0, lastMemory=null;
  const byKey=(a,b)=>a.key<b.key?-1:a.key>b.key?1:0;
  const today=(ms=Date.now())=>Math.floor((ms-jamaicaOffset)/dayMS);
  const dateKey=day=>new Date(day*dayMS).toISOString().slice(0,10);
  const norm=v=>String(v||'').normalize('NFKC').trim().toLowerCase().replace(/[’']/g,'').replace(/[^\p{L}\p{N}]+/gu,' ');
  function keyFor(q){return norm((q.saying||'')+' '+q.question);}
  function hash(v){
    let h=2166136261;
    for(let i=0;i<v.length;i++)h=Math.imul(h^v.charCodeAt(i),16777619);
    return h>>>0;
  }
  const field=(tag,value,cls)=>{
    const node=document.createElement(tag);
    if(value!==null&&value!==undefined)node.textContent=value;
    if(cls)node.className=cls;
    return node;
  };
  const title=value=>{const n=field('h2',value,'yq-title');n.tabIndex=-1;return n;};
  const button=(value,run,alt=false)=>{const b=field('button',value,'yq-button'+(alt?' alt':''));b.type='button';b.onclick=run;return b;};
  function getRecord(){
    try{
      const saved=JSON.parse(localStorage.getItem(storageKey));
      if(saved&&Number.isSafeInteger(saved.day)&&Number.isSafeInteger(saved.streak)&&saved.streak>=1&&
        saved.streak<=100000&&typeof saved.key==='string'&&saved.key.length<=1000&&[0,1,2,3].includes(saved.pick))return saved;
    }catch{}
    return lastMemory;
  }
  function remember(record){
    lastMemory=record;
    try{localStorage.setItem(storageKey,JSON.stringify(record));}catch{}
  }
  function buildPool(cards){
    // Fixed cycle across the same validated, de-duplicated source deck, independent of browser timezone and locale.
    return cards.map(card=>({...card,key:keyFor(card)}))
      .sort((a,b)=>hash('daily-yard-v1|'+a.key)-hash('daily-yard-v1|'+b.key)||byKey(a,b));
  }
  function selectCard(day,record){
    const pool=daily.pool;
    if(!pool.length)return null;
    if(record?.day===day)return pool.find(item=>item.key===record.key)||null;
    const index=((day-anchor)%pool.length+pool.length)%pool.length;
    return pool[index];
  }
  function order(q,day){
    return q.choices.map((_,i)=>i).sort((a,b)=>hash('daily-yard-order|'+day+'|'+q.key+'|'+a)-hash('daily-yard-order|'+day+'|'+q.key+'|'+b)||a-b);
  }
  function leave(callback){
    clearTimeout(reminder);reminder=0;daily=null;
    window.removeEventListener('storage',refreshStorage);
    document.removeEventListener('visibilitychange',refreshVisibility);
    document.body.classList.remove('yq-daily');
    callback();
  }
  function refreshStorage(event){
    if(!daily||event.key!==storageKey)return;
    render(false);
  }
  function refreshVisibility(){
    if(!daily||document.hidden)return;
    if(today()!==daily.day)render(false);
  }
  function setRollover(day){
    clearTimeout(reminder);
    const left=(day+1)*dayMS+jamaicaOffset-Date.now()+75;
    reminder=setTimeout(()=>{if(daily)render(false);},Math.max(50,left));
  }
  function speak(s){status.textContent=s;}
  function render(focus=true){
    if(!daily)return;
    const day=today(),record=getRecord(), completed=record?.day===day;
    const newDay=daily.day!==null&&daily.day!==day;
    daily.day=day;
    const dateText=primaryDate.format(new Date(day*dayMS));
    daily.setDate?.(dateText,dateKey(day));
    setRollover(day);
    const previous=completed||record?.day===day-1;
    const meta=field('div',null,'yq-daily-meta');
    const calendar=field('time',dateText,'yq-badge');calendar.dateTime=dateKey(day);
    meta.append(calendar,field('span',completed?'Today’s card complete':'One card · No timer','yq-daily-mode'));
    if(previous)meta.append(field('span',(record.streak===1?'1 day':record.streak+' days')+' in a row','yq-daily-streak'));
    const commands=field('div',null,'yq-row');
    commands.append(button('Practise a round',()=>leave(daily.practice),true),button('Back to Yard Quiz Show',()=>leave(daily.back),true));
    const privacy=field('p','A new card arrives at midnight in Jamaica. Your progress stays in this browser.','yq-info yq-daily-privacy');
    const q=selectCard(day,record), priorPick=completed&&record.pick>=0&&q?.choices?.[record.pick]!==undefined?record.pick:null;
    if(!q||completed&&priorPick===null){
      const h=title(completed?'Today’s card is complete':'The daily card didn’t load');
      const p=field('p',completed?'You’ve already answered a card for this day. Come back tomorrow for a new one.':'Try reloading, or choose an unranked game.');
      root.replaceChildren(meta,h,p,commands,privacy);
      speak('');if(focus)h.focus();return;
    }
    const article=field('article',null,'yq-card yq-daily-card');
    const h=title(q.saying||q.question);
    article.append(field('span',q.deck+(q.category?' / '+q.category:''),'yq-badge'),h);
    if(q.saying)article.append(field('p',q.question,'yq-copy'));
    const answers=field('div',null,'yq-answers');
    answers.setAttribute('role','group');answers.setAttribute('aria-label','Answer choices');
    for(const [i,pick] of order(q,day).entries()){
      const b=field('button',null,'yq-answer');b.type='button';
      b.append(field('span','ABCD'[i]),field('span',q.choices[pick]));
      b.disabled=completed;
      if(completed){
        if(pick===q.answer)b.classList.add('good');
        else if(pick===priorPick)b.classList.add('miss');
      }else b.onclick=()=>{
        if(!daily)return;
        const realDay=today(),old=getRecord();
        if(realDay!==day||old?.day===realDay){render(true);return;}
        const next={day:realDay,key:q.key,pick,streak:old?.day===realDay-1?old.streak+1:1};
        remember(next);render(false);
        root.querySelector('.yq-daily-answer-title')?.focus();
      };
      answers.append(b);
    }
    article.append(answers);
    if(completed){
      const detail=field('div',null,'yq-reveal');
      const feedback=field('h3',priorPick===q.answer?'You got it!':'Here’s the answer','yq-daily-answer-title');feedback.tabIndex=-1;
      detail.append(feedback,field('p','Answer: '+q.choices[q.answer]),field('p',q.note));
      // The enclosing game has already accepted HTTPS-only references.
      const url=new URL(q.source);
      if(url.protocol==='https:'){
        const source=field('a','Source: '+(q.publisher||'Read more'));source.href=url.href;source.target='_blank';source.rel='noopener noreferrer';detail.append(source);
      }
      article.append(detail);
    }
    const shared=completed?field('section',null,'yq-daily-share-placeholder'):null;
    root.replaceChildren(meta,article,...(shared?[shared]:[]),commands,privacy);
    if(shared)import('/assets/slang-share.js?v=1')
      .then(({mountDailyShare})=>mountDailyShare(shared,{date:dateText,seriesDay:dateKey(day)}))
      .catch(()=>{if(shared.isConnected)shared.remove();});
    speak(newDay?'Today’s new card is ready.':'');
    if(focus)(root.querySelector('.yq-daily-answer-title')||h).focus();
  }
  window.LJDailyYardCard={
    open(cards,ui){
      clearTimeout(reminder);
      const pool=buildPool(Array.isArray(cards)?cards:[]);
      daily={...ui,pool,day:null};
      document.body.classList.add('yq-daily');
      window.addEventListener('storage',refreshStorage);
      document.addEventListener('visibilitychange',refreshVisibility);
      render(true);
    }
  };
})();
