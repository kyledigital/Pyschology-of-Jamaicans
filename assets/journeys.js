// A separate booklet from the original five-stop Passport. Store only completion bits.
(() => {
  const keys=['slang','sound','crew','wild','road','table','roots','yardtime'];
  const key=id=>'jp-extra-stamp-1:'+id;
  const panel=document.getElementById('journeys');
  const all=(sel,root=document)=>Array.from(root.querySelectorAll(sel));
  function flag(on) {
    for (const link of all('[data-stamp-link]')) {
      link.textContent=on?'Stamp earned · My passport':'My passport · Saving off';
    }
  }
  addEventListener('yardstamp',e=>{
    if(!keys.includes(e.detail))return;
    try{
      localStorage.setItem(key(e.detail),'1');
      flag(true);
    }catch{flag(false)}
    if(panel)display();
  });
  if(!panel)return;
  const count=document.getElementById('bonus-count'), message=document.getElementById('bonus-message');
  const controls=document.getElementById('bonus-controls'), next=document.getElementById('bonus-next');
  const pages=all('[data-trip]',panel),clear=document.getElementById('bonus-clear');
  function display(){
    panel.classList.toggle('can-lift',!!window.islandMotion?.current());
    let enabled=true,earned=0,first=null;
    for(const a of pages){
      let got=false;
      try {got=localStorage.getItem(key(a.dataset.trip))==='1'}catch{enabled=false}
      if(got)earned++;else if(!first)first=a;
      a.classList.toggle('earned',got);
      a.querySelector('small').textContent=got?'Stamped':enabled?'To collect':'Explore';
    }
    controls.hidden=!enabled||!earned;
    if(!earned)controls.open=false;
    count.textContent=enabled?earned+' / '+pages.length:'Browse';
    next.textContent=first?'Next · '+first.querySelector('b').textContent:'Read Chapter 24';
    next.href=first?first.href:'excerpt.html';
    message.textContent=!enabled?'Storage is off. You can still play every stop.':earned===pages.length?'Every stamp collected. Take a page from the book.':'Pick any stop. Collect the stamp by taking part, whatever your score.';
  }
  clear.onclick=()=>{
    try{
      keys.forEach(id=>localStorage.removeItem(key(id)));
      display();next.focus({preventScroll:true});
      message.textContent='Bonus stamps cleared. Your five-stop trip is unchanged.';
    }catch{message.textContent='This browser could not clear your stamps.'}
  };
  document.getElementById('bonus-keep').onclick=()=>{controls.open=false;controls.querySelector('summary').focus()};
  addEventListener('pageshow',display);
  addEventListener('storage',e=>{if(e.key===null||keys.some(id=>key(id)===e.key))display()});
  display();
})();
