(()=>{
 const $=id=>document.getElementById(id),keys=['where','role','type','hours'],{active,checked}=window.workBoard;
 const date=s=>new Date(s+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
 const option=(key,v)=>[...$(key).options].find(o=>o.value===v)?.textContent;
 const params=new URLSearchParams(location.search);
 keys.forEach(k=>{if(option(k,params.get(k)))$(k).value=params.get(k)});
 const board=$('openings');
 $('job-filters').onsubmit=e=>e.preventDefault();
 function display(){
  const all=active(),terms=$('query').value.trim().toLowerCase().split(/\s+/);
  const query=new URLSearchParams();
  for(const key of keys)if($(key).value)query.set(key,$(key).value);
  history.replaceState(null,'',location.pathname+(query.size?'?'+query:'')+location.hash);
  const rows=all.filter(j=>keys.every(k=>!$(k).value||$(k).value===j[k]||k==='type'&&$(k).value==='full'&&j.id==='su-744000167479509')&&terms.every(t=>[j.title,j.brief,j.place,j.employer,option('role',j.role),option('where',j.where)].join(' ').toLowerCase().includes(t)));
  $('count').textContent=rows.length+' of '+all.length+' checked openings';
  $('board-date').textContent='Latest manual check · '+(checked?date(checked):'Unavailable')+' · Jamaica time. Confirm availability at source.';
  board.innerHTML=rows.map(j=>`<article class="opening" id="${j.id}" tabindex="-1"><div><span class="folio">${j.employer}</span><h2>${j.title}</h2><p>${j.brief}</p><p class="basis">${j.basis}</p></div><dl>
    <dt>Location</dt><dd>${j.where==='remote'?'Remote · ':''}${j.place}</dd><dt>Type</dt><dd>${option('type',j.type)}${j.term?' · '+j.term:j.id==='su-744000167479509'?' · Full-time':''}</dd>
    <dt>Hours</dt><dd>${option('hours',j.hours)}</dd><dt>Pay</dt><dd>${j.pay||'Not disclosed'}</dd><dt>Deadline</dt><dd>${j.deadline?date(j.deadline):'Not stated'}</dd><dt>Checked</dt><dd>${date(j.checked)}</dd></dl>
    <div><a class="ink" href="${j.url}" aria-label="${j.title} · original application details">${j.deadline?'How to apply · PDF':'View &amp; apply'}</a><a class="perma" href="#${j.id}">Link to role</a></div></article>`).join('')||`<div class="notice"><h2>${all.length?'No verified match':'Due for a fresh check'}</h2><p>${all.length?'No posting in this selection matches every filter. Try another field or schedule.':'The last checks have expired. We’ll show jobs here after the next employer review.'}</p><a href="skills-jamaica.html">Explore skills instead</a></div>`;
 }
 $('job-filters').oninput=()=>{if(location.hash)history.replaceState(null,'',location.pathname);display()};
 $('clear').onclick=()=>{$('job-filters').reset();history.replaceState(null,'',location.pathname);display();$('query').focus()};
 display();const target=$(location.hash.slice(1));
 if(target)target.scrollIntoView();else if(location.hash)board.insertAdjacentHTML('afterbegin','<p class="notice">That posting is outside this selection or needs rechecking.</p>');
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)display()});
})();
