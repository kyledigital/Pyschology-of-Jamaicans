(()=>{
 const $=id=>document.getElementById(id),keys=['where','role','type','hours'],data=window.workBoard;
 const date=s=>new Date(s+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'America/Jamaica'});
 const option=(key,v)=>[...$(key).options].find(o=>o.value===v)?.textContent;
 const params=new URLSearchParams(location.search);
 keys.forEach(k=>{if(option(k,params.get(k)))$(k).value=params.get(k)});
 const board=$('openings');
 $('job-filters').onsubmit=e=>e.preventDefault();
 function node(tag,content,cls){
  const el=document.createElement(tag);
  if(content)el.textContent=content;
  if(cls)el.className=cls;
  return el
 }
 function link(url,title,cls){
  const a=node('a',title,cls);a.href=url;return a
 }
 function card(j){
  const article=node('article','','opening'),main=node('div'),meta=node('dl'),actions=node('div');
  article.id=j.id;article.tabIndex=-1;
  main.append(node('span',j.employer,'folio'),node('h2',j.title));
  const badge=node('span',option('role',j.role)||'Work','job-family');badge.dataset.role=j.role;main.prepend(badge);
 if(j.brief){const extra=node('details');extra.append(node('summary','Role details'),node('p',j.brief));main.append(extra)}
  main.append(node('p',j.basis,'basis'));
  const fact=(key,value)=>meta.append(node('dt',key),node('dd',value));
  fact('Location',(j.where==='remote'?'Remote · ':'')+j.place);
  fact('Type',option('type',j.type)+(j.term?' · '+j.term:j.fullTime&&j.type!=='full'?' · Full-time':''));
  if(j.hours!=='unknown')fact('Hours',option('hours',j.hours));
  if(j.pay)fact('Pay',j.pay);
  if(j.deadline)fact('Deadline',date(j.deadline));
  const missing=[!j.pay&&'pay',!j.deadline&&'deadline',j.hours==='unknown'&&'hours'].filter(Boolean);
  if(missing.length)fact('Check '+(j.feed?'post':'notice'),missing.join(', '));
  if(j.published)fact('First posted',date(j.published));
  fact('Checked',date(j.checked)+(j.feed?'':' · manual'));
  const apply=link(j.url,j.feed?'View & apply':'How to apply · PDF','ink');
  apply.setAttribute('aria-label',apply.textContent+' · '+j.title);
  const share=link('#'+j.id,'Link to role','perma');share.setAttribute('aria-label','Link to role · '+j.title);
  const draft=link('/workshop.html#cv/'+encodeURIComponent(j.id),'Make a CV','lj-role');
  draft.setAttribute('aria-label','Make a CV for '+j.title);
  actions.append(apply,draft,share);
  article.append(main,meta,actions);return article
 }
 function markShared(){
  for(const card of board.querySelectorAll('.opening'))card.classList.toggle('is-linked','#'+card.id===location.hash)
 }
 window.addEventListener('hashchange',markShared);
 const fields=node('details','','opening-fields');
 const fieldBars=node('div','','field-bars');
 fields.append(node('summary','See openings by field'),node('p','Counts use your search, location, type and hours. Choose a field to filter the list.'),fieldBars);
 $('job-filters').after(fields);
 function chart(scope){
   const options=Array.from($('role').options).slice(1);
   const totals=options.map(o=>[o,scope.filter(j=>j.role===o.value).length]).filter(pair=>pair[1]>0);
   totals.sort((a,b)=>b[1]-a[1]);
   fields.hidden=!totals.length;
   const active=fieldBars.contains(document.activeElement)?document.activeElement.dataset.field:null;
   fieldBars.replaceChildren(...totals.map(([o,n])=>{
     const btn=node('button'), bar=node('i');
     btn.type='button';
     btn.dataset.field=o.value;
     btn.setAttribute('aria-pressed',String(o.selected));
     bar.style.setProperty('--filled',100*n/scope.length+'%');
     btn.append(node('span',o.textContent),bar,node('b',String(n)));
     btn.onclick=()=>{
       $('role').value=o.selected?'':o.value;
       $('role').dispatchEvent(new Event('input',{bubbles:true}));
     };
     return btn;
   }));
   if(active)Array.from(fieldBars.children).find(el=>el.dataset.field===active)?.focus({preventScroll:true});
 }
 function display(){
  if(!data.loaded)return;
  const all=data.active(),terms=$('query').value.trim().toLowerCase().split(/\s+/);
  const query=new URLSearchParams();
  for(const key of keys)if($(key).value)query.set(key,$(key).value);
  const search=query.size?'?'+query:'';
  if(search!==location.search)history.replaceState(null,'',location.pathname+search+location.hash);
  const scope=all.filter(j=>keys.every(k=>k==='role'||!$(k).value||$(k).value===j[k]||k==='type'&&$(k).value==='full'&&j.fullTime)&&
   terms.every(t=>[j.title,j.brief,j.place,j.employer,option('role',j.role),option('where',j.where)].join(' ').toLowerCase().includes(t)));
  chart(scope);
  const rows=scope.filter(j=>!$('role').value||j.role===$('role').value);
  $('count').textContent=rows.length+' of '+all.length+' checked openings';
  const status=['Daily employer checks',...data.dates.map(date),...data.issues];
  if(data.completedAt)status.push(new Date(data.completedAt).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:'America/Jamaica'})+' Jamaica time');
  const manual=all.filter(j=>!j.feed).length;
  if(manual)status.push(manual+' manually checked '+(manual===1?'notice':'notices'));
  $('board-date').textContent=status.join(' · ')+'. Confirm availability before applying.';
  const parts=rows.map(card);
  if(location.hash&&!rows.some(j=>'#'+j.id===location.hash)){
   parts.unshift(node('p',all.some(j=>'#'+j.id===location.hash)?'Reset the filters to see this posting.':'That posting is no longer in the checked list.','notice'))
  }
  if(!rows.length){
   const box=node('div','','notice');
   box.append(node('h2',all.length?'No verified match':'No checked openings'),
    node('p',all.length?'Try another field or schedule.':data.issues.length?'Some sources are unavailable. Check again later.':'There are no current matches in this selection.'),
    link('skills-jamaica.html','Explore skills instead'));
   parts.push(box)
  }
  const focus=document.activeElement,previous=focus?.closest('.opening')?.id;
  board.replaceChildren(...parts);markShared();
  if(previous)$(previous)?.querySelector(focus.classList.contains('perma')?'.perma':'.ink')?.focus({preventScroll:true})
 }
 $('job-filters').oninput=()=>{if(location.hash)history.replaceState(null,'',location.pathname);display()};
 $('clear').onclick=()=>{$('job-filters').reset();history.replaceState(null,'',location.pathname);display();$('query').focus()};
 data.ready.then(()=>{
  display();
  if(location.hash)($(location.hash.slice(1))?.closest('.opening')||board.querySelector('.notice'))?.scrollIntoView();
  window.addEventListener('jobs-ready',display)
 });
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)display()});
})();
