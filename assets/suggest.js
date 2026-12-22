(() => {
 'use strict';
 const $ = id => document.getElementById(id);
 const form = $('suggestion-form'), text = $('idea'), status = $('idea-status');
 const address = $('suggest-to').getAttribute('href');
 const topics = {feature:'New feature', improve:'Improve something', problem:'Report a problem'};
 const stage=$('stage-name'), work=$('work-link'), why=$('work-why');
 const creatorFields=$('creator-fields');
 const formLabel=id=>creatorFields.querySelector('label[for="'+id+'"]');
 const formats={
  '#creator':{
   title:'Recommend a creator',heading:'Recommend <em>a creator</em>',greeting:'Who mek yuh laugh?',
   href:'/comedy.html#behind-the-laugh',back:'Back to Behind the Laugh',
   scope:'Put yourself or another creator forward, even for a first skit. Open a private draft to Kyle, then decide whether to send it in your email app. This site saves and publishes nothing you enter.',
   legend:'About the creator',name:'Creator or stage name',link:'Public link to their work',
   prompt:'What makes it worth featuring?',example:'A moment, a character or the way they tell a story…'
  },
  '#artist':{
   title:'Recommend an artiste',heading:'Recommend <em>an artiste</em>',greeting:'Which tune mi fi play first?',
   href:'/culture.html#music-icons',back:'Back to Music icons',
   scope:'Tell me about an artiste, band or producer who deserves a feature. You can suggest your own music too.',
   legend:'About the music',name:'Artiste, band or producer',link:'Public link to the music (optional)',
   prompt:'Which tune should I hear first, and why?',example:'Name the song and tell me what to listen for…'
  }
 };
 // Keep the two unfinished drafts apart, in memory for this page only.
 const fields=[stage,work,why],drafts=new Map();
 let format=null;
 const original={
  heading:$('question').innerHTML, title:document.title, greeting:$('greeting').textContent,
  scope:document.querySelector('.ideas .scope').textContent,
  trail:document.querySelector('.ideas .eyebrow').innerHTML
 };
 function setTopic(){
  if(format) drafts.set(format,fields.map(f=>f.value));
  format=formats[location.hash];
  creatorFields.hidden=creatorFields.disabled=!format;
  $('idea-fields').hidden=$('idea-fields').disabled=!!format;
  document.title=format?format.title+' | Learn Jamaica':original.title;
  $('question').innerHTML=format?.heading||original.heading;
  $('greeting').textContent=format?.greeting||original.greeting;
  document.querySelector('.ideas .eyebrow').innerHTML=format?
   '<a href="'+format.href+'">'+format.back+'</a>':original.trail;
  document.querySelector('.ideas .scope').textContent=format?
   format.scope+(format===formats['#artist']?' Review the private draft and send it to Kyle in your email app. Nothing is posted here.':''):original.scope;
  if(format){
   fields.forEach((f,i)=>{f.value=drafts.get(format)?.[i]||''});
   creatorFields.querySelector('legend').textContent=format.legend;
   formLabel(stage.id).textContent=format.name;
   formLabel(work.id).textContent=format.link;
   formLabel(why.id).textContent=format.prompt;
   why.placeholder=format.example;
   work.required=format===formats['#creator'];
  }
  update();
 }
 addEventListener('hashchange',()=>{if(!location.hash||formats[location.hash])setTopic()});
 const motion = matchMedia('(prefers-reduced-motion: reduce)');
 function enableMotion(){
  $('idea-host').classList.toggle('moves',window.islandMotion?.current() !== false && !motion.matches);
 }
 enableMotion();
 addEventListener('arcademotion',enableMotion);
 addEventListener('lj-display',enableMotion);
 motion.addEventListener?.('change',enableMotion);
 function update(){
  $('word-limit').textContent = text.value.length + ' / 600';
  for(const input of [text,stage,work,why]) input.setCustomValidity('');
  $('copy-fallback')?.remove();
  status.hidden = true;
 }
 form.addEventListener('input',update);
 setTopic();
 function note(){
  if(!creatorFields.disabled){
   const name=stage.value.trim(),url=work.value.trim(),reason=why.value.trim();
   if(!name) stage.setCustomValidity('Please enter a name.');
   if(work.required||url){
    try{
     const parsed=new URL(url);
     if(!['https:','http:'].includes(parsed.protocol)||!parsed.hostname||parsed.username||parsed.password)
       throw new Error();
    }catch{work.setCustomValidity('Use a public link starting with https:// or http://.')}
   }
   if(reason.length<5) why.setCustomValidity('Tell us what stands out in at least five characters.');
   if(!form.reportValidity()) return;
   const body=[format.name,name,'',...(url?['Public work',url,'']:[]),format.prompt,reason].join('\n');
   return {subject:'Learn Jamaica · '+format.title,body};
  }
  const body = text.value.trim();
  if(body.length < 5) text.setCustomValidity('Please write at least five characters.');
  if(!form.reportValidity()) return;
  return {subject:'Learn Jamaica · ' + topics[form.elements.kind.value],body};
 }
 function show(message){
  status.textContent = message;
  status.hidden = false;
 }
 form.addEventListener('submit', event => {
  event.preventDefault();
  const draft = note();
  if(!draft) return;
  const link = address + '?subject=' + encodeURIComponent(draft.subject) + '&body=' + encodeURIComponent(draft.body.replace(/\r?\n/g,'\r\n'));
  if(link.length > 1900){
   show('Your note may be too long for an email link. Use Copy note and paste it into your email app.');
   return;
  }
  show('Finish sending in your email app. If it didn’t open, copy the note and use the address above.');
  location.href = link;
 });
 $('copy-idea').addEventListener('click', async () => {
  const draft = note();
  if(!draft) return;
  try {
   await navigator.clipboard.writeText(draft.subject + '\n\n' + draft.body);
   show('Note copied. Paste it into an email to Kyle when you’re ready.');
  } catch {
   if(creatorFields.disabled){
    text.focus();
    text.select();
   }else{
    $('copy-fallback')?.remove();
    const manual=document.createElement('textarea');
    manual.id='copy-fallback';
    manual.readOnly=true;
    manual.setAttribute('aria-label','Recommendation to copy');
    manual.value=draft.subject+'\n\n'+draft.body;
    form.append(manual);
    manual.focus();
    manual.select();
   }
   show('Your note is selected. Use Copy, then paste it into your email app.');
  }
 });
 $('send-idea').disabled = $('copy-idea').disabled = false;
})();
