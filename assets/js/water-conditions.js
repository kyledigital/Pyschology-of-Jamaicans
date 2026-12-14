(() => {
  'use strict';

  const sources = {
    levels: 'https://pay.nwcjamaica.com/reservoir.php',
    previous: 'https://www.youtube.com/watch?v=Wj2gJjAh_h8',
    station: 'https://www.data.jma.go.jp/tcc/tcc/products/climate/climatview/graph_mkhtml.php?y=2026&m=11&n=78397',
    normal: 'https://www.data.jma.go.jp/tcc/tcc/products/climate/climatview/outline.html',
    regional: 'https://rcc.cimh.edu.bb/key-climate-messages-for-december-2026-to-february-2027/',
    bulletin: 'https://rcc.cimh.edu.bb/files/2026/12/CariCOF_newsletter_djf-mam_2026-27.pdf',
    met: 'https://metservice.gov.jm/our-data/#Rainfall_Data'
  };
  const snapshot = {
    mona: {
      date: '2026-12-14', percent: 71.4, stored: 577.4, capacity: 808.5,
      previous: { date: '2026-12-03', percent: 71.2, stored: 575.9, capacity: 808.5 }
    },
    hermitage: {
      date: '2026-12-14', percent: 73.8, stored: 290.3, capacity: 393.5,
      previous: { date: '2026-12-03', percent: 82.4, stored: 324.1, capacity: 393.5 }
    },
    rainfall: {
      end: '2026-10-31', mm: 104, normal: 157.4, station: 'Norman Manley',
      missingMonth: '2026-11-30'
    },
    outlook: { issued: '2026-12-09', start: '2026-12-01', end: '2027-02-28' }
  };
  const day = 86400000;
  const longDate = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' });
  const monthYear = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', month: 'long', year: 'numeric' });
  const shortMonth = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', month: 'short', year: 'numeric' });

  function dateValue(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN;
    const time = Date.parse(value + 'T00:00:00Z');
    return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value ? time : NaN;
  }

  function observedDate(value, today) {
    const observed = dateValue(value);
    return Number.isFinite(observed) && observed <= dateValue(today);
  }

  function storageState(reading, today) {
    if (!reading || [reading.date, reading.percent, reading.stored, reading.capacity].some(v => v == null)) return 'missing';
    if (!observedDate(reading.date, today) || ![reading.percent, reading.stored, reading.capacity].every(Number.isFinite) ||
        reading.capacity <= 0 || reading.stored < 0 || reading.stored > reading.capacity ||
        reading.percent < 0 || reading.percent > 100 ||
        Math.abs(reading.percent - 100 * reading.stored / reading.capacity) > 0.1) return 'inconsistent';
    // NWC describes its publication cycle as weekly.
    return dateValue(today) - dateValue(reading.date) > 7 * day ? 'stale' : 'dated';
  }

  function el(tag, cls, content) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (content != null) node.textContent = content;
    return node;
  }

  function source(label, url) {
    const anchor = el('a', '', label);
    anchor.href = url;
    return anchor;
  }

  function method(copy, links) {
    const details = el('details', 'wc-method');
    const list = el('p', 'wc-sources');
    links.forEach(([title, url], index) => {
      if (index) list.append(' · ');
      list.append(source(title, url));
    });
    details.append(el('summary', '', 'How we know'), el('p', '', copy), list);
    return details;
  }

  const basins = {
    mona: {
      title: 'Mona Reservoir', short: 'Mona',
      rim: 'M6 42 L17 40 L30 44 L52 65 Q70 81 97 88 Q137 98 183 91 Q218 87 242 67 L268 44 L281 43 L294 44',
      back: 'M6 40 L27 34 L39 36 L55 26 L66 30 L87 20 L102 26 L128 15 L148 22 L164 18 L204 34 L228 24 L249 33 L275 29 L294 39'
    },
    hermitage: {
      title: 'Hermitage Dam', short: 'Hermitage',
      rim: 'M6 39 L22 43 L45 56 L65 72 L82 78 Q108 97 142 92 L164 87 L183 66 L199 42 L209 42 L219 77 L241 80 L260 72 L280 58 L294 53',
      back: 'M6 31 L21 24 L38 28 L53 18 L67 21 L84 9 L108 21 L125 15 L147 31 L164 23 L185 30 L209 10 L226 18 L238 14 L260 32 L275 25 L294 37'
    }
  };

  function illustration(key, percent) {
    const b = basins[key];
    const right = key === 'mona' ? 268 : 199;
    const base = key === 'mona'
      ? 'M30 44 L52 65 Q70 81 97 88 Q137 98 183 91 Q218 87 242 67 L268 44 Z'
      : 'M22 43 L45 56 L65 72 L82 78 Q108 97 142 92 L164 87 L183 66 L199 42 Z';
    const level = 94 - (percent || 0) * 0.51;
    const wrap = el('div', 'wc-illustration');
    // A schematic cross-section accompanies the printed percentage. Its outline is not a depth survey.
    wrap.innerHTML = `<svg viewBox="0 0 300 108" aria-hidden="true" focusable="false">
      <defs><clipPath id="basin-${key}"><path d="${base}"/></clipPath>
      <pattern id="land-${key}" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M-1 5 L5 -1 M4 6 L6 4" stroke="#181915" stroke-width=".75"/></pattern>
      <pattern id="ripples-${key}" width="31" height="8" patternUnits="userSpaceOnUse"><path d="M0 3 h12 m5 4 h6" stroke="#f8f5e9" opacity=".75" stroke-width=".85"/></pattern></defs>
      <circle cx="${key === 'mona' ? 218 : 58}" cy="24" r="17" fill="#f5bf37"/>
      <path d="${b.back} L294 86 H6 Z" fill="#b6cec1" stroke="#24665f" stroke-width=".85"/>
      <path d="${b.rim} L294 98 Q227 97 189 103 Q101 109 58 93 L6 69 Z" fill="#f8f5e9"/>
      <path d="${b.rim} L294 98 Q227 97 189 103 Q101 109 58 93 L6 69 Z" fill="url(#land-${key})" stroke="#181915" stroke-width="1"/>
      <path d="${base}" fill="#f8f5e9"/>
      ${percent == null ? '' : `<g clip-path="url(#basin-${key})">
        <g class="wc-level" style="--rise:${94-level}px">
          <rect x="0" y="${level}" width="${right}" height="70" fill="#24665f"/>
          <rect class="wc-ripples" x="0" y="${level}" width="${right + 31}" height="70" fill="url(#ripples-${key})"/>
          <path d="M0 ${level} H${right}" stroke="#24665f" stroke-width="2"/>
        </g>
      </g>`}
      <path d="${b.rim}" fill="none" stroke="#181915" stroke-width="2" stroke-linejoin="round"/>
      </svg>`;
    return wrap;
  }

  function reservoirProfile(key, reading, today) {
    const basin = basins[key];
    const state = storageState(reading, today);
    const valid = state === 'dated' || state === 'stale';
    const profile = el('article', 'wc-profile');
    profile.dataset.readingState = state;
    profile.dataset.basin = key;
    const text = el('div', 'wc-reading');
    text.append(el('h3', '', basin.title));
    profile.append(text, illustration(key, valid ? reading.percent : null));
    if (!valid) {
      text.append(el('p', 'wc-unavailable', state === 'missing' ? 'Reading unavailable' : 'Reading under review'),
        el('p', 'wc-meta', state === 'missing' ? 'NWC figures are incomplete.' : 'Check the date, stored volume and capacity against the source.'));
      return profile;
    }
    const value = el('p', 'wc-value');
    value.append(el('strong', '', reading.percent.toFixed(1) + '%'), ' of capacity');
    text.append(value, el('p', 'wc-volume', reading.stored.toFixed(1) + ' of ' + reading.capacity.toFixed(1) + ' million imperial gallons'),
      el('p', 'wc-meta', (state === 'stale' ? 'Older NWC reading · ' : 'NWC · ') + longDate.format(dateValue(reading.date)) + ' · time unpublished'));
    const prev = reading.previous;
    if (['dated', 'stale'].includes(storageState(prev, today)) && prev.date < reading.date && prev.capacity === reading.capacity) {
      const delta = Number((reading.stored - prev.stored).toFixed(1));
      const movement = delta === 0 ? 'Same volume as on ' : Math.abs(delta).toFixed(1) + ' million gallons ' + (delta > 0 ? 'more' : 'less') + ' than on ';
      text.append(el('p', 'wc-change', movement + longDate.format(dateValue(prev.date)) + '.'));
    }
    return profile;
  }

  // Both reservoir profiles have their own percentage scale. Compare volumes
  // against a single capacity only when both readings describe the same day.
  function volumeComparison(data, today) {
    const keys = Object.keys(basins);
    const state = storageState(data.mona, today);
    if (!['dated', 'stale'].includes(state) || data.mona.date !== data.hermitage?.date ||
        storageState(data.hermitage, today) !== state) return null;

    const [larger, smaller] = keys.sort((a, b) => data[b].stored - data[a].stored);
    const difference = Number((data[larger].stored - data[smaller].stored).toFixed(1));
    const max = Math.max(...keys.map(key => data[key].capacity));
    const figure = el('figure', 'wc-scale');
    const caption = el('figcaption');
    caption.append(el('div', 'wc-meta', (state === 'stale' ? 'Older NWC readings' : 'NWC') +
      ' · ' + longDate.format(dateValue(data.mona.date))));
    const finding = el('p');
    if (difference) {
      finding.append(basins[larger].short + ' held ', el('strong', '', difference + ' million'),
        ' more gallons than ' + basins[smaller].short + '.');
      if (data[smaller].percent > data[larger].percent) {
        finding.append(' ' + basins[smaller].short + ' was closer to full.');
      }
    } else finding.textContent = 'Both reservoirs held the same volume of water.';
    caption.append(finding);
    const chart = el('dl');
    for (const key of Object.keys(basins)) {
      const reading = data[key];
      const row = el('div');
      const track = el('dd');
      track.setAttribute('aria-hidden', 'true');
      const capacity = el('span', 'wc-scale-capacity');
      capacity.style.width = (reading.capacity / max) * 100 + '%';
      const water = el('span', 'wc-scale-water');
      water.style.width = (reading.stored / reading.capacity) * 100 + '%';
      capacity.append(water);
      track.append(capacity);
      row.append(el('dt', '', basins[key].short), track, el('dd', '', reading.stored.toFixed(1) + ' of ' + reading.capacity.toFixed(1)));
      chart.append(row);
    }
    const plot = el('div');
    plot.append(el('p', 'wc-meta', 'Storage vs. capacity · million imperial gallons'), chart);
    figure.append(caption, plot);
    return figure;
  }

  function fillReservoirs(root, data, today) {
    const controls = el('div', 'wc-picker');
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', 'Reservoir view');
    const profiles = el('div', 'wc-profiles');
    profiles.setAttribute('aria-live', 'polite');
    profiles.setAttribute('aria-atomic', 'true');
    for (const key of Object.keys(basins)) profiles.append(reservoirProfile(key, data[key], today));
    function select(key) {
      profiles.dataset.view = key;
      for (const button of controls.children) {
        button.setAttribute('aria-pressed', String(button.dataset.view === key));
      }
      for (const profile of profiles.children) {
        profile.hidden = key !== 'both' && key !== profile.dataset.basin;
      }
    }
    for (const key of [...Object.keys(basins), 'both']) {
      const button = el('button', '', key === 'both' ? 'Compare both' : basins[key].short);
      button.type = 'button';
      button.dataset.view = key;
      button.addEventListener('click', () => select(key));
      controls.append(button);
    }
    select(root.querySelector('button[aria-pressed="true"]')?.dataset.view || 'mona');
    const caption = el('p', 'wc-meta wc-caption', 'Schematic profiles · Fill shows the share of storage capacity. Actual water depths vary.');
    const comparison = 'We compare dated volumes at the same reservoir when its capacity matches in both reports. The change covers the whole interval between readings.';
    const scale = volumeComparison(data, today);
    root.replaceChildren(controls, profiles, caption, ...(scale ? [scale] : []), method(
      'NWC dated this reading 14 Dec 2026. No separate publication timestamp is shown. NWC reports stored water for two sources serving Kingston and St Andrew. Household water use and hours of supply need separate measures. ' +
      comparison + ' We flag a reading older than NWC’s stated weekly cycle.',
      [['NWC storage readings', sources.levels], ['NWC’s 3 December figures', sources.previous]]));
  }

  function validRain(rain, today) {
    return rain && observedDate(rain.end, today) && typeof rain.station === 'string' && rain.station.trim() &&
      Number.isFinite(rain.mm) && rain.mm >= 0 && Number.isFinite(rain.normal) && rain.normal > 0;
  }

  function rainBars(rain) {
    const chart = el('dl', 'wc-rain-bars');
    const maximum = Math.max(rain.mm, rain.normal);
    const month = new Intl.DateTimeFormat('en-GB', {month:'long', timeZone:'UTC'}).format(dateValue(rain.end));
    for (const [label, mm] of [['Observed', rain.mm], [month + ' normal', rain.normal]]) {
      const row = el('div'); const value = el('dd');
      const bar = el('span', 'wc-rain-bar');
      bar.style.width = 100 * mm / maximum + '%';
      bar.setAttribute('aria-hidden', 'true');
      value.append(el('strong', '', mm + ' mm'), bar);
      row.append(el('dt', '', label), value);
      chart.append(row);
    }
    return chart;
  }

  function fillClimate(root, data, today) {
    const climate = el('div', 'wc-climate');
    const obs = el('section', 'wc-observed');
    obs.append(el('h3', '', 'The rain gauge'));
    const rain = data.rainfall;
    if (validRain(rain, today)) {
      obs.append(el('p', 'wc-meta', rain.station + ' airport, Kingston · ' + monthYear.format(dateValue(rain.end))),
        rainBars(rain), el('p', 'wc-observation-note', 'One coastal station. Rain in the hills that feed the reservoirs can differ.'));
      if (observedDate(rain.missingMonth, today) && rain.missingMonth > rain.end) {
        obs.append(el('p', 'wc-meta', monthYear.format(dateValue(rain.missingMonth)) + ' total missing from the station table at the 14 December check.'));
      }
    } else obs.append(el('p', 'wc-unavailable', 'No verified station comparison.'));
    const fc = data.outlook;
    const forecast = el('section', 'wc-outlook');
    forecast.append(el('h3', '', 'The season ahead'));
    if (fc && observedDate(fc.issued, today) && Number.isFinite(dateValue(fc.start)) &&
      Number.isFinite(dateValue(fc.end)) && fc.start <= fc.end && fc.issued <= fc.end) {
      const expired = today > fc.end;
      forecast.append(el('p', 'wc-meta', monthYear.format(dateValue(fc.start)) + ' – ' + monthYear.format(dateValue(fc.end))),
        el('p', 'wc-forecast', expired ? 'This outlook window has ended.' : 'No clear rainfall signal for Jamaica in the regional outlook.'),
        el('p', '', 'El Niño can change how often rain falls. CariCOF warns that fewer wet spells could draw down surface water faster in parts of the Caribbean through February. Check NWC’s local notice for the cause of an interruption.'),
        el('p', 'wc-meta', 'CariCOF regional summary published ' + longDate.format(dateValue(fc.issued))));
    } else forecast.append(el('p', 'wc-unavailable', 'A dated seasonal outlook is unavailable.'));
    climate.append(obs, forecast);
    root.replaceChildren(climate, method(
      'The Japan Meteorological Agency’s ClimatView archive publishes monthly station reports. Its October normal is the average monthly rainfall for October over 1991–2020. CariCOF’s November bulletin for December to February maps equal chances of below-, near- and above-normal seasonal rainfall for Jamaica. It cannot tell us how much rain will reach either catchment.',
      [['Kingston station table', sources.station], ['How JMA calculates normals', sources.normal], ['CariCOF’s 9 December summary', sources.regional],
        ['Regional bulletin (PDF)', sources.bulletin], ['Jamaica Met Service rainfall data', sources.met]]));
  }

  function render(data = snapshot, today = new Date().toLocaleDateString('en-CA', {timeZone:'America/Jamaica'}), scope = document) {
    data = data || {};
    const reservoirs = scope.querySelector('[data-water-reservoirs]');
    if (reservoirs) fillReservoirs(reservoirs, data, today);
    const climate = scope.querySelector('[data-water-climate]');
    if (climate) fillClimate(climate, data, today);
    const leadRain = scope.querySelector('[data-lead-rain]');
    if (leadRain) {
      const rain = data.rainfall;
      leadRain.textContent = validRain(rain, today)
        ? rain.mm + ' mm at ' + rain.station + ' · ' + shortMonth.format(dateValue(rain.end)) : 'Station rainfall unavailable';
    }
    const leadStorage = scope.querySelector('[data-lead-storage]');
    if (leadStorage) {
      const records = Object.keys(basins).filter(key => ['dated', 'stale'].includes(storageState(data[key], today)));
      const dates = new Set(records.map(key => data[key].date));
      const figures = records.map(key => basins[key].short + ' ' + data[key].percent.toFixed(1) + '%' +
        (dates.size > 1 ? ' (' + longDate.format(dateValue(data[key].date)) + ')' : ''));
      if (dates.size === 1) figures.push(longDate.format(dateValue(data[records[0]].date)));
      const old = records.some(key => storageState(data[key], today) === 'stale');
      leadStorage.textContent = figures.length ? (old ? 'Last verified · ' : '') + figures.join(' · ') : 'Storage readings unavailable';
    }
  }

  window.WaterConditions = { snapshot, storageState, render };
  render();
})();
