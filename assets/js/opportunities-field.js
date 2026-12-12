(() => {
 const $=s=>document.querySelector(s), links=[...document.querySelectorAll('.farm-switch a')], panels=links.map(a=>$(a.hash));
 function show(i,jump){
   panels.forEach((p,j)=>{p.hidden=i!==j;links[j].setAttribute('aria-current',String(i===j))});
   if(jump) $('#opportunities').scrollIntoView();
 }
 function visit(){
   const i=links.findIndex(a=>a.hash===location.hash);
   if(i>=0||!panels.some(p=>p.hidden)||location.hash==='#opportunities') show(Math.max(0,i),i>=0);
 }
 links.forEach((a,i)=>a.addEventListener('click',e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   e.preventDefault();
   if(location.hash!==a.hash)history.pushState(null,'',a.hash);
   show(i,false);
 }));
 window.addEventListener('hashchange',visit);
 window.addEventListener('pageshow',visit);
 visit();
 const chart=$('#crop-matrix'), more=$('#more-parishes'), data=window.PULSE_FARM;
 if(!data?.rows?.length){chart.textContent='See the full report below for prices.';return}
 const {rows,crops}=data;
 const valid=row=>row.prices.some(Number.isFinite);
 const money=n=>'J$'+n.toLocaleString('en-US');
 const scale=['#faedc3','#eed07c','#c0d7eb','#8caacb','#546e9a','#394e80','#242c53'];
 const values=rows.flatMap(row=>row.prices).filter(Number.isFinite);
 const low=Math.min(...values), range=Math.max(...values)-low;
 let picked;
 function cell(tag,txt,root){
   const n=document.createElement(tag); n.textContent=txt;root.append(n);return n;
 }
 const head=cell('div','',chart);
 ['Parish','Scotch bonnet','Escallion','Carrot','Green cabbage','Sweet pepper'].forEach(s=>cell('span',s,head));
 function choose(row,i,b){
   const price=row.prices[i];
   const other=rows.filter(r=>r!==row&&Number.isFinite(r.prices[i])).sort((a,c)=>Math.abs(c.prices[i]-price)-Math.abs(a.prices[i]-price))[0];
   picked?.setAttribute('aria-pressed','false'); picked=b;b.setAttribute('aria-pressed','true');
   $('#crop-kind').textContent=crops[i]+' · '+row.parish;
   $('#crop-value').textContent=money(price);
   $('#crop-compare').textContent=other?'In '+other.parish+', farmers got '+money(other.prices[i])+' for the same weight.':'No other parish had a matching price.';
   if(window.islandMotion?.current()&&typeof b.animate==='function')$('#crop-value').animate([{transform:'translateY(5px)',opacity:.5},{transform:'none',opacity:1}],{duration:230});
 }
 const extra=[];
 rows.slice().sort((a,b)=>Number(valid(b))-Number(valid(a))||a.parish.localeCompare(b.parish)).forEach(row=>{
   const line=cell('div','',chart);cell('span',row.parish,line);
   if(!valid(row)){extra.push(line);line.hidden=true}
   crops.forEach((crop,i)=>{
     const v=row.prices[i],title=crop+' in '+row.parish;
     if(!Number.isFinite(v)){
       const gap=cell('span','–',line);
       gap.className='no-quote';
       gap.title=title+' · '+(row.grades[i]?'Different grade ('+row.grades[i]+')':'No matching price');
       gap.setAttribute('aria-label',gap.title);
       return;
     }
     const b=cell('button',v.toLocaleString('en-US'),line);
     b.type='button';b.setAttribute('aria-label',title+', '+v+' Jamaican dollars per kilogram');
     b.setAttribute('aria-pressed','false');b.title=title+' · '+money(v)+'/kg';
     const shade=Math.round((v-low)/(range||1)*(scale.length-1));
     b.style.backgroundColor=scale[shade];b.style.color=shade>3?'#fff':'#172038';
     b.addEventListener('click',()=>choose(row,i,b));
     if(row.parish==='St. Andrew'&&i===0)choose(row,i,b);
   });
 });
 more.hidden=!extra.length;
 more.addEventListener('click',()=>{
   const reveal=more.getAttribute('aria-expanded')!=='true';
   more.setAttribute('aria-expanded',String(reveal));
   more.textContent=reveal?'Hide blank rows':'Show all 14 parishes';
   extra.forEach(line=>line.hidden=!reveal);
 });
})();
