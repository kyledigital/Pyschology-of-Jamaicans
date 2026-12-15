// Rotating editorial prompts. The calendar chooses a prompt, never the date of a historical event.
(()=>{
 const daily=[
 ['Sunday','One pot, many journeys','Which ingredients go into Sunday rice and peas?','Build a pot','one-table.html','assets/table/plate.webp'],
 ['Monday','How do you send a message across the hills?','Discover the abeng in Moore Town’s Maroon tradition.','Explore the abeng','roots.html#case-horn','assets/table/moore.webp'],
 ['Tuesday','What did you call your favourite marble?','Step into the schoolyard. Five flicks, solo or with a friend.','Play marbles','yard-time.html?game=marbles','assets/roots/artwork/ring.webp'],
 ['Wednesday','Got it in writing?','Two neighbours agree on a price. They remember two different deals.','Try the dilemma','yard-time.html?game=receipt','assets/roots/artwork/estimate.webp'],
 ['Thursday','When did London turn up the bass?','Follow a Jamaican sound across the Atlantic.','Trace the sound','roots.html#time-bass','assets/selector/cover.jpg'],
 ['Friday','A little movie night','Try a round of Jamaican cinema trivia.','Play film trivia','jamaican.html#film','assets/images/yard/camera.jpg'],
 ['Saturday','What do you put on a griddle?','Look for clues in St Catherine.','Open the museum','roots.html#objects','assets/roots/artwork/cook.webp']
 ];
 const now=new Date(),weekday=new Intl.DateTimeFormat('en-JM',{timeZone:'America/Jamaica',weekday:'long'}).format(now);
 const day=daily.findIndex(r=>r[0]===weekday),first=Math.max(0,day);
 const $=id=>document.getElementById(id);
 let i=first;
 function show(){
  const [name,title,copy,action,href,img]=daily[i];
  $('yard-feature').innerHTML=`<img src="${img}" width="150" height="113" loading="lazy" alt=""><div><small>${i===first?'Today in Jamaica':'This week'} · ${name} pick</small><b>${title}</b><span>${copy}</span><strong>${action}</strong></div>`;
  $('yard-feature').href=href;
 }
 $('more-picks').onclick=()=>{i=(i+1)%daily.length;show()};show();
})();
