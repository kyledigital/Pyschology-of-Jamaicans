(() => {
 'use strict';
 const $ = (s, root=document) => root.querySelector(s);
 const cards = new Map(Array.from(document.querySelectorAll('.stock-grid article'), el=>[el.dataset.symbol,el]));
 const root='https://stockanalysis.com/';
 const priceURL=code=>root+'quote/jmse/'+encodeURIComponent(code)+'/';
 const chartURL=code=>root+'chart/JMSE:'+encodeURIComponent(code)+'/';
 const out='target="_blank" rel="noopener noreferrer"';
 const link=(url,code,title,source='Stock Analysis')=>'<a href="'+url+'" '+out+' aria-label="'+code+' '+title+' · '+source+' (opens in a new tab)">'+title+'</a>';
 // Same measure and reporting period across the three issuer statements. No quote data here.
 const picks=[
  {code:'GK',prior:6.19,current:7.07,topic:'Food',headline:'Back in production',
   story:'GraceKennedy’s Westmoreland meat plant regained its pre-hurricane output. Shoppers are still watching every dollar.',
   question:'Can food profits keep growing if shoppers switch to cheaper brands?',
   report:'https://gracekennedy.com/media-center-press/gracekennedy-delivers-19-growth-in-profit-for-nine-months-ended-september-2026/',label:'Results'},
  {code:'CCC',prior:5.68,current:8.40,topic:'Construction',headline:'A tougher quarter',
   story:'Caribbean Cement earned more over nine months, but profit fell in July–September as maintenance and fuel costs rose.',
   question:'Does profit recover once the maintenance work ends?',
   report:'https://cdn.jamstockex.com/pd/2026/10/CCC-Condensed-Consolidated-Unaudited-Interim-Financial-Statements-For-The-Nine-Months-Ended-September-30-2026.pdf',label:'Report · PDF'},
  {code:'SJ',prior:3.39,current:2.13,topic:'Insurance',headline:'More revenue, less profit',
   story:'Sagicor’s insurance revenue grew, but hurricane claims and lower trading gains helped pull profit down.',
   question:'Can insurance earnings recover as storm claims ease?',
   report:'https://cdn.jamstockex.com/pd/2026/11/Sagicor-Group-Jamaica-Limited-SJ-Unaudited-Report-to-Stockholders-for-the-Third-Quarter-Ended-September-30-2026.pdf',label:'Report · PDF'}
 ];
 const shelf=$('#worth-watching'), selector=$('.lj-selector'), story=$('.lj-story');
 function pick(item){
   const {code,prior,current,headline,question,report,label}=item;
   for(const tab of selector.children) tab.setAttribute('aria-pressed',String(tab.dataset.pick===code));
   const bar=(year,n)=>'<div class="eps-row"><span>'+year+'</span><i><b style="width:'+(n/Math.max(current,prior)*100)+'%"></b></i><strong>J$'+n.toFixed(2)+'</strong></div>';
   story.innerHTML='<div class="story-copy"><span>'+cards.get(code).dataset.name+'</span><h3>'+headline+'</h3><p>'+item.story+'</p><p class="next-question">'+question+'</p></div>'+
    '<div class="story-figure"><div class="earnings"><b>Earnings per share</b><span>Jan–Sep · JMD</span></div>'+
     bar(2025,prior)+bar(2026,current)+'<p>How much profit the business earned for each share.</p></div>'+
     '<div class="story-actions">'+link(priceURL(code),code,'Price')+link(chartURL(code),code,'Chart')+link(report,code,label,'Company report')+
     '<button type="button" class="pick-save"></button></div>';
   $('.pick-save').onclick=()=>cards.get(code).querySelector('.save-share').click();
   syncSave();
   if(window.islandMotion?.current()&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
     story.querySelectorAll('.eps-row b').forEach(b=>b.animate?.([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:370,easing:'ease-out'}));
   }
 }
 function syncSave(){
   const code=$('[aria-pressed=true]',selector)?.dataset.pick;
   if(!code)return;
   const saved=$('.save-share',cards.get(code)).classList.contains('is-saved');
   const button=$('.pick-save');
   button.textContent=saved?'Saved · '+code:'Save '+code;
   button.setAttribute('aria-pressed',String(saved));
   button.setAttribute('aria-label',(saved?'Remove '+code+' from':'Add '+code+' to')+' my watchlist');
 }
 if(picks.every(p=>cards.get(p.code)?.querySelector('img'))){
   const observer=new MutationObserver(syncSave);
   for(const item of picks){
     const card=cards.get(item.code), tab=document.createElement('button');
     const img=$('img',card).cloneNode();
     tab.dataset.pick=item.code;
     tab.type='button';
     tab.innerHTML='<span><b>'+item.code+'</b><small>'+item.topic+'</small></span>';
     tab.prepend(img);
     tab.setAttribute('aria-label','Research '+card.dataset.name+' · '+item.code);
     selector.append(tab);
     tab.onclick=()=>pick(item);
     observer.observe($('.save-share',card),{attributes:true,attributeFilter:['class']});
   }
   const fold=$('#lj-fold');
   function collapse(closed){
     $('#lj-stories').hidden=closed;
     fold.setAttribute('aria-expanded',String(!closed));
     fold.textContent=closed?'Show picks':'Hide picks';
   }
   fold.onclick=()=>collapse(!$('#lj-stories').hidden);
   shelf.hidden=false;
   collapse(!!location.hash&&!['#worth-watching','#main'].includes(location.hash));
   pick(picks[0]);
   window.addEventListener('hashchange',()=>{
     if(location.hash==='#worth-watching'){
       collapse(false);
       shelf.scrollIntoView({block:'start'});
     }
   });
 }
 $('.skip-to-prices').onclick=e=>{
   e.preventDefault();
   $('#lookup').focus({preventScroll:true});
   $('#prices').scrollIntoView({block:'start'});
 };

 // Notes are separate from the existing bookmark list. One local key per symbol.
 const dialog=$('#price-book'), plot=$('.price-plot'), form=$('#record-close'), field=$('#trade-price'),
  date=$('#trade-date'), error=$('.note-error'), log=$('.notebook-log'), periods=$('.span-options');
 const today=()=>new Intl.DateTimeFormat('sv-SE',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'America/Jamaica'}).format(new Date());
 const money=v=>'J$'+v.toLocaleString('en-JM',{minimumFractionDigits:2,maximumFractionDigits:4});
 const asDay=d=>Date.parse(d+'T00:00:00Z')/86400000;
 const pretty=d=>new Date(d+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
 const validDate=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&d>='1969-01-01'&&d<=today()&&Number.isFinite(asDay(d))&&new Date(asDay(d)*86400000).toISOString().slice(0,10)===d;
 const validPrice=v=>Number.isFinite(v)&&v>=0.0001&&v<1e9;
 const cache=new Map(), warnings=new Map();
 const key=code=>'lj-close-v1:'+code;
 let active=null, span=0, origin=null;
 function read(code){
   if(cache.has(code))return cache.get(code);
   let arr=[];
   try{
     const rows=JSON.parse(localStorage.getItem(key(code))||'[]');
     if(!Array.isArray(rows)||rows.some(r=>!Array.isArray(r)||!validDate(r[0])||!validPrice(r[1]))||new Set(rows.map(r=>r[0])).size!==rows.length)throw Error();
     arr=rows.map(([d,v])=>[d,v]).sort(([a],[b])=>a.localeCompare(b));
   } catch {warnings.set(code,'Couldn’t read browser storage. New entries last until you leave this page.')}
   cache.set(code,arr);
   return arr;
 }
 function persist(rows){
   cache.set(active,rows);
   if(!warnings.has(active)){
     try{
       if(rows.length)localStorage.setItem(key(active),JSON.stringify(rows));
       else localStorage.removeItem(key(active));
     }catch{warnings.set(active,'Storage unavailable. Changes last until you leave this page.')}
   }
   renderBook();
   renderLine(active);
 }
 function change(rows){
   const delta=(rows.at(-1)[1]/rows[0][1]-1)*100;
   return (delta>0?'+':'')+delta.toLocaleString('en-JM',{maximumFractionDigits:2})+'%';
 }
 function trend(rows,mini=false){
   const width=mini?84:420, height=mini?30:132, first=asDay(rows[0][0]), last=asDay(rows.at(-1)[0]);
   const values=rows.map(r=>r[1]), low=Math.min(...values), high=Math.max(...values);
   const coords=rows.map(([date,value])=>[
    5+(width-10)*(asDay(date)-first)/(last-first),
    high===low?height/2:7+(height-14)*(high-value)/(high-low)
   ]);
   const points=coords.map(pt=>pt.map(n=>n.toFixed(2)).join(',')).join(' ');
   const dots=mini?[coords.at(-1)]:coords;
   return '<svg aria-hidden="true" viewBox="0 0 '+width+' '+height+'" class="my-series">'+
    (mini?'':'<path d="M0 7H420M0 66H420M0 125H420" stroke="#c0d5c9" stroke-dasharray="4 5"/>')+
    '<polyline points="'+points+'" fill="none" stroke="currentColor" stroke-width="'+(mini?2.5:3)+'" stroke-linejoin="round"/>'+
    dots.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="'+(mini?3:4)+'" fill="currentColor"/>').join('')+'</svg>';
 }
 function renderLine(code){
   const btn=$('.open-book',cards.get(code)), rows=read(code);
   btn.innerHTML=rows.length>1?trend(rows,true)+'<span>My chart <b>'+change(rows)+'</b></span>':rows.length?'1 price saved':'Log prices';
   btn.setAttribute('aria-label','My price chart for '+code+(rows.length>1?' · '+change(rows)+' across '+rows.length+' saved prices':rows.length?' · one saved price':' · log prices'));
   btn.title=rows.length?pretty(rows[0][0])+' – '+pretty(rows.at(-1)[0]):'Start my own chart';
 }
 function setAction(){
   const replacing=read(active).some(row=>row[0]===date.value);
   $('#store-price').textContent=replacing?'Update price':'Add price';
 }
 function renderBook(){
   const all=read(active), latest=all.at(-1), rows=span?all.filter(r=>asDay(latest[0])-asDay(r[0])<span):all;
   $('.storage-warning').textContent=warnings.get(active)||'';
   periods.hidden=all.length<2;
   for(const b of periods.children)b.setAttribute('aria-pressed',String(+b.dataset.span===span));
   const head=latest?'<div class="chart-latest"><b>'+money(latest[1])+'</b><span>'+pretty(latest[0])+'</span></div>':'';
   plot.innerHTML=head+(rows.length>1?'<div class="chart-move">'+change(rows)+' since '+pretty(rows[0][0])+' · '+rows.length+' entries</div>'+trend(rows)+
   '<div class="axis-labels"><span>'+pretty(rows[0][0])+'</span><span>'+pretty(latest[0])+'</span></div>':
   '<p>'+(all.length>1?'Just one entry in this period. Try a longer range.':latest?'One more date will draw your chart.':'Add two dates to see how the price changed.')+'</p>');
   log.textContent='';
   if(all.length){
     const table=document.createElement('table');
     table.innerHTML='<caption>All my entries · '+active+'</caption><thead><tr><th>Date</th><th>Close</th><th>Action</th></tr></thead>';
     const body=table.createTBody();
     for(const [d,v] of [...all].reverse()){
       const row=body.insertRow();
       row.innerHTML='<td>'+pretty(d)+'</td><td>'+money(v)+'</td><td><button type="button" aria-label="Remove '+pretty(d)+'">Remove</button></td>';
       $('button',row).onclick=()=>{
         if(all.length<=2)span=0;
         persist(all.filter(x=>x[0]!==d));
         error.textContent='';
         date.focus();
       };
     }
     log.append(table);
   }
   setAction();
 }
 function openBook(code,btn){
   active=code; span=0; origin=btn;
   form.reset();date.max=today();date.min='1969-01-01';error.textContent='';
   $('#book-ticker').textContent=code+' · '+cards.get(code).dataset.name;
   $('.notebook-links').innerHTML=link(priceURL(code)+'history/',code,'Price history')+link(chartURL(code),code,'Full chart')+'<span>Stock Analysis · delayed</span>';
   renderBook();dialog.showModal();$('.book-scroll').scrollTop=0;
 }
 $('.close-book').onclick=()=>dialog.close();
 dialog.onclose=()=>{if(origin&&!origin.closest('article').hidden)origin.focus({preventScroll:true});active=null};
 for(const btn of periods.children)btn.onclick=()=>{span=+btn.dataset.span;renderBook()};
 date.oninput=()=>{error.textContent='';setAction()};
 field.oninput=()=>{error.textContent=''};
 form.onsubmit=e=>{
   e.preventDefault();
   const d=date.value, value=field.value.trim(), v=Number(value);
   if(!validDate(d)){error.textContent='Choose a date from 1969 through today in Jamaica.';date.focus();return}
   if([0,6].includes(new Date(d+'T00:00:00Z').getUTCDay())){error.textContent='Choose a weekday when the market traded.';date.focus();return}
   if(!/^(?:\d+|\d*\.\d{1,4})$/.test(value)||!validPrice(v)){error.textContent='Use a positive J$ price below 1 billion, with up to four decimal places.';field.focus();return}
   const items=read(active).filter(([day])=>day!==d);
   items.push([d,v]);items.sort(([a],[b])=>a.localeCompare(b));
   form.reset();span=0;error.textContent='';
   persist(items);date.focus({preventScroll:true});$('.book-scroll').scrollTop=0;
 };
 for(const [code,card] of cards){
   const line=document.createElement('div');
   line.className='price-row';
   line.innerHTML=link(priceURL(code),code,'Price')+link(chartURL(code),code,'Chart')+
    '<button class="open-book" type="button" aria-haspopup="dialog"></button>';
   card.append(line);
   const btn=$('.open-book',line);
   btn.onclick=()=>openBook(code,btn);
   renderLine(code);
 }
 window.addEventListener('storage',e=>{
   for(const code of cards.keys())if(!e.key||e.key===key(code)){
     if(warnings.has(code))continue;
     cache.delete(code);renderLine(code);
     if(active===code)renderBook();
   }
 });
})();
