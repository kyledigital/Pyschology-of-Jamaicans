// Use the same seat records and photo permissions as the map.
(() => {
  const one = selector => document.querySelector(selector);
  const seats = window.JAMAICA_REPRESENTATIVES?.bySeat;
  const hint = one('#face-hint');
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
    b.title = person.portrait.alt + ' · ' + seat;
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
    const picks = ['St. Andrew West Central','St. Andrew Southern','St. Andrew East Rural',
      'Manchester Southern','St. Andrew West Rural','St. Andrew Western'];
    for (const seat of picks) {
      if (!seats[seat]?.portrait) continue;
      const b = faceButton(seat);
      for (const event of ['focus','mouseenter']) b.addEventListener(event,()=>hint.textContent=seats[seat].name);
      for (const event of ['blur','mouseleave']) b.addEventListener(event,()=>hint.textContent='Choose an MP');
      one('#quick-faces').append(b);
    }
    if (one('#quick-faces').childElementCount) one('.mp-strip').hidden = false;
    const available = Object.keys(seats).filter(s=>seats[s].portrait).sort((s,t)=>seats[s].name.localeCompare(seats[t].name));
    one('#portrait-book summary').textContent = 'See ' + available.length + ' MPs and photo credits';
    for (const seat of available) {
      const { name,portrait:p } = seats[seat];
      const el = make('div',''), lines = make('div',''), credit = make('a',p.credit), licence = make('a',p.license);
      credit.href = p.source;
      licence.href = p.licenseUrl || p.source;
      lines.append(make('strong',name),make('span',seat),credit,' · ',licence);
      el.append(faceButton(seat),lines);
      one('#photo-directory').append(el);
    }
    const more = one('#portrait-book');
    const reveal = () => { if(location.hash === '#portrait-book') more.open = true; };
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
