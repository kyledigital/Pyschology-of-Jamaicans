// Five short decisions on a fictional approach. No claim of reconstructing a log.
window.bayGame=({$,scene,control,say,head,hud,proof,quiet})=>{
 let sea,ashore=false,x=2,leg=0;
 const goal=3;
 // Start with the same illustration on every device. All five moves work without WebGL.
 function still(landing){
  const art=landing?'stranded':'voyage';
  if(scene.firstElementChild?.dataset.art!==art){
   scene.innerHTML='<div class="sea-still" data-art="'+art+'"><img alt="" src="assets/roots/artwork/'+art+'.webp"><span class="story-label">Illustrative coast · AI</span>'+
    (landing?'':'<div class="lanes" aria-hidden="true">'+Array.from({length:7},(_,i)=>'<i class="'+(i===goal?'goal':'')+'"></i>').join('')+'</div>')+'</div>'
  }
  scene.querySelectorAll('.lanes i').forEach((a,i)=>a.classList.toggle('here',i===x))
 }
 const drifts=[1,1,-1,1,-1];
 proof(['coast','seville'],'The coast is an AI illustration. The ships are original models. The five moves, steering, landing zone and current are invented. This is an imagined approach from the sea. The historical account draws on excavations on Jamaica’s north coast. Accounts differ on the exact first landing.','roots.html#time-shore','Explore both visits');
 function draw(landing=false){
  ashore=landing;
  if(sea)sea.move(x,leg,ashore);else still(ashore);
  const w=drifts[leg];
  hud(landing?'St Ann · 1503–04':'May 1494 · North coast',landing?'Nine years later':'Leg '+Math.min(5,leg+1)+' / 5');
  if(landing){
   head('A later voyage','Two ships <em>stranded</em>','In 1503 Columbus came back. His ships could no longer sail. Which nearby Taíno village supplied the stranded crew?');
   control.innerHTML='<div class="duo"><button id="port">Sevilla la Nueva</button><button id="town">Maima</button></div>';
   const finish=ok=>{
  window.LearnAnalytics?.finish();window.YardFinale?.("sail",ok?2:0);
    window.YardReply?.show($('news'),ok,'roots',{still:quiet(),finale:!!window.YardFinale});
    say((ok?'Yes, Maima. ':'It was Maima. ')+'The crew relied on Taíno provisions until rescue in 1504. Spanish settlers founded Sevilla la Nueva in 1509.');
    control.innerHTML='<a class="solid" href="?game=village">Explore Taíno daily life</a><button id="replay">Sail again</button>';
    $('replay').onclick=()=>{reset();$('left').focus({preventScroll:true})};$('replay').focus({preventScroll:true})
   };$('port').onclick=()=>finish(false);$('town').onclick=()=>finish(true);return
  }
  const end=leg===5;
  if(end){
   const on=x===goal;
   head('Second Atlantic voyage',on?'In the <em>bay</em>':'Off <em>course</em>',(on?'You reached the marker.':'You missed by '+Math.abs(x-goal)+' lane'+(Math.abs(x-goal)===1?'':'s')+'.')+' In May 1494 Christopher Columbus reached Jamaica’s north coast. Taíno families had long made their homes here.');
   control.innerHTML='<button class="solid" id="later">What happened in 1503?</button><button id="replay">Try the crossing again</button>';
   $('later').onclick=()=>{say('');draw(true);$('port').focus({preventScroll:true})};$('replay').onclick=reset;$('later').focus({preventScroll:true});say('');return
  }
  head('Illustrative current · '+(w<0?'Left':'Right')+' one lane','Sail to <em>Jamaica</em>','Line up the white dot with the gold ring in five turns. Steer one lane or go straight, then the current moves you.');
  const hint=x===goal?'Lined up with the bay':Math.abs(goal-x)+' lane'+(Math.abs(x-goal)>1?'s':'')+(x<goal?' left':' right')+' of the bay';
  say(hint+'. Current pushes '+(w<0?'left.':'right.'));
  if(!leg){
   control.innerHTML='<div class="choices"><button id="left">Left</button><button id="hold">Straight</button><button id="right">Right</button></div><button id="replay">Reset crossing</button>';
   ['left','hold','right'].forEach((id,i)=>$(id).onclick=()=>{window.LearnAnalytics?.start();x=Math.max(0,Math.min(6,x+i-1+drifts[leg]));leg++;draw()});$('replay').onclick=reset;
  }
 }
 function reset(){window.LearnAnalytics?.reset();window.YardReply?.clear();leg=0;x=2;draw()}
 reset();
 let closed=false;
 import('./sea.js').then(({voyage})=>{
  if(closed)return;
  sea=voyage(scene,quiet);sea?.move(x,leg,ashore);
  if(sea)scene.firstElementChild.insertAdjacentHTML('beforeend','<span class="story-label">Illustrative coast · AI</span>')
 }).catch(error=>{if(closed)return;sea?.close();sea=null;still(ashore);console.warn('Using the still crossing',error.message)});
 return ()=>{closed=true;sea?.close()}
};
