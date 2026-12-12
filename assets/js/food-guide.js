(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const produce=window.MARKET_PRICES;
 const presets={soup:{16:1,48:2,68:2},breakfast:{13:2,25:3,46:1,63:1},fruit:{44:3,67:4},empty:{}};
 let cart={...presets.soup},unit='kg';
 const money=n=>Math.round(n).toLocaleString('en-US');
 const interval=([lo,hi])=>money(lo)+(Math.round(lo)===Math.round(hi)?'':'–'+money(hi));
 const weight=q=>unit==='kg'?q*.25+' kg':(q*.25/.45359237).toFixed(2)+' lb';
 const menu=produce.map(([name,id])=>`<option value="${id}">${name}</option>`);
 $('rates').innerHTML=produce.map(([name,id,...ps])=>`<tr><th scope="row">${name}</th>${ps.map(pair=>'<td>'+(pair?interval(pair):'No quote')+'</td>').join('')}</tr>`).join('');
 function show(focus){
  const items=produce.filter(([,id])=>cart[id]>0);
  $('food-list').innerHTML=items.map(([name,id])=>`<div class="weight"><b>${name}</b><button id="down${id}" data-id="${id}" data-inc="-1" aria-label="Less ${name}">−</button><span>${weight(cart[id])}</span><button id="up${id}" data-id="${id}" data-inc="1" aria-label="More ${name}" ${cart[id]>=80?'disabled':''}>+</button></div>`).join('')||'<p>Add something below or choose a list above.</p>';
  $('ingredients').innerHTML='<option value="">Choose an item…</option>'+menu.filter((_,i)=>!cart[produce[i][1]]).join('');
  $('ingredients').disabled=items.length===produce.length;
  $('instruction').textContent='Each tap changes the weight by '+(unit==='kg'?'0.25 kg.':'about 0.55 lb. Totals use the unrounded weights.')+' Reduce to zero to remove.';
  if(focus)($(focus)||$('ingredients')).focus({preventScroll:true});
  const rows=['Papine','Coronation','Cross Roads'].map((market,j)=>{
   let low=0,high=0,missing=[];
   for(const [name,id,...prices] of items){
    const p=prices[j];
    if(!p)missing.push(name);
    else{low+=cart[id]*.25*p[0];high+=cart[id]*.25*p[1]}
   }
   return {market,low,high,missing};
  });
  const max=Math.max(...rows.map(x=>x.missing.length?0:x.high),1);
  $('market-totals').innerHTML=items.length?rows.map(({market,low,high,missing})=>`<div class="fg-price"><span>${market}</span>${missing.length?'<b>Incomplete</b><small>No quote for '+missing.join(', ')+'</small>':`<strong>J$${interval([low,high])}</strong><div><i style="width:${high*100/max}%;--min:${low*100/high}%"></i></div>`}</div>`).join(''):'<p>Choose some produce to see prices.</p>';
 }
 $('ingredients').onchange=e=>{if(e.target.value){cart[e.target.value]=1;show('up'+e.target.value)}};
 $('food-list').onclick=e=>{const b=e.target.closest('button');if(!b)return;const id=b.dataset.id;cart[id]+=Number(b.dataset.inc);show(cart[id]===80?'down'+id:b.id)};
 $('presets').onclick=e=>{if(e.target.dataset.set){cart={...presets[e.target.dataset.set]};show()}};
 $('units').onclick=e=>{
  if(!e.target.dataset.weight)return;
  unit=e.target.dataset.weight;for(const b of $('units').children)b.setAttribute('aria-pressed',String(b.dataset.weight===unit));show();
 };
 show();
 const summer='https://www.visitjamaica.com/blog/post/10-reasons-jamaica-is-the-summer-destination-for-foodies/';
 const tree='https://www.forestry.gov.jm/itemDetails?prodID=';
 const fruits=[
 ['Star fruit','starfruit',10,1,tree+'Star_Fruit+%28Carambola%29'],
 ['Otaheite apple','apple',4,8,tree+'Apple+%28Otaheite%29'],
 ['Mango','mango',5,8,summer],
 ['Cashew apple','cashew',6,12,tree+'Cashew'],
 ['June plum','plum',9,1,'https://www.forestry.gov.jm/resourcedocs/june_plum-tree-seedling-profile.pdf#page=2'],
 ['Soursop','soursop',1,12,'https://www.forestry.gov.jm/resourcedocs/soursop-tree-seedling-profile.pdf#page=2']
 ];
 const names='January February March April May June July August September October November December'.split(' ');
 const months=names.map((n,i)=>i+1);
 const inSeason=(a,b,m)=>a<=b?m>=a&&m<=b:m>=a||m<=b;
 $('month').innerHTML=names.map((m,i)=>`<option value="${i+1}">${m}</option>`).join('');
 $('month').value=new Intl.DateTimeFormat('en-US',{month:'numeric',timeZone:'America/Jamaica'}).format(new Date());
 function season(){
  const m=Number($('month').value);
  $('fruit-art').innerHTML=fruits.filter(([,id,a,b])=>inSeason(a,b,m)).map(([name,id])=>`<figure><img width="112" height="112" alt="" src="alive/assets/${id}.svg"><figcaption>${name}</figcaption></figure>`).join('');
  $('fruit-grid').innerHTML='<div aria-hidden="true"><b></b>'+names.map(n=>'<span>'+n[0]+'</span>').join('')+'</div>'+fruits.map(([name,id,a,b,url])=>`<div><a href="${url}">${name}<small>${a===1&&b===12?'Year round':names[a-1].slice(0,3)+'–'+names[b-1].slice(0,3)}</small></a>${months.map(i=>`<span aria-hidden="true" class="${inSeason(a,b,i)?'bearing':''} ${m===i?'selected':''}"></span>`).join('')}</div>`).join('');
 }
 season();$('month').onchange=season;
 const meals='https://www.visitjamaica.com/discover-jamaica/cuisine/iconic-meals/',south='https://www.visitjamaica.com/resort-areas/south-coast/where-to-eat/';
 const picks=[
 ['Mandeville','OMG Restaurant and Coffee Bar','Oxtail','A slow-cooked favourite. Ask about the jerk chicken or callaloo lasagne if you’re sharing.',south,'mandeville',['Jerk','Vegetarian']],
 ['Kingston','Moby Dick','Ackee and saltfish','Start on Harbour Street with Jamaica’s national dish. Come back for curry goat.',summer,'kingston',['Curry goat'],meals],
 ['Spur Tree Hill','Claudette’s Top Class','Curry goat','On the Manchester road, try tender curried goat with white rice.',meals],
 ['Middle Quarters','Roadside shrimp stalls','Pepper shrimp','In St. Elizabeth, look for vendors with small bags of bright red shrimp. Expect plenty of heat.',south],
 ['Ocho Rios','Miss T’s Kitchen','Oxtail','Try oxtail here, or ask about jerk chicken and curry goat.',meals,'ocho-rios',['Jerk','Curry goat'],'https://www.visitjamaica.com/resort-areas/ocho-rios/where-to-eat/'],
 ['Boston Bay','Boston Bay jerk stands','Jerk','Follow the scent of wood smoke in Portland. Ask what’s just come off the fire.','https://www.visitjamaica.com/discover-jamaica/cuisine/jamaican-food/'],
 ['Montego Bay','Scotchies','Jerk','Try the jerk with roast breadfruit or festival, a slightly sweet fried dumpling.','https://www.visitjamaica.com/blog/post/48-hours-in-montego-bay/','harmony'],
 ['Treasure Beach','Smurf’s Cafe','Ackee and saltfish','A south-coast breakfast stop. Leave time to sit down over ackee and saltfish.',summer],
 ['Negril','The Pushcart','Escoveitch fish','Look for fish with tangy pickled vegetables. Ask about the ackee-stuffed patties too.',summer,'negril'],
 ['Port Antonio','Woody’s Low Bridge Place','Jerk','Look for the house jerk seasoning and ask which Jamaican plates are on today.',summer,'port-antonio']
 ];
 const dishSet=[...new Set(picks.flatMap(p=>[p[2],...(p[6]||[])]))].sort();
 const opts=(choices,key)=>choices.map(n=>`<option value="${key}${n}">${n}</option>`).join('');
 $('flavour').innerHTML='<option value="">All food stops</option><optgroup label="By dish">'+opts(dishSet,'d')+'</optgroup><optgroup label="By area">'+opts(picks.map(p=>p[0]).sort(),'a')+'</optgroup>';
 function filter(){
  const k=$('flavour').value;
  const list=picks.filter(p=>!k||k==='a'+p[0]||[p[2],...(p[6]||[])].some(d=>'d'+d===k));
  $('restaurant-count').textContent=list.length+(list.length===1?' stop':' stops')+' in this guide';
  $('restaurants').innerHTML=list.map(([area,name,dish,txt,url,tid,others,more])=>`<article><div><span class="fg-note">${area}</span><h3>${name}</h3></div><p><b>${k.startsWith('d')?k.slice(1):dish}.</b> ${txt}</p><div><a href="${url}">Visit Jamaica</a>${more?'<a href="'+more+'">More dishes</a>':''}${tid?'<a href="alive/?view=towns&amp;town='+tid+'">Town guide</a>'+(['kingston','negril','harmony'].includes(tid)?'<a href="events.html?town='+encodeURIComponent(area)+'">What’s on</a>':''):''}</div></article>`).join('');
 }
 const area=new URLSearchParams(location.search).get('town');
 const chosen=area&&picks.find(p=>p[5]===area);
 if(chosen)$('flavour').value='a'+chosen[0];
 filter();$('flavour').onchange=filter;
})();
