(() => {
 'use strict';
 const $ = id => document.getElementById(id);
 const form = $('suggestion-form'), text = $('idea'), status = $('idea-status');
 const address = $('suggest-to').getAttribute('href');
 const topics = {feature:'New feature', improve:'Improve something', problem:'Report a problem'};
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
  text.setCustomValidity('');
  status.hidden = true;
 }
 form.addEventListener('input',update);
 update();
 function note(){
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
   text.focus();
   text.select();
   show('Your idea is selected. Use Copy, then paste it into your email app.');
  }
 });
 $('send-idea').disabled = $('copy-idea').disabled = false;
})();
