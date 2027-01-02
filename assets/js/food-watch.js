// Price histories stay separate from the August example and from the visitor's basket.
window.FoodWatch=(()=>{
  const $=id=>document.getElementById(id);
  const fallback={date:'2026-12-17',buy:{USD:157.7079,CAD:108.8093,GBP:199.3735,EUR:168.2949}};
  const dates=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  const date=s=>s?dates.format(new Date(s+'T00:00:00Z')):'unavailable';
  const within=(day,n)=>day&&Date.now()-Date.parse(day+'T05:00:00Z')<(n+1)*86400000;
  const span=r=>r.start?Number(r.start.slice(-2))+'–'+date(r.end):date(r.end);
  const CAC='https://www.cac.gov.jm/portal/index.php/special-features/publications/category/21-consumer-alert';
  const urlFor=s=>CAC+'?download='+encodeURIComponent(s.pdf)+'#page=1';
  // A listing key identifies a store. A product code identifies the exact comparable pack.
  const outlets=new Map([
    ['somo-oats',['oats400','So-Mo Company','https://www.croftshillsomo.com/product-page/foska-oats-400g']],
    ['jos-oats',['oats400','Jamaica Online Shop','https://jamaicaonlineshop.com/product/foska-oats-400g']]
  ]);
  const identity=(key,r)=>outlets.get(key)||[key,'B&D Grocery','https://bdgroceryja.com/products/'+r.id+'/'];
  const load=async()=>{
    const cancel=new AbortController(),timer=setTimeout(()=>cancel.abort(),4200);
    try{
      const res=await fetch('/assets/food-daily.json',{cache:'no-cache',signal:cancel.signal});
      if(!res.ok)throw Error();
      const d=await res.json();
      if(d.version!==1 || !Array.isArray(d.reports)|| !d.reports.length || !d.checks?.reports || !d.checks?.online || !d.online)throw Error();
      if(!d.reports.every(r=>r?.shops&&/^\d+:[a-z0-9-]+$/.test(r.pdf)&&[r.start,r.end].every(t=>/^\d{4}-\d{2}-\d{2}$/.test(t)&&Number.isFinite(Date.parse(t)))&&
        Object.values(r.shops).every(prices=>prices&&Object.values(prices).every(a=>Array.isArray(a)&&Number.isSafeInteger(a[0])&&a[0]>0))))throw Error();
      if(!Object.entries(d.online).every(([key,r])=>r&&(outlets.has(key)?r.id==='foska-oats-400g':/^[0-9a-f-]{36}$/.test(r.id))&&Array.isArray(r.history)&&r.history.every(h=>Array.isArray(h)&&Number.isFinite(Date.parse(h[0])))))throw Error();
      if(!d.checks.fx?.checked || !d.fx?.date || !Number.isFinite(Date.parse(d.fx.date)) || Date.parse(d.fx.date)>Date.now()+86400000 ||
        !Object.keys(fallback.buy).every(k=>Number.isFinite(d.fx.buy?.[k])&&d.fx.buy[k]>10&&d.fx.buy[k]<1000))d.fx=null;
      return d;
    }catch{return null}finally{clearTimeout(timer)}
  };
  // id, aisle, illustration, name, brand, pack. Never merge varieties by name alone.
  const products={
    best:[4,'chicken','Whole chicken · Grade A frozen','Best Dressed','1 kg'],
    cb:[4,'chicken','Whole chicken · Grade A frozen','CB','1 kg'],
    sardines:[5,'sardines','Sardines in vegetable oil','Grace','106 g'],
    lider:[8,'food-oil','Vegetable oil','Lider','500 mL'],
    milk:[6,'food-milk','Enriched milk powder','Lasco','80 g'],
    bread:[7,'bread','White sliced hard dough bread','National','2 lb'],
    wheat:[7,'bread','Wheat sliced hard dough bread','National','2 lb'],
    crackers:[7,'food-crackers','Water crackers','National','336 g'],
    excel:[7,'food-crackers','Water crackers','Excelsior','336 g'],
    betty:[6,'condensed','Sweetened condensed milk','Betty','395 g'],
    serge:[6,'condensed','Sweetened condensed milk','Serge','385 g'],
    long:[0,'rice','Long grain rice','Grace','800 g'],
    flour:[0,'flour','Counter flour','JF Mills','1 kg'],
    gold:[0,'flour','Counter flour','Gold Seal','1 kg'],
    wata:[9,'food-water','Drinking water','Wata','600 mL'],
    peak:[9,'food-water','Drinking water','Catherine’s Peak','500 mL'],
    dark:[8,'sugar','Dark sugar','Jamaica Gold','1 kg'],
    worthy:[8,'sugar','Dark sugar','Worthy Park Estate','1 kg'],
    chef:[8,'food-oil','Vegetable oil','Chef','500 mL'],
    classic:[5,'food-fish','Mackerel Classic','Grace','155 g'],
    mackerel:[5,'food-fish','Mackerel in tomato sauce','Grace','155 g'],
    brunswick:[5,'food-fish','Mackerel in tomato sauce','Brunswick','155 g'],
    corned:[1,'beef-tin','Corned beef','Eve','340 g'],
    lascoBeef:[1,'beef-tin','Corned beef','Lasco','340 g'],
    vienna:[1,'vienna','Chicken Vienna sausages','Eve','140 g'],
    lasco:[1,'baked','Baked beans','Lasco','400 g'],
    kendel:[1,'baked','Baked beans','Kendel','400 g'],
    butter:[1,'butter','Butter beans','Grace','300 g'],
    broad:[1,'broad','Broad beans','Kendel','400 g'],
    ketchup:[14,'ketchup','Tomato ketchup','Grace','385 g'],
    oats400:[11,'foska','Oats','Foska','400 g'],
    oats225:[11,'foska','Oats','Foska','225 g']
  };
  const info=id=>{
    const [group,art,name,brand,size]=products[id];
    return {group,art,name,brand,size,label:brand+' · '+size};
  };
  const ok=(id,amount)=>Object.hasOwn(products,id)&&Number.isSafeInteger(amount)&&amount>0;
  function online(d){
    const list=[];
    for(const [key,r] of Object.entries(d?.online||{})){
      const [id,store,url]=identity(key,r);
      const h=r.history, price=h.at(-1)?.[1];
      if(!ok(id,price)||!r.ok||!within(r.checked,3)||h.at(-1)[0]!==r.checked)continue;
      list.push({...info(id),code:id,store,day:date(r.checked),fixed:price,url,type:'checked'});
    }
    return list;
  }
  const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n};
  const link=(title,url)=>{const a=el('a',title);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a};
  const direction=d=>d==null?'first':d>0?'up':d<0?'down':'same';
  function rows(d,retail,idx){
    const items=[];
    function push(id,shop,history,canAdd){
      const current=history.at(-1),prior=history.at(-2);
      const delta=prior?current.price-prior.price:null;
      items.push({id,shop,history,current,prior,delta,trend:direction(delta),canAdd,...info(id)});
    }
    if(retail){
      for(const [key,r] of Object.entries(d.online)){
        const [id,store,url]=identity(key,r);
        const h=r.history.filter(([,v])=>ok(id,v)).map(([end,price])=>({end,price,url}));
        if(h.length){
          push(id,store,h,!!(r.ok&&r.history.at(-1)[1]&&within(r.checked,3)));
          if(!items.at(-1).canAdd)items.at(-1).saved=true;
        }
      }
    }else{
      const round=d.reports[idx];
      for(const [shop,byProduct] of Object.entries(round.shops)){
        for(const [id,[amount]] of Object.entries(byProduct)){
          if(!ok(id,amount))continue;
          const history=[];
          for(const s of d.reports.slice(0,idx+1)){
            const price=s.shops[shop]?.[id];
            if(ok(id,price?.[0]))history.push({price:price[0],special:price[1],start:s.start,end:s.end,url:urlFor(s)});
          }
          push(id,shop,history,idx===d.reports.length-1);
        }
      }
    }
    return items;
  }
  const setOptions=(select,all,pairs,choice)=>{
    select.replaceChildren(...(all?[new Option(all,'')]:[]),...pairs.map(([key,label])=>new Option(label,key)));
    if(pairs.some(([key])=>key===choice))select.value=choice;
  };
  function mount(d,{both,money,jmd,artwork,add,returnToShelf}){
    const panel=$('price-changes'),datesBox=$('watch-round'),item=$('watch-item'),shop=$('watch-shop');
    let retail=false,limit=8,filter='',list=[];
    const recent=(d?.reports?.length||1)-1;
    function show(active){
      for(const id of ['food-aisles','food-ranking'])$(id).hidden=active;
      for(const section of document.querySelectorAll('#food-shop .shop-tools,#food-shop .food-market'))section.hidden=active;
      panel.hidden=!active;
      $('changes-tab').setAttribute('aria-pressed',String(active));$('shelf-tab').setAttribute('aria-pressed',String(!active));
      if(active&&d)paint();
    }
    function pricesFor(id,fromOnline){
      if(!d||!id)return false;
      return fromOnline?Object.entries(d.online).some(([key,r])=>identity(key,r)[0]===id&&r.history?.length):d.reports.some(r=>Object.values(r.shops).some(o=>o[id]));
    }
    function open(id,fromOnline=false){
      if(!pricesFor(id,fromOnline))return;
      let ix=recent;
      if(!fromOnline)while(ix>0&&!Object.values(d.reports[ix].shops).some(o=>o[id]))ix--;
      choose(fromOnline,ix,id);
      show(true);$('changes-tab').focus({preventScroll:true});
      $('food-mode').scrollIntoView({block:'start'});
    }
    function choose(isOnline,idx=recent,id=''){
      retail=isOnline;filter='';limit=8;list=rows(d,retail,idx);
      $('report-view').setAttribute('aria-pressed',String(!retail));
      $('retail-view').setAttribute('aria-pressed',String(retail));
      $('watch-round-label').hidden=retail;
      $('compare-oats').hidden=!retail||list.filter(r=>r.id==='oats400').length<2;
      $('compare-oats').onclick=()=>{choose(true,recent,'oats400');item.focus({preventScroll:true})};
      datesBox.value=idx;
      const idList=[...new Set(list.map(row=>row.id))].map(key=>{
        const p=info(key);return [key,p.name+' · '+p.label];
      }).sort((a,b)=>a[1].localeCompare(b[1]));
      setOptions(item,'All products',idList,id);
      setOptions(shop,'All branches',[...new Set(list.map(row=>row.shop))].sort().map(n=>[n,n]),'');
      paint();
    }
    function renderRow(r){
      const card=el('article',null,'check-card '+r.trend);
      const details=el('details'),button=el('summary');
      const copy=el('span',null,'check-product');
      copy.append(el('b',r.name),el('span',r.label),el('small',r.shop+(retail&&r.prior?' · '+span(r.current):'')+(r.current.special?' · Special':'')+(r.saved?' · Last known only':'')));
      const outcome=el('span',null,'check-cost');
      const tag=r.trend==='first'?'First check':r.trend==='same'?'Unchanged':(r.delta>0?'Up ':'Down ')+jmd(Math.abs(r.delta));
      outcome.append(el('b',money(r.current.price)),el('strong',tag));
      if(money(r.current.price)!==jmd(r.current.price))outcome.insertBefore(el('small',jmd(r.current.price)),outcome.lastChild);
      const before=el('span',r.prior?'Was '+jmd(r.prior.price)+' · '+span(r.prior)+(r.prior.special?' · Special':''):retail?'Checked '+span(r.current):'No earlier match here','check-before');
      const more=el('span','Price history','check-history');
      button.append(artwork(r.art,r.size),copy,outcome,before,more);
      const content=el('div',null,'check-content');
      details.append(button,content);
      details.ontoggle=()=>{
        if(!details.open||content.childElementCount)return;
        const h=r.history.slice(-12);
        content.append(el('b',r.shop),el('p',retail?'Online checks · JMD. Up to 12 most recent checks.':'CAC survey dates · JMD. Only matching packs at this branch.'));
        const max=Math.max(...h.map(q=>q.price));
        for(const q of h){
          const line=el('div',null,'history-line'),track=el('div'),bar=el('i');
          bar.style.width=(q.price/max*100)+'%';track.append(bar);track.setAttribute('aria-hidden','true');
          line.append(link(span(q),q.url),track,el('b',jmd(q.price)+(q.special?' · special':'')));
          content.append(line);
        }
        if(r.prior)content.append(el('p',r.delta===0?'Same JMD price on both dates.':(100*Math.abs(r.delta)/r.prior.price).toFixed(2)+'% '+(r.delta>0?'higher':'lower')+' than the previous matching check.'));
        else content.append(el('p','One price so far. A second check is needed to show a change.'));
        if(r.canAdd){
          const pick=el('button','Add at '+both(r.current.price),'watch-add');
          pick.onclick=()=>{add(r);pick.textContent='Added to basket';pick.disabled=true};
          content.append(pick);
        }else if(retail)content.append(el('p','Last recorded price only. Could not confirm a recent listing.'));
      };
      card.append(details);return card;
    }
    function paint(){
      if(!d)return;
      const idx=Number(datesBox.value),round=d.reports[idx];
      const data=list.filter(r=>(!item.value||r.id===item.value)&&(!shop.value||shop.value===r.shop));
      const counts={up:0,down:0,same:0,first:0};
      data.forEach(r=>counts[r.trend]++);
      const paired=data.length-counts.first;
      const status=d.checks[retail?'online':'reports'];
      const selected=item.value?info(item.value):null;
      $('watch-art').replaceChildren(artwork(selected?.art||'basket'));
      $('watch-date').textContent=retail?'Public online listings':'CAC · '+span(round);
      $('watch-title').textContent=selected?selected.name:retail?'Online prices':'What went up or down?';
      $('watch-sub').textContent=paired?paired+' matched '+(paired===1?'price':'prices')+' · Same pack, same shop. Each change uses the previous available date.':data.length?'First prices only. We need a second match to show a change.':'No listed pack matches this shop.';
      const track=$('mix-track'),toggles=$('mix-numbers');track.replaceChildren();toggles.replaceChildren();
      track.hidden=!data.length;
      for(const [key,title] of [['down','Down'],['same','Same'],['up','Up'],['first','First']]){
        const seg=el('i',null,key);seg.style.flex=counts[key]+' 1 0%';track.append(seg);
        const b=el('button',null,key);b.append(el('strong',counts[key]),el('span',title));
        b.disabled=!counts[key];b.setAttribute('aria-pressed',String(key===filter));
        b.onclick=()=>{filter=filter===key?'':key;limit=8;paint();toggles.querySelector('.'+key).focus({preventScroll:true})};
        toggles.append(b);
      }
      const comparison=$('same-pack');
      const shown=data.filter(r=>!filter||r.trend===filter);
      const comparable=shown.filter(r=>!r.saved);
      comparison.hidden=!selected||comparable.length<2||new Set(comparable.map(r=>r.current.end)).size!==1;
      comparison.replaceChildren();
      if(!comparison.hidden){
        const max=Math.max(...comparable.map(r=>r.current.price));
        comparison.append(el('b',selected.label+' · '+span(comparable[0].current)));
        const ranked=comparable.sort((a,b)=>a.current.price-b.current.price);
        for(const r of ranked){
          const row=el('div',null,'history-line'),track=el('div'),bar=el('i');
          bar.style.width=100*r.current.price/max+'%';
          track.setAttribute('aria-hidden','true');track.append(bar);
          row.append(el('span',r.shop+(r.current.special?' · Special':'')),track,el('b',money(r.current.price)));
          comparison.append(row);
        }
        comparison.append(el('p',both(max-ranked[0].current.price)+' difference across '+ranked.length+' listings for this pack.'+(retail?' Before delivery and order discounts.':'')));
      }
      const priority={down:0,up:1,same:2,first:3};
      shown.sort((a,b)=>item.value?a.current.price-b.current.price:priority[a.trend]-priority[b.trend]||a.name.localeCompare(b.name)||a.shop.localeCompare(b.shop));
      $('watch-count').textContent=shown.length+' '+(shown.length===1?'price':'prices')+(filter?' · '+({down:'Down',up:'Up',first:'First check',same:'Unchanged'}[filter]):'');
      const last=status.ok?status.checked:status.attempt;
      $('watch-note').textContent=(!status.ok?'Check incomplete · ':!within(last,1)?'Last saved · ':'')+(retail?'Online check ':'Survey list checked ')+date(last)+'. Changes use J$, independent of exchange rates.';
      const cards=$('watch-rows');
      cards.replaceChildren(...shown.slice(0,limit).map(renderRow));
      if(!shown.length)cards.append(el('p','No matches. Clear filters to see other shops and sizes.'));
      const next=$('more-changes');next.hidden=shown.length<=limit;next.textContent='Show '+Math.min(8,shown.length-limit)+' more';
      next.onclick=()=>{const i=limit;limit+=8;paint();cards.children[i]?.querySelector('summary')?.focus()};
      const source=$('watch-sources');
      source.replaceChildren(el('p',retail?'We check selected public listings by product code, pack and currency. Dates show when we saw each listing. Stock, fees and checkout prices may differ.':'These are selected Consumer Affairs Commission surveys. Branches and products change across reports. First means no earlier match in this sample. An empty cell is not a zero price. Different dates may be months apart.'));
      if(!retail)for(const report of [...d.reports].slice(0,idx+1).reverse())source.append(link('CAC · '+span(report),urlFor(report)));
      else for(const r of list)source.append(link(r.shop+' · '+r.name+' · '+r.size,r.current.url));
    }
    $('shelf-tab').onclick=()=>show(false);
    $('changes-tab').onclick=()=>show(true);
    $('return-shelf').onclick=()=>{show(false);returnToShelf()};
    $('watch-unavailable').hidden=!!d;$('watch-ready').hidden=!d;
    document.querySelector('.watch-source').hidden=!d;
    if(d){
      setOptions(datesBox,'',d.reports.map((r,i)=>[i,span(r)]).reverse(),recent);
      $('report-view').onclick=()=>choose(false);
      $('retail-view').onclick=()=>choose(true);
      item.onchange=shop.onchange=()=>{filter='';limit=8;paint()};
      $('watch-clear').onclick=()=>choose(retail,Number(datesBox.value));
      datesBox.onchange=()=>choose(false,Number(datesBox.value),item.value);
      choose(false);
    }
    return {show,pricesFor,open,paint:()=>{if(!panel.hidden)paint()}};
  }
  function movement(d,today){
    const last=d?.checks?.online?.checked;
    if(!last||!d.checks.online.ok||last>today||!within(last,1))return null;
    const paired=rows(d,true).filter(r=>r.canAdd&&r.prior&&r.current.end===last&&r.prior.end<last);
    if(!paired.length)return null;
    const count=key=>paired.filter(r=>r.trend===key).length;
    return {up:count('up'),down:count('down'),same:count('same'),date:date(last)};
  }
  return {ready:load(),fallback,online,mount,date,span,within,movement};
})();
