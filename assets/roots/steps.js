import {chapters} from './chapters.js';
import {challenge} from './tasks.js';
const $=id=>document.getElementById(id), panel=$('panel'), inner=$('inside');
const roster=window.nationalHeroes;
const params=new URLSearchParams(location.search),keys=Object.keys(chapters), key=params.get('story'),read=params.has('read');
const get=id=>roster.find(h=>h.id===id), h=get(key), d=chapters[key];
const page=id=>'heroes.html?story='+id+(read?'&read':''), bio=id=>'roots.html#hero-'+id;
const done=id=>{try{return localStorage.getItem('jp-steps-v1:'+id)==='1'}catch{return false}};
const progress=()=>keys.filter(done).length;
const photo=id=>'<img width="120" height="120" src="'+get(id).picture+'" alt="">';
if(!h){
 $('select').hidden=false;
 $(read?'light':'full').setAttribute('aria-current','page');
 $('tally').textContent=progress()+' / 7 complete';
 if(read)document.querySelector('.intro p').textContent='Try all 21 tasks without walking through the 3D scenes. The history, choices and progress carry over.';
 $('chapters').innerHTML=keys.map((id,i)=>{
   const c=chapters[id];
   return '<a href="'+page(id)+'">'+photo(id)+'<div><span class="eyeline">'+(done(id)?'Completed':'0'+(i+1)+' / '+c.date)+'</span><h2>'+c.name+'</h2><strong>'+get(id).name+'</strong><p>'+c.role+' · '+c.place+'</p></div></a>'
 }).join('');
}else play();
async function play(){
 if(read)document.querySelector('#mast .stamp').href='heroes.html?read';
 document.title=d.name+' · '+h.short+' · In Their Footsteps';
 $('back').href=bio(key);$('back').textContent=h.short;
 $('select').hidden=true;$('play').hidden=false;
 let phase=0,mode='loading',world,walking=false,quiet=!window.islandMotion.current(),aided=false;
 const labels=['I','II','III'];
 const view=$('stage'), action=$('act'), marker=$('marker'),pace=$('pace');
 let sideBySide=false;
 pace.onclick=()=>{
   sideBySide=!sideBySide;
   pace.setAttribute('aria-pressed',String(sideBySide));world.setPace(sideBySide);
 };
 const hint=()=>{ $('tips').textContent=aided?'Story mode · Play the same tasks without walking':matchMedia('(pointer:coarse)').matches?'Drag to look · Tap the pin to walk':'WASD to walk  /  Drag to look  /  E to act  /  C for view'};
 const say=text=>{if($('announce').textContent!==text)$('announce').textContent=text};
 function status(range,waiting,onWay){
   if(mode!=='walking')return;
   const here=range<1.8;
   walking=onWay;
   const text=waiting?'Wait for neighbours':here?d.stops[phase][1]:walking?'Stop walking':aided?'Start task':'Walk there';
   if(action.textContent!==text){action.textContent=text;say(text)}
   action.disabled=waiting;
   action.classList.toggle('ready',here&&!waiting);
   marker.hidden=here||aided;
   const metres=Math.max(1,Math.round(range))+' m';
   if($('distance').textContent!==metres)$('distance').textContent=metres;
 }
 function resume(){
   window.YardReply?.clear();
   if(panel.open)panel.close();
   mode='walking';$('hud').hidden=false;
   pace.hidden=aided||key!=='bogle'||phase!==1;
   const s=d.stops[phase];
   $('target').textContent=s[0];
   $('era').textContent=h.short+' · '+d.place+' · '+d.date;
   $('guide').textContent=phase===0?d.opening:aided?d.name:s[2];
   $('steps').innerHTML=labels.map((l,i)=>'<i class="'+(phase===i?'now':i<phase?'done':'')+'"></i>').join('')+'<span>'+labels[phase]+' / III · '+d.role+' · Fiction</span>';
   hint();say(s[0]+'. '+s[2]);
   if(!aided)world.go(phase,quiet);
   else status(3,false,false);
   if(!action.disabled&&document.activeElement===document.body&&!matchMedia('(pointer:coarse)').matches)action.focus({preventScroll:true});
 }
 function sheet(title,body,type='pause',label){
   window.YardReply?.clear();
   mode=type;world?.pause();
   $('hud').hidden=true;
   inner.innerHTML='<div class="sheet '+type+'"><div class="eyeline">'+(label||d.name+' · '+d.date)+'</div><h2 id="title" tabindex="-1">'+title+'</h2>'+body+'</div>';
   if(!panel.open)panel.showModal();
   if(read)inner.querySelectorAll('a[href="heroes.html"]').forEach(a=>a.href='heroes.html?read');
   panel.scrollTop=0;$('title').focus({preventScroll:true});
 }
 function pause(){
   if(mode!=='walking')return;
   sheet('Take a breath','<p>'+d.opening+'</p><p class="fine">You play a fictional '+d.role.toLowerCase()+'. The route, people, distances and tasks are imagined. Read the history after the last stop.</p><div class="answers"><button id="resume" class="yes">Keep playing</button><button id="quiet">Motion '+(quiet?'off':'on')+'</button>'+(world?'<button id="switch">'+(aided?'Return to 3D':'Play without walking')+'</button>':'')+'<a href="heroes.html">Choose a story</a><a href="'+bio(key)+'">Read the history</a></div>');
   $('resume').onclick=resume;
   $('quiet').onclick=()=>{quiet=!quiet;view.classList.toggle('quiet',quiet);$('quiet').textContent='Motion '+(quiet?'off':'on')};
   if($('switch'))$('switch').onclick=()=>{aided=!aided;view.classList.toggle('reader',aided);resume()};
 }
 function task(){
   if(mode!=='walking')return;
   const s=d.stops[phase];
   sheet(s[3],'<p>'+s[4]+'</p><div id="puzzle"></div><p role="status" id="feedback"></p><button class="inline" id="leave">Back to the scene</button>','challenge','Story exercise · '+d.role+' · '+labels[phase]+' / III');
   $('leave').onclick=resume;
   challenge(s,quiet,()=>{
     $('puzzle').inert=true;
     $('feedback').textContent=s[7];$('feedback').className='resolved';
     window.YardReply?.show($('feedback'),true,'roots',{still:quiet});
     const go=$('leave');go.className='yes';go.textContent=phase===2?'What really happened?':'Continue the journey';
     go.onclick=()=>{phase++;if(phase===3)finish();else resume()};
     go.focus({preventScroll:true});go.scrollIntoView({block:'nearest'});
   });
 }
 function finish(){window.LearnAnalytics?.finish();
  window.YardFinale?.("footsteps",1);
   try{localStorage.setItem('jp-steps-v1:'+key,'1')}catch{}
   const next=keys.find(id=>id!==key&&!done(id))||keys[(keys.indexOf(key)+1)%7];
   sheet('What really happened','<div class="historical">'+photo(key)+'<div><strong>'+h.name+'</strong><small>AI illustration</small></div></div><p>'+d.after+'</p><div class="refs"><a href="'+h.bio+'" target="_blank" rel="noopener">JIS biography</a>'+(d.extra?'<a href="'+d.extra[1]+'" target="_blank" rel="noopener">'+d.extra[0]+'</a>':'')+'<a href="/alive/?landmark='+h.landmark+'">'+h.place+' on the map</a></div><p class="pride">'+d.pride+'</p><div class="answers"><a class="yes" href="'+page(next)+'">Next · '+chapters[next].name+'</a><a href="heroes.html">All seven stories</a><a href="'+page(key)+'">Play again</a><a href="roots.html#heroes-quiz">Quiz me</a></div><p class="fine">Your role and the tasks were fictional. '+(done(key)?progress()+' of 7 stories complete on this device.':'Progress saving unavailable.')+'</p>','end','Jamaica · The historical record');
 }
 function act(){
   if(mode!=='walking'||action.disabled)return;
   window.LearnAnalytics?.start();if(aided||world.ready())task();else world.walk();
 }
 function change(){if(!aided&&mode==='walking'){$('camera').setAttribute('aria-pressed',String(world.camera()));say('Camera changed')}}
 action.onclick=marker.onclick=act;$('pause').onclick=pause;$('camera').onclick=change;
 panel.addEventListener('cancel',e=>{e.preventDefault();if(mode==='pause'||mode==='challenge')resume();else location.href='heroes.html'});
 window.addEventListener('keydown',e=>{
   if(mode!=='walking'||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
   if(e.key==='Escape')pause();
   if(e.code==='KeyE')act();
   if(e.code==='KeyC')change()
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 view.classList.toggle('quiet',quiet);
 $('sky').style.backgroundImage='url('+h.picture+')';
 const ready=()=>{$('loading').hidden=true;view.classList.toggle('reader',aided);resume()};
 try{
   if(read){aided=true;ready();return}
   const {build}=await import('./road.js');
   world=await build({view,marker,stick:$('stick'),key,set:d.set,status,fail:()=>{aided=true;world=null;view.classList.add('reader');if(mode==='walking')resume()}});
   ready();
 }catch(err){console.warn('3D view unavailable. Using story mode.',err);aided=true;ready()}
}
