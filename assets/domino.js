(()=>{
'use strict';
const $=id=>document.getElementById(id);
const ends=[...document.querySelectorAll('#ends button')];
const name=t=>t.map(v=>v||'blank').join('–');
const sum=t=>t[0]+t[1];
const tally=h=>h.reduce((a,t)=>a+sum(t),0);
const pips=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]];
function face(n,x){
 return pips[n].map(k=>`<circle cx="${x+11+k%3*11}" cy="${11+Math.floor(k/3)*11}" r="4.35" fill="#112d2d"/>`).join('')
}
function bone(t,hot=false){
 return `<rect width="90" height="44" y="3" rx="5" fill="#492c1a"/>
 <rect width="90" height="44" rx="5" fill="${hot?'#ffe38b':'#fff1ce'}" stroke="#6d4826" stroke-width="1.3"/>
 <path d="M45 3V41" stroke="#806032" stroke-width="1.5"/><circle cx="45" cy="22" r="2.4" fill="#c58727"/>
 ${face(t[0],0)}${face(t[1],46)}`
}
const upright=t=>`<svg viewBox="-1 -1 50 92" aria-hidden="true"><g transform="translate(47 0) rotate(90)">${bone(t)}</g></svg>`;
const slots=[[0,0],[2,0],[4,0],[6,0],[8,0,90],[7,2,180],[5,2,180],[3,2,180],[1,2,180],[0,2,90],[0,4],[2,4],[4,4]];
let chain,players,round=0,wins=[0,0],pending,turn,recent,done,headline,note,pass,match;
function board(){
 const layout=slots.slice(0,chain.length);
 const width=Math.max(...layout.map(([x,y,d])=>x+(d===90?1:2)))*48;
 const height=Math.max(...layout.map(([x,y,d])=>y+(d===90?2:1)))*48;
 const scale=Math.min(1.7,495/width,237/height);
 $('chain').innerHTML=`<g transform="translate(256 129) scale(${scale}) translate(${-width/2} ${-height/2})">`+layout.map(([x,y,d=0],i)=>{
  const tx=x*48+(d===90?46:d===180?93:2),ty=y*48+(d===180?46:2);
  return `<g transform="translate(${tx} ${ty}) rotate(${d})"><g class="${recent===i?'stamp':''}">${bone(chain[i],recent===i)}</g></g>`
 }).join('')+'</g>';
 $('chain').setAttribute('aria-label','Tiles in play, in order. '+chain.map(name).join(', '));
 recent=-1
}
const open=()=>[chain[0][0],chain.at(-1)[1]];
const choices=t=>open().flatMap((v,i)=>t.includes(v)?[i]:[]);
function draw(focus=false){
 $('mine').textContent=wins[0];$('hers').textContent=wins[1];$('hand').textContent='Hand '+round;
 $('opp').textContent='Miss Val · '+players[1].length;
 $('backs').innerHTML=players[1].map(t=>done?upright(t):'<i></i>').join('');
 $('backs').setAttribute('aria-label',done?players[1].map(name).join(', '):'Face down');
 $('count').textContent=players[0].length+' left';
 const txt=open();
 ends.forEach((b,i)=>{b.disabled=pending===null;b.innerHTML=(i?'Right':'Left')+' end <b>'+txt[i]+'</b>'});
 $('tiles').innerHTML=players[0].map((t,i)=>{
  const playable=turn===0&&!done&&choices(t).length>0;
  return `<button data-index="${i}" aria-label="Tile ${i+1}, ${name(t)}" aria-pressed="${pending===i}" ${playable?'':'disabled'}>${upright(t)}</button>`
 }).join('');
 $('turn').textContent=headline;$('note').textContent=note;
 $('action').hidden=!pass&&!done;
 $('action').textContent=match?'Play again':done?'Next hand':'Knock to pass';
 if(focus)($('action').hidden?(pending!==null?ends[0]:$('tiles').querySelector('button:enabled')):$('action'))?.focus({preventScroll:true});
}
function deal(start=false){
 if(match||!round)window.YardLegends?.begin();
 if(match){wins=[0,0];round=0}
 let pack=[];
 for(let a=0;a<=6;a++)for(let b=a;b<=6;b++)if(a+b!==12)pack.push([a,b]);
 for(let i=pack.length-1;i>0;i--){
  let j=Math.floor(Math.random()*(i+1));[pack[i],pack[j]]=[pack[j],pack[i]]
 }
 const first=pack.findIndex(t=>t.includes(6));
 [pack[0],pack[first]]=[pack[first],pack[0]];
 players=[pack.slice(0,6),pack.slice(6,12)];
 round++;chain=[[6,6]];turn=0;pending=null;match=pass=done=false;recent=0;
 headline='Double six on the table';note='Your lead. Tap a gold-edged tile with a six.';
 board();draw(!start)
}
function end(blocked,focus){
 const [a,b]=players.map(tally);
 const winner=blocked?(a===b?null:a<b?0:1):turn;
 done=true;pass=false;if(winner!==null)wins[winner]++;
 match=wins.includes(2);
  if(match&&winner===0)window.YardLegends?.finish('',round,[...wins,round],'note');
  if(match)window.LearnAnalytics?.finish();if(match)window.YardFinale?.("domino",winner===0?2:0);
 headline=winner===null?'Tie hand':(winner?'Miss Val wins':'You win')+(match?' the match!':' the hand!');
 note=blocked?'Blocked! You have '+a+' dots, Miss Val has '+b+'.':winner?'Miss Val played her last tile.':'You cleared your hand!';
 draw(focus)
}
function play(index,side,focus){
 const t=players[turn][index];
 if(!t||!choices(t).includes(side))return;
 const tile=t[side]===open()[side]?[t[1],t[0]]:t;
 side?chain.push(tile):chain.unshift(tile);
 recent=side?chain.length-1:0;players[turn].splice(index,1);pending=null;board();
 if(players[turn].length===0)return end(false,focus);
 const playable=players.map(h=>h.some(t=>choices(t).length));
 if(!playable.some(Boolean))return end(true,focus);
 const who=turn===0?'You':'Miss Val';
 const msg=who+' played '+name(t)+'. ';
 turn=1-turn;
 if(turn===1&&!playable[1]){
  turn=0;headline='Miss Val knocks';note='She has no match. Play another tile.';
  draw(focus);return
 }
 if(turn===1)return computer(msg,focus);
 pass=!playable[0];
 headline=pass?'No match. Knock!':'Your turn';
 note=msg+(pass?'Pass the turn back.':'Match either end.');
 draw(focus)
}
function computer(msg,focus){
 turn=1;pass=false;headline='Miss Val’s turn';note=msg;draw();
 setTimeout(()=>{
  const moves=players[1].flatMap((t,i)=>choices(t).map(side=>{
   const next=t[0]+t[1]-open()[side];
   const support=players[1].filter(v=>v!==t&&v.includes(next)).length;
   return {i,side,value:sum(t)+3*support+Math.random()*4}
  }));
  const move=moves.sort((a,b)=>b.value-a.value)[0];
  play(move.i,move.side,focus&&document.activeElement===document.body)
 },900)
}
function pick(i,focus){
 if(turn||done||!players[0][i])return;
 const sides=choices(players[0][i]);if(!sides.length)return;
 window.LearnAnalytics?.start();if(sides.length===1||open()[0]===open()[1])return play(i,sides[0],focus);
 pending=pending===i?null:i;
 headline=pending===null?'Your turn':'Which end?';
 note=pending===null?'Match either end.':name(players[0][i])+' fits both. Choose left or right.';
 draw(focus)
}
$('tiles').onclick=e=>{const b=e.target.closest('button');if(b)pick(Number(b.dataset.index),!e.detail)};
ends.forEach((b,side)=>b.onclick=e=>{if(pending!==null)play(pending,side,!e.detail)});
$('action').onclick=e=>{if(done)deal();else if(pass)computer('You knocked.',!e.detail)};
document.addEventListener('keydown',e=>{
 if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target.closest('#arcade-nav'))return;
 if(/^[1-6]$/.test(e.key))pick(Number(e.key)-1,true);
 if(pending!==null){
  if(e.key==='Escape')pick(pending,true);
  else if(/^[lr]$/i.test(e.key))play(pending,e.key.toLowerCase()==='r'?1:0,true)
 }
});
deal(true)
})();
