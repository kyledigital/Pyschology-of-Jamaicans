// Week ending 9 Dec 2026. Signs and published location reports linked in #fuel.
// JMD cents per litre, in display order. A blank sign has no comparable price.
(() => {
  const root = document.getElementById('fuel');
  if (!root) return;
  const el = selector => root.querySelector(selector);
  const stations = [
    ['Multipet', 'Church Pen', [20590,21190,25390,28390]],
    ['Total', '250 Spanish Town Road', [20630,21830,28310,29860]],
    ['FESCO', 'Mandela Highway', [21560,22870,26890,29790]],
    ['RUBiS', 'Manor Park', [21850,23270,null,null]]
  ];
  const labels = ['87 petrol', '90 petrol', 'Diesel', 'Ultra-low sulphur diesel'];
  const grades = [...root.querySelectorAll('[data-grade]')];
  const volume = el('#fuel-volume');
  const number = new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
  const money = cents => 'J$' + number.format(cents / 100);
  const name = i => stations[i].slice(0,2).join(', ');
  const valid = price => Number.isSafeInteger(price) && price > 0;
  let grade = 0, pick = 0;
  const rows = stations.map(([brand,where],i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.innerHTML='<span><b></b><small></small></span><span></span><strong></strong>';
    button.querySelector('b').textContent=brand;
    button.querySelector('small').textContent=where;
    button.addEventListener('click',()=>{pick=i; paint();});
    el('.fuel-rows').append(button);
    return button;
  });

  function paint(reorder=false) {
    const n = Number(volume.value);
    const prices = stations.map(s=>s[2][grade]);
    const order = rows.map((_,i)=>i).sort((a,b)=>(prices[a]??Infinity)-(prices[b]??Infinity));
    const quoted = order.filter(i=>valid(prices[i]));
    const previous = pick;
    if (!valid(prices[pick])) pick = quoted[0];
    const total = money(n*prices[pick]);
    grades.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(grade===i)));
    el('#fuel-count').textContent = n + ' L';
    el('#fuel-fill').textContent = n + ' L total';
    volume.setAttribute('aria-valuetext',n+(n===1?' litre':' litres'));
    el('#fuel-less').setAttribute('aria-disabled',String(n<=Number(volume.min)));
    el('#fuel-more').setAttribute('aria-disabled',String(n>=Number(volume.max)));
    el('#fuel-type').textContent = labels[grade];
    el('#fuel-total').textContent = total;
    el('#fuel-station').textContent = name(pick);
    el('#fuel-rate').textContent = n + ' L × ' + money(prices[pick]);
    el('.fuel-needle').style.transform = 'rotate(' + (n/80*144-72) + 'deg)';
    order.forEach(i=>{
      const button=rows[i], rate=prices[i];
      if(reorder) el('.fuel-rows').append(button);
      button.setAttribute('aria-pressed',String(i===pick));
      button.disabled=!valid(rate);
      button.children[1].textContent = valid(rate)?money(rate):'No quote';
      button.children[2].textContent = valid(rate)?money(n*rate):'—';
      button.setAttribute('aria-label',name(i)+'. '+labels[grade]+'. '+
        (valid(rate)?money(rate)+' per litre. '+money(n*rate)+' for '+n+' L.':'No quote.'));
    });
    const low = quoted[0], high = quoted[quoted.length-1];
    const difference = n * (prices[high] - prices[low]);
    const gap = el('.fuel-gap');
    const diff=document.createElement('b');
    diff.textContent = money(difference);
    gap.replaceChildren(diff,' less at '+stations[low][1]+' than at '+stations[high][1]+' for '+n+' L of '+labels[grade]+'.');
    const msg = previous!==pick?'No quote for '+name(previous)+'. Switched to ':'';
    el('#fuel-status').textContent = msg+name(pick)+'. '+labels[grade]+', '+n+' L cost '+total+'. '+gap.textContent;
  }

  grades.forEach((button,i)=>button.addEventListener('click',()=>{grade=i;paint(true);}));
  volume.addEventListener('input',()=>paint());
  el('#fuel-less').addEventListener('click',()=>{volume.stepDown();paint();});
  el('#fuel-more').addEventListener('click',()=>{volume.stepUp();paint();});
  paint(true);
  el('.fuel-panel').hidden=false;
})();
