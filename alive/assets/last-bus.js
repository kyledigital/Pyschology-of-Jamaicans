(() => {
 'use strict';
 const $=id=>document.getElementById(id), art=BusPrint;
 const names=['You','Marva','Junior'], panel=$('paper');
 const stamps=new Set();
 let finaleShown=false;
 let stock, pile, hands, tickets, current, transfer, ended, history, waiting, mode, last, moves, result, keyboard, sound;
 const motion=()=>!document.documentElement.classList.contains('quiet');
 const top=()=>pile.at(-1);
 const describe=c=>art.routes[c.i].name+' '+c.n;
 const place=c=>art.routes[c.i].places[c.n-1];
 const same=c=>c.i===top().i&&c.n===top().n;
 const fits=c=>c.n===top().n||c.i===top().i;
 const live=()=>!ended&&!current&&!panel.open;
 const canPlay=c=>live()&&(transfer||fits(c));
 function shuffle(cards){
  for(let i=cards.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [cards[j],cards[i]]=[cards[i],cards[j]]
  }
  return cards;
 }
 function tone(high=false){
  if(!sound||!audio)return;
  const t=audio.currentTime;
  for(const [j,f] of (high?[620,850]:[170,235]).entries()){
   const osc=audio.createOscillator(), vol=audio.createGain();
   const start=t+j*(high ? .09 : .017);
   osc.type=high?'sine':'triangle';osc.frequency.setValueAtTime(f,start);
   osc.frequency.exponentialRampToValueAtTime(high?f*1.04:65,start+.075);
   vol.gain.setValueAtTime(.09,start);vol.gain.exponentialRampToValueAtTime(.0001,start+.11);
   osc.connect(vol).connect(audio.destination);osc.start(start);osc.stop(start+.13)
  }
 }
 function rival(id){
   const div=$(id===1?'one':'two'), count=hands[id].length, num=Math.min(count,6);
   div.classList.toggle('active',id===current&&!ended);
   div.innerHTML=`<div class="person">${art.avatar(id)}<div><h2>${names[id]}</h2><small>${count} card${count===1?'':'s'}</small></div></div><div class="backs" aria-hidden="true"></div>`;
   const backs=div.lastElementChild;
   if(num){
    backs.innerHTML=art.back.repeat(num);
    [...backs.children].forEach((el,i)=>{
      el.style.setProperty('--offset',Math.abs(i-(num-1)/2)*1.4+'px');
      el.style.setProperty('--a',(i-(num-1)/2)*8+'deg')
    });
   }
   div.firstElementChild.title=tickets[id]?'Transfer available':'Transfer used';
 }
 function render(){
  const hand=hands[0], card=top(), play=live(), match=hand.some(fits);
  const blocked=play&&!match;
  $('discard').innerHTML=art.face(card);
  $('discard').setAttribute('aria-label',describe(card)+' · '+place(card));
  $('stock').textContent=stock.length+' in deck';
  $('stop').textContent=describe(card);
  $('deck').setAttribute('aria-disabled',String(!blocked));
  $('deck').setAttribute('aria-label',blocked?'Draw one and end your turn':'Draw pile. Draw when you have no match.');
  $('draw').disabled=!blocked;
  $('pass').disabled=!play||!tickets[0];
  $('pass').setAttribute('aria-pressed',String(transfer));
  $('pass').textContent=transfer?'Cancel':tickets[0]?'Transfer':'Used';
  $('pass').title='Use a transfer to play any card';
  $('size').textContent=hand.length;
  $('cue').textContent=ended?result:current?names[current]+' is choosing…':transfer?'Play any card':match?'Match '+art.routes[card.i].name+' or '+card.n:'No match';
  $('note').textContent=ended?last:transfer?'Only a mismatch costs your ticket.':blocked?tickets[0]?'Draw one or use your transfer.':'Draw one to end your turn.':last;
  $('special').textContent=moves<3?'6 · Ride again':tickets[0]?'Transfer · Any card':'Exact match refills';
  $('collection').textContent='Pack · '+stamps.size+'/18';
  rival(1);rival(2);
  const area=$('hand');
  area.classList.toggle('many',hand.length>=7);
  area.classList.toggle('four',hand.length===4);
  area.replaceChildren(...hand.map((c,i)=>{
    const b=document.createElement('button'), enabled=canPlay(c);
    const face=describe(c)+', '+place(c)+(c.n===6?', express':'');
    b.className='card'+(enabled?' can':'');
    b.style.setProperty('--a',(i-(hand.length-1)/2)*1.8+'deg');
    b.style.setProperty('--sag',Math.min(9,Math.abs(i-(hand.length-1)/2)**2*1.4));
    b.innerHTML=art.face(c);
    b.title=face;
    b.setAttribute('aria-label',`${i+1}. ${face}${enabled?', playable':''}`);
    b.setAttribute('aria-disabled',String(!enabled));
    b.addEventListener('click',e=>{
      keyboard=e.detail===0;
      if(canPlay(c))playCard(i)
      else if(live()){window.YardReply?.show($('note'),false,'move',{brief:true,still:!motion()});$('note').textContent=match?'Choose a raised card with a gold edge.':tickets[0]?'Choose Transfer or Draw one.':'Choose Draw one.'}
    });
    return b;
  }));
 }
 function deal(){
  window.YardReply?.clear();
  clearTimeout(waiting);
  stock=shuffle(Array.from({length:36},(_,k)=>({i:Math.floor(k/12),n:1+(k%6)})));
  hands=names.map(()=>stock.splice(0,6));
  // Leave at least one simple opening play for the learner.
  const start=stock.findIndex(c=>hands[0].some(a=>a.i===c.i||c.n===a.n));
  pile=stock.splice(start<0?0:start,1);
  window.YardLegends?.begin();current=0;tickets=[true,true,true];moves=0;ended=transfer=false;
  history=['First stop · '+place(top())+' · '+describe(top())];
  last='Play a raised card. Empty your hand first.';
  render();
  if(motion())document.querySelectorAll('.card').forEach((b,i)=>{
    b.animate([{transform:`translate(${(2-i)*16}px,-40px) rotate(-6deg)`,opacity:.4},{}],{duration:220,delay:i*38,fill:'backwards'})
  });
  focusPlay();
 }
 function focusPlay(){
  if(keyboard&&live())($('hand').querySelector('.can')||$('draw')).focus({preventScroll:true});
 }
 function fly(html,start,end){
  if(!motion()||!start||!end||!start.width||!end.width)return;
  const c=document.createElement('div'); c.className='flying';c.innerHTML=html;document.body.append(c);
  c.style.width=end.width+'px'; c.setAttribute('aria-hidden','true');
  const animation=c.animate([
   {transform:`translate(${start.left}px,${start.top}px) scale(${start.width/end.width}) rotate(-9deg)`},
   {transform:`translate(${end.left}px,${end.top}px) scale(1) rotate(5deg)`,opacity:1,offset:.88},
   {transform:`translate(${end.left}px,${end.top}px) rotate(5deg)`,opacity:0}
  ],{duration:315,easing:'cubic-bezier(.27,.7,.27,.97)'});
  animation.onfinish=animation.oncancel=()=>c.remove();
 }
 function from(turn){
  return turn===0?$('hand'):$(turn===1?'one':'two').lastElementChild;
 }
 function playCard(index){
  const hand=hands[current], c=hand[index];
  if(!c||(!fits(c)&&!(tickets[current]&&transfer)))return;
  const yourTurn=current===0;
  if(yourTurn)window.LearnAnalytics?.start();if(yourTurn)window.YardReply?.clear();
  const start=(current?from(current).lastElementChild:from(0).children[index]).getBoundingClientRect();
  const ticket=transfer&&!fits(c), refill=!tickets[current]&&same(c);
  if(ticket)tickets[current]=false;
  if(refill)tickets[current]=true;
  if(current===0)stamps.add(place(c));
  hand.splice(index,1);pile.push(c);moves++;
  last=names[current]+' played '+describe(c)+'.'+(ticket?' Transfer used.':refill?' Transfer restored.':'')+(c.n===6&&hand.length?' Ride again!':'');
  history.push(last+' · '+place(c));
  if(!hand.length){
    result=!current?'You caught the last bus!':names[current]+' caught the bus!';
    finaleShown=false;ended=true
  }
  transfer=false;
  if(c.n!==6&&!ended)current=(current+1)%3;
  tone(c.n===6||ended);
  render();
  fly(art.face(c),start,$('discard').getBoundingClientRect());
  if(ended){openPanel('end');window.YardReply?.show($('copy'),current===0,'bus',{still:!motion()});return}
  const call=c.n===6?'move':refill?'refill':ticket?'transfer':moves===1?'firstRide':null;
  if(yourTurn&&call)window.YardReply?.show($('note'),true,call,{brief:true,still:!motion()});
  focusPlay();schedule();
 }
 function drawOne(){
  if(!current)window.YardReply?.clear();
  const hand=hands[current], before=current;
  if(hand.some(fits))return;
  if(!stock.length&&pile.length>1)stock=shuffle(pile.splice(0,pile.length-1));
  const card=stock.pop();
  if(card)hand.push(card);
  last=names[current]+(card?' drew a card.':' passed.');
  history.push(last);moves++;
  const start=$('deck').getBoundingClientRect();
  transfer=false;current=(current+1)%3;
  render();
  const end=from(before).lastElementChild;
  if(card&&end)fly(art.back,start,end.getBoundingClientRect());
  tone();focusPlay();schedule()
 }
 function computer(){
   if(!current||ended||panel.open||document.hidden)return;
   const hand=hands[current];
   let choices=hand.filter(fits);
   if(!choices.length){
    if(!tickets[current])return drawOne();
    transfer=true;choices=[...hand];
   }
   const score=c=>(c.n===6?4:0)+(!tickets[current]&&same(c)?2:0)+hand.filter(other=>c.i===other.i||c.n===other.n).length;
   // Opponents only consider their own hand and the card on the table.
   if(Math.random()>.27)choices.sort((a,b)=>score(b)-score(a));else shuffle(choices);
   playCard(hand.indexOf(choices[0]))
 }
 function schedule(){
  clearTimeout(waiting);
  if(current&&!panel.open&&!ended&&!document.hidden)waiting=setTimeout(computer,850);
 }
 function openPanel(next){
  window.YardReply?.clear();
  clearTimeout(waiting);mode=next;
  const copy=$('copy');
  copy.replaceChildren();
  panel.classList.toggle('pack',mode==='pack');
  $('deal').hidden=mode!=='reset'&&mode!=='end';
  $('close').textContent=ended?'See table':'Back to game';
  if(mode==='help'){
   $('heading').textContent='How to ride';
   copy.append($('help').content.cloneNode(true))
  } else if(mode==='pack'){
   $('heading').textContent=stamps.size+' of 18 stops';
   copy.innerHTML='<p>Two of each card in the pack. Play a destination to stamp it until you reload. Routes are fictional.</p>';
   const cards=document.createElement('div');
   cards.className='gallery';
   art.routes.forEach((r,i)=>r.places.forEach((destination,index)=>{
    const card={i,n:index+1},stamped=stamps.has(destination);
    const item=document.createElement('div');
    item.setAttribute('role','img');
    item.setAttribute('aria-label',describe(card)+', '+destination+(stamped?', collected':''));
    item.innerHTML=art.face(card)+(stamped?'<b>Ridden</b>':'');
    cards.append(item)
   }));
   copy.append(cards);
  } else if(mode==='log'){
   $('heading').textContent='Trip log';
   const list=document.createElement('ol');list.reversed=true;
   history.slice().reverse().forEach(move=>{
     const li=document.createElement('li');li.textContent=move;list.append(li)
   });
   copy.append(list)
  } else if(mode==='reset'){
   $('heading').textContent='Deal a fresh hand?';
   copy.textContent='The current trip ends here.'
  } else {
   $('heading').textContent=result;
  if(!finaleShown){if(!hands[0].length)window.YardLegends?.finish('',moves,[moves,0],'copy');
  finaleShown=true;window.LearnAnalytics?.finish();window.YardFinale?.('last-bus',!hands[0].length?2:hands[0].length===1?1:0)}
   copy.innerHTML=`<div class="win">${art.face(top())}</div>Final stop · ${place(top())}<br>${moves} turns · ${hands[0].length} cards left in your hand.`;
  }
  panel.showModal();
  panel.scrollTop=0;
 }
 $('brand').innerHTML=art.brand;
 $('deck').innerHTML=art.back;
 $('discard').setAttribute('role','img');
 $('leaves').innerHTML=art.leaf.repeat(4);
 $('deck').onclick=$('draw').onclick=e=>{
   keyboard=e.detail===0;
   if(!live())return;
   if(hands[0].some(fits)){window.YardReply?.show($('note'),false,'move',{brief:true,still:!motion()});$('note').textContent='You have a match. Play a raised card.'}
   else drawOne();
 };
 $('pass').onclick=e=>{
  if(!live()||!tickets[0])return;
  transfer=!transfer;keyboard=e.detail===0;tone();render();focusPlay()
 };
 let audio;
 $('sound').onclick=()=>{
  try{
    if(!audio)audio=new AudioContext();
    if(audio.state==='suspended')audio.resume();
    sound=!sound; $('sound').textContent=sound?'Sound on':'Sound off';
    $('sound').setAttribute('aria-pressed',String(sound));tone(true)
  }catch{$('sound').textContent='No audio';$('sound').disabled=true}
 };
 $('rules').onclick=()=>openPanel('help');
 $('record').onclick=()=>openPanel('log');
 $('collection').onclick=()=>openPanel('pack');
 $('reset').onclick=()=>openPanel(ended?'end':'reset');
 $('close').onclick=()=>panel.close();
 panel.addEventListener('close',()=>window.YardReply?.clear());
 $('deal').onclick=e=>{keyboard=e.detail===0;panel.close();deal();tone()};
 panel.addEventListener('close',schedule);
 document.addEventListener('visibilitychange',schedule);
 document.addEventListener('keydown',e=>{
  if(!live()||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
  const key=e.key.toLowerCase();
  if(key==='d')$('draw').click();
  else if(key==='t')$('pass').click();
  else if(key==='escape'&&transfer)$('pass').click();
  else if(/^[1-9]$/.test(key))$('hand').children[Number(key)-1]?.click();
 });
 deal();
})();
