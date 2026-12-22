(()=>{'use strict';
const deck=window.LJ_PROVERB_DECK, art=new Map([['Savings','coco'],['Hard times','laughter'],['Self-awareness','finger'],['Fairness','fairness'],['Experience','experience'],['Preparation','prep']]);
const board=document.getElementById('board'),status=document.getElementById('status'),slot='lj-proverbs-session-v1';
let mode='home', timer, token='', shown='', busy=false, queueAt=0, rev=0, screen, copy;
const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const text=(tag,value,cls)=>{const e=make(tag,value,cls);copy.append(e);return e};
function button(label,handler,cls){const e=make('button',label,'ps-btn'+(cls?' '+cls:''));e.type='button';e.onclick=handler;return e}
function actions(...b){text('div','','ps-actions').append(...b)}
function shareScore(score,mode){
 if(!Number.isInteger(score)||score<0||score>5||typeof window.LJScoreCard?.mount!=='function')return;
 const area=text('div','','lj-score-card-mounts');
 window.LJScoreCard.mount(area,{score,total:5,mode,game:'proverb'});
}
function setStatus(s=''){if(status.textContent!==s)status.textContent=s}
function panel(key,topic='',cls=''){shown=key;setStatus();screen=make('div','','ps-screen '+cls);if(!cls.includes('ps-results')){
 const fig=make('figure','','ps-art'),img=make('img');img.src='/assets/proverbs/'+(art.get(topic)||'coco')+'.webp';img.alt='';img.width=512;img.height=512;fig.append(img);screen.append(fig)}
 copy=make('div','','ps-copy');screen.append(copy);board.replaceChildren(screen);return copy}
function detail(r){const d=text('details','','ps-review');d.append(make('summary',(r.right?'✓ ':'')+r.s),make('p',r.correct),make('p',r.note));const a=make('a','Read the source');a.href=r.source;a.target='_blank';a.rel='noopener';d.append(a)}
function source(url){const a=text('a','Read the source','ps-note');a.href=url;a.target='_blank';a.rel='noopener'}
function flag(k){const s=text('div','','ps-progress');s.setAttribute('aria-label',k+' of 5 answered');for(let i=0;i<5;i++){const dot=make('i','',i<k?'filled':'');dot.setAttribute('aria-hidden','true');s.append(dot)}}
function identifyCard(c){
 const seed=Array.from(c.s+'|'+c.p).reduce((n,ch)=>(Math.imul(n,31)+ch.codePointAt(0))>>>0,73);
 const accents=['#cde6ce','#f7d583','#ecd2ad','#badfdd','#f3c6a9','#ded9ec'];
 const inks=['#315d44','#78521d','#76513f','#245c60','#792f26','#494371'];
 const k=seed%accents.length;
 screen.classList.add('ps-individual');
 screen.dataset.cardFace=seed.toString(36);
 screen.style.setProperty('--card-accent',accents[k]);
 screen.style.setProperty('--card-ink',inks[k]);
 screen.style.setProperty('--card-crop',(33+(seed>>>6)%35)+'%');
 const face=screen.querySelector('.ps-art');
 if(face){
  const type=/___/.test(c.s)?'Complete the saying': /which situation|which scene|which action/i.test(c.p)?'Find the example':'Read between the lines';
  const badge=make('figcaption',type,'ps-art-label');face.append(badge);
 }
}
function showCard(key,c,i,submit){panel(key,c.topic);identifyCard(c);text('span',(i+1)+' / 5 · '+c.topic,'ps-tag');text('h2',c.s);text('p',c.p);flag(i);const options=text('div','','ps-options');c.o.forEach((s,j)=>{const b=button('',()=>submit(j));b.append(make('span','ABC'[j],'ps-choice'),make('span',s));options.append(b)})}
function save(t){try{t?sessionStorage.setItem(slot,t):sessionStorage.removeItem(slot)}catch{}}
function load(){try{return sessionStorage.getItem(slot)||''}catch{return ''}}
function home(){clearTimeout(timer);mode='home';shown='';busy=false;panel('home');text('span','Choose how to play','ps-tag');text('h2','Wha’ dat mean?');text('p','Play at your own pace, or take on another player. Both of you get the same five cards.');
 actions(button('Find an online opponent',join),button('Play solo',startSolo,'secondary'));text('p','Online scores are revealed after both players finish. Speed doesn’t break ties.','ps-note')}
function startSolo(){window.YardLegends?.begin();window.LearnAnalytics?.start();mode='solo';let i=0,n=0;const soloDeck=[...deck];for(let k=soloDeck.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[soloDeck[k],soloDeck[j]]=[soloDeck[j],soloDeck[k]]}
 function go(){if(i===5){panel('solo-end','','ps-results');text('span','Solo round complete','ps-tag');text('h2','You got '+n+' out of 5');actions(button('Play again',startSolo),button('Back to the lobby',home,'secondary'));shareScore(n,'Solo');window.YardLegends?.finish('',n,[n,5-n],'board',true);return}
 const [s,topic,p,o,a,note,url]=soloDeck[i];showCard('solo'+i,{s,topic,p,o},i,v=>{n+=+(v===a);panel('reveal'+i,topic,'ps-reveal');identifyCard({s,p});text('span',v===a?'Correct ✦':'Here’s the meaning','ps-tag');text('h2',s.includes('___')?s.replace('___',o[a]):s);text('p',note);source(url);actions(button(i===4?'See my score':'Next card',()=>{i++;go()}),button('Back to the lobby',home,'secondary'));board.focus()})}go()}
async function call(action, extras={}){
 const abort=new AbortController(), kill=setTimeout(()=>abort.abort(),7000);
 try {const r=await fetch('/api/proverb-showdown',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,token:token||undefined,...extras}),signal:abort.signal});const d=await r.json().catch(()=>({}));
 if(!r.ok)throw Object.assign(Error(d.error||'Online play is unavailable right now.'),{http:r.status});return d}
 finally{clearTimeout(kill)} }
