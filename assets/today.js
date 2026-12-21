// The home strip and Mood Reader use the same validated, de-duplicated inputs.
// Report tags measure coverage. Only a published account can have a tone.
(()=>{
'use strict';
const root=document.querySelector('.yardwire');
const feed=window.Daily;
if(!root||!feed)return;
const home=root.classList.contains('home-wire');
const labels={hope:'Hope',pressure:'Pressure',mixed:'Mixed',other:'Unclear'};
let allTopics=false,issue='';
let expanded=!home,section=home||location.hash==='#headlines'?'news':'voices',span=home?1:7,filter='',limit=3,detail=home;
const date=(d,year=false)=>new Date(d+'T12:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',...(year?{year:'numeric'}:{}),timeZone:'UTC'});
const move=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
const count=(n,s)=>n+' '+s+(n===1?'':'s');
const tags=row=>row.topic.split(' · ');
const tally=rows=>{
 const result=new Map();
 for(const row of rows)for(const t of new Set(tags(row)))result.set(t,1+(result.get(t)||0));
 return [...result].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
};
const group=(id,title,active,extra='')=>'<button type="button" data-do="'+id+'" aria-pressed="'+active+'" '+extra+'>'+title+'</button>';
const mark=(id)=>'<span aria-hidden="true" class="yw-face">'+feed.faces[id]+'</span>';
const dateRange=(d,n)=>n===1?date(d):date(move(d,1-n))+' – '+date(d);
function card(row){
 const isStory=!!row.pub;
 const tag=isStory?row.pub+(row.headline?'':' · Topic'):row.publisher+' · '+(row.automatic?'Letter · automatic label':row.reviewed?'Letter · editorial read':row.kind);
 const headline=isStory?(row.headline||row.subject||'Open the publisher’s report'):row.voice;
 const href=row.source.replaceAll('"','&quot;').replaceAll('<','&lt;');
 const info=isStory?row.topic:mark(row.tone)+labels[row.tone]+' · '+row.topic;
 return '<li><div class="yw-by">'+info+'</div><p>'+(isStory||row.automatic||row.reviewed?'':row.speaker+' · ')+headline+'</p><a rel="noopener noreferrer" target="_blank" href="'+href+'">'+date(row.date)+' · '+tag+'</a></li>';
}
function visible(){
 return home||['','#today','#country','#mood','#headlines','#voices'].includes(location.hash);
}
function show(){
 root.hidden=!visible();
 if(root.hidden)return;
 const back=root.contains(document.activeElement)?document.activeElement.dataset.do:null;
 const data=feed.snapshot(),now=data.today;
 const weekStart=move(now,-6);
 const latest=home?data.reports.reduce((day,r)=>r.date>=weekStart&&r.date<=now&&r.date>day?r.date:day,''):'';
 const previous=!!latest&&latest!==now;
 const editionRows=data.reports.filter(r=>r.date===(latest||now)),topics=tally(editionRows);
 const stale=data.error||!data.check||Date.now()-Date.parse(data.check.at)>14*3600000;
 const leader=topics[0];
 const headline=leader&&editionRows.filter(r=>tags(r).includes(leader[0])&&r.headline).sort((a,b)=>a.headline.length-b.headline.length)[0];
 const title=data.loading?'Checking the latest edition…':!leader?'See what’s on in Jamaica':headline?.headline||leader[0]+' · '+count(leader[1],'report');
 const edition=previous?'Recent':'Today';
 root.classList.toggle('yw-animate',!!window.islandMotion?.current());
 const source=stale&&!data.loading?'Check delayed':headline?.pub||'Jamaica Pulse';
 const stamp=date(latest||now,previous&&latest.slice(0,4)!==now.slice(0,4));
 let html=home?'<button type="button" class="yw-pill" aria-controls="briefing" aria-expanded="'+expanded+'" data-do="open" data-span="'+(previous||data.loading?7:1)+'">'+
  '<span class="yw-day">'+edition+' <time datetime="'+(latest||now)+'">'+stamp+'</time></span><b>'+title+'</b>'+
  '<span class="yw-extra">'+source+'</span><strong>'+(expanded?'Close':'Explore')+'</strong>'+
  '<span class="yw-knob" aria-hidden="true">'+(expanded?'−':'+')+'</span></button>':'';
 html+='<div id="briefing" class="yw-body"'+(expanded?'':' hidden')+'>';
 if(expanded){
  const news=section==='news';
  const from=move(now,1-span);
  const rows=(news?data.reports:data.voices).filter(r=>r.date>=from&&r.date<=now);
  const period=dateRange(now,span);
  const sorted=tally(rows);
  const options=new Map(sorted);
  if(filter&&news&&!options.has(filter))filter='';
  if(home&&news&&headline)rows.sort((a,b)=>Number(b===headline)-Number(a===headline));
  const toned=!filter?rows:rows.filter(r=>news?tags(r).includes(filter):r.tone===filter);
  const focus=tally(toned);
  if(news||!focus.some(([key])=>issue===key))issue='';
  if(issue&&focus.findIndex(([key])=>issue===key)>2)allTopics=true;
  const selected=issue?toned.filter(row=>tags(row).includes(issue)):toned;
  const n=rows.length;
  html+='<div class="yw-head"><div><b class="yw-kicker">'+(news?'In the news':'Published voices')+' · '+period+'</b><h2>'+(news?'What’s making news?':'What’s behind the mood?')+'</h2></div>'+
   '<div class="yw-modes" role="group" aria-label="Choose what to count">'+group('news','News',news)+group('voices','Voices',!news)+'</div></div>';
  html+='<div class="yw-line"><span>'+(data.loading?'Checking…':!data.checked?'Check unavailable':news?count(n,'report'):count(n,'account')+' · Not a poll')+'</span><div role="group" aria-label="Time in Jamaica">'+group('one','Today',span===1)+group('week','7 days',span===7)+'</div></div>';
  if(!news&&data.checked){
   html+='<div class="yw-faces" role="group" aria-label="Filter accounts by tone">'+Object.keys(labels).map(id=>{
    const num=rows.filter(r=>r.tone===id).length;
    return group(id,mark(id)+'<b>'+num+'</b><span>'+labels[id]+'</span>',filter===id);
   }).join('')+'</div>';
  }
  if(news&&sorted.length)html+='<div class="yw-tags" role="group" aria-label="Filter by news topic">'+group('all','All',!filter)+sorted.slice(0,allTopics?sorted.length:3).map(([key,num],i)=>group('topic'+i,key+' <b>'+num+'</b>',filter===key)).join('')+(sorted.length>3?'<button type="button" data-do="topics">'+(allTopics?'Fewer topics':'All topics')+'</button>':'')+'</div>';
  if(!news&&n){
    if(toned.length){
     html+='<div class="yw-read"><b>'+(filter?labels[filter]+' · '+count(toned.length,'account'):'Most mentioned')+'</b>'+(focus.length>3?'<button type="button" data-do="factors" aria-expanded="'+allTopics+'">'+(allTopics?'Top three':'All '+focus.length+' topics')+'</button>':'<span>Choose a topic</span>')+'</div>';
     html+='<div class="yw-factors" role="group" aria-label="Topics mentioned in these accounts">'+focus.slice(0,allTopics?focus.length:3).map(([tag,num],i)=>{
       const value=(num/toned.length*100).toFixed(2);
       return group('factor'+i,'<span>'+tag+'</span><i aria-hidden="true"><i style="width:'+value+'%"></i></i><b>'+num+'</b>',issue===tag,'aria-label="'+tag+', '+num+' of '+toned.length+' accounts"');
     }).join('')+'</div>';
    }
  }
  if(!data.loading&&!selected.length){
    html+='<p class="yw-none">'+(!data.checked?'Couldn’t load the latest check. Try again later.':filter?'No accounts with this tone in the selection.':news?'No reports available for this period.':'No accounts in this selection. We can’t infer how people felt.')+'</p>';
   if(home&&news&&!filter)html+='<div class="yw-row"><a href="/events.html#list">Browse events in Jamaica</a></div>';
   if(filter)html+='<div class="yw-row"><button type="button" data-do="all">Clear filter</button></div>';
  }else if(selected.length){
   if(detail||filter||news||issue){
    html+='<ol class="yw-list">'+selected.slice(0,limit).map(card).join('')+'</ol>';
   }
   if(issue){
    const linked=data.reports.filter(r=>r.date>=from&&r.date<=now&&tags(r).includes(issue));
    html+='<details class="yw-method yw-also"><summary>In the news · '+count(linked.length,'report')+' on this topic</summary>'+
      (linked.length?'<p>Separate coverage in the same period. These reports don’t tell us what prompted a particular letter or interview.</p><ol class="yw-list">'+linked.map(card).join('')+'</ol>':'<p>No matching reports in our selection for these dates.</p>')+'</details>';
   }
   html+='<div class="yw-row">'+(filter||issue?'<button type="button" data-do="all">Clear filter</button>':'')+(!detail&&!filter&&!news&&!issue?'<button type="button" data-do="reasons">See what people said</button>':limit<selected.length?'<button type="button" data-do="more">Show more ('+(selected.length-limit)+')</button>':'')+
   (detail&&!home&&!news?'<button type="button" data-do="hide">Show less</button>':'')+
   (news?'<a href="/pulse.html#newsroom">All news sources</a>':'')+
   (home?'<a href="/people.html#today">Open Mood Reader</a>':'<a href="/people.html#polls">See published polls</a>')+'</div>';
  }
  if(news&&!filter)html+='<div class="yw-video-desk" hidden></div>';
  html+='<div class="yw-check">'+data.stamp+'</div><details class="yw-method"><summary>How to read this</summary><p>'+(news?'We count linked reports from Nationwide and JIS. Where a headline is missing, a short subject label is marked Topic. The home strip shows a short headline from a frequently covered topic. Topics can overlap. Several stories may cover the same event. Counts show coverage, not popularity.':'One account per source link. The faces label language in selected interviews, testimony and letters. Letter summaries marked editorial were reviewed on 17 Dec 2026. Other letters are automatically tagged and can be misread. Unclear means no reliable tone. Topics can overlap. They show what came up, not what caused a national mood.')+'</p>'+
   '<p>Dates use Jamaica time. The rolling week includes today. '+(data.checked?'Editorial review '+date(data.checked.checked.slice(0,10))+' '+data.checked.checked.slice(0,4)+'. ':'')+(data.check?'Last feed check covered '+(data.check.sources.join(', ')||'no publishers')+'.':'No recent feed check available.')+'</p></details>';
 }
 const wasOpen=root.querySelector('.yw-method:not(.yw-also)')?.open;
 root.innerHTML=html+'</div>';
 // A separate reading shelf. Never feed the clips into topic or tone totals.
 const reel=root.querySelector('.yw-video-desk');
 if(reel){
  const clips=data.press.filter(r=>r.video&&Date.now()-Date.parse(r.published)<7*86400000);
  const latest=clips.filter((r,i)=>clips.findIndex(v=>v.pub===r.pub)===i);
  if(latest.length){
   reel.hidden=false;
   reel.innerHTML='<a href="/pulse.html#news-videos">Newsroom videos · Past 7 days</a>';
   for(const clip of latest){
    const a=document.createElement('a'),line=document.createElement('span');
    a.href=clip.source;a.target='_blank';a.rel='noopener noreferrer';
    line.textContent=clip.pub+' · '+new Date(clip.published).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'America/Jamaica'})+' · YouTube';
    a.append(line,clip.headline);reel.append(a)
   }
  }
 }
 if(wasOpen&&expanded)root.querySelector('.yw-method:not(.yw-also)').open=true;
 if(back)root.querySelector('[data-do="'+back+'"]')?.focus({preventScroll:true});
}
root.addEventListener('click',e=>{
 const cmd=e.target.closest('[data-do]')?.dataset.do;
 if(!cmd)return;
 if(cmd==='news'||cmd==='voices'||cmd==='week'||cmd==='one'||Object.hasOwn(labels,cmd)||cmd==='all'||cmd==='hide')allTopics=false;
 if(!cmd.startsWith('factor')&&!['week','one','more','open'].includes(cmd))issue='';
 const lastLimit=limit,same=cmd===section;
 let target=cmd;
 if(cmd!=='more'&&cmd!=='topics')limit=3;
 if(cmd==='open'){
  expanded=!expanded;detail=true;
  if(expanded){section='news';span=Number(e.target.closest('[data-do]').dataset.span);filter=issue='';allTopics=false}
 }
 else if(['news','voices'].includes(cmd)){
  if(!same){section=cmd;filter='';span=section==='voices'?7:1}
  detail=true;
 }else if(cmd==='week'||cmd==='one'){span=cmd==='one'?1:7;if(section==='news')filter='';detail=true}
 else if(cmd==='more'){limit+=3}
 else if(cmd==='hide'||cmd==='all'){filter='';detail=home;target=section}
 else if(cmd==='topics'){allTopics=!allTopics;if(!allTopics)filter=''}
 else if(cmd==='factors'){allTopics=!allTopics;issue=''}
 else if(/^factor\d+$/.test(cmd)){
  const {voices,today}=feed.snapshot();
  const range=voices.filter(r=>r.date>=move(today,1-span)&&r.date<=today&&(!filter||r.tone===filter));
  const key=tally(range)[Number(cmd.slice(6))]?.[0];
  issue=key===issue?'':key||'';detail=true;
 }
 else if(cmd==='reasons'){detail=true;target='first'}
 else if(Object.hasOwn(labels,cmd)){filter=filter===cmd?'':cmd;detail=true}
 else if(/^topic\d+$/.test(cmd)){
  const {reports,today}=feed.snapshot();
  const key=tally(reports.filter(r=>r.date>=move(today,1-span)))[Number(cmd.slice(5))]?.[0];
  filter=key===filter?'':key||'';detail=true;
 }
 show();
 const el=cmd==='more'?root.querySelectorAll('.yw-list a')[lastLimit]:target==='first'?root.querySelector('.yw-list a'):root.querySelector('[data-do="'+target+'"]');
 if(el){el.focus({preventScroll:true});el.scrollIntoView({block:'nearest',behavior:'instant'})}
});
document.addEventListener('pulse-checked',show);
addEventListener('hashchange',()=>{
 if(!home&&['#headlines','#voices'].includes(location.hash)){
  section=location.hash==='#headlines'?'news':'voices';filter=issue='';limit=3;detail=false
 }
 show()
});
show();
if(home)feed.watch();
})();
