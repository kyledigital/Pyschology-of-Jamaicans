/* Combine two public calendars with the hand-checked programme. No third-party requests. */
(() => {
  'use strict';
  const day=86400000;
  const sources={
    jtb:['Jamaica Tourist Board','www.visitjamaica.com'],
    ts:['Touchstone Link','touchstonelink.com']
  };
  const dateOK=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().startsWith(s);
  const stampOK=s=>typeof s==='string'&&s.endsWith('-05:00')&&Number.isFinite(Date.parse(s));
  const hourOK=s=>typeof s==='string'&&/^(?:[01]\d|2[0-3]):[0-5]\d$|^$/.test(s);
  const fold=t=>t.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
  const label=s=>new Date(s).toLocaleDateString('en-GB',{timeZone:'America/Jamaica',day:'numeric',month:'short',year:'numeric'});
  function valid(e,key,stamp){
    if(!e||!new RegExp('^'+key+'-[0-9a-f]{20}$').test(e.id))return false;
    if(![e.title,e.town,e.venue,e.kind].every(s=>typeof s==='string'&&s.trim()&&s.length<=180&&!/[<>]/.test(s)))return false;
    if(!dateOK(e.start)||!dateOK(e.end)||e.end<e.start||!hourOK(e.time)||!hourOK(e.until)||!stampOK(e.seen)||Date.parse(e.seen)>Date.parse(stamp))return false;
    try{
      const u=new URL(e.url);
      return u.origin==='https://'+sources[key][1]&&!u.username&&!u.password&&!u.search&&!u.hash&&u.pathname.startsWith('/event/');
    }catch{return false}
  }
  function combine(data,editorial,now=Date.now()){
    const cards=editorial.map(e=>({...e}));
    const byLink=new Map(cards.map(e=>[e.url,e]));
    const byTitle=new Map(cards.map(e=>[e.start+fold(e.title),e]));
    const ids=new Set(),withdrawn=new Set();
    const checks=[];
    const fallbacks=[];
    const today=new Date(now-5*3600000).toISOString().slice(0,10);
    const present=data?.schema===1&&stampOK(data.attempt)&&Date.parse(data.attempt)<=now+300000;
    for(const [key,[publisher]] of Object.entries(sources)){
      const feed=present&&data.sources?.[key];
      const ok=feed&&stampOK(feed.checked)&&Array.isArray(feed.items)&&Date.parse(feed.checked)<=Date.parse(data.attempt);
      const age=ok?now-Date.parse(feed.checked):Infinity;
      const check={publisher,checked:ok?feed.checked:null,issue:!ok?'Unavailable':age>3*day?'Out of date':
        age>36*3600000||feed.state==='unavailable'?'Earlier check':feed.state!=='ok'?'Partial check':''};
      checks.push(check);
      if(!ok)continue;
      if(Array.isArray(feed.withdrawn))for(const url of feed.withdrawn)withdrawn.add(url);
      for(const e of feed.items){
        if(!valid(e,key,feed.checked)){check.issue='Partial check';continue}
        if(!['Music','Outdoors','Art & film','Family','Stage','Parties','Food & drink','Sport','Expos','More'].includes(e.kind)){check.issue='Partial check';continue}
        if(ids.has(e.id))continue;
        ids.add(e.id);
        const past=e.end<today;
        const absent=!past&&(age>3*day||e.seen!==feed.checked);
        const previous=byLink.get(e.url)||byTitle.get(e.start+fold(e.title));
        if(previous&&Math.abs(Date.parse(previous.start)-Date.parse(e.start))<180*day){
          if(previous.auto)continue;
          if(absent){
            previous.info='No recent calendar match. Check the organiser’s current details. '+previous.info;
            continue;
          }
          // A festival pass can cover a wider window than a curated performance.
          if(e.start!==previous.start){
            Object.assign(previous,{start:e.start,end:e.end,time:e.time,until:e.until,
              cost:'Check price',info:'The calendar date changed. Check the new listing before you travel.',
              venue:e.venue,town:e.town,updated:true});
          }
          previous.checked=e.seen;continue;
        }
        const card={...e,auto:true,checked:e.seen,publisher,absent,
          info:absent?'This date is no longer confirmed in the latest calendar. Check before travelling.':
            'Check admission, times and any changes with '+publisher+'.',
          cost:'Check price'};
        if(absent){fallbacks.push(card);continue}
        cards.push(card);byLink.set(e.url,card);byTitle.set(e.start+fold(e.title),card);
      }
    }
    cards.push(...fallbacks.filter(e=>!byLink.has(e.url)&&!byTitle.has(e.start+fold(e.title))));
    for(const e of cards){
      if(e.end>=today&&withdrawn.has(e.url)){
        e.absent=true;
        e.info='This listing has been cancelled or postponed. Check with the organiser for any new date.';
        e.cost='Check status';
      }
    }
    cards.sort((a,b)=>a.start.localeCompare(b.start)||(a.start==='weekly'?0:a.time.localeCompare(b.time)));
    return {cards,checks,attempt:present?data.attempt:null};
  }
  function show(state){
    const {checks,attempt}=state;
    const format=s=>new Date(s).toLocaleTimeString('en-JM',{timeZone:'America/Jamaica',hour:'numeric',minute:'2-digit',hour12:true});
    const detail=document.getElementById('calendar-checks');
    const title=document.getElementById('calendar-label');
    const issues=checks.filter(x=>x.issue);
    const t=new Date(Date.now()-18000000).toISOString(),today=t.slice(0,10),time=t.slice(11,16);
    const number=state.cards.filter(e=>e.auto&&!e.absent&&(e.end>today||e.end===today&&
      (e.until?e.until>time:e.start!==e.end||!e.time||e.time>time))).length;
    const stamp=s=>label(s)+' · '+format(s)+' JM';
    title.textContent=!attempt?'Calendar unavailable · showing editor’s picks':(issues.length?'Limited updates':'Daily calendar')+' · '+stamp(attempt);
    detail.textContent=checks.map(c=>c.publisher+' · '+(c.checked?stamp(c.checked):'No confirmed check')+(c.issue?' · '+c.issue:'')).join('\n');
    document.getElementById('daily-count').textContent=number?number+' calendar '+(number===1?'addition':'additions'):'Editor’s picks';
    document.getElementById('daily-note').classList.toggle('limited',!!issues.length);
    document.getElementById('daily-note').hidden=false;
  }
  window.eventsDaily={combine,show,label};
})();
