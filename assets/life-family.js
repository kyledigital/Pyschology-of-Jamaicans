(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const price=n=>(n<-.4999?'−':'')+'J$'+Math.abs(Math.round(n)).toLocaleString('en-US');
 const label=(k,field)=>$(k+'-'+field);
 const tools=['car','child'];
 let budget;
 const prompt=(k,text)=>{label(k,'results').innerHTML=`<p class="life-warning">${text}</p>`};
 const entry=(title,amount,highlight='')=>`<div class="life-row ${highlight}"><span>${title}</span><b>${price(amount)}</b></div>`;
 const side=k=>+label(k,'side').value;
 function scenario(k){
   if(!budget)return;
   const b=budget, s=side(k), a=b.results[s];
   const info=k==='car'?$('car-budget-status'):$('child-status');
   const ready=Number.isSafeInteger(b.income)&&Number.isFinite(a?.total)&&!a.problem;
   const sample=label(k,'sample');
   sample.hidden=!!$('income').value||!!$('basics').value||a?.total==null||!$('income').validity.valid||!$('basics').validity.valid;
   const current=a?.travel+(a?.connections||0);
   info.textContent=ready?price(b.income)+' take-home · '+price(a.total)+' current monthly costs.'+(k==='car'?' Includes '+price(current)+' for adult travel and connections.':''):a?.problem||'Add monthly take-home pay or try an example.';
   const fields=label(k,'tool').querySelectorAll('input[type=number]');
   const v={};let firstError='';
   for(const field of fields){
     const key=field.id.substring(k.length+1),optional=key==='second';
     const ignore=key.startsWith('second-')&&$('car-second').value===''&&$('car-second').validity.valid;
     const ok=ignore||(field.validity.valid&&(Number.isFinite(field.valueAsNumber)||(optional&&field.value==='')));
     field.setAttribute('aria-invalid',String(!ok));
     if(!ok&&!firstError)firstError=field.parentElement.firstChild.textContent.trim()+' needs '+(field.step==='1'?'a whole number':'a rate')+' between '+Number(field.min).toLocaleString('en-US')+' and '+Number(field.max).toLocaleString('en-US')+'.';
     v[key]=field.valueAsNumber;
   }
   if(firstError)return prompt(k,'Check each amount. '+firstError);
   if(k==='car'&&v.deposit>v.price){$('car-deposit').setAttribute('aria-invalid','true');return prompt(k,'The deposit cannot exceed the vehicle price.')}
   if(k==='car'&&v['second-deposit']>v.second){$('car-second-deposit').setAttribute('aria-invalid','true');return prompt(k,'The second deposit cannot exceed the second price.')}
   if(!ready){
     const t=a?.problem?'Check the selected area, rent and transport in the Family Guide.':!sample.hidden?'Try J$240,000 in monthly pay and J$85,000 in bills with the selected area. You can change both in My budget.':'Add valid take-home pay in My budget to see the comparison.';
     return prompt(k,t);
   }
   if(k==='car')car(v,b.income,a.total,current);
   else baby(v,b.income,a.total);
 }
 // A fixed nominal rate is divided by twelve. The remaining debt excludes future interest.
 function quote(amount,deposit,n,apr,months,running,fee){
   const r=apr/1200,p=amount-deposit,m=Math.min(n,months);
   const pay=r===0?p/n:p*r/(-Math.expm1(-n*Math.log1p(r)));
   const owed=m===n?0:r===0?p*(n-m)/n:pay*(-Math.expm1(-(n-m)*Math.log1p(r)))/r;
   return {n,apr,pay,owed,upfront:deposit+fee,monthly:pay+running,
     paid:deposit+fee+pay*m+running*months,future:pay*(n-m),
     cash:amount+fee+running*months};
 }
 function car(v,income,total,transport){
   const stress=$('car-stress').checked, scale=stress?1.2:1, points=stress?2:0;
   const ins=v.insurance/12*scale, fuel=v.fuel*scale, repairs=v.maintenance*scale;
   const running=ins+fuel+repairs,m=v.horizon,other=total-transport;
   const one=quote(v.price,v.deposit,v.term,v.apr+points,m,running,v.fees);
   const two=Number.isFinite(v.second)?quote(v.second,v['second-deposit'],v['second-term'],v['second-apr']+points,m,running,v.fees):null;
   const modes=[['Current travel',transport*m,0],['Cash · car 1',one.cash,0],['Loan · car 1',one.paid,one.owed]];
   if(two)modes.push(['Cash · car 2',two.cash,0],['Loan · car 2',two.paid,two.owed]);
   const cap=Math.max(1,...modes.map(x=>x[1]));
   const bands=modes.map(([name,paid,owed])=>`<tr><th scope="row">${name}</th><td>${price(paid)}<span class="life-bar" aria-hidden="true"><i style="width:${100*paid/cap}%"></i></span></td><td>${price(owed)}</td></tr>`).join('');
   function breakdown(item,i){
     const type=i===1?[' · new',' · used',' · example'][$('car-kind').selectedIndex]:'';
     return `<div class="life-quote"><div class="life-sub"><b>Loan ${i}${type}</b><span>${item.apr.toFixed(2)}% · ${item.n} months</span></div>
       ${entry('Deposit + fees',item.upfront)}
       ${entry('Monthly instalment',item.pay)}
       ${entry('With running costs',item.monthly)}
       ${entry('Monthly balance during loan',income-other-item.monthly,'life-sum')}
       ${entry('Future payments after month '+m,item.future)}</div>`
   }
   $('car-results').innerHTML=`<div class="life-black"><div class="life-sub"><b>After ${m} ${m===1?'month':'months'}</b><span>${stress?'Price rise':'Example'} · J$</span></div>
    <table><caption class="sr">Total paid to date and outstanding principal</caption><thead><tr><th scope="col">Option</th><th scope="col">Paid to date</th><th scope="col">Still owed</th></tr></thead><tbody>${bands}</tbody></table>
    <p>Bars show money paid, including upfront and running costs. Debt remaining excludes future interest.</p></div>
    <div class="life-paper"><div class="life-sub"><b>Monthly balance</b><span>After costs</span></div>
    ${entry('Keep current travel',income-total)}
    ${entry('Cash or after payoff',income-other-running)}
    ${breakdown(one,1)}${two?breakdown(two,2):''}
    <p>Cash needed upfront · car 1 ${price(v.price+v.fees)}${two?' · car 2 '+price(v.second+v.fees):''}.</p>
    <p>Running costs ${price(running)} / month. Insurance ${price(ins)}, fuel ${price(fuel)} and upkeep ${price(repairs)}.</p></div>`;
 }
 function baby(v,pay,base){
   const add=v.care+v.supplies+v.transport+v.other,t=v['leave-months'],loss=v['leave-loss'],after=pay-v['income-loss'];
   const typical=base+add;
   const stages=[['First month',typical+v.upfront,after-(t?loss:0)],['Typical month after leave',typical,after],['First 12 months',typical*12+v.upfront,after*12-t*loss]];
   const heights=Array.from({length:12},(_,i)=>add+(i===0?v.upfront:0)+(i<t?loss:0)+v['income-loss']);
   const max=Math.max(1,...heights);
   $('child-results').innerHTML=`<div class="life-black"><div class="life-sub"><b>First 12 months</b><span>Example · J$</span></div>
     <strong class="life-big">${price(add)}</strong> / month in new costs
     <div class="life-months" aria-hidden="true">${heights.map((n,i)=>`<div><span style="height:${100*n/max}%"><i style="height:${n?100*(add+(i===0?v.upfront:0))/n:0}%"></i></span><small>${i+1}</small></div>`).join('')}</div>
     <p><b class="life-dot">New expenses</b> &nbsp; <b class="life-dot lost">Lost pay</b> &nbsp; · &nbsp; Month 1 to 12</p>
     <p>One-time costs ${price(v.upfront)}. Pay decrease ${price(v['income-loss'])} / month. Extra leave loss ${price(loss)} × ${t} ${t===1?'month':'months'}.</p></div>
    <div class="life-paper">${stages.map(([title,cost,income])=>`<div class="life-quote"><div class="life-sub"><b>${title}</b></div>${entry('Expenses',cost)}${entry('Income after changes',income)}${entry('Balance',income-cost,'life-sum')}</div>`).join('')}</div>`;
 }
 function reset(k,all=false){
   label(k,'tool').querySelectorAll('input,select').forEach(f=>{
     if(f.tagName==='SELECT'){
       if(all||f.id!==k+'-side')f.selectedIndex=Math.max(0,[...f.options].findIndex(o=>o.defaultSelected));
     }else if(f.type==='checkbox')f.checked=f.defaultChecked;
     else f.value=f.defaultValue
   });
   if(!all)scenario(k)
 }
 for(const k of tools){
   const tool=label(k,'tool');
   tool.addEventListener('input',()=>scenario(k));
   tool.addEventListener('change',e=>{if(e.target.tagName==='SELECT')scenario(k)});
   label(k,'reset').onclick=()=>reset(k);
   label(k,'sample').onclick=()=>{
     if($('income').value||$('basics').value)return;
     $('income').value='240000';$('basics').value='85000';
     $('income').dispatchEvent(new Event('input',{bubbles:true}));
     label(k,'results').focus({preventScroll:true});
     if(matchMedia('(max-width:850px)').matches)label(k,'results').scrollIntoView({block:'start'})
   }
 }
 addEventListener('life-reset',()=>tools.forEach(k=>reset(k,true)));
 addEventListener('family-budget-update',e=>{
   budget=e.detail;
   for(const k of tools){
     [...label(k,'side').options].forEach((opt,i)=>{const name=(i?'B':'A')+' · '+budget.areas[i];if(opt.text!==name)opt.text=name});
     scenario(k)
   }
 });
})();
