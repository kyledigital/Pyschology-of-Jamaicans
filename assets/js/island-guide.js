(()=>{
 const pane=document.querySelector('#day-planner'),initial=pane.innerHTML;
 const spreads={
  local:['alive/assets/stall.svg','market.html','Market day · Compare 3 markets','Before you leave home','Make the money <em>stretch.</em>',[
   ['life-costs.html#food-ranking','Sort by basket cost','18 shops sampled'],
   ['life-costs.html#specialty-grocers','Find specialty groceries','By food range'],
   ['life-costs.html#fuel','Price a fill-up','Petrol & diesel'],
   ['market.html#list','Estimate the market bill','By weight']
  ]],
  island:['alive/assets/wetland.svg','alive/?view=wild','Wetland · Reef · Forest','Jamaica Alive','Get to know <em>your parish.</em>',[
   ['alive/?view=towns','Find local services','Parks to post offices'],
   ['alive/?view=roads','See road repairs','By parish'],
   ['alive/?view=density','Compare population','People per km²'],
   ['alive/?view=safety','Check crime figures','Rates & counts']
  ]]
 };
 document.querySelectorAll('[data-spread]').forEach(btn=>btn.onclick=()=>{
  if(btn.getAttribute('aria-pressed')==='true')return;
  document.querySelectorAll('[data-spread]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
  if(btn.dataset.spread==='visit'){pane.innerHTML=initial;return}
  const [art,url,caption,kicker,head,items]=spreads[btn.dataset.spread];
  pane.innerHTML=`<a class="day-cover" href="${url}"><img src="${art}" alt="" width="620" height="410"><span>${caption}</span></a>
   <div><p>${kicker}</p><h2>${head}</h2><nav aria-label="${btn.textContent}">${items.map(([href,title,note])=>`<a href="${href}">${title}<small>${note}</small></a>`).join('')}</nav></div>`;
 });
})();
