(() => {
  'use strict';
  const data = window.familyGuide, math = window.familyMath;
  if (!data?.areas?.portmore || !data.areas.oldharbour || !data.destinations?.uwi || !math) return;
  const {areas, destinations, routes, sources} = data;
  const {valid, journey, calculate, dates, clock} = math;
  const $ = id => document.getElementById(id);
  const sides = ['a', 'b'];
  const opt = (v, t) => `<option value="${v}">${t}</option>`;
  const options = list => Object.entries(list).map(([id, item]) => opt(id, item.name || item)).join('');
  const pair = fn => sides.map(fn).join('');
  const number = n => Math.abs(n).toLocaleString('en-US');
  const price = n => Number.isSafeInteger(n) ? `${n < 0 ? '−' : ''}J$${number(n)}` : '—';
  const duration = n => !valid(n) ? '—' : [Math.floor(n/60) ? Math.floor(n/60)+'h' : '', n%60 || !n ? n%60+'m' : ''].filter(Boolean).join(' ');
  const asTime = value => {
    const m = clock(value);
    if (m === null) return '—';
    return `${Math.floor(m/60)%12 || 12}:${value.slice(3)} ${m < 720 ? 'am' : 'pm'}`;
  };
  const asDate = value => new Date(value+'T12:00:00Z').toLocaleDateString('en-GB',{timeZone:'UTC', day:'numeric',month:'short',year:'numeric'});
  const outbound = (href, title) => href?.startsWith('https://') ?
    `<a href="${href}" target="_blank" rel="noopener noreferrer">${title}</a>` : 'Link unavailable';
  const sourceName = url => url?.includes('houseandlandja') ? 'House &amp; Land Jamaica' : url?.includes('marketplacejamaica') ? 'Marketplace Jamaica' : 'Jamaica Classified Online';
  const badge = side => `<i>${side.toUpperCase()}</i>`;
  const heading = side => `<h3 class="local">${badge(side)}<span id="name-${side}"></span></h3>`;
  const field = (id, title, max = 1000000000, placeholder = 'Optional') =>
    `<label>${title}<input id="${id}" type="number" min="0" max="${max}" step="1" inputmode="numeric" autocomplete="off" placeholder="${placeholder}"></label>`;
  const areaId = side => $('area-'+side).value;
  const area = side => areas[areaId(side)];
  const destination = () => $('destination').value;
  const listings = side => (area(side).homes || []).filter(l => valid(l.price) && l.price > 0 && l.href?.startsWith('https://'));
  const trips = side => (area(side).trips?.[destination()] || []).filter(t =>
    t?.from && t?.to && t.legs?.length && t.legs.every(l => l?.id && routes?.[l.id]?.pdf) &&
    (journey(t,routes,'smart') || journey(t,routes,'cash')));
  const itinerary = t => t.legs.map(l => l.id).join(' + ');
  const selectedTrip = side => trips(side).find(t => itinerary(t) === $('route-'+side).value);
  const selectedRent = side => listings(side).find(l => l.id === $('ad-'+side).value);
  const drafts = {a: new Map(), b: new Map()};
  const standard = {a: 'portmore', b: 'oldharbour'};
  const labels = {primary: 'primary', high:'high school', infant:'infant'};
  const keys = ['ad','rent','care','extra','school','feeder','linktime'];
  const travelKeys = ['route','cost','minutes'];
  let previous, noticeTimer;
  const parse = id => {
    const el = $(id);
    return !el.validity.valid ? NaN : el.value === '' ? null : el.valueAsNumber;
  };
  const label = (side, name) => `${side.toUpperCase()} · ${name}`;
  const coverage = () => sides.some(side => !trips(side).length && areaId(side) !== 'other');
  const names = side => area(side).name;

  function layout() {
    for (const side of sides) $('area-'+side).innerHTML = options(areas);
    $('route-destination').innerHTML = $('destination').innerHTML = options(destinations);
    $('rental-options').innerHTML = pair(side => `<div class="${side}">
      ${heading(side)}
      <label>Monthly asking rent<select id="ad-${side}" aria-label="${label(side,'Choose a rental')}"></select></label>
      <div id="new-rent-${side}">${field('rent-'+side,'Your rent per month · J$',1000000000,'Enter your quote')}</div>
      <div id="listing-${side}" class="listing"></div>
    </div>`);
    $('routes').innerHTML = pair(side => `<div class="${side}">
      <h3 class="local">${badge(side)}<span class="area-${side}"></span></h3>
      <label>Route or personal cost<select id="route-${side}" aria-label="${label(side,'Choose a bus route')}"></select></label>
      <div id="personal-${side}" class="paired-fields">
        ${field('cost-'+side,'Return cost per adult · J$',10000000,'Both ways')}
        ${field('minutes-'+side,'Minutes both ways',1440)}
      </div>
      <div id="trip-${side}"></div>
      <div class="paired-fields last-mile">
        ${field('feeder-'+side,'Extra rides · J$ per day',10000000)}
        ${field('linktime-'+side,'Extra minutes per day',1440)}
      </div>
      <p class="mini">Add both ways for the full day. Use the group cost and minutes per person.</p>
    </div>`);
    $('school-costs').innerHTML = pair(side => `<div class="${side}">${field('school-'+side, badge(side)+'<span class="area-'+side+'"></span> · J$ per day',10000000)}
      <p class="mini" id="run-${side}"></p></div>`);
    $('budget-inputs').innerHTML = pair(side => `<div class="${side}">
      <h3 class="local">${badge(side)}<span class="area-${side}"></span></h3>
      ${field('care-'+side,'Childcare per month')}
      ${field('extra-'+side,'Other local costs per month')}
    </div>`);
    for (const side of sides) {
      for (const key of keys.concat(travelKeys)) {
        const el = $(key+'-'+side);
        if (el.matches('input')) el.setAttribute('aria-label',label(side,el.parentElement.textContent.trim().replace(/^[AB] · /,'')));
      }
    }
  }

  function fillArea(side, draft = {}) {
    const current = area(side), ads = listings(side);
    $('name-'+side).textContent = current.name;
    document.querySelectorAll('.area-'+side).forEach(n => {n.textContent = current.name;});
    $('school-'+side).setAttribute('aria-label',label(side,current.name+' school run in J$ per day'));
    $('ad-'+side).innerHTML = ads.map(l => opt(l.id, price(l.price)+' · '+l.name+(l.archive?' (past ad)':''))).join('') + opt('own','Enter my own rent');
    for (const key of keys) $(key+'-'+side).value = draft[key] ?? (key === 'ad' ? (ads[0]?.id || 'own') : '');
    showAd(side);
  }
  function showAd(side) {
    const ad = selectedRent(side);
    $('new-rent-'+side).hidden = !!ad;
    $('rent-'+side).disabled = !!ad;
    $('rent-'+side).required = !ad;
    $('listing-'+side).innerHTML = ad ?
      `<p><b>${ad.name}</b> · ${area(side).parish}</p><p>${ad.description} · 2 bedrooms</p>
       <p class="mini">${ad.archive?'<strong>Past price</strong> · ':''}${ad.observed}</p>
       ${outbound(ad.href,'View ad on '+sourceName(ad.href))}` :
      '<p>Your quote replaces the advertised example. Use the full monthly amount in Jamaican dollars.</p>';
  }
  function fillRoutes(side, draft = {}) {
    const list = trips(side);
    $('route-'+side).innerHTML = (!list.length && areaId(side) !== 'other' ? opt('missing','No example for this trip') : '') +
      list.map(t => opt(itinerary(t),'JUTC '+itinerary(t)+' · '+asTime(t.legs[0].out[0]))).join('') +
      opt('own','Use my own travel cost');
    for (const key of travelKeys) {
      const el = $(key+'-'+side);
      if (draft[key] !== undefined) el.value = draft[key];
      else if (key !== 'route') el.value = '';
    }
    const el = $('route-'+side);
    if (el.selectedIndex < 0) el.selectedIndex = 0;
    showRouteFields(side);
  }
  function showRouteFields(side) {
    const own = $('route-'+side).value === 'own';
    $('personal-'+side).hidden = !own;
    for (const key of ['cost','minutes']) $(key+'-'+side).disabled = !own;
    $('cost-'+side).required = own && parse('days') !== 0;
  }
  function schoolList() {
    const stage = $('stage').value;
    $('school-list').innerHTML = pair(side => {
      const a = area(side), list = a.schools?.[stage] || [];
      const intro = `<h3 class="local">${badge(side)}${a.name}</h3>`;
      const items = list.map(s => {
        const search = 'https://www.google.com/maps/search/?api=1&amp;query='+encodeURIComponent([s.name, s.street, a.parish, 'Jamaica'].filter(Boolean).join(', '));
        return `<article class="school">
          <h4>${s.name}</h4>
          <p>${s.street || 'Street not listed'} · ${a.parish}</p>
          <p class="mini"><b>${s.session === 'Shift' ? 'Shift · check start time' : s.session}</b> · ${s.type} · Code ${s.code}</p>
          ${outbound(search,'Locate '+s.name)}
        </article>`;
      }).join('');
      return `<div class="${side}">${intro}${items || '<p>No '+labels[stage]+' example here yet. Check the full Ministry map.</p>'}</div>`;
    });
    $('pupil-options').innerHTML = pair(side => {
      const a = area(side), service = a.pupil;
      const title = `<h3 class="local">${badge(side)}${a.name}</h3>`;
      if (!service || !valid(service.fare) || !service.fare || !service.pdf) {
        return `<div class="${side}">${title}<p>No school-bus example verified here. Check the directory or use your own daily amount.</p></div>`;
      }
      const {id, from, to, leave, back, fare, pdf} = service;
      const total = price(fare*2);
      return `<div class="${side}">${title}
        <p><b>${id} · ${from} to ${to}</b></p>
        <p>Leave ${from} at ${asTime(leave)}. Leave ${to} at ${asTime(back)}.</p>
        <p>${outbound(pdf,id+' schedule (PDF)')}</p>
        <button class="use-pupil" data-pupil="${side}" aria-label="${label(side,'Use '+total+' a day for one child on '+id)}">Use ${total} a day for one child</button></div>`;
    });
    $('pupil-source').innerHTML = `${outbound(sources.pupilRoutes,'JUTC school routes')} · ${outbound(sources.pupilCard,'Student card fare')} · Checked ${asDate(data.checked)}. The example counts two boardings per child and replaces the daily amount for that side.`;
  }
  function getFields(side, list) {
    return Object.fromEntries(list.map(id => [id,$(id+'-'+side).value]));
  }
  function changeArea(side) {
    const store = drafts[side], old = previous[side];
    const past = store.get(old) || {};
    Object.assign(past,getFields(side,keys));
    past.trips ||= {};
    past.trips[previous.to] = getFields(side,travelKeys);
    store.set(old,past);
    previous[side] = areaId(side);
    const current = store.get(previous[side]);
    fillArea(side,current);
    fillRoutes(side,current?.trips?.[destination()]);
    schoolList();
  }
  function changeDestination(value) {
    $('route-destination').value = $('destination').value = value;
    for (const side of sides) {
      const id = areaId(side), store = drafts[side];
      const d = store.get(id) || {};
      d.trips ||= {};
      d.trips[previous.to] = getFields(side,travelKeys);
      store.set(id,d);
      fillRoutes(side,d.trips[value]);
    }
    previous.to = value;
  }
  function common() {
    return {days: parse('days'), riders: Number($('riders').value), method: $('payment').value,
      schoolDays: parse('school-days'), basics: parse('basics'), income: parse('income')};
  }
  function input(side,c) {
    const trip = selectedTrip(side);
    const ride = journey(trip,routes,c.method);
    const own = $('route-'+side).value === 'own';
    const ad = selectedRent(side);
    return {
      ad, trip, ride, own, rent: ad ? ad.price : parse('rent-'+side),
      returnCost: own ? parse('cost-'+side) : ride ? 2 * ride.fare : null,
      minutes: own ? parse('minutes-'+side) : ride?.minutes,
      feeder: parse('feeder-'+side), linkMinutes: parse('linktime-'+side),
      care: parse('care-'+side), extra: parse('extra-'+side), school: parse('school-'+side)
    };
  }

  function track(trip, isReturn) {
    const ordered = isReturn ? [...trip.legs].reverse() : trip.legs;
    const [start, end] = isReturn ? [trip.to, trip.from] : [trip.from, trip.to];
    const points = ordered.map(l => isReturn ? l.back : l.out);
    const durationMin = clock(points.at(-1)[1]) - clock(points[0][0]);
    const middle = ordered.length > 1 ? `<div class="change">${trip.change} · ${asTime(points[0][1])} to ${asTime(points[1][0])}
      <b>${clock(points[1][0])-clock(points[0][1])} min gap</b></div>` : '';
    return `<div class="journey">
      <div class="times"><b>${asTime(points[0][0])}</b><span>${duration(durationMin)}</span><b>${asTime(points.at(-1)[1])}</b></div>
      <div class="rail"><span></span></div>
      <div class="stops"><span>${start}</span><span>${end}</span></div>${middle}</div>`;
  }
  function tripHTML(side, c, x) {
    if (x.own) return `<p class="personal-note">Your travel estimate replaces the bus example. Enter zero if there’s no fare.</p>`;
    if (!x.ride) return `<div class="gap"><b>Trip cost unknown</b>
      <p>There’s no verified example here for this journey. Enter a return cost for one adult or try a different destination.</p>
      <button class="link" data-own="${side}">Enter travel cost</button></div>`;
    const {trip,ride} = x;
    const links = trip.legs.map(l=>outbound(routes[l.id].pdf, 'JUTC '+l.id+' timetable (PDF)')).join(' · ');
    const fares = trip.legs.map(l=>price(routes[l.id][c.method])).join(' + ');
    const monthly = valid(c.days) ? price(ride.fare * 2 * c.days * c.riders) : '—';
    return `<div class="line-art">
        ${track(trip,false)}${track(trip,true)}
      </div>
      <div class="fare">
        <p class="math"><b>${monthly} / month</b><span>${duration(ride.minutes)} / day</span></p>
        <p>${trip.change?'('+fares+')':fares} × 2 ways × ${valid(c.days)?c.days:'—'} days × ${c.riders} adult${c.riders===1?'':'s'}</p>
        ${trip.change ? '<p><b>Two-bus example.</b> The gap counts towards travel time. Confirm stops and transfer time in Spanish Town.</p>' : ''}
        <div class="source-links">${links}</div>
      </div>`;
  }
  const mismatch = (a,b) => ['school','care','extra','feeder'].some(key => (a[key]===null)!==(b[key]===null));
  const fmt = (v,missing='—') => v===null ? missing : price(v);
  function ledger(c, inputs, results) {
    const row = (title, amounts, cls='') => `<tr class="${cls}"><th scope="row">${title}</th>${amounts.map(n => `<td>${fmt(n)}</td>`).join('')}</tr>`;
    const conditional = (title,values) => values.every(n => n===null) ? '' : row(title,values);
    const totals = results.map(r=>r.total);
    const value = key => results.map(r => r.problem ? null : r[key]);
    const own = key => inputs.map(x => x[key]);
    $('ledger').innerHTML = `<div class="bill-top"><h3>Monthly breakdown</h3><span class="mini">Jamaican dollars</span></div>
      <table>
        <thead><tr><th scope="col">What’s counted</th>${pair(side=>`<th scope="col" class="${side}">${badge(side)}${names(side)}</th>`)}</tr></thead>
        <tbody>
          ${row('Rent',own('rent'))}
          ${row('Adult travel',value('travel'))}
          ${conditional('Connections',value('connections'))}
          ${conditional('School run',value('school'))}
          ${conditional('Childcare',own('care'))}
          ${conditional('Local costs',own('extra'))}
          ${conditional('Other bills',[c.basics,c.basics])}
          ${row('Costs entered',totals,'sum')}
          ${c.income !== null ? row('Take-home pay',[c.income,c.income])+row('After these costs',value('balance'),'balance') : ''}
        </tbody>
      </table>
      <p class="mini">${results.some(r=>r.problem) ? 'Complete both examples to compare totals. ' : ''}${c.income===null ? 'Add take-home pay to see what remains.' :
        'A negative amount means the costs shown exceed the pay you entered.'} Blank items are excluded.</p>`;
  }
  const views = {
    cost: 'Two-bedroom examples · J$',
    time: 'Per rider · round trips',
    arrival: 'Morning bus · weekday example'
  };
  let priority = 'cost';
  function showPriority(next) {
    priority = Object.hasOwn(views, next) ? next : 'cost';
    $('priority-caption').textContent = views[priority];
    $('arrival-settings').hidden = priority !== 'arrival';
    $('target').disabled = $('walk').disabled = priority !== 'arrival';
    for (const btn of document.querySelectorAll('#priority button')) {
      btn.setAttribute('aria-pressed',String(btn.dataset.view === priority));
    }
  }
  function face(value) {
    const m = clock(value);
    return `<svg class="dial" viewBox="-50 -50 100 100" aria-hidden="true">
      <circle r="47" fill="#fffbec" stroke="currentColor" stroke-width="5"/>
      <path d="M0 -44v10 M0 44V34 M-44 0h10 M44 0H34" stroke="currentColor" stroke-width="4"/>
      <circle r="40" fill="none" stroke="currentColor" stroke-width="4.5" stroke-dasharray="2.2 18.744" transform="rotate(-1.5)"/>
      <g stroke-linecap="round"><path d="M0 0V-23" stroke="var(--ink)" stroke-width="8" transform="rotate(${m/2})"/>
      <path d="M0 5V-33" stroke="currentColor" stroke-width="4" transform="rotate(${m*6})"/></g>
      <circle r="4.5" fill="var(--ink)"/></svg>`;
  }
  const clockResult = plan => !plan ? 'Enter a target and walk time' :
    !plan.margin ? 'Right on time' : duration(Math.abs(plan.margin))+(plan.margin>0?' to spare':' past target');
  function travelView(c,inputs,results) {
    const max = Math.max(1,...results.map(r => r.time || 0));
    const displayTime = minutes => `<strong class="time-figure">${duration(minutes)}</strong> <span>/ month</span>`;
    const part = (name,value,cl='') => `<p class="part ${cl}"><span>${name}</span><b>${value}</b></p>`;
    const fill = (value,cl) => `<span class="${cl}" style="width:${value * c.days * 100 / max}%"></span>`;
    const readings = [];
    $('totals').innerHTML = pair(side => {
      const index = sides.indexOf(side), x = inputs[index], r = results[index];
      let html;
      if (priority === 'arrival') {
        const plan = x.ride && math.arrival(x.trip, $('target').value,parse('walk'));
        const note = !x.ride ? 'No stop times for this choice' : clockResult(plan);
        readings.push(plan ? names(side)+' leaves at '+asTime(plan.depart)+', reaches '+x.trip.to+' at '+asTime(plan.arrive)+'. '+note : names(side)+' '+note);
        html = plan ? `<div class="clock-line">${face(plan.depart)}<div><span>Leave ${x.trip.from}</span>
          <strong>${asTime(plan.depart)}</strong></div></div>
          <p class="arrival-stop"><b>${asTime(plan.arrive)}</b> at ${x.trip.to}</p><div class="margin-note" data-late="${plan.margin<0}">${note}</div>` :
          `<p class="no-time">${note}. ${x.ride?'':'<a href="#buses">Check route</a>'}</p>`;
      } else {
        const extra = x.linkMinutes || 0;
        const bar = x.ride ? fill(x.ride.out,'rent')+fill(x.ride.back,'travel') : fill(x.minutes,'rent');
        const details = !c.days ? '<p>No adult travel days</p>' :
          (x.ride ? part('Out',duration(x.ride.out))+part('Back',duration(x.ride.back),'ride') :
          part('Both ways',duration(x.minutes)))+(extra ? part('Extra',duration(extra),'more') : '');
        readings.push(names(side)+' '+(valid(r.time)?duration(r.time)+' per month':'time unknown'));
        html = valid(r.time) ? `<div class="big">${displayTime(r.time)}</div>
          <div class="stack" aria-hidden="true">${bar}${fill(extra,'extras')}</div>
          <div class="day-values">${details}</div>` :
          `<p class="no-time">${r.problem || 'Enter round-trip minutes'}. <a href="#buses">Check travel</a></p>`;
      }
      return `<div class="total ${side}"><div class="corner">${badge(side)}<span>${names(side)}</span></div>
        ${html}<div class="time-footer"><b>${price(r.total)}</b> / month</div></div>`;
    });
    return readings.join('. ')+'. ';
  }
  const scoreTitle = x => {
    if (!x.ad) return 'Your rent';
    return x.ad.archive ? 'Past asking rent' : 'Asking rent';
  };
  function totals(inputs, results) {
    const scale = Math.max(1, ...results.map(r=>r.total || 0));
    const stack = (val,cl) => `<span class="${cl}" style="width:${val*100/scale}%"></span>`;
    $('totals').innerHTML = pair(side => {
      const idx = sides.indexOf(side), r = results[idx], x = inputs[idx];
      const labelText = x.ride ? 'Bus '+itinerary(x.trip) : 'Adult travel';
      const section = !valid(x.rent) ? 'homes' : r.problem?.includes('school') || Number.isNaN(x.school) ? 'schools' : Number.isNaN(x.feeder) ? 'buses' : r.problem?.includes('costs') ? 'budget' : 'buses';
      const empty = r.problem ? `<div class="hold"><a href="#${section}">${r.problem}</a></div>` : '';
      const display = price(r.total);
      return `<div class="total ${side}"><div class="corner">${badge(side)} <span>${names(side)}</span></div>
        <div class="big"><strong id="total-${side}" class="${display.length>12?'huge':display.length>10?'long':''}">${display}</strong> <span>/ month</span></div>
        <div class="stack" aria-hidden="true">${r.problem ? '' : stack(r.rent,'rent')+stack(r.travel,'travel')+stack(r.optional,'extras')}</div>
        <p class="part"><span>${scoreTitle(x)}</span> <b>${price(x.rent)}</b></p>
        <p class="part ride"><span>${labelText}</span> <b>${fmt(r.travel)}</b></p>
        ${r.optional ? `<p class="part more"><span>Added costs</span> <b>${price(r.optional)}</b></p>` : ''}
        ${Number.isSafeInteger(r.balance) ? `<p class="left-over">${r.balance<0?'Shortfall':'Left after costs'} <b>${price(Math.abs(r.balance))}</b></p>` : ''}
        ${empty}</div>`;
    });
  }
  function message(c, inputs, results, reading) {
    const [a,b] = results;
    const ready = results.every(r => !r.problem);
    const both = names('a') === names('b');
    const which = i => both ? 'Home '+sides[i].toUpperCase() : names(sides[i]);
    const costGap = ready ? a.total-b.total : null;
    const timeGap = ready && results.every(r => valid(r.time)) ? a.time-b.time : null;
    const cheap = costGap > 0 ? 1 : 0, slow = timeGap > 0 ? 0 : 1;
    const title = !ready ? 'One more step' : costGap ? price(Math.abs(costGap))+' less' : 'Same cost';
    const where = !ready ? 'Fill in the missing costs to compare.' : costGap ? 'per month '+(both ? 'for ' : 'in ')+which(cheap) : 'for the items you included';
    const timeText = !ready ? results.find(r=>r.problem).problem+'.' : !c.days ? 'No adult commute included.' :
      timeGap === null ? 'Add the daily minutes for both trips to compare time.' :
      !timeGap ? 'The two trips take the same time.' :
      `${which(slow)} adds <b>${duration(Math.abs(timeGap))}</b> of travel per person each month.`;
    const note = ready && timeGap ? `${which(slow)} adds ${duration(Math.abs(a.time-b.time)/c.days)} per travel day.` : '';
    const diff = ready ? Math.abs(a.rent-b.rent) : 0;
    const how = ready && costGap && diff && a.rent !== b.rent && (cheap===0 ? a.rent<b.rent : b.rent<a.rent) && (cheap===0 ? a.travel>b.travel : b.travel>a.travel) ?
      `Rent is ${price(diff)} lower, but adult fares cost ${price(Math.abs(a.travel-b.travel))} more.` : '';
    $('takeaway').innerHTML = `<div><strong>${title}</strong> <span>${where}</span></div>
      <p><svg viewBox="0 0 44 44" width="44" height="44" aria-hidden="true"><circle cx="22" cy="22" r="19"/><path d="M22 9v13l10 6M22 4v2M4 22h2m32 0h2M22 38v2"/></svg><span>${timeText}</span></p>`;
    $('summary').innerHTML = pair(side => {
      const r=results[sides.indexOf(side)];
      return `<span class="${side}">${badge(side)}<b>${price(r.total)}</b></span>`;
    })+`<span>${ready ? costGap ? sides[cheap].toUpperCase()+' costs '+price(Math.abs(costGap))+' less' : 'Equal costs' : 'Check inputs'}</span>`;
    const details = valid(c.days) ? (c.days?`${c.riders} adult${c.riders>1?'s':''} · ${c.days} travel days${inputs.some(x=>x.ride)?' · '+(c.method==='smart'?'SmartFare':'cash'):''}`:'No adult trips') : 'Check travel days';
    const timed = dates(data);
    let review = timed.status === 'within' ? 'Bus times through '+asDate(data.timetable.through)+'.' :
      timed.status === 'past' ? 'Past timetable. Recheck JUTC.' : 'Reference times only. Recheck JUTC.';
    if (timed.old) review += ' Prices need rechecking.';
    const partial = mismatch(...inputs);
    const usingBus = inputs.some(x=>x.ride) && (c.days || priority==='arrival');
    const extraInfo = partial ? 'Some costs are entered on one side only.' : inputs.every(x=>x.school===null) ? 'School travel excluded.' : 'School travel uses your figures.';
    const caveat = [inputs.some(x=>x.ad?.archive)?'Includes a past rent.':'',extraInfo,
      usingBus ? review : ''].filter(Boolean).join(' ');
    const facts = [how,note].filter(Boolean).join(' ');
    $('scope').innerHTML = `<strong>${details}</strong> ${facts} <span class="${partial || timed.status!=='within' ? 'notice' : ''}">${caveat}</span>`;
    const spoken = reading+`${which(0)}: ${price(a.total)}. ${which(1)}: ${price(b.total)}. ${title} ${where}. ${timeText.replace(/<[^>]*>/g,'')} ${caveat}`;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(()=>{if($('announce').textContent !== spoken) $('announce').textContent=spoken;},360);
  }

  function availability(c) {
    const date = dates(data);
    $('rent-date').textContent = 'Ads checked '+asDate(data.checked)+'. '+(date.old?'Recheck these past examples. ':'')+'Deposits, moving costs and bills are excluded unless added.';
    const range = date.status !== 'unknown' ? asDate(data.timetable.from)+' to '+asDate(data.timetable.through) : 'dates unverified';
    const status = {past:'Past timetable', within:'Weekday examples', future:'Future timetable', unknown:'Unverified dates'}[date.status];
    $('date-note').innerHTML = `<b>${status} · ${range}.</b> ${date.status==='within'?'Scheduled times can change.':'For comparison only. Recheck with JUTC.'} Adult fares checked ${asDate(data.checked)}.`;
    const missing = coverage() && c.days !== 0 && sides.some(s=>$('route-'+s).value==='missing');
    $('coverage').hidden = !missing;
    if (missing) {
      const commonTrip = destination() !== 'city' && sides.every(side => area(side).trips?.city?.length);
      const tryCity = commonTrip ? '<button class="link" data-city>Compare Downtown Kingston instead</button>' : '';
      $('coverage').innerHTML = `<span>We don’t have this trip for both areas. <a href="#buses">Add your own cost</a>.</span>${tryCity}`;
    }
  }

  function render() {
    const c = common();
    const inputs = sides.map(s => input(s,c)), results = inputs.map(x => calculate(c,x));
    availability(c);
    for (const [i,side] of sides.entries()) {
      $('cost-'+side).required = inputs[i].own && c.days !== 0;
      const content = tripHTML(side,c,inputs[i]), trip = $('trip-'+side);
      if (content !== trip.rendered) {trip.innerHTML = content; trip.rendered = content;}
      const x = inputs[i], schoolCost = x.school!==null && valid(x.school) && valid(c.schoolDays);
      $('run-'+side).textContent = schoolCost ? price(x.school*c.schoolDays)+' / month' : x.school===null ? 'Excluded' : 'Check cost and days';
    }
    let reading = '';
    if (priority === 'cost') totals(inputs,results);
    else reading = travelView(c,inputs,results);
    message(c,inputs,results,reading);
    ledger(c,inputs,results);
    window.dispatchEvent(new CustomEvent('family-budget-update',{detail:{income:c.income,results,areas:sides.map(side=>area(side).name)}}));
    for (const input of document.querySelectorAll('#guide input[type=number]:not(.scenario input),#target')) {
      const invalid = !input.disabled && !input.validity.valid;
      input.setAttribute('aria-invalid',String(invalid));
      let note = $(input.id+'-error');
      if (!invalid) {
        if (note) {note.remove();input.removeAttribute('aria-describedby');}
      } else if (!note) {
        note = document.createElement('small');
        note.className = 'validation';
        note.id = input.id+'-error';
        note.textContent = input.type==='time' ? 'Choose an arrival time.' : 'Use a whole number from 0 to '+number(Number(input.max))+'.';
        input.parentElement.append(note);
        input.setAttribute('aria-describedby',note.id);
      }
    }
  }
  // A copied link includes public choices only. The page never serializes a form.
  function link() {
    const url = new URL(location.pathname, location.origin);
    for (const s of sides) {
      url.searchParams.set(s,areaId(s));
      const ad = selectedRent(s), trip = selectedTrip(s);
      if (ad) url.searchParams.set('home'+s,ad.id);
      if (trip) url.searchParams.set('bus'+s,itinerary(trip));
    }
    url.searchParams.set('to',destination());
    url.searchParams.set('level',$('stage').value);
    if (priority !== 'cost') url.searchParams.set('view',priority);
    return url.toString();
  }
  function clearCopy() {
    $('copy-status').textContent='';
    $('copy-box').hidden = true;
  }
  async function share() {
    const href = link();
    clearCopy();
    const privacy = 'Shares the areas, public examples, destination, school level and view. Your figures and target time stay here.';
    try {
      await navigator.clipboard.writeText(href);
      $('copy-status').textContent = 'Link copied. '+privacy;
    } catch {
      const box = $('copy-box');
      box.value = href; box.hidden = false; box.focus(); box.select();
      $('copy-status').textContent = 'Copy the selected link. '+privacy;
    }
  }
  function start(params) {
    drafts.a.clear(); drafts.b.clear();
    clearCopy();
    const chosen = (v,list,fallback) => Object.hasOwn(list,v) ? v : fallback;
    $('route-destination').value = $('destination').value = chosen(params.get('to'),destinations,'uwi');
    $('stage').value = chosen(params.get('level'),labels,'primary');
    $('days').value = $('school-days').value = '20';
    $('riders').value = '1';
    $('payment').value = 'smart';
    $('income').value = $('basics').value = '';
    $('target').value = '08:00'; $('walk').value = '10';
    showPriority(params.get('view'));
    for (const s of sides) {
      $('area-'+s).value = chosen(params.get(s),areas,standard[s]);
      const ad = listings(s).find(l=>l.id===params.get('home'+s));
      const trip = trips(s).find(t=>t.legs?.length && itinerary(t)===params.get('bus'+s));
      fillArea(s,{ad:ad?.id});
      fillRoutes(s,{route:trip?itinerary(trip):undefined});
    }
    previous = {a:areaId('a'),b:areaId('b'),to:destination()};
    schoolList();
    render();
  }
  function changed() {
    clearCopy();
    render();
  }
  function drive() {
    const coach = document.querySelector('.coach');
    if (!window.islandMotion?.current() || !coach.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    coach.getAnimations().forEach(a=>a.cancel());
    coach.animate([{transform:'translateX(-18%)'},{transform:'none'}],{duration:670,easing:'cubic-bezier(.22,.72,.21,1)'});
  }

  layout();
  start(new URLSearchParams(location.search));
  $('guide').hidden = false;
  $('unavailable').hidden = true;
  $('guide').addEventListener('change',e=>{
    const el = e.target;
    if (!el.matches('select')||el.closest('.scenario')) return;
    const [kind,side] = el.id.split('-');
    if (kind==='area') changeArea(side);
    else if (el.id==='destination' || el.id==='route-destination') changeDestination(el.value);
    else if (kind==='ad') showAd(side);
    else if (kind==='route') showRouteFields(side);
    else if (el.id==='stage') schoolList();
    changed();
    if (['destination','route','area'].includes(kind)) drive();
  });
  $('guide').addEventListener('input',e=>{if (!e.target.closest('.scenario') && e.target.matches('input[type=number], #target')) changed();});
  $('guide').addEventListener('click',e=>{
    const jump=e.target.closest('a[href^="#"]');
    if (jump && $(jump.hash.slice(1))?.tagName==='DETAILS') $(jump.hash.slice(1)).open=true;
    const button = e.target.closest('button');
    if (!button) return;
    if (button.dataset.view) {
      showPriority(button.dataset.view); changed();
    } else if (button.id==='reset') {
      $('school-buses').open = $('sources').open = false;
      window.dispatchEvent(new Event('life-reset'));start(new URLSearchParams());
      history.replaceState(null,'',location.pathname);
      $('area-a').focus();
      $('copy-status').textContent = 'Back to the original examples. Your figures have been cleared.';
      drive();
    } else if (button.id==='copy') share();
    else if (button.hasAttribute('data-city')) {
      changeDestination('city'); changed(); $('destination').focus(); drive();
    } else if (button.dataset.pupil) {
      const side = button.dataset.pupil, field = $('school-'+side);
      field.value = area(side).pupil.fare*2;
      changed();
      field.focus();
    } else if (button.dataset.own) {
      const side = button.dataset.own;
      $('route-'+side).value = 'own';
      showRouteFields(side); changed(); $('cost-'+side).focus();
    }
  });
  const summary = $('summary');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries=>{
      const entry = entries[0];
      summary.classList.toggle('visible', !entry.isIntersecting && entry.boundingClientRect.bottom < 0);
    }).observe($('compare'));
  }
  document.addEventListener('visibilitychange',()=>{if (!document.hidden) render();});
  addEventListener('hashchange',()=>{
    const dest=$(location.hash.slice(1));
    if (dest?.tagName==='DETAILS' && !dest.open) {
      dest.open=true;
      dest.scrollIntoView({behavior:'instant'});
    }
  });
  addEventListener('pageshow',e=>{if(e.persisted) render();});
  if (['#compare','#homes','#buses','#schools','#budget','#sources','#car-tool','#child-tool','#housing','#childcare'].includes(location.hash)) {
    const dest=$(location.hash.slice(1));
    if(dest.tagName==='DETAILS')dest.open=true;
    requestAnimationFrame(() => $(location.hash.slice(1)).scrollIntoView({behavior:'instant'}));
  }
})();
