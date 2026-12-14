'use strict';
const $=id=>document.getElementById(id);
// Editorial examples. Index of correct option varies with each word.
const cuts=[
 ['walk-good','Walk good','Bus a come. Mi see yuh tomorrow. Walk good!',['Hurry up','Take care','Watch your step'],1,'It’s a warm send-off. You can say it to somebody driving home, too.'],
 ['criss','Criss','A who press yuh shirt? It look criss!',['It looks sharp','It needs a wash','It looks expensive'],0,'Here it’s a compliment. In another conversation, “everything criss” can mean everything is fine.'],
 ['nuff','Nuff','We need another pot. Nuff people a come.',['Important','Hungry','A lot of'],2,'Nuff tells you how many to cook for. You’ll hear the same idea in “nuff respect”.'],
 ['bashment','Bashment','Save mi a dance at di bashment tonight.',['The party','The rehearsal','The bus stop'],0,'Here it’s an event. You can also hear bashment used to describe something exciting.'],
 ['rhaatid','Rhaatid!','Rhaatid! A you sing so?',['Quiet down','Wow!','Sing again'],1,'The surprise is in the voice. It could be delight or disbelief.'],
 ['blabba','Blabba mout','Don’t tell him yet. Him a blabba mout.',['A late arrival','A storyteller','Someone who talks too much'],2,'The speaker wants to keep a secret. The clue is who they would leave out of the conversation.'],
 ['whappen','Wha’appen?','Wha’appen, bredren? Long time mi nuh see yuh.',['What’s up?','Where is it?','What time is it?'],0,'Among friends this can be a greeting. Nobody has to be in trouble.']
];
const colors=['#ffc344','#ff8b66','#8cdac9','#ffbd31','#ff958f','#b5aceb','#efbe4e'];
const day=new Date(Date.now()-5*3600000).toISOString().slice(0,10);
const today=Math.floor(Date.parse(day)/86400000)%cuts.length;
let current=cuts.findIndex(row=>row[0]===new URLSearchParams(location.search).get('word'));
if(current<0)current=today;
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
function ink(i){
 const gold=colors[i],black='#191d21',ivory='#fff2cb';
 const palm='<path d="M0 0Q29 68 29 190H5Q20 91 0 0M0 0Q-74 -8 -88 52Q-44 22 -35 24L-29 12L-27 21ZM0 0Q-19 -53 -90 -21L-55 -19L-43 -23L-42 -16ZM0 0Q-5 -62 48 -74L26 -49L21 -50L22 -44ZM0 0Q61 -53 99 3L56 -8L52 -14L49 -10ZM0 0Q49 0 49 64L29 35L30 27L23 29ZM0 0Q-30 22 -7 68Z"/>';
 const box=x=>'<g transform="translate('+x+' 370)"><circle r="79" fill="#10151b"/><g class="cone">'+repeat(6,j=>'<circle r="'+(73-6*j)+'" stroke="'+(j===0?ivory:'#546061')+'" stroke-width="'+(j===0?4:2)+'" fill="none"/>')+'<circle r="39" fill="'+black+'" stroke="'+gold+'" stroke-width="4"/><circle r="26" fill="'+gold+'"/><path d="M-15 0Q-8 -22 11 -14" fill="none" stroke="'+ivory+'" stroke-width="5"/></g></g>';
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 520" preserveAspectRatio="none" aria-hidden="true" fill="'+black+'">'+
 '<rect width="600" height="520" fill="'+gold+'"/><circle cx="450" cy="272" r="148" fill="#fff4cc" opacity=".65"/>'+
 '<path d="M0 285L132 159L193 224L238 204L402 298L532 184L610 220V520H0" fill="#ef5944"/><path d="M0 302L84 245L218 320L446 228L530 285L600 223V520H0" fill="#177470"/>'+
 repeat(19,j=>'<path transform="translate('+(j*35)+' '+(292+Math.sin(j*1.8)*22)+')" fill="'+(j%3?ivory:'#fabe40')+'" d="M-9 0L4 -9L17 0V12H-9Z"/>')+
 '<g transform="translate(42 163) rotate(12)">'+palm+'</g><g transform="translate(567 138) scale(-1.25 1.25)">'+palm+'</g><path d="M0 404L600 363V520H0"/>'+
 '<g transform="rotate(-5 300 350)"><path stroke="'+black+'" stroke-width="24" fill="none" d="M162 230V183H438V230"/><path stroke="'+ivory+'" stroke-width="3" d="M159 178H440"/><rect x="78" y="215" width="472" height="266" rx="12"/><rect x="55" y="206" width="480" height="257" rx="10" fill="#ff6844" stroke="'+black+'" stroke-width="9"/><rect x="69" y="222" width="452" height="58" rx="5"/>'+
 repeat(3,j=>'<circle cx="'+(99+j*47)+'" cy="251" r="19" fill="'+ivory+'"/><path stroke="'+black+'" stroke-width="4" d="M'+(99+j*47)+' 251l-8 -15"/>')+
 '<rect x="238" y="236" width="258" height="29" fill="#8fd7c2"/>'+repeat(30,j=>'<path stroke="'+black+'" stroke-width="2" d="M'+(244+8.5*j)+' 236v'+(j%4?10:18)+'"/>')+
 '<path stroke="#cf322f" stroke-width="5" d="M380 234V265"/>'+box(151)+box(441)+
 '<rect x="237" y="302" width="118" height="100" rx="4"/><rect x="247" y="316" width="98" height="64" fill="'+ivory+'"/><rect x="247" y="329" width="98" height="24" fill="#149184"/><rect x="258" y="332" width="75" height="28" rx="14"/>'+[272,318].map(x=>'<circle cx="'+x+'" cy="346" r="8" fill="none" stroke="'+ivory+'" stroke-dasharray="5 3" stroke-width="5"/>').join('')+
 repeat(6,j=>'<rect x="'+(239+j*20)+'" y="413" width="16" height="24" fill="'+(j===5?'#991831':ivory)+'" stroke="'+black+'" stroke-width="3"/>')+
 '<path fill="'+ivory+'" d="M55 189Q54 223 24 224Q54 225 55 257Q57 225 88 224Q57 222 55 189M527 355Q524 399 485 400Q524 402 527 445Q529 402 568 400Q529 398 527 355"/></g></svg>'
}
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
 document.body.classList.toggle('moving',on);
 $('motion').setAttribute('aria-pressed',String(on));$('motion').textContent=on?'Motion on':'Motion off';
});
const pathFor=()=>location.pathname+'?word='+cuts[current][0];
const panel=document.querySelector('.press');
function deal(){
 const [,word,example,opts,answer,note]=cuts[current];
 panel.classList.remove('reveal');
 $('stamp').textContent=current===today?'Editorial pick · '+new Date(day).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short'}):'Editorial archive';
 $('word').textContent=word;
 $('word').style.fontSize=word.length>9?'min(15cqw,8svh)':'';
 $('serial').textContent='JP / 0'+(current+1);
 $('example').textContent='“'+example+'”';
 $('side').textContent='Side A / The clue';
 $('sleeve').innerHTML=ink(current);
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
   panel.classList.add('reveal');$('result').focus({preventScroll:true});
   if($('next').getBoundingClientRect().bottom>innerHeight)$('answer').scrollIntoView({block:'nearest'});
  };
  return el;
 }));
}
$('next').onclick=()=>{
 window.speechSynthesis?.cancel();current=(current+1)%cuts.length;history.replaceState(null,'',pathFor());deal();
 $('word').focus({preventScroll:true});document.querySelector('.issue').scrollIntoView({block:'nearest'});
};
async function card(){
 const i=current,[slug,word,example]=cuts[i];
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;
 const ctx=canvas.getContext('2d'),art=new Image();
 art.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(ink(i).replace('<svg ','<svg width="1080" height="936" '));
 await Promise.all([art.decode(),document.fonts.ready]);
 ctx.fillStyle='#191d21';ctx.fillRect(0,0,1080,1350);ctx.drawImage(art,0,0);
 ctx.save();ctx.translate(540,187);ctx.rotate(-.08);ctx.fillStyle='#191d21';ctx.textAlign='center';ctx.font='900 190px Type';ctx.fillText(word.toUpperCase(),0,35,930);ctx.restore();
 ctx.fillStyle='#ffc344';ctx.font='bold 34px monospace';ctx.fillText('SLANG OF THE DAY   /   WHAT DOES IT MEAN?',55,955);
 ctx.fillStyle='#fff1cc';ctx.font='800 54px Sans';let line='',y=1045;
 for(const part of ('“'+example+'”').split(' ')){
  if(ctx.measureText(line+part).width>970){ctx.fillText(line,55,y);line='';y+=68}
  line+=part+' ';
 }
 ctx.fillText(line,55,y);ctx.font='bold 31px monospace';ctx.fillStyle='#8fd7c2';ctx.fillText('THE PSYCHOLOGY OF JAMAICANS   /   KYLE HECTOR',55,1290);
 const blob=await new Promise(resolve=>canvas.toBlob(resolve));if(!blob)throw Error();
 return new File([blob],slug+'.png',{type:'image/png'});
}
$('save').onclick=async()=>{
 try{const file=await card(),a=document.createElement('a');a.download=file.name;a.href=URL.createObjectURL(file);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);$('message').textContent='Card ready. The answer stays a secret.'}
 catch{$('message').textContent='Couldn’t create a card. Try sharing the question instead.'}
};
$('send').onclick=async()=>{
 const text='What does “'+cuts[current][1]+'” mean here? '+cuts[current][2];
 try{if(navigator.share)await navigator.share({title:'Slang of the Day',text});else{await navigator.clipboard.writeText(text);$('message').textContent='Question copied. The preview link stays private.'}}
 catch(e){if(e.name!=='AbortError')$('message').textContent=text}
};
deal();
