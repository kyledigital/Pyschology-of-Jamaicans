(() => {
  'use strict';
  const events=window.PULSE_EVENTS;
  if (!Array.isArray(events)||!events.length) return;
  const $=id=>document.getElementById(id);
  const tabs=[...document.querySelectorAll('[data-tab]')];
  const key='jamaica-pulse.saved-outings.v1';
  const saved=new Set();
  try {
    const ids=JSON.parse(localStorage.getItem(key)||'[]');
    if (Array.isArray(ids)) events.forEach(e=>{if(ids.includes(e.id))saved.add(e.id)});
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
  const types=['Music','Outdoors','Art & film','Family','Stage'];
  const artwork=[[/dub|satta/i,1],[/golden carpet|soto|euphoria/i,2],[/carnival|Jonkonnu/i,3],[/Holywell/i,4],[/beach|sunset/i,5],[/walkin[g] tall|city run/i,6],[/bus/i,7],[/studio|gallery|murals/i,8],[/wake the town/i,9],[/bookmarked/i,10],[/hallelujah|silk/i,11],[/christmas|winter|lights/i,12],[/mansion/i,13]];
  const covers={'Art & film':8,Music:0,Outdoors:4,Family:12,Stage:11};
  function make(tag,cls,str){
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(str!=null)el.textContent=str;
    return el;
  }
  const icons={
    'Art & film':'<rect x="5" y="11" width="42" height="30" rx="1"/><path d="M6 18h40M6 34h40M14 12v5m8-5v5m8-5v5m8-5v5M14 35v5m8-5v5m8-5v5m8-5v5"/><path fill="currentColor" d="M22 22l9 4-9 4z"/>',
    Family:'<circle cx="27" cy="27" r="12"/><path d="M27 6v5m0 32v5M6 27h4m33 0h5M12 12l4 4m22 22 4 4m0-30-4 4M16 38l-4 4m11-14q4 6 8 0M23 23h.2m7.8 0h.2"/>',
    Outdoors:'<path d="M3 41h46L35 20l-5 7-9-15zM14 24l6 2 5-5M29 26l7 11M6 46h40"/><circle cx="37" cy="10" r="5"/>',
    Music:'<circle cx="26" cy="26" r="21"/><circle cx="26" cy="26" r="7"/><path d="M12 23q1-8 11-11M17 23q1-5 6-6M40 29q-1 8-11 11M35 29q-1 5-6 6M26 26v.1"/>',
    Stage:'<path d="M10 7v39M42 7v39M4 6h44M6 46h40M10 31Q21 20 20 7M42 31Q31 20 32 7M10 31q10 5 8 15M42 31q-10 5-8 15"/><path fill="currentColor" d="M26 20l1 4 4 1-4 1-1 4-1-4-4-1 4-1z"/>'
  };
  for (const key of ['town','kind']) for (const name of [...new Set(events.map(e=>e[key]))].sort()) $(key).add(new Option(name,name));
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
    const icon=make('div','mark');
    icon.dataset.kind=e.kind;
    icon.setAttribute('aria-hidden','true');
    const image=new Image(306,306);image.alt='';image.loading='lazy';
    image.onerror=()=>{icon.innerHTML='<svg viewBox="0 0 52 52" fill="none" stroke="currentColor" stroke-width="2">'+icons[e.kind]+'</svg>'};
    image.src='assets/images/events/'+(artwork.find(([pattern])=>pattern.test(e.title))?.[1]??covers[e.kind])+'.jpg';
    icon.append(image);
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
    if(past)detail.append(make('small','',e.until||e.end<clock.today?'Past date':'Scheduled start passed'));
    const expand=make('details','story');
    const summary=make('summary','','Details & source');
    summary.setAttribute('aria-label','Details & source for '+e.title);
    expand.append(summary,make('p','',e.info));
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
        try{localStorage.setItem(key,JSON.stringify([...saved]));}catch{msg+=' Storage unavailable. Changes last for this visit.';$('caution').textContent=msg;$('caution').hidden=false;}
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
    const scope=events.filter(e=>(tab==='all'?period(e,clock)!=='past':tab==='saved'?saved.has(e.id):period(e,clock)===tab)
      && (!$('town').value||$('town').value===e.town)
      && (!$('free').checked||e.cost==='Free'));
    const filteredList=scope.filter(e=>!$('kind').value||$('kind').value===e.kind);
    $('type-picks').hidden=tab!=='all';
    $('kind').parentElement.hidden=tab==='all';
    picks.forEach((b,i)=>{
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
      $('caution').textContent='This guide is over a month old. Confirm schedules and prices directly with the organiser.';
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
    if(previous!==next){previous=next;render()}
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
  setInterval(refresh,60000);
  const requested=new URLSearchParams(location.search).get('town');
  if(requested&&events.some(e=>e.town===requested)){
    const clock=now();
    const local=events.filter(e=>e.town===requested);
    tab=['week','later','weekly'].find(k=>local.some(e=>period(e,clock)===k))||'week';
    $('town').value=requested;
  }
  render();
  $('filters').hidden=document.querySelector('.times').hidden=false;
})();
