(() => {
  'use strict';
  const editorial=window.PULSE_EVENTS;
  let events=editorial;
  if (!Array.isArray(events)||!events.length) return;
  const $=id=>document.getElementById(id);
  const tabs=[...document.querySelectorAll('[data-tab]')];
  const key='jamaica-pulse.saved-outings.v1';
  const saved=new Set(),missing=new Set();
  try {
    const ids=JSON.parse(localStorage.getItem(key)||'[]');
    if (Array.isArray(ids)) for(const id of ids){
      if(events.some(e=>e.id===id)||/^(jtb|ts)-[0-9a-f]{20}$/.test(id))saved.add(id);
    }
  } catch {}
  const zone=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Jamaica',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  function now() {
    const p=Object.fromEntries(zone.formatToParts(new Date()).map(t=>[t.type,t.value]));
    const today=p.year+'-'+p.month+'-'+p.day;
    const d=new Date(today+'T00:00:00Z');
    d.setUTCDate(d.getUTCDate()+(7-d.getUTCDay())%7);
    return {today,time:p.hour+':'+p.minute,sunday:d.toISOString().slice(0,10)};
  }
  const format=(iso,opts={month:'short',day:'numeric'})=>new Date(iso+'T00:00:00Z').toLocaleDateString('en-GB',{timeZone:'UTC',...opts});
  function hour(value){
    if (value==='00:00') return 'midnight';
    if (value==='12:00') return 'noon';
    const [h,m]=value.split(':');
    return (+h%12||12)+(m==='00'?'':':'+m)+' '+(+h<12?' am':' pm');
  }
  function period(e,{today,time,sunday}) {
    if(e.start==='weekly')return 'weekly';
    if(e.end<today || (e.end===today && e.until && e.until<=time))return 'past';
    if(!e.until && e.start===e.end && e.time && e.start===today && e.time<=time)return 'past';
    return e.start>sunday?'later':'week';
  }
  let tab='all';
  const types=['Music','Outdoors','Art & film','Family','Stage','Parties','Food & drink','Sport','Expos','More'];
  // Bound to the listing, independent of the view, its order and any saved state.
  const covers=new Map(Object.entries({
    '2026-12-08-Christmas tree lighting':'12.jpg',
    '2026-12-11-Christmas tree lighting':'bay.svg',
    '2026-12-12-Walking Tall':'stilts.svg',
    '2026-12-12-Inside Barrington Watson’s studio':'studio.svg',
    '2026-12-12-Infusion · The Glow-Up':'wheel.svg',
    '2026-12-12-Threads of Us':'9.jpg',
    '2026-12-12-Wake the Town':'openair.svg',
    '2026-12-12-SATTA anniversary':'crate.svg',
    '2026-12-13-Jonkonnu Festival':'drum.svg',
    '2026-12-13-Downtown by bus':'7.jpg',
    '2026-12-13-PREE Bookmarked':'10.jpg',
    '2026-12-13-Sing Di Chorus':'0.jpg',
    '2026-12-13-SILK · The Mirrors':'mirrors.svg',
    '2026-12-13-Dub Club · Festival edition':'headphones.svg',
    '2026-12-18-De Soto · Dusk Til Dawn':'dusk.svg',
    '2026-12-19-Christmas in the Hills':'sorrel.svg',
    '2026-12-19-Oh Hallelujah · Matinee':'11.jpg',
    '2026-12-19-Zoo Lights · Opening night':'zoo.svg',
    '2026-12-19-Golden Carpet':'golden.svg',
    '2026-12-20-Seychella Beach Society':'sands.svg',
    '2026-12-24-Seychella Winter Garden':'garden.svg',
    '2026-12-31-Euphoria · New Year’s Eve':'midnight.svg',
    '2027-01-30-Reggae Month':'reggae.svg',
    '2027-02-26-Kamp Fyah':'camp.svg',
    '2027-03-14-Kingston City Run':'6.jpg',
    '2027-04-04-Carnival Road March':'3.jpg',
    'weekly-Walk the murals':'8.jpg',
    'weekly-Holywell mountain trails':'4.jpg',
    'weekly-National Gallery of Jamaica':'gallery.svg',
    'weekly-Devon House mansion tour':'13.jpg',
    'weekly-Kingston Dub Club':'1.jpg',
    'weekly-Sunset at Rick’s Café':'5.jpg'
  }));
  const path='assets/images/events/';
  const banner=document.querySelector('.flyer img');
  const original=banner.getAttribute('src');
  const bannerKeys=new Set(['week','later','weekly','saved','past']);
  function cover(icon,e){
    const src=covers.get(e.id)||(e.auto&&window.calendarPrint?.(e));
    function fallback(){
      const seed=[...e.id].reduce((s,c)=>(s*31+c.charCodeAt(0))>>>0,0);
      const tile=make('div','fallback-print');
      tile.style.setProperty('--tone',(seed%360)+'deg');
      tile.append(make('b','',e.title.split(/\s+/).slice(0,2).map(word=>word[0]).join('')),make('small','',e.start==='weekly'?e.kind:format(e.start)));
      icon.replaceChildren(tile);
    }
    if(!src){fallback();return}
    const image=new Image(306,306);
    image.alt='';image.loading='lazy';image.decoding='async';
    image.onerror=fallback;
    image.src=src.startsWith('data:')?src:path+src;
    icon.append(image);
  }
  function make(tag,cls,str){
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(str!=null)el.textContent=str;
    return el;
  }
  function options(){
    for(const key of ['town','kind']){
      const select=$(key),previous=select.value;
      select.length=1;
      for(const name of [...new Set(events.map(e=>e[key]))].sort()) select.add(new Option(name,name));
      if(previous&&events.some(e=>e[key]===previous))select.value=previous;
    }
  }
  const picks=types.map(kind=>{
    const b=make('button','',kind);
    b.onclick=()=>{$('kind').value=$('kind').value===kind?'':kind;render()};
    $('type-picks').append(b);return b;
  });
  function sync(button,e) {
    const active=saved.has(e.id);
    button.setAttribute('aria-pressed',String(active));
    button.textContent=active?'Saved':'Save';
    button.setAttribute('aria-label',(active?'Saved, remove ':'Save ')+e.title);
    $('saved-count').textContent=saved.size;
  }
  function listing(e,i,clock) {
    const weekly=e.start==='weekly', past=period(e,clock)==='past';
    const article=make('article','listing');
    article.dataset.eventId=e.id;
    const icon=make('div','mark');
    icon.dataset.kind=e.kind;
    icon.setAttribute('aria-hidden','true');
    cover(icon,e);
    const date=make('div','date');
    if(weekly)date.append(make('b','repeat',e.time),make('span','','Weekly'));
    else {
      const dt=make('time','',e.start.slice(-2));dt.dateTime=e.start;
      date.append(make('span','',format(e.start,{weekday:'short'})),dt,make('span','',format(e.start,{month:'short',year:'numeric'})));
    }
    const title=make('div','title');
    let time=e.time&&!weekly?hour(e.time):'Check time';
    if(weekly)time=e.hours||'Check hours';
    else if(e.end!==e.start && e.until!=='00:00')
      time=(e.time?hour(e.time)+' · ':'')+'Until '+format(e.end)+(e.until?' at '+hour(e.until):'');
    else if(e.until)time+=' – '+hour(e.until);
    if(e.title==='Jonkonnu Festival')time='Times differ · confirm first';
    title.append(make('div','tag',e.kind+' · '+e.town),make('h3','',e.title),make('p','venue',e.venue));
    const detail=make('div','detail');
    detail.append(make('strong','',time),make('span',e.cost==='Free'?'no-fee':'',e.cost));
    if(e.auto||e.updated||e.absent)detail.append(make('small','listed',e.absent?'Check status':e.updated?'Date changed':e.publisher));
    if(past)detail.append(make('small','',e.until||e.end<clock.today?'Past date':'Scheduled start passed'));
    const expand=make('details','story');
    const summary=make('summary','','Details & source');
    summary.setAttribute('aria-label','Details & source for '+e.title);
    expand.append(summary,make('p','',e.info));
    if(e.checked)expand.append(make('p','seen','On the calendar · '+window.eventsDaily.label(e.checked)));
    const credit=make('a','',e.publisher);credit.href=e.url;expand.append(credit);
    if (e.title==='Jonkonnu Festival'){
      const booking=make('a','','Eventbrite');booking.href='https://www.eventbrite.com/e/kingston-creative-artwalk-jonkonnu-festival-tickets-2004833541090';expand.append(' · ',booking);
    }
    const foodTown={'Kingston':'kingston','Montego Bay':'harmony','Negril':'negril'}[e.town];
    if(foodTown){
      const link=make('a','','Where to eat in '+e.town);
      link.href='market.html?town='+foodTown+'#eat';
      expand.append(document.createElement('br'),link);
    }
    article.append(date,icon,title,detail,expand);
    if(!past||saved.has(e.id)){
      const button=make('button','save');
      sync(button,e);
      button.addEventListener('click',()=>{
        if(saved.has(e.id))saved.delete(e.id);else saved.add(e.id);
        sync(button,e);
        let msg=e.title+(saved.has(e.id)?' saved.':' removed.');
        try{localStorage.setItem(key,JSON.stringify([...saved,...missing]));}catch{msg+=' Storage unavailable. Changes last for this visit.';$('caution').textContent=msg;$('caution').hidden=false;}
        $('storage').textContent=msg;
        if(tab==='saved'){
          render();
          const next=$('list').querySelectorAll('button.save');
          (next[Math.min(i,next.length-1)]||document.querySelector('[data-tab=saved]')).focus();
        }
      });
      article.append(button);
    }
    return article;
  }
  const filtered=()=>!!($('kind').value||$('town').value||$('free').checked);
  function reset(){
    $('kind').value=$('town').value='';$('free').checked=false;
  }
  function choose(value) {
    tab=value;reset();render();
  }
  function render(){
    const clock=now(),{today,sunday}=clock;
    const art=bannerKeys.has(tab)?path+'bill-'+tab+'.svg':original;
    if(art!==banner.getAttribute('src')){
      banner.onerror=()=>{banner.onerror=null;banner.src=original};
      banner.src=art;
    }
    const scope=events.filter(e=>!e.absent||tab==='saved').filter(e=>(tab==='all'?period(e,clock)!=='past':tab==='saved'?saved.has(e.id):period(e,clock)===tab)
      && (!$('town').value||$('town').value===e.town)
      && (!$('free').checked||e.cost==='Free'));
    const filteredList=scope.filter(e=>!$('kind').value||$('kind').value===e.kind);
    $('type-picks').hidden=tab!=='all';
    $('kind').parentElement.hidden=tab==='all';
    picks.forEach((b,i)=>{
      b.hidden=!events.some(e=>!e.absent&&e.kind===types[i]&&period(e,clock)!=='past');
      b.setAttribute('aria-pressed',String($('kind').value===types[i]));
      b.textContent=types[i]+' · '+scope.filter(e=>e.kind===types[i]).length;
    });
    if(tab==='past')filteredList.reverse();
    const heads={week:today===sunday?'Today · '+format(today):format(today)+' – '+format(sunday),later:'After '+format(sunday),weekly:'Regular outings',saved:'My plans',past:'Past listings'};
    $('heading').textContent=tab==='all'?'Find your scene':heads[tab];
    $('summary').textContent=filteredList.length+(filteredList.length===1?' listing':' listings')+' · Jamaica time';
    $('clear').hidden=!filtered();$('saved-count').textContent=saved.size;
    tabs.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.tab===tab)));
    if(today>'2027-01-10'){
      $('caution').textContent='The editor’s picks are over a month old. Recheck prices and regular outings.';
      $('caution').hidden=false;
    }
    const list=$('list');
    if(tab==='all'){
      list.replaceChildren();
      for(const kind of types){
        const items=filteredList.filter(e=>e.kind===kind);
        if(!items.length)continue;
        list.append(make('h3','cluster',kind),...items.map((e,i)=>listing(e,i,clock)));
      }
    }else list.replaceChildren(...filteredList.map((e,i)=>listing(e,i,clock)));
    if (!filteredList.length){
      const empty=make('div','empty');
      const msg=filtered()?'No matches for those filters.':tab==='saved'?'Save an event to find it here.':'No listings verified for these dates.';
      const action=make('button','',filtered()?'Show all activities':tab==='weekly'?'Browse this week':'Browse regular outings');
      action.onclick=()=>{choose(filtered()?tab:tab==='weekly'?'week':'weekly');document.querySelector('[data-tab="'+tab+'"]').focus()};
      empty.append(make('p','',msg),action);
      list.append(empty);
    }
  }
  for(const bt of tabs)bt.addEventListener('click',()=>choose(bt.dataset.tab));
  for(const id of ['kind','town','free'])$(id).addEventListener('change',render);
  $('clear').onclick=()=>{reset();render();$('town').focus()};
  function stamp(){
    const clock=now();
    return clock.today+events.map(e=>period(e,clock)).join();
  }
  let previous=stamp();
  function refresh(){
    const next=stamp();
    if(started&&previous!==next){previous=next;if(latest)window.eventsDaily.show(latest);render()}
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
  setInterval(refresh,60000);
  function launch(){
    const requested=new URLSearchParams(location.search).get('town');
    if(requested&&events.some(e=>e.town===requested)){
      const clock=now();
      const local=events.filter(e=>e.town===requested);
      tab=['week','later','weekly'].find(k=>local.some(e=>period(e,clock)===k))||'week';
      $('town').value=requested;
    }
    render();
    $('filters').hidden=document.querySelector('.times').hidden=false;
  }
  let started=false,pending=false,attempted=0;
  async function update(){
    if(pending)return;
    pending=true;attempted=Date.now();
    const controller=new AbortController();
    const stop=setTimeout(()=>controller.abort(),4500);
    try{
      const r=await fetch('assets/events-daily.json',{signal:controller.signal,cache:'no-cache'});
      if(!r.ok)throw Error('No calendar');
      const data=await r.json();
      display(data);
    }catch{
      if(!started)display(null);
      else{
        display(lastGood);
        $('calendar-label').textContent='Couldn’t refresh · check dates before travelling';
        $('daily-note').classList.add('limited');
      }
    }finally{clearTimeout(stop);pending=false}
  }
  let latest=null,lastGood=null;
  function display(data){
    if(window.eventsDaily){
      const snapshot=window.eventsDaily.combine(data,editorial);
      latest=snapshot;
      lastGood=data;
      events=snapshot.cards;
      const known=new Set(events.map(e=>e.id));
      for(const id of missing)if(known.has(id)){saved.add(id);missing.delete(id)}
      for(const id of saved)if(!known.has(id)){
        if(!data||snapshot.checks.some(c=>c.issue))missing.add(id);
        saved.delete(id);
      }
      window.eventsDaily.show(snapshot);
    }
    options();
    previous=stamp();
    if(!started){
      started=true;
      launch();
    }else{
      const open=[...document.querySelectorAll('.story[open]')].map(n=>n.closest('article').dataset.eventId);
      const focus=document.activeElement,was=focus.closest('article')?.dataset.eventId;
      render();
      for(const a of $('list').querySelectorAll('article')){
        if(open.includes(a.dataset.eventId))a.querySelector('details').open=true;
        if(a.dataset.eventId===was)a.querySelector(focus.matches('button')?'button':'summary')?.focus({preventScroll:true});
      }
    }
  }
  function recheck(){
    if(!document.hidden&&Date.now()-attempted>=3600000)update();
  }
  document.addEventListener('visibilitychange',recheck);
  setInterval(recheck,3600000);
  update();
})();
