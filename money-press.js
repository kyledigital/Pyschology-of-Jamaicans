(()=>{
 const $=id=>document.getElementById(id);
 const units=$('units'),fee=$('fee');
 if(!units)return;
 const cash=n=>'J$'+n;
 function receipt(){
  const n=Number(units.value),f=Number(fee.value),sub=n*12;
  const shares=n+(n===1?' share':' shares');
  $('units-val').textContent=n;
  units.setAttribute('aria-valuetext',shares);
  fee.setAttribute('aria-valuetext',f+' Jamaican dollars');
  $('fee-val').textContent=$('cost').textContent=cash(f);
  $('maths').textContent=shares+' × J$12';
  $('subtotal').textContent=cash(sub);
  $('sum').textContent=cash(sub+f);
  $('receipt-note').textContent=cash(sub)+(n===1?' buys one share. ':' buys shares. ')+(f?cash(f)+' pays the fee.':'There’s no fee in this example.');
  document.querySelectorAll('.mp-pieces span').forEach((el,i)=>el.classList.toggle('owned',i<n));
  document.querySelector('.mp-bar i').style.width=100*sub/(sub+f)+'%';
 }
 units.oninput=fee.oninput=receipt;
 $('reset-example').onclick=()=>{units.value=10;fee.value=5;receipt()};
 window.addEventListener('pageshow',receipt);
 receipt();

})();
