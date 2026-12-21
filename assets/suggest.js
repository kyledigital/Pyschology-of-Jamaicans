(() => {
 'use strict';
 const $ = id => document.getElementById(id);
 const form = $('suggestion-form'), text = $('idea'), status = $('idea-status');
 const address = $('suggest-to').getAttribute('href');
 const topics = {feature:'New feature', improve:'Improve something', problem:'Report a problem'};
 const stage=$('stage-name'), work=$('work-link'), why=$('work-why');
 const creatorFields=$('creator-fields');
 const original={
  heading:$('question').innerHTML, title:document.title, greeting:$('greeting').textContent,
  scope:document.querySelector('.ideas .scope').textContent,
  trail:document.querySelector('.ideas .eyebrow').innerHTML
 };
 function setTopic(){
  const creator=location.hash==='#creator';
  creatorFields.hidden=creatorFields.disabled=!creator;
  $('idea-fields').hidden=$('idea-fields').disabled=creator;
  document.title=creator?'Recommend a creator | Learn Jamaica':original.title;
  $('question').innerHTML=creator?'Recommend <em>a creator</em>':original.heading;
  $('greeting').textContent=creator?'Who mek yuh laugh?':original.greeting;
  document.querySelector('.ideas .eyebrow').innerHTML=creator?
   '<a href="/comedy.html#behind-the-laugh">Back to Behind the Laugh</a>':original.trail;
  document.querySelector('.ideas .scope').textContent=creator?
   'Put yourself or another creator forward, even for a first skit. Open a private draft to Kyle, then decide whether to send it in your email app. This site saves and publishes nothing you enter.':original.scope;
  update();
 }
 addEventListener('hashchange',()=>{if(!location.hash||location.hash==='#creator')setTopic()});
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
   if(!name) stage.setCustomValidity('Enter a creator or stage name.');
   try{
    const parsed=new URL(url);
    if(!['https:','http:'].includes(parsed.protocol)||!parsed.hostname||parsed.username||parsed.password)
      throw new Error();
   }catch{work.setCustomValidity('Use a public link starting with https:// or http://.')}
   if(reason.length<5) why.setCustomValidity('Tell us what stands out in at least five characters.');
   if(!form.reportValidity()) return;
   const body=['Creator or stage name',name,'','Public work',url,'','Why it stands out',reason].join('\n');
   return {subject:'Learn Jamaica · Recommend a creator',body};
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
