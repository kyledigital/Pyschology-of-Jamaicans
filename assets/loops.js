// Decorative motion runs independently of the visitor's selections.
(()=>{
 const menu=document.querySelector('.masthead-inner nav');
 if(!menu)return;
 const control=document.createElement('button');
 control.type='button';control.className='loop-control';
 control.setAttribute('aria-label','Background motion');
 menu.append(control);
 function motion(on){
  control.textContent=on?'Motion on':'Motion off';
  control.setAttribute('aria-pressed',String(on));
  document.body.classList.toggle('looping',on)
 }
 islandMotion.bind(control,motion);
 for(const parent of document.querySelectorAll('#seat-chart,.register-plot')){
  [...parent.querySelectorAll('span,.register-point')].forEach((el,i,all)=>el.style.setProperty('--delay',(1+i*3.5/all.length)+'s'))
 }
})();
