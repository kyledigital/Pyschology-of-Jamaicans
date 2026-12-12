// On-demand device reading. No microphone, autoplay or audio downloads.
(() => {
 const synth=window.speechSynthesis;
 if(!synth||!window.SpeechSynthesisUtterance)return;
 let current=null;
 function stop(){if(current){current.reset();current=null;synth.cancel()}}
 function add(selector,read,place='append'){
   const slot=document.querySelector(selector);if(!slot)return;
   const b=document.createElement('button');
   b.type='button';b.className='read-aloud';
   b.innerHTML='<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M3 9h4l6-5v16l-6-5H3zM16 8q4 4 0 8M19 5q7 7 0 14"/></svg><span>Listen</span>';
   const label=b.lastChild;
   const subject=selector==='.seat-heading'?'your selected constituency':slot.querySelector('h2,h3')?.textContent||slot.textContent;
   function reset(){
     label.textContent='Listen';
     b.setAttribute('aria-label','Listen to '+subject.trim());
     b.setAttribute('aria-pressed','false');
   }
   reset();
   b.addEventListener('click',()=>{
     const active=current?.b===b;
     stop();if(active)return;
     const text=read()
       .replace(/J\$([\d,.]*\d)\s*m\b/gi,'$1 million Jamaican dollars')
       .replace(/J\$([\d,.]*\d)/g,'$1 Jamaican dollars')
       .replace(/US\$([\d,.]*\d)/g,'$1 US dollars');
     const speech=new SpeechSynthesisUtterance(text);
     const voice=synth.getVoices().find(v=>v.lang==='en-JM')||synth.getVoices().find(v=>v.localService&&/^en/.test(v.lang));
     if(voice)speech.voice=voice;
     speech.lang=voice?.lang||'en-JM';speech.rate=.92;
     current={reset,b,speech};label.textContent='Stop';b.setAttribute('aria-pressed','true');b.setAttribute('aria-label','Stop reading '+subject.trim());
     speech.onend=()=>{if(current?.speech===speech){current=null;reset()}};
     speech.onerror=()=>{if(current?.speech===speech){current=null;reset();label.textContent='No audio'}};
     synth.speak(speech);
   });
   slot[place](b);
 }
 const read=sel=>sel.split(',').map(s=>document.querySelector(s)?.innerText||'').join('. ');
 add('.seat-heading',()=>read('#map-district-name')+'. Your member of Parliament is '+read('#member-name,#member-party')+'. In the 2025 election, '+read('#historic-winner,#map-facts'));
 add('.bench-title',()=>read('.bench-person h3')+' is Prime Minister. Mark Golding leads the Opposition. '+read('.bench article:first-child>p,.bench article:nth-child(2)>p,.bench-verdict p'));
 document.querySelectorAll('.policy-story').forEach(article=>add('#'+article.querySelector('h3').id,()=>article.querySelector('h3').innerText+'. '+(article.querySelector('.cash-widget')?.innerText||article.querySelector('.invoice')?.innerText||'')+'. '+article.querySelector('.policy-steps').innerText,'after'));
 document.addEventListener('click',e=>{if(!e.target.closest('.read-aloud'))stop()},true);
 document.addEventListener('input',stop);window.addEventListener('pagehide',stop);
})();
