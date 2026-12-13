// Use the same seat records and photo permissions as the map.
(() => {
  const one = selector => document.querySelector(selector);
  const seats = window.JAMAICA_REPRESENTATIVES?.bySeat;
  const active = () => one('#map-district-name')?.textContent;
  const shapes=new Map();
  document.querySelectorAll('#map-shapes .map-region').forEach((path,i)=>{
    const seat=window.JAMAICA_ELECTIONS?.constituencies[i], name=seats?.[seat]?.name;
    if(!name)return;
    const {x,y,width:w,height:h}=path.getBBox();
    if(!w||!h)return;
    const svg=document.createElementNS(path.namespaceURI,'svg');
    svg.setAttribute('viewBox',[x,y,w,h].join(' '));
    svg.setAttribute('aria-hidden','true');
    const shape=document.createElementNS(path.namespaceURI,'path');
    shape.setAttribute('d',path.getAttribute('d'));shape.setAttribute('fill','currentColor');
    shape.setAttribute('fill-rule','evenodd');svg.append(shape);shapes.set(name,svg)
  });
  const make = (tag, text) => {
    const el = document.createElement(tag);
    el.textContent = text;
    return el;
  };
  function showFace(el, person) {
    const initials = person.name.split(' ').map(word => word[0]).slice(0,2).join('');
    const placeholder=()=>{
      const text=make('b',initials);
      el.replaceChildren(text);
      if(shapes.has(person.name))el.prepend(shapes.get(person.name).cloneNode(true));
    };
    placeholder();
    if (!person.portrait) return;
    const img = new Image();
    img.alt = person.portrait.alt;img.decoding='async';
    img.addEventListener('error', placeholder, {once:true});
    img.src = person.portrait.src;
    el.replaceChildren(img);
  }
  if (seats) {
    const gallery=one('#portrait-book'), match=one('#filter-house'), parish=one('#fw-parish'), roster=one('#photo-directory');
    const kind=one('#fw-kind');
    const places=Object.keys(seats).sort((a,b)=>a.localeCompare(b));
    const district=s=>s.match(/^(St\. \w+|\w+)/)[0];
    const normal=s=>s.toLowerCase().replace(/[-.'’]/g,' ').replace(/\s+/g,' ').trim();
    for (const place of [...new Set(places.map(district))]) parish.add(new Option(place,place));
    function external(text,href){
      const a=make('a',text); a.href=href; a.target='_blank'; a.rel='noopener noreferrer';return a
    }
    function source(p){
      const r=p.photoRef;
      const link=external(r.provider,r.image);
      link.className='fw-photo';link.title='Open the published image of '+p.name;
      link.setAttribute('aria-label',p.name+' · '+r.provider+' (opens original at source)');
      return link
    }
    function year(p){return p.portrait?.alt.match(/\b(?:19|20)\d{2}\b/)?.[0]}
    for (const el of document.querySelectorAll('[data-face]')) {
      const person=seats[el.dataset.face];
      if (!person) continue;
      showFace(el,person);
      if (year(person) && el.firstElementChild)el.append(make('span','Photo · '+year(person)));
      el.nextElementSibling?.append(source(person))
    }
    const photos=places.map(s=>seats[s]).filter(p=>p.portrait);
    one('.fw-title small').textContent=places.length+' MPs · '+photos.length+' portraits · '+places.length+' photo links';
    const groups=['JLP','PNP'].map(team=>photos.filter(p=>p.party===team).sort((a,b)=>Number(year(b))-Number(year(a))));
    for(let i=0;i<8;i++){
      const person=groups[i%2][i>>1];if(!person)continue;
      const face=make('span','');showFace(face,person);one('.fw-busts').append(face)
    }
    for(const seat of places){
      const person=seats[seat],{name,portrait:p,party,photoRef}=person;
      const row=make('article',''),open=make('button',''),face=make('span',''),info=make('span','');
      row.dataset.affiliation=party;row.dataset.search=normal(name+' '+seat+' '+party);row.dataset.parish=district(seat);
      row.dataset.photo=p?'yes':'no';row.dataset.current=photoRef.provider.includes('2026')?'yes':'no';
      open.type='button';open.dataset.locate=seat;open.setAttribute('aria-label','Show '+name+', '+party+', '+seat);
      face.className='fw-face';face.setAttribute('aria-hidden','true');showFace(face,person);
      info.append(make('small',party+(year(person)?' · PHOTO '+year(person):'')),make('strong',name),make('span',seat));
      open.append(face,info);
      const links=make('div','');links.className='fw-credits';
      const detail=make('details',''),caption=make('summary','Credits');
      detail.append(caption,external(photoRef.provider.startsWith('JIS')?'Photo caption':'Source page',photoRef.page));
      if(p)detail.append(make('p','Portrait · '+p.credit),external('Original',p.source),' · ',external(p.license,p.licenseUrl||p.source));
      else detail.append(make('p','Initials shown. Photo reuse permission unconfirmed.'));
      links.append(source(person),detail);row.append(open,links);roster.append(row)
    }
    const pages=make('div','');pages.className='fw-pages';
    const prev=make('button','Previous'),more=make('button','Next'),range=make('span',''),mode=make('button','Show all');
    range.setAttribute('role','status');pages.append(prev,range,more,mode);roster.after(pages);
    let page=0,unfold=false;
    const bySeat=[...roster.children];
    // A raw date sort puts only one party on the first screen. Mix the
    // parties across pages, keeping the most recent portraits first in each.
    const rank=new Map();
    for(const group of groups)group.forEach((person,i)=>rank.set(person,(i+.5)/group.length));
    const order=row=>rank.get(seats[row.firstElementChild.dataset.locate])??2;
    const portraitOrder=[...bySeat].sort((a,b)=>order(a)-order(b));
    const hint=one('#face-hint'),defaultHint=hint.textContent;
    const initial=new URL(location.href);
    if(initial.searchParams.has('photos')) kind.value=initial.searchParams.get('photos');
    if(initial.searchParams.has('parish')) parish.value=initial.searchParams.get('parish');
    if(kind.selectedIndex<0)kind.selectedIndex=0;
    if(parish.selectedIndex<0)parish.selectedIndex=0;
    function chooseView(persist){
      const portraitsOnly=kind.value==='photo';
      roster.append(...(portraitsOnly?portraitOrder:bySeat));
      hint.textContent=portraitsOnly?'Newest portraits first within each party. Tap a name for the seat or a link for the source photo.':defaultHint;
      if(persist){
        const url=new URL(location.href);
        for(const [key,value] of [['photos',kind.value],['parish',parish.value]]){
          if(value) url.searchParams.set(key,value);
          else url.searchParams.delete(key);
        }
        url.hash='portrait-book';
        history.replaceState(history.state,'',url);
      }
      filter();
    }
    function filter(keep=false){
      if(keep!==true)page=0;
      const parts=normal(match.value).split(' ');let count=0;
      const size=unfold?places.length:9;
      for(const row of roster.children){
        const found=(!kind.value||row.dataset[kind.value]==='yes')&&(!parish.value||row.dataset.parish===parish.value)&&parts.every(w=>row.dataset.search.includes(w));
        row.hidden=!found||Math.floor(count/size)!==page;
        if(found)count++;
      }
      pages.hidden=count<=9;prev.disabled=page===0;more.disabled=(page+1)*size>=count;
      prev.hidden=more.hidden=unfold;
      range.textContent=count?(1+page*size)+'–'+Math.min(count,(page+1)*size)+' of '+count:'';
      mode.textContent=unfold?'Show fewer':'Show all';
      one('#roster-status').textContent=count?count+' of '+places.length+' MPs':'No matches. Try a surname or clear filters.'
    }
    function flip(delta){page+=delta;filter(true);
      roster.querySelector('article:not([hidden]) button')?.focus({preventScroll:true});
      roster.scrollIntoView({block:'start'});
    }
    prev.onclick=()=>flip(-1);more.onclick=()=>flip(1);
    mode.onclick=()=>{unfold=!unfold;page=0;flip(0)};
    match.oninput=filter;parish.onchange=kind.onchange=()=>chooseView(true);chooseView(false);
    one('#fw-clear').onclick=()=>{match.value=parish.value=kind.value='';chooseView(true);match.focus()};
    const peek=make('a','');peek.className='fw-preview';peek.href='#map-district';one('.atlas-heading').append(peek);
    function seatChange(){
      const p=seats[active()];if(!p)return;
      one('#fw-source').replaceChildren(source(p));
      if(p.photoRef.provider.startsWith('JIS')){
        const page=external('Photo caption',p.photoRef.page);
        page.className='fw-where';one('#fw-source').append(page)
      }
      peek.setAttribute('aria-label','Seat details for '+p.name);
      const pic=make('span','');showFace(pic,p);
      peek.replaceChildren(pic,make('small',p.name));
      if(window.islandMotion.current() && pic.animate)pic.animate([{opacity:.5,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:300});
      for(const b of roster.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.locate===active()))
    }
    window.addEventListener('civicseat',seatChange);seatChange();
    function reveal(){
      if(['#portrait-book','#quick-faces','#face-hint'].includes(location.hash)){
        gallery.open=true;gallery.scrollIntoView({block:'start'})
      }
    }
    window.addEventListener('hashchange',reveal);
    document.querySelectorAll('a[href="#portrait-book"]').forEach(a=>a.addEventListener('click',()=>gallery.open=true));reveal()
  }

  const amount = one('#amount');
  function updateBill() {
    one('#cash-sent').textContent = 'US$'+Number(amount.value).toLocaleString('en-US');
    one('#cash-tax').textContent = 'US$'+(amount.value/100).toFixed(2);
    amount.setAttribute('aria-valuetext', amount.value+' US dollars');
  }
  amount.addEventListener('input',updateBill);
  updateBill();
})();
