// Use the same seat records and photo permissions as the map.
(() => {
  const one = selector => document.querySelector(selector);
  const seats = window.JAMAICA_REPRESENTATIVES?.bySeat;
  const active = () => one('#map-district-name')?.textContent;
  const make = (tag, text) => {
    const el = document.createElement(tag);
    el.textContent = text;
    return el;
  };
  function showFace(el, person) {
    const initials = person.name.split(' ').map(word => word[0]).slice(0,2).join('');
    el.textContent = initials;
    if (!person.portrait) return;
    const img = new Image();
    img.alt = person.portrait.alt;
    img.addEventListener('error', () => {el.textContent = initials;}, {once:true});
    img.src = person.portrait.src;
    el.replaceChildren(img);
  }
  function faceButton(seat) {
    const person = seats[seat];
    const b = make('button','');
    b.type = 'button';
    b.dataset.locate = seat;
    b.title = (person.portrait?.alt || person.name) + ' · ' + seat;
    b.setAttribute('aria-label','Show ' + person.name + ', ' + seat);
    b.setAttribute('aria-pressed', String(active() === seat));
    showFace(b,person);
    return b;
  }
  if (seats) {
    for (const el of document.querySelectorAll('[data-face]')) {
      const person = seats[el.dataset.face];
      if (!person) continue;
      showFace(el,person);
      const year = person.portrait?.alt.match(/\b(?:19|20)\d\d\b/)?.[0];
      if (year && el.firstElementChild) el.append(make('span','Photo · '+year));
    }
    const available = Object.keys(seats).sort((s,t)=>s.localeCompare(t));
    const photos=available.filter(s=>seats[s].portrait).length;
    one('#portrait-book summary').textContent = 'All '+available.length+' MPs · '+photos+' archive portraits';
    for (const seat of available) {
      const { name,portrait:p, party } = seats[seat];
      const el = make('div',''), lines = make('div','');
      el.dataset.affiliation=party;
      lines.append(make('strong',name),make('span',seat+' · '+party));
      if(p){
       const credit=make('a','Archive · '+p.credit),licence=make('a',p.license);
       credit.href=p.source;licence.href=p.licenseUrl || p.source;
       lines.append(credit,' · ',licence);
      }else lines.append(make('small','Initials · photo unavailable'));
      el.append(faceButton(seat),lines);
      one('#photo-directory').append(el);
    }
    const filter=one('#filter-house');
    filter.addEventListener('input',()=>{
      const term=filter.value.trim().toLowerCase().replaceAll('.','');
      const rows=[...one('#photo-directory').children];
      for(const row of rows) row.hidden=!row.textContent.toLowerCase().replaceAll('.','').includes(term);
      one('#roster-status').textContent=rows.filter(r=>!r.hidden).length+' of '+rows.length+' MPs';
    });
    const more = one('#portrait-book');
    const reveal = () => { if(['#portrait-book','#quick-faces','#face-hint'].includes(location.hash)){more.open=true;more.scrollIntoView({block:'start'});} };
    window.addEventListener('hashchange',reveal);
    reveal();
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
