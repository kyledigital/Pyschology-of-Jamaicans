'use strict';
const $=id=>document.getElementById(id);
import {cuts,day,today} from './daily-words.js';
import {bindSlangShare} from './slang-share.js?v=1';
import {sceneFor} from './slang-art.js';
const clearParty=(reset=true)=>reset?window.YardReply?.clear():window.YardReply?.stop();
let current=cuts.findIndex(row=>row[0]===new URLSearchParams(location.search).get('word'));
if(current<0)current=today;
let voice;
function voices(){
 voice=window.speechSynthesis?.getVoices().filter(v=>v.localService&&/^en/i.test(v.lang)).sort((a,b)=>Number(/JM/i.test(b.lang))-Number(/JM/i.test(a.lang)))[0];
 $('hear').hidden=!voice;
}
if(window.speechSynthesis){voices();speechSynthesis.addEventListener('voiceschanged',voices)}
$('hear').onclick=()=>{
 speechSynthesis.cancel();
 const speech=new SpeechSynthesisUtterance(cuts[current][2]);
 speech.voice=voice;speech.lang=voice.lang;speech.rate=.88;
 $('message').textContent='Synthetic voice on this device. Pronunciation may differ.';
 speech.onerror=()=>{$('message').textContent='Voice unavailable. Read the example above.'};
 speechSynthesis.speak(speech);
};
window.addEventListener('pagehide',()=>window.speechSynthesis?.cancel());
islandMotion.bind($('motion'),on=>{
 document.body.classList.toggle('moving',on);if(!on)clearParty(false);
 $('motion').setAttribute('aria-pressed',String(on));$('motion').textContent=on?'Motion on':'Motion off';
});
const pathFor=()=>location.pathname+'?word='+cuts[current][0];
const panel=document.querySelector('.press');
function deal(){
 sharing.reset();
 clearParty();
 const [slug,word,example,opts,answer,note]=cuts[current];
 panel.classList.remove('reveal');
 $('stamp').textContent=current===today?'Editorial pick · '+new Date(day).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short'}):'Editorial archive';
 $('word').textContent=word;
 $('word').style.fontSize=word.length>9?'min(15cqw,8svh)':'';
 $('example').textContent='"'+example+'"';
 $('side').textContent='Side A / The clue';
 const scene=sceneFor(slug),sleeve=$('sleeve');
 sleeve.replaceChildren();
 if(scene){
  const img=new Image();
  img.alt=scene.alt;
  img.src=scene.src;
  img.decoding='async';
  sleeve.append(img);
  sleeve.parentElement.style.setProperty('--scene-paper',scene.paper);
 }
 $('message').textContent='';
 $('answer').hidden=true;$('puzzle').hidden=false;
 $('choices').replaceChildren(...opts.map((o,j)=>{
  const el=document.createElement('button');
  el.innerHTML='<b aria-hidden="true">'+'ABC'[j]+'</b>'+o;
  el.onclick=()=>{

   $('verdict').textContent=j===answer?'Right on the money':'You picked “'+o+'”';
   $('meaning').textContent=opts[answer];
   $('note').textContent=note;
   $('side').textContent='Side B / The meaning';
   $('puzzle').hidden=true;$('answer').hidden=false;
   window.YardReply?.show($('verdict'),j===answer,'slang',{before:true,id:cuts[current][0]});
   panel.classList.add('reveal');$('result').focus({preventScroll:true});
   const scene=document.querySelector('#sleeve img');
   sharing.prepare({slug:cuts[current][0],word,example,art:scene?.currentSrc||scene?.src});

   if($('next').getBoundingClientRect().bottom>innerHeight)$('answer').scrollIntoView({block:'nearest'});

  };
  return el;
 }));
}
$('next').onclick=()=>{
 window.speechSynthesis?.cancel();current=(current+1)%cuts.length;history.replaceState(null,'',pathFor());deal();
 $('word').focus({preventScroll:true});document.querySelector('.issue').scrollIntoView({block:'nearest'});
};
const sharing=bindSlangShare();
deal();
