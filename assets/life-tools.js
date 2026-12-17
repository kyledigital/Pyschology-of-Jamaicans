(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 function quiz(key,right,good,retry){
  const field=$(key+'-feedback'),buttons=[...document.querySelectorAll('[name="'+key+'"]')];
  const clear=()=>{window.YardReply?.clear();field.textContent='';buttons.forEach(b=>b.parentElement.classList.remove('correct','retry'))};
  buttons.forEach(b=>b.onchange=clear);
  $(key+'-check').onclick=()=>{
   const b=buttons.find(b=>b.checked);clear();
   if(!b){field.textContent='Choose an answer first.';return}
   const ok=b.value===right;b.parentElement.classList.add(ok?'correct':'retry');field.textContent=ok?good:retry;
   window.YardReply?.show(field,ok,'study');
  };
  $(key+'-reset').onclick=()=>{buttons.forEach(b=>b.checked=false);clear();buttons[0].focus({preventScroll:true})}
 }

 if ($('strength')){
 const topics={
  marketing:['Digital marketing','Write three posts for a fictional Jamaican business. Pick an audience, write a caption for each post and say how you would measure interest.'],
  organising:['Operations','Plan a one-week run-up to a community event. Give each job a deadline and an owner. Include a backup plan for rain.'],
  visual:['Visual communication','Lay out a one-page notice for a community service. Decide what people should see first and how to make it easy to read.'],
  helping:['Customer support','Write three replies to fictional customers. Answer a question, handle a complaint and explain when you would call in a supervisor.']
 };
 function challenge(){
  const select=$('strength'),[topic,body]=topics[select.value];
  $('practice-no').textContent='0'+(select.selectedIndex+1)+' / 04';
  $('challenge').innerHTML=`<h3>${topic}</h3><p>${body}</p>`;
  if(window.islandMotion?.current()&&!matchMedia('(prefers-reduced-motion: reduce)').matches)$('challenge').animate([{transform:'translateY(6px)',opacity:.6},{transform:'none',opacity:1}],{duration:180});
  $('brief-result').textContent='';
 }
 $('strength').onchange=challenge;challenge();
 const prompts={
  cafe:'A neighbourhood café has started serving breakfast on Saturdays.',
  market:'A community market is moving to the school grounds for one weekend.',
  library:'A parish library is starting a free after-school reading club.'
 };
 $('brief-make').onclick=()=>{
  const [topic,task]=topics[$('strength').value];
  $('brief-result').innerHTML=`<b>${topic} · fictional practice</b><p>${prompts[$('brief').value]} ${task}</p>Choose your audience, set a goal and draft one clear message. How would you check that people understood it? <a href="#work">Change strength</a>`
 };
 $('brief').onchange=()=>$('brief-result').textContent='';
 quiz('phish','verify','Good choice. The countdown and password request are warning signs. Check through a channel you trust.','Try again. Never send a password by message. Use a contact you trust to check the request.');

 }
 if ($('risk-check')){
 quiz('risk','95','Correct. J$50 falls to J$40 and the other J$50 rises to J$55. Together they make J$95. Splitting the risk still leaves a J$5 loss.','Try again. Work out the change on each J$50 separately, then add the two new amounts.');
 $('loan-reveal').onclick=e=>{
  const b=e.currentTarget,open=b.getAttribute('aria-expanded')==='false';
  b.setAttribute('aria-expanded',String(open));b.textContent=open?'Hide comparison':'Compare 12 and 24 months';
  $('loan-result').innerHTML=open?'<div class="term">12 months <b>J$10,000 / month</b></div><div class="term">24 months <b>J$5,000 / month</b></div><p>Both total J$120,000 here. Interest or fees can change the total. <a href="family.html#car-tool">Compare car loans</a></p>':''
 };

 }
})();