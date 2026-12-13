(() => {
  'use strict';

  const byId = (id) => document.getElementById(id);
  const sections = document.querySelector('.atlas-contents');
  if (sections) {
    document.addEventListener('click', event => {
      if (!sections.contains(event.target) || event.target.closest('a')) sections.open = false;
    });
    document.addEventListener('focusin', event => {
      if (!sections.contains(event.target)) sections.open = false;
    });
    sections.addEventListener('keydown', event => {
      if (event.key === 'Escape' && sections.open) {
        sections.open = false;
        sections.querySelector('summary').focus();
      }
    });
  }
  const boundaries = window.JAMAICA_CONSTITUENCY_MAP;
  const elections = window.JAMAICA_ELECTIONS;
  const members = window.JAMAICA_REPRESENTATIVES;
  const result = elections?.elections[2025];
  if (!boundaries || !result || boundaries.features.length !== result.rows.length) {
    byId('map-error').hidden = false;
    return;
  }

  const svgNamespace = 'http://www.w3.org/2000/svg';
  const map = byId('map-shapes');
  const search = byId('map-search');
  const browse = byId('map-browse');
  const options = byId('map-options');
  const list = byId('map-matches');
  const legend = byId('map-legend');
  const zoomIn = byId('map-zoom-in');
  const zoomOut = byId('map-zoom-out');
  const stackedView = window.matchMedia('(max-width: 51rem)');
  const reduceMotion = {get matches(){return !window.islandMotion.current()}};
  const preview = byId('map-preview');
  const replay = byId('seat-replay');
  const modeButtons = [...document.querySelectorAll('[data-map-mode]')];
  const number = new Intl.NumberFormat('en-JM');
  const percentage = new Intl.NumberFormat('en-JM', { style: 'percent', maximumFractionDigits: 2 });
  const areaFormat = new Intl.NumberFormat('en-JM', { maximumFractionDigits: 1 });
  const [width, height] = boundaries.size;
  const zoomScales = [1, 1.9, 3.6, 6.25];
  const parties = {
    jlp: ['JLP', 'Jamaica Labour Party'],
    pnp: ['PNP', 'People’s National Party'],
  };
  const densityBands = [
    ['d0', 'Under 100'],
    ['d1', '100–249'],
    ['d2', '250–749'],
    ['d3', '750–1,999'],
    ['d4', '2,000 or more'],
  ];
  const regions = boundaries.features.map(([area, bounds, outline], index) => {
    const [jlp, pnp, other, rejected, ballots, electors] = result.rows[index];
    const name = elections.constituencies[index];
    const winner = jlp > pnp ? 'jlp' : 'pnp';
    const density = Math.round(electors / area);
    const band = densityBands[[100, 250, 750, 2000].filter((limit) => density >= limit).length][0];
    const path = document.createElementNS(svgNamespace, 'path');
    path.setAttribute('d', outline);
    path.setAttribute('fill-rule', 'evenodd');
    path.classList.add('map-region');
    const title = document.createElementNS(svgNamespace, 'title');
    path.append(title);
    map.append(path);
    path.addEventListener('click', () => selectRegion(index));
    path.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse') return;
      const value = mode === 'party' ? parties[winner][0] + ' won' : number.format(density) + ' electors/km²';
      preview.textContent = name + ' · ' + value;
      preview.hidden = false;
    });
    path.addEventListener('pointerleave', () => { preview.hidden = true; });
    return { index, name, bounds, area, jlp, pnp, other, rejected, ballots, electors, density, band, winner, path, title };
  });
  const alphabetical = [...regions].sort((a, b) => a.name.localeCompare(b.name));
  const normalize = value => value.toLowerCase().replace(/saint\b/g, 'st').replace(/[^a-z0-9]/g, '');
  const pilot = regions.find(region => region.name === 'St. Andrew West Central');
  const marker = document.createElementNS(svgNamespace, 'circle');
  const leader = document.createElementNS(svgNamespace, 'line');
  const mapLabel = document.createElementNS(svgNamespace, 'text');
  marker.classList.add('seat-locator');
  leader.classList.add('seat-leader');
  mapLabel.classList.add('map-place-name');
  map.append(leader, marker, mapLabel);
  let matches = [];
  let activeOption = -1;

  let mode = 'party';
  let selected = null;
  let zoomIndex = 0;
  let centre = [width / 2, height / 2];

  function renderView(zoom = zoomScales[zoomIndex]) {
    const viewWidth = width / zoom;
    const viewHeight = height / zoom;
    const viewX = Math.max(0, Math.min(width - viewWidth, centre[0] - viewWidth / 2));
    const viewY = Math.max(0, Math.min(height - viewHeight, centre[1] - viewHeight / 2));
    map.setAttribute('viewBox', [viewX, viewY, viewWidth, viewHeight].join(' '));
    if (selected) {
      const [x, y] = selected.anchor || centre;
      // Size the annotation in screen pixels while the geographical coordinates zoom.
      const unit = viewWidth / (map.clientWidth || width);
      const labelY = y < viewY + viewHeight * .52 ? y + 26 * unit : y - 19 * unit;
      mapLabel.style.fontSize = (map.clientWidth < 500 ? 10 : 12) * unit + 'px';
      const length = mapLabel.getComputedTextLength();
      const proposedX = x < viewX + viewWidth / 2 ? x + 12 * unit : x - length - 12 * unit;
      const labelX = Math.max(viewX + 3 * unit, Math.min(proposedX, viewX + viewWidth - length - 3 * unit));
      mapLabel.setAttribute('x', labelX);
      mapLabel.setAttribute('y', labelY);
      leader.setAttribute('x1', x);
      leader.setAttribute('y1', y);
      leader.setAttribute('x2', Math.min(labelX + length, Math.max(labelX, x)));
      leader.setAttribute('y2', labelY - 3 * unit);
      marker.setAttribute('r', 5.5 * unit);
    }
    zoomIn.disabled = zoomIndex === zoomScales.length - 1;
    zoomOut.disabled = zoomIndex === 0;
  }

  // Keep labels legible throughout the zoom by redrawing them at the current scale.
  let zoomFrame;
  function zoomTo(index) {
    cancelAnimationFrame(zoomFrame);
    zoomIndex = index;
    if (reduceMotion.matches) return renderView();
    const from = width / map.viewBox.baseVal.width;
    const to = zoomScales[zoomIndex];
    const start = performance.now();
    function draw(now) {
      const t = Math.min(1, Math.max(0, (now - start) / 350));
      renderView(from + (to - from) * (1 - (1 - t) ** 3));
      if (t < 1) zoomFrame = requestAnimationFrame(draw);
    }
    zoomFrame = requestAnimationFrame(draw);
  }

  function renderMapMode(next) {
    mode = next;
    for (const button of modeButtons) button.setAttribute('aria-pressed', String(button.dataset.mapMode === next));
    for (const region of regions) {
      region.path.dataset.fill = next === 'party' ? region.winner : region.band;
      const value = next === 'party' ? parties[region.winner][0] + ' won' : number.format(region.density) + ' electors per km²';
      region.title.textContent = region.name + ' · ' + value;
    }
    const items = next === 'party'
      ? Object.entries(parties).map(([key, [abbr, name]]) => [key, abbr + ' · ' + name])
      : densityBands;
    legend.setAttribute('aria-label', next === 'party' ? 'Party winners' : 'Registered electors per square kilometre');
    legend.replaceChildren(...items.map(([key, label]) => {
      const item = document.createElement('li');
      const swatch = document.createElement('span');
      swatch.className = 'map-swatch';
      swatch.dataset.fill = key;
      swatch.setAttribute('aria-hidden', 'true');
      item.append(swatch, label);
      return item;
    }));
    if (mode === 'density') {
      const unit = document.createElement('li');
      unit.className = 'map-legend-unit';
      unit.textContent = 'Electors per km²';
      legend.prepend(unit);
    }
    byId('map-caption-text').textContent = next === 'party' ? 'General election · 2025' : '2025 electors / 2026 boundaries';
    if (selected) showDensity();
  }

  function showDensity() {
    const note = map.parentElement.querySelector('.map-water');
    note.textContent = mode === 'density' ? number.format(selected.density) + ' electors/km²' : 'Caribbean Sea';
  }

  function setPortrait(container, credit, name, portrait) {
    const fallback = document.createElement('span');
    const parts = name.trim().split(/\s+/);
    fallback.textContent = name ? parts[0][0] + (parts.length > 1 ? parts.at(-1)[0] : '') : 'MP';
    fallback.setAttribute('aria-hidden', 'true');
    container.replaceChildren(fallback);
    container.setAttribute('aria-label', 'Portrait unavailable');
    credit.hidden = true;
    if (portrait) {
      const image = new Image();
      image.alt = portrait.alt;
      image.addEventListener('error', () => {
        if (container.contains(image)) setPortrait(container, credit, name);
      }, { once: true });
      container.removeAttribute('aria-label');
      container.replaceChildren(image);
      credit.href = portrait.source;
      credit.textContent = 'Archive · ' + portrait.credit + ' · ' + portrait.license;
      credit.hidden = false;
      image.src = portrait.src;
    }
  }

  function renderFacts(id, facts) {
    byId(id).replaceChildren(...facts.flatMap(([label, value]) => {
      const term = document.createElement('dt');
      const definition = document.createElement('dd');
      term.textContent = label;
      definition.textContent = value;
      return [term, definition];
    }));
  }

  function selectRegion(index, announce = true) {
    cancelAnimationFrame(zoomFrame);
    preview.hidden = true;
    selected?.path.classList.remove('is-selected');
    selected = regions[index];
    document.querySelectorAll('[data-locate]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.locate === selected.name)));
    showDensity();
    selected.path.classList.add('is-selected');
    map.append(selected.path, leader, marker, mapLabel);
    mapLabel.textContent = selected.name;
    closeSearch();
    search.value = '';
    byId('map-district-name').textContent = selected.name;
    byId('seat-number').textContent = 'No. ' + String(index + 1).padStart(2, '0');
    const [x1, y1, x2, y2] = selected.bounds;
    centre = [(x1 + x2) / 2, (y1 + y2) / 2];
    // An island-wide locator rings even the smallest urban seat. Keep its centre on land.
    if (!selected.anchor) {
      let nearest = Infinity;
      for (let column = 1; column < 10; column++) {
        for (let row = 1; row < 10; row++) {
          const point = new DOMPoint(x1 + (x2 - x1) * column / 10, y1 + (y2 - y1) * row / 10);
          const distance = Math.hypot(point.x - centre[0], point.y - centre[1]);
          if (distance < nearest && selected.path.isPointInFill(point)) {
            selected.anchor = [point.x, point.y];
            nearest = distance;
          }
        }
      }
    }
    const [cx, cy] = selected.anchor || centre;
    marker.setAttribute('cx', cx);
    marker.setAttribute('cy', cy);
    renderView();
    if (!reduceMotion.matches && marker.animate) {
      marker.animate([{ transform: 'scale(2.8)', opacity: .2 }, { transform: 'scale(.82)', offset: .67 }, { transform: 'scale(1)', opacity: 1 }], { duration: 620, easing: 'ease-out' });
      mapLabel.animate([{ opacity: 0, transform: 'translateY(-9px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: 'ease-out' });
    }

    const person = members?.bySeat[selected.name];
    byId('member-name').textContent = person?.name || 'Membership unverified';
    const affiliation = byId('member-party');
    affiliation.hidden = !person?.party;
    affiliation.textContent = person?.party || '';
    affiliation.dataset.party = person?.party?.toLowerCase() || '';
    const link = byId('member-link');
    link.href = person?.profile || members?.directory || 'https://jis.gov.jm/government/members-of-parliament/';
    link.textContent = person?.profileType === 'profile' ? 'Official profile' : 'Official MP directory';
    byId('member-check').textContent = person?.name ? 'Current membership checked ' + new Intl.DateTimeFormat('en-GB', {dateStyle:'long', timeZone:'UTC'}).format(new Date(members.checked)) : 'Consult the official directory for the current officeholder.';
    setPortrait(byId('member-portrait'), byId('portrait-source'), person?.name || '', person?.portrait);
    const winner = byId('historic-winner');
    const badge = document.createElement('span');
    badge.className = 'party-label';
    badge.dataset.party = selected.winner;
    badge.textContent = parties[selected.winner][0];
    winner.replaceChildren(badge, ' ', person?.winner2025 ? person.winner2025 + ' won.' : parties[selected.winner][1] + ' won.');
    const votes = [['JLP', selected.jlp], ['PNP', selected.pnp]];
    if (selected.other) votes.push(['Other', selected.other]);
    byId('seat-votes').replaceChildren(...votes.map(([party, count]) => {
      const row = document.createElement('div');
      const name = document.createElement('span');
      const bar = document.createElement('i');
      const value = document.createElement('b');
      name.textContent = party;
      bar.dataset.fill = party.toLowerCase();
      bar.style.width = (100 * count / (selected.ballots - selected.rejected)) + '%';
      value.textContent = number.format(count);
      row.append(name, bar, value);
      return row;
    }));
    renderFacts('map-facts', [
      ['Winning margin', number.format(Math.abs(selected.jlp - selected.pnp)) + ' votes'],
      ['Voter turnout', percentage.format(selected.ballots / selected.electors)],
    ]);
    renderFacts('map-geography', [
      ['Ballots cast', number.format(selected.ballots)],
      ['Rejected ballots', number.format(selected.rejected)],
      ['Registered electors', number.format(selected.electors)],
      ['Constituency area', areaFormat.format(selected.area) + ' km²'],
      ['Voter density', number.format(selected.density) + ' electors/km²'],
    ]);
    const url=new URL(location.href);
    if(announce || byId('seat-house').dataset.ready){
      url.searchParams.set('seat',selected.name);
      if(url.hash && !['#map-district','#seat-actions','#constituency-map'].includes(url.hash))url.hash='';
      history.replaceState(null,'',url);
    }
    window.dispatchEvent(new CustomEvent('civicseat',{detail:{name:selected.name,index:selected.index,announce}}));
    if (announce) {
      byId('map-status').textContent = selected.name + '. ' + byId('member-name').textContent + '. ' + winner.textContent;
      const record = byId('map-district');
      if (!reduceMotion.matches && record.animate) {
        record.animate([{ opacity: .6, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'ease-out' });
      }
      if (stackedView.matches) {
        // Dismiss the virtual keyboard and keep the selected point and its record together.
        record.focus({ preventScroll: true });
        requestAnimationFrame(() => {
          const start = map.closest('.map-view').getBoundingClientRect().top;
          if (start > 16 || start < 0) map.closest('.map-view').scrollIntoView({block: 'start'});
        });
      } else {
        const facts = byId('map-facts');
        if (facts.getBoundingClientRect().bottom > innerHeight - 16) {
          facts.scrollIntoView({ block: 'nearest', behavior: reduceMotion.matches ? 'instant' : 'smooth' });
        }
      }
    }
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('[data-locate]');
    if (!button) return;
    const region = regions.find(item => item.name === button.dataset.locate);
    if (!region) return;
    const jump = !button.closest('.mp-strip');
    selectRegion(region.index, !jump);
    if (jump) {
      byId('map-district').focus({preventScroll:true});
      byId('map-layout').closest('section').scrollIntoView({block: 'start'});
      if (stackedView.matches) byId('map-district').scrollIntoView({block:'center'});
    }
  });

  function closeSearch() {
    options.hidden = true;
    search.setAttribute('aria-expanded', 'false');
    browse.setAttribute('aria-expanded', 'false');
    search.removeAttribute('aria-activedescendant');
    activeOption = -1;
  }

  function showOptions() {
    const query = normalize(search.value);
    matches = alphabetical.filter(region => normalize(region.name).includes(query) || normalize(members?.bySeat[region.name]?.name || '').includes(query));
    activeOption = -1;
    search.removeAttribute('aria-activedescendant');
    list.replaceChildren(...matches.map(region => {
      const item = document.createElement('li');
      item.id = 'seat-option-' + region.index;
      item.setAttribute('role', 'option');
      item.setAttribute('aria-selected', 'false');
      item.textContent = region.name;
      const mp = members?.bySeat[region.name];
      if (mp?.name) {
        const label = document.createElement('small');
        label.textContent = mp.name;
        item.append(label);
        const mini=document.createElement('span');mini.className='fw-mini';mini.setAttribute('aria-hidden','true');
        mini.textContent = mp.name.split(' ').map(x=>x[0]).slice(0,2).join('');
        if(mp.portrait){
          const img=new Image();img.alt='';img.src=mp.portrait.src;
          img.onerror=()=>img.remove();mini.append(img);
        }
        item.prepend(mini);
      }
      item.addEventListener('click', () => {
        selectRegion(region.index);
        if (!stackedView.matches) search.focus({ preventScroll: true });
      });
      return item;
    }));
    const field = search.getBoundingClientRect();
    const below = innerHeight - field.bottom;
    options.classList.toggle('options-above', below < 310 && field.top > below);
    options.hidden = false;
    options.scrollTop = 0;
    byId('map-no-match').hidden = !!matches.length;
    search.setAttribute('aria-expanded', 'true');
    browse.setAttribute('aria-expanded', 'true');
  }

  search.addEventListener('input', showOptions);
  search.addEventListener('click', showOptions);
  browse.addEventListener('click', () => {
    const wasOpen = !options.hidden;
    if (!stackedView.matches || !window.matchMedia('(pointer: coarse)').matches) search.focus();
    if (wasOpen) closeSearch();
    else { search.value = ''; showOptions(); }
  });
  browse.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeSearch();
  });
  document.addEventListener('focusin', event => { if (!event.target.closest('.atlas-find')) closeSearch(); });
  document.addEventListener('pointerdown', event => { if (!event.target.closest('.atlas-find')) closeSearch(); });
  search.addEventListener('keydown', event => {
    if (event.key === 'Escape' || event.key === 'Tab') { closeSearch(); return; }
    if (event.key === 'Enter' && !options.hidden && matches.length) {
      event.preventDefault();
      selectRegion(matches[Math.max(0, activeOption)].index);
      return;
    }
    if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    if (options.hidden) showOptions();
    if (!matches.length) return;
    list.children[activeOption]?.setAttribute('aria-selected', 'false');
    const step = event.key === 'ArrowDown' ? 1 : -1;
    activeOption = activeOption === -1 && step < 0 ? matches.length - 1 : (activeOption + step + matches.length) % matches.length;
    const item = list.children[activeOption];
    item.setAttribute('aria-selected', 'true');
    search.setAttribute('aria-activedescendant', item.id);
    item.scrollIntoView({ block: 'nearest' });
  });
  for (const button of modeButtons) button.addEventListener('click', () => renderMapMode(button.dataset.mapMode));
  zoomIn.addEventListener('click', () => zoomTo(Math.min(zoomIndex + 1, zoomScales.length - 1)));
  zoomOut.addEventListener('click', () => zoomTo(Math.max(zoomIndex - 1, 0)));

  // A deliberate jump keeps the replay's own selection independent when browsing the map.
  const replaySeat = byId('replay-seat');
  if (replaySeat?.options.length === regions.length) {
    replay.hidden = false;
    replay.addEventListener('click', () => {
      replaySeat.value = String(selected.index);
      replaySeat.dispatchEvent(new Event('change'));
    });
  }

  renderMapMode('party');
  byId('map-layout').hidden = false;
  const requested=new URLSearchParams(location.search).get('seat');
  const requestedRegion=regions.find(r=>r.name===requested);
  selectRegion(requestedRegion?.index ?? pilot?.index ?? 0, false);
  byId('seat-house').dataset.ready='yes';
  if(requested && !requestedRegion){
    const error=byId('map-error');error.hidden=false;
    error.prepend('We could not match that seat. The map shows an example. ');
  }
  if ('ResizeObserver' in window) new ResizeObserver(() => renderView()).observe(map);
  document.fonts?.ready.then(() => renderView());
  const pm = members?.bySeat['St. Andrew West Central'];
  setPortrait(byId('pm-portrait'), byId('pm-credit'), 'Andrew Holness', pm?.name?.includes('Andrew') && pm.name.includes('Holness') ? pm.portrait : null);
})();
