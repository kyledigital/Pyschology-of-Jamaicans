(() => {
  'use strict';

  const byId = (id) => document.getElementById(id);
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

  function renderView() {
    const zoom = zoomScales[zoomIndex];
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
      credit.textContent = portrait.credit + ' · ' + portrait.license;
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
    selected?.path.classList.remove('is-selected');
    selected = regions[index];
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
    if (announce) byId('map-status').textContent = selected.name + '. ' + byId('member-name').textContent + '. ' + winner.textContent;
  }

  function closeSearch() {
    options.hidden = true;
    search.setAttribute('aria-expanded', 'false');
    browse.setAttribute('aria-expanded', 'false');
    search.removeAttribute('aria-activedescendant');
    activeOption = -1;
  }

  function showOptions() {
    matches = alphabetical.filter(region => normalize(region.name).includes(normalize(search.value)));
    activeOption = -1;
    search.removeAttribute('aria-activedescendant');
    list.replaceChildren(...matches.map(region => {
      const item = document.createElement('li');
      item.id = 'seat-option-' + region.index;
      item.setAttribute('role', 'option');
      item.setAttribute('aria-selected', 'false');
      item.textContent = region.name;
      item.addEventListener('click', () => {
        selectRegion(region.index);
        search.focus();
      });
      return item;
    }));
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
    search.focus();
    if (wasOpen) closeSearch();
    else { search.value = ''; showOptions(); }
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
  zoomIn.addEventListener('click', () => {
    zoomIndex = Math.min(zoomIndex + 1, zoomScales.length - 1);
    renderView();
  });
  zoomOut.addEventListener('click', () => {
    zoomIndex = Math.max(zoomIndex - 1, 0);
    renderView();
  });

  renderMapMode('party');
  byId('map-layout').hidden = false;
  selectRegion(pilot?.index ?? 0, false);
  if ('ResizeObserver' in window) new ResizeObserver(renderView).observe(map);
  document.fonts?.ready.then(renderView);
  const pm = members?.bySeat['St. Andrew West Central'];
  setPortrait(byId('pm-portrait'), byId('pm-credit'), 'Andrew Holness', pm?.name?.includes('Andrew') && pm.name.includes('Holness') ? pm.portrait : null);
})();
