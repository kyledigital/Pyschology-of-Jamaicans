(()=>{
 const el=k=>document.getElementById(k), key='one-time-household';
 let item;
 try{item=sessionStorage.getItem(key);sessionStorage.removeItem(key)}catch{}
 if(!item||location.hash!=='#budget')return;
 let x;try{x=JSON.parse(item)}catch{return}
 if(!x||!Number.isFinite(x.time)||Math.abs(Date.now()-x.time)>60000||![x.income,x.shared].every(n=>Number.isInteger(n)&&n>=0&&n<=1e9))return;
 const notice=el('carried');
 el('income').value=x.income;el('basics').value=x.shared;el('income').dispatchEvent(new Event('input',{bubbles:true}));
 notice.textContent=(x.mode==='entered'?'Entered amounts':'Example only or edited example')+' · Pay, bills, essentials and debt minimums carried over. These areas replace your rent and travel. Check for duplicate costs.';
 notice.hidden=false;el('reset').addEventListener('click',()=>notice.hidden=true);
})();