function close(soloToo=false){const old=token;token='';save('');home();if(old)call('leave',{token:old}).catch(()=>{});if(soloToo)startSolo()}
function recover(s){clearTimeout(timer);token='';save('');mode='home';panel('recover');text('span','Online round','ps-tag');text('h2',s);actions(button('Find another opponent',join),button('Play solo',startSolo,'secondary'))}
async function join(){if(mode==='live')return;mode='live';window.LearnAnalytics?.reset();queueAt=Date.now();panel('joining');text('span','Online match','ps-tag');text('h2','Joining the queue…');actions(button('Back to the lobby',()=>close(),'secondary'));try{const d=await call('join');if(mode!=='live'){if(d.token)call('leave',{token:d.token}).catch(()=>{});return}token=d.token;save(token);render(d);poll()}catch{if(mode==='live')recover('The online table isn’t available right now.')}}
function poll(){clearTimeout(timer);if(mode!=='live'||shown==='done')return;timer=setTimeout(async()=>{if(mode!=='live')return;if(busy){poll();return}const before=token, version=rev;
  try{const d=await call('state');if(mode==='live'&&before===token&&version===rev)render(d)}
  catch(e){if(mode==='live'&&before===token&&version===rev){if(e.http===404||e.http===410)recover('This match has ended.');else setStatus('Trying to reconnect…')}}
  finally{if(mode==='live'&&before===token)poll()}},1450)}
function render(d){if(mode!=='live')return;
 if(d.status==='waiting'||d.status==='idle'){if(shown!=='waiting'){panel('waiting');text('span','Worldwide queue','ps-tag');text('h2','Looking for an opponent…');text('p','Anyone playing online can be paired with you. There’s no country or parish filter.');actions(button('Play solo instead',()=>close(true)),button('Leave queue',()=>close(),'secondary'))}
 if(Date.now()-queueAt>28000)setStatus('The queue is quiet. You can keep waiting or try a solo round.');return}
 if(d.status==='expired'||d.status==='abandoned'){recover(d.status==='abandoned'?'Your opponent left the match.':'This match has ended.');return}
 if(d.status==='done'){window.LearnAnalytics?.finish();panel('done','','ps-results');text('span','Online round complete','ps-tag');text('h2',d.your===d.their?'It’s a draw':d.your>d.their?'You won the round':'Your opponent won the round');text('p','You '+d.your+'/5 · Opponent '+d.their+'/5','ps-score');actions(button('Find another opponent',()=>{close();join()}),button('Back to the lobby',()=>close(),'secondary'));shareScore(d.your,'Live Online');for(const x of d.review||[])detail(x);board.focus();return}
 if(d.status==='finished'){if(shown!=='finished'){panel('finished');text('span','Your five are in','ps-tag');text('h2','Waiting for the other score…');actions(button('Leave match',()=>close(),'secondary'))}setStatus('Opponent: '+d.otherCount+' of 5 answered.');return}
 if(d.status!=='playing'||!d.cards?.[d.count]){recover('This match has ended.');return}
 window.LearnAnalytics?.start('online');const k='match'+d.count;if(shown!==k){showCard(k,d.cards[d.count],d.count,async option=>{if(busy)return;const before=token;rev++;busy=true;for(const b of board.querySelectorAll('.ps-options button'))b.disabled=true;try{const result=await call('pick',{match:d.match,index:d.count,option});if(mode==='live'&&token===before){render(result);board.focus()}}catch(e){if(token===before&&mode==='live'){setStatus(e.message);for(const b of board.querySelectorAll('.ps-options button'))b.disabled=false}}finally{busy=false}});actions(button('Leave match',()=>close(),'secondary'))}
 setStatus('Opponent: '+d.otherCount+' of 5 answered.')}
home();const prior=load();if(prior){token=prior;mode='live';queueAt=Date.now();panel('reconnect');text('span','Online match','ps-tag');text('h2','Rejoining your table…');actions(button('Back to the lobby',()=>close(),'secondary'));poll()}
})();
