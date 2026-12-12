// Fictional monthly household example. No form submission, network calls or persistence.
(() => {
 'use strict';
 const $=id=>document.getElementById(id);
 const data=[
  ['income','Take-home pay',240000], ['rent','Rent',80000],
  ['basics','Other expenses',85000], ['care','Child care',24000],
  ['rides','One-way rides',80,0,1000], ['fare','Fare per ride',200,0,100000],
  ['saved','Already saved',400000], ['owner','Owner costs / mo.',12000],
  ['price','Home price',18000000,1], ['percent','Deposit (%)',10,0,100,.1],
  ['apr','Annual rate (%)',7,0,100,.1], ['years','Loan years',25,1,50]
 ];
 const cash=n=>(Math.round(n)<0?'−':'')+'J$'+Math.abs(Math.round(n)).toLocaleString('en-US');
 const input=key=>$('hh-'+key);
 data.forEach(([id,title,val,min=0,max=1000000000,step=1],i)=>{
  $(i<8?'home-fields':'buy-fields').insertAdjacentHTML('beforeend',`<label>${title}<input autocomplete="off" type="number" id="hh-${id}" value="${val}" min="${min}" max="${max}" step="${step}" inputmode="${step===1?'numeric':'decimal'}" required></label>`);
 });
 const result=$('home-result'),cut=$('bus-cut');
 const meters=(title,value,max)=>`<div class="hh-meter"><div class="cr-between"><span>${title}</span><b>${cash(value)}</b></div><div class="cr-track"><i style="width:${value/max*100}%"></i></div></div>`;
 const months=(needed,amount)=>needed<=0?'Deposit covered':amount<=0?'No surplus':Math.ceil(needed/amount).toLocaleString('en-US')+' mo.';
 function calculate(){
   $('bus-label').textContent=cut.value+'%';
   const v={};
   for(const [id,title] of data) {
     const field=input(id);
     if(!field.validity.valid||!Number.isFinite(field.valueAsNumber)){
       $('home-quick').textContent='Check '+title.toLowerCase()+' to see results.';
       result.innerHTML=`<span class="cr-flag">Check your example</span><h3>${title}</h3><p>Use a number between ${field.min} and ${field.max} in steps of ${field.step}. No results until all inputs are valid.</p>`;
       return;
     }
     v[id]=field.valueAsNumber;
   }
   const deposit=v.price*v.percent/100;
   const principal=v.price-deposit;
   const rate=v.apr/1200,n=v.years*12;
   const loan=rate?principal*rate/(1-Math.pow(1+rate,-n)):principal/n;
   const base=v.rides*v.fare;
   const subsidy=base*cut.valueAsNumber/100;
   const commute=base-subsidy;
   const common=commute+v.care+v.basics;
   const renting=v.rent+common,owning=loan+v.owner+common;
   const surplus=v.income-renting,left=v.income-owning;
   const need=Math.max(0,deposit-v.saved);
   const max=Math.max(renting,owning,v.income,1);
   $('home-quick').innerHTML=`<span>Rent balance<b>${cash(surplus)}</b></span><span>To deposit<b>${months(need,surplus)}</b></span><span>Buy balance<b>${cash(left)}</b></span>`;
   const remaining=(title,amount)=>`<div><span>${title}</span><b class="${amount<0?'hh-red':''}">${cash(amount)}</b><small>${amount<0?'short each month':'left each month'}</small></div>`;
   result.innerHTML=`<div class="cr-flag">Monthly comparison · Example</div>
    ${meters('Take-home pay',v.income,max)}${meters('Total while renting',renting,max)}${meters('Total after buying',owning,max)}
    <div class="hh-left">${remaining('Renting',surplus)}${remaining('Buying',left)}</div>
    <div class="hh-save"><span>Time to deposit while renting</span><b id="hh-time">${months(need,surplus)}</b><div class="cr-track"><i style="width:${deposit?Math.min(v.saved/deposit,1)*100:100}%"></i></div>
     <small>${cash(need)} still needed for a ${cash(deposit)} deposit.</small></div>
    <div class="hh-lines"><div>Monthly loan payment <b id="hh-loan">${cash(loan)}</b></div><div>Child care <b>${cash(v.care)}</b></div><div>Commute <b>${cash(commute)}</b></div></div>
    <p class="hh-impact">${cut.valueAsNumber?`${cut.value}% off fares saves <b>${cash(subsidy)}</b> a month. At the original fare, time to deposit was <b>${months(need,surplus-subsidy)}</b>.`:'Move the fare slider to test a transport subsidy.'}</p>
    <small>Monthly figures rounded to the nearest dollar. Buying assumes the full deposit is available first.</small>`;
 }
 $('household').addEventListener('input',calculate);
 $('home-reset').addEventListener('click',()=>{
  data.forEach(([key,,val])=>input(key).value=val);
  cut.value=0;calculate();
 });
 window.addEventListener('pageshow',e=>{if(e.persisted)calculate()});
 calculate();
})();
