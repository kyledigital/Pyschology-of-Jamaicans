(()=>{
 const $=id=>document.getElementById(id),cash=n=>new Intl.NumberFormat('en-JM',{minimumFractionDigits:0,maximumFractionDigits:2}).format(Math.abs(n));
 const j=n=>(n<0?'−':'')+'J$'+cash(n);
 const amount=id=>$(id).validity.valid&&Number.isFinite($(id).valueAsNumber)?$(id).valueAsNumber:null;
 const rows=(a)=>a.map(([l,n])=>`<div class="cost"><span>${l}</span><b>${j(n)}</b></div>`).join('');
 const bars=(a)=>{const high=Math.max(1,...a.map(v=>Math.abs(v[1])));return a.map(([l,n])=>rows([[l,n]])+`<div class="meter"><i class="${n<0?'loss':''}" style="width:${100*Math.abs(n)/high}%"></i></div>`).join('')};
 const ids=['pay','spend','essentials','debt','rent-travel'],categories=['Cash buffer','Extra debt payment','Savings goal','Investing education'],names=['Bills','Essentials','Debt minimums','Rent & travel'];
 let mode='entered',left=0;
 $('allocations').innerHTML='<span>Monthly · J$</span><b>Plan A</b><b>Plan B</b>'+categories.map((name,i)=>`<span>${name}</span>`+['A','B'].map(x=>`<input type="number" min="0" max="1000000000" step="1" inputmode="numeric" autocomplete="off" aria-label="Plan ${x}, ${name}" placeholder="0" id="plan${x}${i}">`).join('')).join('')+'<button id="clear-plan">Clear plans</button>';
 function resetPlans(){for(const input of $('allocations').querySelectorAll('input'))input.value='';split()}
 function split(){
  $('splits').innerHTML=['A','B'].map(x=>{
   const a=categories.map((_,i)=>{const id='plan'+x+i;return !$(id).value&&$(id).validity.valid?0:amount(id)});
   if(a.includes(null))return '<p>Plan '+x+' · Enter whole amounts of zero or more.</p>';
   const total=a.reduce((s,n)=>s+n,0),balance=left-total;
   return `<div class="plan"><div class="folio">Plan ${x} · ${j(total)} assigned</div><div class="segments" aria-hidden="true">${a.map(n=>`<i style="width:${100*n/Math.max(1,left,total)}%"></i>`).join('')}</div><b>${balance<0?'Over by '+j(-balance):balance?j(balance)+' unassigned':'Fully assigned'}</b></div>`
  }).join('')+'<p class="hint">Blank amounts count as zero. Plans never move money or change your original budget.</p>';
 }
 function budget(){
  const values=ids.map(amount),[pay,...expenses]=values,valid=!values.includes(null);
  $('figure-label').textContent=mode==='example'?'Example only':mode==='changed'?'Edited example · estimate':'Your entries';
  $('mode').textContent=mode==='entered'?'Enter each amount once. Enter 0 where nothing is due. All five fields are needed.':'Example only · Every prefilled figure is fictional. Choose Use my numbers to start blank.';
  $('split').hidden=true;$('carry').hidden=!valid;$('breakdown').replaceChildren();
  $('bill').classList.remove('short');
  if(!valid){$('budget-result').textContent=ids.some(k=>$(k).validity.badInput||$(k).value&&!$(k).validity.valid)?'Check amounts. Use whole J$ from zero up to the field limit.':'Enter all five amounts or try the example.';return}
  const total=expenses.reduce((a,b)=>a+b,0);
  left=pay-total;$('bill').classList.toggle('short',left<0);
  $('budget-result').innerHTML=`<strong>${j(Math.abs(left))}</strong>${left<0?'short this month':left===0?'left · breaking even':'left this month'}`;
  $('breakdown').innerHTML=`<p>${j(pay)} take-home − ${j(total)} costs</p><div class="segments" aria-hidden="true">${expenses.map(v=>`<i style="width:${100*v/Math.max(1,pay,total)}%"></i>`).join('')}</div>${rows(names.map((name,i)=>[name,expenses[i]]))}<p>${left<0?'Your listed costs exceed pay. Check your bills and due dates. There is no surplus to split.':left===0?'All take-home pay is accounted for.':'Only the money left after these costs appears in the planner.'}</p>`;
  $('split').hidden=left<=0;if(left>0)split();
 }
 function load(example){
  mode=example?'example':'entered';ids.forEach((id,i)=>$(id).value=example?[200000,26000,49000,10000,85000][i]:'');resetPlans();budget();if(!example)$('pay').focus();
 }
 $('example').onclick=()=>load(true);$('own').onclick=$('budget-reset').onclick=()=>load(false);
 $('amounts').oninput=()=>{if(mode==='example')mode='changed';budget()};
 $('allocations').oninput=split;$('clear-plan').onclick=resetPlans;
 $('transfer').onclick=()=>{
  if(ids.map(amount).includes(null))return;
  try{
   sessionStorage.setItem('one-time-household',JSON.stringify({time:Date.now(),mode,income:amount('pay'),shared:amount('spend')+amount('essentials')+amount('debt')}));
   location.assign('family.html#budget')
  }catch{$('carry-message').textContent='Transfer is unavailable. Enter your shared figures in the Family Guide.'}
 };
 function convert(){
  const [n,fee,ask,bid]=['jmd','fxfee','ask','bid'].map(amount);
  if([n,fee,ask,bid].includes(null)||fee>n||bid>ask){$('fx-result').textContent='Complete the quotes. The bid must not exceed the ask, or the fee the amount.';return}
  const usd=(n-fee)/ask;
  $('fx-result').innerHTML=`<strong>US$${usd.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}</strong> after fee${rows([['Spread per US$1',ask-bid],['If converted back',usd*bid],['Cost of round trip',n-usd*bid]])}`
 }
 function calc(){
  const v=id=>Number($(id).value);
  for(const r of document.querySelectorAll('input[type=range]'))r.nextElementSibling.value=['price','move','compound'].includes(r.id)?r.value+'%':r.id==='leverage'?r.value+'×':r.id==='years'?r.value:j(+r.value);
  const diff=v('price')*100,profit=diff+v('dividend')-v('fees');
  $('share-value').innerHTML=bars([['Price gain / loss',diff],['Net change with dividend & fees',profit]])+rows([['After one year',10000+profit]]);
  const rate=v('compound')/100,years=v('years');
  $('growth').innerHTML=bars([['Simple',10000*(1+rate*years)],['Compounded yearly',10000*(1+rate)**years]]);
  const delta=v('move')*100,l=v('leverage');
  $('risk-value').innerHTML=rows([['Exposure',10000*l]])+bars([['Change at 1×',delta],['Change at '+l+'×',delta*l]])+(delta*l<=-10000?'<b>Loss reaches or exceeds the deposit.</b>':'');
 }
 document.querySelectorAll('.lab input').forEach(el=>{el.autocomplete='off';el.oninput=el.type==='range'?calc:convert});
 budget();convert();calc();addEventListener('pageshow',()=>{budget();convert();calc()})
})();
