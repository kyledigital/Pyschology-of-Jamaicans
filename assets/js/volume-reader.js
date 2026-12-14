// Only the four published sample pages are available in this reader.
(()=>{
 const qs=s=>document.querySelector(s),chooser=qs('#chooser'),leaf=qs('.vol-leaf'),zoom=qs('#full-sheet');
 const pages=[1,3,30,33].map((id,i)=>({
  src:'assets/images/volume-'+id+'.jpg',
  name:chooser.options[i].text,hash:'#'+chooser.options[i].value,
  title:['The Psychology of Jamaicans','Inside Volume One','Systems & Business','Trust, Contracts, and Receipts'][i]
 }));
 const articles=Array.from(qs('#reader-copy').children);
 const next=qs('#next'),prev=qs('#prev'),art=leaf.querySelector('img');
 let at=-1,flap,turn,swipe,serial=0;
 function cancel(){
  turn?.cancel();flap?.remove();leaf.querySelector('.vol-under')?.remove();turn=flap=null;
 }
 function show(){
  const idx=pages.findIndex(p=>p.hash===location.hash),i=idx<0?0:idx;
  if(i===at)return;
  const page=pages[i],forward=at<i,former=at;
  cancel();
  at=i;
  const task=++serial;
  const incoming=new Image();
  incoming.src=page.src;
  const motion=former>=0&&window.islandMotion?.current()&&typeof art.animate==='function';
  const old=art.cloneNode();
  const flip=()=>{
   if(task!==serial)return;
   art.src=page.src;art.alt=page.name+' · '+page.title;
   if(!motion||!incoming.naturalWidth)return;
   flap=forward?old:art.cloneNode();
   flap.alt='';flap.className='vol-flap';flap.setAttribute('aria-hidden','true');
   leaf.append(flap);
   if(!forward){old.alt='';old.className='vol-under';leaf.insertBefore(old,flap)}
   turn=flap.animate([
    {transform:'rotateY(0)',filter:'brightness(1)'},
    {transform:'rotateY(-43deg)',filter:'brightness(.86)',offset:.48},
    {transform:'rotateY(-96deg)',filter:'brightness(.56)'}
   ],{duration:570,easing:'cubic-bezier(.26,.03,.26,1)',direction:forward?'normal':'reverse',fill:'both'});
   turn.onfinish=()=>{old.remove();cancel()};
   turn.oncancel=()=>old.remove()
  };
  if(incoming.complete||!motion)flip();
  else {incoming.onload=flip;incoming.onerror=flip}
  qs('#folio').textContent='0'+(i+1)+' / 04 · '+page.name;
  qs('.vol-transcript h1').textContent=page.title;
  articles.forEach((node,n)=>node.hidden=i!==n);
  chooser.selectedIndex=i;
  qs('.vol-spread').classList.toggle('read-first',i===3);
  if(i===0&&document.activeElement===prev)next.focus({preventScroll:true});
  if(i===3&&document.activeElement===next)prev.focus({preventScroll:true});
  prev.disabled=i===0;next.disabled=i===3;
  if(zoom.open)large();
  const warm=new Image();
  warm.src=pages[i<pages.length-1?i+1:i-1].src
 }
 function go(n){
  if(!pages[n]||at===n)return;
  history.pushState(null,'',pages[n].hash);show()
 }
 prev.onclick=()=>go(at-1);next.onclick=()=>go(at+1);
 // A browser may swallow the first synthetic click after a fast horizontal swipe.
 for(const key of [prev,next,qs('#zoom')]){
  let down;
  key.addEventListener('touchstart',e=>{down=e.touches.length===1?e.touches[0]:null},{passive:true});
  key.addEventListener('touchcancel',()=>down=null);
  key.addEventListener('touchend',e=>{
   const start=down;down=null;
   if(!start||key.disabled||!e.cancelable)return;
   const end=e.changedTouches[0];
   if(Math.hypot(end.clientX-start.clientX,end.clientY-start.clientY)>12)return;
   e.preventDefault();key.click()
  },{passive:false})
 }
 chooser.onchange=()=>go(chooser.selectedIndex);
 document.addEventListener('keydown',e=>{
  if(zoom.open||e.target===chooser||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();go(at+(e.key==='ArrowLeft'?-1:1))
  }
 });
 function large(){
  const img=zoom.querySelector('img');
  img.src=pages[at].src;img.alt=pages[at].title;
  if(!zoom.open)zoom.showModal();
  zoom.scrollTop=zoom.scrollLeft=0
 }
 leaf.onclick=qs('#zoom').onclick=large;
 zoom.querySelector('button').onclick=()=>zoom.close();
 zoom.onclick=e=>{if(e.target===zoom)zoom.close()};
 leaf.addEventListener('touchstart',e=>{swipe=e.touches.length===1?e.touches[0]:null},{passive:true});
 leaf.addEventListener('touchend',e=>{
  if(!swipe)return;
  const dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY;
  swipe=null;
  if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.4){
   if(e.cancelable)e.preventDefault();
   go(at+(dx<0?1:-1))
  }
 },{passive:false});
 leaf.addEventListener('touchcancel',()=>swipe=null);
 addEventListener('hashchange',show);show()
})();
