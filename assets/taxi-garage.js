// One and Ready! Local game money. All prices and driver payouts are fictional.
window.TaxiGarage=(()=>{
 'use strict';
 const key='taxi-garage-v1';
 const lot=[
  {plate:'PP 876',paint:'#f9f7ef',name:'Pearl',price:0,driver:'Andre',home:'kingston'},
  {plate:'PP 242',paint:'#32d9d5',name:'Lagoon',price:4500,driver:'Keisha',home:'coast'},
  {plate:'PP 515',paint:'#ffce35',name:'Mango',price:6500,driver:'Leon',home:'hills'},
  {plate:'PP 808',paint:'#fa5864',name:'Sorrel',price:9000,driver:'Tanya',home:'west'}
 ];
 const parts={
  engine:{name:'Engine',price:[900,1500,2200],benefit:n=>'+'+5*n+' km/h top speed'},
  brakes:{name:'Brakes',price:[650,1100,1650],benefit:n=>'+'+15*n+'% braking force'},
  economy:{name:'Economy',price:[800,1350,1900],benefit:n=>8*n+'% less fuel used'}
 };
 const fmt=v=>'J$'+v.toLocaleString('en-US');
 const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 let routes=[],changed=()=>{},dialog,selected=0,offer,stored=true,state,openingCredit=0;
 const byId=id=>routes.find(r=>r.id===id)||routes[0];
 function vehicle(i,data={}){
  const level=k=>Number.isInteger(data?.[k])&&data[k]>=0&&data[k]<=3?data[k]:0;
  const route=byId(data?.route||lot[i].home)?.id;
  return {route,engine:level('engine'),brakes:level('brakes'),economy:level('economy')}
 }
 function fresh(){return {balance:0,active:0,cars:[vehicle(0)],receipts:[]}}
 function decode(raw){
  const data=JSON.parse(raw);
  if(!Array.isArray(data?.cars)||!data.cars.length||data.cars.length>lot.length||!Array.isArray(data.receipts)
     ||!Number.isSafeInteger(data.balance)||data.balance<0)throw Error('Unreadable garage save');
  return {balance:data.balance,active:Number.isInteger(data.active)&&data.cars[data.active]?data.active:0,
   cars:data.cars.map((v,i)=>vehicle(i,v)),receipts:data.receipts.filter(id=>typeof id==='string')}
 }
 function write(){
  if(!stored)return;
  try{localStorage.setItem(key,JSON.stringify(state))}catch{stored=false}
 }
 // Re-read before every purchase so a second open tab cannot reuse a stale price or balance.
 function sync(){
  if(!stored)return;
  try{
   const raw=localStorage.getItem(key);
   if(raw!==null)state=decode(raw);
   else{
    // Earlier releases saved a best take per shift, never a cash ledger.
    const amounts=['day','sunset'].map(k=>Number(localStorage.getItem('taxi-best-'+k)));
    openingCredit=Math.max(0,...amounts.filter(n=>Number.isSafeInteger(n)&&n<=5000));
    state=fresh();state.balance=openingCredit
   }
  }catch{stored=false}
 }
 // The dispatch bonus rotates once per completed run, never on a wall clock.
 const busy=()=>routes[state.receipts.length%routes.length];
 function driverPay(i,c){
  return 400+(busy().id===c.route?175:0)+(lot[i].home===c.route?100:0)+50*(c.engine+c.economy+c.brakes)
 }
 function payout(){
  return state.cars.reduce((sum,c,i)=>sum+(i===state.active?0:driverPay(i,c)),0)
 }
 function active(){
  const i=state.active;
  return {plate:lot[i].plate,paint:lot[i].paint,...state.cars[i]}
 }
 function settle(id,net){
  sync();
  if(typeof id!=='string'||!id.length||state.receipts.includes(id)||!Number.isSafeInteger(net))
   return {fleet:0,balance:state.balance,credited:0};
  const fleet=payout();
  const total=Math.max(0,state.balance+net+fleet);
  if(!Number.isSafeInteger(total))return {fleet:0,balance:state.balance,credited:0};
  const credited=total-state.balance;
  state.balance=total;
  state.receipts.push(id);
  write();
  changed('settle');
  if(dialog?.open)render('Shift settled.');
  return {fleet,balance:state.balance,credited}
 }
 function init(list,callback){
  routes=list?.length?list:[{id:"kingston",name:"Kingston",from:"Half-Way Tree",to:"Red Hills Road"}];
  changed=callback||(()=>{});
  state=fresh();sync();
  if(stored)write();
  if(dialog)return;
  dialog=document.createElement('dialog');
  dialog.id='taxi-garage';
  dialog.setAttribute('aria-labelledby','tg-title');
  dialog.innerHTML=`<header class="tg-top">
    <h2 id="tg-title">My garage</h2>
    <span class="tg-wallet">Wallet<strong id="tg-money"></strong></span>
    <button id="tg-close" autofocus>Done</button>
   </header>
   <div id="tg-body"></div>
   <div id="tg-status" role="status" aria-live="polite"></div>`;
  document.body.append(dialog);
  dialog.addEventListener('click',click);
  dialog.addEventListener('change',setRoute);
  dialog.addEventListener('keydown',e=>e.stopPropagation());
  dialog.addEventListener('keyup',e=>e.stopPropagation());
  window.addEventListener('storage',e=>{
   if(!stored||e.key!==key&&e.key!==null)return;
   sync();changed('sync');
   if(dialog.open)render('Garage updated in another tab.')
  })
 }
 function open(){
  sync();selected=state.active;offer=null;
  if(!dialog.open)dialog.showModal();
  render(openingCredit?'Previous best credited once · '+fmt(openingCredit):'');
  openingCredit=0;dialog.scrollTop=0
 }
 function tabs(){
  const n=state.cars.length;
  const html=state.cars.map((c,i)=>`<button data-bay="${i}" aria-pressed="${selected===i}">
   <i style="--tg-paint:${lot[i].paint}"></i>${lot[i].name}<small>${i===state.active?'Driving':'On route'}</small></button>`);
  if(n<lot.length)html.push(`<button class="tg-more" aria-pressed="${selected===n}" data-bay="${n}">+ Taxi<small>${fmt(lot[n].price)}</small></button>`);
  return `<div class="tg-tabs" role="group" aria-label="Inspect a taxi">${html.join('')}</div>`
 }
 function routeSelect(i,car){
  const options=routes.map(r=>`<option value="${escape(r.id)}"${r.id===car.route?' selected':''}>${escape(r.name)}${r.id===busy().id?' (busy)':r.id===lot[i].home?' (home)':''} · ${fmt(driverPay(i,{...car,route:r.id}))}</option>`);
  const r=byId(car.route);
  return `<div class="tg-route">
   <label for="tg-assign">${lot[i].driver}’s route <span>+${fmt(driverPay(i,car))} / shift</span></label>
   <select id="tg-assign">${options.join('')}</select>
   <p>${escape(r.from)} to ${escape(r.to)}</p>
  </div>`
 }
 function workshop(car){
  const rows=Object.entries(parts).map(([k,part])=>{
   const n=car[k],price=part.price[n];
   return `<div class="tg-part">
     <div><strong>${part.name}</strong>
      <span aria-label="Level ${n} of 3" role="img" class="tg-levels">${[1,2,3].map(j=>j<=n?'<i class="tg-lit"></i>':'<i></i>').join('')}</span>
      <small>${price?'Next · ':''}${part.benefit(price?n+1:n)}</small>
     </div>
     ${price?`<button data-fit="${k}" data-level="${n}" aria-label="Upgrade ${part.name} to level ${n+1} for ${fmt(price)}, ${part.benefit(n+1)}" ${state.balance<price?'disabled':''}><span>${n?'Level '+(n+1):'Fit'}</span>${fmt(price)}</button>`:'<span class="tg-max">Maxed</span>'}
    </div>`
  });
  return `<div class="tg-work"><h3>Upgrades</h3>${rows.join('')}</div>`
 }
 function sale(i,car){
  const {price}=lot[i],short=price-state.balance;
  return `<div class="tg-work tg-sale">
   <h3>Grow the fleet</h3>
   <p>Buy this Probox with a driver. They earn whenever you finish a shift. Switch cars any time in the garage.</p>
   ${routeSelect(i,car)}
   <button id="tg-buy" data-price="${price}" ${short>0?'disabled':''}>Buy for ${fmt(price)}</button>
   <p>${short>0?'Earn '+fmt(short)+' more.':'You’ll have '+fmt(-short)+' left.'}</p>
  </div>`
 }
 function stage(i){
  const item=lot[i];
  return `<div class="tg-bay">
   <span class="tg-bay-id">Bay 0${i+1} / 04</span>
   <b class="tg-plate">${item.plate}</b>
   <div class="tg-lift" aria-hidden="true">
    <div class="tg-shutter"></div><div class="tg-tyres"></div><div class="tg-tools"></div>
   </div>
   <canvas id="tg-car" width="700" height="346" role="img" aria-label="${item.name} Probox, ${item.plate}"></canvas>
  </div>`
 }
 function preview(i){
  const canvas=dialog.querySelector('#tg-car'),c=canvas.getContext('2d'),item=lot[i];
  if(window.taxiShowroom?.(canvas,{...item,...state.cars[i]}))return;
  if(window.TaxiMotors?.preview)TaxiMotors.preview(c,700,346,{...item,...state.cars[i]});
  else if(window.TaxiCars?.draw)TaxiCars.draw(c,'player',350,340,326,{color:item.paint});
  else {c.fillStyle=item.paint;c.font='900 68px ANHead,sans-serif';c.textAlign='center';c.fillText(item.name,350,200)}
 }
 function render(message='',focus){
  const n=state.cars.length;
  selected=Math.min(selected,n,lot.length-1);
  const i=selected,buy=i===n,inUse=i===state.active;
  const car=buy?(offer??=vehicle(i)):state.cars[i];
  const role=buy?'For sale':inUse?'Your ride':'Fleet taxi';
  const earning=state.cars.map((c,j)=>j===state.active?'':`<li><b>${lot[j].driver}</b> · ${escape(byId(c.route).name)} <span>+${fmt(driverPay(j,c))}</span></li>`);
  const oldScroll=dialog.scrollTop;
  const body=dialog.querySelector('#tg-body');
  dialog.querySelector('#tg-money').textContent=fmt(state.balance);
  body.innerHTML=`${tabs()}
   <div class="tg-floor">
    <div>${stage(i)}
     <div class="tg-name"><h3>${lot[i].name}</h3><small>${role}</small>
     ${!buy&&!inUse?'<button id="tg-drive">Drive this</button>':''}</div>
     ${!buy&&!inUse?routeSelect(i,car):''}
    </div>
    ${buy?sale(i,car):workshop(car)}
   </div>
   <div class="tg-books">
    <div><b>${buy?'After purchase':'Fleet income'}</b><span>+${fmt(payout()+(buy?driverPay(i,car):0))} next shift</span></div>
    ${n>1&&!buy?`<ul>${earning.join('')}</ul>`:''}
    ${n>1||buy?`<b style="color:#9a361c">Busy route · ${escape(busy().name)} earns an extra J$175 this shift.</b>`:''}
    <p>${n>1||buy?'Each driver earns J$400 per finished shift, plus J$100 on their home route and J$50 per upgrade.':'Finish shifts to bank fares. Upgrade your ride or buy a taxi to put a second driver on the road.'}</p>
   </div>`;
  preview(i);
  dialog.querySelector('#tg-status').textContent=[message,!stored?'Progress lasts in this tab only.':!message?'Saved on this device.':''].filter(Boolean).join(' ');
  if(focus){
   const target=body.querySelector(focus+':not(:disabled)')||body.querySelector('[aria-pressed="true"]');
   target?.focus({preventScroll:true})
  }
  dialog.scrollTop=oldScroll
 }
 function commit(reason,message,focus){
  write();
  render(message,focus);
  changed(reason)
 }
 function setRoute(e){
  if(e.target.id!=='tg-assign')return;
  const i=selected,value=byId(e.target.value).id,wasOffer=i===state.cars.length;
  sync();
  if(wasOffer&&state.cars.length===i){
   offer.route=value;
   render('Driver income updated.','#tg-assign')
  }else if(!wasOffer&&state.cars[i]&&i!==state.active){
   state.cars[i].route=value;
   commit('route','Route saved.','#tg-assign')
  }else render('Your fleet changed. Check the current routes.')
 }
 function click(e){
  const b=e.target.closest('button');
  if(!b||b.disabled)return;
  if(b.id==='tg-close'){dialog.close();return}
  if(b.dataset.bay!==undefined){
   selected=Number(b.dataset.bay);offer=null;
   render('','[data-bay="'+selected+'"]');return
  }
  if(e.detail>1)return;
  const i=selected;
  sync();
  if(b.id==='tg-buy'&&i===state.cars.length&&i<lot.length&&lot[i].price===Number(b.dataset.price)&&state.balance>=lot[i].price){
   state.balance-=lot[i].price;state.cars.push(offer||vehicle(i));offer=null;
   commit('buy',lot[i].name+' bought. '+lot[i].driver+' is ready.','#tg-drive')
  }else if(b.id==='tg-drive'&&state.cars[i]&&i!==state.active){
   state.active=i;
   commit('drive',lot[i].name+' is your ride.','[data-bay="'+i+'"]')
  }else if(b.dataset.fit&&state.cars[i]){
   const k=b.dataset.fit,level=state.cars[i][k],part=parts[k],price=part?.price[level];
   if(level===Number(b.dataset.level)&&price&&state.balance>=price){
    state.balance-=price;state.cars[i][k]++;
    commit('upgrade',part.name+' level '+(level+1)+' fitted.','[data-fit="'+k+'"]')
   }else render('Check the latest prices and balance.')
  }else render('Your fleet changed. Check your balance.')
 }
 return {init,open,active,balance:()=>state.balance,count:()=>state.cars.length,settle,saved:()=>stored,payout}
})();
