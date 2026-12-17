// Result commentary stays on the device. No scores, choices or identities are stored.
(()=>{
const routes={"jelly-king":["Jelly King","/alive/jelly-king.html"],"taxi":["One and Ready!","/alive/taxi.html"],"signal-the-plane":["Signal the Plane","/alive/signal-the-plane.html"],"last-bus":["Last Bus","/alive/last-bus.html"],"taino":["Taíno daily life","/yard-time.html?game=village"],"yeng-yeng":["Yeng Yeng Express","/alive/yeng-yeng.html"],"river-boss":["River Boss","/alive/river-boss.html"],"yardie":["How Yardie Are You?","/jamaican.html"],"bobsled":["Jamaica Bobsled","/alive/bobsled.html"],"fight-night":["Kingston Fight Night","/alive/fight-night.html"],"sheriff":["Who Shot the Sheriff?","/alive/sheriff.html"],"footsteps":["In Their Footsteps","/heroes.html"],"potholes-lesson":["Pothole Dash","/alive/potholes.html?lesson=1"],"baton-dash":["Baton Dash","/alive/baton-dash.html"],"patty":["Patty Dash","/patty.html"],"fishing":["Catch a Living","/alive/catch.html"],"riddim":["Riddim Recall","/alive/riddim.html"],"sheriff-story":["Copper Bay: Sheriff Story","/alive/sheriff-story.html"],"toll":["Toll Patrol","/alive/toll.html"],"marbles":["Schoolyard Marbles","/yard-time.html?game=marbles"],"domino":["Domino Yard","/alive/domino.html"],"shine":["Red Light Shine","/alive/shine.html"],"lunch":["Lunch Rush","/alive/lunch.html"],"driving":["Road Ready","/alive/driving-school.html"],"market-rush":["Market Rush","/alive/market-rush.html"],"potholes":["Rim Rescue","/alive/potholes.html"],"tax":["One More Copy","/alive/tax.html"],"bank":["Next in Line","/alive/bank.html"],"sail":["Sail to Jamaica","/yard-time.html?game=sail"],"cane":["The Cane Fields","/yard-time.html?game=cane"],"receipt":["Unwritten Rules","/yard-time.html?game=receipt"],"passport":["Island Passport","/play.html"]};
const notes={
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
const voice=[
 ['Mi keeping your spot.','One more go?','Mi never see a thing. Promise.'],
 ['Another round?','Come mek we try something else.','Mi have another one fi yuh.'],
 ['Big up yuhself!','Who seh Tom fool?','Well played, boss!']
];
const quiet=new Set(['footsteps','sail','boat','cane','receipt','taino','village']);
const key='jp-brief-visits-v1', rest='jp-arcade-rest-v1';
let card,watch,previous='',lastGame='',ticket=0;
function clear(){
 ticket++;watch?.disconnect();card?.remove();card=null;
}
function render(id,grade){
 const [anchor,options,...lines]=notes[id];
 const host=document.getElementById(anchor);
 if(!host||host.closest('[hidden]')||!host.isConnected)return;
 let support=false;
 try{
  if(sessionStorage.getItem(rest)||localStorage.getItem('jp-anansi-quiet')==='1')return;
  support=(grade===2||grade===1&&id==='jelly-king')&&!quiet.has(id)&&!['potholes-lesson','driving','sheriff-story','duel'].includes(id)
    &&navigator.onLine&&!sessionStorage.getItem(key)&&Math.random()<.25;
 }catch{return}
 const ids=options.split(' '),next=pick(ids.filter(n=>n!==lastGame))||ids[0];
 const [name,path]=routes[next];
 const main=lines[grade]||lines[1];
 const line=main===previous&&!quiet.has(id)?pick(voice[grade]):main;
 const box=document.createElement('aside');
 box.setAttribute('aria-label','Anancy after the round');
 box.className='yard-finale';
 box.style.cssText='display:block;position:relative;box-sizing:border-box;width:100%;min-width:0;max-width:440px;margin:7px auto;grid-column:1/-1;flex-shrink:0;pointer-events:auto;z-index:2';
 const root=box.attachShadow({mode:'open'});
 root.innerHTML=`<style>
 :host{color-scheme:dark}section{display:grid;grid-template-columns:46px minmax(0,1fr) 44px;align-items:center;gap:6px;text-align:left;color:#fff5d6;background:#153735;border:1px solid #458678;border-left:4px solid #ffca45;border-radius:5px;padding:6px 0 2px 6px;letter-spacing:normal;text-transform:none;font:650 14px/1.24 system-ui,sans-serif;text-shadow:none}
 img{width:46px;align-self:start;margin-top:3px}span{display:block;overflow-wrap:anywhere}
 a,button{display:inline-flex;align-items:center;min-height:44px;box-sizing:border-box;touch-action:manipulation}
 a{scroll-margin-block:85px;color:#ffda70;font-size:13px;text-decoration:underline;text-underline-offset:3px;font-weight:800}
 button{background:none;border:0;justify-content:center;color:#fff7e5;font:24px/1 system-ui;cursor:pointer;align-self:start}
 :focus-visible{outline:2px solid white;outline-offset:-2px}
 </style><section><img alt="Anancy" src="/assets/finds/anancy.svg"><div><span role="status"></span><a></a></div><button type="button" title="Hide game tips for this session" aria-label="Hide Anancy game tips for this session">×</button></section>`;
 const a=root.querySelector('a');
 root.querySelector('span').textContent=line+(support?' Help me spin another story?':'');
 a.href=support?'https://ko-fi.com/learnjamaica':path;
 a.textContent=support?'Support Learn Jamaica':'Try '+name;
 if(support)a.rel='external noreferrer';
 const old=document.activeElement;
 const dismiss=()=>{try{sessionStorage.setItem(rest,'1')}catch{}clear();if(old?.isConnected)old.focus({preventScroll:true})};
 root.querySelector('button').onclick=dismiss;
 box.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();dismiss()}});
 box.addEventListener('keyup',e=>e.stopPropagation());
 card=box;
 if(['yardie','passport','footsteps','taino'].includes(id))host.append(box);
 else if(id==='lunch')host.closest('.till').after(box);
 else host.after(box);
 if(!box.getClientRects().length){clear();return}
 previous=line;if(!support)lastGame=next;
 if(support)try{sessionStorage.setItem(key,'1')}catch{}
 watch=new MutationObserver(()=>{if(!box.isConnected||!box.getClientRects().length||host.hidden)clear()});
 for(let e=box.parentElement;e;e=e.parentElement)watch.observe(e,{attributes:true,attributeFilter:['open','hidden','class'],childList:true});
}
window.YardFinale=(id,grade)=>{
 clear();
 const n=ticket;
 if(!Object.hasOwn(notes,id))return;
 requestAnimationFrame(()=>{if(ticket===n)render(id,grade)})
};
document.addEventListener('anansi-preference',clear);
for(const event of ['pagehide','popstate','hashchange'])addEventListener(event,clear);
document.addEventListener('click',e=>{
 if(card&&!e.composedPath().includes(card)&&e.target.closest('button,a,select,[role=button]'))clear()
},true);
document.addEventListener('change',e=>{if(e.target.id==='game')clear()},true);
document.addEventListener('close',e=>{if(card&&e.target.contains(card))clear()},true);
})();
