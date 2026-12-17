(() => {
  const shop = document.querySelector('.basket-demo');
  if (!shop) return;
  const $ = s => shop.querySelector(s);
  const data = window.JAMAICA_FOOD_PRICES?.points?.slice(-3);
  // Pulse can show the newer monthly rate without inventing a missing bulletin index.
  if (shop.closest('.pulse-hub') && data?.at(-1)?.month==='2026-10') {
    data.shift();
    data.push({month:'2026-11',change:-1.3,source:'https://www.jamaicaobserver.com/2026/12/16/annual-inflation-falls-3-0-per-cent-november-says-statin/'});
  }
  if (data?.length !== 3 || !data.every(o=>Number.isFinite(o.change) && /^\d{4}-(0[1-9]|1[0-2])$/.test(o.month))) {
    $('.budget-pick').hidden = true;
    $('.shop-compare').hidden = true;
    $('.basket-answer').textContent = 'The monthly prices are unavailable.';
    return;
  }
  const peak = Math.max(...data.map(p=>Math.abs(p.change)),.1);
  const budget = [...shop.querySelectorAll('[data-cash]')];
  let cash = 1000, month = 2;
  const money = x => 'J$' + x.toLocaleString('en-US',{maximumFractionDigits:2});
  const relative = x => x>0?'more':x<0?'less':'change';
  const names = data.map(p=>{
    const d = new Date(p.month+'-01T12:00:00Z');
    const long = {month:'long',timeZone:'UTC'};
    const name = d.toLocaleString('en-GB',long), year = d.getUTCFullYear();
    d.setUTCMonth(d.getUTCMonth()-1);
    return {name,year,before:d.toLocaleString('en-GB',long)};
  });
  const buttons = data.map((p,i)=>{
    const b = document.createElement('button');
    b.type='button';
    b.innerHTML = '<span></span><i aria-hidden="true"></i><b></b>';
    b.querySelector('span').textContent=names[i].name.slice(0,3);
    b.style.setProperty('--bar',100*Math.abs(p.change)/peak+'%');
    b.addEventListener('click',()=>{month=i; update();});
    $('.shop-compare').append(b);
    return b;
  });
  budget.forEach(b=>b.addEventListener('click',()=>{cash=Number(b.dataset.cash);update()}));
  function update(){
    const {name,year,before} = names[month], point=data[month], delta=cash*point.change/100;
    $('#shop-month').textContent=name+' '+year;
    $('#shop-delta').textContent= delta ? money(Math.abs(delta))+' '+relative(delta):'Same price';
    $('#shop-line').textContent='A '+money(cash)+' food bill in '+before+' would cost about '+money(cash+delta)+' in '+name+'.';
    $('#shop-stat').href=point.source||'life-costs.html';
    budget.forEach(b=>b.setAttribute('aria-pressed', String(Number(b.dataset.cash)===cash)));
    buttons.forEach((b,i)=>{
      const d = cash*data[i].change/100;
      b.setAttribute('aria-pressed',String(month===i));
      b.querySelector('b').textContent = (d>0?'+':d<0?'−':'')+money(Math.abs(d));
      b.setAttribute('aria-label', names[i].name+', '+Math.abs(d)+' Jamaican dollars '+relative(d)+' than '+names[i].before);
    });
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      $('.market-scene img').animate([{transform:'rotate(-4deg) translateY(-6px)'},{transform:'rotate(2deg)'},{transform:'none'}],{duration:450,easing:'ease-out'});
      $('#shop-delta').animate([{opacity:.45,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:270});
    }
  }
  update();
})();
