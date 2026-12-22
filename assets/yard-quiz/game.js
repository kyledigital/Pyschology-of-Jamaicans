(() => {
'use strict';
const root = document.getElementById('board'), status = document.getElementById('status');
if (!root || !status) return;
const toKey = text => String(text || '').normalize('NFKC').trim().toLowerCase().replace(/[’']/g,'').replace(/[^\p{L}\p{N}]+/gu,' ');
const textOK = text => typeof text === 'string' && text.trim().length > 0;
const toLink = raw => { try { const u = new URL(raw); return u.protocol === 'https:' ? u.href : ''; } catch { return ''; } };
const decks = new Map();
const cardKeys = new Set();
function add(deck, cards) {
  const valid = [];
  for (const q of cards || []) {
    if (!q || !textOK(q.question) || !Array.isArray(q.choices) || ![3,4].includes(q.choices.length) ||
        !q.choices.every(textOK) || new Set(q.choices.map(toKey)).size !== q.choices.length ||
        !Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.choices.length ||
        !textOK(q.note) || !toLink(q.source)) continue;
    const key = toKey((q.saying || '') + ' ' + q.question);
    if (cardKeys.has(key)) continue;
    cardKeys.add(key);
    valid.push({...q, deck, source:toLink(q.source)});
  }
  if (valid.length) decks.set(deck, valid);
}
const more = window.YARD_MORE || {};
const clues = (window.YARD_CLUES || []).map(c => ({
  question:c.q, choices:c.options, answer:0, note:c.fact, source:c.url, publisher:c.source,
  category:c.group==='film'?'Film':c.group==='culture'?'Poetry':'Music'
}));
add('Culture Mix', [...(window.JAMAICAN_BANK || []), ...(more.mix || [])]);
add('Who Is It?', [...clues.filter(c=>c.category!=='Film'), ...(more.who || [])]);
add('Film Deck', [...clues.filter(c=>c.category==='Film'), ...(more.film || [])]);
add('Schoolyard', window.SCHOOLYARD?.cards);
add('Proverbs', (window.LJ_PROVERB_DECK || []).map(([saying,category,question,choices,answer,note,source]) => ({
  saying,category,question,choices,answer,note,source,publisher:source?.includes('nlj.gov.jm')?'National Library of Jamaica':'Jamaica Information Service'
})));
const poolSize = [...decks.values()].reduce((count,deck)=>count+deck.length,0);
document.getElementById('pool').textContent = poolSize + ' cards / ' + decks.size + ' decks';
const create = (tag,value,cls) => {
  const el = document.createElement(tag);
  if (value !== null && value !== undefined) el.textContent = value;
  if (cls) el.className = cls;
  return el;
};
const btn = (label,fn,alt=false) => {
  const el = create('button',label,'yq-button'+(alt?' alt':''));
  el.type='button'; el.addEventListener('click',fn); return el;
};
const title = label => {
  const el = create('h2',label,'yq-title'); el.tabIndex=-1; return el;
};
const message = str => { status.textContent=str; };
const display = (items,heading) => { root.replaceChildren(...items); message(''); heading?.focus(); };
function link(label,url) {
  const a=create('a',label); a.href=url; a.target='_blank'; a.rel='noopener noreferrer'; return a;
}
function hash(value) {
  let h=2166136261;
  for (let i=0;i<value.length;i+=1) h=Math.imul(h^value.charCodeAt(i),16777619);
  return h>>>0;
}
const bankVersion = hash(JSON.stringify([...decks].map(([name,qs])=>[name,qs.map(q=>[q.saying,q.question,q.choices,q.answer])]))).toString(36);
function randomiser(seed) {
  let s=seed>>>0;
  return () => { s=(s+0x6d2b79f5)|0; let t=Math.imul(s^(s>>>15),s|1); t=(t+Math.imul(t^(t>>>7),t|61))^t; return ((t^(t>>>14))>>>0)/4294967296; };
}
function mix(arr,rng) {
  const list=[...arr];
  for (let i=list.length-1;i>0;i--) { const j=Math.floor(rng()*(i+1)); [list[i],list[j]]=[list[j],list[i]]; }
  return list;
}
const counts=[5,10,15,50], clocks=[0,15,25];
const freshSeed=()=>Math.floor(Math.random()*4294967296);
function deal(seed, per, duo) {
  const rand=randomiser(seed);
  const draw = mix([...decks.values()],rand).map(qs=>mix(qs,rand));
  const out=[];
  // A local pair sees different questions from the same source deck when possible.
  const step=duo?2:1;
  while(out.length < per*step) {
    const before=out.length;
    for (const deck of draw) {
      if (deck.length < step || out.length === per*step) continue;
      out.push(...deck.splice(0,step));
    }
    if(out.length===before) break;
  }
  for (const q of mix(draw.flat(),rand)) {
    if(out.length===per*step) break;
    out.push(q);
  }
  return out.map(q=>({...q, order:mix(q.choices.map((_,i)=>i),rand)}));
}
function parseChallenge() {
  const raw=new URLSearchParams(location.search).get('challenge');
  if(!raw) return null;
  const m=/^q1\.([a-z0-9]{1,8})\.([a-z0-9]{1,7})\.(5|10|15|50)\.(0|15|25)$/.exec(raw);
  if(!m) return {error:'This challenge link is invalid.'};
  const seed=parseInt(m[2],36),per=Number(m[3]),seconds=Number(m[4]);
  if(!Number.isSafeInteger(seed)||seed>4294967295||per>poolSize) return {error:'This challenge cannot be started.'};
  if(m[1]!==bankVersion) return {error:'This challenge uses an older or different deck. Ask for a new link so both of you get the same cards.'};
  return {seed,per,seconds};
}
let config={mode:'solo',per:10,seconds:15}, state=null, clockId=0, clockUntil=0, left=0, paused=false, phase='';
function stopClock() { clearInterval(clockId); clockId=0; }
function home(focus=true) {
  state=null; phase='settings'; stopClock(); document.body.classList.remove('yq-playing');
  const challenge=parseChallenge();
  const h=title(challenge&&!challenge.error?'A friend sent you a challenge':'Pick your game');
  const p=create('p',challenge&&!challenge.error
    ? 'You’ll get the same questions and settings your friend got. Play on your own device and compare your scores afterwards.'
    : 'Each question gets its own card. One point per correct answer. No speed bonus, no trick scoring.','yq-copy');
  if(challenge&&!challenge.error) {
    const row=create('div',null,'yq-row');
    row.append(btn('Play this challenge',()=>start({...challenge,mode:'challenge'})),
      btn('Start a fresh game',()=>{ history.replaceState(null,'',location.pathname); home(); },true));
    display([h,p,create('p',challenge.per+' cards • '+(challenge.seconds?challenge.seconds+' seconds per card':'untimed practice'),'yq-info'),row],focus?h:null);
    return;
  }
  if(poolSize<5) { display([h,p,create('p','Not enough cards loaded. Try refreshing the page.')],focus?h:null); return; }
  const group=create('div',null,'yq-grid'); group.setAttribute('role','group'); group.setAttribute('aria-label','Play mode');
  const picks=[
    ['solo','Solo','Take the stage on your own.'],
    ['duo','Pass & Play','Two players, one device. Swap turns after each card.'],
    ['challenge','Challenge Link','Send the same round to a friend. Play separately.']
  ];
  const modeButtons={};
  const row=create('div',null,'yq-row');
  const countLabel=create('label','Cards'), countSelect=create('select');
  const clockLabel=create('label','Clock'), clockSelect=create('select');
  function refill() {
    countSelect.replaceChildren();
    for(const n of counts.filter(n => n*(config.mode==='duo'?2:1)<=poolSize)) {
      const o=create('option',n+(config.mode==='duo'?' each':''));o.value=n;countSelect.append(o);
    }
    if(![...countSelect.options].some(o=>Number(o.value)===config.per)) config.per=Number(countSelect.options[0]?.value||0);
    countSelect.value=config.per;
    for(const [mode,node] of Object.entries(modeButtons)) node.setAttribute('aria-pressed',String(mode===config.mode));
    startButton.textContent=config.mode==='challenge'?'Make challenge link':'Start round';
    startButton.disabled=config.per===0;
  }
  for(const [mode,name,description] of picks) {
    const b=create('button',null,'yq-mode'); b.type='button';
    if(mode==='duo'&&poolSize<10) b.disabled=true;
    b.append(create('strong',name),create('span',description));
    b.addEventListener('click',()=>{ config.mode=mode; refill(); });
    modeButtons[mode]=b; group.append(b);
  }

  const openOnline=window.LJYardOnline?.open;
  if(openOnline) {
    const live=create('button',null,'yq-mode yq-live-entry');
    live.type='button';
    const label=create('div');
    label.append(create('strong','Live Online'),create('span','Join the lobby to play someone on a different device.'));
    const arrow=create('span','→','yq-live-arrow');arrow.setAttribute('aria-hidden','true');
    live.append(label,arrow); live.onclick=showOnline; group.prepend(live);
  }
  for(const s of clocks) { const o=create('option',s?s+' sec per card':'Off (practice)');o.value=s;clockSelect.append(o); }
  clockSelect.value=config.seconds;
  countSelect.onchange=()=>{ config.per=Number(countSelect.value); };
  clockSelect.onchange=()=>{ config.seconds=Number(clockSelect.value); };
  countLabel.append(countSelect); clockLabel.append(clockSelect);
  const startButton=btn('Start round',()=> {
    const opts={...config,seed:freshSeed()};
    if(opts.mode==='challenge') shareSetup(opts);
    else start(opts);
  });
  row.append(countLabel,clockLabel,startButton);

  const ranked=create('section',null,'yq-ranked-entry');
  ranked.setAttribute('aria-label','Ranked play and leaderboard');
  const rankedRow=(...nodes)=>{const r=create('div',null,'yq-row');r.append(...nodes);return r;};
  const rankedOpen=window.LJYardRanked?.open;
  if(rankedOpen)ranked.append(rankedRow(
    btn('Weekly Ranked',()=>rankedOpen('lobby',()=>home()),true),
    btn('Culture Leaderboard',()=>rankedOpen('board',()=>home()),true)
  ),create('p','Compete on a shared weekly set. Posting your score is optional.','yq-info'));

  refill(); display([h,p,group,row,...(rankedOpen?[ranked]:[])],focus?h:null);
  if(challenge?.error) message(challenge.error+' Start a fresh round below.');
}
function shareSetup(opts) {
  const h=title('Your challenge is ready');
  const url=new URL(location.pathname,location.origin);
  url.searchParams.set('challenge',['q1',bankVersion,opts.seed.toString(36),opts.per,opts.seconds].join('.'));
  const input=create('input',null,'yq-link'); input.value=url.href; input.readOnly=true;
  input.setAttribute('aria-label','Challenge link'); input.onclick=()=>input.select();
  const row=create('div',null,'yq-row');
  row.append(btn('Copy link',async()=>{
    try { await navigator.clipboard.writeText(input.value); message('Link copied.'); }
    catch { input.focus();input.select();message('Link selected. Copy it from the field.'); }
  }),btn('Play this challenge',()=>start(opts)),btn('Back',()=>home(),true));
  display([h,create('p','Send this link. You and your friend can play the same cards separately. This is not a live room and does not send your scores.','yq-copy'),input,row],h);
}
function start(opts) {
  stopClock();
  const duo=opts.mode==='duo';
  const cards=deal(opts.seed,opts.per,duo);
  if(cards.length!==opts.per*(duo?2:1)) { home(); message('Not enough cards for this round. Choose a shorter round.'); return; }
  window.YardLegends?.begin();window.LearnAnalytics?.start(duo?'local':'solo');state={opts,cards,results:[],index:0,duo,scores:duo?[0,0]:[0]};
  document.body.classList.add('yq-playing');
  if(duo) handoff(); else ask();
}
function player() { return state.duo?state.index%2:0; }
function orderNumber() { return state.duo?Math.floor(state.index/2)+1:state.index+1; }
function handoff() {
  phase='handoff'; stopClock();
  const h=title('Player '+(player()+1)+', your turn');
  const p=create('p','Pass the device. Your clock starts after you tap Ready. Card '+orderNumber()+' of '+state.opts.per+'.','yq-copy');
  const row=create('div',null,'yq-row'); row.append(btn('Ready',ask),btn('End round',()=>home(),true));
  display([h,p,scorebar(),row],h);
}
function scorebar() {
  const row=create('div',null,'yq-row'); row.setAttribute('aria-label','Scores');
  state.scores.forEach((n,i)=> {
    const c=create('div',state.duo?'Player '+(i+1):'Your score','yq-score');c.append(create('strong',String(n)));row.append(c);
  });
  return row;
}
let clockText,bar,clockView,pauseBtn,answers,card,cardTitle,lowWarned;
function updateClock() {
  const seconds=Math.ceil(left/1000);
  clockText.textContent=seconds+' sec';
  clockView.classList.toggle('critical',seconds<=5&&!paused);
  bar.style.transform='scaleX('+Math.max(0,left/(state.opts.seconds*1000))+')';
  if(seconds<=5&&seconds>0&&!paused&&!lowWarned) { lowWarned=true; message('Five seconds left or less.'); }
}
function tick() {
  left=Math.max(0,clockUntil-performance.now());updateClock();
  if(left<=0) reveal(null);
}
function pause() {
  if(phase!=='ask' || !state.opts.seconds || paused) return;
  tick();
  if (phase!=='ask') return;
  stopClock(); paused=true; pauseBtn.textContent='Resume';
  card.hidden=true;
  message('Timer paused. Resume to see your card again.'); pauseBtn.focus();
}
function resume() {
  if(phase!=='ask' || !paused) return;
  paused=false; card.hidden=false; pauseBtn.textContent='Pause'; message('');
  clockUntil=performance.now()+left;
  clockId=setInterval(tick,100); cardTitle.focus({preventScroll:true});
}
function ask() {
  stopClock();phase='ask';paused=false;lowWarned=false;
  const q=state.cards[state.index], top=create('div',null,'yq-boardtop');
  top.append(create('span',(state.duo?'Player '+(player()+1)+' • ':'')+'Card '+orderNumber()+' of '+state.opts.per,'yq-badge'));
  const track=create('div',null,'yq-progress');track.setAttribute('aria-hidden','true');
  bar=create('i');track.append(bar);
  if(state.opts.seconds) {
    clockView=create('div',null,'yq-clock');
    clockText=create('span',null); clockText.setAttribute('role','timer'); clockText.setAttribute('aria-live','off');
    pauseBtn=btn('Pause',()=>paused?resume():pause(),true);
    clockView.append(clockText,pauseBtn); top.append(clockView);
  } else {
    top.append(create('span','Practice · no timer','yq-badge')); track.hidden=true;
  }
  card=create('article',null,'yq-card');
  const label=create('div',q.deck+(q.category?' / '+q.category:''),'yq-badge');
  cardTitle=title(q.saying || q.question);
  card.append(label,cardTitle);
  if(q.saying) card.append(create('p',q.question,'yq-copy'));
  answers=create('div',null,'yq-answers');answers.setAttribute('role','group');answers.setAttribute('aria-label','Answer choices');
  q.order.forEach((pick,i)=>{
    const b=create('button',null,'yq-answer');b.type='button';b.dataset.pick=pick;
    b.append(create('span','ABCD'[i]),create('span',q.choices[pick]));
    b.onclick=()=>reveal(pick);
    answers.append(b);
  });
  card.append(answers);
  const bottom=create('div',null,'yq-row');
  bottom.append(btn('End round',()=>home(),true));
  display([top,track,card,bottom],cardTitle);
  if(state.opts.seconds){
    left=state.opts.seconds*1000;clockUntil=performance.now()+left;updateClock();
    clockId=setInterval(tick,100);
  }
}
function reveal(pick) {
  if(phase!=='ask'||paused) return;
  if(state.opts.seconds && performance.now()>=clockUntil) pick=null;
  stopClock();phase='feedback';
  const q=state.cards[state.index], hit=pick===q.answer;
  if(hit) state.scores[player()]+=1;
  state.results.push({q,pick,hit,player:player()});
  for(const b of answers.children) {
    b.disabled=true;
    if(Number(b.dataset.pick)===q.answer) b.classList.add('good');
    else if(Number(b.dataset.pick)===pick) b.classList.add('miss');
  }
  if(state.opts.seconds) { clockText.textContent=pick===null?'0 sec':'Locked';pauseBtn.hidden=true; }
  const panel=create('div',null,'yq-reveal'), heading=create('h3',hit?'Correct!':pick===null?'Time’s up':'Not quite');
  heading.tabIndex=-1;
  panel.append(heading,create('p','Answer: '+q.choices[q.answer]),create('p',q.note),link('Source: '+(q.publisher||'Read more'),q.source));
  const row=create('div',null,'yq-row');row.append(btn(state.index===state.cards.length-1?'See results':'Next card',()=>{
    state.index++;
    if(state.index===state.cards.length) finish(); else if(state.duo) handoff(); else ask();
  }));
  card.append(panel,row); message(''); heading.focus();
}
function finish() {window.LearnAnalytics?.finish();
  if(state.opts.mode==='solo'&&state.opts.seconds)window.YardLegends?.finish(state.opts.per+'x'+state.opts.seconds,state.scores[0],[state.scores[0],state.opts.per-state.scores[0]],'board',true);
  phase='results';stopClock();
  const h=title(state.duo?(state.scores[0]===state.scores[1]?'It’s a tie!':'Player '+(state.scores[0]>state.scores[1]?1:2)+' wins!'):'Round complete');
  const row=create('div',null,'yq-row');
  row.append(btn('Play again',()=>{
    if(state.opts.mode==='challenge') start(state.opts); else start({...state.opts,seed:freshSeed()});
  }),btn('Change game',()=>{ if(parseChallenge()&&!parseChallenge().error) history.replaceState(null,'',location.pathname); home(); },true));
  if(state.opts.mode==='challenge') row.append(btn('Copy result',async()=>{
    const result='Yard Quiz Show: '+state.scores[0]+'/'+state.opts.per+' correct'+(state.opts.seconds?' ('+state.opts.seconds+' sec per card)':' (untimed practice)')+'.';
    try { await navigator.clipboard.writeText(result);message('Score copied. Send it to your friend.'); }
    catch { message(result); }
  },true));
  const sub=create('p',state.duo?'Each player had '+state.opts.per+' cards. The higher score takes it.':'You got '+state.scores[0]+' out of '+state.opts.per+' right.','yq-copy');
  const summary=create('ol',null,'yq-review');
  state.results.forEach(({q,pick,hit,player},i)=>{
    const li=create('li'),d=create('details');
    d.append(create('summary',(i+1)+'. '+(state.duo?'Player '+(player+1)+' · ':'')+(hit?'Correct':pick===null?'Timed out':'Missed')+' · '+(q.saying||q.question)),
      create('p','Answer: '+q.choices[q.answer]+'. '+q.note),link('Source: '+(q.publisher||'Read more'),q.source));
    li.append(d);summary.append(li);
  });
  const shareMount=window.LJScoreCard?.mount;
  const shareArea=create('div',null,'lj-score-card-mounts');
  display([h,sub,scorebar(),row,...(typeof shareMount==='function'?[shareArea]:[]),summary],h);
  if(typeof shareMount==='function'){
    state.scores.forEach((score,i)=>{
      const options={score,total:state.opts.per,mode:state.duo?'Pass & Play':state.opts.mode==='challenge'?'Challenge Link':'Solo',game:'yard'};
      if(state.duo)options.player='Player '+(i+1);
      const cardSlot=create('div',null,'lj-score-card-slot');
      shareArea.append(cardSlot);
      window.LJScoreCard.mount(cardSlot,options);
    });
  }
}
document.addEventListener('visibilitychange',()=>{ if(document.hidden&&phase==='ask'&&state?.opts.seconds) pause(); });

function showOnline() {
  const page=new URL(location.href);
  page.searchParams.set('mode','online');
  history.replaceState(null,'',page.pathname+page.search+page.hash);
  function clearEntry() {
    const backPage=new URL(location.href);
    backPage.searchParams.delete('mode');
    history.replaceState(null,'',backPage.pathname+backPage.search+backPage.hash);
  }
  window.LJYardOnline.open(
    ()=>{clearEntry();home();},
    ()=>{clearEntry();start({mode:'solo',per:Math.min(5,poolSize),seconds:15,seed:freshSeed()});}
  );
}

function showDaily() {
  const hero=document.querySelector('.yq-intro h1');
  const intro=hero?.nextElementSibling;
  const kicker=document.querySelector('.yq-kicker span');
  const region=root.closest('.yq-screen');
  const rail=document.querySelector('.yq-banner > span');
  const poolLabel=document.getElementById('pool');
  const old={
    title:document.title,hero:hero?[...hero.childNodes]:[],
    intro:intro?.textContent,kicker:kicker?.textContent,heading:region?.getAttribute('aria-label'),
    rail:rail?.textContent,pool:poolLabel?.textContent
  };
  document.title='Daily Yard Card | Learn Jamaica';
  if(hero)hero.replaceChildren(document.createTextNode('Daily '),create('em','Yard Card'));
  if(intro)intro.textContent='One question each day about Jamaica, from the same decks you play in Yard Quiz Show.';
  if(kicker)kicker.textContent='The daily edition';
  if(region)region.setAttribute('aria-label','Daily Yard Card');
  if(rail)rail.textContent='DAILY YARD CARD';
  if(poolLabel)poolLabel.textContent='Jamaica time';
  function clearDaily(){
    const page=new URL(location.href);page.searchParams.delete('mode');
    history.replaceState(null,'',page.pathname+page.search+page.hash);
    document.title=old.title;
    if(hero)hero.replaceChildren(...old.hero);
    if(intro)intro.textContent=old.intro;
    if(kicker)kicker.textContent=old.kicker;
    if(region)region.setAttribute('aria-label',old.heading||'Yard Quiz Show game');
    if(rail)rail.textContent=old.rail;
    if(poolLabel)poolLabel.textContent=old.pool;
  }
  window.LJDailyYardCard.open([...decks.values()].flat(),{
    back:()=>{clearDaily();home();},
    practice:()=>{
      clearDaily();
      if(poolSize<5){home();return;}
      start({mode:'solo',per:5,seconds:0,seed:freshSeed()});
    }
  });
}
const entryMode=new URLSearchParams(location.search).get('mode');
if(window.LJDailyYardCard&&entryMode==='daily')showDaily();
else if(window.LJYardOnline&&entryMode==='online')showOnline();
else home(false);


})();
