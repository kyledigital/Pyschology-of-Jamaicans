// Result commentary stays on the device. No scores, choices or identities are stored.
(()=>{
const routes={"rolling-calf":["Rolling Calf","/alive/rolling-calf.html"],"river-mumma":["Golden Comb","/alive/river-mumma.html"],"jelly-king":["Jelly King","/alive/jelly-king.html"],"taxi":["One and Ready!","/alive/taxi.html"],"signal-the-plane":["Signal the Plane","/alive/signal-the-plane.html"],"last-bus":["Last Bus","/alive/last-bus.html"],"taino":["Taíno daily life","/yard-time.html?game=village"],"yeng-yeng":["Yeng Yeng Express","/alive/yeng-yeng.html"],"river-boss":["River Boss","/alive/river-boss.html"],"yardie":["How Yardie Are You?","/jamaican.html"],"bobsled":["Jamaica Bobsled","/alive/bobsled.html"],"fight-night":["Kingston Fight Night","/alive/fight-night.html"],"sheriff":["Who Shot the Sheriff?","/alive/sheriff.html"],"footsteps":["In Their Footsteps","/heroes.html"],"potholes-lesson":["Pothole Dash","/alive/potholes.html?lesson=1"],"baton-dash":["Baton Dash","/alive/baton-dash.html"],"patty":["Patty Dash","/patty.html"],"fishing":["Catch a Living","/alive/catch.html"],"riddim":["Riddim Recall","/alive/riddim.html"],"sheriff-story":["Copper Bay: Sheriff Story","/alive/sheriff-story.html"],"toll":["Toll Patrol","/alive/toll.html"],"marbles":["Schoolyard Marbles","/yard-time.html?game=marbles"],"domino":["Domino Yard","/alive/domino.html"],"shine":["Red Light Shine","/alive/shine.html"],"lunch":["Lunch Rush","/alive/lunch.html"],"driving":["Road Ready","/alive/driving-school.html"],"market-rush":["Market Rush","/alive/market-rush.html"],"potholes":["Rim Rescue","/alive/potholes.html"],"tax":["One More Copy","/alive/tax.html"],"bank":["Next in Line","/alive/bank.html"],"sail":["Sail to Jamaica","/yard-time.html?game=sail"],"cane":["The Cane Fields","/yard-time.html?game=cane"],"receipt":["Unwritten Rules","/yard-time.html?game=receipt"],"passport":["Island Passport","/play.html"]};
const notes={
 pushcart:['go','yeng-yeng bobsled','All di orange dem reach?','Mi did see that bend coming. From up the tree.','All a dat speed and not one orange roll out!'],
 pickleball:['again','baton-dash jelly-king','Run it back. Mi watching the line.','Good rally! Even mi eight foot tired.','Kitchen empty. Trophy full.'],
 'rolling-calf':['finish-note','river-mumma baton-dash','Mi woulda tek di bus too.','Mi hear chain and leave mi slippers.','Daylight! Lock the gate behind yuh.'],
 'river-mumma':['finish-note','rolling-calf jelly-king','Di river trick mi too.','Yuh eye sharp!','Even River Mumma waan know how.'],
 'jelly-king':['summary','lunch patty','Mi still inna di line. One jelly, please!','Yuh get some served. Save one fi me!','Crown earned! Eight hands couldn’t do better!'],
 taxi:['summary','yeng-yeng toll','Even mi web need a fuel stop.','Mi almost tell Flash fi save yuh a seat.','Reach first! Who a call for one more?'],
 'signal-the-plane':['summary','baton-dash jelly-king','Mi luggage still circling. Try one gate first.','Planes moving. Watch the waiting time next shift.','Every flight out on time. Even mi suitcase reach!'],
 'last-bus':['copy','domino market-rush','Bus gone. Mi know a shortcut through the yard.','One card left! Driver, hold it deh!','Last bus and yuh get a seat. Big deal!'],
 'yeng-yeng':['rules','taxi lunch','','Three drops. See if yuh can pick up a tip.','Three drops done. Who carrying my lunch?'],
 'river-boss':['comment','fishing shine','Easy on the river. Give the guests a minute.','A few more stars and mi booking a ride.','Good reviews! Mi taking the front seat.'],
 yardie:['play','passport riddim','Mi keeping the answers under mi hat next time.','Yuh know more than yuh letting on.','Every single one? Who give yuh the key?'],
 bobsled:['report','baton-dash toll','Mi hear the wall knock. Easy in the bend.','Across the ice in one piece. Respect!','New best! Even the stopwatch look surprised.'],
 'fight-night':['rules','baton-dash bobsled','Guard up. Mi saving your corner.','A draw? Somebody find the third judge.','Bout won! Ring the bell one more time.'],
 online:['rules','sheriff baton-dash','This one gone to your friend. Rematch?','Level! Who calling the rematch?','Mi hope your friend ready for the replay.'],
 sheriff:['rules','sheriff-story riddim','Mi would check the clues one more time.','Two players, one story to settle.','Sharp eyes. Mi better hide my tracks.'],
 footsteps:['inside','cane taino','','Whose side of the story would you hear next?',''],
 'potholes-lesson':['reason','driving potholes','First check which kind of road it is.','', 'Yuh know who to call. Now mind the next hole!'],
 'baton-dash':['copy','bobsled fight-night','Bronze still counts. Watch the exchange.','Silver! Gold only one place away.','Gold! Somebody find a flag fi wave!'],
 patty:['tip','lunch jelly-king','Mi save a patty fi yuh. Try again.','Good catch. Where the box juice deh?','New best! Crumbs all over mi web.'],
 fishing:['body','river-boss market-rush','A rough trip. Take another look at the costs.','Back at the dock. What a day at sea.','Good trip! Leave a story fi the shore.'],
 boat:['body','river-boss','','Everyone came home. What would rebuilding take?',''],
 riddim:['hint','yardie domino','Wheel it back. Listen for the first beat.','','Ten notes! Selector, pull up!'],
 'sheriff-story':['story','sheriff receipt','','The whole story took two sets of eyes.','Case closed. Nobody caught in the middle.'],
 duel:['story','sheriff riddim','Tempo got that one. Wait for the cue.','','Tempo have to step aside!'],
 toll:['summary','taxi driving','Ease off early. Give yourself room.','','Through the toll! Mi still counting change.'],
 marbles:['prompt','domino last-bus','Aim a little closer to the edge.','Who keeping the marbles after school?','Mi see yuh know the ring!'],
 domino:['note','last-bus marbles','Miss Val tek the match. Shuffle again?','','Who seh Tom fool? Miss Val want a rematch!'],
 shine:['copy','jelly-king taxi','Light change fast. Bank the tip early.','Mi can see through the glass now.','Three spotless windscreens. Look how mi handsome!'],
 lunch:['guide','market-rush jelly-king','Read the ticket first. Mi can wait.','Plates going out! Save a little gravy.','New best! The whole lane smell the cooking.'],
 driving:['review','potholes-lesson toll','Slow down for the next junction.','Good run. Give every stop a second look.','Full marks. Mi riding with you.'],
 'market-rush':['copy','lunch bank','Check the scale. Start with one order.','Yuh move some goods today.','All six served. Pack up the stall!'],
 potholes:['summary','potholes-lesson driving','Mi feel that one in all eight knees.','','Rims intact. The tyre shop miss yuh!'],
 tax:['hint','bank market-rush','Lunch reach before the receipt. Again?','','Receipt in hand! Frame it quick.'],
 bank:['summary','tax last-bus','Door lock already? Watch the queue next time.','','All stamped! Still time fi a patty.'],
 sail:['prompt','taino footsteps','Maima is the place to remember.','','You remembered Maima. See the island from shore.'],
 cane:['prompt','footsteps receipt','','Which voices are missing from the written record?',''],
 receipt:['prompt','last-bus passport','','What would you put in writing next time?',''],
 taino:['v-content','sail marbles','','From planting to supper. What took the most work?',''],
 village:['prompt','sail marbles','','What would you remember from a day in the village?',''],
 passport:['activity','yardie taino','','Five stamps. Which story stays with you?','Five for five! Mi running out of ink.']
};
const pick=xs=>xs[Math.floor(Math.random()*xs.length)];
// Three house lines per game. Keep the history chapters reflective.
const banter={
 'rolling-calf':['Eight legs and mi still call a taxi!','That chain sound like keys. Mi hope so.','Mi reach home before mi shadow.'],
 'river-mumma':['Mi watching all three. Eight eyes help.','Keep one eye pon di basket.','Mi shoulda tie a thread to that one.'],
 'jelly-king':['Mi ask fi one jelly. Why mi get a straw and a promise?','Mi bring mi own cup. Ignore the size of the bucket.','Save mi a spoon. Mi nah fight the coconut again.'],
 taxi:['One more? Driver, mi already sitting pon somebody!','Mi pay one fare. All eight legs belong to me.','“Right yah so” is a bus stop. Ask anybody.'],
 'signal-the-plane':['Mi suitcase gone Miami. Mi still deh yah.','Eight little shoes and dem charge mi overweight.','Window seat, please. Mi web need a view.'],
 'last-bus':['Conductor seh move up. Into the engine?','Mi save yuh a seat. Somebody save it harder.','Driver, mi ring the bell from two stop back!'],
 'yeng-yeng':['Mi never eat the fries. Count dem again.','The bag lighter? Must be the breeze.','Tell the customer the gravy reach first.'],
 'river-boss':['Mi did ask for a raft. Who give mi a piece of bamboo?','Mi float already. Mi just come fi the scenery.','Eight feet. One foot massage. We negotiating.'],
 yardie:['Who teach yuh that? Don’t tell mi. Mi want guess.','Mi auntie woulda answer before the question finish.','Put down the phone. Mi know yuh granny deh pon the line.'],
 bobsled:['Tell mi again why we leave the sunshine?','Mi order shaved ice. Who put mi in it?','Eight socks and mi toe dem still cold.'],
 'fight-night':['Mi in yuh corner. Way, way in the corner.','Mi only come fi ring the bell. Leave mi out of this.','Mi can hold the towel. Nobody seh spar.'],
 online:['Friendly match, how the group chat so quiet?','Mi nah pick sides. Who bring snacks?','Both of unnu seh the other one lucky. Interesting.'],
 sheriff:['Everybody have an alibi. Even the horse.','Mi see everything. Mi memory cost one patty.','Mi hat too big? Good. Nobody see mi blink.'],
 footsteps:['Whose courage would you tell someone about?','What did that choice cost the community?','Which moment would you want to see through other eyes?'],
 'potholes-lesson':['Check the road class before yuh send the complaint.','Mi count the holes. You check who maintains the road.','Road name alone can’t tell yuh who fixes it.'],
 'baton-dash':['Mi bring eight running shoes. Nobody pick mi.','Pass the baton, not the whole conversation!','Mi could run anchor. If the track have corners fi hide.'],
 patty:['Mi only bite the corner. The other corner was like that.','Crumbs pon mi shirt? Circumstantial evidence.','Who put the cocoa bread on a separate flight?'],
 fishing:['Mi hear the fish dem telling a different story.','Show mi with one hand how big it was.','Mi bring the bammy. How we looking?'],
 boat:['What would the crew need before going back out?','Who else depends on a safe landing?','How could the community help the crew recover?'],
 riddim:['Mi was on beat. The beat move.','Selector, mind the web pon the turntable!','Mi neighbour know the tune now too.'],
 'sheriff-story':['What did the second witness notice?','Which clue changed the story for you?','What would you double-check before deciding?'],
 duel:['Tempo swear him never blink. Mi saw two.','Mi watching the cue with all eight eyes.','Even the breeze waiting for the signal.'],
 toll:['Mi have exact change. Gimme ten minutes.','How the toll reach before mi find mi pocket?','Mi counting coins. You just watch the road.'],
 marbles:['That pretty blue one? Mi did lend yuh that.','We playing for keeps? Mi need that in writing.','Mi draw a perfect ring. Till somebody step in it.'],
 domino:['Knock softer. Mi rent this table.','Miss Val shuffle like she vex with the table.','Who turn off the fan? Mi need to hear who pass.'],
 shine:['Do the inside too? Mi look like a whole car wash?','Mi reflection owe mi a tip.','Clean glass and now everybody see mi business.'],
 lunch:['A little more gravy. Mi will tell yuh when.','Mi say small rice. Mi never say small chicken.','Is who order salad and eat out mi festival?'],
 driving:['Mi indicate with one hand. Seven still free.','Mi driving from the back seat again? Sorry.','Give a bligh. Mi might be crossing.'],
 'market-rush':['Weigh the yam again. Take yuh thumb off first.','Mi come fi thyme. How mi leave with pumpkin?','Scallion in the bag? Then we can talk.'],
 potholes:['That one have a parish of its own.','Mi see two fish in that last pothole.','Who put a road round mi swimming pool?'],
 tax:['Mi photocopy the photocopy. Just in case.','Which window? The one that just close?','Mi bring a pen. Guard it with yuh life.'],
 bank:['Mi hold the line. You go find a working pen.','Mi know everybody in the queue by first name now.','Mi ticket number looking like a phone number.'],
 sail:['What might the people on shore have seen?','Whose account of that landing would you look for?','What changed on the coast after those ships arrived?'],
 cane:['Who controlled the crop, and who did the work?','What might a plantation ledger leave out?','Whose names would you want to recover?'],
 receipt:['Which detail would settle a disagreement?','What would a second copy protect?','Who needs to keep a record of the agreement?'],
 taino:['Which task needed the most cooperation?','What would you ask someone who lived here?','Which skill would take you longest to learn?'],
 village:['Which detail would you sketch from memory?','What connected the village to the sea?','What would you want to learn from a maker here?'],
 passport:['Mi passport full. Mi never leave the verandah.','No visa needed. Just bring curiosity.','Customs asking why mi suitcase full of stories.']
};
const voice=[
 ['Mi never see a thing. All eight eyes closed.','Blame the Wi-Fi. Mi backing yuh story.','We calling that one warm-up, agreed?','Mi can distract the crowd while yuh try again.','Nobody recording. Start fresh.','Mi woulda done better. Good thing we can’t prove it.'],
 ['Yuh saving the fancy part for later?','Mi see the little style yuh sneak in.','Yuh playing it cool. Mi watching.','Something tell mi yuh have another gear.','Mi nearly clap. Then mi remember mi holding juice.','Yuh warming up nicely. Mi getting nervous.'],
 ['Who seh Tom fool?','Mi always knew yuh could do it. Since just now.','Mi teach yuh well. Don’t correct mi in public.','Save some glory fi the rest of us!','Yuh want a trophy or a big up on the radio?','Mi taking half the credit. Moral support.']
];
// Keep only the spoken opener in banter history. Never store the run or target.
const breadfruit=[
 ['Mi stop fi roast breadfruit. Yuh hear dat chain?', 'Read Chain on the Road', '/folklore.html#calf'],
 ['Roast breadfruit and jerk? Save some fi mi!', 'Find Jamaican food stops', '/market.html#eat']
];
function ridgeGoal(){
 const stats=document.querySelector('#derby[data-state="end"] #stats');
 const match=/^([0-8]) of 8 clean bends\b/.exec(stats?.textContent||'');
 if(!match)return '';
 const clean=Number(match[1]);
 if(clean===8)return 'All 8 clean again, faster?';
 if(!clean)return 'Go fi one clean bend!';
 return 'Next run, try '+(clean+1)+' clean bends.';
}
const recent=new Map();
function chooseLine(id,grade,main,stories){
 const key='jp-banter-v1:'+id;
 let past=recent.get(id)||[];
 if(!recent.has(id))try{
   const saved=JSON.parse(sessionStorage.getItem(key));
   if(Array.isArray(saved))past=saved.slice(-6);
 }catch{}
 const special=stories?stories.map(story=>story[0]):[main,...(banter[id]||[])].filter(Boolean);
 const pool=(stories||quiet.has(id))?special:[...special,...voice[grade]];
 const fresh=xs=>xs.filter(line=>!past.includes(line));
 while(!fresh(pool).length)past=past.slice(1);
 const local=fresh(special);
 const line=pick(local.length && (past.length<2 || Math.random()<.7)?local:fresh(pool));
 return {line,remember(){
   const used=[...past,line].slice(-6);
   recent.set(id,used);
   try{sessionStorage.setItem(key,JSON.stringify(used))}catch{}
 }};
}

const quiet=new Set(['footsteps','sail','boat','cane','receipt','taino','village']);
const rest='jp-arcade-rest-v1';
let card,watch,unhook,lastGame='',ticket=0;
function clear(){
 ticket++;unhook?.();unhook=null;watch?.disconnect();card?.remove();card=null;
}
// Once in a while, after a complete round. Only an expiry time is kept on this device.
// Losing storage hides the invitation. No identifier, score or payment data is saved here.
let occasions;
import('/assets/finds/occasions.js').then(m=>occasions=m).catch(()=>{});
function roomForCup(host){return navigator.onLine&&occasions?.canVisit('cup',host)}
function restCup(){return occasions?.takeBreak()}
function spinCup(root){
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches||window.islandMotion?.current?.()===false||document.documentElement.hasAttribute('data-steady');
 root.innerHTML=`<style>
 :host{display:block;color-scheme:dark;letter-spacing:normal;text-transform:none;text-align:left}
 section{display:grid;grid-template-columns:74px minmax(0,1fr);align-items:center;gap:2px 9px;overflow:hidden;background:radial-gradient(ellipse at top left,#1a5a50,#0a302e 72%);border:1px solid #5d9f8d;color:#fff8de;border-radius:10px;padding:0 9px 5px 6px;font:600 14px/1.28 system-ui,sans-serif;text-shadow:none}
 strong{display:block;color:#ffda6b;font-size:16px;line-height:1.13;letter-spacing:-.03em;margin:0 0 4px}
 p{margin:0;padding:10px 0 3px}
 .web{align-self:start;position:relative;height:90px;width:74px;pointer-events:none;transform-origin:36px 0}
 .web:before{content:'';position:absolute;left:32px;bottom:65%;height:120px;width:1.6px;background:#f7efd2}
 img{position:absolute;left:0;top:14px;width:64px;height:auto}
 svg{overflow:visible;position:absolute;width:44px;height:48px;left:33px;top:45px;transform-origin:12% 60%}
 nav{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;gap:5px}
 a,button{display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:58px;box-sizing:border-box;border-radius:6px;touch-action:manipulation;text-align:center;font:750 13px/1.2 system-ui,sans-serif;cursor:pointer}
 a{padding:6px 11px;background:#ffcf51;color:#0b2925;text-underline-offset:3px}
 button{border:none;color:#fff8de;background:none;padding:5px}
 :focus-visible{outline:2px solid white;outline-offset:2px}
 @keyframes descend{0%{transform:translateY(-104px) rotate(9deg)}62%{transform:translateY(6px) rotate(-4deg)}83%{transform:translateY(-3px) rotate(3deg)}100%{transform:none}}
 @keyframes tin{20%{transform:rotate(-18deg) translateX(-3px)}40%{transform:rotate(12deg) translateX(3px)}60%{transform:rotate(-14deg)}82%{transform:rotate(7deg)}}
 @keyframes coin{0%,100%{transform:none}44%{transform:translate(1px,-15px) rotate(-22deg) scaleX(.62)}}
 @media(prefers-reduced-motion:no-preference){
  .motion .web{animation:descend .82s cubic-bezier(.23,.66,.21,1) both}
  .motion svg{animation:tin .44s .83s 2}
  .motion .coin{transform-box:fill-box;transform-origin:center;animation:coin .41s .89s 2}
  .motion .coin + .coin{animation-delay:1.02s}
 }
 </style><section aria-label="Optional support">
 <div class="web" aria-hidden="true"><img src="/assets/finds/anancy.svg" alt=""><svg viewBox="0 0 48 52">
 <defs><linearGradient id="tin"><stop stop-color="#6d9295"/><stop offset=".3" stop-color="#edf9eb"/><stop offset=".55" stop-color="#9ebabe"/><stop offset=".85" stop-color="#64828e"/><stop offset="1" stop-color="#c1dfd5"/></linearGradient></defs>
 <g stroke="#071d20" stroke-width="2" stroke-linejoin="round">
 <path fill="none" stroke-width="4" d="M13 26 Q-3 20 4 35 Q8 42 15 33"/>
 <ellipse cx="26" cy="20" rx="18" ry="5" fill="#24373a"/>
 <g class="coin"><circle cx="20" cy="18" r="7" fill="#f9bb30"/><circle cx="20" cy="18" r="4" fill="#e99420" stroke="#fff2a0"/></g>
 <g class="coin"><circle cx="31" cy="16" r="7" fill="#ffbe2f"/><path stroke="#fff4a3" d="M27 16 Q27 11 33 12"/></g>
 <path d="M8 20 Q26 28 44 20 L40 44 Q26 50 12 44Z" fill="url(#tin)"/>
 <path d="M9 26 Q26 32 43 26 L41 38 Q26 44 11 38Z" fill="#13695d" stroke-width="1.3"/>
 <path d="M21 34 L26 32 31 34 26 38Z" fill="#ffca42" stroke="none"/>
 <path d="M11 42Q26 48 41 42" fill="none" stroke-width="1.2"/></g></svg></div>
 <p><strong>Anything fi Bredda Nansi?</strong>Kyle a work hard fi keep this site going.</p>
 <nav aria-label="Optional support"><a href="https://ko-fi.com/learnjamaica" rel="external noreferrer">Support Learn Jamaica</a><button type="button">Not now</button></nav>
 </section>`;
 if(!reduce)root.querySelector('section').className='motion';
}

function render(id,grade){
 const [anchor,options,...lines]=notes[id];
 if(['pushcart','pickleball'].includes(id)&&innerHeight<530)return;
 if(id==='pushcart'&&document.getElementById('derby')?.dataset.state!=='end')return;
 const host=document.getElementById(anchor);
 if(!host||host.closest('[hidden]')||!host.isConnected||document.querySelector('.anansi-book-invite'))return;
 let support=false;
 try{
  if(sessionStorage.getItem(rest)||localStorage.getItem('jp-anansi-quiet')==='1')return;
  support=(grade===2||grade===1&&['jelly-king','pushcart','pickleball'].includes(id))&&!quiet.has(id)&&!['potholes-lesson','driving','sheriff-story','duel'].includes(id)
    &&roomForCup(host)&&Math.random()<.25;
 }catch{return}
 const ids=options.split(' '),next=pick(ids.filter(n=>n!==lastGame))||ids[0];
 const [name,path]=routes[next];
 const main=lines[grade]||lines[1];
 const goal=id==='pushcart'&&!support?ridgeGoal():'';
 const {line,remember}=chooseLine(id,grade,main,goal&&breadfruit);
 const box=document.createElement('aside');
 box.setAttribute('aria-label',support?'Optional support from Nansi':'Anancy after the round');
 box.className='yard-finale';
 box.style.cssText='display:block;position:relative;box-sizing:border-box;width:100%;min-width:0;max-width:440px;margin:7px auto;grid-column:1/-1;flex-shrink:0;pointer-events:auto;z-index:2';
 const root=box.attachShadow({mode:'open'});
 if(support)spinCup(root);
 else{
 root.innerHTML=`<style>
 :host{color-scheme:dark}section{display:grid;grid-template-columns:46px minmax(0,1fr) 44px;align-items:center;gap:6px;text-align:left;color:#fff5d6;background:#153735;border:1px solid #458678;border-left:4px solid #ffca45;border-radius:5px;padding:6px 0 2px 6px;letter-spacing:normal;text-transform:none;font:650 14px/1.24 system-ui,sans-serif;text-shadow:none}
 img{width:46px;align-self:start;margin-top:3px}span{display:block;overflow-wrap:anywhere}
 a,button{display:inline-flex;align-items:center;min-height:44px;box-sizing:border-box;touch-action:manipulation}
 a{scroll-margin-block:85px;color:#ffda70;font-size:13px;text-decoration:underline;text-underline-offset:3px;font-weight:800}
 button{background:none;border:0;justify-content:center;color:#fff7e5;font:24px/1 system-ui;cursor:pointer;align-self:start}
 :focus-visible{outline:2px solid white;outline-offset:-2px}
 </style><section><img alt="Anancy" src="/assets/finds/anancy.svg"><div><span role="status"></span><a></a></div><button type="button" title="Hide game tips for this session" aria-label="Hide Anancy game tips for this session">×</button></section>`;
 const a=root.querySelector('a');
 const story=goal&&breadfruit.find(story=>story[0]===line);
 root.querySelector('span').textContent=story?line+' '+goal:line;
 a.href=story?story[2]:path;
 a.textContent=story?story[1]:'Try '+name;
 }
 const old=document.activeElement;
 const dismiss=()=>{
  const restore=document.activeElement===box;
  try{if(support)restCup();else sessionStorage.setItem(rest,'1')}catch{}
  clear();
  if(restore&&old?.isConnected)old.focus({preventScroll:true})
 };
 root.querySelector('button').onclick=dismiss;
 box.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();dismiss()}});
 box.addEventListener('keyup',e=>e.stopPropagation());
 card=box;
 if(['yardie','passport','footsteps','taino'].includes(id))host.append(box);
 else if(id==='lunch')host.closest('.till').after(box);
 else host.after(box);
 if(!box.getClientRects().length){clear();return}
 if(support){
  // Results stay inline. A cramped round or a separate dialog takes precedence.
  const b=box.getBoundingClientRect();
  if(b.width<236||b.top<0||b.bottom>innerHeight||b.right>innerWidth||b.left<0||!box.contains(document.elementFromPoint(b.left+b.width*.5,b.bottom-24))){clear();return}
  if(document.querySelector('dialog[open]')&&!box.closest('dialog[open]')){clear();return}
  if(!restCup()){clear();return}
  unhook=occasions.onOtherVisit(clear)
 }else{remember();lastGame=next}
 watch=new MutationObserver(()=>{if(!box.isConnected||!box.getClientRects().length||host.hidden||host.closest('[hidden]'))clear()});
 for(let e=box.parentElement;e;e=e.parentElement)watch.observe(e,{attributes:true,attributeFilter:['open','hidden','class'],childList:true});
}
window.YardFinale=(id,grade)=>{
 clear();
 const n=ticket;
 if(!Object.hasOwn(notes,id))return;
 requestAnimationFrame(()=>{if(ticket===n)render(id,grade)})
};
addEventListener('arcademotion',e=>{if(!e.detail.enabled)card?.shadowRoot?.querySelector('.motion')?.classList.remove('motion')});
document.addEventListener('anansi-preference',clear);
for(const event of ['pagehide','popstate','hashchange'])addEventListener(event,clear);
document.addEventListener('click',e=>{
 if(card&&!e.composedPath().includes(card)&&e.target.closest('button,a,select,[role=button]'))clear()
},true);
document.addEventListener('change',e=>{if(e.target.id==='game')clear()},true);
document.addEventListener('close',e=>{if(card&&e.target.contains(card))clear()},true);
})();
