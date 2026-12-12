// CAC, Survey of Grocery Items, 3–4 August 2026, in PDF column order.
// Prices in J$ cents. null = no comparable price for this exact product.
(() => {
  const root=document.getElementById('food-shop');
  if(!root)return;
  const one=s=>root.querySelector(s);
  const shops=[
    ['Shoppers Fair','Harbour View'],['Hi-Lo','Cross Roads'],['aFresh MarketPlace','New Kingston'],
    ['Fresh Approach','New Kingston'],['Hi-Lo','Manor Park Plaza'],['Master Mac','Stony Hill'],
    ['Lee’s Food Fair','Red Hills Road'],['Shoppers Delite','Meadowbrook'],['Super Valu','Havendale'],
    ['Aeon','Annotto Bay'],['Better & Better','Annotto Bay'],['Giant Family Mart','Port Maria'],
    ['Super Plus','Four Paths'],['Lavender','Frankfield'],['Worwo Convenient','Lionel Town'],
    ['Floyd’s','May Pen'],['JRs Bargain World','May Pen'],['Shoppers Fair','May Pen']
  ];
  const areaOf = i=>i<9?'Corporate Area':i<12?'St. Mary':'Clarendon';
  const stores=shops.map(pair=>pair.join(', '));
  const goods=[
    ['Bread','National · 2 lb','White sliced hard dough loaf','bread',
      [null,56000,56000,56000,56000,56000,56000,56000,56000, 56000,56000,56000,58000,58000,null,58000,58000,58000],1],
    ['Milk powder','Lasco · 80 g','Enriched milk powder','food-milk',
      [22120,23914,22120,null,23914,22297,21459,22297,22120, null,21000,21000,23000,22000,20125,22000,22129,null],1],
    ['Crackers','National · 336 g','Water crackers','food-crackers',
      [19142,20368,19142,null,20368,19500,19150,19295,19142, 23500,23500,23000,19141,19500,19500,24000,19142,18681],1],
    ['Mackerel','Grace · 155 g','Canned mackerel in tomato sauce','food-fish',
      [12047,14393,13630,14502,14393,12500,13060,13739,13105, 12000,12000,13500,13500,12000,null,13500,13493,12582],0],
    ['Cooking oil','Lider · 500 mL','Vegetable cooking oil','food-oil',
      [44209,48448,null,47038,48448,42780,44210,null,45756, 38000,44500,42500,45500,39500,40700,44000,42103,44242],0],
    ['Water','Catherine’s Peak · 500 mL','Drinking water','food-water',
      [9601,10380,9858,9476,10380,9937,null,null,9601, null,null,null,null,null,null,null,null,null],0]
  ];
  if(goods.some(item=>item[4].length!==stores.length||item[4].some(n=>n!==null&&(!Number.isSafeInteger(n)||n<=0))))return;
  const start=goods.map(item=>item[5]);
  let counts=start.slice(),shop=5,pair=[5,1],expanded=false;
  const budget=100000;
  const outlets=[...root.querySelectorAll('[data-outlet]')];
  const format=new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
  const money=n=>'J$'+format.format(n/100);
  const make=(tag,text='')=>{const el=document.createElement(tag);el.textContent=text;return el};
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const controls=goods.map(([name,unit,description,art],i)=>{
    const item=make('div'),image=make('img'),title=make('h4',name),size=make('span',unit),price=make('b'),quantity=make('span');
    image.src='assets/images/'+art+'.svg';image.alt='';image.width=180;image.height=125;image.loading='lazy';
    item.className='food-item';
    const buttons=make('div');
    buttons.className='food-steps';
    function adjust(delta){
      const btn=make('button',delta===1?'+':'−');
      btn.type='button';
      btn.setAttribute('aria-label',(delta===1?'Add one ':'Remove one ')+name.toLowerCase());
      btn.addEventListener('click',()=>{
        if(btn.getAttribute('aria-disabled')==='true')return;
        counts[i]+=delta;
        refresh(counts[i]+' '+name+'. ');
        if(!reduce.matches)image.animate([{transform:'translateY(0)'},{transform:'translateY(-5px) rotate('+delta*3+'deg)'},{transform:'translateY(0)'}],{duration:250});
      });
      return btn;
    }
    const down=adjust(-1),up=adjust(1);
    item.setAttribute('role','group');item.setAttribute('aria-label',description+' · '+unit);
    buttons.append(down,quantity,up);
    item.append(image,title,size,price,buttons);
    one('.food-shelf').append(item);
    return {item,down,up,quantity,price};
  });
  const missing=j=>goods.filter((item,i)=>counts[i]&&item[4][j]===null).map(item=>item[0].toLowerCase());
  const bills=()=>shops.map((_,j)=>missing(j).length?null:goods.reduce((sum,item,i)=>counts[i]?sum+counts[i]*item[4][j]:sum,0));
  const order=one('#food-order'),area=one('#food-area'),more=one('#food-expand');
  function rank(totals) {
    const table=one('#food-rows');
    const eligible=shops.map((_,i)=>i).filter(i=>!area.value||areaOf(i)===area.value);
    const priced=eligible.filter(i=>totals[i]!==null);
    const missingPrice=eligible.filter(i=>totals[i]===null);
    const byName=(a,b)=>stores[a].localeCompare(stores[b]);
    const sort=order.value;
    priced.sort(sort==='name'?byName:(a,b)=>(sort==='high'?-1:1)*(totals[a]-totals[b])||byName(a,b));
    const n=priced.length;
    const empty=counts.every(c=>!c);
    table.replaceChildren();
    const listed=empty?[]:priced.concat(missingPrice.sort(byName));
    const best=Math.min(...priced.map(i=>totals[i]));
    const intro=n+' of '+eligible.length+' shops had prices for your whole basket.';
    one('#food-scope').textContent=empty?'Your basket is empty. Add something to compare.':intro+(n?' Lowest bill '+money(best)+'.':' Choose a different area or change your basket.');
    one('#food-guide').hidden=empty||!n;
    const limit=Math.max(4,n?4:eligible.length);
    const shown=expanded?listed:listed.slice(0,limit);
    for(const i of shown){
      const complete=totals[i]!==null;
      const row=make(complete?'button':'div');
      const name=make('span'),place=make('small',shops[i][1]+' · '+areaOf(i));
      name.append(make('b',shops[i][0]),place);
      row.append(name);
      if(complete){
        row.type='button';
        row.setAttribute('aria-pressed',String(shop===i));
        const amount=make('span');
        const note=totals[i]>budget?money(totals[i]-budget)+' over':totals[i]<budget?money(budget-totals[i])+' left':'Exact spend';
        amount.append(make('b',money(totals[i])),make('small',note));
        row.append(amount);
        row.addEventListener('click',()=>{
          if(!pair.includes(i)) pair[1-pair.indexOf(shop)]=i;
          shop=i;
          refresh();
          outlets[pair.indexOf(shop)].focus({preventScroll:true});
          root.scrollIntoView({block:'start'});
        });
      }else{
        const gap=make('span','No quote for '+missing(i).join(', '));
        row.append(gap);
      }
      table.append(row);
    }
    more.hidden=listed.length<=limit;
    more.textContent=expanded?'Show fewer shops':'See all '+listed.length+' shops';
    more.setAttribute('aria-expanded',String(expanded));
  }
  function refresh(action=''){
    const totals=bills();
    const total=totals[shop],other=pair[1-pair.indexOf(shop)],otherTotal=totals[other];
    const left=total===null?null:budget-total;
    const due=left===null?'Missing price':left<0?'Over budget':left===0?'Exact spend':'Change left';
    const diff=total!==null&&otherTotal!==null?otherTotal-total:null;
    outlets.forEach((btn,j)=>{
      const i=pair[j];
      btn.setAttribute('aria-pressed',String(i===shop));
      btn.querySelector('span').replaceChildren(shops[i][0],make('small',shops[i][1]));
      btn.querySelector('b').textContent=totals[i]===null?'No total':money(totals[i]);
    });
    const lines=one('#food-lines');
    lines.replaceChildren();
    controls.forEach(({item,down,up,quantity,price},i)=>{
      const n=counts[i],unit=goods[i][4][shop];
      down.setAttribute('aria-disabled',String(n===0));up.setAttribute('aria-disabled',String(n===99));
      quantity.textContent=n;price.textContent=unit===null?'No quote':money(unit);
      item.classList.toggle('picked',n>0);
      if(!n)return;
      const row=make('li');
      row.append(make('span',n+' × '+goods[i][0]),make('b',unit===null?'No quote':money(n*unit)));
      lines.append(row);
    });
    if(total===0)lines.append(make('li','Add an item to start.'));
    root.classList.toggle('food-over',left<0);
    one('#food-store').textContent=stores[shop];
    one('.food-wallet span').textContent=due;
    const balance=left===null?'—':money(Math.abs(left));
    const invoice=total===null?'No total':money(total);
    one('.food-wallet strong').textContent=balance;
    one('#food-total').textContent=invoice;
    one('.food-due strong').textContent=due;
    one('.food-due b').textContent=balance;
    const gap=total===null?shop:other;
    const comparison=diff===null?'No matching price for '+missing(gap).join(', ')+' at '+stores[gap]+'.':total===0?'You have the full J$1,000.':diff===0?'Same total at both shops.':money(Math.abs(diff))+(diff>0?' less':' more')+' than at '+stores[other]+'.';
    one('.food-diff').textContent=comparison;
    one('#food-status').textContent=action+stores[shop]+'. Total '+invoice+'. '+due+' '+balance+'. '+comparison;
    rank(totals);
  }
  outlets.forEach((btn,i)=>btn.addEventListener('click',()=>{shop=pair[i];refresh()}));
  more.addEventListener('click',()=>{
    expanded=!expanded;
    rank(bills());
    const anchor=expanded?one('#food-rows').children[4]:one('#food-ranking');
    const target=anchor?.matches('button')?anchor:order;
    target.focus({preventScroll:true});
    (anchor||order).scrollIntoView({block:'nearest'});
  });
  for(const control of [area,order]) control.addEventListener('change',()=>rank(bills()));
  one('#food-clear').addEventListener('click',()=>{counts.fill(0);refresh('Basket cleared. ')});
  one('#food-reset').addEventListener('click',()=>{
    counts=start.slice();shop=5;pair=[5,1];expanded=false;area.value='';order.value='low';
    refresh('Example restored. ');
  });
  refresh();
  one('.food-stage').hidden=false;
})();
