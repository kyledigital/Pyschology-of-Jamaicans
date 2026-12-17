(() => {
 'use strict';
 const $=id=>document.getElementById(id);
 const {lenses,stories,sample}=window.countryRecords;
 const lens=$('lens'),root=$('country-view'),base=$('existing-reader');
 const print=window.countryPrint;
 const anchor=([label,href])=>`<a href="${href}" ${href.startsWith('https:')?'target="_blank" rel="noopener noreferrer"':''}>${label}</a>`;
 const issue=window.ATMOSPHERE?.polls?.find(p=>p.topic==='Biggest concerns');
 const evidence=(text)=>`<div class="cr-gap"><b>Insufficient evidence</b><p>${text}</p></div>`;
 const reliable=r=>r && r.sources?.length && r.sources.every(s=>s[1]?.startsWith('https://')) &&
   r.scope && r.period && (r.callout || r.stage || (r.rows?.length && r.rows.every(([label,n,display])=>label&&Number.isFinite(n)&&n>=0&&n<=r.max&&display)));
 function sentiment(row){
   const intent=row.opinion==='intent';
   const survey=intent?window.ATMOSPHERE?.polls?.find(r=>r.publisher?.startsWith('LAPOP')):issue;
   const value=intent?57:issue?.answers?.find(x=>x.label===row.opinion)?.value;
   if(!row.opinion || !Number.isFinite(value) || !survey?.source || !survey?.sample || !survey?.fieldwork)
     return evidence(row.gap||'A dated, comparable opinion sample is unavailable.');
   if(intent&&survey.fieldwork!=='7 July – 5 September 2023')return evidence('Matching migration survey dates unavailable.');
   if(!intent&&survey.fieldwork!=='5–28 September 2026')return evidence('Matching issue survey dates unavailable.');
   const question=intent?'Do you have intentions to go live or work in another country in the next three years?':survey.question;
   const source=intent?survey.source.replace(/#page=\d+$/,'#page=39'):survey.source;
   return `<div class="cr-gauge" style="--v:${value}%"><strong>${value}%</strong></div>
     <div><h3>${intent?'Intended to live or work abroad within three years':'Named '+row.opinion.toLowerCase()+' as Jamaica’s biggest problem'}</h3>
       <p>${intent?'A 2023 intention cannot tell us who actually left.':'This measures priority. It cannot tell us who approves of a policy.'}</p>
       <div class="cr-cite">${anchor([survey.publisher,source])} · ${survey.fieldwork} · ${survey.sample} · Jamaica</div>
       <details><summary>Question &amp; sample</summary><p>“${question}”</p><p>${survey.method} ${intent?anchor(['Survey methods',survey.methodSource]):'The publisher lists selected answers. We show one response from the national sample.'}</p></details>
     </div>`;
 }
 function showLens(key){
   const studying=window.studyGuide?.accepts(key);
   $('study-guide').hidden=!studying;
   $('lens-panel').hidden=!!studying;
   if(studying){
     lens.value=key;
     window.studyGuide.open(key);
     return;
   }
   const row=lenses[key];
   const valid=reliable(row);
   lens.value=key;
   const sub=['migration','housing','trade'].includes(key)?'Opportunity':'Everyday life';
   const plot=!valid?evidence('The figures, date or source could not be verified.'):
     row.rows?row.rows.map(([label,n,v],i)=>`<div class="cr-measure" style="--delay:${65*i}ms"><div><span>${label}</span><b>${v}</b></div>
       <div class="cr-track"><i style="width:${100*n/row.max}%"></i></div></div>`).join(''):
     row.stage?row.stage.map(([label,v])=>`<div class="cr-stage">${label}<b>${v}</b></div>`).join(''):
     `<b class="cr-big">${row.callout}</b><p>${row.caption}</p>`;
   $('lens-panel').innerHTML=`<div class="cr-deck">
    <div class="cr-picture">${print(key,'lens-ink')}<div class="cr-stamp">${sub} · Illustration</div></div>
    <div class="cr-facts"><div class="cr-flag">Measured facts &nbsp; / &nbsp; ${row.period||'Date unavailable'}</div>
      <h2>${row.title}</h2><p>${valid?row.lead:''}</p>${key==='welfare'?'<p><a href="/support.html">Find help with food, shelter or PATH</a></p>':key==='education'?'<p><a href="/support.html#award">Compare funding for school or university</a></p>':''}
      <div class="cr-plot"><div class="cr-unit">${row.unit}</div>${plot}</div>
    </div></div>
    <div class="cr-evidence"><span>${row.scope||'Scope unavailable'}</span>${valid?row.sources.map(anchor).join(' '):''}${row.link?anchor(row.link):''}</div>
    <div class="cr-bounds">${valid?row.limit:''} ${key==='services'?'The figures cover this hospital alone.':'No parish breakdown used here.'}</div>
    <div class="cr-voices"><div class="cr-flag">What people said<span>${row.opinion==='intent'?'Migration intentions':row.opinion?'National issue survey':'Evidence check'}</span></div>${sentiment(row)}</div>`;
   $('lens-status').textContent=lens.selectedOptions[0].text+ '. '+(valid?row.lead:'Evidence unavailable.');
 }
 let at=0;
 const storyEl=$('rx-content');
 function story(index){
   at=(index+stories.length)%stories.length;
   const s=stories[at];
   const total=s.rows?.reduce((sum,row)=>sum+row[1],0);
   const ok=s.wave?.[1]?.startsWith('https://')&&sample&&s.rows?.length===3&&s.rows.every(([name,n])=>name&&Number.isFinite(n)&&n>=0)&&total>0&&total<=100;
   const points=ok?[...s.rows,...(total<100?[['Unspecified',100-total]]:[])]:[];
   const plot=ok?`<div class="cr-flag">Opinion survey</div><div class="cr-cite">${anchor(s.wave)}<br>${sample}</div>
    <div class="rx-scale" aria-hidden="true">${points.map(([,v])=>`<span style="width:${v}%"></span>`).join('')}</div>
    <div class="rx-labels">${points.map(([name,v])=>`<div><b>${v}%</b>${name}</div>`).join('')}</div>
    <p>${s.limit}</p>`:evidence('No verified aggregate reaction sample for this story. A blank reading means unknown, never zero.');
   $('rx-count').textContent=(at+1)+' / '+stories.length;
   storyEl.innerHTML=`<div class="rx-story"><div class="rx-illustration">${print(s.art,'story-ink')}<span class="cr-stamp">Illustration</span></div>
     <div class="rx-copy"><div class="cr-flag">${s.tag} · ${s.date}</div><h3>${s.title}</h3><p>${s.text}</p>${anchor(s.source)}</div></div>
     <div class="rx-result">${plot}<details><summary>What changed &amp; why?</summary>
      <p>${ok||!s.rows?s.before:'Comparison unavailable.'}</p>
      <p>${ok?'The report does not detail interview mode or weighting. ':''}No likes, comments or headlines enter the bar or the election scenario. A survey cannot establish what caused people to respond this way.</p></details></div>`;
 }
 $('rx-prev').addEventListener('click',()=>story(at-1));
 $('rx-next').addEventListener('click',()=>story(at+1));
 $('reactions').addEventListener('keydown',e=>{
   if(!['ArrowRight','ArrowLeft'].includes(e.key)||e.altKey||e.ctrlKey||e.metaKey)return;
   e.preventDefault();story(at+(e.key==='ArrowRight'?1:-1));
 });
 let down;
 storyEl.addEventListener('pointerdown',e=>{down=e.pointerType==='touch'&&e.isPrimary?[e.clientX,e.clientY]:null});
 storyEl.addEventListener('pointercancel',()=>{down=null});
 storyEl.addEventListener('pointerup',e=>{
   if(!down)return;
   const x=e.clientX-down[0],y=e.clientY-down[1];down=null;
   if(Math.abs(x)>55&&Math.abs(x)>2*Math.abs(y))story(at+(x<0?1:-1));
 });
 function route(){
   const hash=location.hash.slice(1);
   if(hash==='compare-places'){ location.replace('family.html'); return; }
   const key=hash.startsWith('lens-')?hash.slice(5):'';
   const isLens=Object.hasOwn(lenses,key)||window.studyGuide?.accepts(key);
   const active=isLens||['','today','country','household','reactions','anancy'].includes(hash);
   root.hidden=!active;base.hidden=active;
   document.querySelector('.skip').href=active?'#lens':'#controls';
   document.body.classList.toggle('country-open',active);
   $('country-link').removeAttribute('aria-current');
   if(!active)return;
   document.querySelectorAll('[data-mode]').forEach(el=>el.removeAttribute('aria-current'));
   $('country-link').setAttribute('aria-current','page');
   const next=isLens?key:hash==='country'||!hash?'cost':lens.value;
   showLens(next);
   if(hash==='household'||hash==='reactions'){
    $(hash).focus({preventScroll:true});
    $(hash).scrollIntoView({block:'start',behavior:'instant'});
   } else if(hash==='country'||isLens) window.scrollTo(0,0);
 }
 lens.addEventListener('change',()=>{
   showLens(lens.value);
   history.replaceState(null,'','#lens-'+lens.value);
 });
 window.addEventListener('hashchange',route);
 // #lens is the skip target, not a new view.
 document.querySelector('.skip').addEventListener('click',e=>{
   if(!root.hidden){e.preventDefault(); lens.focus()}
 });
 story(0);route();
})();
